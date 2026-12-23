// Contrôles de non-régression du moteur : node tests/invariants.mjs
// Vérifie sur ~1000 profils que le programme respecte tout ce que l'utilisateur a déclaré.
import { generate, alternatives, hasGear, gearSet, context } from '../js/engine.js';
import { EXERCISE, BAND_TWIN } from '../js/exercises.js';
import { EQUIPMENT_PRESETS, ZONES, MULTI_BENCH } from '../js/data.js';
import { prescribe, gearCap, hasLoad } from '../js/progress.js';
import { setPlates, reachable } from '../js/plates.js';

const P = Object.fromEntries(EQUIPMENT_PRESETS.map((p) => [p.id, p.items]));
P.tirage = MULTI_BENCH.concat(['halteres', 'barre', 'elastiques']);
P.multi = MULTI_BENCH.concat(['halteres', 'barre']);
const ALLM = { pecs: 1, dos: 1, epaules: 1, biceps: 1, triceps: 1, avantbras: 0, abdos: 1, lombaires: 1, fessiers: 1, quadris: 1, ischios: 1, mollets: 1 };
const DAYS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const fails = [];
const fail = (k, msg) => { fails.push(`${k} : ${msg}`); };
let count = 0;

function profiles() {
  const out = [];
  let i = 0;
  for (const niveau of ['debutant', 'intermediaire', 'avance'])
    for (const objectif of ['muscle', 'force', 'seche', 'forme', 'sante'])
      for (const eq of ['salle', 'home', 'halt', 'pdc', 'multi'])
        for (const n of [2, 3, 4, 5, 6])
          for (const duree of [45, 60, 90]) {
            i++;
            const zones = i % 5 === 0 ? [ZONES[i % ZONES.length].id] : i % 11 === 0 ? ['genoux', 'dos'] : [];
            const prudent = i % 9 === 0;
            const age = [30, 17, 62, 70, 45][i % 5];
            const pick = i % 13 === 0;
            const muscles = pick ? { pecs: 2, dos: 1, biceps: 1, quadris: 1 } : i % 4 === 0 ? { ...ALLM, epaules: 2 } : ALLM;
            out.push({
              key: `${niveau}/${objectif}/${eq}/${n}j/${duree}min/z${zones.join('+')}/${prudent ? 'prudent' : ''}/${age}ans${pick ? '/pick' : ''}`,
              p: {
                niveau, objectif, jours: DAYS[n], duree, materiel: P[eq], age, sexe: i % 2 ? 'h' : 'f', poids: 60 + (i % 40),
                muscles, musclesMode: pick ? 'pick' : 'all', zones, exclus: i % 7 === 0 ? ['dc_halteres', 'squat_goblet', 'tractions'] : [],
                sante: [prudent, null, null, null, null, null, null], remplacements: {},
                halteresMax: i % 3 === 0 ? 20 : '', kettlebellMax: '', poulieMax: i % 2 ? 50 : '', machinesMax: '', presseMax: '', legMax: i % 2 ? 40 : '', butterflyMax: '',
                disques: i % 3 === 1 ? [1, 2, 5, 10, 20] : [],
                tractionsMax: ['', '0', '1', '5', '10'][i % 5], pompesMax: ['', '0', '8', '20'][i % 4], dipsMax: ['', '0', '5', '10'][i % 4]
              }
            });
          }
  return out;
}

// Les mêmes profils « banc multifonction », avec une poulie limitée au tirage vertical et des élastiques.
const base = profiles();
const tirage = base.filter((x) => x.key.includes('/multi/')).map(({ key, p }) => ({ key: `${key}/tirage`, p: { ...p, materiel: P.tirage, poulieType: 'tirage' } }));
for (const { key, p } of [...base, ...tirage]) {
  count++;
  setPlates(p.disques);
  const ctx = context(p);
  const g = generate(p);
  const gear = gearSet(p);
  const zones = new Set(p.zones);
  const chosen = new Set(Object.keys(p.muscles).filter((m) => p.muscles[m] > 0));
  for (const s of g.sessions) {
    const ids = s.exercises.map((e) => e.id);
    if (new Set(ids).size !== ids.length) fail(key, `doublon dans ${s.name}`);
    if (s.minutes > p.duree + 2 && s.exercises.length > 1) fail(key, `${s.name} dure ${s.minutes} min pour ${p.duree}`);
    for (const e of s.exercises) {
      const ex = EXERCISE[e.id];
      if (!hasGear(ex, gear)) fail(key, `${e.id} sans le matériel`);
      if (ex.no.some((z) => zones.has(z))) fail(key, `${e.id} malgré zone sensible`);
      if (p.exclus.includes(e.id)) fail(key, `${e.id} exclu`);
      if (p.musclesMode === 'pick' && !chosen.has(e.muscle)) fail(key, `${e.muscle} non choisi`);
      if (ctx.prudent && ex.d > 1) fail(key, `${e.id} trop difficile (prudent)`);
      if (ex.d > ctx.maxDiff + 1) fail(key, `${e.id} difficulté ${ex.d} > ${ctx.maxDiff + 1}`);
      if (!(e.sets >= 1 && e.min <= e.max)) fail(key, `${e.id} séries/répétitions invalides`);
      const plan = prescribe(e, [], { profile: p, rir: g.rir, deload: false });
      const cap = gearCap(ex, p);
      if (cap && plan.kg > cap) fail(key, `${e.id} ${plan.kg} kg > plafond ${cap}`);
      if (hasLoad(ex) && plan.kg && p.disques.length && ['barre', 'barre_ez', 'trap_bar', 'smith', 'landmine'].some((x) => ex.eq.join('|').includes(x)) && !ex.eq.join('|').startsWith('halteres')) {
        const bars = [20, 10, 5];
        if (!bars.some((b) => reachable(b).includes(plan.kg))) fail(key, `${e.id} ${plan.kg} kg impossible avec les disques`);
      }
    }
  }
  // Supersets : deux exercices voisins, jamais de lourd en force, jamais deux gros mouvements de jambes.
  for (const s of g.sessions) {
    const groups = {};
    s.exercises.forEach((e, k) => { if (e.ss) (groups[e.ss] ||= []).push(k); });
    for (const [id, ks] of Object.entries(groups)) {
      if (ks.length !== 2 || ks[1] !== ks[0] + 1) fail(key, `superset ${id} mal formé dans ${s.name}`);
      const exs = ks.map((k) => EXERCISE[s.exercises[k].id]);
      if (p.objectif === 'force' && exs.some((x) => x.t === 'c')) fail(key, `superset sur un composé en force`);
      if (exs.some((x) => x.t === 'c' && ['squat', 'charniere', 'fente', 'thrust'].includes(x.p))) fail(key, `superset avec un gros mouvement de jambes`);
    }
  }
  // Capacités déclarées : pas de tractions sous 5, pas de pompes sous 8, pas de dips sous 5.
  const ids = new Set(g.sessions.flatMap((s) => s.exercises.map((e) => e.id)));
  if (p.tractionsMax !== '' && Number(p.tractionsMax) < 5 && ids.has('tractions')) fail(key, 'tractions malgré moins de 5');
  if (p.pompesMax !== '' && Number(p.pompesMax) < 8 && ids.has('pompes')) fail(key, 'pompes malgré moins de 8');
  if (p.dipsMax !== '' && Number(p.dipsMax) < 5 && ids.has('dips')) fail(key, 'dips malgré moins de 5');
  // Muscle prioritaire : au moins autant de séries que sans la priorité.
  if (p.muscles.epaules === 2 && p.musclesMode === 'all') {
    const base = generate({ ...p, muscles: ALLM });
    if ((g.weeklySets.epaules || 0) < (base.weeklySets.epaules || 0)) fail(key, `épaules prioritaires : ${g.weeklySets.epaules} < ${base.weeklySets.epaules}`);
  }
  // Remplacement préféré : appliqué et l'original disparaît.
  const first = g.sessions[0]?.exercises[0];
  if (first) {
    const alt = alternatives(p, first, g.sessions[0])[0];
    if (alt) {
      const g2 = generate({ ...p, remplacements: { [first.id]: alt.id } });
      const all = g2.sessions.flatMap((s) => s.exercises.map((e) => e.id));
      if (all.includes(first.id)) fail(key, `remplacement ${first.id} → ${alt.id} ignoré`);
      if (!all.includes(alt.id)) fail(key, `remplaçant ${alt.id} absent`);
    }
  }
}
// Poulie limitée au tirage vertical : aucun autre exercice à la poulie, et l'équivalent élastique arrive en premier.
{
  const p = { niveau: 'intermediaire', objectif: 'muscle', jours: [0, 2, 4], duree: 60, age: 40, poids: 80, muscles: ALLM, musclesMode: 'all', zones: [], exclus: [], sante: [], materiel: P.tirage, poulieType: 'tirage', remplacements: { roulette: 'crunch_poulie' } };
  const gear = gearSet(p);
  const left = Object.values(EXERCISE).filter((e) => e.eq.length === 1 && e.eq[0] === 'poulie' && hasGear(e, gear)).map((e) => e.id);
  if (left.join() !== 'tirage_vertical') fail('poulie tirage', `reste ${left.join()}`);
  if (generate(p).sessions.some((s) => s.exercises.some((e) => e.id === 'crunch_poulie'))) fail('poulie tirage', 'crunch_poulie au programme');
  for (const [a, b] of Object.entries(BAND_TWIN)) {
    const got = alternatives(p, { id: a, muscle: EXERCISE[a].m }, { exercises: [] })[0]?.id;
    if (got !== b) fail('équivalent élastique', `${a} → ${got} au lieu de ${b}`);
  }
}
setPlates([]);
console.log(`${count} profils contrôlés, ${fails.length} échec(s)`);
const all = fails; all.slice(0, process.env.ALL ? 1e9 : 40).forEach((f) => console.log(' - ' + f));
process.exit(fails.length ? 1 : 0);
