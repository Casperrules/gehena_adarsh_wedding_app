import React, { useEffect, useState } from 'react';

interface BananaCurtainProps {
  subtitle: string;
  side?: 'bride' | 'groom';
  onOpened?: () => void;
}

export const BananaCurtain: React.FC<BananaCurtainProps> = ({
  subtitle,
  side = 'bride',
  onOpened
}) => {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const isGroom = side === 'groom';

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
        <small className={isGroom ? 'hi-text' : undefined}>{subtitle}</small>
        {isGroom ? (
          <>
            <span className="hi-text">आदर्श एवं गहना</span>
            <em className="curtain-en-sub">Adarsh &amp; Gehena</em>
          </>
        ) : (
          <span>Gehena &amp; Adarsh</span>
        )}
      </div>
      <div className="seal-wrap">
        <div className="seal">
          <span className="seal-initials">{isGroom ? 'A&G' : 'G&A'}</span>
        </div>
        <div className="seal-hint">
          {isGroom ? 'खोलने के लिए टैप करें · TAP TO OPEN' : 'TAP TO OPEN'}
        </div>
      </div>
    </div>
  );
};
