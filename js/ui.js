// Petits utilitaires d'affichage : échappement, icônes, silhouette musculaire.

import { muscleFill } from './theme.js';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const svg = (d, size = 20, extra = '') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const icon = {
  back: (s) => svg('<path d="M15 18l-6-6 6-6"/>', s),
  next: (s) => svg('<path d="M9 6l6 6-6 6"/>', s),
  arrow: (s) => svg('<path d="M5 12h14M13 6l6 6-6 6"/>', s),
  check: (s) => svg('<path d="M5 12l5 5 9-10"/>', s, 'stroke-width="3"'),
  close: (s) => svg('<path d="M6 6l12 12M18 6L6 18"/>', s),
  home: (s) => svg('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', s),
  calendar: (s) => svg('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', s),
  chart: (s) => svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', s),
  user: (s) => svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', s),
  gear: (s) => svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', s),
  swap: (s) => svg('<path d="M17 3l4 4-4 4M21 7H7M7 21l-4-4 4-4M3 17h14"/>', s),
  play: (s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>`,
  flame: (s) => svg('<path d="M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/>', s),
  clock: (s) => svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', s),
  refresh: (s) => svg('<path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/>', s),
  edit: (s) => svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>', s),
  shield: (s) => svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', s),
  bolt: (s) => svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', s),
  download: (s) => svg('<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>', s),
  upload: (s) => svg('<path d="M12 20V8M6 14l6-6 6 6M4 4h16"/>', s),
  trash: (s) => svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', s),
  star: (s) => `<svg width="${s || 12}" height="${s || 12}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.3 4.6 1.7 7.3L12 17.8 5.6 21.5l1.7-7.3L2 9.6 9 9z"/></svg>`
};

// Silhouettes face / dos ; chaque zone prend la couleur du niveau du muscle.
export function bodyMap(levels) {
  const c = (id) => muscleFill(levels[id] || 0);
  const base = 'var(--line)';
  return `
  <div class="bodymap">
    <svg role="img" aria-label="Silhouette de face" viewBox="0 0 100 126">
      <g fill="${base}"><circle cx="50" cy="12" r="8"/><path d="M34 26Q50 22 66 26L64 70Q50 74 36 70Z"/></g>
      <g fill="${c('epaules')}"><circle cx="32" cy="30" r="6"/><circle cx="68" cy="30" r="6"/></g>
      <g fill="${c('pecs')}"><path d="M37 32Q49 29 49 34V46Q42 48 37 44Z"/><path d="M63 32Q51 29 51 34V46Q58 48 63 44Z"/></g>
      <g fill="${c('abdos')}"><rect x="43" y="49" width="14" height="20" rx="3"/></g>
      <g fill="${c('biceps')}"><rect x="24" y="34" width="8" height="24" rx="4"/><rect x="68" y="34" width="8" height="24" rx="4"/></g>
      <g fill="${c('avantbras')}"><rect x="22" y="58" width="7" height="22" rx="3.5"/><rect x="71" y="58" width="7" height="22" rx="3.5"/></g>
      <g fill="${c('quadris')}"><rect x="38" y="72" width="11" height="30" rx="5"/><rect x="51" y="72" width="11" height="30" rx="5"/></g>
      <g fill="${base}"><rect x="39" y="104" width="9" height="20" rx="4"/><rect x="52" y="104" width="9" height="20" rx="4"/></g>
    </svg>
    <svg role="img" aria-label="Silhouette de dos" viewBox="0 0 100 126">
      <g fill="${base}"><circle cx="50" cy="12" r="8"/><circle cx="32" cy="30" r="6"/><circle cx="68" cy="30" r="6"/><rect x="22" y="58" width="7" height="22" rx="3.5"/><rect x="71" y="58" width="7" height="22" rx="3.5"/></g>
      <g fill="${c('dos')}"><path d="M34 26Q50 22 66 26L62 56Q50 60 38 56Z"/></g>
      <g fill="${c('lombaires')}"><path d="M38 58Q50 62 62 58L64 70Q50 74 36 70Z"/></g>
      <g fill="${c('triceps')}"><rect x="24" y="34" width="8" height="24" rx="4"/><rect x="68" y="34" width="8" height="24" rx="4"/></g>
      <g fill="${c('fessiers')}"><rect x="38" y="72" width="24" height="12" rx="5"/></g>
      <g fill="${c('ischios')}"><rect x="38" y="85" width="11" height="18" rx="5"/><rect x="51" y="85" width="11" height="18" rx="5"/></g>
      <g fill="${c('mollets')}"><rect x="39" y="104" width="9" height="20" rx="4"/><rect x="52" y="104" width="9" height="20" rx="4"/></g>
    </svg>
  </div>`;
}

export function plural(n, word, pluralWord) {
  return `${n} ${n > 1 ? (pluralWord || word + 's') : word}`;
}

export function formatPresc(e) {
  const range = e.min === e.max ? `${e.min}` : `${e.min}–${e.max}`;
  return `${e.sets} × ${range}${e.unit === 'sec' ? ' s' : ''}`;
}

// Coach du style Bande dessinée (personnage original), avec sa bulle.
export function coach(text, mood = 'smile') {
  const mouth = mood === 'wow' ? '<path d="M28 47 Q39 60 50 47 Z" fill="#111"/>' : '<path d="M30 49 Q39 56 48 49" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>';
  const eyes = mood === 'wow' ? '<path d="M27 38 Q31 34 35 38 M43 38 Q47 34 51 38" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>' : '<circle cx="31" cy="38" r="3" fill="#111"/><circle cx="47" cy="38" r="3" fill="#111"/>';
  return `
  <div class="coach">
    <svg width="64" height="72" viewBox="0 0 78 88" role="img" aria-label="Le coach">
      <rect x="14" y="62" width="50" height="26" rx="10" fill="#E8262B" stroke="#111" stroke-width="3"/>
      <circle cx="39" cy="38" r="24" fill="#FFD9B8" stroke="#111" stroke-width="3"/>
      <path d="M14 30 Q39 4 64 30 Z" fill="#1E5BD8" stroke="#111" stroke-width="3"/>
      <rect x="52" y="26" width="20" height="6" rx="3" fill="#1E5BD8" stroke="#111" stroke-width="3"/>
      ${eyes}${mouth}
    </svg>
    <div class="bubble">${esc(text)}</div>
  </div>`;
}
