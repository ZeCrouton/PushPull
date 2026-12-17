// Disques disponibles : l'app ne propose que des charges qu'on peut vraiment monter sur la barre.
// Les disques vont par paires (un de chaque côté) ; on suppose en avoir assez de chaque taille.

export const PLATE_SIZES = [0.5, 1, 1.25, 2, 2.5, 5, 10, 15, 20, 25];

let plates = [];
let cache = new Map();

export function setPlates(list) {
  plates = Array.isArray(list) ? list.map(Number).filter((n) => n > 0).sort((a, b) => a - b) : [];
  cache = new Map();
}

export const hasPlates = () => plates.length > 0;

// Charges totales possibles pour une barre de poids `bar` : barre + 2 × somme de disques.
export function reachable(bar) {
  if (!plates.length) return [];
  if (cache.has(bar)) return cache.get(bar);
  const unit = 0.25;
  const max = Math.round(250 / unit);
  const ok = new Uint8Array(max + 1);
  ok[0] = 1;
  for (let s = 1; s <= max; s++) {
    for (const p of plates) {
      const k = s - Math.round(p / unit);
      if (k >= 0 && ok[k]) { ok[s] = 1; break; }
    }
  }
  const list = [];
  for (let s = 0; s <= max; s++) if (ok[s]) list.push(bar + 2 * s * unit);
  cache.set(bar, list);
  return list;
}

export function nearest(list, kg) {
  let best = list[0];
  for (const v of list) if (Math.abs(v - kg) < Math.abs(best - kg)) best = v;
  return best;
}

// Charge suivante (dir = 1) ou précédente (dir = -1) réalisable ; la même charge si rien d'autre n'existe.
export function stepOn(list, kg, dir) {
  if (dir > 0) return list.find((v) => v > kg + 1e-6) ?? list[list.length - 1];
  for (let i = list.length - 1; i >= 0; i--) if (list[i] < kg - 1e-6) return list[i];
  return list[0];
}
