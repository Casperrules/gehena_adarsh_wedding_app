import React from 'react';
import { BananaCurtain } from '../components/BananaCurtain';
import { Countdown } from '../components/Countdown';
import { RsvpForm } from '../components/RsvpForm';
import type { SessionState } from '../types';

interface ReceptionInvitePageProps {
  session: SessionState;
  onNavigate: (path: string) => void;
}

const VENUE_NAME = '[Venue Name]';
const VENUE_ADDRESS = '[Venue Address, City]';
const MAP_QUERY = 'India Gate, New Delhi';
const MAP_LINK = 'https://maps.google.com/?q=India+Gate+New+Delhi';

export const ReceptionInvitePage: React.FC<ReceptionInvitePageProps> = ({
  session,
  onNavigate
}) => {
  return (
    <div className="invite-shell">
      <BananaCurtain subtitle="Wedding Reception Invitation" />

      <main className="inv-page">
        <header className="inv-hero">
          <div className="inv-stage reception-stage">
            <div className="inv-hero-bg" />
            <div className="inv-stage-title">
              <p className="inv-hero-kicker">॥ Wedding Reception ॥</p>
              <h1 className="inv-hero-title">Reception</h1>
              <p className="inv-hero-of">OF</p>
            </div>
            <div className="inv-couple-frame">
              <img
                src="/assets/couple-sticker.png?v=4"
                alt="Illustration of Adarsh and Gehena"
                width={420}
                height={430}
              />
            </div>
          </div>

          <div className="inv-names">
            <span className="n">Adarsh Dubey</span>
            <span className="amp">&amp;</span>
            <span className="n">Gehena Rajpurohit</span>
          </div>
          <p className="inv-hero-date">TUESDAY · 09 · 02 · 2027</p>
        </header>

        {/* Family Blessings */}
        <section className="inv-section">
          <img className="garland" src="/assets/lotus-garland.jpg" alt="" loading="lazy" />
          <div className="shloka">
            <p className="om">ॐ</p>
            <p>॥ श्री गणेशाय नमः ॥</p>
            <p>॥ ॐ कुलदेवी मातायै नमः ॥</p>
          </div>
          <p className="blessing">
            With the blessings of Lord Ganesha, our Kuldevi Mata &amp; our beloved elders
          </p>
          <p className="eyebrow">You are warmly invited</p>
          <h2 className="inv-h2">Join Us</h2>
          <p className="lead">for an evening of dinner, music &amp; blessings celebrating</p>

          <div className="family">
            <small className="honorific">Ayushmati · Chi. Sou.</small>
            <h3 className="person">Gehena Rajpurohit</h3>
            <dl>
              <dt>Granddaughter of</dt>
              <dd>Shrimati Jamana Rajpurohit<br />&amp; (Late) Shri Ajay Kumar Rajpurohit</dd>
              <dt>Daughter of</dt>
              <dd>Shrimati Veena Rajpurohit<br />&amp; Shri Ranjeeth Rajpurohit</dd>
            </dl>
            <p className="native">Mul Nivasi · Jalore, Rajasthan</p>
          </div>

          <div className="weds"><span>&amp;</span></div>

          <div className="family">
            <small className="honorific">Ayushman · Chi.</small>
            <h3 className="person">Adarsh Dubey</h3>
            <dl>
              <dt>Grandson of</dt>
              <dd>Ramdaya Dhar Dwivedi<br />&amp; (Late) Raj Dhar Dwivedi</dd>
              <dt>Son of</dt>
              <dd>Pramila Dhar Dwivedi<br />&amp; Raghavendra Dhar Dwivedi</dd>
            </dl>
            <p className="native">Natives · Panni, Rewa, Madhya Pradesh</p>
          </div>
        </section>

        {/* Reception Spotlight Scene */}
        <section className="inv-section scene-sangeet">
          <div className="party-lights" aria-hidden="true">
            <div className="beam b1" />
            <div className="beam b2" />
          </div>

          <div className="event-card-central sangeet-card">
            <span className="event-badge">Evening Celebration · Royal Blue &amp; Silver</span>
            <h2>Wedding Reception</h2>
            <p className="sub">An unforgettable night of warmth, dinner &amp; joyful celebration</p>
            <div className="event-meta">
              <p className="date">TUESDAY · 9 FEBRUARY 2027</p>
              <p className="time">7:00 PM – 10:30 PM</p>
              <p className="extra">Dinner &amp; Blessings · Dress Code: Festive Evening ✨</p>
            </div>
            <p className="event-venue">{VENUE_NAME}</p>
          </div>

          <div className="cats-party-wrap">
            <img
              src="/assets/cats-sangeet.png"
              alt="Three cute cats celebrating in royal blue outfits"
              loading="lazy"
            />
            <span className="cat-note">SEE YOU ON THE DANCE FLOOR ✨</span>
          </div>
        </section>

        {/* Registry CTA (strictly navigates to allowed registry URL) */}
        {session.registryUrl && (
          <section className="inv-section registry-cta-section">
            <div className="registry-cta-card">
              <p className="eyebrow">Blessings &amp; Shagun</p>
              <h2 className="inv-h2">Wedding Registry</h2>
              <p className="lead">
                Your presence is our greatest gift. If you&apos;d like to send your blessings or contribute to a wish, visit our registry.
              </p>
              <div className="btn-row">
                <a
                  className="inv-btn rose"
                  href={session.registryUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(session.registryUrl!);
                  }}
                >
                  Open Wedding Registry &rarr;
                </a>
              </div>
            </div>
          </section>
        )}

        <Countdown
          targetIst="2027-02-09T19:00"
          eyebrow="Counting down to"
          heading="The Evening"
          buttonLabel="Add Reception to Calendar"
          icsFilename="adarsh-gehena-reception.ics"
          events={[
            {
              name: 'Wedding Reception',
              sub: 'Dinner & Blessings',
              start: '2027-02-09T19:00',
              end: '2027-02-09T22:30',
              time: '7:00 PM – 10:30 PM',
              venue: `${VENUE_NAME}, ${VENUE_ADDRESS}`
            }
          ]}
        />

        {/* Venue */}
        <section className="inv-section">
          <p className="eyebrow">Where</p>
          <h2 className="inv-h2">The Venue</h2>
          <div className="venue-card">
            <h3>{VENUE_NAME}</h3>
            <p>{VENUE_ADDRESS}</p>
            <div className="map-box">
              <iframe
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Venue map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`}
              />
            </div>
            <div className="btn-row">
              <a className="inv-btn" href={MAP_LINK} target="_blank" rel="noopener noreferrer">
                Get Directions
              </a>
            </div>
          </div>
        </section>

        <RsvpForm
          inviteType="reception"
          heading="Reception RSVP"
          lead="Please let us know so we can save your seat for dinner!"
        />

        <footer className="inv-footer">
          <p className="script">Adarsh Dubey &amp; Gehena Rajpurohit</p>
          <p>With love &amp; gratitude</p>
          <p className="tag">#AdarshWedsGehena</p>
        </footer>
      </main>
    </div>
  );
};
