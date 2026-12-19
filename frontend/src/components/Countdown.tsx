import React, { useEffect, useState } from 'react';

export interface CalendarEvent {
  name: string;
  sub?: string;
  start: string;
  end: string;
  time: string;
  note?: string;
  venue?: string;
}

interface CountdownProps {
  targetIst: string;
  heading: string;
  subHeading?: string;
  eyebrow: string;
  buttonLabel: string;
  icsFilename: string;
  coupleLabel?: string;
  hindiPrimary?: boolean;
  events: CalendarEvent[];
}

const istDate = (s: string) => new Date(s.length <= 16 ? `${s}:00+05:30` : s);
const pad = (n: number) => String(n).padStart(2, '0');

export const Countdown: React.FC<CountdownProps> = ({
  targetIst,
  heading,
  subHeading,
  eyebrow,
  buttonLabel,
  icsFilename,
  coupleLabel = 'Gehena Rajpurohit & Adarsh Dubey',
  hindiPrimary = false,
  events
}) => {
  const [left, setLeft] = useState({ d: '00', h: '00', m: '00', s: '00' });

  useEffect(() => {
    const target = istDate(targetIst).getTime();
    const tick = () => {
      let diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 864e5);
      diff %= 864e5;
      const h = Math.floor(diff / 36e5);
      diff %= 36e5;
      const m = Math.floor(diff / 6e4);
      diff %= 6e4;
      const s = Math.floor(diff / 1e3);
      setLeft({ d: pad(d), h: pad(h), m: pad(m), s: pad(s) });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetIst]);

  const downloadIcs = () => {
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const esc = (s?: string) => String(s || '').replace(/([,;\\])/g, '\\$1');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Gehena & Adarsh Wedding//EN',
      'CALSCALE:GREGORIAN'
    ];
    events.forEach((ev, idx) => {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${idx}-${ev.start}@purrfectlyadhena`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(istDate(ev.start))}`,
        `DTEND:${fmt(istDate(ev.end))}`,
        `SUMMARY:${esc(`${ev.name}${ev.sub ? ` – ${ev.sub}` : ''} | ${coupleLabel}`)}`,
        `DESCRIPTION:${esc([ev.time, ev.note].filter(Boolean).join(' · '))}`,
        `LOCATION:${esc(ev.venue || 'Brindavan Bliss (Wedding Venue), Bengaluru')}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = icsFilename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  return (
    <section className="inv-section countdown-section">
      <p className={`eyebrow${hindiPrimary ? ' hi-text' : ''}`}>{eyebrow}</p>
      <h2 className={`inv-h2${hindiPrimary ? ' hi-heading' : ''}`}>{heading}</h2>
      {subHeading && <p className="en-sub-label">{subHeading}</p>}
      <div className="countdown" aria-live="polite">
        <div className="cd"><b>{left.d}</b><span>{hindiPrimary ? 'दिन · Days' : 'Days'}</span></div>
        <div className="cd"><b>{left.h}</b><span>{hindiPrimary ? 'घंटे · Hrs' : 'Hours'}</span></div>
        <div className="cd"><b>{left.m}</b><span>{hindiPrimary ? 'मिनट · Mins' : 'Mins'}</span></div>
        <div className="cd"><b>{left.s}</b><span>{hindiPrimary ? 'सेकंड · Secs' : 'Secs'}</span></div>
      </div>
      <div className="btn-row">
        <button type="button" className="inv-btn ghost" onClick={downloadIcs}>
          {buttonLabel}
        </button>
      </div>
    </section>
  );
};
