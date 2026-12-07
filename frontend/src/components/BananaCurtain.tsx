import React, { useEffect, useState } from 'react';

interface BananaCurtainProps {
  subtitle: string;
  onOpened?: () => void;
}

export const BananaCurtain: React.FC<BananaCurtainProps> = ({ subtitle, onOpened }) => {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!open) {
      document.body.classList.add('locked');
    }
    return () => {
      document.body.classList.remove('locked');
    };
  }, [open]);

  const handleOpen = () => {
    if (open) return;
    setOpen(true);
    document.body.classList.remove('locked');
    document.body.classList.add('revealed');
    onOpened?.();
    window.setTimeout(() => setGone(true), 2700);
  };

  if (gone) return null;

  return (
    <div
      className={`curtain${open ? ' open' : ''}`}
      role="button"
      tabIndex={0}
      aria-label="Tap to open the invitation"
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
    >
      <div className="curtain-backdrop" />
      <div className="curtain-half left">
        <div className="panel" />
      </div>
      <div className="curtain-half right">
        <div className="panel" />
      </div>
      <div className="curtain-top">
        <small>{subtitle}</small>
        <span>Adarsh &amp; Gehena</span>
      </div>
      <div className="seal-wrap">
        <div className="seal">
          <span className="seal-initials">A&amp;G</span>
        </div>
        <div className="seal-hint">TAP TO OPEN</div>
      </div>
    </div>
  );
};
