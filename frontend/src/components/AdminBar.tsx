import React from 'react';
import type { SessionState } from '../types';

interface AdminBarProps {
  session: SessionState;
  onNavigate: (path: string) => void;
}

export const AdminBar: React.FC<AdminBarProps> = ({ session, onNavigate }) => {
  if (session.scope !== 'admin' || !session.adminRoutes) return null;

  const items = [
    { label: 'Hub', path: '/', active: session.view === 'dashboard' },
    { label: 'Bride Full', path: session.adminRoutes.all, active: session.view === 'all' },
    { label: 'Groom Full', path: session.adminRoutes.groom, active: session.view === 'groom' },
    { label: 'BLR Recp', path: session.adminRoutes.reception, active: session.view === 'reception' },
    { label: 'Rewa Recp', path: session.adminRoutes.reception_rewa, active: session.view === 'reception_rewa' },
    { label: 'Registry', path: session.adminRoutes.registry, active: session.view === 'registry' }
  ];

  return (
    <nav className="admin-float-bar" aria-label="Admin navigation">
      {items.map((item) => (
        <a
          key={item.path}
          href={item.path}
          className={item.active ? 'active' : ''}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(item.path);
          }}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
};
