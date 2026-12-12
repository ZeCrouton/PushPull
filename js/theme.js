// Couleur d'accent réglable : calcule les variantes lisibles (texte, fond doux, encre sur l'accent).

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
};
const rgbToHex = (rgb) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');
const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);

export function isHex(v) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v || '');
}

export function applyAccent(hex, light = false) {
  const color = isHex(hex) ? hex : '#E3171B';
  const rgb = hexToRgb(color);
  // Fond le moins favorable du style pour le texte coloré (crème en BD, cartes en sombre).
  const surface = hexToRgb(light ? '#FFF7D6' : '#1C1F24');
  // Texte posé sur la couleur : noir ou blanc selon le meilleur contraste.
  const white = [255, 255, 255];
  let ink = contrast(rgb, white) >= contrast(rgb, [17, 17, 17]) ? '#FFFFFF' : '#111111';
  // Ni l'un ni l'autre n'atteint 4,5:1 : on fonce un peu le fond et on écrit en blanc.
  let fill = rgb;
  if (contrast(rgb, hexToRgb(ink)) < 4.5) {
    ink = '#FFFFFF';
    for (let t = 0.02; t <= 1 && contrast(fill, white) < 4.5; t += 0.02) fill = mix(rgb, [0, 0, 0], t);
  }
  // Variante texte lisible sur le fond du style (au moins 4,5:1) : éclaircie sur fond sombre, assombrie sur fond clair.
  let text = rgb;
  const toward = light ? [0, 0, 0] : [255, 255, 255];
  // Il doit aussi rester lisible sur son fond teinté (étiquettes).
  const tinted = mix(surface, rgb, 0.14);
  for (let t = 0; t <= 1 && Math.min(contrast(text, surface), contrast(text, tinted)) < 4.6; t += 0.05) text = mix(rgb, toward, t);
  const root = document.documentElement.style;
  root.setProperty('--accent', rgbToHex(fill));
  root.setProperty('--accent-ink', ink);
  root.setProperty('--accent-soft', `rgba(${rgb.join(',')}, 0.14)`);
  root.setProperty('--accent-mid', `rgba(${rgb.join(',')}, 0.5)`);
  root.setProperty('--accent-text', rgbToHex(text));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#0F1012');
  return color;
}

// Couleurs des muscles sur la silhouette : 0 = non travaillé, 1 = travaillé, 2 = prioritaire.
export function muscleFill(level) {
  return ['var(--line)', 'var(--accent-mid)', 'var(--accent)'][level] || 'var(--line)';
}

// Styles d'interface disponibles. « original » est le style par défaut.
export const STYLES = [
  { id: 'original', label: 'Original', desc: 'Sobre et sombre, le design de base', accent: '#E3171B', light: false },
  { id: 'bd', label: 'Bande dessinée', desc: 'Cases, bulles et onomatopées. Le coach te parle.', accent: '#E8262B', light: true },
  { id: 'boxe', label: 'Ring de boxe', desc: 'Chaque séance est un combat, chaque exercice un round.', accent: '#D11F2B', light: false }
];

export function applyStyle(id) {
  const style = STYLES.find((s) => s.id === id) || STYLES[0];
  document.documentElement.dataset.style = style.id;
  return style;
}
