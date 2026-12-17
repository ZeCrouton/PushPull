// Conseils du coach : fréquence recommandée et repères pour atteindre son objectif.
// Repères généraux d'entraînement et d'hygiène de vie, pas un avis médical ou diététique.

import { GOAL, LEVEL } from './data.js';
import { BLOCK_WEEKS, healthMode } from './engine.js';

// Séances par semaine conseillées selon le niveau et l'objectif.
const FREQ = {
  debutant: { muscle: [2, 3, 4], force: [2, 3, 3], seche: [3, 3, 4], forme: [2, 3, 3], sante: [2, 2, 3] },
  intermediaire: { muscle: [3, 4, 5], force: [3, 3, 4], seche: [3, 4, 5], forme: [3, 3, 4], sante: [2, 3, 3] },
  avance: { muscle: [4, 5, 6], force: [3, 4, 5], seche: [4, 4, 5], forme: [3, 4, 4], sante: [2, 3, 4] }
};

const kgFmt = (v) => Math.round(v);

export function recommendedDays(p) {
  const level = LEVEL[p.niveau] ? p.niveau : 'debutant';
  const goal = GOAL[p.objectif] ? p.objectif : 'muscle';
  let [min, ideal, max] = FREQ[level][goal];
  const age = Number(p.age) || 30;
  const prudent = healthMode(p) === 'prudent';
  if (age >= 60) { max = Math.min(max, 4); ideal = Math.min(ideal, 3); }
  if (age < 18) { max = Math.min(max, 4); ideal = Math.min(ideal, 3); }
  if (prudent) { min = 2; ideal = Math.min(ideal, 3); max = Math.min(max, 3); }
  return { min: Math.min(min, ideal), ideal, max: Math.max(max, ideal) };
}

export function recommendedMinutes(p) {
  if (p.niveau === 'debutant' || (Number(p.age) || 30) >= 60) return [40, 60];
  if (p.objectif === 'force') return [60, 90];
  return [45, 75];
}

const range = (a, b) => (a === b ? `${a}` : `${a} à ${b}`);

export function frequencyAdvice(p) {
  const r = recommendedDays(p);
  const n = (p.jours || []).length;
  const label = `${range(r.min, r.max)} séances par semaine (idéal : ${r.ideal})`;
  if (!n) return { status: 'none', label, text: '' };
  if (n < r.min) return { status: 'peu', label, text: `Avec ${n} séance${n > 1 ? 's' : ''}, tu progresseras, mais plus lentement. Si ton emploi du temps le permet, passe à ${r.ideal}.` };
  if (n > r.max) return { status: 'beaucoup', label, text: `${n} séances, c’est plus que conseillé pour ton profil : la récupération risque de manquer. ${r.ideal} séances bien faites rapportent plus.` };
  return { status: 'ok', label, text: n === r.ideal ? 'Parfait, c’est la fréquence idéale pour ton profil.' : 'C’est dans la bonne fourchette pour ton profil.' };
}

// Liste complète des conseils, du plus important au plus général.
export function coachTips(p, program) {
  const tips = [];
  const age = Number(p.age) || 30;
  const bw = Number(p.poids) || 0;
  const minor = age < 18;
  const prudent = (p.sante || []).some((v) => v === true);
  const f = frequencyAdvice(p);
  const [m1, m2] = recommendedMinutes(p);

  tips.push({ id: 'freq', title: `Fréquence : ${f.label}`, text: `${f.text} Des séances de ${m1} à ${m2} minutes suffisent : la régularité compte plus que la durée.`.trim() });
  tips.push({ id: 'repos', title: 'Récupération', text: 'Laisse au moins 48 h avant de retravailler un même muscle : ton programme est déjà réparti pour ça. Vise 7 à 9 h de sommeil, c’est là que le muscle se construit.' });
  tips.push({ id: 'progression', title: 'Comment progresser', text: 'Note chaque séance et dis comment tu l’as ressentie. Ajoute une répétition d’une fois sur l’autre ; quand tu atteins le haut de la fourchette sur toutes les séries, l’app augmente la charge. Si tu restes sous la fourchette deux fois de suite, elle redescend un peu pour repartir propre. Une technique propre avant tout.' });

  // Alimentation : repères généraux selon l'objectif.
  if (minor) {
    tips.push({ id: 'nutrition', title: 'Alimentation', text: 'Mange à ta faim, varié, avec des protéines à chaque repas (viande, poisson, œufs, laitages, légumineuses). Pas de régime restrictif pendant la croissance.' });
  } else if (bw) {
    const goal = p.objectif;
    const h = Number(p.taille) / 100;
    const bmi = h > 1 ? bw / (h * h) : 0;
    const surplus = { debutant: 'environ +250 à 350 kcal par jour, pour prendre 0,25 à 0,5 % de ton poids par semaine', intermediaire: 'environ +150 à 250 kcal par jour, pour prendre 0,15 à 0,35 % de ton poids par semaine', avance: 'environ +100 à 200 kcal par jour, pour prendre 0,1 à 0,25 % de ton poids par semaine' }[p.niveau] || 'environ +200 à 300 kcal par jour';
    if (goal === 'muscle' && bmi >= 27) tips.push({ id: 'nutrition', title: 'Alimentation pour prendre du muscle', text: `Protéines : environ 1,6 à 2 g par kg, soit ${kgFmt(bw * 1.6)} à ${kgFmt(bw * 2)} g par jour. Avec ton gabarit, pas besoin de surplus : mange à l’équilibre, voire un peu moins. Tu peux construire du muscle en perdant un peu de gras.` });
    else if (goal === 'muscle') tips.push({ id: 'nutrition', title: 'Alimentation pour prendre du muscle', text: `Protéines : environ 1,6 à 2 g par kg de poids de corps, soit ${kgFmt(bw * 1.6)} à ${kgFmt(bw * 2)} g par jour, répartis sur 3 à 4 repas. Un léger surplus calorique (${surplus}) aide à construire sans trop stocker.` });
    else if (goal === 'force') tips.push({ id: 'nutrition', title: 'Alimentation pour la force', text: `Protéines : environ 1,6 à 2 g par kg, soit ${kgFmt(bw * 1.6)} à ${kgFmt(bw * 2)} g par jour. Mange au moins à ta faim les jours d’entraînement : on ne gagne pas en force en restriction.` });
    else if (goal === 'seche') tips.push({ id: 'nutrition', title: 'Alimentation pour perdre du gras', text: `Un déficit modéré (environ 300 à 500 kcal de moins par jour) et beaucoup de protéines, 1,8 à 2,2 g par kg soit ${kgFmt(bw * 1.8)} à ${kgFmt(bw * 2.2)} g, pour garder ton muscle. Vise une perte de 0,5 à 1 % de ton poids par semaine, pas plus.` });
    else tips.push({ id: 'nutrition', title: 'Alimentation', text: `Des repas équilibrés avec des protéines à chaque repas, environ 1,2 à 1,6 g par kg soit ${kgFmt(bw * 1.2)} à ${kgFmt(bw * 1.6)} g par jour, des légumes et des féculents autour de l’entraînement.` });
  }
  if (prudent) tips.push({ id: 'medecin', title: 'Mode prudent', text: 'Avant d’intensifier l’entraînement ou de changer ton alimentation de façon importante, demande l’avis d’un médecin.' });

  if (['seche', 'forme', 'sante'].includes(p.objectif)) {
    tips.push({ id: 'cardio', title: 'Activité en dehors des séances', text: 'Ajoute 2 à 3 séances de cardio léger de 20 à 30 minutes (marche rapide, vélo, rameur) ou vise 8 000 pas par jour. Les recommandations santé tournent autour de 150 minutes d’activité modérée par semaine.' });
  }
  tips.push({ id: 'eau', title: 'Hydratation', text: 'Bois régulièrement dans la journée, environ 1,5 à 2 L, un peu plus les jours d’entraînement et quand il fait chaud.' });
  tips.push({ id: 'deload', title: `La semaine ${BLOCK_WEEKS} est plus légère`, text: 'Moitié moins de séries, charges habituelles sans forcer. Ne la saute pas : c’est elle qui te permet de repartir plus fort sur le bloc suivant. Si tes perfs baissent avant, l’app te proposera de l’avancer.' });
  const timeline = p.objectif === 'seche'
    ? 'Les premiers changements se voient en 4 à 8 semaines si tu es régulier à l’entraînement et à table.'
    : 'Tu gagnes en force dès les 2 à 4 premières semaines (ton système nerveux apprend), les changements visibles arrivent vers 8 à 12 semaines de régularité.';
  tips.push({ id: 'patience', title: 'À quoi t’attendre', text: timeline });
  tips.push({ id: 'douleur', title: 'Écoute ton corps', text: 'Une courbature les jours suivants est normale. Une douleur vive, articulaire ou qui dure, non : arrête l’exercice, remplace-le, et consulte si ça persiste.' });
  return tips;
}

// Un conseil différent chaque jour.
export function tipOfDay(p, program, date = new Date()) {
  const tips = coachTips(p, program);
  const day = Math.floor(date.getTime() / 864e5);
  return tips[day % tips.length];
}
