import React from 'react';

interface PastelStorybookHeroProps {
  side?: 'bride' | 'groom';
  revealed?: boolean;
}

const PASTEL_LETTER_COLORS = [
  '#f6b8cb', // Blush Pink
  '#fad3b6', // Soft Peach
  '#f8e49e', // Butter Yellow
  '#c6e6cf', // Pastel Mint
  '#bfdcf4', // Baby Blue
  '#d8c8ef'  // Soft Lavender
];

/** Renders playful multicolored pastel outlined block letters matching the storybook reference card */
const PastelBlockTitle: React.FC<{ text: string; size?: 'lg' | 'md' }> = ({ text, size = 'lg' }) => {
  let colorIdx = 0;
  return (
    <span className={`pastel-block-line size-${size}`} aria-label={text}>
      {Array.from(text).map((ch, idx) => {
        if (ch === ' ') {
          return <span key={idx} className="pb-space" aria-hidden="true">&nbsp;</span>;
        }
        const fill = PASTEL_LETTER_COLORS[colorIdx % PASTEL_LETTER_COLORS.length];
        colorIdx++;
        return (
          <span
            key={idx}
            className="pb-char"
            style={{ color: fill }}
            aria-hidden="true"
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

/** Hand-drawn WHITE arrow that loops ONCE (loop-de-loop) and points down to the baby Polaroid */
const WhiteLoopArrow: React.FC<{ slot: 'left' | 'right' }> = ({ slot }) => {
  const isLeft = slot === 'left';
  const pathD = isLeft
    ? 'M 34 6 C 48 12, 66 20, 62 32 C 58 42, 40 38, 43 26 C 46 16, 66 24, 62 56'
    : 'M 76 6 C 62 12, 44 20, 48 32 C 52 42, 70 38, 67 26 C 64 16, 44 24, 48 56';
  const headD = isLeft
    ? 'M 54 47 L 62 58 L 71 48'
    : 'M 39 48 L 48 58 L 56 47';

  return (
    <svg
      className={`white-loop-arrow ${slot}`}
      viewBox="0 0 110 64"
      aria-hidden="true"
    >
      <path
        d={pathD}
        fill="none"
        stroke="rgba(138, 92, 108, 0.42)"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={headD}
        fill="none"
        stroke="rgba(138, 92, 108, 0.42)"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pathD}
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={headD}
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const PastelStorybookHero: React.FC<PastelStorybookHeroProps> = ({
  side = 'bride',
  revealed
}) => {
  const isGroom = side === 'groom';

  const groomCard = {
    role: 'groom' as const,
    calloutPrimary: isGroom ? 'घर का छोटा बेटा' : 'Ghar ka chota beta',
    calloutSub: isGroom ? 'Ghar ka chota beta' : null,
    imgSrc: '/assets/groom-baby-polaroid.jpg',
    imgAlt: 'Adarsh as a little boy',
    namePrimary: isGroom ? 'आदर्श' : 'Adarsh',
    nameSub: isGroom ? 'Adarsh' : null,
    traitsPrimary: isGroom
      ? 'नटखट, बेफिक्र और बचकाना'
      : 'unserious, careless & childish',
    traitsSub: isGroom ? 'unserious, careless & childish' : null,
    tapeClass: 'mint-tape',
    badgeClass: 'groom-badge'
  };

  const brideCard = {
    role: 'bride' as const,
    calloutPrimary: isGroom ? 'घर की बड़ी बेटी' : 'Ghar ki badi beti',
    calloutSub: isGroom ? 'Ghar ki badi beti' : null,
    imgSrc: '/assets/bride-baby-polaroid.jpg',
    imgAlt: 'Gehena as a little girl',
    namePrimary: isGroom ? 'गहना' : 'Gehena',
    nameSub: isGroom ? 'Gehena' : null,
    traitsPrimary: isGroom
      ? 'प्यारी, बेबाक, साहसी, स्नेही और ज़िम्मेदार'
      : 'very cute, outspoken, bold, caring & responsible',
    traitsSub: isGroom ? 'very cute, outspoken, bold, caring & responsible' : null,
    tapeClass: 'peach-tape',
    badgeClass: 'bride-badge'
  };

  // Bride/General side: Bride comes FIRST (left); Groom side: Groom comes FIRST (left)
  const leftKid = isGroom ? groomCard : brideCard;
  const rightKid = isGroom ? brideCard : groomCard;

  return (
    <header className={`pastel-hero-outer${revealed ? ' revealed' : ''}`}>
      {/* Rainbow Pastel Scalloped Storybook Frame */}
      <div className="pastel-scallop-frame">
        <div className="pastel-card-inner">
          {/* Top Pastel Floral Garland, Butterflies & Perching Bluebirds */}
          <svg className="pastel-top-florals" viewBox="0 0 380 148" aria-hidden="true">
            <path d="M22 138 C16 86, 44 38, 128 24" fill="none" stroke="#85a882" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M358 138 C364 86, 336 38, 252 24" fill="none" stroke="#85a882" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M138 22 Q190 12 242 22" fill="none" stroke="#9ab996" strokeWidth="1.8" strokeLinecap="round" />

            <ellipse cx="32" cy="84" rx="13" ry="6" transform="rotate(-38 32 84)" fill="#b9d9b4" stroke="#6c8d6a" strokeWidth="1.2" />
            <ellipse cx="82" cy="36" rx="14" ry="6" transform="rotate(-14 82 36)" fill="#c7e4c1" stroke="#6c8d6a" strokeWidth="1.2" />
            <ellipse cx="116" cy="24" rx="11" ry="5" transform="rotate(8 116 24)" fill="#b9d9b4" stroke="#6c8d6a" strokeWidth="1.2" />
            <ellipse cx="348" cy="84" rx="13" ry="6" transform="rotate(38 348 84)" fill="#b9d9b4" stroke="#6c8d6a" strokeWidth="1.2" />
            <ellipse cx="298" cy="36" rx="14" ry="6" transform="rotate(14 298 36)" fill="#c7e4c1" stroke="#6c8d6a" strokeWidth="1.2" />
            <ellipse cx="264" cy="24" rx="11" ry="5" transform="rotate(-8 264 24)" fill="#b9d9b4" stroke="#6c8d6a" strokeWidth="1.2" />

            <g transform="translate(56, 54)">
              <circle r="19" fill="#f7c1cf" stroke="#8f686e" strokeWidth="1.4" />
              <circle r="13" fill="#f9d4de" stroke="#8f686e" strokeWidth="1.1" />
              <path d="M-6 -2 C-2 -8, 8 -6, 6 2 C4 8, -5 6, -4 0 C-2 -3, 3 -2, 2 2" fill="none" stroke="#9e6d75" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            <g transform="translate(324, 54)">
              <circle r="19" fill="#f7c1cf" stroke="#8f686e" strokeWidth="1.4" />
              <circle r="13" fill="#f9d4de" stroke="#8f686e" strokeWidth="1.1" />
              <path d="M-6 -2 C-2 -8, 8 -6, 6 2 C4 8, -5 6, -4 0 C-2 -3, 3 -2, 2 2" fill="none" stroke="#9e6d75" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            <g transform="translate(190, 22)">
              <circle r="12" fill="#f7c1cf" stroke="#8f686e" strokeWidth="1.2" />
              <circle r="7" fill="#f9d4de" stroke="#8f686e" strokeWidth="1" />
              <circle r="2.8" fill="#e89bb0" />
            </g>

            <g transform="translate(88, 34)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <ellipse key={a} cx="0" cy="-10" rx="3.8" ry="7.5" transform={`rotate(${a})`} fill="#fffdf8" stroke="#9a8382" strokeWidth="1" />
              ))}
              <circle r="5" fill="#f7dc84" stroke="#9a8382" strokeWidth="1" />
            </g>
            <g transform="translate(292, 34)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <ellipse key={a} cx="0" cy="-10" rx="3.8" ry="7.5" transform={`rotate(${a})`} fill="#fffdf8" stroke="#9a8382" strokeWidth="1" />
              ))}
              <circle r="5" fill="#f7dc84" stroke="#9a8382" strokeWidth="1" />
            </g>

            <g transform="translate(29, 28) rotate(-18)">
              <ellipse cx="-7" cy="-4" rx="9" ry="6.5" fill="#f9d5a7" stroke="#8e6c66" strokeWidth="1.2" />
              <ellipse cx="7" cy="-4" rx="9" ry="6.5" fill="#f9d5a7" stroke="#8e6c66" strokeWidth="1.2" />
              <ellipse cx="-5" cy="5" rx="6" ry="5" fill="#fae5c3" stroke="#8e6c66" strokeWidth="1.1" />
              <ellipse cx="5" cy="5" rx="6" ry="5" fill="#fae5c3" stroke="#8e6c66" strokeWidth="1.1" />
              <line x1="0" y1="-9" x2="0" y2="9" stroke="#70524f" strokeWidth="2" strokeLinecap="round" />
            </g>
            <g transform="translate(351, 28) rotate(18)">
              <ellipse cx="-7" cy="-4" rx="9" ry="6.5" fill="#d9c6f2" stroke="#7d688a" strokeWidth="1.2" />
              <ellipse cx="7" cy="-4" rx="9" ry="6.5" fill="#d9c6f2" stroke="#7d688a" strokeWidth="1.2" />
              <ellipse cx="-5" cy="5" rx="6" ry="5" fill="#e9dcf8" stroke="#7d688a" strokeWidth="1.1" />
              <ellipse cx="5" cy="5" rx="6" ry="5" fill="#e9dcf8" stroke="#7d688a" strokeWidth="1.1" />
              <line x1="0" y1="-9" x2="0" y2="9" stroke="#645172" strokeWidth="2" strokeLinecap="round" />
            </g>

            <g transform="translate(100, 74)">
              <ellipse cx="0" cy="4" rx="16" ry="11" fill="#a8cce8" stroke="#5e7085" strokeWidth="1.3" />
              <path d="M-8 10 Q2 18 12 8" fill="#fae3a2" opacity=".88" />
              <circle cx="11" cy="-2" r="8" fill="#a8cce8" stroke="#5e7085" strokeWidth="1.3" />
              <path d="M-15 3 L-26 -5 L-20 7 Z" fill="#8fb8db" stroke="#5e7085" strokeWidth="1.2" />
              <polygon points="18,-3 25,0 18,3" fill="#f4b961" stroke="#785a3a" strokeWidth="1" />
              <circle cx="13" cy="-3.5" r="1.6" fill="#3a2f35" />
            </g>
            <g transform="translate(280, 74) scale(-1, 1)">
              <ellipse cx="0" cy="4" rx="16" ry="11" fill="#a8cce8" stroke="#5e7085" strokeWidth="1.3" />
              <path d="M-8 10 Q2 18 12 8" fill="#fae3a2" opacity=".88" />
              <circle cx="11" cy="-2" r="8" fill="#a8cce8" stroke="#5e7085" strokeWidth="1.3" />
              <path d="M-15 3 L-26 -5 L-20 7 Z" fill="#8fb8db" stroke="#5e7085" strokeWidth="1.2" />
              <polygon points="18,-3 25,0 18,3" fill="#f4b961" stroke="#785a3a" strokeWidth="1" />
              <circle cx="13" cy="-3.5" r="1.6" fill="#3a2f35" />
            </g>

            <path d="M190 54 L192 59 L197 61 L192 63 L190 68 L188 63 L183 61 L188 59 Z" fill="#f4cf6a" stroke="#a88438" strokeWidth=".8" />
            <path d="M236 62 C236 58, 241 58, 241 62 C241 65, 236 68, 236 68 C236 68, 231 65, 231 62 C231 58, 236 58, 236 62 Z" fill="#f6a8bf" stroke="#996472" strokeWidth=".9" />

            {/* Curved Pastel Pink Ribbon Banner + Hanging Bunting Flags */}
            <path d="M24 108 L60 95 L64 122 L28 132 L40 119 Z" fill="#f4b9cb" stroke="#936c74" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M356 108 L320 96 L316 122 L352 132 L340 119 Z" fill="#f4b9cb" stroke="#936c74" strokeWidth="1.3" strokeLinejoin="round" />
            <path
              d="M52 96 Q190 62 328 96 L321 126 Q190 94 59 126 Z"
              fill="#f8cdd9"
              stroke="#8c636c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <defs>
              <path id={`pastelBannerArc-${side}`} d="M 62,115 Q 190,82 318,115" />
            </defs>
            <text className={`pastel-banner-text${isGroom ? ' hi-banner' : ''}`}>
              <textPath href={`#pastelBannerArc-${side}`} startOffset="50%" textAnchor="middle">
                {isGroom ? 'देखो किसकी शादी हो रही है!' : "LOOK WHO'S GETTING MARRIED!"}
              </textPath>
            </text>

            <polygon points="108,119 128,116 117,138" fill="#f7c1cf" stroke="#8f6c72" strokeWidth="1.1" />
            <polygon points="130,115 152,113 140,137" fill="#fad5ba" stroke="#8f6c72" strokeWidth="1.1" />
            <polygon points="154,113 176,112 165,137" fill="#faeaad" stroke="#8f6c72" strokeWidth="1.1" />
            <polygon points="178,112 202,112 190,138" fill="#cde6d2" stroke="#8f6c72" strokeWidth="1.1" />
            <polygon points="204,112 226,113 215,137" fill="#c4def2" stroke="#8f6c72" strokeWidth="1.1" />
            <polygon points="228,113 250,115 240,137" fill="#dacdef" stroke="#8f6c72" strokeWidth="1.1" />
            <polygon points="252,116 272,119 263,138" fill="#f7c1cf" stroke="#8f6c72" strokeWidth="1.1" />
          </svg>

          {/* Storybook Tagline */}
          {isGroom ? (
            <>
              <p className="pastel-tagline hi-text" style={{ marginBottom: 2 }}>
                दो नन्हे बच्चे, अब बड़े होकर बंधने जा रहे हैं शादी के बंधन में!
              </p>
              <p className="pastel-en-tagline">
                Look who&apos;s getting married — two little kids, all grown up &amp; tying the knot!
              </p>
            </>
          ) : (
            <p className="pastel-tagline">
              Two little kids, all grown up &amp; tying the knot!
            </p>
          )}

          {/* STATIC POLAROID STAGE (ZERO SHAKING!) */}
          <div className="pastel-polaroid-stage">
            {/* LEFT POLAROID */}
            <div className="pastel-kid-col">
              <div className={`kid-callout-badge ${leftKid.badgeClass}`}>
                <span className={isGroom ? 'hi-text' : undefined}>{leftKid.calloutPrimary}</span>
                {leftKid.calloutSub && <small className="badge-en-sub">{leftKid.calloutSub}</small>}
              </div>

              <WhiteLoopArrow slot="left" />

              <figure className="static-polaroid groom-polaroid">
                <span className={`washi-tape ${leftKid.tapeClass}`} aria-hidden="true" />
                <div className="polaroid-photo-frame">
                  <img
                    src={leftKid.imgSrc}
                    alt={leftKid.imgAlt}
                    width={480}
                    height={540}
                  />
                </div>
                <figcaption className="polaroid-caption">
                  <strong className={isGroom ? 'hi-text' : undefined}>{leftKid.namePrimary}</strong>
                  {leftKid.nameSub && <span className="polaroid-en-name">{leftKid.nameSub}</span>}
                  <span className={`polaroid-traits${isGroom ? ' hi-text' : ''}`}>
                    {leftKid.traitsPrimary}
                  </span>
                  {leftKid.traitsSub && (
                    <span className="polaroid-traits en-mini">{leftKid.traitsSub}</span>
                  )}
                </figcaption>
              </figure>
            </div>

            {/* CENTER RIBBON BOW + WEDS / संग */}
            <div className="pastel-center-bow" aria-hidden="true">
              <svg viewBox="0 0 70 52" className="ribbon-bow-svg">
                <path d="M35 20 C24 6, 6 8, 8 20 C10 30, 24 28, 35 22 Z" fill="#f7c5d4" stroke="#8e656f" strokeWidth="1.4" />
                <path d="M35 20 C46 6, 64 8, 62 20 C60 30, 46 28, 35 22 Z" fill="#f7c5d4" stroke="#8e656f" strokeWidth="1.4" />
                <path d="M31 23 L14 44 L22 46 L34 26 Z" fill="#f4b8ca" stroke="#8e656f" strokeWidth="1.3" />
                <path d="M39 23 L56 44 L48 46 L36 26 Z" fill="#f4b8ca" stroke="#8e656f" strokeWidth="1.3" />
                <circle cx="35" cy="21" r="5" fill="#f9d7e1" stroke="#8e656f" strokeWidth="1.4" />
              </svg>
              <span className={`bow-weds-word${isGroom ? ' hi-text' : ''}`}>
                {isGroom ? 'संग' : 'weds'}
              </span>
              <span className="bow-heart">♡</span>
            </div>

            {/* RIGHT POLAROID */}
            <div className="pastel-kid-col">
              <div className={`kid-callout-badge ${rightKid.badgeClass}`}>
                <span className={isGroom ? 'hi-text' : undefined}>{rightKid.calloutPrimary}</span>
                {rightKid.calloutSub && <small className="badge-en-sub">{rightKid.calloutSub}</small>}
              </div>

              <WhiteLoopArrow slot="right" />

              <figure className="static-polaroid bride-polaroid">
                <span className={`washi-tape ${rightKid.tapeClass}`} aria-hidden="true" />
                <div className="polaroid-photo-frame">
                  <img
                    src={rightKid.imgSrc}
                    alt={rightKid.imgAlt}
                    width={480}
                    height={540}
                  />
                </div>
                <figcaption className="polaroid-caption">
                  <strong className={isGroom ? 'hi-text' : undefined}>{rightKid.namePrimary}</strong>
                  {rightKid.nameSub && <span className="polaroid-en-name">{rightKid.nameSub}</span>}
                  <span className={`polaroid-traits${isGroom ? ' hi-text' : ''}`}>
                    {rightKid.traitsPrimary}
                  </span>
                  {rightKid.traitsSub && (
                    <span className="polaroid-traits en-mini">{rightKid.traitsSub}</span>
                  )}
                </figcaption>
              </figure>
            </div>
          </div>

          {/* PASTEL BUBBLE-OUTLINE TITLE */}
          <div className="pastel-title-block">
            <span className="pastel-sparkle left-sp" aria-hidden="true">✦</span>
            {isGroom ? (
              <>
                <h1 className="pastel-hi-main-title hi-text">शुभ विवाह निमंत्रण</h1>
                <p className="pastel-save-sub-en">SAVE THE DATE</p>
                <p className="pastel-for-wedding hi-text">
                  शुभ परिणय सूत्र में बंधने जा रहे हैं
                </p>
                <h2 className="pastel-hi-couple hi-text">आदर्श एवं गहना</h2>
                <p className="pastel-couple-heading">
                  <PastelBlockTitle text="ADARSH & GEHENA" size="md" />
                </p>
              </>
            ) : (
              <>
                <h1 className="pastel-save-heading">
                  <PastelBlockTitle text="SAVE THE DATE" size="lg" />
                </h1>
                <p className="pastel-for-wedding">for the wedding of</p>
                <h2 className="pastel-couple-heading">
                  <PastelBlockTitle text="GEHENA & ADARSH" size="md" />
                </h2>
              </>
            )}
            <span className="pastel-sparkle right-sp" aria-hidden="true">✦</span>
          </div>

          {/* FAIRY LIGHTS + HANGING LANTERNS + SCALLOPED DATE PLAQUE */}
          <div className="pastel-lantern-section">
            <svg className="fairy-lights-svg" viewBox="0 0 360 56" aria-hidden="true">
              <path d="M4 12 Q90 36 180 24 Q270 36 356 12" fill="none" stroke="#8f7570" strokeWidth="1.4" />
              {[36, 72, 114, 152, 208, 246, 288, 324].map((x, idx) => {
                const y = idx === 0 || idx === 7 ? 20 : idx === 1 || idx === 6 ? 26 : 27;
                return (
                  <g key={x}>
                    <circle cx={x} cy={y} r="7" fill="#fce48b" opacity=".45" />
                    <circle cx={x} cy={y} r="3.4" fill="#fff7cc" stroke="#c89f4e" strokeWidth=".9" />
                  </g>
                );
              })}
              <g transform="translate(22, 22)">
                <line x1="0" y1="-4" x2="0" y2="5" stroke="#8f7570" strokeWidth="1.2" />
                <path d="M-7 6 L7 6 L10 12 L-10 12 Z" fill="#f4b9cb" stroke="#825f65" strokeWidth="1.1" />
                <rect x="-8" y="12" width="16" height="15" rx="3" fill="#fff3c2" stroke="#825f65" strokeWidth="1.1" />
                <path d="M-6 27 L6 27 L4 31 L-4 31 Z" fill="#f4b9cb" stroke="#825f65" strokeWidth="1.1" />
              </g>
              <g transform="translate(338, 22)">
                <line x1="0" y1="-4" x2="0" y2="5" stroke="#8f7570" strokeWidth="1.2" />
                <path d="M-7 6 L7 6 L10 12 L-10 12 Z" fill="#f4b9cb" stroke="#825f65" strokeWidth="1.1" />
                <rect x="-8" y="12" width="16" height="15" rx="3" fill="#fff3c2" stroke="#825f65" strokeWidth="1.1" />
                <path d="M-6 27 L6 27 L4 31 L-4 31 Z" fill="#f4b9cb" stroke="#825f65" strokeWidth="1.1" />
              </g>
            </svg>

            <div className="pastel-date-plaque">
              <span className="plaque-flower top-fl" aria-hidden="true">❀</span>
              {isGroom ? (
                <>
                  <p className="plaque-main-date hi-text">6 · 9 · 10 फरवरी 2027</p>
                  <p className="plaque-sub-line">6 · 9 · 10 FEBRUARY 2027</p>
                  <p className="plaque-sub-line hi-text">
                    हल्दी: रीवा · संगीत एवं शुभ विवाह: बेंगलुरु
                  </p>
                  <p className="plaque-sub-line muted">
                    Haldi: Rewa · Sangeet &amp; Shubh Vivah: Bengaluru
                  </p>
                </>
              ) : (
                <>
                  <p className="plaque-main-date">6 · 9 · 10 FEBRUARY 2027</p>
                  <p className="plaque-sub-line">Haldi: 6 Feb · Sangeet: 9 Feb · Shubh Vivah: 10 Feb</p>
                  <p className="plaque-sub-line muted">Bengaluru · With love &amp; blessings from both families</p>
                </>
              )}
              <span className="plaque-flower bot-fl" aria-hidden="true">❀</span>
            </div>
          </div>

          {/* Bottom Pastel Floral Corners + Scroll Prompt */}
          <div className="pastel-bottom-bar">
            <svg className="pastel-corner-flower left" viewBox="0 0 64 56" aria-hidden="true">
              <path d="M12 52 Q18 32 32 22" fill="none" stroke="#88aa84" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="22" cy="40" rx="8" ry="4" transform="rotate(-30 22 40)" fill="#c2e0bc" stroke="#6f906c" strokeWidth="1" />
              <circle cx="34" cy="20" r="9" fill="#f8c8d6" stroke="#8f6a70" strokeWidth="1.1" />
              <circle cx="34" cy="20" r="3.5" fill="#fae392" />
              <circle cx="14" cy="28" r="6.5" fill="#c9e2f6" stroke="#6e8599" strokeWidth="1" />
              <circle cx="14" cy="28" r="2.5" fill="#fff8d6" />
            </svg>

            <p className="pastel-scroll-cue">
              {isGroom ? 'उत्सव विवरण देखें · SCROLL ↓' : 'SCROLL FOR CELEBRATIONS ↓'}
            </p>

            <svg className="pastel-corner-flower right" viewBox="0 0 64 56" aria-hidden="true">
              <path d="M52 52 Q46 32 32 22" fill="none" stroke="#88aa84" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="42" cy="40" rx="8" ry="4" transform="rotate(30 42 40)" fill="#c2e0bc" stroke="#6f906c" strokeWidth="1" />
              <circle cx="30" cy="20" r="9" fill="#dcd0f2" stroke="#7d6e91" strokeWidth="1.1" />
              <circle cx="30" cy="20" r="3.5" fill="#fae392" />
              <circle cx="50" cy="28" r="6.5" fill="#fad5ba" stroke="#997762" strokeWidth="1" />
              <circle cx="50" cy="28" r="2.5" fill="#fff8d6" />
            </svg>
          </div>
        </div>
      </div>
    </header>
  );
};
