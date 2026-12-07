import React, { useEffect, useRef, useState } from 'react';
import type { GiftRecipient } from '../types';
import { SoundFX } from '../utils/soundFx';

export interface EnvelopeJob {
  giftTitle: string;
  recipient: GiftRecipient;
  amountInr: number;
  senderName: string;
  direction: 'left' | 'right';
}

interface EnvelopeAnimationProps {
  job: EnvelopeJob | null;
  onComplete: () => void;
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
const formatINR = (n: number) => '₹' + Number(n).toLocaleString('en-IN');

function spawnSparkle(x: number, y: number): void {
  const el = document.createElement('div');
  el.className = 'sparkle-dot';
  const isHeart = Math.random() < 0.35;
  const size = isHeart ? 11 + Math.random() * 6 : 6 + Math.random() * 6;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;

  if (isHeart) {
    el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${
      Math.random() < 0.5 ? '#e47ea0' : '#d8ae55'
    }"><path d="M12 21s-7-4.5-9.2-8.5C1.2 9.4 3.4 6 6.8 6c2 0 3.7 1.1 5.2 2.8C13.5 7.1 15.2 6 17.2 6c3.4 0 5.6 3.4 4 6.5C19 16.5 12 21 12 21z"/></svg>`;
  } else {
    el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${
      Math.random() < 0.65 ? '#e6c46d' : '#f4a6c1'
    }"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z"/></svg>`;
  }

  document.body.appendChild(el);
  const dx = (Math.random() - 0.5) * 44;
  const dy = (Math.random() - 0.5) * 44 + 14;
  const anim = el.animate(
    [
      { transform: 'translate(-50%,-50%) scale(0.4) rotate(0deg)', opacity: 1 },
      {
        transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.1) rotate(${
          (Math.random() - 0.5) * 140
        }deg)`,
        opacity: 0
      }
    ],
    { duration: 680 + Math.random() * 320, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }
  );
  anim.onfinish = () => el.remove();
}

export const EnvelopeAnimation: React.FC<EnvelopeAnimationProps> = ({ job, onComplete }) => {
  const carrierRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<{
    visible: boolean;
    foldedSides: boolean;
    moneyShow: boolean;
    moneyInsert: boolean;
    sealed: boolean;
    waxStamped: boolean;
    bounce: '' | 'bounce-left' | 'bounce-right';
    launching: boolean;
    caption: string;
  }>({
    visible: false,
    foldedSides: false,
    moneyShow: false,
    moneyInsert: false,
    sealed: false,
    waxStamped: false,
    bounce: '',
    launching: false,
    caption: ''
  });

  useEffect(() => {
    if (!job) return;
    let cancelled = false;

    const flyCurve = (direction: 'left' | 'right') =>
      new Promise<void>((resolve) => {
        const carrier = carrierRef.current;
        if (!carrier) {
          resolve();
          return;
        }
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const dirSign = direction === 'left' ? -1 : 1;

        const p0 = { x: dirSign * 6, y: -14 };
        const p1 = { x: dirSign * Math.min(vw * 0.44, 210), y: -vh * 0.06 };
        const p2 = { x: dirSign * Math.min(vw * 0.16, 85), y: -vh * 0.46 };
        const p3 = { x: dirSign * (vw * 0.62 + 110), y: -(vh * 0.66 + 110) };

        const duration = 920;
        const start = performance.now();
        let lastSparkle = 0;

        carrier.style.transition = 'none';
        SoundFX.swoosh();

        const cubic = (a: number, b: number, c: number, d: number, t: number) => {
          const u = 1 - t;
          return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
        };
        const deriv = (a: number, b: number, c: number, d: number, t: number) => {
          const u = 1 - t;
          return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
        };

        const step = (now: number) => {
          if (cancelled) return;
          const rawT = Math.min(1, (now - start) / duration);
          const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

          const x = cubic(p0.x, p1.x, p2.x, p3.x, t);
          const y = cubic(p0.y, p1.y, p2.y, p3.y, t);
          const vx = deriv(p0.x, p1.x, p2.x, p3.x, t);
          const vy = deriv(p0.y, p1.y, p2.y, p3.y, t);

          const startTilt = dirSign * 10;
          const flightTilt = Math.max(
            -36,
            Math.min(36, ((Math.atan2(vy, vx) * 180) / Math.PI + (dirSign > 0 ? 0 : 180)) * 0.42)
          );
          const blend = Math.min(1, rawT * 4);
          const angleDeg = startTilt * (1 - blend) + flightTilt * blend;

          const scale = 1 - t * 0.62;
          const opacity = rawT > 0.78 ? Math.max(0, 1 - (rawT - 0.78) / 0.22) : 1;

          carrier.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
            1
          )}px, 0) rotate(${angleDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
          carrier.style.opacity = String(opacity);

          if (now - lastSparkle > 42 && rawT < 0.85) {
            lastSparkle = now;
            spawnSparkle(vw / 2 + x, vh / 2 + y);
          }

          if (rawT < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };

        requestAnimationFrame(step);
      });

    (async () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        SoundFX.sealChime();
        onComplete();
        return;
      }

      if (carrierRef.current) {
        carrierRef.current.style.transition = '';
        carrierRef.current.style.transform = '';
        carrierRef.current.style.opacity = '';
      }

      setPhase({
        visible: false,
        foldedSides: false,
        moneyShow: false,
        moneyInsert: false,
        sealed: false,
        waxStamped: false,
        bounce: '',
        launching: false,
        caption: 'FOLDING INTO A SHAGUN ENVELOPE…'
      });

      await wait(40);
      if (cancelled) return;
      setPhase((p) => ({ ...p, visible: true }));

      await wait(140);
      if (cancelled) return;
      SoundFX.paperFold();
      setPhase((p) => ({ ...p, foldedSides: true }));

      await wait(520);
      if (cancelled) return;
      setPhase((p) => ({ ...p, moneyShow: true, caption: `TUCKING IN ${formatINR(job.amountInr)}…` }));

      await wait(380);
      if (cancelled) return;
      SoundFX.paperFold();
      setPhase((p) => ({ ...p, moneyInsert: true }));

      await wait(760);
      if (cancelled) return;
      setPhase((p) => ({ ...p, sealed: true, caption: 'SEALING WITH LOVE…' }));

      await wait(460);
      if (cancelled) return;
      SoundFX.sealChime();
      setPhase((p) => ({ ...p, waxStamped: true }));
      const rect = carrierRef.current?.getBoundingClientRect();
      if (rect) {
        for (let i = 0; i < 8; i++) {
          spawnSparkle(rect.left + rect.width / 2, rect.top + 94);
        }
      }

      await wait(520);
      if (cancelled) return;
      SoundFX.bouncePop();
      setPhase((p) => ({
        ...p,
        bounce: job.direction === 'left' ? 'bounce-left' : 'bounce-right',
        caption: 'SENDING YOUR BLESSINGS!'
      }));

      await wait(450);
      if (cancelled) return;
      setPhase((p) => ({ ...p, bounce: '', launching: true, caption: '' }));
      await flyCurve(job.direction);

      if (!cancelled) onComplete();
    })();

    return () => {
      cancelled = true;
    };
  }, [job, onComplete]);

  if (!job) return null;

  const toLabel =
    job.recipient === 'gehena'
      ? 'FOR GEHENA'
      : job.recipient === 'adarsh'
      ? 'FOR ADARSH'
      : 'FOR GEHENA & ADARSH';

  const carrierClass = [
    'env-carrier',
    phase.visible ? 'visible' : '',
    phase.foldedSides ? 'folded-sides' : '',
    phase.sealed ? 'sealed' : '',
    phase.waxStamped ? 'wax-stamped' : '',
    phase.bounce
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={`envelope-stage active${phase.launching ? ' launching' : ''}`}
      aria-hidden="true"
    >
      <div className="envelope-scrim" />

      <div ref={carrierRef} className={carrierClass}>
        <div className="env-back" />

        <div className="money-slot">
          <div
            className={`money-bundle${phase.moneyShow ? ' show' : ''}${
              phase.moneyInsert ? ' insert' : ''
            }`}
          >
            <div className="banknote back-2" />
            <div className="banknote back-1" />
            <div className="banknote front">
              <span className="note-kicker">SHAGUN GIFT</span>
              <span className="note-amount">{formatINR(job.amountInr)}</span>
              <span className="note-from">{job.senderName || 'With Love & Blessings'}</span>
            </div>
          </div>
        </div>

        <div className="env-flap-left" />
        <div className="env-flap-right" />

        <div className="env-pocket">
          <div className="env-pocket-shape" />
          <svg className="env-pocket-gold" viewBox="0 0 276 184" preserveAspectRatio="none">
            <polyline
              points="2,182 138,78 274,182"
              fill="none"
              stroke="#c59b43"
              strokeWidth="1.6"
              strokeOpacity=".85"
            />
            <rect
              x="6"
              y="6"
              width="264"
              height="172"
              rx="10"
              fill="none"
              stroke="#c59b43"
              strokeWidth="1"
              strokeOpacity=".4"
            />
          </svg>
        </div>

        <div className="env-to-label">{toLabel}</div>

        <div className="env-flap-top">
          <svg viewBox="0 0 276 112" preserveAspectRatio="none">
            <defs>
              <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff8fa" />
                <stop offset="100%" stopColor="#f8d4e1" />
              </linearGradient>
            </defs>
            <polygon points="0,0 276,0 138,106" fill="url(#flapGrad)" stroke="#c59b43" strokeWidth="1.6" />
            <polyline points="14,6 138,96 262,6" fill="none" stroke="#c59b43" strokeWidth="1" strokeOpacity=".55" />
          </svg>
        </div>

        <div className="env-wax-seal">A&amp;G</div>
      </div>

      <div className={`env-caption${phase.caption ? ' show' : ''}`}>{phase.caption}</div>
    </div>
  );
};
