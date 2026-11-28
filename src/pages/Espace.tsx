import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { api, ApiError, CONFIG, dayLong, fcfa, hm, token, wa, ymd, type Lesson, type Me } from '../lib/api';
import { pick, type Question } from '../lib/questions';
import { EASE, Icon, Speedo, TrafficLight } from '../components/ui';
import { navigate } from '../lib/router';

const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Une erreur est survenue.');

export default function Espace({ schoolName }: { schoolName: string }) {
  const [logged, setLogged] = useState(() => !!token.get());
  const resetToken = new URLSearchParams(location.search).get('reset_token');
  if (resetToken) return <ResetPassword tokenValue={resetToken} onDone={() => { history.replaceState(null, '', '/espace'); location.reload(); }} />;
  return logged ? <Dashboard schoolName={schoolName} onLogout={() => setLogged(false)} /> : <Auth onLogged={() => setLogged(true)} />;
}

/* ------------------------------------------------------------------ connexion */
function Auth({ onLogged }: { onLogged: () => void }) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [f, setF] = useState({ id: '', name: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      if (mode === 'login') token.set((await api.login(f.id, f.password)).token);
      else if (mode === 'register') token.set((await api.register(f.name, f.phone, f.password)).token);
      else { await api.forgot(f.id); setMsg({ ok: true, text: 'Si un compte existe, un lien pour choisir un nouveau mot de passe vient d’être envoyé par email. Sans email, appelez l’auto-école.' }); setBusy(false); return; }
      onLogged();
    } catch (err) { setMsg({ ok: false, text: errText(err) }); }
    setBusy(false);
  }
  return (
    <section className="auth">
      <motion.div className="auth-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <TrafficLight on={mode === 'login' ? 2 : mode === 'register' ? 1 : 0} size={0.7} />
        <h1>{mode === 'login' ? 'Espace élève' : mode === 'register' ? 'Créer mon accès' : 'Mot de passe oublié'}</h1>
        <p className="muted">{mode === 'register' ? 'Utilisez le numéro donné à l’auto-école lors de votre inscription.' : mode === 'login' ? 'Réservez vos leçons, entraînez-vous au code, suivez votre livret.' : 'Entrez votre numéro ou votre email.'}</p>
        <form onSubmit={submit}>
          {mode === 'register' && <label>Nom complet<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>}
          {mode === 'register'
            ? <label>Téléphone<input required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="+221 7X XXX XX XX" /></label>
            : <label>Téléphone ou email<input required value={f.id} onChange={(e) => setF({ ...f, id: e.target.value })} autoComplete="username" /></label>}
          {mode !== 'forgot' && <label>Mot de passe<input required type="password" minLength={mode === 'register' ? 8 : 1} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} /></label>}
          {msg && <p className={msg.ok ? 'okmsg' : 'err'}>{msg.text}</p>}
          <button className="btn btn-y big" disabled={busy}>{busy ? '…' : mode === 'login' ? 'Se connecter' : mode === 'register' ? 'Créer mon accès' : 'Envoyer le lien'}</button>
        </form>
        <div className="auth-links">
          {mode !== 'login' && <button className="link" onClick={() => setMode('login')}>J’ai déjà un accès</button>}
          {mode !== 'register' && <button className="link" onClick={() => setMode('register')}>Première connexion ? Créer mon accès</button>}
          {mode !== 'forgot' && <button className="link" onClick={() => setMode('forgot')}>Mot de passe oublié</button>}
        </div>
        <button className="link back" onClick={() => navigate('/')}>← Retour au site</button>
      </motion.div>
    </section>
  );
}

function ResetPassword({ tokenValue, onDone }: { tokenValue: string; onDone: () => void }) {
  const [pwd, setPwd] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <section className="auth"><div className="auth-card">
      <h1>Nouveau mot de passe</h1>
      <form onSubmit={async (e) => { e.preventDefault(); try { await api.reset(tokenValue, pwd); onDone(); } catch (err) { setMsg(errText(err)); } }}>
        <label>Mot de passe (8 caractères minimum)<input type="password" minLength={8} required value={pwd} onChange={(e) => setPwd(e.target.value)} /></label>
        {msg && <p className="err">{msg}</p>}
        <button className="btn btn-y big">Enregistrer</button>
      </form>
    </div></section>
  );
}

/* ------------------------------------------------------------------ tableau de bord */
type Tab = 'bord' | 'reserver' | 'lecons' | 'code' | 'livret' | 'paiements';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'bord', label: 'Tableau de bord', icon: 'wheel' },
  { id: 'reserver', label: 'Réserver', icon: 'calendar' },
  { id: 'lecons', label: 'Mes leçons', icon: 'clock' },
  { id: 'code', label: 'Code', icon: 'book' },
  { id: 'livret', label: 'Livret', icon: 'trophy' },
  { id: 'paiements', label: 'Paiements', icon: 'card' },
];

function Dashboard({ schoolName, onLogout }: { schoolName: string; onLogout: () => void }) {
  const [me, setMe] = useState<Me | null>(null);
  const [err, setErr] = useState<{ code: string; text: string } | null>(null);
  const [tab, setTab] = useState<Tab>('bord');
  const [toast, setToast] = useState<string | null>(null);
  const load = useCallback(() => {
    api.me().then((m) => { setMe(m); setErr(null); }).catch((e) => {
      if (e instanceof ApiError && e.status === 401) { onLogout(); return; }
      setErr({ code: e instanceof ApiError ? e.code : '', text: errText(e) });
    });
  }, [onLogout]);
  useEffect(load, [load]);
  const say = (t: string) => { setToast(t); setTimeout(() => setToast(null), 4000); };
  async function logout() { await api.logout(); token.clear(); onLogout(); }

  if (err) {
    return (
      <section className="auth"><div className="auth-card">
        <TrafficLight on={1} size={0.7} />
        <h1>Presque prêt</h1>
        <p className="muted">{err.text}</p>
        {err.code === 'not_a_student' && <button className="btn btn-y" onClick={() => { navigate('/'); setTimeout(() => document.getElementById('inscription')?.scrollIntoView(), 300); }}>Faire ma demande d’inscription</button>}
        <a className="btn btn-ghost" href={wa('Bonjour, je n’arrive pas à accéder à mon espace élève.')} target="_blank" rel="noopener"><Icon name="wa" size={18} /> Contacter l’auto-école</a>
        <button className="link" onClick={logout}>Se déconnecter</button>
      </div></section>
    );
  }
  if (!me) return <section className="auth"><div className="loader"><TrafficLight on={1} size={0.7} /><p>Chargement de votre dossier…</p></div></section>;
  const s = me.file.student;
  const first = s.name.split(' ')[0];

  return (
    <section className="space">
      <div className="wrap">
        <div className="space-hd">
          <div>
            <p className="kick">{schoolName} · Espace élève</p>
            <h1>Bonjour {first} 👋</h1>
            <p className="muted">{s.formation}{s.instructor_name ? ` · moniteur ${s.instructor_name}` : ''}</p>
          </div>
          <button className="btn btn-ghost sm" onClick={logout}><Icon name="logout" size={16} /> Déconnexion</button>
        </div>
        <nav className="tabs">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={tab === t.id ? 'on' : ''}>
              {tab === t.id && <motion.span layoutId="tabbg" className="tab-bg" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <Icon name={t.icon} size={17} /><span>{t.label}</span>
            </button>
          ))}
        </nav>
        {s.status === 'prospect' && <p className="banner">Votre inscription est en cours de validation par l’auto-école. Vous pourrez réserver vos leçons dès qu’elle sera validée.</p>}
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: EASE }}>
            {tab === 'bord' && <Bord me={me} go={setTab} />}
            {tab === 'reserver' && <Reserver me={me} onBooked={(m) => { say(m); load(); }} />}
            {tab === 'lecons' && <Lecons me={me} onChange={(m) => { say(m); load(); }} />}
            {tab === 'code' && <Code me={me} onSaved={load} />}
            {tab === 'livret' && <Livret me={me} />}
            {tab === 'paiements' && <Paiements me={me} />}
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>{toast}</motion.div>}</AnimatePresence>
    </section>
  );
}

function Bord({ me, go }: { me: Me; go: (t: Tab) => void }) {
  const s = me.file.student;
  const next = me.file.lessons.filter((l) => l.status === 'reserve' && new Date(l.starts_at) > new Date()).sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
  const exam = me.file.exams.find((e) => new Date(e.starts_at) > new Date());
  return (
    <div className="bord">
      <div className="panel speed-panel">
        <Speedo value={s.readiness} />
        <p className="muted small">Calculé avec vos résultats au code, votre livret et vos heures de conduite.</p>
      </div>
      <div className="kpis">
        <Kpi label="Conduite" value={`${s.hours_done.toFixed(1)} h`} sub={`sur ${s.hours_planned} h prévues`} pct={s.hours_planned ? (100 * s.hours_done) / s.hours_planned : 0} />
        <Kpi label="Code" value={s.code_tests ? `${s.code_avg_pct} %` : '—'} sub={s.code_tests ? `${s.code_tests} série(s) · meilleure ${s.code_best_pct} %` : 'Faites votre première série'} pct={s.code_avg_pct} onClick={() => go('code')} />
        <Kpi label="Livret" value={`${s.skills_acquired}/${s.skills_total}`} sub="compétences acquises" pct={(100 * s.skills_acquired) / s.skills_total} onClick={() => go('livret')} />
        <Kpi label="Reste à payer" value={s.balance_fcfa > 0 ? fcfa(s.balance_fcfa) : 'Soldé ✓'} sub={`payé ${fcfa(s.paid_fcfa)}`} pct={s.price_total_fcfa ? (100 * s.paid_fcfa) / s.price_total_fcfa : 100} onClick={() => go('paiements')} />
      </div>
      <div className="panel next">
        <p className="kick">Prochaine leçon</p>
        {next ? (<><h3>{dayLong(next.starts_at)} à {hm(next.starts_at)}</h3><p className="muted">{next.instructor_name}{next.vehicle_name ? ` · ${next.vehicle_name}` : ''}{next.meeting_point ? ` · RDV ${next.meeting_point}` : ''}</p></>)
          : <><h3>Aucune leçon réservée</h3><button className="btn btn-y sm" onClick={() => go('reserver')}>Réserver une leçon</button></>}
        {exam && <p className="exam-line">📅 Examen {exam.kind === 'code' ? 'du code' : 'de conduite'} le {dayLong(exam.starts_at)} à {hm(exam.starts_at)}{exam.place ? ` · ${exam.place}` : ''}</p>}
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, pct, onClick }: { label: string; value: string; sub: string; pct: number; onClick?: () => void }) {
  return (
    <button className="kpi" onClick={onClick} disabled={!onClick}>
      <span className="kpi-l">{label}</span><b>{value}</b><span className="kpi-s">{sub}</span>
      <span className="bar"><motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, pct))}%` }} transition={{ duration: 1.2, ease: EASE }} /></span>
    </button>
  );
}

function Reserver({ me, onBooked }: { me: Me; onBooked: (m: string) => void }) {
  const [slots, setSlots] = useState<Lesson[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Lesson | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    const from = new Date(), to = new Date(); to.setDate(to.getDate() + 21);
    api.slots(ymd(from), ymd(to)).then(setSlots).catch((e) => setErr(errText(e)));
  }, []);
  useEffect(load, [load]);
  const byDay = useMemo(() => (slots ?? []).reduce<Record<string, Lesson[]>>((m, l) => { (m[ymd(new Date(l.starts_at))] ??= []).push(l); return m; }, {}), [slots]);
  async function book(l: Lesson) {
    setBusy(true); setErr(null);
    try { await api.book(l.id); setConfirm(null); load(); onBooked(`Leçon réservée le ${dayLong(l.starts_at)} à ${hm(l.starts_at)} ✓`); }
    catch (e) { setErr(errText(e)); setConfirm(null); load(); }
    setBusy(false);
  }
  return (
    <div className="panel">
      <h2>Créneaux libres</h2>
      <p className="muted small">Réservation jusqu’à {me.rules.booking_notice_hours} h avant la leçon, {me.rules.max_upcoming} leçons à venir au maximum. Annulation en ligne jusqu’à {me.rules.cancel_notice_hours} h avant.</p>
      {err && <p className="err">{err}</p>}
      {slots === null ? <p className="muted">Chargement…</p> : Object.keys(byDay).length === 0 ? (
        <div className="empty"><TrafficLight on={0} size={0.6} /><p>Aucun créneau libre pour le moment. Les moniteurs en ouvrent régulièrement : revenez bientôt ou écrivez à l’auto-école.</p>
          <a className="btn btn-ghost sm" href={wa('Bonjour, je cherche un créneau de conduite.')} target="_blank" rel="noopener"><Icon name="wa" size={16} /> WhatsApp</a></div>
      ) : (
        <div className="days">
          {Object.entries(byDay).map(([d, list], i) => (
            <motion.div key={d} className="day" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <p className="day-t">{dayLong(list[0].starts_at)}</p>
              <div className="slots">
                {list.map((l) => (
                  <button key={l.id} className="slot" onClick={() => setConfirm(l)}>
                    <b>{hm(l.starts_at)}</b><span>{l.duration_min} min · {l.instructor_name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
      <AnimatePresence>
        {confirm && (
          <motion.div className="sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirm(null)}>
            <motion.div className="sheet" initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} onClick={(e) => e.stopPropagation()}>
              <TrafficLight on={1} size={0.55} />
              <h3>{dayLong(confirm.starts_at)} à {hm(confirm.starts_at)}</h3>
              <p className="muted">{confirm.duration_min} min avec {confirm.instructor_name}{confirm.vehicle_name ? ` · ${confirm.vehicle_name}` : ''}{confirm.meeting_point ? ` · RDV ${confirm.meeting_point}` : ''}</p>
              <div className="row"><button className="btn btn-ghost" onClick={() => setConfirm(null)}>Annuler</button><button className="btn btn-y" disabled={busy} onClick={() => book(confirm)}>{busy ? '…' : 'Confirmer la réservation'}</button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Lecons({ me, onChange }: { me: Me; onChange: (m: string) => void }) {
  const [err, setErr] = useState<string | null>(null);
  const now = new Date();
  const upcoming = me.file.lessons.filter((l) => l.status === 'reserve' && new Date(l.starts_at) > now).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const canCancel = (l: Lesson) => new Date(l.starts_at).getTime() - now.getTime() > me.rules.cancel_notice_hours * 3600_000;
  async function cancel(l: Lesson) {
    if (!window.confirm(`Annuler la leçon du ${dayLong(l.starts_at)} à ${hm(l.starts_at)} ?`)) return;
    try { await api.cancel(l.id); onChange('Leçon annulée, le créneau est remis à disposition.'); } catch (e) { setErr(errText(e)); }
  }
  return (
    <div className="two-col">
      <div className="panel">
        <h2>À venir</h2>
        {err && <p className="err">{err}</p>}
        {upcoming.length === 0 && <p className="muted">Aucune leçon réservée.</p>}
        {upcoming.map((l) => (
          <div key={l.id} className="lesson">
            <div><b>{dayLong(l.starts_at)} · {hm(l.starts_at)}</b><p className="muted small">{l.duration_min} min · {l.instructor_name}{l.meeting_point ? ` · ${l.meeting_point}` : ''}</p></div>
            {canCancel(l) ? <button className="btn btn-ghost sm" onClick={() => cancel(l)}>Annuler</button>
              : <a className="btn btn-ghost sm" href={wa(`Bonjour, je dois annuler ma leçon du ${dayLong(l.starts_at)} à ${hm(l.starts_at)}.`)} target="_blank" rel="noopener">Prévenir</a>}
          </div>
        ))}
      </div>
      <div className="panel">
        <h2>Fiches de suivi</h2>
        {me.file.reports.length === 0 && <p className="muted">Après chaque leçon, votre moniteur remplit une fiche : vous la retrouvez ici.</p>}
        {me.file.reports.map((r) => (
          <div key={r.id} className="report">
            <div className="report-t"><b>{r.topic}</b><span>{new Date(r.lesson_date).toLocaleDateString('fr-FR')} · {r.hours} h</span></div>
            {r.comment && <p>« {r.comment} »</p>}
            <span className="muted small">{r.instructor_name}{r.signed ? ' · signée ✓' : ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Code({ me, onSaved }: { me: Me; onSaved: () => void }) {
  const N = 10;
  const [qs, setQs] = useState<Question[] | null>(null);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const start = () => { setQs(pick(N)); setI(0); setScore(0); setChosen(null); setSaved(null); };
  const done = qs !== null && i >= qs.length;
  useEffect(() => {
    if (!done) return;
    api.codeResult(score, N).then(() => { setSaved('Score enregistré : votre auto-école le voit.'); onSaved(); }).catch((e) => setSaved(errText(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  const history = me.file.code_results.slice(0, 12).reverse();
  if (!qs) {
    return (
      <div className="two-col">
        <div className="panel code-start">
          <TrafficLight on={2} size={0.6} />
          <h2>Série d’entraînement</h2>
          <p className="muted">{N} questions, la correction expliquée après chaque réponse. Objectif : au moins 9/10 de façon régulière.</p>
          <button className="btn btn-y big" onClick={start}>Commencer</button>
        </div>
        <div className="panel">
          <h2>Mes derniers scores</h2>
          {history.length === 0 ? <p className="muted">Pas encore de série.</p> : (
            <div className="bars">{history.map((c) => (
              <div key={c.id} className="bar-col" title={`${c.score}/${c.total}`}>
                <motion.i initial={{ height: 0 }} animate={{ height: `${(100 * c.score) / c.total}%` }} className={c.score / c.total >= 0.9 ? 'g' : c.score / c.total >= 0.7 ? 'y' : 'r'} />
                <span>{c.score}</span>
              </div>))}</div>
          )}
        </div>
      </div>
    );
  }
  if (done) {
    return (
      <div className="panel code-end">
        <TrafficLight on={score >= 9 ? 2 : score >= 7 ? 1 : 0} />
        <h2>{score}/{N}</h2>
        <p className="muted">{score >= 9 ? 'Excellent, continuez comme ça !' : score >= 7 ? 'Bien, encore un effort pour atteindre 9/10.' : 'Revoyez les corrections et refaites une série.'}</p>
        {saved && <p className="okmsg">{saved}</p>}
        <button className="btn btn-y" onClick={start}>Nouvelle série</button>
      </div>
    );
  }
  const q = qs[i];
  return (
    <div className="panel quiz big">
      <div className="quiz-top"><span>{q.theme}</span><span>{i + 1}/{N} · score {score}</span></div>
      <div className="qbar"><motion.i animate={{ width: `${(100 * i) / N}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <h3>{q.text}</h3>
          <div className="opts">
            {q.options.map((o, k) => (
              <button key={o} onClick={() => { if (chosen === null) { setChosen(k); if (k === q.answer) setScore((s) => s + 1); } }}
                className={chosen === null ? '' : k === q.answer ? 'ok' : k === chosen ? 'ko' : 'dim'}><span>{'ABCD'[k]}</span>{o}</button>
            ))}
          </div>
          {chosen !== null && (
            <div className="explain"><p><b>{chosen === q.answer ? 'Bonne réponse.' : 'Pas tout à fait.'}</b> {q.explain}</p>
              <button className="btn btn-y sm" onClick={() => { setI(i + 1); setChosen(null); }}>{i + 1 < N ? 'Suivante' : 'Terminer'}</button></div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Livret({ me }: { me: Me }) {
  const blocks = Array.from(new Set(me.skills_list.map((s) => s.block)));
  const lv = ['Non abordé', 'En cours', 'Acquis'];
  return (
    <div className="livret">
      {blocks.map((b, bi) => {
        const list = me.skills_list.filter((s) => s.block === b);
        const ok = list.filter((s) => me.file.skills[s.id] === 2).length;
        return (
          <motion.div key={b} className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: bi * 0.08 }}>
            <div className="lv-hd"><h3>{b}</h3><span>{ok}/{list.length}</span></div>
            {list.map((s) => {
              const l = me.file.skills[s.id] ?? 0;
              return <div key={s.id} className="skill"><span className={`dot l${l}`} />{s.label}<em className={`l${l}`}>{lv[l]}</em></div>;
            })}
          </motion.div>
        );
      })}
    </div>
  );
}

function Paiements({ me }: { me: Me }) {
  const s = me.file.student;
  const M: Record<string, string> = { especes: 'Espèces', wave: 'Wave', orange_money: 'Orange Money', free_money: 'Free Money', carte: 'Carte', virement: 'Virement' };
  return (
    <div className="two-col">
      <div className="panel">
        <h2>Mon solde</h2>
        <p className="big-num">{s.balance_fcfa > 0 ? fcfa(s.balance_fcfa) : 'Soldé ✓'}</p>
        <p className="muted">Formation : {fcfa(s.price_total_fcfa)} · déjà payé : {fcfa(s.paid_fcfa)}</p>
        {s.balance_fcfa > 0 && <a className="btn btn-y" href={wa(`Bonjour, je souhaite payer une partie de ma formation (reste ${fcfa(s.balance_fcfa)}). Comment faire par Wave ou Orange Money ?`)} target="_blank" rel="noopener"><Icon name="wa" size={18} /> Payer par Wave ou Orange Money</a>}
      </div>
      <div className="panel">
        <h2>Mes versements</h2>
        {me.file.payments.length === 0 && <p className="muted">Aucun versement enregistré.</p>}
        {me.file.payments.map((p) => (
          <div key={p.id} className="lesson"><div><b>{fcfa(p.amount_fcfa)}</b><p className="muted small">{new Date(p.paid_at).toLocaleDateString('fr-FR')} · {M[p.method] ?? p.method}{p.note ? ` · ${p.note}` : ''}</p></div><Icon name="check" size={18} /></div>
        ))}
      </div>
      <p className="muted small">Questions sur votre dossier ? <a href={`tel:${CONFIG.phone.replace(/\s/g, '')}`}>{CONFIG.phone}</a></p>
    </div>
  );
}
