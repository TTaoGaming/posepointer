// Where makeup goes on a face: soft shapes drawn from MediaPipe's 478 face points, for the saved photo (./makeup.js) and for the live mirror
// (./live.js) alike, so that a guest sees the look they will get. Each kind of makeup is one colour channel of one of four canvases.
// Edges are made soft with canvas shadows, which every browser has (Safari lacks the canvas filter).

/** What is in the red, green and blue of each canvas. skin: what may be evened out. under: below the eyes. catch: the light's spot in the eyes.
 *  The first two hold only what is soft, and may be much smaller than the picture: a wide soft edge is what costs time. */
export const CHANNELS = [['blush', 'contour', 'glow'], ['skin', 'under', 'shadow'], ['lips', 'liner', 'brows'], ['teeth', 'eyes', 'catch']];
const INK = {};
CHANNELS.forEach((names, tile) => { names.forEach((name, c) => { INK[name] = [tile, [0, 0, 0].map((_, i) => (i === c ? 255 : 0)).join(',')]; }); });

export const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146], MOUTH = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const FINGERS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]], PALM = [0, 1, 5, 9, 13, 17];
const NOSTRILS = [98, 97, 2, 326, 327, 294, 1, 64];
/** The two halves of a face, the same point numbers in the same places: [the half on the left of an unmirrored picture, the other]. */
const SIDES = [
  { ear: 234, iris: 468, rim: 469, over: [33, 246, 161, 160, 159, 158, 157, 173, 133], below: [33, 7, 163, 144, 145, 153, 154, 155, 133], crease: [130, 247, 30, 29, 27, 28, 56, 190, 243], high: [226, 113, 225, 224, 223, 222, 221, 189, 244],
    brow: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46], apple: 50, outer: 123, bone: [116, 117, 118], hollow: [177, 147, 187], jaw: [58, 172, 136, 150], temple: [162, 21, 54], wing: [193, 122, 196, 198], bag: [[226, 31, 228, 229, 230, 231, 232, 233, 244], [111, 117, 118, 119, 120, 121, 128]] },
  { ear: 454, iris: 473, rim: 474, over: [263, 466, 388, 387, 386, 385, 384, 398, 362], below: [263, 249, 390, 373, 374, 380, 381, 382, 362], crease: [359, 467, 260, 259, 257, 258, 286, 414, 463], high: [446, 342, 445, 444, 443, 442, 441, 413, 464],
    brow: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276], apple: 280, outer: 352, bone: [345, 346, 347], hollow: [401, 376, 411], jaw: [288, 397, 365, 379], temple: [389, 251, 284], wing: [417, 351, 419, 420], bag: [[446, 261, 448, 449, 450, 451, 452, 453, 464], [340, 346, 347, 348, 349, 350, 357]] },
];

const ramp = (v, from, to) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const wideOf = (face) => Math.max(far(face[234], face[454]), 0.75 * far(face[10], face[152]));

/** A smooth line through all the points (Catmull-Rom). */
function curve(g, points, closed) {
  const n = points.length, at = (i) => (closed ? points[(i + n) % n] : points[Math.min(n - 1, Math.max(0, i))]);
  g.moveTo(...points[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) g.closePath();
}
const AWAY = 20000; // what casts a shadow is drawn this far off the canvas: only the soft shadow falls on it

/** Draws every face's makeup into the four canvases' contexts, A point x, y of the picture is at
 *  ((x - left) * scale, (y - top) * scale); `scale` is one number, or one for each canvas. `wears`: a look's recipe,
 *  for the shape of its eyes. `hands`: the 21 points of each hand, in the picture's points: nothing is drawn where one is. */
export function drawShapes(tiles, faces, { left = 0, top = 0, scale: size = 1, hands = [], wears: { wing = 1, lash = 1, smoke = 0 } = {} } = {}) {
  const scales = tiles.map((_, i) => size[i] ?? size);
  for (const g of tiles) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.shadowColor = 'transparent'; g.fillStyle = '#000'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.lineCap = g.lineJoin = 'round'; }
  /** One soft shape. `soft`: how far its edge is spread, in the picture's points. */
  const put = (name, much, soft, shape, { line = 0, how = 'lighter' } = {}) => {
    if (much <= 0.004) return;
    const [tile, ink] = INK[name], g = tiles[tile], scale = scales[tile], blur = soft * scale * 2, colour = how === 'lighter' ? `rgba(${ink},${Math.min(1, much)})` : `rgba(0,0,0,${Math.min(1, much)})`;
    g.save();
    g.globalCompositeOperation = how;
    const off = blur > 1 ? AWAY : 0;
    if (off) { g.shadowColor = colour; g.shadowBlur = blur; g.shadowOffsetX = off; g.fillStyle = g.strokeStyle = '#000'; } else g.fillStyle = g.strokeStyle = colour;
    g.setTransform(scale, 0, 0, scale, -left * scale - off, -top * scale);
    g.beginPath(); shape(g);
    if (line) { g.lineWidth = line; g.stroke(); } else g.fill('evenodd');
    g.restore();
  };
  const clear = (name, soft, shape, line = 0) => { // takes one channel back to nothing, the others stay
    const [tile] = INK[name], g = tiles[tile], scale = scales[tile], own = INK[name][1].split(',').map((v) => 255 - v).join(',');
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = g.strokeStyle = `rgb(${own})`;
    g.setTransform(scale, 0, 0, scale, -left * scale, -top * scale); g.beginPath(); shape(g);
    if (line) { g.lineWidth = line; g.stroke(); } else g.fill();
    g.restore();
  };

  for (const face of faces) {
    const wide = wideOf(face), p = (i) => face[i], of = (ids) => ids.map(p), ring = (ids) => (g) => curve(g, of(ids), true);
    if (wide * Math.max(...scales) < 24) continue;
    const down = mix([0, 0], [p(152)[0] - p(10)[0], p(152)[1] - p(10)[1]], 1 / Math.max(1, far(p(152), p(10)))); // one step from the forehead to the chin
    const [near, other] = SIDES.map(({ ear }) => far(p(1), p(ear))), turned = [near, other].map((v) => ramp(v / (near + other || 1), 0.1, 0.28)); // 0: that half is turned away

    put('skin', 1, 0.02 * wide, ring(OVAL));
    SIDES.forEach((side, s) => {
      const seen = turned[s], ear = p(side.ear), eye = far(p(side.over[0]), p(side.over[8])), open = far(p(side.over[4]), p(side.below[4])) / Math.max(1, eye), middle = mix(p(side.over[0]), p(side.over[8]), 0.5);
      const over = of(side.over), below = of(side.below), crease = of(side.crease), high = of(side.high), brow = side.brow;
      // Cheeks: a broad soft oval from the apple up to the ear; the hollow under it; light on the bone over it.
      const apple = mix(p(side.apple), p(side.outer), 0.35), up = mix(apple, ear, 0.42);
      put('blush', 0.95 * seen, 0.075 * wide, (g) => { g.moveTo(...apple); g.lineTo(...up); }, { line: 0.1 * wide });
      put('contour', 0.85 * seen, 0.04 * wide, (g) => curve(g, [mix(ear, p(side.hollow[0]), 0.6), p(side.hollow[1]), mix(p(side.hollow[1]), p(side.hollow[2]), 0.75)], false), { line: 0.05 * wide });
      put('contour', 0.55 * seen, 0.045 * wide, (g) => curve(g, of(side.jaw), false), { line: 0.05 * wide });
      put('contour', 0.5 * seen, 0.05 * wide, (g) => curve(g, of(side.temple), false), { line: 0.06 * wide });
      put('contour', 0.4 * seen, 0.012 * wide, (g) => curve(g, of(side.wing), false), { line: 0.014 * wide });
      put('glow', 0.85 * seen, 0.03 * wide, (g) => curve(g, [mix(p(side.bone[0]), ear, 0.1), mix(p(side.bone[0]), p(side.apple), 0.15), mix(p(side.bone[1]), p(side.apple), 0.3)], false), { line: 0.05 * wide });
      put('glow', 0.35 * seen, 0.014 * wide, (g) => curve(g, [mix(high[1], p(brow[9]), 0.5), mix(high[3], p(brow[7]), 0.5)], false), { line: 0.016 * wide });
      const [bag, cheek] = side.bag.map(of);
      put('under', 0.9 * seen, 0.018 * wide, (g) => { curve(g, [...bag, ...cheek.slice().reverse()], true); });

      // Lids: colour from the lashes to a little over the crease, deepest outside; a line that grows outward into a short wing; lashes.
      put('shadow', 0.8, 0.012 * wide, (g) => curve(g, [...over, ...crease.map((v, i) => mix(v, high[i], 0.7 + 0.2 * smoke)).reverse()], true));
      put('shadow', 0.5, 0.022 * wide, (g) => curve(g, [over[0], over[2], mix(crease[2], high[2], 0.5), mix(crease[0], high[0], 0.4)], true));
      put('shadow', 0.3 + 0.45 * smoke, (0.008 + 0.006 * smoke) * wide, (g) => curve(g, below.slice(0, 5), false), { line: (0.012 + 0.012 * smoke) * wide });
      const out = [over[0][0] - over[8][0], over[0][1] - over[8][1]].map((v) => v / Math.max(1, eye)), tip = [0, 1].map((i) => over[0][i] + (out[i] * 0.2 - down[i] * 0.12) * eye * wing), bold = Math.max(0, wing - 1);
      const thick = over.map((v, i) => { const t = 1 - i / 8, lift = eye * (0.018 + (0.055 + 0.05 * bold) * t ** 1.3); return [v[0] - down[0] * lift, v[1] - down[1] * lift]; });
      put('liner', 0.95, 0.0025 * wide, (g) => { curve(g, over, false); curve2(g, [...thick].reverse()); g.lineTo(...tip); g.closePath(); });
      put('liner', 0.35, 0.004 * wide, (g) => curve(g, below.slice(0, 4), false), { line: 0.006 * wide });
      for (let k = 0; k < 21; k++) { // lashes: short curves, fanned out, longest outside the middle
        const t = k / 20, at = t * 7.4, i = Math.min(7, at | 0), root = mix(over[i], over[i + 1], at - i), fan = 1 - 2 * t, long = lash * eye * (0.085 + 0.085 * Math.sin(Math.PI * Math.min(1, 1.15 - t))) * (open < 0.12 ? 0.8 : 1);
        const to = [0, 1].map((c) => root[c] + long * (out[c] * (0.75 * fan + 0.12) + down[c] * (open < 0.12 ? 0.55 : -0.85))), bend = [0, 1].map((c) => mix(root, to, 0.5)[c] + long * 0.2 * (out[c] * (fan >= 0 ? 1 : -1) * 0.6 + down[c] * 0.5));
        put('liner', 0.7, 0, (g) => { g.moveTo(...root); g.quadraticCurveTo(...bend, ...to); }, { line: Math.max(0.7 / scales[INK.liner[0]], 0.0036 * wide) });
      }
      put('brows', 0.95, 0.008 * wide, (g) => curve(g, of(brow), true));
      // The eyeball, only while it is open: nothing may be painted on a lid.
      if (open > 0.14) {
        const ball = (g) => curve(g, [...over, ...below.slice(1, 8).reverse()], true), rim = [1, 2, 3].map((i) => p(side.rim + i)).concat([p(side.rim)]), iris = p(side.iris), r = rim.reduce((n, v) => n + far(v, iris), 0) / 4;
        if (r > 0 && far(iris, middle) < eye * 0.6) {
          const g = tiles[INK.eyes[0]], scale = scales[INK.eyes[0]];
          g.save(); g.setTransform(scale, 0, 0, scale, -left * scale, -top * scale); g.beginPath(); ball(g); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${INK.eyes[1]})`; g.beginPath(); ball(g); g.fill(); g.restore();
          const c = tiles[INK.catch[0]];
          c.save(); c.setTransform(scale, 0, 0, scale, -left * scale, -top * scale); c.beginPath(); ball(c); c.clip(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${INK.catch[1]},0.9)`;
          c.beginPath(); c.arc(iris[0] - 0.3 * r, iris[1] - 0.36 * r, 0.12 * r, 0, 7); c.fill(); c.restore();
        }
      }
      for (const [ids, grow] of [[[...side.over, ...side.below.slice(1, 8).reverse()], 0.03], [brow, 0.02]]) { clear('skin', 0, ring(ids)); clear('skin', 0, ring(ids), grow * wide); }
    });
    // Light down the nose, over the lip, on the chin and the forehead.
    put('glow', 0.75, 0.011 * wide, (g) => curve(g, of([6, 197, 195, 5]), false), { line: 0.018 * wide });
    put('glow', 0.55, 0.01 * wide, (g) => { g.moveTo(...p(4)); g.lineTo(...mix(p(4), p(5), 0.2)); }, { line: 0.03 * wide });
    put('glow', 0.4, 0.008 * wide, (g) => curve(g, [mix(p(37), p(167), 0.35), mix(p(0), p(164), 0.25), mix(p(267), p(393), 0.35)], false), { line: 0.01 * wide });
    put('glow', 0.35, 0.03 * wide, (g) => { g.moveTo(...mix(p(151), p(108), 0.5)); g.lineTo(...mix(p(151), p(337), 0.5)); }, { line: 0.07 * wide });
    put('glow', 0.3, 0.02 * wide, (g) => { g.moveTo(...p(199)); g.lineTo(...mix(p(199), p(175), 0.3)); }, { line: 0.04 * wide });

    const gap = far(p(13), p(14)) / Math.max(1, far(p(78), p(308)));
    put('lips', 1, 0.0035 * wide, (g) => { curve(g, of(LIPS), true); if (gap > 0.02) curve(g, of(MOUTH), true); });
    if (gap > 0.05) put('teeth', 1, 0.004 * wide, ring(MOUTH));
    for (const ids of [LIPS, NOSTRILS]) { clear('skin', 0, ring(ids)); clear('skin', 0, ring(ids), 0.015 * wide); }
  }
  for (const hand of hands) for (const [i, g] of tiles.entries()) {
    const scale = scales[i];
    g.save(); g.setTransform(scale, 0, 0, scale, -left * scale, -top * scale); g.fillStyle = g.strokeStyle = '#000'; g.lineWidth = 0.27 * far(hand[0], hand[9]); g.beginPath();
    for (const finger of FINGERS) finger.forEach((id, k) => { g[k ? 'lineTo' : 'moveTo'](...hand[id]); });
    g.stroke(); g.beginPath(); for (const id of PALM) g.lineTo(...hand[id]); g.closePath(); g.fill(); g.restore();
  }
}
/** As curve(), going on from where the path is. */
function curve2(g, points) {
  g.lineTo(...points[0]);
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
}
