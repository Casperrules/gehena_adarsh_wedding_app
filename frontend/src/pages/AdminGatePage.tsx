import React, { useState } from 'react';
import { adminLogin } from '../api/client';

interface AdminGatePageProps {
  onUnlocked: () => void;
}

export const AdminGatePage: React.FC<AdminGatePageProps> = ({ onUnlocked }) => {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!key.trim()) return;
    setLoading(true);
    try {
      const res = await adminLogin(key.trim());
      if (res.ok) {
        try {
          localStorage.removeItem('wedding_frozen_invite');
        } catch {
          // ignore
        }
        onUnlocked();
      } else {
        setError(res.error || 'Invalid admin key. Please try again.');
        setLoading(false);
      }
    } catch {
      setError('Connection error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="gate-shell">
      <main className="gate-card">
        <div className="gate-monogram" aria-hidden="true">A&amp;G</div>
        <p className="gate-kicker">Private Access</p>
        <h1 className="gate-title">Wedding Portal</h1>
        <p className="gate-sub">Enter the secret admin key to manage invitations, RSVPs &amp; registry.</p>

        <form className="gate-form" onSubmit={handleSubmit} autoComplete="off">
          <label className="sr-only" htmlFor="adminKeyInput">Admin Key</label>
          <input
            id="adminKeyInput"
            type="password"
            required
            autoFocus
            placeholder="Enter Admin Key"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <p className="form-error" role="alert">{error}</p>
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? 'Verifying…' : 'Unlock Portal'}
          </button>
        </form>

        <p className="gate-hint">
          Invited guests: please open the personal invitation link sent to you.
        </p>
      </main>
    </div>
  );
};
