export type RouteKey = 'all' | 'groom' | 'reception' | 'reception_rewa' | 'registry';
export type Scope = RouteKey | 'admin';
export type GiftRecipient = 'gehena' | 'adarsh' | 'combined';

export interface SessionPayload {
  scope: Scope;
  iat: number;
}

export interface UpiTarget {
  pa: string;
  pn: string;
}

export interface UpiConfig {
  gehena: UpiTarget;
  adarsh: UpiTarget;
  combined: UpiTarget;
}

export interface HashedRoutes {
  hashes: Record<RouteKey, string>;
  paths: Record<RouteKey, string>;
}

export interface RsvpRecord {
  id: number;
  name: string;
  phone: string;
  attending: string;
  guest_count: number;
  guest_count_label: string;
  events: string;
  message: string;
  invite_type: string;
  created_at: string;
}

export interface GiftRecord {
  id: number;
  gift_id: string;
  gift_title: string;
  recipient: GiftRecipient;
  amount_inr: number;
  sender_name: string;
  upi_vpa: string;
  payment_status: string;
  invite_source: string;
  created_at: string;
}

export interface DashboardSummary {
  totalResponses: number;
  acceptedResponses: number;
  declinedResponses: number;
  totalAttendingGuests: number;
  allEventsCount: number;
  groomEventsCount: number;
  receptionCount: number;
  receptionRewaCount: number;
  totalGifts: number;
  totalAmountInr: number;
  gehenaAmountInr: number;
  adarshAmountInr: number;
  combinedAmountInr: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  rsvps: RsvpRecord[];
  gifts: GiftRecord[];
}
