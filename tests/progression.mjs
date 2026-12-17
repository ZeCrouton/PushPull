// Contrôles de la progression des charges et du bloc : node tests/progression.mjs
import { prescribe, fatigue } from '../js/progress.js';
import { generate, forWeek, estimate } from '../js/engine.js';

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

console.log(fails ? `${fails} échec(s)` : 'Tout est bon');
process.exit(fails ? 1 : 0);
