// Animations des exercices : chargées à la première ouverture, jouées seulement quand elles sont visibles.
let lib = null;
let raf = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const targets = () => [...document.querySelectorAll('[data-anim]')].filter((el) => !el.closest('details:not([open])'));

let last = 0;
function frame(ms) {
  // ~25 images par seconde suffisent : la miniature reste affichée toute la séance, on ménage la batterie.
  if (ms - last < 40 && last) { raf = requestAnimationFrame(frame); return; }
  last = ms;
  const els = targets();
  // Aller-retour de 2,6 s avec une courte pause à chaque bout. Mouvement réduit : position finale fixe.
  const p = (ms % 2600) / 2600, c = Math.min(1, Math.max(0, (1 - Math.abs(2 * p - 1)) * 1.3 - 0.15));
  const t = still.matches ? 1 : c * c * (3 - 2 * c);
  els.forEach((el) => { el.innerHTML = lib.exerciseSvg(el.dataset.anim, t, el.dataset.label); });
  raf = els.length && !still.matches ? requestAnimationFrame(frame) : 0;
}

export async function animate() {
  if (!targets().length) return;
  try { lib ||= await import('./anim.js'); } catch { return; } // hors ligne sans cache : le texte reste
  if (!raf) frame(performance.now());
}
