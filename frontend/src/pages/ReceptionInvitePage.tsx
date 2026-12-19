import React, { useState } from 'react';
import { RsvpForm } from '../components/RsvpForm';
import { VENUES } from '../data/venues';
import type { SessionState } from '../types';

interface ReceptionInvitePageProps {
  variant: 'bangalore' | 'rewa';
  session: SessionState;
  onNavigate: (path: string) => void;
}

function downloadSingleReceptionIcs(isRewa: boolean): void {
  const venue = isRewa ? VENUES.receptionRewa : VENUES.weddingBlr;
  const startIso = isRewa ? '2027-02-13T12:00:00+05:30' : '2027-02-09T19:00:00+05:30';
  const endIso = isRewa ? '2027-02-13T16:00:00+05:30' : '2027-02-09T22:00:00+05:30';
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');

  const title = isRewa
    ? 'Wedding Reception (Rewa) | Adarsh Dubey & Gehena Rajpurohit'
    : 'Wedding Reception (Bengaluru) | Gehena Rajpurohit & Adarsh Dubey';
  const desc = isRewa
    ? 'Saturday 13 Feb 2027 · 12:00 PM – 4:00 PM · Rewa Reception'
    : 'Tuesday 9 Feb 2027 · 7:00 PM – 10:00 PM · Bengaluru Reception';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PurrfectlyAdhena//Wedding Reception//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:reception-${isRewa ? 'rewa' : 'blr'}@purrfectlyadhena`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(new Date(startIso))}`,
    `DTEND:${fmt(new Date(endIso))}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(desc)}`,
    `LOCATION:${esc(`${venue.nameEn}, ${venue.addressEn}`)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  a.download = isRewa
    ? 'adarsh-gehena-rewa-reception.ics'
    : 'gehena-adarsh-bangalore-reception.ics';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export const ReceptionInvitePage: React.FC<ReceptionInvitePageProps> = ({
  variant,
  session,
  onNavigate
}) => {
  const [showRsvp, setShowRsvp] = useState(false);
  const isRewa = variant === 'rewa';
  const venue = isRewa ? VENUES.receptionRewa : VENUES.weddingBlr;

  return (
    <div className={`invite-shell reception-single-shell ${isRewa ? 'theme-royal-rewa' : 'theme-classic-blr'}`}>
      <main className="inv-page reception-onepage">
        <article className={`royal-recp-card ${isRewa ? 'rewa-maroon-gold' : 'blr-blush-gold'}`}>
          {/* Decorative Corner Gold Filigree Marks */}
          <span className="jharokha-corner tl" aria-hidden="true" />
          <span className="jharokha-corner tr" aria-hidden="true" />
          <span className="jharokha-corner bl" aria-hidden="true" />
          <span className="jharokha-corner br" aria-hidden="true" />

          {/* Ornate Mughal / Jharokha Lotus Crest SVG at Top */}
          <svg className="jharokha-crest" viewBox="0 0 280 54" aria-hidden="true">
            <path d="M20 34 Q82 32 114 20 Q140 6 166 20 Q198 32 260 34" fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".8" />
            <path d="M46 40 Q100 38 140 24 Q180 38 234 40" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55" />
            {/* Center Lotus Motif */}
            <g transform="translate(140, 26)">
              <path d="M0 -18 C-7 -7, -6 6, 0 12 C6 6, 7 -7, 0 -18 Z" fill="currentColor" opacity=".88" />
              <path d="M-15 -7 C-12 3, -5 10, 0 12 C-3 2, -6 -5, -15 -7 Z" fill="currentColor" opacity=".68" />
              <path d="M15 -7 C12 3, 5 10, 0 12 C3 2, 6 -5, 15 -7 Z" fill="currentColor" opacity=".68" />
              <circle cx="0" cy="-21" r="2.2" fill="currentColor" />
            </g>
            {/* Side ornamental diamonds */}
            <polygon points="78,31 82,27 86,31 82,35" fill="currentColor" opacity=".7" />
            <polygon points="194,31 198,27 202,31 198,35" fill="currentColor" opacity=".7" />
          </svg>

          {/* Top Shloka & Reception Heading */}
          <header className="recp-card-head">
            <p className={`recp-shloka${isRewa ? ' hi-text' : ''}`}>
              {isRewa ? '॥ श्री गणेशाय नमः ॥' : '॥ SHRI GANESHAYA NAMAH ॥'}
            </p>

            {isRewa ? (
              <>
                <h1 className="recp-main-title hi-heading">शुभ विवाह स्वागत समारोह</h1>
                <p className="recp-en-kicker">WEDDING RECEPTION · REWA</p>
                <p className="recp-invite-line hi-text">
                  नवदम्पति को आशीर्वाद देने हेतु सपरिवार सादर आमंत्रित हैं
                </p>
                <p className="recp-invite-en">
                  You are warmly invited with family to bless the newlyweds
                </p>
              </>
            ) : (
              <>
                <h1 className="recp-main-title">Wedding Reception</h1>
                <p className="recp-en-kicker">BENGALURU</p>
                <p className="recp-invite-line">
                  With the blessings of our elders, join us for an evening of celebration &amp; dinner
                </p>
              </>
            )}
          </header>

          {/* Couple Names (Groom First on Rewa · Bride First on Bengaluru) */}
          <div className="recp-couple-names">
            {isRewa ? (
              <>
                <span className="rc-name hi-text">आदर्श दुबे</span>
                <span className="rc-amp hi-text">एवं</span>
                <span className="rc-name hi-text">गहना राजपुरोहित</span>
                <p className="rc-names-en">Adarsh Dubey &amp; Gehena Rajpurohit</p>
              </>
            ) : (
              <>
                <span className="rc-name">Gehena Rajpurohit</span>
                <span className="rc-amp">&amp;</span>
                <span className="rc-name">Adarsh Dubey</span>
              </>
            )}
          </div>

          {/* CENTER STAGE: Animated Bride & Groom in Wedding Outfits inside Royal Jharokha Arch */}
          <div className="recp-jharokha-stage">
            {/* Cusped Mughal Arch SVG Frame */}
            <svg className="jharokha-arch-svg" viewBox="0 0 300 310" aria-hidden="true">
              <defs>
                <radialGradient id={`archGlow-${variant}`} cx="50%" cy="46%" r="54%">
                  <stop offset="0%" stopColor={isRewa ? '#fff5dc' : '#fff8fa'} stopOpacity="0.98" />
                  <stop offset="62%" stopColor={isRewa ? '#f7e4bc' : '#fde8ee'} stopOpacity="0.78" />
                  <stop offset="100%" stopColor={isRewa ? '#e5c17b' : '#f4cad6'} stopOpacity="0.28" />
                </radialGradient>
              </defs>
              {/* Soft backlit arch interior */}
              <path
                d="M 28 304 L 28 118 Q 28 84 62 72 Q 84 64 102 42 Q 124 18 150 10 Q 176 18 198 42 Q 216 64 238 72 Q 272 84 272 118 L 272 304 Z"
                fill={`url(#archGlow-${variant})`}
              />
              {/* Outer Gold Jharokha Arch Line */}
              <path
                d="M 24 304 L 24 116 Q 24 80 60 67 Q 82 59 100 37 Q 123 13 150 4 Q 177 13 200 37 Q 218 59 240 67 Q 276 80 276 116 L 276 304"
                fill="none"
                stroke="#c89d42"
                strokeWidth="2.8"
              />
              {/* Inner Delicate Filigree Arch Line */}
              <path
                d="M 34 304 L 34 120 Q 34 90 66 78 Q 88 70 106 49 Q 126 26 150 18 Q 174 26 194 49 Q 212 70 234 78 Q 266 90 266 120 L 266 304"
                fill="none"
                stroke="#d4ae5a"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              {/* Pillars base & top finial */}
              <circle cx="150" cy="4" r="3.5" fill="#d4ae5a" />
              <line x1="16" y1="304" x2="284" y2="304" stroke="#c89d42" strokeWidth="2" />
            </svg>

            {/* Twinkling Gold Sparkles & Petals around the Couple */}
            <span className="couple-sparkle sp1" aria-hidden="true">✦</span>
            <span className="couple-sparkle sp2" aria-hidden="true">✦</span>
            <span className="couple-sparkle sp3" aria-hidden="true">❀</span>
            <span className="couple-sparkle sp4" aria-hidden="true">❀</span>

            {/* Animated Bride & Groom in Wedding Outfits! */}
            <div className="recp-animated-couple">
              <img
                src="/assets/couple-sticker.png?v=4"
                alt={isRewa ? 'Adarsh and Gehena in wedding outfits' : 'Gehena and Adarsh in wedding outfits'}
                width={420}
                height={430}
              />
            </div>
          </div>

          {/* DATE, START–END TIME & LOCATION PLAQUE */}
          <section className="recp-details-plaque" aria-label="Reception Date, Time and Venue">
            <div className="recp-detail-row">
              <span className="rd-label">
                {isRewa ? 'दिनांक · DATE' : 'DATE'}
              </span>
              <strong className={`rd-value${isRewa ? ' hi-text' : ''}`}>
                {isRewa ? 'शनिवार · 13 फरवरी 2027' : 'Tuesday · 9 February 2027'}
              </strong>
              {isRewa && <span className="rd-sub">SATURDAY · 13 FEBRUARY 2027</span>}
            </div>

            <div className="recp-divider-line" aria-hidden="true" />

            <div className="recp-detail-row">
              <span className="rd-label">
                {isRewa ? 'समय · TIME' : 'TIME'}
              </span>
              <strong className={`rd-value${isRewa ? ' hi-text' : ''}`}>
                {isRewa ? 'दोपहर 12:00 बजे – सायं 4:00 बजे' : '7:00 PM – 10:00 PM'}
              </strong>
              {isRewa && <span className="rd-sub">12:00 PM – 4:00 PM · Lunch &amp; Blessings</span>}
              {!isRewa && <span className="rd-sub">Dinner &amp; Blessings · Festive Evening Attire</span>}
            </div>

            <div className="recp-divider-line" aria-hidden="true" />

            <div className="recp-detail-row">
              <span className="rd-label">
                {isRewa ? 'स्थान · LOCATION' : 'LOCATION'}
              </span>
              <strong className={`rd-value${isRewa ? ' hi-text' : ''}`}>
                {isRewa ? venue.nameHi : venue.nameEn}
              </strong>
              {isRewa ? (
                <span className="rd-sub">
                  {venue.nameEn}, {venue.addressEn}
                </span>
              ) : (
                <span className="rd-sub">{venue.addressEn}</span>
              )}
            </div>

            {/* Embedded Live Google Map right on the single reception card */}
            <div className="map-box recp-compact-map">
              <iframe
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${venue.nameEn} Location Map`}
                src={venue.embedUrl}
              />
            </div>

            {/* Action Buttons: Directions, Save to Calendar, Registry & RSVP */}
            <div className="recp-action-row">
              <a
                className="inv-btn recp-btn-primary"
                href={venue.mapLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isRewa ? '📍 दिशा-निर्देश · Directions' : '📍 Get Directions'}
              </a>
              <button
                type="button"
                className="inv-btn ghost recp-btn-ghost"
                onClick={() => downloadSingleReceptionIcs(isRewa)}
              >
                {isRewa ? '📅 कैलेंडर में जोड़ें · Save Date' : '📅 Add to Calendar'}
              </button>
            </div>
          </section>

          {/* RSVP & Common Registry Quick Bar */}
          <div className="recp-bottom-actions">
            <button
              type="button"
              className="inv-btn rose recp-rsvp-toggle"
              aria-expanded={showRsvp}
              onClick={() => setShowRsvp((prev) => !prev)}
            >
              {showRsvp
                ? isRewa
                  ? '▲ RSVP फ़ॉर्म बंद करें · Close RSVP'
                  : '▲ Hide RSVP Form'
                : isRewa
                ? '✉️ कृपया उत्तर दें · RSVP Now'
                : '✉️ RSVP for Reception'}
            </button>

            {session.registryUrl && (
              <a
                className="inv-btn ghost recp-reg-btn"
                href={session.registryUrl}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(session.registryUrl!);
                }}
              >
                {isRewa ? '🎁 शगुन रजिस्ट्री · Registry →' : '🎁 Wedding Registry →'}
              </a>
            )}
          </div>

          {/* Inline Single-Page RSVP Drawer (Saves directly to SQLite & shows in Admin Panel) */}
          {showRsvp && (
            <div className="recp-rsvp-panel">
              <RsvpForm
                compact
                inviteType={isRewa ? 'reception_rewa' : 'reception'}
                hindiPrimary={isRewa}
                heading={isRewa ? 'स्वागत समारोह RSVP' : 'Reception RSVP'}
                subHeading={isRewa ? 'Rewa Reception · 13 Feb 2027' : 'Bengaluru · 9 Feb 2027'}
                lead={
                  isRewa
                    ? 'कृपया अपनी उपस्थिति की सूचना दें ताकि हम आपका सस्नेह स्वागत कर सकें।'
                    : 'Please let us know so we can save your seat for dinner!'
                }
              />
            </div>
          )}

          {/* Classic Host Footer Line */}
          <footer className="recp-card-footer">
            {isRewa ? (
              <>
                <p className="hi-text">निमंत्रक: समस्त द्विवेदी परिवार, पन्नी, रीवा (मध्य प्रदेश)</p>
                <small>With warm regards · Dwivedi Family, Rewa · #AdarshWedsGehena</small>
              </>
            ) : (
              <>
                <p>With love &amp; gratitude · Rajpurohit &amp; Dwivedi Families</p>
                <small>#GehenaWedsAdarsh</small>
              </>
            )}
          </footer>
        </article>
      </main>
    </div>
  );
};
