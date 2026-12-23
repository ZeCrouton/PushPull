// Les 8 étapes du questionnaire, réutilisées telles quelles pour modifier le profil.

import { LEVELS, GOALS, EQUIPMENT, EQUIPMENT_GROUPS, EQUIPMENT_PRESETS, MULTI_BENCH, MUSCLES, ZONES, HEALTH_QUESTIONS, WEEKDAYS, BALANCE, MUSCLE } from './data.js';
import { esc, icon, bodyMap } from './ui.js';
import { GEAR_LIMITS } from './gear.js';
import { PLATE_SIZES } from './plates.js';
import { frequencyAdvice, recommendedDays, recommendedMinutes } from './coach.js';

const option = (key, o, current) => `
  <button class="option" data-act="pick" data-key="${key}" data-val="${o.id}" aria-pressed="${current === o.id}">
    <span class="tag">${esc(o.tag)}</span>
    <span class="txt"><b>${esc(o.label)}</b><span>${esc(o.desc)}</span></span>
    <span class="radio"></span>
  </button>`;

const num = (field, label, value, unit, min, max) => `
  <div class="field">
    <label for="f-${field}">${label}</label>
    <div class="unit-wrap">
      <input class="input" id="f-${field}" data-field="${field}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${esc(value)}" placeholder="—">
      <span class="unit">${unit}</span>
    </div>
  </div>`;

const capacity = (key, label, value, opts) => `
  <div class="field">
    <span class="small" style="font-weight:600">${label}</span>
    <div class="chips">${[['', 'Je ne sais pas'], ...opts].map(([v, l]) => `<button class="chip" data-act="pick" data-key="${key}" data-val="${v}" aria-pressed="${String(value ?? '') === v}">${l}</button>`).join('')}</div>
  </div>`;

const inRange = (v, a, b) => v !== '' && Number(v) >= a && Number(v) <= b;

export function muscleLevel(d, id) {
  const v = d.muscles?.[id] || 0;
  return d.musclesMode === 'all' ? Math.max(v, 1) : v;
}

export const STEPS = [
  {
    id: 'profil',
    kicker: 'Toi',
    title: 'Faisons connaissance',
    lead: 'L’âge aide à doser l’effort, le poids à proposer tes charges de départ et tes repères alimentaires.',
    valid: (d) => inRange(d.age, 14, 90) && inRange(d.taille, 120, 230) && inRange(d.poids, 30, 250),
    render: (d) => `
      <div class="field">
        <label for="f-prenom">Prénom <span class="muted">(facultatif)</span></label>
        <input class="input" id="f-prenom" data-field="prenom" type="text" autocomplete="given-name" maxlength="30" value="${esc(d.prenom)}">
      </div>
      <div class="grid3">
        ${num('age', 'Âge', d.age, 'ans', 14, 90)}
        ${num('taille', 'Taille', d.taille, 'cm', 120, 230)}
        ${num('poids', 'Poids', d.poids, 'kg', 30, 250)}
      </div>
      <div class="field">
        <span class="small muted" style="font-weight:600">Sexe <span class="muted">(facultatif)</span></span>
        <div class="chips">
          ${[['h', 'Homme'], ['f', 'Femme'], ['x', 'Je préfère ne pas dire']].map(([v, l]) => `<button class="chip" data-act="pick" data-key="sexe" data-val="${v}" aria-pressed="${d.sexe === v}">${l}</button>`).join('')}
        </div>
      </div>
      <p class="small muted">PushPull est prévu à partir de 14 ans.</p>`
  },
  {
    id: 'niveau',
    kicker: 'Ton niveau',
    title: 'Où en es-tu en musculation ?',
    lead: 'Le niveau fixe le volume de travail, la difficulté des exercices et la façon de progresser.',
    valid: (d) => !!d.niveau,
    render: (d) => `<div class="options">${LEVELS.map((l) => option('niveau', l, d.niveau)).join('')}</div>
      <div class="card flat" style="gap:12px">
        <b>Au poids du corps, d’affilée et proprement <span class="muted" style="font-weight:400">(facultatif)</span></b>
        <span class="small muted">Pour te proposer la bonne variante : tractions assistées, pompes mains surélevées… Tu pourras changer plus tard.</span>
        ${capacity('tractionsMax', 'Tractions', d.tractionsMax, [['0', 'Aucune'], ['1', '1 à 4'], ['5', '5 à 9'], ['10', '10 et +']])}
        ${capacity('pompesMax', 'Pompes', d.pompesMax, [['0', 'Moins de 8'], ['8', '8 à 19'], ['20', '20 et +']])}
        ${capacity('dipsMax', 'Dips', d.dipsMax, [['0', 'Moins de 5'], ['5', '5 à 9'], ['10', '10 et +']])}
      </div>`
  },
  {
    id: 'objectif',
    kicker: 'Ton objectif',
    title: 'Qu’est-ce que tu veux obtenir en priorité ?',
    lead: 'Programme, répétitions et temps de repos s’adaptent à ce choix.',
    valid: (d) => !!d.objectif,
    render: (d) => `<div class="options">${GOALS.map((g) => option('objectif', g, d.objectif)).join('')}</div>`
  },
  {
    id: 'dispo',
    kicker: 'Ton temps',
    title: 'Quand peux-tu t’entraîner ?',
    lead: 'Choisis tes jours. Garde au moins un jour de repos dans la semaine.',
    valid: (d) => d.jours.length >= 1 && d.jours.length <= 6,
    render: (d) => {
      const f = frequencyAdvice(d);
      const r = recommendedDays(d);
      const [m1, m2] = recommendedMinutes(d);
      return `
      <div class="notice ${f.status === 'ok' ? 'ok' : f.status === 'none' ? '' : 'warn'}" style="gap:6px">
        <span><b>Conseillé pour toi : ${f.label}</b>, de ${m1} à ${m2} min.</span>
        ${f.text ? `<span>${esc(f.text)}</span>` : ''}
        ${d.jours.length !== r.ideal ? `<button class="btn sm light" style="align-self:flex-start" data-act="apply-reco">Choisir ${r.ideal} jours bien répartis</button>` : ''}
      </div>
      <div class="grid7" role="group" aria-label="Jours d'entraînement">
        ${WEEKDAYS.map((w, i) => `<button class="day" data-act="toggle-day" data-val="${i}" aria-pressed="${d.jours.includes(i)}" aria-label="${w}">${w.slice(0, 2)}</button>`).join('')}
      </div>
      <p class="small ${d.jours.length > 6 ? '' : 'muted'}" data-days-info>${d.jours.length > 6 ? 'Maximum 6 jours : ton corps progresse pendant le repos.' : `${d.jours.length} séance${d.jours.length > 1 ? 's' : ''} par semaine`}</p>
      <div class="card flat">
        <label for="f-duree" class="small muted" style="font-weight:600">Durée d’une séance</label>
        <div class="range-value"><span data-duree-label>${d.duree}</span> min</div>
        <input id="f-duree" data-field="duree" type="range" min="30" max="120" step="5" value="${d.duree}">
        <div class="small muted" style="display:flex;justify-content:space-between"><span>30 min</span><span>2 h</span></div>
      </div>`;
    }
  },
  {
    id: 'materiel',
    kicker: 'Ton matériel',
    title: 'Avec quoi tu t’entraînes ?',
    lead: 'Choisis un point de départ, puis ajuste le détail. Aucun exercice ne te demandera un matériel que tu n’as pas.',
    valid: () => true,
    render: (d) => {
      // Le banc multifonction n'a de sens que pour un équipement à la maison.
      const benchOk = ['home', 'halt'].includes(d.presetMateriel);
      const hideModules = benchOk && d.bancMulti;
      const toggle = (e) => `
        <button class="toggle" data-act="toggle-eq" data-val="${e.id}" aria-pressed="${d.materiel.includes(e.id)}">
          <span><b>${e.label}</b>${e.sub ? `<span>${e.sub}</span>` : ''}</span>
          <span class="check">${d.materiel.includes(e.id) ? icon.check(14) : ''}</span>
        </button>`;
      const plateBlock = `
        <div style="border-left:3px solid var(--accent);padding-left:12px;display:flex;flex-direction:column;gap:8px">
          <p class="small muted">Disques que tu as (en kg) · l’app ne proposera que des charges réalisables avec</p>
          <div class="chips">${PLATE_SIZES.map((v) => `<button class="chip" data-act="toggle-plate" data-val="${v}" aria-pressed="${(d.disques || []).includes(v)}">${String(v).replace('.', ',')}</button>`).join('')}</div>
          <p class="small muted">Facultatif. Les disques vont par paires, un de chaque côté.</p>
        </div>`;
      const stackField = (id, field, label, max) => (d.materiel.includes(id) ? num(field, label, d[field], 'kg', 5, max) : '');
      const moduleMax = [stackField('poulie', 'poulieMax', 'Poulie : charge max', 300), stackField('leg_ext_curl', 'legMax', 'Leg ext. / curl : charge max', 300), stackField('butterfly', 'butterflyMax', 'Butterfly : charge max', 300)].join('');
      // Ce que chaque matériel permet vraiment : évite de proposer un exercice infaisable sur ce modèle.
      const limits = (ids) => ids.filter((id) => GEAR_LIMITS[id] && d.materiel.includes(id)).map((id) => {
        const l = GEAR_LIMITS[id];
        return `
        <div class="field">
          <span class="small" style="font-weight:600">${l.ask}</span>
          <div class="chips">${l.options.map(([v, t]) => `<button class="chip" data-act="pick" data-key="${l.field}" data-val="${v}" aria-pressed="${(d[l.field] || '') === v}">${t}</button>`).join('')}</div>
          ${id === 'poulie' && d.poulieType && !d.materiel.includes('elastiques') ? '<p class="small muted">Si tu as des élastiques, coche-les : ils remplacent très bien les autres exercices à la poulie.</p>' : ''}
        </div>`;
      }).join('');
      return `
      <p class="small muted" style="font-weight:600">Point de départ</p>
      <div class="chips">
        ${EQUIPMENT_PRESETS.map((p) => `<button class="chip" data-act="preset-eq" data-val="${p.id}" aria-pressed="${d.presetMateriel === p.id}">${p.label}</button>`).join('')}
      </div>
      ${benchOk ? `
      <button class="toggle" data-act="multi-bench" aria-pressed="${!!d.bancMulti}" style="min-height:64px">
        <span style="display:flex;align-items:center;gap:12px">
          <svg width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;color:var(--accent-text)"><path d="M6 30h22M12 30l4-10h12M28 20v10M30 6v26M24 8h12M8 26h4"/></svg>
          <span><b style="font-size:0.9375rem">Banc multifonction</b><span>Banc avec modules (poulie, leg curl, butterfly…)</span></span>
        </span>
        <span class="check">${d.bancMulti ? icon.check(14) : ''}</span>
      </button>
      ${d.bancMulti ? `
      <div style="border-left:3px solid var(--accent);padding-left:12px;display:flex;flex-direction:column;gap:8px">
        <p class="small muted">Modules de ton banc · décoche ceux qu’il n’a pas</p>
        <div class="grid2">${MULTI_BENCH.map((id) => toggle(EQUIPMENT.find((e) => e.id === id))).join('')}</div>
        ${limits(MULTI_BENCH)}
        ${moduleMax ? `<div class="grid2">${moduleMax}</div><p class="small muted" style="margin-top:-6px">Facultatif : la pile la plus lourde de chaque module. L’app ne proposera jamais plus.</p>` : ''}
        ${plateBlock}
      </div>` : ''}` : ''}
      <p class="small muted" style="font-weight:600">Détail · touche pour activer ou retirer</p>
      ${EQUIPMENT_GROUPS.map((g) => `
        <p class="group-title" style="margin:6px 0 -6px 4px">${g.label}</p>
        <div class="grid2">
          ${EQUIPMENT.filter((e) => e.g === g.id && !(hideModules && MULTI_BENCH.includes(e.id))).map(toggle).join('')}
        </div>
        ${limits(EQUIPMENT.filter((e) => e.g === g.id && !(hideModules && MULTI_BENCH.includes(e.id))).map((e) => e.id))}
        ${g.id === 'machines' && (hideModules ? ['machines', 'presse'] : ['poulie', 'machines', 'presse', 'leg_ext_curl', 'butterfly']).some((id) => d.materiel.includes(id)) ? `
        <div class="grid2">
          ${hideModules ? '' : moduleMax}
          ${stackField('machines', 'machinesMax', 'Machines guidées : charge max', 400)}
          ${stackField('presse', 'presseMax', 'Presse : charge max', 1000)}
        </div>
        <p class="small muted" style="margin-top:-6px">Facultatif : la pile ou les plaques les plus lourdes. L’app ne proposera jamais plus.</p>` : ''}
        ${g.id === 'libres' && !hideModules && ['barre', 'barre_ez', 'trap_bar', 'smith', 'landmine'].some((id) => d.materiel.includes(id)) ? plateBlock : ''}
        ${g.id === 'libres' && (d.materiel.includes('halteres') || d.materiel.includes('kettlebell')) ? `
        <div class="grid2">
          ${d.materiel.includes('halteres') ? num('halteresMax', 'Haltères : charge max', d.halteresMax, 'kg', 1, 100) : ''}
          ${d.materiel.includes('kettlebell') ? num('kettlebellMax', 'Kettlebell la plus lourde', d.kettlebellMax, 'kg', 2, 100) : ''}
        </div>
        <p class="small muted" style="margin-top:-6px">Facultatif : l’app ne proposera jamais plus lourd.</p>` : ''}`).join('')}
      <p class="small muted">${d.materiel.length ? `${d.materiel.length} équipement${d.materiel.length > 1 ? 's' : ''} sélectionné${d.materiel.length > 1 ? 's' : ''}` : 'Aucun matériel : programme au poids du corps.'}</p>`;
    }
  },
  {
    id: 'muscles',
    kicker: 'Tes cibles',
    title: 'Quels muscles veux-tu travailler ?',
    lead: '',
    valid: (d) => d.musclesMode === 'all' || MUSCLES.some((m) => (d.muscles?.[m.id] || 0) > 0),
    render: (d, ui) => {
      const all = d.musclesMode === 'all';
      const levels = Object.fromEntries(MUSCLES.map((m) => [m.id, muscleLevel(d, m.id)]));
      const warn = all ? [] : BALANCE.filter(([a, b]) => levels[a] > 0 && levels[b] === 0 && !ui.dismissed.has(a + b));
      return `
      <div class="segmented" role="group" aria-label="Portée du programme">
        <button data-act="muscle-mode" data-val="all" aria-pressed="${all}">Tout le corps</button>
        <button data-act="muscle-mode" data-val="pick" aria-pressed="${!all}">Je choisis</button>
      </div>
      ${bodyMap(levels)}
      ${!all && MUSCLES.some((m) => levels[m.id] > 0) ? '<button class="btn sm soft" style="align-self:flex-start" data-act="muscle-clear">Tout désélectionner</button>' : ''}
      <p class="small muted">${all ? 'Programme équilibré. Touche un muscle pour le rendre prioritaire (étoile).' : (MUSCLES.some((m) => levels[m.id] > 0) ? '1 tap : travaillé · 2 taps : prioritaire · 3 taps : retiré' : 'Touche les muscles à travailler. Les autres ne seront pas entraînés.')}</p>
      <div class="grid3">
        ${MUSCLES.map((m) => {
          const v = levels[m.id];
          return `<button class="muscle-chip l${v}" data-act="muscle-tap" data-val="${m.id}" aria-pressed="${v > 0}" aria-label="${m.label}${v === 2 ? ', prioritaire' : v === 1 ? ', travaillé' : ', non travaillé'}">${v === 2 ? icon.star(12) : ''}${m.label}</button>`;
        }).join('')}
      </div>
      ${warn.map(([a, b, text]) => `
        <div class="notice">
          <span>${esc(text)} On ajoute ${esc(MUSCLE[b].label.toLowerCase())} pour l’équilibre ?</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn sm light" data-act="balance-add" data-val="${b}">Ajouter ${esc(MUSCLE[b].label.toLowerCase())}</button>
            <button class="btn sm soft" data-act="balance-dismiss" data-val="${a + b}">Non, c’est mon choix</button>
          </div>
        </div>`).join('')}`;
    }
  },
  {
    id: 'zones',
    kicker: 'Tes zones sensibles',
    title: 'Une zone à ménager ?',
    lead: 'Les exercices qui la sollicitent trop seront remplacés par des alternatives plus douces.',
    valid: () => true,
    render: (d) => `
      <div class="chips">
        <button class="chip" data-act="zone-none" aria-pressed="${!d.zones.length}">Aucune</button>
        ${ZONES.map((z) => `<button class="chip" data-act="toggle-zone" data-val="${z.id}" aria-pressed="${d.zones.includes(z.id)}">${z.label}</button>`).join('')}
      </div>
      <div class="notice warn"><span>Douleur vive, récente ou inexpliquée ? Fais-la examiner avant de t’entraîner. PushPull ne remplace pas un avis médical.</span></div>`
  },
  {
    id: 'sante',
    kicker: 'Ta santé',
    title: 'Quelques questions de sécurité',
    lead: 'Inspirées du questionnaire PAR-Q+. Un « oui » passe en mode prudent ; un « oui » seulement sur les os, articulations ou muscles donne une prudence articulaire.',
    valid: (d) => d.sante.every((v) => v === true || v === false),
    render: (d) => `
      ${HEALTH_QUESTIONS.map((q, i) => `
        <div class="card flat" style="gap:10px">
          <p style="font-size:0.9375rem">${esc(q)}</p>
          <div class="segmented" role="group" aria-label="Réponse">
            <button data-act="health" data-i="${i}" data-val="0" aria-pressed="${d.sante[i] === false}">Non</button>
            <button data-act="health" data-i="${i}" data-val="1" aria-pressed="${d.sante[i] === true}">Oui</button>
          </div>
        </div>`).join('')}
      ${d.sante.some((v) => v === true) ? '<div class="notice warn"><span><b>Demande l’avis d’un médecin avant de commencer.</b> En attendant, ton programme sera en mode prudent : exercices simples, effort modéré.</span></div>' : ''}`
  }
];

export const STEP = Object.fromEntries(STEPS.map((s) => [s.id, s]));
