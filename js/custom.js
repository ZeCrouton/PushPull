// Séances créées par l'utilisateur : construction et avis du coach (à titre informatif).
// C'est l'utilisateur qui choisit ; l'app explique, elle n'impose rien.

import { MUSCLE, MUSCLES, BALANCE, WEEKDAYS, LEVEL } from './data.js';
import { EXERCISES, EXERCISE } from './exercises.js';
import { context, hasGear, prescription, estimate, targetSets } from './engine.js';
import { frequencyAdvice, recommendedMinutes } from './coach.js';

const BIG = ['quadris', 'fessiers', 'ischios', 'pecs', 'dos', 'epaules'];
const CORE = ['abdos', 'lombaires'];
const ORDER = ['quadris', 'pecs', 'dos', 'ischios', 'epaules', 'fessiers', 'triceps', 'biceps', 'mollets', 'avantbras', 'abdos', 'lombaires'];
const HEAVY_BACK = ['sdt', 'squat_barre', 'rowing_barre', 'sdt_roumain_barre', 'sdt_trap', 'swing_kb', 'dm_barre'];
const DAY_NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

// Exercices proposés : uniquement ceux faisables avec le matériel déclaré.
// Les exercices déconseillés (zones sensibles, niveau) restent visibles mais signalés.
export function catalog(profile) {
  const ctx = context(profile);
  return EXERCISES.filter((e) => hasGear(e, ctx.gear) && !ctx.exclus.has(e.id)).map((e) => ({
    ...e,
    zone: e.no.some((z) => ctx.zones.has(z)),
    hard: e.d > ctx.maxDiff
  })).sort((a, b) => ORDER.indexOf(a.m) - ORDER.indexOf(b.m) || (a.zone - b.zone) || (a.t === 'c' ? 0 : 1) - (b.t === 'c' ? 0 : 1) || a.name.localeCompare(b.name, 'fr'));
}

// Séries conseillées par défaut quand on ajoute un exercice.
export function defaultSets(profile, id) {
  const ex = EXERCISE[id];
  const lvl = profile.niveau === 'avance' ? 4 : 3;
  return ex.t === 'c' ? lvl : 3;
}

// Plan stocké ({ name, day, items: [{ id, sets }] }) → séance complète, au format du programme.
export function buildSession(profile, plan, id) {
  const ctx = context(profile);
  const exercises = (plan.items || [])
    .filter((it) => EXERCISE[it.id])
    .map((it) => ({
      ...prescription(EXERCISE[it.id], Math.max(1, Math.min(8, Number(it.sets) || 3)), EXERCISE[it.id].m, ctx),
      ...(Number(it.reps) > 0 && { reps: Number(it.reps) }),
      ...(Number(it.kg) > 0 && { kg: Number(it.kg) })
    }));
  const focus = [...new Set(exercises.map((e) => e.muscle))];
  const s = { id, key: 'C', custom: true, name: plan.name || 'Ma séance', day: plan.day ?? 0, focus, exercises };
  s.minutes = exercises.length ? estimate(s) : 0;
  return s;
}

// Programme perso de la semaine, même forme que le programme généré.
export function buildProgram(profile, week) {
  const ctx = context(profile);
  const sessions = week.sessions.map((pl, i) => buildSession(profile, pl, `c${i}`)).filter((s) => s.exercises.length);
  const weekly = {};
  sessions.forEach((s) => s.exercises.forEach((e) => { weekly[e.muscle] = (weekly[e.muscle] || 0) + e.sets; }));
  const r = review(profile, sessions, { mode: 'semaine' });
  return {
    version: 1,
    custom: true,
    createdAt: week.createdAt || new Date().toISOString(),
    split: 'Mon programme perso',
    sessions,
    weeklySets: weekly,
    rir: ctx.rir,
    prudent: ctx.prudent,
    reasons: [{ title: 'Séances choisies par toi', detail: `${sessions.length} séance${sessions.length > 1 ? 's' : ''} par semaine, exercices choisis dans ton matériel` }]
      .concat(r.good.map((g) => ({ title: g.title, detail: g.text }))),
    warnings: []
  };
}

// Séries par muscle : 1 pour le muscle principal, 0,5 pour les secondaires.
function setsByMuscle(sessions) {
  const out = {};
  for (const s of sessions) for (const e of s.exercises) {
    out[e.muscle] = (out[e.muscle] || 0) + e.sets;
    for (const m of EXERCISE[e.id].s) out[m] = (out[m] || 0) + e.sets * 0.5;
  }
  return out;
}

const lc = (m) => MUSCLE[m].label.toLowerCase();
const r1 = (n) => Math.round(n);

// Avis du coach. Retourne { verdict, good: [], warn: [], info: [] }.
// recent : muscles travaillés hier ou avant-hier (pour la séance du jour).
export function review(profile, sessions, { mode = 'jour', recent = [], warmup = true } = {}) {
  const ctx = context(profile);
  const good = [], warn = [], info = [];
  const all = sessions.flatMap((s) => s.exercises);
  if (!all.length) return { verdict: 'Ajoute au moins un exercice.', good, warn, info, score: 0 };
  const [m1, m2] = recommendedMinutes(profile);
  const duree = Number(profile.duree) || m2;

  // ---- Chaque séance ----
  for (const s of sessions) {
    const tag = mode === 'semaine' ? `${s.name} (${DAY_NAMES[s.day]}) : ` : '';
    const ex = s.exercises;
    const sets = ex.reduce((t, e) => t + e.sets, 0);

    if (s.minutes > Math.max(duree, m2) + 10) warn.push({ title: `${tag}séance longue (≈ ${s.minutes} min)`, text: `Tu as prévu ${duree} min. Au-delà de ${m2} min, la qualité des dernières séries baisse : retire une série par-ci par-là ou un exercice d’isolation.` });
    else if (s.minutes < 20 && sets < 6) info.push({ title: `${tag}séance courte (≈ ${s.minutes} min)`, text: 'Parfait pour un jour chargé. Pour progresser, vise au moins 6 à 8 séries de travail.' });
    else if (mode === 'jour') good.push({ title: `Durée adaptée (≈ ${s.minutes} min)`, text: `Dans ta fourchette de ${m1} à ${m2} min${warmup ? ', échauffement compris' : ''}.` });

    if (ex.length > 10) warn.push({ title: `${tag}${ex.length} exercices`, text: 'C’est beaucoup pour une séance : mieux vaut moins d’exercices bien faits, avec quelques séries de plus.' });

    // Volume par muscle dans la séance.
    const per = {};
    ex.forEach((e) => { per[e.muscle] = (per[e.muscle] || 0) + e.sets; });
    Object.entries(per).filter(([, n]) => n > 10).forEach(([m, n]) => warn.push({ title: `${tag}${n} séries de ${lc(m)}`, text: 'Au-delà d’environ 10 séries pour un même muscle dans une séance, le gain supplémentaire est faible et la fatigue grimpe. Répartis-les sur un autre jour.' }));

    // Ordre : polyarticulaires avant isolation, gainage à la fin.
    const firstIso = ex.findIndex((e) => EXERCISE[e.id].t === 'i' && !CORE.includes(e.muscle));
    const lateCompound = ex.findIndex((e, i) => i > firstIso && EXERCISE[e.id].t === 'c' && BIG.includes(e.muscle) && ex.slice(0, i).some((x) => EXERCISE[x.id].t === 'i' && x.muscle === e.muscle));
    if (firstIso !== -1 && lateCompound !== -1) info.push({ title: `${tag}ordre des exercices`, text: `${EXERCISE[ex[lateCompound].id].name} arrive après une isolation du même muscle. Fais plutôt les mouvements polyarticulaires en premier, quand tu es frais.` });
    const coreFirst = ex.findIndex((e) => CORE.includes(e.muscle));
    if (coreFirst !== -1 && ex.slice(coreFirst + 1).some((e) => EXERCISE[e.id].t === 'c' && BIG.includes(e.muscle))) info.push({ title: `${tag}abdos et lombaires en fin de séance`, text: 'Ils stabilisent ton tronc pendant les gros mouvements : mieux vaut ne pas les fatiguer avant.' });

    // Même schéma de mouvement en double.
    const seen = {};
    ex.forEach((e) => { const p = EXERCISE[e.id].p; (seen[p] = seen[p] || []).push(EXERCISE[e.id].name); });
    Object.values(seen).filter((l) => l.length > 1).forEach((l) => info.push({ title: `${tag}mouvements très proches`, text: `${l.join(' et ')} travaillent presque pareil. Varier l’angle (incliné, tirage vertical/horizontal…) donne un développement plus complet.` }));

    // Bas du dos très sollicité.
    const heavy = ex.filter((e) => HEAVY_BACK.includes(e.id));
    if (heavy.length >= 3) warn.push({ title: `${tag}bas du dos très sollicité`, text: `${heavy.map((e) => EXERCISE[e.id].name).join(', ')} chargent tous les lombaires. Garde-en deux au maximum dans la même séance.` });
  }

  // ---- Exercices déconseillés pour le profil ----
  const noGear = [...new Set(all.filter((e) => !hasGear(EXERCISE[e.id], ctx.gear)).map((e) => EXERCISE[e.id].name))];
  if (noGear.length) warn.push({ title: 'Matériel non déclaré', text: `${noGear.join(', ')} : ce matériel n’est plus dans ton profil. Remplace l’exercice ou mets à jour ton matériel.` });
  const zoneEx = [...new Set(all.filter((e) => EXERCISE[e.id].no.some((z) => ctx.zones.has(z))).map((e) => EXERCISE[e.id].name))];
  if (zoneEx.length) warn.push({ title: 'Zones sensibles', text: `${zoneEx.join(', ')} ${zoneEx.length > 1 ? 'sollicitent' : 'sollicite'} une zone que tu as signalée. Va doucement, sans douleur, ou remplace ${zoneEx.length > 1 ? 'les' : 'l’exercice'}.` });
  const hardEx = [...new Set(all.filter((e) => EXERCISE[e.id].d > ctx.maxDiff).map((e) => EXERCISE[e.id].name))];
  if (hardEx.length) warn.push({ title: 'Exercices techniques', text: `${hardEx.join(', ')} ${hardEx.length > 1 ? 'demandent' : 'demande'} plus de technique que ton niveau ${LEVEL[ctx.level].label.toLowerCase()}${ctx.prudent ? ' et ton mode prudent' : ''}. Commence léger et soigne l’exécution.` });
  if (ctx.prudent) info.push({ title: 'Mode prudent', text: 'Effort modéré, sans forcer. Demande l’avis d’un médecin avant d’intensifier.' });

  // ---- Équilibre ----
  const vol = setsByMuscle(sessions);
  for (const [a, b] of BALANCE) {
    const va = vol[a] || 0, vb = vol[b] || 0;
    if (va >= 4 && vb < va / 3) (mode === 'jour' ? info : warn).push({ title: `${MUSCLE[a].label} sans assez de ${lc(b)}`, text: `${r1(va)} séries contre ${r1(vb)}. ${BALANCE.find((x) => x[0] === a)[2]}${mode === 'jour' ? ' Pas grave sur une séance si tu les travailles un autre jour.' : ''}` });
    else if (va >= 4 && vb >= 4 && Math.max(va, vb) / Math.min(va, vb) <= 1.5) good.push({ title: `Bon équilibre ${lc(a)} / ${lc(b)}`, text: 'Les muscles opposés sont travaillés de façon comparable : posture et articulations y gagnent.' });
  }

  // ---- Séance du jour : récupération ----
  if (mode === 'jour') {
    const tired = [...new Set(sessions[0].exercises.map((e) => e.muscle).filter((m) => recent.includes(m) && BIG.includes(m)))];
    if (tired.length) warn.push({ title: 'Récupération', text: `${tired.map((m) => MUSCLE[m].label).join(', ')} ${tired.length > 1 ? 'ont' : 'a'} déjà travaillé ces dernières 48 h. Allège la charge ou choisis d’autres muscles aujourd’hui.` });
    const compounds = all.filter((e) => EXERCISE[e.id].t === 'c').length;
    if (compounds) good.push({ title: `${compounds} mouvement${compounds > 1 ? 's' : ''} polyarticulaire${compounds > 1 ? 's' : ''}`, text: 'Ce sont eux qui font le plus progresser : bonne base.' });
    else info.push({ title: 'Aucun mouvement polyarticulaire', text: 'Squat, développé, rowing… sollicitent plusieurs muscles à la fois et font progresser plus vite que l’isolation seule.' });
  }

  // ---- Semaine : fréquence, volume, enchaînements ----
  if (mode === 'semaine') {
    const f = frequencyAdvice({ ...profile, jours: sessions.map((s) => s.day) });
    if (f.status === 'ok') good.push({ title: `${sessions.length} séance${sessions.length > 1 ? 's' : ''} par semaine`, text: f.text });
    else if (f.text) warn.push({ title: `Fréquence : ${f.label}`, text: f.text });

    const target = targetSets(profile);
    const low = [], high = [], ok = [];
    for (const m of MUSCLES.map((x) => x.id)) {
      const t = target[m] || 0;
      const v = vol[m] || 0;
      if (!t) continue;
      if (v < t * 0.5) low.push(m);
      else if (v > Math.max(t * 1.6, 22)) high.push(m);
      else ok.push(m);
    }
    const bigLow = low.filter((m) => BIG.includes(m));
    if (bigLow.length) warn.push({ title: 'Muscles peu travaillés', text: `${bigLow.map((m) => `${MUSCLE[m].label} (${r1(vol[m] || 0)} séries, conseil ≈ ${target[m]})`).join(', ')}. Ajoute quelques séries si ces muscles font partie de ton objectif.` });
    const smallLow = low.filter((m) => !BIG.includes(m));
    if (smallLow.length) info.push({ title: 'Petits muscles', text: `${smallLow.map((m) => MUSCLE[m].label).join(', ')} : peu ou pas de travail direct cette semaine.` });
    if (high.length) warn.push({ title: 'Volume élevé', text: `${high.map((m) => `${MUSCLE[m].label} (${r1(vol[m])} séries)`).join(', ')} : au-delà de ce que tu peux bien récupérer. Garde ce volume pour une période courte.` });
    if (ok.length >= 4) good.push({ title: `Volume dans la cible pour ${ok.length} muscles`, text: `${ok.slice(0, 5).map(lc).join(', ')}${ok.length > 5 ? '…' : ''} : de quoi progresser sans t’épuiser.` });

    // Même muscle deux jours de suite.
    const byDay = [...sessions].sort((a, b) => a.day - b.day);
    const pairs = [];
    for (let i = 0; i < byDay.length; i++) {
      const a = byDay[i], b = byDay[(i + 1) % byDay.length];
      if (a === b) continue;
      const gap = (b.day - a.day + 7) % 7;
      if (gap !== 1) continue;
      const loadA = {}, loadB = {};
      a.exercises.forEach((e) => { loadA[e.muscle] = (loadA[e.muscle] || 0) + e.sets; });
      b.exercises.forEach((e) => { loadB[e.muscle] = (loadB[e.muscle] || 0) + e.sets; });
      const both = Object.keys(loadA).filter((m) => BIG.includes(m) && loadA[m] >= 4 && (loadB[m] || 0) >= 4);
      if (both.length) pairs.push(`${WEEKDAYS[a.day]} → ${WEEKDAYS[b.day].toLowerCase()} : ${both.map(lc).join(', ')}`);
    }
    if (pairs.length) warn.push({ title: 'Jours consécutifs sur les mêmes muscles', text: `${pairs.join(' ; ')}. Un muscle a besoin d’environ 48 h pour récupérer : décale une séance ou alterne haut / bas du corps.` });
    else if (sessions.length > 1) good.push({ title: 'Récupération respectée', text: 'Aucun gros muscle travaillé lourdement deux jours de suite.' });

    // Fréquence par muscle.
    const freq = {};
    sessions.forEach((s) => new Set(s.exercises.map((e) => e.muscle)).forEach((m) => { freq[m] = (freq[m] || 0) + 1; }));
    const once = BIG.filter((m) => freq[m] === 1 && (vol[m] || 0) >= 8);
    if (once.length && sessions.length >= 3) info.push({ title: 'Une seule séance par muscle', text: `${once.map((m) => MUSCLE[m].label).join(', ')} : tout le volume tombe le même jour. Le répartir sur 2 séances donne en général de meilleurs résultats.` });
  }

  const score = Math.max(0, 100 - warn.length * 15 - info.length * 5);
  const verdict = !warn.length
    ? (info.length ? 'Belle construction ! Quelques petites idées pour l’affiner.' : 'Excellente construction, rien à redire. Fonce !')
    : warn.length <= 2 ? 'Bonne base. Quelques points à surveiller, à toi de voir.' : 'Plusieurs points méritent d’être revus, mais c’est toi qui décides.';
  return { verdict, good, warn, info, score };
}
