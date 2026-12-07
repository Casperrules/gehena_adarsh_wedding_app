import React, { useEffect, useRef, useState } from 'react';
import { BananaCurtain } from '../components/BananaCurtain';
import { Countdown } from '../components/Countdown';
import { RsvpForm } from '../components/RsvpForm';
import type { SessionState } from '../types';

interface AllEventsInvitePageProps {
  session: SessionState;
  onNavigate: (path: string) => void;
}

const VENUE_NAME = '[Venue Name]';
const VENUE_ADDRESS = '[Venue Address, City]';
const MAP_QUERY = 'India Gate, New Delhi';
const MAP_LINK = 'https://maps.google.com/?q=India+Gate+New+Delhi';

type CatPose = 'original' | 'walk1' | 'walk2' | 'haldi' | 'mehendi' | 'sangeet' | 'wedding';
type CatMode = 'idle' | 'walk' | 'leap' | 'dance';

export const AllEventsInvitePage: React.FC<AllEventsInvitePageProps> = ({
  session,
  onNavigate
}) => {
  const journeyRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const actorRef = useRef<HTMLDivElement | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const haldiRef = useRef<HTMLElement | null>(null);
  const mehendiRef = useRef<HTMLElement | null>(null);
  const sangeetRef = useRef<HTMLElement | null>(null);
  const weddingRef = useRef<HTMLElement | null>(null);
  const danceSpotRef = useRef<HTMLDivElement | null>(null);

  const [catPose, setCatPose] = useState<CatPose>('original');
  const [catMode, setCatMode] = useState<CatMode>('idle');
  const [catBubble, setCatBubble] = useState('SCROLL WITH US 🐾');

  // Scroll-synced 3-Cat Guide engine (velocity-adaptive walking + rapid-scroll leap + station outfits)
  useEffect(() => {
    const wrap = journeyRef.current;
    const trail = pathRef.current;
    const actor = actorRef.current;
    if (!wrap || !trail || !actor) return;

    interface Station {
      id: string;
      pose: CatPose;
      mode: CatMode;
      msg: string;
      x: number;
      y: number;
      scrollAt: number;
      arcLen: number;
    }

    let stations: Station[] = [];
    let totalLen = 1000;
    let currentArcLen = 0;
    let targetArcLen = 0;
    let goalStation: Station | null = null;
    let rafId: number | null = null;
    let walkDistAccum = 0;
    let walkStepIndex = 0;
    let isLeaping = false;
    let lastTime = performance.now();

    const buildPath = () => {
      const W = wrap.clientWidth;
      const H = wrap.scrollHeight;
      const heroEl = heroRef.current;
      const haldiEl = haldiRef.current;
      const mehendiEl = mehendiRef.current;
      const sangeetEl = sangeetRef.current;
      const weddingEl = weddingRef.current;
      const spotEl = danceSpotRef.current;
      if (!heroEl || !haldiEl || !mehendiEl || !sangeetEl || !weddingEl || !spotEl) return;

      const cardStopY = (sec: HTMLElement) => {
        const card = sec.querySelector<HTMLElement>('.event-card-central');
        if (!card) return sec.offsetTop + sec.offsetHeight - 85;
        return sec.offsetTop + card.offsetTop + card.offsetHeight + 135;
      };

      const p1 = { x: W * 0.24, y: heroEl.offsetTop + heroEl.offsetHeight - 52 };
      const p2 = { x: W * 0.76, y: cardStopY(haldiEl) };
      const p3 = { x: W * 0.24, y: cardStopY(mehendiEl) };
      const p4 = { x: W * 0.5, y: sangeetEl.offsetTop + spotEl.offsetTop + 34 };
      const p5 = { x: W * 0.78, y: weddingEl.offsetTop + 120 };

      const pts = [p1, p2, p3, p4, p5];
      let d = `M ${p1.x} ${p1.y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dy = b.y - a.y;
        const c1x = a.x + (i % 2 === 0 ? 40 : -40);
        const c1y = a.y + dy * 0.45;
        const c2x = b.x + (i % 2 === 0 ? -40 : 40);
        const c2y = b.y - dy * 0.45;
        d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b.x} ${b.y}`;
      }

      trail.setAttribute('d', d);
      totalLen = trail.getTotalLength() || 1000;

      const vh = window.innerHeight;
      const rawStations: Omit<Station, 'arcLen'>[] = [
        { id: 'hero', pose: 'original', mode: 'idle', msg: 'SCROLL WITH US 🐾', x: p1.x, y: p1.y, scrollAt: 0 },
        { id: 'haldi', pose: 'haldi', mode: 'idle', msg: 'HALDI READY! 🌼', x: p2.x, y: p2.y, scrollAt: Math.max(0, haldiEl.offsetTop - vh * 0.1) },
        { id: 'mehendi', pose: 'mehendi', mode: 'idle', msg: 'MEHENDI VIBES 🌿', x: p3.x, y: p3.y, scrollAt: Math.max(0, mehendiEl.offsetTop - vh * 0.1) },
        { id: 'sangeet', pose: 'sangeet', mode: 'dance', msg: 'DANCE TIME! 🪩', x: p4.x, y: p4.y, scrollAt: Math.max(0, sangeetEl.offsetTop - vh * 0.05) },
        { id: 'wedding', pose: 'wedding', mode: 'idle', msg: 'SHUBH VIVAH 💍', x: p5.x, y: p5.y, scrollAt: Math.max(0, weddingEl.offsetTop - vh * 0.12) }
      ];

      // Sample arc lengths closest to each station
      stations = rawStations.map((st, idx) => {
        if (idx === 0) return { ...st, arcLen: 0 };
        if (idx === rawStations.length - 1) return { ...st, arcLen: totalLen };
        let bestLen = 0;
        let bestDist = Infinity;
        for (let s = 0; s <= totalLen; s += 12) {
          const pt = trail.getPointAtLength(s);
          const dist = Math.hypot(pt.x - st.x, pt.y - st.y);
          if (dist < bestDist) {
            bestDist = dist;
            bestLen = s;
          }
        }
        return { ...st, arcLen: bestLen };
      });

      const svg = trail.parentElement;
      if (svg) svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      updateOnScroll(true);
    };

    const placeAtLength = (len: number, isWalking: boolean, leaping: boolean, distRem: number) => {
      const clamped = Math.max(0, Math.min(totalLen, len));
      const pt = trail.getPointAtLength(clamped);
      const ptAhead = trail.getPointAtLength(Math.min(totalLen, clamped + 6));
      const dx = ptAhead.x - pt.x;
      const w = actor.offsetWidth || 165;
      const h = actor.offsetHeight || 165;
      const tilt = isWalking ? Math.max(-7, Math.min(7, dx * 1.2)) : 0;
      const leapLift = leaping ? Math.min(28, distRem * 0.08) : 0;

      let topY = pt.y - h * 0.72 - leapLift;
      const parked = Boolean(goalStation && !isWalking);
      if (window.scrollY > 40 && !parked) {
        const vh = window.innerHeight;
        topY = Math.max(window.scrollY + 48, Math.min(window.scrollY + vh - h - 18, topY));
      }
      actor.style.transform = `translate3d(${(pt.x - w * 0.5).toFixed(1)}px, ${topY.toFixed(
        1
      )}px, 0) rotate(${tilt.toFixed(1)}deg)`;
    };

    const animateStep = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const diff = targetArcLen - currentArcLen;
      const absDiff = Math.abs(diff);

      if (absDiff > 2.5) {
        if (absDiff > window.innerHeight * 0.95) isLeaping = true;
        const speed = isLeaping ? Math.max(1400, absDiff * 5.2) : Math.max(360, absDiff * 4.4);
        const step = Math.min(absDiff, speed * dt);
        currentArcLen += Math.sign(diff) * step;

        if (isLeaping) {
          setCatMode('leap');
          setCatPose('walk1');
          setCatBubble('ZOOMING THERE! 🐾');
        } else {
          setCatMode('walk');
          walkDistAccum += step;
          if (walkDistAccum > 42) {
            walkDistAccum = 0;
            walkStepIndex = 1 - walkStepIndex;
          }
          setCatPose(walkStepIndex === 0 ? 'walk1' : 'walk2');
          setCatBubble(goalStation ? `OFF TO ${goalStation.id.toUpperCase()}!` : 'FOLLOW US 🐾');
        }

        placeAtLength(currentArcLen, true, isLeaping, absDiff);
        rafId = requestAnimationFrame(animateStep);
      } else {
        currentArcLen = targetArcLen;
        isLeaping = false;
        rafId = null;
        placeAtLength(currentArcLen, false, false, 0);
        if (goalStation) {
          setCatMode(goalStation.mode);
          setCatPose(goalStation.pose);
          setCatBubble(goalStation.msg);
        }
      }
    };

    const updateOnScroll = (snap = false) => {
      if (!stations.length) return;
      const sy = window.scrollY;
      let active = stations[0];
      for (const st of stations) {
        if (sy >= st.scrollAt - 80) active = st;
      }
      goalStation = active;
      targetArcLen = active.arcLen;

      if (snap) {
        currentArcLen = targetArcLen;
        placeAtLength(currentArcLen, false, false, 0);
        setCatMode(active.mode);
        setCatPose(active.pose);
        setCatBubble(active.msg);
      } else if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animateStep);
      }
    };

    const onScroll = () => updateOnScroll(false);
    const onResize = () => buildPath();

    buildPath();
    const t1 = window.setTimeout(buildPath, 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(t1);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const poseFiles: Record<CatPose, string> = {
    original: '/assets/cats.png',
    walk1: '/assets/cats-walk-1.png',
    walk2: '/assets/cats-walk-2.png',
    haldi: '/assets/cats-haldi.png',
    mehendi: '/assets/cats-mehendi.png',
    sangeet: '/assets/cats-sangeet.png',
    wedding: '/assets/cats-wedding.png'
  };

  return (
    <div className="invite-shell">
      <BananaCurtain subtitle="Together with their families" />

      <main className="inv-page">
        <div className="journey-wrap" ref={journeyRef}>
          <svg id="trailSvg" aria-hidden="true">
            <path ref={pathRef} d="M0,0" fill="none" />
          </svg>

          {/* Scroll-Synced 3 Cats Actor */}
          <div id="catsActor" ref={actorRef} data-mode={catMode} aria-hidden="true">
            <div className="cat-bubble">{catBubble}</div>
            <div className="cats-rig">
              {(Object.keys(poseFiles) as CatPose[]).map((pose) => (
                <img
                  key={pose}
                  src={poseFiles[pose]}
                  alt=""
                  className={catPose === pose ? 'active' : ''}
                />
              ))}
            </div>
          </div>

          {/* SCENE 1: OPENING HERO */}
          <header className="inv-hero all-hero" ref={heroRef}>
            <div className="inv-stage">
              <div className="inv-hero-bg" />
              <div className="inv-stage-title">
                <p className="inv-hero-kicker">॥ Shubh Vivah ॥</p>
                <h1 className="inv-hero-title">The Wedding</h1>
                <p className="inv-hero-of">OF</p>
              </div>
              <div className="inv-couple-frame">
                <img
                  src="/assets/couple-sticker.png?v=4"
                  alt="Illustration of Adarsh and Gehena holding hands"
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
            <p className="inv-hero-date">10 · 02 · 2027</p>
            <div className="scroll-cue">FOLLOW THE CATS</div>
          </header>

          {/* FAMILY BLESSINGS */}
          <section className="inv-section">
            <img className="garland" src="/assets/lotus-garland.jpg" alt="" loading="lazy" />
            <div className="shloka">
              <p className="om">ॐ</p>
              <p>॥ श्री गणेशाय नमः ॥</p>
              <p>॥ ॐ कुलदेवी मातायै नमः ॥</p>
            </div>
            <p className="blessing">
              With the blessings of Lord Ganesha, our Kuldevi Mata<br />and our beloved elders
            </p>
            <p className="eyebrow">You are cordially invited</p>
            <h2 className="inv-h2">Join Us</h2>
            <p className="lead">to celebrate the auspicious wedding of</p>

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

            <div className="weds"><span>weds</span><b>संग</b></div>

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

          {/* SCENE 2: HALDI */}
          <section className="event-scene scene-haldi" ref={haldiRef}>
            <div className="event-card-central haldi-card">
              <span className="event-badge">First Celebration · Yellow Theme</span>
              <h2>Haldi Ceremony</h2>
              <p className="sub">A golden morning of turmeric, marigold &amp; laughter</p>
              <div className="event-meta">
                <p className="date">SATURDAY · 6 FEBRUARY 2027</p>
                <p className="time">10:00 AM Onwards</p>
                <p className="extra">Dress Code: Shades of Yellow 🌼</p>
              </div>
              <p className="event-venue">{VENUE_NAME}</p>
            </div>
          </section>

          {/* SCENE 3: MEHENDI */}
          <section className="event-scene scene-mehendi" ref={mehendiRef}>
            <div className="event-card-central mehendi-card">
              <span className="event-badge">Same Evening · Mehendi Green</span>
              <h2>Mehendi Night</h2>
              <p className="sub">Henna-tinted hands, folk songs &amp; festive greens</p>
              <div className="event-meta">
                <p className="date">SATURDAY · 6 FEBRUARY 2027</p>
                <p className="time">6:00 PM Onwards</p>
                <p className="extra">Dress Code: Mehendi Green 🌿</p>
              </div>
              <p className="event-venue">{VENUE_NAME}</p>
            </div>
          </section>

          {/* SCENE 4: SANGEET & RECEPTION */}
          <section className="event-scene scene-sangeet" ref={sangeetRef}>
            <div className="party-lights" aria-hidden="true">
              <div className="beam b1" />
              <div className="beam b2" />
            </div>
            <div className="event-card-central sangeet-card">
              <span className="event-badge">Glitz &amp; Glamour · Blue &amp; Silver</span>
              <h2>Sangeet &amp; Reception</h2>
              <p className="sub">A dazzling night of music, dance &amp; celebration</p>
              <div className="event-meta">
                <p className="date">TUESDAY · 9 FEBRUARY 2027</p>
                <p className="time">Sangeet: 6:00 PM – 9:00 PM</p>
                <p className="extra">Reception &amp; Dinner: 7:00 PM – 10:30 PM ✨</p>
              </div>
              <p className="event-venue">{VENUE_NAME}</p>
            </div>
            <div className="dance-floor-spot" ref={danceSpotRef} aria-hidden="true" />
          </section>

          {/* SCENE 5: SHUBH VIVAH */}
          <section className="event-scene scene-wedding" ref={weddingRef}>
            <div className="wedding-mandap-stage">
              <div className="wedding-mandap-visual">
                <div className="wedding-mandap-header">
                  <p className="eyebrow">॥ Shubh Muhurat ॥</p>
                  <p style={{ fontFamily: 'var(--font-caps)', fontSize: 13, letterSpacing: '.35em' }}>
                    THE SACRED UNION
                  </p>
                </div>
                <div className="wedding-mandap-couple">
                  <img
                    src="/assets/couple-sticker.png?v=4"
                    alt="Adarsh & Gehena in the Wedding Mandap"
                    width={420}
                    height={430}
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="wedding-mandap-details">
                <span className="event-badge rose-badge">The Main Event</span>
                <h2 className="inv-h2">Shubh Vivah</h2>
                <p className="lead">
                  <em>Adarsh Dubey</em> &amp; <em>Gehena Rajpurohit</em>
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-caps)',
                    fontWeight: 600,
                    letterSpacing: '.2em',
                    fontSize: 14.5,
                    color: 'var(--lotus-deep)',
                    marginTop: 10
                  }}
                >
                  WEDNESDAY · 10 FEBRUARY 2027
                </p>
                <div className="wedding-pills">
                  <div className="wedding-pill">
                    <small>WEDDING MUHURAT</small>
                    <b>10:00 AM Onwards</b>
                  </div>
                  <div className="wedding-pill">
                    <small>WEDDING LUNCH</small>
                    <b>Till 2:30 PM</b>
                  </div>
                </div>
                <p className="event-venue" style={{ color: 'var(--ink-soft)', marginTop: 14 }}>
                  {VENUE_NAME}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* WEDDING REGISTRY CTA */}
        {session.registryUrl && (
          <section className="inv-section registry-cta-section">
            <div className="registry-cta-card">
              <p className="eyebrow">Blessings &amp; Shagun</p>
              <h2 className="inv-h2">Wedding Registry</h2>
              <p className="lead">
                Your presence is our greatest gift. If you&apos;d like to send a wish or shagun, visit our registry.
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
          targetIst="2027-02-10T10:00"
          eyebrow="Counting down to"
          heading="The Big Day"
          buttonLabel="Add All Events to Calendar"
          icsFilename="adarsh-gehena-wedding.ics"
          events={[
            { name: 'Haldi', sub: 'Morning Ceremony', start: '2027-02-06T10:00', end: '2027-02-06T13:00', time: '10:00 AM onwards' },
            { name: 'Mehendi', sub: 'Evening Ceremony', start: '2027-02-06T18:00', end: '2027-02-06T21:00', time: '6:00 PM onwards' },
            { name: 'Sangeet & Reception', sub: 'Music & Dinner', start: '2027-02-09T18:00', end: '2027-02-09T22:30', time: '6:00 PM – 10:30 PM' },
            { name: 'Shubh Vivah', sub: 'Wedding Ceremony', start: '2027-02-10T10:00', end: '2027-02-10T14:30', time: '10:00 AM onwards' }
          ]}
        />

        {/* VENUE */}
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
          inviteType="all"
          heading="RSVP"
          lead="Please let us know which celebrations you'll join!"
          eventOptions={['Haldi', 'Mehendi', 'Sangeet & Reception', 'Shubh Vivah']}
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
