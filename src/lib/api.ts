// Accès à l'API ABMCY Core pour le site de l'auto-école.
const env = import.meta.env;
export const CONFIG = {
  api: (env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'https://api.abmcy.com',
  slug: (env.VITE_TENANT_SLUG as string | undefined) || 'pilote',
  publicKey: (env.VITE_PUBLIC_KEY as string | undefined) || '',
  phone: (env.VITE_PHONE as string | undefined) || '+221 76 904 79 99',
  whatsapp: (env.VITE_WHATSAPP as string | undefined) || '221769047999',
  address: (env.VITE_ADDRESS as string | undefined) || 'Dakar, Sénégal',
};
export const wa = (text: string) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

export class ApiError extends Error {
  constructor(public status: number, message: string, public code = '') { super(message); }
}

const TOKEN_KEY = `pilote-eleve-${CONFIG.slug}`;
export const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function call<T>(path: string, init: RequestInit & { auth?: 'student' | 'public' } = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (init.auth === 'student') {
    const t = token.get();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  if (init.auth === 'public' && CONFIG.publicKey) headers['X-API-Key'] = CONFIG.publicKey;
  let res: Response;
  try {
    res = await fetch(CONFIG.api + path, { ...init, headers });
  } catch {
    throw new ApiError(0, 'Connexion impossible. Vérifiez votre réseau et réessayez.');
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && init.auth === 'student') token.clear();
    throw new ApiError(res.status, body?.error?.message || 'Une erreur est survenue.', body?.error?.code);
  }
  return body as T;
}
const post = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });

// ---------- types ----------
export interface Theme { name?: string; brand_color?: string; logo_url?: string; tagline?: string; api_key_public?: string }
export interface Product { id: string; name: string; description?: string; price: number; is_active?: boolean; category?: string }
export interface Skill { id: string; block: string; label: string }
export interface Student {
  id: string; name: string; phone: string; email?: string; status: string; formation: string; hours_planned: number; hours_done: number;
  lessons_booked: number; next_lesson?: string; code_best_pct: number; code_avg_pct: number; code_tests: number; skills_acquired: number;
  skills_total: number; paid_fcfa: number; balance_fcfa: number; price_total_fcfa: number; readiness: number; instructor_name?: string; file_status: string;
}
export interface Lesson {
  id: string; starts_at: string; duration_min: number; instructor_name: string; vehicle_name?: string; status: string; meeting_point?: string; has_report: boolean;
}
export interface Report { id: string; lesson_date: string; hours: number; topic: string; comment?: string; instructor_name?: string; signed: boolean }
export interface CodeResult { id: string; score: number; total: number; mode: string; taken_at: string }
export interface Exam { id: string; kind: 'code' | 'conduite'; starts_at: string; place?: string; candidates: { result: string }[] }
export interface Payment { id: string; amount_fcfa: number; method: string; paid_at: string; note?: string }
export interface Me {
  file: { student: Student; lessons: Lesson[]; skills: Record<string, number>; reports: Report[]; code_results: CodeResult[]; exams: Exam[]; payments: Payment[] };
  skills_list: Skill[];
  rules: { booking_notice_hours: number; cancel_notice_hours: number; max_upcoming: number };
}

// ---------- appels ----------
export const api = {
  theme: () => call<Theme>(`/public/${CONFIG.slug}/theme`).then((t) => { if (!CONFIG.publicKey && t.api_key_public) CONFIG.publicKey = t.api_key_public; return t; }),
  status: () => call<{ active: boolean; message?: string }>(`/public/${CONFIG.slug}/status`),
  products: () => call<Product[] | { products: Product[] }>('/products', { auth: 'public' }).then((r) => (Array.isArray(r) ? r : r.products ?? [])),
  signup: (b: Record<string, string>) => call<{ ok: boolean }>(`/public/${CONFIG.slug}/driving/signup`, post(b)),
  login: (identifier: string, password: string) => call<{ token: string }>('/auth/customer/login', post({ tenant_slug: CONFIG.slug, identifier, password })),
  register: (name: string, phone: string, password: string, email = '') =>
    call<{ token: string }>('/auth/customer/register', post({ tenant_slug: CONFIG.slug, name, phone, email, password })),
  forgot: (identifier: string) => call<{ message?: string }>('/auth/customer/forgot-password', post({ tenant_slug: CONFIG.slug, identifier })),
  reset: (tokenValue: string, password: string) => call<void>('/auth/customer/reset-password', post({ tenant_slug: CONFIG.slug, token: tokenValue, new_password: password })),
  logout: () => call<void>('/auth/customer/logout', { method: 'POST', auth: 'student' }).catch(() => undefined),
  me: () => call<Me>('/driving/me', { auth: 'student' }),
  slots: (from: string, to: string) => call<Lesson[]>(`/driving/me/slots?from=${from}&to=${to}`, { auth: 'student' }),
  book: (id: string) => call<Lesson>(`/driving/me/lessons/${id}/book`, { method: 'POST', auth: 'student' }),
  cancel: (id: string) => call<void>(`/driving/me/lessons/${id}/cancel`, { method: 'POST', auth: 'student' }),
  codeResult: (score: number, total: number, mode = 'entrainement') => call<CodeResult>('/driving/me/code-results', { ...post({ score, total, mode }), auth: 'student' }),
};

export const fcfa = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} FCFA`;
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayLong = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
export const hm = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
