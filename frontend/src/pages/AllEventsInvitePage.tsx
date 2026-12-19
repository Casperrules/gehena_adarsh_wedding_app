import React, { useState } from 'react';
import { CatScratchCurtain } from '../components/CatScratchCurtain';
import { Countdown } from '../components/Countdown';
import { PastelStorybookHero } from '../components/PastelStorybookHero';
import { RsvpForm } from '../components/RsvpForm';
import { VENUES } from '../data/venues';
import type { SessionState } from '../types';

interface AllEventsInvitePageProps {
  side: 'bride' | 'groom';
  session: SessionState;
  onNavigate: (path: string) => void;
}

export const AllEventsInvitePage: React.FC<AllEventsInvitePageProps> = ({
  side,
  session,
  onNavigate
}) => {
  const [heroPopped, setHeroPopped] = useState(false);
  const isGroom = side === 'groom';
  const haldiVenue = isGroom ? VENUES.haldiGroom : VENUES.haldiBride;
  const mainVenue = VENUES.weddingBlr;

  const BrideFamilyBlock = (
    <div className="family">
      {isGroom ? (
        <>
          <small className="honorific hi-text">आयुष्मती · चि. सौ. का. · वधू पक्ष</small>
          <p className="en-mini-cap">Ayushmati · Chi. Sou.</p>
          <h3 className="person hi-text">गहना राजपुरोहित</h3>
          <p className="person-en-sub">Gehena Rajpurohit</p>
          <dl>
            <dt className="hi-text">पौत्री · Granddaughter of</dt>
            <dd className="hi-text">
              श्रीमती जमना राजपुरोहित एवं (स्व.) श्री अजय कुमार राजपुरोहित
              <span className="en-dd">
                Shrimati Jamana Rajpurohit &amp; (Late) Shri Ajay Kumar Rajpurohit
              </span>
            </dd>
            <dt className="hi-text">सुपुत्री · Daughter of</dt>
            <dd className="hi-text">
              श्रीमती वीणा राजपुरोहित एवं श्री रणजीत राजपुरोहित
              <span className="en-dd">
                Shrimati Veena Rajpurohit &amp; Shri Ranjeeth Rajpurohit
              </span>
            </dd>
          </dl>
          <p className="native hi-text">मूल निवासी · जालोर, राजस्थान</p>
          <p className="native-en-sub">Mul Nivasi · Jalore, Rajasthan</p>
        </>
      ) : (
        <>
          <small className="honorific">Ayushmati · Chi. Sou.</small>
          <h3 className="person">Gehena Rajpurohit</h3>
          <dl>
            <dt>Granddaughter of</dt>
            <dd>
              Shrimati Jamana Rajpurohit<br />&amp; (Late) Shri Ajay Kumar Rajpurohit
            </dd>
            <dt>Daughter of</dt>
            <dd>
              Shrimati Veena Rajpurohit<br />&amp; Shri Ranjeeth Rajpurohit
            </dd>
          </dl>
          <p className="native">Mul Nivasi · Jalore, Rajasthan</p>
        </>
      )}
    </div>
  );

  const GroomFamilyBlock = (
    <div className="family">
      {isGroom ? (
        <>
          <small className="honorific hi-text">आयुष्मान · चिरंजीवी · वर पक्ष</small>
          <p className="en-mini-cap">Ayushman · Chi.</p>
          <h3 className="person hi-text">आदर्श दुबे</h3>
          <p className="person-en-sub">Adarsh Dubey</p>
          <dl>
            <dt className="hi-text">पौत्र · Grandson of</dt>
            <dd className="hi-text">
              श्रीमती रामदया धर द्विवेदी एवं (स्व.) श्री राज धर द्विवेदी
              <span className="en-dd">
                Ramdaya Dhar Dwivedi &amp; (Late) Raj Dhar Dwivedi
              </span>
            </dd>
            <dt className="hi-text">सुपुत्र · Son of</dt>
            <dd className="hi-text">
              श्रीमती प्रमिला धर द्विवेदी एवं श्री राघवेन्द्र धर द्विवेदी
              <span className="en-dd">
                Pramila Dhar Dwivedi &amp; Raghavendra Dhar Dwivedi
              </span>
            </dd>
          </dl>
          <p className="native hi-text">निवासी · पन्नी, रीवा, मध्य प्रदेश</p>
          <p className="native-en-sub">Natives · Panni, Rewa, Madhya Pradesh</p>
        </>
      ) : (
        <>
          <small className="honorific">Ayushman · Chi.</small>
          <h3 className="person">Adarsh Dubey</h3>
          <dl>
            <dt>Grandson of</dt>
            <dd>
              Ramdaya Dhar Dwivedi<br />&amp; (Late) Raj Dhar Dwivedi
            </dd>
            <dt>Son of</dt>
            <dd>
              Pramila Dhar Dwivedi<br />&amp; Raghavendra Dhar Dwivedi
            </dd>
          </dl>
          <p className="native">Natives · Panni, Rewa, Madhya Pradesh</p>
        </>
      )}
    </div>
  );

  return (
    <div className="invite-shell">
      {/* Animated 4-Frame Banana-Leaf Cat-Scratch Curtain */}
      <CatScratchCurtain side={side} onExplode={() => setHeroPopped(true)} />

      <main className="inv-page">
        {/* FRONT PAGE HERO (ONLY PAGE WITH BABY PHOTOS) */}
        <PastelStorybookHero side={side} revealed={heroPopped} />

        {/* ============================================================
            FAMILY BLESSINGS (GROOM FIRST ON GROOM SIDE · BRIDE FIRST ON BRIDE SIDE)
           ============================================================ */}
        <section className="inv-section classic-blessings">
          <img className="garland" src="/assets/lotus-garland.jpg" alt="" loading="lazy" />
          <div className="shloka">
            <p className="om">ॐ</p>
            <p>॥ श्री गणेशाय नमः ॥</p>
            <p>॥ ॐ कुलदेवी मातायै नमः ॥</p>
          </div>

          {isGroom ? (
            <>
              <p className="blessing hi-text">
                भगवान श्री गणेश, कुलदेवी माता एवं हमारे पूजनीय बड़ों के आशीर्वाद से
              </p>
              <p className="en-sub-copy">
                With the blessings of Lord Ganesha, our Kuldevi Mata &amp; our beloved elders
              </p>
              <p className="eyebrow hi-text" style={{ marginTop: 12 }}>
                सस्नेह निमंत्रण · Cordially Invited
              </p>
              <h2 className="inv-h2 hi-heading">सादर आमंत्रण</h2>
              <p className="en-sub-label">Join Us</p>
              <p className="lead hi-text">शुभ परिणय उत्सव में पधारकर वर-वधू को आशीर्वाद प्रदान करें</p>
              <p className="en-sub-copy">to celebrate the auspicious wedding of</p>
            </>
          ) : (
            <>
              <p className="blessing">
                With the blessings of Lord Ganesha, our Kuldevi Mata<br />and our beloved elders
              </p>
              <p className="eyebrow">You are cordially invited</p>
              <h2 className="inv-h2">Join Us</h2>
              <p className="lead">to celebrate the auspicious wedding of</p>
            </>
          )}

          {isGroom ? GroomFamilyBlock : BrideFamilyBlock}

          <div className="weds">
            {isGroom ? (
              <>
                <b>संग</b>
                <span>weds</span>
              </>
            ) : (
              <>
                <span>weds</span>
                <b>संग</b>
              </>
            )}
          </div>

          {isGroom ? BrideFamilyBlock : GroomFamilyBlock}
        </section>

        {/* ============================================================
            HALDI CEREMONY (SATURDAY · 6 FEB 2027 · 11:00 AM ONWARDS)
            Bride Side: VR Classics, Bengaluru | Groom Side: ShreeJi Vrindavan, Rewa
           ============================================================ */}
        <section className="classic-event-section classic-haldi">
          <div className="classic-card haldi-classic mughal-arch-card">
            <span className="classic-corner tl" aria-hidden="true" />
            <span className="classic-corner tr" aria-hidden="true" />
            <span className="classic-corner bl" aria-hidden="true" />
            <span className="classic-corner br" aria-hidden="true" />

            <svg className="classic-motif haldi-motif" viewBox="0 0 180 64" aria-hidden="true">
              <path d="M22 44 Q58 24 90 36 Q122 24 158 44" fill="none" stroke="#85a365" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="46" cy="36" rx="10" ry="4.5" transform="rotate(-18 46 36)" fill="#a5c481" opacity=".8" />
              <ellipse cx="134" cy="36" rx="10" ry="4.5" transform="rotate(18 134 36)" fill="#a5c481" opacity=".8" />
              <g transform="translate(90,28)">
                <circle r="15" fill="#ffb703" opacity=".35" />
                <circle r="11" fill="#f59e0b" />
                <circle r="6" fill="#fde047" />
              </g>
              <circle cx="62" cy="34" r="7" fill="#fb923c" />
              <circle cx="62" cy="34" r="3.2" fill="#fef08a" />
              <circle cx="118" cy="34" r="7" fill="#fb923c" />
              <circle cx="118" cy="34" r="3.2" fill="#fef08a" />
            </svg>

            {isGroom ? (
              <>
                <span className="event-badge haldi-badge hi-text">प्रथम मांगलिक उत्सव · हल्दी (रीवा)</span>
                <h2 className="classic-title haldi-title hi-heading">हल्दी समारोह</h2>
                <p className="en-event-title">Haldi Ceremony</p>
                <p className="classic-sub hi-text">हल्दी, गेंदे के फूलों और खुशियों से भरी सुनहरी सुबह</p>
                <p className="en-sub-copy">A sunlit morning of turmeric, marigolds &amp; warm laughter</p>
              </>
            ) : (
              <>
                <span className="event-badge haldi-badge">First Celebration · Haldi</span>
                <h2 className="classic-title haldi-title">Haldi Ceremony</h2>
                <p className="classic-sub">A sunlit morning of turmeric, marigolds &amp; warm laughter</p>
              </>
            )}

            <div className="classic-divider" aria-hidden="true"><span>✦</span></div>

            <div className="classic-schedule">
              {isGroom ? (
                <>
                  <p className="classic-date hi-text">शनिवार · 6 फरवरी 2027</p>
                  <p className="en-sched-sub">SATURDAY · 6 FEBRUARY 2027</p>
                  <p className="classic-time hi-text">प्रातः 11:00 बजे से</p>
                  <p className="en-sched-sub">11:00 AM Onwards</p>
                </>
              ) : (
                <>
                  <p className="classic-date">SATURDAY · 6 FEBRUARY 2027</p>
                  <p className="classic-time">11:00 AM Onwards</p>
                </>
              )}
            </div>

            <div className="swatch-row" aria-label="Dress code color palette">
              <span className="swatch-label">
                {isGroom ? 'परिधान: पीले रंग · Attire: Shades of Yellow' : 'Attire: Shades of Sunshine'}
              </span>
              <div className="swatches">
                <i style={{ background: '#fef08a' }} title="Butter Yellow" />
                <i style={{ background: '#facc15' }} title="Marigold" />
                <i style={{ background: '#fb923c' }} title="Tangerine" />
                <i style={{ background: '#fff7ed', borderColor: '#d4a043' }} title="Ivory" />
              </div>
            </div>

            <a
              className="classic-venue venue-inline-link"
              href={haldiVenue.mapLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {isGroom ? (
                <>
                  <span className="hi-text">📍 {haldiVenue.nameHi}, {haldiVenue.addressHi}</span>
                  <small>{haldiVenue.nameEn}, {haldiVenue.addressEn}</small>
                </>
              ) : (
                <>
                  <span>📍 {haldiVenue.nameEn}</span>
                  <small>{haldiVenue.addressEn}</small>
                </>
              )}
            </a>
          </div>

          <div className="corner-cats-dock haldi-corner-cats">
            <span className="corner-cats-bubble haldi-bubble">
              {isGroom ? 'हल्दी का समय! · HALDI TIME! 🌼🐾' : 'HALDI TIME! 🌼🐾'}
            </span>
            <img
              src="/assets/cats-haldi.png"
              alt="Three cute cats peeking from the corner in yellow Haldi attire"
              loading="lazy"
            />
          </div>
        </section>

        {/* ============================================================
            SANGEET & RECEPTION (TUESDAY · 9 FEB 2027 · BRINDAVAN BLISS, BENGALURU)
           ============================================================ */}
        <section className="classic-event-section classic-sangeet">
          <div className="party-lights" aria-hidden="true">
            <div className="beam b1" />
            <div className="beam b2" />
          </div>

          <div className="classic-card sangeet-classic mughal-arch-card">
            <svg className="classic-motif sangeet-motif" viewBox="0 0 180 68" aria-hidden="true">
              <line x1="90" y1="0" x2="90" y2="18" stroke="#dbeafe" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="90" cy="36" r="18" fill="url(#discoBall)" stroke="#e0f2fe" strokeWidth="1.5" />
              <ellipse cx="90" cy="36" rx="18" ry="7" fill="none" stroke="#bfdbfe" strokeWidth="1" opacity=".7" />
              <ellipse cx="90" cy="36" rx="8" ry="18" fill="none" stroke="#bfdbfe" strokeWidth="1" opacity=".7" />
              <line x1="72" y1="36" x2="108" y2="36" stroke="#bfdbfe" strokeWidth="1" opacity=".7" />
              <path d="M44 26 L46 31 L51 33 L46 35 L44 40 L42 35 L37 33 L42 31 Z" fill="#e0f2fe" />
              <path d="M136 22 L138 27 L143 29 L138 31 L136 36 L134 31 L129 29 L134 27 Z" fill="#fde68a" />
              <circle cx="58" cy="18" r="2" fill="#93c5fd" />
              <circle cx="122" cy="46" r="2" fill="#93c5fd" />
              <defs>
                <radialGradient id="discoBall" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="45%" stopColor="#93c5fd" />
                  <stop offset="100%" stopColor="#1e3a8a" />
                </radialGradient>
              </defs>
            </svg>

            {isGroom ? (
              <>
                <span className="event-badge sangeet-badge hi-text">संगीत संध्या एवं प्रीतिभोज · बेंगलुरु</span>
                <h2 className="classic-title sangeet-title hi-heading">संगीत एवं स्वागत संध्या</h2>
                <p className="en-event-title light">Sangeet &amp; Reception</p>
                <p className="classic-sub hi-text">गीत, नृत्य और खुशियों से जगमगाती शाम</p>
                <p className="en-sub-copy light">Starry skies, dancing shoes &amp; a glittering night of celebration</p>
              </>
            ) : (
              <>
                <span className="event-badge sangeet-badge">An Evening of Music · Royal Blue &amp; Silver</span>
                <h2 className="classic-title sangeet-title">Sangeet &amp; Reception</h2>
                <p className="classic-sub">Starry skies, dancing shoes &amp; a glittering night of celebration</p>
              </>
            )}

            <div className="classic-divider sangeet-div" aria-hidden="true"><span>✦</span></div>

            <div className="classic-schedule sangeet-schedule">
              {isGroom ? (
                <>
                  <p className="classic-date hi-text">मंगलवार · 9 फरवरी 2027</p>
                  <p className="en-sched-sub light">TUESDAY · 9 FEBRUARY 2027</p>
                  <p className="classic-time hi-text">संगीत: सायं 6:00 – 9:00 बजे</p>
                  <p className="en-sched-sub light">Sangeet: 6:00 PM – 9:00 PM</p>
                  <p className="classic-dress hi-text">स्वागत एवं प्रीतिभोज: सायं 7:00 – 10:00 बजे ✨</p>
                  <p className="en-sched-sub light">Reception &amp; Dinner: 7:00 PM – 10:00 PM</p>
                </>
              ) : (
                <>
                  <p className="classic-date">TUESDAY · 9 FEBRUARY 2027</p>
                  <p className="classic-time">Sangeet: 6:00 PM – 9:00 PM</p>
                  <p className="classic-dress">Reception &amp; Dinner: 7:00 PM – 10:00 PM ✨</p>
                </>
              )}
            </div>

            <div className="swatch-row dark" aria-label="Sangeet dress code palette">
              <span className="swatch-label">
                {isGroom ? 'परिधान: ग्लैमरस संध्या · Attire: Glitz & Glamour' : 'Attire: Glitz & Glamour'}
              </span>
              <div className="swatches">
                <i style={{ background: '#1e3a8a' }} title="Royal Blue" />
                <i style={{ background: '#60a5fa' }} title="Ice Blue" />
                <i style={{ background: '#e2e8f0' }} title="Silver Shimmer" />
                <i style={{ background: '#0f172a' }} title="Midnight" />
              </div>
            </div>

            <a
              className="classic-venue sangeet-venue venue-inline-link light"
              href={mainVenue.mapLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {isGroom ? (
                <>
                  <span className="hi-text">📍 {mainVenue.nameHi}, {mainVenue.addressHi}</span>
                  <small>{mainVenue.nameEn}, {mainVenue.addressEn}</small>
                </>
              ) : (
                <>
                  <span>📍 {mainVenue.nameEn}</span>
                  <small>{mainVenue.addressEn}</small>
                </>
              )}
            </a>
          </div>

          <div className="sangeet-dancing-cats">
            <div className="dancing-cats-bubble">
              {isGroom ? 'आइए साथ झूमते हैं! · DANCE WITH US! 🪩🐾' : 'DANCE WITH US! 🪩🐾'}
            </div>
            <img
              src="/assets/cats-sangeet.png"
              alt="Three cute cats dancing in royal blue and silver Sangeet outfits"
              loading="lazy"
            />
            <div className="sangeet-spot-glow" aria-hidden="true" />
          </div>
        </section>

        {/* ============================================================
            MAIN WEDDING — SHUBH VIVAH (WEDNESDAY · 10 FEB 2027 · BRINDAVAN BLISS)
           ============================================================ */}
        <section className="classic-event-section classic-wedding">
          <div className="wedding-mandap-stage classic-mandap-card">
            <div className="wedding-mandap-visual">
              <div className="wedding-mandap-header">
                <p className="eyebrow">॥ शुभ मुहूर्त · Shubh Muhurat ॥</p>
                <p style={{ fontFamily: 'var(--font-caps)', fontSize: 13, letterSpacing: '.34em' }}>
                  {isGroom ? 'पावन परिणय संस्कार' : 'THE SACRED UNION'}
                </p>
              </div>

              <div className="wedding-mandap-couple">
                <img
                  src="/assets/couple-sticker.png?v=4"
                  alt={isGroom ? 'Adarsh & Gehena in the Wedding Mandap' : 'Gehena & Adarsh in the Wedding Mandap'}
                  width={420}
                  height={430}
                  loading="lazy"
                />
              </div>
            </div>

            <div className="wedding-mandap-details">
              {isGroom ? (
                <>
                  <span className="event-badge rose-badge hi-text">मुख्य मांगलिक कार्यक्रम · Main Ceremony</span>
                  <h2 className="inv-h2 hi-heading">शुभ विवाह</h2>
                  <p className="en-sub-label">Shubh Vivah</p>
                  <p className="lead hi-text">
                    <em>आदर्श दुबे</em> एवं <em>गहना राजपुरोहित</em>
                  </p>
                  <p className="en-sub-copy">Adarsh Dubey &amp; Gehena Rajpurohit</p>
                  <p className="wedding-main-date hi-text">बुधवार · 10 फरवरी 2027</p>
                  <p className="en-sched-sub">WEDNESDAY · 10 FEBRUARY 2027</p>
                </>
              ) : (
                <>
                  <span className="event-badge rose-badge">The Main Ceremony</span>
                  <h2 className="inv-h2">Shubh Vivah</h2>
                  <p className="lead">
                    <em>Gehena Rajpurohit</em> &amp; <em>Adarsh Dubey</em>
                  </p>
                  <p className="wedding-main-date">WEDNESDAY · 10 FEBRUARY 2027</p>
                </>
              )}

              <ol className="classic-timeline">
                <li>
                  <div className="tl-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M5 17h14M7 17V9l3-3 4 2 3-1v10" /><circle cx="11" cy="11" r="1" fill="currentColor" /></svg>
                  </div>
                  <div className="tl-body">
                    <small>{isGroom ? 'प्रातः 8:00 बजे · 8:00 AM' : '8:00 AM'}</small>
                    <strong className={isGroom ? 'hi-text' : undefined}>
                      {isGroom ? 'बारात स्वागत · Baraat Swagat' : 'Baraat Swagat'}
                    </strong>
                    <span>
                      {isGroom
                        ? 'ढोल-नगाड़ों के साथ बारात का भव्य स्वागत · Grand welcome of the groom’s procession'
                        : "Dhol, dance & grand welcome of the groom's procession"}
                    </span>
                  </div>
                </li>
                <li>
                  <div className="tl-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M12 4C9.5 8 9 13 12 19C15 13 14.5 8 12 4Z" /><path d="M12 19C7.5 17 5 13.5 4.5 9C8 10 11 13.5 12 19Z" /><path d="M12 19C16.5 17 19 13.5 19.5 9C16 10 13.5 13.5 12 19Z" /></svg>
                  </div>
                  <div className="tl-body">
                    <small>{isGroom ? 'प्रातः 10:30 – दोपहर 12:30 बजे · 10:30 AM – 12:30 PM' : '10:30 AM – 12:30 PM'}</small>
                    <strong className={isGroom ? 'hi-text' : undefined}>
                      {isGroom ? 'पाणिग्रहण संस्कार · Panigrahan' : 'Panigrahan (Shubh Vivah)'}
                    </strong>
                    <span>
                      {isGroom
                        ? 'वैदिक मंत्रोच्चार, सात फेरे एवं आशीर्वाद · Sacred vows, pheras & blessings'
                        : 'Sacred vows, pheras & blessings under the mandap'}
                    </span>
                  </div>
                </li>
                <li>
                  <div className="tl-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M4 13h16a6 6 0 0 1-16 0Z" /><path d="M8 9c0-1.5 1-2 1-3M12 9c0-1.5 1-2 1-3M16 9c0-1.5 1-2 1-3" /></svg>
                  </div>
                  <div className="tl-body">
                    <small>{isGroom ? 'दोपहर 2:30 बजे तक · Till 2:30 PM' : 'Till 2:30 PM'}</small>
                    <strong className={isGroom ? 'hi-text' : undefined}>
                      {isGroom ? 'विवाह प्रीतिभोज · Wedding Lunch' : 'Wedding Lunch'}
                    </strong>
                    <span>
                      {isGroom
                        ? 'परिवार एवं प्रियजनों के साथ पारंपरिक भोज · Traditional festive feast'
                        : 'Traditional festive feast with family & loved ones'}
                    </span>
                  </div>
                </li>
              </ol>

              <a
                className="classic-venue venue-inline-link"
                style={{ color: 'var(--ink-soft)', marginTop: 14 }}
                href={mainVenue.mapLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isGroom ? (
                  <>
                    <span className="hi-text">📍 {mainVenue.nameHi}, {mainVenue.addressHi}</span>
                    <small>{mainVenue.nameEn}, {mainVenue.addressEn}</small>
                  </>
                ) : (
                  <>
                    <span>📍 {mainVenue.nameEn}</span>
                    <small>{mainVenue.addressEn}</small>
                  </>
                )}
              </a>
            </div>
          </div>

          <div className="corner-cats-dock wedding-corner-cats">
            <span className="corner-cats-bubble wedding-bubble">
              {isGroom ? 'शुभ विवाह! · SHUBH VIVAH! 💍🐾' : 'SHUBH VIVAH! 💍🐾'}
            </span>
            <img
              src="/assets/cats-wedding.png"
              alt="Three cute cats celebrating Shubh Vivah from the corner"
              loading="lazy"
            />
          </div>
        </section>

        {/* COMMON WEDDING REGISTRY CTA */}
        {session.registryUrl && (
          <section className="inv-section registry-cta-section">
            <div className="registry-cta-card">
              <p className={`eyebrow${isGroom ? ' hi-text' : ''}`}>
                {isGroom ? 'आशीर्वाद एवं शगुन · Blessings & Shagun' : 'Blessings & Shagun'}
              </p>
              <h2 className={`inv-h2${isGroom ? ' hi-heading' : ''}`}>
                {isGroom ? 'उपहार एवं शगुन रजिस्ट्री' : 'Wedding Registry'}
              </h2>
              {isGroom && <p className="en-sub-label">Wedding Registry</p>}
              <p className={`lead${isGroom ? ' hi-text' : ''}`}>
                {isGroom
                  ? 'आपकी स्नेहिल उपस्थिति ही हमारे लिए सबसे बड़ा उपहार है। यदि आप शगुन या शुभकामनाएँ भेजना चाहें, तो हमारी रजिस्ट्री देखें।'
                  : "Your presence is our greatest gift. If you'd like to send a wish or shagun, visit our registry."}
              </p>
              {isGroom && (
                <p className="en-sub-copy">
                  Your presence is our greatest gift. Visit our common registry to send blessings or shagun.
                </p>
              )}
              <div className="btn-row">
                <a
                  className="inv-btn rose"
                  href={session.registryUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(session.registryUrl!);
                  }}
                >
                  {isGroom ? 'रजिस्ट्री खोलें · Open Registry →' : 'Open Wedding Registry →'}
                </a>
              </div>
            </div>
          </section>
        )}

        {/* COUNTDOWN & CALENDAR (.ics WITH REAL VENUE LOCATIONS) */}
        <Countdown
          targetIst="2027-02-10T08:00"
          eyebrow={isGroom ? 'शुभ घड़ी की प्रतीक्षा · Counting down to' : 'Counting down to'}
          heading={isGroom ? 'शुभ विवाह दिवस' : 'The Big Day'}
          subHeading={isGroom ? 'The Big Day' : undefined}
          buttonLabel={
            isGroom ? 'कैलेंडर में जोड़ें · Add Events to Calendar' : 'Add All Events to Calendar'
          }
          icsFilename={isGroom ? 'adarsh-gehena-wedding-groom.ics' : 'gehena-adarsh-wedding.ics'}
          coupleLabel={isGroom ? 'Adarsh Dubey & Gehena Rajpurohit' : 'Gehena Rajpurohit & Adarsh Dubey'}
          hindiPrimary={isGroom}
          events={[
            {
              name: 'Haldi Ceremony',
              sub: isGroom ? 'Groom Side · Rewa' : 'Bride Side · Bengaluru',
              start: '2027-02-06T11:00',
              end: '2027-02-06T14:00',
              time: '11:00 AM onwards',
              venue: `${haldiVenue.nameEn}, ${haldiVenue.addressEn}`
            },
            {
              name: 'Sangeet & Reception',
              sub: 'Music, Dance & Dinner',
              start: '2027-02-09T18:00',
              end: '2027-02-09T22:00',
              time: 'Sangeet 6:00 PM – 9:00 PM · Reception 7:00 PM – 10:00 PM',
              venue: `${mainVenue.nameEn}, ${mainVenue.addressEn}`
            },
            {
              name: 'Baraat Swagat',
              sub: 'Wedding Procession Welcome',
              start: '2027-02-10T08:00',
              end: '2027-02-10T10:00',
              time: '8:00 AM',
              venue: `${mainVenue.nameEn}, ${mainVenue.addressEn}`
            },
            {
              name: 'Panigrahan (Shubh Vivah)',
              sub: 'Main Wedding Ceremony & Lunch',
              start: '2027-02-10T10:30',
              end: '2027-02-10T14:30',
              time: 'Panigrahan 10:30 AM – 12:30 PM · Lunch till 2:30 PM',
              venue: `${mainVenue.nameEn}, ${mainVenue.addressEn}`
            }
          ]}
        />

        {/* ============================================================
            THE VENUES — INTERACTIVE GOOGLE MAPS FOR BOTH WEDDING & HALDI!
           ============================================================ */}
        <section className="inv-section">
          <p className={`eyebrow${isGroom ? ' hi-text' : ''}`}>
            {isGroom ? 'कार्यक्रम स्थल · Venues & Maps' : 'Where'}
          </p>
          <h2 className={`inv-h2${isGroom ? ' hi-heading' : ''}`}>
            {isGroom ? 'विवाह एवं हल्दी स्थल' : 'The Venues'}
          </h2>
          {isGroom && <p className="en-sub-label">Wedding &amp; Haldi Locations</p>}

          {/* Venue 1: 9th & 10th Feb — Brindavan Bliss (Wedding Venue), Bengaluru */}
          <div className="venue-card" style={{ marginBottom: 20 }}>
            <span className="venue-pill-tag">
              {isGroom
                ? '9 एवं 10 फरवरी · संगीत, स्वागत एवं शुभ विवाह'
                : '9 & 10 FEB · SANGEET, RECEPTION & WEDDING'}
            </span>
            <h3 className={isGroom ? 'hi-text' : undefined}>
              {isGroom ? mainVenue.nameHi : mainVenue.nameEn}
            </h3>
            {isGroom && <p className="venue-en-title">{mainVenue.nameEn}</p>}
            <p className={isGroom ? 'hi-text' : undefined}>
              {isGroom ? `${mainVenue.addressHi} · ${mainVenue.addressEn}` : mainVenue.addressEn}
            </p>
            <div className="map-box">
              <iframe
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Brindavan Bliss Wedding Venue Map"
                src={mainVenue.embedUrl}
              />
            </div>
            <div className="btn-row">
              <a className="inv-btn" href={mainVenue.mapLink} target="_blank" rel="noopener noreferrer">
                {isGroom ? 'दिशा-निर्देश देखें · Get Directions' : 'Get Directions'}
              </a>
            </div>
          </div>

          {/* Venue 2: 6th Feb — Haldi Venue (Side-Specific!) */}
          <div className="venue-card haldi-venue-card">
            <span className="venue-pill-tag haldi-tag">
              {isGroom
                ? '6 फरवरी · हल्दी समारोह स्थल (वर पक्ष · रीवा)'
                : '6 FEB · HALDI CEREMONY VENUE (BRIDE SIDE)'}
            </span>
            <h3 className={isGroom ? 'hi-text' : undefined}>
              {isGroom ? haldiVenue.nameHi : haldiVenue.nameEn}
            </h3>
            {isGroom && <p className="venue-en-title">{haldiVenue.nameEn}</p>}
            <p className={isGroom ? 'hi-text' : undefined}>
              {isGroom ? `${haldiVenue.addressHi} · ${haldiVenue.addressEn}` : haldiVenue.addressEn}
            </p>
            <div className="map-box">
              <iframe
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${haldiVenue.nameEn} Haldi Venue Map`}
                src={haldiVenue.embedUrl}
              />
            </div>
            <div className="btn-row">
              <a className="inv-btn" href={haldiVenue.mapLink} target="_blank" rel="noopener noreferrer">
                {isGroom ? 'हल्दी स्थल मानचित्र · Haldi Directions' : 'Haldi Venue Directions'}
              </a>
            </div>
          </div>
        </section>

        <RsvpForm
          inviteType={isGroom ? 'groom' : 'all'}
          hindiPrimary={isGroom}
          heading={isGroom ? 'कृपया उत्तर दें' : 'RSVP'}
          subHeading={isGroom ? 'RSVP' : undefined}
          lead={
            isGroom
              ? 'कृपया हमें बताएं कि आप किन-किन कार्यक्रमों में पधार रहे हैं!'
              : "Please let us know which celebrations you'll join!"
          }
          subLead={isGroom ? "Please let us know which celebrations you'll join!" : undefined}
          eventOptions={
            isGroom
              ? [
                  'हल्दी (रीवा) · Haldi',
                  'संगीत एवं स्वागत · Sangeet & Reception',
                  'बारात स्वागत · Baraat Swagat',
                  'पाणिग्रहण · Panigrahan'
                ]
              : ['Haldi', 'Sangeet & Reception', 'Baraat Swagat', 'Panigrahan']
          }
        />

        <footer className="inv-footer">
          {isGroom ? (
            <>
              <p className="script hi-text" style={{ fontSize: 30 }}>
                आदर्श दुबे एवं गहना राजपुरोहित
              </p>
              <p className="en-sub-copy" style={{ marginTop: 2 }}>
                Adarsh Dubey &amp; Gehena Rajpurohit
              </p>
              <p className="hi-text" style={{ marginTop: 6 }}>स्नेह एवं कृतज्ञता सहित · With love &amp; gratitude</p>
              <p className="tag">#AdarshWedsGehena</p>
            </>
          ) : (
            <>
              <p className="script">Gehena Rajpurohit &amp; Adarsh Dubey</p>
              <p>With love &amp; gratitude</p>
              <p className="tag">#GehenaWedsAdarsh</p>
            </>
          )}
        </footer>
      </main>
    </div>
  );
};
