import React, { useEffect, useRef, useState } from 'react';
import { SoundFX } from '../utils/soundFx';

interface CatScratchCurtainProps {
  side?: 'bride' | 'groom';
  onExplode?: () => void;
}

type Stage = 'peek' | 'pounce' | 'scratch1' | 'recoil' | 'scratch2' | 'rip' | 'part' | 'gone';

const PASTEL_CONFETTI = [
  '#f497b6', // Pastel Rose Pink
  '#ffd166', // Warm Butter Gold
  '#95d5b2', // Soft Mint Green
  '#a9d6f5', // Baby Blue
  '#cbb2fe', // Soft Lavender
  '#ffb5a7', // Peach Coral
  '#fff0b3', // Cream Sparkle
  '#f77f9e'  // Berry Pink
];

const LEAF_SHRED_COLORS = [
  '#4fa841',
  '#6bc254',
  '#2f7d28',
  '#8cd96c',
  '#d7f2a5'
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vRot: number;
  shape: 'rect' | 'circle' | 'petal' | 'leaf';
  life: number;
}

function createCanvasBurst(
  canvas: HTMLCanvasElement,
  mode: 'leaves' | 'confetti',
  existingParticlesRef: React.MutableRefObject<Particle[]>,
  animatingRef: React.MutableRefObject<boolean>
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }

  const cx = w / 2;
  const cy = h * 0.48;
  const count = mode === 'leaves' ? 28 : 115;
  const palette = mode === 'leaves' ? LEAF_SHRED_COLORS : PASTEL_CONFETTI;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = mode === 'leaves' ? 2.5 + Math.random() * 8.5 : 3.2 + Math.random() * 13.5;
    existingParticlesRef.current.push({
      x: cx + (Math.random() - 0.5) * (mode === 'leaves' ? 140 : 50),
      y: cy + (Math.random() - 0.5) * (mode === 'leaves' ? 180 : 60),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (mode === 'leaves' ? 2.2 : 3.6 + Math.random() * 4),
      size: mode === 'leaves' ? 8 + Math.random() * 10 : 6 + Math.random() * 8,
      color: palette[i % palette.length],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.34,
      shape: mode === 'leaves' ? 'leaf' : i % 3 === 0 ? 'petal' : i % 3 === 1 ? 'circle' : 'rect',
      life: 1
    });
  }

  if (animatingRef.current) return;
  animatingRef.current = true;

  const tick = () => {
    const list = existingParticlesRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    let alive = 0;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.shape === 'leaf' ? 0.22 : 0.24;
      p.vx *= 0.985;
      p.rot += p.vRot;
      p.life -= p.shape === 'leaf' ? 0.022 : 0.012;

      if (p.life <= 0 || p.y > h + 50) {
        list.splice(i, 1);
        continue;
      }
      alive++;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === 'leaf') {
        ctx.beginPath();
        ctx.moveTo(-p.size * 0.7, 0);
        ctx.quadraticCurveTo(0, -p.size * 0.42, p.size * 0.7, 0);
        ctx.quadraticCurveTo(0, p.size * 0.36, -p.size * 0.7, 0);
        ctx.fill();
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.28, p.size, p.size * 0.56);
      }
      ctx.restore();
    }

    if (alive > 0) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
      animatingRef.current = false;
    }
  };

  requestAnimationFrame(tick);
}

export const CatScratchCurtain: React.FC<CatScratchCurtainProps> = ({
  side = 'bride',
  onExplode
}) => {
  const isGroom = side === 'groom';
  const [stage, setStage] = useState<Stage>('peek');
  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animatingRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    document.body.classList.add('locked');
    return () => {
      document.body.classList.remove('locked');
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const schedule = (ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const triggerAnimation = () => {
    if (stage !== 'peek') return;
    SoundFX.unlock();

    // Beat 1: All 3 cats leap onto the banana leaves, paws raised & claws out!
    setStage('pounce');
    SoundFX.bouncePop();

    // Beat 2: First energetic cat scratch down the banana leaves + flying leaf shreds!
    schedule(340, () => {
      setStage('scratch1');
      SoundFX.catScratch();
      if (confettiRef.current) {
        createCanvasBurst(confettiRef.current, 'leaves', particlesRef, animatingRef);
      }
    });

    // Beat 3: Quick cartoon wind-up rebound for a second scratch!
    schedule(680, () => {
      setStage('recoil');
    });

    // Beat 4: Second frantic scratch tearing deeper into the banana leaves!
    schedule(870, () => {
      setStage('scratch2');
      SoundFX.catScratch();
      if (confettiRef.current) {
        createCanvasBurst(confettiRef.current, 'leaves', particlesRef, animatingRef);
      }
    });

    // Beat 5: Cats grip both edges and RIP the banana leaf curtain down the center!
    schedule(1220, () => {
      setStage('rip');
      SoundFX.catScratch();
    });

    // Beat 6: Left & right halves of the ripped banana leaf + cats pull wide open to reveal the invite!
    schedule(1660, () => {
      setStage('part');
      document.body.classList.remove('locked');
      document.body.classList.add('revealed');
      SoundFX.confettiPop();
      if (confettiRef.current) {
        createCanvasBurst(confettiRef.current, 'confetti', particlesRef, animatingRef);
      }
      onExplode?.();
    });

    schedule(2900, () => {
      setStage('gone');
    });
  };

  const activeFrame =
    stage === 'peek'
      ? 1
      : stage === 'pounce' || stage === 'recoil'
      ? 2
      : stage === 'scratch1' || stage === 'scratch2'
      ? 3
      : 4;

  const isScratching = stage === 'scratch1' || stage === 'scratch2';
  const isParting = stage === 'part';

  return (
    <>
      <canvas
        ref={confettiRef}
        className="confetti-burst-canvas"
        aria-hidden="true"
      />

      {stage !== 'gone' && (
        <div
          className={`cat-curtain movie-curtain stage-${stage}${isScratching ? ' shaking' : ''}${
            isParting ? ' parting' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-label="Tap to watch the three cats scratch open the banana leaf wedding invitation"
          onClick={triggerAnimation}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerAnimation();
            }
          }}
        >
          {/* Preloaded 4-Frame Illustrated Cat-Scratch Animation Stage */}
          {!isParting && (
            <div className={`curtain-movie-stage frame-${activeFrame}`}>
              <img
                src="/assets/curtain-anim-1.jpg"
                alt=""
                className={`movie-frame${activeFrame === 1 ? ' active' : ''}`}
                decoding="sync"
              />
              <img
                src="/assets/curtain-anim-2.jpg"
                alt=""
                className={`movie-frame${activeFrame === 2 ? ' active' : ''}`}
                decoding="sync"
              />
              <img
                src="/assets/curtain-anim-3.jpg"
                alt=""
                className={`movie-frame${activeFrame === 3 ? ' active' : ''}`}
                decoding="sync"
              />
              <img
                src="/assets/curtain-anim-4.jpg"
                alt=""
                className={`movie-frame${activeFrame === 4 ? ' active' : ''}`}
                decoding="sync"
              />
              {/* Subtle vignette so center title & gold seal read clearly before tap */}
              <div className="movie-vignette" aria-hidden="true" />
            </div>
          )}

          {/* Finale Split: Frame 4 splits cleanly down the center so the cats pull the torn leaves open! */}
          {isParting && (
            <>
              <div className="ripped-leaf-half left" aria-hidden="true">
                <img src="/assets/curtain-anim-4.jpg" alt="" />
              </div>
              <div className="ripped-leaf-half right" aria-hidden="true">
                <img src="/assets/curtain-anim-4.jpg" alt="" />
              </div>
              <div className="explode-flash pastel-flash" aria-hidden="true" />
            </>
          )}

          {/* Subtle Title Header (visible during idle peek) */}
          <div className="cat-curtain-header">
            {isGroom ? (
              <>
                <small className="hi-text">शुभ विवाह निमंत्रण · Wedding Invitation</small>
                <span className="hi-text">आदर्श एवं गहना</span>
                <em className="curtain-en-sub">Adarsh &amp; Gehena</em>
              </>
            ) : (
              <>
                <small>Wedding Invitation</small>
                <span>Gehena &amp; Adarsh</span>
              </>
            )}
          </div>

          {/* Center Wax Seal (visible during idle peek, pops away once cats attack!) */}
          <div className="cat-seal-wrap">
            <div className="cat-seal banana-seal">
              <span className="cat-seal-initials">{isGroom ? 'A&G' : 'G&A'}</span>
            </div>
            <div className="cat-seal-cta banana-cta">
              {isGroom ? 'खोलने के लिए टैप करें · TAP TO OPEN 🐾' : 'TAP TO OPEN 🐾'}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
