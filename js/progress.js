// Suivi des performances : dernières séries, suggestion de charge, records, volumes.

import { EXERCISE } from './exercises.js';
import { ownedEq } from './gear.js';
import { hasPlates, reachable, nearest, stepOn } from './plates.js';

const LOADED = ['barre', 'barre_ez', 'trap_bar', 'halteres', 'kettlebell', 'disque', 'gilet_leste', 'poulie', 'machines', 'smith', 'presse', 'leg_ext_curl', 'butterfly'];

// Matériel avec lequel l'utilisateur fait vraiment l'exercice (« poulie ou élastiques » : ce qu'il a).
export const gearOf = (ex) => ownedEq(ex).flat();

// L'exercice se fait-il avec une charge en kg, avec le matériel de l'utilisateur ?
export function hasLoad(ex) {
  return gearOf(ex).some((g) => LOADED.includes(g));
}

// Peut-il se faire avec une charge, quel que soit le matériel ? (historique : le matériel a pu changer)
export const canLoad = (ex) => ex.eq.some((req) => req.split('|').some((g) => LOADED.includes(g)));

// Plus petit saut de charge réaliste selon le matériel.
export function increment(ex) {
  const gear = gearOf(ex);
  if (gear.includes('disque')) return 5;
  if (gear.some((g) => ['barre', 'barre_ez', 'trap_bar', 'smith', 'presse', 'gilet_leste'].includes(g))) return 2.5;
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
  return canLoad(ex) && sets.some((s) => s.kg > 0);
}

export function entriesFor(log, exId) {
  return log
    .filter((l) => Array.isArray(l.exercises))
    .flatMap((l) => l.exercises.filter((e) => e.id === exId && e.sets.length).map((e) => ({ date: l.date, at: l.at || 0, sets: e.sets, feel: l.feel || '' })))
    .sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);
}

export function lastPerf(log, exId) {
  const list = entriesFor(log, exId);
  return list.length ? list[list.length - 1] : null;
}

const fmtKg = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');

// ---------- Prescription : quoi faire, à quelle charge, combien de répétitions ----------

// Charge maximale estimée sur 1 répétition, en multiple du poids de corps,
// pour un homme de niveau intermédiaire (haltères : par haltère ; poulie / machines : valeur affichée).
const RATIO = {
  dc_barre: 1.0, di_barre: 0.85, dc_serre: 0.85, dm_barre: 0.65, squat_barre: 1.25, sdt: 1.5,
  sdt_roumain_barre: 1.0, rowing_barre: 0.8, hip_thrust_barre: 1.3, curl_barre: 0.45, barre_front: 0.4,
  dc_halteres: 0.38, di_halteres: 0.33, dm_halteres: 0.26, rowing_haltere: 0.42, curl_halteres: 0.18,
  curl_marteau: 0.19, curl_incline: 0.14, elev_lat: 0.1, oiseau: 0.09, ecarte_halteres: 0.16,
  ext_nuque: 0.28, kickback: 0.09, pullover: 0.28, squat_goblet: 0.42, fentes: 0.26, fentes_bulgares: 0.22,
  sdt_roumain_halt: 0.36, hip_thrust_halt: 0.55, mollets_halt: 0.35, curl_poignets: 0.16, farmer: 0.4,
  curl_kb: 0.18, rowing_kb: 0.38, swing_kb: 0.3,
  presse: 2.0, presse_pecs: 0.8, tirage_vertical: 0.65, rowing_poulie: 0.65, rowing_machine: 0.65,
  dm_machine: 0.55, pec_deck: 0.6, ecarte_poulie: 0.2, elev_lat_poulie: 0.07, face_pull: 0.32,
  ext_poulie: 0.42, curl_poulie: 0.36, crunch_poulie: 0.5, kick_poulie: 0.15, leg_ext: 0.7, leg_curl: 0.55,
  abduction_machine: 0.8, mollets_presse: 1.5, mollets_assis: 0.8, pallof: 0.12,
  dc_smith: 0.9, squat_smith: 1.1, sdt_trap: 1.5, landmine_press: 0.35, rowing_landmine: 0.6,
  elev_front_disque: 0.13, russian_twist: 0.1, mollets_smith: 1.2, curl_pupitre: 0.36
};
const LOWER = ['quadris', 'fessiers', 'ischios', 'mollets', 'lombaires'];
const LEVEL_F = { debutant: 0.6, intermediaire: 1, avance: 1.3 };

export function estimate1RM(ex, profile) {
  // Ratios donnés pour le matériel habituel : ajustés quand la charge se répartit autrement.
  const split = ex.id === 'curl_pupitre' && perDumbbell(ex) ? 0.5 : ex.id === 'farmer' && gearOf(ex).join() === 'trap_bar' ? 2 : 1;
  const r = RATIO[ex.id] * split;
  const bw = Number(profile.poids) || 0;
  if (!r || !bw) return 0;
  const lower = LOWER.includes(ex.m);
  const sex = profile.sexe === 'f' ? (lower ? 0.72 : 0.58) : profile.sexe === 'h' ? 1 : (lower ? 0.86 : 0.79);
  const age = Number(profile.age) || 30;
  const ageF = age < 18 ? 0.8 : age >= 65 ? 0.75 : age >= 55 ? 0.85 : age >= 45 ? 0.93 : 1;
  const prudent = (profile.sante || []).some(Boolean) ? 0.8 : 1;
  return bw * r * (LEVEL_F[profile.niveau] || 0.6) * sex * ageF * prudent;
}

// Exercice au choix barre ou haltères (pupitre) : la barre d'abord si l'utilisateur en a une.
const withBar = (ex) => gearOf(ex).some((g) => ['barre', 'barre_ez'].includes(g));
// Se fait-il vraiment avec des haltères ? Sinon (kettlebell, barre…), on ne parle pas d'haltère.
const withDb = (ex) => gearOf(ex).includes('halteres') && !withBar(ex);
// Exercices où l'on ne tient qu'UN haltère (la charge indiquée est celle de cet haltère).
const ONE_DB = ['ext_nuque', 'squat_goblet', 'hip_thrust_halt', 'rowing_haltere', 'pullover', 'kickback', 'russian_twist'];
export const oneDumbbell = (ex) => withDb(ex) && ONE_DB.includes(ex.id);
// Exercices à DEUX haltères : la charge indiquée est celle de chaque haltère.
export const perDumbbell = (ex) => withDb(ex) && !ONE_DB.includes(ex.id);
// Précision de charge : « par haltère » (et le total) ou « un seul haltère ».
export const dbNote = (ex, kg) => (perDumbbell(ex) && kg > 0 ? ` (2 haltères de ${fmtKg(kg)} kg = ${fmtKg(kg * 2)} kg au total)` : '');

// Arrondi à ce qui existe vraiment : disques de 1,25 kg, haltères de 2 en 2, plaques de machine de 5 kg…
export function roundLoad(ex, kg) {
  const g = gearOf(ex);
  const has = (id) => g.includes(id);
  let step = 2.5, min = 2.5;
  if (has('landmine')) { step = 2.5; min = 5; }
  else if (has('gilet_leste')) { step = 2.5; min = 2.5; }
  else if (has('disque') && !has('halteres')) { step = 5; min = 5; }
  else if (has('smith')) { step = 2.5; min = 10; }
  else if (has('trap_bar') && !has('halteres')) { step = 2.5; min = 20; }
  else if (has('barre')) { step = 2.5; min = ['curl_barre', 'barre_front'].includes(ex.id) ? 10 : 20; }
  else if (has('barre_ez')) { step = 2.5; min = 10; }
  else if (has('presse')) { step = 5; min = 20; }
  else if (has('machines') || has('leg_ext_curl') || has('butterfly')) { step = has('machines') ? 5 : 2.5; min = has('machines') ? 5 : 2.5; }
  else if (has('poulie')) { step = 2.5; min = 2.5; }
  else if (has('halteres')) { step = 2; min = 2; }
  else if (has('kettlebell')) { step = 4; min = 8; }
  // Barre chargée de disques : on ne propose que ce que les disques de l'utilisateur permettent.
  const bar = platesBar(ex);
  if (bar !== null && kg > 0) return nearest(reachable(bar), kg);
  return Math.max(min, Math.round(kg / step) * step);
}

// Poids de la barre quand l'exercice se charge avec des disques de chaque côté, sinon null.
function platesBar(ex) {
  if (!hasPlates()) return null;
  const g = gearOf(ex);
  if (g.includes('halteres') && !g.includes('barre') && !g.includes('barre_ez')) return null;
  if (g.includes('landmine')) return 5;
  if (g.includes('smith')) return 10;
  if (g.includes('trap_bar') && !g.includes('halteres')) return 20;
  if (g.includes('barre')) return ['curl_barre', 'barre_front'].includes(ex.id) ? 10 : 20;
  if (g.includes('barre_ez')) return 10;
  return null;
}

// Charge suivante ou précédente réalisable (boutons + et −, progression).
export function stepLoad(ex, kg, dir, step = increment(ex)) {
  const bar = platesBar(ex);
  if (bar !== null && kg > 0) return stepOn(reachable(bar), kg, dir);
  if (bar !== null && dir > 0) return reachable(bar)[0];
  return roundLoad(ex, kg + dir * step);
}



// Charge de travail pour un nombre de répétitions en gardant « rir » en réserve (Epley inversée).
// Première fois sur un exercice : on démarre à 75 % de l'estimation, la progression fait le reste.
const FIRST_TIME = 0.75;
const daysSince = (d) => Math.floor((Date.now() - new Date(d + 'T12:00:00').getTime()) / 864e5);
const workLoad = (oneRm, reps, rir) => oneRm / (1 + (reps + rir) / 30);

export function prescribe(item, log, { profile, rir: sessionRir = 2, deload = false }) {
  const ex = EXERCISE[item.id];
  const rir = item.rir ?? sessionRir;
  const loaded = hasLoad(ex);
  const last = lastPerf(log, item.id);
  const lastHasKg = last && last.sets.some((x) => x.kg > 0);
  const mid = Math.round(item.min + (item.max - item.min) / 3);
  const unitWord = item.unit === 'sec' ? 's' : 'rép.';
  const out = { kg: '', reps: mid, text: '', up: false, warmup: [], source: 'estimate', step: loaded ? increment(ex) : 0 };

  if (loaded && lastHasKg) {
    const top = Math.max(...last.sets.map((x) => x.kg || 0));
    const atTop = last.sets.filter((x) => x.kg === top);
    const minReps = Math.min(...atTop.map((x) => x.reps));
    out.source = 'history';
    if (deload) {
      out.kg = roundLoad(ex, top * 0.9); out.reps = item.min;
      out.text = 'Semaine légère : charge un peu réduite, garde de la marge.';
    } else if (daysSince(last.date) >= 21) {
      // Reprise après une pause : on repart plus léger, puis la charge remonte séance après séance.
      const days = daysSince(last.date);
      const f = days >= 42 ? 0.8 : 0.9;
      out.kg = roundLoad(ex, top * f); out.reps = item.min;
      out.text = `Reprise après ${Math.round(days / 7)} semaines sans cet exercice : on repart un peu plus léger (${fmtKg(out.kg)} kg), puis la charge remonte séance après séance.`;
    } else {
      const hist = entriesFor(log, item.id);
      const prev = hist.length > 1 ? hist[hist.length - 2] : null;
      const prevMin = prev && prev.sets.some((x) => x.kg === top) ? Math.min(...prev.sets.filter((x) => x.kg === top).map((x) => x.reps)) : Infinity;
      const next = stepLoad(ex, top, 1);
      // Saut de charge de plus de 10 % (haltères légers, machines…) : on gagne d'abord 2 répétitions de plus.
      const bigJump = top > 0 && (next - top) / top > 0.1;
      const ceiling = item.max + (bigJump && item.unit === 'reps' ? 2 : 0);
      if (item.unit === 'reps' && minReps < item.min && prevMin < item.min) {
        // Deux séances de suite sous la fourchette : on redescend pour repartir propre.
        let down = roundLoad(ex, top * 0.92);
        if (down >= top) down = stepLoad(ex, top, -1);
        out.kg = Math.max(0, down); out.reps = item.min;
        out.text = `Deux séances sous ${item.min} ${unitWord} à ${fmtKg(top)} kg : on redescend à ${fmtKg(out.kg)} kg pour repartir sur de bonnes bases.`;
      } else if (atTop.length >= item.sets && minReps >= ceiling && last.feel !== 'dur') {
        out.kg = next; out.reps = item.min; out.up = true;
        out.text = `Tu as fait ${minReps} ${unitWord} partout la dernière fois : on monte à ${fmtKg(out.kg)} kg et on repart à ${item.min} ${unitWord}`;
      } else if (atTop.length >= item.sets && minReps >= ceiling) {
        out.kg = top; out.reps = item.max;
        out.text = 'Tu as trouvé la dernière séance dure : on garde la même charge pour bien la maîtriser avant de monter.';
      } else {
        const gain = last.feel === 'facile' ? 2 : 1;
        out.kg = top; out.reps = Math.min(ceiling, Math.max(item.min, minReps + gain));
        if (out.reps > minReps) out.last = minReps;
        out.text = minReps >= item.max && bigJump
          ? `Le prochain saut (${fmtKg(next)} kg) est gros : gagne d'abord des répétitions, jusqu'à ${ceiling}.`
          : `Même charge que la dernière fois. Dès que tu fais ${ceiling} ${unitWord} à toutes les séries, la charge monte.`;
      }
    }
  } else if (loaded) {
    const oneRm = estimate1RM(ex, profile);
    out.reps = mid;
    if (oneRm) {
      // Première fois : une répétition de marge en plus, par sécurité.
      out.kg = roundLoad(ex, workLoad(oneRm, out.reps, rir + 1) * FIRST_TIME * (deload ? 0.9 : 1));
      out.text = `Départ prudent, estimé d'après ton profil : la charge montera séance après séance. Si tu dépasses ${out.reps + 3} ${unitWord} sans forcer, la série suivante monte toute seule.`;
    } else {
      out.text = `Choisis une charge qui te permet ${out.reps} ${unitWord} en gardant ${rir} en réserve.`;
    }
  } else {
    if (last) {
      const minReps = Math.min(...last.sets.map((x) => x.reps));
      out.source = 'history';
      if (last.sets.length >= item.sets && minReps >= item.max && !deload) {
        out.reps = item.max; out.up = true;
        out.text = item.unit === 'sec' ? 'Objectif atteint : tiens 5 s de plus, ou passe à une variante plus dure (bouton Remplacer).' : 'Objectif atteint : passe à une variante plus dure (bouton Remplacer) ou ralentis la descente.';
        if (item.unit === 'sec') out.reps = item.max + 5;
      } else {
        out.reps = deload ? item.min : Math.min(item.max, Math.max(item.min, minReps + (item.unit === 'sec' ? 5 : 1)));
        if (!deload && out.reps > minReps) out.last = minReps;
        out.text = deload ? 'Semaine légère : sans forcer.' : `Gagne un peu à chaque séance, jusqu'à ${item.max} ${unitWord} à toutes les séries.`;
      }
    } else {
      out.text = gearOf(ex).includes('elastiques')
        ? `Choisis un élastique qui te permet ${out.reps} ${unitWord} en gardant ${rir} en réserve.`
        : `Vise ${out.reps} ${unitWord}. Si c'est trop facile, ralentis la descente.`;
    }
  }

  // Plafond du matériel : charge max des haltères, de la kettlebell, de la poulie ou des machines.
  const cap = gearCap(ex, profile);
  if (cap && out.kg !== '' && out.kg > cap) {
    out.kg = cap;
    out.reps = item.max;
    delete out.last;
    out.text = `Ton matériel (${CAP_LABEL[gearOf(ex).find((id) => CAP_LABEL[id])] || 'matériel'}) va jusqu'à ${fmtKg(cap)} kg : vise le haut de la fourchette, ralentis la descente (3 s) et marque une pause en bas.`;
    out.capped = true;
  }
  // Réglages choisis par l'utilisateur dans ses séances : ils priment sur la suggestion.
  if (item.reps) { out.reps = item.reps; out.fixed = true; delete out.last; }
  if (loaded && item.kg) out.kg = item.kg;
  if (item.reps || (loaded && item.kg)) { out.text = 'Réglage choisi dans ta séance.'; out.up = false; out.capped = false; }
  out.warmup = warmupFor(item, out.kg);
  return out;
}

// Matériel à pile ou à plaques : champ du profil qui donne sa charge maximale.
const STACK_FIELD = { poulie: 'poulieMax', machines: 'machinesMax', presse: 'presseMax', leg_ext_curl: 'legMax', butterfly: 'butterflyMax' };

export function gearCap(ex, profile) {
  const g = gearOf(ex);
  if (withBar(ex)) return 0; // barre : pas de plafond déclaré
  const h = Number(profile.halteresMax) || 0;
  const k = Number(profile.kettlebellMax) || 0;
  if (g.includes('halteres') && g.includes('kettlebell')) return h && k ? Math.max(h, k) : 0;
  if (g.includes('halteres')) return h;
  if (g.includes('kettlebell')) return k;
  // Poulie, machines, presse… : si plusieurs matériels sont possibles, on prend le plus généreux ; un seul inconnu = pas de plafond.
  const caps = g.filter((id) => STACK_FIELD[id]).map((id) => Number(profile[STACK_FIELD[id]]) || 0);
  return caps.length && caps.every(Boolean) ? Math.max(...caps) : 0;
}

const CAP_LABEL = { halteres: 'haltères', kettlebell: 'kettlebells', poulie: 'poulies', machines: 'machines', presse: 'presse', leg_ext_curl: 'machines', butterfly: 'butterfly' };

// Séries d'échauffement pour les gros mouvements chargés.
export function warmupFor(item, kg) {
  const ex = EXERCISE[item.id];
  if (!hasLoad(ex) || ex.t !== 'c' || !kg || item.noWarmup) return [];
  const plan = item.unit === 'reps' && item.min <= 6 ? [[0.5, 8], [0.7, 4], [0.85, 2]] : [[0.5, 10], [0.75, 5]];
  return plan.map(([f, r]) => ({ kg: roundLoad(ex, kg * f), reps: r })).filter((w, i, a) => w.kg < kg && (!i || w.kg > a[i - 1].kg));
}

export function formatSets(sets, loaded, unit, ex) {
  if (!sets?.length) return '';
  const u = ex && perDumbbell(ex) ? ' par haltère' : '';
  const r = (s) => `${s.reps}${unit === 'sec' ? ' s' : ''}`;
  if (!loaded || !sets.some((s) => s.kg > 0)) return sets.map(r).join(' · ');
  const same = sets.every((s) => s.kg === sets[0].kg);
  return same ? `${fmtKg(sets[0].kg)} kg${u} × ${sets.map(r).join(' · ')}` : `${sets.map((s) => `${fmtKg(s.kg)}×${r(s)}`).join(' · ')}${u ? ' (kg par haltère)' : ''}`;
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
      if (!map[e.id] || s > map[e.id].score) map[e.id] = { id: e.id, name: ex.name, score: s, top: e.sets.reduce((a, b) => (e1rm(b.kg, b.reps) > e1rm(a.kg, a.reps) ? b : a)), date: l.date, loaded: usesKg(ex, e.sets), unit: e.unit };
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

// Signes de fatigue sur les 14 derniers jours : exercices dont les 2 dernières séances
// sont sous le meilleur niveau d'avant (de 3 % ou plus), ou 2 séances de suite jugées dures.
export function fatigue(log, now = new Date()) {
  const since = new Date(now.getTime() - 14 * 864e5).toISOString().slice(0, 10);
  const recent = log.filter((l) => Array.isArray(l.exercises) && l.date >= since);
  const ids = [...new Set(recent.flatMap((l) => l.exercises.map((e) => e.id)))];
  const dropping = [];
  for (const id of ids) {
    const ex = EXERCISE[id];
    if (!ex) continue;
    const list = entriesFor(log, id);
    if (list.length < 4) continue;
    const scores = list.map((e) => score(ex, e.sets));
    const [a, b] = scores.slice(-2);
    const best = Math.max(...scores.slice(0, -2));
    if (best > 0 && a < best * 0.97 && b < best * 0.97 && list[list.length - 1].date >= since) dropping.push(id);
  }
  const feels = log.filter((l) => Array.isArray(l.exercises)).slice(-2).map((l) => l.feel);
  const hard = feels.length === 2 && feels.every((f) => f === 'dur');
  const tired = hard || (dropping.length >= 2 && dropping.length >= ids.length * 0.3);
  return { tired, dropping, hard };
}
