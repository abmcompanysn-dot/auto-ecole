import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef } from 'react';

/** Route de nuit en perspective : marquages qui défilent, voiture vue de l'arrière, phares. */
export function NightRoad() {
  const dashes = Array.from({ length: 9 }, (_, i) => i);
  return (
    <div className="road" aria-hidden="true">
      <div className="road-sky" />
      <div className="road-city">{Array.from({ length: 26 }, (_, i) => <span key={i} style={{ height: `${18 + ((i * 37) % 60)}px`, left: `${i * 4}%` }} />)}</div>
      <svg className="road-svg" viewBox="0 0 1000 600" preserveAspectRatio="none">
        <defs>
          <linearGradient id="asph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2027" /><stop offset="1" stopColor="#0b0d10" /></linearGradient>
          <radialGradient id="beam" cx="0.5" cy="1" r="0.8"><stop offset="0" stopColor="rgba(255,240,190,.32)" /><stop offset="1" stopColor="rgba(255,240,190,0)" /></radialGradient>
        </defs>
        <polygon points="470,0 530,0 1000,600 0,600" fill="url(#asph)" />
        <polygon points="440,0 560,0 760,600 240,600" fill="url(#beam)" />
        <line x1="472" y1="0" x2="40" y2="600" stroke="#e8e8e8" strokeWidth="6" opacity=".7" />
        <line x1="528" y1="0" x2="960" y2="600" stroke="#e8e8e8" strokeWidth="6" opacity=".7" />
      </svg>
      <div className="road-dashes">{dashes.map((i) => <i key={i} style={{ animationDelay: `${-i * 0.18}s` }} />)}</div>
      <div className="road-posts left">{dashes.map((i) => <i key={i} style={{ animationDelay: `${-i * 0.18}s` }} />)}</div>
      <div className="road-posts right">{dashes.map((i) => <i key={i} style={{ animationDelay: `${-i * 0.18 - 0.09}s` }} />)}</div>
      <motion.div className="car" animate={{ y: [0, -3, 0], x: [0, 6, -4, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
        <Car />
      </motion.div>
    </div>
  );
}

/** Voiture vue de l'arrière (feux rouges, plaque « L » d'apprenti). */
export function Car() {
  return (
    <svg viewBox="0 0 260 150" className="car-svg">
      <ellipse cx="130" cy="142" rx="118" ry="8" fill="rgba(0,0,0,.55)" />
      <path d="M48 70 Q60 22 100 18 L160 18 Q200 22 212 70 Z" fill="#1d2633" />
      <path d="M62 66 Q72 30 104 27 L156 27 Q188 30 198 66 Z" fill="#7fb6ff" opacity=".35" />
      <rect x="22" y="66" width="216" height="58" rx="18" fill="#2a64d8" />
      <rect x="22" y="66" width="216" height="58" rx="18" fill="url(#none)" />
      <rect x="30" y="80" width="46" height="16" rx="6" fill="#ff3b3b" />
      <rect x="184" y="80" width="46" height="16" rx="6" fill="#ff3b3b" />
      <rect x="30" y="80" width="46" height="16" rx="6" fill="#ff3b3b" filter="blur(6px)" opacity=".8" />
      <rect x="184" y="80" width="46" height="16" rx="6" fill="#ff3b3b" filter="blur(6px)" opacity=".8" />
      <rect x="104" y="92" width="52" height="20" rx="3" fill="#f4f4f4" />
      <text x="130" y="107" textAnchor="middle" fontSize="15" fontWeight="900" fill="#d22">L</text>
      <rect x="30" y="118" width="38" height="22" rx="6" fill="#0d0f12" />
      <rect x="192" y="118" width="38" height="22" rx="6" fill="#0d0f12" />
      <rect x="116" y="8" width="28" height="12" rx="3" fill="#ffd23f" />
      <text x="130" y="18" textAnchor="middle" fontSize="8" fontWeight="900" fill="#111">AUTO-ÉCOLE</text>
    </svg>
  );
}

/** Route sinueuse dessinée au défilement, la voiture la suit jusqu'au permis. */
export function JourneyRoad({ steps }: { steps: { t: string; d: string; icon: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] });
  const prog = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });
  const D = 'M60 40 C 300 40, 300 220, 520 220 S 760 400, 940 400 S 1000 560, 760 600 S 260 620, 200 760';
  const pathRef = useRef<SVGPathElement>(null);
  const carX = useTransform(prog, (v) => { const p = pathRef.current; if (!p) return 60; return p.getPointAtLength(p.getTotalLength() * v).x; });
  const carY = useTransform(prog, (v) => { const p = pathRef.current; if (!p) return 40; return p.getPointAtLength(p.getTotalLength() * v).y; });
  const left = useTransform(carX, (x) => `${(x / 1000) * 100}%`);
  const top = useTransform(carY, (y) => `${(y / 800) * 100}%`);
  const rotate = useTransform(prog, (v) => {
    const p = pathRef.current; if (!p) return 0;
    const L = p.getTotalLength(), a = p.getPointAtLength(L * Math.max(0, v - 0.005)), b = p.getPointAtLength(L * Math.min(1, v + 0.005));
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  });
  const pts = [[60, 40], [520, 220], [940, 400], [200, 760]];
  return (
    <div className="journey" ref={ref}>
      <svg viewBox="0 0 1000 800" className="journey-svg" preserveAspectRatio="none">
        <path d={D} stroke="#1f252d" strokeWidth="64" fill="none" strokeLinecap="round" />
        <path ref={pathRef} d={D} stroke="#2b323c" strokeWidth="56" fill="none" strokeLinecap="round" />
        <motion.path d={D} stroke="var(--yellow)" strokeWidth="5" fill="none" strokeDasharray="22 18" style={{ pathLength: prog }} />
      </svg>
      <motion.div className="journey-car" style={{ left, top, rotate }}>
        <svg viewBox="0 0 60 32"><rect x="2" y="3" width="56" height="26" rx="9" fill="#2a64d8" /><rect x="34" y="6" width="14" height="20" rx="4" fill="#9cc4ff" opacity=".7" />
          <rect x="12" y="6" width="10" height="20" rx="3" fill="#9cc4ff" opacity=".5" /><rect x="54" y="6" width="4" height="6" rx="2" fill="#fff6c7" /><rect x="54" y="20" width="4" height="6" rx="2" fill="#fff6c7" />
          <rect x="2" y="6" width="3" height="6" rx="1.5" fill="#ff3b3b" /><rect x="2" y="20" width="3" height="6" rx="1.5" fill="#ff3b3b" /><rect x="25" y="12" width="8" height="8" rx="2" fill="#ffd23f" /></svg>
      </motion.div>
      {steps.map((s, i) => (
        <div key={s.t} className={`jstep j${i}`} style={{ left: `${(pts[i][0] / 1000) * 100}%`, top: `${(pts[i][1] / 800) * 100}%` }}>
          <motion.div className="jsign" initial={{ rotateY: 90, opacity: 0 }} whileInView={{ rotateY: 0, opacity: 1 }} viewport={{ once: true, margin: '0px 0px -20% 0px' }} transition={{ duration: 0.7 }}>
            <span>{i + 1}</span>
          </motion.div>
          <div className="jtext"><b>{s.t}</b><p>{s.d}</p></div>
        </div>
      ))}
    </div>
  );
}
