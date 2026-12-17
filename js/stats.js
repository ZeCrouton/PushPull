// Calculs de l'écran Progrès : poids de corps, muscles de la semaine, volume, calendrier,
// records récents, stagnation, badges et objectifs. Tout est local et sans effet de bord.

import { EXERCISE } from './exercises.js';
import { score, usesKg, totalVolume, recordsOf, entriesFor } from './progress.js';

export const DAY = 864e5;
export const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayOf = (iso) => new Date(`${iso}T12:00`);
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const mondayOf = (d) => { const x = startOfDay(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const inRange = (log, from, to) => log.filter((l) => { const d = dayOf(l.date); return d >= from && d < to; });
const sortLog = (log) => [...log].sort((a, b) => a.date.localeCompare(b.date) || (a.at || 0) - (b.at || 0));

// ---------- Poids de corps ----------

export function cleanWeights(list) {
  const byDate = new Map();
  for (const w of list || []) if (w && w.date && Number(w.kg) > 0) byDate.set(w.date, { date: w.date, kg: Number(w.kg) });
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

// Tendance : moyenne glissante exponentielle, qui lisse l'eau et les repas d'un jour à l'autre.
export function smoothWeights(weights) {
  let t = 0;
  return weights.map((w, i) => {
    t = i ? t + 0.3 * (w.kg - t) : w.kg;
    return { date: w.date, value: Math.round(t * 100) / 100 };
  });
}

// Pente de la tendance sur les 4 dernières semaines, en kg par semaine.
function weeklyRate(smooth) {
  if (smooth.length < 2) return null;
  const last = dayOf(smooth[smooth.length - 1].date).getTime();
  const pts = smooth.filter((p) => last - dayOf(p.date).getTime() <= 28 * DAY);
  if (pts.length < 2) return null;
  const span = (dayOf(pts[pts.length - 1].date) - dayOf(pts[0].date)) / DAY;
  if (span < 7) return null;
  const xs = pts.map((p) => (dayOf(p.date) - dayOf(pts[0].date)) / DAY);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = pts.reduce((a, p) => a + p.value, 0) / pts.length;
  const num = xs.reduce((a, x, i) => a + (x - mx) * (pts[i].value - my), 0);
  const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  if (!den) return null;
  return { perWeek: (num / den) * 7, avg: my, span: Math.round(span) };
}

// Ce qu'on attend du poids selon l'objectif (en % du poids de corps par semaine).
// Rythmes conseillés en % du poids par semaine. Prise de masse : plus lent quand on a déjà de l'expérience.
export const WEIGHT_TARGET = {
  muscle: { min: 0.15, max: 0.35, word: 'prise de masse' },
  seche: { min: -1, max: -0.5, word: 'sèche' }
};
const MASS_RATE = { debutant: [0.25, 0.5], intermediaire: [0.15, 0.35], avance: [0.1, 0.25] };
const pctTxt = (v) => `${String(v).replace('.', ',')} %`;

export function weightVerdict(weights, goal, tailleCm, niveau = 'intermediaire') {
  const ws = cleanWeights(weights);
  if (!ws.length) return { status: 'none', title: 'Pèse-toi pour suivre ton évolution', text: 'Une pesée par semaine suffit, le matin à jeun si possible. Les variations d’un jour à l’autre sont normales : l’app suit la tendance.' };
  const smooth = smoothWeights(ws);
  // Tendance : régression sur les pesées brutes des 4 dernières semaines (la moyenne lissée est en retard sur la vraie pente).
  const r = weeklyRate(ws.map((w) => ({ date: w.date, value: w.kg })));
  const current = smooth[smooth.length - 1].value;
  if (!r) return { status: 'wait', title: 'Continue, la tendance arrive', text: ws.length < 2 ? 'Ajoute une deuxième pesée dans quelques jours.' : 'Il faut au moins une semaine de pesées pour dégager une tendance fiable.', current };
  const pct = (r.perWeek / r.avg) * 100;
  const base = { current, perWeek: Math.round(r.perWeek * 100) / 100, pct: Math.round(pct * 100) / 100 };
  const bmi = tailleCm > 100 ? current / ((tailleCm / 100) ** 2) : 0;
  let t = WEIGHT_TARGET[goal];
  if (goal === 'muscle') { const [min, max] = MASS_RATE[niveau] || MASS_RATE.intermediaire; t = { ...t, min, max }; }
  const fmt = (v) => `${v > 0 ? '+' : ''}${(Math.round(v * 100) / 100).toString().replace('.', ',')} kg`;
  const rateTxt = `${fmt(r.perWeek)} par semaine en moyenne`;
  if (goal === 'seche') {
    if (bmi && bmi < 19 && pct < 0) return { ...base, status: 'low', title: 'Ton poids est déjà bas', text: `${rateTxt}. Pour ta taille, mieux vaut le stabiliser que le baisser encore. Un avis médical peut aider.` };
    if (pct <= t.max && pct >= t.min) return { ...base, status: 'good', title: 'Sèche sur la bonne voie', text: `${rateTxt} : c’est le bon rythme pour garder ton muscle.` };
    if (pct < t.min) return { ...base, status: 'fast', title: 'Tu perds un peu trop vite', text: `${rateTxt}. Au-delà d’environ 1 % par semaine, le muscle part aussi. Remonte légèrement les calories.` };
    if (pct <= -0.1) return { ...base, status: 'slow', title: 'Ça descend doucement', text: `${rateTxt}. Un peu sous le rythme conseillé (0,5 à 1 % par semaine) : ça reste correct, ou baisse encore d’environ 100 à 150 kcal par jour.` };
    if (pct <= 0.1) return { ...base, status: 'slow', title: 'Ça stagne', text: `${rateTxt}. Sur 3 ou 4 semaines, vise une petite baisse : environ 150 à 250 kcal de moins par jour, ou plus de pas.` };
    return { ...base, status: 'wrong', title: 'Ton poids monte', text: `${rateTxt} alors que tu es en sèche. Vérifie l’alimentation sur les dernières semaines.` };
  }
  if (goal === 'muscle') {
    // Surpoids : on construit du muscle sans surplus (recomposition), le poids peut rester stable ou baisser un peu.
    if (bmi >= 27) {
      if (pct <= 0.2 && pct >= -0.5) return { ...base, status: 'good', title: 'Recomposition sur la bonne voie', text: `${rateTxt}. Avec ton gabarit, pas besoin de prendre du poids : la force qui monte et le tour de taille qui baisse sont les bons repères.` };
      if (pct > 0.2) return { ...base, status: 'fast', title: 'Ton poids monte', text: `${rateTxt}. Avec ton gabarit, mieux vaut viser un poids stable : mange à l’équilibre avec beaucoup de protéines.` };
      return { ...base, status: 'fast', title: 'Tu perds un peu vite', text: `${rateTxt}. Pour construire du muscle, ne descends pas plus vite qu’environ 0,5 % par semaine.` };
    }
    if (pct >= t.min && pct <= t.max) return { ...base, status: 'good', title: 'Prise de masse sur la bonne voie', text: `${rateTxt} : tu prends de la masse sans trop stocker.` };
    if (pct > t.max) return { ...base, status: 'fast', title: 'Tu prends un peu vite', text: `${rateTxt}. À ton niveau, au-delà d’environ ${pctTxt(t.max)} par semaine, une partie part en gras. Réduis le surplus de 100 à 200 kcal.` };
    if (pct >= -0.1) return { ...base, status: 'slow', title: 'Ça stagne', text: `${rateTxt}. Pour avancer, ajoute environ 150 à 250 kcal par jour pendant 3 ou 4 semaines.` };
    return { ...base, status: 'wrong', title: 'Ton poids baisse', text: `${rateTxt} alors que tu veux prendre de la masse. Mange un peu plus, surtout des protéines et des glucides.` };
  }
  if (Math.abs(pct) <= 0.3) return { ...base, status: 'good', title: 'Poids stable', text: `${rateTxt}. Rien à corriger pour ton objectif.` };
  return { ...base, status: 'drift', title: pct > 0 ? 'Ton poids monte' : 'Ton poids baisse', text: `${rateTxt}. À toi de voir si c’est voulu.` };
}

export function targetProgress(weights, target) {
  const ws = cleanWeights(weights);
  const goal = Number(target);
  if (!ws.length || !goal) return null;
  const smooth = smoothWeights(ws);
  const start = ws[0].kg;
  const now = smooth[smooth.length - 1].value;
  if (Math.abs(goal - start) < 0.3) return { start, now, goal, pct: 100, left: 0 };
  const pct = Math.max(0, Math.min(100, Math.round(((now - start) / (goal - start)) * 100)));
  return { start, now, goal, pct, left: Math.round(Math.abs(goal - now) * 10) / 10 };
}

// ---------- Muscles de la semaine ----------

export function setsByMuscle(log, from, to) {
  const out = {};
  for (const l of inRange(log, from, to)) {
    for (const e of l.exercises || []) {
      const m = e.muscle || EXERCISE[e.id]?.m;
      if (m) out[m] = (out[m] || 0) + e.sets.length;
    }
  }
  return out;
}

// Niveau de couleur de la silhouette : 0 rien, 1 un peu, 2 objectif de la semaine atteint.
export function muscleLevels(counts, target) {
  const out = {};
  for (const id of new Set([...Object.keys(counts), ...Object.keys(target || {})])) {
    const c = counts[id] || 0, t = (target || {})[id] || 0;
    out[id] = c <= 0 ? 0 : t && c < t * 0.8 ? 1 : 2;
  }
  return out;
}

// ---------- Volume et comparaisons ----------

const THINGS = [
  [40, 'un Airbus A320', 'Airbus A320'],
  [12, 'un bus', 'bus'],
  [5, 'un éléphant', 'éléphants'],
  [1.5, 'une voiture', 'voitures'],
  [0.5, 'un piano à queue', 'pianos à queue'],
  [0.1, 'un scooter', 'scooters']
];

export function liftedLike(kg) {
  const t = kg / 1000;
  const hit = THINGS.find(([w]) => t >= w);
  if (!hit) return '';
  const n = Math.round(t / hit[0]);
  return n <= 1 ? `à peu près ${hit[1]}` : `à peu près ${n} ${hit[2]}`;
}

export function volumeStats(log, now = new Date()) {
  const vol = (list) => list.reduce((t, l) => t + totalVolume(l), 0);
  const wk = mondayOf(now);
  const dayIdx = Math.round((startOfDay(now) - wk) / DAY);
  const prevWk = addDays(wk, -7);
  const mStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const pStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const pSame = new Date(pStart); pSame.setDate(Math.min(now.getDate(), new Date(now.getFullYear(), now.getMonth(), 0).getDate()));
  const end = addDays(startOfDay(now), 1);
  const wkNow = inRange(log, wk, end), wkPrev = inRange(log, prevWk, addDays(prevWk, dayIdx + 1));
  const moNow = inRange(log, mStart, end), moPrev = inRange(log, pStart, addDays(pSame, 1));
  return {
    week: { volume: vol(wkNow), sessions: wkNow.length, prevVolume: vol(wkPrev), prevSessions: wkPrev.length },
    month: { volume: vol(moNow), sessions: moNow.length, prevVolume: vol(moPrev), prevSessions: moPrev.length },
    total: vol(log)
  };
}

export function delta(now, before) {
  if (!before) return now ? { text: 'nouveau', dir: 1 } : null;
  const diff = Math.round(((now - before) / before) * 100);
  if (!diff) return { text: 'identique', dir: 0 };
  return { text: `${diff > 0 ? '+' : ''}${diff} %`, dir: diff > 0 ? 1 : -1 };
}

// ---------- Calendrier ----------

export function monthGrid(log, year, month, now = new Date()) {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const counts = {};
  for (const l of log) if (l.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)) counts[Number(l.date.slice(8, 10))] = (counts[Number(l.date.slice(8, 10))] || 0) + 1;
  const cells = Array((first.getDay() + 6) % 7).fill(null);
  for (let d = 1; d <= days; d++) {
    cells.push({ day: d, count: counts[d] || 0, today: year === now.getFullYear() && month === now.getMonth() && d === now.getDate() });
  }
  while (cells.length % 7) cells.push(null);
  return { label: first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }), cells, done: Object.keys(counts).length };
}

// ---------- Records ----------

export function recentRecords(log, days = 30, now = new Date()) {
  const sorted = sortLog(log);
  const cutoff = addDays(startOfDay(now), -days);
  const out = [];
  sorted.forEach((l, i) => {
    if (!l.exercises || dayOf(l.date) < cutoff) return;
    for (const r of recordsOf(l, sorted.slice(0, i))) out.push({ date: l.date, ...r });
  });
  return out.reverse();
}

export function allRecordsCount(log) {
  const sorted = sortLog(log);
  return sorted.reduce((t, l, i) => t + (l.exercises ? recordsOf(l, sorted.slice(0, i)).length : 0), 0);
}

// Progression d'un exercice depuis sa première séance (même type de mesure).
export function progression(log, exId) {
  const ex = EXERCISE[exId];
  if (!ex) return null;
  const entries = entriesFor(log, exId);
  if (entries.length < 2) return null;
  const loaded = usesKg(ex, entries[entries.length - 1].sets);
  const list = entries.filter((e) => usesKg(ex, e.sets) === loaded).map((e) => score(ex, e.sets)).filter((v) => v > 0);
  if (list.length < 2) return null;
  const best = Math.max(...list);
  return { first: list[0], best, gain: best - list[0], pct: Math.round(((best - list[0]) / list[0]) * 100), loaded };
}

// Exercices chargés sans nouveau record depuis 3 séances ou plus.
export function stagnating(log, now = new Date()) {
  const ids = new Set();
  for (const l of log) for (const e of l.exercises || []) ids.add(e.id);
  const out = [];
  for (const id of ids) {
    const ex = EXERCISE[id];
    if (!ex) continue;
    const entries = entriesFor(log, id).filter((e) => usesKg(ex, e.sets));
    if (entries.length < 4) continue;
    const scores = entries.map((e) => score(ex, e.sets));
    const last3 = scores.slice(-3);
    const before = Math.max(...scores.slice(0, -3));
    const span = (dayOf(entries[entries.length - 1].date) - dayOf(entries[entries.length - 3].date)) / DAY;
    const recent = (now - dayOf(entries[entries.length - 1].date)) / DAY <= 21;
    if (recent && span >= 10 && Math.max(...last3) <= before * 1.005) out.push({ id, name: ex.name, sessions: 3, weeks: Math.max(2, Math.round(span / 7)) });
  }
  return out.slice(0, 4);
}

// ---------- Objectifs personnels ----------

export function bestKg(log, exId) {
  let best = 0;
  for (const e of entriesFor(log, exId)) for (const s of e.sets) if ((s.reps || 0) >= 1 && s.kg > best) best = s.kg;
  return best;
}

export function goalProgress(log, goal) {
  const best = bestKg(log, goal.exId);
  const start = Math.min(goal.start || 0, goal.target);
  const span = goal.target - start;
  const pct = span <= 0 ? (best >= goal.target ? 100 : 0) : Math.max(0, Math.min(100, Math.round(((best - start) / span) * 100)));
  return { best, pct, done: best >= goal.target, left: Math.max(0, Math.round((goal.target - best) * 10) / 10) };
}

// ---------- Badges ----------

export function longestWeekStreak(log) {
  const weeks = [...new Set(log.map((l) => mondayOf(dayOf(l.date)).getTime()))].sort((a, b) => a - b);
  let best = 0, run = 0, prev = null;
  for (const w of weeks) {
    run = prev !== null && Math.round((w - prev) / (7 * DAY)) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = w;
  }
  return best;
}

export function badgeList(log, weights) {
  const sorted = sortLog(log);
  const n = sorted.length;
  const tonnes = sorted.reduce((t, l) => t + totalVolume(l), 0) / 1000;
  const streak = longestWeekStreak(log);
  const records = allRecordsCount(log);
  const ws = cleanWeights(weights).length;
  const out = [];
  const add = (id, label, desc, value, goal, date) => out.push({ id, label, desc, got: value >= goal, value: Math.min(value, goal), goal, date: value >= goal ? date : null });
  for (const g of [1, 10, 25, 50, 100, 200]) add(`s${g}`, g === 1 ? 'Première séance' : `${g} séances`, g === 1 ? 'Le plus dur est fait.' : `${g} séances validées.`, n, g, sorted[g - 1]?.date);
  for (const g of [4, 8, 12]) add(`w${g}`, `${g} semaines d’affilée`, 'Régularité récompensée.', streak, g);
  add('r1', 'Premier record', 'Tu as battu ton record sur un exercice.', records, 1);
  add('r10', '10 records', 'Tu progresses vraiment.', records, 10);
  for (const g of [10, 100, 500]) add(`t${g}`, `${g} tonnes soulevées`, 'Charge cumulée de toutes tes séances.', Math.floor(tonnes), g);
  add('p1', 'Première pesée', 'Le suivi du poids est lancé.', ws, 1);
  add('p10', '10 pesées', 'Une vraie tendance se dessine.', ws, 10);
  return out;
}
