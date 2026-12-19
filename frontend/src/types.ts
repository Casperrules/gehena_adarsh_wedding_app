export type InviteType = 'all' | 'groom' | 'reception' | 'reception_rewa';
export type RouteKey = InviteType | 'registry';
export type Scope = RouteKey | 'admin' | null;
export type ViewKind = 'gate' | 'dashboard' | RouteKey | 'redirect' | 'not-found';
export type GiftRecipient = 'gehena' | 'adarsh' | 'combined';

export interface UpiTarget {
  pa: string;
  pn: string;
}

export interface UpiConfig {
  gehena: UpiTarget;
  adarsh: UpiTarget;
  combined: UpiTarget;
}

export interface RoutePaths {
  all: string;
  groom: string;
  reception: string;
  reception_rewa: string;
  registry: string;
}

export interface SessionState {
  scope: Scope;
  view: ViewKind;
  redirectTo: string | null;
  homePath: string | null;
  registryUrl: string | null;
  backUrl: string | null;
  backLabel: string | null;
  upi?: UpiConfig;
  adminRoutes?: RoutePaths;
}

export interface GiftItem {
  id: string;
  title: string;
  desc: string;
  icon: string;
  defaultAmt: number;
  featured?: boolean;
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

export interface DashboardResponse {
  ok: boolean;
  baseUrl: string;
  routes: {
    hashes: RoutePaths;
    paths: RoutePaths;
  };
  summary: {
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
  };
  rsvps: RsvpRecord[];
  gifts: GiftRecord[];
}
