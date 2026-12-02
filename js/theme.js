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

export function applyAccent(hex) {
  const color = isHex(hex) ? hex : '#E3171B';
  const rgb = hexToRgb(color);
  const surface = hexToRgb('#1A1C20');
  // Texte posé sur la couleur : noir ou blanc selon le meilleur contraste.
  const ink = contrast(rgb, [255, 255, 255]) >= contrast(rgb, [17, 17, 17]) ? '#FFFFFF' : '#111111';
  // Variante texte lisible sur fond sombre (au moins 4,5:1).
  let text = rgb;
  for (let t = 0; t <= 1 && contrast(text, surface) < 4.5; t += 0.05) text = mix(rgb, [255, 255, 255], t);
  const root = document.documentElement.style;
  root.setProperty('--accent', color);
  root.setProperty('--accent-ink', ink);
  root.setProperty('--accent-soft', `rgba(${rgb.join(',')}, 0.14)`);
  root.setProperty('--accent-mid', `rgba(${rgb.join(',')}, 0.5)`);
  root.setProperty('--accent-text', rgbToHex(text));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', '#0F1012');
  return color;
}

// Couleurs des muscles sur la silhouette : 0 = non travaillé, 1 = travaillé, 2 = prioritaire.
export function muscleFill(level) {
  return ['#2E3138', 'var(--accent-mid)', 'var(--accent)'][level] || '#2E3138';
}
