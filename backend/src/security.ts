import crypto from 'node:crypto';
import type { HashedRoutes, RouteKey, Scope, SessionPayload } from './types';

export const COOKIE_NAME = 'inv_scope';
const VALID_SCOPES = new Set<Scope>([
  'all',
  'groom',
  'reception',
  'reception_rewa',
  'registry',
  'admin'
]);

function getSecret(envName: string, fallbackLabel: string): string {
  const val = process.env[envName];
  if (val && val.trim().length >= 8) return val.trim();
  return crypto
    .createHash('sha256')
    .update(`dev-fallback-${fallbackLabel}-${__dirname}`)
    .digest('hex');
}

function makeRouteHash(routeLabel: string): string {
  const secret = getSecret('ROUTE_SECRET', 'route');
  return crypto
    .createHmac('sha256', secret)
    .update(`wedding-route-v1:${routeLabel}`)
    .digest('base64url')
    .replace(/[-_]/g, (m) => (m === '-' ? 'a' : 'z'))
    .slice(0, 14);
}

export function getHashedRoutes(): HashedRoutes {
  // Keep original 3 hashes deterministic & unchanged so already-shared links never break
  const allHash = makeRouteHash('all-events-invite');
  const groomHash = makeRouteHash('groom-all-events-invite');
  const receptionHash = makeRouteHash('reception-only-invite');
  const receptionRewaHash = makeRouteHash('rewa-reception-only-invite');
  const registryHash = makeRouteHash('wedding-registry');

  return {
    hashes: {
      all: allHash,
      groom: groomHash,
      reception: receptionHash,
      reception_rewa: receptionRewaHash,
      registry: registryHash
    },
    paths: {
      all: `/v/${allHash}`,
      groom: `/v/${groomHash}`,
      reception: `/v/${receptionHash}`,
      reception_rewa: `/v/${receptionRewaHash}`,
      registry: `/v/${registryHash}`
    }
  };
}

export function resolveHashToRouteKey(hash: string): RouteKey | null {
  if (!hash || typeof hash !== 'string') return null;
  const { hashes } = getHashedRoutes();
  const entries = Object.entries(hashes) as [RouteKey, string][];
  for (const [key, expected] of entries) {
    const a = Buffer.from(hash);
    const b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return key;
    }
  }
  return null;
}

export function signScopeToken(scope: Scope): string {
  if (!VALID_SCOPES.has(scope)) {
    throw new Error(`Invalid scope: ${scope}`);
  }
  const secret = getSecret('SESSION_SECRET', 'session');
  const payload = Buffer.from(JSON.stringify({ s: scope, t: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyScopeToken(token: unknown): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!payload || !sig) return null;

  const secret = getSecret('SESSION_SECRET', 'session');
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      s?: Scope;
      t?: number;
    };
    if (parsed && parsed.s && VALID_SCOPES.has(parsed.s)) {
      return { scope: parsed.s, iat: parsed.t || 0 };
    }
  } catch {
    return null;
  }
  return null;
}

export function verifyAdminKey(candidate: unknown): boolean {
  const configured = (process.env.ADMIN_KEY || '').trim();
  if (!configured || !candidate || typeof candidate !== 'string') return false;
  const a = crypto.createHash('sha256').update(candidate.trim()).digest();
  const b = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

export function isRouteAllowedForScope(scope: Scope, routeKey: RouteKey): boolean {
  if (scope === 'admin') return true;
  if (scope === 'registry') return routeKey === 'registry';
  // Every invite guest can ONLY access their own frozen invite + the common registry
  return routeKey === scope || routeKey === 'registry';
}

export function getHomePathForScope(scope: Scope): string {
  const { paths } = getHashedRoutes();
  if (scope === 'admin') return '/';
  return paths[scope];
}

export function hashIp(ip: string | undefined): string {
  const secret = getSecret('SESSION_SECRET', 'ip');
  return crypto
    .createHmac('sha256', secret)
    .update(String(ip || ''))
    .digest('hex')
    .slice(0, 16);
}
