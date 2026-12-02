// PushPull : démarrage, navigation et écrans.

import { load, save, reset, exportData, parseImport, DEFAULT_PROFILE } from './store.js';
import { generate, weekInfo, forWeek, alternatives, swap, BLOCK_WEEKS } from './engine.js';
import { EXERCISE } from './exercises.js';
import { MUSCLE, MUSCLES, GOAL, LEVEL, ZONES, EQUIPMENT_PRESETS, WEEKDAYS, WEEKDAYS_SHORT, DEFAULT_DAYS, ACCENTS, EQUIPMENT } from './data.js';
import { STEPS, STEP, muscleLevel } from './steps.js';
import { esc, icon, plural, formatPresc } from './ui.js';
import { applyAccent, isHex } from './theme.js';

const app = document.getElementById('app');
let state = load();
let draft = null;
let draftFor = null;
const ui = { sheet: null, toast: null, toastTimer: null, dismissed: new Set() };

applyAccent(state.settings.accent);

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
  if (!state.startDate) state.startDate = todayISO();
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

function sessionById(id) {
  return state.program?.sessions.find((s) => s.id === id);
}

// ---------- Gabarits communs ----------

const tabbar = (active) => `
  <div class="tabbar"><nav aria-label="Navigation principale">
    ${[['accueil', 'Accueil', icon.home], ['programme', 'Programme', icon.calendar], ['progres', 'Progrès', icon.chart], ['profil', 'Profil', icon.user]]
      .map(([id, label, ic]) => `<a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${ic(22)}${label}</a>`).join('')}
  </nav></div>`;

const reasonsList = (reasons) => `
  <div class="card flat" style="gap:0;padding:6px 14px">
    ${reasons.map((r) => `<div class="reason"><span class="dot"></span><span style="font-size:14px"><b style="font-weight:600">${esc(r.title)}</b><br><span class="muted">${esc(r.detail)}</span></span></div>`).join('')}
  </div>`;

const warningsList = (warnings) => warnings.map((w) => `<div class="notice warn"><span>${esc(w.text)}</span></div>`).join('');

const muscleNames = (ids) => ids.map((m) => MUSCLE[m]?.label).filter(Boolean).join(' · ');

// ---------- Écrans ----------

function viewWelcome() {
  return `
  <main class="screen" style="justify-content:center;gap:28px">
    <img class="welcome-logo" src="icons/icon-512.png" alt="Logo PushPull" width="112" height="112">
    <div style="display:flex;flex-direction:column;gap:10px">
      <h1 style="font-size:40px">PushPull</h1>
      <p class="lead" style="font-size:17px">Ton programme de musculation, taillé pour toi.</p>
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
  const minutes = p.sessions.length ? Math.round(p.sessions.reduce((t, s) => t + s.minutes, 0) / p.sessions.length) : 0;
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
      <h1 class="title" style="font-size:30px">Ton programme est prêt</h1>
      <p class="lead">Construit à partir de tes réponses. Voici pourquoi.</p>
    </div>
    ${programStats(p)}
    ${p.prudent ? '<div class="notice warn"><span><b>Mode prudent activé.</b> Demande l’avis d’un médecin avant de commencer.</span></div>' : ''}
    ${warningsList(p.warnings)}
    ${reasonsList(p.reasons)}
    <p class="small muted" style="display:flex;gap:8px;align-items:center">${icon.edit(16)} Tout est modifiable à tout moment depuis ton profil.</p>
    <div class="grow"></div>
    <div class="footer">
      <a class="btn" href="#/accueil">C’est parti</a>
      <button class="btn ghost" data-act="redo">Modifier mes réponses</button>
    </div>
  </main>`;
}

function sessionForToday() {
  const p = state.program;
  const today = weekdayIndex();
  const doneToday = state.log.find((l) => l.date === todayISO());
  const todays = p.sessions.find((s) => s.day === today);
  // Prochaine séance à venir dans l'ordre de la semaine.
  const upcoming = [...p.sessions].sort((a, b) => ((a.day - today + 7) % 7) - ((b.day - today + 7) % 7));
  const next = upcoming.find((s) => s.day !== today) || upcoming[0];
  return { todays, doneToday, next };
}

function viewEmpty(tab) {
  return `
  <main class="screen with-nav">
    <h1 class="title">Aucune séance possible</h1>
    ${warningsList(state.program.warnings)}
    <p class="lead">Avec ce matériel et ces zones sensibles, aucun exercice ne convient aux muscles choisis. Ajoute du matériel ou d\u2019autres muscles.</p>
    <a class="btn" href="#/profil">Modifier mon profil</a>
  </main>
  ${tabbar(tab)}`;
}

function viewHome() {
  const p = state.program;
  if (!p.sessions.length) return viewEmpty('accueil');
  const wk = currentWeek();
  const { todays, doneToday, next } = sessionForToday();
  const done = sessionsThisWeek();
  const doneDays = new Set(done.map((l) => weekdayIndex(new Date(l.date + 'T12:00'))));
  const trainDays = new Set(p.sessions.map((s) => s.day));
  const today = weekdayIndex();
  const focus = todays && !doneToday ? todays : next;
  const isToday = focus === todays && !doneToday;
  const s = forWeek(focus, wk.week, p.rir);
  const name = state.profile.prenom ? `Salut ${esc(state.profile.prenom)}` : 'Salut';
  const streak = weekStreak();
  const later = [...p.sessions].filter((x) => x !== focus && ((x.day - today + 7) % 7) > 0).sort((a, b) => ((a.day - today + 7) % 7) - ((b.day - today + 7) % 7)).slice(0, 2);
  return `
  <main class="screen with-nav">
    <div class="topbar" style="justify-content:space-between">
      <div style="display:flex;flex-direction:column;gap:2px">
        <span class="small muted">Semaine ${wk.week} sur ${BLOCK_WEEKS} · bloc ${wk.block}</span>
        <h1 style="font-size:24px">${name}</h1>
      </div>
      ${streak ? `<span class="badge accent" style="height:34px;padding:0 12px;gap:6px">${icon.flame(16)} ${plural(streak, 'semaine')}</span>` : ''}
    </div>
    ${wk.deload ? '<div class="notice"><span><b>Semaine de récupération.</b> Moitié moins de séries, effort léger : c’est là que tu récupères et progresses.</span></div>' : ''}
    <div class="grid7 week" aria-label="Ta semaine">
      ${WEEKDAYS_SHORT.map((d, i) => {
        const cls = doneDays.has(i) ? 'done' : i === today ? 'today' : trainDays.has(i) ? 'train' : '';
        const label = `${WEEKDAYS[i]}${doneDays.has(i) ? ', séance faite' : trainDays.has(i) ? ', jour d’entraînement' : ''}`;
        return `<div class="d"><span aria-hidden="true">${d}</span><span class="b ${cls}" role="img" aria-label="${label}">${doneDays.has(i) ? icon.check(16) : ''}</span></div>`;
      }).join('')}
    </div>
    ${doneToday ? `<div class="notice ok"><span><b>Bien joué, séance faite aujourd’hui.</b> Récupère bien.</span></div>` : ''}
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span class="kicker" style="font-size:12px">${isToday ? 'Aujourd’hui' : `Prochaine séance · ${WEEKDAYS[focus.day]}`}</span>
        <span class="small muted">≈ ${focus.minutes} min</span>
      </div>
      <div>
        <h2 style="font-size:32px">${esc(focus.name)}</h2>
        <p class="small muted" style="margin-top:6px">${esc(muscleNames(focus.focus.filter((m) => m !== 'abdos' && m !== 'lombaires').slice(0, 4)))}</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;font-size:14px">
        ${s.exercises.slice(0, 3).map((e) => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${esc(EXERCISE[e.id].name)}</span><span class="muted" style="white-space:nowrap">${formatPresc(e)}</span></div>`).join('')}
        ${s.exercises.length > 3 ? `<span class="muted">+ ${plural(s.exercises.length - 3, 'exercice')}</span>` : ''}
      </div>
      <a class="btn" href="#/seance/${focus.id}">${icon.play(18)} ${isToday ? 'Démarrer la séance' : 'Voir la séance'}</a>
    </div>
    <div class="grid3">
      <div class="stat"><b>${done.length}/${p.sessions.length}</b><span>cette semaine</span></div>
      <div class="stat"><b>${streak}</b><span>sem. d’affilée</span></div>
      <div class="stat"><b>${state.log.length}</b><span>séances en tout</span></div>
    </div>
    ${later.length ? `<p class="group-title">À venir</p><div class="list">${later.map((x) => `
      <a class="row" href="#/seance/${x.id}">
        <span class="lbl"><b style="font-weight:600">${esc(x.name)}</b><br><span class="small muted">${WEEKDAYS[x.day]} · ${esc(muscleNames(x.focus.slice(0, 3)))}</span></span>
        ${icon.next(18)}
      </a>`).join('')}</div>` : ''}
  </main>
  ${tabbar('accueil')}`;
}

function viewProgram() {
  const p = state.program;
  if (!p.sessions.length) return viewEmpty('programme');
  const wk = currentWeek();
  const sorted = [...p.sessions].sort((a, b) => a.day - b.day);
  return `
  <main class="screen with-nav">
    <div class="topbar"><h1 style="font-size:26px">Mon programme</h1></div>
    <div class="card flat">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
        <b style="font-family:var(--head);font-size:20px">${esc(p.split)}</b>
        <span class="small muted">Bloc ${wk.block}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(${BLOCK_WEEKS},minmax(0,1fr));gap:4px" aria-label="Semaine ${wk.week} sur ${BLOCK_WEEKS}">
        ${Array.from({ length: BLOCK_WEEKS }, (_, i) => `<span style="height:6px;border-radius:3px;background:${i < wk.week ? 'var(--accent)' : 'var(--surface-2)'}"></span>`).join('')}
      </div>
      <p class="small muted">Semaine ${wk.week} sur ${BLOCK_WEEKS}. ${wk.deload ? 'Semaine de récupération : volume réduit.' : `La semaine ${BLOCK_WEEKS} sert à récupérer avant le bloc suivant.`}</p>
    </div>
    ${warningsList(p.warnings)}
    <div style="display:flex;flex-direction:column;gap:8px">
      ${sorted.map((s) => `
        <a class="card" href="#/seance/${s.id}" style="text-decoration:none;color:inherit;gap:6px">
          <div style="display:flex;justify-content:space-between;gap:8px">
            <span class="kicker" style="font-size:12px">${WEEKDAYS[s.day] || ''}</span>
            <span class="small muted">≈ ${s.minutes} min · ${plural(s.exercises.length, 'exercice')}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span><b style="font-family:var(--head);font-size:20px">${esc(s.name)}</b><br><span class="small muted">${esc(muscleNames(s.focus))}</span></span>
            ${icon.next(18)}
          </div>
        </a>`).join('')}
    </div>
    <p class="group-title">Pourquoi ce programme</p>
    ${reasonsList(p.reasons)}
  </main>
  ${tabbar('programme')}`;
}

function viewSession(id) {
  const base = sessionById(id);
  if (!base) return viewMissing();
  const wk = currentWeek();
  const s = forWeek(base, wk.week, state.program.rir);
  const doneToday = state.log.some((l) => l.date === todayISO() && l.session === id);
  return `
  <main class="screen">
    <div class="topbar">
      <a class="icon-btn" href="#/accueil" aria-label="Retour">${icon.back(20)}</a>
      <span class="grow"></span>
      <span class="badge">${icon.clock(14)}&nbsp;≈ ${base.minutes} min</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px">
      <p class="kicker">${WEEKDAYS[base.day] || ''} · semaine ${wk.week}</p>
      <h1 class="title">${esc(base.name)}</h1>
      <p class="small muted">${esc(muscleNames(base.focus))}</p>
    </div>
    ${s.deload ? '<div class="notice"><span><b>Semaine de récupération :</b> moitié moins de séries, charges habituelles mais sans forcer.</span></div>' : ''}
    <div class="card flat" style="gap:6px">
      <b>Effort : garde ${s.rir} répétition${s.rir > 1 ? 's' : ''} en réserve</b>
      <span class="small muted">Arrête chaque série quand tu sens qu’il te reste encore ${s.rir} répétition${s.rir > 1 ? 's' : ''} propre${s.rir > 1 ? 's' : ''}. Quand tu fais le haut de la fourchette sur toutes les séries, augmente la charge.</span>
    </div>
    <div class="card flat" style="gap:6px">
      <b>Échauffement · 8 min</b>
      <span class="small muted">5 min de cardio léger, quelques mouvements articulaires, puis 2 séries légères du premier exercice.</span>
    </div>
    ${s.exercises.map((e, i) => {
      const ex = EXERCISE[e.id];
      return `
      <article class="ex">
        <div class="ex-head">
          <span class="ex-num">${i + 1}</span>
          <div style="flex:1;display:flex;flex-direction:column;gap:6px">
            <span class="ex-name">${esc(ex.name)}</span>
            <div class="ex-meta">
              <span class="badge accent">${esc(MUSCLE[e.muscle].label)}</span>
              ${ex.s.slice(0, 2).map((m) => `<span class="badge">${esc(MUSCLE[m].label)}</span>`).join('')}
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
          <span class="presc">${formatPresc(e)}</span>
          <span class="small muted">repos ${e.rest >= 120 ? `${Math.floor(e.rest / 60)} min${e.rest % 60 ? ` ${e.rest % 60}` : ''}` : `${e.rest} s`}</span>
        </div>
        <ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <button class="btn sm soft" style="align-self:flex-start" data-act="swap-open" data-s="${id}" data-i="${i}">${icon.swap(16)} Remplacer</button>
      </article>`;
    }).join('')}
    <div class="footer">
      ${doneToday
        ? '<div class="notice ok"><span><b>Séance validée aujourd’hui.</b> Bravo !</span></div>'
        : `<button class="btn" data-act="done" data-s="${id}">${icon.check(18)} J’ai fait cette séance</button>`}
    </div>
  </main>`;
}

function viewProgress() {
  const log = [...state.log].sort((a, b) => b.date.localeCompare(a.date));
  const now = new Date();
  const month = log.filter((l) => l.date.startsWith(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)).length;
  const fmt = (iso) => new Date(iso + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `
  <main class="screen with-nav">
    <div class="topbar"><h1 style="font-size:26px">Progrès</h1></div>
    <div class="grid3">
      <div class="stat"><b>${state.log.length}</b><span>séances</span></div>
      <div class="stat"><b>${month}</b><span>ce mois-ci</span></div>
      <div class="stat"><b>${weekStreak()}</b><span>sem. d’affilée</span></div>
    </div>
    <div class="notice"><span>Les courbes de charges et tes records arriveront avec le mode séance guidé.</span></div>
    <p class="group-title">Historique</p>
    ${log.length ? `<div class="list">${log.slice(0, 30).map((l) => `
      <div class="row"><span class="lbl">${esc(l.name)}</span><span class="val">${esc(fmt(l.date))}</span></div>`).join('')}</div>`
      : '<p class="muted">Aucune séance validée pour l’instant. La première est la plus importante !</p>'}
  </main>
  ${tabbar('progres')}`;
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
      <h1 style="font-size:26px">Mon profil</h1>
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
      ${row('dispo', 'Jours et durée', `${[...p.jours].sort().map((d) => WEEKDAYS[d]).join(', ')} · ${p.duree} min`)}
      ${row('materiel', 'Matériel', gear)}
      <div class="row"><span class="lbl">Découpage</span><span class="val">${esc(state.program?.split || '—')}</span></div>
    </div>
    <p class="group-title">Santé</p>
    <div class="list">
      ${row('zones', 'Zones sensibles', zones)}
      ${row('sante', 'Questionnaire santé', p.sante.some((v) => v === true) ? 'Mode prudent' : 'RAS')}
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
      <h1 style="font-size:24px">Réglages</h1>
    </div>
    <p class="group-title">Couleur de l’app</p>
    <div class="card flat">
      <div class="grid4" style="grid-template-columns:repeat(7,minmax(0,1fr))" role="group" aria-label="Couleurs prédéfinies">
        ${ACCENTS.map((a) => `<button class="swatch" style="background:${a.color}" data-act="accent" data-val="${a.color}" aria-pressed="${a.color.toUpperCase() === current}" aria-label="${a.label}"></button>`).join('')}
      </div>
      <label class="row" style="padding:0;min-height:44px;border:0;cursor:pointer" for="f-accent">
        <span class="lbl">Couleur personnalisée</span>
        <input id="f-accent" type="color" value="${esc(state.settings.accent)}" data-accent-input style="width:52px;height:36px;border:0;background:none;padding:0;cursor:pointer">
      </label>
      ${custom ? '<span class="small muted">Couleur personnalisée active.</span>' : ''}
      <button class="btn" tabindex="-1" aria-hidden="true" style="pointer-events:none">Aperçu du bouton</button>
    </div>
    <p class="group-title">Mes données</p>
    <div class="list">
      <button class="row" data-act="export"><span class="lbl">Exporter une sauvegarde</span>${icon.download(18)}</button>
      <button class="row" data-act="import"><span class="lbl">Importer une sauvegarde</span>${icon.upload(18)}</button>
      <button class="row" data-act="reset-ask" style="color:#FFB4B6"><span class="lbl">Tout effacer</span>${icon.trash(18)}</button>
    </div>
    <input type="file" accept="application/json,.json" data-import-input hidden>
    <p class="group-title">À propos</p>
    <div class="card flat" style="gap:6px">
      <b>PushPull · version 1.0</b>
      <span class="small muted">100 % gratuit, sans compte, sans publicité. Tes données restent sur ton appareil.</span>
      <span class="small muted">PushPull donne des conseils d’entraînement généraux et ne remplace pas l’avis d’un médecin ou d’un coach diplômé.</span>
    </div>
  </main>`;
}

function viewMissing() {
  return `<main class="screen"><h1 class="title">Page introuvable</h1><a class="btn" href="#/accueil">Retour à l’accueil</a></main>`;
}

// ---------- Feuilles (sélecteurs par-dessus l'écran) ----------

function sheetHtml() {
  const sh = ui.sheet;
  if (!sh) return '';
  if (sh.type === 'swap') {
    const s = sessionById(sh.s);
    const item = s.exercises[sh.i];
    const alts = alternatives(state.profile, item, s);
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Remplacer l'exercice" data-stop>
        <h2 style="font-size:22px">Remplacer</h2>
        <p class="small muted">${esc(EXERCISE[item.id].name)} · même muscle, compatible avec ton matériel et tes zones sensibles.</p>
        ${alts.length ? `<div class="list">${alts.map((a) => `
          <button class="row" data-act="swap-pick" data-id="${a.id}">
            <span class="lbl">${esc(a.name)}<br><span class="small muted">${a.t === 'c' ? 'Polyarticulaire' : 'Isolation'}${a.eq.length ? ' · ' + a.eq.map((q) => q.split('|').map((g) => EQUIPMENT.find((x) => x.id === g)?.label.toLowerCase()).join(' ou ')).join(', ') : ' · sans matériel'}</span></span>
          </button>`).join('')}</div>` : '<p class="muted">Aucune alternative possible avec ton matériel.</p>'}
        <button class="btn soft" data-act="sheet-close">Annuler</button>
      </div>
    </div>`;
  }
  if (sh.type === 'confirm') {
    return `
    <div class="sheet-bg" data-act="sheet-close">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(sh.title)}" data-stop>
        <h2 style="font-size:22px">${esc(sh.title)}</h2>
        <p class="muted">${esc(sh.text)}</p>
        <button class="btn ${sh.danger ? 'danger' : ''}" data-act="${sh.act}">${esc(sh.ok)}</button>
        <button class="btn soft" data-act="sheet-close">Annuler</button>
      </div>
    </div>`;
  }
  return '';
}

function drawOverlay() {
  let layer = document.getElementById('overlay');
  if (!layer) { layer = document.createElement('div'); layer.id = 'overlay'; document.body.appendChild(layer); }
  layer.innerHTML = sheetHtml() + (ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : '');
}

// ---------- Navigation ----------

let lastRoute = null;

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  return { name: parts[0] || '', arg: parts[1] };
}

function render() {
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
    case 'profil': draft = null; html = viewProfile(); break;
    case 'reglages': html = viewSettings(); break;
    default: location.replace(ready ? '#/accueil' : '#/bienvenue'); return;
  }
  const key = location.hash;
  const sameScreen = key === lastRoute;
  const y = window.scrollY;
  app.innerHTML = html;
  window.scrollTo(0, sameScreen ? y : 0);
  if (!sameScreen) {
    const h1 = app.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }
  lastRoute = key;
  drawOverlay();
}

// ---------- Actions ----------

function refreshCta() {
  const r = route();
  const step = r.name === 'modifier' ? STEP[r.arg] : STEPS[(Number(r.arg) || 1) - 1];
  const cta = app.querySelector('[data-cta]');
  if (step && cta) cta.disabled = !step.valid(draft);
}

const actions = {
  start: () => { draft = null; go('#/questionnaire/1'); },
  pick: (el) => { draft[el.dataset.key] = el.dataset.val; render(); },
  'toggle-day': (el) => {
    const d = Number(el.dataset.val);
    draft.jours = draft.jours.includes(d) ? draft.jours.filter((x) => x !== d) : [...draft.jours, d].sort((a, b) => a - b);
    render();
  },
  'preset-eq': (el) => {
    const p = EQUIPMENT_PRESETS.find((x) => x.id === el.dataset.val);
    draft.presetMateriel = p.id;
    draft.materiel = [...p.items];
    render();
  },
  'toggle-eq': (el) => {
    const id = el.dataset.val;
    draft.materiel = draft.materiel.includes(id) ? draft.materiel.filter((x) => x !== id) : [...draft.materiel, id];
    draft.presetMateriel = null;
    render();
  },
  'muscle-mode': (el) => {
    const mode = el.dataset.val;
    if (mode === draft.musclesMode) return;
    // En passant à « Je choisis », on part de ce qui était actif.
    if (mode === 'pick') draft.muscles = Object.fromEntries(MUSCLES.map((m) => [m.id, muscleLevel(draft, m.id)]));
    else draft.muscles = Object.fromEntries(Object.entries(draft.muscles).filter(([, v]) => v === 2));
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
    state.startDate = state.startDate || todayISO();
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
  'swap-open': (el) => { ui.sheet = { type: 'swap', s: el.dataset.s, i: Number(el.dataset.i) }; drawOverlay(); },
  'swap-pick': (el) => {
    const s = sessionById(ui.sheet.s);
    const item = s.exercises[ui.sheet.i];
    s.exercises[ui.sheet.i] = swap(state.profile, item, el.dataset.id);
    ui.sheet = null;
    persist();
    render();
    toast('Exercice remplacé');
  },
  'sheet-close': () => { ui.sheet = null; drawOverlay(); },
  done: (el) => {
    const s = sessionById(el.dataset.s);
    state.log.push({ date: todayISO(), session: s.id, name: s.name });
    persist();
    go('#/accueil');
    toast('Séance validée. Bien joué !');
  },
  accent: (el) => setAccent(el.dataset.val),
  export: () => {
    const blob = new Blob([exportData(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pushpull-sauvegarde-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Sauvegarde exportée');
  },
  import: () => app.querySelector('[data-import-input]')?.click(),
  'reset-ask': () => { ui.sheet = { type: 'confirm', title: 'Tout effacer ?', text: 'Profil, programme et historique seront supprimés de cet appareil. Exporte une sauvegarde avant si tu veux les garder.', ok: 'Tout effacer', act: 'reset-confirm', danger: true }; drawOverlay(); },
  'reset-confirm': () => { state = reset(); draft = null; ui.sheet = null; applyAccent(state.settings.accent); go('#/bienvenue'); },
  'new-block-ask': () => { ui.sheet = { type: 'confirm', title: 'Recommencer un bloc ?', text: 'Le programme repart en semaine 1. Ton historique est conservé.', ok: 'Recommencer', act: 'new-block-confirm' }; drawOverlay(); },
  'new-block-confirm': () => { state.startDate = todayISO(); persist(); ui.sheet = null; drawOverlay(); toast('Nouveau bloc : semaine 1'); }
};

function setAccent(color) {
  if (!isHex(color)) return;
  state.settings.accent = applyAccent(color);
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

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.field && draft) {
    draft[el.dataset.field] = el.type === 'range' ? Number(el.value) : el.value.trim();
    if (el.dataset.field === 'duree') {
      const label = app.querySelector('[data-duree-label]');
      if (label) label.textContent = el.value;
    }
    refreshCta();
  }
  if (el.matches('[data-accent-input]')) {
    state.settings.accent = applyAccent(el.value);
  }
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.matches('[data-accent-input]')) setAccent(el.value);
  if (el.matches('[data-import-input]') && el.files?.[0]) {
    try {
      const data = parseImport(await el.files[0].text());
      state = { ...state, profile: { ...DEFAULT_PROFILE, ...data.profile }, program: data.program, startDate: data.startDate, settings: { ...state.settings, ...data.settings }, log: data.log || [], onboarded: true };
      if (!state.program) regenerate(); else persist();
      applyAccent(state.settings.accent);
      go('#/accueil');
      toast('Sauvegarde importée');
    } catch {
      toast('Ce fichier n’est pas une sauvegarde PushPull');
    }
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; drawOverlay(); }
});

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
