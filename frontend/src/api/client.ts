import type { DashboardResponse, GiftRecipient, InviteType, SessionState } from '../types';

export async function fetchSession(pathname: string): Promise<SessionState> {
  const res = await fetch(`/api/session?path=${encodeURIComponent(pathname)}`, {
    credentials: 'same-origin',
    cache: 'no-store'
  });
  return (await res.json()) as SessionState;
}

export async function adminLogin(key: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ key })
  });
  return (await res.json().catch(() => ({ ok: false, error: 'Request failed' }))) as {
    ok: boolean;
    error?: string;
  };
}

export async function adminLogout(): Promise<void> {
  await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
}

export async function fetchAdminDashboard(): Promise<DashboardResponse | null> {
  const res = await fetch('/api/admin/dashboard', {
    credentials: 'same-origin',
    cache: 'no-store'
  });
  if (res.status === 401 || res.status === 403) return null;
  return (await res.json()) as DashboardResponse;
}

export async function deleteAdminRsvp(id: number): Promise<boolean> {
  const res = await fetch(`/api/admin/rsvps/${id}`, {
    method: 'DELETE',
    credentials: 'same-origin'
  });
  return res.ok;
}

export async function deleteAdminGift(id: number): Promise<boolean> {
  const res = await fetch(`/api/admin/gifts/${id}`, {
    method: 'DELETE',
    credentials: 'same-origin'
  });
  return res.ok;
}

export async function submitRsvp(payload: {
  name: string;
  phone: string;
  attending: string;
  guests: string;
  events: string;
  message: string;
  inviteType: InviteType;
}): Promise<{ ok: boolean; id?: number; error?: string }> {
  const res = await fetch('/api/rsvp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(payload)
  });
  const data = (await res.json().catch(() => ({ ok: false }))) as {
    ok?: boolean;
    id?: number;
    error?: string;
  };
  return { ok: Boolean(res.ok && data.ok), id: data.id, error: data.error };
}

export async function confirmRegistryPayment(payload: {
  giftId: string;
  giftTitle: string;
  recipient: GiftRecipient;
  amountInr: number;
  senderName: string;
  upiVpa: string;
}): Promise<boolean> {
  const res = await fetch('/api/registry/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(payload)
  });
  return res.ok;
}
