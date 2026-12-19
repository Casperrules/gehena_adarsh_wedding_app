import fs from 'node:fs';
import path from 'node:path';
import type { DashboardData, GiftRecipient, GiftRecord, RsvpRecord } from './types';

// Built-in SQLite module in Node 22.13+ (zero native C++ build dependencies)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (filePath: string) => {
    exec(sql: string): void;
    prepare(sql: string): {
      run(...params: unknown[]): { lastInsertRowid: number | bigint; changes: number };
      get(...params: unknown[]): Record<string, unknown>;
      all(...params: unknown[]): Record<string, unknown>[];
    };
  };
};

export const DB_PATH = path.resolve(
  process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'wedding.db')
);
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS rsvps (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT    NOT NULL,
    phone             TEXT    NOT NULL DEFAULT '',
    attending         TEXT    NOT NULL,
    guest_count       INTEGER NOT NULL DEFAULT 1,
    guest_count_label TEXT    NOT NULL DEFAULT '1',
    events            TEXT    NOT NULL DEFAULT '',
    message           TEXT    NOT NULL DEFAULT '',
    invite_type       TEXT    NOT NULL DEFAULT 'all',
    ip_hash           TEXT    NOT NULL DEFAULT '',
    created_at        TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS registry_gifts (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    gift_id           TEXT    NOT NULL,
    gift_title        TEXT    NOT NULL,
    recipient         TEXT    NOT NULL CHECK (recipient IN ('gehena', 'adarsh', 'combined')),
    amount_inr        INTEGER NOT NULL CHECK (amount_inr > 0),
    sender_name       TEXT    NOT NULL DEFAULT '',
    upi_vpa           TEXT    NOT NULL DEFAULT '',
    payment_status    TEXT    NOT NULL DEFAULT 'completed',
    invite_source     TEXT    NOT NULL DEFAULT 'registry',
    ip_hash           TEXT    NOT NULL DEFAULT '',
    created_at        TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_rsvps_created ON rsvps(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_rsvps_invite_type ON rsvps(invite_type);
  CREATE INDEX IF NOT EXISTS idx_gifts_created ON registry_gifts(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_gifts_recipient ON registry_gifts(recipient);
`);

const stmts = {
  insertRsvp: db.prepare(`
    INSERT INTO rsvps (name, phone, attending, guest_count, guest_count_label, events, message, invite_type, ip_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  insertGift: db.prepare(`
    INSERT INTO registry_gifts (gift_id, gift_title, recipient, amount_inr, sender_name, upi_vpa, payment_status, invite_source, ip_hash)
    VALUES (?, ?, ?, ?, ?, ?, 'completed', ?, ?)
  `),
  listRsvps: db.prepare(`
    SELECT id, name, phone, attending, guest_count, guest_count_label, events, message, invite_type, created_at
    FROM rsvps
    ORDER BY id DESC
  `),
  listGifts: db.prepare(`
    SELECT id, gift_id, gift_title, recipient, amount_inr, sender_name, upi_vpa, payment_status, invite_source, created_at
    FROM registry_gifts
    ORDER BY id DESC
  `),
  rsvpStats: db.prepare(`
    SELECT
      COUNT(*) AS total_responses,
      SUM(CASE WHEN attending LIKE '%accept%' THEN 1 ELSE 0 END) AS accepted_responses,
      SUM(CASE WHEN attending LIKE '%decline%' THEN 1 ELSE 0 END) AS declined_responses,
      COALESCE(SUM(CASE WHEN attending LIKE '%accept%' THEN guest_count ELSE 0 END), 0) AS total_attending_guests,
      SUM(CASE WHEN invite_type = 'all' THEN 1 ELSE 0 END) AS all_events_count,
      SUM(CASE WHEN invite_type = 'groom' THEN 1 ELSE 0 END) AS groom_events_count,
      SUM(CASE WHEN invite_type = 'reception' THEN 1 ELSE 0 END) AS reception_count,
      SUM(CASE WHEN invite_type = 'reception_rewa' THEN 1 ELSE 0 END) AS reception_rewa_count
    FROM rsvps
  `),
  giftStats: db.prepare(`
    SELECT
      COUNT(*) AS total_gifts,
      COALESCE(SUM(amount_inr), 0) AS total_amount_inr,
      COALESCE(SUM(CASE WHEN recipient = 'gehena' THEN amount_inr ELSE 0 END), 0) AS gehena_amount_inr,
      COALESCE(SUM(CASE WHEN recipient = 'adarsh' THEN amount_inr ELSE 0 END), 0) AS adarsh_amount_inr,
      COALESCE(SUM(CASE WHEN recipient = 'combined' THEN amount_inr ELSE 0 END), 0) AS combined_amount_inr
    FROM registry_gifts
    WHERE payment_status = 'completed'
  `),
  deleteRsvp: db.prepare(`DELETE FROM rsvps WHERE id = ?`),
  deleteGift: db.prepare(`DELETE FROM registry_gifts WHERE id = ?`)
};

export function insertRsvp(input: {
  name: string;
  phone: string;
  attending: string;
  guestCount: number;
  guestCountLabel: string;
  events: string;
  message: string;
  inviteType: string;
  ipHash: string;
}): { id: number } {
  const res = stmts.insertRsvp.run(
    input.name,
    input.phone,
    input.attending,
    input.guestCount,
    input.guestCountLabel,
    input.events,
    input.message,
    input.inviteType,
    input.ipHash
  );
  return { id: Number(res.lastInsertRowid) };
}

export function insertRegistryGift(input: {
  giftId: string;
  giftTitle: string;
  recipient: GiftRecipient;
  amountInr: number;
  senderName: string;
  upiVpa: string;
  inviteSource: string;
  ipHash: string;
}): { id: number } {
  const res = stmts.insertGift.run(
    input.giftId,
    input.giftTitle,
    input.recipient,
    input.amountInr,
    input.senderName,
    input.upiVpa,
    input.inviteSource,
    input.ipHash
  );
  return { id: Number(res.lastInsertRowid) };
}

export function getDashboardData(): DashboardData {
  const rsvps = stmts.listRsvps.all().map((row) => ({ ...row })) as unknown as RsvpRecord[];
  const gifts = stmts.listGifts.all().map((row) => ({ ...row })) as unknown as GiftRecord[];
  const rsvpSummary = { ...stmts.rsvpStats.get() };
  const giftSummary = { ...stmts.giftStats.get() };

  return {
    summary: {
      totalResponses: Number(rsvpSummary.total_responses || 0),
      acceptedResponses: Number(rsvpSummary.accepted_responses || 0),
      declinedResponses: Number(rsvpSummary.declined_responses || 0),
      totalAttendingGuests: Number(rsvpSummary.total_attending_guests || 0),
      allEventsCount: Number(rsvpSummary.all_events_count || 0),
      groomEventsCount: Number(rsvpSummary.groom_events_count || 0),
      receptionCount: Number(rsvpSummary.reception_count || 0),
      receptionRewaCount: Number(rsvpSummary.reception_rewa_count || 0),
      totalGifts: Number(giftSummary.total_gifts || 0),
      totalAmountInr: Number(giftSummary.total_amount_inr || 0),
      gehenaAmountInr: Number(giftSummary.gehena_amount_inr || 0),
      adarshAmountInr: Number(giftSummary.adarsh_amount_inr || 0),
      combinedAmountInr: Number(giftSummary.combined_amount_inr || 0)
    },
    rsvps,
    gifts
  };
}

export function deleteRsvp(id: number): boolean {
  return stmts.deleteRsvp.run(id).changes > 0;
}

export function deleteGift(id: number): boolean {
  return stmts.deleteGift.run(id).changes > 0;
}
