// Moteur de programme : règles déterministes, pas d'IA.
// Même profil en entrée = même programme en sortie.

import { MUSCLES, MUSCLE, GOAL, LEVEL, ZONES, BALANCE, EQUIPMENT } from './data.js';
import { EXERCISES, EXERCISE, BAND_TWIN } from './exercises.js';
import { hasLoad } from './progress.js';

const ALL = MUSCLES.map((m) => m.id);
const BIG = ['quadris', 'fessiers', 'ischios', 'pecs', 'dos', 'epaules'];
const CORE = ['abdos', 'lombaires'];

const TEMPLATES = {
  F: { name: 'Full body', muscles: ALL },
  H: { name: 'Haut du corps', muscles: ['pecs', 'dos', 'epaules', 'biceps', 'triceps', 'avantbras'] },
  B: { name: 'Bas du corps', muscles: ['quadris', 'fessiers', 'ischios', 'mollets', 'abdos', 'lombaires'] },
  PU: { name: 'Push', muscles: ['pecs', 'epaules', 'triceps', 'abdos'] },
  PL: { name: 'Pull', muscles: ['dos', 'biceps', 'avantbras', 'lombaires'] },
  L: { name: 'Legs', muscles: ['quadris', 'fessiers', 'ischios', 'mollets', 'abdos'] }
};
const SPLITS = {
  1: { label: 'Full body', seq: ['F'] },
  2: { label: 'Full body ×2', seq: ['F', 'F'] },
  3: { label: 'Full body ×3', seq: ['F', 'F', 'F'] },
  4: { label: 'Haut / Bas ×2', seq: ['H', 'B', 'H', 'B'] },
  5: { label: 'Haut / Bas + Push / Pull / Legs', seq: ['H', 'B', 'PU', 'PL', 'L'] },
  6: { label: 'Push / Pull / Legs ×2', seq: ['PU', 'PL', 'L', 'PU', 'PL', 'L'] }
};

const REPS = {
  force: { c: [4, 6], i: [8, 12] },
  muscle: { c: [6, 10], i: [10, 15] },
  seche: { c: [8, 12], i: [12, 15] },
  forme: { c: [10, 12], i: [12, 15] },
  sante: { c: [10, 15], i: [12, 15] }
};
// Repos entre les séries (s). Trop court, on perd des répétitions donc du travail utile.
const REST = {
  force: { c: 210, i: 90 },
  muscle: { c: 150, i: 75 },
  seche: { c: 105, i: 60 },
  forme: { c: 90, i: 60 },
  sante: { c: 75, i: 45 }
};
// Ordre des gros mouvements dans une séance.
const SEQUENCE = ['quadris', 'pecs', 'dos', 'ischios', 'epaules', 'fessiers', 'triceps', 'biceps', 'mollets', 'avantbras', 'abdos', 'lombaires'];
const GOAL_VOLUME = { force: 0.85, muscle: 1, seche: 0.9, forme: 0.75, sante: 0.65 };
const LEVEL_BASE = { debutant: 10, intermediaire: 13, avance: 16 };
const LEVEL_DIFF = { debutant: 1, intermediaire: 2, avance: 3 };
const LEVEL_RIR = { debutant: 3, intermediaire: 2, avance: 1 };

export const BLOCK_WEEKS = 6;
// Ischios et fessiers : un composé puis une isolation (leg curl, abduction) ; épaules : un développé puis élévations.
const SEQ = { ischios: 'cic', fessiers: 'cic', epaules: 'cii' };
const WORK_SEC = 35;
const SWITCH_SEC = 15; // passage d'un exercice à l'autre dans un superset
// Force : les grands mouvements à la barre passent devant leurs variantes.
const FORCE_FIRST = ['sdt', 'dm_barre', 'tractions_lestees'];
// Exercices au poids du corps qui restent durs : ils gardent leur place en force.
const HARD_BW = ['tractions', 'tractions_lestees', 'dips', 'dips_anneaux', 'dips_triceps'];

// Ce que l'utilisateur sait faire au poids du corps (réponses facultatives du questionnaire).
function capacityBlocks(p) {
  const out = new Set();
  const n = (v) => (v === '' || v == null ? null : Number(v));
  const t = n(p.tractionsMax), po = n(p.pompesMax), di = n(p.dipsMax);
  if (t !== null) {
    if (t < 5) out.add('tractions');
    if (t < 10) out.add('tractions_lestees');
  }
  if (po !== null) {
    if (po < 8) ['pompes', 'pompes_poignees', 'pompes_trx', 'pompes_serrees', 'pike_pushup', 'bosu_pompes'].forEach((id) => out.add(id));
    if (po < 20) out.add('pompes_lestees');
  }
  if (di !== null) {
    if (di < 5) ['dips', 'dips_triceps'].forEach((id) => out.add(id));
    if (di < 10) out.add('dips_anneaux');
  }
  return out;
}
const WARMUP_MIN = 8;

// ---------- Contexte dérivé du profil ----------

// Questionnaire santé : un « oui » cœur, tension, malaise, maladie ou traitement = mode prudent strict.
// Un « oui » seulement sur les os, articulations ou muscles (question 6) = prudence articulaire.
export function healthMode(p) {
  const a = p.sante || [];
  if (a.some((v, i) => v === true && i !== 5)) return 'prudent';
  return a[5] === true ? 'articulations' : '';
}

export function context(p) {
  const mode = healthMode(p);
  const prudent = mode === 'prudent';
  const joints = mode === 'articulations';
  const age = Number(p.age) || 30;
  let maxDiff = LEVEL_DIFF[p.niveau] || 1;
  if (prudent) maxDiff = 1;
  // Plus de 65 ans en bonne santé : des charges réelles restent recommandées, on limite seulement la technicité.
  else if (age >= 65 || age < 18 || joints) maxDiff = Math.min(maxDiff, 2);
  let rir = LEVEL_RIR[p.niveau] ?? 2;
  if (prudent || age < 18) rir = 3;
  else if (age >= 65 || joints) rir = Math.max(rir, 2);
  return {
    p, age, prudent, joints, maxDiff, rir,
    gear: gearSet(p),
    zones: new Set(p.zones || []),
    exclus: new Set(p.exclus || []),
    blocked: capacityBlocks(p),
    goal: GOAL[p.objectif] ? p.objectif : 'muscle',
    level: LEVEL[p.niveau] ? p.niveau : 'debutant'
  };
}

// Matériel de l'utilisateur. Une poulie limitée au tirage vertical (banc multifonction) ne compte que pour cet exercice.
export function gearSet(p) {
  const gear = new Set(p.materiel || []);
  if (p.poulieType === 'tirage' && gear.delete('poulie')) gear.add('poulie_tirage');
  return gear;
}

export function hasGear(ex, gear) {
  return ex.eq.every((req) => req.split('|').some((g) => gear.has(g) || (g === 'poulie' && ex.id === 'tirage_vertical' && gear.has('poulie_tirage'))));
}

function blockedByZone(ex, zones) {
  return ex.no.some((z) => zones.has(z));
}

// Exercices possibles pour un muscle, classés du plus pertinent au moins pertinent.
export function candidates(muscle, ctx, { allowHarder = true, keepEasier = false } = {}) {
  let base = EXERCISES.filter((e) => e.m === muscle && hasGear(e, ctx.gear) && !blockedByZone(e, ctx.zones) && !ctx.exclus.has(e.id));
  // Trop dur pour l'instant d'après tes réponses (tractions, pompes, dips) : écarté du programme, toujours au choix au remplacement.
  if (!keepEasier) base = base.filter((e) => !ctx.blocked?.has(e.id));
  // Pour construire le programme, on garde la version difficile et on écarte sa version facile ; au remplacement, l'utilisateur peut choisir la facile.
  if (ctx.level !== 'debutant' && !ctx.prudent && !keepEasier) {
    const ids = new Set(base.filter((e) => e.d <= ctx.maxDiff).map((e) => e.id));
    base = base.filter((e) => !(e.r && ids.has(e.r)));
  }
  // Les variantes de dépannage (sans matériel) passent après celles qui utilisent le matériel.
  // Composés : les fondamentaux d'abord. Isolation : le matériel dédié d'abord, puis les classiques.
  const force = ctx.goal === 'force';
  const weak = (e) => (force && e.t === 'c' && !hasLoad(e) && !HARD_BW.includes(e.id) ? 1 : 0);
  const pr = (e) => (force && FORCE_FIRST.includes(e.id) ? -1 : e.pr);
  const order = (list) => [...list].sort((a, b) => (a.fb - b.fb)
    || (weak(a) - weak(b))
    || (a.t === 'i' && b.t === 'i' ? b.boost - a.boost : 0)
    || (pr(a) - pr(b))
    || (ctx.level === 'debutant' || ctx.prudent ? a.d - b.d : 0));
  const ok = order(base.filter((e) => e.d <= ctx.maxDiff));
  if (ok.length || !allowHarder) return ok;
  // Aucun exercice au bon niveau : on accepte le palier au-dessus (jamais au-delà pour un profil prudent).
  if (ctx.prudent) return [];
  return order(base.filter((e) => e.d <= ctx.maxDiff + 1));
}

// ---------- Volume hebdomadaire ----------

function weeklySets(ctx) {
  const p = ctx.p;
  const base = LEVEL_BASE[ctx.level];
  const pick = p.musclesMode === 'pick';
  const lv = (id) => (pick ? (p.muscles?.[id] || 0) : Math.max(p.muscles?.[id] || 0, id === 'avantbras' ? 0 : 1));
  let factor = GOAL_VOLUME[ctx.goal];
  if (ctx.age >= 60) factor *= 0.85;
  if (ctx.prudent) factor *= 0.8;
  else if (ctx.joints) factor *= 0.9;
  const out = {};
  for (const id of ALL) {
    const level = lv(id);
    if (!level) { out[id] = 0; continue; }
    let share;
    if (BIG.includes(id)) share = 1;
    else if (id === 'biceps' || id === 'triceps') share = pick ? 0.8 : 0.7;
    else if (id === 'mollets' || id === 'abdos') share = pick ? 0.7 : 0.6;
    else if (id === 'lombaires') share = pick ? 0.6 : 0.4;
    else share = 0.5; // avant-bras
    let sets = base * share * factor;
    if (level === 2) sets *= 1.3;
    out[id] = Math.max(3, Math.round(sets));
  }
  return out;
}

// Séries hebdomadaires conseillées par muscle (avant les limites de matériel).
export function targetSets(profile) {
  return weeklySets(context(profile));
}

// ---------- Construction ----------

export function generate(profile) {
  const ctx = context(profile);
  const p = profile;
  const days = [...(p.jours || [])].sort((a, b) => a - b);
  const n = Math.min(6, Math.max(1, days.length || 3));
  const pick = p.musclesMode === 'pick';
  const split = pick ? { label: n > 1 ? `Séances ciblées ×${n}` : 'Séance ciblée', seq: Array(n).fill('F') } : SPLITS[n];
  const volume = weeklySets(ctx);
  const warnings = [];

  // Muscles impossibles à travailler avec ce matériel / ces zones.
  for (const id of ALL) {
    if (volume[id] && !candidates(id, ctx).length) {
      if (pick || BIG.includes(id)) warnings.push({ kind: 'gear', text: `${MUSCLE[id].label} : aucun exercice possible avec ton matériel et tes zones sensibles.` });
      volume[id] = 0;
    }
  }

  // Séances et répartition des séries.
  const counters = {};
  const sessions = split.seq.map((key, i) => {
    counters[key] = (counters[key] || 0) + 1;
    return { key, idx: i, letter: String.fromCharCode(64 + counters[key]), plan: {} };
  });
  const sameKeyCount = (k) => split.seq.filter((x) => x === k).length;

  for (const id of ALL) {
    const total = volume[id];
    if (!total) continue;
    const hosts = sessions.filter((s) => TEMPLATES[s.key].muscles.includes(id));
    if (!hosts.length) continue;
    let f = Math.min(hosts.length, BIG.includes(id) ? 3 : 2);
    while (f > 1 && total / f < 2) f--;
    const chosen = bestHosts(hosts, f, days, (s) => Object.values(s.plan).reduce((a, b) => a + b, 0));
    chosen.forEach((s, k) => {
      s.plan[id] = Math.floor(total / f) + (k < total % f ? 1 : 0);
    });
  }

  // Capacité de chaque séance selon la durée choisie : réduction proportionnelle.
  const duree = Number(p.duree) || 60;
  const planned = sessions.reduce((t, s) => t + Object.values(s.plan).reduce((a, b) => a + b, 0), 0);
  let trimmed = 0;
  for (const s of sessions) trimmed += fitPlan(s, duree, ctx);

  const live = sessions.filter((s) => Object.keys(s.plan).length);
  const dropped = sessions.length - live.length;

  // Sélection des exercices.
  const occurrence = {};
  const seenIds = new Set(); // mode varié : exercices déjà placés dans une autre séance de la semaine
  const built = live.map((s, i) => {
    const used = new Set();
    const sessionPatterns = new Set();
    const items = [];
    const muscles = Object.keys(s.plan).sort((a, b) => rank(a, p) - rank(b, p));
    for (const m of muscles) {
      const sets = s.plan[m];
      occurrence[m] = (occurrence[m] ?? -1) + 1;
      // Débutant : mêmes exercices d'une séance à l'autre pour apprendre et progresser.
      // Force : mêmes grands mouvements d'une séance à l'autre, pour progresser dessus.
      const r = !p.variete && (ctx.level === 'debutant' || ctx.prudent || ctx.goal === 'force') ? 0 : occurrence[m];
      // Lombaires : déjà travaillées par la charnière de hanche (soulevé de terre…), sauf débutant, prudent ou santé.
      if (m === 'lombaires' && sessionPatterns.has('charniere') && ctx.level !== 'debutant' && !ctx.prudent && ctx.goal !== 'sante') continue;
      const pool = candidates(m, ctx);
      const all = pool.filter((e) => !used.has(e.id));
      // Les variantes de dépannage ne servent que s'il n'y a rien de mieux.
      const list = all.some((e) => !e.fb) ? all.filter((e) => !e.fb) : all;
      if (!list.length) continue;
      // Au moins 3 séries par exercice : mieux vaut moins d'exercices bien dosés.
      const k = Math.min(list.length, 3, Math.max(1, Math.ceil(sets / 4)));
      const compounds = list.filter((e) => e.t === 'c');
      let isos = list.filter((e) => e.t === 'i');
      // Épaules : une séance sur deux, l'isolation vise l'arrière de l'épaule (face pull, oiseau).
      if (m === 'epaules' && occurrence[m] % 2 === 1 && isos.some((e) => e.p === 'arriere')) isos = isos.filter((e) => e.p === 'arriere');
      const picks = [];
      // Un schéma de mouvement différent de ceux déjà choisis, si possible.
      const fresh = (pool) => pool.filter((e) => !picks.includes(e) && !picks.some((x) => x.p === e.p));
      // Évite aussi un schéma déjà présent dans la séance (ex. deux charnières de hanche).
      const freshS = (pool) => fresh(pool).filter((e) => !sessionPatterns.has(e.p));
      const take = (pool, rr = r, keep = false) => {
        const from = [freshS(pool), fresh(pool), freshS(list), fresh(list), pool.filter((e) => !picks.includes(e))].find((x) => x.length);
        if (!from) return false;
        // Mode varié : on préfère un exercice pas encore fait dans une autre séance de la semaine.
        const fresher = p.variete && !keep ? from.filter((x) => !seenIds.has(x.id)) : [];
        const src = fresher.length ? fresher : from;
        picks.push(src[rr % src.length]);
        return true;
      };
      // Gros muscles : on commence par un polyarticulaire, puis on varie.
      const seq = SEQ[m] === 'cic' ? [compounds, isos, compounds] : SEQ[m] === 'cii' ? [compounds, isos, isos] : BIG.includes(m) ? [compounds, compounds, isos] : [isos, isos, compounds];
      for (let j = 0; j < k; j++) {
        // Force : le grand mouvement (1er choix) reste le même pour progresser dessus, même en mode varié.
        const keep = ctx.goal === 'force' && j === 0;
        const rr = keep ? 0 : r;
        if (!(take(seq[j], rr, keep) || take(isos, rr, keep) || take(compounds, rr, keep))) break;
      }
      // Remplacements de l'utilisateur : le préféré prend exactement la place de l'original.
      const chosen = withPrefs(picks, candidates(m, ctx, { keepEasier: true }), used, p.remplacements);
      let rest = sets;
      chosen.forEach((ex, j) => {
        if (!ex) return;
        const s2 = j === chosen.length - 1 ? rest : Math.ceil(rest / (chosen.length - j));
        rest -= s2;
        used.add(ex.id);
        seenIds.add(ex.id);
        sessionPatterns.add(ex.p);
        const secondary = j > 0 && chosen.slice(0, j).some((x) => x && x.t === 'c');
        items.push(prescription(ex, Math.min(5, s2), m, ctx, { secondary }));
      });
    }
    items.sort((a, b) => order(a, p) - order(b, p));
    const name = s.key === 'F' && pick ? `Séance ${String.fromCharCode(65 + i)}` : TEMPLATES[s.key].name + (sameKeyCount(s.key) > 1 ? ` ${s.letter}` : '');
    return { id: `s${i}`, key: s.key, name, day: days[i] ?? i, focus: muscles, exercises: items };
  });

  // Ajustement fin de la durée.
  // Nombre de séances où chaque muscle apparaît : on coupe d'abord ce qui revient ailleurs dans la semaine.
  const presence = {};
  built.forEach((s) => new Set(s.exercises.map((e) => e.muscle)).forEach((m) => { presence[m] = (presence[m] || 0) + 1; }));
  for (const s of built) makeSupersets(s, duree, ctx);
  for (const s of built) { trimmed += fitDuration(s, duree, p, presence); unpairLonely(s); }
  built.forEach((s) => {
    s.minutes = estimate(s);
    // Séries de montée en charge : seulement sur le premier composé de chaque muscle, le suivant est déjà chaud.
    const warm = new Set();
    for (const e of s.exercises) {
      if (EXERCISE[e.id].t !== 'c') continue;
      if (warm.has(e.muscle)) e.noWarmup = true;
      warm.add(e.muscle);
    }
  });

  const totalSets = {};
  built.forEach((s) => s.exercises.forEach((e) => { totalSets[e.muscle] = (totalSets[e.muscle] || 0) + e.sets; }));

  return {
    version: 1,
    createdAt: new Date().toISOString(),
    split: split.label,
    sessions: built,
    weeklySets: totalSets,
    rir: ctx.rir,
    prudent: ctx.prudent,
    reasons: reasons(ctx, split, built, planned ? trimmed / planned : 0, dropped, n),
    warnings: warnings.concat(balanceWarnings(p), consecutiveWarning(built, split))
  };
}

// Remplacements choisis par l'utilisateur : l'exercice préféré prend la place de l'original,
// quel que soit son type, tant qu'il reste faisable (matériel, zones sensibles, niveau).
export function applyPrefs(list, prefs = {}) {
  if (!prefs || !Object.keys(prefs).length) return list;
  const ids = new Set(list.map((e) => e.id));
  const out = [];
  const seen = new Set();
  for (const e of list) {
    const id = preferred(e.id, ids, prefs);
    if (!seen.has(id)) { seen.add(id); out.push(EXERCISE[id]); }
  }
  return out;
}

function preferred(id, ids, prefs) {
  let cur = id;
  for (let k = 0; k < 6 && prefs[cur] && ids.has(prefs[cur]) && prefs[cur] !== cur; k++) cur = prefs[cur];
  return cur;
}

// Substitue les préférences dans une sélection, sans doublon dans la séance.
function withPrefs(picks, pool, used, prefs = {}) {
  if (!prefs || !Object.keys(prefs).length) return picks;
  const ids = new Set(pool.map((e) => e.id));
  const taken = new Set(used);
  const out = picks.map((e) => {
    const id = preferred(e.id, ids, prefs);
    if (taken.has(id)) return null;
    taken.add(id);
    return EXERCISE[id];
  });
  // Le préféré est déjà dans la séance : un autre exercice prend la place, jamais un exercice écarté.
  return out.map((e) => {
    if (e) return e;
    const other = pool.find((x) => !taken.has(x.id) && preferred(x.id, ids, prefs) === x.id);
    if (other) taken.add(other.id);
    return other || null;
  });
}

function rank(m, p) {
  const prio = (p.muscles?.[m] || 0) === 2 ? 0 : 1;
  const size = BIG.includes(m) ? 0 : CORE.includes(m) ? 2 : 1;
  return size * 100 + prio * 50 + SEQUENCE.indexOf(m);
}

function order(item, p) {
  const ex = EXERCISE[item.id];
  const prio = (p.muscles?.[item.muscle] || 0) === 2 ? 0 : 1;
  const core = CORE.includes(item.muscle) ? 1 : 0;
  const type = ex.t === 'c' ? 0 : 1;
  return core * 1000 + type * 100 + prio * 50 + SEQUENCE.indexOf(item.muscle);
}

// Choisit les séances qui accueillent un muscle : charge équilibrée, jours non consécutifs.
function bestHosts(hosts, f, days, load) {
  let best = null;
  let bestScore = Infinity;
  const combo = (start, acc) => {
    if (acc.length === f) {
      const loads = hosts.map((h) => load(h) + (acc.includes(h) ? 4 : 0));
      let score = loads.reduce((t, l) => t + l * l, 0);
      const ds = acc.map((h) => days[h.idx] ?? h.idx * 2).sort((a, b) => a - b);
      for (let i = 1; i < ds.length; i++) if (ds[i] - ds[i - 1] <= 1) score += 400;
      if (ds.length > 1 && ds[0] + 7 - ds[ds.length - 1] <= 1) score += 400;
      if (score < bestScore) { bestScore = score; best = [...acc]; }
      return;
    }
    for (let i = start; i < hosts.length; i++) combo(i + 1, [...acc, hosts[i]]);
  };
  combo(0, []);
  return best || hosts.slice(0, f);
}

// Nombre de séries qu'une séance peut contenir dans la durée choisie.
function fitPlan(s, duree, ctx) {
  const muscles = Object.keys(s.plan);
  if (!muscles.length) return 0;
  const rest = REST[ctx.goal];
  // Hors force, les supersets font gagner une partie du repos.
  const perSet = (WORK_SEC + ((rest.c + rest.i) / 2) * (ctx.goal === 'force' ? 1 : 0.7)) / 60;
  const exCount = muscles.reduce((t, m) => t + (s.plan[m] <= 4 ? 1 : 2), 0);
  const capacity = Math.max(muscles.length * 2, Math.floor((duree - WARMUP_MIN - exCount) / perSet));
  const total = muscles.reduce((t, m) => t + s.plan[m], 0);
  if (total <= capacity) return 0;
  const prio = (m) => (ctx.p.muscles?.[m] || 0) === 2;
  const weight = (m) => (prio(m) ? 1.25 : 1) * (BIG.includes(m) ? 1.15 : 0.8);
  const weighted = muscles.reduce((t, m) => t + s.plan[m] * weight(m), 0);
  const factor = capacity / weighted;
  let removed = 0;
  for (const m of muscles) {
    const next = Math.max(2, Math.min(s.plan[m], Math.round(s.plan[m] * weight(m) * factor)));
    removed += s.plan[m] - next;
    s.plan[m] = next;
  }
  return removed;
}

export function prescription(ex, sets, muscle, ctx, { secondary = false } = {}) {
  const type = ex.t;
  let [min, max] = REPS[ctx.goal][type];
  // Force : le 2e mouvement composé d'un muscle sert d'assistance, un peu moins lourd.
  if (ctx.goal === 'force' && type === 'c' && secondary) [min, max] = [6, 8];
  if (type === 'c') {
    if (ctx.prudent) [min, max] = [10, 15];
    else if (ctx.age < 18) min = Math.max(min, 8), max = Math.max(max, min + 4);
    else if (ctx.level === 'debutant' && ctx.goal === 'force') [min, max] = [6, 8];
  }
  // Élastique ou poids du corps facile : pas de séries de 4 à 6, la résistance ne le permet pas.
  if (ex.u !== 'sec' && !hasLoad(ex) && !HARD_BW.includes(ex.id)) {
    const elastic = ex.eq.some((r) => r.split('|').includes('elastiques'));
    if (elastic || ex.d === 1) [min, max] = [Math.max(min, 10), Math.max(max, 15)];
  }
  const own = EX_REPS[ex.id];
  if (own) [min, max] = own;
  if (ex.id === 'squat_goblet') [min, max] = [Math.max(min, 8), Math.max(max, 12)]; // limité par le poids de l'haltère
  if (ex.u === 'sec') {
    const t = { debutant: [20, 40], intermediaire: [30, 50], avance: [40, 60] }[ctx.level];
    [min, max] = ex.id === 'farmer' ? [30, 45] : t;
  }
  const rest = ctx.goal === 'force' && type === 'c' && secondary ? REST.force.c - 60 : REST[ctx.goal][type];
  // Marge d'effort par exercice : plus de marge sur les gros mouvements lourds, moins sur l'isolation.
  let rir = ctx.rir;
  if (ctx.rir < 3) {
    const heavy = type === 'c' && hasLoad(ex) && HEAVY.includes(ex.p);
    rir = heavy ? Math.max(ctx.rir, 2) : type === 'i' ? Math.max(0, ctx.rir - 1) : ctx.rir;
  }
  return { id: ex.id, muscle, sets: Math.max(1, sets), min, max, unit: ex.u, rest, rir };
}

export function estimate(s) {
  let work = 0;
  const seen = new Set();
  for (const e of s.exercises) {
    if (!e.ss) { work += e.sets * (WORK_SEC + e.rest); continue; }
    if (seen.has(e.ss)) continue;
    seen.add(e.ss);
    // Superset : on enchaîne les exercices, un seul repos par tour.
    const g = s.exercises.filter((x) => x.ss === e.ss);
    const rounds = Math.max(...g.map((x) => x.sets));
    work += g.reduce((t, x) => t + x.sets * WORK_SEC, 0) + rounds * (Math.max(...g.map((x) => x.rest)) + SWITCH_SEC * (g.length - 1));
  }
  return Math.round(WARMUP_MIN + work / 60 + s.exercises.length);
}

// Supersets : deux exercices de muscles opposés ou indépendants, enchaînés avec un seul repos.
// Seulement si la séance dépasse la durée choisie. Jamais sur les mouvements lourds en force,
// ni deux gros mouvements de jambes ensemble.
const PAIRS = [['biceps', 'triceps'], ['mollets', 'abdos'], ['pecs', 'dos'], ['epaules', 'abdos'], ['fessiers', 'abdos'], ['lombaires', 'abdos'], ['quadris', 'ischios'], ['epaules', 'dos'], ['mollets', 'lombaires'], ['epaules', 'mollets'], ['triceps', 'abdos'], ['biceps', 'mollets'], ['epaules', 'pecs']];
const LEG_HEAVY = ['squat', 'charniere', 'fente', 'thrust'];
// Exercices qui ont leur propre fourchette, quel que soit l'objectif.
const EX_REPS = {
  swing_kb: [10, 20], slam_ball: [8, 12], box_jump: [5, 8],
  face_pull: [12, 20], face_pull_elastique: [12, 20], oiseau: [12, 20], ytw: [10, 15],
  mollets_debout: [12, 20], mollets_halt: [10, 20], mollets_assis: [10, 20], mollets_presse: [10, 20], mollets_smith: [10, 20],
  crunch: [12, 20], crunch_swiss: [12, 20], ballon_crunch: [12, 20], russian_twist: [12, 20], dead_bug: [8, 12], bird_dog: [8, 12]
};
const HEAVY = ['squat', 'charniere', 'plat', 'incline', 'press', 'thrust'];

function makeSupersets(s, duree, ctx) {
  let n = 0;
  for (let guard = 0; guard < 12 && estimate(s) > duree; guard++) {
    const free = s.exercises.filter((e) => !e.ss);
    let best = null, bestScore = Infinity;
    PAIRS.forEach(([ma, mb], k) => {
      for (const a of free.filter((e) => e.muscle === ma)) {
        for (const b of free.filter((e) => e.muscle === mb)) {
          const ca = EXERCISE[a.id].t === 'c', cb = EXERCISE[b.id].t === 'c';
          if (ctx.goal === 'force' && (ca || cb)) continue;
          // Squat, charnière, fentes, hip thrust : trop exigeants pour être enchaînés.
          if ((ca && LEG_HEAVY.includes(EXERCISE[a.id].p)) || (cb && LEG_HEAVY.includes(EXERCISE[b.id].p))) continue;
          if (ma === 'epaules' && mb === 'pecs' && (ca || cb)) continue;
          const score = (ca ? 2 : 0) + (cb ? 2 : 0) + k * 0.05;
          if (score < bestScore) { bestScore = score; best = [a, b]; }
        }
      }
    });
    if (!best) break;
    const [a, b] = best;
    n++;
    for (const e of best) { e.restSolo = e.rest; e.ss = n; }
    // Le muscle se repose aussi pendant la série de l'autre exercice.
    const rest = Math.max(45, Math.round((Math.max(a.rest, b.rest) - WORK_SEC) / 15) * 15);
    a.rest = rest; b.rest = rest;
    s.exercises.splice(s.exercises.indexOf(b), 1);
    s.exercises.splice(s.exercises.indexOf(a) + 1, 0, b);
  }
}

// Un exercice resté seul après les coupes reprend un repos normal.
function unpairLonely(s) {
  for (const e of s.exercises) {
    if (e.ss && s.exercises.filter((x) => x.ss === e.ss).length < 2) { e.rest = e.restSolo ?? e.rest; delete e.ss; delete e.restSolo; }
  }
}

// Réduit le volume d'une séance trop longue : on coupe d'abord ce qui compte le moins
// (isolation des petits muscles), on garde 3 séries sur les composés des gros muscles,
// et les muscles prioritaires passent en dernier.
function fitDuration(s, duree, p, presence = {}) {
  let removed = 0;
  const prio = (e) => (p.muscles?.[e.muscle] || 0) === 2;
  const big = (e) => BIG.includes(e.muscle);
  const comp = (e) => EXERCISE[e.id].t === 'c';
  // Objectif santé : le gainage (abdos, lombaires) fait partie de l'essentiel.
  const core = (e) => p.objectif === 'sante' && CORE.includes(e.muscle);
  const value = (e) => (prio(e) ? 4 : 0) + (big(e) || core(e) ? 2 : 0) + (comp(e) ? 1 : 0);
  const start = new Map(s.exercises.map((e) => [e, e.sets]));
  const floor = (e) => Math.min(start.get(e), big(e) && comp(e) ? 3 : 2);
  const cheapest = (list) => [...list].sort((a, b) => value(a) - value(b) || b.sets - a.sets || order(b, p) - order(a, p))[0];
  const sameMuscle = (e) => s.exercises.some((x) => x !== e && x.muscle === e.muscle);
  for (let guard = 0; guard < 300 && estimate(s) > duree; guard++) {
    const above = s.exercises.filter((e) => e.sets > floor(e));
    if (above.length) { cheapest(above).sets--; removed++; continue; }
    // Tous au plancher : on retire un exercice en double d'un muscle, ou une isolation de petit muscle.
    const spare = s.exercises.filter((e) => !prio(e) && !core(e) && (sameMuscle(e) || (!big(e) && !comp(e))));
    if (spare.length && s.exercises.length > 1) {
      const elsewhere = spare.filter((e) => sameMuscle(e) || (presence[e.muscle] || 0) > 1);
      const v = cheapest(elsewhere.length ? elsewhere : spare);
      if (!sameMuscle(v)) presence[v.muscle] = (presence[v.muscle] || 1) - 1;
      removed += v.sets;
      s.exercises.splice(s.exercises.indexOf(v), 1);
      continue;
    }
    const two = s.exercises.filter((e) => e.sets > 2);
    if (two.length) { cheapest(two).sets--; removed++; continue; }
    if (s.exercises.length <= 1) break;
    const v = cheapest(s.exercises);
    removed += v.sets;
    s.exercises.splice(s.exercises.indexOf(v), 1);
  }
  return removed;
}

// ---------- Périodisation ----------

export function weekInfo(startISO, now = new Date()) {
  const start = new Date(startISO || now);
  const monday = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const weeks = Math.max(0, Math.round((monday(now) - monday(start)) / (7 * 864e5)));
  const week = (weeks % BLOCK_WEEKS) + 1;
  return { week, block: Math.floor(weeks / BLOCK_WEEKS) + 1, deload: week === BLOCK_WEEKS };
}

// Ajuste séries et marge d'effort selon la semaine du bloc :
// semaine 1 plus facile, semaines 3 à 5 une série de plus sur le 1er mouvement de chaque gros muscle
// (jusqu'à 5 min de plus que la durée choisie), semaines 4 et 5 un peu plus dures, semaine 6 légère.
export function forWeek(session, week, baseRir, { duree = 0 } = {}) {
  const deload = week === BLOCK_WEEKS;
  const shift = (r) => (deload ? 4 : week === 1 ? r + 1 : week >= 4 && week <= 5 && r > 1 ? r - 1 : r);
  const exercises = session.exercises.map((e) => ({ ...e, rir: shift(e.rir ?? baseRir), sets: deload ? Math.max(1, Math.ceil(e.sets / 2)) : e.sets }));
  const out = { ...session, rir: shift(baseRir), deload, exercises, extra: 0 };
  if (!deload && week >= 3 && duree) {
    const seen = new Set();
    for (const e of exercises) {
      if (!BIG.includes(e.muscle) || seen.has(e.muscle) || EXERCISE[e.id]?.t !== 'c' || e.sets >= 5) continue;
      seen.add(e.muscle);
      e.sets++;
      // Jusqu'à 5 minutes de plus que la durée choisie, pas au-delà.
      if (estimate(out) > duree + 5) e.sets--;
      else out.extra++;
    }
  }
  return out;
}

// ---------- Remplacement d'un exercice ----------

export function alternatives(profile, item, session) {
  const ctx = context(profile);
  const used = new Set(session.exercises.map((e) => e.id));
  const twin = BAND_TWIN[item.id];
  return candidates(item.muscle, ctx, { keepEasier: true }).filter((e) => !used.has(e.id))
    .sort((a, b) => (b.id === twin) - (a.id === twin));
}

// Exercices d'un autre muscle, au choix de l'utilisateur (pour aujourd'hui seulement).
export function alternativesFor(profile, muscle, session) {
  const ctx = context(profile);
  const used = new Set(session.exercises.map((e) => e.id));
  return candidates(muscle, ctx, { keepEasier: true }).filter((e) => !used.has(e.id));
}

export function swap(profile, item, newId) {
  const ctx = context(profile);
  return prescription(EXERCISE[newId], item.sets, EXERCISE[newId].m, ctx);
}

// Enregistre « je préfère newId à oldId » et nettoie les chaînes et les boucles.
export function addPref(prefs = {}, oldId, newId) {
  const next = { ...prefs };
  for (const k of Object.keys(next)) if (next[k] === oldId) next[k] = newId;
  next[oldId] = newId;
  delete next[newId];
  for (const k of Object.keys(next)) if (next[k] === k) delete next[k];
  return next;
}

// ---------- Explications ----------

const restText = (sec) => (sec < 120 ? `${sec} s` : `${Math.floor(sec / 60)} min${sec % 60 ? ` ${sec % 60}` : ''}`);

function reasons(ctx, split, sessions, trimmed, dropped, n) {
  const p = ctx.p;
  const out = [];
  const freq = (() => {
    const counts = {};
    sessions.forEach((s) => s.focus.forEach((m) => { counts[m] = (counts[m] || 0) + 1; }));
    const big = Object.entries(counts).filter(([m]) => BIG.includes(m)).map(([, c]) => c);
    return big.length && Math.min(...big) >= 2 ? 'chaque grand muscle travaillé au moins 2 fois par semaine' : 'une séance par groupe musculaire';
  })();
  out.push({ title: `${n} jour${n > 1 ? 's' : ''} par semaine, niveau ${LEVEL[ctx.level].label.toLowerCase()}`, detail: `${split.label} : ${freq}` });
  const g = REPS[ctx.goal];
  out.push({ title: `Objectif : ${GOAL[ctx.goal].label.toLowerCase()}`, detail: `${g.c[0]} à ${g.c[1]} répétitions sur les gros mouvements, ${restText(REST[ctx.goal].c)} de repos` });
  if (sessions.some((s) => s.exercises.some((e) => e.ss))) out.push({ title: 'Supersets', detail: 'Pour tenir dans ta durée, certains exercices sont enchaînés deux par deux avec un seul repos : des muscles qui ne se gênent pas.' });
  out.push({ title: `Effort : garde ${ctx.rir} répétition${ctx.rir > 1 ? 's' : ''} en réserve`, detail: 'Assez dur pour progresser, assez prudent pour durer' });

  const prios = ALL.filter((m) => (p.muscles?.[m] || 0) === 2).map((m) => MUSCLE[m].label.toLowerCase());
  if (p.musclesMode === 'pick') {
    const chosen = ALL.filter((m) => (p.muscles?.[m] || 0) > 0).map((m) => MUSCLE[m].label.toLowerCase());
    out.push({ title: 'Muscles choisis par toi', detail: chosen.join(', ') || 'aucun' });
  }
  if (prios.length) out.push({ title: `Prioritaires : ${prios.join(', ')}`, detail: '+30 % de séries, placés en début de séance' });

  if (ctx.zones.size) {
    const zl = ZONES.filter((z) => ctx.zones.has(z.id)).map((z) => z.label.toLowerCase());
    const out2 = EXERCISES.filter((e) => hasGear(e, ctx.gear) && e.no.some((z) => ctx.zones.has(z)));
    out.push({ title: `Zones sensibles : ${zl.join(', ')}`, detail: out2.length ? `${out2.length} exercice${out2.length > 1 ? 's' : ''} écarté${out2.length > 1 ? 's' : ''} (ex. ${out2[0].name.toLowerCase()})` : 'Aucun exercice à risque dans ton matériel' });
  }
  const gearCount = ctx.gear.size;
  const doable = EXERCISES.filter((e) => hasGear(e, ctx.gear)).length;
  out.push({ title: gearCount ? `${gearCount} équipement${gearCount > 1 ? 's' : ''} disponible${gearCount > 1 ? 's' : ''}` : 'Poids du corps uniquement', detail: `${doable} exercices faisables avec ton matériel` });
  if (ctx.age >= 60) out.push({ title: `${ctx.age} ans`, detail: ctx.age >= 65 ? 'Volume un peu réduit, exercices peu techniques, mais de vraies charges : c’est ce qui protège les muscles et les os avec l’âge' : 'Volume un peu réduit pour bien récupérer' });
  else if (ctx.age < 18) out.push({ title: `${ctx.age} ans`, detail: 'Technique d’abord : charges modérées, pas de test de charge maximale' });
  if (ctx.prudent) out.push({ title: 'Mode prudent', detail: 'Exercices simples, effort modéré. Demande l’avis d’un médecin avant de commencer.' });
  else if (ctx.joints) out.push({ title: 'Prudence articulaire', detail: 'Exercices peu techniques, 2 répétitions de marge, un peu moins de volume. Indique tes zones sensibles et demande conseil à un professionnel de santé si besoin.' });
  if (trimmed >= 0.1) {
    const more = n < 6 ? 'allonge un peu tes séances ou ajoute un jour' : 'allonge un peu tes séances';
    out.push({ title: `Séances de ${p.duree} min`, detail: `Volume adapté à ce temps (${Math.round(trimmed * 100)} % de moins que l\u2019idéal). Pour progresser plus vite, ${more}.` });
  }
  if (dropped) out.push({ title: `${n - dropped} séance${n - dropped > 1 ? 's' : ''} suffisent`, detail: 'Tes muscles choisis n’ont pas besoin de plus de jours' });
  return out;
}

// Full body (mêmes muscles à chaque séance) sur deux jours d'affilée : pas 48 h de récupération.
function consecutiveWarning(sessions, split) {
  if (!split.seq.every((k) => k === 'F') || sessions.length < 2) return [];
  const days = sessions.map((s) => s.day).sort((a, b) => a - b);
  const touch = days.some((d, i) => i && d - days[i - 1] === 1) || (days[0] === 0 && days[days.length - 1] === 6);
  return touch ? [{ kind: 'days', text: 'Deux séances full body d’affilée : les mêmes muscles n’ont pas 48 h pour récupérer. Si tu peux, laisse un jour entre deux séances.' }] : [];
}

export function balanceWarnings(p) {
  if (p.musclesMode !== 'pick') return [];
  const lv = (id) => p.muscles?.[id] || 0;
  return BALANCE.filter(([a, b]) => lv(a) > 0 && lv(b) === 0).map(([a, b, text]) => ({ kind: 'balance', a, b, text }));
}

export const EQUIP_LABEL = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e.label]));
