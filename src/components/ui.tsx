import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';

export const EASE = [0.2, 0.8, 0.2, 1] as const;

const P: Record<string, ReactNode> = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  wa: <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  pin: <><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  check: <path d="m5 12 5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  book: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /></>,
  wheel: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /><path d="M12 14.5V21M9.6 11.2 3.5 9.5M14.4 11.2l6.1-1.7" /></>,
  card: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  trophy: <><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l5-5-5-5M15 12H4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  const fill = name === 'wa';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'}
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>
  );
}

export function Reveal({ children, delay = 0, y = 30, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay }}>{children}</motion.div>
  );
}

const MT = { h1: motion.h1, h2: motion.h2, h3: motion.h3 };
/** Titre qui monte mot par mot. */
export function Title({ text, accent, as = 'h2', className }: { text: string; accent?: string; as?: 'h1' | 'h2' | 'h3'; className?: string }) {
  const Tag = MT[as];
  const all = [...text.split(' ').map((w) => [w, false] as const), ...(accent ? accent.split(' ').map((w) => [w, true] as const) : [])];
  return (
    <Tag className={className} initial="h" whileInView="s" viewport={{ once: true }} variants={{ h: {}, s: { transition: { staggerChildren: 0.05 } } }}>
      {all.map(([w, a], i) => (
        <Fragment key={i}>
          <span className="wclip"><motion.span className={a ? 'acc' : undefined} style={{ display: 'inline-block' }}
            variants={{ h: { y: '110%' }, s: { y: '0%', transition: { duration: 0.8, ease: EASE } } }}>{w}</motion.span></span>
          {i < all.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  );
}

export function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1400); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/** Feu tricolore : allume le feu 0 (rouge), 1 (orange) ou 2 (vert). */
export function TrafficLight({ on, size = 1 }: { on: number; size?: number }) {
  const cols = ['#ff4d4d', '#ffd23f', '#19c37d'];
  return (
    <div className="tlight" style={{ transform: `scale(${size})` }}>
      {cols.map((c, i) => (
        <motion.span key={i} animate={{ backgroundColor: on === i ? c : '#20262e', boxShadow: on === i ? `0 0 28px 6px ${c}88` : '0 0 0 0 transparent' }}
          transition={{ duration: 0.35 }} />
      ))}
    </div>
  );
}

/** Compteur de vitesse : la prédiction de réussite (0–100). */
export function Speedo({ value, label = 'Prêt pour l’examen' }: { value: number; label?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1600); setV(value * (1 - (1 - k) ** 3)); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  const a0 = -210, a1 = 30, ang = a0 + (a1 - a0) * (v / 100);
  const rad = (d: number) => (d * Math.PI) / 180;
  const arc = (from: number, to: number, r: number) => {
    const p = (d: number) => [100 + r * Math.cos(rad(d)), 100 + r * Math.sin(rad(d))];
    const [x0, y0] = p(from), [x1, y1] = p(to);
    return `M${x0} ${y0} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const color = v < 40 ? '#ff4d4d' : v < 70 ? '#ffd23f' : '#19c37d';
  return (
    <div className="speedo">
      <svg viewBox="0 0 200 160">
        <path d={arc(a0, a1, 80)} stroke="#262d36" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d={arc(a0, Math.max(a0 + 0.1, ang), 80)} stroke={color} strokeWidth="14" fill="none" strokeLinecap="round" />
        {Array.from({ length: 11 }, (_, i) => {
          const d = a0 + (a1 - a0) * (i / 10);
          return <line key={i} x1={100 + 62 * Math.cos(rad(d))} y1={100 + 62 * Math.sin(rad(d))} x2={100 + 68 * Math.cos(rad(d))} y2={100 + 68 * Math.sin(rad(d))} stroke="#56606d" strokeWidth="2" />;
        })}
        <line x1="100" y1="100" x2={100 + 56 * Math.cos(rad(ang))} y2={100 + 56 * Math.sin(rad(ang))} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="100" cy="100" r="8" fill="#fff" />
      </svg>
      <div className="speedo-v"><b>{Math.round(v)}</b><span>%</span></div>
      <p>{label}</p>
    </div>
  );
}
