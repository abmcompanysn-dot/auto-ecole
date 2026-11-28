import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Lenis from 'lenis';
import Home from './pages/Home';
import Espace from './pages/Espace';
import { api, CONFIG, type Theme } from './lib/api';
import { navigate, usePath } from './lib/router';
import { EASE, TrafficLight } from './components/ui';

/** Ouverture : feu rouge, orange, vert… c'est parti. */
function Intro({ name, onDone }: { name: string; onDone: () => void }) {
  const seen = sessionStorage.getItem('pilote-intro') === '1';
  const [on, setOn] = useState(0);
  const [show, setShow] = useState(!seen);
  useEffect(() => {
    if (seen) { onDone(); return; }
    const t = [setTimeout(() => setOn(1), 650), setTimeout(() => setOn(2), 1300), setTimeout(() => setShow(false), 2300),
      setTimeout(() => { sessionStorage.setItem('pilote-intro', '1'); onDone(); }, 2700)];
    return () => t.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="intro" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }} onClick={() => setShow(false)}>
          <TrafficLight on={on} size={1.3} />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: on === 2 ? 1 : 0, y: on === 2 ? 0 : 20 }} transition={{ duration: 0.5, ease: EASE }}>
            {name} <span>· c’est parti !</span>
          </motion.h1>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Header({ name, logo }: { name: string; logo?: string }) {
  const [small, setSmall] = useState(false);
  const path = usePath();
  useEffect(() => { const f = () => setSmall(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const go = (id: string) => { if (path !== '/') { navigate('/'); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 350); } else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <header className={`hd ${small || path !== '/' ? 'small' : ''}`}>
      <button className="brand" onClick={() => navigate('/')}>
        {logo ? <img src={logo} alt="" /> : <TrafficLight on={2} size={0.42} />}<b>{name}</b>
      </button>
      <nav>
        <button onClick={() => go('formations')}>Formations</button>
        <button onClick={() => go('comment')}>Le parcours</button>
        <button onClick={() => go('code')}>Code</button>
        <button onClick={() => go('inscription')}>Inscription</button>
      </nav>
      <button className="btn btn-y sm" onClick={() => navigate('/espace')}>Espace élève</button>
    </header>
  );
}

export default function App() {
  const path = usePath();
  const [theme, setTheme] = useState<Theme>({});
  const [suspended, setSuspended] = useState<string | null>(null);
  const [, setReady] = useState(false);
  useEffect(() => {
    api.theme().then((t) => {
      setTheme(t);
      if (t.brand_color && /^#[0-9a-f]{6}$/i.test(t.brand_color)) document.documentElement.style.setProperty('--yellow', t.brand_color);
      if (t.name) document.title = `${t.name} — Code, conduite et permis`;
    }).catch(() => undefined);
    api.status().then((s) => { if (!s.active) setSuspended(s.message || 'Le site est momentanément indisponible.'); }).catch(() => undefined);
    // réinitialisation de mot de passe : lien reçu par email (/?reset_token=...)
    if (location.pathname === '/' && new URLSearchParams(location.search).get('reset_token')) navigate('/espace' + location.search);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.1 });
    let raf = 0; const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);
  const name = theme.name || 'Auto-école';

  if (suspended) {
    return <div className="auth"><div className="auth-card"><TrafficLight on={0} /><h1>{name}</h1><p className="muted">{suspended}</p><a className="btn btn-y" href={`tel:${CONFIG.phone.replace(/\s/g, '')}`}>{CONFIG.phone}</a></div></div>;
  }
  return (
    <MotionConfig reducedMotion="user">
      {path === '/' && <Intro name={name} onDone={() => setReady(true)} />}
      <Header name={name} logo={theme.logo_url} />
      <AnimatePresence mode="wait">
        <motion.div key={path === '/espace' ? 'e' : 'h'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {path.startsWith('/espace') ? <Espace schoolName={name} /> : <Home theme={theme} />}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
