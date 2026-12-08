// Günlük hedef ve seri (🔥). S.prog = { days: {'YYYY-MM-DD': puan}, goal, best }
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => key(new Date());
export const GOALS = [[10, 'Rahat'], [20, 'Normal'], [35, 'Ciddi'], [50, 'Yoğun']];

export function initProg(S) {
  S.prog = Object.assign({ days: {}, goal: 20, best: 0 }, S.prog);
  const cut = new Date(); cut.setDate(cut.getDate() - 400); const c = key(cut);
  for (const k in S.prog.days) if (k < c) delete S.prog.days[k];
}
const met = (S, k) => (S.prog.days[k] || 0) >= S.prog.goal;
export const todayXP = S => S.prog.days[today()] || 0;
export const doneToday = S => met(S, today());

/** Bugünü de sayar; bugün henüz hedefe ulaşılmadıysa dünden geriye sayar (seri hâlâ kurtarılabilir). */
export function streak(S) {
  const d = new Date(); let n = 0;
  if (!met(S, key(d))) d.setDate(d.getDate() - 1);
  while (met(S, key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
/** Puan ekler; bu ekleme ile günlük hedef tamamlandıysa true döner. */
export function addXP(S, n = 1) {
  const t = today(), before = S.prog.days[t] || 0;
  S.prog.days[t] = before + n;
  const s = streak(S); if (s > S.prog.best) S.prog.best = s;
  return before < S.prog.goal && before + n >= S.prog.goal;
}
const DN = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
export function week(S) {
  const out = [], d = new Date(); d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) { const k = key(d); out.push({ k, label: DN[d.getDay()], xp: S.prog.days[k] || 0, met: met(S, k), today: i === 6 }); d.setDate(d.getDate() + 1); }
  return out;
}
