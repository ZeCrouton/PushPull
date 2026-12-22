// Composants d'affichage de l'écran Progrès. Fonctions pures : elles reçoivent des données, rendent du HTML.

import { esc, icon, bodyMap } from './ui.js';
import { smoothWeights, cleanWeights, dayOf, liftedLike, delta } from './stats.js';

const fmtNum = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const fmtDate = (iso) => dayOf(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const tonnes = (kg) => (kg >= 1000 ? `${fmtNum(kg / 1000)} t` : `${Math.round(kg)} kg`);

// ---------- Graphique en courbe générique ----------
// points : [{ date, value, mark? }] · trend : [{ date, value }] (courbe lissée) · line : droite de tendance par régression.
export function chartSvg(points, { fmt = (v) => String(Math.round(v)), suffix = '', trend = null, time = false, line = false, label = '' } = {}) {
  const W = 340, H = 170, L = 38, R = 12, T = 14, B = 26;
  const all = [...points.map((p) => p.value), ...(trend || []).map((p) => p.value)];
  let lo = Math.min(...all), hi = Math.max(...all);
  if (hi - lo < 1) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.15;
  lo = Math.max(0, lo - pad); hi += pad;
  const t0 = dayOf(points[0].date).getTime(), t1 = dayOf(points[points.length - 1].date).getTime();
  const x = (p, i) => L + (points.length === 1 ? (W - L - R) / 2 : time && t1 > t0 ? ((dayOf(p.date).getTime() - t0) / (t1 - t0)) * (W - L - R) : (i * (W - L - R)) / (points.length - 1));
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const ticks = [lo, (lo + hi) / 2, hi];
  const path = (list) => list.map((p, i) => `${i ? 'L' : 'M'}${x(p, i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  let reg = '';
  if (line && points.length > 2) {
    const xs = points.map((p, i) => x(p, i)), ys = points.map((p) => p.value);
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
    const den = xs.reduce((a, v) => a + (v - mx) ** 2, 0);
    if (den) {
      const k = xs.reduce((a, v, i) => a + (v - mx) * (ys[i] - my), 0) / den;
      reg = `<line x1="${xs[0].toFixed(1)}" y1="${y(my + k * (xs[0] - mx)).toFixed(1)}" x2="${xs[xs.length - 1].toFixed(1)}" y2="${y(my + k * (xs[xs.length - 1] - mx)).toFixed(1)}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    }
  }
  const trendPath = trend && trend.length > 1 ? `<path d="${trend.map((p, i) => { const pt = points.findIndex((q) => q.date === p.date); return `${i ? 'L' : 'M'}${x(p, pt < 0 ? i : pt).toFixed(1)},${y(p.value).toFixed(1)}`; }).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : '';
  const dotFill = trend ? 'var(--muted)' : 'var(--accent)';
  return `
  <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="group" aria-label="${esc(label || `Évolution sur ${points.length} points`)}">
    ${ticks.map((t) => `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)" stroke-width="1"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end" font-size="10" fill="var(--muted)">${fmt(t)}</text>`).join('')}
    <text x="${L}" y="${H - 6}" font-size="10" fill="var(--muted)">${esc(fmtDate(points[0].date))}</text>
    ${points.length > 1 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="10" fill="var(--muted)">${esc(fmtDate(points[points.length - 1].date))}</text>` : ''}
    ${reg}
    ${trend ? '' : `<path d="${path(points)}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`}
    ${trendPath}
    ${points.map((p, i) => `
      ${p.mark ? `<circle cx="${x(p, i)}" cy="${y(p.value)}" r="8" fill="none" stroke="var(--accent)" stroke-width="2"/>` : ''}
      <circle cx="${x(p, i)}" cy="${y(p.value)}" r="${trend ? 3 : 4}" fill="${dotFill}" stroke="var(--surface)" stroke-width="2"/>
      <circle cx="${x(p, i)}" cy="${y(p.value)}" r="16" fill="transparent" style="cursor:pointer" data-act="readout" tabindex="0" role="button" aria-label="${esc(fmtDate(p.date))} : ${p.text ? esc(p.text) : fmt(p.value) + suffix}" data-text="${esc(fmtDate(p.date))} : ${p.text ? esc(p.text) : fmt(p.value) + suffix}${p.mark ? ' · record' : ''}"/>`).join('')}
  </svg>`;
}

// ---------- Poids de corps ----------

const STATUS_CLASS = { good: 'ok', fast: 'warn', slow: 'warn', wrong: 'warn', low: 'warn', drift: '', wait: '', none: '' };

export function weightSection({ weights, verdict, target, goalLabel, daysSince }) {
  const ws = cleanWeights(weights);
  const smooth = smoothWeights(ws);
  const last = ws[ws.length - 1];
  const stats = ws.length ? `
    <div class="grid3">
      <div class="stat"><b>${fmtNum(smooth[smooth.length - 1].value)}</b><span>kg · tendance</span></div>
      <div class="stat"><b>${last ? fmtNum(last.kg) : '–'}</b><span>kg · dernière pesée</span></div>
      <div class="stat"><b>${verdict.perWeek !== undefined ? `${verdict.perWeek > 0 ? '+' : ''}${fmtNum(verdict.perWeek, 2)}` : '–'}</b><span>kg / semaine</span></div>
    </div>` : '';
  const chart = ws.length > 1 ? `
    <div class="card flat">
      ${chartSvg(ws.map((w) => ({ date: w.date, value: w.kg })), { fmt: (v) => fmtNum(v, 1), suffix: ' kg', trend: smooth, time: true, label: `Poids de ${fmtNum(ws[0].kg)} à ${fmtNum(last.kg)} kg` })}
      <p class="small muted" data-readout aria-live="polite">Points : tes pesées. Trait épais : ta tendance, plus fiable qu’un chiffre isolé.</p>
    </div>` : '';
  const bar = target ? `
    <div class="card flat" style="gap:6px">
      <div style="display:flex;justify-content:space-between;gap:8px"><span class="small muted">Poids visé : ${fmtNum(target.goal)} kg</span><b>${target.pct} %</b></div>
      <div class="rest-track"><div style="width:${target.pct}%"></div></div>
      <span class="small muted">${target.left ? `Encore ${fmtNum(target.left)} kg à ${target.goal > target.now ? 'prendre' : 'perdre'}.` : 'Objectif atteint !'}</span>
    </div>` : '';
  const nudge = ws.length && daysSince >= 8 ? '<p class="small muted">Dernière pesée il y a plus d’une semaine. Pèse-toi quand tu peux, le matin à jeun si possible.</p>' : '';
  return `
  <p class="group-title">Poids de corps${goalLabel ? ` · ${esc(goalLabel)}` : ''}</p>
  ${stats}
  <div class="notice ${STATUS_CLASS[verdict.status] || ''}"><b>${esc(verdict.title)}</b><span>${esc(verdict.text)}</span></div>
  ${chart}${bar}${nudge}
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn sm" data-act="weight-add">+ Ajouter une pesée</button>
    ${ws.length ? `<button class="btn sm soft" data-act="weight-list">Voir les pesées</button>` : ''}
  </div>`;
}

// ---------- Muscles de la semaine ----------

export function bodySection(levels, neglected, labels) {
  return `
  <p class="group-title">Muscles de la semaine</p>
  <div class="card flat">
    ${bodyMap(levels)}
    <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap" class="small muted">
      <span><span class="dot-key" style="background:var(--line)"></span>pas encore</span>
      <span><span class="dot-key" style="background:var(--accent-mid)"></span>en cours</span>
      <span><span class="dot-key" style="background:var(--accent)"></span>objectif atteint</span>
    </div>
    ${!neglected ? '' : neglected.length ? `<p class="small muted">À travailler cette semaine : ${esc(neglected.map((m) => labels[m] || m).join(', '))}.</p>` : '<p class="small muted">Tout est couvert pour l’instant, bien joué.</p>'}
  </div>`;
}

// ---------- Calendrier ----------

export function calendarSection(grid, streak, links = {}) {
  const head = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  return `
  <p class="group-title">Calendrier</p>
  <div class="card flat">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
      <b style="text-transform:capitalize">${esc(grid.label)}</b>
      <span class="badge ${grid.done ? 'accent' : ''}">${grid.done} jour${grid.done > 1 ? 's' : ''} d’entraînement</span>
    </div>
    <div class="cal" role="group" aria-label="Séances du mois">
      ${head.map((h) => `<span class="cal-h">${h}</span>`).join('')}
      ${grid.cells.map((c) => {
        if (!c) return '<span></span>';
        const cls = `cal-d${c.count ? ' on' : ''}${c.today ? ' today' : ''}`;
        const inner = c.count ? icon.check(12) : c.day;
        return c.count && links[c.day] != null
          ? `<a class="${cls}" href="#/journal/${links[c.day]}" aria-label="${c.day} : voir la séance">${inner}</a>`
          : `<span class="${cls}">${inner}</span>`;
      }).join('')}
    </div>
    <p class="small muted">Touche un jour coché pour voir la séance.</p>
    <p class="small muted">${streak ? `${icon.flame(14)} ${streak} semaine${streak > 1 ? 's' : ''} d’affilée${streak >= 4 ? ' : continue comme ça !' : '.'}` : 'Une séance cette semaine relance ta série.'}</p>
  </div>`;
}

// ---------- Volume et comparaisons ----------

export function volumeSection(v) {
  const dv = delta(v.week.volume, v.week.prevVolume);
  const ds = delta(v.month.sessions, v.month.prevSessions);
  const chip = (d) => (d ? `<span class="badge ${d.dir > 0 ? 'accent' : ''}">${esc(d.text)}</span>` : '');
  return `
  <p class="group-title">Volume soulevé</p>
  <div class="grid3">
    <div class="stat"><b>${tonnes(v.week.volume)}</b><span>cette semaine</span>${chip(dv)}</div>
    <div class="stat"><b>${v.month.sessions}</b><span>séances ce mois-ci</span>${chip(ds)}</div>
    <div class="stat"><b>${tonnes(v.total)}</b><span>depuis le début</span></div>
  </div>
  <p class="small muted">${v.total >= 100 ? `Au total, ${liftedLike(v.total)}. ` : ''}Les comparaisons se font avec la même période de la semaine ou du mois précédent.</p>`;
}

// ---------- Records récents ----------

export function recordsSection(list, fmtKg) {
  if (!list.length) return '';
  return `
  <p class="group-title">Records récents</p>
  <div class="list">${list.slice(0, 5).map((r) => `
    <div class="row"><span class="lbl">${icon.star(12)} ${esc(r.name)}<br><span class="small muted">${esc(fmtDate(r.date))}</span></span>
      <span class="val">${r.loaded ? `+${fmtKg(Math.round((r.now - r.before) * 10) / 10)} kg` : `+${Math.round(r.now - r.before)}${r.unit === 'sec' ? ' s' : ' rép.'}`}</span></div>`).join('')}</div>`;
}

// ---------- Stagnation ----------

export function stagnationSection(list) {
  if (!list.length) return '';
  return `
  <p class="group-title">À relancer</p>
  <div class="notice warn">
    <b>${list.length > 1 ? 'Ces exercices stagnent' : 'Cet exercice stagne'}</b>
    ${list.map((s) => `<span>${esc(s.name)} : pas de record depuis ${s.sessions} séances (environ ${s.weeks} semaines).</span>`).join('')}
    <span>Essaie une semaine légère, vise le haut de la fourchette de répétitions avant d’augmenter, ou change de variante avec « Remplacer ». Le sommeil et les protéines comptent aussi.</span>
  </div>`;
}

// ---------- Objectifs personnels ----------

export function goalsSection(goals, progress, names, fmtKg) {
  return `
  <p class="group-title">Mes objectifs</p>
  ${goals.length ? `<div class="list">${goals.map((g, i) => {
    const p = progress[i];
    return `
    <div class="row" style="flex-direction:column;align-items:stretch;gap:6px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
        <span class="lbl" style="min-width:0">${esc(names[i])}<br><span class="small muted">${p.done ? 'Objectif atteint !' : `Meilleur : ${fmtKg(p.best)} kg · encore ${fmtKg(p.left)} kg`}</span></span>
        <span class="val" style="white-space:nowrap">${fmtKg(g.target)} kg</span>
        <button class="icon-btn" data-act="goal-del" data-i="${i}" aria-label="Supprimer cet objectif" style="width:40px;height:40px">${icon.trash(16)}</button>
      </div>
      <div class="rest-track"><div style="width:${p.pct}%"></div></div>
    </div>`;
  }).join('')}</div>` : '<p class="small muted">Fixe-toi une charge à atteindre sur un exercice. La barre avance à chaque séance.</p>'}
  <div><button class="btn sm soft" data-act="goal-add">+ Nouvel objectif</button></div>`;
}

// ---------- Badges ----------

export function badgesSection(badges) {
  const got = badges.filter((b) => b.got);
  const next = badges.filter((b) => !b.got).sort((a, b) => b.value / b.goal - a.value / a.goal).slice(0, 4);
  const tile = (b) => `
    <div class="bdg${b.got ? ' on' : ''}" title="${esc(b.desc)}">
      <span class="bdg-i">${b.got ? icon.star(16) : icon.bolt(16)}</span>
      <b>${esc(b.label)}</b>
      <span class="small muted">${b.got ? (b.date ? esc(fmtDate(b.date)) : 'Obtenu') : `${b.value}/${b.goal}`}</span>
    </div>`;
  return `
  <p class="group-title">Badges · ${got.length} sur ${badges.length}</p>
  <div class="bdg-grid">${got.map(tile).join('')}${next.map(tile).join('')}</div>`;
}
