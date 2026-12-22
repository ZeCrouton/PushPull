// Animations des exercices. Fichier fabriqué par PushPull-animations/build.py : ne pas modifier à la main.
const ALL = {};

// ===== pectoraux =====
(() => {

const SKIN = '#E4E4E8', FAR = '#767983', SHIRT = '#B9BBC3', SHORTS = '#4A4E59', SHOE = '#F4F4F5',
  RED = '#E3171B', BG = '#1A1C20', PAD = '#565A66', FRAME = '#3F424A', METAL = '#A1A1AA', BAND = '#8FB4FF';
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function joint(a, b, l, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * side;
  return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h];
}
const dot = (p, r, fill, more = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${more}/>`;
const line = (pts, color, w) => `<polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function limb(a, ra, b, rb, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb)) return dot(a, ra, fill) + dot(b, rb, fill);
  const base = Math.atan2(dy, dx), off = Math.acos((ra - rb) / d);
  const pt = (p, r, s) => [p[0] + r * Math.cos(base + s * off), p[1] + r * Math.sin(base + s * off)].join();
  return dot(a, ra, fill) + dot(b, rb, fill) + `<polygon points="${pt(a, ra, 1)} ${pt(b, rb, 1)} ${pt(b, rb, -1)} ${pt(a, ra, -1)}" fill="${fill}"/>`;
}
const floor = (x = 120, r = 95) => `<ellipse cx="${x}" cy="196" rx="${r}" ry="4" fill="#101113"/>`;

/* ---------- Accessoires ---------- */
const barbell = (p) => dot(p, 18, '#23252B', `fill-opacity=".45" stroke="${METAL}" stroke-width="3.5"`) + dot(p, 10, 'none', 'stroke="#71717A" stroke-width="1.5"') + dot(p, 3.5, SHOE);
const dumbbell = (p) => dot(p, 9.5, PAD, `stroke="${METAL}" stroke-width="2.5"`) + dot(p, 3, SHOE);
const handle = (p) => dot(p, 4.5, METAL);
// Papillon à ressort : deux boucles en mousse autour d'une charnière (le ressort ne résiste qu'à la fermeture).
function wing(h, tip) {
  const u = unit(h, tip), p = [u[1], -u[0]], l = dist(h, tip), pt = (d, s) => add(add(h, u, d), p, s).join(' ');
  const path = (c, w) => `<path d="M${pt(7, 2.5)}L${pt(l - 6, 6.5)}Q${pt(l + 5, 0)} ${pt(l - 6, -6.5)}L${pt(7, -2.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return line([h, add(h, u, 9)], METAL, 2.5) + path(BG, 7) + path(PAD, 4.5);
}
const papillon = (h, a, b) => wing(h, a) + wing(h, b) + dot(h, 4.5, METAL);
// Disque de glisse posé au sol, sous le pied.
const slider = (x) => `<ellipse cx="${x}" cy="195" rx="13" ry="4" fill="${PAD}" stroke="${METAL}" stroke-width="2"/>`;
// Ressort d'extenseur : zigzag entre deux poignées.
function spring(a, b) {
  const u = unit(a, b), p = [u[1], -u[0]], n = 18, at = (i) => add(mix(a, b, i / n), p, i < 2 || i > n - 2 ? 0 : i % 2 ? 4 : -4);
  return line(Array.from({ length: n + 1 }, (_, i) => at(i)), METAL, 2);
}
// Barre à ressort : deux poignées, un ressort au milieu ; bow > 0 la plie vers le bas.
function flexBar(a, b, bow) {
  const d = `M${a.join(' ')}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 2 * bow} ${b.join(' ')}`;
  const path = (c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return path(BG, 8) + path(METAL, 5) + path(SHOE, 8, 'pathLength="10" stroke-dasharray="0 3.4 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 9"')
    + [[a, b], [b, a]].map(([p, q]) => line([p, add(p, unit(p, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bow]), 9)], PAD, 9)).join('');
}
// Bosu : demi-ballon posé au sol, sommet vers y = 177.
const bosu = (x, r = 36) => `<path d="M${x - r} 193C${x - r} 172 ${x + r} 172 ${x + r} 193Z" fill="#6B7080"/><rect x="${x - r - 2}" y="191" width="${2 * r + 4}" height="5" rx="2" fill="${METAL}"/>`;
// Petit ballon souple (pilates).
const softBall = (p, r = 13) => dot(p, r, '#6B7080', `stroke="${METAL}" stroke-width="2.5"`);
// Lest de cheville : manchon juste au-dessus du pied.
const lest = (ankle, knee) => { const a = mix(ankle, knee, .08), b = mix(ankle, knee, .24); return line([a, b], METAL, 14) + line([a, b], PAD, 10); };

/* ---------- Bonhomme de côté ---------- */
// n = côté « ventre » (1 ou -1) : sert aux pectoraux, au visage et aux cheveux.
const LOG = []; // longueurs des bras, pour l'auto-contrôle
function arm(sh, elbow, hand, far) {
  const upper = far ? FAR : SKIN;
  const z = Math.sqrt(Math.max(0, 29 ** 2 - dist(sh, elbow) ** 2)); // coude vers nous : raccourci, donc grossi
  const re = 5.4 + (far ? 0 : z * .15);
  return (far ? '' : limb(sh, 8.6, elbow, re + 1.4, BG) + limb(elbow, re + 1.4, hand, 5.2, BG))
    + limb(sh, 7.2, elbow, re, upper) + limb(sh, 7.6, mix(sh, elbow, .45), 6.4 + (re - 5.4) * .6, far ? FAR : SHIRT)
    + limb(elbow, re + .4, hand, 3.8, upper) + dot(hand, 5, upper);
}
function leg(hip, knee, ankle, toe, far) {
  const skin = far ? FAR : SKIN, u = unit(ankle, add(ankle, toe));
  return limb(hip, 10.5, knee, 7, skin) + limb(knee, 6.5, ankle, 3.8, skin)
    + limb(hip, 10.8, mix(hip, knee, .55), 9, far ? '#343741' : SHORTS)
    + limb(ankle, 4.6, add(ankle, u, 12), 3.4, far ? FAR : SHOE);
}
function side({ sh, hip, n, knee, ankle, toe = [1, .25], elbow, hand, vest, back = '', front = '', farLeg = [-7, -3], rear }) {
  LOG.push([dist(sh, elbow), dist(elbow, hand)]);
  const u = unit(sh, hip), f = [-u[1] * n, u[0] * n]; // f : vers le ventre
  const shift = (p) => add(p, [-6, -4]), waist = mix(sh, hip, .58), chest = add(mix(sh, hip, .2), f, 2);
  const headC = add(add(sh, u, -27), f, 1), hd = unit([0, 0], add(add([0, 0], u, -1), f, -.8));
  const a0 = Math.atan2(hd[1], hd[0]), on = (a) => [headC[0] + 11.6 * Math.cos(a), headC[1] + 11.6 * Math.sin(a)].join(' ');
  return floor() + back
    + (rear ? leg(add(hip, [-3, -1]), rear[0], rear[1], toe, true) : leg(add(hip, farLeg), add(knee, farLeg), add(ankle, farLeg), toe, true))
    + arm(shift(sh), shift(elbow), shift(hand), true)
    + limb(add(headC, u, 7), 5.5, sh, 6.5, SKIN) + dot(headC, 11.5, SKIN)
    + `<path d="M${on(a0 - 1.7)}A11.6 11.6 0 0 1 ${on(a0 + 1.7)}Q${add(headC, hd, 3).join(' ')} ${on(a0 - 1.7)}z" fill="${SHORTS}"/>`
    + limb(sh, 13, waist, 9, SHIRT) + limb(chest, 11, waist, 9, SHIRT) + limb(waist, 9, hip, 11, SHIRT)
    + limb(mix(waist, hip, .7), 10, hip, 11.2, SHORTS)
    + (vest ? limb(add(sh, u, 4), 13.5, add(sh, u, 26), 11.5, '#2B2E36') : '')
    + limb(add(add(sh, u, 5), f, 7), 6, add(add(sh, u, 21), f, 6), 3.5, RED)
    + leg(hip, knee, ankle, toe, false) + arm(sh, elbow, hand, false) + front;
}

/* ---------- Développés couchés, inclinés ---------- */
const flatBench = `<path d="M64 150V194M136 150V194M52 194h24M124 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="34" y="143" width="112" height="11" rx="5" fill="${PAD}"/>`;
function flat(t, { prop, vertical = false, back = '' }) {
  const sh = [80, 130], hip = [132, 134];
  const hand = vertical ? mix([92, 74], [92, 116], t) : mix([80, 72], [98, 115], t);
  const elbow = vertical ? mix([90, 102], [94, 145], t) : mix([80, 101], [103, 145], t);
  return side({ sh, hip, n: -1, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], elbow, hand, back: back + flatBench, front: prop(hand), farLeg: [-12, -2] });
}
const inclineBench = `<path d="M120 170V194M62 141V194M50 194h24M108 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`
  + line([[51, 121], [123, 163]], PAD, 11) + line([[123, 165], [144, 165]], PAD, 11);
function incline(t, prop) {
  const sh = [83, 124], hip = [128, 150];
  const hand = mix(add(sh, [2, -56]), add(sh, [14, -10]), t), elbow = mix(add(sh, [1, -29]), add(sh, [17, 20]), t);
  return side({ sh, hip, n: -1, knee: joint(hip, [174, 185], 45, -1), ankle: [174, 185], elbow, hand, back: inclineBench, front: prop(hand), farLeg: [-12, -2] });
}

/* ---------- Debout / assis ---------- */
function seatedPress(t) {
  const sh = [92, 100], hip = [92, 150], hand = mix([116, 110], [149, 108], t), elbow = mix([84, 121], [121, 106], t);
  const back = `<path d="M70 92V158M70 164h48M80 166V194M108 166V194M64 30V194M50 194h80" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + line([[75, 90], [75, 150]], PAD, 10) + line([[78, 164], [116, 164]], PAD, 10) + line([[64, 34], add(hand, [0, -8]), hand], METAL, 5);
  return side({ sh, hip, n: -1, knee: [137, 153], ankle: [140, 187], elbow, hand, back, front: handle(hand) });
}
function bandPress(t) {
  const sh = [104, 66], hip = [100, 116], hand = mix([124, 82], [161, 70], t), elbow = mix([93, 87], [133, 70], t);
  const band = (p) => line([[94, 73], p], BAND, 3.5);
  return side({ sh, hip, n: -1, knee: joint(hip, [128, 187], 41, -1), ankle: [128, 187], elbow, hand, rear: [mix(hip, [70, 186], .5), [70, 186]],
    front: band(hand) + handle(hand) });
}

/* ---------- Pompes ---------- */
// Corps rigide qui pivote autour des pieds : longueur constante du début à la fin.
function pushup(t, { from, to, hand, foot = [30, 180], vest, back = '', front }) {
  const a = (from + (to - from) * t) * Math.PI / 180, sh = add(foot, [Math.cos(a), Math.sin(a)], 143);
  const hip = mix(foot, sh, 90 / 143), knee = mix(foot, sh, 45 / 143), h = typeof hand === 'function' ? hand(t) : hand;
  return side({ sh, hip, n: -1, knee, ankle: foot, toe: [.15, 1], elbow: joint(sh, h, 29.5, 1), hand: h, vest, back, front: front ? front(h) : '', farLeg: [0, -5] });
}
const bench = `<path d="M150 158V194M196 158V194" stroke="${FRAME}" stroke-width="6" stroke-linecap="round"/><rect x="140" y="153" width="68" height="10" rx="5" fill="${PAD}"/>`;
const grips = `<path d="M158 184h24M161 184v11M179 184v11" stroke="${METAL}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const strap = (top, p) => line([top, p], METAL, 2.5) + handle(p);

/* ---------- Dips ---------- */
function dip(t, rings) {
  const sh = mix([121, 56], [130, 84], t), hand = [120, 112];
  const hip = add(sh, unit([0, 0], mix([-.15, 1], [-.4, 1], t)), 52), knee = add(hip, [4, 42]), ankle = add(knee, [-33, 11]);
  const back = rings ? line([[114, 0], add(hand, [-6, -12])], FAR, 2.5)
    : `<path d="M86 108H148M96 108V194M140 108V194M84 194h24M128 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const front = rings ? line([[121, 0], add(hand, [0, -10])], METAL, 2.5) + dot(hand, 11, 'none', 'stroke="#C9A36A" stroke-width="4"')
    : line([[84, 113], [158, 113]], METAL, 4.5) + dot(hand, 5, SKIN);
  return side({ sh, hip, n: -1, knee, ankle, toe: [-1, .5], elbow: joint(sh, hand, 29, 1), hand, back, front, farLeg: [-6, -4] });
}

/* ---------- Vue de face ---------- */
function fArm(sh, elbow, hand, grow = 0) {
  const re = 4.8 + grow * 2.6;
  return limb(sh, 7.6, elbow, re + .9, BG) + limb(elbow, re + .9, hand, 3.6 + grow * 2, BG)
    + limb(sh, 6.8, elbow, re, SKIN) + limb(elbow, re + .4, hand, 3.4 + grow * 2, SKIN)
    + limb(sh, 8, mix(sh, elbow, .4), 6.4 + grow, SHIRT) + dot(hand, 4.5 + grow * 2, SKIN);
}
const fHead = (y = 38) => dot([120, y], 12, SKIN) + `<path d="M108 ${y}a12 12 0 0 1 24 0q-12-9-24 0z" fill="${SHORTS}"/>`;
const fChest = limb([117, 68], 5, [105, 70], 8, RED) + limb([123, 68], 5, [135, 70], 8, RED);
const fTorso = `<path d="M100 58Q120 52 140 58L134 86L132 108H108L106 86Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="5" stroke-linejoin="round"/>`;
function fStanding(back, arms, front = '') {
  const leg = (s) => {
    const hip = [120 + s * 8, 116], knee = [120 + s * 12, 152], ankle = [120 + s * 15, 187];
    return limb(hip, 9.5, knee, 6, SKIN) + limb(knee, 6, ankle, 3.6, SKIN) + limb(hip, 10, mix(hip, knee, .55), 8, SHORTS)
      + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  };
  return floor(120, 45) + back + leg(-1) + leg(1) + limb([120, 48], 5, [120, 62], 6, SKIN) + fTorso
    + `<path d="M108 105h24l3 15h-30z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="3" stroke-linejoin="round"/>` + fChest + fHead() + arms + front;
}
const both = (fn) => [-1, 1].map(fn).join('');
const mx = (s, p) => [120 + s * p[0], p[1]]; // point donné par rapport à l'axe du corps
function cableFly(t) {
  const hand = [mix([72, 52], [6, 106], t)[0] + 14 * Math.sin(Math.PI * t), mix([72, 52], [6, 106], t)[1]];
  const elbow = mix([47, 62], [27, 88], t);
  const rig = both((s) => line([mx(s, [96, 20]), mx(s, [96, 194])], FRAME, 6) + dot(mx(s, [93, 30]), 5, METAL));
  return fStanding(rig + both((s) => line([mx(s, [93, 30]), mx(s, hand)], METAL, 1.8)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t * .6) + handle(mx(s, hand))));
}
function bandFly(t) {
  const hand = mix([76, 70], [5, 78], t), elbow = mix([48, 70], [24, 82], t);
  return fStanding(both((s) => line([[120, 66], mx(s, hand)], BAND, 3.5)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t) + handle(mx(s, hand))));
}
function pecDeck(t) {
  // Assis : bras à l'horizontale, avant-bras verticaux, les coudes se referment devant la poitrine.
  const a = (8 + 100 * t) * Math.PI / 180, ex = 20 + 30 * Math.cos(a), elbow = [ex, 82 + 6 * Math.sin(a)], hand = [ex - 1, elbow[1] - 26];
  const back = `<rect x="96" y="44" width="48" height="96" rx="10" fill="${FRAME}"/><path d="M58 16H182M90 146V194M150 146V194M76 194h88" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + both((s) => line([mx(s, [50, 17]), mx(s, hand)], METAL, 4));
  const legs = both((s) => {
    const knee = mx(s, [22, 140]), ankle = mx(s, [24, 187]);
    return limb(mx(s, [9, 122]), 11, knee, 8, SHORTS) + limb(knee, 6, ankle, 3.8, SKIN) + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  });
  return floor(120, 60) + back + `<rect x="94" y="126" width="52" height="12" rx="6" fill="${PAD}"/>` + limb([120, 50], 5, [120, 64], 6, SKIN)
    + `<g transform="translate(0 4)">${fTorso}</g>` + `<g transform="translate(0 4)">${fChest}</g>` + fHead(40) + legs
    + both((s) => fArm(mx(s, [20, 66]), mx(s, elbow), mx(s, hand), Math.sin(a) * .7)
      + line([mx(s, [ex - 2, elbow[1] - 4]), mx(s, [ex - 2, elbow[1] - 26])], PAD, 7));
}
function benchFly(t) {
  // Allongé, vu depuis la tête : les bras décrivent un arc, coudes légèrement fléchis (angle constant).
  const a = 4 + 90 * t;
  const pt = (p, l, deg) => [p[0] + l * Math.sin(deg * Math.PI / 180), p[1] - l * Math.cos(deg * Math.PI / 180)];
  const sh = [21, 132], elbow = pt(sh, 30, a + 4), hand = pt(elbow, 28, a - 14);
  const legs = both((s) => limb(mx(s, [12, 136]), 9, mx(s, [34, 126]), 7, SHORTS) + limb(mx(s, [34, 126]), 6, mx(s, [38, 188]), 4, FAR)
    + `<path d="M${120 + s * 38 - 6} 186h12l2 9h-16z" fill="${METAL}"/>`);
  return floor(120, 60) + `<path d="M108 156V194M132 156V194M96 194h48" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>` + legs
    + `<rect x="98" y="145" width="44" height="12" rx="6" fill="${PAD}"/>`
    + `<path d="M98 130Q120 118 142 130L137 145H103Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + limb([116, 127], 5, [105, 130], 7.5, RED) + limb([124, 127], 5, [135, 130], 7.5, RED)
    + dot([120, 140], 13, SKIN) + dot([120, 140], 13, SHORTS, 'fill-opacity=".92"')
    + both((s) => fArm(mx(s, sh), mx(s, elbow), mx(s, hand)) + dumbbell(mx(s, hand)));
}

// Vu de face : les mains se rapprochent, la barre plie.
function barChest(t) {
  const hand = mix([31, 82], [9, 82], t), elbow = mix([46, 90], [31, 93], t);
  return fStanding('', '', flexBar(mx(-1, hand), mx(1, hand), 30 * t) + both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), .3)));
}

/* ---------- Les 18 exercices ---------- */
// Vu de face : avant-bras le long des boucles, ils se rapprochent devant la poitrine.
function flyPap(t) {
  const h = [120, 100], a = (44 - 38 * t) * Math.PI / 180, tip = (s) => [120 + s * 36 * Math.sin(a), h[1] - 36 * Math.cos(a)];
  return fStanding('', '', papillon(h, tip(-1), tip(1))
    + both((s) => fArm(mx(s, [20, 64]), mx(s, mix([48, 80], [22, 88], t)), add(tip(s), [s * 5, 1]), .3)));
}
const smithRails = line([[92, 30], [92, 194]], FRAME, 5) + line([[52, 30], [132, 30]], FRAME, 5);
const DEMOS = [
  ['dc_barre', 'Développé couché barre', (t) => flat(t, { prop: barbell })],
  ['dc_halteres', 'Développé couché haltères', (t) => flat(t, { prop: dumbbell })],
  ['di_halteres', 'Développé incliné haltères', (t) => incline(t, dumbbell)],
  ['di_barre', 'Développé incliné barre', (t) => incline(t, barbell)],
  ['presse_pecs', 'Développé assis à la machine', seatedPress],
  ['pompes', 'Pompes', (t) => pushup(t, { from: -19, to: -2.5, hand: [170, 190] })],
  ['pompes_inclinees', 'Pompes mains surélevées', (t) => pushup(t, { from: -37, to: -18, hand: [160, 149], back: bench })],
  ['ecarte_halteres', 'Écarté couché haltères (vu depuis la tête)', benchFly],
  ['ecarte_poulie', 'Écarté à la poulie', cableFly],
  ['pec_deck', 'Pec deck', pecDeck],
  ['ecarte_elastique', 'Écarté debout à l’élastique', bandFly],
  ['dc_elastique', 'Développé debout à l’élastique', bandPress],
  ['dips', 'Dips aux barres parallèles', (t) => dip(t, false)],
  ['dips_anneaux', 'Dips aux anneaux', (t) => dip(t, true)],
  ['pompes_poignees', 'Pompes sur poignées', (t) => pushup(t, { from: -23, to: -2, hand: [170, 180], back: grips })],
  ['pompes_lestees', 'Pompes lestées', (t) => pushup(t, { from: -19, to: -2.5, hand: [170, 190], vest: true })],
  ['pompes_trx', 'Pompes aux sangles', (t) => pushup(t, { from: -50, to: -33, hand: (k) => mix([171, 98], [170, 108], k),
    front: (h) => strap([200, 0], h) })],
  ['dc_smith', 'Développé couché à la Smith', (t) => flat(t, { prop: barbell, vertical: true, back: smithRails })],
  ['barre_pecs', 'Barre à ressort, pliée devant la poitrine', barChest],
  ['bosu_pompes', 'Pompes sur Bosu', (t) => pushup(t, { from: -25, to: -9, hand: [170, 174], back: bosu(172) })],
  ['pap_serrage', 'Serrage poitrine au papillon', flyPap],
];


for (const d of DEMOS) ALL[d[0]] = { box: '12 6 216 198', draw: (t) => { LOG.length = 0; return d[2](t); } };
})();

// ===== dos =====
(() => {

const SKIN = '#E4E4E8', FAR = '#767983', SHIRT = '#B9BBC3', SHORTS = '#4A4E59', SHOE = '#F4F4F5',
  RED = '#E3171B', BG = '#1A1C20', PAD = '#565A66', FRAME = '#3F424A', METAL = '#A1A1AA', BAND = '#8FB4FF';
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function joint(a, b, l, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * side;
  return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h];
}
const dot = (p, r, fill, more = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${more}/>`;
const line = (pts, color, w) => `<polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function limb(a, ra, b, rb, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb)) return dot(a, ra, fill) + dot(b, rb, fill);
  const base = Math.atan2(dy, dx), off = Math.acos((ra - rb) / d);
  const pt = (p, r, s) => [p[0] + r * Math.cos(base + s * off), p[1] + r * Math.sin(base + s * off)].join();
  return dot(a, ra, fill) + dot(b, rb, fill) + `<polygon points="${pt(a, ra, 1)} ${pt(b, rb, 1)} ${pt(b, rb, -1)} ${pt(a, ra, -1)}" fill="${fill}"/>`;
}
const floor = (x = 120, r = 95) => `<ellipse cx="${x}" cy="196" rx="${r}" ry="4" fill="#101113"/>`;

/* ---------- Accessoires ---------- */
const barbell = (p) => dot(p, 18, '#23252B', `fill-opacity=".45" stroke="${METAL}" stroke-width="3.5"`) + dot(p, 10, 'none', 'stroke="#71717A" stroke-width="1.5"') + dot(p, 3.5, SHOE);
const dumbbell = (p) => dot(p, 9.5, PAD, `stroke="${METAL}" stroke-width="2.5"`) + dot(p, 3, SHOE);
const handle = (p) => dot(p, 4.5, METAL);
// Papillon à ressort : deux boucles en mousse autour d'une charnière (le ressort ne résiste qu'à la fermeture).
function wing(h, tip) {
  const u = unit(h, tip), p = [u[1], -u[0]], l = dist(h, tip), pt = (d, s) => add(add(h, u, d), p, s).join(' ');
  const path = (c, w) => `<path d="M${pt(7, 2.5)}L${pt(l - 6, 6.5)}Q${pt(l + 5, 0)} ${pt(l - 6, -6.5)}L${pt(7, -2.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return line([h, add(h, u, 9)], METAL, 2.5) + path(BG, 7) + path(PAD, 4.5);
}
const papillon = (h, a, b) => wing(h, a) + wing(h, b) + dot(h, 4.5, METAL);
// Disque de glisse posé au sol, sous le pied.
const slider = (x) => `<ellipse cx="${x}" cy="195" rx="13" ry="4" fill="${PAD}" stroke="${METAL}" stroke-width="2"/>`;
// Ressort d'extenseur : zigzag entre deux poignées.
function spring(a, b) {
  const u = unit(a, b), p = [u[1], -u[0]], n = 18, at = (i) => add(mix(a, b, i / n), p, i < 2 || i > n - 2 ? 0 : i % 2 ? 4 : -4);
  return line(Array.from({ length: n + 1 }, (_, i) => at(i)), METAL, 2);
}
// Barre à ressort : deux poignées, un ressort au milieu ; bow > 0 la plie vers le bas.
function flexBar(a, b, bow) {
  const d = `M${a.join(' ')}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 2 * bow} ${b.join(' ')}`;
  const path = (c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return path(BG, 8) + path(METAL, 5) + path(SHOE, 8, 'pathLength="10" stroke-dasharray="0 3.4 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 9"')
    + [[a, b], [b, a]].map(([p, q]) => line([p, add(p, unit(p, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bow]), 9)], PAD, 9)).join('');
}
// Bosu : demi-ballon posé au sol, sommet vers y = 177.
const bosu = (x, r = 36) => `<path d="M${x - r} 193C${x - r} 172 ${x + r} 172 ${x + r} 193Z" fill="#6B7080"/><rect x="${x - r - 2}" y="191" width="${2 * r + 4}" height="5" rx="2" fill="${METAL}"/>`;
// Petit ballon souple (pilates).
const softBall = (p, r = 13) => dot(p, r, '#6B7080', `stroke="${METAL}" stroke-width="2.5"`);
// Lest de cheville : manchon juste au-dessus du pied.
const lest = (ankle, knee) => { const a = mix(ankle, knee, .08), b = mix(ankle, knee, .24); return line([a, b], METAL, 14) + line([a, b], PAD, 10); };

/* ---------- Bonhomme de côté ---------- */
// n = côté « ventre » (1 ou -1) : sert aux pectoraux, au visage et aux cheveux.
const LOG = []; // longueurs des bras, pour l'auto-contrôle
function arm(sh, elbow, hand, far) {
  const upper = far ? FAR : SKIN;
  const z = Math.sqrt(Math.max(0, 29 ** 2 - dist(sh, elbow) ** 2)); // coude vers nous : raccourci, donc grossi
  const re = 5.4 + (far ? 0 : z * .15);
  return (far ? '' : limb(sh, 8.6, elbow, re + 1.4, BG) + limb(elbow, re + 1.4, hand, 5.2, BG))
    + limb(sh, 7.2, elbow, re, upper) + limb(sh, 7.6, mix(sh, elbow, .45), 6.4 + (re - 5.4) * .6, far ? FAR : SHIRT)
    + limb(elbow, re + .4, hand, 3.8, upper) + dot(hand, 5, upper);
}
function leg(hip, knee, ankle, toe, far) {
  const skin = far ? FAR : SKIN, u = unit(ankle, add(ankle, toe));
  return limb(hip, 10.5, knee, 7, skin) + limb(knee, 6.5, ankle, 3.8, skin)
    + limb(hip, 10.8, mix(hip, knee, .55), 9, far ? '#343741' : SHORTS)
    + limb(ankle, 4.6, add(ankle, u, 12), 3.4, far ? FAR : SHOE);
}
function side({ sh, hip, n, knee, ankle, toe = [1, .25], elbow, hand, vest, back = '', front = '', farLeg = [-7, -3], rear, farArm, mus, mid = '' }) {
  LOG.push([dist(sh, elbow), dist(elbow, hand)]);
  const u = unit(sh, hip), f = [-u[1] * n, u[0] * n]; // f : vers le ventre
  const shift = (p) => add(p, [-6, -4]), waist = mix(sh, hip, .58), chest = add(mix(sh, hip, .2), f, 2);
  const headC = add(add(sh, u, -27), f, 1), hd = unit([0, 0], add(add([0, 0], u, -1), f, -.8));
  const a0 = Math.atan2(hd[1], hd[0]), on = (a) => [headC[0] + 11.6 * Math.cos(a), headC[1] + 11.6 * Math.sin(a)].join(' ');
  return floor() + back
    + (rear ? leg(add(hip, [-3, -1]), rear[0], rear[1], toe, true) : leg(add(hip, farLeg), add(knee, farLeg), add(ankle, farLeg), toe, true))
    + (farArm ? arm(shift(sh), ...farArm, true) : arm(shift(sh), shift(elbow), shift(hand), true))
    + limb(add(headC, u, 7), 5.5, sh, 6.5, SKIN) + dot(headC, 11.5, SKIN)
    + `<path d="M${on(a0 - 1.7)}A11.6 11.6 0 0 1 ${on(a0 + 1.7)}Q${add(headC, hd, 3).join(' ')} ${on(a0 - 1.7)}z" fill="${SHORTS}"/>`
    + limb(sh, 13, waist, 9, SHIRT) + limb(chest, 11, waist, 9, SHIRT) + limb(waist, 9, hip, 11, SHIRT)
    + limb(mix(waist, hip, .7), 10, hip, 11.2, SHORTS)
    + (vest ? limb(add(sh, u, 4), 13.5, add(sh, u, 26), 11.5, '#2B2E36') : '')
    + (mus === 'epaules' ? '' : mus === 'dos' ? limb(add(add(sh, u, 9), f, -6), 7, add(add(sh, u, 33), f, -4), 3.5, RED) : limb(add(add(sh, u, 5), f, 7), 6, add(add(sh, u, 21), f, 6), 3.5, RED))
    + mid + leg(hip, knee, ankle, toe, false) + arm(sh, elbow, hand, false) + front;
}

/* ---------- Développés couchés, inclinés ---------- */
const flatBench = `<path d="M64 150V194M136 150V194M52 194h24M124 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="34" y="143" width="112" height="11" rx="5" fill="${PAD}"/>`;
function flat(t, { prop, vertical = false, back = '' }) {
  const sh = [80, 130], hip = [132, 134];
  const hand = vertical ? mix([92, 74], [92, 116], t) : mix([80, 72], [98, 115], t);
  const elbow = vertical ? mix([90, 102], [94, 145], t) : mix([80, 101], [103, 145], t);
  return side({ sh, hip, n: -1, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], elbow, hand, back: back + flatBench, front: prop(hand), farLeg: [-12, -2] });
}
const inclineBench = `<path d="M120 170V194M62 141V194M50 194h24M108 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`
  + line([[51, 121], [123, 163]], PAD, 11) + line([[123, 165], [144, 165]], PAD, 11);
function incline(t, prop) {
  const sh = [83, 124], hip = [128, 150];
  const hand = mix(add(sh, [2, -56]), add(sh, [14, -10]), t), elbow = mix(add(sh, [1, -29]), add(sh, [17, 20]), t);
  return side({ sh, hip, n: -1, knee: joint(hip, [174, 185], 45, -1), ankle: [174, 185], elbow, hand, back: inclineBench, front: prop(hand), farLeg: [-12, -2] });
}

/* ---------- Debout / assis ---------- */
function seatedPress(t) {
  const sh = [92, 100], hip = [92, 150], hand = mix([116, 110], [149, 108], t), elbow = mix([84, 121], [121, 106], t);
  const back = `<path d="M70 92V158M70 164h48M80 166V194M108 166V194M64 30V194M50 194h80" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + line([[75, 90], [75, 150]], PAD, 10) + line([[78, 164], [116, 164]], PAD, 10) + line([[64, 34], add(hand, [0, -8]), hand], METAL, 5);
  return side({ sh, hip, n: -1, knee: [137, 153], ankle: [140, 187], elbow, hand, back, front: handle(hand) });
}
function bandPress(t) {
  const sh = [104, 66], hip = [100, 116], hand = mix([124, 82], [161, 70], t), elbow = mix([93, 87], [133, 70], t);
  const band = (p) => line([[94, 73], p], BAND, 3.5);
  return side({ sh, hip, n: -1, knee: joint(hip, [128, 187], 41, -1), ankle: [128, 187], elbow, hand, rear: [mix(hip, [70, 186], .5), [70, 186]],
    front: band(hand) + handle(hand) });
}

/* ---------- Pompes ---------- */
// Corps rigide qui pivote autour des pieds : longueur constante du début à la fin.
function pushup(t, { from, to, hand, foot = [30, 180], vest, back = '', front }) {
  const a = (from + (to - from) * t) * Math.PI / 180, sh = add(foot, [Math.cos(a), Math.sin(a)], 143);
  const hip = mix(foot, sh, 90 / 143), knee = mix(foot, sh, 45 / 143), h = typeof hand === 'function' ? hand(t) : hand;
  return side({ sh, hip, n: -1, knee, ankle: foot, toe: [.15, 1], elbow: joint(sh, h, 29.5, 1), hand: h, vest, back, front: front ? front(h) : '', farLeg: [0, -5] });
}
const bench = `<path d="M150 158V194M196 158V194" stroke="${FRAME}" stroke-width="6" stroke-linecap="round"/><rect x="140" y="153" width="68" height="10" rx="5" fill="${PAD}"/>`;
const grips = `<path d="M158 184h24M161 184v11M179 184v11" stroke="${METAL}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const strap = (top, p) => line([top, p], METAL, 2.5) + handle(p);

/* ---------- Dips ---------- */
function dip(t, rings) {
  const sh = mix([121, 56], [130, 84], t), hand = [120, 112];
  const hip = add(sh, unit([0, 0], mix([-.15, 1], [-.4, 1], t)), 52), knee = add(hip, [4, 42]), ankle = add(knee, [-33, 11]);
  const back = rings ? line([[114, 0], add(hand, [-6, -12])], FAR, 2.5)
    : `<path d="M86 108H148M96 108V194M140 108V194M84 194h24M128 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const front = rings ? line([[121, 0], add(hand, [0, -10])], METAL, 2.5) + dot(hand, 11, 'none', 'stroke="#C9A36A" stroke-width="4"')
    : line([[84, 113], [158, 113]], METAL, 4.5) + dot(hand, 5, SKIN);
  return side({ sh, hip, n: -1, knee, ankle, toe: [-1, .5], elbow: joint(sh, hand, 29, 1), hand, back, front, farLeg: [-6, -4] });
}

/* ---------- Vue de face ---------- */
function fArm(sh, elbow, hand, grow = 0) {
  const re = 4.8 + grow * 2.6;
  return limb(sh, 7.6, elbow, re + .9, BG) + limb(elbow, re + .9, hand, 3.6 + grow * 2, BG)
    + limb(sh, 6.8, elbow, re, SKIN) + limb(elbow, re + .4, hand, 3.4 + grow * 2, SKIN)
    + limb(sh, 8, mix(sh, elbow, .4), 6.4 + grow, SHIRT) + dot(hand, 4.5 + grow * 2, SKIN);
}
const fHead = (y = 38) => dot([120, y], 12, SKIN) + `<path d="M108 ${y}a12 12 0 0 1 24 0q-12-9-24 0z" fill="${SHORTS}"/>`;
const fChest = limb([117, 68], 5, [105, 70], 8, RED) + limb([123, 68], 5, [135, 70], 8, RED);
const fTorso = `<path d="M100 58Q120 52 140 58L134 86L132 108H108L106 86Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="5" stroke-linejoin="round"/>`;
function fStanding(back, arms, front = '') {
  const leg = (s) => {
    const hip = [120 + s * 8, 116], knee = [120 + s * 12, 152], ankle = [120 + s * 15, 187];
    return limb(hip, 9.5, knee, 6, SKIN) + limb(knee, 6, ankle, 3.6, SKIN) + limb(hip, 10, mix(hip, knee, .55), 8, SHORTS)
      + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  };
  return floor(120, 45) + back + leg(-1) + leg(1) + limb([120, 48], 5, [120, 62], 6, SKIN) + fTorso
    + `<path d="M108 105h24l3 15h-30z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="3" stroke-linejoin="round"/>` + fChest + fHead() + arms + front;
}
const both = (fn) => [-1, 1].map(fn).join('');
const mx = (s, p) => [120 + s * p[0], p[1]]; // point donné par rapport à l'axe du corps
function cableFly(t) {
  const hand = [mix([72, 52], [6, 106], t)[0] + 14 * Math.sin(Math.PI * t), mix([72, 52], [6, 106], t)[1]];
  const elbow = mix([47, 62], [27, 88], t);
  const rig = both((s) => line([mx(s, [96, 20]), mx(s, [96, 194])], FRAME, 6) + dot(mx(s, [93, 30]), 5, METAL));
  return fStanding(rig + both((s) => line([mx(s, [93, 30]), mx(s, hand)], METAL, 1.8)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t * .6) + handle(mx(s, hand))));
}
function bandFly(t) {
  const hand = mix([76, 70], [5, 78], t), elbow = mix([48, 70], [24, 82], t);
  return fStanding(both((s) => line([[120, 66], mx(s, hand)], BAND, 3.5)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t) + handle(mx(s, hand))));
}
function pecDeck(t) {
  // Assis : bras à l'horizontale, avant-bras verticaux, les coudes se referment devant la poitrine.
  const a = (8 + 100 * t) * Math.PI / 180, ex = 20 + 30 * Math.cos(a), elbow = [ex, 82 + 6 * Math.sin(a)], hand = [ex - 1, elbow[1] - 26];
  const back = `<rect x="96" y="44" width="48" height="96" rx="10" fill="${FRAME}"/><path d="M58 16H182M90 146V194M150 146V194M76 194h88" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + both((s) => line([mx(s, [50, 17]), mx(s, hand)], METAL, 4));
  const legs = both((s) => {
    const knee = mx(s, [22, 140]), ankle = mx(s, [24, 187]);
    return limb(mx(s, [9, 122]), 11, knee, 8, SHORTS) + limb(knee, 6, ankle, 3.8, SKIN) + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  });
  return floor(120, 60) + back + `<rect x="94" y="126" width="52" height="12" rx="6" fill="${PAD}"/>` + limb([120, 50], 5, [120, 64], 6, SKIN)
    + `<g transform="translate(0 4)">${fTorso}</g>` + `<g transform="translate(0 4)">${fChest}</g>` + fHead(40) + legs
    + both((s) => fArm(mx(s, [20, 66]), mx(s, elbow), mx(s, hand), Math.sin(a) * .7)
      + line([mx(s, [ex - 2, elbow[1] - 4]), mx(s, [ex - 2, elbow[1] - 26])], PAD, 7));
}
function benchFly(t) {
  // Allongé, vu depuis la tête : les bras décrivent un arc, coudes légèrement fléchis (angle constant).
  const a = 4 + 90 * t;
  const pt = (p, l, deg) => [p[0] + l * Math.sin(deg * Math.PI / 180), p[1] - l * Math.cos(deg * Math.PI / 180)];
  const sh = [21, 132], elbow = pt(sh, 30, a + 4), hand = pt(elbow, 28, a - 14);
  const legs = both((s) => limb(mx(s, [12, 136]), 9, mx(s, [34, 126]), 7, SHORTS) + limb(mx(s, [34, 126]), 6, mx(s, [38, 188]), 4, FAR)
    + `<path d="M${120 + s * 38 - 6} 186h12l2 9h-16z" fill="${METAL}"/>`);
  return floor(120, 60) + `<path d="M108 156V194M132 156V194M96 194h48" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>` + legs
    + `<rect x="98" y="145" width="44" height="12" rx="6" fill="${PAD}"/>`
    + `<path d="M98 130Q120 118 142 130L137 145H103Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + limb([116, 127], 5, [105, 130], 7.5, RED) + limb([124, 127], 5, [135, 130], 7.5, RED)
    + dot([120, 140], 13, SKIN) + dot([120, 140], 13, SHORTS, 'fill-opacity=".92"')
    + both((s) => fArm(mx(s, sh), mx(s, elbow), mx(s, hand)) + dumbbell(mx(s, hand)));
}

// Vu de face : les mains se rapprochent, la barre plie.
function barChest(t) {
  const hand = mix([31, 82], [9, 82], t), elbow = mix([46, 90], [31, 93], t);
  return fStanding('', '', flexBar(mx(-1, hand), mx(1, hand), 30 * t) + both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), .3)));
}

/* ---------- Dos (16) ---------- */
const back = (o) => side({ n: -1, mus: 'dos', ...o });
const rod = (pts, w = 6, c = FRAME) => line(pts, c, w);
const bend = (hip, ankle) => joint(hip, ankle, 45, -1);

// Tractions : avant-bras presque vertical, coude qui sort sur le côté (raccourci à l'écran).
function pull(t, { band, vest } = {}) {
  const hand = [120, 30], sh = mix([101, 85], [104, 46], t), elbow = mix([110.5, 57.5], [116, 59], t);
  const hip = add(sh, mix([-2, 52], [6, 51], t)), knee = add(hip, [3, 40]), ankle = add(knee, [-30, 13]);
  return back({ sh, hip, knee, ankle, toe: [1, .4], elbow, hand, vest, farLeg: [-6, -4],
    back: rod([[180, 196], [180, 22], hand]),
    front: dot(add(sh, [12.5, -25]), 3, SKIN) + (band ? line([hand, add(knee, [0, 5])], BAND, 3.5) : '') + dot(hand, 5.5, METAL) });
}
// Tirage vertical assis.
function pulldown(t, band) {
  const sh = [86, 101], hip = [94, 150], hand = mix([117, 52], [108, 106], t), elbow = mix([101.5, 76.5], [92, 128], t);
  const rig = rod([[92, 164], [92, 194]], 7) + rod([[70, 194], [180, 194]], 7) + rod([[72, 162], [112, 162]], 11, PAD)
    + (band ? rod([[170, 194], [170, 14]]) : rod([[170, 194], [170, 12], [118, 12]]) + dot([118, 16], 5, METAL));
  const cable = line([band ? [170, 14] : [118, 16], hand], band ? BAND : METAL, band ? 3.5 : 1.8);
  return back({ sh, hip, knee: [137, 148], ankle: [142, 187], elbow, hand, back: rig,
    front: cable + (band ? '' : rod([[124, 138], [140, 138]], 10, PAD)) + handle(hand), farLeg: [-10, -2] });
}
// Buste penché à 45° (barre, kettlebell, landmine).
const bent = { sh: [127, 65], hip: [90, 102], ankle: [104, 187] };
function row(t, kind) {
  const { sh, hip, ankle } = bent, knee = bend(hip, ankle);
  const hand = mix([129, 123], [111, 97], t), elbow = mix([128, 94], [103, 70], t);
  const o = { sh, hip, knee, ankle, elbow, hand };
  if (kind === 'barre') o.front = barbell(hand);
  if (kind === 'kb') {
    const rest = add(mix(hip, knee, .7), [2, -8]);
    o.farArm = [joint(sh, rest, 29.5, 1), rest];
    o.front = `<path d="M${hand[0] - 6} ${hand[1] + 9}q-2 -11 6 -11t6 11" fill="none" stroke="${METAL}" stroke-width="4"/>` + dot(add(hand, [0, 15]), 10, PAD, `stroke="${METAL}" stroke-width="2.5"`);
  }
  if (kind === 'landmine') {
    const pivot = [26, 192], u = unit(pivot, hand), end = add(hand, u, 30);
    o.back = dot(pivot, 7, FRAME);
    o.mid = rod([pivot, end], 4.5, METAL) + barbell(end);
  }
  return back(o);
}
function oneArm(t) {
  const sh = [138, 96], hip = [86, 102], ankle = [96, 187];
  const hand = mix([136, 153], [114, 113], t), elbow = mix([137, 124], [110, 86], t);
  return back({ sh, hip, knee: bend(hip, ankle), ankle, elbow, hand, farArm: [[145, 122], [149, 148]],
    rear: [[94, 146], [52, 146]],
    back: rod([[64, 156], [64, 194]]) + rod([[152, 156], [152, 194]]) + rod([[46, 154], [168, 154]], 10, PAD), front: dumbbell(hand) });
}
function cableRow(t) {
  const sh = [80, 104], hip = [80, 156], hand = mix([137, 116], [97, 134], t), elbow = mix([108, 111], [68, 128], t);
  return back({ sh, hip, knee: [116, 138], ankle: [149, 164], toe: [.4, -1], elbow, hand,
    back: rod([[60, 170], [110, 170]], 10, PAD) + rod([[66, 176], [66, 194]]) + rod([[104, 176], [104, 194]])
      + rod([[164, 150], [152, 188]], 9, PAD) + rod([[196, 194], [196, 126]]),
    front: line([[196, 130], hand], METAL, 1.8) + dot([196, 130], 5, METAL) + handle(hand) });
}
function machineRow(t) {
  const sh = [88, 101], hip = [80, 150], hand = mix([144, 105], [108, 108], t), elbow = mix([116, 104], [80, 118], t);
  return back({ sh, hip, knee: [122, 150], ankle: [128, 187], elbow, hand,
    back: rod([[80, 164], [80, 194]], 7) + rod([[50, 194], [180, 194]], 7) + rod([[62, 162], [98, 162]], 11, PAD) + rod([[108, 194], [108, 118]], 7),
    front: rod([[104, 92], [105, 118]], 10, PAD) + rod([[158, 194], hand], 5, METAL) + handle(hand), farLeg: [-10, -2] });
}
// Rowing inversé : corps rigide qui pivote autour des talons.
function inverted(t, table) {
  const foot = [40, 186], a = (-8 - (table ? 10 : 17) * t) * Math.PI / 180, sh = add(foot, [Math.cos(a), Math.sin(a)], 143);
  const hand = [table ? 168 : 165, table ? 108 : 112], elbow = mix(mix(hand, sh, .5), add(hand, [-4, 29]), t);
  const rig = table ? rod([[206, 194], [206, hand[1]]], 8) : rod([[hand[0], 196], hand], 7);
  return side({ sh, hip: mix(foot, sh, 90 / 143), n: 1, mus: 'dos', knee: mix(foot, sh, 45 / 143), ankle: foot, toe: [.25, -1], elbow, hand,
    back: rig, front: (table ? rod([hand, [232, hand[1]]], 8, PAD) : dot(hand, 5.5, METAL)), farLeg: [0, -5] });
}
function bandRow(t) {
  const sh = [92, 66], hip = [90, 116], hand = mix([148, 76], [108, 92], t), elbow = mix([120, 72], [79, 88], t);
  return back({ sh, hip, knee: joint(hip, [96, 187], 37, -1), ankle: [96, 187], elbow, hand,
    back: rod([[194, 194], [194, 60]]), front: line([hand, [194, 74]], BAND, 3.5) + handle(hand) });
}
function trxRow(t) {
  const foot = [176, 187], a = (40 + 15 * t) * Math.PI / 180, sh = add(foot, [-Math.cos(a), -Math.sin(a)], 143);
  const hand = mix([121, 82], [112, 88], t), elbow = mix(mix([121, 82], sh, .5), [88, 94], t);
  return back({ sh, hip: mix(foot, sh, 90 / 143), knee: mix(foot, sh, 45 / 143), ankle: foot, toe: [1, -.4], elbow, hand,
    back: strap([176, 0], hand), farLeg: [0, -5] });
}
function pullover(t) {
  // Bras presque tendus qui tournent autour de l'épaule : longueur constante.
  const sh = [80, 130], hip = [132, 134], a = (-90 - 78 * t) * Math.PI / 180;
  const at = (l, off = 0) => add(sh, [Math.cos(a + off), Math.sin(a + off)], l);
  const hand = at(55), elbow = at(28, .12);
  return back({ sh, hip, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], elbow, hand, back: flatBench, front: dumbbell(hand), farLeg: [-12, -2] });
}

// Vu de face, sans les pecs rouges : le bras écrase le papillon contre le flanc.
function flankPap(t) {
  const sh = [140, 64], a = (44 - 34 * t) * Math.PI / 180, at = (p, l, r) => [p[0] + l * Math.sin(r), p[1] + l * Math.cos(r)];
  const elbow = at(sh, 30, a), hand = at(elbow, 27, a - .05), h = [137, 76];
  const lat = limb([132, 75], 5, [130, 96], 3, RED), idle = fArm([100, 64], [93, 92], [95, 119]);
  return fStanding('', lat + idle, papillon(h, [140, 110], at(h, 33, a - .04)) + fArm(sh, elbow, hand)).replace(fChest, '');
}

// De la position bras en V au-dessus de la tête jusqu'aux mains à hauteur d'épaules, ressort derrière.
function overPull(t) {
  const hand = mix([24, 18], [68, 70], t), elbow = mix([30, 42], [44, 94], t);
  const lats = [-1, 1].map((s) => limb([120 + s * 13, 72], 5.5, [120 + s * 10, 98], 3, RED)).join('');
  const arms = [-1, 1].map((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand)) + handle(mx(s, hand))).join('');
  return fStanding(spring(mx(-1, hand), mx(1, hand)), lats + arms).replace(fChest, '');
}

const DEMOS = [
  ['ext_tirage', 'Tirage derrière la tête à l’extenseur', overPull],
  ['pap_flanc', 'Serrage bras contre le flanc au papillon', flankPap],
  ['tractions', 'Tractions', (t) => pull(t)],
  ['tractions_assistees', 'Tractions assistées à l’élastique', (t) => pull(t, { band: true })],
  ['tirage_vertical', 'Tirage vertical à la poulie', (t) => pulldown(t)],
  ['tirage_vertical_elastique', 'Tirage vertical à l’élastique', (t) => pulldown(t, true)],
  ['rowing_barre', 'Rowing barre buste penché', (t) => row(t, 'barre')],
  ['rowing_haltere', 'Rowing haltère un bras', oneArm],
  ['rowing_poulie', 'Tirage horizontal à la poulie', cableRow],
  ['rowing_machine', 'Rowing à la machine', machineRow],
  ['rowing_inverse', 'Rowing inversé sous une barre', (t) => inverted(t)],
  ['tirage_elastique', 'Tirage horizontal à l’élastique', bandRow],
  ['rowing_kb', 'Rowing kettlebell un bras', (t) => row(t, 'kb')],
  ['pullover', 'Pull-over haltère', pullover],
  ['rowing_table', 'Rowing inversé sous une table', (t) => inverted(t, true)],
  ['tractions_lestees', 'Tractions lestées', (t) => pull(t, { vest: true })],
  ['rowing_trx', 'Rowing aux sangles', trxRow],
  ['rowing_landmine', 'Rowing landmine', (t) => row(t, 'landmine')],
];


for (const d of DEMOS) ALL[d[0]] = { box: '12 6 216 198', draw: (t) => { LOG.length = 0; return d[2](t); } };
})();

// ===== epaules =====
(() => {

const SKIN = '#E4E4E8', FAR = '#767983', SHIRT = '#B9BBC3', SHORTS = '#4A4E59', SHOE = '#F4F4F5',
  RED = '#E3171B', BG = '#1A1C20', PAD = '#565A66', FRAME = '#3F424A', METAL = '#A1A1AA', BAND = '#8FB4FF';
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function joint(a, b, l, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * side;
  return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h];
}
const dot = (p, r, fill, more = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${more}/>`;
const line = (pts, color, w) => `<polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function limb(a, ra, b, rb, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb)) return dot(a, ra, fill) + dot(b, rb, fill);
  const base = Math.atan2(dy, dx), off = Math.acos((ra - rb) / d);
  const pt = (p, r, s) => [p[0] + r * Math.cos(base + s * off), p[1] + r * Math.sin(base + s * off)].join();
  return dot(a, ra, fill) + dot(b, rb, fill) + `<polygon points="${pt(a, ra, 1)} ${pt(b, rb, 1)} ${pt(b, rb, -1)} ${pt(a, ra, -1)}" fill="${fill}"/>`;
}
const floor = (x = 120, r = 95) => `<ellipse cx="${x}" cy="196" rx="${r}" ry="4" fill="#101113"/>`;

/* ---------- Accessoires ---------- */
const barbell = (p) => dot(p, 18, '#23252B', `fill-opacity=".45" stroke="${METAL}" stroke-width="3.5"`) + dot(p, 10, 'none', 'stroke="#71717A" stroke-width="1.5"') + dot(p, 3.5, SHOE);
const dumbbell = (p) => dot(p, 9.5, PAD, `stroke="${METAL}" stroke-width="2.5"`) + dot(p, 3, SHOE);
const handle = (p) => dot(p, 4.5, METAL);
// Papillon à ressort : deux boucles en mousse autour d'une charnière (le ressort ne résiste qu'à la fermeture).
function wing(h, tip) {
  const u = unit(h, tip), p = [u[1], -u[0]], l = dist(h, tip), pt = (d, s) => add(add(h, u, d), p, s).join(' ');
  const path = (c, w) => `<path d="M${pt(7, 2.5)}L${pt(l - 6, 6.5)}Q${pt(l + 5, 0)} ${pt(l - 6, -6.5)}L${pt(7, -2.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return line([h, add(h, u, 9)], METAL, 2.5) + path(BG, 7) + path(PAD, 4.5);
}
const papillon = (h, a, b) => wing(h, a) + wing(h, b) + dot(h, 4.5, METAL);
// Disque de glisse posé au sol, sous le pied.
const slider = (x) => `<ellipse cx="${x}" cy="195" rx="13" ry="4" fill="${PAD}" stroke="${METAL}" stroke-width="2"/>`;
// Ressort d'extenseur : zigzag entre deux poignées.
function spring(a, b) {
  const u = unit(a, b), p = [u[1], -u[0]], n = 18, at = (i) => add(mix(a, b, i / n), p, i < 2 || i > n - 2 ? 0 : i % 2 ? 4 : -4);
  return line(Array.from({ length: n + 1 }, (_, i) => at(i)), METAL, 2);
}
// Barre à ressort : deux poignées, un ressort au milieu ; bow > 0 la plie vers le bas.
function flexBar(a, b, bow) {
  const d = `M${a.join(' ')}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 2 * bow} ${b.join(' ')}`;
  const path = (c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return path(BG, 8) + path(METAL, 5) + path(SHOE, 8, 'pathLength="10" stroke-dasharray="0 3.4 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 9"')
    + [[a, b], [b, a]].map(([p, q]) => line([p, add(p, unit(p, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bow]), 9)], PAD, 9)).join('');
}
// Bosu : demi-ballon posé au sol, sommet vers y = 177.
const bosu = (x, r = 36) => `<path d="M${x - r} 193C${x - r} 172 ${x + r} 172 ${x + r} 193Z" fill="#6B7080"/><rect x="${x - r - 2}" y="191" width="${2 * r + 4}" height="5" rx="2" fill="${METAL}"/>`;
// Petit ballon souple (pilates).
const softBall = (p, r = 13) => dot(p, r, '#6B7080', `stroke="${METAL}" stroke-width="2.5"`);
// Lest de cheville : manchon juste au-dessus du pied.
const lest = (ankle, knee) => { const a = mix(ankle, knee, .08), b = mix(ankle, knee, .24); return line([a, b], METAL, 14) + line([a, b], PAD, 10); };

/* ---------- Bonhomme de côté ---------- */
// n = côté « ventre » (1 ou -1) : sert aux pectoraux, au visage et aux cheveux.
const LOG = []; // longueurs des bras, pour l'auto-contrôle
function arm(sh, elbow, hand, far) {
  const upper = far ? FAR : SKIN;
  const z = Math.sqrt(Math.max(0, 29 ** 2 - dist(sh, elbow) ** 2)); // coude vers nous : raccourci, donc grossi
  const re = 5.4 + (far ? 0 : z * .15);
  return (far ? '' : limb(sh, 8.6, elbow, re + 1.4, BG) + limb(elbow, re + 1.4, hand, 5.2, BG))
    + limb(sh, 7.2, elbow, re, upper) + limb(sh, 7.6, mix(sh, elbow, .45), 6.4 + (re - 5.4) * .6, far ? FAR : SHIRT)
    + limb(elbow, re + .4, hand, 3.8, upper) + dot(hand, 5, upper);
}
function leg(hip, knee, ankle, toe, far) {
  const skin = far ? FAR : SKIN, u = unit(ankle, add(ankle, toe));
  return limb(hip, 10.5, knee, 7, skin) + limb(knee, 6.5, ankle, 3.8, skin)
    + limb(hip, 10.8, mix(hip, knee, .55), 9, far ? '#343741' : SHORTS)
    + limb(ankle, 4.6, add(ankle, u, 12), 3.4, far ? FAR : SHOE);
}
function side({ sh, hip, n, knee, ankle, toe = [1, .25], elbow, hand, vest, back = '', front = '', farLeg = [-7, -3], rear, farArm, mus, mid = '' }) {
  LOG.push([dist(sh, elbow), dist(elbow, hand)]);
  const u = unit(sh, hip), f = [-u[1] * n, u[0] * n]; // f : vers le ventre
  const shift = (p) => add(p, [-6, -4]), waist = mix(sh, hip, .58), chest = add(mix(sh, hip, .2), f, 2);
  const headC = add(add(sh, u, -27), f, 1), hd = unit([0, 0], add(add([0, 0], u, -1), f, -.8));
  const a0 = Math.atan2(hd[1], hd[0]), on = (a) => [headC[0] + 11.6 * Math.cos(a), headC[1] + 11.6 * Math.sin(a)].join(' ');
  return floor() + back
    + (rear ? leg(add(hip, [-3, -1]), rear[0], rear[1], toe, true) : leg(add(hip, farLeg), add(knee, farLeg), add(ankle, farLeg), toe, true))
    + (farArm ? arm(shift(sh), ...farArm, true) : arm(shift(sh), shift(elbow), shift(hand), true))
    + limb(add(headC, u, 7), 5.5, sh, 6.5, SKIN) + dot(headC, 11.5, SKIN)
    + `<path d="M${on(a0 - 1.7)}A11.6 11.6 0 0 1 ${on(a0 + 1.7)}Q${add(headC, hd, 3).join(' ')} ${on(a0 - 1.7)}z" fill="${SHORTS}"/>`
    + limb(sh, 13, waist, 9, SHIRT) + limb(chest, 11, waist, 9, SHIRT) + limb(waist, 9, hip, 11, SHIRT)
    + limb(mix(waist, hip, .7), 10, hip, 11.2, SHORTS)
    + (vest ? limb(add(sh, u, 4), 13.5, add(sh, u, 26), 11.5, '#2B2E36') : '')
    + (mus === 'epaules' ? '' : mus === 'dos' ? limb(add(add(sh, u, 9), f, -6), 7, add(add(sh, u, 33), f, -4), 3.5, RED) : limb(add(add(sh, u, 5), f, 7), 6, add(add(sh, u, 21), f, 6), 3.5, RED))
    + mid + leg(hip, knee, ankle, toe, false) + arm(sh, elbow, hand, false) + front;
}

/* ---------- Développés couchés, inclinés ---------- */
const flatBench = `<path d="M64 150V194M136 150V194M52 194h24M124 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="34" y="143" width="112" height="11" rx="5" fill="${PAD}"/>`;
function flat(t, { prop, vertical = false, back = '' }) {
  const sh = [80, 130], hip = [132, 134];
  const hand = vertical ? mix([92, 74], [92, 116], t) : mix([80, 72], [98, 115], t);
  const elbow = vertical ? mix([90, 102], [94, 145], t) : mix([80, 101], [103, 145], t);
  return side({ sh, hip, n: -1, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], elbow, hand, back: back + flatBench, front: prop(hand), farLeg: [-12, -2] });
}
const inclineBench = `<path d="M120 170V194M62 141V194M50 194h24M108 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`
  + line([[51, 121], [123, 163]], PAD, 11) + line([[123, 165], [144, 165]], PAD, 11);
function incline(t, prop) {
  const sh = [83, 124], hip = [128, 150];
  const hand = mix(add(sh, [2, -56]), add(sh, [14, -10]), t), elbow = mix(add(sh, [1, -29]), add(sh, [17, 20]), t);
  return side({ sh, hip, n: -1, knee: joint(hip, [174, 185], 45, -1), ankle: [174, 185], elbow, hand, back: inclineBench, front: prop(hand), farLeg: [-12, -2] });
}

/* ---------- Debout / assis ---------- */
function seatedPress(t) {
  const sh = [92, 100], hip = [92, 150], hand = mix([116, 110], [149, 108], t), elbow = mix([84, 121], [121, 106], t);
  const back = `<path d="M70 92V158M70 164h48M80 166V194M108 166V194M64 30V194M50 194h80" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + line([[75, 90], [75, 150]], PAD, 10) + line([[78, 164], [116, 164]], PAD, 10) + line([[64, 34], add(hand, [0, -8]), hand], METAL, 5);
  return side({ sh, hip, n: -1, knee: [137, 153], ankle: [140, 187], elbow, hand, back, front: handle(hand) });
}
function bandPress(t) {
  const sh = [104, 66], hip = [100, 116], hand = mix([124, 82], [161, 70], t), elbow = mix([93, 87], [133, 70], t);
  const band = (p) => line([[94, 73], p], BAND, 3.5);
  return side({ sh, hip, n: -1, knee: joint(hip, [128, 187], 41, -1), ankle: [128, 187], elbow, hand, rear: [mix(hip, [70, 186], .5), [70, 186]],
    front: band(hand) + handle(hand) });
}

/* ---------- Pompes ---------- */
// Corps rigide qui pivote autour des pieds : longueur constante du début à la fin.
function pushup(t, { from, to, hand, foot = [30, 180], vest, back = '', front }) {
  const a = (from + (to - from) * t) * Math.PI / 180, sh = add(foot, [Math.cos(a), Math.sin(a)], 143);
  const hip = mix(foot, sh, 90 / 143), knee = mix(foot, sh, 45 / 143), h = typeof hand === 'function' ? hand(t) : hand;
  return side({ sh, hip, n: -1, knee, ankle: foot, toe: [.15, 1], elbow: joint(sh, h, 29.5, 1), hand: h, vest, back, front: front ? front(h) : '', farLeg: [0, -5] });
}
const bench = `<path d="M150 158V194M196 158V194" stroke="${FRAME}" stroke-width="6" stroke-linecap="round"/><rect x="140" y="153" width="68" height="10" rx="5" fill="${PAD}"/>`;
const grips = `<path d="M158 184h24M161 184v11M179 184v11" stroke="${METAL}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const strap = (top, p) => line([top, p], METAL, 2.5) + handle(p);

/* ---------- Dips ---------- */
function dip(t, rings) {
  const sh = mix([121, 56], [130, 84], t), hand = [120, 112];
  const hip = add(sh, unit([0, 0], mix([-.15, 1], [-.4, 1], t)), 52), knee = add(hip, [4, 42]), ankle = add(knee, [-33, 11]);
  const back = rings ? line([[114, 0], add(hand, [-6, -12])], FAR, 2.5)
    : `<path d="M86 108H148M96 108V194M140 108V194M84 194h24M128 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const front = rings ? line([[121, 0], add(hand, [0, -10])], METAL, 2.5) + dot(hand, 11, 'none', 'stroke="#C9A36A" stroke-width="4"')
    : line([[84, 113], [158, 113]], METAL, 4.5) + dot(hand, 5, SKIN);
  return side({ sh, hip, n: -1, knee, ankle, toe: [-1, .5], elbow: joint(sh, hand, 29, 1), hand, back, front, farLeg: [-6, -4] });
}

/* ---------- Vue de face ---------- */
function fArm(sh, elbow, hand, grow = 0) {
  const re = 4.8 + grow * 2.6;
  return limb(sh, 7.6, elbow, re + .9, BG) + limb(elbow, re + .9, hand, 3.6 + grow * 2, BG)
    + limb(sh, 6.8, elbow, re, SKIN) + limb(elbow, re + .4, hand, 3.4 + grow * 2, SKIN)
    + limb(sh, 8, mix(sh, elbow, .4), 6.4 + grow, SHIRT) + dot(hand, 4.5 + grow * 2, SKIN);
}
const fHead = (y = 38) => dot([120, y], 12, SKIN) + `<path d="M108 ${y}a12 12 0 0 1 24 0q-12-9-24 0z" fill="${SHORTS}"/>`;
const fChest = limb([117, 68], 5, [105, 70], 8, RED) + limb([123, 68], 5, [135, 70], 8, RED);
const fTorso = `<path d="M100 58Q120 52 140 58L134 86L132 108H108L106 86Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="5" stroke-linejoin="round"/>`;
function fStanding(back, arms, front = '') {
  const leg = (s) => {
    const hip = [120 + s * 8, 116], knee = [120 + s * 12, 152], ankle = [120 + s * 15, 187];
    return limb(hip, 9.5, knee, 6, SKIN) + limb(knee, 6, ankle, 3.6, SKIN) + limb(hip, 10, mix(hip, knee, .55), 8, SHORTS)
      + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  };
  return floor(120, 45) + back + leg(-1) + leg(1) + limb([120, 48], 5, [120, 62], 6, SKIN) + fTorso
    + `<path d="M108 105h24l3 15h-30z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="3" stroke-linejoin="round"/>` + fHead() + arms + front;
}
const both = (fn) => [-1, 1].map(fn).join('');
const mx = (s, p) => [120 + s * p[0], p[1]]; // point donné par rapport à l'axe du corps
function cableFly(t) {
  const hand = [mix([72, 52], [6, 106], t)[0] + 14 * Math.sin(Math.PI * t), mix([72, 52], [6, 106], t)[1]];
  const elbow = mix([47, 62], [27, 88], t);
  const rig = both((s) => line([mx(s, [96, 20]), mx(s, [96, 194])], FRAME, 6) + dot(mx(s, [93, 30]), 5, METAL));
  return fStanding(rig + both((s) => line([mx(s, [93, 30]), mx(s, hand)], METAL, 1.8)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t * .6) + handle(mx(s, hand))));
}
function bandFly(t) {
  const hand = mix([76, 70], [5, 78], t), elbow = mix([48, 70], [24, 82], t);
  return fStanding(both((s) => line([[120, 66], mx(s, hand)], BAND, 3.5)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t) + handle(mx(s, hand))));
}
function pecDeck(t) {
  // Assis : bras à l'horizontale, avant-bras verticaux, les coudes se referment devant la poitrine.
  const a = (8 + 100 * t) * Math.PI / 180, ex = 20 + 30 * Math.cos(a), elbow = [ex, 82 + 6 * Math.sin(a)], hand = [ex - 1, elbow[1] - 26];
  const back = `<rect x="96" y="44" width="48" height="96" rx="10" fill="${FRAME}"/><path d="M58 16H182M90 146V194M150 146V194M76 194h88" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + both((s) => line([mx(s, [50, 17]), mx(s, hand)], METAL, 4));
  const legs = both((s) => {
    const knee = mx(s, [22, 140]), ankle = mx(s, [24, 187]);
    return limb(mx(s, [9, 122]), 11, knee, 8, SHORTS) + limb(knee, 6, ankle, 3.8, SKIN) + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  });
  return floor(120, 60) + back + `<rect x="94" y="126" width="52" height="12" rx="6" fill="${PAD}"/>` + limb([120, 50], 5, [120, 64], 6, SKIN)
    + `<g transform="translate(0 4)">${fTorso}</g>` + `<g transform="translate(0 4)">${fChest}</g>` + fHead(40) + legs
    + both((s) => fArm(mx(s, [20, 66]), mx(s, elbow), mx(s, hand), Math.sin(a) * .7)
      + line([mx(s, [ex - 2, elbow[1] - 4]), mx(s, [ex - 2, elbow[1] - 26])], PAD, 7));
}
function benchFly(t) {
  // Allongé, vu depuis la tête : les bras décrivent un arc, coudes légèrement fléchis (angle constant).
  const a = 4 + 90 * t;
  const pt = (p, l, deg) => [p[0] + l * Math.sin(deg * Math.PI / 180), p[1] - l * Math.cos(deg * Math.PI / 180)];
  const sh = [21, 132], elbow = pt(sh, 30, a + 4), hand = pt(elbow, 28, a - 14);
  const legs = both((s) => limb(mx(s, [12, 136]), 9, mx(s, [34, 126]), 7, SHORTS) + limb(mx(s, [34, 126]), 6, mx(s, [38, 188]), 4, FAR)
    + `<path d="M${120 + s * 38 - 6} 186h12l2 9h-16z" fill="${METAL}"/>`);
  return floor(120, 60) + `<path d="M108 156V194M132 156V194M96 194h48" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>` + legs
    + `<rect x="98" y="145" width="44" height="12" rx="6" fill="${PAD}"/>`
    + `<path d="M98 130Q120 118 142 130L137 145H103Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + limb([116, 127], 5, [105, 130], 7.5, RED) + limb([124, 127], 5, [135, 130], 7.5, RED)
    + dot([120, 140], 13, SKIN) + dot([120, 140], 13, SHORTS, 'fill-opacity=".92"')
    + both((s) => fArm(mx(s, sh), mx(s, elbow), mx(s, hand)) + dumbbell(mx(s, hand)));
}

// Vu de face : les mains se rapprochent, la barre plie.
function barChest(t) {
  const hand = mix([31, 82], [9, 82], t), elbow = mix([46, 90], [31, 93], t);
  return fStanding('', '', flexBar(mx(-1, hand), mx(1, hand), 30 * t) + both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), .3)));
}

/* ---------- Épaules (14) ---------- */
// Deltoïde qui suit le bras.
const delt = (sh, elbow) => limb(add(sh, [0, -1]), 6.8, mix(sh, elbow, .55), 3, RED);
const man = (o) => side({ n: -1, mus: 'epaules', ...o, front: delt(o.sh, o.elbow) + (o.front || '') });
const rod = (pts, w = 6, c = FRAME) => line(pts, c, w);
function upright(o, x = 104) {
  const sh = [x - 2, 66], hip = [x, 116], ankle = [x + 4, 187];
  return { sh, hip, knee: joint(hip, ankle, 36.5, -1), ankle, ...o };
}

/* Développés */
function pressArms(sh, t) {
  return { hand: mix(add(sh, [14, -10]), add(sh, [8, -57]), t), elbow: mix(add(sh, [16, 18]), add(sh, [6, -29]), t) };
}
function dbPress(t) {
  const a = pressArms([102, 66], t);
  return man(upright({ ...a, front: dumbbell(a.hand) }));
}
function barPress(t) {
  // La barre contourne le visage puis se place au-dessus de la tête.
  const hand = add(mix([119, 71], [105, 10], t), [8 * Math.sin(Math.PI * t), 0]), elbow = mix([113, 96], [104, 38], t);
  return man(upright({ hand, elbow, front: barbell(hand) }));
}
function machinePress(t) {
  const sh = [92, 100], hip = [92, 150], a = pressArms(sh, t);
  const back = rod([[70, 92], [70, 158]], 7) + rod([[70, 164], [118, 164]], 7) + rod([[80, 166], [80, 194]], 7) + rod([[108, 166], [108, 194]], 7)
    + rod([[62, 194], [130, 194]], 7) + rod([[75, 90], [75, 150]], 10, PAD) + rod([[78, 164], [116, 164]], 10, PAD);
  return man({ sh, hip, knee: [137, 153], ankle: [140, 187], ...a, back, front: line([[79, 144], a.hand], METAL, 5) + dot([79, 144], 5, FRAME) + handle(a.hand) });
}
function bandPressUp(t) {
  const a = pressArms([102, 66], t);
  return man(upright({ ...a, front: line([[110, 193], a.hand], BAND, 3.5) + handle(a.hand) }));
}

/* Tirages vers le visage */
function facePull(t, band) {
  const hand = mix([158, 52], [117, 40], t), elbow = mix([130, 59], [88, 52], t), top = [196, 46];
  return man(upright({ hand, elbow, back: rod([[196, 194], [196, 34]]),
    front: line([top, hand], band ? BAND : METAL, band ? 3.5 : 1.8) + (band ? '' : dot(top, 5, METAL)) + handle(hand) }));
}

function frontRaise(t) {
  const sh = [102, 66], a = (8 + 107 * t) * Math.PI / 180, at = (l) => add(sh, [Math.sin(a), Math.cos(a)], l);
  const hand = at(56), disc = `<ellipse cx="${hand[0]}" cy="${hand[1]}" rx="5" ry="17" fill="${PAD}" stroke="${METAL}" stroke-width="2.5"/>`;
  return man(upright({ elbow: at(28.5), hand, front: disc + dot(hand, 4.5, SKIN) }));
}
function pike(t) {
  const ankle = [52, 182], hip = mix([108, 108], [122, 124], t), sh = add(hip, unit([0, 0], mix([34, 40], [31, 42], t)), 52);
  const hand = [182, 190], elbow = mix(mix(sh, hand, .5), [169, 167], t);
  return man({ sh, hip, knee: mix(ankle, hip, .5), ankle, toe: [.3, 1], elbow, hand, farLeg: [0, -5] });
}
function landminePress(t) {
  const sh = [102, 68], hip = [100, 116], hand = mix([120, 66], [143, 28], t), elbow = mix([108, 95], mix(sh, [143, 28], .5), t);
  const pivot = [216, 192], end = add(hand, unit(pivot, hand), 9), rest = [112, 122];
  return man({ sh, hip, knee: joint(hip, [128, 187], 41, -1), ankle: [128, 187], rear: [mix(hip, [70, 186], .5), [70, 186]],
    elbow, hand, farArm: [joint(sh, rest, 29.5, 1), rest], back: dot(pivot, 7, FRAME),
    front: rod([pivot, end], 4.5, METAL) + dot(end, 8.5, '#23252B', `fill-opacity=".6" stroke="${METAL}" stroke-width="3"`) + dot(hand, 5, SKIN) });
}

/* Vue de face : bras qui montent sur les côtés (longueurs constantes). */
const polar = (p, len, deg, s) => [p[0] + s * len * Math.sin(deg * Math.PI / 180), p[1] + len * Math.cos(deg * Math.PI / 180)];
function raiseArm(s, t, { top = 64, work = true } = {}) {
  const sh = [120 + s * 20, top], a = 11 + 76 * (work ? t : 0), elbow = polar(sh, 30, a, s), hand = polar(elbow, 27, a - 8, s);
  return { hand, svg: fArm(sh, elbow, hand) + (work ? delt(sh, elbow) : '') };
}
function latRaise(t, kind) {
  const l = raiseArm(-1, t), r = raiseArm(1, t, { work: kind !== 'poulie' });
  if (kind === 'poulie') {
    const low = [196, 184];
    return fStanding(rod([[204, 194], [204, 150]]) + dot(low, 5, METAL), l.svg + r.svg, line([low, l.hand], METAL, 1.8) + handle(l.hand));
  }
  if (kind === 'elastique') {
    return fStanding('', l.svg + r.svg, line([[105, 193], l.hand], BAND, 3.5) + line([[135, 193], r.hand], BAND, 3.5)
      + line([[105, 193], [135, 193]], BAND, 3.5) + handle(l.hand) + handle(r.hand));
  }
  return fStanding('', l.svg + r.svg, dumbbell(l.hand) + dumbbell(r.hand));
}
function reverseFly(t) {
  // Buste penché vu de face : le torse paraît court, la tête passe devant.
  const arms = [-1, 1].map((s) => {
    const sh = [120 + s * 22, 86], a = 3 + 84 * t, elbow = polar(sh, 30, a + 6, s), hand = polar(elbow, 27, a - 6, s);
    return fArm(sh, elbow, hand) + delt(sh, elbow) + dumbbell(hand);
  }).join('');
  const legs = [-1, 1].map((s) => limb([120 + s * 11, 118], 9.5, [120 + s * 19, 153], 6.5, SHORTS) + limb([120 + s * 19, 153], 6, [120 + s * 16, 187], 3.8, SKIN)
    + `<path d="M${115 + s * 16} 186h10l3 10h-16z" fill="${SHOE}"/>`).join('');
  return floor(120, 50) + legs + `<path d="M99 82Q120 74 141 82L132 116H108Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M108 112h24l2 10h-28z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="4" stroke-linejoin="round"/>`
    + dot([120, 74], 13, SKIN) + `<path d="M107 74a13 13 0 0 1 26 0q-13 7-26 0z" fill="${SHORTS}"/>` + arms;
}
function ytw(t) {
  // Vu de dessus, allongé sur le ventre : t = 0 donne Y, 0,5 donne T, 1 donne W.
  // Angles (bras, avant-bras) depuis la direction des pieds : longueurs d'os toujours égales à 30 et 27.
  const poses = [[145, 145], [90, 90], [55, 150]];
  const k = Math.min(1, Math.floor(t * 2)), u = t * 2 - k, [up, fore] = mix(poses[k], poses[k + 1], u);
  const arms = [-1, 1].map((s) => {
    const sh = [120 + s * 20, 68], elbow = polar(sh, 30, up, s), hand = polar(elbow, 27, fore, s);
    return fArm(sh, elbow, hand) + delt(sh, elbow);
  }).join('');
  const legs = [-1, 1].map((s) => limb([120 + s * 9, 122], 9.5, [120 + s * 11, 158], 6, SKIN) + limb([120 + s * 11, 158], 6, [120 + s * 12, 190], 3.6, SKIN)
    + limb([120 + s * 9, 120], 10, [120 + s * 10, 140], 8, SHORTS) + limb([120 + s * 12, 190], 4.5, [120 + s * 13, 199], 3.5, SHOE)).join('');
  return `<rect x="62" y="6" width="116" height="196" rx="14" fill="#22242A"/>` + legs
    + `<path d="M100 62Q120 56 140 62L133 92L131 112H109L107 92Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M109 110h22l3 13h-28z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="4" stroke-linejoin="round"/>`
    + arms + dot([120, 44], 12, SHORTS);
}

// Bras tendus devant : on écarte l'extenseur à hauteur de poitrine.
function chestPull(t) {
  const hand = mix([14, 80], [76, 70], t), elbow = mix([27, 83], [48, 71], t);
  const arms = [-1, 1].map((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), 1 - t) + delt(mx(s, [20, 64]), mx(s, elbow)) + handle(mx(s, hand))).join('');
  return fStanding('', arms, spring(mx(-1, hand), mx(1, hand)));
}

const DEMOS = [
  ['ext_ecarte', 'Écartement devant à l’extenseur', chestPull],
  ['ytw', 'Y-T-W allongé (vu de dessus)', ytw],
  ['dm_halteres', 'Développé militaire haltères', dbPress],
  ['dm_barre', 'Développé militaire barre', barPress],
  ['dm_machine', 'Développé épaules à la machine', machinePress],
  ['dm_elastique', 'Développé épaules à l’élastique', bandPressUp],
  ['elev_lat', 'Élévations latérales haltères', (t) => latRaise(t)],
  ['elev_lat_poulie', 'Élévations latérales à la poulie', (t) => latRaise(t, 'poulie')],
  ['elev_lat_elastique', 'Élévations latérales à l’élastique', (t) => latRaise(t, 'elastique')],
  ['oiseau', 'Oiseau haltères', reverseFly],
  ['face_pull', 'Face pull à la poulie', (t) => facePull(t)],
  ['face_pull_elastique', 'Face pull à l’élastique', (t) => facePull(t, true)],
  ['pike_pushup', 'Pompes piquées', pike],
  ['landmine_press', 'Développé landmine', landminePress],
  ['elev_front_disque', 'Élévation frontale au disque', frontRaise],
];


for (const d of DEMOS) ALL[d[0]] = { box: '12 -10 216 214', draw: (t) => { LOG.length = 0; return d[2](t); } };
})();

// ===== bras =====
(() => {

const SKIN = '#E4E4E8', FAR = '#767983', SHIRT = '#B9BBC3', SHORTS = '#4A4E59', SHOE = '#F4F4F5',
  RED = '#E3171B', BG = '#1A1C20', PAD = '#565A66', FRAME = '#3F424A', METAL = '#A1A1AA', BAND = '#8FB4FF';
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function joint(a, b, l, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * side;
  return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h];
}
const dot = (p, r, fill, more = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${more}/>`;
const line = (pts, color, w) => `<polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function limb(a, ra, b, rb, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb)) return dot(a, ra, fill) + dot(b, rb, fill);
  const base = Math.atan2(dy, dx), off = Math.acos((ra - rb) / d);
  const pt = (p, r, s) => [p[0] + r * Math.cos(base + s * off), p[1] + r * Math.sin(base + s * off)].join();
  return dot(a, ra, fill) + dot(b, rb, fill) + `<polygon points="${pt(a, ra, 1)} ${pt(b, rb, 1)} ${pt(b, rb, -1)} ${pt(a, ra, -1)}" fill="${fill}"/>`;
}
const floor = (x = 120, r = 95) => `<ellipse cx="${x}" cy="196" rx="${r}" ry="4" fill="#101113"/>`;

/* ---------- Accessoires ---------- */
const barbell = (p) => dot(p, 18, '#23252B', `fill-opacity=".45" stroke="${METAL}" stroke-width="3.5"`) + dot(p, 10, 'none', 'stroke="#71717A" stroke-width="1.5"') + dot(p, 3.5, SHOE);
const dumbbell = (p) => dot(p, 9.5, PAD, `stroke="${METAL}" stroke-width="2.5"`) + dot(p, 3, SHOE);
const handle = (p) => dot(p, 4.5, METAL);
// Papillon à ressort : deux boucles en mousse autour d'une charnière (le ressort ne résiste qu'à la fermeture).
function wing(h, tip) {
  const u = unit(h, tip), p = [u[1], -u[0]], l = dist(h, tip), pt = (d, s) => add(add(h, u, d), p, s).join(' ');
  const path = (c, w) => `<path d="M${pt(7, 2.5)}L${pt(l - 6, 6.5)}Q${pt(l + 5, 0)} ${pt(l - 6, -6.5)}L${pt(7, -2.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return line([h, add(h, u, 9)], METAL, 2.5) + path(BG, 7) + path(PAD, 4.5);
}
const papillon = (h, a, b) => wing(h, a) + wing(h, b) + dot(h, 4.5, METAL);
// Disque de glisse posé au sol, sous le pied.
const slider = (x) => `<ellipse cx="${x}" cy="195" rx="13" ry="4" fill="${PAD}" stroke="${METAL}" stroke-width="2"/>`;
// Ressort d'extenseur : zigzag entre deux poignées.
function spring(a, b) {
  const u = unit(a, b), p = [u[1], -u[0]], n = 18, at = (i) => add(mix(a, b, i / n), p, i < 2 || i > n - 2 ? 0 : i % 2 ? 4 : -4);
  return line(Array.from({ length: n + 1 }, (_, i) => at(i)), METAL, 2);
}
// Barre à ressort : deux poignées, un ressort au milieu ; bow > 0 la plie vers le bas.
function flexBar(a, b, bow) {
  const d = `M${a.join(' ')}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 2 * bow} ${b.join(' ')}`;
  const path = (c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return path(BG, 8) + path(METAL, 5) + path(SHOE, 8, 'pathLength="10" stroke-dasharray="0 3.4 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 9"')
    + [[a, b], [b, a]].map(([p, q]) => line([p, add(p, unit(p, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bow]), 9)], PAD, 9)).join('');
}
// Bosu : demi-ballon posé au sol, sommet vers y = 177.
const bosu = (x, r = 36) => `<path d="M${x - r} 193C${x - r} 172 ${x + r} 172 ${x + r} 193Z" fill="#6B7080"/><rect x="${x - r - 2}" y="191" width="${2 * r + 4}" height="5" rx="2" fill="${METAL}"/>`;
// Petit ballon souple (pilates).
const softBall = (p, r = 13) => dot(p, r, '#6B7080', `stroke="${METAL}" stroke-width="2.5"`);
// Lest de cheville : manchon juste au-dessus du pied.
const lest = (ankle, knee) => { const a = mix(ankle, knee, .08), b = mix(ankle, knee, .24); return line([a, b], METAL, 14) + line([a, b], PAD, 10); };

/* ---------- Bonhomme de côté ---------- */
// n = côté « ventre » (1 ou -1) : sert aux pectoraux, au visage et aux cheveux.
const LOG = []; // longueurs des bras, pour l'auto-contrôle
function arm(sh, elbow, hand, far) {
  const upper = far ? FAR : SKIN;
  const z = Math.sqrt(Math.max(0, 29 ** 2 - dist(sh, elbow) ** 2)); // coude vers nous : raccourci, donc grossi
  const re = 5.4 + (far ? 0 : z * .15);
  return (far ? '' : limb(sh, 8.6, elbow, re + 1.4, BG) + limb(elbow, re + 1.4, hand, 5.2, BG))
    + limb(sh, 7.2, elbow, re, upper) + limb(sh, 7.6, mix(sh, elbow, .45), 6.4 + (re - 5.4) * .6, far ? FAR : SHIRT)
    + limb(elbow, re + .4, hand, 3.8, upper) + dot(hand, 5, upper);
}
function leg(hip, knee, ankle, toe, far) {
  const skin = far ? FAR : SKIN, u = unit(ankle, add(ankle, toe));
  return limb(hip, 10.5, knee, 7, skin) + limb(knee, 6.5, ankle, 3.8, skin)
    + limb(hip, 10.8, mix(hip, knee, .55), 9, far ? '#343741' : SHORTS)
    + limb(ankle, 4.6, add(ankle, u, 12), 3.4, far ? FAR : SHOE);
}
function side({ sh, hip, n, knee, ankle, toe = [1, .25], elbow, hand, vest, back = '', front = '', farLeg = [-7, -3], rear, farArm, mus, mid = '' }) {
  LOG.push([dist(sh, elbow), dist(elbow, hand)]);
  const u = unit(sh, hip), f = [-u[1] * n, u[0] * n]; // f : vers le ventre
  const shift = (p) => add(p, [-6, -4]), waist = mix(sh, hip, .58), chest = add(mix(sh, hip, .2), f, 2);
  const headC = add(add(sh, u, -27), f, 1), hd = unit([0, 0], add(add([0, 0], u, -1), f, -.8));
  const a0 = Math.atan2(hd[1], hd[0]), on = (a) => [headC[0] + 11.6 * Math.cos(a), headC[1] + 11.6 * Math.sin(a)].join(' ');
  return floor() + back
    + (rear ? leg(add(hip, [-3, -1]), rear[0], rear[1], toe, true) : leg(add(hip, farLeg), add(knee, farLeg), add(ankle, farLeg), toe, true))
    + (farArm ? arm(shift(sh), ...farArm, true) : arm(shift(sh), shift(elbow), shift(hand), true))
    + limb(add(headC, u, 7), 5.5, sh, 6.5, SKIN) + dot(headC, 11.5, SKIN)
    + `<path d="M${on(a0 - 1.7)}A11.6 11.6 0 0 1 ${on(a0 + 1.7)}Q${add(headC, hd, 3).join(' ')} ${on(a0 - 1.7)}z" fill="${SHORTS}"/>`
    + limb(sh, 13, waist, 9, SHIRT) + limb(chest, 11, waist, 9, SHIRT) + limb(waist, 9, hip, 11, SHIRT)
    + limb(mix(waist, hip, .7), 10, hip, 11.2, SHORTS)
    + (vest ? limb(add(sh, u, 4), 13.5, add(sh, u, 26), 11.5, '#2B2E36') : '')
    + (MUS ? '' : mus === 'dos' ? limb(add(add(sh, u, 9), f, -6), 7, add(add(sh, u, 33), f, -4), 3.5, RED) : limb(add(add(sh, u, 5), f, 7), 6, add(add(sh, u, 21), f, 6), 3.5, RED))
    + mid + leg(hip, knee, ankle, toe, false) + arm(sh, elbow, hand, false) + biceps(sh, elbow, hand, -n) + front;
}

/* ---------- Développés couchés, inclinés ---------- */
const flatBench = `<path d="M64 150V194M136 150V194M52 194h24M124 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="34" y="143" width="112" height="11" rx="5" fill="${PAD}"/>`;
function flat(t, { prop, vertical = false, back = '' }) {
  const sh = [80, 130], hip = [132, 134];
  const hand = vertical ? mix([92, 74], [92, 116], t) : mix([80, 72], [98, 115], t);
  const elbow = vertical ? mix([90, 102], [94, 145], t) : mix([80, 101], [103, 145], t);
  return side({ sh, hip, n: -1, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], elbow, hand, back: back + flatBench, front: prop(hand), farLeg: [-12, -2] });
}
const inclineBench = `<path d="M120 170V194M62 141V194M50 194h24M108 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`
  + line([[51, 121], [123, 163]], PAD, 11) + line([[123, 165], [144, 165]], PAD, 11);
function incline(t, prop) {
  const sh = [83, 124], hip = [128, 150];
  const hand = mix(add(sh, [2, -56]), add(sh, [14, -10]), t), elbow = mix(add(sh, [1, -29]), add(sh, [17, 20]), t);
  return side({ sh, hip, n: -1, knee: joint(hip, [174, 185], 45, -1), ankle: [174, 185], elbow, hand, back: inclineBench, front: prop(hand), farLeg: [-12, -2] });
}

/* ---------- Debout / assis ---------- */
function seatedPress(t) {
  const sh = [92, 100], hip = [92, 150], hand = mix([116, 110], [149, 108], t), elbow = mix([84, 121], [121, 106], t);
  const back = `<path d="M70 92V158M70 164h48M80 166V194M108 166V194M64 30V194M50 194h80" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + line([[75, 90], [75, 150]], PAD, 10) + line([[78, 164], [116, 164]], PAD, 10) + line([[64, 34], add(hand, [0, -8]), hand], METAL, 5);
  return side({ sh, hip, n: -1, knee: [137, 153], ankle: [140, 187], elbow, hand, back, front: handle(hand) });
}
function bandPress(t) {
  const sh = [104, 66], hip = [100, 116], hand = mix([124, 82], [161, 70], t), elbow = mix([93, 87], [133, 70], t);
  const band = (p) => line([[94, 73], p], BAND, 3.5);
  return side({ sh, hip, n: -1, knee: joint(hip, [128, 187], 41, -1), ankle: [128, 187], elbow, hand, rear: [mix(hip, [70, 186], .5), [70, 186]],
    front: band(hand) + handle(hand) });
}

/* ---------- Pompes ---------- */
// Corps rigide qui pivote autour des pieds : longueur constante du début à la fin.
function pushup(t, { from, to, hand, foot = [30, 180], vest, back = '', front }) {
  const a = (from + (to - from) * t) * Math.PI / 180, sh = add(foot, [Math.cos(a), Math.sin(a)], 143);
  const hip = mix(foot, sh, 90 / 143), knee = mix(foot, sh, 45 / 143), h = typeof hand === 'function' ? hand(t) : hand;
  return side({ sh, hip, n: -1, knee, ankle: foot, toe: [.15, 1], elbow: joint(sh, h, 29.5, 1), hand: h, vest, back, front: front ? front(h) : '', farLeg: [0, -5] });
}
const bench = `<path d="M150 158V194M196 158V194" stroke="${FRAME}" stroke-width="6" stroke-linecap="round"/><rect x="140" y="153" width="68" height="10" rx="5" fill="${PAD}"/>`;
const grips = `<path d="M158 184h24M161 184v11M179 184v11" stroke="${METAL}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const strap = (top, p) => line([top, p], METAL, 2.5) + handle(p);

/* ---------- Dips ---------- */
function dip(t, rings) {
  const sh = mix([121, 56], [130, 84], t), hand = [120, 112];
  const hip = add(sh, unit([0, 0], mix([-.15, 1], [-.4, 1], t)), 52), knee = add(hip, [4, 42]), ankle = add(knee, [-33, 11]);
  const back = rings ? line([[114, 0], add(hand, [-6, -12])], FAR, 2.5)
    : `<path d="M86 108H148M96 108V194M140 108V194M84 194h24M128 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const front = rings ? line([[121, 0], add(hand, [0, -10])], METAL, 2.5) + dot(hand, 11, 'none', 'stroke="#C9A36A" stroke-width="4"')
    : line([[84, 113], [158, 113]], METAL, 4.5) + dot(hand, 5, SKIN);
  return side({ sh, hip, n: -1, knee, ankle, toe: [-1, .5], elbow: joint(sh, hand, 29, 1), hand, back, front, farLeg: [-6, -4] });
}

/* ---------- Vue de face ---------- */
function fArm(sh, elbow, hand, grow = 0) {
  const re = 4.8 + grow * 2.6;
  return limb(sh, 7.6, elbow, re + .9, BG) + limb(elbow, re + .9, hand, 3.6 + grow * 2, BG)
    + limb(sh, 6.8, elbow, re, SKIN) + limb(elbow, re + .4, hand, 3.4 + grow * 2, SKIN)
    + limb(sh, 8, mix(sh, elbow, .4), 6.4 + grow, SHIRT) + dot(hand, 4.5 + grow * 2, SKIN);
}
const fHead = (y = 38) => dot([120, y], 12, SKIN) + `<path d="M108 ${y}a12 12 0 0 1 24 0q-12-9-24 0z" fill="${SHORTS}"/>`;
const fChest = limb([117, 68], 5, [105, 70], 8, RED) + limb([123, 68], 5, [135, 70], 8, RED);
const fTorso = `<path d="M100 58Q120 52 140 58L134 86L132 108H108L106 86Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="5" stroke-linejoin="round"/>`;
function fStanding(back, arms, front = '') {
  const leg = (s) => {
    const hip = [120 + s * 8, 116], knee = [120 + s * 12, 152], ankle = [120 + s * 15, 187];
    return limb(hip, 9.5, knee, 6, SKIN) + limb(knee, 6, ankle, 3.6, SKIN) + limb(hip, 10, mix(hip, knee, .55), 8, SHORTS)
      + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  };
  return floor(120, 45) + back + leg(-1) + leg(1) + limb([120, 48], 5, [120, 62], 6, SKIN) + fTorso
    + `<path d="M108 105h24l3 15h-30z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="3" stroke-linejoin="round"/>` + fHead() + arms + front;
}
const both = (fn) => [-1, 1].map(fn).join('');
const mx = (s, p) => [120 + s * p[0], p[1]]; // point donné par rapport à l'axe du corps
function cableFly(t) {
  const hand = [mix([72, 52], [6, 106], t)[0] + 14 * Math.sin(Math.PI * t), mix([72, 52], [6, 106], t)[1]];
  const elbow = mix([47, 62], [27, 88], t);
  const rig = both((s) => line([mx(s, [96, 20]), mx(s, [96, 194])], FRAME, 6) + dot(mx(s, [93, 30]), 5, METAL));
  return fStanding(rig + both((s) => line([mx(s, [93, 30]), mx(s, hand)], METAL, 1.8)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t * .6) + handle(mx(s, hand))));
}
function bandFly(t) {
  const hand = mix([76, 70], [5, 78], t), elbow = mix([48, 70], [24, 82], t);
  return fStanding(both((s) => line([[120, 66], mx(s, hand)], BAND, 3.5)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t) + handle(mx(s, hand))));
}
function pecDeck(t) {
  // Assis : bras à l'horizontale, avant-bras verticaux, les coudes se referment devant la poitrine.
  const a = (8 + 100 * t) * Math.PI / 180, ex = 20 + 30 * Math.cos(a), elbow = [ex, 82 + 6 * Math.sin(a)], hand = [ex - 1, elbow[1] - 26];
  const back = `<rect x="96" y="44" width="48" height="96" rx="10" fill="${FRAME}"/><path d="M58 16H182M90 146V194M150 146V194M76 194h88" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + both((s) => line([mx(s, [50, 17]), mx(s, hand)], METAL, 4));
  const legs = both((s) => {
    const knee = mx(s, [22, 140]), ankle = mx(s, [24, 187]);
    return limb(mx(s, [9, 122]), 11, knee, 8, SHORTS) + limb(knee, 6, ankle, 3.8, SKIN) + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  });
  return floor(120, 60) + back + `<rect x="94" y="126" width="52" height="12" rx="6" fill="${PAD}"/>` + limb([120, 50], 5, [120, 64], 6, SKIN)
    + `<g transform="translate(0 4)">${fTorso}</g>` + `<g transform="translate(0 4)">${fChest}</g>` + fHead(40) + legs
    + both((s) => fArm(mx(s, [20, 66]), mx(s, elbow), mx(s, hand), Math.sin(a) * .7)
      + line([mx(s, [ex - 2, elbow[1] - 4]), mx(s, [ex - 2, elbow[1] - 26])], PAD, 7));
}
function benchFly(t) {
  // Allongé, vu depuis la tête : les bras décrivent un arc, coudes légèrement fléchis (angle constant).
  const a = 4 + 90 * t;
  const pt = (p, l, deg) => [p[0] + l * Math.sin(deg * Math.PI / 180), p[1] - l * Math.cos(deg * Math.PI / 180)];
  const sh = [21, 132], elbow = pt(sh, 30, a + 4), hand = pt(elbow, 28, a - 14);
  const legs = both((s) => limb(mx(s, [12, 136]), 9, mx(s, [34, 126]), 7, SHORTS) + limb(mx(s, [34, 126]), 6, mx(s, [38, 188]), 4, FAR)
    + `<path d="M${120 + s * 38 - 6} 186h12l2 9h-16z" fill="${METAL}"/>`);
  return floor(120, 60) + `<path d="M108 156V194M132 156V194M96 194h48" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>` + legs
    + `<rect x="98" y="145" width="44" height="12" rx="6" fill="${PAD}"/>`
    + `<path d="M98 130Q120 118 142 130L137 145H103Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + limb([116, 127], 5, [105, 130], 7.5, RED) + limb([124, 127], 5, [135, 130], 7.5, RED)
    + dot([120, 140], 13, SKIN) + dot([120, 140], 13, SHORTS, 'fill-opacity=".92"')
    + both((s) => fArm(mx(s, sh), mx(s, elbow), mx(s, hand)) + dumbbell(mx(s, hand)));
}

// Vu de face : les mains se rapprochent, la barre plie.
function barChest(t) {
  const hand = mix([31, 82], [9, 82], t), elbow = mix([46, 90], [31, 93], t);
  return fStanding('', '', flexBar(mx(-1, hand), mx(1, hand), 30 * t) + both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), .3)));
}

/* ---------- Bras (24) ---------- */
let MUS = 'biceps';
// Muscle du bras : biceps devant, triceps derrière, avant-bras sous le coude.
function biceps(sh, elbow, hand, k) {
  if (MUS === 'avantbras') return limb(mix(elbow, hand, .08), 4.8, mix(elbow, hand, .62), 2.8, RED);
  const u = unit(sh, elbow), p = [u[1] * k, -u[0] * k], s = MUS === 'biceps' ? 3 : -3;
  return limb(add(mix(sh, elbow, .22), p, s), 4.4, add(mix(sh, elbow, .82), p, s), 2.8, RED);
}
// Angles mesurés depuis la verticale basse, positifs vers l'avant : os de longueur fixe.
const dir = (p, deg, l = 29) => [p[0] + l * Math.sin(deg * Math.PI / 180), p[1] + l * Math.cos(deg * Math.PI / 180)];
const fk = (sh, up, fore) => { const elbow = dir(sh, up); return { sh, elbow, hand: dir(elbow, fore) }; };
const lerp = (a, b, t) => a + (b - a) * t;
const rod = (pts, w = 6, c = FRAME) => line(pts, c, w);
const man = (o) => side({ n: -1, ...o });
function stand(o) {
  const hip = [104, 116], ankle = [108, 187];
  return man({ hip, knee: joint(hip, ankle, 36.5, -1), ankle, ...o });
}
const SH = [102, 66];
const kettle = (p) => `<path d="M${p[0] - 6} ${p[1] + 8}q-2 -11 6 -11t6 11" fill="none" stroke="${METAL}" stroke-width="4"/>` + dot(add(p, [0, 14]), 10, PAD, `stroke="${METAL}" stroke-width="2.5"`);
// Prise marteau : l'haltère se voit sur toute sa longueur, perpendiculaire à l'avant-bras.
function hammer(elbow, hand) {
  const u = unit(elbow, hand), p = [u[1], -u[0]], a = add(hand, p, 11), b = add(hand, p, -11);
  return line([a, b], METAL, 4) + dot(a, 6, PAD, `stroke="${METAL}" stroke-width="2"`) + dot(b, 6, PAD, `stroke="${METAL}" stroke-width="2"`) + dot(hand, 4.5, SKIN);
}

/* Biceps */
function curl(t, kind) {
  const a = fk(SH, 0, lerp(12, 148, t)), pulley = [182, 188];
  const o = { ...a };
  if (kind === 'halteres') o.front = dumbbell(a.hand);
  if (kind === 'barre') o.front = barbell(a.hand);
  if (kind === 'marteau') o.front = hammer(a.elbow, a.hand);
  if (kind === 'kb') o.front = kettle(a.hand) + dot(a.hand, 4.5, SKIN);
  if (kind === 'poulie') { o.back = rod([[190, 194], [190, 150]]); o.front = line([pulley, a.hand], METAL, 1.8) + dot(pulley, 5, METAL) + handle(a.hand); }
  if (kind === 'extenseur') o.front = spring([110, 193], a.hand) + handle(a.hand) + handle([110, 193]);
  if (kind === 'elastique') o.front = line([[110, 193], a.hand], BAND, 3.5) + handle(a.hand);
  return stand(o);
}
function inclineCurl(t) {
  const hip = [126, 156], sh = [93, 116], a = fk(sh, 0, lerp(8, 138, t));
  const back = rod([[78, 116], [120, 168]], 11, PAD) + rod([[120, 170], [146, 170]], 11, PAD) + rod([[88, 134], [88, 194]]) + rod([[134, 170], [134, 194]]) + rod([[74, 194], [148, 194]]);
  return man({ ...a, hip, knee: joint(hip, [172, 186], 40, -1), ankle: [172, 186], back, front: dumbbell(a.hand), farLeg: [-12, -2] });
}
function preacher(t) {
  const sh = [88, 100], a = fk(sh, 52, lerp(62, 165, t)), hip = [78, 150];
  const back = rod([[80, 164], [80, 194]], 7) + rod([[60, 162], [96, 162]], 11, PAD) + rod([[124, 134], [124, 194]], 7) + rod([[56, 194], [146, 194]], 7)
    + rod([add(sh, [6, 17]), add(a.elbow, [2, 10])], 9, PAD);
  return man({ ...a, hip, knee: [114, 152], ankle: [112, 187], back, front: barbell(a.hand), farLeg: [-6, -3] });
}
function trxCurl(t) {
  const foot = [162, 187], lean = lerp(56, 68, t) * Math.PI / 180, sh = add(foot, [-Math.cos(lean), -Math.sin(lean)], 138);
  const a = fk(sh, 92, lerp(94, 205, t));
  return man({ ...a, hip: mix(foot, sh, 86 / 138), knee: mix(foot, sh, 43 / 138), ankle: foot, toe: [1, -.3], back: strap([204, -8], a.hand), farLeg: [0, -5] });
}
function towel() {
  const a = fk(SH, 0, 90);
  return stand({ ...a, front: line([[114, 193], a.hand], '#C9A36A', 6) + dot(a.hand, 5, SKIN) });
}

/* Triceps */
function pushdown(t, band) {
  const a = fk(SH, -2, lerp(128, 6, t)), top = [156, 2];
  return stand({ ...a, back: rod([[186, 194], [186, 2], top]), front: line([top, a.hand], band ? BAND : METAL, band ? 3.5 : 1.8) + (band ? '' : dot(top, 5, METAL)) + handle(a.hand) });
}
function overhead(t) {
  // Coude pointé vers le haut, l'avant-bras descend derrière la tête puis se tend.
  const a = fk(SH, 172, lerp(-40, -178, t));
  return stand({ ...a, front: dumbbell(a.hand) });
}
function skull(t) {
  const sh = [80, 130], hip = [132, 134], a = fk(sh, 184, lerp(184, 283, t));
  return man({ ...a, hip, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], back: flatBench, front: barbell(a.hand), farLeg: [-12, -2] });
}
function kickback(t) {
  const sh = [138, 96], hip = [86, 102], a = fk(sh, -86, lerp(0, -88, t));
  return man({ ...a, hip, knee: joint(hip, [96, 187], 45, -1), ankle: [96, 187], farArm: [[145, 122], [149, 148]], rear: [[94, 146], [52, 146]],
    back: rod([[64, 156], [64, 194]]) + rod([[152, 156], [152, 194]]) + rod([[46, 154], [168, 154]], 10, PAD), front: dumbbell(a.hand) });
}
function benchDip(t, chair) {
  const hand = [80, 148], sh = mix([78, 92], [92, 122], t), elbow = joint(sh, hand, 29, 1), hip = add(sh, [9, 51]);
  const back = (chair ? line([[26, 10], [26, 194]], FRAME, 10) + rod([[40, 90], [40, 152]], 7) : '')
    + rod([[44, 152], [44, 194]]) + rod([[76, 152], [76, 194]]) + rod([[40, 154], [82, 154]], 10, PAD);
  return man({ sh, elbow, hand, hip, knee: joint(hip, [164, 186], 45, -1), ankle: [164, 186], toe: [.5, -1], back, farLeg: [0, -5] });
}
function barDip(t) {
  const sh = mix([118, 56], [119, 82], t), hand = [120, 112], elbow = joint(sh, hand, 29, 1);
  const hip = add(sh, [-2, 52]), knee = add(hip, [4, 40]), ankle = add(knee, [-32, 11]);
  return man({ sh, elbow, hand, hip, knee, ankle, toe: [-1, .4], farLeg: [-6, -4],
    back: rod([[86, 108], [148, 108]]) + rod([[96, 108], [96, 194]]) + rod([[140, 108], [140, 194]]), front: rod([[84, 113], [158, 113]], 4.5, METAL) + dot(hand, 5, SKIN) });
}
function trxExt(t) {
  const foot = [40, 187], lean = lerp(48, 62, t) * Math.PI / 180, sh = add(foot, [Math.cos(lean), -Math.sin(lean)], 138);
  const a = fk(sh, 108, lerp(215, 108, t));
  return man({ ...a, hip: mix(foot, sh, 86 / 138), knee: mix(foot, sh, 43 / 138), ankle: foot, toe: [.2, 1], back: strap([96, -10], a.hand), farLeg: [0, -5] });
}

/* Avant-bras */
function wristCurl(t) {
  const sh = [90, 96], elbow = [103, 122], wrist = [132, 123], hip = [78, 150], fist = dir(wrist, lerp(50, 135, t), 11);
  const back = rod([[78, 164], [78, 194]], 7) + rod([[60, 162], [96, 162]], 11, PAD) + rod([[108, 132], [108, 194]]) + rod([[140, 132], [140, 194]]) + rod([[96, 131], [140, 131]], 10, PAD);
  return man({ sh, elbow, hand: wrist, hip, knee: [118, 150], ankle: [118, 187], back, front: limb(wrist, 4, fist, 4.5, SKIN) + dumbbell(fist), farLeg: [-8, -3] });
}
function farmer(t) {
  // Marche : les pieds se croisent, le pied qui avance décolle un peu.
  const hip = [104, 114], lift = 7 * Math.sin(Math.PI * t), a = fk(SH, 0, 2);
  const near = [lerp(80, 132, t), 187 - lift], far = [lerp(132, 80, t), 187];
  return man({ ...a, hip, knee: joint(hip, near, 41, -1), ankle: near, rear: [joint(hip, far, 41, -1), far], front: dumbbell(add(a.hand, [0, 3])) });
}
function hang() {
  const sh = [101, 85], hand = [120, 30], hip = [99, 137], knee = [102, 177], ankle = [72, 190];
  return man({ sh, hand, elbow: joint(sh, hand, 29.5, 1), hip, knee, ankle, toe: [1, .4], farLeg: [-6, -4],
    back: rod([[180, 196], [180, 22], hand]), front: dot(hand, 5.5, METAL) });
}

// Charnière au creux du coude : une boucle sur le bras, l'autre sur l'avant-bras.
function curlPap(t) {
  const a = fk(SH, 8, lerp(62, 145, t)), up = unit(a.elbow, a.sh), fo = unit(a.elbow, a.hand);
  const h = add(a.elbow, unit([0, 0], add(up, fo)), 12);
  return stand({ ...a, front: papillon(h, add(mix(a.elbow, a.sh, 1.1), [-up[1], up[0]], 12), add(add(a.hand, fo, 3), [fo[1], -fo[0]], 12)) });
}

// Pince tenue coude à 90°, avec une loupe sur la main : le geste est trop petit à l'échelle du corps.
function grip(t) {
  const a = fk(SH, 0, 90), c = [182, 78], w = lerp(19, 7, t), top = add(c, [0, -20]), l = add(c, [-w, 30]), r = add(c, [w, 30]);
  const coil = dot(top, 7, 'none', `stroke="${METAL}" stroke-width="3"`);
  const handles = [l, r].map((e) => line([top, mix(top, e, .35)], METAL, 3.5) + line([mix(top, e, .35), e], METAL, 9) + line([mix(top, e, .35), e], PAD, 5)).join('');
  const palm = limb(add(mix(top, l, .45), [-9, 4]), 8, add(mix(top, l, .8), [-9, 8]), 7, SKIN);
  const fingers = [.42, .58, .74].map((k) => limb(add(mix(top, l, k), [-8, 3]), 3.4, add(mix(top, r, k), [2, 0]), 3, SKIN)).join('');
  const zoom = line([a.hand, add(c, [-30, 22])], METAL, 1) + dot(c, 37, BG, `stroke="${METAL}" stroke-width="2"`) + palm + coil + handles + fingers;
  return stand({ ...a, front: line([add(a.hand, [-2, -8]), add(a.hand, [2, 8])], PAD, 6) + dot(a.hand, 5, SKIN) + zoom });
}

// Vu de face : coudes au corps, les mains descendent et plient la barre vers le haut.
function barPush(t) {
  const hand = mix([31, 88], [16, 117], t), elbow = [29, 92];
  const arms = [-1, 1].map((s) => {
    const sh = mx(s, [20, 64]), e = mx(s, elbow);
    return fArm(sh, e, mx(s, hand)) + limb(add(mix(sh, e, .3), [s * 3, 0]), 4, add(mix(sh, e, .88), [s * 2, 0]), 3, RED);
  }).join('');
  return fStanding('', arms, flexBar(mx(-1, hand), mx(1, hand), -24 * t) + [-1, 1].map((s) => dot(mx(s, hand), 5, SKIN)).join(''));
}

const demo = (id, name, mus, fn) => [id, name, (t) => { MUS = mus; return fn(t); }];
const DEMOS = [
  demo('dips_chaise', 'Dips sur une chaise', 'triceps', (t) => benchDip(t, true)),
  demo('ext_poulie', 'Extension triceps à la poulie', 'triceps', (t) => pushdown(t)),
  demo('barre_front', 'Barre au front', 'triceps', skull),
  demo('ext_nuque', 'Extension nuque haltère', 'triceps', overhead),
  demo('kickback', 'Kickback haltère', 'triceps', kickback),
  demo('dips_banc', 'Dips sur un banc', 'triceps', (t) => benchDip(t)),
  demo('pompes_serrees', 'Pompes prise serrée', 'triceps', (t) => pushup(t, { from: -19, to: -2.5, hand: [166, 190] })),
  demo('dc_serre', 'Développé couché prise serrée', 'triceps', (t) => flat(t, { prop: barbell })),
  demo('ext_elastique', 'Extension triceps à l’élastique', 'triceps', (t) => pushdown(t, true)),
  demo('dips_triceps', 'Dips buste droit', 'triceps', barDip),
  demo('ext_triceps_trx', 'Extension triceps aux sangles', 'triceps', trxExt),
  demo('curl_serviette', 'Curl isométrique à la serviette (tenu, sans bouger)', 'biceps', towel),
  demo('curl_halteres', 'Curl haltères', 'biceps', (t) => curl(t, 'halteres')),
  demo('curl_barre', 'Curl barre', 'biceps', (t) => curl(t, 'barre')),
  demo('curl_marteau', 'Curl marteau', 'biceps', (t) => curl(t, 'marteau')),
  demo('curl_incline', 'Curl incliné haltères', 'biceps', inclineCurl),
  demo('curl_poulie', 'Curl à la poulie', 'biceps', (t) => curl(t, 'poulie')),
  demo('curl_elastique', 'Curl à l’élastique', 'biceps', (t) => curl(t, 'elastique')),
  demo('curl_kb', 'Curl kettlebell', 'biceps', (t) => curl(t, 'kb')),
  demo('curl_trx', 'Curl aux sangles', 'biceps', trxCurl),
  demo('curl_pupitre', 'Curl au pupitre', 'biceps', preacher),
  demo('pap_curl', 'Curl au papillon (un bras)', 'biceps', curlPap),
  demo('pince_serrage', 'Serrage de la pince', 'avantbras', grip),
  demo('ext_curl', 'Curl à l’extenseur, pied sur la poignée', 'biceps', (t) => curl(t, 'extenseur')),
  demo('barre_triceps', 'Barre à ressort, pliée vers le bas', 'triceps', barPush),
  demo('curl_poignets', 'Curl poignets haltères', 'avantbras', wristCurl),
  demo('farmer', 'Marche du fermier', 'avantbras', farmer),
  demo('suspension', 'Suspension à la barre (tenu, sans bouger)', 'avantbras', hang),
];


for (const d of DEMOS) ALL[d[0]] = { box: '12 -10 216 214', draw: (t) => { LOG.length = 0; return d[2](t); } };
})();

// ===== tronc =====
(() => {

const SKIN = '#E4E4E8', FAR = '#767983', SHIRT = '#B9BBC3', SHORTS = '#4A4E59', SHOE = '#F4F4F5',
  RED = '#E3171B', BG = '#1A1C20', PAD = '#565A66', FRAME = '#3F424A', METAL = '#A1A1AA', BAND = '#8FB4FF';
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function joint(a, b, l, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * side;
  return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h];
}
const dot = (p, r, fill, more = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${more}/>`;
const line = (pts, color, w) => `<polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function limb(a, ra, b, rb, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb)) return dot(a, ra, fill) + dot(b, rb, fill);
  const base = Math.atan2(dy, dx), off = Math.acos((ra - rb) / d);
  const pt = (p, r, s) => [p[0] + r * Math.cos(base + s * off), p[1] + r * Math.sin(base + s * off)].join();
  return dot(a, ra, fill) + dot(b, rb, fill) + `<polygon points="${pt(a, ra, 1)} ${pt(b, rb, 1)} ${pt(b, rb, -1)} ${pt(a, ra, -1)}" fill="${fill}"/>`;
}
const floor = (x = 120, r = 95) => `<ellipse cx="${x}" cy="196" rx="${r}" ry="4" fill="#101113"/>`;

/* ---------- Accessoires ---------- */
const barbell = (p) => dot(p, 18, '#23252B', `fill-opacity=".45" stroke="${METAL}" stroke-width="3.5"`) + dot(p, 10, 'none', 'stroke="#71717A" stroke-width="1.5"') + dot(p, 3.5, SHOE);
const dumbbell = (p) => dot(p, 9.5, PAD, `stroke="${METAL}" stroke-width="2.5"`) + dot(p, 3, SHOE);
const handle = (p) => dot(p, 4.5, METAL);
// Papillon à ressort : deux boucles en mousse autour d'une charnière (le ressort ne résiste qu'à la fermeture).
function wing(h, tip) {
  const u = unit(h, tip), p = [u[1], -u[0]], l = dist(h, tip), pt = (d, s) => add(add(h, u, d), p, s).join(' ');
  const path = (c, w) => `<path d="M${pt(7, 2.5)}L${pt(l - 6, 6.5)}Q${pt(l + 5, 0)} ${pt(l - 6, -6.5)}L${pt(7, -2.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return line([h, add(h, u, 9)], METAL, 2.5) + path(BG, 7) + path(PAD, 4.5);
}
const papillon = (h, a, b) => wing(h, a) + wing(h, b) + dot(h, 4.5, METAL);
// Disque de glisse posé au sol, sous le pied.
const slider = (x) => `<ellipse cx="${x}" cy="195" rx="13" ry="4" fill="${PAD}" stroke="${METAL}" stroke-width="2"/>`;
// Ressort d'extenseur : zigzag entre deux poignées.
function spring(a, b) {
  const u = unit(a, b), p = [u[1], -u[0]], n = 18, at = (i) => add(mix(a, b, i / n), p, i < 2 || i > n - 2 ? 0 : i % 2 ? 4 : -4);
  return line(Array.from({ length: n + 1 }, (_, i) => at(i)), METAL, 2);
}
// Barre à ressort : deux poignées, un ressort au milieu ; bow > 0 la plie vers le bas.
function flexBar(a, b, bow) {
  const d = `M${a.join(' ')}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 2 * bow} ${b.join(' ')}`;
  const path = (c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return path(BG, 8) + path(METAL, 5) + path(SHOE, 8, 'pathLength="10" stroke-dasharray="0 3.4 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 9"')
    + [[a, b], [b, a]].map(([p, q]) => line([p, add(p, unit(p, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bow]), 9)], PAD, 9)).join('');
}
// Bosu : demi-ballon posé au sol, sommet vers y = 177.
const bosu = (x, r = 36) => `<path d="M${x - r} 193C${x - r} 172 ${x + r} 172 ${x + r} 193Z" fill="#6B7080"/><rect x="${x - r - 2}" y="191" width="${2 * r + 4}" height="5" rx="2" fill="${METAL}"/>`;
// Petit ballon souple (pilates).
const softBall = (p, r = 13) => dot(p, r, '#6B7080', `stroke="${METAL}" stroke-width="2.5"`);
// Lest de cheville : manchon juste au-dessus du pied.
const lest = (ankle, knee) => { const a = mix(ankle, knee, .08), b = mix(ankle, knee, .24); return line([a, b], METAL, 14) + line([a, b], PAD, 10); };

/* ---------- Bonhomme de côté ---------- */
// n = côté « ventre » (1 ou -1) : sert aux pectoraux, au visage et aux cheveux.
const LOG = []; // longueurs des bras, pour l'auto-contrôle
function arm(sh, elbow, hand, far) {
  const upper = far ? FAR : SKIN;
  const z = Math.sqrt(Math.max(0, 29 ** 2 - dist(sh, elbow) ** 2)); // coude vers nous : raccourci, donc grossi
  const re = 5.4 + (far ? 0 : z * .15);
  return (far ? '' : limb(sh, 8.6, elbow, re + 1.4, BG) + limb(elbow, re + 1.4, hand, 5.2, BG))
    + limb(sh, 7.2, elbow, re, upper) + limb(sh, 7.6, mix(sh, elbow, .45), 6.4 + (re - 5.4) * .6, far ? FAR : SHIRT)
    + limb(elbow, re + .4, hand, 3.8, upper) + dot(hand, 5, upper);
}
function leg(hip, knee, ankle, toe, far) {
  const skin = far ? FAR : SKIN, u = unit(ankle, add(ankle, toe));
  return limb(hip, 10.5, knee, 7, skin) + limb(knee, 6.5, ankle, 3.8, skin)
    + limb(hip, 10.8, mix(hip, knee, .55), 9, far ? '#343741' : SHORTS)
    + limb(ankle, 4.6, add(ankle, u, 12), 3.4, far ? FAR : SHOE);
}
function side({ sh, hip, n, knee, ankle, toe = [1, .25], elbow, hand, vest, back = '', front = '', farLeg = [-7, -3], rear, farArm, mus, mid = '' }) {
  LOG.push([dist(sh, elbow), dist(elbow, hand)]);
  const u = unit(sh, hip), f = [-u[1] * n, u[0] * n]; // f : vers le ventre
  const shift = (p) => add(p, [-6, -4]), waist = mix(sh, hip, .58), chest = add(mix(sh, hip, .2), f, 2);
  const headC = add(add(sh, u, -27), f, 1), hd = unit([0, 0], add(add([0, 0], u, -1), f, -.8));
  const a0 = Math.atan2(hd[1], hd[0]), on = (a) => [headC[0] + 11.6 * Math.cos(a), headC[1] + 11.6 * Math.sin(a)].join(' ');
  return floor() + back
    + (rear ? leg(add(hip, [-3, -1]), rear[0], rear[1], toe, true) : leg(add(hip, farLeg), add(knee, farLeg), add(ankle, farLeg), toe, true))
    + (farArm ? arm(shift(sh), ...farArm, true) : arm(shift(sh), shift(elbow), shift(hand), true))
    + limb(add(headC, u, 7), 5.5, sh, 6.5, SKIN) + dot(headC, 11.5, SKIN)
    + `<path d="M${on(a0 - 1.7)}A11.6 11.6 0 0 1 ${on(a0 + 1.7)}Q${add(headC, hd, 3).join(' ')} ${on(a0 - 1.7)}z" fill="${SHORTS}"/>`
    + limb(sh, 13, waist, 9, SHIRT) + limb(chest, 11, waist, 9, SHIRT) + limb(waist, 9, hip, 11, SHIRT)
    + limb(mix(waist, hip, .7), 10, hip, 11.2, SHORTS)
    + (vest ? limb(add(sh, u, 4), 13.5, add(sh, u, 26), 11.5, '#2B2E36') : '')
    + (mus === 'abdos' ? limb(add(add(sh, u, 22), f, 6), 5.5, add(add(sh, u, 45), f, 6), 4, RED) : mus === 'lombaires' ? limb(add(add(sh, u, 27), f, -6), 5.5, add(add(sh, u, 47), f, -6), 4.5, RED) : mus === 'epaules' ? '' : mus === 'dos' ? limb(add(add(sh, u, 9), f, -6), 7, add(add(sh, u, 33), f, -4), 3.5, RED) : limb(add(add(sh, u, 5), f, 7), 6, add(add(sh, u, 21), f, 6), 3.5, RED))
    + mid + leg(hip, knee, ankle, toe, false) + arm(sh, elbow, hand, false) + front;
}

/* ---------- Développés couchés, inclinés ---------- */
const flatBench = `<path d="M64 150V194M136 150V194M52 194h24M124 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="34" y="143" width="112" height="11" rx="5" fill="${PAD}"/>`;
function flat(t, { prop, vertical = false, back = '' }) {
  const sh = [80, 130], hip = [132, 134];
  const hand = vertical ? mix([92, 74], [92, 116], t) : mix([80, 72], [98, 115], t);
  const elbow = vertical ? mix([90, 102], [94, 145], t) : mix([80, 101], [103, 145], t);
  return side({ sh, hip, n: -1, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], elbow, hand, back: back + flatBench, front: prop(hand), farLeg: [-12, -2] });
}
const inclineBench = `<path d="M120 170V194M62 141V194M50 194h24M108 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`
  + line([[51, 121], [123, 163]], PAD, 11) + line([[123, 165], [144, 165]], PAD, 11);
function incline(t, prop) {
  const sh = [83, 124], hip = [128, 150];
  const hand = mix(add(sh, [2, -56]), add(sh, [14, -10]), t), elbow = mix(add(sh, [1, -29]), add(sh, [17, 20]), t);
  return side({ sh, hip, n: -1, knee: joint(hip, [174, 185], 45, -1), ankle: [174, 185], elbow, hand, back: inclineBench, front: prop(hand), farLeg: [-12, -2] });
}

/* ---------- Debout / assis ---------- */
function seatedPress(t) {
  const sh = [92, 100], hip = [92, 150], hand = mix([116, 110], [149, 108], t), elbow = mix([84, 121], [121, 106], t);
  const back = `<path d="M70 92V158M70 164h48M80 166V194M108 166V194M64 30V194M50 194h80" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + line([[75, 90], [75, 150]], PAD, 10) + line([[78, 164], [116, 164]], PAD, 10) + line([[64, 34], add(hand, [0, -8]), hand], METAL, 5);
  return side({ sh, hip, n: -1, knee: [137, 153], ankle: [140, 187], elbow, hand, back, front: handle(hand) });
}
function bandPress(t) {
  const sh = [104, 66], hip = [100, 116], hand = mix([124, 82], [161, 70], t), elbow = mix([93, 87], [133, 70], t);
  const band = (p) => line([[94, 73], p], BAND, 3.5);
  return side({ sh, hip, n: -1, knee: joint(hip, [128, 187], 41, -1), ankle: [128, 187], elbow, hand, rear: [mix(hip, [70, 186], .5), [70, 186]],
    front: band(hand) + handle(hand) });
}

/* ---------- Pompes ---------- */
// Corps rigide qui pivote autour des pieds : longueur constante du début à la fin.
function pushup(t, { from, to, hand, foot = [30, 180], vest, back = '', front }) {
  const a = (from + (to - from) * t) * Math.PI / 180, sh = add(foot, [Math.cos(a), Math.sin(a)], 143);
  const hip = mix(foot, sh, 90 / 143), knee = mix(foot, sh, 45 / 143), h = typeof hand === 'function' ? hand(t) : hand;
  return side({ sh, hip, n: -1, knee, ankle: foot, toe: [.15, 1], elbow: joint(sh, h, 29.5, 1), hand: h, vest, back, front: front ? front(h) : '', farLeg: [0, -5] });
}
const bench = `<path d="M150 158V194M196 158V194" stroke="${FRAME}" stroke-width="6" stroke-linecap="round"/><rect x="140" y="153" width="68" height="10" rx="5" fill="${PAD}"/>`;
const grips = `<path d="M158 184h24M161 184v11M179 184v11" stroke="${METAL}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const strap = (top, p) => line([top, p], METAL, 2.5) + handle(p);

/* ---------- Dips ---------- */
function dip(t, rings) {
  const sh = mix([121, 56], [130, 84], t), hand = [120, 112];
  const hip = add(sh, unit([0, 0], mix([-.15, 1], [-.4, 1], t)), 52), knee = add(hip, [4, 42]), ankle = add(knee, [-33, 11]);
  const back = rings ? line([[114, 0], add(hand, [-6, -12])], FAR, 2.5)
    : `<path d="M86 108H148M96 108V194M140 108V194M84 194h24M128 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const front = rings ? line([[121, 0], add(hand, [0, -10])], METAL, 2.5) + dot(hand, 11, 'none', 'stroke="#C9A36A" stroke-width="4"')
    : line([[84, 113], [158, 113]], METAL, 4.5) + dot(hand, 5, SKIN);
  return side({ sh, hip, n: -1, knee, ankle, toe: [-1, .5], elbow: joint(sh, hand, 29, 1), hand, back, front, farLeg: [-6, -4] });
}

/* ---------- Vue de face ---------- */
function fArm(sh, elbow, hand, grow = 0) {
  const re = 4.8 + grow * 2.6;
  return limb(sh, 7.6, elbow, re + .9, BG) + limb(elbow, re + .9, hand, 3.6 + grow * 2, BG)
    + limb(sh, 6.8, elbow, re, SKIN) + limb(elbow, re + .4, hand, 3.4 + grow * 2, SKIN)
    + limb(sh, 8, mix(sh, elbow, .4), 6.4 + grow, SHIRT) + dot(hand, 4.5 + grow * 2, SKIN);
}
const fHead = (y = 38) => dot([120, y], 12, SKIN) + `<path d="M108 ${y}a12 12 0 0 1 24 0q-12-9-24 0z" fill="${SHORTS}"/>`;
const fChest = limb([117, 68], 5, [105, 70], 8, RED) + limb([123, 68], 5, [135, 70], 8, RED);
const fTorso = `<path d="M100 58Q120 52 140 58L134 86L132 108H108L106 86Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="5" stroke-linejoin="round"/>`;
function fStanding(back, arms, front = '') {
  const leg = (s) => {
    const hip = [120 + s * 8, 116], knee = [120 + s * 12, 152], ankle = [120 + s * 15, 187];
    return limb(hip, 9.5, knee, 6, SKIN) + limb(knee, 6, ankle, 3.6, SKIN) + limb(hip, 10, mix(hip, knee, .55), 8, SHORTS)
      + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  };
  return floor(120, 45) + back + leg(-1) + leg(1) + limb([120, 48], 5, [120, 62], 6, SKIN) + fTorso
    + `<path d="M108 105h24l3 15h-30z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="3" stroke-linejoin="round"/>` + fHead() + arms + front;
}
const both = (fn) => [-1, 1].map(fn).join('');
const mx = (s, p) => [120 + s * p[0], p[1]]; // point donné par rapport à l'axe du corps
function cableFly(t) {
  const hand = [mix([72, 52], [6, 106], t)[0] + 14 * Math.sin(Math.PI * t), mix([72, 52], [6, 106], t)[1]];
  const elbow = mix([47, 62], [27, 88], t);
  const rig = both((s) => line([mx(s, [96, 20]), mx(s, [96, 194])], FRAME, 6) + dot(mx(s, [93, 30]), 5, METAL));
  return fStanding(rig + both((s) => line([mx(s, [93, 30]), mx(s, hand)], METAL, 1.8)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t * .6) + handle(mx(s, hand))));
}
function bandFly(t) {
  const hand = mix([76, 70], [5, 78], t), elbow = mix([48, 70], [24, 82], t);
  return fStanding(both((s) => line([[120, 66], mx(s, hand)], BAND, 3.5)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t) + handle(mx(s, hand))));
}
function pecDeck(t) {
  // Assis : bras à l'horizontale, avant-bras verticaux, les coudes se referment devant la poitrine.
  const a = (8 + 100 * t) * Math.PI / 180, ex = 20 + 30 * Math.cos(a), elbow = [ex, 82 + 6 * Math.sin(a)], hand = [ex - 1, elbow[1] - 26];
  const back = `<rect x="96" y="44" width="48" height="96" rx="10" fill="${FRAME}"/><path d="M58 16H182M90 146V194M150 146V194M76 194h88" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + both((s) => line([mx(s, [50, 17]), mx(s, hand)], METAL, 4));
  const legs = both((s) => {
    const knee = mx(s, [22, 140]), ankle = mx(s, [24, 187]);
    return limb(mx(s, [9, 122]), 11, knee, 8, SHORTS) + limb(knee, 6, ankle, 3.8, SKIN) + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  });
  return floor(120, 60) + back + `<rect x="94" y="126" width="52" height="12" rx="6" fill="${PAD}"/>` + limb([120, 50], 5, [120, 64], 6, SKIN)
    + `<g transform="translate(0 4)">${fTorso}</g>` + `<g transform="translate(0 4)">${fChest}</g>` + fHead(40) + legs
    + both((s) => fArm(mx(s, [20, 66]), mx(s, elbow), mx(s, hand), Math.sin(a) * .7)
      + line([mx(s, [ex - 2, elbow[1] - 4]), mx(s, [ex - 2, elbow[1] - 26])], PAD, 7));
}
function benchFly(t) {
  // Allongé, vu depuis la tête : les bras décrivent un arc, coudes légèrement fléchis (angle constant).
  const a = 4 + 90 * t;
  const pt = (p, l, deg) => [p[0] + l * Math.sin(deg * Math.PI / 180), p[1] - l * Math.cos(deg * Math.PI / 180)];
  const sh = [21, 132], elbow = pt(sh, 30, a + 4), hand = pt(elbow, 28, a - 14);
  const legs = both((s) => limb(mx(s, [12, 136]), 9, mx(s, [34, 126]), 7, SHORTS) + limb(mx(s, [34, 126]), 6, mx(s, [38, 188]), 4, FAR)
    + `<path d="M${120 + s * 38 - 6} 186h12l2 9h-16z" fill="${METAL}"/>`);
  return floor(120, 60) + `<path d="M108 156V194M132 156V194M96 194h48" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>` + legs
    + `<rect x="98" y="145" width="44" height="12" rx="6" fill="${PAD}"/>`
    + `<path d="M98 130Q120 118 142 130L137 145H103Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + limb([116, 127], 5, [105, 130], 7.5, RED) + limb([124, 127], 5, [135, 130], 7.5, RED)
    + dot([120, 140], 13, SKIN) + dot([120, 140], 13, SHORTS, 'fill-opacity=".92"')
    + both((s) => fArm(mx(s, sh), mx(s, elbow), mx(s, hand)) + dumbbell(mx(s, hand)));
}

// Vu de face : les mains se rapprochent, la barre plie.
function barChest(t) {
  const hand = mix([31, 82], [9, 82], t), elbow = mix([46, 90], [31, 93], t);
  return fStanding('', '', flexBar(mx(-1, hand), mx(1, hand), 30 * t) + both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), .3)));
}

/* ---------- Abdos et lombaires (16) ---------- */
const abs = (o) => side({ n: -1, mus: 'abdos', ...o });
const low = (o) => side({ n: -1, mus: 'lombaires', ...o });
const rod = (pts, w = 6, c = FRAME) => line(pts, c, w);
const lerp = (a, b, t) => a + (b - a) * t;
// Angle en degrés : 0 = vers la droite, 90 = vers le haut.
const pol = (p, deg, l) => [p[0] + l * Math.cos(deg * Math.PI / 180), p[1] - l * Math.sin(deg * Math.PI / 180)];
const straight = (sh, deg) => ({ elbow: pol(sh, deg, 29), hand: pol(sh, deg, 57) });
// Mains posées sur la poitrine.
function onChest(sh, hip) {
  const u = unit(sh, hip), f = [u[1], -u[0]];
  return { hand: add(add(sh, u, 5), f, 11), elbow: add(add(sh, u, 26), f, 9) };
}

function plank() {
  const sh = [160, 162], ankle = [24, 182];
  return abs({ sh, hip: mix(ankle, sh, 90 / 143), knee: mix(ankle, sh, 45 / 143), ankle, toe: [.2, 1], elbow: [160, 190], hand: [188, 189], farLeg: [0, -5] });
}
function sidePlank() {
  // Corps sur le côté, poitrine vers nous.
  const feet = [30, 188], sh = [158, 150], hip = mix(feet, sh, .62), head = [184, 140], elbow = [160, 188];
  return floor() + limb(hip, 8, add(feet, [2, -8]), 3.6, FAR) + limb(hip, 9, mix(feet, sh, .3), 6.5, SKIN) + limb(mix(feet, sh, .3), 6.5, feet, 3.8, SKIN)
    + limb(hip, 11, mix(hip, feet, .4), 8.5, SHORTS) + limb(feet, 5, add(feet, [-4, -10]), 3.5, SHOE)
    + limb(sh, 14, mix(sh, hip, .6), 9.5, SHIRT) + limb(mix(sh, hip, .6), 9.5, hip, 11.5, SHIRT) + limb(mix(sh, hip, .75), 10.5, hip, 11.5, SHORTS)
    + limb(mix(sh, hip, .35), 5, mix(sh, hip, .72), 4.5, RED)
    + limb(sh, 6, head, 5.5, SKIN) + dot(head, 11.5, SKIN) + `<path d="M186 129A11.5 11.5 0 0 1 190 150q-9-7-4-21z" fill="${SHORTS}"/>`
    + limb(sh, 8, elbow, 5.5, SKIN) + limb(elbow, 5.5, [182, 190], 4, SKIN) + limb(sh, 8.5, mix(sh, elbow, .35), 7, SHIRT)
    + limb(add(sh, [-3, -6]), 6.8, add(sh, [-6, -36]), 4.8, SKIN) + limb(add(sh, [-6, -36]), 5.2, add(sh, [-8, -63]), 3.6, SKIN)
    + limb(add(sh, [-3, -6]), 8, add(sh, [-4, -18]), 6.4, SHIRT) + dot(add(sh, [-8, -63]), 4.5, SKIN);
}
// Exercices alternés : t = 0 côté A, 0,5 retour au centre, 1 côté B.
const sides = (t) => [Math.max(0, 1 - 2 * t), Math.max(0, 2 * t - 1)];
function deadBug(t) {
  const [a, b] = sides(t), sh = [82, 176], hip = [134, 179], fsh = add(sh, [-6, -4]), fhip = add(hip, [-3, -1]);
  const leg = (h, k) => { const knee = pol(h, lerp(90, 12, k), 42); return [knee, pol(knee, lerp(0, 8, k), 40)]; };
  const near = straight(sh, lerp(90, 172, a)), far = straight(fsh, lerp(90, 172, b));
  const [knee, ankle] = leg(hip, b);
  return abs({ sh, hip, ...near, farArm: [far.elbow, far.hand], knee, ankle, rear: leg(fhip, a), toe: [.3, -1] });
}
function birdDog(t) {
  const [a, b] = sides(t), sh = [165, 132], hip = [115, 132], fsh = add(sh, [-6, -4]), fhip = add(hip, [-3, -1]);
  const arm4 = (s, k) => straight(s, lerp(-90, 3, k));
  const leg = (h, k) => { const knee = pol(h, lerp(-90, -178, k), 42); return [knee, pol(knee, lerp(-168, -178, k), 40)]; };
  const near = arm4(sh, a), far = arm4(fsh, b), [knee, ankle] = leg(hip, b);
  return low({ sh, hip, ...near, farArm: [far.elbow, far.hand], knee, ankle, rear: leg(fhip, a), toe: [-1, .2] });
}
function crunch(t) {
  const hip = [122, 180], sh = pol(hip, lerp(178, 146, t), 52), ankle = [162, 188];
  return abs({ sh, hip, knee: joint(hip, ankle, 42, -1), ankle, ...onChest(sh, hip), farLeg: [-8, -3] });
}
function swissCrunch(t) {
  const hip = [122, 138], sh = pol(hip, lerp(190, 146, t), 52), ankle = [172, 187];
  return abs({ sh, hip, knee: joint(hip, ankle, 42, -1), ankle, ...onChest(sh, hip), farLeg: [-8, -3], back: dot([100, 168], 29, PAD) });
}
function hangRaise(t) {
  const hand = [120, 14], sh = [101, 66], hip = mix([99, 118], [104, 115], t), a = lerp(-88, 14, t);
  const knee = pol(hip, a, 39), ankle = pol(knee, a - 8, 37);
  return abs({ sh, hand, elbow: joint(sh, hand, 29.5, 1), hip, knee, ankle, toe: pol([0, 0], a - 8 + 90, 1), farLeg: [-6, -4],
    back: rod([[180, 196], [180, 6], hand]), front: dot(hand, 5.5, METAL) });
}
function chairRaise(t) {
  const sh = [100, 66], hip = mix([100, 118], [105, 115], t), a = lerp(-86, 22, t), knee = pol(hip, a, 39);
  const back = rod([[82, 50], [82, 194]], 7) + rod([[66, 194], [140, 194]], 7) + rod([[86, 58], [86, 128]], 11, PAD);
  return abs({ sh, hip, knee, ankle: pol(knee, lerp(-90, -96, t), 37), elbow: [103, 95], hand: [132, 95], back,
    front: rod([[84, 101], [126, 101]], 8, PAD) + dot([132, 93], 4, METAL), farLeg: [-6, -4] });
}
function cableCrunch(t) {
  const knee = [106, 188], ankle = [66, 186], hip = [100, 147], a = lerp(74, 6, t), sh = pol(hip, a, 52);
  const u = unit(sh, hip), f = [u[1], -u[0]], hand = add(add(sh, u, -16), f, 12), elbow = add(add(sh, u, 12), f, 23), top = [196, 8];
  return abs({ sh, hip, knee, ankle, toe: [-1, .2], hand, elbow, back: rod([[208, 194], [208, 8], top]),
    front: line([top, hand], METAL, 1.8) + dot(top, 5, METAL) + handle(hand), farLeg: [-6, -3] });
}
// Sur le dos, jambes tendues qui montent ensemble.
function legRaise(t) {
  const hip = [120, 180], sh = [68, 180], a = lerp(6, 78, t), knee = pol(hip, a, 42), ankle = pol(knee, a, 40);
  return abs({ sh, hip, knee, ankle, toe: pol([0, 0], a + 60, 1), elbow: [96, 188], hand: [123, 191], farLeg: [-2, -4], front: lest(ankle, knee) });
}
// Planche bras tendus : un genou après l'autre glisse vers la poitrine.
function slideClimber(t) {
  const [a, b] = sides(t), sh = [162, 136], hand = [165, 190], hip = [111, 155];
  const leg = (h, k) => { const ankle = [lerp(33, 100, k), 186]; return [joint(h, ankle, 41, -1), ankle, [.2, 1]]; };
  const [knee, ankle] = leg(hip, a), rear = leg(add(hip, [-3, -1]), b);
  return abs({ sh, hip, knee, ankle, rear: rear.slice(0, 2), toe: [.2, 1], elbow: joint(sh, hand, 28, 1), hand, back: slider(rear[1][0] + 4), front: slider(ankle[0] + 4) });
}
// Bas du dos sur le petit ballon.
function ballCrunch(t) {
  const hip = [122, 170], sh = pol(hip, lerp(190, 148, t), 52), ankle = [162, 188];
  return abs({ sh, hip, knee: joint(hip, ankle, 42, -1), ankle, ...onChest(sh, hip), farLeg: [-8, -3], back: softBall([101, 183]) });
}
// Une main et le genou opposé gardent le ballon, l'autre bras et l'autre jambe s'allongent.
function ballDeadBug(t) {
  const [a, b] = sides(t), sh = [82, 176], hip = [134, 179], fsh = add(sh, [-6, -4]), fhip = add(hip, [-3, -1]);
  const leg = (h, k) => { const knee = pol(h, lerp(100, 12, k), 42); return [knee, pol(knee, lerp(0, 8, k), 40)]; };
  const near = straight(sh, lerp(48, 172, a)), far = straight(fsh, lerp(48, 172, b)), [knee, ankle] = leg(hip, b);
  return abs({ sh, hip, ...near, farArm: [far.elbow, far.hand], knee, ankle, rear: leg(fhip, a), toe: [.3, -1], front: softBall([123, 128]) });
}
// Planche, avant-bras sur le Bosu.
function bosuPlank() {
  const sh = [160, 145], ankle = [24, 182];
  return abs({ sh, hip: mix(ankle, sh, 90 / 143), knee: mix(ankle, sh, 45 / 143), ankle, toe: [.2, 1], elbow: [160, 173], hand: [188, 176], back: bosu(172), farLeg: [0, -5] });
}
const wheel = (p) => dot([p[0], 186], 10, PAD, `stroke="${METAL}" stroke-width="3"`) + dot([p[0], 186], 3, SHOE);
function rolloutKnees(t) {
  const knee = [70, 188], ankle = [34, 184], hip = pol(knee, lerp(88, 48, t), 42), sh = pol(hip, lerp(20, -4, t), 52);
  const hand = [lerp(130, 198, t), 184];
  return abs({ sh, hip, knee, ankle, toe: [-1, .2], elbow: mix(sh, hand, .5), hand, front: wheel(hand), farLeg: [0, -5] });
}
function rolloutStanding(t) {
  const ankle = [40, 188], hip = pol(ankle, lerp(72, 24, t), 86), sh = pol(hip, lerp(-28, -8, t), 52), hand = [lerp(114, 212, t), 184];
  return abs({ sh, hip, knee: mix(ankle, hip, .5), ankle, elbow: mix(sh, hand, .5), hand, front: wheel(hand), farLeg: [0, -5] });
}
function superman(t) {
  const hip = [108, 183], a = lerp(1, 20, t), sh = pol(hip, a, 52), knee = pol(hip, 180 - lerp(0, 16, t), 42);
  return low({ sh, hip, ...straight(sh, lerp(2, 24, t)), knee, ankle: pol(knee, 180 - lerp(0, 20, t), 40), toe: [-1, 0], farLeg: [0, -6] });
}
function backExtension(t) {
  const ankle = [48, 180], hip = [104, 124], sh = pol(hip, lerp(-48, 45, t), 52);
  const back = rod([[84, 196], [84, 156], [112, 140]], 7) + rod([[34, 194], [150, 194]], 7) + rod([[84, 196], [40, 190]], 7)
    + rod([[98, 144], [116, 126]], 13, PAD) + rod([[36, 172], [56, 192]], 8, PAD);
  return low({ sh, hip, knee: mix(ankle, hip, .5), ankle, toe: [.7, .7], ...onChest(sh, hip), back, farLeg: [-4, -4] });
}
function slamBall(t) {
  // Trois temps : lever, lancer, ramasser.
  const k = Math.min(1, Math.floor(t * 2)), u = t * 2 - k;
  const poses = [
    { hip: [104, 114], sh: [102, 63], elbow: [111, 36], hand: [114, 9] },
    { hip: [99, 119], sh: [125, 74], elbow: [148, 92], hand: [170, 108] },
    { hip: [82, 152], sh: [121, 118], elbow: [131, 145], hand: [140, 171] },
  ];
  const p = Object.fromEntries(Object.keys(poses[0]).map((key) => [key, mix(poses[k][key], poses[k + 1][key], u)]));
  const ankle = [108, 187], ball = add(p.hand, [6, 8]);
  return abs({ ...p, knee: joint(p.hip, ankle, 40, -1), ankle, front: dot(ball, 13, '#2B2E36', `stroke="${METAL}" stroke-width="2.5"`) + dot(p.hand, 4.5, SKIN), farLeg: [-9, -2] });
}
function russianTwist(t) {
  // Vu de face : les épaules tournent avec la charge.
  const x = lerp(-1, 1, t), turn = Math.abs(x), mid = 120 + 12 * x;
  const shs = [-1, 1].map((s) => [mid + s * (20 - 8 * turn), 126]), hand = [120 + 44 * x, 160 + 4 * turn];
  const legs = [-1, 1].map((s) => limb([120 + s * 10, 184], 9, [120 + s * 34, 156], 7.5, SHORTS) + limb([120 + s * 34, 156], 6.5, [120 + s * 24, 190], 4, SKIN)
    + `<path d="M${115 + s * 24} 188h10l3 8h-16z" fill="${SHOE}"/>`).join('');
  const arms = shs.map((sh, i) => {
    const elbow = add(mix(sh, hand, .5), [(i ? 1 : -1) * 9, 7]);
    return limb(sh, 7.6, elbow, 5.5, BG) + limb(sh, 6.8, elbow, 4.8, SKIN) + limb(elbow, 5, hand, 3.6, SKIN) + limb(sh, 8, mix(sh, elbow, .4), 6.4, SHIRT);
  }).join('');
  return floor(120, 60) + `<path d="M${shs[0]}Q${mid},118 ${shs[1]}L133,180H107Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="7" stroke-linejoin="round"/>`
    + limb([114, 150], 4.5, [115, 170], 4, RED) + limb([126, 150], 4.5, [125, 170], 4, RED)
    + dot([120, 184], 12, SHORTS) + legs + arms + dot(hand, 11, PAD, `stroke="${METAL}" stroke-width="3"`) + dot(hand, 3.5, SHOE)
    + limb([mid, 114], 5, [mid, 124], 6, SKIN) + dot([120 + 9 * x, 104], 12, SKIN) + `<path d="M${108 + 9 * x} 104a12 12 0 0 1 24 0q-12-9-24 0z" fill="${SHORTS}"/>`;
}
function pallof(t) {
  // Vu de dessus : l'élastique tire sur le côté, le buste reste de face.
  const y = lerp(108, 160, t), hands = [120, y], elbow = (s) => mix([120 + s * 36, 96], [120 + s * 15, 126], t);
  const feet = [-1, 1].map((s) => limb([120 + s * 24, 80], 6, [120 + s * 24, 100], 5, FAR)).join('');
  const arms = [-1, 1].map((s) => {
    const sh = [120 + s * 22, 84], e = elbow(s);
    return limb(sh, 7.6, e, 5.6, BG) + limb(sh, 6.8, e, 4.8, SKIN) + limb(e, 5, add(hands, [s * 3, 0]), 3.6, SKIN) + limb(sh, 8, mix(sh, e, .45), 6.4, SHIRT);
  }).join('');
  return `<rect x="30" y="34" width="180" height="150" rx="14" fill="#22242A"/>` + dot([20, y], 7, METAL) + line([[20, y], hands], BAND, 3.5) + feet
    + limb([108, 98], 4.5, [132, 98], 4.5, RED) + limb([98, 84], 13, [142, 84], 13, SHIRT) + arms + dot(hands, 6, METAL) + dot([120, 80], 13, SHORTS)
    + limb([120, 90], 2.5, [120, 94], 2, SKIN);
}

const DEMOS = [
  ['bosu_planche', 'Gainage sur Bosu (tenu, sans bouger)', bosuPlank],
  ['ballon_crunch', 'Crunch sur petit ballon', ballCrunch],
  ['ballon_deadbug', 'Dead bug au ballon', ballDeadBug],
  ['disque_grimpeur', 'Grimpeur glissé', slideClimber],
  ['lest_releve', 'Levée de jambes allongé (lests)', legRaise],
  ['gainage', 'Gainage planche (tenu, sans bouger)', plank],
  ['gainage_lat', 'Gainage latéral (tenu, sans bouger)', sidePlank],
  ['dead_bug', 'Dead bug', deadBug],
  ['crunch', 'Crunch', crunch],
  ['releve_jambes', 'Relevé de jambes suspendu', hangRaise],
  ['crunch_poulie', 'Crunch à la poulie', cableCrunch],
  ['pallof', 'Pallof press (vu de dessus)', pallof],
  ['roulette_genoux', 'Roulette à abdos à genoux', rolloutKnees],
  ['roulette', 'Roulette à abdos debout', rolloutStanding],
  ['releve_genoux_chaise', 'Relevé de genoux à la chaise romaine', chairRaise],
  ['crunch_swiss', 'Crunch sur swiss ball', swissCrunch],
  ['russian_twist', 'Russian twist (vu de face)', russianTwist],
  ['slam_ball', 'Slam ball', slamBall],
  ['bird_dog', 'Bird dog', birdDog],
  ['superman', 'Superman', superman],
  ['extension_lombaires', 'Extension lombaires au banc', backExtension],
];


for (const d of DEMOS) ALL[d[0]] = { box: '12 -10 216 214', draw: (t) => { LOG.length = 0; return d[2](t); } };
})();

// ===== jambes =====
(() => {

const SKIN = '#E4E4E8', FAR = '#767983', SHIRT = '#B9BBC3', SHORTS = '#4A4E59', SHOE = '#F4F4F5',
  RED = '#E3171B', BG = '#1A1C20', PAD = '#565A66', FRAME = '#3F424A', METAL = '#A1A1AA', BAND = '#8FB4FF';
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function joint(a, b, l, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * side;
  return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h];
}
const dot = (p, r, fill, more = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${more}/>`;
const line = (pts, color, w) => `<polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function limb(a, ra, b, rb, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb)) return dot(a, ra, fill) + dot(b, rb, fill);
  const base = Math.atan2(dy, dx), off = Math.acos((ra - rb) / d);
  const pt = (p, r, s) => [p[0] + r * Math.cos(base + s * off), p[1] + r * Math.sin(base + s * off)].join();
  return dot(a, ra, fill) + dot(b, rb, fill) + `<polygon points="${pt(a, ra, 1)} ${pt(b, rb, 1)} ${pt(b, rb, -1)} ${pt(a, ra, -1)}" fill="${fill}"/>`;
}
const floor = (x = 120, r = 95) => `<ellipse cx="${x}" cy="196" rx="${r}" ry="4" fill="#101113"/>`;

/* ---------- Accessoires ---------- */
const barbell = (p) => dot(p, 18, '#23252B', `fill-opacity=".45" stroke="${METAL}" stroke-width="3.5"`) + dot(p, 10, 'none', 'stroke="#71717A" stroke-width="1.5"') + dot(p, 3.5, SHOE);
const dumbbell = (p) => dot(p, 9.5, PAD, `stroke="${METAL}" stroke-width="2.5"`) + dot(p, 3, SHOE);
const handle = (p) => dot(p, 4.5, METAL);
// Papillon à ressort : deux boucles en mousse autour d'une charnière (le ressort ne résiste qu'à la fermeture).
function wing(h, tip) {
  const u = unit(h, tip), p = [u[1], -u[0]], l = dist(h, tip), pt = (d, s) => add(add(h, u, d), p, s).join(' ');
  const path = (c, w) => `<path d="M${pt(7, 2.5)}L${pt(l - 6, 6.5)}Q${pt(l + 5, 0)} ${pt(l - 6, -6.5)}L${pt(7, -2.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return line([h, add(h, u, 9)], METAL, 2.5) + path(BG, 7) + path(PAD, 4.5);
}
const papillon = (h, a, b) => wing(h, a) + wing(h, b) + dot(h, 4.5, METAL);
// Disque de glisse posé au sol, sous le pied.
const slider = (x) => `<ellipse cx="${x}" cy="195" rx="13" ry="4" fill="${PAD}" stroke="${METAL}" stroke-width="2"/>`;
// Ressort d'extenseur : zigzag entre deux poignées.
function spring(a, b) {
  const u = unit(a, b), p = [u[1], -u[0]], n = 18, at = (i) => add(mix(a, b, i / n), p, i < 2 || i > n - 2 ? 0 : i % 2 ? 4 : -4);
  return line(Array.from({ length: n + 1 }, (_, i) => at(i)), METAL, 2);
}
// Barre à ressort : deux poignées, un ressort au milieu ; bow > 0 la plie vers le bas.
function flexBar(a, b, bow) {
  const d = `M${a.join(' ')}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 2 * bow} ${b.join(' ')}`;
  const path = (c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return path(BG, 8) + path(METAL, 5) + path(SHOE, 8, 'pathLength="10" stroke-dasharray="0 3.4 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 .25 9"')
    + [[a, b], [b, a]].map(([p, q]) => line([p, add(p, unit(p, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bow]), 9)], PAD, 9)).join('');
}
// Bosu : demi-ballon posé au sol, sommet vers y = 177.
const bosu = (x, r = 36) => `<path d="M${x - r} 193C${x - r} 172 ${x + r} 172 ${x + r} 193Z" fill="#6B7080"/><rect x="${x - r - 2}" y="191" width="${2 * r + 4}" height="5" rx="2" fill="${METAL}"/>`;
// Petit ballon souple (pilates).
const softBall = (p, r = 13) => dot(p, r, '#6B7080', `stroke="${METAL}" stroke-width="2.5"`);
// Lest de cheville : manchon juste au-dessus du pied.
const lest = (ankle, knee) => { const a = mix(ankle, knee, .08), b = mix(ankle, knee, .24); return line([a, b], METAL, 14) + line([a, b], PAD, 10); };

/* ---------- Bonhomme de côté ---------- */
// n = côté « ventre » (1 ou -1) : sert aux pectoraux, au visage et aux cheveux.
const LOG = []; // longueurs des bras, pour l'auto-contrôle
function arm(sh, elbow, hand, far) {
  const upper = far ? FAR : SKIN;
  const z = Math.sqrt(Math.max(0, 29 ** 2 - dist(sh, elbow) ** 2)); // coude vers nous : raccourci, donc grossi
  const re = 5.4 + (far ? 0 : z * .15);
  return (far ? '' : limb(sh, 8.6, elbow, re + 1.4, BG) + limb(elbow, re + 1.4, hand, 5.2, BG))
    + limb(sh, 7.2, elbow, re, upper) + limb(sh, 7.6, mix(sh, elbow, .45), 6.4 + (re - 5.4) * .6, far ? FAR : SHIRT)
    + limb(elbow, re + .4, hand, 3.8, upper) + dot(hand, 5, upper);
}
function leg(hip, knee, ankle, toe, far) {
  const skin = far ? FAR : SKIN, u = unit(ankle, add(ankle, toe));
  return limb(hip, 10.5, knee, 7, skin) + limb(knee, 6.5, ankle, 3.8, skin)
    + limb(hip, 10.8, mix(hip, knee, .55), 9, far ? '#343741' : SHORTS)
    + limb(ankle, 4.6, add(ankle, u, 12), 3.4, far ? FAR : SHOE);
}
function side({ sh, hip, n, knee, ankle, toe = [1, .25], elbow, hand, vest, back = '', front = '', farLeg = [-7, -3], rear, farArm, mus, mid = '' }) {
  LOG.push([dist(sh, elbow), dist(elbow, hand)]);
  const u = unit(sh, hip), f = [-u[1] * n, u[0] * n]; // f : vers le ventre
  const shift = (p) => add(p, [-6, -4]), waist = mix(sh, hip, .58), chest = add(mix(sh, hip, .2), f, 2);
  const headC = ((p) => [p[0], Math.min(p[1], 184)])(add(add(sh, u, -27), f, 1)), hd = unit([0, 0], add(add([0, 0], u, -1), f, -.8));
  const a0 = Math.atan2(hd[1], hd[0]), on = (a) => [headC[0] + 11.6 * Math.cos(a), headC[1] + 11.6 * Math.sin(a)].join(' ');
  return floor() + back
    + (rear ? leg(add(hip, [-3, -1]), rear[0], rear[1], rear[2] || toe, true) : leg(add(hip, farLeg), add(knee, farLeg), add(ankle, farLeg), toe, true))
    + (farArm ? arm(shift(sh), ...farArm, true) : arm(shift(sh), shift(elbow), shift(hand), true))
    + limb(add(headC, u, 7), 5.5, sh, 6.5, SKIN) + dot(headC, 11.5, SKIN)
    + `<path d="M${on(a0 - 1.7)}A11.6 11.6 0 0 1 ${on(a0 + 1.7)}Q${add(headC, hd, 3).join(' ')} ${on(a0 - 1.7)}z" fill="${SHORTS}"/>`
    + limb(sh, 13, waist, 9, SHIRT) + limb(chest, 11, waist, 9, SHIRT) + limb(waist, 9, hip, 11, SHIRT)
    + limb(mix(waist, hip, .7), 10, hip, 11.2, SHORTS)
    + (vest ? limb(add(sh, u, 4), 13.5, add(sh, u, 26), 11.5, '#2B2E36') : '')
    + (J ? '' : mus === 'dos' ? limb(add(add(sh, u, 9), f, -6), 7, add(add(sh, u, 33), f, -4), 3.5, RED) : limb(add(add(sh, u, 5), f, 7), 6, add(add(sh, u, 21), f, 6), 3.5, RED))
    + mid + leg(hip, knee, ankle, toe, false) + muscleJambe(hip, knee, ankle, -n) + arm(sh, elbow, hand, false) + front;
}

/* ---------- Développés couchés, inclinés ---------- */
const flatBench = `<path d="M64 150V194M136 150V194M52 194h24M124 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="34" y="143" width="112" height="11" rx="5" fill="${PAD}"/>`;
function flat(t, { prop, vertical = false, back = '' }) {
  const sh = [80, 130], hip = [132, 134];
  const hand = vertical ? mix([92, 74], [92, 116], t) : mix([80, 72], [98, 115], t);
  const elbow = vertical ? mix([90, 102], [94, 145], t) : mix([80, 101], [103, 145], t);
  return side({ sh, hip, n: -1, knee: joint(hip, [172, 185], 45, -1), ankle: [172, 185], elbow, hand, back: back + flatBench, front: prop(hand), farLeg: [-12, -2] });
}
const inclineBench = `<path d="M120 170V194M62 141V194M50 194h24M108 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`
  + line([[51, 121], [123, 163]], PAD, 11) + line([[123, 165], [144, 165]], PAD, 11);
function incline(t, prop) {
  const sh = [83, 124], hip = [128, 150];
  const hand = mix(add(sh, [2, -56]), add(sh, [14, -10]), t), elbow = mix(add(sh, [1, -29]), add(sh, [17, 20]), t);
  return side({ sh, hip, n: -1, knee: joint(hip, [174, 185], 45, -1), ankle: [174, 185], elbow, hand, back: inclineBench, front: prop(hand), farLeg: [-12, -2] });
}

/* ---------- Debout / assis ---------- */
function seatedPress(t) {
  const sh = [92, 100], hip = [92, 150], hand = mix([116, 110], [149, 108], t), elbow = mix([84, 121], [121, 106], t);
  const back = `<path d="M70 92V158M70 164h48M80 166V194M108 166V194M64 30V194M50 194h80" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + line([[75, 90], [75, 150]], PAD, 10) + line([[78, 164], [116, 164]], PAD, 10) + line([[64, 34], add(hand, [0, -8]), hand], METAL, 5);
  return side({ sh, hip, n: -1, knee: [137, 153], ankle: [140, 187], elbow, hand, back, front: handle(hand) });
}
function bandPress(t) {
  const sh = [104, 66], hip = [100, 116], hand = mix([124, 82], [161, 70], t), elbow = mix([93, 87], [133, 70], t);
  const band = (p) => line([[94, 73], p], BAND, 3.5);
  return side({ sh, hip, n: -1, knee: joint(hip, [128, 187], 41, -1), ankle: [128, 187], elbow, hand, rear: [mix(hip, [70, 186], .5), [70, 186]],
    front: band(hand) + handle(hand) });
}

/* ---------- Pompes ---------- */
// Corps rigide qui pivote autour des pieds : longueur constante du début à la fin.
function pushup(t, { from, to, hand, foot = [30, 180], vest, back = '', front }) {
  const a = (from + (to - from) * t) * Math.PI / 180, sh = add(foot, [Math.cos(a), Math.sin(a)], 143);
  const hip = mix(foot, sh, 90 / 143), knee = mix(foot, sh, 45 / 143), h = typeof hand === 'function' ? hand(t) : hand;
  return side({ sh, hip, n: -1, knee, ankle: foot, toe: [.15, 1], elbow: joint(sh, h, 29.5, 1), hand: h, vest, back, front: front ? front(h) : '', farLeg: [0, -5] });
}
const bench = `<path d="M150 158V194M196 158V194" stroke="${FRAME}" stroke-width="6" stroke-linecap="round"/><rect x="140" y="153" width="68" height="10" rx="5" fill="${PAD}"/>`;
const grips = `<path d="M158 184h24M161 184v11M179 184v11" stroke="${METAL}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const strap = (top, p) => line([top, p], METAL, 2.5) + handle(p);

/* ---------- Dips ---------- */
function dip(t, rings) {
  const sh = mix([121, 56], [130, 84], t), hand = [120, 112];
  const hip = add(sh, unit([0, 0], mix([-.15, 1], [-.4, 1], t)), 52), knee = add(hip, [4, 42]), ankle = add(knee, [-33, 11]);
  const back = rings ? line([[114, 0], add(hand, [-6, -12])], FAR, 2.5)
    : `<path d="M86 108H148M96 108V194M140 108V194M84 194h24M128 194h24" stroke="${FRAME}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const front = rings ? line([[121, 0], add(hand, [0, -10])], METAL, 2.5) + dot(hand, 11, 'none', 'stroke="#C9A36A" stroke-width="4"')
    : line([[84, 113], [158, 113]], METAL, 4.5) + dot(hand, 5, SKIN);
  return side({ sh, hip, n: -1, knee, ankle, toe: [-1, .5], elbow: joint(sh, hand, 29, 1), hand, back, front, farLeg: [-6, -4] });
}

/* ---------- Vue de face ---------- */
function fArm(sh, elbow, hand, grow = 0) {
  const re = 4.8 + grow * 2.6;
  return limb(sh, 7.6, elbow, re + .9, BG) + limb(elbow, re + .9, hand, 3.6 + grow * 2, BG)
    + limb(sh, 6.8, elbow, re, SKIN) + limb(elbow, re + .4, hand, 3.4 + grow * 2, SKIN)
    + limb(sh, 8, mix(sh, elbow, .4), 6.4 + grow, SHIRT) + dot(hand, 4.5 + grow * 2, SKIN);
}
const fHead = (y = 38) => dot([120, y], 12, SKIN) + `<path d="M108 ${y}a12 12 0 0 1 24 0q-12-9-24 0z" fill="${SHORTS}"/>`;
const fChest = limb([117, 68], 5, [105, 70], 8, RED) + limb([123, 68], 5, [135, 70], 8, RED);
const fTorso = `<path d="M100 58Q120 52 140 58L134 86L132 108H108L106 86Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="5" stroke-linejoin="round"/>`;
function fStanding(back, arms, front = '') {
  const leg = (s) => {
    const hip = [120 + s * 8, 116], knee = [120 + s * 12, 152], ankle = [120 + s * 15, 187];
    return limb(hip, 9.5, knee, 6, SKIN) + limb(knee, 6, ankle, 3.6, SKIN) + limb(hip, 10, mix(hip, knee, .55), 8, SHORTS)
      + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  };
  return floor(120, 45) + back + leg(-1) + leg(1) + limb([120, 48], 5, [120, 62], 6, SKIN) + fTorso
    + `<path d="M108 105h24l3 15h-30z" fill="${SHORTS}" stroke="${SHORTS}" stroke-width="3" stroke-linejoin="round"/>` + fHead() + arms + front;
}
const both = (fn) => [-1, 1].map(fn).join('');
const mx = (s, p) => [120 + s * p[0], p[1]]; // point donné par rapport à l'axe du corps
function cableFly(t) {
  const hand = [mix([72, 52], [6, 106], t)[0] + 14 * Math.sin(Math.PI * t), mix([72, 52], [6, 106], t)[1]];
  const elbow = mix([47, 62], [27, 88], t);
  const rig = both((s) => line([mx(s, [96, 20]), mx(s, [96, 194])], FRAME, 6) + dot(mx(s, [93, 30]), 5, METAL));
  return fStanding(rig + both((s) => line([mx(s, [93, 30]), mx(s, hand)], METAL, 1.8)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t * .6) + handle(mx(s, hand))));
}
function bandFly(t) {
  const hand = mix([76, 70], [5, 78], t), elbow = mix([48, 70], [24, 82], t);
  return fStanding(both((s) => line([[120, 66], mx(s, hand)], BAND, 3.5)),
    both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), t) + handle(mx(s, hand))));
}
function pecDeck(t) {
  // Assis : bras à l'horizontale, avant-bras verticaux, les coudes se referment devant la poitrine.
  const a = (8 + 100 * t) * Math.PI / 180, ex = 20 + 30 * Math.cos(a), elbow = [ex, 82 + 6 * Math.sin(a)], hand = [ex - 1, elbow[1] - 26];
  const back = `<rect x="96" y="44" width="48" height="96" rx="10" fill="${FRAME}"/><path d="M58 16H182M90 146V194M150 146V194M76 194h88" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>`
    + both((s) => line([mx(s, [50, 17]), mx(s, hand)], METAL, 4));
  const legs = both((s) => {
    const knee = mx(s, [22, 140]), ankle = mx(s, [24, 187]);
    return limb(mx(s, [9, 122]), 11, knee, 8, SHORTS) + limb(knee, 6, ankle, 3.8, SKIN) + `<path d="M${ankle[0] - 5} ${ankle[1] - 1}h10l3 10h-16z" fill="${SHOE}"/>`;
  });
  return floor(120, 60) + back + `<rect x="94" y="126" width="52" height="12" rx="6" fill="${PAD}"/>` + limb([120, 50], 5, [120, 64], 6, SKIN)
    + `<g transform="translate(0 4)">${fTorso}</g>` + `<g transform="translate(0 4)">${fChest}</g>` + fHead(40) + legs
    + both((s) => fArm(mx(s, [20, 66]), mx(s, elbow), mx(s, hand), Math.sin(a) * .7)
      + line([mx(s, [ex - 2, elbow[1] - 4]), mx(s, [ex - 2, elbow[1] - 26])], PAD, 7));
}
function benchFly(t) {
  // Allongé, vu depuis la tête : les bras décrivent un arc, coudes légèrement fléchis (angle constant).
  const a = 4 + 90 * t;
  const pt = (p, l, deg) => [p[0] + l * Math.sin(deg * Math.PI / 180), p[1] - l * Math.cos(deg * Math.PI / 180)];
  const sh = [21, 132], elbow = pt(sh, 30, a + 4), hand = pt(elbow, 28, a - 14);
  const legs = both((s) => limb(mx(s, [12, 136]), 9, mx(s, [34, 126]), 7, SHORTS) + limb(mx(s, [34, 126]), 6, mx(s, [38, 188]), 4, FAR)
    + `<path d="M${120 + s * 38 - 6} 186h12l2 9h-16z" fill="${METAL}"/>`);
  return floor(120, 60) + `<path d="M108 156V194M132 156V194M96 194h48" stroke="${FRAME}" stroke-width="7" stroke-linecap="round" fill="none"/>` + legs
    + `<rect x="98" y="145" width="44" height="12" rx="6" fill="${PAD}"/>`
    + `<path d="M98 130Q120 118 142 130L137 145H103Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="6" stroke-linejoin="round"/>`
    + limb([116, 127], 5, [105, 130], 7.5, RED) + limb([124, 127], 5, [135, 130], 7.5, RED)
    + dot([120, 140], 13, SKIN) + dot([120, 140], 13, SHORTS, 'fill-opacity=".92"')
    + both((s) => fArm(mx(s, sh), mx(s, elbow), mx(s, hand)) + dumbbell(mx(s, hand)));
}

// Vu de face : les mains se rapprochent, la barre plie.
function barChest(t) {
  const hand = mix([31, 82], [9, 82], t), elbow = mix([46, 90], [31, 93], t);
  return fStanding('', '', flexBar(mx(-1, hand), mx(1, hand), 30 * t) + both((s) => fArm(mx(s, [20, 64]), mx(s, elbow), mx(s, hand), .3)));
}

/* ---------- Jambes (36) ---------- */
let J = 'quadris';
const TH = 42, SHIN = 40; // cuisse et tibia : longueurs fixes
const LEGS = []; // auto-contrôle des jambes
const rod = (pts, w = 6, c = FRAME) => line(pts, c, w);
const lerp = (a, b, t) => a + (b - a) * t;
const pol = (p, deg, l) => [p[0] + l * Math.cos(deg * Math.PI / 180), p[1] - l * Math.sin(deg * Math.PI / 180)];
// Genou à partir de la hanche et de la cheville (deux os de longueurs différentes).
function knee(hip, ankle, side = -1) {
  const u = unit(hip, ankle), d = Math.min(dist(hip, ankle), TH + SHIN - .01);
  const x = (TH * TH - SHIN * SHIN + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TH * TH - x * x));
  return [hip[0] + u[0] * x - u[1] * h * side, hip[1] + u[1] * x + u[0] * h * side];
}
function muscleJambe(hip, k, ankle, s) {
  const front = (a, b) => { const u = unit(a, b); return [u[1] * s, -u[0] * s]; };
  const p = front(hip, k), q = front(k, ankle);
  if (J === 'quadris') return limb(add(mix(hip, k, .2), p, 4), 5.5, add(mix(hip, k, .85), p, 3), 3, RED);
  if (J === 'ischios') return limb(add(mix(hip, k, .25), p, -4), 5.5, add(mix(hip, k, .85), p, -3), 3, RED);
  if (J === 'fessiers') return limb(add(hip, p, -6), 8, add(mix(hip, k, .28), p, -5), 4, RED);
  return limb(add(mix(k, ankle, .12), q, -3), 4.8, add(mix(k, ankle, .62), q, -2), 2.6, RED);
}
function man(o) {
  const k = o.knee || knee(o.hip, o.ankle);
  LEGS.push([dist(o.hip, k), dist(k, o.ankle)]);
  return side({ n: -1, ...o, knee: k });
}
// Jambe de derrière à partir de sa cheville.
const other = (hip, ankle, side = -1) => [knee(add(hip, [-3, -1]), ankle, side), ankle];
// Bras tendu : angle depuis la verticale basse, positif vers l'avant.
const armAt = (sh, deg) => ({ elbow: pol(sh, deg - 90, 29), hand: pol(sh, deg - 90, 57) });
const plate = barbell;
const kettle = (p) => `<path d="M${p[0] - 6} ${p[1] + 8}q-2 -11 6 -11t6 11" fill="none" stroke="${METAL}" stroke-width="4"/>` + dot(add(p, [0, 14]), 10, PAD, `stroke="${METAL}" stroke-width="2.5"`);

/* ---------- Squats ---------- */
function squat(t, kind) {
  const smith = kind === 'smith';
  if (kind === 'bosu') {
    const up = (p) => add(p, [0, -15]), sh2 = up(mix([106, 56], [105, 104], t));
    return man({ sh: sh2, hip: up(mix([104, 108], [78, 148], t)), ankle: up([106, 188]), ...armAt(sh2, lerp(8, 90, t)), back: bosu(112, 40), farLeg: [-6, -3] });
  }
  const ankle = smith ? [119, 188] : [106, 188];
  const hip = mix([104, 108], [78, 148], t), sh = mix([106, 56], smith ? [104, 101] : [105, 104], t);
  const o = { sh, hip, ankle, farLeg: [-6, -3] };
  if (kind === 'barre' || smith) {
    const bar = add(sh, [-5, 0]);
    Object.assign(o, { hand: bar, elbow: add(sh, [-13, 23]), front: plate(bar) });
    if (smith) o.back = rod([[bar[0], 6], [bar[0], 194]]) + rod([[60, 6], [150, 6]]);
  } else if (kind === 'goblet') {
    const hand = add(sh, [16, 12]);
    Object.assign(o, { hand, elbow: add(sh, [8, 28]), front: kettle(add(hand, [2, -8])) + dot(hand, 4.5, SKIN) });
  } else if (kind === 'elastique') {
    const hand = add(sh, [12, 2]);
    Object.assign(o, { hand, elbow: add(sh, [9, 29]), front: line([[ankle[0] + 6, 194], hand], BAND, 3.5) + handle(hand) });
  } else Object.assign(o, armAt(sh, lerp(8, 90, t)));
  return man(o);
}
function wallSit() {
  const hip = [80, 148], sh = [80, 96];
  return man({ sh, hip, knee: [122, 149], ankle: [122, 188], ...armAt(sh, 8), back: rod([[64, 30], [64, 194]], 10), farLeg: [-4, -3] });
}
function legPress(t) {
  const hip = [80, 160], sh = pol(hip, 130, 52), ankle = pol(hip, 32, lerp(80, 50, t)), c = pol(ankle, 32, 9);
  const back = rod([add(sh, [-10, 0]), add(hip, [-9, 9])], 11, PAD) + rod([[72, 170], [100, 170]], 11, PAD) + rod([[60, 194], [196, 194]])
    + rod([[96, 182], [190, 124]], 5) + rod([[76, 172], [76, 194]]);
  return man({ sh, hip, ankle, toe: [-.5, -1], ...armAt(sh, 20), back, front: rod([pol(c, 122, 22), pol(c, -58, 18)], 7, PAD), farLeg: [-4, -4] });
}
function lunge(t) {
  const hip = mix([104, 112], [102, 142], t), sh = add(hip, [3, -52]), ankle = [134, 188], rear = [68, 183];
  const a = armAt(sh, 2);
  return man({ sh, hip, ankle, ...a, rear: [...other(hip, rear), [.55, 1]], front: dumbbell(add(a.hand, [0, 3])) });
}
function bulgarian(t) {
  const hip = mix([104, 112], [94, 141], t), sh = pol(hip, 76, 52), ankle = [136, 188], a = armAt(sh, 0);
  const back = rod([[34, 160], [34, 194]]) + rod([[68, 160], [68, 194]]) + rod([[24, 156], [76, 156]], 10, PAD);
  return man({ sh, hip, ankle, ...a, rear: [...other(hip, [56, 148]), [-1, .15]], back, front: dumbbell(add(a.hand, [0, 3])) });
}
function stepUp(t) {
  const top = [134, 163], hip = mix([100, 112], [134, 83], t), sh = add(hip, [4, -52]);
  const far = add(mix([92, 188], [126, 163], t), [0, -22 * Math.sin(Math.PI * t)]);
  const back = rod([[124, 175], [124, 194]]) + rod([[172, 175], [172, 194]]) + rod([[116, 173], [180, 173]], 10, PAD);
  return man({ sh, hip, ankle: top, ...armAt(sh, 4), rear: other(hip, far), back });
}
function legExtension(t) {
  const sh = [80, 98], hip = [80, 148], k = [122, 149], a = lerp(-8, 80, t), ankle = pol(k, a - 90, SHIN), pad = add(pol(k, a - 90, 33), pol([0, 0], a, 9));
  const back = rod([[70, 94], [70, 152]], 11, PAD) + rod([[68, 160], [112, 160]], 10, PAD) + rod([[82, 164], [82, 194]], 7) + rod([[56, 194], [130, 194]], 7);
  return man({ sh, hip, knee: k, ankle, toe: pol([0, 0], a, 1), elbow: [84, 126], hand: [93, 154], back,
    front: rod([k, pad], 4, METAL) + dot(pad, 8, PAD, `stroke="${METAL}" stroke-width="2"`) + dot(k, 4, METAL), farLeg: [-5, -3] });
}
function boxJump(t) {
  // Trois temps : élan, saut, réception.
  const k = Math.min(1, Math.floor(t * 2)), u = t * 2 - k;
  const P = [{ hip: [58, 140], sh: [87, 97], ankle: [68, 188], a: -40 }, { hip: [98, 76], sh: [112, 26], ankle: [106, 128], a: 100 }, { hip: [146, 94], sh: [166, 46], ankle: [158, 145], a: 75 }];
  const g = (key) => mix(P[k][key], P[k + 1][key], u), sh = g('sh');
  const box = `<rect x="136" y="153" width="60" height="42" rx="4" fill="${PAD}"/>`;
  return man({ sh, hip: g('hip'), ankle: g('ankle'), ...armAt(sh, lerp(P[k].a, P[k + 1].a, u)), back: box, farLeg: [-7, -3] });
}

/* ---------- Charnière de hanche ---------- */
function romanian(t, kind) {
  const ankle = [106, 188], hip = mix([104, 108], [80, 118], t), sh = mix([106, 56], pol([80, 118], 12, 52), t);
  const a = armAt(sh, lerp(3, -13, t));
  return man({ sh, hip, ankle, ...a, front: kind === 'barre' ? plate(a.hand) : dumbbell(add(a.hand, [0, 3])), farLeg: [-6, -3] });
}
function deadlift(t) {
  const ankle = [110, 188], hip = mix([80, 143], [104, 108], t), sh = mix(pol([80, 143], 33, 52), [105, 56], t), hand = mix([119, 172], [112, 112], t);
  return man({ sh, hip, ankle, hand, elbow: mix(sh, hand, .5), front: plate(hand), farLeg: [-6, -3] });
}
function trapBar(t) {
  const ankle = [108, 188], hip = mix([79, 145], [104, 108], t), sh = mix(pol([79, 145], 46, 52), [106, 56], t), hand = mix([111, 165], [108, 113], t);
  return man({ sh, hip, ankle, hand, elbow: mix(sh, hand, .5), farLeg: [-6, -3],
    front: rod([add(hand, [-28, 6]), add(hand, [28, 6])], 4.5, METAL) + plate(add(hand, [0, 8])) + dot(hand, 5, SKIN) });
}
function swing(t) {
  const ankle = [106, 188], hip = mix([80, 128], [104, 108], t), sh = mix(pol([80, 128], 27, 52), [104, 56], t), deg = lerp(-36, 88, t), a = armAt(sh, deg);
  return man({ sh, hip, ankle, ...a, front: dot(pol(a.hand, deg - 90, 11), 11, PAD, `stroke="${METAL}" stroke-width="2.5"`) + dot(a.hand, 4.5, SKIN), farLeg: [-6, -3] });
}
function kickback(t) {
  const hip = [104, 108], sh = pol(hip, 78, 52), deg = lerp(8, -42, t), ankle = pol(hip, deg - 90, 80.5);
  return man({ sh, hip, ankle, toe: pol([0, 0], deg, 1), elbow: [133, 79], hand: [152, 88], rear: [knee(add(hip, [-3, -1]), [108, 188]), [108, 188]],
    back: rod([[156, 82], [156, 194]]) + rod([[196, 194], [196, 176]]), front: line([[196, 184], ankle], METAL, 1.8) + dot([196, 184], 5, METAL) + dot(ankle, 4.5, METAL) });
}

/* ---------- Ponts et hip thrust ---------- */
// Vue de côté : seule la partie de la bande qui passe devant la cuisse se voit, le reste est caché.
function bandAcross(hip, k) {
  const c = mix(hip, k, .84), u = unit(hip, k), p = [u[1] * 7.2, -u[0] * 7.2];
  return line([add(c, p), add(c, p, -1)], BAND, 4.5);
}
function hipThrust(t, kind) {
  const sh = [62, 146], hip = pol(sh, lerp(-36, -1, t), 52), ankle = [152, 188], hand = add(hip, [1, -10]);
  const back = rod([[26, 160], [26, 194]]) + rod([[56, 160], [56, 194]]) + rod([[18, 156], [64, 156]], 11, PAD);
  return man({ sh, hip, ankle, hand, elbow: add(mix(sh, hand, .5), [0, 12]), back, front: kind === 'barre' ? plate(add(hip, [2, -9])) : dumbbell(add(hip, [2, -10])), farLeg: [-6, -3] });
}
function bridge(t, kind) {
  const sh = [56, 180], far = kind === 'sol';
  const hip = pol(sh, lerp(-2, kind === 'banc' ? 22 : 29, t), 52), ankle = kind === 'banc' ? [162, 152] : far ? [166, 188] : [138, 188];
  const o = { sh, hip, ankle, elbow: [84, 188], hand: [112, 190], farLeg: [-6, -3] };
  if (kind === 'banc') {
    o.back = rod([[156, 166], [156, 194]]) + rod([[194, 166], [194, 194]]) + rod([[148, 162], [202, 162]], 10, PAD);
    const leg2 = pol(hip, lerp(46, 58, t), TH);
    o.rear = [leg2, pol(leg2, lerp(42, 54, t), SHIN)];
    o.toe = [.3, -1];
  }
  if (kind === 'bande') {
    const k = knee(hip, ankle);
    o.front = bandAcross(hip, k);
  }
  return man(o);
}
function ballCurl(t, straps) {
  const sh = [56, 180], hip = pol(sh, lerp(18, 30, t), 52), ankle = mix([178, 149], [138, 146], t), ball = add(ankle, [2, 23]);
  return man({ sh, hip, ankle, toe: [.3, -1], elbow: [84, 189], hand: [112, 190], farLeg: [-4, -4],
    back: straps ? '' : dot(ball, 22, PAD), front: straps ? strap([198, -4], ankle) : '' });
}

/* ---------- Leg curl ---------- */
function lyingCurl(t, band) {
  const y = band ? 182 : 138, hip = [106, y], sh = [158, y - 2], k = [64, y + 2], a = lerp(181, 68, t), ankle = pol(k, a, SHIN);
  const back = band ? rod([[20, 196], [20, 172]]) : rod([[52, y + 14], [178, y + 14]], 11, PAD) + rod([[70, y + 20], [70, 194]], 7) + rod([[160, y + 20], [160, 194]], 7);
  const pad = add(pol(k, a, 34), pol([0, 0], a - 90, 9));
  return man({ sh, hip, knee: k, ankle, toe: pol([0, 0], a - 90 + 180, 1), elbow: band ? [166, 191] : [164, y + 26], hand: band ? [190, 191] : [184, y + 18], back,
    front: band ? line([[20, 184], ankle], BAND, 3.5) : rod([k, pad], 4, METAL) + dot(pad, 8, PAD, `stroke="${METAL}" stroke-width="2"`) + dot(k, 4, METAL), farLeg: [0, -5] });
}

// Allongé sur le ventre, papillon derrière le genou : les talons montent et le referment.
function curlPapillon(t) {
  const y = 182, hip = [106, y], sh = [158, y - 2], k = [64, y + 2], a = lerp(165, 68, t), ankle = pol(k, a, SHIN);
  const h = add(k, pol([0, 0], a / 2, 11));
  return man({ sh, hip, knee: k, ankle, toe: pol([0, 0], a + 90, 1), elbow: [166, 191], hand: [190, 191],
    front: papillon(h, add(mix(k, hip, .8), [0, -13]), add(mix(k, ankle, .85), pol([0, 0], a - 90, 10))), farLeg: [0, -5] });
}

// À quatre pattes : la cuisse part en arrière et monte, genou fléchi à 90°.
function quadKick(t) {
  const sh = [150, 138], hip = [98, 146], a = lerp(4, 94, t), rear = [[97, 187], [58, 188], [-1, .1]];
  const kn = pol(hip, 270 - a, TH), an = pol(kn, 180 - a, SHIN), hand = [152, 190];
  return man({ sh, hip, knee: kn, ankle: an, toe: pol([0, 0], 180 - a, 1), elbow: joint(sh, hand, 29, 1), hand, rear, front: lest(an, kn) });
}
// Couché sur le côté, face à nous : hanche au sol, tête posée sur la main (coude au sol), la jambe du dessus monte.
function sideRaise(t) {
  const hip = [118, 181], sh = [70, 165], top = add(hip, [0, -5]), a = lerp(1, 38, t), k = pol(top, a, TH), ankle = pol(k, a, SHIN);
  const low = add(hip, [2, 5]), k2 = pol(low, -1.5, TH), an2 = pol(k2, -1.5, SHIN), head = [50, 147];
  const eye = (y) => dot([head[0] + 3, y], 1.7, FRAME);
  LEGS.push([dist(top, k), dist(k, ankle)]);
  return floor(118, 108)
    // Bras du dessous : coude au sol, la main soutient la tête.
    + limb(sh, 7.5, [50, 191], 5.5, FAR) + limb([50, 191], 5.5, [34, 156], 3.8, FAR) + dot([35, 154], 5.5, FAR)
    // Jambe du dessous, posée au sol.
    + limb(low, 9.5, k2, 6.5, FAR) + limb(k2, 6, an2, 3.8, FAR) + limb(an2, 4.6, add(an2, [5, -10]), 3.4, FAR)
    + limb(sh, 14, mix(sh, hip, .55), 10.5, SHIRT) + limb(mix(sh, hip, .55), 10.5, hip, 13, SHIRT) + limb(mix(sh, hip, .76), 11.5, hip, 13.2, SHORTS)
    // Tête posée de profil couché, visage vers nous.
    + limb(head, 6, sh, 7, SKIN) + dot(head, 12, SKIN) + eye(head[1] - 4.5) + eye(head[1] + 3.5)
    + line([[head[0] + 8, head[1] - 2.5], [head[0] + 8, head[1] + 2]], FRAME, 1.8)
    + `<path d="M${head[0]} ${head[1] - 12}a12 12 0 0 0 0 24q-5-12 0-24z" fill="${SHORTS}"/>`
    + limb(top, 10.5, k, 7, SKIN) + limb(k, 6.5, ankle, 3.8, SKIN) + limb(top, 10.8, mix(top, k, .55), 9, SHORTS)
    + limb(ankle, 4.6, pol(ankle, a - 60, 11), 3.4, SHOE) + limb(add(hip, [-3, -10]), 6.5, pol(add(hip, [-1, -9]), a, 15), 3.5, RED)
    + lest(ankle, k)
    // Bras du dessus : la main posée au sol devant la poitrine.
    + limb(sh, 8.4, [92, 164], 6.6, BG) + limb([92, 164], 6.6, [97, 191], 5, BG)
    + limb(sh, 7, [92, 164], 5.2, SKIN) + limb([92, 164], 5.4, [97, 191], 3.8, SKIN) + limb(sh, 7.6, mix(sh, [92, 164], .5), 6.2, SHIRT) + dot([97, 191], 5, SKIN);
}

// Sur le dos, bassin levé : les talons glissent vers les fesses.
function slideCurl(t) {
  const sh = [56, 180], hip = pol(sh, lerp(11, 29, t), 52), ankle = [lerp(184, 138, t), 188];
  return man({ sh, hip, ankle, toe: [.3, -1], elbow: [84, 188], hand: [112, 190], back: slider(ankle[0]), farLeg: [-6, -3] });
}
// Debout : le pied arrière glisse loin derrière pendant que le genou avant plie.
function slideLunge(t) {
  const hip = mix([116, 108], [100, 142], t), sh = add(hip, [3, -52]), ankle = [122, 188], rear = [lerp(112, 54, t), lerp(188, 183, t)];
  return man({ sh, hip, ankle, ...armAt(sh, 6), rear: [...other(hip, rear), [1, lerp(.25, 1, t)]], back: slider(rear[0] + 8) });
}

// Pont avec le petit ballon serré entre les genoux (entre la jambe proche et la jambe du fond).
function ballBridge(t) {
  const sh = [56, 180], hip = pol(sh, lerp(-2, 29, t), 52), ankle = [138, 188];
  return man({ sh, hip, ankle, elbow: [84, 188], hand: [112, 190], farLeg: [-8, -6], mid: softBall(add(knee(hip, ankle), [-4, 2]), 14) });
}

/* ---------- Mollets ---------- */
function standingCalf(t, kind) {
  const ball = [118, 175], deg = lerp(-28, 46, t), ankle = pol(ball, 180 + deg, 13);
  const hip = add(ankle, [-1, -81]), sh = add(hip, [2, -52]), o = { sh, hip, ankle, toe: unit(ankle, ball), farLeg: [-6, -3] };
  const step = `<rect x="115" y="180" width="46" height="15" rx="3" fill="${PAD}"/>`;
  Object.assign(o, armAt(sh, 3));
  o.back = step;
  if (kind === 'haltere') o.front = dumbbell(add(o.hand, [0, 3]));
  if (kind === 'smith') {
    const bar = add(sh, [-5, 0]);
    Object.assign(o, { hand: bar, elbow: add(sh, [-13, 23]), front: plate(bar), back: step + rod([[bar[0], -8], [bar[0], 194]]) });
  }
  return man(o);
}
function seatedCalf(t) {
  const hip = [84, 146], sh = [88, 94], ball = [136, 182], ankle = pol(ball, 180 + lerp(-18, 48, t), 13), k = knee(hip, ankle);
  const back = rod([[84, 164], [84, 194]], 7) + rod([[64, 160], [100, 160]], 11, PAD) + `<rect x="133" y="187" width="30" height="8" rx="3" fill="${PAD}"/>` + rod([[60, 194], [170, 194]], 5);
  return man({ sh, hip, knee: k, ankle, toe: unit(ankle, ball), elbow: [100, 118], hand: add(k, [-6, -12]), back,
    front: rod([add(k, [-13, -11]), add(k, [2, -11])], 10, PAD) + rod([add(k, [2, -11]), [168, 150], [168, 194]], 4, METAL), farLeg: [-5, -3] });
}
function pressCalf(t) {
  const hip = [80, 160], sh = pol(hip, 130, 52), ball = pol(hip, 31, 80), dir = lerp(122, 62, t), ankle = pol(ball, dir + 180, 13), c = pol(ball, 31, 7);
  const back = rod([add(sh, [-10, 0]), add(hip, [-9, 9])], 11, PAD) + rod([[72, 170], [100, 170]], 11, PAD) + rod([[60, 194], [196, 194]]) + rod([[96, 182], [190, 128]], 5);
  return man({ sh, hip, ankle, toe: unit(ankle, ball), ...armAt(sh, 20), back, front: rod([pol(c, 121, 20), pol(c, -59, 24)], 7, PAD), farLeg: [-4, -4] });
}

/* ---------- Vue de face ---------- */
const hips = (y, spread = 0) => [-1, 1].map((s) => limb([120 + s * (13 + spread), y - 4], 6.5, [120 + s * (10 + spread), y + 6], 4.5, RED)).join('');
const foot = (p) => `<path d="M${p[0] - 5} ${p[1] - 1}h10l3 9h-16z" fill="${SHOE}"/>`;
function upperBody(dy, clasp) {
  const arms = [-1, 1].map((s) => {
    const sh = [120 + s * 20, 66 + dy];
    return clasp ? fArm(sh, [120 + s * 24, 92 + dy], [120 + s * 4, 88 + dy]) : fArm(sh, [120 + s * 27, 93 + dy], [120 + s * 24, 120 + dy]);
  }).join('');
  return limb([120, 48 + dy], 5, [120, 62 + dy], 6, SKIN) + `<g transform="translate(0 ${dy})">${fTorso}</g>` + fHead(38 + dy) + arms;
}
function abduction(t, machine) {
  const legs = [-1, 1].map((s) => {
    const hip = [120 + s * 10, 134], k = [120 + s * lerp(13, 42, t), 152], ankle = [120 + s * lerp(15, 36, t), 188];
    return { k, svg: limb(hip, 10.5, k, 8, SHORTS) + limb(k, 6.5, ankle, 3.8, SKIN) + foot(ankle) };
  });
  const [l, r] = legs;
  const extra = machine ? legs.map((g, i) => rod([add(g.k, [(i ? 1 : -1) * 11, -9]), add(g.k, [(i ? 1 : -1) * 11, 11])], 9, PAD)).join('')
    : line([add(l.k, [-7, -7]), add(r.k, [7, -7])], BAND, 4.5);
  const seat = (machine ? `<rect x="94" y="50" width="52" height="94" rx="10" fill="${FRAME}"/>` : '') + rod([[104, 146], [104, 194]], 7) + rod([[136, 146], [136, 194]], 7)
    + `<rect x="90" y="139" width="60" height="11" rx="5" fill="${PAD}"/>`;
  return floor(120, 60) + seat + upperBody(18, false) + legs[0].svg + legs[1].svg + extra + hips(132, 2);
}
function sideWalk(t) {
  // Pas chassés : un pied s'écarte, l'autre rejoint.
  const lx = lerp(-16, -34, Math.min(1, t * 2)) + lerp(0, 18, Math.max(0, t * 2 - 1)), rx = lerp(16, 16, t) + lerp(0, 18, Math.max(0, t * 2 - 1));
  const mid = (lx + rx) / 2;
  const legs = [[-1, lx], [1, rx]].map(([s, x]) => {
    const hip = [120 + mid + s * 9, 126], ankle = [120 + x, 188], k = [(hip[0] + ankle[0]) / 2 + s * 5, 156];
    return { k, svg: limb(hip, 9.5, k, 6.5, SKIN) + limb(k, 6, ankle, 3.6, SKIN) + limb(hip, 10, mix(hip, k, .55), 8, SHORTS) + foot(ankle) };
  });
  return floor(120 + mid, 55) + legs[0].svg + legs[1].svg + `<g transform="translate(${mid} 0)">${upperBody(12, true)}${hips(124)}</g>`
    + line([add(legs[0].k, [-6, -9]), add(legs[1].k, [6, -9])], BAND, 4.5);
}

const demo = (id, name, mus, fn) => [id, name, (t) => { J = mus; return fn(t); }];
const DEMOS = [
  demo('squat_barre', 'Squat barre', 'quadris', (t) => squat(t, 'barre')),
  demo('squat_goblet', 'Squat goblet', 'quadris', (t) => squat(t, 'goblet')),
  demo('presse', 'Presse à cuisses', 'quadris', legPress),
  demo('fentes', 'Fentes avant haltères', 'quadris', lunge),
  demo('fentes_bulgares', 'Fentes bulgares', 'quadris', bulgarian),
  demo('leg_ext', 'Leg extension', 'quadris', legExtension),
  demo('squat_pdc', 'Squat au poids du corps', 'quadris', (t) => squat(t)),
  demo('chaise', 'Chaise contre un mur (tenu, sans bouger)', 'quadris', wallSit),
  demo('step_up', 'Montées sur banc', 'quadris', stepUp),
  demo('squat_elastique', 'Squat à l’élastique', 'quadris', (t) => squat(t, 'elastique')),
  demo('hip_thrust_barre', 'Hip thrust barre', 'fessiers', (t) => hipThrust(t, 'barre')),
  demo('hip_thrust_halt', 'Hip thrust haltère', 'fessiers', (t) => hipThrust(t)),
  demo('pont_fessier', 'Pont fessier au sol', 'fessiers', (t) => bridge(t)),
  demo('kick_poulie', 'Kickback fessier à la poulie', 'fessiers', kickback),
  demo('abduction_elastique', 'Abduction à l’élastique', 'fessiers', (t) => abduction(t)),
  demo('abduction_machine', 'Abduction à la machine', 'fessiers', (t) => abduction(t, true)),
  demo('swing_kb', 'Kettlebell swing', 'fessiers', swing),
  demo('sdt_roumain_barre', 'Soulevé de terre roumain barre', 'ischios', (t) => romanian(t, 'barre')),
  demo('sdt_roumain_halt', 'Soulevé de terre roumain haltères', 'ischios', (t) => romanian(t)),
  demo('sdt', 'Soulevé de terre', 'ischios', deadlift),
  demo('leg_curl', 'Leg curl à la machine', 'ischios', (t) => lyingCurl(t)),
  demo('leg_curl_elastique', 'Leg curl à l’élastique', 'ischios', (t) => lyingCurl(t, true)),
  demo('pont_1jambe', 'Pont ischios pieds surélevés', 'ischios', (t) => bridge(t, 'banc')),
  demo('pont_ischios_sol', 'Pont ischios au sol', 'ischios', (t) => bridge(t, 'sol')),
  demo('mollets_debout', 'Extensions mollets debout', 'mollets', (t) => standingCalf(t)),
  demo('mollets_halt', 'Extensions mollets haltère', 'mollets', (t) => standingCalf(t, 'haltere')),
  demo('mollets_presse', 'Mollets à la presse', 'mollets', pressCalf),
  demo('mollets_assis', 'Mollets assis à la machine', 'mollets', seatedCalf),
  demo('squat_smith', 'Squat à la Smith', 'quadris', (t) => squat(t, 'smith')),
  demo('sdt_trap', 'Soulevé de terre barre hexagonale', 'quadris', trapBar),
  demo('box_jump', 'Sauts sur box', 'quadris', boxJump),
  demo('marche_laterale', 'Marche latérale à la mini-bande', 'fessiers', sideWalk),
  demo('pont_mini_bande', 'Pont fessier à la mini-bande', 'fessiers', (t) => bridge(t, 'bande')),
  demo('leg_curl_swiss', 'Leg curl sur swiss ball', 'ischios', (t) => ballCurl(t)),
  demo('leg_curl_trx', 'Leg curl aux sangles', 'ischios', (t) => ballCurl(t, true)),
  demo('pap_leg_curl', 'Flexion jambe au papillon', 'ischios', curlPapillon),
  demo('lest_kickback', 'Coup de pied arrière à quatre pattes (lests)', 'fessiers', quadKick),
  demo('lest_abduction', 'Jambe sur le côté, allongé (lests)', 'fessiers', sideRaise),
  demo('disque_curl', 'Leg curl glissé', 'ischios', slideCurl),
  demo('disque_fente', 'Fente arrière glissée', 'quadris', slideLunge),
  demo('ballon_pont', 'Pont fessier, ballon entre les genoux', 'fessiers', ballBridge),
  demo('bosu_squat', 'Squat sur Bosu', 'quadris', (t) => squat(t, 'bosu')),
  demo('mollets_smith', 'Mollets à la Smith', 'mollets', (t) => standingCalf(t, 'smith')),
];


for (const d of DEMOS) ALL[d[0]] = { box: '12 -10 216 214', draw: (t) => { LOG.length = 0; LEGS.length = 0; return d[2](t); } };
})();

export const IDS = Object.keys(ALL);
export function exerciseSvg(id, t, label = '') {
  const a = ALL[id];
  return a ? `<svg viewBox="${a.box}" role="img" aria-label="${label}">${a.draw(t)}</svg>` : '';
}
