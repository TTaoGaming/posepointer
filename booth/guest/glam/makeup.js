// Makeup and the finish of eyes and teeth on a saved photo, painted on the picture's own light: every step multiplies what is there or keeps
// its shades, so lips keep their lines and skin keeps its pores. Where it goes is drawn by ./shapes.js. Colours are set against this person's
// own skin, so the same look reads the same on dark and on light skin. Nothing is moved or reshaped.
/* global OffscreenCanvas */
import { FINISHES } from './looks.js';
import { CHANNELS, drawShapes, wideOf } from './shapes.js';

const ramp = (v, from, to) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** A lip colour at brightness 1, taken `nude` of the way to the colour of this skin (a little redder than the cheek, as lips are). */
function inkOf(lip, skin, nude) {
  const own = [1.12 * Math.exp(skin[1]), 1, 0.95 * Math.exp(skin[2])], a = luma(...lip), b = luma(...own);
  return lip.map((v, i) => v / a + nude * (own[i] / b - v / a));
}

/** Paints one face in `out` (light, three numbers a pixel). `skin`: its own [shade, r/g, b/g], as logarithms. `seen`: how sure the model is of
 *  { skin, hand, worn } at each pixel, or nothing. `wears`: a recipe from ./looks.js. `much`: 0 is the finish only, with no makeup to be seen. `beard`: 0 to 1. */
export function paintFace(out, w, h, face, { skin, seen = {}, wears, much, finish, beard }) {
  const wide = wideOf(face), xs = face.map(([x]) => x), ys = face.map(([, y]) => y), room = 0.12 * wide;
  const left = Math.max(0, Math.floor(Math.min(...xs) - room)), top = Math.max(0, Math.floor(Math.min(...ys) - room));
  const bw = Math.min(w, Math.ceil(Math.max(...xs) + room)) - left, bh = Math.min(h, Math.ceil(Math.max(...ys) + room)) - top;
  if (bw < 8 || bh < 8 || wide < 24) return;
  const tiles = CHANNELS.map(() => new OffscreenCanvas(bw, bh).getContext('2d', { willReadFrequently: true }));
  drawShapes(tiles, [face], { left, top, wears });
  const [one, two, three, four] = tiles.map((g) => g.getImageData(0, 0, bw, bh).data), look = wears, { gloss, flat } = FINISHES[wears.finish], own = Math.exp(skin[0]);
  const tint = much, soft = much * (1 - 0.5 * beard), full = tint * (2 - much); // (a beard takes nothing off lips, lids and lines: some women with dark skin were taken for bearded; lipstick and lines cover nearly all before anything else is at its strongest)
  let sum = 0, n = 0; // how bright these lips are
  for (let i = 0; i < bw * bh; i++) if (three[i * 4] > 200) { const j = ((top + (i / bw | 0)) * w + left + i % bw) * 3; sum += luma(out[j], out[j + 1], out[j + 2]); n++; }
  const lips = n ? sum / n : own, lipInk = inkOf(look.lip, skin, look.nude), deep = Math.min(0.95, Math.max(0.28, look.lipShade * own / lips));
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const k = (y * bw + x) * 4;
    if (!(three[k] | one[k] | one[k + 1] | one[k + 2] | two[k + 2] | three[k + 1] | three[k + 2] | four[k] | four[k + 1] | two[k + 1] | four[k + 2])) continue;
    const at = (top + y) * w + left + x, j = at * 3, clear = seen.hand ? 1 - ramp(seen.hand[at], 0.25, 0.6) : 1; // a hand before the face
    const bare = clear * (seen.skin ? ramp(seen.skin[at], 0.3, 0.75) : 1) / 255, free = clear / 255;
    let r = out[j], g = out[j + 1], b = out[j + 2];
    const before = luma(r, g, b), side = before / own;
    // Under the eyes: up toward the cheek's shade and colour, never past it.
    const under = two[k + 1] * bare * finish * ramp(side, 0.3, 0.6); // (not the frame of glasses)
    if (under > 0) {
      const up = 1 + under * (Math.min(1.45, Math.max(1, 0.95 / Math.max(0.05, side))) - 1) * 0.5;
      r *= up; g *= up; b *= up;
      r += 0.35 * under * (g * Math.exp(skin[1]) - r); b += 0.35 * under * (g * Math.exp(skin[2]) - b);
    }
    const shape = 2 ** ((0.62 * one[k + 2] * look.glow * (0.35 + 0.65 * ramp(side, 0.55, 1.15)) - 1.1 * one[k + 1] * look.contour) * bare * soft), blush = one[k] * bare * soft * look.blushMuch, lid = two[k + 2] * free * tint * look.shadowMuch;
    r *= shape * (1 + blush * (look.blush[0] - 1)) * (1 + lid * (look.shadow[0] - 1));
    g *= shape * (1 + blush * (look.blush[1] - 1)) * (1 + lid * (look.shadow[1] - 1));
    b *= shape * (1 + blush * (look.blush[2] - 1)) * (1 + lid * (look.shadow[2] - 1));
    if (look.lid && lid > 0) { const shine = lid * ramp(side, 0.5, 1.3) * 0.4; r += shine * (look.lid[0] * before * 1.5 - r); g += shine * (look.lid[1] * before * 1.5 - g); b += shine * (look.lid[2] * before * 1.5 - b); }
    const lip = three[k] * free * full * look.lipMix;
    if (lip > 0) {
      // The lip's own shades carry on, and its bright spots a little more: that is the gloss.
      const shine = luma(r, g, b), shade = shine > lips ? shine - flat * (shine - lips) : shine, to = shade * deep * (1 + gloss * ramp(shade / lips, 1.3, 2.4)), white = 0.35 * gloss * ramp(shade / lips, 1.5, 2.8) * shade;
      r += lip * (lipInk[0] * to + white - r); g += lip * (lipInk[1] * to + white - g); b += lip * (lipInk[2] * to + white - b);
    }
    const brow = three[k + 2] * free * soft * look.brows;
    if (brow > 0) { const less = 1 - brow * (0.35 + 0.5 * (1 - ramp(side, 0.35, 0.95))); r *= less; g *= less; b *= less; }
    const teeth = four[k] * free * finish;
    if (teeth > 0) { // neither gums nor tongue: those are red, or dark
      const tooth = teeth * ramp(side, 0.35, 0.75) * (1 - ramp(Math.log((r + 0.004) / (g + 0.004)) - Math.max(0, skin[1] - 0.45), 0.42, 0.75)), shade = luma(r, g, b) * (1 + 0.08 * tooth);
      r += 0.6 * tooth * (shade * 1.01 - r); g += 0.6 * tooth * (shade - g); b += 0.6 * tooth * (shade * 0.97 - b);
    }
    const ball = four[k + 1] * free * finish;
    if (ball > 0) { const up = 1 + 0.22 * ball * ramp(before, 0.08, 0.3); r *= up; g *= up; b *= up; }
    const line = three[k + 1] * free * full * look.liner;
    r += line * (look.line[0] * own * 1.5 - r); g += line * (look.line[1] * own * 1.5 - g); b += line * (look.line[2] * own * 1.5 - b);
    const spot = four[k + 2] * free * finish * 0.6;
    out[j] = Math.max(0, r + spot * (0.85 - r)); out[j + 1] = Math.max(0, g + spot * (0.85 - g)); out[j + 2] = Math.max(0, b + spot * (0.87 - b));
  }
}
