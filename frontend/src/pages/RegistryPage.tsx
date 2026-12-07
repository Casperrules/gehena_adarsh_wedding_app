import React, { useCallback, useRef, useState } from 'react';
import { confirmRegistryPayment } from '../api/client';
import { EnvelopeAnimation, type EnvelopeJob } from '../components/EnvelopeAnimation';
import { GiftModal } from '../components/GiftModal';
import type { GiftItem, GiftRecipient, SessionState, UpiConfig } from '../types';
import { SoundFX } from '../utils/soundFx';

interface RegistryPageProps {
  session: SessionState;
  onNavigate: (path: string) => void;
}

const ICONS: Record<string, string> = {
  jhumka: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><path d="M12 7v3"/><path d="M7 15a5 5 0 0 1 10 0Z"/><path d="M8 15v2m4-2v3m4-3v2"/><circle cx="8" cy="18.5" r=".7" fill="currentColor"/><circle cx="12" cy="19.5" r=".7" fill="currentColor"/><circle cx="16" cy="18.5" r=".7" fill="currentColor"/></svg>',
  glow: '<svg viewBox="0 0 24 24"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/><path d="M5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6Z"/></svg>',
  cafe: '<svg viewBox="0 0 24 24"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M7 5c0-1 1-1.5 1-2.5M11 5c0-1 1-1.5 1-2.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M6 9h12l1.2 10a2 2 0 0 1-2 2H6.8a2 2 0 0 1-2-2L6 9Z"/><path d="M9 9V6.5a3 3 0 0 1 6 0V9"/><path d="M10 13h4"/></svg>',
  spa: '<svg viewBox="0 0 24 24"><path d="M12 4c-2.2 3.2-2.2 7.2 0 10.5 2.2-3.3 2.2-7.3 0-10.5Z"/><path d="M12 14.5C8.5 13 6 10 6 6.8c3 .8 5 3.6 6 7.7Z"/><path d="M12 14.5c3.5-1.5 6-4.5 6-7.7-3 .8-5 3.6-6 7.7Z"/><path d="M5 19h14"/></svg>',
  books: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v16h5.5a2.5 2.5 0 0 1 2.5 2.5Z"/></svg>',
  gadget: '<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/></svg>',
  coffee: '<svg viewBox="0 0 24 24"><path d="M6 8h11v7a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4V8Z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2"/><path d="M5 21h13"/><path d="M9.5 4.5v1.5M13.5 4.5v1.5"/></svg>',
  gaming: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="10" rx="4"/><path d="M8 11v4M6 13h4"/><circle cx="15.5" cy="12" r=".8" fill="currentColor"/><circle cx="17.5" cy="14" r=".8" fill="currentColor"/></svg>',
  watch: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.5"/><path d="M12 9.5V12l1.8 1.2"/><path d="M9.5 6.8l.6-3.3h3.8l.6 3.3M9.5 17.2l.6 3.3h3.8l.6-3.3"/></svg>',
  roadtrip: '<svg viewBox="0 0 24 24"><path d="M5 15l1.5-5a2 2 0 0 1 1.9-1.4h7.2a2 2 0 0 1 1.9 1.4L19 15"/><rect x="3.5" y="14.5" width="17" height="4" rx="1.5"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/></svg>',
  chef: '<svg viewBox="0 0 24 24"><path d="M7 13a4 4 0 0 1-.8-7.9A4.5 4.5 0 0 1 15 4.2a4 4 0 0 1 2 7.8V18H7v-5Z"/><path d="M7 18v2h10v-2"/></svg>',
  plane: '<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5Z"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M12 16.5s-2.5-1.6-2.5-3.2a1.5 1.5 0 0 1 2.5-1.1 1.5 1.5 0 0 1 2.5 1.1c0 1.6-2.5 3.2-2.5 3.2Z"/></svg>',
  datenight: '<svg viewBox="0 0 24 24"><path d="M8 3h8l-1 6a3 3 0 0 1-6 0L8 3Z"/><path d="M12 12v8M9 20h6"/><path d="M18.5 5.5l.7 1.3 1.3.7-1.3.7-.7 1.3-.7-1.3-1.3-.7 1.3-.7Z"/></svg>',
  cats: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="15.5" rx="4.2" ry="3.4"/><circle cx="7" cy="10.5" r="1.7"/><circle cx="10.2" cy="8.2" r="1.7"/><circle cx="13.8" cy="8.2" r="1.7"/><circle cx="17" cy="10.5" r="1.7"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8 7l1.5-2.5h5L16 7"/><circle cx="12" cy="13.5" r="3.2"/></svg>'
};

const GIFTS: Record<GiftRecipient, GiftItem[]> = {
  gehena: [
    { id: 'g-saree', title: 'Saree & Jhumkas', desc: 'One more festive look is never enough', icon: 'jhumka', defaultAmt: 2100 },
    { id: 'g-glow', title: 'Bridal Glow Kit', desc: 'Skincare & serums for endless radiance', icon: 'glow', defaultAmt: 1100 },
    { id: 'g-cafe', title: 'Matcha & Cafe Dates', desc: 'Iced lattes, croissants & cozy corners', icon: 'cafe', defaultAmt: 501 },
    { id: 'g-spa', title: 'Spa & Pamper Day', desc: 'Post-wedding relaxation she deserves', icon: 'spa', defaultAmt: 2100 },
    { id: 'g-bag', title: 'Heels & Handbags', desc: 'Stepping into married life in style', icon: 'bag', defaultAmt: 5100 },
    { id: 'g-books', title: 'Cozy Book Shelf', desc: 'Fresh reads for slow Sunday mornings', icon: 'books', defaultAmt: 1100 }
  ],
  adarsh: [
    { id: 'a-gadget', title: 'Tech & Gear Fund', desc: 'That shiny gadget on his wishlist', icon: 'gadget', defaultAmt: 2100 },
    { id: 'a-coffee', title: 'Filter Coffee Stash', desc: 'Fuel for late nights & happy mornings', icon: 'coffee', defaultAmt: 501 },
    { id: 'a-gaming', title: 'Game Night Fund', desc: 'Controllers charged & snacks stocked', icon: 'gaming', defaultAmt: 1100 },
    { id: 'a-watch', title: 'Sneakers & Watch', desc: 'Looking dapper on every date night', icon: 'watch', defaultAmt: 5100 },
    { id: 'a-road', title: 'Scenic Road Trips', desc: 'Playlist up, windows down, pure joy', icon: 'roadtrip', defaultAmt: 2100 },
    { id: 'a-chef', title: 'Chef Mode Toys', desc: 'Wait till you try his Sunday brunch', icon: 'chef', defaultAmt: 1100 }
  ],
  combined: [
    { id: 'c-honeymoon', featured: true, title: 'Fund Our Honeymoon', desc: 'Sunsets, seaside mornings & our very first trip as husband and wife', icon: 'plane', defaultAmt: 5100 },
    { id: 'c-home', title: 'Our First Home Nest', desc: 'Warm lamps, soft rugs & cozy corners', icon: 'home', defaultAmt: 2100 },
    { id: 'c-dates', title: 'Date Night Jar', desc: 'Candlelit dinners & midnight gelato', icon: 'datenight', defaultAmt: 1100 },
    { id: 'c-cats', title: 'Treats for Our 3 Cats', desc: 'Royal feasts & plush beds for the trio', icon: 'cats', defaultAmt: 1100 },
    { id: 'c-memories', title: 'Weekend Escapes', desc: 'Polaroids, hills & brand new stories', icon: 'camera', defaultAmt: 2100 }
  ]
};

const DEFAULT_UPI: UpiConfig = {
  gehena: { pa: 'gehena@upi', pn: 'Gehena Rajpurohit' },
  adarsh: { pa: 'adarsh@upi', pn: 'Adarsh Dubey' },
  combined: { pa: 'adarshgehena@upi', pn: 'Adarsh and Gehena' }
};

const formatINR = (n: number) => '₹' + Number(n).toLocaleString('en-IN');

export const RegistryPage: React.FC<RegistryPageProps> = ({ session, onNavigate }) => {
  const [muted, setMuted] = useState(false);
  const [selectedGift, setSelectedGift] = useState<{ item: GiftItem; side: GiftRecipient } | null>(null);
  const [envelopeJob, setEnvelopeJob] = useState<EnvelopeJob | null>(null);
  const [thankYou, setThankYou] = useState<{ amountInr: number; giftTitle: string } | null>(null);
  const combinedFlipRef = useRef(false);

  const upiConfig = session.upi || DEFAULT_UPI;
  const featuredCombined = GIFTS.combined.find((g) => g.featured);
  const gridCombined = GIFTS.combined.filter((g) => !g.featured);

  // Strict direct-link guarantee: when opened directly via registry link (scope === 'registry'),
  // session.backUrl is null and NO navigation link to any invite is rendered anywhere in the DOM!
  const canReturnToInvite = Boolean(session.backUrl && session.scope !== 'registry');

  const handlePaymentConfirmed = useCallback(
    (payload: {
      gift: GiftItem;
      recipient: GiftRecipient;
      amountInr: number;
      senderName: string;
      upiVpa: string;
    }) => {
      setSelectedGift(null);

      // Persist gift to SQLite database ONLY once payment is confirmed done!
      confirmRegistryPayment({
        giftId: payload.gift.id,
        giftTitle: payload.gift.title,
        recipient: payload.recipient,
        amountInr: payload.amountInr,
        senderName: payload.senderName,
        upiVpa: payload.upiVpa
      }).catch(() => {});

      let direction: 'left' | 'right' = 'right';
      if (payload.recipient === 'gehena') direction = 'left';
      else if (payload.recipient === 'adarsh') direction = 'right';
      else {
        combinedFlipRef.current = !combinedFlipRef.current;
        direction = combinedFlipRef.current ? 'right' : 'left';
      }

      setEnvelopeJob({
        giftTitle: payload.gift.title,
        recipient: payload.recipient,
        amountInr: payload.amountInr,
        senderName: payload.senderName,
        direction
      });
    },
    []
  );

  const handleEnvelopeComplete = useCallback(() => {
    setEnvelopeJob((prev) => {
      if (prev) {
        setThankYou({ amountInr: prev.amountInr, giftTitle: prev.giftTitle });
      }
      return null;
    });
  }, []);

  return (
    <div className="registry-body">
      <main className="page-shell">
        <div className="gold-frame">
          {/* Ornate Gold Corner Flourishes */}
          {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
            <svg key={pos} className={`corner-ornament ${pos}`} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 22V6a4 4 0 0 1 4-4h16M6 16V8a2 2 0 0 1 2-2h8" fill="none" stroke="currentColor" strokeWidth="1.3" />
              <path d="M5 5l3 3" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          ))}

          {/* Top Bar: ONLY renders Back Link if user came from an allowed invite (or admin) */}
          <div className="top-bar">
            {canReturnToInvite && session.backUrl ? (
              <a
                className="back-link"
                href={session.backUrl}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(session.backUrl!);
                }}
              >
                <span aria-hidden="true">&#8592;</span> {session.backLabel || 'Invitation'}
              </a>
            ) : (
              <span aria-hidden="true" />
            )}

            <button
              type="button"
              className="sound-btn"
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              aria-pressed={muted}
              title="Toggle sound"
              onClick={() => setMuted(SoundFX.toggleMute())}
            >
              {muted ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M19 5a10 10 0 0 1 0 14" />
                </svg>
              )}
            </button>
          </div>

          <header className="reg-hero-header">
            <p className="reg-kicker">॥ Blessings &amp; Shagun ॥</p>
            <h1 className="reg-hero-title">Wedding Registry</h1>
            <p className="reg-couple-names">
              GEHENA <span>&amp;</span> ADARSH
            </p>
            <p className="reg-hero-note">
              Your presence is our greatest gift. If you&apos;d like to spoil us a little, pick a cute wish below!
            </p>
          </header>

          <div className="gold-divider" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z" />
            </svg>
          </div>

          {/* TWO COLUMNS: GEHENA GETS | ADARSH GETS */}
          <section className="split-section" aria-label="Individual gifts for Gehena and Adarsh">
            <div className="split-headers">
              <div className="col-head bride">
                <small>The Bride</small>
                <h2>Gehena Gets</h2>
              </div>
              <div className="split-badge" aria-hidden="true">&amp;</div>
              <div className="col-head groom">
                <small>The Groom</small>
                <h2>Adarsh Gets</h2>
              </div>
            </div>

            <div className="split-grid">
              <div className="gift-col">
                {GIFTS.gehena.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="gift-card bride-card"
                    onClick={() => {
                      SoundFX.unlock();
                      setSelectedGift({ item, side: 'gehena' });
                    }}
                  >
                    <div
                      className="gift-icon"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: ICONS[item.icon] }}
                    />
                    <div className="gift-title">{item.title}</div>
                    <div className="gift-desc">{item.desc}</div>
                    <span className="gift-cta">Gift &#8594;</span>
                  </button>
                ))}
              </div>

              <div className="gift-col">
                {GIFTS.adarsh.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="gift-card groom-card"
                    onClick={() => {
                      SoundFX.unlock();
                      setSelectedGift({ item, side: 'adarsh' });
                    }}
                  >
                    <div
                      className="gift-icon"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: ICONS[item.icon] }}
                    />
                    <div className="gift-title">{item.title}</div>
                    <div className="gift-desc">{item.desc}</div>
                    <span className="gift-cta">Gift &#8594;</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div className="gold-divider" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M12 21s-7-4.6-9.2-8.6C1 9.2 3.2 5.5 6.8 5.5c2.1 0 3.7 1.1 5.2 2.8 1.5-1.7 3.1-2.8 5.2-2.8 3.6 0 5.8 3.7 4 6.9C19 16.4 12 21 12 21z" />
            </svg>
          </div>

          {/* COMBINED GIFTS */}
          <section className="combined-section" aria-labelledby="combinedHeading">
            <div className="combined-header">
              <small>Combined Wishes · For Both</small>
              <h2 id="combinedHeading">Together Forever</h2>
            </div>

            {featuredCombined && (
              <button
                type="button"
                className="gift-card featured-card"
                onClick={() => {
                  SoundFX.unlock();
                  setSelectedGift({ item: featuredCombined, side: 'combined' });
                }}
              >
                <div
                  className="gift-icon"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: ICONS[featuredCombined.icon] }}
                />
                <div className="featured-body">
                  <span className="featured-tag">MOST LOVED WISH</span>
                  <div className="gift-title">{featuredCombined.title}</div>
                  <div className="gift-desc">{featuredCombined.desc}</div>
                  <span className="gift-cta">Contribute &#8594;</span>
                </div>
              </button>
            )}

            <div className="combined-grid">
              {gridCombined.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="gift-card together-card"
                  onClick={() => {
                    SoundFX.unlock();
                    setSelectedGift({ item, side: 'combined' });
                  }}
                >
                  <div
                    className="gift-icon"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: ICONS[item.icon] }}
                  />
                  <div className="gift-title">{item.title}</div>
                  <div className="gift-desc">{item.desc}</div>
                  <span className="gift-cta">Gift &#8594;</span>
                </button>
              ))}
            </div>
          </section>

          <footer className="registry-footer">
            Every little blessing means the world to us.
            <b>10 · 02 · 2027 · WITH LOVE</b>
          </footer>
        </div>
      </main>

      <GiftModal
        gift={selectedGift?.item ?? null}
        recipient={selectedGift?.side ?? 'combined'}
        upiConfig={upiConfig}
        iconSvg={selectedGift ? ICONS[selectedGift.item.icon] : ''}
        onClose={() => setSelectedGift(null)}
        onPaymentConfirmed={handlePaymentConfirmed}
      />

      <EnvelopeAnimation job={envelopeJob} onComplete={handleEnvelopeComplete} />

      {thankYou && (
        <div
          className="thankyou-overlay show"
          role="status"
          aria-live="polite"
          onClick={(e) => {
            if (e.target === e.currentTarget) setThankYou(null);
          }}
        >
          <div className="thankyou-card">
            <div className="thankyou-heart" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <h2>Shagun Sent!</h2>
            <p>Thank you for showering us with your love, warmth, and blessings as we begin our forever.</p>
            <div className="thankyou-meta">
              {formatINR(thankYou.amountInr)} · {thankYou.giftTitle}
            </div>
            <button type="button" className="primary-btn" onClick={() => setThankYou(null)}>
              Back to Registry
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
