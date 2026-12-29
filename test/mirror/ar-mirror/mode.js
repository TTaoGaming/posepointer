// AR mirror: items worn on up to three faces. Every item is a picture and where it attaches, all in items.json; there is no
// code per item. The same numbers serve any pack of costumes.
//
// items.json: { "looks": [ids guests get in turn], "hands": [ids every seen hand wears], "items": { id: item } }
//   art     the picture. With "views", a sheet of it seen from several turns (yaws) and nods (pitches): cells of `cell` px,
//           `span` cm wide, centred `up` cm above the face model's middle (mirror/physics/ar-mirror-art.mjs draws such).
//           Without "views", one flat picture, and "pivot": the point of it (shares of its width and height) that is pinned.
//   on      [i] or [i, j]: pinned on face point i, or half way between i and j (MediaPipe Face Mesh numbers, 0-467)
//   ray     [a, b] with "out": d: pinned on the line from a through b, d times that length past b
//   size    { "of": [i, j], "times": n }: the picture (one view) is n times as wide as i to j is apart on this face
//   turn    flat pictures only: how much of the head's tilt it takes (0 to 1). Sheets turn, nod and tilt with the head.
//   behind  true: hidden where the face is
//   back    a second sheet: the half behind the head, drawn everywhere but where the head is, so a hat is worn
//   shade   true: a soft shadow on the forehead under it. Big items run off the top of the picture rather than shrink, and
//           where two guests are close the nearer one's covers the farther one's.
//   grow    true: the guest's size slider scales it, about its pin, so a hat stays on the head and glasses on the eyes
//   wobble  how much it swings on a spring when the head moves (0 none, 1 a hat); it pops bigger when the mouth opens
// Size: "size" in mode.json (1 is big, 1.8 silly; 1.35 to start), or &size= in the address. With a "grow" item on, the picture
// has a slider at one side: rest a hand on it and the size follows the hand. It is not drawn in the last second.
//   body    "hand": the numbers are points of the hand (MediaPipe Hands, 0-20: 8 the index tip, 14 the ring finger's
//           middle joint), from the booth's own hand control. No second tracker, and no holding: no hand, no item.
//   along   hand items: [a, b], the picture's up points from a to b
//   straight hand items: [from, mid, tip], worn only while that finger is out
//   hold    ms it takes to fade, where it was, when the face is lost (default 350). It goes at once if the face was leaving
//           the picture, and in the last second of a countdown: a photo never has an item with no face under it.
// The face points and turn are the booth's own (MediaPipe face landmarks and transform matrix, Apache-2.0); where each
// point is on a head comes from MediaPipe's canonical face model (face-model.json). No second model is loaded.
// Which look: each new guest gets the next one in turn. The owner sets one for everybody with "look" in mode.json, or
// &look=<id> in the booth's address. Nobody picks by hand.
import follow from './points.js';

const SMALL = 1, SILLY = 1.8; // the two ends of the size slider
const TRACK = { x: 0.045, top: 0.24, bottom: 0.76, reach: 0.07 }, REST = 250; // shares of the picture; x is at its left, the screen's right
// Far enough in from the edge that its words fit, on an upright phone too.
const trackX = (w, h) => Math.max(TRACK.x * w, 1.6 * Math.min(h * 0.05, w * 0.06));
const SKULL = { at: [0, 2.2, -2.4], wide: 7.9, deep: 10, tall: 11.2 }; // the head and hair, cm
const FORGET = 2500; // ms a face may be unseen before it counts as gone
const SHOT = 2000; // ms after a countdown's last number in which the photo may still be on its way
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

// Points asked for twice in one picture are worked out once.
const once = (at) => { const made = new Map(); return (i) => made.get(i) ?? made.set(i, at(i)).get(i); };

export default async function create({ base }) {
  const json = async (name) => (await fetch(`${base}${name}`)).json();
  const [{ settings }, { looks, hands = [], items }, model] = await Promise.all([json('mode.json'), json('items.json'), json('face-model.json')]);
  const asked = new URL(location.href).searchParams.get('look') || settings.look;
  const fixed = items[asked] && items[asked].body !== 'hand' ? asked : null;
  const names = looks.filter((n) => items[n]);
  const worns = hands.filter((n) => items[n]?.body === 'hand');
  const load = async (art) => createImageBitmap(await (await fetch(`${base}${art}`)).blob());
  const backs = new Map(await Promise.all((fixed ? [fixed] : names).filter((n) => items[n].back).map(async (n) => [n, await load(items[n].back)])));
  const pictures = new Map(await Promise.all([...(fixed ? [fixed] : names), ...worns].map(async (n) => [n, await load(items[n].art)])));
  const nearest = (list, value) => list.reduce((best, v, i) => (Math.abs(v - value) < Math.abs(list[best] - value) ? i : best), 0);
  let people = [], turn = 0, counted = -Infinity, hands_ = [];
  const sized = (v) => Math.min(SILLY, Math.max(SMALL, Number(v) || 1));
  const owner = sized(new URL(location.href).searchParams.get('size') ?? settings.size);
  let grow = owner, resting = null, touched = -Infinity, last = 0;
  // The booth keeps a lost face's last sighting for a moment (costume.js). A sighting that stops changing is not a face.
  let sighting = null, sightingAt = 0, every = 60;

  // An item's pin from any set of points: the same sum on the picture's points and on the model head's.
  const pin = (item, at) => {
    if (item.ray) { const a = at(item.ray[0]), b = at(item.ray[1]); return b.map((v, k) => v + (item.out ?? 0) * (v - a[k])); }
    const a = at(item.on[0]), b = at(item.on[1] ?? item.on[0]);
    return a.map((v, k) => (v + b[k]) / 2);
  };
  const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // Where a point of the head (cm) lands for a turn and nod and no tilt: x right, y up, in cm from the head's middle.
  const lands = (yaw, pitch, [x, y, z]) => {
    const a = pitch * Math.PI / 180, b = yaw * Math.PI / 180;
    return [x * Math.cos(b) + (y * Math.sin(a) + z * Math.cos(a)) * Math.sin(b), y * Math.cos(a) - z * Math.sin(a)];
  };
  // Turn, nod and tilt of one head.
  const read = (face, matrix, w, h, dx, dy) => {
    const at = (i) => [(face[i].x + dx) * w, (face[i].y + dy) * h, (face[i].z ?? 0) * w];
    const a = at(127), b = at(356);
    let yaw = 0, pitch = 0, roll = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (matrix) {
      const d = matrix.data, size = Math.hypot(d[0], d[1], d[2]), m = (row, column) => d[column * 4 + row] / size;
      yaw = Math.atan2(m(0, 2), m(2, 2)) * 180 / Math.PI;
      pitch = Math.asin(Math.max(-1, Math.min(1, -m(1, 2)))) * 180 / Math.PI;
      roll = -Math.atan2(m(1, 0), m(1, 1));
    }
    return { yaw, pitch, roll, at, has: (i) => Boolean(face[i]), middle: at(10), wide: apart(a, b) };
  };

  // The slider: a hand resting on it for a moment takes the knob; the size then follows the hand up and down.
  const slide = (w, h, palms, now) => {
    const on = palms.find((p) => Math.abs(p.x - trackX(w, h)) < TRACK.reach * w && p.y > (TRACK.top - 0.08) * h && p.y < (TRACK.bottom + 0.08) * h);
    if (!on) { resting = null; return; }
    resting ??= now;
    if (now - resting < REST) return;
    const want = sized(SILLY - (SILLY - SMALL) * (on.y / h - TRACK.top) / (TRACK.bottom - TRACK.top));
    grow += (want - grow) * (1 - Math.exp(-Math.min(100, now - last) / 120));
    touched = now;
  };
  const slider = (paint, w, h) => {
    const x = trackX(w, h), top = TRACK.top * h, bottom = TRACK.bottom * h, y = top + (SILLY - grow) / (SILLY - SMALL) * (bottom - top), r = h * 0.04;
    paint.save();
    paint.lineCap = 'round';
    paint.strokeStyle = 'rgba(20,16,30,0.55)'; paint.lineWidth = r * 1.1; paint.beginPath(); paint.moveTo(x, top); paint.lineTo(x, bottom); paint.stroke();
    paint.strokeStyle = '#ffd21f'; paint.lineWidth = r * 0.45; paint.beginPath(); paint.moveTo(x, bottom); paint.lineTo(x, y); paint.stroke();
    paint.fillStyle = '#ffffff'; paint.beginPath(); paint.arc(x, y, resting === null ? r * 0.8 : r, 0, 7); paint.fill();
    // Words the right way round on the flipped screen.
    paint.translate(x, 0); paint.scale(-1, 1);
    paint.font = `800 ${Math.min(h * 0.05, w * 0.06)}px system-ui, sans-serif`; paint.textAlign = 'center'; paint.textBaseline = 'middle';
    paint.lineWidth = h * 0.012; paint.strokeStyle = 'rgba(20,16,30,0.75)';
    for (const [word, at] of [['BIG', top - r * 1.7], ['small', bottom + r * 1.7]]) { paint.strokeText(word, 0, at); paint.fillText(word, 0, at); }
    paint.restore();
  };

  const wear = (paint, found, w, h, carry, { count, now, palms = [], hands: seen = [] }) => {
    // A new guest starts at the owner's size.
    if (!people.length && now - touched > FORGET) grow = owner;
    if (count !== null) counted = now;
    // Only a face that is there may wear anything while a photo is being taken.
    const shooting = count !== null ? count <= 1 : now - counted < SHOT;
    if (found !== sighting) {
      if (sighting) every += (Math.min(now - sightingAt, 500) - every) * 0.1;
      sighting = found; sightingAt = now;
    }
    const stale = sightingAt + Math.max(200, every * 3), fresh = now <= stale;
    // (the model can report one face twice: the second is dropped)
    const heads = [];
    for (const [i, face] of found.faceLandmarks.slice(0, 3).entries()) {
      const head = read(face, found.facialTransformationMatrixes?.[i], w, h, ...carry(i));
      if (!heads.some((o) => apart(o.middle, head.middle) < Math.max(o.wide, head.wide) * 0.5)) heads.push(head);
    }
    // Who is who: each head goes to the nearest person seen lately; a head nobody is near is a new guest.
    people = people.filter((p) => now - p.seen < FORGET);
    const free = new Set(people);
    for (const head of heads) {
      let who = null, far = head.wide * 0.9;
      for (const p of free) {
        const d = Math.hypot(p.head.middle[0] - head.middle[0], p.head.middle[1] - head.middle[1]);
        if (d < far) { who = p; far = d; }
      }
      if (who) free.delete(who);
      else {
        // The next look in turn that nobody in front of the mirror is wearing.
        const taken = new Set(people.filter((p) => now - p.seen < 300).map((p) => p.look));
        let look = fixed;
        for (let n = 0; !look && n < names.length; n++) { const next = names[turn++ % names.length]; if (!taken.has(next)) look = next; }
        who = { look: look ?? names[turn++ % names.length], swing: 0, swingSpeed: 0, bob: 0, bobSpeed: 0, pop: 0, popSpeed: 0 };
        people.push(who);
      }
      const item = items[who.look];
      const measured = { at: once(head.at), yaw: head.yaw, pitch: head.pitch, roll: head.roll, size: apart(head.at(item.size.of[0]), head.at(item.size.of[1])) };
      who.follow ??= follow();
      const steady = who.follow(measured, { now, since: now - sightingAt }), used = shooting ? measured : { ...steady, at: once(steady.at) };
      for (const key of ['yaw', 'pitch', 'roll', 'size']) who[key] = used[key];
      // Springs: a swing that the head's sideways and up-down moves kick, and a pop for an open mouth.
      const dt = Math.min(0.05, who.seen === undefined ? 0 : (now - who.seen) / 1000), middle = head.middle;
      if (who.was && dt > 0) {
        const kick = (axis) => Math.max(-1, Math.min(1, (middle[axis] - who.was[axis]) / head.wide));
        who.swingSpeed += -kick(0) * 5 * (item.wobble ?? 0); who.bobSpeed += -kick(1) * 4 * (item.wobble ?? 0);
        for (let t = dt; t > 0; t -= 0.01) {
          const step = Math.min(0.01, t);
          who.swingSpeed += (-150 * who.swing - 7 * who.swingSpeed) * step; who.swing += who.swingSpeed * step;
          who.bobSpeed += (-200 * who.bob - 9 * who.bobSpeed) * step; who.bob += who.bobSpeed * step;
          const lips = item.wobble && head.has(13) && head.has(14) ? apart(head.at(13), head.at(14)) / apart(head.at(33), head.at(263)) : 0;
          who.popSpeed += (170 * ((lips > 0.16 ? 0.18 : 0) - who.pop) - 11 * who.popSpeed) * step; who.pop += who.popSpeed * step;
        }
      }
      who.was = middle;
      who.seen = fresh ? now : stale; who.head = { ...head, at: used.at }; who.on = pin(item, used.at);
      // Within a head's width of the picture's edge: if it is lost now, it has walked out.
      who.leaving = head.middle[0] < head.wide || head.middle[0] > w - head.wide || head.middle[1] < 0 || head.middle[1] > h - head.wide / 2;
      if (item.views) {
        // change drawing only when clearly past the half way to the next one, so it does not flicker between two
        const step = (list, value, last) => (last !== undefined && Math.abs(value - list[last]) < (list[1] - list[0]) * 0.65 ? last : nearest(list, value));
        who.col = step(item.views.yaws, who.yaw, who.col); who.row = step(item.views.pitches, who.pitch, who.row);
      }
    }
    // Farthest (smallest) first, so a nearer guest's item covers a farther one's.
    const worn = people.filter((p) => p.seen === now || (!p.leaving && !shooting && now - p.seen < (items[p.look].hold ?? 350))).sort((a, b) => a.head.wide - b.head.wide);
    // A face that jumped is met as a new guest: the old one must not fade out next to it, wearing a second item.
    const here = worn.filter((p) => p.seen === now);
    for (let i = worn.length - 1; i >= 0; i--) if (worn[i].seen !== now && here.some((p) => apart(p.head.middle, worn[i].head.middle) < Math.max(p.head.wide, worn[i].head.wide) * 1.5)) worn.splice(i, 1);
    wear.last = [];
    for (const p of worn) {
      const bigger = items[p.look].grow ? grow * (1 + p.pop) : 1;
      const item = items[p.look], picture = pictures.get(p.look), V = item.views;
      // The swing turns it about its pin; in the last second of a countdown it hangs still.
      const wide = item.size.times * p.size * bigger, roll = p.roll * (V ? 1 : item.turn ?? 1) + (shooting ? 0 : Math.max(-0.35, Math.min(0.35, p.swing))), cos = Math.cos(roll), sin = Math.sin(roll);
      paint.save();
      const alpha = 1 - (now - p.seen) / (item.hold ?? 350);
      paint.globalAlpha = alpha;
      if (item.behind) {
        const face = new Path2D();
        face.rect(0, 0, w, h);
        OVAL.forEach((i, n) => { const [x, y] = p.head.at(i); if (n) face.lineTo(x, y); else face.moveTo(x, y); });
        face.closePath();
        paint.clip(face, 'evenodd');
      }
      if (item.shadow !== false) { const blur = wide / 70; paint.shadowColor = 'rgba(30,18,10,0.4)'; paint.shadowBlur = blur; paint.shadowOffsetY = blur; }
      if (item.shade) {
        // The hat's shadow on the face below it: a soft dark band from the top of the forehead, kept inside the face.
        const [tx, ty] = p.head.at(10), [bx, by] = p.head.at(152), down = 0.24;
        const fade = paint.createLinearGradient(tx, ty, tx + (bx - tx) * down, ty + (by - ty) * down);
        fade.addColorStop(0, 'rgba(25,12,6,0.5)'); fade.addColorStop(1, 'rgba(25,12,6,0)');
        const face = new Path2D();
        OVAL.forEach((i, n) => { const [x, y] = p.head.at(i); if (n) face.lineTo(x, y); else face.moveTo(x, y); });
        face.closePath();
        paint.save();
        paint.clip(face);
        paint.fillStyle = fade;
        paint.fill(face);
        paint.restore();
      }
      if (V) {
        // The sheet was drawn round the model head: put the model's pin point on the picture's pin point.
        const perCm = wide / V.span, yaw = V.yaws[p.col], pitch = V.pitches[p.row];
        const [right, up] = lands(yaw, pitch, pin(item, (i) => model[i]));
        const lift = shooting ? 0 : Math.max(-0.08, Math.min(0.08, p.bob)) * p.head.wide;
        const x = -right * perCm, y = up * perCm, origin = [p.on[0] + x * cos - y * sin, p.on[1] + x * sin + y * cos + lift];
        const sheet = (from) => {
          paint.translate(...origin);
          paint.rotate(roll);
          paint.drawImage(from, p.col * V.cell, p.row * V.cell, V.cell, V.cell, -wide / 2, -wide / 2 - V.up * perCm, wide, wide);
        };
        const back = backs.get(p.look);
        if (back) {
          // The half behind the head: everywhere but an oval the size of this head and its hair.
          const cm = p.size / apart(model[item.size.of[0]], model[item.size.of[1]]), [cx, cy] = lands(yaw, pitch, SKULL.at);
          const dx = (cx - right) * cm, dy = (up - cy) * cm, c = Math.cos(p.roll), s = Math.sin(p.roll), turned = yaw * Math.PI / 180;
          const outside = new Path2D();
          outside.rect(0, 0, w, h);
          outside.ellipse(p.on[0] + dx * c - dy * s, p.on[1] + dx * s + dy * c, Math.hypot(SKULL.wide * Math.cos(turned), SKULL.deep * Math.sin(turned)) * cm, SKULL.tall * cm, p.roll, 0, 2 * Math.PI);
          paint.save();
          paint.clip(outside, 'evenodd');
          sheet(back);
          paint.restore();
        }
        sheet(picture);
        wear.last.push({ look: p.look, on: p.on, origin, bigger, perCm, yaw, pitch, roll, head: p.head, seen: p.seen, alpha });
      } else {
        const tall = wide * picture.height / picture.width;
        paint.translate(p.on[0], p.on[1]);
        paint.rotate(roll);
        paint.drawImage(picture, -item.pivot[0] * wide, -item.pivot[1] * tall, wide, tall);
        wear.last.push({ look: p.look, on: p.on, head: p.head, seen: p.seen, alpha });
      }
      paint.restore();
    }
    // The size slider, while somebody wears something it sizes. Never in the photo.
    if (!shooting && worn.some((p) => items[p.look].grow)) { slide(w, h, palms, now); slider(paint, w, h); }
    last = now;
    wear.grow = grow;
    // What is worn on the hands goes on top: a hand held up is in front of the faces.
    if (!seen.length) hands_ = [];
    for (const [k, hand] of seen.entries()) {
      const measured = { at: once((i) => [hand[i].x * w, hand[i].y * h, (hand[i].z ?? 0) * w]) };
      hands_[k] ??= follow();
      const steady = hands_[k](measured, { now, since: 0 }), at = shooting ? measured.at : once(steady.at);
      for (const n of worns) {
        const item = items[n], picture = pictures.get(n);
        if (item.straight) { const [from, mid, tip] = item.straight.map(at); if (apart(from, tip) < apart(from, mid) * 1.1) continue; }
        const on = pin(item, at), a = at(item.along[0]), b = at(item.along[1]);
        const wide = item.size.times * apart(at(item.size.of[0]), at(item.size.of[1])), tall = wide * picture.height / picture.width;
        paint.save();
        paint.translate(on[0], on[1]);
        paint.rotate(Math.atan2(b[0] - a[0], a[1] - b[1]));
        paint.drawImage(picture, -item.pivot[0] * wide, -item.pivot[1] * tall, wide, tall);
        paint.restore();
        wear.last.push({ look: n, on, seen: now, alpha: 1 });
      }
    }
    // With nothing worn this picture is not the guest's photo (camera.mjs): a costume mode never hands out a bare one.
    return wear.last.length > 0;
  };
  return wear;
}
