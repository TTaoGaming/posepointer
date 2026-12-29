// The one place every item gets its points from. To smooth or predict another way, replace this file: no item changes.
//
// follow() is called once for each face and each hand, and makes a function called once a picture with what the booth
// has now, and returns what to draw with, in the same shape.
//   face: { at, yaw, pitch, roll, size }   hand: { at }
//     at(i)  -> [x, y, z] of point i in picture pixels (the booth has already carried it on by up to 150 ms of motion)
//     yaw, pitch in degrees, roll in radians, size a length in pixels
//   when: { now, since }  ms; since = how long ago this sighting reached the mode
// In the last second of a countdown the mode draws with what went in, not what comes out, so nothing here can move an
// item in a saved photo.
export default function follow() {
  let last = null;
  // Today's method: points as measured; the shake of turn and size calmed over about 70 ms.
  return (seen, { now }) => {
    const out = { ...seen };
    if (last) {
      const k = 1 - Math.exp(-(now - last.now) / 70);
      for (const key of ['yaw', 'pitch', 'roll', 'size']) if (key in seen) out[key] = last.out[key] + (seen[key] - last.out[key]) * k;
    }
    last = { now, out };
    return out;
  };
}
