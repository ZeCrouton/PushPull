// Contrôles de la progression des charges et du bloc : node tests/progression.mjs
import { prescribe, fatigue } from '../js/progress.js';
import { generate, forWeek, estimate, context } from '../js/engine.js';
import { weightVerdict } from '../js/stats.js';
import { EXERCISE } from '../js/exercises.js';

let fails = 0;
const check = (name, ok, info = '') => { if (!ok) { fails++; console.log(` ✗ ${name} ${info}`); } else console.log(` ✓ ${name}`); };
const iso = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const profile = { poids: 80, sexe: 'h', age: 30, niveau: 'intermediaire', sante: [] };
const entry = (n, id, kg, reps, feel = '') => ({ date: iso(n), at: n, feel, exercises: [{ id, sets: reps.map((r) => ({ kg, reps: r })) }] });
const bench = { id: 'dc_barre', sets: 3, min: 6, max: 10, unit: 'reps', rir: 2 };

let p = prescribe(bench, [entry(3, 'dc_barre', 60, [10, 10, 10])], { profile });
check('haut de fourchette partout : la charge monte', p.kg > 60 && p.up, JSON.stringify(p));
p = prescribe(bench, [entry(3, 'dc_barre', 60, [8, 7, 7])], { profile });
check('sinon : même charge, une répétition de plus', p.kg === 60 && p.reps === 8, JSON.stringify(p));
p = prescribe(bench, [entry(3, 'dc_barre', 60, [5, 5, 4])], { profile });
check('une séance sous la fourchette : on garde la charge', p.kg === 60 && p.reps === 6, JSON.stringify(p));
p = prescribe(bench, [entry(6, 'dc_barre', 60, [5, 5, 4]), entry(3, 'dc_barre', 60, [5, 4, 4])], { profile });
check('deux séances sous la fourchette : la charge baisse', p.kg < 60 && p.kg >= 52.5, JSON.stringify(p));
p = prescribe(bench, [entry(3, 'dc_barre', 60, [10, 10, 10], 'dur')], { profile });
check('séance jugée dure : pas de hausse', p.kg === 60 && !p.up, JSON.stringify(p));
p = prescribe(bench, [entry(3, 'dc_barre', 60, [7, 7, 7], 'facile')], { profile });
check('séance jugée facile : deux répétitions de plus', p.kg === 60 && p.reps === 9, JSON.stringify(p));
const raise = { id: 'elev_lat', sets: 3, min: 10, max: 15, unit: 'reps', rir: 1 };
p = prescribe(raise, [entry(3, 'elev_lat', 8, [15, 15, 15])], { profile });
check('gros saut (8 → 10 kg) : d\u2019abord 2 répétitions de plus', p.kg === 8 && p.reps === 16, JSON.stringify(p));
p = prescribe(raise, [entry(3, 'elev_lat', 8, [17, 17, 17])], { profile });
check('gros saut, répétitions gagnées : la charge monte', p.kg === 10 && p.up, JSON.stringify(p));
p = prescribe(bench, [entry(30, 'dc_barre', 60, [10, 10, 10])], { profile });
check('reprise après 4 semaines : plus léger', p.kg < 60, JSON.stringify(p));

const prog = generate({ niveau: 'intermediaire', objectif: 'muscle', jours: [0, 2, 4], duree: 75, materiel: ['barre', 'banc', 'rack', 'halteres', 'poulie', 'traction'], age: 30, poids: 80, sexe: 'h', muscles: {}, musclesMode: 'all', sante: [], zones: [], exclus: [] });
const s = prog.sessions[0];
const sum = (x) => x.exercises.reduce((t, e) => t + e.sets, 0);
const w3 = forWeek(s, 3, prog.rir, { duree: 75 });
check('semaine 3 : séries en plus, 5 min de plus au maximum', sum(w3) > sum(s) && estimate(w3) <= 80, `${sum(s)} → ${sum(w3)}, ${estimate(w3)} min`);
const w6 = forWeek(s, 6, prog.rir, { duree: 75 });
check('semaine 6 : moitié moins de séries, effort léger', sum(w6) < sum(s) && w6.exercises.every((e) => e.rir === 4));
const w1 = forWeek(s, 1, prog.rir, { duree: 75 });
check('semaine 1 : une répétition de marge en plus', w1.exercises.every((e, i) => e.rir === s.exercises[i].rir + 1));
check('marge différente : plus sur les lourds que sur l\u2019isolation', new Set(s.exercises.map((e) => e.rir)).size > 1, JSON.stringify(s.exercises.map((e) => [e.id, e.rir])));

const tiredLog = [20, 16, 12, 8, 4, 1].flatMap((n, i) => [entry(n, 'dc_barre', 60, i < 4 ? [10, 10, 10] : [7, 7, 6]), entry(n, 'squat_barre', 80, i < 4 ? [8, 8, 8] : [5, 5, 5])]);
check('perfs en baisse : fatigue détectée', fatigue(tiredLog).tired);
check('perfs stables : pas d\u2019alerte', !fatigue([20, 16, 12, 8, 4, 1].map((n) => entry(n, 'dc_barre', 60, [10, 10, 10]))).tired);
check('deux séances dures : fatigue détectée', fatigue([entry(4, 'dc_barre', 60, [8, 8, 8], 'dur'), entry(1, 'dc_barre', 60, [8, 8, 8], 'dur')]).tired);

// Programme : finitions de l'audit
const base = { objectif: 'muscle', jours: [0, 2, 4], duree: 75, materiel: ['barre', 'banc', 'rack', 'halteres', 'poulie', 'traction', 'kettlebell'], age: 30, poids: 80, sexe: 'h', taille: 178, muscles: {}, musclesMode: 'all', sante: [], zones: [], exclus: [] };
const ids = (g) => g.sessions.flatMap((x) => x.exercises.map((e) => e.id));
const gi = generate({ ...base, niveau: 'intermediaire', jours: [0, 1, 3, 4] });
check('épaules arrière programmées', ids(gi).some((id) => EXERCISE[id].p === 'arriere'), ids(gi).join(','));
check('pas de bird dog / superman quand il y a une charnière', gi.sessions.every((x) => !(x.exercises.some((e) => EXERCISE[e.id].p === 'charniere') && x.exercises.some((e) => ['bird_dog', 'superman'].includes(e.id)))));
check('échauffement seulement sur le 1er composé d’un muscle', gi.sessions.every((x) => { const seen = new Set(); return x.exercises.every((e) => { const c = EXERCISE[e.id].t === 'c'; const ok = !c || (seen.has(e.muscle) ? e.noWarmup : !e.noWarmup); if (c) seen.add(e.muscle); return ok; }); }));
const sw = generate({ ...base, niveau: 'intermediaire', objectif: 'force', materiel: ['kettlebell'] }).sessions.flatMap((x) => x.exercises).find((e) => e.id === 'swing_kb');
check('swing en 10 à 20 même en force', !sw || (sw.min === 10 && sw.max === 20), JSON.stringify(sw));
check('alerte full body sur jours consécutifs', generate({ ...base, niveau: 'debutant', jours: [0, 1, 3] }).warnings.some((w) => w.kind === 'days'));
check('pas d’alerte avec un jour entre deux', !generate({ ...base, niveau: 'debutant', jours: [0, 2, 4] }).warnings.some((w) => w.kind === 'days'));
const gs = generate({ ...base, niveau: 'debutant', objectif: 'sante', duree: 40, jours: [1, 4] });
check('santé : gainage présent', gs.sessions.some((x) => x.exercises.some((e) => ['abdos', 'lombaires'].includes(e.muscle))), ids(gs).join(','));
const senior = context({ ...base, niveau: 'intermediaire', age: 68 });
check('senior en bonne santé : difficulté 2, marge 2', senior.maxDiff === 2 && senior.rir === 2 && !senior.prudent);
const coeur = context({ ...base, niveau: 'avance', sante: [true, false, false, false, false, false, false] });
check('« oui » au cœur : mode prudent strict', coeur.prudent && coeur.maxDiff === 1 && coeur.rir === 3);
const art = context({ ...base, niveau: 'avance', sante: [false, false, false, false, false, true, false] });
check('« oui » aux articulations seulement : prudence articulaire', !art.prudent && art.joints && art.maxDiff === 2 && art.rir >= 2);

// Poids : rythmes selon l'objectif, le niveau et le gabarit
const ws = (rate, kg = 80) => [0, 7, 14, 21, 28].map((d, i) => ({ date: iso(28 - d), kg: kg + rate * i }));
check('sèche à -0,3 %/sem : « doucement », plus « bonne voie »', weightVerdict(ws(-0.24), 'seche', 178).status === 'slow');
check('sèche à -0,7 %/sem : bonne voie', weightVerdict(ws(-0.56), 'seche', 178).status === 'good');
check('masse +0,4 %/sem : bien pour un débutant', weightVerdict(ws(0.32), 'muscle', 178, 'debutant').status === 'good');
check('masse +0,4 %/sem : trop vite pour un avancé', weightVerdict(ws(0.32), 'muscle', 178, 'avance').status === 'fast');
check('masse avec IMC 31 : poids stable = recomposition réussie', weightVerdict(ws(0, 98), 'muscle', 178).status === 'good');

console.log(fails ? `${fails} échec(s)` : 'Tout est bon');
process.exit(fails ? 1 : 0);
