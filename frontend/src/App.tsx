import React, { useCallback, useEffect, useState } from 'react';
import { fetchSession } from './api/client';
import { AdminBar } from './components/AdminBar';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminGatePage } from './pages/AdminGatePage';
import { AllEventsInvitePage } from './pages/AllEventsInvitePage';
import { ReceptionInvitePage } from './pages/ReceptionInvitePage';
import { RegistryPage } from './pages/RegistryPage';
import type { SessionState } from './types';

export const App: React.FC = () => {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [session, setSession] = useState<SessionState | null>(null);
  const [loading, setLoading] = useState(true);

  const syncSession = useCallback(async (targetPath: string) => {
    setLoading(true);
    try {
      const s = await fetchSession(targetPath);

      // Server-enforced hard redirect (e.g. guest tried opening / or another invite's hash)
      if (s.view === 'redirect' && s.redirectTo) {
        window.history.replaceState(null, '', s.redirectTo);
        setPathname(s.redirectTo);
        const rechecked = await fetchSession(s.redirectTo);
        setSession(rechecked);
        setLoading(false);
        return;
      }

      // Freeze guest landing path client-side as defense-in-depth (never freeze for admin)
      if (s.scope && s.scope !== 'admin' && s.homePath && s.homePath.startsWith('/v/')) {
        try {
          localStorage.setItem('wedding_frozen_invite', s.homePath);
        } catch {
          // ignore storage errors
        }
      }

      setSession(s);
    } catch {
      setSession({
        scope: null,
        view: 'not-found',
        redirectTo: null,
        homePath: null,
        registryUrl: null,
        backUrl: null,
        backLabel: null
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncSession(pathname);
  }, [pathname, syncSession]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath === window.location.pathname) return;
    window.history.pushState(null, '', nextPath);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setPathname(nextPath);
  }, []);

  if (loading || !session) {
    return (
      <div className="gate-shell">
        <div className="loading-badge">Loading…</div>
      </div>
    );
  }

  return (
    <>
      {session.view === 'gate' && (
        <AdminGatePage
          onUnlocked={() => {
            window.history.replaceState(null, '', '/');
            setPathname('/');
            syncSession('/');
          }}
        />
      )}

      {session.view === 'dashboard' && (
        <AdminDashboardPage
          onNavigate={navigate}
          onLoggedOut={() => {
            window.history.replaceState(null, '', '/');
            setPathname('/');
            syncSession('/');
          }}
        />
      )}

      {session.view === 'all' && (
        <AllEventsInvitePage side="bride" session={session} onNavigate={navigate} />
      )}

      {session.view === 'groom' && (
        <AllEventsInvitePage side="groom" session={session} onNavigate={navigate} />
      )}

      {session.view === 'reception' && (
        <ReceptionInvitePage variant="bangalore" session={session} onNavigate={navigate} />
      )}

      {session.view === 'reception_rewa' && (
        <ReceptionInvitePage variant="rewa" session={session} onNavigate={navigate} />
      )}

      {session.view === 'registry' && (
        <RegistryPage session={session} onNavigate={navigate} />
      )}

      {session.view === 'not-found' && (
        <div className="gate-shell">
          <main className="gate-card">
            <div className="gate-monogram" aria-hidden="true">G&amp;A</div>
            <h1 className="gate-title" style={{ fontSize: 32 }}>Private Invitation</h1>
            <p className="gate-sub">
              This link is invalid or unavailable. Please open the exact invitation link shared with you.
            </p>
          </main>
        </div>
      )}

      <AdminBar session={session} onNavigate={navigate} />
    </>
  );
};
