// PosePointer anatomy/rig.ts from sealed V6C host 1fce5e34. 21 landmarks, visual transforms only.
function boneSegment(name) {
  const n = name.toLowerCase();
  if (CARPALS.some((c) => n.includes(c))) return "palm";
  if (n.includes("radius") || n.includes("ulna")) return "forearm";
  if (n.includes("humerus")) return "upperarm";
  if (n.includes("first metacarpal")) return "mc1";
  if (n.includes("phalanx") && n.includes("thumb")) return n.includes("proximal") ? "pp1" : "dp1";
  for (const [i, f] of FINGERS3.entries()) {
    if (n.includes(f.mc)) return `mc${i + 2}`;
    if (n.includes("phalanx") && n.includes(`${f.key} finger`)) {
      return (n.includes("proximal") ? "pp" : n.includes("middle phalanx") ? "mp" : "dp") + (i + 2);
    }
  }
  return null;
}
function decodeAsset(doc, buffer) {
  const bytes = buffer instanceof ArrayBuffer ? buffer : buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  return doc.parts.map((p) => {
    const q = new Int16Array(bytes, p.positions, p.vertexCount * 3);
    const positions = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) positions[i] = q[i] * doc.quant;
    const indices = p.index32 ? new Uint32Array(bytes, p.indices, p.indexCount) : new Uint16Array(bytes, p.indices, p.indexCount);
    return { id: p.id, name: p.name, system: p.system, positions, indices };
  });
}
function mirrorParts(parts) {
  return parts.map((p) => {
    const positions = p.positions.slice();
    for (let i = 0; i < positions.length; i += 3) positions[i] = -positions[i];
    const indices = p.indices.slice();
    for (let i = 0; i < indices.length; i += 3) {
      const t = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = t;
    }
    return { ...p, positions, indices };
  });
}
function centroid(pos) {
  const c = [0, 0, 0], n = pos.length / 3;
  for (let i = 0; i < pos.length; i += 3) {
    c[0] += pos[i];
    c[1] += pos[i + 1];
    c[2] += pos[i + 2];
  }
  return mul2(c, 1 / n);
}
function boneAxis(pos) {
  const c = centroid(pos), C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < pos.length; i += 3) {
    const d = [pos[i] - c[0], pos[i + 1] - c[1], pos[i + 2] - c[2]];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) C[r * 3 + k] += d[r] * d[k];
  }
  let v = [0.3, 0.9, 0.2];
  for (let it = 0; it < 60; it++) v = norm([dot2(C.slice(0, 3), v), dot2(C.slice(3, 6), v), dot2(C.slice(6, 9), v)]);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < pos.length; i += 3) {
    const t = (pos[i] - c[0]) * v[0] + (pos[i + 1] - c[1]) * v[1] + (pos[i + 2] - c[2]) * v[2];
    if (t < lo) lo = t;
    if (t > hi) hi = t;
  }
  return { c, axis: v, ends: [add2(c, mul2(v, lo)), add2(c, mul2(v, hi))] };
}
function restSkeleton(parts) {
  const find = (words) => parts.find((p) => p.system === "skeletal" && words.every((w) => p.name.toLowerCase().includes(w)));
  const need = (words) => {
    const p = find(words);
    if (!p) throw new Error(`rest skeleton: no bone named ${words.join(" ")}`);
    return p;
  };
  const lunate = centroid(need(["lunate"]).positions), capitate = centroid(need(["capitate"]).positions);
  const ends = (words) => {
    const { ends: [e0, e1] } = boneAxis(need(words).positions);
    return len2(sub2(e0, lunate)) <= len2(sub2(e1, lunate)) ? [e0, e1] : [e1, e0];
  };
  const J = {};
  const radius = ends(["radius"]), ulna = ends(["ulna"]);
  J[0] = lerp2(mid(radius[0], ulna[0]), capitate, 0.35);
  const mc1 = ends(["first metacarpal"]), pp1 = ends(["proximal phalanx", "thumb"]), dp1 = ends(["distal phalanx", "thumb"]);
  J[1] = mc1[0];
  J[2] = mid(mc1[1], pp1[0]);
  J[3] = mid(pp1[1], dp1[0]);
  J[4] = dp1[1];
  for (const f of FINGERS3) {
    const mc = ends([f.mc]), pp = ends(["proximal phalanx", `${f.key} finger`]);
    const mp = ends(["middle phalanx", `${f.key} finger`]), dp = ends(["distal phalanx", `${f.key} finger`]);
    const [m, p, d, t] = f.joints;
    J[m] = mid(mc[1], pp[0]);
    J[p] = mid(pp[1], mp[0]);
    J[d] = mid(mp[1], dp[0]);
    J[t] = dp[1];
  }
  const humerus = find(["humerus"]);
  if (humerus) {
    const { ends: [h0, h1] } = boneAxis(humerus.positions);
    const [hp, hd] = len2(sub2(h0, lunate)) > len2(sub2(h1, lunate)) ? [h0, h1] : [h1, h0];
    J.elbow = mid(hd, radius[1]);
    J.shoulder = hp;
  } else {
    J.elbow = mid(radius[1], ulna[1]);
  }
  return J;
}
function refAxes(J) {
  const lat = norm(sub2(J[5], J[17]));
  const nrm = norm(cross2(sub2(J[5], J[0]), sub2(J[17], J[0])));
  return { lat, nrm };
}
function frame(d, r, fallback) {
  let e2 = sub2(r, mul2(d, dot2(r, d)));
  if (len2(e2) < 0.2) e2 = sub2(fallback, mul2(d, dot2(fallback, d)));
  e2 = norm(e2);
  return [d, e2, cross2(d, e2)];
}
function palmSize(J) {
  return len2(sub2(J[0], J[5])) + len2(sub2(J[0], J[17])) + len2(sub2(J[5], J[17])) + len2(sub2(J[0], J[9]));
}
function segmentMatrix(seg, R0, R, s, k) {
  const [F0, F] = [frame(...R0), frame(...R)];
  const Lm = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    Lm[r * 3 + c] = F[0][r] * F0[0][c] + F[1][r] * F0[1][c] + F[2][r] * F0[2][c];
  }
  const d0 = R0[0];
  const out = new Float64Array(12);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    let v = 0;
    for (let m = 0; m < 3; m++) v += Lm[r * 3 + m] * ((m === c ? 1 : 0) + (k - 1) * d0[m] * d0[c]);
    out[r * 3 + c] = s * v;
  }
  return out;
}
function pin(M, from, to) {
  const w = apply(M, from);
  M[9] += to[0] - w[0];
  M[10] += to[1] - w[1];
  M[11] += to[2] - w[2];
  return M;
}
function solve(rest, live) {
  const H = live?.hand;
  if (!Array.isArray(H) || H.length < 21 || !H.slice(0, 21).every(finite)) return null;
  const s = palmSize(H) / palmSize(rest);
  if (!(s > 1e-6) || !Number.isFinite(s)) return null;
  const A0 = refAxes(rest), A = refAxes(H);
  const mats = new Float64Array(SEGMENTS.length * 12);
  const elbow = finite(live.elbow) ? live.elbow : null, shoulder = elbow && finite(live.shoulder) ? live.shoulder : null;
  live = { ...live, elbow, shoulder };
  const has = { forearm: !!elbow, upperarm: !!shoulder };
  const J = { ...H, elbow: live.elbow, shoulder: live.shoulder };
  SEGMENTS.forEach((seg, i) => {
    let M;
    if (seg.id === "forearm" && !has.forearm || seg.id === "upperarm" && !has.upperarm) {
      M = mats.slice(SEGMENT_INDEX[seg.id === "forearm" ? "palm" : "forearm"] * 12, SEGMENT_INDEX[seg.id === "forearm" ? "palm" : "forearm"] * 12 + 12);
    } else {
      const a0 = rest[seg.a], b0 = rest[seg.b], a = J[seg.a], b = J[seg.b];
      const d0 = norm(sub2(b0, a0)), d = norm(sub2(b, a));
      let r0, r;
      if (seg.ref === "arm") {
        r0 = cross2(d0, norm(sub2(rest[0], rest.elbow)));
        r = cross2(d, norm(sub2(H[0], live.elbow)));
        if (len2(r) < 0.15 || len2(r0) < 0.15) {
          r0 = A0.nrm;
          r = A.nrm;
        }
      } else {
        r0 = A0[seg.ref];
        r = A[seg.ref];
      }
      const other = seg.ref === "lat" ? "nrm" : "lat";
      const lim = seg.id === "forearm" || seg.id === "upperarm" ? ARM_STRETCH : STRETCH;
      const k = seg.stretch ? Math.max(lim[0], Math.min(lim[1], len2(sub2(b, a)) / (s * len2(sub2(b0, a0)) || 1))) : 1;
      M = segmentMatrix(seg, [d0, r0, A0[other]], [d, r, A[other]], s, k);
      const anchor0 = seg.anchor === "a" ? a0 : b0, anchor = seg.anchor === "a" ? a : b;
      M[9] = M[10] = M[11] = 0;
      pin(M, anchor0, anchor);
    }
    mats.set(M, i * 12);
    // The camera's thumb landmark can sit outside the palm. The thumb
    // metacarpal and carpals must share the same rest-space pivot.
    if (seg.id === "palm") J[1] = apply(M, rest[1]);
  });
  return mats.every(Number.isFinite) ? { mats, scale: s, has } : null;
}
function segDist(p, a, b) {
  const ab = sub2(b, a), t = Math.max(0, Math.min(1, dot2(sub2(p, a), ab) / (dot2(ab, ab) || 1)));
  return len2(sub2(p, add2(a, mul2(ab, t))));
}
function buildRig(parts, side = "right") {
  const src = side === "left" ? mirrorParts(parts) : parts;
  const rest = restSkeleton(src);
  const lines = SEGMENTS.map((s) => [rest[s.a], rest[s.b]]).map((l) => l[0] && l[1] ? l : null);
  const out = src.map((p) => {
    const normals = vertexNormals(p.positions, p.indices);
    const seg = p.system === "skeletal" ? boneSegment(p.name) : null;
    if (seg) return { ...p, normals, seg: SEGMENT_INDEX[seg] };
    const n = p.positions.length / 3, bind = { s: new Uint8Array(n * 2), w: new Float32Array(n * 2) };
    let upper = 0;
    for (let i = 0; i < n; i++) {
      const v = [p.positions[i * 3], p.positions[i * 3 + 1], p.positions[i * 3 + 2]];
      let b1 = -1, d1 = Infinity, b2 = -1, d2 = Infinity;
      lines.forEach((l, j) => {
        if (!l) return;
        const d = segDist(v, l[0], l[1]);
        if (d < d1) {
          b2 = b1;
          d2 = d1;
          b1 = j;
          d1 = d;
        } else if (d < d2) {
          b2 = j;
          d2 = d;
        }
      });
      const w1 = 1 / (d1 + 2e-3) ** 4, w2 = b2 >= 0 ? 1 / (d2 + 2e-3) ** 4 : 0;
      bind.s[i * 2] = b1;
      bind.s[i * 2 + 1] = Math.max(0, b2);
      bind.w[i * 2] = w1 / (w1 + w2);
      bind.w[i * 2 + 1] = w2 / (w1 + w2);
      if (b1 === SEGMENT_INDEX.upperarm) upper++;
    }
    return { ...p, normals, bind, upperShare: upper / n };
  });
  return { side, rest, parts: out };
}
function vertexNormals(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const e1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]];
    const e2 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
    const f = cross2(e1, e2);
    for (const k of [a, b, c]) {
      n[k] += f[0];
      n[k + 1] += f[1];
      n[k + 2] += f[2];
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}
function skinPart(part, mats, outPos, outNrm) {
  const P = part.positions, N = part.normals, n = P.length / 3;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z2 = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    let px2 = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0;
    const count = part.bind ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const w = part.bind ? part.bind.w[i * 2 + j] : 1;
      if (!w) continue;
      const o = (part.bind ? part.bind.s[i * 2 + j] : part.seg) * 12;
      px2 += w * (mats[o] * x + mats[o + 1] * y + mats[o + 2] * z2 + mats[o + 9]);
      py += w * (mats[o + 3] * x + mats[o + 4] * y + mats[o + 5] * z2 + mats[o + 10]);
      pz += w * (mats[o + 6] * x + mats[o + 7] * y + mats[o + 8] * z2 + mats[o + 11]);
      qx += w * (mats[o] * nx + mats[o + 1] * ny + mats[o + 2] * nz);
      qy += w * (mats[o + 3] * nx + mats[o + 4] * ny + mats[o + 5] * nz);
      qz += w * (mats[o + 6] * nx + mats[o + 7] * ny + mats[o + 8] * nz);
    }
    const l = Math.hypot(qx, qy, qz) || 1;
    outPos[i * 3] = px2;
    outPos[i * 3 + 1] = py;
    outPos[i * 3 + 2] = pz;
    outNrm[i * 3] = qx / l;
    outNrm[i * 3 + 1] = qy / l;
    outNrm[i * 3 + 2] = qz / l;
  }
}
var sub2, add2, mul2, dot2, cross2, len2, norm, mid, lerp2, FINGERS3, CARPALS, SEGMENTS, SEGMENT_INDEX, STRETCH, ARM_STRETCH, apply, finite, toWorld;
    sub2 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    add2 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    mul2 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    dot2 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    cross2 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    len2 = (a) => Math.hypot(a[0], a[1], a[2]);
    norm = (a) => {
      const l = len2(a);
      return l > 1e-12 ? mul2(a, 1 / l) : [0, 0, 0];
    };
    mid = (a, b) => mul2(add2(a, b), 0.5);
    lerp2 = (a, b, t) => add2(a, mul2(sub2(b, a), t));
    FINGERS3 = [
      { key: "index", mc: "second metacarpal", joints: [5, 6, 7, 8] },
      { key: "middle", mc: "third metacarpal", joints: [9, 10, 11, 12] },
      { key: "ring", mc: "fourth metacarpal", joints: [13, 14, 15, 16] },
      { key: "little", mc: "fifth metacarpal", joints: [17, 18, 19, 20] }
    ];
    CARPALS = ["capitate", "hamate", "lunate", "pisiform", "scaphoid", "trapezium", "trapezoid", "triquetral"];
    SEGMENTS = [
      { id: "palm", a: 0, b: 9, anchor: "a", ref: "lat", stretch: false },
      { id: "mc1", a: 1, b: 2, anchor: "b", ref: "nrm", stretch: true },
      { id: "pp1", a: 2, b: 3, anchor: "a", ref: "nrm", stretch: true },
      { id: "dp1", a: 3, b: 4, anchor: "a", ref: "nrm", stretch: true },
      ...FINGERS3.flatMap((f, i) => [
        { id: `mc${i + 2}`, a: 0, b: f.joints[0], anchor: "b", ref: "lat", stretch: false },
        { id: `pp${i + 2}`, a: f.joints[0], b: f.joints[1], anchor: "a", ref: "lat", stretch: true },
        { id: `mp${i + 2}`, a: f.joints[1], b: f.joints[2], anchor: "a", ref: "lat", stretch: true },
        { id: `dp${i + 2}`, a: f.joints[2], b: f.joints[3], anchor: "a", ref: "lat", stretch: true }
      ]),
      { id: "forearm", a: "elbow", b: 0, anchor: "b", ref: "lat", stretch: true },
      { id: "upperarm", a: "shoulder", b: "elbow", anchor: "b", ref: "arm", stretch: true }
    ];
    SEGMENT_INDEX = Object.fromEntries(SEGMENTS.map((s, i) => [s.id, i]));
    STRETCH = [0.7, 1.4];
    ARM_STRETCH = [0.75, 1.25];
    apply = (M, v) => [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2] + M[9],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2] + M[10],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2] + M[11]
    ];
    finite = (p) => Array.isArray(p) && p.length >= 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
    toWorld = (p, W, H) => [p.x * W, -p.y * H, -(p.z || 0) * W];

export { decodeAsset, buildRig, solve, skinPart, SEGMENT_INDEX, restSkeleton };
