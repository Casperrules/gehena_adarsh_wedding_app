import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminLogout,
  deleteAdminGift,
  deleteAdminRsvp,
  fetchAdminDashboard
} from '../api/client';
import type { DashboardResponse, RsvpRecord } from '../types';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
  onLoggedOut: () => void;
}

const fmtINR = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');
const fmtIST = (sqlUtc: string) => {
  if (!sqlUtc) return '—';
  const d = new Date(sqlUtc.replace(' ', 'T') + 'Z');
  if (Number.isNaN(d.getTime())) return sqlUtc;
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const INVITE_LABELS: Record<string, { label: string; pill: string }> = {
  all: { label: 'Bride · All Events', pill: 'pill-all' },
  groom: { label: 'Groom · All Events (HI)', pill: 'pill-groom' },
  reception: { label: 'BLR Reception', pill: 'pill-reception' },
  reception_rewa: { label: 'Rewa Reception (HI)', pill: 'pill-rewa' }
};

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const cell = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.map(cell).join(','), ...rows.map((r) => r.map(cell).join(','))];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigate,
  onLoggedOut
}) => {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [tab, setTab] = useState<'rsvps' | 'gifts'>('rsvps');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Filters & RSVP detail drawer
  const [rsvpSearch, setRsvpSearch] = useState('');
  const [rsvpTypeFilter, setRsvpTypeFilter] = useState('all-types');
  const [rsvpAttendFilter, setRsvpAttendFilter] = useState('any');
  const [selectedRsvp, setSelectedRsvp] = useState<RsvpRecord | null>(null);
  const [giftSearch, setGiftSearch] = useState('');
  const [giftRecipientFilter, setGiftRecipientFilter] = useState('any');

  const load = useCallback(async () => {
    const res = await fetchAdminDashboard();
    if (!res) {
      onLoggedOut();
      return;
    }
    setData(res);
  }, [onLoggedOut]);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRsvps = useMemo(() => {
    if (!data) return [];
    const q = rsvpSearch.trim().toLowerCase();
    return data.rsvps.filter((r) => {
      if (rsvpTypeFilter !== 'all-types' && r.invite_type !== rsvpTypeFilter) return false;
      if (rsvpAttendFilter === 'accept' && !r.attending.toLowerCase().includes('accept')) return false;
      if (rsvpAttendFilter === 'decline' && !r.attending.toLowerCase().includes('decline')) return false;
      if (q) {
        const hay = `${r.name} ${r.phone} ${r.events} ${r.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data, rsvpSearch, rsvpTypeFilter, rsvpAttendFilter]);

  const filteredGifts = useMemo(() => {
    if (!data) return [];
    const q = giftSearch.trim().toLowerCase();
    return data.gifts.filter((g) => {
      if (giftRecipientFilter !== 'any' && g.recipient !== giftRecipientFilter) return false;
      if (q) {
        const hay = `${g.gift_title} ${g.sender_name} ${g.recipient} ${g.amount_inr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data, giftSearch, giftRecipientFilter]);

  if (!data) {
    return (
      <div className="dash-shell">
        <div className="dash-wrap" style={{ textAlign: 'center', paddingTop: 64 }}>
          <p className="dash-kicker">Loading Command Center…</p>
        </div>
      </div>
    );
  }

  const origin = data.baseUrl || window.location.origin;

  const linkGroups = [
    {
      groupTitle: 'Bride Side & General Invites (English · Gehena & Adarsh)',
      groupClass: 'group-bride',
      cards: [
        {
          badge: 'Bride Side · Full Wedding',
          title: 'All-Events Invite (Bride / General)',
          note: 'Gehena first · English · Haldi @ VR Classics (BLR) · Sangeet & Wedding @ Brindavan Bliss + Registry.',
          path: data.routes.paths.all,
          waText: `You're warmly invited to the wedding celebrations of Gehena & Adarsh! View your invitation here: ${origin}${data.routes.paths.all}`
        },
        {
          badge: 'Bengaluru · Reception Only',
          title: 'Bengaluru Reception-Only Invite',
          note: 'Single page · Gehena first · English · 9 Feb (7:00 PM – 10:00 PM) @ Brindavan Bliss + Registry ONLY.',
          path: data.routes.paths.reception,
          waText: `You're warmly invited to the Bengaluru Wedding Reception of Gehena & Adarsh on 9 Feb 2027 (7:00 PM – 10:00 PM) at Brindavan Bliss! View your invitation here: ${origin}${data.routes.paths.reception}`
        }
      ]
    },
    {
      groupTitle: 'Groom Side / वर पक्ष Invites (Hindi Primary + English · आदर्श एवं गहना)',
      groupClass: 'group-groom',
      cards: [
        {
          badge: 'Groom Side · Full Wedding (HI)',
          title: 'वर पक्ष — संपूर्ण विवाह निमंत्रण',
          note: 'Adarsh first · Hindi primary + English · Haldi @ ShreeJi Vrindavan (Rewa) · Sangeet & Vivah @ Brindavan Bliss (BLR) + Registry.',
          path: data.routes.paths.groom,
          waText: `॥ श्री गणेशाय नमः ॥ आदर्श एवं गहना के शुभ विवाह उत्सव में पधारने हेतु सादर निमंत्रण! You are warmly invited to Adarsh & Gehena's wedding: ${origin}${data.routes.paths.groom}`
        },
        {
          badge: 'Rewa · Reception Only (HI)',
          title: 'रीवा स्वागत समारोह निमंत्रण',
          note: 'Single royal page · Adarsh first · Hindi primary · 13 Feb (12:00 PM – 4:00 PM) @ Hotel Samdariya Gold, Rewa + Registry ONLY.',
          path: data.routes.paths.reception_rewa,
          waText: `॥ श्री गणेशाय नमः ॥ आदर्श एवं गहना के स्वागत समारोह (13 फरवरी 2027, दोपहर 12:00 – सायं 4:00 बजे · होटल समदड़िया गोल्ड, रीवा) में सादर आमंत्रण! Warmly invited to our Rewa Reception: ${origin}${data.routes.paths.reception_rewa}`
        }
      ]
    },
    {
      groupTitle: 'Common Gift Registry (Shared across both sides)',
      groupClass: 'group-registry',
      cards: [
        {
          badge: 'Standalone Direct Gifts',
          title: 'Common Wedding Registry Only',
          note: 'Shared link for both sides. Direct visitors see ONLY the Registry — zero links or access to any invite or Home.',
          path: data.routes.paths.registry,
          waText: `Explore Gehena & Adarsh's Wedding Registry: ${origin}${data.routes.paths.registry}`
        }
      ]
    }
  ];

  return (
    <div className="dash-shell">
      <div className="dash-wrap">
        <header className="dash-topbar">
          <div>
            <p className="dash-kicker">Admin Command Center</p>
            <h1 className="dash-brand">Gehena &amp; Adarsh</h1>
          </div>
          <div className="dash-actions">
            <button type="button" className="dash-btn ghost" onClick={load}>
              Refresh Data
            </button>
            <button
              type="button"
              className="dash-btn primary"
              onClick={async () => {
                await adminLogout();
                try {
                  localStorage.removeItem('wedding_frozen_invite');
                } catch {
                  // ignore
                }
                onLoggedOut();
              }}
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Segregated Shareable Hashed Invite Endpoints */}
        <section className="dash-panel" aria-labelledby="linksHeading">
          <div className="dash-panel-head">
            <div>
              <h2 className="dash-panel-title" id="linksHeading">
                Segregated Private Hashed Invite Links
              </h2>
              <p className="dash-panel-sub">
                Each link freezes the guest&apos;s browser server-side to that exact invite + common registry only.
              </p>
            </div>
          </div>

          {linkGroups.map((grp) => (
            <div className={`dash-link-group ${grp.groupClass}`} key={grp.groupTitle}>
              <h3 className="dash-group-heading">{grp.groupTitle}</h3>
              <div className="dash-links-grid two-col">
                {grp.cards.map((item) => {
                  const fullUrl = `${origin}${item.path}`;
                  return (
                    <article className="dash-link-card" key={item.path}>
                      <span className="dash-link-badge">{item.badge}</span>
                      <h4>{item.title}</h4>
                      <p className="dash-link-note">{item.note}</p>
                      <div className="dash-link-url">{fullUrl}</div>
                      <div className="dash-link-actions">
                        <button
                          type="button"
                          className="dash-btn primary sm"
                          onClick={() => onNavigate(item.path)}
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          className="dash-btn ghost sm"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(fullUrl);
                              setCopiedPath(item.path);
                              window.setTimeout(() => setCopiedPath(null), 1600);
                            } catch {
                              window.prompt('Copy link:', fullUrl);
                            }
                          }}
                        >
                          {copiedPath === item.path ? 'Copied!' : 'Copy Link'}
                        </button>
                        <a
                          className="dash-btn ghost sm"
                          href={`https://wa.me/?text=${encodeURIComponent(item.waText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          WhatsApp
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* Live Summary KPIs */}
        <section className="dash-kpi-grid" aria-label="Wedding summary metrics">
          <div className="dash-kpi">
            <small>Attending Headcount</small>
            <b>{data.summary.totalAttendingGuests}</b>
            <span>
              {data.summary.acceptedResponses} accepted · {data.summary.declinedResponses} declined
            </span>
          </div>
          <div className="dash-kpi">
            <small>Total RSVPs</small>
            <b>{data.summary.totalResponses}</b>
            <span>
              Bride {data.summary.allEventsCount} · Groom {data.summary.groomEventsCount} · BLR {data.summary.receptionCount} · Rewa {data.summary.receptionRewaCount}
            </span>
          </div>
          <div className="dash-kpi">
            <small>Registry Received</small>
            <b>{fmtINR(data.summary.totalAmountInr)}</b>
            <span>
              {data.summary.totalGifts} completed gift{data.summary.totalGifts === 1 ? '' : 's'}
            </span>
          </div>
          <div className="dash-kpi">
            <small>Gift Breakdown</small>
            <b style={{ fontSize: 20, paddingTop: 6 }}>
              {fmtINR(data.summary.combinedAmountInr)} Together
            </b>
            <span>
              Gehena {fmtINR(data.summary.gehenaAmountInr)} · Adarsh {fmtINR(data.summary.adarshAmountInr)}
            </span>
          </div>
        </section>

        {/* SQL Tabular Data */}
        <section className="dash-panel" aria-label="Database records">
          <div className="dash-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              className="dash-tab-btn"
              aria-selected={tab === 'rsvps'}
              onClick={() => setTab('rsvps')}
            >
              RSVPs ({data.rsvps.length})
            </button>
            <button
              type="button"
              role="tab"
              className="dash-tab-btn"
              aria-selected={tab === 'gifts'}
              onClick={() => setTab('gifts')}
            >
              Registry Gifts ({data.gifts.length})
            </button>
          </div>

          {tab === 'rsvps' ? (
            <div>
              {/* Quick Clickable Per-Invite RSVP Breakdown Pills */}
              <div className="rsvp-breakdown-bar" aria-label="Filter RSVPs by invite group">
                {[
                  { key: 'all-types', label: 'All RSVPs', count: data.summary.totalResponses },
                  { key: 'all', label: 'Bride All-Events', count: data.summary.allEventsCount },
                  { key: 'groom', label: 'Groom All-Events (HI)', count: data.summary.groomEventsCount },
                  { key: 'reception', label: 'BLR Reception (9 Feb)', count: data.summary.receptionCount },
                  { key: 'reception_rewa', label: 'Rewa Reception (13 Feb)', count: data.summary.receptionRewaCount }
                ].map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    className={`breakdown-chip${rsvpTypeFilter === chip.key ? ' active' : ''}`}
                    onClick={() => setRsvpTypeFilter(chip.key)}
                  >
                    <span>{chip.label}</span>
                    <b>{chip.count}</b>
                  </button>
                ))}
              </div>

              <div className="dash-toolbar">
                <div className="dash-filters">
                  <input
                    type="search"
                    placeholder="Search name, phone, message…"
                    aria-label="Search RSVPs"
                    value={rsvpSearch}
                    onChange={(e) => setRsvpSearch(e.target.value)}
                  />
                  <select
                    aria-label="Filter by invite type"
                    value={rsvpTypeFilter}
                    onChange={(e) => setRsvpTypeFilter(e.target.value)}
                  >
                    <option value="all-types">All Invite Types</option>
                    <option value="all">Bride · All Events</option>
                    <option value="groom">Groom · All Events (HI)</option>
                    <option value="reception">Bengaluru Reception</option>
                    <option value="reception_rewa">Rewa Reception (HI)</option>
                  </select>
                  <select
                    aria-label="Filter by attendance"
                    value={rsvpAttendFilter}
                    onChange={(e) => setRsvpAttendFilter(e.target.value)}
                  >
                    <option value="any">All Responses</option>
                    <option value="accept">Accepted</option>
                    <option value="decline">Declined</option>
                  </select>
                </div>
                <button
                  type="button"
                  className="dash-btn ghost sm"
                  onClick={() =>
                    downloadCsv(
                      'wedding-rsvps.csv',
                      ['ID', 'Name', 'Invite Type', 'Attendance', 'Guests', 'Events', 'Phone', 'Message', 'Submitted UTC'],
                      data.rsvps.map((r) => [
                        r.id, r.name, r.invite_type, r.attending, r.guest_count_label, r.events, r.phone, r.message, r.created_at
                      ])
                    )
                  }
                >
                  Export CSV
                </button>
              </div>

              <div tabIndex={0} role="region" aria-labelledby="rsvpCaption" className="table-wrapper">
                <table id="rsvpTable" className="dash-table">
                  <caption id="rsvpCaption">Wedding guest RSVP responses</caption>
                  <thead>
                    <tr>
                      <th scope="col">Guest Name</th>
                      <th scope="col">Invite</th>
                      <th scope="col">Response</th>
                      <th scope="col">Guests</th>
                      <th scope="col">Events</th>
                      <th scope="col">Phone</th>
                      <th scope="col">Blessing</th>
                      <th scope="col">Submitted (IST)</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRsvps.length === 0 ? (
                      <tr className="empty-row">
                        <td colSpan={9}>No RSVP responses match your filter yet.</td>
                      </tr>
                    ) : (
                      filteredRsvps.map((r) => {
                        const isAcc = r.attending.toLowerCase().includes('accept');
                        const meta = INVITE_LABELS[r.invite_type] || { label: r.invite_type, pill: 'pill-all' };
                        return (
                          <tr key={r.id}>
                            <th scope="row">{r.name}</th>
                            <td>
                              <span className={`pill ${meta.pill}`}>{meta.label}</span>
                            </td>
                            <td>
                              <span className={`pill ${isAcc ? 'pill-accept' : 'pill-decline'}`}>
                                {r.attending}
                              </span>
                            </td>
                            <td>{r.guest_count_label || r.guest_count}</td>
                            <td>{r.events || '—'}</td>
                            <td>
                              {r.phone ? (
                                <a className="phone-link" href={`tel:${r.phone}`}>
                                  {r.phone}
                                </a>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="blessing-cell">{r.message || '—'}</td>
                            <td className="date-cell">{fmtIST(r.created_at)}</td>
                            <td>
                              <div className="row-actions">
                                <button
                                  type="button"
                                  className="dash-btn ghost sm"
                                  onClick={() => setSelectedRsvp(r)}
                                >
                                  Details
                                </button>
                                <button
                                  type="button"
                                  className="dash-btn danger sm"
                                  onClick={async () => {
                                    if (!window.confirm('Delete this RSVP entry?')) return;
                                    if (await deleteAdminRsvp(r.id)) {
                                      if (selectedRsvp?.id === r.id) setSelectedRsvp(null);
                                      load();
                                    }
                                  }}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <div className="dash-toolbar">
                <div className="dash-filters">
                  <input
                    type="search"
                    placeholder="Search gift, donor name…"
                    aria-label="Search registry gifts"
                    value={giftSearch}
                    onChange={(e) => setGiftSearch(e.target.value)}
                  />
                  <select
                    aria-label="Filter by recipient"
                    value={giftRecipientFilter}
                    onChange={(e) => setGiftRecipientFilter(e.target.value)}
                  >
                    <option value="any">All Recipients</option>
                    <option value="gehena">Gehena</option>
                    <option value="adarsh">Adarsh</option>
                    <option value="combined">Together (Combined)</option>
                  </select>
                </div>
                <button
                  type="button"
                  className="dash-btn ghost sm"
                  onClick={() =>
                    downloadCsv(
                      'wedding-registry-gifts.csv',
                      ['ID', 'Gift', 'Recipient', 'Amount INR', 'From / Blessing', 'UPI VPA', 'Status', 'Source', 'Paid At UTC'],
                      data.gifts.map((g) => [
                        g.id, g.gift_title, g.recipient, g.amount_inr, g.sender_name, g.upi_vpa, g.payment_status, g.invite_source, g.created_at
                      ])
                    )
                  }
                >
                  Export CSV
                </button>
              </div>

              <div tabIndex={0} role="region" aria-labelledby="giftCaption" className="table-wrapper">
                <table id="giftTable" className="dash-table">
                  <caption id="giftCaption">Completed wedding registry gifts</caption>
                  <thead>
                    <tr>
                      <th scope="col">Gift Item</th>
                      <th scope="col">Recipient</th>
                      <th scope="col">Amount</th>
                      <th scope="col">From / Blessing</th>
                      <th scope="col">Status</th>
                      <th scope="col">Source</th>
                      <th scope="col">Paid At (IST)</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGifts.length === 0 ? (
                      <tr className="empty-row">
                        <td colSpan={8}>No completed registry gifts recorded yet.</td>
                      </tr>
                    ) : (
                      filteredGifts.map((g) => (
                        <tr key={g.id}>
                          <th scope="row">{g.gift_title}</th>
                          <td>
                            <span
                              className={`pill ${
                                g.recipient === 'gehena'
                                  ? 'pill-gehena'
                                  : g.recipient === 'adarsh'
                                  ? 'pill-adarsh'
                                  : 'pill-combined'
                              }`}
                            >
                              {g.recipient === 'gehena'
                                ? 'Gehena'
                                : g.recipient === 'adarsh'
                                ? 'Adarsh'
                                : 'Together'}
                            </span>
                          </td>
                          <td className="amt-cell">{fmtINR(g.amount_inr)}</td>
                          <td>{g.sender_name || 'Anonymous Blessing'}</td>
                          <td>
                            <span className="pill pill-completed">{g.payment_status}</span>
                          </td>
                          <td>{g.invite_source}</td>
                          <td className="date-cell">{fmtIST(g.created_at)}</td>
                          <td>
                            <button
                              type="button"
                              className="dash-btn danger sm"
                              onClick={async () => {
                                if (!window.confirm('Delete this registry gift entry?')) return;
                                if (await deleteAdminGift(g.id)) load();
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Full RSVP Details Modal */}
      {selectedRsvp && (
        <div
          className="rsvp-detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rsvpDetailTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRsvp(null);
          }}
        >
          <div className="rsvp-detail-modal">
            <div className="rdm-head">
              <div>
                <span className={`pill ${(INVITE_LABELS[selectedRsvp.invite_type] || { pill: 'pill-all' }).pill}`}>
                  {(INVITE_LABELS[selectedRsvp.invite_type] || { label: selectedRsvp.invite_type }).label}
                </span>
                <h3 id="rsvpDetailTitle">{selectedRsvp.name}</h3>
              </div>
              <button
                type="button"
                className="dash-btn ghost sm"
                onClick={() => setSelectedRsvp(null)}
                aria-label="Close RSVP details"
              >
                ✕
              </button>
            </div>

            <dl className="rdm-grid">
              <div>
                <dt>Attendance</dt>
                <dd>
                  <span
                    className={`pill ${
                      selectedRsvp.attending.toLowerCase().includes('accept')
                        ? 'pill-accept'
                        : 'pill-decline'
                    }`}
                  >
                    {selectedRsvp.attending}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{selectedRsvp.guest_count_label || selectedRsvp.guest_count}</dd>
              </div>
              <div>
                <dt>Events</dt>
                <dd>{selectedRsvp.events || '—'}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  {selectedRsvp.phone ? (
                    <a className="phone-link" href={`tel:${selectedRsvp.phone}`}>
                      {selectedRsvp.phone}
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>
              <div className="rdm-full">
                <dt>Blessing / Message</dt>
                <dd className="rdm-message">{selectedRsvp.message || 'No message added.'}</dd>
              </div>
              <div className="rdm-full">
                <dt>Submitted (IST)</dt>
                <dd>{fmtIST(selectedRsvp.created_at)}</dd>
              </div>
            </dl>

            <div className="rdm-actions">
              {selectedRsvp.phone && (
                <a
                  className="dash-btn ghost sm"
                  href={`https://wa.me/${selectedRsvp.phone.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Message on WhatsApp
                </a>
              )}
              <button
                type="button"
                className="dash-btn danger sm"
                onClick={async () => {
                  if (!window.confirm('Delete this RSVP entry?')) return;
                  if (await deleteAdminRsvp(selectedRsvp.id)) {
                    setSelectedRsvp(null);
                    load();
                  }
                }}
              >
                Delete RSVP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
