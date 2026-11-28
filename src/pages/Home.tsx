import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { api, CONFIG, fcfa, wa, type Product, type Theme } from '../lib/api';
import { pick, type Question } from '../lib/questions';
import { EASE, Icon, Reveal, Title, TrafficLight } from '../components/ui';
import { JourneyRoad, NightRoad } from '../components/Road';
import { navigate } from '../lib/router';

const FALLBACK: Product[] = [
  { id: 'f1', name: 'Code de la route', description: 'Cours, entraînement en ligne et examen blanc jusqu’à la réussite.', price: 0 },
  { id: 'f2', name: 'Permis B', description: 'Code + leçons de conduite + accompagnement à l’examen.', price: 0 },
  { id: 'f3', name: 'Conduite seule', description: 'Pour celles et ceux qui ont déjà le code : heures de conduite à la carte.', price: 0 },
  { id: 'f4', name: 'Perfectionnement', description: 'Reprendre confiance au volant, conduite en ville et de nuit.', price: 0 },
];

const STEPS = [
  { t: 'Inscription', d: 'En ligne ou à l’agence : on ouvre votre dossier et vous recevez vos accès.', icon: 'user' },
  { t: 'Code', d: 'Entraînez-vous sur votre téléphone, votre score est suivi par l’auto-école.', icon: 'book' },
  { t: 'Conduite', d: 'Réservez vos leçons en ligne, chaque leçon est notée dans votre livret.', icon: 'wheel' },
  { t: 'Permis', d: 'Quand vous êtes prêt, on vous inscrit à l’examen. Bonne route !', icon: 'trophy' },
];

const SIGNS = [
  { shape: 'round blue', icon: 'calendar', t: 'Réservez vos leçons', d: 'Les créneaux libres de vos moniteurs, en direct, 24 h/24.' },
  { shape: 'triangle', icon: 'book', t: 'Code sur téléphone', d: 'Séries d’entraînement, corrections expliquées, score suivi.' },
  { shape: 'square blue', icon: 'wheel', t: 'Votre livret en ligne', d: 'Compétences acquises, fiches signées après chaque leçon.' },
  { shape: 'octagon', icon: 'card', t: 'Payez en plusieurs fois', d: 'Wave, Orange Money ou espèces : votre solde toujours à jour.' },
];

export default function Home({ theme }: { theme: Theme }) {
  const [products, setProducts] = useState<Product[]>(FALLBACK);
  const [formation, setFormation] = useState('');
  useEffect(() => {
    if (!CONFIG.publicKey && !theme.api_key_public) return;
    api.products().then((p) => { const act = p.filter((x) => x.is_active !== false); if (act.length) setProducts(act); }).catch(() => undefined);
  }, [theme.api_key_public]);
  const name = theme.name || 'Auto-école';
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 700], [0, 160]);
  const heroO = useTransform(scrollY, [0, 500], [1, 0.2]);
  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <main>
      <section className="hero" id="accueil">
        <NightRoad />
        <motion.div className="wrap hero-in" style={{ y: heroY, opacity: heroO }}>
          <motion.span className="kick" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}>
            {name} · {CONFIG.address}
          </motion.span>
          <Title as="h1" text="Votre permis," accent="à votre rythme." />
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}>
            {theme.tagline || 'Inscription en ligne, code sur votre téléphone, leçons de conduite à réserver quand vous voulez : on vous accompagne jusqu’au permis.'}
          </motion.p>
          <motion.div className="ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.65 }}>
            <button className="btn btn-y" onClick={() => goTo('inscription')}>S’inscrire en ligne <Icon name="arrow" size={18} /></button>
            <button className="btn btn-ghost" onClick={() => navigate('/espace')}>Espace élève</button>
          </motion.div>
        </motion.div>
        <div className="hero-plate"><TrafficLight on={2} size={0.8} /><span>Feu vert pour votre permis</span></div>
      </section>

      <section className="sec signs-sec" id="services">
        <div className="wrap">
          <Reveal><span className="kick">Tout en ligne</span></Reveal>
          <Title text="Votre auto-école" accent="dans la poche." />
          <div className="signs">
            {SIGNS.map((s, i) => (
              <motion.article key={s.t} className="sign-card" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.1 }}>
                <motion.div className={`roadsign ${s.shape}`} initial={{ rotateY: 180 }} whileInView={{ rotateY: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 + i * 0.1 }}>
                  <Icon name={s.icon} size={34} />
                </motion.div>
                <h3>{s.t}</h3><p>{s.d}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec formations" id="formations">
        <div className="wrap">
          <Reveal><span className="kick">Nos formations</span></Reveal>
          <Title text="Choisissez votre" accent="formule." />
          <div className="plates">
            {products.map((p, i) => (
              <motion.article key={p.id} className="plate" initial={{ opacity: 0, y: 40, rotate: i % 2 ? 1.5 : -1.5 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }} whileHover={{ y: -6 }}>
                <div className="plate-top"><span>F</span><b>{String(i + 1).padStart(2, '0')}</b></div>
                <h3>{p.name}</h3>
                {p.description && <p>{p.description}</p>}
                <div className="plate-ft">
                  <b>{p.price > 0 ? `Dès ${fcfa(p.price)}` : 'Prix sur demande'}</b>
                  <button className="btn btn-y sm" onClick={() => { setFormation(p.name); goTo('inscription'); }}>Choisir</button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec how" id="comment">
        <div className="wrap">
          <Reveal><span className="kick">Le parcours</span></Reveal>
          <Title text="De l’inscription" accent="au permis." />
          <JourneyRoad steps={STEPS} />
        </div>
      </section>

      <CodeTeaser />
      <Signup formation={formation} setFormation={setFormation} products={products} />

      <footer className="ft" id="contact">
        <div className="wrap ft-in">
          <div>
            <div className="brand light"><TrafficLight on={2} size={0.45} /><b>{name}</b></div>
            <p className="muted">Code, conduite et permis, avec un suivi en ligne à chaque étape.</p>
          </div>
          <div className="ft-col">
            <a href={`tel:${CONFIG.phone.replace(/\s/g, '')}`}><Icon name="phone" size={18} /> {CONFIG.phone}</a>
            <a href={wa(`Bonjour ${name}, je souhaite des informations sur le permis.`)} target="_blank" rel="noopener"><Icon name="wa" size={18} /> WhatsApp</a>
            <span><Icon name="pin" size={18} /> {CONFIG.address}</span>
          </div>
          <div className="ft-col">
            <button className="link" onClick={() => navigate('/espace')}>Espace élève</button>
            <button className="link" onClick={() => goTo('inscription')}>Inscription en ligne</button>
          </div>
        </div>
        <p className="wrap ft-legal">© {new Date().getFullYear()} {name} · Site et espace élève par <a href="https://abmcy.com" target="_blank" rel="noopener">ABMCY</a></p>
      </footer>
    </main>
  );
}

function CodeTeaser() {
  const [qs] = useState<Question[]>(() => pick(3));
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];
  function choose(k: number) {
    if (chosen !== null) return;
    setChosen(k);
    if (k === q.answer) setScore((s) => s + 1);
  }
  return (
    <section className="sec code" id="code">
      <div className="wrap code-grid">
        <div>
          <Reveal><span className="kick">Testez-vous</span></Reveal>
          <Title text="3 questions" accent="de code." />
          <Reveal delay={0.1}><p className="lead">Un avant-goût de l’entraînement de l’espace élève : séries complètes, corrections expliquées et score suivi par vos moniteurs.</p></Reveal>
        </div>
        <div className="quiz">
          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4, ease: EASE }}>
                <div className="quiz-top"><span>{q.theme}</span><span>{i + 1}/{qs.length}</span></div>
                <h3>{q.text}</h3>
                <div className="opts">
                  {q.options.map((o, k) => (
                    <button key={o} onClick={() => choose(k)} className={chosen === null ? '' : k === q.answer ? 'ok' : k === chosen ? 'ko' : 'dim'}>
                      <span>{'ABCD'[k]}</span>{o}
                    </button>
                  ))}
                </div>
                {chosen !== null && (
                  <motion.div className="explain" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <p><b>{chosen === q.answer ? 'Bonne réponse.' : 'Pas tout à fait.'}</b> {q.explain}</p>
                    <button className="btn btn-y sm" onClick={() => { setI(i + 1); setChosen(null); }}>{i + 1 < qs.length ? 'Question suivante' : 'Voir mon score'}</button>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div key="end" className="quiz-end" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <TrafficLight on={score === 3 ? 2 : score === 2 ? 1 : 0} />
                <h3>{score}/3</h3>
                <p>{score === 3 ? 'Parfait, vous êtes sur la bonne voie !' : 'Encore un peu d’entraînement et ce sera parfait.'}</p>
                <button className="btn btn-y" onClick={() => navigate('/espace')}>Continuer dans l’espace élève</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Signup({ formation, setFormation, products }: { formation: string; setFormation: (s: string) => void; products: Product[] }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', birth_date: '', message: '', website: '' });
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle');
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy'); setError(null);
    try {
      await api.signup({ ...f, formation: formation || products[0]?.name || 'Permis B' });
      setState('ok');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
      setState('idle');
    }
  }
  return (
    <section className="sec signup" id="inscription">
      <div className="wrap signup-grid">
        <div>
          <Reveal><span className="kick">Inscription en ligne</span></Reveal>
          <Title text="Prêt à" accent="démarrer ?" />
          <Reveal delay={0.1}><p className="lead">Laissez vos coordonnées : l’auto-école vous rappelle pour finaliser le dossier. Vous pourrez ensuite créer votre espace élève avec ce même numéro.</p></Reveal>
          <Reveal delay={0.2}><a className="btn btn-ghost" href={wa('Bonjour, je souhaite m’inscrire au permis.')} target="_blank" rel="noopener"><Icon name="wa" size={18} /> Ou écrivez-nous sur WhatsApp</a></Reveal>
        </div>
        <AnimatePresence mode="wait">
          {state === 'ok' ? (
            <motion.div key="ok" className="form-card done" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}>
              <TrafficLight on={2} />
              <h3>Demande envoyée !</h3>
              <p>L’auto-école vous contacte très vite au {f.phone}. Feu vert pour la suite.</p>
            </motion.div>
          ) : (
            <motion.form key="form" className="form-card" onSubmit={submit} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <label>Nom complet<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
              <label>Téléphone / WhatsApp<input required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="+221 7X XXX XX XX" /></label>
              <div className="two">
                <label>Email (facultatif)<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
                <label>Date de naissance<input type="date" value={f.birth_date} onChange={(e) => setF({ ...f, birth_date: e.target.value })} /></label>
              </div>
              <label>Formation<select value={formation || products[0]?.name} onChange={(e) => setFormation(e.target.value)}>{products.map((p) => <option key={p.id}>{p.name}</option>)}</select></label>
              <label>Un message ? (disponibilités, questions…)<textarea rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
              <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} aria-hidden="true" />
              {error && <p className="err">{error}</p>}
              <button className="btn btn-y big" disabled={state === 'busy'}>{state === 'busy' ? 'Envoi…' : 'Envoyer ma demande'}</button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
