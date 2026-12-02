// Suivi des performances : dernières séries, suggestion de charge, records, volumes.

import { EXERCISE } from './exercises.js';

const LOADED = ['barre', 'halteres', 'kettlebell', 'poulie', 'machines', 'presse'];

// L'exercice se fait-il avec une charge en kg ?
export function hasLoad(ex) {
  return ex.eq.some((req) => req.split('|').some((g) => LOADED.includes(g)));
}

// Plus petit saut de charge réaliste selon le matériel.
export function increment(ex) {
  const gear = ex.eq.flatMap((r) => r.split('|'));
  if (gear.includes('barre') || gear.includes('presse')) return 2.5;
  if (gear.includes('kettlebell') && !gear.includes('halteres')) return 4;
  if (gear.includes('halteres')) return 2;
  return 2.5;
}

// Charge maximale estimée (formule d'Epley, plafonnée à 12 répétitions).
export const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? kg * (1 + Math.min(reps, 12) / 30) : 0);

// Score d'une séance pour un exercice : charge max estimée, ou meilleure série sans charge.
export function score(ex, sets) {
  if (!sets?.length) return 0;
  return usesKg(ex, sets) ? Math.max(...sets.map((s) => e1rm(s.kg, s.reps))) : Math.max(...sets.map((s) => s.reps));
}

// Exercice avec charge ET charge réellement notée (sinon on suit les répétitions).
export function usesKg(ex, sets) {
  return hasLoad(ex) && sets.some((s) => s.kg > 0);
}

export function entriesFor(log, exId) {
  return log
    .filter((l) => Array.isArray(l.exercises))
    .flatMap((l) => l.exercises.filter((e) => e.id === exId && e.sets.length).map((e) => ({ date: l.date, at: l.at || 0, sets: e.sets })))
    .sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);
}

export function lastPerf(log, exId) {
  const list = entriesFor(log, exId);
  return list.length ? list[list.length - 1] : null;
}

const fmtKg = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');

// Suggestion pour la séance du jour, à partir de la dernière fois (double progression).
export function suggest(item, last, { deload = false, rir = 2 } = {}) {
  const ex = EXERCISE[item.id];
  const loaded = hasLoad(ex);
  const unit = item.unit === 'sec' ? 's' : 'rép.';
  if (!last) {
    return { kg: '', text: loaded ? `Première fois : choisis une charge qui te laisse ${rir} répétition${rir > 1 ? 's' : ''} en réserve.` : 'Première fois : note tes répétitions, on s’en servira pour progresser.' };
  }
  const top = loaded ? Math.max(...last.sets.map((s) => s.kg || 0)) : 0;
  if (deload) return { kg: top || '', text: 'Semaine légère : même charge, sans aller à l’échec.' };
  const allTop = last.sets.length >= item.sets && last.sets.every((s) => s.reps >= item.max);
  if (loaded) {
    if (allTop && top > 0) return { kg: top + increment(ex), text: `Objectif atteint la dernière fois : +${fmtKg(increment(ex))} kg.`, up: true };
    return { kg: top || '', text: `Même charge, vise ${item.unit === 'sec' ? 'quelques secondes' : 'une répétition'} de plus par série.` };
  }
  if (allTop) return { kg: '', text: item.unit === 'sec' ? 'Objectif atteint : tiens 5 s de plus, ou passe à une variante plus dure.' : 'Objectif atteint : passe à une variante plus dure ou ajoute de la tension.', up: true };
  return { kg: '', text: `Vise une ${unit === 's' ? 'tenue un peu plus longue' : 'répétition de plus'} par série.` };
}

export function formatSets(sets, loaded, unit) {
  if (!sets?.length) return '';
  const r = (s) => `${s.reps}${unit === 'sec' ? ' s' : ''}`;
  if (!loaded || !sets.some((s) => s.kg > 0)) return sets.map(r).join(' · ');
  const same = sets.every((s) => s.kg === sets[0].kg);
  return same ? `${fmtKg(sets[0].kg)} kg × ${sets.map(r).join(' · ')}` : sets.map((s) => `${fmtKg(s.kg)}×${r(s)}`).join(' · ');
}

// Records battus par une séance par rapport à l'historique précédent.
export function recordsOf(entry, previousLog) {
  const out = [];
  for (const e of entry.exercises || []) {
    const ex = EXERCISE[e.id];
    if (!ex) continue;
    const before = entriesFor(previousLog, e.id);
    if (!before.length) continue;
    const best = Math.max(...before.map((b) => score(ex, b.sets)));
    const now = score(ex, e.sets);
    if (best > 0 && now > best) out.push({ id: e.id, name: ex.name, loaded: usesKg(ex, e.sets), unit: e.unit, before: best, now });
  }
  return out;
}

// Meilleure performance par exercice (pour la liste des records).
export function bests(log) {
  const map = {};
  for (const l of log) {
    for (const e of l.exercises || []) {
      const ex = EXERCISE[e.id];
      if (!ex || !e.sets.length) continue;
      const s = score(ex, e.sets);
      if (!s) continue;
      if (!map[e.id] || s > map[e.id].score) map[e.id] = { id: e.id, name: ex.name, score: s, date: l.date, loaded: usesKg(ex, e.sets), unit: e.unit };
    }
  }
  return Object.values(map).sort((a, b) => b.date.localeCompare(a.date));
}

export function totalVolume(entry) {
  return (entry.exercises || []).reduce((t, e) => t + e.sets.reduce((u, s) => u + (s.kg || 0) * (s.reps || 0), 0), 0);
}

export function totalSets(entry) {
  return (entry.exercises || []).reduce((t, e) => t + e.sets.length, 0);
}

// Séries réalisées par semaine (lundi → dimanche), des plus anciennes aux plus récentes.
export function weeklySets(log, weeks = 8, now = new Date()) {
  const monday = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const start = monday(now);
  const out = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const from = new Date(start); from.setDate(from.getDate() - 7 * i);
    const to = new Date(from); to.setDate(to.getDate() + 7);
    const entries = log.filter((l) => { const d = new Date(l.date + 'T12:00'); return d >= from && d < to; });
    out.push({ from, sets: entries.reduce((t, l) => t + totalSets(l), 0), sessions: entries.length });
  }
  return out;
}

export { fmtKg };
