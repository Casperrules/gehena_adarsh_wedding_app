import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// Load root .env (works in both src/ and dist/)
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });
dotenv.config();

import * as db from './db';
import {
  COOKIE_NAME,
  getHashedRoutes,
  getHomePathForScope,
  hashIp,
  isRouteAllowedForScope,
  resolveHashToRouteKey,
  signScopeToken,
  verifyAdminKey,
  verifyScopeToken
} from './security';
import type { GiftRecipient, RouteKey, Scope, SessionPayload, UpiConfig } from './types';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const IMAGES_DIR = path.join(REPO_ROOT, 'assets');
const FRONTEND_DIST = path.join(REPO_ROOT, 'frontend', 'dist');
const FRONTEND_INDEX = path.join(FRONTEND_DIST, 'index.html');

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        frameSrc: ["'self'", 'https://maps.google.com', 'https://www.google.com'],
        connectSrc: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: null
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(cookieParser());

// Static wedding media assets (/assets and /v/assets) + Vite compiled JS/CSS bundle (/app-assets)
const assetCacheOpts = { maxAge: '7d', etag: true, index: false, dotfiles: 'deny' as const };
app.use('/assets', express.static(IMAGES_DIR, assetCacheOpts));
app.use('/v/assets', express.static(IMAGES_DIR, assetCacheOpts));
app.use(
  '/app-assets',
  express.static(path.join(FRONTEND_DIST, 'app-assets'), {
    maxAge: '30d',
    immutable: true,
    index: false
  })
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many attempts. Please try again in a few minutes.' }
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many submissions. Please try again shortly.' }
});

function isHttps(req: Request): boolean {
  return Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
}

function setScopeCookie(res: Response, req: Request, scope: Scope): void {
  res.cookie(COOKIE_NAME, signScopeToken(scope), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps(req),
    maxAge: 180 * 24 * 60 * 60 * 1000,
    path: '/'
  });
}

function clearScopeCookie(res: Response, req: Request): void {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps(req),
    path: '/'
  });
}

function getSession(req: Request): SessionPayload | null {
  return verifyScopeToken(req.cookies?.[COOKIE_NAME]);
}

function setNoStore(res: Response): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

function getUpiConfig(): UpiConfig {
  return {
    gehena: {
      pa: (process.env.UPI_GEHENA || 'gehena@upi').trim(),
      pn: (process.env.UPI_GEHENA_NAME || 'Gehena Rajpurohit').trim()
    },
    adarsh: {
      pa: (process.env.UPI_ADARSH || 'adarsh@upi').trim(),
      pn: (process.env.UPI_ADARSH_NAME || 'Adarsh Dubey').trim()
    },
    combined: {
      pa: (process.env.UPI_COMBINED || 'adarshgehena@upi').trim(),
      pn: (process.env.UPI_COMBINED_NAME || 'Adarsh and Gehena').trim()
    }
  };
}

function sendSpa(res: Response, status = 200): void {
  setNoStore(res);
  if (!fs.existsSync(FRONTEND_INDEX)) {
    res
      .status(503)
      .type('text/plain')
      .send('Frontend build not found. Run "npm run build" in the project root.');
    return;
  }
  res.status(status).sendFile(FRONTEND_INDEX);
}

function sendNotFound(res: Response): void {
  setNoStore(res);
  res
    .status(404)
    .type('html')
    .send(
      `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Invitation Not Found</title><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;font-family:Georgia,serif;background:linear-gradient(180deg,#fff,#fdecf2);color:#3d2930;text-align:center}.box{max-width:360px;padding:30px 22px;border-radius:22px;background:#fff;border:1.5px solid rgba(197,155,67,.5);box-shadow:0 14px 36px rgba(170,76,108,.1)}h1{font-size:22px;color:#b4476c;margin:0 0 8px}p{font-size:16px;color:#70555e;margin:0;line-height:1.5}</style></head><body><main class="box"><h1>Private Invitation</h1><p>This link is invalid or unavailable. Please open the exact invitation link shared with you.</p></main></body></html>`
    );
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getSession(req);
  if (!session || session.scope !== 'admin') {
    res.status(403).json({ ok: false, error: 'Admin access required.' });
    return;
  }
  next();
}

/* =========================================================
   HEALTH CHECK
   ========================================================= */
app.get('/healthz', (_req, res) => {
  res.json({ ok: true });
});

/* =========================================================
   SESSION & CAPABILITY RESOLUTION API (`/api/session`)
   Called by the React TypeScript frontend on load/navigation.
   Strictly returns ONLY what the caller's signed HttpOnly scope permits.
   ========================================================= */
app.get('/api/session', (req, res) => {
  setNoStore(res);
  const reqPath = typeof req.query.path === 'string' ? req.query.path : '/';
  const { paths } = getHashedRoutes();
  let session = getSession(req);

  // Extract routeKey if path is /v/<hash>
  let requestedRouteKey: RouteKey | null = null;
  const match = reqPath.match(/^\/v\/([A-Za-z0-9]+)\/?$/);
  if (match) {
    requestedRouteKey = resolveHashToRouteKey(match[1]);
  }

  // First-time visit via Vite dev proxy or direct SPA load on a valid /v/<hash>
  if (!session && requestedRouteKey) {
    setScopeCookie(res, req, requestedRouteKey);
    session = { scope: requestedRouteKey, iat: Date.now() };
  }

  // Unauthenticated visitor at `/` -> show Admin Key gate (zero invite routes leaked)
  if (!session) {
    if (reqPath === '/' || reqPath === '') {
      res.json({
        scope: null,
        view: 'gate',
        redirectTo: null,
        homePath: null,
        registryUrl: null,
        backUrl: null,
        backLabel: null
      });
      return;
    }
    res.status(404).json({
      scope: null,
      view: 'not-found',
      redirectTo: null
    });
    return;
  }

  // Admin session: full access to dashboard and all hashed routes
  if (session.scope === 'admin') {
    const view = requestedRouteKey ?? 'dashboard';

    res.json({
      scope: 'admin',
      view,
      redirectTo: null,
      homePath: '/',
      registryUrl: paths.registry,
      backUrl: '/',
      backLabel: 'Admin Hub',
      upi: getUpiConfig(),
      adminRoutes: paths
    });
    return;
  }

  // Guest session ('all' | 'groom' | 'reception' | 'reception_rewa' | 'registry'):
  const homePath = getHomePathForScope(session.scope);

  // If guest tries to open `/`, or an unauthorized hash, or unknown path -> hard redirect back!
  if (!requestedRouteKey || !isRouteAllowedForScope(session.scope, requestedRouteKey)) {
    res.json({
      scope: session.scope,
      view: 'redirect',
      redirectTo: homePath,
      homePath
    });
    return;
  }

  // Direct registry link (`scope === 'registry'`): ZERO invite URLs ever exposed, backUrl is strictly null!
  if (session.scope === 'registry') {
    res.json({
      scope: 'registry',
      view: 'registry',
      redirectTo: null,
      homePath: paths.registry,
      registryUrl: paths.registry,
      backUrl: null,
      backLabel: null,
      upi: getUpiConfig()
    });
    return;
  }

  const backLabels: Record<Exclude<RouteKey, 'registry'>, string> = {
    all: 'Wedding Invite',
    groom: 'विवाह निमंत्रण · Wedding Invite',
    reception: 'Bengaluru Reception',
    reception_rewa: 'रीवा स्वागत समारोह · Reception'
  };

  // Locked invite guest: can ONLY view their own invite and the common registry (back -> their own invite)
  res.json({
    scope: session.scope,
    view: requestedRouteKey,
    redirectTo: null,
    homePath,
    registryUrl: paths.registry,
    backUrl: homePath,
    backLabel: backLabels[session.scope],
    upi: getUpiConfig()
  });
});

/* =========================================================
   GUEST WRITE APIs (SQL RSVP & CONFIRMED REGISTRY PAYMENTS)
   ========================================================= */
app.post('/api/rsvp', writeLimiter, (req, res) => {
  const session = getSession(req);
  if (!session || session.scope === 'registry') {
    res.status(403).json({ ok: false, error: 'Valid invitation session required.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const name = String(body.name || '').trim().slice(0, 100);
  const phone = String(body.phone || '').trim().slice(0, 32);
  const attendingRaw = String(body.attending || '').trim();
  const attending = attendingRaw.toLowerCase().includes('decline')
    ? 'Regretfully declines'
    : 'Joyfully accepts';
  const guestLabel = String(body.guests || '1').trim().slice(0, 10);
  const parsedCount = Math.max(1, Math.min(20, parseInt(guestLabel, 10) || 1));
  const events = String(body.events || '').trim().slice(0, 200);
  const message = String(body.message || '').trim().slice(0, 500);

  if (!name) {
    res.status(400).json({ ok: false, error: 'Name is required.' });
    return;
  }

  // Server authoritatively enforces inviteType from guest's frozen cookie
  const ALLOWED_RSVP_TYPES = new Set(['all', 'groom', 'reception', 'reception_rewa']);
  const requestedType = typeof body.inviteType === 'string' ? body.inviteType : 'all';
  const inviteType =
    session.scope === 'admin'
      ? ALLOWED_RSVP_TYPES.has(requestedType)
        ? requestedType
        : 'all'
      : session.scope;

  const defaultEventLabel =
    inviteType === 'reception'
      ? 'Bengaluru Reception (9 Feb · 7:00–10:00 PM)'
      : inviteType === 'reception_rewa'
      ? 'Rewa Reception (13 Feb · 12:00–4:00 PM)'
      : events || 'All Events';

  const finalEvents =
    inviteType === 'reception' || inviteType === 'reception_rewa'
      ? defaultEventLabel
      : events || 'All Events';

  const created = db.insertRsvp({
    name,
    phone,
    attending,
    guestCount: parsedCount,
    guestCountLabel: guestLabel || String(parsedCount),
    events: finalEvents,
    message,
    inviteType,
    ipHash: hashIp(req.ip)
  });

  res.status(201).json({
    ok: true,
    id: created.id,
    rsvp: {
      id: created.id,
      name,
      attending,
      guests: guestLabel || String(parsedCount),
      events: finalEvents,
      inviteType
    }
  });
});

app.post('/api/registry/confirm', writeLimiter, (req, res) => {
  const session = getSession(req);
  if (!session) {
    res.status(403).json({ ok: false, error: 'Valid invitation session required.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const giftId = String(body.giftId || '').trim().slice(0, 64);
  const giftTitle = String(body.giftTitle || '').trim().slice(0, 120);
  const recipientRaw = String(body.recipient || '').trim().toLowerCase();
  const amountInr = Math.floor(Number(body.amountInr));
  const senderName = String(body.senderName || '').trim().slice(0, 100);
  const upiVpa = String(body.upiVpa || '').trim().slice(0, 100);

  if (!giftId || !giftTitle) {
    res.status(400).json({ ok: false, error: 'Gift details are required.' });
    return;
  }
  if (!['gehena', 'adarsh', 'combined'].includes(recipientRaw)) {
    res.status(400).json({ ok: false, error: 'Invalid recipient.' });
    return;
  }
  if (!Number.isFinite(amountInr) || amountInr < 1 || amountInr > 500000) {
    res.status(400).json({ ok: false, error: 'Invalid gift amount.' });
    return;
  }

  const created = db.insertRegistryGift({
    giftId,
    giftTitle,
    recipient: recipientRaw as GiftRecipient,
    amountInr,
    senderName,
    upiVpa,
    inviteSource: session.scope,
    ipHash: hashIp(req.ip)
  });

  res.status(201).json({ ok: true, id: created.id });
});

/* =========================================================
   ADMIN AUTH & SQL DASHBOARD APIs
   ========================================================= */
app.post('/api/admin/login', authLimiter, (req, res) => {
  const key = req.body && typeof req.body.key === 'string' ? req.body.key : '';
  if (!verifyAdminKey(key)) {
    res.status(401).json({ ok: false, error: 'Incorrect admin key.' });
    return;
  }
  setScopeCookie(res, req, 'admin');
  res.json({ ok: true });
});

app.post('/api/admin/logout', (req, res) => {
  clearScopeCookie(res, req);
  res.json({ ok: true });
});

app.get('/api/admin/dashboard', requireAdmin, (req, res) => {
  setNoStore(res);
  const data = db.getDashboardData();
  const routes = getHashedRoutes();
  const configuredBase = (process.env.BASE_URL || '').trim().replace(/\/+$/, '');
  const detectedOrigin = `${req.protocol}://${req.get('host')}`;

  res.json({
    ok: true,
    baseUrl: configuredBase || detectedOrigin,
    routes,
    summary: data.summary,
    rsvps: data.rsvps,
    gifts: data.gifts
  });
});

app.delete('/api/admin/rsvps/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isFinite(id) || id < 1) {
    res.status(400).json({ ok: false });
    return;
  }
  res.json({ ok: db.deleteRsvp(id) });
});

app.delete('/api/admin/gifts/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isFinite(id) || id < 1) {
    res.status(400).json({ ok: false });
    return;
  }
  res.json({ ok: db.deleteGift(id) });
});

/* =========================================================
   HARD SERVER-SIDE ROUTE GUARDS FOR SPA ENTRYPOINTS
   ========================================================= */
app.get('/', (req, res) => {
  setNoStore(res);

  // 1. Admin secret key passed in URL: /?key=<ADMIN_KEY>
  if (typeof req.query.key === 'string' && req.query.key.trim().length > 0) {
    if (verifyAdminKey(req.query.key)) {
      setScopeCookie(res, req, 'admin');
      res.redirect(302, '/');
      return;
    }
    const existing = getSession(req);
    if (existing && existing.scope !== 'admin') {
      res.redirect(302, getHomePathForScope(existing.scope));
      return;
    }
    sendSpa(res, 401);
    return;
  }

  // 2. Check existing signed cookie
  const session = getSession(req);
  if (session) {
    if (session.scope === 'admin') {
      sendSpa(res, 200);
      return;
    }
    // Hard restriction: invited guests CANNOT access `/` even if they edit the URL bar!
    res.redirect(302, getHomePathForScope(session.scope));
    return;
  }

  // 3. Fresh visitor -> serves SPA which displays Admin Key Gate input
  sendSpa(res, 200);
});

app.get('/v/:hash', (req, res) => {
  const routeKey = resolveHashToRouteKey(req.params.hash);
  const session = getSession(req);

  if (!routeKey) {
    if (session) {
      res.redirect(302, getHomePathForScope(session.scope));
      return;
    }
    sendNotFound(res);
    return;
  }

  if (session) {
    if (session.scope !== 'admin' && !isRouteAllowedForScope(session.scope, routeKey)) {
      // Guest tried to access an unauthorized invite route -> bounce straight back!
      res.redirect(302, getHomePathForScope(session.scope));
      return;
    }
  } else {
    // First load: freeze this browser's capability scope on the server!
    setScopeCookie(res, req, routeKey);
  }

  sendSpa(res, 200);
});

// Catch-all: strictly bounce locked guests back to their frozen page
app.use((req, res) => {
  const session = getSession(req);
  if (session) {
    res.redirect(302, getHomePathForScope(session.scope));
    return;
  }
  sendNotFound(res);
});

app.listen(PORT, '0.0.0.0', () => {
  const { paths } = getHashedRoutes();
  const base = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
  console.log(`\n✨ Gehena & Adarsh Wedding Backend API running on port ${PORT}`);
  console.log(`   SQLite DB:           ${db.DB_PATH}`);
  console.log(`   Admin Gate:          ${base}/`);
  console.log(`   Bride All-Events:    ${base}${paths.all}`);
  console.log(`   Groom All-Events:    ${base}${paths.groom}`);
  console.log(`   BLR Reception Only:  ${base}${paths.reception}`);
  console.log(`   Rewa Reception Only: ${base}${paths.reception_rewa}`);
  console.log(`   Common Registry:     ${base}${paths.registry}\n`);
});
