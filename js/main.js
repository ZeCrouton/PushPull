// PushPull : démarrage, navigation et écrans.

import { load, save, reset, exportData, parseImport, DEFAULT_PROFILE } from './store.js';
import { generate, healthMode, weekInfo, forWeek, alternatives, alternativesFor, swap, addPref, targetSets, hasGear, gearSet, BLOCK_WEEKS } from './engine.js';
import { ownedEq } from './gear.js';
import { increment, hasLoad, canLoad, usesKg, lastPerf, prescribe, warmupFor, perDumbbell, oneDumbbell, dbNote, roundLoad, stepLoad, formatSets, recordsOf, bests, totalVolume, totalSets, weeklySets, entriesFor, score, fmtKg, fatigue } from './progress.js';
import { EXERCISE, EXERCISES, UNILATERAL, sidesOf, lestOf, BAND_TWIN } from './exercises.js';
import { CARDIO, MULTI_BENCH, MUSCLE, MUSCLES, GOAL, LEVEL, ZONES, EQUIPMENT_PRESETS, WEEKDAYS, WEEKDAYS_SHORT, DEFAULT_DAYS, ACCENTS, EQUIPMENT } from './data.js';
import { STEPS, STEP, muscleLevel } from './steps.js';
import { coachTips, tipOfDay, recommendedDays, frequencyAdvice } from './coach.js';
import { esc, icon, plural, formatPresc, coach } from './ui.js';
import { applyAccent, isHex, applyStyle, STYLES } from './theme.js';
import { chartSvg, weightSection, bodySection, calendarSection, volumeSection, recordsSection, stagnationSection, goalsSection, badgesSection } from './progres-ui.js';
import { cleanWeights, weightVerdict, targetProgress, setsByMuscle, muscleLevels, volumeStats, liftedLike, monthGrid, recentRecords, allRecordsCount, progression, stagnating, goalProgress, badgeList, bestKg, toISO, mondayOf as statsMonday, dayOf } from './stats.js';
import { shareCardImage } from './share.js';
import { catalog, defaultSets, buildSession, buildProgram, review } from './custom.js';
import { animate } from './preview.js';

const app = document.getElementById('app');
let state = load();
let draft = null;
let draftFor = null;
const ui = { sheet: null, toast: null, toastTimer: null, dismissed: new Set() };

// ---------- Aperçu animé d'un exercice ----------

// Nom cliquable ; texte simple pour un ancien exercice absent du catalogue.
const exLink = (id, label = EXERCISE[id]?.name || id) => (EXERCISE[id] ? `<button type="button" class="ex-link" data-act="ex-preview" data-id="${id}">${esc(label)}</button>` : esc(label));
// Bouton à côté d'une ligne qui a déjà sa propre action.
const exPeek = (id) => `<button type="button" class="icon-btn ex-peek" data-act="ex-preview" data-id="${id}" aria-label="Voir le mouvement : ${esc(EXERCISE[id].name)}">${icon.play(14)}</button>`;
const lestBadge = (id) => (lestOf(id) ? `<span class="lest-badge"><span class="lest-ico" aria-hidden="true"></span><span>À mettre : <b>${lestOf(id)}</b></span></span>` : '');
const exDemo = (id) => `<div class="demo" data-anim="${id}" data-label="${esc(EXERCISE[id].name)}"></div>`;

function previewHtml() {
  const ex = EXERCISE[ui.preview];
  if (!ex) return '';
  return `
  <div class="sheet-bg" data-act="preview-close">
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(ex.name)}" data-stop>
      <h2 style="font-size:1.375rem">${esc(ex.name)}</h2>
      ${lestBadge(ui.preview)}
      ${exDemo(ui.preview)}
      <ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <button class="btn soft" data-act="preview-close">Fermer</button>
    </div>
  </div>`;
}

function closePreview() {
  ui.preview = null;
  drawOverlay();
}

// ---------- Styles : apparence et vocabulaire ----------

const LEX = {
  original: {
    tabs: ['Accueil', 'Programme', 'Progrès', 'Profil'],
    today: 'Aujourd’hui', next: 'Prochaine séance', start: 'Démarrer la séance', unit: 'exercice',
    todo: 'À faire', set: 'Série', rest: 'Repos', skip: 'Passer', nextEx: 'Suivant', finish: 'Terminer',
    doneKicker: 'Séance terminée', doneTitle: (n) => `Bien joué${n ? ' ' + n : ''} !`,
    hits: [], setDone: 'Série faite', restEnd: 'Repos terminé, série suivante !', back: 'Retour à l’accueil'
  },
  bd: {
    tabs: ['Épisode', 'Saison', 'Exploits', 'Héros'],
    today: 'Épisode du jour', next: 'Prochain épisode', start: 'En action !', unit: 'scène',
    todo: 'Le plan du coach', set: 'Case', rest: 'Pause… tic tac', skip: 'Zap !', nextEx: 'Scène suivante', finish: 'Fin de l’épisode',
    doneKicker: 'Fin de l’épisode', doneTitle: () => 'KA-BOOM !',
    hits: ['POW !', 'BAM !', 'WHAM !', 'BOUM !', 'ZING !', 'KRAK !'], setDone: 'Case faite !', restEnd: 'DRIIING ! On y retourne !', back: 'Retour à la couverture'
  },
  boxe: {
    tabs: ['Ring', 'Calendrier', 'Palmarès', 'Boxeur'],
    today: 'Ce soir sur le ring', next: 'Prochain combat', start: 'Ding ! Monter sur le ring', unit: 'round',
    todo: 'Consigne du coin', set: 'N°', rest: 'Minute de repos', skip: 'Ding !', nextEx: 'Round suivant', finish: 'Fin du combat',
    doneKicker: 'L’arbitre lève ton bras', doneTitle: () => 'Victoire !',
    hits: ['Touché !', 'Direct !', 'Crochet !', 'Uppercut !', 'Jab !'], setDone: 'Série faite !', restEnd: 'Ding ! Reprise suivante !', back: 'Retour aux vestiaires'
  }
};
const styleId = () => (LEX[state.settings.style] ? state.settings.style : 'original');
const T = (key) => LEX[styleId()][key] ?? LEX.original[key];

function applyLook() {
  const st = applyStyle(styleId());
  state.settings.accent = applyAccent(state.settings.accent, st.light);
}
applyLook();

// ---------- Outils ----------

const clone = (o) => JSON.parse(JSON.stringify(o));
const todayISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const weekdayIndex = (d = new Date()) => (d.getDay() + 6) % 7;
const mondayOf = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - weekdayIndex(x)); return x; };
const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };
const persist = () => { if (!save(state)) toast('Impossible d’enregistrer sur cet appareil'); };

function toast(text) {
  ui.toast = text;
  clearTimeout(ui.toastTimer);
  ui.toastTimer = setTimeout(() => { ui.toast = null; drawOverlay(); }, 2800);
  drawOverlay();
}

function regenerate() {
  state.program = generate(state.profile);
  persist();
}

function sessionsThisWeek() {
  const start = mondayOf();
  const end = new Date(start); end.setDate(end.getDate() + 7);
  return state.log.filter((l) => { const d = new Date(l.date + 'T12:00'); return d >= start && d < end; });
}

function weekStreak() {
  const weeks = new Set(state.log.map((l) => mondayOf(new Date(l.date + 'T12:00')).getTime()));
  let cursor = mondayOf();
  if (!weeks.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 7);
  let n = 0;
  while (weeks.has(cursor.getTime())) { n++; cursor.setDate(cursor.getDate() - 7); }
  return n;
}

function currentWeek() {
  return weekInfo(state.startDate);
}

// Programme en vigueur : le programme perso de la semaine s'il est activé, sinon le programme généré.
let progMemo = { key: null, value: null };
function prog() {
  const w = state.customWeek;
  if (!w?.active || !w.sessions?.some((x) => x.items?.length)) return state.program;
  const key = JSON.stringify([state.profile, w]);
  if (progMemo.key !== key) {
    const built = buildProgram(state.profile, w);
    progMemo = { key, value: built.sessions.length ? built : state.program };
  }
  return progMemo.value;
}

// Séance du jour créée par l'utilisateur (valable aujourd'hui seulement).
function dayCustom() {
  const d = state.customDay;
  if (!d || d.date !== todayISO() || !d.items?.length) return null;
  return buildSession(state.profile, { ...d, day: weekdayIndex() }, 'j0');
}

function sessionById(id) {
  if (id === 'j0') return dayCustom();
  return prog()?.sessions.find((s) => s.id === id) || state.program?.sessions.find((s) => s.id === id);
}

// Consigne de la semaine du bloc. Séances perso : on garde les séries choisies par l'utilisateur.
function planFor(base) {
  const s = forWeek(base, currentWeek().week, prog().rir, { duree: base.custom ? 0 : Number(state.profile.duree) || 60 });
  if (base.custom) s.exercises = base.exercises.map((e) => ({ ...e }));
  return s;
}

// Plan stocké d'une séance perso, pour la modifier.
function customPlan(id) {
  if (id === 'j0') return state.customDay;
  if (/^c\d+$/.test(id)) return state.customWeek?.sessions[Number(id.slice(1))];
  return null;
}

// ---------- Gabarits communs ----------

const tabbar = (active) => `
  <div class="tabbar"><nav aria-label="Navigation principale">
    ${[['accueil', T('tabs')[0], icon.home], ['programme', T('tabs')[1], icon.calendar], ['progres', T('tabs')[2], icon.chart], ['profil', T('tabs')[3], icon.user]]
      .map(([id, label, ic]) => `<a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${ic(22)}${label}</a>`).join('')}
  </nav></div>`;

const reasonsList = (reasons) => `
  <div class="card flat" style="gap:0;padding:6px 14px">
    ${reasons.map((r) => `<div class="reason"><span class="dot"></span><span style="font-size:0.875rem"><b style="font-weight:600">${esc(r.title)}</b><br><span class="muted">${esc(r.detail)}</span></span></div>`).join('')}
  </div>`;

const tipsList = (tips) => `
  <div class="card flat" style="gap:0;padding:6px 14px">
    ${tips.map((t) => `<div class="reason"><span class="dot"></span><span style="font-size:0.875rem"><b style="font-weight:600">${esc(t.title)}</b><br><span class="muted">${esc(t.text)}</span></span></div>`).join('')}
  </div>
  <p class="small muted">Repères généraux d’entraînement, pas un avis médical ni diététique.</p>`;

const warningsList = (warnings) => warnings.map((w) => `<div class="notice warn"><span>${esc(w.text)}</span></div>`).join('');

const muscleNames = (ids) => ids.map((m) => MUSCLE[m]?.label).filter(Boolean).join(' · ');

// ---------- Écrans ----------

function viewWelcome() {
  return `
  <main class="screen" style="justify-content:center;gap:28px">
    <img class="welcome-logo" src="icons/logo-336.jpg" alt="Logo PushPull" width="112" height="112">
    <div style="display:flex;flex-direction:column;gap:10px">
      <h1 style="font-size:2.5rem">PushPull</h1>
      <p class="lead" style="font-size:1.0625rem">Ton programme de musculation, taillé pour toi.</p>
    </div>
    <ul class="bullets">
      <li>${icon.bolt(20)}<span>Un programme construit selon ton profil, ton temps et ton matériel.</span></li>
      <li>${icon.shield(20)}<span>Des règles d’entraînement reconnues, des exercices adaptés à tes zones sensibles.</span></li>
      <li>${icon.edit(20)}<span>Tu décides de tout, et tu peux tout modifier à tout moment.</span></li>
    </ul>
    <div class="grow"></div>
    <div class="footer">
      <button class="btn" data-act="start">Commencer ${icon.arrow(18)}</button>
      <p class="small muted" style="text-align:center">100 % gratuit · sans compte · tes données restent sur ton téléphone</p>
    </div>
  </main>`;
}

function viewStep(index, mode) {
  const step = STEPS[index];
  const editing = mode === 'edit';
  const pct = Math.round(((index + 1) / STEPS.length) * 100);
  const back = editing ? '#/profil' : index === 0 ? '#/bienvenue' : `#/questionnaire/${index}`;
  return `
  <main class="screen">
    <div class="topbar">
      <a class="icon-btn" href="${back}" aria-label="${editing ? 'Annuler' : 'Retour'}">${editing ? icon.close(20) : icon.back(20)}</a>
      ${editing ? '<span class="grow"></span><span class="step-count">Modification</span>' : `<div class="progress" aria-hidden="true"><span style="width:${pct}%"></span></div><span class="step-count">${index + 1} / ${STEPS.length}</span>`}
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <p class="kicker">${esc(step.kicker)}</p>
      <h1 class="title">${esc(step.title)}</h1>
      ${step.lead ? `<p class="lead">${esc(step.lead)}</p>` : ''}
    </div>
    ${step.render(draft, ui)}
    <div class="grow"></div>
    <div class="footer">
      <button class="btn" data-act="${editing ? 'save-edit' : 'next'}" data-cta ${step.valid(draft) ? '' : 'disabled'}>
        ${editing ? 'Enregistrer et réajuster' : index === STEPS.length - 1 ? 'Créer mon programme' : 'Continuer'}
      </button>
    </div>
  </main>`;
}

function programStats(p) {
  const weekly = Object.values(p.weeklySets);
  const avg = weekly.length ? Math.round(weekly.reduce((a, b) => a + b, 0) / weekly.length) : 0;
  const minutes = p.sessions.length ? Math.round(p.sessions.reduce((t, s) => t + mins(s), 0) / p.sessions.length) : 0;
  return `
  <div class="grid4">
    <div class="stat"><b>${p.sessions.length}</b><span>séances / sem.</span></div>
    <div class="stat"><b>${minutes}'</b><span>par séance</span></div>
    <div class="stat"><b>${BLOCK_WEEKS}</b><span>semaines</span></div>
    <div class="stat"><b>~${avg}</b><span>séries / muscle</span></div>
  </div>`;
}

function viewReady() {
  const p = state.program;
  return `
  <main class="screen">
    <div style="display:flex;flex-direction:column;gap:8px;padding-top:8px">
      <p class="kicker">Étape ${STEPS.length} / ${STEPS.length} · terminé</p>
      <h1 class="title" style="font-size:1.875rem">Ton programme est prêt</h1>
      <p class="lead">Construit à partir de tes réponses. Voici pourquoi.</p>
    </div>
    ${programStats(p)}
    ${p.prudent ? '<div class="notice warn"><span><b>Mode prudent activé.</b> Demande l’avis d’un médecin avant de commencer.</span></div>' : ''}
    ${warningsList(p.warnings)}
    ${reasonsList(p.reasons)}
    <p class="group-title">Les conseils du coach</p>
    ${tipsList(coachTips(state.profile, p).slice(0, 4))}
    <p class="small muted" style="display:flex;gap:8px;align-items:center">${icon.edit(16)} Tout est modifiable à tout moment depuis ton profil. Tous les conseils sont dans l’onglet Programme.</p>
    <div class="grow"></div>
    <div class="footer">
      <a class="btn" href="#/accueil">C’est parti</a>
      <button class="btn ghost" data-act="redo">Modifier mes réponses</button>
    </div>
  </main>`;
}

function sessionForToday() {
  const p = prog();
  const today = weekdayIndex();
  const doneToday = state.log.find((l) => l.date === todayISO());
  const todays = dayCustom() || p.sessions.find((s) => s.day === today);
  // Prochaine séance à venir dans l'ordre de la semaine.
  const upcoming = [...p.sessions].sort((a, b) => ((a.day - today + 7) % 7) - ((b.day - today + 7) % 7));
  const next = upcoming.find((s) => s.day !== today) || upcoming[0];
  return { todays, doneToday, next };
}

// Séances de cette semaine dont le jour est passé sans avoir été faites (ni remplacées ce jour-là).
function missedSessions() {
  // Le décompte démarre à la première séance enregistrée : rien à rattraper avant.
  if (!state.startDate) return [];
  const today = weekdayIndex();
  const done = sessionsThisWeek();
  const monday = mondayOf();
  return prog().sessions.filter((s) => {
    if (s.day >= today || done.some((l) => l.session === s.id || weekdayIndex(new Date(l.date + 'T12:00')) === s.day)) return false;
    // Rien à rattraper avant le début du programme.
    const date = new Date(monday); date.setDate(date.getDate() + s.day); date.setHours(23, 59);
    return date >= new Date(state.startDate);
  }).sort((a, b) => a.day - b.day);
}

// Durée affichée : sans les 8 min d'échauffement quand l'utilisateur l'a supprimé.
const mins = (x) => Math.max(0, x.minutes - (state.settings.warmup === false && x.minutes ? 8 : 0));

function viewEmpty(tab) {
  return `
  <main class="screen with-nav">
    <h1 class="title">Aucune séance possible</h1>
    ${warningsList(prog().warnings)}
    <p class="lead">Avec ce matériel et ces zones sensibles, aucun exercice ne convient aux muscles choisis. Ajoute du matériel ou d\u2019autres muscles.</p>
    <a class="btn" href="#/profil">Modifier mon profil</a>
  </main>
  ${tabbar(tab)}`;
}

// Perfs en baisse ou séances jugées dures : on propose d'avancer la semaine légère.
// Rappel de sauvegarde : tout vit sur l'appareil, donc on propose d'exporter après 14 jours.
const daysSince = (iso) => Math.floor((Date.now() - new Date(iso + 'T12:00').getTime()) / 86400000);
function backupAge() {
  const since = state.settings.backupAt || state.log[0]?.date;
  return since ? daysSince(since) : 0;
}
function backupNotice() {
  if (state.log.length < 3 || backupAge() < 14) return '';
  if (state.settings.backupLater && state.settings.backupLater > todayISO()) return '';
  const when = state.settings.backupAt ? `Ta dernière sauvegarde date d’il y a ${plural(backupAge(), 'jour')}` : 'Tu n’as encore jamais sauvegardé tes données';
  return `<div class="notice warn" style="gap:8px"><span><b>${when}.</b> Tout reste sur ce téléphone : si l’app est effacée ou le téléphone changé, tu perds ton historique. Un fichier de sauvegarde se garde en 2 secondes.</span>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm light" data-act="export">Sauvegarder maintenant</button><button class="btn sm ghost" data-act="backup-later">Plus tard</button></div></div>`;
}

// Après la séance : un petit bilan chiffré à la place du simple « bien joué ».
function doneRecap(entry) {
  const sets = (entry.exercises || []).reduce((t, e) => t + e.sets.length, 0);
  if (!sets) return '';
  const vol = Math.round(totalVolume(entry));
  const prs = recordsOf(entry, state.log.slice(0, state.log.indexOf(entry)));
  const bits = [plural(sets, 'série')];
  if (vol) bits.push(`${vol.toLocaleString('fr-FR')} kg soulevés`);
  if (entry.duration >= 60) bits.push(`${Math.round(entry.duration / 60)} min`);
  const thing = vol >= 100 ? liftedLike(vol) : '';
  return `<span class="small" style="display:block;margin-top:4px">${bits.join(' · ')}${thing ? `, ${thing}` : ''}.</span>`
    + (prs.length ? `<span class="small" style="display:block;margin-top:4px"><b>${prs.length > 1 ? `${prs.length} records battus` : 'Record battu'} :</b> ${esc(prs.slice(0, 2).map((r) => r.name).join(', '))}${prs.length > 2 ? ` et ${prs.length - 2} autre${prs.length > 3 ? 's' : ''}` : ''}.</span>` : '');
}

function fatigueNotice(wk) {
  if (wk.deload || wk.week < 3 || state.settings.fatigueSeen === todayISO(mondayOf())) return '';
  const f = fatigue(state.log);
  if (!f.tired) return '';
  const why = f.hard ? 'Tes deux dernières séances t’ont paru dures' : `Tes perfs baissent sur ${f.dropping.length} exercices`;
  return `<div class="notice warn" style="gap:8px"><span><b>${why}.</b> C’est souvent de la fatigue accumulée. Une semaine légère maintenant te fera repartir plus fort, et un nouveau bloc commencera lundi prochain.</span>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm light" data-act="deload-now">Passer en semaine légère</button><button class="btn sm ghost" data-act="fatigue-dismiss">Pas maintenant</button></div></div>`;
}

function viewHome() {
  const p = prog();
  if (!p.sessions.length) return viewEmpty('accueil');
  const wk = currentWeek();
  const { todays, doneToday, next } = sessionForToday();
  const done = sessionsThisWeek();
  const doneDays = new Set(done.map((l) => weekdayIndex(new Date(l.date + 'T12:00'))));
  const trainDays = new Set(p.sessions.map((s) => s.day));
  if (todays) trainDays.add(weekdayIndex());
  const today = weekdayIndex();
  const focus = todays && !doneToday ? todays : next;
  const isToday = focus === todays && !doneToday;
  const s = planFor(focus);
  const name = state.profile.prenom ? `Salut ${esc(state.profile.prenom)}` : 'Salut';
  const streak = weekStreak();
  const later = [...p.sessions].filter((x) => x !== focus && ((x.day - today + 7) % 7) > 0).sort((a, b) => ((a.day - today + 7) % 7) - ((b.day - today + 7) % 7)).slice(0, 2);
  return `
  <main class="screen with-nav">
    <div class="topbar" style="justify-content:space-between">
      <div style="display:flex;flex-direction:column;gap:2px">
        <span class="small muted">Semaine ${wk.week} sur ${BLOCK_WEEKS} · bloc ${wk.block}</span>
        <h1 style="font-size:1.5rem">${name}</h1>
      </div>
      ${streak ? `<span class="badge accent" style="min-height:34px;padding:0 12px;gap:6px">${icon.flame(16)} ${plural(streak, 'semaine')}</span>` : ''}
    </div>
    ${coach(doneToday ? 'Bien joué pour aujourd’hui ! Repose-toi, le prochain épisode arrive vite.' : isToday ? `Salut${state.profile.prenom ? ' ' + state.profile.prenom : ''} ! Aujourd’hui : ${focus.name}. ${s.exercises.length} scènes, environ ${mins(focus)} min. On y va ?` : `Pas d’épisode aujourd’hui : récupère bien. Prochain épisode ${['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'][focus.day]} : ${focus.name}.`)}
    ${state.live ? `<a class="notice ok" href="#/go" style="text-decoration:none;flex-direction:row;align-items:center;justify-content:space-between"><span><b>Séance en cours :</b> ${esc(state.live.name)}</span><span class="btn sm light">Reprendre</span></a>` : ''}
    ${backupNotice()}
    ${fatigueNotice(wk)}
    ${wk.deload ? '<div class="notice"><span><b>Semaine de récupération.</b> Moitié moins de séries, effort léger : c’est là que tu récupères et progresses.</span></div>' : ''}
    <h2 class="sec-title">Ma semaine</h2>
    <div class="grid7 week" aria-label="Ta semaine">
      ${WEEKDAYS_SHORT.map((d, i) => {
        const cls = doneDays.has(i) ? 'done' : i === today ? 'today' : trainDays.has(i) ? 'train' : '';
        const label = `${WEEKDAYS[i]}${doneDays.has(i) ? ', séance faite' : trainDays.has(i) ? ', jour d’entraînement' : ''}`;
        return `<div class="d"><span aria-hidden="true">${d}</span><span class="b ${cls}" role="img" aria-label="${label}">${doneDays.has(i) ? icon.check(16) : ''}</span></div>`;
      }).join('')}
    </div>
    ${doneToday ? `<div class="notice ok" style="flex-direction:row;align-items:center;justify-content:space-between;gap:8px"><span><b>Bien joué, séance faite aujourd’hui.</b> Récupère bien.${doneRecap(doneToday)}</span><button class="btn sm soft" data-act="undo-ask" data-idx="${state.log.indexOf(doneToday)}">Supprimer la séance</button></div>` : ''}
    <h2 class="sec-title">Ma séance</h2>
    <div class="card hero">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span class="kicker" style="font-size:0.75rem">${isToday ? T('today') : `${T('next')} · ${WEEKDAYS[focus.day]}`}</span>
        <span class="small muted">≈ ${mins(focus)} min</span>
      </div>
      <div>
        <h2 style="font-size:2rem">${esc(focus.name)}</h2>
        <p class="small muted" style="margin-top:6px">${esc(muscleNames(focus.focus.filter((m) => m !== 'abdos' && m !== 'lombaires').slice(0, 4)))}</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;font-size:0.875rem">
        ${s.exercises.slice(0, 3).map((e) => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${exLink(e.id)}</span><span class="muted" style="white-space:nowrap">${esc(planLine(e, prescribe(e, state.log, { profile: state.profile, rir: s.rir, deload: s.deload })).replace(/ par haltère| \(un seul haltère\)| rép\./g, '').replace(/(\d) à (\d+)(?= à | s|$)/, '$1–$2').replace(' à ', ' · '))}</span></div>`).join('')}
        ${s.exercises.length > 3 ? `<span class="muted">+ ${plural(s.exercises.length - 3, 'exercice')}</span>` : ''}
      </div>
      ${isToday ? `<button class="btn${state.live ? '' : ' btn-side'}" data-act="live-start" data-s="${focus.id}"><span class="side-arrow" aria-hidden="true">${icon.play(18)}</span> ${T('start')}</button><a class="btn ghost" href="#/seance/${focus.id}" style="min-height:44px">Voir le détail</a>` : `<a class="btn" href="#/seance/${focus.id}">Voir la séance</a>`}
    </div>
    ${doneToday || state.live ? '' : missedSessions().map((x) => `<a class="btn soft" href="#/seance/${x.id}">Rattraper : ${esc(x.name)} (${WEEKDAYS[x.day].toLowerCase()})</a>`).join('')}
    ${doneToday ? '' : `<a class="btn soft" href="#/creer/jour">${icon.edit(16)} ${dayCustom() ? 'Modifier ma séance du jour' : 'Créer ma propre séance du jour'}</a>`}
    <h2 class="sec-title">Mes chiffres</h2>
    <div class="grid3">
      <div class="stat"><b>${done.length}/${p.sessions.length}</b><span>cette semaine</span></div>
      <div class="stat"><b>${streak}</b><span>sem. d’affilée</span></div>
      <div class="stat"><b>${state.log.length}</b><span>séances en tout</span></div>
    </div>
    ${(() => { const t = tipOfDay(state.profile, p); return `<h2 class="sec-title">Le coach</h2><a class="card flat coach-card" href="#/programme" style="text-decoration:none;color:inherit;gap:6px"><span class="kicker" style="font-size:0.75rem">Conseil du coach</span><b>${esc(t.title)}</b><span class="small muted">${esc(t.text)}</span></a>`; })()}
    ${later.length ? `<p class="group-title">À venir</p><div class="list upcoming">${later.map((x) => `
      <a class="row" href="#/seance/${x.id}">
        <span class="lbl"><b style="font-weight:600">${esc(x.name)}</b><br><span class="small muted">${WEEKDAYS[x.day]} · ${esc(muscleNames(x.focus.slice(0, 3)))}</span></span>
        ${icon.next(18)}
      </a>`).join('')}</div>` : ''}
  </main>
  ${tabbar('accueil')}`;
}

function viewProgram() {
  const p = prog();
  if (!p.sessions.length) return viewEmpty('programme');
  const wk = currentWeek();
  const sorted = [...p.sessions].sort((a, b) => a.day - b.day);
  const hasWeek = state.customWeek?.sessions?.some((x) => x.items?.length);
  return `
  <main class="screen with-nav">
    <div class="topbar"><h1 style="font-size:1.625rem">Mon programme</h1></div>
    ${hasWeek ? `<div class="segmented" role="group" aria-label="Programme utilisé">
      <button data-act="program-mode" data-val="gen" aria-pressed="${!p.custom}">Généré par l’app</button>
      <button data-act="program-mode" data-val="perso" aria-pressed="${!!p.custom}">Mon programme perso</button>
    </div>` : ''}
    <div class="card flat" style="gap:10px">
      <b>Crée tes propres séances</b>
      <span class="small muted">Choisis toi-même tes exercices parmi ceux possibles avec ton matériel. Le coach donne son avis avant que tu valides.</span>
      <div class="grid2">
        <a class="btn sm soft" href="#/creer/jour">${dayCustom() ? 'Ma séance du jour' : 'Séance du jour'}</a>
        <a class="btn sm soft" href="#/creer/semaine">${hasWeek ? 'Modifier ma semaine' : 'Séances de la semaine'}</a>
      </div>
      ${hasWeek && p.custom ? '<button class="btn sm ghost" data-act="custom-week-delete-ask" style="color:var(--muted)">Supprimer mon programme perso</button>' : ''}
    </div>
    <div class="card flat">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
        <b style="font-family:var(--head);font-size:1.25rem">${esc(p.split)}</b>
        <span class="small muted">Bloc ${wk.block}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(${BLOCK_WEEKS},minmax(0,1fr));gap:4px" aria-label="Semaine ${wk.week} sur ${BLOCK_WEEKS}">
        ${Array.from({ length: BLOCK_WEEKS }, (_, i) => `<span style="height:6px;border-radius:3px;background:${i < wk.week ? 'var(--accent)' : 'var(--surface-2)'}"></span>`).join('')}
      </div>
      <p class="small muted">Semaine ${wk.week} sur ${BLOCK_WEEKS}. ${wk.deload ? 'Semaine de récupération : volume réduit.' : `La semaine ${BLOCK_WEEKS} sert à récupérer avant le bloc suivant.`}</p>
    </div>
    ${warningsList(p.warnings)}
    ${dayCustom() ? `<a class="card" href="#/seance/j0" style="text-decoration:none;color:inherit;gap:6px;border-color:var(--accent)">
      <div style="display:flex;justify-content:space-between;gap:8px"><span class="kicker" style="font-size:0.75rem">Aujourd’hui · créée par toi</span><span class="small muted">≈ ${mins(dayCustom())} min</span></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span><b style="font-family:var(--head);font-size:1.25rem">${esc(dayCustom().name)}</b><br><span class="small muted">${esc(muscleNames(dayCustom().focus))}</span></span>${icon.next(18)}</div>
    </a>` : ''}
    <h2 class="sec-title">Mes séances</h2>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${sorted.map((s) => `
        <a class="card" href="#/seance/${s.id}" style="text-decoration:none;color:inherit;gap:6px">
          <div style="display:flex;justify-content:space-between;gap:8px">
            <span class="kicker" style="font-size:0.75rem">${WEEKDAYS[s.day] || ''}</span>
            <span class="small muted">≈ ${mins(s)} min · ${plural(s.exercises.length, 'exercice')}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span><b style="font-family:var(--head);font-size:1.25rem">${esc(s.name)}</b><br><span class="small muted">${esc(muscleNames(s.focus))}</span></span>
            ${icon.next(18)}
          </div>
        </a>`).join('')}
    </div>
    <p class="group-title">${p.custom ? 'Ce que le coach en pense' : 'Pourquoi ce programme'}</p>
    ${reasonsList(p.reasons)}
    <p class="group-title">Les conseils du coach</p>
    ${tipsList(coachTips(state.profile, p))}
  </main>
  ${tabbar('programme')}`;
}

function viewSession(id) {
  const base = sessionById(id);
  if (!base) return viewMissing();
  const wk = currentWeek();
  const s = planFor(base);
  const doneToday = state.log.some((l) => l.date === todayISO() && l.session === id);
  const st = sessionForToday();
  const isToday = st.todays?.id === id && !st.doneToday && !doneToday; // séance du jour, pas encore faite
  return `
  <main class="screen">
    <div class="topbar">
      <a class="icon-btn" href="#/accueil" aria-label="Retour">${icon.back(20)}</a>
      <span class="grow"></span>
      <span class="badge">${icon.clock(14)}&nbsp;≈ ${mins(base)} min</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px">
      <p class="kicker">${id === 'j0' ? 'Aujourd’hui · créée par toi' : `${isToday ? `Aujourd’hui, ${(WEEKDAYS[base.day] || '').toLowerCase()}` : WEEKDAYS[base.day] || ''} · semaine ${wk.week}${base.custom ? ' · perso' : ''}`}</p>
      <h1 class="title">${esc(base.name)}</h1>
      <p class="small muted">${esc(muscleNames(base.focus))}</p>
    </div>
    ${base.custom ? `<a class="btn sm soft" style="align-self:flex-start" href="${id === 'j0' ? '#/creer/jour' : `#/creer/seance/${id.slice(1)}`}">${icon.edit(16)} Modifier mes exercices</a>` : ''}
    ${s.deload && base.custom ? '<div class="notice"><span><b>Semaine de récupération :</b> le coach conseille de faire environ moitié moins de séries et de ne pas forcer.</span></div>' : ''}
    ${s.deload && !base.custom ? '<div class="notice"><span><b>Semaine de récupération :</b> moitié moins de séries, charges habituelles mais sans forcer.</span></div>' : ''}
    ${s.extra ? `<div class="notice"><span><b>Semaine ${wk.week} : on monte en volume.</b> Une série de plus sur ${s.extra > 1 ? `${s.extra} gros mouvements` : 'le gros mouvement'} de la séance (quelques minutes de plus).</span></div>` : ''}
    ${(() => {
      const rirs = [...new Set(s.exercises.map((e) => e.rir ?? s.rir))].sort((a, b) => a - b);
      const lo = rirs[0] ?? s.rir, hi = rirs[rirs.length - 1] ?? s.rir;
      const n = lo === hi ? `${lo} répétition${lo > 1 ? 's' : ''}` : `${lo} à ${hi} répétitions`;
      return `<div class="card flat" style="gap:6px">
      <b>Effort : garde ${n} en réserve</b>
      <span class="small muted">Arrête chaque série quand tu sens qu’il te reste encore ${n} propre${hi > 1 ? 's' : ''}${lo === hi ? '' : ' : plus de marge sur les gros mouvements lourds, moins sur l’isolation (indiqué sur chaque exercice)'}. Quand tu fais le haut de la fourchette sur toutes les séries, la charge monte.</span>
    </div>`;
    })()}
    ${state.settings.warmup === false
      ? '<button class="btn sm ghost" data-act="setting-toggle" data-key="warmup" style="align-self:flex-start">Réafficher l’échauffement</button>'
      : `<div class="card flat" style="gap:6px">
      <b>Échauffement · 8 min</b>
      <span class="small muted">${esc(cardioWarmup())}</span>
      <button class="btn sm soft" data-act="setting-toggle" data-key="warmup" style="align-self:flex-start">Supprimer l’échauffement</button>
    </div>`}
    ${finisher() ? `<div class="card flat" style="gap:6px"><b>Finisher (facultatif) · 8 min</b><span class="small muted">${esc(finisher())}</span></div>` : ''}
    ${state.profile.objectif === 'sante' ? `<div class="card flat" style="gap:6px"><b>Mobilité et équilibre · 5 min, en fin de séance</b><span class="small muted">10 cercles de hanches de chaque côté, 10 rotations du haut du dos à quatre pattes de chaque côté, 10 flexions de cheville genou vers le mur de chaque côté, puis 30 s en équilibre sur un pied de chaque côté, près d’un appui. Sans douleur, en respirant calmement.</span></div>` : ''}
    ${s.exercises.some((e) => e.ss) ? `<div class="ss-notice" role="note"><b>⚡ ${new Set(s.exercises.filter((e) => e.ss).map((e) => e.ss)).size > 1 ? `${new Set(s.exercises.filter((e) => e.ss).map((e) => e.ss)).size} supersets` : '1 superset'} dans cette séance</b><span>Deux exercices enchaînés sans repos, repérés par le bandeau rouge rayé.</span></div>` : ''}
    ${(() => {
      const labels = []; const seen = {}; let n = 0;
      s.exercises.forEach((e) => {
        if (!e.ss) labels.push({ num: String(++n) });
        else if (!seen[e.ss]) { seen[e.ss] = ++n; labels.push({ num: `${n}A`, first: true, tag: n }); }
        else labels.push({ num: `${seen[e.ss]}B`, tag: seen[e.ss] });
      });
      return s.exercises.map((e, i) => {
      const ex = EXERCISE[e.id];
      const lb = labels[i];
      const plan = prescribe(e, state.log, { profile: state.profile, rir: s.rir, deload: s.deload });
      return `${e.ss && lb.first ? `<div class="ss-banner mini" role="note"><div class="ss-top"><span class="ss-bolt" aria-hidden="true">⚡</span><b class="ss-title">Superset ${lb.tag}</b><span class="ss-tour">${e.sets} tours</span></div><div class="ss-msg"><b>${lb.tag}A</b> ${esc(EXERCISE[e.id].name)} <b>→ sans repos →</b> <b>${lb.tag}B</b> ${esc(partnerName(s.exercises, e))}</div></div>` : ''}
      <article class="ex${e.ss ? ' ss-ex' : ''}">
        <div class="ex-head">
          <span class="ex-num">${lb.num}</span>
          <div style="flex:1;display:flex;flex-direction:column;gap:6px">
            <span class="ex-name">${exLink(e.id)}</span>
            ${lestBadge(e.id)}
            <div class="ex-meta">
              <span class="badge accent">${esc(MUSCLE[e.muscle].label)}</span>
              ${ex.s.slice(0, 2).map((m) => `<span class="badge">${esc(MUSCLE[m].label)}</span>`).join('')}
            </div>
            ${sidesOf(e.id) ? `<span class="small"><b>Un côté après l’autre :</b> à chaque série, fais tes répétitions ${sidesOf(e.id)[0].toLowerCase()}, puis le même nombre ${sidesOf(e.id)[1].toLowerCase()}.</span>` : ''}
            ${e.ss ? `<span class="small"><b>Superset ${lb.tag}A + ${lb.tag}B</b> · ${e.sets} tours : ${lb.first ? `fais ${lb.tag}A, puis enchaîne tout de suite ${lb.tag}B (${esc(partnerName(s.exercises, e))}), sans repos.` : `à faire juste après ${lb.tag}A, sans repos entre les deux.`} Repos seulement après ${lb.tag}B, puis on recommence.</span>` : ''}
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
          <span class="presc">${esc(planLine(e, plan))}</span>
          <span class="small muted">${e.ss ? (lb.first ? 'pas de repos, enchaîne' : 'repos après chaque tour,') : 'repos'} ${e.ss && lb.first ? '' : e.rest >= 120 ? `${Math.floor(e.rest / 60)} min${e.rest % 60 ? ` ${e.rest % 60}` : ''}` : `${e.rest} s`}</span>
        </div>
        ${goalLine(e, plan) ? `<b class="small" style="color:var(--accent-text)">${esc(goalLine(e, plan))}</b>` : ''}
        ${plan.warmup.length && state.settings.warmup !== false ? `<span class="small"><b>Échauffement avant tes ${e.sets} séries :</b> ${warmupText(plan.warmup, ex)}</span>` : ''}
        ${new Set(s.exercises.map((x) => x.rir ?? s.rir)).size > 1 ? `<span class="small">Garde <b>${e.rir ?? s.rir}</b> rép. en réserve</span>` : ''}
        <span class="small muted">${esc(plan.text)}</span>
        <ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <button class="btn sm soft" style="align-self:flex-start" data-act="swap-open" data-s="${id}" data-i="${i}">${icon.swap(16)} Remplacer</button>
      </article>`;
      }).join('');
    })()}
    <div class="footer">
      ${doneToday ? `<div class="notice ok" style="flex-direction:row;align-items:center;justify-content:space-between;gap:8px"><span><b>Séance validée aujourd’hui.</b> Bravo !</span><button class="btn sm soft" data-act="undo-ask" data-idx="${state.log.findIndex((l) => l.date === todayISO() && l.session === id)}">Supprimer la séance</button></div>` : ''}
      <button class="btn${isToday && !state.live ? ' btn-side' : ''}" data-act="live-start" data-s="${id}"><span class="side-arrow" aria-hidden="true">${icon.play(18)}</span> ${state.live?.sessionId === id ? 'Reprendre la séance' : styleId() === 'original' ? 'Démarrer la séance guidée' : T('start')}</button>
      ${doneToday ? '' : `<button class="btn ghost" data-act="done" data-s="${id}">Marquer comme faite, sans détail</button>`}
    </div>
  </main>`;
}

function barChart(weeks) {
  const W = 340, H = 150, L = 8, R = 8, T = 18, B = 24;
  const max = Math.max(1, ...weeks.map((w) => w.sets));
  const slot = (W - L - R) / weeks.length;
  const bw = Math.min(28, slot - 8);
  const label = (w, i) => (i === weeks.length - 1 ? 'Cette sem.' : w.from.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }));
  return `
  <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="group" aria-label="Séries réalisées par semaine sur ${weeks.length} semaines">
    <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--line)"/>
    ${weeks.map((w, i) => {
      const h = w.sets ? Math.max(4, (w.sets / max) * (H - T - B)) : 0;
      const cx = L + slot * i + slot / 2;
      const top = H - B - h;
      const last = i === weeks.length - 1;
      return `${h ? `<path d="M${cx - bw / 2},${H - B} V${top + 4} Q${cx - bw / 2},${top} ${cx - bw / 2 + 4},${top} H${cx + bw / 2 - 4} Q${cx + bw / 2},${top} ${cx + bw / 2},${top + 4} V${H - B} Z" fill="var(--accent)" opacity="${last ? 1 : 0.55}"/>` : ''}
        ${last && w.sets ? `<text x="${cx}" y="${top - 5}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text)">${w.sets}</text>` : ''}
        <rect x="${cx - slot / 2}" y="${T}" width="${slot}" height="${H - T - B}" fill="transparent" style="cursor:pointer" data-act="readout" tabindex="0" role="button" aria-label="Semaine du ${esc(w.from.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }))} : ${w.sets} séries" data-text="Semaine du ${esc(w.from.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }))} : ${w.sets} séries, ${w.sessions} séance${w.sessions > 1 ? 's' : ''}"><title>${w.sets} séries</title></rect>
        ${(weeks.length - 1 - i) % 2 === 0 ? `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--muted)">${esc(label(w, i))}</text>` : ''}`;
    }).join('')}
  </svg>`;
}

// Cardio disponible : échauffement et finisher adaptés au matériel.
const CARDIO_NAME = { rameur: 'rameur', velo: 'vélo', elliptique: 'elliptique', tapis_course: 'tapis de course', corde_sauter: 'corde à sauter', stepper: 'mini stepper' };
function cardioGear() {
  return CARDIO.find((c) => state.profile.materiel.includes(c));
}
function cardioWarmup() {
  const c = cardioGear();
  const start = c === 'corde_sauter' ? '3 min de corde à sauter à rythme tranquille' : c ? `5 min de ${CARDIO_NAME[c]} à allure facile` : '5 min de marche rapide ou de jumping jacks légers';
  return `${start}, quelques mouvements articulaires (épaules, hanches, genoux), puis les séries d'échauffement indiquées.`;
}
function finisher() {
  const c = cardioGear();
  if (state.profile.objectif !== 'seche' && state.profile.objectif !== 'forme') return '';
  if (!c) return state.profile.objectif === 'seche' ? 'Circuit au poids du corps : 40 s de jumping jacks, 20 s de repos, 8 tours. À ton rythme.' : '';
  return c === 'corde_sauter' ? 'Corde à sauter : 30 s rapide, 30 s de repos, 8 tours.' : `${CARDIO_NAME[c][0].toUpperCase() + CARDIO_NAME[c].slice(1)} : 30 s vite, 30 s lentement, 8 tours.`;
}

// Séance passée : consulter et corriger ce qui a été noté.
function viewLogEntry(i) {
  const l = state.log[i];
  if (!l) return viewMissing();
  const date = new Date(l.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const field = (e, k, key, value, label, mode) => `<input class="input" type="text" inputmode="${mode}" data-log="${key}" data-i="${i}" data-e="${e}" data-k="${k}" value="${value ? String(value).replace('.', ',') : ''}" placeholder="0" aria-label="${label}" style="width:76px;min-height:44px;padding:0 6px;text-align:center;flex:none">`;
  return `
  <main class="screen">
    <div class="topbar"><a class="icon-btn" href="#/progres" aria-label="Retour">${icon.back(20)}</a></div>
    <div style="display:flex;flex-direction:column;gap:6px">
      <p class="kicker">${esc(date)}</p>
      <h1 class="title">${esc(l.name)}</h1>
    </div>
    ${l.exercises?.length ? '<p class="small muted">Pour corriger, touche un chiffre. C’est enregistré tout de suite.</p>' : '<p class="muted">Séance marquée comme faite, sans détail : il n’y a rien à modifier.</p>'}
    ${(l.exercises || []).map((x, e) => {
      const ex = EXERCISE[x.id];
      const loaded = ex && (hasLoad(ex) || usesKg(ex, x.sets));
      return `
      <article class="ex" style="gap:8px">
        <span class="ex-name">${exLink(x.id)}</span>
        <button class="btn sm soft" data-act="log-ex-swap" data-i="${i}" data-e="${e}">Changer d’exercice</button>
        ${x.sets.map((s, k) => `
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="small muted" style="flex:1;white-space:nowrap">Série ${k + 1}</span>
          ${loaded ? `${field(e, k, 'kg', s.kg, `Série ${k + 1}, charge en kg`, 'decimal')}<span class="small muted">kg</span>` : ''}
          ${field(e, k, 'reps', s.reps, `Série ${k + 1}, ${x.unit === 'sec' ? 'secondes' : 'répétitions'}`, 'numeric')}<span class="small muted">${x.unit === 'sec' ? 's' : 'rép.'}</span>
        </div>`).join('')}
        <div style="display:flex;gap:8px">
          <button class="btn sm soft" data-act="log-set-add" data-i="${i}" data-e="${e}">+ Ajouter une série</button>
          ${x.sets.length > 1 ? `<button class="btn sm ghost" data-act="log-set-remove" data-i="${i}" data-e="${e}">Retirer la dernière</button>` : ''}
          ${l.exercises.length > 1 ? `<button class="btn sm ghost" data-act="log-ex-remove-ask" data-i="${i}" data-e="${e}">Retirer l’exercice</button>` : ''}
        </div>
      </article>`;
    }).join('')}
    <div class="grow"></div>
    <div class="footer">
      ${l.exercises?.length ? `<a class="btn soft" href="${coachLink(l)}">Envoyer à NVZ coach</a>` : ''}
      <a class="btn" href="#/progres">Terminé</a>
      <button class="btn ghost" data-act="undo-ask" data-idx="${i}">Supprimer la séance</button>
    </div>
  </main>`;
}

// Bloc repliable de l'écran Progrès (l'état ouvert survit aux rafraîchissements).
const foldBlock = (key, title, body, extra = '') => `
  <details class="card flat fold" data-fold="${key}" ${ui.fold?.[key] ? 'open' : ''}>
    <summary><b>${title}</b>${extra ? ` <span class="small muted">${extra}</span>` : ''}</summary>
    <div class="fold-body">${body}</div>
  </details>`;

// Fiche d'un exercice : courbe, record, dernières séances et objectifs.
function exerciseSheet(records, selected, now) {
  const ex = EXERCISE[selected];
  const rec = records.find((r) => r.id === selected);
  const loaded = rec.loaded;
  const unit = rec.unit;
  const metric = loaded ? ui.chartMetric || 'kg' : 'reps';
  const range = ui.chartRange || 'all';
  const suffix = metric === 'reps' ? (unit === 'sec' ? ' s' : ' rép.') : ' kg';
  const hist = entriesFor(state.log, selected);
  const all = hist.filter((e) => usesKg(ex, e.sets) === loaded && score(ex, e.sets) > 0);
  const bestSet = (e) => e.sets.reduce((a, b) => (score(ex, [b]) > score(ex, [a]) ? b : a));
  const txt = (e) => { const s = bestSet(e); return loaded ? `${fmtKg(s.kg)} kg${perDumbbell(ex) ? ' par haltère' : ''} × ${s.reps}` : `${s.reps}${suffix}`; };
  const f = (v) => (metric === 'reps' ? String(Math.round(v)) : fmtKg(Math.round(v * 2) / 2));
  let top = 0;
  let pts = all.map((e, i) => {
    const sc = score(ex, e.sets);
    const mark = i > 0 && sc > top;
    top = Math.max(top, sc);
    return { date: e.date, value: metric === 'kg' ? bestSet(e).kg || 0 : sc, mark, text: metric === 'kg' ? txt(e) : '' };
  });
  const days = { '4w': 28, '3m': 92 }[range];
  if (days) { const cut = toISO(new Date(now.getTime() - days * 864e5)); const cropped = pts.filter((q) => q.date >= cut); if (cropped.length) pts = cropped; }
  const last = all[all.length - 1];
  const record = all.reduce((a, b) => (score(ex, b.sets) > score(ex, a.sets) ? b : a), all[0]);
  const chips = (items, act, key, cur) => items.map(([id, l]) => `<button class="chip" data-act="${act}" data-${key}="${id}" aria-pressed="${cur === id}">${l}</button>`).join('');
  const day = (d) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const line = (e) => `<div class="row"><span class="lbl small">${esc(day(e.date))}</span><span class="val small">${esc(formatSets(e.sets, loaded, unit, ex))}</span></div>`;
  const rev = hist.slice().reverse();
  const goals = (state.goals || []).filter((g) => g.exId === selected);
  return `
    <p class="group-title">Fiche exercice</p>
    <div class="card flat" id="ex-sheet">
      <label class="sr" for="f-chart">Exercice</label>
      <select id="f-chart" class="input" data-chart-select style="font-size:0.9375rem">
        ${records.map((r) => `<option value="${r.id}" ${r.id === selected ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
      </select>
      ${last ? `<div class="grid2">
        <div class="stat"><span>Record</span><b class="stat-set">${esc(txt(record))}</b><span>${esc(day(record.date))}</span></div>
        <div class="stat"><span>Dernière séance</span><b class="stat-set">${esc(txt(last))}</b><span>${esc(day(last.date))}</span></div>
      </div>` : ''}
      ${pts.length > 1 ? `
      ${loaded ? `<div class="chips" role="group" aria-label="Mesure">${chips([['kg', 'Meilleure série (kg)'], ['max', 'Max estimé']], 'chart-metric', 'm', metric)}</div>` : ''}
      <div class="chips" role="group" aria-label="Période">${chips([['4w', '4 semaines'], ['3m', '3 mois'], ['all', 'Tout']], 'chart-range', 'r', range)}</div>
      ${chartSvg(pts, { fmt: f, suffix, line: true, label: `Évolution sur ${pts.length} séances, de ${f(pts[0].value)} à ${f(pts[pts.length - 1].value)}${suffix}` })}
      <p class="small muted" data-readout aria-live="polite">Touche un point pour voir sa valeur.</p>
      <details><summary class="small muted" style="cursor:pointer">❓ Comment lire la courbe</summary>
        <p class="small muted">Un point = ta meilleure série d’une séance (le nombre de séries ne la fait pas monter). Un cercle marque un record, le pointillé la tendance. Une séance sous le record est normale.${loaded ? ' « Max estimé » : le poids que tu pourrais sans doute soulever une seule fois, calculé à partir de tes séries. Tu n’as pas à l’essayer.' : ''}</p>
      </details>` : '<p class="small muted">Fais cet exercice encore une fois pour voir ta courbe.</p>'}
      <b class="small">Dernières séances</b>
      <div class="list">${rev.slice(0, 3).map(line).join('')}</div>
      ${rev.length > 3 ? `<details><summary class="small muted" style="cursor:pointer">Voir les séances plus anciennes</summary><div class="list">${rev.slice(3).map(line).join('')}</div></details>` : ''}
      ${goals.map((g) => { const p = goalProgress(state.log, g); return `<div style="display:flex;flex-direction:column;gap:4px"><span class="small"><b>Objectif ${fmtKg(g.target)} kg</b> · ${p.done ? 'atteint !' : `encore ${fmtKg(p.left)} kg`}</span><div class="rest-track"><div style="width:${p.pct}%"></div></div></div>`; }).join('')}
      ${hasLoad(ex) ? `<button class="btn sm soft" data-act="goal-add" data-id="${selected}">+ Objectif sur cet exercice</button>` : ''}
    </div>`;
}

function viewProgress() {
  const log = [...state.log].sort((a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0));
  const now = new Date();
  const fmt = (iso) => new Date(iso + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const p = state.profile;
  const tab = ui.progTab || 'resume';
  const records = bests(state.log);
  const tracked = records.map((r) => r.id);
  const mostTracked = [...tracked].sort((x, y) => entriesFor(state.log, y).length - entriesFor(state.log, x).length)[0];
  const selected = tracked.includes(ui.chartEx) ? ui.chartEx : mostTracked;
  const empty = '<div class="notice"><span>Fais une séance guidée pour voir apparaître tes courbes et tes records.</span></div>';
  let body = '';

  if (tab === 'resume') {
    const wkStart = statsMonday(now), wkEnd = new Date(wkStart); wkEnd.setDate(wkEnd.getDate() + 7);
    const counts = setsByMuscle(state.log, wkStart, wkEnd);
    const target = targetSets(p);
    const labels = Object.fromEntries(MUSCLES.map((m) => [m.id, m.label.toLowerCase()]));
    const neglected = ((now.getDay() + 6) % 7) >= 3 ? Object.keys(target).filter((id) => target[id] > 0 && !counts[id]) : [];
    const done = state.log.filter((l) => l.date >= toISO(wkStart) && l.date < toISO(wkEnd)).length;
    const planned = (p.jours || []).length;
    const recent = recentRecords(state.log, 30, now);
    const phrase = [
      `<b>${done}${planned ? ` sur ${planned}` : ''} séance${(planned || done) > 1 ? 's' : ''}</b> cette semaine.`,
      neglected.length ? `À travailler : ${esc(neglected.slice(0, 3).map((m) => labels[m] || m).join(', '))}${neglected.length > 3 ? '…' : ''}.` : '',
      recent.length && daysAgo(recent[0].date, now) <= 7 ? `Record récent : <b>${esc(recent[0].name)}</b>.` : ''
    ].filter(Boolean).join(' ');

    const ws = cleanWeights(state.weights);
    const verdict = weightVerdict(ws, p.objectif, Number(p.taille), p.niveau);
    const tProg = targetProgress(ws, p.poidsCible);
    const sinceW = ws.length ? Math.floor((now - dayOf(ws[ws.length - 1].date)) / 864e5) : 99;
    const goals = state.goals || [];
    const gProg = goals.map((g) => goalProgress(state.log, g));
    const gNames = goals.map((g) => (EXERCISE[g.exId]?.name || 'Exercice') + (EXERCISE[g.exId] && perDumbbell(EXERCISE[g.exId]) ? ' (kg par haltère)' : ''));
    const badges = badgeList(state.log, ws);
    body = `
    <div class="notice recap"><span>${phrase}</span></div>
    ${state.log.length ? bodySection(muscleLevels(counts, target), null, labels) : ''}
    ${recordsSection(recent.slice(0, 1), fmtKg)}
    ${goalsSection(goals, gProg, gNames, fmtKg)}
    ${foldBlock('poids', 'Poids de corps', weightSection({ weights: ws, verdict, target: tProg, goalLabel: GOAL[p.objectif]?.label, daysSince: sinceW }), ws.length ? `${fmtKg(ws[ws.length - 1].kg)} kg` : '')}
    ${state.log.length ? foldBlock('volume', 'Volume et séries', `${volumeSection(volumeStats(state.log, now))}
      ${barChart(weeklySets(state.log))}
      <p class="small muted" data-readout aria-live="polite">Touche une barre pour voir le détail.</p>`) : ''}
    ${foldBlock('badges', 'Badges', badgesSection(badges), `${badges.filter((b) => b.got).length} sur ${badges.length}`)}
    ${state.log.length ? `<button class="btn soft" data-act="share-card">${icon.upload(18)} Partager mon bilan du mois</button>` : ''}`;
  } else if (tab === 'exos') {
    body = !selected ? empty : `
    ${exerciseSheet(records, selected, now)}
    ${stagnationSection(stagnating(state.log, now))}
    <p class="group-title">Records</p>
    <input class="input" type="search" data-rec-search placeholder="Chercher un exercice" aria-label="Chercher un exercice">
    <div class="list">${records.map((r) => `
      <div class="peek-line" data-name="${esc(plain(r.name))}"><button class="row" data-act="chart-pick" data-id="${r.id}">
        <span class="lbl">${esc(r.name)}<br><span class="small muted">${esc(new Date(r.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }))}</span></span>
        <span class="val">${r.loaded ? `${fmtKg(r.top.kg)} kg${EXERCISE[r.id] && perDumbbell(EXERCISE[r.id]) ? ' par haltère' : ''} × ${r.top.reps}` : `${Math.round(r.score)}${r.unit === 'sec' ? ' s' : ' rép.'}`}</span>
      </button>${EXERCISE[r.id] ? exPeek(r.id) : ''}</div>`).join('')}</div>`;
  } else {
    const links = {};
    const month = toISO(now).slice(0, 7);
    log.forEach((l) => { if (l.date.startsWith(month)) links[Number(l.date.slice(8, 10))] ??= state.log.indexOf(l); });
    body = `
    ${calendarSection(monthGrid(state.log, now.getFullYear(), now.getMonth(), now), weekStreak(), links)}
    <p class="group-title">Toutes les séances${log.length ? ` · ${log.length}` : ''}</p>
    ${log.length ? `<div class="list">${log.slice(0, 30).map((l) => `
      <div class="row"><a class="lbl" href="#/journal/${state.log.indexOf(l)}" style="color:inherit;text-decoration:none">${esc(l.name)}<br><span class="small muted">${esc(fmt(l.date))}${l.exercises ? ` · ${plural(totalSets(l), 'série')}${totalVolume(l) ? ` · ${Math.round(totalVolume(l)).toLocaleString('fr-FR')} kg` : ''}` : ''}</span><br><span class="small" style="color:var(--accent-text)">${l.exercises ? 'Voir et modifier' : 'Voir'} ›</span></a>
        <button class="icon-btn" data-act="undo-ask" data-idx="${state.log.indexOf(l)}" aria-label="Supprimer ${esc(l.name)} du ${esc(fmt(l.date))}" style="width:40px;height:40px">${icon.trash(16)}</button></div>`).join('')}</div>`
      : '<p class="muted">Aucune séance validée pour l’instant. La première est la plus importante !</p>'}`;
  }

  return `
  <main class="screen with-nav">
    <div class="topbar"><h1 style="font-size:1.625rem">Progrès</h1></div>
    <div class="ptabs" role="group" aria-label="Rubriques">
      ${[['resume', 'Résumé'], ['exos', 'Exercices'], ['histo', 'Historique']].map(([id, l]) => `<button class="chip" data-act="prog-tab" data-t="${id}" aria-pressed="${tab === id}">${l}</button>`).join('')}
    </div>
    ${body}
  </main>
  ${tabbar('progres')}`;
}

// ---------- Séance guidée ----------

function buildLive(sessionId) {
  const base = sessionById(sessionId);
  const wk = currentWeek();
  const s = planFor(base);
  return {
    sessionId,
    name: base.name,
    startedAt: Date.now(),
    week: wk.week,
    rir: s.rir,
    deload: s.deload,
    idx: 0,
    rest: null,
    items: s.exercises.map((e) => liveItem(e, s))
  };
}

function liveItem(e, s) {
  const last = lastPerf(state.log, e.id);
  const plan = prescribe(e, state.log, { profile: state.profile, rir: s.rir, deload: s.deload });
  return {
    ...e,
    restRec: e.rest,
    plan,
    previous: last ? last.sets : [],
    log: Array.from({ length: e.sets }, () => ({ kg: plan.kg !== '' ? String(plan.kg) : '', reps: String(plan.reps), done: false }))
  };
}

// Remplace un exercice en cours sans perdre les séries déjà validées.
function replaceLiveItem(i, newId, from) {
  const L = state.live;
  const item = L.items[i];
  const done = item.log.filter((x) => x.done);
  const left = item.log.length - done.length;
  if (!left) return;
  const next = swap(state.profile, item, newId);
  const fresh = liveItem({ ...next, sets: left }, { deload: L.deload, rir: L.rir });
  if (from) fresh.from = from;
  if (item.ss) { fresh.ss = item.ss; fresh.rest = item.rest; }
  if (!done.length) { L.items[i] = fresh; return; }
  item.log = done;
  item.sets = done.length;
  L.items.splice(i + 1, 0, fresh);
  L.idx = i + 1;
  L.rest = null;
}

// Texte sans accents ni majuscules, pour la recherche.
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const daysAgo = (iso, now) => Math.floor((now - new Date(iso + 'T00:00')) / 864e5);

const warmupText = (w, ex) => w.map((x) => `${fmtKg(x.kg)} kg × ${x.reps}`).join(', ') + (ex && perDumbbell(ex) ? ' (par haltère)' : '');

// Fourchette de travail : « 6 à 10 » (un seul nombre si l'utilisateur a fixé ses répétitions).
const repRange = (item, plan) => (plan?.fixed || item.min === item.max ? String(plan?.fixed ? plan.reps : item.min) : `${item.min} à ${item.max}`);

// Objectif du jour dans la fourchette : « Vise 9 rép. aujourd'hui · 8 la dernière fois » (vide si les répétitions sont fixes).
function goalLine(item, plan) {
  if (plan.fixed || (item.min === item.max && plan.reps === item.min)) return '';
  const u = item.unit === 'sec' ? 's' : 'rép.';
  const why = plan.last != null && !plan.edited ? ` · ${plan.last} la dernière fois` : plan.up && plan.kg !== '' && !plan.edited ? ' · la charge monte' : '';
  return `Vise ${plan.reps} ${u} aujourd’hui${why}`;
}

// Consigne lisible : « 3 × 6 à 10 rép. à 24 kg par haltère ».
function planLine(item, plan) {
  const ex = EXERCISE[item.id];
  const what = `${item.sets} × ${repRange(item, plan)}${item.unit === 'sec' ? ' s' : ' rép.'}`;
  return plan.kg !== '' ? `${what} à ${fmtKg(plan.kg)} kg${perDumbbell(ex) ? ' par haltère' : oneDumbbell(ex) ? ' (un seul haltère)' : ''}` : what;
}

const restLeft = () => (state.live?.rest ? Math.max(0, Math.ceil((state.live.rest.endsAt - Date.now()) / 1000)) : 0);
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
// Temps de repos courants en musculation (en secondes), le conseillé de l'exercice s'y ajoute s'il n'y est pas.
const REST_CHOICES = [30, 45, 60, 90, 120, 180, 300];
const restLabel = (sec) => (sec < 60 ? `${sec} s` : `${Math.floor(sec / 60)} min${sec % 60 ? ` ${sec % 60}` : ''}`);

// Séance guidée : deux états seulement, « je fais ma série » et « je me repose ».
function viewLive() {
  const L = state.live;
  // Séance commencée avec une ancienne version : on calcule la consigne manquante.
  L.items.forEach((it) => { if (!it.plan) it.plan = prescribe(it, state.log, { profile: state.profile, rir: L.rir, deload: L.deload }); });
  L.items.forEach((it) => { if (it.restRec == null) it.restRec = it.rest; });
  return restLeft() ? liveRest(L) : liveWork(L);
}

const liveTopbar = (L) => `
    <div class="topbar">
      <button class="icon-btn" data-act="live-quit" aria-label="Options de la séance">${icon.close(20)}</button>
      <div style="flex:1;display:grid;grid-template-columns:repeat(${L.items.length},minmax(0,1fr));gap:4px" aria-hidden="true">
        ${L.items.map((it, i) => `<span style="height:6px;border-radius:3px;background:${it.log.every((x) => x.done) ? 'var(--accent)' : i === L.idx ? 'var(--accent-mid)' : 'var(--surface-2)'}"></span>`).join('')}
      </div>
      <span class="small" style="font-weight:600;font-variant-numeric:tabular-nums" data-elapsed>${mmss(Math.floor((Date.now() - L.startedAt) / 1000))}</span>
    </div>`;

// « 37,5 kg × 8 » ou « 30 s ».
function setLabel(item, set) {
  const n = item.unit === 'sec' ? `${set.reps || '—'} s` : `${set.reps || '—'} rép.`;
  return hasLoad(EXERCISE[item.id]) && set.kg ? `${fmtKg(Number(set.kg))} kg${perDumbbell(EXERCISE[item.id]) ? ' par haltère' : ''} × ${set.reps || '—'}` : n;
}

function liveWork(L) {
  const item = L.items[L.idx];
  const ex = EXERCISE[item.id];
  const loaded = hasLoad(ex);
  const j = item.log.findIndex((x) => !x.done);
  const set = item.log[j];
  const isLast = L.idx === L.items.length - 1;
  const sec = item.unit === 'sec';
  const range = `${repRange(item, item.plan)}${sec ? ' s' : ' rép.'}`;
  const started = item.log.some((x) => x.done);
  // Superset : exercice enchaîné sans repos avec son partenaire, un repos après chaque tour.
  const grp = item.ss ? groupOf(L, L.idx) : [];
  const partner = item.ss ? L.items[grp.find((k) => k !== L.idx)] : null;
  const chainNext = item.ss ? nextInRound(L, L.idx) : -1;
  const isFirstOfPair = item.ss && grp[0] === L.idx;
  const lastOfAll = item.ss && Math.max(...grp) === L.items.length - 1 && grp.every((k) => (k === L.idx ? item.log.filter((x) => !x.done).length <= 1 : !pendingSets(L.items[k])));
  const ssTour = item.ss && set ? j + 1 : 0;
  const sides = set ? sidesOf(item.id) : null;
  const half = item.half ? 1 : 0;
  const tip = (item.previous.length ? `La dernière fois : ${formatSets(item.previous, loaded, item.unit, ex)}. ` : '') + item.plan.text;

  const ssMsg = () => (chainNext >= 0
    ? `Série faite → enchaîne <b>${isFirstOfPair ? 'B' : 'A'}</b> tout de suite, <b>sans repos</b>.`
    : lastOfAll ? 'Dernière série de ce superset.'
    : `Série faite → <b>repos ${restLabel(item.rest)}</b>, puis tour suivant.`);

  const stepper = (key, act, label, value, less, more) => `
    <div class="stepper">
      <button class="icon-btn" data-act="${act}" data-dir="-1" aria-label="${less}">−</button>
      <label>
        <input inputmode="${key === 'kg' ? 'decimal' : 'numeric'}" data-live="${key}" data-j="${j}" value="${esc(value)}" placeholder="—">
        <span class="small muted">${label}</span>
      </label>
      <button class="icon-btn" data-act="${act}" data-dir="1" aria-label="${more}">+</button>
    </div>`;

  const doneRows = item.log.map((x, k) => (x.done ? `
    <button class="row" data-act="live-check" data-j="${k}" aria-label="Annuler la série ${k + 1}">
      <span class="lbl">${T('set')} ${k + 1}</span><span class="val">${esc(setLabel(item, x))}</span><span style="color:var(--ok)">${icon.check(18)}</span>
    </button>` : '')).join('');

  const restBlock = `
      <summary style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:28px">
        <span>${item.ss ? 'Repos après le superset' : 'Repos'} : <b style="white-space:nowrap">${restLabel(item.rest)}</b></span>
        <span class="small muted">modifier</span>
      </summary>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
        <span class="small muted" style="text-align:center">Conseillé pour cet exercice : ${restLabel(item.restRec)}</span>
        <div class="chips" style="justify-content:center" role="group" aria-label="Temps de repos entre les séries">
          ${[...new Set([...REST_CHOICES, item.restRec, item.rest])].sort((x, y) => x - y).map((v) => `<button class="chip" data-act="rest-set" data-s="${v}" aria-pressed="${v === item.rest}">${restLabel(v)}</button>`).join('')}
        </div>
      </div>`;

  const main = sides && half === 0
    ? `<button class="btn btn-set btn-side" data-act="live-side"><span class="side-arrow" aria-hidden="true">${icon.next(22)}</span> ${sides[0]} ${sides[0].startsWith('Bras') ? 'fait' : 'faite'} → passe ${sides[1].startsWith('Bras') ? 'au' : 'à la'} ${sides[1].toLowerCase()}</button>`
    : set
    ? `<button class="btn btn-set" data-act="live-check" data-j="${j}">${icon.check(20)} ${item.ss && partner && !lastOfAll ? (chainNext >= 0 ? `Série faite → enchaîne ${isFirstOfPair ? 'B' : 'A'}` : `Série faite → repos ${restLabel(item.rest)}`) : T('setDone')}</button>`
    : isLast
      ? `<button class="btn btn-set" data-act="live-finish">${T('finish')}</button>`
      : `<button class="btn btn-set" data-act="live-next">${T('nextEx')} ${icon.next(20)}</button>`;

  return `
  <main class="screen live">
    ${liveTopbar(L)}
    ${sides ? `<div role="status" style="background:var(--accent);color:var(--accent-ink);border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:var(--head);text-transform:uppercase;letter-spacing:.08em"><b style="font-size:1.375rem">${sides[half]}</b><span style="font-size:1rem;font-weight:700">Côté ${half + 1} / 2</span></div>
    <span class="small" style="margin-top:-6px">${half === 0 ? `Fais tes répétitions <b>${sides[0].toLowerCase()}</b>, puis passe ${sides[1].startsWith('Bras') ? 'au' : 'à la'} <b>${sides[1].toLowerCase()}</b> pour le même nombre.` : `Même nombre de répétitions, cette fois <b>${sides[1].toLowerCase()}</b>.`}</span>` : ''}
    ${item.ss && partner && set ? ssFrame() + ssBanner(L, grp, L.idx, { tour: ssTour, total: item.log.length, link: chainNext >= 0 ? 'chain' : 'rest', msg: ssMsg() }) : ''}
    <div style="display:flex;align-items:center;justify-content:space-between;gap:14px">
      <div style="display:flex;flex-direction:column;gap:6px;min-width:0">
        <p class="kicker">${esc(L.name)} · ${T('unit')} ${L.idx + 1} / ${L.items.length}</p>
        <h1 class="title" style="font-size:1.625rem">${exLink(item.id)}</h1>
      </div>
      ${EXERCISE[item.id] ? `<button type="button" class="ex-thumb" data-act="ex-preview" data-id="${item.id}" aria-label="Agrandir le mouvement : ${esc(ex.name)}">${exDemo(item.id)}</button>` : ''}
    </div>
    ${set ? lestBadge(item.id) : ''}

    ${set ? `
    <div class="card flat set-card">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
        <b style="font-family:var(--head);font-size:1.25rem">${T('set')} ${j + 1} sur ${item.log.length}</b>
        <span class="small muted">${range}</span>
      </div>
      ${goalLine(item, item.plan) ? `<b class="small" style="text-align:center;color:var(--accent-text)">${esc(goalLine(item, item.plan))}</b>` : ''}
      ${loaded ? stepper('kg', 'load-step', perDumbbell(ex) ? 'kg PAR HALTÈRE' : oneDumbbell(ex) ? 'kg (un seul haltère)' : 'kg', set.kg.replace('.', ','), `Diminuer la charge de ${fmtKg(item.plan.step)} kg`, `Augmenter la charge de ${fmtKg(item.plan.step)} kg`) : ''}
      ${stepper('reps', 'reps-step', sec ? 'secondes' : sides ? `répétitions par ${UNILATERAL[item.id]}` : 'répétitions', set.reps, sec ? '5 secondes de moins' : 'Une répétition de moins', sec ? '5 secondes de plus' : 'Une répétition de plus')}
      ${loaded && perDumbbell(ex) ? `<span class="db-total" data-db-total>${set.kg ? `2 haltères de ${esc(String(set.kg).replace('.', ','))} kg = ${fmtKg(Number(set.kg) * 2)} kg au total` : '2 haltères : indique le poids d’UN haltère'}</span>` : ''}
      <span class="small muted" style="text-align:center">Garde ${item.rir ?? L.rir} rép. en réserve${sides ? ` · les mêmes reps de chaque côté` : ''}</span>
      ${!started && item.plan.warmup.length && state.settings.warmup !== false ? `<span class="small" style="text-align:center"><b>Échauffement avant :</b> <span data-warmup>${warmupText(item.plan.warmup, ex)}</span></span>` : ''}
    </div>` : `<div class="notice ok"><span><b>Toutes les séries sont faites.</b></span></div>`}
    ${set && !started ? `<details class="card flat" style="gap:0">${restBlock}</details>` : ''}
    ${set && !started ? `${coach(tip, item.plan.up ? 'wow' : 'smile')}<p class="small muted hide-bd">${esc(tip)}</p>` : ''}
    ${doneRows ? `<div class="list">${doneRows}</div>` : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn sm soft" data-act="live-add-set">+ Ajouter une série</button>
      ${item.log.length > 1 && !item.log[item.log.length - 1].done ? '<button class="btn sm ghost" data-act="live-remove-set">Retirer une série</button>' : ''}
    </div>
    <details class="card flat" style="gap:8px">
      <summary style="cursor:pointer;font-weight:600">Consignes</summary>
      ${exDemo(item.id)}
      <ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <div class="ex-meta"><span class="badge accent">${esc(MUSCLE[item.muscle].label)}</span>${ex.s.map((m) => `<span class="badge">${esc(MUSCLE[m].label)}</span>`).join('')}</div>
    </details>
    <div class="grow"></div>
    <div class="footer">
      ${main}
      <div class="live-nav">
        <button class="btn sm soft" data-act="live-prev" aria-label="Exercice précédent" ${L.idx ? '' : 'disabled'}>${icon.back(20)}</button>
        <button class="btn sm soft" data-act="swap-open" data-live="1" data-i="${L.idx}">${icon.swap(16)} Remplacer</button>
        <button class="btn sm soft" data-act="live-next" aria-label="Exercice suivant" ${isLast ? 'disabled' : ''}>${icon.next(20)}</button>
      </div>
    </div>
  </main>`;
}

function liveRest(L) {
  const item = L.items[L.idx];
  const left = restLeft();
  const complete = item.log.every((x) => x.done);
  const nextItem = item.ss ? L.items[afterRest(L)] : complete ? L.items[L.idx + 1] : item;
  const j = nextItem ? nextItem.log.findIndex((x) => !x.done) : -1;
  const last = item.log.map((x) => x.done).lastIndexOf(true);
  const doneItems = L.items.filter((it) => it.log.some((x) => x.done));
  const nxGrp = nextItem ? (nextItem.ss ? groupOf(L, L.items.indexOf(nextItem)) : [L.items.indexOf(nextItem)]) : [];
  // Seulement ce qui vient APRÈS l'exercice « ensuite » (sinon il serait compté deux fois).
  const upcoming = L.items.map((it, k) => ({ it, n: k + 1 })).filter(({ it, n }) => n - 1 > Math.max(L.idx, ...nxGrp) && it.log.some((x) => !x.done));
  const ssRest = item.ss;
  const ssGrp = ssRest ? groupOf(L, L.idx) : [];
  const ssNextIdx = ssRest ? afterRest(L) : -1;
  const ssAgain = ssRest && nextItem && nextItem.ss === item.ss && j >= 0;
  return `
  <main class="screen live">
    ${ssRest ? ssFrame() : ''}
    ${liveTopbar(L)}
    <div class="rest" role="timer" aria-label="Temps de repos restant">
      <h1 class="kicker">${T('rest')}</h1>
      <span class="rest-time" data-rest-left>${mmss(left)}</span>
      <div class="rest-track"><div data-rest-bar style="width:${Math.round((left / L.rest.total) * 100)}%"></div></div>
    </div>
    ${ssRest ? (ssAgain
      ? ssBanner(L, ssGrp, ssNextIdx, { tour: j + 1, total: nextItem.log.length, link: 'rest', msg: `Après le repos : <b>${ssGrp[0] === ssNextIdx ? 'A' : 'B'}</b>, puis enchaîne <b>${ssGrp[0] === ssNextIdx ? 'B' : 'A'}</b> sans repos.` })
      : `<div class="ss-banner done" role="status"><div class="ss-top"><span class="ss-bolt">⚡</span><b class="ss-title">Superset terminé</b></div></div>`) : ''}
    ${nextItem && j >= 0 ? `
    <div class="card flat nx${ssAgain ? ' ss-next' : ''}">
      <span class="nx-tag ${nextItem === item || ssAgain ? 'same' : 'new'}">${ssAgain ? 'Tour suivant du superset' : nextItem === item ? 'Même exercice' : 'Nouvel exercice'}</span>
      <b class="nx-name">${exLink(nextItem.id)}</b>
      ${lestBadge(nextItem.id)}
      ${sidesOf(nextItem.id) ? `<span class="small">${sidesOf(nextItem.id)[0]}, puis ${sidesOf(nextItem.id)[1].toLowerCase()}</span>` : ''}
      <b class="nx-set">${ssAgain ? 'Tour' : T('set')} ${j + 1} sur ${nextItem.log.length}</b>
      <span class="nx-dots" aria-hidden="true">${nextItem.log.map((x, k) => (x.done ? '●' : k === j ? '◉' : '○')).join(' ')}</span>
      <b class="nx-load">${esc(setLabel(nextItem, nextItem.log[j]))}</b>
      ${goalLine(nextItem, nextItem.plan) ? `<span class="small muted">Fourchette : ${repRange(nextItem, nextItem.plan)}${nextItem.unit === 'sec' ? ' s' : ' rép.'}</span>` : ''}
      <span class="nx-after">${restAfter(L, nextItem, j)}</span>
    </div>` : ''}
    ${last >= 0 ? `
    <div class="list"><button class="row" data-act="rest-fix">
      <span class="lbl">${T('set')} ${last + 1} : ${esc(setLabel(item, item.log[last]))}</span><span class="val">Corriger</span>${icon.edit(16)}
    </button></div>` : ''}
    ${upcoming.length ? `
    <details class="card flat" style="gap:8px">
      <summary style="cursor:pointer;font-weight:600">Voir les exercices suivants</summary>
      <span class="small muted">Après l’exercice « ensuite » ci-dessus</span>
      <div class="list">${upcoming.map(({ it, n }) => `<div class="row"><span class="lbl">${n}. ${exLink(it.id)}${it === L.items[L.items.length - 1] ? ' <span class="badge">dernier exo</span>' : ''}</span><span class="val nx-row"><b>${it.log.filter((x) => !x.done).length === it.log.length ? `${it.log.length} séries` : `reste ${it.log.filter((x) => !x.done).length} sur ${it.log.length}`}</b><span class="small muted">${it.min === it.max ? it.min : `${it.min}–${it.max}`}${it.unit === 'sec' ? ' s' : ' reps'}</span></span></div>`).join('')}<div class="row"><span class="lbl"><b>Fin de la séance</b></span><span class="val">C’est fini !</span></div></div>
    </details>` : ''}
    ${doneItems.length ? `
    <details class="card flat" style="gap:8px">
      <summary style="cursor:pointer;font-weight:600">Voir les exercices effectués</summary>
      <div class="list">${doneItems.map((it) => `<div class="row" style="flex-direction:column;align-items:flex-start;gap:2px"><span class="lbl">${exLink(it.id)}</span><span class="small muted">${it.log.filter((x) => x.done).map((x) => esc(setLabel(it, x))).join(' · ')}</span></div>`).join('')}</div>
    </details>` : ''}
    <div class="grow"></div>
    <div class="footer">
      <button class="btn btn-set" data-act="rest-skip">${T('skip')}</button>
      <button class="btn soft" data-act="rest-add">+15 s</button>
    </div>
  </main>`;
}

// Phrase « et après ? » sous la carte du repos : séries restantes et exercice suivant.
function restAfter(L, it, j) {
  const left = it.log.filter((x) => !x.done).length - 1;
  const k = L.items.indexOf(it);
  const grp = it.ss ? groupOf(L, k) : [k];
  const end = Math.max(...grp);
  const nxt = L.items.findIndex((o, q) => q > end && pendingSets(o));
  const nm = nxt >= 0 ? EXERCISE[L.items[nxt].id].name : '';
  const unit = it.ss ? 'tour' : 'série';
  const rest = left > 0 ? `Ensuite : encore <b>${left} ${unit}${left > 1 ? 's' : ''}</b>` : `C’est la <b>dernière ${unit}</b>`;
  return `${rest}${nm ? `, puis <b>${esc(nm)}</b>` : left > 0 ? ', puis fin de la séance' : ', puis <b>fin de la séance</b>'}.`;
}

// Supersets : exercices enchaînés, un seul repos par tour.
const pendingSets = (it) => it.log.some((x) => !x.done);
const groupOf = (L, i) => (L.items[i].ss ? L.items.map((_, k) => k).filter((k) => L.items[k].ss === L.items[i].ss) : [i]);
// Après une série : l'exercice suivant du superset, sans repos (-1 s'il faut se reposer).
function nextInRound(L, i) {
  if (!L.items[i].ss) return -1;
  return groupOf(L, i).find((k) => k > i && pendingSets(L.items[k])) ?? -1;
}
// Après le repos d'un superset : on reprend au premier exercice du tour, ou on passe à la suite.
function afterRest(L) {
  const g = groupOf(L, L.idx);
  const first = g.find((k) => pendingSets(L.items[k]));
  if (first != null) return first;
  const end = Math.max(...g);
  const next = L.items.findIndex((it, k) => k > end && pendingSets(it));
  return next >= 0 ? next : Math.min(L.items.length - 1, end + 1);
}
// Bannière superset : très visible, identique pendant la série et pendant le repos.
const ssFrame = () => '<div class="ss-frame" aria-hidden="true"></div>';
function ssBanner(L, grp, activeIdx, o) {
  const slot = (k, i) => `<div class="ss-slot ${k === activeIdx ? 'on' : 'off'}"><b>${i ? 'B' : 'A'}</b><span>${esc(EXERCISE[L.items[k].id].name)}</span></div>`;
  const link = o.link === 'chain' ? '<div class="ss-link go">SANS<br>REPOS</div>' : '<div class="ss-link wait">REPOS<br>ENTRE<br>TOURS</div>';
  return `<div class="ss-banner" role="status">
    <div class="ss-top"><span class="ss-bolt" aria-hidden="true">⚡</span><b class="ss-title">SUPERSET</b><span class="ss-tour">Tour ${o.tour}/${o.total}</span></div>
    <div class="ss-pair">${slot(grp[0], 0)}${link}${slot(grp[1], 1)}</div>
    <div class="ss-msg">${o.msg}</div>
  </div>`;
}
const partnerName = (list, e) => { const o = e.ss ? list.find((x) => x !== e && x.ss === e.ss) : null; return o ? EXERCISE[o.id]?.name : ''; };

// Fin du repos : si l'exercice est terminé, on passe au suivant (sauf menu ouvert).
function endRest() {
  const L = state.live;
  L.rest = null;
  if (ui.sheet) return;
  if (L.items[L.idx].ss) {
    const t = afterRest(L);
    if (t !== L.idx) { L.idx = t; lastRoute = null; }
    return;
  }
  if (L.idx < L.items.length - 1 && L.items[L.idx].log.every((x) => x.done)) {
    L.idx++;
    lastRoute = null;
  }
}

function viewSummary() {
  const entry = ui.summary?.entry || [...state.log].reverse().find((l) => l.exercises);
  if (!entry) return viewMissing();
  const prs = ui.summary?.prs || [];
  const minutes = Math.max(1, Math.round((entry.duration || 0) / 60));
  const vol = Math.round(totalVolume(entry));
  return `
  <main class="screen">
    <div style="display:flex;flex-direction:column;gap:8px;padding-top:12px">
      <p class="kicker">${T('doneKicker')}</p>
      <h1 class="title" style="font-size:${styleId() === 'original' ? 32 : 52}px">${esc(T('doneTitle')(state.profile.prenom))}</h1>
      ${styleId() === 'boxe' ? `<p style="font-family:var(--head);font-size:1.5rem;text-transform:uppercase;letter-spacing:.06em">${ui.summary?.complete ? 'Par K.-O.' : 'Aux points'}</p>` : ''}
      <p class="lead">${esc(entry.name)} · ${esc(new Date(entry.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
    </div>
    <div class="grid3">
      <div class="stat"><b>${minutes}'</b><span>durée</span></div>
      <div class="stat"><b>${totalSets(entry)}</b><span>séries</span></div>
      <div class="stat"><b>${vol ? vol.toLocaleString('fr-FR') : '—'}</b><span>kg soulevés</span></div>
    </div>
    ${prs.length ? `<p class="group-title">Nouveaux records</p>
    <div class="list">${prs.map((r) => `<div class="row"><span style="color:var(--accent-text)">${icon.star(16)}</span><span class="lbl">${exLink(r.id)}</span><span class="val">${r.loaded ? `<span class="small">max théorique</span><br>${Math.round(r.before)} → <b style="color:var(--text)">${Math.round(r.now)} kg</b>` : `${Math.round(r.before)} → <b style="color:var(--text)">${Math.round(r.now)}</b>`}</span></div>`).join('')}</div>` : ''}
    ${coach(prs.length ? `Incroyable ! ${plural(prs.length, 'nouveau record', 'nouveaux records')} aujourd’hui. Repose-toi bien, la suite au prochain épisode.` : 'Belle séance ! Chaque épisode te rapproche de ton objectif. Repose-toi bien.', 'wow')}
    <div class="card flat" style="gap:8px">
      <b>Comment c’était ?</b>
      <div class="chips" role="group" aria-label="Ressenti de la séance">${[['facile', 'Facile'], ['ok', 'Bien'], ['dur', 'Trop dur']].map(([v, l]) => `<button class="chip" data-act="feel" data-val="${v}" aria-pressed="${entry.feel === v}">${l}</button>`).join('')}</div>
      <span class="small muted">${entry.feel === 'facile' ? 'Noté : la prochaine fois, on vise plus de répétitions.' : entry.feel === 'dur' ? 'Noté : la prochaine fois, on garde les mêmes charges avant de monter.' : entry.feel === 'ok' ? 'Noté : on continue comme ça.' : 'Ta réponse ajuste ta prochaine séance.'}</span>
    </div>
    <p class="group-title">Détail</p>
    <div class="list">${entry.exercises.map((e) => `<div class="row"><span class="lbl">${exLink(e.id)}</span><span class="val">${esc(formatSets(e.sets, canLoad(EXERCISE[e.id]), e.unit, EXERCISE[e.id]))}</span></div>`).join('')}</div>
    <div class="grow"></div>
    <div class="footer">
      ${state.settings.coachSync ? `<a class="btn" href="${coachLink(entry)}">Envoyer à NVZ coach</a>` : ''}
      <a class="btn${state.settings.coachSync ? ' ghost' : ''}" href="#/accueil">${T('back')}</a>
      <a class="btn ghost" href="#/progres">Voir mes progrès</a>
      <button class="btn ghost" data-act="undo-ask" data-idx="${state.log.indexOf(entry)}" style="font-size:0.875rem;color:var(--muted)">Supprimer cette séance de l’historique</button>
    </div>
  </main>`;
}

function viewProfile() {
  const p = state.profile;
  const row = (step, label, value) => `<a class="row" href="#/modifier/${step}"><span class="lbl">${label}</span><span class="val">${esc(value)}</span>${icon.next(16)}</a>`;
  const muscles = p.musclesMode === 'all'
    ? `Tout le corps${MUSCLES.some((m) => p.muscles?.[m.id] === 2) ? ' · ' + MUSCLES.filter((m) => p.muscles?.[m.id] === 2).map((m) => m.label.toLowerCase() + ' ★').join(', ') : ''}`
    : MUSCLES.filter((m) => (p.muscles?.[m.id] || 0) > 0).map((m) => m.label.toLowerCase() + (p.muscles[m.id] === 2 ? ' ★' : '')).join(', ');
  const preset = EQUIPMENT_PRESETS.find((x) => x.id === p.presetMateriel);
  const gear = p.materiel.length ? `${preset ? preset.label + ' · ' : ''}${p.materiel.length}` : 'Poids du corps';
  const zones = p.zones.length ? ZONES.filter((z) => p.zones.includes(z.id)).map((z) => z.label).join(', ') : 'Aucune';
  const sexe = { h: 'Homme', f: 'Femme', x: '—' }[p.sexe] || '—';
  return `
  <main class="screen with-nav">
    <div class="topbar" style="justify-content:space-between">
      <h1 style="font-size:1.625rem">Mon profil</h1>
      <a class="icon-btn" href="#/reglages" aria-label="Réglages">${icon.gear(20)}</a>
    </div>
    <p class="group-title">Moi</p>
    <div class="list">
      ${row('profil', 'Prénom', p.prenom || '—')}
      ${row('profil', 'Âge · taille · poids', `${p.age} ans · ${p.taille} cm · ${p.poids} kg`)}
      ${row('profil', 'Sexe', sexe)}
      ${row('niveau', 'Niveau', LEVEL[p.niveau]?.label || '—')}
    </div>
    <p class="group-title">Mes objectifs</p>
    <div class="list">
      ${row('objectif', 'Objectif', GOAL[p.objectif]?.label || '—')}
      ${row('muscles', 'Muscles', muscles || '—')}
    </div>
    <p class="group-title">Entraînement</p>
    <div class="list">
      ${row('dispo', 'Jours et durée', `${[...p.jours].sort().map((d, i) => (i ? WEEKDAYS[d].toLowerCase() : WEEKDAYS[d])).join(', ')} · ${p.duree} min`)}
      ${(() => { const f = frequencyAdvice(p); return f.status === 'ok' ? '' : `<div class="row" style="cursor:default"><span class="lbl small" style="color:var(--warn-text)">${esc(f.text)}</span></div>`; })()}
      ${row('materiel', 'Matériel', gear)}
      <button class="row" data-act="prefs-open"><span class="lbl">Exercices remplacés ou écartés</span><span class="val">${Object.keys(p.remplacements || {}).length + p.exclus.length || 'Aucun'}</span>${icon.next(16)}</button>
      <div class="row"><span class="lbl">Découpage</span><span class="val">${esc(prog()?.split || '—')}</span></div>
    </div>
    <p class="group-title">Santé</p>
    <div class="list">
      ${row('zones', 'Zones sensibles', zones)}
      ${row('sante', 'Questionnaire santé', healthMode(p) === 'prudent' ? 'Mode prudent' : healthMode(p) ? 'Prudence articulaire' : 'RAS')}
    </div>
    <p class="group-title">Programme</p>
    <div class="list">
      <button class="row" data-act="new-block-ask"><span class="lbl">Recommencer un bloc à la semaine 1</span>${icon.refresh(16)}</button>
    </div>
  </main>
  ${tabbar('profil')}`;
}

function viewSettings() {
  const current = (state.settings.accent || '').toUpperCase();
  const custom = !ACCENTS.some((a) => a.color.toUpperCase() === current);
  return `
  <main class="screen">
    <div class="topbar">
      <a class="icon-btn" href="#/profil" aria-label="Retour">${icon.back(20)}</a>
      <h1 style="font-size:1.5rem">Réglages</h1>
    </div>
    <p class="group-title">Style de l’app</p>
    <div style="display:flex;flex-direction:column;gap:8px" role="group" aria-label="Style de l'app">
      ${STYLES.map((st) => `
        <button class="style-card" data-act="style" data-val="${st.id}" aria-pressed="${styleId() === st.id}">
          ${stylePreview(st.id)}
          <span style="display:flex;flex-direction:column;gap:2px;flex:1"><b style="font-size:1rem">${esc(st.label)}${st.id === 'original' ? ' <span class="badge">par défaut</span>' : ''}</b><span class="small muted">${esc(st.desc)}</span></span>
        </button>`).join('')}
    </div>
    <p class="group-title">Couleur de l’app</p>
    <div class="card flat">
      <div class="grid4" style="grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:8px" role="group" aria-label="Couleurs prédéfinies">
        ${ACCENTS.map((a) => `<button class="swatch" style="background:${a.color}" data-act="accent" data-val="${a.color}" aria-pressed="${a.color.toUpperCase() === current}" aria-label="${a.label}"></button>`).join('')}
      </div>
      <label class="row" style="padding:0;min-height:44px;border:0;cursor:pointer" for="f-accent">
        <span class="lbl">Couleur personnalisée</span>
        <input id="f-accent" type="color" value="${esc(state.settings.accent)}" data-accent-input style="width:52px;height:44px;border:0;background:none;padding:0;cursor:pointer">
      </label>
      ${custom ? '<span class="small muted">Couleur personnalisée active.</span>' : ''}
      <button class="btn" tabindex="-1" aria-hidden="true" style="pointer-events:none">Aperçu du bouton</button>
    </div>
    <p class="group-title">Programme</p>
    <div class="list">
      <button class="row" data-act="variete-toggle" aria-pressed="${state.profile.variete === true}"><span class="lbl">Varier mes exercices<br><span class="small muted">Les exercices d’un même muscle changent d’une séance à l’autre (le programme est refait).</span></span><span class="switch" aria-hidden="true"></span></button>
    </div>
    <p class="group-title">Séance guidée</p>
    <div class="list">
      <button class="row" data-act="setting-toggle" data-key="sound" aria-pressed="${state.settings.sound !== false}"><span class="lbl">Bip en fin de repos</span><span class="switch" aria-hidden="true"></span></button>
      <button class="row" data-act="setting-toggle" data-key="warmup" aria-pressed="${state.settings.warmup !== false}"><span class="lbl">Afficher l’échauffement</span><span class="switch" aria-hidden="true"></span></button>
      <button class="row" data-act="setting-toggle" data-key="vibrate" aria-pressed="${state.settings.vibrate !== false}"><span class="lbl">Vibration en fin de repos</span><span class="switch" aria-hidden="true"></span></button>
      <button class="row" data-act="coach-sync-toggle" aria-pressed="${!!state.settings.coachSync}"><span class="lbl">Envoyer mes séances à NVZ coach<br><span class="small muted">À la fin d’une séance, ouvre NVZ coach pour y ajouter tes exercices</span></span><span class="switch" aria-hidden="true"></span></button>
    </div>
    <p class="group-title">Mes données</p>
    <div class="list">
      <button class="row" data-act="export"><span class="lbl">Sauvegarder mes données<span class="small muted" style="display:block;font-weight:400">${state.settings.backupAt ? (daysSince(state.settings.backupAt) < 1 ? 'Dernière : aujourd’hui' : `Dernière : il y a ${plural(daysSince(state.settings.backupAt), 'jour')}`) : 'Jamais sauvegardé'}</span></span>${icon.download(18)}</button>
      <button class="row" data-act="import"><span class="lbl">Restaurer une sauvegarde<span class="small muted" style="display:block;font-weight:400">Choisis ton fichier de sauvegarde</span></span>${icon.upload(18)}</button>
      <button class="row" data-act="backup-help"><span class="lbl">Comment ça marche ?</span></button>
      <button class="row" data-act="reset-ask" style="color:var(--danger-text)"><span class="lbl">Tout effacer</span>${icon.trash(18)}</button>
    </div>
    <input type="file" accept="application/json,.json" data-import-input hidden>
    <p class="group-title">À propos</p>
    <div class="card flat" style="gap:6px">
      <b>PushPull · version 1.28.0</b>
      <span class="small muted">100 % gratuit, sans compte, sans publicité. Tes données restent sur ton appareil.</span>
      <span class="small muted">PushPull donne des conseils d’entraînement généraux et ne remplace pas l’avis d’un médecin ou d’un coach diplômé.</span>
    </div>
  </main>`;
}

function stylePreview(id) {
  if (id === 'bd') return `<span class="preview" style="background:#FFF7D6;border:3px solid #111"><span style="font-family:'Bangers',sans-serif;font-size:1.25rem;color:#C51C21;transform:rotate(-8deg);letter-spacing:.04em">POW !</span></span>`;
  if (id === 'boxe') return `<span class="preview" style="background:#0B0B0B;flex-direction:column;gap:3px;padding:8px;box-sizing:border-box;align-items:stretch"><span style="height:3px;background:#F5F5F5"></span><span style="height:3px;background:#D11F2B"></span><span style="font-family:'Anton',sans-serif;font-size:0.9375rem;color:#F5F5F5;text-align:center;line-height:1.3">ROUND</span><span style="height:3px;background:#D11F2B"></span><span style="height:3px;background:#F5F5F5"></span></span>`;
  return `<span class="preview" style="background:#0F1012;border:1px solid #2E3138"><img src="icons/icon-192.png" alt="" width="44" height="44" style="border-radius:10px"></span>`;
}

// ---------- Séances créées par l'utilisateur ----------

// Exercice tel qu'enregistré : répétitions et charge seulement si l'utilisateur les a réglées.
const itemOf = (x) => ({ id: x.id, sets: x.sets, ...(x.reps && { reps: x.reps }), ...(x.kg && { kg: x.kg }) });
const planOf = (session) => ({ name: session.name, day: session.day, items: session.exercises.map(itemOf) });

function initBuilder(mode) {
  if (ui.builder?.mode === mode) return;
  if (mode === 'jour') {
    const d = state.customDay?.date === todayISO() ? state.customDay : null;
    ui.builder = { mode, cur: 0, sessions: [d ? clone({ name: d.name, day: weekdayIndex(), items: d.items }) : { name: 'Ma séance', day: weekdayIndex(), items: [] }] };
  } else {
    const w = state.customWeek?.sessions?.length ? clone(state.customWeek.sessions) : null;
    const letters = (i) => `Séance ${String.fromCharCode(65 + i)}`;
    ui.builder = { mode, cur: 0, sessions: w || [...(state.profile.jours || [0, 2, 4])].sort((a, b) => a - b).map((day, i) => ({ name: letters(i), day, items: [] })) };
  }
}

const builtOf = (pl, i) => buildSession(state.profile, pl, `b${i}`);

// Muscles travaillés ces 2 derniers jours (pour l'avis sur la séance du jour).
function recentMuscles() {
  const today = new Date(todayISO() + 'T12:00');
  const out = new Set();
  for (const l of state.log) {
    const days = Math.round((today - new Date(l.date + 'T12:00')) / 864e5);
    if (days < 1 || days > 2) continue;
    if (l.exercises) l.exercises.forEach((e) => out.add(e.muscle));
    else sessionById(l.session)?.focus.forEach((m) => out.add(m));
  }
  return [...out];
}

function builderItems(pl, i) {
  const built = builtOf(pl, i);
  const ctxCat = new Map(catalog(state.profile).map((e) => [e.id, e]));
  return `
    <div style="display:flex;flex-direction:column;gap:8px">
      ${pl.items.map((it, j) => {
        const ex = EXERCISE[it.id];
        const c = ctxCat.get(it.id);
        const e = built.exercises[j];
        const plan = prescribe(e, state.log, { profile: state.profile });
        const sec = e.unit === 'sec';
        const row = (key, label, value) => `
          <div style="display:flex;align-items:center;gap:8px">
            <span class="small muted" style="flex:1">${label}</span>
            <button class="icon-btn" data-act="b-val-step" data-key="${key}" data-j="${j}" data-dir="-1" aria-label="${label} : moins" style="width:40px;height:40px;font-size:1.25rem">−</button>
            <input class="input" type="text" inputmode="${key === 'kg' ? 'decimal' : 'numeric'}" data-b-val="${key}" data-j="${j}" value="${String(value).replace('.', ',')}" placeholder="—" aria-label="${label}, ${esc(ex.name)}" style="width:76px;min-height:40px;padding:0 6px;text-align:center;flex:none">
            <button class="icon-btn" data-act="b-val-step" data-key="${key}" data-j="${j}" data-dir="1" aria-label="${label} : plus" style="width:40px;height:40px;font-size:1.25rem">+</button>
          </div>`;
        return `
        <article class="ex" style="gap:8px">
          <div class="ex-head">
            <span class="ex-num">${j + 1}</span>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
              <span class="ex-name">${exLink(it.id)}</span>
              <div class="ex-meta">
                <span class="badge accent">${esc(MUSCLE[ex.m].label)}</span>
                <span class="badge">${ex.t === 'c' ? 'Polyarticulaire' : 'Isolation'}</span>
                ${!c ? '<span class="badge" style="color:var(--warn-text)">matériel absent</span>' : c.zone ? '<span class="badge" style="color:var(--warn-text)">zone sensible</span>' : c.hard ? '<span class="badge" style="color:var(--warn-text)">technique</span>' : ''}
              </div>
            </div>
            <button class="icon-btn" data-act="b-remove" data-j="${j}" aria-label="Retirer ${esc(ex.name)}" style="width:36px;height:36px;flex:none">${icon.trash(16)}</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <button class="icon-btn" data-act="b-sets" data-j="${j}" data-dir="-1" aria-label="Une série de moins" style="width:40px;height:40px;font-size:1.25rem" ${it.sets <= 1 ? 'disabled' : ''}>−</button>
            <b style="min-width:58px;text-align:center;white-space:nowrap">${plural(it.sets, 'série')}</b>
            <button class="icon-btn" data-act="b-sets" data-j="${j}" data-dir="1" aria-label="Une série de plus" style="width:40px;height:40px;font-size:1.25rem" ${it.sets >= 8 ? 'disabled' : ''}>+</button>
            <span class="grow"></span>
            <button class="icon-btn" data-act="b-move" data-j="${j}" data-dir="-1" aria-label="Monter" style="width:40px;height:40px;transform:rotate(90deg)" ${j ? '' : 'disabled'}>${icon.back(16)}</button>
            <button class="icon-btn" data-act="b-move" data-j="${j}" data-dir="1" aria-label="Descendre" style="width:40px;height:40px;transform:rotate(90deg)" ${j < pl.items.length - 1 ? '' : 'disabled'}>${icon.next(16)}</button>
          </div>
          ${row('reps', sec ? 'Secondes' : 'Répétitions', plan.reps)}
          ${hasLoad(ex) ? row('kg', perDumbbell(ex) ? 'Charge (kg par haltère)' : 'Charge (kg)', plan.kg) : ''}
        </article>`;
      }).join('')}
    </div>
    <button class="btn soft" data-act="b-pick-open">+ Ajouter un exercice</button>
    ${pl.items.length ? `<p class="small muted" style="text-align:center">≈ ${mins(built)} min · ${plural(pl.items.length, 'exercice')} · ${plural(pl.items.reduce((t, x) => t + x.sets, 0), 'série')}</p>` : ''}`;
}

function viewBuilderSession(i) {
  const B = ui.builder;
  const pl = B.sessions[i];
  if (!pl) return viewMissing();
  B.cur = i;
  const day = B.mode === 'jour';
  const used = new Set(B.sessions.filter((x, k) => k !== i).map((x) => x.day));
  const planned = day ? (() => { const p = prog(); return p.sessions.find((x) => x.day === weekdayIndex()) || null; })() : null;
  return `
  <main class="screen">
    <div class="topbar">
      <a class="icon-btn" href="${day ? '#/accueil' : '#/creer/semaine'}" aria-label="Retour">${icon.back(20)}</a>
      <span class="grow"></span>
      <span class="step-count">${day ? 'Séance du jour' : 'Ma semaine'}</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <p class="kicker">${day ? 'À toi de jouer' : `Séance ${i + 1} / ${B.sessions.length}`}</p>
      <h1 class="title">${day ? 'Crée ta séance du jour' : 'Compose ta séance'}</h1>
      <p class="lead">Choisis tes exercices parmi ceux possibles avec ton matériel.</p>
    </div>
    <div class="field">
      <label class="small muted" for="f-bname">Nom de la séance</label>
      <input id="f-bname" class="input" maxlength="40" value="${esc(pl.name)}" data-builder-name>
    </div>
    ${day ? '' : `<div class="field"><span class="small muted">Jour</span>
      <div class="grid7">${WEEKDAYS.map((w, d) => `<button class="day" data-act="b-day" data-val="${d}" aria-pressed="${pl.day === d}" ${used.has(d) ? 'disabled style="opacity:.35"' : ''} aria-label="${w}${used.has(d) ? ', déjà pris' : ''}">${w.slice(0, 2)}</button>`).join('')}</div></div>`}
    ${day && !pl.items.length && planned ? `<button class="btn sm ghost" data-act="b-from-planned" style="align-self:flex-start">Partir de la séance prévue (${esc(planned.name)})</button>` : ''}
    ${builderItems(pl, i)}
    <div class="grow"></div>
    <div class="footer">
      ${day
        ? `<button class="btn" data-act="b-review" ${pl.items.length ? '' : 'disabled'}>Voir l’avis du coach ${icon.arrow(18)}</button>${state.customDay?.date === todayISO() ? '<button class="btn ghost" data-act="custom-day-delete">Revenir à la séance prévue</button>' : ''}`
        : '<a class="btn" href="#/creer/semaine">Terminé</a>'}
    </div>
  </main>`;
}

function viewBuilderWeek() {
  const B = ui.builder;
  const order = B.sessions.map((pl, i) => ({ pl, i })).sort((a, b) => a.pl.day - b.pl.day);
  const filled = B.sessions.filter((x) => x.items.length).length;
  return `
  <main class="screen">
    <div class="topbar">
      <a class="icon-btn" href="#/programme" aria-label="Retour">${icon.back(20)}</a>
      <span class="grow"></span>
      <span class="step-count">Ma semaine</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <p class="kicker">Programme perso</p>
      <h1 class="title">Tes séances de la semaine</h1>
      <p class="lead">Une séance par jour d’entraînement. Tu remplis, le coach commente.</p>
    </div>
    ${state.program?.sessions.length && !filled ? '<button class="btn sm ghost" data-act="b-from-program" style="align-self:flex-start">Partir de mon programme actuel</button>' : ''}
    <div style="display:flex;flex-direction:column;gap:8px">
      ${order.map(({ pl, i }) => {
        const b = builtOf(pl, i);
        return `
        <div class="card" style="gap:6px">
          <div style="display:flex;justify-content:space-between;gap:8px">
            <span class="kicker" style="font-size:0.75rem">${WEEKDAYS[pl.day]}</span>
            <span class="small muted">${pl.items.length ? `≈ ${mins(b)} min · ${plural(pl.items.length, 'exercice')}` : 'vide'}</span>
          </div>
          <a href="#/creer/seance/${i}" style="text-decoration:none;color:inherit;display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span><b style="font-family:var(--head);font-size:1.25rem">${esc(pl.name)}</b><br><span class="small muted">${pl.items.length ? esc(muscleNames(b.focus)) : 'Touche pour ajouter des exercices'}</span></span>
            ${icon.next(18)}
          </a>
          ${B.sessions.length > 1 ? `<button class="btn sm ghost" data-act="b-del-session" data-i="${i}" style="align-self:flex-start;color:var(--muted)">${icon.trash(14)} Retirer</button>` : ''}
        </div>`;
      }).join('')}
    </div>
    ${B.sessions.length < 7 ? '<button class="btn soft" data-act="b-add-session">+ Ajouter une séance</button>' : ''}
    <div class="grow"></div>
    <div class="footer">
      <button class="btn" data-act="b-review" ${filled ? '' : 'disabled'}>Voir l’avis du coach ${icon.arrow(18)}</button>
    </div>
  </main>`;
}

function viewBuilderReview() {
  const B = ui.builder;
  const day = B.mode === 'jour';
  const sessions = B.sessions.map(builtOf).filter((x) => x.exercises.length);
  if (!sessions.length) return viewMissing();
  const r = review(state.profile, sessions.map((x) => ({ ...x, minutes: mins(x) })), { warmup: state.settings.warmup !== false, mode: B.mode, recent: day ? recentMuscles() : [] });
  const minutes = Math.round(sessions.reduce((t, x) => t + mins(x), 0) / sessions.length);
  const sets = sessions.reduce((t, x) => t + x.exercises.reduce((a, e) => a + e.sets, 0), 0);
  const block = (title, list, cls) => list.length ? `<p class="group-title">${title}</p>${list.map((x) => `<div class="notice ${cls}"><span><b>${esc(x.title)}</b><br>${esc(x.text)}</span></div>`).join('')}` : '';
  return `
  <main class="screen">
    <div class="topbar">
      <a class="icon-btn" href="${day ? '#/creer/jour' : '#/creer/semaine'}" aria-label="Retour">${icon.back(20)}</a>
      <span class="grow"></span>
      <span class="step-count">Avant validation</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <p class="kicker">L’avis du coach · à titre informatif</p>
      <h1 class="title">${day ? esc(sessions[0].name) : 'Ta semaine'}</h1>
    </div>
    <div class="grid3">
      ${day ? `<div class="stat"><b>${sessions[0].exercises.length}</b><span>exercices</span></div>` : `<div class="stat"><b>${sessions.length}</b><span>séances</span></div>`}
      <div class="stat"><b>${minutes}'</b><span>${day ? 'durée' : 'par séance'}</span></div>
      <div class="stat"><b>${sets}</b><span>séries${day ? '' : ' / sem.'}</span></div>
    </div>
    ${coach(r.verdict, r.warn.length ? 'smile' : 'wow')}
    ${block('Points forts', r.good, 'ok')}
    ${block('À surveiller', r.warn, 'warn')}
    ${block('Idées pour l’affiner', r.info, '')}
    <p class="small muted">Ces conseils sont indicatifs : tu restes libre de valider tel quel. Repères généraux d’entraînement, pas un avis médical.</p>
    <div class="grow"></div>
    <div class="footer">
      <button class="btn" data-act="b-validate">${day ? 'Valider ma séance du jour' : 'Valider et utiliser ce programme'}</button>
      <a class="btn ghost" href="${day ? '#/creer/jour' : '#/creer/semaine'}">Modifier</a>
    </div>
  </main>`;
}

// Recherche tolérante : sans accents ni majuscules, mots dans n'importe quel ordre.
const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
const matches = (name, q) => { const n = fold(name); return fold(q).split(' ').every((w) => n.includes(w)); };

function pickerSheet() {
  const B = ui.builder;
  const pl = B?.sessions[B.cur];
  if (!pl) return '';
  const list = catalog(state.profile);
  const f = ui.pick?.m || 'all';
  const q = ui.pick?.q || '';
  const muscles = MUSCLES.filter((m) => list.some((e) => e.m === m.id));
  const chosen = new Set(pl.items.map((x) => x.id));
  const shown = list.filter((e) => f === 'all' || e.m === f);
  return `
  <div class="sheet-bg" data-act="sheet-close">
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Ajouter un exercice" data-stop data-pick-sheet style="height:88dvh;max-height:88dvh;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <h2 style="font-size:1.375rem">Ajouter</h2>
        <button class="btn sm" data-act="sheet-close">Terminé</button>
      </div>
      <p class="small muted">${list.length} exercices possibles avec ton matériel. Touche pour ajouter ou retirer.</p>
      <input class="input" type="search" placeholder="Rechercher" aria-label="Rechercher un exercice" value="${esc(ui.pick?.q || '')}" data-pick-search style="min-height:44px;font-size:0.9375rem;flex:none">
      <div class="chips" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;flex:none">
        <button class="chip" data-act="b-pick-filter" data-val="all" aria-pressed="${f === 'all'}" style="flex:none">Tous</button>
        ${muscles.map((m) => `<button class="chip" data-act="b-pick-filter" data-val="${m.id}" aria-pressed="${f === m.id}" style="flex:none">${m.label}</button>`).join('')}
      </div>
      <div class="list scroll-list" data-pick-list>${shown.map((e) => `
        <div class="peek-line"><button class="row" data-act="b-pick" data-id="${e.id}" data-name="${esc(e.name.toLowerCase())}" aria-pressed="${chosen.has(e.id)}" ${matches(e.name, q) ? '' : 'hidden'}>
          <span class="lbl">${esc(e.name)}<br><span class="small muted">${esc(MUSCLE[e.m].label)} · ${e.t === 'c' ? 'polyarticulaire' : 'isolation'}${e.zone ? ' · <span style="color:var(--warn-text)">zone sensible</span>' : e.hard ? ' · <span style="color:var(--warn-text)">technique</span>' : ''}</span></span>
          <span style="width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:none;${chosen.has(e.id) ? 'background:var(--accent);color:var(--accent-ink)' : 'border:1.5px solid var(--line-2);color:var(--muted)'}">${chosen.has(e.id) ? icon.check(14) : '+'}</span>
        </button>${exPeek(e.id)}</div>`).join('')}</div>
    </div>
  </div>`;
}

function viewMissing() {
  return `<main class="screen"><h1 class="title">Page introuvable</h1><a class="btn" href="#/accueil">Retour à l’accueil</a></main>`;
}

// ---------- Feuilles (sélecteurs par-dessus l'écran) ----------

// Exercice prévu au programme pour un exercice remplacé en séance (null si ce n'est pas un remplacement).
function plannedOf(item) {
  if (item.from) return item.from;
  if (customPlan(state.live.sessionId)) return null;
  const hit = Object.entries(state.profile.remplacements || {}).find(([, to]) => to === item.id);
  return hit ? hit[0] : null;
}

function sheetHtml() {
  const sh = ui.sheet;
  if (!sh) return '';
  if (sh.type === 'swap') {
    const s = sh.live ? { exercises: state.live.items } : sessionById(sh.s);
    const item = s.exercises[sh.i];
    const other = !!(sh.live && sh.other);
    const alts = other ? (sh.muscle ? alternativesFor(state.profile, sh.muscle, s) : []) : alternatives(state.profile, item, s);
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Remplacer l'exercice" data-stop>
        <h2 style="font-size:1.375rem">Remplacer</h2>
        <p class="small muted">${exLink(item.id)} · ${other ? 'choisis le muscle à travailler à la place. Pour aujourd’hui seulement, ton programme ne change pas.' : 'même muscle, compatible avec ton matériel et tes zones sensibles.'}${sh.live ? '' : ' Ton choix est retenu pour toutes tes séances, même si ton programme est recalculé.'}</p>
        ${other ? `<div class="chips" role="group" aria-label="Muscle à travailler">${MUSCLES.filter((m) => m.id !== item.muscle).map((m) => `<button class="chip" data-act="swap-muscle" data-m="${m.id}" aria-pressed="${sh.muscle === m.id}">${esc(m.label)}</button>`).join('')}</div>` : ''}
        ${sh.live && !other && plannedOf(item) && EXERCISE[plannedOf(item)] ? `<button class="btn soft" data-act="swap-restore">Remettre l’exercice prévu : ${esc(EXERCISE[plannedOf(item)].name)}</button>` : ''}
        ${sh.live && !other ? `<div class="segmented" role="group" aria-label="Durée du remplacement">
          <button data-act="swap-scope" data-val="today" aria-pressed="${!sh.always}">Juste aujourd’hui</button>
          <button data-act="swap-scope" data-val="always" aria-pressed="${!!sh.always}">Toujours</button>
        </div>
        <p class="small muted">${sh.always ? 'Retenu pour tes prochaines séances aussi.' : 'Ton programme ne change pas.'} Les séries déjà validées sont conservées.</p>` : ''}
        ${alts.length ? `<div class="list">${alts.map((a) => `
          <div class="peek-line"><button class="row" data-act="swap-pick" data-id="${a.id}">
            <span class="lbl">${esc(a.name)}<br><span class="small muted">${!other && BAND_TWIN[item.id] === a.id ? '<b>Même mouvement, à l’élastique</b> · ' : ''}${a.t === 'c' ? 'Polyarticulaire' : 'Isolation'}${a.eq.length ? ' · ' + ownedEq(a).map((q) => q.map((g) => EQUIPMENT.find((x) => x.id === g)?.label.toLowerCase()).join(' ou ')).join(', ') : ' · sans matériel'}</span></span>
          </button>${exPeek(a.id)}</div>`).join('')}</div>` : other && !sh.muscle ? '' : '<p class="muted">Aucune alternative possible avec ton matériel.</p>'}
        ${sh.live ? `<button class="btn soft" data-act="swap-other">${other ? 'Retour aux exercices du même muscle' : 'Travailler un autre muscle'}</button>` : ''}
        ${other || state.profile.exclus.includes(item.id) ? '' : '<button class="btn soft" data-act="swap-exclude">Infaisable chez moi : ne plus me le proposer</button>'}
        <button class="btn soft" data-act="sheet-close">Annuler</button>
      </div>
    </div>`;
  }
  if (sh.type === 'weight') {
    const ws = cleanWeights(state.weights);
    const last = ws[ws.length - 1];
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Ajouter une pesée" data-stop>
        <h2 style="font-size:1.375rem">Ajouter une pesée</h2>
        <p class="small muted">Idéalement le matin, à jeun, après être passé aux toilettes. Une pesée par semaine suffit.</p>
        <div class="field"><label for="f-weight">Poids</label><div class="unit-wrap"><input class="input" id="f-weight" type="text" inputmode="decimal" value="${last ? String(last.kg).replace('.', ',') : String(state.profile.poids || '').replace('.', ',')}" placeholder="0"><span class="unit">kg</span></div></div>
        <div class="field"><label for="f-weight-date">Date</label><input class="input" id="f-weight-date" type="date" value="${todayISO()}" max="${todayISO()}"></div>
        <div class="field"><label for="f-weight-target">Poids visé (facultatif)</label><div class="unit-wrap"><input class="input" id="f-weight-target" type="text" inputmode="decimal" value="${String(state.profile.poidsCible || '').replace('.', ',')}" placeholder="—"><span class="unit">kg</span></div></div>
        <button class="btn" data-act="weight-save">Enregistrer</button>
        <button class="btn soft" data-act="sheet-close">Annuler</button>
      </div>
    </div>`;
  }
  if (sh.type === 'weights') {
    const ws = cleanWeights(state.weights).reverse();
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Mes pesées" data-stop>
        <h2 style="font-size:1.375rem">Mes pesées</h2>
        <div class="list">${ws.map((w) => `
          <div class="row"><span class="lbl">${esc(new Date(w.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</span><span class="val">${fmtKg(w.kg)} kg</span>
            <button class="icon-btn" data-act="weight-del" data-d="${w.date}" aria-label="Supprimer la pesée du ${esc(w.date)}" style="width:40px;height:40px">${icon.trash(16)}</button></div>`).join('')}</div>
        <button class="btn soft" data-act="sheet-close">Fermer</button>
      </div>
    </div>`;
  }
  if (sh.type === 'goal') {
    const gear = gearSet(state.profile);
    const opts = EXERCISES.filter((e) => hasLoad(e) && hasGear(e, gear)).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    const tracked = new Set(bests(state.log).map((r) => r.id));
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Nouvel objectif" data-stop>
        <h2 style="font-size:1.375rem">Nouvel objectif</h2>
        <p class="small muted">Choisis un exercice et la charge que tu veux atteindre sur une série. La barre se remplit avec ta meilleure charge.</p>
        <div class="field"><label for="f-goal-ex">Exercice</label>
          <select id="f-goal-ex" class="input">${opts.map((e) => `<option value="${e.id}" ${e.id === sh.exId ? 'selected' : ''}>${esc(e.name)}${tracked.has(e.id) ? ' · suivi' : ''}</option>`).join('')}</select></div>
        <div class="field"><label for="f-goal-kg">Charge visée</label><div class="unit-wrap"><input class="input" id="f-goal-kg" type="text" inputmode="decimal" placeholder="0"><span class="unit">kg</span></div></div>
        <button class="btn" data-act="goal-save">Enregistrer</button>
        <button class="btn soft" data-act="sheet-close">Annuler</button>
      </div>
    </div>`;
  }
  if (sh.type === 'logswap') {
    const entry = state.log[sh.i];
    const x = entry?.exercises?.[sh.e];
    if (!x) return '';
    const others = new Set(entry.exercises.filter((_, k) => k !== sh.e).map((y) => y.id));
    const list = EXERCISES.filter((a) => a.m === sh.muscle && !others.has(a.id)).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Changer l’exercice" data-stop>
        <h2 style="font-size:1.375rem">Changer d’exercice</h2>
        <p class="small muted">${exLink(x.id)} · choisis l’exercice que tu as vraiment fait. Tes séries sont conservées.</p>
        <div class="chips" role="group" aria-label="Muscle">${MUSCLES.map((m) => `<button class="chip" data-act="logswap-muscle" data-m="${m.id}" aria-pressed="${sh.muscle === m.id}">${esc(m.label)}</button>`).join('')}</div>
        <div class="list">${list.map((a) => `
          <button class="row" data-act="logswap-pick" data-id="${a.id}">
            <span class="lbl">${esc(a.name)}${a.id === x.id ? '<br><span class="small muted">Exercice actuel</span>' : ''}</span>
          </button>`).join('')}</div>
        <button class="btn soft" data-act="sheet-close">Annuler</button>
      </div>
    </div>`;
  }
  if (sh.type === 'info') {
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(sh.title)}" data-stop>
        <h2 style="font-size:1.375rem">${esc(sh.title)}</h2>
        ${sh.lines.map((l) => `<p class="muted">${esc(l)}</p>`).join('')}
        <button class="btn" data-act="sheet-close">Compris</button>
      </div>
    </div>`;
  }
  if (sh.type === 'confirm') {
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(sh.title)}" data-stop>
        <h2 style="font-size:1.375rem">${esc(sh.title)}</h2>
        <p class="muted">${esc(sh.text)}</p>
        <button class="btn ${sh.danger ? 'danger' : ''}" data-act="${sh.act}">${esc(sh.ok)}</button>
        ${sh.alt ? `<button class="btn ${sh.altDanger ? 'danger' : 'soft'}" data-act="${sh.alt.act}">${esc(sh.alt.label)}</button>` : ''}
        <button class="btn soft" data-act="sheet-close">Annuler</button>
      </div>
    </div>`;
  }
  if (sh.type === 'live-menu') {
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Options de la séance" data-stop>
        <h2 style="font-size:1.375rem">Que veux-tu faire ?</h2>
        <button class="btn" data-act="live-pause">Mettre en pause</button>
        <span class="small muted" style="margin-top:-4px">Reprends plus tard depuis l’accueil, rien n’est perdu.</span>
        <button class="btn soft" data-act="live-reset-ex">Recommencer cet exercice</button>
        <button class="btn soft" data-act="live-reset-all">Recommencer la séance à zéro</button>
        <button class="btn danger" data-act="live-abandon">Abandonner la séance</button>
        <span class="small muted" style="margin-top:-4px">Rien ne sera enregistré.</span>
        <button class="btn ghost" data-act="sheet-close">Continuer la séance</button>
      </div>
    </div>`;
  }
  if (sh.type === 'pick') return pickerSheet();
  if (sh.type === 'prefs') {
    const prefs = Object.entries(state.profile.remplacements || {});
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Exercices remplacés" data-stop>
        <h2 style="font-size:1.375rem">Exercices remplacés</h2>
        ${prefs.length ? `<p class="small muted">Ces choix sont appliqués à chaque recalcul du programme, tant que l’exercice reste faisable.</p>
        <div class="list">${prefs.map(([from, to]) => `
          <div class="row"><span class="lbl">${exLink(from)}<br><span class="small muted">→ ${exLink(to)}</span></span>
          <button class="btn sm soft" data-act="pref-reset" data-id="${from}">Rétablir</button></div>`).join('')}</div>
        <button class="btn soft" data-act="pref-reset-all">Tout rétablir</button>` : '<p class="muted">Aucun pour l’instant. Utilise « Remplacer » dans une séance.</p>'}
        ${state.profile.exclus.length ? `<h3 style="font-size:1.0625rem">Exercices infaisables chez toi</h3>
        <div class="list">${state.profile.exclus.filter((id) => EXERCISE[id]).map((id) => `
          <div class="row"><span class="lbl">${exLink(id)}</span>
          <button class="btn sm soft" data-act="exclude-undo" data-id="${id}">Proposer à nouveau</button></div>`).join('')}</div>` : ''}
        <button class="btn soft" data-act="sheet-close">Fermer</button>
      </div>
    </div>`;
  }
  return '';
}

// Sélecteur qui retrouve le même contrôle après un redessin.
function focusKey(el) {
  if (!el || el === document.body || !el.tagName) return null;
  if (el.id) return '#' + CSS.escape(el.id);
  const attrs = ['data-act', 'data-live', 'data-field', 'data-val', 'data-id', 'data-key', 'data-i', 'data-j', 'data-dir', 'href']
    .filter((n) => el.hasAttribute(n)).map((n) => `[${n}="${CSS.escape(el.getAttribute(n))}"]`);
  return attrs.length ? el.tagName.toLowerCase() + attrs.join('') : null;
}

function focusOn(root, key) {
  const el = key && root.querySelector(key);
  if (!el || el.disabled) return false;
  el.focus({ preventScroll: true });
  return true;
}

function focusTitle(root) {
  const title = root.querySelector('h1, h2');
  if (!title) return;
  title.setAttribute('tabindex', '-1');
  title.focus({ preventScroll: true });
}

let opener = null; // contrôle qui a ouvert la feuille, à qui rendre le focus

// La feuille et le message ont chacun leur conteneur : un message ne redessine pas la feuille,
// et sa zone reste en place pour être annoncée par les lecteurs d'écran.
function overlayLayer() {
  let layer = document.getElementById('overlay');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'overlay';
    layer.innerHTML = '<div data-sheet-host></div><div data-preview-host></div><div data-toast-host role="status"></div>';
    document.body.appendChild(layer);
  }
  return layer;
}

function drawOverlay() {
  const layer = overlayLayer();
  const host = layer.querySelector('[data-sheet-host]');
  layer.querySelector('[data-toast-host]').innerHTML = ui.toast ? `<div class="toast">${esc(ui.toast)}</div>` : '';
  const html = sheetHtml();
  drawPreview(layer.querySelector('[data-preview-host]'), host);
  if (html === host.dataset.html) { animate(); return; }
  const wasOpen = !!host.firstElementChild;
  const active = document.activeElement;
  const inside = host.contains(active) ? focusKey(active) : null;
  if (!wasOpen && html) opener = focusKey(active);
  const y = host.querySelector('.sheet')?.scrollTop || 0;
  const ly = host.querySelector('[data-pick-list]')?.scrollTop || 0;
  host.innerHTML = html;
  host.dataset.html = html;
  // Derrière une feuille ouverte, l'écran n'est plus actif.
  app.inert = !!html;
  const sheet = host.querySelector('.sheet');
  if (sheet && y) sheet.scrollTop = y;
  const pick = host.querySelector('[data-pick-list]');
  if (pick && ly) pick.scrollTop = ly;
  if (sheet) {
    if (!focusOn(host, inside)) focusTitle(sheet);
  } else if (wasOpen) {
    if (!focusOn(app, opener)) focusTitle(app);
    opener = null;
  }
  animate();
}

// L'aperçu a son propre calque : il s'ouvre au-dessus d'une feuille sans la refermer.
let previewOpener = null;
function drawPreview(host, sheetHost) {
  const html = previewHtml();
  app.inert = !!(html || ui.sheet);
  sheetHost.inert = !!html;
  if (html === (host.dataset.html || '')) return;
  if (!host.firstElementChild) previewOpener = document.activeElement;
  host.innerHTML = html;
  host.dataset.html = html;
  if (html) focusTitle(host);
  else if (previewOpener?.isConnected) previewOpener.focus({ preventScroll: true });
}

// ---------- Navigation ----------

let lastRoute = null;

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  return { name: parts[0] || '', arg: parts[1] };
}

function render(opts = {}) {
  const r = route();
  const ready = state.onboarded && state.program;
  let html;
  if (!ready && !['bienvenue', 'questionnaire'].includes(r.name)) {
    if (location.hash !== '#/bienvenue') { location.replace('#/bienvenue'); return; }
  }
  switch (r.name) {
    case 'bienvenue': html = viewWelcome(); break;
    case 'questionnaire': {
      const i = Math.min(STEPS.length, Math.max(1, Number(r.arg) || 1)) - 1;
      if (!draft || draftFor !== 'onboarding') { draft = clone(state.onboarded ? state.profile : { ...DEFAULT_PROFILE, ...state.profile }); draftFor = 'onboarding'; }
      // On ne saute pas d'étape : retour à la première étape incomplète.
      const firstInvalid = STEPS.findIndex((s) => !s.valid(draft));
      if (firstInvalid !== -1 && firstInvalid < i) { location.replace(`#/questionnaire/${firstInvalid + 1}`); return; }
      html = viewStep(i, 'onboarding');
      break;
    }
    case 'modifier': {
      const step = STEP[r.arg];
      if (!step) { html = viewMissing(); break; }
      if (!draft || draftFor !== 'edit:' + r.arg) { draft = clone(state.profile); draftFor = 'edit:' + r.arg; }
      html = viewStep(STEPS.indexOf(step), 'edit');
      break;
    }
    case 'pret': html = viewReady(); break;
    case 'accueil': html = viewHome(); break;
    case 'programme': html = viewProgram(); break;
    case 'seance': html = viewSession(r.arg); break;
    case 'progres': html = viewProgress(); break;
    case 'journal': html = viewLogEntry(Number(r.arg)); break;
    case 'go':
      if (!state.live) { location.replace('#/accueil'); return; }
      resumeLive();
      html = viewLive();
      break;
    case 'bilan': html = viewSummary(); break;
    case 'profil': draft = null; html = viewProfile(); break;
    case 'reglages': html = viewSettings(); break;
    case 'creer': {
      const sub = r.arg;
      const parts = location.hash.replace(/^#\/?/, '').split('/');
      if (sub === 'jour') { initBuilder('jour'); html = viewBuilderSession(0); }
      else if (sub === 'semaine') { initBuilder('semaine'); html = viewBuilderWeek(); }
      else if (sub === 'seance') { initBuilder('semaine'); html = viewBuilderSession(Number(parts[2]) || 0); }
      else if (sub === 'avis' && ui.builder) html = viewBuilderReview();
      else { location.replace('#/programme'); return; }
      break;
    }
    default: location.replace(ready ? '#/accueil' : '#/bienvenue'); return;
  }
  if (r.name !== 'creer') ui.builder = null;
  const key = location.hash;
  const sameScreen = key === lastRoute;
  const y = window.scrollY;
  if (!sameScreen) { ui.sheet = null; ui.preview = null; opener = null; }
  const focused = app.contains(document.activeElement) ? focusKey(document.activeElement) : null;
  const hadFocus = app.contains(document.activeElement);
  app.innerHTML = html;
  app.inert = !!(ui.sheet || ui.preview);
  window.scrollTo(0, sameScreen ? y : 0);
  // Même écran : on rend le focus au même contrôle. Sinon, ou s'il a disparu : le titre.
  if (!sameScreen) focusTitle(app);
  else if (hadFocus && !focusOn(app, focused)) focusTitle(app);
  lastRoute = key;
  if (opts.overlay !== false) drawOverlay();
  keepAwake(r.name === 'go');
}

// ---------- Actions ----------

function refreshCta() {
  const r = route();
  const step = r.name === 'modifier' ? STEP[r.arg] : STEPS[(Number(r.arg) || 1) - 1];
  const cta = app.querySelector('[data-cta]');
  if (step && cta) cta.disabled = !step.valid(draft);
}

const actions = {
  'ex-preview': (el) => { ui.preview = el.dataset.id; drawOverlay(); },
  'preview-close': closePreview,
  start: () => { draft = null; go('#/questionnaire/1'); },
  pick: (el) => { draft[el.dataset.key] = el.dataset.val; render(); },
  'apply-reco': () => {
    const r = recommendedDays(draft);
    draft.jours = [...DEFAULT_DAYS[Math.min(6, Math.max(2, r.ideal))]];
    render();
  },
  'toggle-day': (el) => {
    const d = Number(el.dataset.val);
    draft.jours = draft.jours.includes(d) ? draft.jours.filter((x) => x !== d) : [...draft.jours, d].sort((a, b) => a - b);
    render();
  },
  'preset-eq': (el) => {
    const p = EQUIPMENT_PRESETS.find((x) => x.id === el.dataset.val);
    draft.presetMateriel = p.id;
    draft.materiel = [...p.items];
    draft.bancMulti = false;
    render();
  },
  'multi-bench': () => {
    if (draft.bancMulti) {
      draft.bancMulti = false;
      // On retire les modules, sauf ceux qui font partie du point de départ (le banc de « Haltères et banc »).
      const base = EQUIPMENT_PRESETS.find((x) => x.id === draft.presetMateriel)?.items || [];
      draft.materiel = draft.materiel.filter((id) => !MULTI_BENCH.includes(id) || base.includes(id));
    } else {
      draft.bancMulti = true;
      draft.materiel = [...new Set([...draft.materiel, ...MULTI_BENCH])];
    }
    render();
  },
  'toggle-plate': (el) => {
    const v = Number(el.dataset.val);
    draft.disques = draft.disques.includes(v) ? draft.disques.filter((x) => x !== v) : [...draft.disques, v];
    render();
  },
  'toggle-eq': (el) => {
    const id = el.dataset.val;
    draft.materiel = draft.materiel.includes(id) ? draft.materiel.filter((x) => x !== id) : [...draft.materiel, id];
    render();
  },
  'muscle-mode': (el) => {
    const mode = el.dataset.val;
    if (mode === draft.musclesMode) return;
    // « Je choisis » part d'une sélection vide : seuls les muscles touchés seront travaillés.
    // Un aller-retour entre les deux modes retrouve la sélection précédente.
    if (mode === 'pick') {
      ui.allStash = { ...draft.muscles };
      draft.muscles = { ...(ui.pickStash || {}) };
    } else {
      ui.pickStash = { ...draft.muscles };
      draft.muscles = { ...(ui.allStash || {}) };
    }
    draft.musclesMode = mode;
    render();
  },
  'muscle-tap': (el) => {
    const id = el.dataset.val;
    const v = muscleLevel(draft, id);
    const next = draft.musclesMode === 'all' ? (v === 2 ? 1 : 2) : (v + 1) % 3;
    draft.muscles = { ...draft.muscles, [id]: next };
    render();
  },
  'muscle-clear': () => { draft.muscles = {}; render(); },
  'balance-add': (el) => { draft.muscles = { ...draft.muscles, [el.dataset.val]: 1 }; render(); },
  'balance-dismiss': (el) => { ui.dismissed.add(el.dataset.val); render(); },
  'toggle-zone': (el) => {
    const id = el.dataset.val;
    draft.zones = draft.zones.includes(id) ? draft.zones.filter((x) => x !== id) : [...draft.zones, id];
    render();
  },
  'zone-none': () => { draft.zones = []; render(); },
  health: (el) => { draft.sante[Number(el.dataset.i)] = el.dataset.val === '1'; render(); },
  next: () => {
    const i = (Number(route().arg) || 1) - 1;
    if (!STEPS[i].valid(draft)) return;
    if (i < STEPS.length - 1) { go(`#/questionnaire/${i + 2}`); return; }
    state.profile = clone(draft);
    state.onboarded = true;
    regenerate();
    draft = null;
    go('#/pret');
  },
  redo: () => { draft = clone(state.profile); draftFor = 'onboarding'; go('#/questionnaire/1'); },
  'save-edit': () => {
    const step = STEP[route().arg];
    if (!step.valid(draft)) return;
    const before = state.program?.split;
    state.profile = clone(draft);
    regenerate();
    draft = null;
    go('#/profil');
    toast(before !== state.program.split ? `Programme réajusté : ${state.program.split}` : 'Programme réajusté');
  },
  // ---- Séances créées par l'utilisateur ----
  'b-pick-open': () => { ui.pick = { m: 'all', q: '' }; ui.sheet = { type: 'pick' }; drawOverlay(); },
  'b-pick-filter': (el) => { ui.pick.m = el.dataset.val; drawOverlay(); const sh = document.querySelector('[data-pick-list]'); if (sh) sh.scrollTop = 0; },
  'b-pick': (el) => {
    const pl = ui.builder.sessions[ui.builder.cur];
    const id = el.dataset.id;
    const k = pl.items.findIndex((x) => x.id === id);
    if (k === -1) pl.items.push({ id, sets: defaultSets(state.profile, id) }); else pl.items.splice(k, 1);
    const on = k === -1;
    el.setAttribute('aria-pressed', String(on));
    const box = el.lastElementChild;
    box.setAttribute('style', `width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:none;${on ? 'background:var(--accent);color:var(--accent-ink)' : 'border:1.5px solid var(--line-2);color:var(--muted)'}`);
    box.innerHTML = on ? icon.check(14) : '+';
    render({ overlay: false });
  },
  'b-sets': (el) => { const it = ui.builder.sessions[ui.builder.cur].items[Number(el.dataset.j)]; it.sets = Math.max(1, Math.min(8, it.sets + Number(el.dataset.dir))); render(); },
  'b-val-step': (el) => {
    const it = ui.builder.sessions[ui.builder.cur].items[Number(el.dataset.j)];
    const ex = EXERCISE[it.id];
    const key = el.dataset.key, dir = Number(el.dataset.dir);
    const item = builtOf(ui.builder.sessions[ui.builder.cur], ui.builder.cur).exercises[Number(el.dataset.j)];
    const now = Number(prescribe(item, state.log, { profile: state.profile })[key]) || 0;
    if (key === 'reps') {
      const step = item.unit === 'sec' ? 5 : 1;
      it.reps = Math.max(1, Math.min(item.unit === 'sec' ? 600 : 100, now + dir * step));
    } else {
      it.kg = Math.min(500, now ? stepLoad(ex, now, dir) : 0);
    }
    render();
  },
  'b-move': (el) => {
    const items = ui.builder.sessions[ui.builder.cur].items;
    const j = Number(el.dataset.j), k = j + Number(el.dataset.dir);
    if (k < 0 || k >= items.length) return;
    [items[j], items[k]] = [items[k], items[j]];
    render();
  },
  'b-remove': (el) => { ui.builder.sessions[ui.builder.cur].items.splice(Number(el.dataset.j), 1); render(); },
  'b-day': (el) => { ui.builder.sessions[ui.builder.cur].day = Number(el.dataset.val); render(); },
  'b-from-planned': () => {
    const planned = prog().sessions.find((x) => x.day === weekdayIndex());
    if (!planned) return;
    const pl = ui.builder.sessions[0];
    Object.assign(pl, { name: planned.name, items: planOf(planned).items });
    render();
  },
  'b-from-program': () => { ui.builder.sessions = state.program.sessions.map(planOf); render(); toast('Ton programme est copié : modifie-le à ta guise'); },
  'b-add-session': () => {
    const B = ui.builder;
    const used = new Set(B.sessions.map((x) => x.day));
    const day = [0, 1, 2, 3, 4, 5, 6].find((d) => !used.has(d));
    if (day === undefined) return;
    B.sessions.push({ name: `Séance ${String.fromCharCode(65 + B.sessions.length)}`, day, items: [] });
    go(`#/creer/seance/${B.sessions.length - 1}`);
  },
  'b-del-session': (el) => { ui.builder.sessions.splice(Number(el.dataset.i), 1); render(); },
  'b-review': () => {
    const B = ui.builder;
    B.sessions.forEach((x) => { x.name = (x.name || '').trim() || (B.mode === 'jour' ? 'Ma séance' : 'Séance'); });
    go('#/creer/avis');
  },
  'b-validate': () => {
    const B = ui.builder;
    if (B.mode === 'jour') {
      const pl = B.sessions[0];
      state.customDay = { date: todayISO(), name: pl.name, items: pl.items.map(itemOf) };
      persist();
      ui.builder = null;
      go('#/seance/j0');
      toast('Ta séance du jour est prête');
    } else {
      const sessions = B.sessions.filter((x) => x.items.length).sort((a, b) => a.day - b.day).map((x) => ({ name: x.name, day: x.day, items: x.items.map(itemOf) }));
      state.customWeek = { active: true, createdAt: new Date().toISOString(), sessions };
      persist();
      ui.builder = null;
      go('#/programme');
      toast('Ton programme perso est en place');
    }
  },
  'custom-day-delete': () => { state.customDay = null; ui.builder = null; persist(); go('#/accueil'); toast('Retour à la séance prévue'); },
  'program-mode': (el) => {
    if (!state.customWeek) return;
    const perso = el.dataset.val === 'perso';
    if (state.customWeek.active === perso) return;
    state.customWeek.active = perso;
    persist();
    render();
    toast(perso ? 'Programme perso activé' : 'Programme généré par l’app activé');
  },
  'custom-week-delete-ask': () => { ui.sheet = { type: 'confirm', title: 'Supprimer ton programme perso ?', text: 'Tu reviens au programme généré par l’app. Ton historique est conservé.', ok: 'Supprimer', act: 'custom-week-delete', danger: true }; drawOverlay(); },
  'custom-week-delete': () => { state.customWeek = null; ui.sheet = null; persist(); render(); toast('Programme généré rétabli'); },
  'swap-open': (el) => { ui.sheet = { type: 'swap', s: el.dataset.s, live: !!el.dataset.live, i: Number(el.dataset.i) }; drawOverlay(); },
  'swap-restore': () => {
    const sh = ui.sheet;
    const item = state.live.items[sh.i];
    const planned = plannedOf(item);
    if (!planned) return;
    if (!item.from) {
      // Remplacement « toujours » : on le retire, le programme retrouve l'exercice prévu.
      const prefs = { ...(state.profile.remplacements || {}) };
      delete prefs[planned];
      state.profile.remplacements = prefs;
      regenerate();
    }
    replaceLiveItem(sh.i, planned, null);
    persist();
    ui.sheet = null;
    render();
    toast('Exercice prévu remis');
  },
  // Exercice infaisable avec son matériel : écarté partout. En séance (ou séance perso), on choisit ensuite le remplaçant.
  'swap-exclude': () => {
    const sh = ui.sheet;
    const item = sh.live ? state.live.items[sh.i] : sessionById(sh.s).exercises[sh.i];
    const stay = sh.live || customPlan(sh.s);
    state.profile.exclus = [...new Set([...state.profile.exclus, item.id])];
    regenerate();
    if (!stay) ui.sheet = null;
    render();
    toast(stay ? 'Il ne sera plus proposé. Choisis son remplaçant.' : 'Il ne sera plus proposé, ton programme est réajusté');
  },
  'exclude-undo': (el) => { state.profile.exclus = state.profile.exclus.filter((x) => x !== el.dataset.id); regenerate(); render(); toast('Exercice de nouveau proposé'); },
  'swap-other': () => { ui.sheet.other = !ui.sheet.other; ui.sheet.muscle = null; drawOverlay(); },
  'swap-muscle': (el) => { ui.sheet.muscle = el.dataset.m; drawOverlay(); },
  'swap-scope': (el) => { ui.sheet.always = el.dataset.val === 'always'; drawOverlay(); },
  'swap-pick': (el) => {
    const sh = ui.sheet;
    const newId = el.dataset.id;
    const item = sh.live ? state.live.items[sh.i] : sessionById(sh.s).exercises[sh.i];
    // Séance perso : on remplace seulement dans cette séance, sans toucher au programme généré.
    const plan = customPlan(sh.live ? state.live.sessionId : sh.s);
    const keep = !sh.live || (!!sh.always && !sh.other);
    // Après un « juste aujourd’hui », « toujours » doit viser l'exercice prévu au programme.
    const planned = item.from || item.id;
    if (keep) {
      if (plan) {
        const it = plan.items.find((x) => x.id === planned);
        if (it) { it.id = newId; delete it.reps; delete it.kg; }
      } else {
        state.profile.remplacements = addPref(state.profile.remplacements, planned, newId);
      }
      regenerate();
    }
    if (sh.live) {
      replaceLiveItem(sh.i, newId, keep ? null : planned);
      persist();
    }
    ui.sheet = null;
    render();
    toast(!keep ? 'Exercice remplacé pour aujourd’hui' : plan ? 'Exercice remplacé dans ta séance' : 'Remplacé dans toutes tes séances');
  },
  'prefs-open': () => { ui.sheet = { type: 'prefs' }; drawOverlay(); },
  'pref-reset': (el) => {
    const prefs = { ...(state.profile.remplacements || {}) };
    delete prefs[el.dataset.id];
    state.profile.remplacements = prefs;
    regenerate();
    render();
    toast('Exercice rétabli');
  },
  'variete-toggle': () => { state.profile.variete = state.profile.variete !== true; regenerate(); render(); toast(state.profile.variete ? 'Exercices variés d’une séance à l’autre' : 'Mêmes exercices d’une séance à l’autre'); },
  'pref-reset-all': () => { state.profile.remplacements = {}; regenerate(); ui.sheet = null; render(); toast('Exercices d’origine rétablis'); },
  'live-start': (el) => {
    const id = el.dataset.s;
    if (state.live && state.live.sessionId !== id) {
      ui.sheet = { type: 'confirm', title: 'Une séance est déjà en cours', text: `${state.live.name} n’est pas terminée.`, ok: 'Reprendre cette séance', act: 'live-resume', alt: { label: 'L’abandonner et démarrer la nouvelle', act: 'live-replace' }, altDanger: true, next: id };
      drawOverlay();
      return;
    }
    if (!state.live) state.live = buildLive(id);
    persist();
    go('#/go');
  },
  'live-resume': () => { ui.sheet = null; drawOverlay(); go('#/go'); },
  'live-replace': () => { const id = ui.sheet.next; ui.sheet = null; state.live = buildLive(id); persist(); drawOverlay(); go('#/go'); },
  'live-check': (el) => {
    const L = state.live;
    const item = L.items[L.idx];
    const j = Number(el.dataset.j);
    const set = item.log[j];
    if (set.done) { set.done = false; persist(); render(); return; }
    if (!set.reps) set.reps = String(item.plan.reps);
    set.done = true;
    item.half = 0;
    // La charge de la série suivante reprend celle-ci si elle est vide.
    const nextSet = item.log[j + 1];
    if (nextSet && !nextSet.kg && set.kg) nextSet.kg = set.kg;
    // Trop facile ou trop dur : on ajuste les séries restantes.
    let adjust = '';
    const done = Number(set.reps), target = Number(item.plan.reps), kg = Number(set.kg);
    const rest = item.log.filter((x, k) => k > j && !x.done);
    if (rest.length && hasLoad(EXERCISE[item.id]) && kg > 0 && item.unit === 'reps') {
      const ex = EXERCISE[item.id];
      if (done >= target + 3) {
        const next = stepLoad(ex, kg, 1, item.plan.step);
        rest.forEach((x) => { x.kg = String(next); });
        adjust = `Trop facile : ${fmtKg(next)} kg${perDumbbell(ex) ? ' par haltère' : ''} pour la suite`;
      } else if (done <= target - 3) {
        const next = stepLoad(ex, kg, -1, item.plan.step);
        if (next < kg) { rest.forEach((x) => { x.kg = String(next); }); adjust = `Un peu lourd : ${fmtKg(next)} kg${perDumbbell(ex) ? ' par haltère' : ''} pour la suite`; }
      }
    }
    const grp = groupOf(L, L.idx);
    const finished = Math.max(...grp) === L.items.length - 1 && grp.every((k) => !pendingSets(L.items[k]));
    let chain = -1;
    const fix = L.restFix;
    L.restFix = null;
    if (!finished) {
      if (fix && fix.idx === L.idx && fix.j === j) {
        // Série corrigée pendant le repos : le chrono reprend où il en est, il ne repart pas de zéro.
        if (fix.endsAt > Date.now()) L.rest = { endsAt: fix.endsAt, total: fix.total };
        else endRest(); // repos déjà écoulé : on enchaîne
      } else if ((chain = nextInRound(L, L.idx)) >= 0) {
        // Superset : on enchaîne directement l'exercice suivant.
        L.idx = chain;
        lastRoute = null;
      } else { L.rest = { endsAt: Date.now() + item.rest * 1000, total: item.rest }; unlockAudio(); }
    }
    persist();
    render();
    if (L.rest) window.scrollTo(0, 0);
    const hits = T('hits');
    const hit = hits.length ? hits[Math.floor(Math.random() * hits.length)] + ' ' : '';
    if (chain >= 0) toast(`Sans repos : enchaîne ${EXERCISE[L.items[chain].id].name}${adjust ? ` · ${adjust}` : ''}`);
    else if (adjust) toast(hit + adjust);
    else if (item.log.every((x) => x.done) && !finished) toast(hit + (styleId() === 'original' ? 'Exercice terminé. Suivant quand tu es prêt.' : `${T('unit')[0].toUpperCase() + T('unit').slice(1)} terminé${T('unit') === 'scène' ? 'e' : ''} !`));
    else if (hit) toast(hit.trim());
  },
  'load-step': (el) => {
    const item = state.live.items[state.live.idx];
    const ex = EXERCISE[item.id];
    const pending = item.log.filter((x) => !x.done);
    if (!pending.length) return;
    const base = Number(pending[0].kg) || Number(item.plan.kg) || 0;
    const next = Math.max(0, stepLoad(ex, base, Number(el.dataset.dir), item.plan.step));
    if (next === base) return;
    pending.forEach((x) => { x.kg = String(next); });
    item.plan = { ...item.plan, kg: next, edited: true, warmup: warmupFor(item, next) };
    persist();
    render();
  },
  'live-side': () => {
    const item = state.live.items[state.live.idx];
    item.half = 1;
    persist();
    render();
    window.scrollTo(0, 0);
  },
  'live-add-set': () => {
    const item = state.live.items[state.live.idx];
    const lastSet = item.log[item.log.length - 1];
    item.log.push({ kg: lastSet?.kg || '', reps: String(item.plan.reps), done: false });
    persist();
    render();
  },
  'live-remove-set': () => {
    const item = state.live.items[state.live.idx];
    if (item.log.length > 1 && !item.log[item.log.length - 1].done) item.log.pop();
    persist();
    render();
  },
  'live-next': () => { const L = state.live; if (L.idx < L.items.length - 1) { L.idx++; persist(); lastRoute = null; render(); } },
  'live-prev': () => { const L = state.live; if (L.idx > 0) { L.idx--; persist(); lastRoute = null; render(); } },
  'rest-set': (el) => { const item = state.live.items[state.live.idx]; const v = Number(el.dataset.s); if (v > 0) { item.rest = v; persist(); render(); } },
  'rest-add': () => { const r = state.live.rest; if (r) { r.endsAt += 15000; r.total += 15; persist(); tick(); } },
  'rest-skip': () => { endRest(); persist(); render(); },
  'rest-fix': () => {
    const item = state.live.items[state.live.idx];
    const k = item.log.map((x) => x.done).lastIndexOf(true);
    if (k >= 0) item.log[k].done = false;
    const L = state.live;
    // Le repos en cours continue de s'écouler pendant la correction : on le retrouvera à la validation.
    L.restFix = L.rest && k >= 0 ? { idx: L.idx, j: k, endsAt: L.rest.endsAt, total: L.rest.total } : null;
    L.rest = null;
    persist();
    render();
  },
  'reps-step': (el) => {
    const item = state.live.items[state.live.idx];
    const set = item.log.find((x) => !x.done);
    if (!set) return;
    const step = item.unit === 'sec' ? 5 : 1;
    set.reps = String(Math.max(1, (Number(set.reps) || Number(item.plan.reps) || 0) + Number(el.dataset.dir) * step));
    persist();
    render();
  },
  'live-quit': () => { ui.sheet = { type: 'live-menu' }; drawOverlay(); },
  'live-reset-ex': () => {
    const L = state.live;
    const item = L.items[L.idx];
    item.plan = prescribe(item, state.log, { profile: state.profile, rir: L.rir, deload: L.deload });
    item.log = Array.from({ length: item.sets }, () => ({ kg: item.plan.kg !== '' ? String(item.plan.kg) : '', reps: String(item.plan.reps), done: false }));
    L.rest = null;
    ui.sheet = null;
    persist();
    render();
    toast('Exercice remis à zéro');
  },
  'live-reset-all': () => {
    const id = state.live.sessionId;
    if (!sessionById(id)) { state.live = null; ui.sheet = null; persist(); go('#/accueil'); toast('Cette séance n’existe plus dans ton programme'); return; }
    state.live = buildLive(id);
    ui.sheet = null;
    persist();
    lastRoute = null;
    render();
    toast('Séance remise à zéro');
  },
  'undo-ask': (el) => {
    const i = Number(el.dataset.idx);
    const l = state.log[i];
    if (!l) return;
    const date = new Date(l.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    ui.sheet = { type: 'confirm', title: 'Supprimer cette séance ?', text: `${l.name} du ${date} sera retirée de l’historique. Tes records et tes courbes seront recalculés.`, ok: 'Supprimer', act: 'undo-confirm', danger: true, idx: i };
    drawOverlay();
  },
  'undo-confirm': () => {
    const i = ui.sheet.idx;
    state.log.splice(i, 1);
    ui.sheet = null;
    ui.summary = null;
    persist();
    if (route().name === 'bilan') go('#/accueil'); else if (route().name === 'journal') go('#/progres'); else render();
    toast('Séance supprimée');
  },
  'prog-tab': (el) => { ui.progTab = el.dataset.t; render(); window.scrollTo(0, 0); },
  'chart-metric': (el) => { ui.chartMetric = el.dataset.m; render(); },
  'chart-range': (el) => { ui.chartRange = el.dataset.r; render(); },
  'weight-add': () => { ui.sheet = { type: 'weight' }; drawOverlay(); },
  'weight-list': () => { ui.sheet = { type: 'weights' }; drawOverlay(); },
  'weight-save': () => {
    const num = (id) => Number(String(document.getElementById(id)?.value || '').replace(',', '.').replace(/[^0-9.]/g, '')) || 0;
    const kg = Math.round(num('f-weight') * 10) / 10;
    const date = document.getElementById('f-weight-date')?.value || todayISO();
    if (kg < 30 || kg > 250) { toast('Poids entre 30 et 250 kg'); return; }
    const target = Math.round(num('f-weight-target') * 10) / 10;
    state.weights = cleanWeights([...(state.weights || []).filter((w) => w.date !== date), { date, kg }]);
    state.profile.poidsCible = target >= 30 && target <= 250 ? String(target) : '';
    // Le poids du profil suit la pesée la plus récente (protéines conseillées, charges de départ).
    if (state.weights[state.weights.length - 1].date === date) state.profile.poids = String(kg);
    ui.sheet = null;
    persist();
    drawOverlay();
    render();
    toast('Pesée enregistrée');
  },
  'weight-del': (el) => {
    state.weights = cleanWeights((state.weights || []).filter((w) => w.date !== el.dataset.d));
    const last = state.weights[state.weights.length - 1];
    if (last) state.profile.poids = String(last.kg);
    ui.sheet = state.weights.length ? { type: 'weights' } : null;
    persist();
    drawOverlay();
    render();
  },
  'goal-add': (el) => { ui.sheet = { type: 'goal', exId: el?.dataset?.id }; drawOverlay(); },
  'goal-save': () => {
    const exId = document.getElementById('f-goal-ex')?.value;
    const target = Math.round((Number(String(document.getElementById('f-goal-kg')?.value || '').replace(',', '.').replace(/[^0-9.]/g, '')) || 0) * 10) / 10;
    if (!EXERCISE[exId] || target <= 0 || target > 500) { toast('Choisis un exercice et une charge'); return; }
    state.goals = [...(state.goals || []), { id: Date.now(), exId, target, start: bestKg(state.log, exId), created: todayISO() }];
    ui.sheet = null;
    persist();
    drawOverlay();
    render();
    toast('Objectif ajouté');
  },
  'goal-del': (el) => {
    state.goals = (state.goals || []).filter((_, i) => i !== Number(el.dataset.i));
    persist();
    render();
  },
  'share-card': async () => {
    const now = new Date();
    const v = volumeStats(state.log, now);
    const ws = cleanWeights(state.weights);
    const verdict = weightVerdict(ws, state.profile.objectif, Number(state.profile.taille), state.profile.niveau);
    const stats = [
      { value: String(v.month.sessions), label: v.month.sessions > 1 ? 'séances ce mois-ci' : 'séance ce mois-ci' },
      { value: v.month.volume >= 1000 ? `${fmtKg(Math.round(v.month.volume / 100) / 10)} t` : `${Math.round(v.month.volume)} kg`, label: 'soulevés ce mois-ci' },
      { value: String(recentRecords(state.log, 30, now).length), label: 'records sur 30 jours' },
      { value: String(weekStreak()), label: 'semaines d’affilée' }
    ];
    if (verdict.perWeek !== undefined) stats.push({ value: `${verdict.perWeek > 0 ? '+' : ''}${fmtKg(verdict.perWeek)} kg`, label: 'de poids par semaine' });
    try {
      const res = await shareCardImage({ period: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }), stats, line: verdict.perWeek !== undefined ? verdict.title : '' });
      if (res === 'downloaded') toast('Image enregistrée');
    } catch { toast('Impossible de créer l’image'); }
  },
  'log-ex-swap': (el) => {
    const x = state.log[Number(el.dataset.i)].exercises[Number(el.dataset.e)];
    ui.sheet = { type: 'logswap', i: Number(el.dataset.i), e: Number(el.dataset.e), muscle: x.muscle || EXERCISE[x.id]?.m || MUSCLES[0].id };
    drawOverlay();
  },
  'logswap-muscle': (el) => { ui.sheet.muscle = el.dataset.m; drawOverlay(); },
  'logswap-pick': (el) => {
    const sh = ui.sheet;
    const x = state.log[sh.i].exercises[sh.e];
    const ex = EXERCISE[el.dataset.id];
    if (!ex) return;
    x.id = ex.id; x.muscle = ex.m; x.unit = ex.u;
    delete x.target;
    ui.sheet = null;
    persist();
    drawOverlay();
    render();
    toast('Exercice corrigé');
  },
  'log-ex-remove-ask': (el) => {
    const i = Number(el.dataset.i), e = Number(el.dataset.e);
    const x = state.log[i].exercises[e];
    ui.sheet = { type: 'confirm', title: 'Retirer cet exercice ?', text: `${EXERCISE[x.id]?.name || 'Cet exercice'} sera retiré de la séance. Tes records seront recalculés.`, ok: 'Retirer', danger: true, act: 'log-ex-remove', i, e };
    drawOverlay();
  },
  'log-ex-remove': () => {
    const { i, e } = ui.sheet;
    state.log[i].exercises.splice(e, 1);
    ui.sheet = null;
    persist();
    drawOverlay();
    render();
    toast('Exercice retiré');
  },
  'log-set-add': (el) => {
    const x = state.log[Number(el.dataset.i)].exercises[Number(el.dataset.e)];
    x.sets.push({ ...x.sets[x.sets.length - 1] });
    persist();
    render();
  },
  'log-set-remove': (el) => {
    const x = state.log[Number(el.dataset.i)].exercises[Number(el.dataset.e)];
    if (x.sets.length > 1) x.sets.pop();
    persist();
    render();
  },
  'live-pause': () => { state.live.pausedAt = Date.now(); persist(); ui.sheet = null; drawOverlay(); go('#/accueil'); },
  'live-abandon': () => {
    const n = state.live.items.reduce((t, it) => t + it.log.filter((x) => x.done).length, 0);
    ui.sheet = { type: 'confirm', title: 'Abandonner la séance ?', text: n ? `${plural(n, 'série validée', 'séries validées')} ${n > 1 ? 'seront perdues' : 'sera perdue'}. Rien ne sera enregistré.` : 'Rien ne sera enregistré.', ok: 'Abandonner', act: 'live-abandon-confirm', danger: true };
    drawOverlay();
  },
  'live-abandon-confirm': () => { state.live = null; ui.sheet = null; persist(); drawOverlay(); go('#/accueil'); toast('Séance abandonnée'); },
  'live-finish': () => {
    const pending = state.live.items.some((it) => it.log.some((x) => !x.done));
    if (pending) {
      ui.sheet = { type: 'confirm', title: 'Terminer la séance ?', text: 'Les séries non validées ne seront pas enregistrées.', ok: 'Terminer', act: 'live-finish-confirm' };
      drawOverlay();
      return;
    }
    finishLive();
  },
  'live-finish-confirm': () => { ui.sheet = null; drawOverlay(); finishLive(); },
  'chart-pick': (el) => { ui.progTab = 'exos'; ui.chartEx = el.dataset.id; render(); app.querySelector('#ex-sheet')?.scrollIntoView({ block: 'center' }); },
  readout: (el) => { const out = el.closest('.card')?.querySelector('[data-readout]'); if (out) out.textContent = el.dataset.text; },
  'coach-sync-toggle': () => { state.settings.coachSync = !state.settings.coachSync; persist(); render(); },
  'setting-toggle': (el) => { const k = el.dataset.key; state.settings[k] = state.settings[k] === false; persist(); render(); },
  'sheet-close': () => { ui.sheet = null; drawOverlay(); },
  done: (el) => {
    const s = sessionById(el.dataset.s);
    if (!state.startDate) state.startDate = todayISO();
    state.log.push({ date: todayISO(), at: Date.now(), session: s.id, name: s.name });
    persist();
    go('#/accueil');
    toast('Séance validée. Bien joué !');
  },
  accent: (el) => setAccent(el.dataset.val),
  style: (el) => {
    const st = STYLES.find((x) => x.id === el.dataset.val);
    if (!st || styleId() === st.id) return;
    state.settings.style = st.id;
    state.settings.accent = st.accent;
    applyLook();
    persist();
    render();
    toast(st.id === 'bd' ? 'POW ! Style bande dessinée activé' : st.id === 'boxe' ? 'Ding ! Style ring de boxe activé' : 'Style original activé');
  },
  'backup-later': () => { const d = new Date(); d.setDate(d.getDate() + 7); state.settings.backupLater = todayISO(d); persist(); render(); },
  export: async () => {
    const name = `pushpull-sauvegarde-${todayISO()}.json`;
    const text = exportData(state);
    const done = () => { state.settings.backupAt = todayISO(); persist(); if (route().name === 'accueil' || route().name === 'reglages') render(); };
    // Téléphone : le menu de partage laisse choisir Drive, Mail, WhatsApp ou Fichiers, sans chercher un dossier.
    const file = typeof File === 'function' ? new File([text], name, { type: 'application/json' }) : null;
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Sauvegarde PushPull' });
        done();
        toast('Sauvegarde envoyée');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return; // il a refermé le menu : rien n'est sauvegardé
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    done();
    ui.sheet = { type: 'info', title: 'Sauvegarde enregistrée', lines: [`Le fichier « ${name} » est dans le dossier Téléchargements de ton appareil.`, 'Pour ne pas le perdre, envoie-le-toi par mail ou WhatsApp, ou mets-le sur Drive.', 'Pour tout retrouver un jour : Restaurer une sauvegarde, puis choisis ce fichier.'] };
    drawOverlay();
  },
  'backup-help': () => { ui.sheet = { type: 'info', title: 'Sauvegarde : comment ça marche ?', lines: [
    'Tes données sont seulement sur ce téléphone. La sauvegarde en fait un petit fichier à garder ailleurs.',
    'Sauvegarder : un menu s’ouvre. Choisis Drive, Mail ou WhatsApp (envoie-le-toi) ou Fichiers. Sans menu, le fichier va dans Téléchargements.',
    'Restaurer : touche « Restaurer une sauvegarde », puis choisis le fichier « pushpull-sauvegarde… » dans Téléchargements, Drive ou Fichiers récents.',
    'Nouveau téléphone : envoie-toi le fichier, ouvre PushPull, puis Restaurer.'] }; drawOverlay(); },
  import: () => app.querySelector('[data-import-input]')?.click(),
  'reset-ask': () => { ui.sheet = { type: 'confirm', title: 'Tout effacer ?', text: 'Profil, programme et historique seront supprimés de cet appareil. Exporte une sauvegarde avant si tu veux les garder.', ok: 'Tout effacer', act: 'reset-confirm', danger: true }; drawOverlay(); },
  'reset-confirm': () => { state = reset(); draft = null; ui.sheet = null; applyLook(); go('#/bienvenue'); },
  'deload-now': () => {
    // Cette semaine devient la semaine 6 du bloc en cours ; le bloc suivant démarre lundi prochain.
    const wk = currentWeek();
    const next = mondayOf(); next.setDate(next.getDate() + 7);
    const start = new Date(next); start.setDate(start.getDate() - wk.block * BLOCK_WEEKS * 7);
    state.startDate = todayISO(start);
    persist(); render(); toast('Semaine légère activée');
  },
  'fatigue-dismiss': () => { state.settings.fatigueSeen = todayISO(mondayOf()); persist(); render(); },
  feel: (el) => {
    const entry = ui.summary?.entry || [...state.log].reverse().find((l) => l.exercises);
    if (!entry) return;
    entry.feel = entry.feel === el.dataset.val ? '' : el.dataset.val;
    persist(); render();
  },
  'new-block-ask': () => { ui.sheet = { type: 'confirm', title: 'Recommencer un bloc ?', text: 'Le programme repart en semaine 1. Ton historique est conservé.', ok: 'Recommencer', act: 'new-block-confirm' }; drawOverlay(); },
  'new-block-confirm': () => { state.startDate = todayISO(); persist(); ui.sheet = null; drawOverlay(); toast('Nouveau bloc : semaine 1'); }
};

// Synchro semi-automatique avec NVZ coach : la séance est encodée dans un lien nvzcoach://import (rien ne transite par un serveur).
function coachLink(entry) {
  const data = {
    v: 1, app: 'PushPull', date: entry.date, at: entry.at || new Date(`${entry.date}T18:00`).getTime(), duration: entry.duration || 0, name: entry.name,
    exercises: entry.exercises.map((e) => ({ name: EXERCISE[e.id]?.name || e.id, muscle: e.muscle, unit: e.unit, sets: e.sets }))
  };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `nvzcoach://import?d=${b64}`;
}

function openCoach(entry) {
  try { const a = document.createElement('a'); a.href = coachLink(entry); a.click(); } catch { /* NVZ coach absent : rien */ }
}

function finishLive() {
  const L = state.live;
  const entry = {
    date: todayISO(),
    at: Date.now(),
    session: L.sessionId,
    name: L.name,
    duration: Math.round((Date.now() - L.startedAt) / 1000),
    exercises: L.items.map((it) => ({
      id: it.id,
      muscle: it.muscle,
      unit: it.unit,
      target: it.plan.reps,
      sets: it.log.filter((x) => x.done).map((x) => ({ kg: Number(x.kg) || 0, reps: Number(x.reps) || 0 }))
    })).filter((e) => e.sets.length)
  };
  const prs = recordsOf(entry, state.log);
  const complete = L.items.every((it) => it.log.every((x) => x.done));
  if (!state.startDate) state.startDate = todayISO();
  state.log.push(entry);
  state.live = null;
  ui.summary = { entry, prs, complete };
  persist();
  go('#/bilan');
  if (state.settings.coachSync) openCoach(entry);
}

let audio = null;
function unlockAudio() {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch { audio = null; }
}

function beep() {
  if (!audio || state.settings.sound === false) return;
  [0, 0.25].forEach((delay) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, audio.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.3, audio.currentTime + delay + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delay + 0.18);
    o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + delay);
    o.stop(audio.currentTime + delay + 0.2);
  });
}

// Reprise après une pause : le temps passé en pause ne compte ni dans la durée ni dans le repos.
function resumeLive() {
  const L = state.live;
  if (!L?.pausedAt) return;
  const paused = Date.now() - L.pausedAt;
  L.startedAt += paused;
  if (L.rest) L.rest.endsAt += paused;
  if (L.restFix) L.restFix.endsAt += paused;
  delete L.pausedAt;
  persist();
}

// Met à jour chronomètre et repos sans redessiner l'écran (la saisie garde le focus).
function tick() {
  const L = state.live;
  if (!L || L.pausedAt) return;
  const onLive = route().name === 'go';
  if (onLive) {
    const el = app.querySelector('[data-elapsed]');
    if (el) el.textContent = mmss(Math.floor((Date.now() - L.startedAt) / 1000));
  }
  if (L.rest) {
    const left = restLeft();
    if (onLive) {
      const t = app.querySelector('[data-rest-left]');
      const bar = app.querySelector('[data-rest-bar]');
      if (t) t.textContent = mmss(left);
      if (bar) bar.style.width = `${Math.round((left / L.rest.total) * 100)}%`;
    }
    if (left <= 0) {
      endRest();
      persist();
      beep();
      if (state.settings.vibrate !== false && navigator.vibrate) navigator.vibrate([250, 120, 250]);
      if (onLive) render();
      toast(T('restEnd'));
    }
  }
}
setInterval(tick, 250);

let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { wakeLock = null; }
}
// Appli restée ouverte après minuit : on redessine pour ne pas afficher « aujourd'hui » avec la date de la veille.
let shownDay = todayISO();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (shownDay !== todayISO()) { shownDay = todayISO(); render(); }
  keepAwake(route().name === 'go');
  tick();
});

function setAccent(color) {
  if (!isHex(color)) return;
  state.settings.accent = color;
  applyLook();
  persist();
  render();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  // Un clic dans la feuille ne doit pas la fermer.
  if (el.classList.contains('sheet-bg') && e.target.closest('[data-stop]')) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el); }
});

// « Consignes » qu'on ouvre : l'animation démarre.
document.addEventListener('toggle', animate, true);

// Mémorise les blocs dépliés de l'écran Progrès.
document.addEventListener('toggle', (e) => { const k = e.target.dataset?.fold; if (k) ui.fold = { ...ui.fold, [k]: e.target.open }; }, true);

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.matches('[data-rec-search]')) {
    const q = plain(el.value.trim());
    app.querySelectorAll('[data-name]').forEach((row) => { row.hidden = !row.dataset.name.includes(q); });
    return;
  }
  if (el.matches('[data-builder-name]') && ui.builder) ui.builder.sessions[ui.builder.cur].name = el.value;
  if (el.matches('[data-b-val]') && ui.builder) {
    // Saisie libre ; champ vidé = retour à la suggestion de l'app.
    const it = ui.builder.sessions[ui.builder.cur].items[Number(el.dataset.j)];
    const key = el.dataset.bVal;
    const n = Number(el.value.replace(',', '.').replace(/[^0-9.]/g, ''));
    if (n > 0) it[key] = key === 'kg' ? Math.min(500, n) : Math.max(1, Math.min(600, Math.round(n)));
    else delete it[key];
  }
  if (el.dataset.log) {
    const set = state.log[Number(el.dataset.i)]?.exercises[Number(el.dataset.e)]?.sets[Number(el.dataset.k)];
    if (set) {
      const n = Number(el.value.replace(',', '.').replace(/[^0-9.]/g, '')) || 0;
      set[el.dataset.log] = el.dataset.log === 'kg' ? Math.min(500, n) : Math.min(600, Math.round(n));
      persist();
    }
  }
  if (el.matches('[data-pick-search]') && ui.pick) {
    ui.pick.q = el.value.trim();
    document.querySelectorAll('[data-act="b-pick"]').forEach((b) => { b.hidden = !matches(b.dataset.name, ui.pick.q); });
  }
  if (el.dataset.field && draft) {
    draft[el.dataset.field] = el.type === 'range' ? Number(el.value) : el.value.trim();
    if (el.dataset.field === 'duree') {
      const label = app.querySelector('[data-duree-label]');
      if (label) label.textContent = el.value;
    }
    refreshCta();
  }
  if (el.matches('[data-accent-input]')) {
    state.settings.accent = el.value;
    applyLook();
  }
  if (el.dataset.live && state.live) {
    const item = state.live.items[state.live.idx];
    const j = Number(el.dataset.j);
    const set = item.log[j];
    const before = set[el.dataset.live];
    set[el.dataset.live] = el.value.replace(',', '.').replace(/[^0-9.]/g, '');
    // Charge changée à la main : les séries suivantes encore à faire suivent.
    if (el.dataset.live === 'kg') {
      item.log.forEach((x, k) => {
        if (k > j && !x.done && x.kg === before) {
          x.kg = set.kg;
          const input = app.querySelector(`[data-live="kg"][data-j="${k}"]`);
          if (input) input.value = set.kg;
        }
      });
      if (set.kg && item.log.findIndex((x) => !x.done) === j) {
        item.plan = { ...item.plan, kg: Number(set.kg), edited: true, warmup: warmupFor(item, Number(set.kg)) };
        const dbt = app.querySelector('[data-db-total]');
        if (dbt) dbt.textContent = `2 haltères de ${fmtKg(Number(set.kg))} kg = ${fmtKg(Number(set.kg) * 2)} kg au total`;
        const wu = app.querySelector('[data-warmup]');
        if (wu) wu.textContent = warmupText(item.plan.warmup, EXERCISE[item.id]);
        const line = app.querySelector('[data-plan-line]');
        const kgEl = app.querySelector('[data-plan-kg]');
        if (line) line.textContent = planLine(item, item.plan);
        if (kgEl) kgEl.textContent = `${fmtKg(Number(set.kg))} kg`;
      }
    }
    clearTimeout(ui.saveTimer);
    ui.saveTimer = setTimeout(persist, 400);
  }
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.matches('[data-chart-select]')) { ui.chartEx = el.value; render(); return; }
  if (el.matches('[data-accent-input]')) setAccent(el.value);
  if (el.matches('[data-import-input]') && el.files?.[0]) {
    try {
      const data = parseImport(await el.files[0].text());
      state = { ...state, profile: { ...DEFAULT_PROFILE, ...data.profile }, program: data.program, startDate: data.startDate, settings: { ...state.settings, ...data.settings }, log: data.log || [], weights: data.weights || [], goals: data.goals || [], customDay: data.customDay || null, customWeek: data.customWeek || null, onboarded: true };
      if (!state.program) regenerate(); else persist();
      state.settings.backupAt = todayISO();
      persist();
      applyLook();
      go('#/accueil');
      toast('Données restaurées');
    } catch {
      toast('Ce fichier n’est pas une sauvegarde PushPull');
    }
  }
});

document.addEventListener('keydown', (e) => {
  // Les points et barres des graphiques se valident aussi au clavier.
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('svg [data-act="readout"]')) { e.preventDefault(); actions.readout(e.target); }
  if (e.key !== 'Escape') return;
  if (ui.preview) closePreview();
  else if (ui.sheet) { ui.sheet = null; drawOverlay(); }
});

window.addEventListener('hashchange', render);
render();
// Demande au navigateur de ne pas purger les données en cas de manque de place.
if (state.onboarded) navigator.storage?.persist?.().catch(() => {});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  // Nouvelle version installée : on recharge une fois (sauf en pleine séance, elle se fera au prochain écran).
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    if (route().name === 'go') { window.addEventListener('hashchange', () => location.reload(), { once: true }); return; }
    location.reload();
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => reg.update()).catch(() => {});
}
