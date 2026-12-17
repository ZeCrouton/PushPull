// Contrôles de non-régression du moteur : node tests/invariants.mjs
// Vérifie sur ~1000 profils que le programme respecte tout ce que l'utilisateur a déclaré.
import { generate, alternatives, hasGear, context } from '../js/engine.js';
import { EXERCISE } from '../js/exercises.js';
import { EQUIPMENT_PRESETS, ZONES, MULTI_BENCH } from '../js/data.js';
import { prescribe, gearCap, hasLoad } from '../js/progress.js';
import { setPlates, reachable } from '../js/plates.js';

const P = Object.fromEntries(EQUIPMENT_PRESETS.map((p) => [p.id, p.items]));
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
                disques: i % 3 === 1 ? [1, 2, 5, 10, 20] : []
              }
            });
          }
  return out;
}

for (const { key, p } of profiles()) {
  count++;
  setPlates(p.disques);
  const ctx = context(p);
  const g = generate(p);
  const gear = new Set(p.materiel);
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
setPlates([]);
console.log(`${count} profils contrôlés, ${fails.length} échec(s)`);
const all = fails; all.slice(0, process.env.ALL ? 1e9 : 40).forEach((f) => console.log(' - ' + f));
process.exit(fails.length ? 1 : 0);
