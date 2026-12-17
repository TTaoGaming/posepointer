import { createQ1Audio, q1ReceiptCues } from "./a38-q1.js";
import {selectPad,primaryReceiver,readReceivers,targetFor,innerBox,receiverTargets,stockDwellExclusion,observedControls,stockControlBoxes,avoidedControls,receiverPositions,previewClass} from "./receiver-adapter.js";
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};


function validate(input) {
  const { hand, size } = input;
  if (!(size.width > 0 && size.height > 0 && Number.isFinite(size.width + size.height))) throw Error("Invalid canvas size");
  if (hand.joints.length !== 26 || !(hand.handSize > 0) || !hand.joints.every((j, i) => j.index === i && [j.position.x, j.position.y, j.position.z, j.orientation.x, j.orientation.y, j.orientation.z, j.orientation.w, j.radius].every(Number.isFinite))) {
    throw Error("Skin requires finite OpenXR 26 joints");
  }
  if (!hand.joints.every((j) => Math.abs(Math.hypot(j.orientation.x, j.orientation.y, j.orientation.z, j.orientation.w) - 1) < 1e-4)) throw Error("Skin requires unit joint orientations");
}
function ink(input, tokens) {
  return input.state === "idle" ? tokens.colors.idle : input.color;
}
function fitHand(hand, width, height, cx = width / 2, cy = height / 2, angle2 = 0) {
  const xs = hand.joints.map((j) => j.position.x), ys = hand.joints.map((j) => j.position.y);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(width * 0.7 / (Math.max(...xs) - Math.min(...xs)), height * 0.72 / (Math.max(...ys) - Math.min(...ys)));
  const c = Math.cos(angle2), s = Math.sin(angle2), qz = Math.sin(angle2 / 2), qw = Math.cos(angle2 / 2);
  return { ...hand, handSize: hand.handSize * scale, joints: hand.joints.map((j) => {
    const x = (j.position.x - mx) * scale, y = (j.position.y - my) * scale, q = j.orientation;
    return {
      ...j,
      radius: j.radius * scale,
      position: { x: cx + x * c - y * s, y: cy + x * s + y * c, z: j.position.z * scale },
      orientation: { x: qw * q.x - qz * q.y, y: qw * q.y + qz * q.x, z: qw * q.z + qz * q.w, w: qw * q.w - qz * q.z }
    };
  }) };
}
function inCanvas(input) {
  validate(input);
  return input.space === "world-pixels" ? input : { ...input, hand: fitHand(input.hand, input.size.width, input.size.height), space: "world-pixels" };
}
function project(p, size) {
  return { x: p.x, y: size.height - p.y };
}
function canvas2d(canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw Error("Canvas 2D unavailable");
  return ctx;
}
function resize(canvas, size) {
  if (canvas.width !== size.width) canvas.width = size.width;
  if (canvas.height !== size.height) canvas.height = size.height;
}
var LINKS, OBSERVED;
var init_port = __esm({
  "bridge/plugins/scenes/hand-skins/port.ts"() {
    "use strict";
    LINKS = [
      [1, 0],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      ...[6, 11, 16, 21].flatMap((base2) => [[0, base2], [base2, base2 + 1], [base2 + 1, base2 + 2], [base2 + 2, base2 + 3], [base2 + 3, base2 + 4]])
    ];
    OBSERVED = [1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24, 25];
  }
});


function tracePalm(g, points) {
  g.moveTo(points[PALM[0]].x, points[PALM[0]].y);
  for (const i of PALM.slice(1)) g.lineTo(points[i].x, points[i].y);
  g.closePath();
}
function traceFlatHand(g, points) {
  tracePalm(g, points);
  for (const base2 of FINGERS) {
    g.moveTo(points[base2].x, points[base2].y);
    for (let i = base2 + 1; i <= base2 + 3; i++) g.lineTo(points[i].x, points[i].y);
  }
}
function createWire(canvas, look, t) {
  const g = canvas2d(canvas), w = t.widths;
  function hand(input) {
    validate(input);
    const points = input.hand.joints.map((j) => project(j.position, input.size)), color = ink(input, t);
    g.lineCap = "round";
    g.lineJoin = "round";
    const links2 = (width, stroke) => {
      g.beginPath();
      traceFlatHand(g, points);
      g.lineWidth = width;
      g.strokeStyle = stroke;
      g.stroke();
    };
    const dot5 = (i, radius, fill2) => {
      g.fillStyle = fill2;
      g.beginPath();
      g.arc(points[i].x, points[i].y, radius, 0, Math.PI * 2);
      g.fill();
    };
    g.save();
    g.globalAlpha = 0.1;
    g.fillStyle = color;
    g.beginPath();
    tracePalm(g, points);
    g.fill();
    g.restore();
    links2(look === "bold" ? w.boldOutline : look === "ribbon" ? w.ribbonOutline : w.wireOutline, t.colors.outline);
    links2(look === "bold" ? w.bold : look === "ribbon" ? w.ribbon : w.wire, color);
    if (look === "wire" || look === "ribbon") links2(look === "wire" ? w.wire * 0.46 : w.wire, t.colors.highlight);
    if (look === "lights" || look === "bold") points.forEach((_, i) => {
      if (i === 0 || i === 6 || i === 11 || i === 16 || i === 21) return;
      const tip = i === 10;
      dot5(i, tip ? w.tipOutline : look === "lights" ? w.lightOutline : w.dotOutline, t.colors.outline);
      dot5(i, tip ? w.tipDot : look === "lights" ? w.lightDot : w.dot, color);
      if (look === "lights") dot5(i, tip ? w.tipDot * 0.45 : w.lightDot * 0.45, tip ? t.colors.tip : t.colors.highlight);
    });
    if (look === "ribbon") {
      dot5(10, w.tipOutline, t.colors.outline);
      dot5(10, w.tipDot, color);
    }
  }
  return {
    draw(inputs) {
      if (inputs[0]) resize(canvas, inputs[0].size);
      g.clearRect(0, 0, canvas.width, canvas.height);
      inputs.map(inCanvas).forEach(input=>{
      g.save();
      if(input.inactive){g.globalAlpha=profileChoices.offOpacity;g.filter="grayscale(1)"}
      hand(input);g.restore()
    });
    },
    finish() {
      g.getImageData(0, 0, 1, 1);
    },
    renderer: () => "Canvas2D (CPU; WebGL N/A)",
    dispose() {
      g.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
}
var PALM, FINGERS;
var init_wire = __esm({
  "bridge/plugins/scenes/hand-skins/wire.ts"() {
    "use strict";
    init_port();
    PALM = [1, 2, 7, 12, 17, 22];
    FINGERS = [2, 7, 12, 17, 22];
  }
});


var tokens_default;
var init_tokens = __esm({
  "bridge/plugins/scenes/hand-skins/tokens.json"() {
    tokens_default = {
      colors: {
        hand1: "#0072B2",
        hand2: "#D55E00",
        idle: "#78818B",
        outline: "#102734",
        light: "#F4F2EB",
        dark: "#101E2A",
        highlight: "#DCFFF4",
        bone: "#E5DBBD",
        tip: "#FFE092",
        text: "#152D3B",
        muted: "#50616C",
        white: "#FFFFFF"
      },
      widths: {
        wire: 2.2,
        wireOutline: 4.4,
        bold: 4,
        boldOutline: 7,
        dot: 3.2,
        dotOutline: 5.2,
        lightDot: 2.2,
        lightOutline: 4,
        tipDot: 3.8,
        tipOutline: 6,
        ribbon: 7,
        ribbonOutline: 10,
        cursor: 2.5,
        cursorOutline: 6,
        cursorRadius: 15,
        barWidth: 46,
        barHeight: 5,
        barOutline: 2,
        meshOutline: 1.2,
        glassCore: 2
      },
      anatomy: [
        { name: "Ivory + hand tint", tint: 0.52, opacity: 1, outline: 1.2 },
        { name: "Full hand colour", tint: 1, opacity: 1, outline: 1.8 },
        { name: "Translucent bones", tint: 0.72, opacity: 0.52, outline: 1.2 },
        { name: "Porcelain edge", tint: 0.42, opacity: 0.88, outline: 2.4 }
      ],
      glass: { opacity: 0.42, roughness: 0.16, metalness: 0.18 },
      glove: { roughness: 0.72, metalness: 0 },
      wireMesh: { opacity: 0.8 },
      cursor: { idleOpacity: 0.65, pressScale: 0.9, downScale: 0.78 }
    };
  }
});


function basisToQuat(x, y, z2) {
  const m00 = x.x, m01 = y.x, m02 = z2.x, m10 = x.y, m11 = y.y, m12 = z2.y, m20 = x.z, m21 = y.z, m22 = z2.z;
  const tr = m00 + m11 + m22;
  let q;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    q = { w: 0.25 * s, x: (m21 - m12) / s, y: (m02 - m20) / s, z: (m10 - m01) / s };
  } else if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    q = { w: (m21 - m12) / s, x: 0.25 * s, y: (m01 + m10) / s, z: (m02 + m20) / s };
  } else if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    q = { w: (m02 - m20) / s, x: (m01 + m10) / s, y: 0.25 * s, z: (m12 + m21) / s };
  } else {
    const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
    q = { w: (m10 - m01) / s, x: (m02 + m20) / s, y: (m12 + m21) / s, z: 0.25 * s };
  }
  const n = Math.hypot(q.x, q.y, q.z, q.w);
  return { x: q.x / n, y: q.y / n, z: q.z / n, w: q.w / n };
}
function rotate(q, v) {
  const t = mul(cross({ x: q.x, y: q.y, z: q.z }, v), 2);
  return add(add(v, mul(t, q.w)), cross({ x: q.x, y: q.y, z: q.z }, t));
}
function imageToMetric(points, o) {
  if (points.length !== 21) return null;
  const raw = points.map((p) => ({ x: (o.mirrored ? -1 : 1) * (p.x - 0.5) * o.aspect, y: -(p.y - 0.5), z: -(p.z ?? 0) * (o.depthScale ?? 1) * o.aspect }));
  const w = raw[0], m = raw[9];
  if (!w || !m) return null;
  const size = len(sub(m, w));
  if (!(size > 1e-6)) return null;
  const k = (o.handSizeMeters ?? 0.095) / size;
  return raw.map((p) => mul(p, k));
}
function adaptHand(points, o) {
  if (points.length !== 21) return { ok: false, reason: "needs 21 points" };
  if (!points.every((p2) => Number.isFinite(p2.x) && Number.isFinite(p2.y) && Number.isFinite(p2.z))) return { ok: false, reason: "non-finite point" };
  const p = (i) => points[i];
  const wrist = p(0);
  const handSize3 = len(sub(p(9), wrist));
  if (!(handSize3 > 1e-6)) return { ok: false, reason: "hand has no size (wrist and middle knuckle coincide)" };
  const sign = o.handedness === "Right" ? 1 : -1;
  const palmNormal = unit(mul(cross(sub(p(5), wrist), sub(p(17), wrist)), sign));
  if (!palmNormal) return { ok: false, reason: "palm is degenerate (wrist, index and little knuckles are collinear)" };
  const lateral = unit(sub(p(5), p(17)));
  if (!lateral) return { ok: false, reason: "knuckle line is degenerate" };
  const pos = new Array(26);
  const origin = new Array(26);
  for (let j = 0; j < 26; j++) {
    const s = SOURCE[j];
    if (s !== null && s !== void 0) {
      pos[j] = p(s);
      origin[j] = "tracked";
    }
  }
  const knuckles = [p(5), p(9), p(13), p(17)];
  const knuckleMean = mul(add(add(knuckles[0], knuckles[1]), add(knuckles[2], knuckles[3])), 0.25);
  pos[0] = lerp(wrist, knuckleMean, 0.5);
  origin[0] = "estimated";
  FINGERS2.forEach((f, k) => {
    const j = 6 + k * 5;
    pos[j] = lerp(wrist, p(f.mcp), METACARPAL_T[f.name]);
    origin[j] = "estimated";
  });
  const dir = new Array(26).fill(null);
  const next = (a, b) => unit(sub(pos[b], pos[a]));
  dir[1] = next(1, 0) ? unit(sub(pos[0], pos[1])) : null;
  dir[0] = unit(sub(pos[12], pos[0]));
  dir[2] = next(2, 3);
  dir[3] = next(3, 4);
  dir[4] = next(4, 5);
  dir[5] = dir[4] ?? null;
  for (let k = 0; k < 4; k++) {
    const b = 6 + k * 5;
    dir[b] = next(b, b + 1);
    dir[b + 1] = next(b + 1, b + 2);
    dir[b + 2] = next(b + 2, b + 3);
    dir[b + 3] = next(b + 3, b + 4);
    dir[b + 4] = dir[b + 3] ?? null;
  }
  if (dir.some((x) => x === null)) return { ok: false, reason: "zero-length bone (two landmarks coincide)" };
  const outOfPalm = (d, finger) => {
    let out = palmNormal;
    if (finger >= 0) {
      const b = 6 + finger * 5;
      const a = dir[b + 1] ?? null, c = dir[b + 3] ?? null;
      if (a && c) {
        const axis2 = cross(a, c);
        const s = len(axis2);
        if (s > 0.08) {
          let lat = mul(axis2, 1 / s);
          if (dot(lat, lateral) < 0) lat = mul(lat, -1);
          out = mul(cross(lat, d), sign);
        }
      }
    }
    const o2 = sub(out, mul(d, dot(out, d)));
    return unit(o2) ?? palmNormal;
  };
  const joints = [];
  for (let j = 0; j < 26; j++) {
    const d = dir[j];
    const finger = j >= 6 ? Math.floor((j - 6) / 5) : -1;
    const zAxis = mul(d, -1);
    const yAxis = mul(outOfPalm(d, finger < 0 ? -1 : finger), -1);
    const yo = unit(sub(yAxis, mul(zAxis, dot(yAxis, zAxis)))) ?? yAxis;
    const xAxis = cross(yo, zAxis);
    joints.push({ name: OPENXR_JOINTS[j], index: j, position: pos[j], orientation: basisToQuat(xAxis, yo, zAxis), radius: RADIUS_RATIO[j] * handSize3, origin: origin[j] });
  }
  return { ok: true, hand: { handedness: o.handedness, handSize: handSize3, joints } };
}
var OPENXR_JOINTS, WEBXR_JOINTS, SOURCE, METACARPAL_T, RADIUS_RATIO, sub, add, mul, dot, cross, len, lerp, unit, FINGERS2, JOINT_ANCHORS, convertJointFrame;
var init_mediapipe_to_openxr = __esm({
  "bridge/plugins/scenes/openxr/mediapipe-to-openxr.ts"() {
    "use strict";
    OPENXR_JOINTS = [
      "PALM",
      "WRIST",
      "THUMB_METACARPAL",
      "THUMB_PROXIMAL",
      "THUMB_DISTAL",
      "THUMB_TIP",
      "INDEX_METACARPAL",
      "INDEX_PROXIMAL",
      "INDEX_INTERMEDIATE",
      "INDEX_DISTAL",
      "INDEX_TIP",
      "MIDDLE_METACARPAL",
      "MIDDLE_PROXIMAL",
      "MIDDLE_INTERMEDIATE",
      "MIDDLE_DISTAL",
      "MIDDLE_TIP",
      "RING_METACARPAL",
      "RING_PROXIMAL",
      "RING_INTERMEDIATE",
      "RING_DISTAL",
      "RING_TIP",
      "LITTLE_METACARPAL",
      "LITTLE_PROXIMAL",
      "LITTLE_INTERMEDIATE",
      "LITTLE_DISTAL",
      "LITTLE_TIP"
    ];
    WEBXR_JOINTS = [
      "wrist",
      "thumb-metacarpal",
      "thumb-phalanx-proximal",
      "thumb-phalanx-distal",
      "thumb-tip",
      "index-finger-metacarpal",
      "index-finger-phalanx-proximal",
      "index-finger-phalanx-intermediate",
      "index-finger-phalanx-distal",
      "index-finger-tip",
      "middle-finger-metacarpal",
      "middle-finger-phalanx-proximal",
      "middle-finger-phalanx-intermediate",
      "middle-finger-phalanx-distal",
      "middle-finger-tip",
      "ring-finger-metacarpal",
      "ring-finger-phalanx-proximal",
      "ring-finger-phalanx-intermediate",
      "ring-finger-phalanx-distal",
      "ring-finger-tip",
      "pinky-finger-metacarpal",
      "pinky-finger-phalanx-proximal",
      "pinky-finger-phalanx-intermediate",
      "pinky-finger-phalanx-distal",
      "pinky-finger-tip"
    ];
    SOURCE = [
      null,
      0,
      1,
      2,
      3,
      4,
      null,
      5,
      6,
      7,
      8,
      null,
      9,
      10,
      11,
      12,
      null,
      13,
      14,
      15,
      16,
      null,
      17,
      18,
      19,
      20
    ];
    METACARPAL_T = Object.freeze({ index: 0.22, middle: 0.18, ring: 0.2, little: 0.25 });
    RADIUS_RATIO = [
      0.3,
      0.22,
      0.15,
      0.14,
      0.12,
      0.1,
      0.15,
      0.115,
      0.1,
      0.09,
      0.085,
      0.15,
      0.115,
      0.1,
      0.09,
      0.085,
      0.14,
      0.11,
      0.095,
      0.085,
      0.08,
      0.13,
      0.1,
      0.09,
      0.08,
      0.075
    ];
    sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
    add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
    mul = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
    dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
    cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
    len = (a) => Math.hypot(a.x, a.y, a.z);
    lerp = (a, b, t) => add(a, mul(sub(b, a), t));
    unit = (a) => {
      const l = len(a);
      return l > 1e-9 ? mul(a, 1 / l) : null;
    };
    FINGERS2 = [
      { name: "index", mcp: 5, tip: 8, meta: 6 },
      { name: "middle", mcp: 9, tip: 12, meta: 11 },
      { name: "ring", mcp: 13, tip: 16, meta: 16 },
      { name: "little", mcp: 17, tip: 20, meta: 21 }
    ];
    JOINT_ANCHORS = Array.from({ length: 21 }, (_, source) => SOURCE.indexOf(source));
    convertJointFrame = (frame3, aspect2) => ({
      t: frame3.t,
      hands: Array.from(frame3.hands ?? [], (image, index) => {
        if (!(Number.isFinite(aspect2) && aspect2 > 0) || !image || image.length !== 21 || !Array.from(image).every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z ?? 0))) return null;
        const label = frame3.handedness?.[index];
        const handedness = label === "Left" || label === "Right" ? label : null;
        const mirrored = frame3.mirrored === true;
        const metric = imageToMetric(image, { mirrored, aspect: aspect2 });
        if (!metric) return null;
        const result = adaptHand(metric, { handedness: handedness ?? "Right" });
        if (!result.ok) return null;
        const a = image[0], b = image[9], world = frame3.worldLandmarks?.[index];
        const scale = Math.hypot((b.x - a.x) * aspect2, b.y - a.y, ((b.z ?? 0) - (a.z ?? 0)) * aspect2) / result.hand.handSize;
        return { handedness, joints: result.hand.joints.map((joint) => {
          const source = SOURCE[joint.index];
          return { ...joint, image: {
            x: 0.5 + (mirrored ? -1 : 1) * joint.position.x * scale / aspect2,
            y: 0.5 - joint.position.y * scale,
            z: -joint.position.z * scale / aspect2,
            visibility: source == null ? void 0 : image[source].visibility
          }, world: source == null || world?.length !== 21 ? void 0 : world[source] };
        }) };
      })
    });
  }
});


function skinInputs({ cursors: cursors2, size }) {
  return cursors2.flatMap((c) => {
    if (!c.joints || !c.handedness) return [];
    if (c.joints.length !== 26) throw Error("Show requires all 26 projected OpenXR joints");
    const shownSide=p5Side.get(c.pointerId) ?? c.sessionSide;
    const state = !shownSide ? "idle" : shownSide === "Left" ? "hand1" : "hand2";
    const joints = c.joints.map((j, index) => ({
      name: OPENXR_JOINTS[index],
      index,
      origin: j.origin,
      position: { x: j.x * size.width, y: (1 - j.y) * size.height, z: j.z ?? 0 },
      // Projection has positions and provenance only. These unused skin fields are display-space metadata.
      orientation: { x: 0, y: 0, z: 0, w: 1 },
      radius: 0
    }));
    if(c.boundedRig?.joints.length===26){
      const scale=size.height;
      for(let i=0;i<26;i++){
        const j=c.boundedRig.joints[i], p=j.position;
        joints[i]={...j,position:{x:p.x*scale,y:p.y*scale,z:p.z*scale},radius:j.radius*scale};
      }
    }
    const a = joints[1].position, b = joints[12].position;
    return [{
      stretchY:c.stretchY??1,
      hand: { handedness: c.meshSide ?? c.handedness, joints, handSize: Math.hypot(b.x - a.x, b.y - a.y) },
      inactive:!c.armed||c.dwellOff===true, color: !c.armed||c.dwellOff?"#909090":p5ColorFor(shownSide),
      state,
      size,
      space: "world-pixels"
    }];
  });
}
function a19SkinFrame(frame, capacity) {
  if(!capacity)return frame;
  const seen=new Set();
  const cursors=frame.cursors.filter(c=>{
    if(!c.joints || c.joints.length!==26 || !c.handedness ||
        !Number.isSafeInteger(c.pointerId) || seen.has(c.pointerId))return false;
    seen.add(c.pointerId);return true;
  }).sort((a,b)=>a.pointerId-b.pointerId).slice(0,capacity);
  return {...frame,cursors};
}
function skinDrawing(skin, canvas, capacity) {
  return {
    draw(frame3) {
      if (canvas.width !== frame3.size.width) canvas.width = frame3.size.width;
      if (canvas.height !== frame3.size.height) canvas.height = frame3.size.height;
      skin.draw(skinInputs(a19SkinFrame(frame3,capacity)));
      if (frame3.preview) {
        const g = canvas.getContext("2d");
        const { left, top, width, height } = frame3.preview;
        g.drawImage(canvas, 0, 0, canvas.width, canvas.height, left, top, width, height);
      }
    },
    dispose: () => skin.dispose()
  };
}
var init_skin = __esm({
  "bridge/plugins/scenes/show/skin.ts"() {
    "use strict";
    init_tokens();
    init_mediapipe_to_openxr();
  }
});


var ribbon_exports = {};
__export(ribbon_exports, {
  default: () => ribbon_default
});
var ribbon_default;
var init_ribbon = __esm({
  "bridge/plugins/scenes/show/ribbon.ts"() {
    "use strict";
    init_wire();
    init_tokens();
    init_skin();
    ribbon_default = {
      id: "ribbon",
      label: "Ribbon wireframe",
      async create({ canvas }) {
        return skinDrawing(createWire(canvas, "ribbon", tokens_default), canvas);
      }
    };
  }
});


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
  J.cmc = [mc1[0]];
  J[1] = mc1[0];
  J[2] = mid(mc1[1], pp1[0]);
  J[3] = mid(pp1[1], dp1[0]);
  J[4] = dp1[1];
  for (const f of FINGERS3) {
    const mc = ends([f.mc]), pp = ends(["proximal phalanx", `${f.key} finger`]);
    const mp = ends(["middle phalanx", `${f.key} finger`]), dp = ends(["distal phalanx", `${f.key} finger`]);
    const [m, p, d, t] = f.joints;
    J.cmc.push(mc[0]);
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
// Solve link lengths in source pixel proportions, before any board stretch.
// Pivots come from this rig's rest mesh and are shared across both transforms.
function poseChains(rest,H,s,A0,A){
  const rot=segmentMatrix(SEGMENTS[0],
    [norm(sub2(rest[9],rest[0])),A0.lat,A0.nrm],
    [norm(sub2(H[9],H[0])),A.lat,A.nrm],s,1);
  pin(rot,rest[0],H[0]);
  const points=H.slice(),roots={};
  function at(a,b,length,fallback){
    const v=sub2(b,a),d=len2(v);
    return add2(a,mul2(d>1e-8?mul2(v,1/d):fallback,length));
  }
  for(let finger=0;finger<5;finger++){
    const start=1+finger*4,end=start+3;
    const c0=rest.cmc[finger],c=apply(rot,c0);
    roots[start]=c;
    let first=start;
    if(finger===0)points[start]=c;
    else{
      const baseDistance=len2(sub2(rest[start],c0))*s;
      const observed=len2(sub2(H[start],c));
      const limit=Math.min(baseDistance*1.12,Math.max(baseDistance*.88,observed));
      points[start]=at(c,H[start],limit,norm(sub2(apply(rot,rest[start]),c)));
    }
    const lengths=[],directions=[];
    let sum=0,observed=0;
    for(let j=first;j<end;j++){
      const r=len2(sub2(rest[j+1],rest[j]))*s;
      const v=sub2(H[j+1],j===first?points[first]:H[j]);
      lengths[j]=r;sum+=r;observed+=len2(v);
      directions[j]=len2(v)>1e-8?norm(v):norm(sub2(apply(rot,rest[j+1]),apply(rot,rest[j])));
    }
    // One bounded size per finger. Isolated erroneous joints cannot expand
    // individual links to fit an outlier. Reconcile the end by articulation.
    const proportion=Math.max(.80,Math.min(1.1,observed/sum));
    const root=points[first],tip=H[end];
    for(let j=first;j<end;j++)lengths[j]*=proportion;
    if(len2(sub2(tip,root))>=sum*proportion){
      const axis=norm(sub2(tip,root));
      for(let j=first;j<end;j++)points[j+1]=add2(points[j],mul2(axis,lengths[j]));
    }else{
      for(let pass=0;pass<9;pass++){
        points[end]=tip;
        for(let j=end-1;j>=first;j--)points[j]=at(points[j+1],points[j],lengths[j],mul2(directions[j],-1));
        points[first]=root;
        for(let j=first;j<end;j++)points[j+1]=at(points[j],points[j+1],lengths[j],directions[j]);
        if(len2(sub2(points[end],tip))<sum*.001)break;
      }
    }
  }
  return {points,roots};
}

function solve(rest, live) {
  const stretchY=live?.stretchY>0?live.stretchY:1;
  const H=stretchY===1?live?.hand:live?.hand?.map(p=>[p[0],p[1]/stretchY,p[2]]);
  if (!Array.isArray(H) || H.length < 21 || !H.slice(0, 21).every(finite)) return null;
  const s = palmSize(H) / palmSize(rest);
  if (!(s > 1e-6) || !Number.isFinite(s)) return null;
  const A0 = refAxes(rest), A = refAxes(H);
  const mats = new Float64Array(SEGMENTS.length * 12);
  const elbow = finite(live.elbow) ? live.elbow : null, shoulder = elbow && finite(live.shoulder) ? live.shoulder : null;
  live = { ...live, elbow, shoulder };
  const has = { forearm: !!elbow, upperarm: !!shoulder };
  const chain=rest.cmc?poseChains(rest,H,s,A0,A):null;
  const J = { ...(chain?.points??H), elbow: live.elbow, shoulder: live.shoulder };
  SEGMENTS.forEach((seg, i) => {
    let M;
    if (seg.id === "forearm" && !has.forearm || seg.id === "upperarm" && !has.upperarm) {
      M = mats.slice(SEGMENT_INDEX[seg.id === "forearm" ? "palm" : "forearm"] * 12, SEGMENT_INDEX[seg.id === "forearm" ? "palm" : "forearm"] * 12 + 12);
    } else {
      const mc=chain && seg.id.startsWith("mc") && seg.a===0;
      const a0 = mc?rest.cmc[(seg.b-1)/4]:rest[seg.a], b0 = rest[seg.b];
      const a=mc?chain.roots[seg.b]:J[seg.a],b=seg.id==="palm"?H[9]:J[seg.b];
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
      const k = mc || seg.stretch ? Math.max(lim[0], Math.min(lim[1], len2(sub2(b, a)) / (s * len2(sub2(b0, a0)) || 1))) : 1;
      M = segmentMatrix(seg, [d0, r0, A0[other]], [d, r, A[other]], s, k);
      const anchor0 = seg.anchor === "a" ? a0 : b0, anchor = seg.anchor === "a" ? a : b;
      M[9] = M[10] = M[11] = 0;
      pin(M, anchor0, anchor);
    }
    mats.set(M, i * 12);
  });
  if(stretchY!==1)for(let o=0;o<mats.length;o+=12){
    mats[o+3]*=stretchY;mats[o+4]*=stretchY;mats[o+5]*=stretchY;mats[o+10]*=stretchY;
  }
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
function skinPart(part, mats, outPos, outNrm,stretchY=1) {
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
    qy/=stretchY*stretchY;
    const l = Math.hypot(qx, qy, qz) || 1;
    outPos[i * 3] = px2;
    outPos[i * 3 + 1] = py;
    outPos[i * 3 + 2] = pz;
    outNrm[i * 3] = qx / l;
    outNrm[i * 3 + 1] = qy / l;
    outNrm[i * 3 + 2] = qz / l;
  }
}
function handSide(label, mirrored) {
  const right = String(label).toLowerCase() === "right";
  return right !== !!mirrored ? "right" : "left";
}
function armFromPose(pose, handWorld, rest, scale, W, H, trust = {}) {
  if (!Array.isArray(pose) || pose.length < 17) return {};
  const wrist = handWorld[0];
  const visibility = trust.visibility ?? 0.65, wristPalm = trust.wristPalm ?? 1;
  const seen2 = (p, margin2) => p && (p.visibility ?? 1) >= visibility && p.x > -margin2 && p.x < 1 + margin2 && p.y > -margin2 && p.y < 1 + margin2;
  const pick = [[15, 13, 11], [16, 14, 12]].map((ids) => ids.map((i) => pose[i])).filter(([w, e]) => seen2(w, 0.15) && seen2(e, 0.15) && Number.isFinite(w.x) && Number.isFinite(w.y)).map((arm) => ({ arm, d: Math.hypot(arm[0].x * W - wrist[0], -arm[0].y * H - wrist[1]) })).sort((a, b) => a.d - b.d)[0];
  if (!pick || pick.d > palmSize(handWorld) * wristPalm) return {};
  const [pw, pe, ps] = pick.arm.map((p) => toWorld(p, W, H));
  const place = (from, toXY, poseFrom, poseTo, restLen) => {
    const dx = toXY[0] - from[0], dy = toXY[1] - from[1], want = restLen * scale, flat = Math.hypot(dx, dy);
    const dz = flat < want ? Math.sqrt(want * want - flat * flat) : 0;
    return [toXY[0], toXY[1], from[2] + Math.sign(poseTo[2] - poseFrom[2] || 1) * dz];
  };
  const elbow = place(wrist, pe, pw, pe, len2(sub2(rest.elbow, rest[0])));
  const out = { elbow };
  if (rest.shoulder && seen2(pick.arm[2], 0) && seen2(pick.arm[1], 0)) out.shoulder = place(elbow, ps, pe, ps, len2(sub2(rest.shoulder, rest.elbow)));
  return out;
}
var sub2, add2, mul2, dot2, cross2, len2, norm, mid, lerp2, FINGERS3, CARPALS, SEGMENTS, SEGMENT_INDEX, STRETCH, ARM_STRETCH, apply, finite, toWorld;
var init_rig = __esm({
  "bridge/plugins/scenes/anatomy/rig.ts"() {
    "use strict";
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
  }
});


function jointIndex(name, godot) {
  const i = godot ? GODOT.indexOf(name.replace(/_[RL]$/, "")) : WEBXR_JOINTS.indexOf(name) + 1;
  if (i < 0 || !godot && i === 0) throw Error(`Unmapped adopted mesh joint: ${name}`);
  return i;
}
async function loadMesh(url, godot, handedness = "Right") {
  const response = await fetch(url);
  if (!response.ok) throw Error(`Asset ${response.status}: ${url}`);
  return decodeMesh(await response.arrayBuffer(), godot, handedness);
}
function decodeMesh(bytes, godot, handedness = "Right") {
  const view = new DataView(bytes);
  let doc, buffer;
  if (view.getUint32(0, true) === 1179937895) {
    if (view.getUint32(4, true) !== 2) throw Error("Only glTF 2 supported");
    const length2 = view.getUint32(12, true);
    doc = JSON.parse(new TextDecoder().decode(bytes.slice(20, 20 + length2)));
    const start2 = 20 + length2;
    if (view.getUint32(start2 + 4, true) !== 5130562) throw Error("Missing GLB BIN");
    buffer = bytes.slice(start2 + 8, start2 + 8 + view.getUint32(start2, true));
  } else {
    doc = JSON.parse(new TextDecoder().decode(bytes));
    const uri = doc.buffers[0].uri;
    if (!uri?.startsWith("data:application/octet-stream;base64,")) throw Error("Only embedded glTF buffers permitted");
    const raw = atob(uri.split(",")[1]);
    buffer = Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer;
  }
  function read(id) {
    const a = doc.accessors[id];
    if (!a) throw Error(`Missing accessor ${id}`);
    const b = doc.bufferViews[a.bufferView];
    if (!b || b.buffer !== 0) throw Error("Unsupported glTF buffer");
    const count = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
    const width = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 }[a.componentType];
    if (!count || !width || a.normalized) throw Error("Unsupported glTF accessor");
    const data = new DataView(buffer), out = [];
    for (let i = 0; i < a.count; i++) for (let k = 0; k < count; k++) {
      const offset = (b.byteOffset ?? 0) + (a.byteOffset ?? 0) + i * (b.byteStride ?? count * width) + k * width;
      out.push(a.componentType === 5121 ? data.getUint8(offset) : a.componentType === 5123 ? data.getUint16(offset, true) : a.componentType === 5125 ? data.getUint32(offset, true) : data.getFloat32(offset, true));
    }
    return out;
  }
  if (doc.meshes.length !== 1 || doc.meshes[0].primitives.length !== 1 || doc.skins.length !== 1) throw Error("Expected one adopted skinned primitive");
  const p = doc.meshes[0].primitives[0], skin = doc.skins[0];
  if (p.mode !== void 0 && p.mode !== 4) throw Error("Expected triangles");
  const positions = new Float32Array(read(p.attributes.POSITION)), normals = new Float32Array(read(p.attributes.NORMAL));
  const joints = new Uint16Array(read(p.attributes.JOINTS_0)), weights = new Float32Array(read(p.attributes.WEIGHTS_0));
  const indices = new Uint32Array(read(p.indices)), ibm = read(skin.inverseBindMatrices);
  const xrIndices = skin.joints.map((i) => jointIndex(doc.nodes[i].name ?? "", godot));
  if (xrIndices.length !== (godot ? 26 : 25) || new Set(xrIndices).size !== xrIndices.length) throw Error("Adopted joint count/name mismatch");
  const restPositions = xrIndices.map((_, i) => {
    const m = ibm.slice(i * 16, i * 16 + 16);
    for (let c = 0; c < 3; c++) if (Math.abs(Math.hypot(m[c * 4], m[c * 4 + 1], m[c * 4 + 2]) - 1) > 1e-4) throw Error("Non-rigid adopted inverse bind");
    return { x: -(m[0] * m[12] + m[1] * m[13] + m[2] * m[14]), y: -(m[4] * m[12] + m[5] * m[13] + m[6] * m[14]), z: -(m[8] * m[12] + m[9] * m[13] + m[10] * m[14]) };
  });
  const rest21 = OBSERVED.map((xr) => {
    const i = xrIndices.indexOf(xr);
    if (i < 0) throw Error(`Missing observed joint ${xr}`);
    return restPositions[i];
  });
  const rest = adaptHand(rest21, { handedness });
  if (!rest.ok) throw Error(`Adopted bind pose: ${rest.reason}`);
  const nextJoint = (xr) => xr >= 2 && ![5, 10, 15, 20, 25].includes(xr) ? xr + 1 : -1;
  const boneLengths = xrIndices.map((xr, i) => {
    if (!godot) return 0;
    const end = xrIndices.indexOf(nextJoint(xr));
    if (end < 0) return 0;
    const a = restPositions[i], b = restPositions[end];
    return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  });
  const restOrientations = xrIndices.map((xr, i) => {
    const q = rest.hand.joints[xr].orientation, end = xrIndices.indexOf(nextJoint(xr));
    if (!godot || end < 0) return q;
    const a = restPositions[i], b = restPositions[end], l = boneLengths[i];
    const d = rotate({ x: -q.x, y: -q.y, z: -q.z, w: q.w }, { x: (b.x - a.x) / l, y: (b.y - a.y) / l, z: (b.z - a.z) / l });
    const n = Math.hypot(d.y, d.x, 1 - d.z);
    if (n < 1e-8) throw Error("Reversed adopted bind bone");
    const c = { x: d.y / n, y: -d.x / n, z: 0, w: (1 - d.z) / n };
    return {
      x: q.w * c.x + q.x * c.w - q.z * c.y,
      y: q.w * c.y + q.y * c.w + q.z * c.x,
      z: q.z * c.w + q.x * c.y - q.y * c.x,
      w: q.w * c.w - q.x * c.x - q.y * c.y
    };
  });
  const offsets = new Float32Array(positions.length / 3 * 12), normalOffsets = new Float32Array(offsets.length);
  for (let v = 0; v < positions.length / 3; v++) {
    let sum = 0;
    for (let k = 0; k < 4; k++) {
      const b = joints[v * 4 + k];
      if (b >= xrIndices.length) throw Error("Mesh influence out of range");
      const q = restOrientations[b], inv = { x: -q.x, y: -q.y, z: -q.z, w: q.w }, r = restPositions[b];
      const a = rotate(inv, { x: positions[v * 3] - r.x, y: positions[v * 3 + 1] - r.y, z: positions[v * 3 + 2] - r.z });
      const n = rotate(inv, { x: normals[v * 3], y: normals[v * 3 + 1], z: normals[v * 3 + 2] });
      offsets.set([a.x, a.y, a.z], v * 12 + k * 3);
      normalOffsets.set([n.x, n.y, n.z], v * 12 + k * 3);
      sum += weights[v * 4 + k];
    }
    if (Math.abs(sum - 1) > 2e-3) throw Error("Mesh weights must sum to one");
  }
  return { positions, normals, indices, joints, weights, xrIndices, restPositions, restOrientations, restSize: rest.hand.handSize, offsets, normalOffsets, boneLengths };
}
function skinMesh(mesh, hand, out, normals) {
  const scale = hand.handSize / mesh.restSize;
  const stretch = mesh.xrIndices.map((xr, i) => {
    const length2 = mesh.boneLengths[i];
    if (!length2) return 1;
    const a = hand.joints[xr].position, b = hand.joints[xr + 1].position;
    return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / (length2 * scale);
  });
  for (let v = 0; v < mesh.positions.length / 3; v++) {
    let x = 0, y = 0, z2 = 0, nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 4; k++) {
      const weight = mesh.weights[v * 4 + k];
      if (!weight) continue;
      const b = mesh.joints[v * 4 + k], j = hand.joints[mesh.xrIndices[b]], o = v * 12 + k * 3, s = stretch[b];
      const p = rotate(j.orientation, { x: mesh.offsets[o], y: mesh.offsets[o + 1], z: mesh.offsets[o + 2] * s });
      const n = rotate(j.orientation, { x: mesh.normalOffsets[o], y: mesh.normalOffsets[o + 1], z: mesh.normalOffsets[o + 2] / s });
      x += (j.position.x + p.x * scale) * weight;
      y += (j.position.y + p.y * scale) * weight;
      z2 += (j.position.z + p.z * scale) * weight;
      nx += n.x * weight;
      ny += n.y * weight;
      nz += n.z * weight;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    out.set([x, y, z2], v * 3);
    normals.set([nx / l, ny / l, nz / l], v * 3);
  }
}
var GODOT;
var init_mesh_data = __esm({
  "bridge/plugins/scenes/hand-skins/mesh-data.ts"() {
    "use strict";
    init_mediapipe_to_openxr();
    init_port();
    GODOT = [
      "Palm",
      "Wrist",
      "Thumb_Metacarpal",
      "Thumb_Proximal",
      "Thumb_Distal",
      "Thumb_Tip",
      ...["Index", "Middle", "Ring", "Little"].flatMap((f) => ["Metacarpal", "Proximal", "Intermediate", "Distal", "Tip"].map((j) => `${f}_${j}`))
    ];
  }
});


function rgb(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw Error(`Expected RGB hex colour: ${hex}`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}
function anatomyMaterialColor(t, state, color, variant) {
  const a = t.anatomy[variant];
  if (!a) throw Error("Unknown anatomy variant");
  if (state === "idle") return t.colors.idle;
  const base2 = rgb(t.colors.bone), tint = rgb(color);
  return "#" + base2.map((v, i) => Math.round(255 * (v + (tint[i] - v) * a.tint)).toString(16).padStart(2, "0")).join("");
}
var init_material = __esm({
  "bridge/plugins/scenes/hand-skins/material.ts"() {
    "use strict";
  }
});


var gpu_exports = {};
__export(gpu_exports, {
  createGpu: () => createGpu
});
// Temporary pattern adapter. Attach the tile to rest-space geometry, never to screen pixels.
async function rosettaTile(T, href) {
  const img = new Image();
  img.src = href;
  await img.decode();
  if (img.naturalWidth !== 512 || img.naturalHeight !== 512) throw Error("Invalid Rosetta tile");
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  const ctx = tile.getContext("2d");
  ctx.fillStyle = "#fff2d7";
  ctx.fillRect(0,0,512,512);
  ctx.drawImage(img,0,0);
  const map = new T.CanvasTexture(tile);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function rosettaUv(T,g,part) {
  // BodyParts3D right/left rest coordinates in metres. Preserve native authored UVs if supplied later.
  if (g.getAttribute("uv")) return;
  const p = part.positions, uv = new Float32Array(2*p.length/3);
  let lo=Infinity,hi=-Infinity,bottom=Infinity,top=-Infinity;
  for (let i=0,j=0;i<p.length;i+=3,j+=2) {
    const u=p[i], v=.86*p[i+1]-.51*p[i+2];
    uv[j]=u; uv[j+1]=v;
    lo=Math.min(lo,u);hi=Math.max(hi,u);bottom=Math.min(bottom,v);top=Math.max(top,v);
  }
  for(let j=0;j<uv.length;j+=2){
    uv[j]=.5+(uv[j]-(lo+hi)/2)/.016;
    uv[j+1]=.5+(uv[j+1]-(bottom+top)/2)/.026;
  }
  g.setAttribute("uv",new T.BufferAttribute(uv,2));
}

async function createGpu(canvas, look, t, variant = 0, base2, serpent = false) {
  const href = base2 ? new URL("three-0.170.0.module.min.js", base2).href : "three";
  const T = await import(href);
  const asset = (path) => base2 ? new URL(path, base2).href : "/assets/" + path;
  const gpuCanvas = document.createElement("canvas"), output = canvas2d(canvas);
  const renderer = new T.WebGLRenderer({ canvas: gpuCanvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0, 0);
  const scene = new T.Scene(), camera = new T.OrthographicCamera(0, 1, 1, 0, 0.1, 2e4);
  camera.position.set(0, 0, 1e4);
  scene.add(new T.HemisphereLight(16777215, 4608610, 2));
  const light = new T.DirectionalLight(16777215, 2.2);
  light.position.set(-0.4, 0.7, 1);
  scene.add(light);
  const motif = null;
  let rigs, meshes;
  if (look === "bones") {
    const [doc, bin] = await Promise.all([
      fetch(asset("anatomy/upper-limb.json")).then((r) => {
        if (!r.ok) throw Error(`Anatomy ${r.status}`);
        return r.json();
      }),
      fetch(asset("anatomy/upper-limb.bin")).then((r) => {
        if (!r.ok) throw Error(`Anatomy ${r.status}`);
        return r.arrayBuffer();
      })
    ]);
    const bones = decodeAsset(doc, bin).filter((p) => p.system === "skeletal");
    rigs = { Right: buildRig(bones, "right"), Left: buildRig(bones, "left") };
  } else {
    const [Right, Left] = await Promise.all([
      loadMesh(look === "godot" ? "/assets/godot-glove/Hand_Glove_low_R.gltf" : "/assets/generic-hand/right.glb", look === "godot", "Right"),
      loadMesh(look === "godot" ? "/assets/godot-glove/Hand_Glove_low_L.gltf" : "/assets/generic-hand/left.glb", look === "godot", "Left")
    ]);
    meshes = { Right, Left };
  }
  const a = t.anatomy[variant];
  if (!a) throw Error("Unknown anatomy variant");
  function geometry2(positions, normals, indices) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(positions, 3));
    g.setAttribute("normal", new T.BufferAttribute(normals, 3));
    g.setIndex(new T.BufferAttribute(indices, 1));
    return g;
  }
  function make(g, part) {
    if (motif) rosettaUv(T,g,part);
    const material = new T.MeshStandardMaterial({
      map: motif,
      color: t.colors.bone,
      roughness: look === "glass" ? t.glass.roughness : t.glove.roughness,
      metalness: look === "glass" ? t.glass.metalness : t.glove.metalness,
      transparent: look === "glass" || look === "mesh" || look === "bones" && a.opacity < 1,
      opacity: look === "glass" ? t.glass.opacity : look === "mesh" ? t.wireMesh.opacity : look === "bones" ? a.opacity : 1,
      depthWrite: look !== "glass",
      wireframe: look === "mesh",
      wireframeLinewidth: t.widths.wire,
      side: T.DoubleSide
    });
    const mesh = new T.Mesh(g, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh };
  }
  function makeSlot(side) {
    const rig = rigs?.[side], data = meshes?.[side];
    return rig ? rig.parts.filter((p) => p.seg !== SEGMENT_INDEX.forearm && p.seg !== SEGMENT_INDEX.upperarm).map((part) => ({ ...make(geometry2(new Float32Array(part.positions.length), new Float32Array(part.normals.length), part.indices), part), part })) : [make(geometry2(new Float32Array(data.positions.length), new Float32Array(data.normals.length), data.indices))];
  }
  const sides2 = ["Right", "Right"], slots = [makeSlot("Right"), makeSlot("Right")];
  const release = (draws) => draws.forEach((d) => {
    scene.remove(d.mesh);
    d.mesh.geometry.dispose();
    d.mesh.material.dispose();
  });
  let size = { width: 0, height: 0 };
  const gl = renderer.getContext();
  return {
    draw(requested) {
      const inputs = requested.map(inCanvas);
      if (inputs.length > 2) throw Error("GPU skin supports at most two hands");
      for (const input of inputs) validate(input);
      if (inputs[0] && (size.width !== inputs[0].size.width || size.height !== inputs[0].size.height)) {
        size = inputs[0].size;
        resize(canvas, size);
        renderer.setSize(size.width, size.height, false);
        camera.right = size.width;
        camera.top = size.height;
        camera.updateProjectionMatrix();
      }
      for (let i = 0; i < inputs.length; i++) if (inputs[i].hand.handedness !== sides2[i]) {
        release(slots[i]);
        sides2[i] = inputs[i].hand.handedness;
        slots[i] = makeSlot(sides2[i]);
      }
      slots.forEach((draws, i) => {
        const input = inputs[i];
        draws.forEach((d) => {
          d.mesh.visible = !!input;
        });
        if (!input) return;
        const color = ink(input, t);
        const rig = rigs?.[sides2[i]], data = meshes?.[sides2[i]];
        const tint = new T.Color(look === "bones" ? anatomyMaterialColor(t, input.state, color, variant) : color);
        const mats = rig ? solve(rig.rest, { stretchY:input.stretchY, hand: OBSERVED.map((j) => {
          const p = input.hand.joints[j].position;
          return [p.x, p.y, p.z];
        }) }) : null;
        if (rig && !mats) throw Error("Anatomy rig rejected joints");
        draws.forEach((d) => {
          const m=d.mesh.material;
          const off=input.inactive===true;
          if(look==="bones"){
            if(Boolean(m.transparent)!==off){m.transparent=off;m.needsUpdate=true}
            if(m.map!==(off?null:motif)){m.map=off?null:motif;m.needsUpdate=true}
            m.opacity=off?profileChoices.offOpacity:1;
            m.color.setHex(off?0x969696:motif?0xffffff:0xfff2d7);
          }else m.color=tint;
          const pos = d.mesh.geometry.attributes.position, nrm = d.mesh.geometry.attributes.normal;
          if (d.part && mats) skinPart(d.part, mats.mats, pos.array, nrm.array,input.stretchY);
          else if (data) skinMesh(data, input.hand, pos.array, nrm.array);
          pos.needsUpdate = true;
          nrm.needsUpdate = true;
        });
      });
      renderer.render(scene, camera);
      output.clearRect(0, 0, size.width, size.height);
      output.save();
      output.shadowColor = t.colors.outline;
      output.shadowBlur = 2 * (look === "bones" ? a.outline : t.widths.meshOutline);
      output.drawImage(gpuCanvas, 0, 0);
      output.restore();
      if (look === "glass") {
        output.lineCap = "round";
        output.lineWidth = t.widths.glassCore;
        output.strokeStyle = t.colors.highlight;
        output.beginPath();
        for (const input of inputs) {
          traceFlatHand(output, input.hand.joints.map((j) => project(j.position, input.size)));
        }
        output.stroke();
      }
    },
    finish() {
      gl.finish();
      output.getImageData(0, 0, 1, 1);
    },
    renderer() {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    },
    dispose() {
      slots.forEach(release);
      motif?.dispose();
      renderer.dispose();
    }
  };
}
var init_gpu = __esm({
  "bridge/plugins/scenes/hand-skins/gpu.ts"() {
    "use strict";
    init_rig();
    init_port();
    init_wire();
    init_mesh_data();
    init_material();
  }
});


var bones_ivory_exports = {};
__export(bones_ivory_exports, {
  default: () => bones_ivory_default
});
var bones_ivory_default;
var init_bones_ivory = __esm({
  "bridge/plugins/scenes/show/bones-ivory.ts"() {
    "use strict";
    init_tokens();
    init_skin();
    bones_ivory_default = {
      id: "bones-ivory",
      label: "Ivory + hand tint (BodyParts3D, CC BY 4.0)",
      attribution: "Anatomy by BodyParts3D, DBCLS, CC BY 4.0",
      async create({ canvas, base: base2 }) {
        const { createGpu: createGpu2 } = await Promise.resolve().then(() => (init_gpu(), gpu_exports));
        return skinDrawing(await createGpu2(canvas, "bones", tokens_default, 0, base2), canvas, 2);
      }
    };
  }
});


var classic_exports = {};
__export(classic_exports, {
  default: () => classic_default
});
var classic_default;
var init_classic = __esm({
  "bridge/plugins/scenes/show/classic.ts"() {
    "use strict";
    classic_default = {
      id: "classic",
      label: "Classic cursor",
      draw(draw, px2, cue, color) {
        function outline(width, ink2) {
          const { x, y } = px2;
          draw.lineStyle(width, ink2, 1);
          if (cue === "Disarmed" || cue === "Cancelled") draw.strokeRect(x - 12, y - 12, 24, 24);
          else if (cue === "Ignored") draw.strokeTriangle(x, y - 16, x - 15, y + 12, x + 15, y + 12);
          else draw.strokeCircle(x, y, 14);
        }
        outline(7, 1319208);
        outline(3, color);
        if (cue === "Touching") {
          draw.fillStyle(color, 1);
          draw.fillCircle(px2.x, px2.y, 10);
        }
      }
    };
  }
});


function wireframe(T, canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene(), camera = new T.OrthographicCamera(0, 1, 0, 1, 0.1, 2);
  camera.position.z = 1;
  function layer(capacity, material, make) {
    const data = new Float32Array(capacity * 3), geometry2 = new T.BufferGeometry();
    const attr = new T.BufferAttribute(data, 3);
    geometry2.setAttribute("position", attr);
    const object2 = new make(geometry2, material);
    object2.frustumCulled = false;
    scene.add(object2);
    return {
      update(points) {
        points.forEach(({ x, y }, i) => {
          data[i * 3] = x;
          data[i * 3 + 1] = y;
        });
        geometry2.setDrawRange(0, points.length);
        attr.needsUpdate = true;
      },
      dispose() {
        geometry2.dispose();
        material.dispose();
      }
    };
  }
  const bones = layer(links.length * 8, new T.LineBasicMaterial({ color: 3338180 }), T.LineSegments);
  const tracked = layer(84, new T.PointsMaterial({ color: 3338180, size: 4, sizeAttenuation: false }), T.Points);
  const estimated = layer(20, new T.PointsMaterial({ color: 16760650, size: 8, sizeAttenuation: false }), T.Points);
  return {
    resize({ width, height }) {
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
    },
    draw(cursors2, size, preview) {
      const hands = cursors2.flatMap((c) => c.joints ? [c.joints] : []);
      bones.update(hands.flatMap((hand) => links.flatMap(([a, b]) => [hand[a], hand[b]])));
      tracked.update(hands.flat().filter((j) => j.origin === "tracked"));
      estimated.update(hands.flat().filter((j) => j.origin === "estimated"));
      renderer.setViewport(0, 0, size.width, size.height);
      renderer.render(scene, camera);
      if (preview) {
        const box = [preview.left, preview.top, preview.width, preview.height];
        renderer.setViewport(...box);
        renderer.setScissor(...box);
        renderer.setScissorTest(true);
        renderer.render(scene, camera);
        renderer.setScissorTest(false);
      }
    },
    dispose() {
      bones.dispose();
      tracked.dispose();
      estimated.dispose();
      renderer.dispose();
    }
  };
}
// Only the actor's current observation advances these rings. The display clock
// can redraw the same fraction but never confirms a gesture.
function drawCompactTimer(draw,label,c,w,h){
 const t=c?.holdTimer,a=c?.landmarks?.[0],b=c?.landmarks?.[9]
 if(!t||!a||!b||c.ignored||c.inCrop===false){
   label.setVisible(false);return
 }
 const x=Math.max(23,Math.min(w-23,(a.x+b.x)*w*.5))
 const y=Math.max(23,Math.min(h-23,(a.y+b.y)*h*.5+28))
 const on=t.action==="on",ink=on?0x64e8cd:0xffc668,navy=0x102438
 draw.fillStyle(navy,.96);draw.fillCircle(x,y,21)
 draw.lineStyle(3,ink,.26);draw.strokeCircle(x,y,18)
 if(!t.confirmed){
   const from=-Math.PI/2+2*Math.PI*t.progress
   draw.lineStyle(3.5,ink,1);draw.beginPath()
   draw.arc(x,y,18,from,Math.PI*1.5,false);draw.strokePath()
 }else{
   draw.fillStyle(ink,1);draw.fillCircle(x,y,17)
 }
 const color=t.confirmed?navy:ink
 draw.lineStyle(2,color,1);draw.beginPath()
 if(t.confirmed){
   draw.moveTo(x-5,y-7);draw.lineTo(x-1,y-3);draw.lineTo(x+5,y-10)
 }else{
   const d=on?-1:1,cy=y-7
   draw.moveTo(x,cy-4*d);draw.lineTo(x,cy+4*d)
   draw.moveTo(x-4,cy);draw.lineTo(x,cy+4*d);draw.lineTo(x+4,cy)
 }
 draw.strokePath()
 label.setVisible(true).setPosition(x,y+6)
 const key=t.action+(t.confirmed?"-done":"")
 if(label.timerState!==key){
   label.timerState=key;label.setText(t.confirmed?(on?"ON":"OFF"):"HOLD").setColor(t.confirmed?"#102438":"#FFFFFF")
 }
}

// Render-only, in viewport CSS pixels. Read the actor's decision once per hand.
function createWristLayout(cursors,w,h,pillRect,previous,panelRect){
 const plan=new Map(), obstacles=[], tips=[], nodes=[]
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)
 const pixel=p=>({x:p.x*w,y:p.y*h})
 const inside=(p,r,g)=>p.x>r.x-g&&p.x<r.x+r.width+g&&p.y>r.y-g&&p.y<r.y+r.height+g
 const clash=(a,b)=>a.x<b.x+b.width+7&&b.x<a.x+a.width+7&&a.y<b.y+b.height+7&&b.y<a.y+a.height+7
 if(pillRect?.width>0&&pillRect.height>0)obstacles.push({x:pillRect.left??pillRect.x,y:pillRect.top??pillRect.y,width:pillRect.width,height:pillRect.height})
 if(panelRect?.width>0&&panelRect.height>0)obstacles.push(panelRect)
 if(w<96||h<54)return plan
 const safeBottom=w<=600&&h>=350?76:w>600&&h>=480?60:8
 const hands=[]
 for(const c of cursors){
  if(c?.ignored||c?.inCrop===false||!finite(c?.landmarks?.[0]))continue
  const hand=pixel(c.landmarks[0])
  // The wrist can leave the camera zone before an observed fingertip does.
  const wrist={x:clamp(hand.x,0,w),y:clamp(hand.y,0,h)}
  const t=c.holdTimer,on=t?.action==='on'
  const mode=t?(t.confirmed?'confirmed':'hold'):c.state==='down'?'press':c.armed?'ready':'off'
  const text=t?(t.confirmed?(on?'On':'Off'):(on?'Hold to turn on':'Hold to turn off')):mode==='ready'?'Ready':mode==='press'?'Pressing':'Off'
  const width=t&&!t.confirmed?146:mode==='ready'?88:mode==='press'?104:70
  const color=t?(on?0x00836d:0xaf5b00):mode==='press'?0x176ad2:mode==='off'?0x647587:0x00836d
  const anchor=finite(c.landmarks[9])?pixel(c.landmarks[9]):null
  const side=wrist.x<w/2?-1:1
  const below=!anchor||hand.y>=anchor.y?1:-1
  hands.push({id:c.pointerId,wrist,below,side,mode,text,width,height:34,color,t,on})
  for(let i=0;i<c.landmarks.length;i++){
   const p=c.landmarks[i]
   if(!finite(p))continue
   nodes.push(pixel(p))
   if(i===8)tips.push(pixel(p))
   const j=i%4===1?0:i-1
   if(i&&finite(c.landmarks[j]))nodes.push(pixel({x:(c.landmarks[j].x+p.x)*.5,y:(c.landmarks[j].y+p.y)*.5}))
  }
  if(finite(c.visualPoint))tips.push(pixel(c.visualPoint))
 }
 // Reserve actual cursor targets, then prefer a short gap beyond the wrist.
 hands.sort((a,b)=>Number(!!b.t)-Number(!!a.t)||a.id-b.id)
 for(const m of hands){
  const {wrist:p,side:u,below:v,height:H}=m
  let W=m.width
  if(w<W+16){
   if(!m.t)continue
   m.text=m.mode==='hold'?'Hold':m.on?'On':'Off';W=70
  }
  const dx=W/2+14,dy=H/2+18
  const old=previous?.get(m.id)
  const keep=old&&old.text===m.text&&Math.hypot(old.wrist.x-p.x,old.wrist.y-p.y)<50
  const follow=keep?{x:old.x+old.width/2+p.x-old.wrist.x,y:old.y+old.height/2+p.y-old.wrist.y}:null
  let best=Infinity,box
  function tryBox(x,y,priority){
   const r={x:Math.round(clamp(x-W/2,8,w-W-8)),y:Math.round(clamp(y-H/2,8,h-H-safeBottom)),width:W,height:H}
   if(obstacles.some(o=>clash(r,o))||tips.some(t=>inside(t,r,18))||inside(p,r,8))return
   const shift=Math.hypot(r.x+W/2-p.x,r.y+H/2-p.y)
   let score=priority+shift*.25
   if(follow)score+=Math.min(150,1.15*Math.hypot(r.x+W/2-follow.x,r.y+H/2-follow.y))
   if(score>=best)return
   for(const n of nodes)if(inside(n,r,5))score+=inside(n,r,1)?1000:32
   if(score<best){box=r;best=score}
  }
  if(follow){
   tryBox(follow.x,follow.y,4)
   tryBox(old.x+old.width/2,old.y+old.height/2,14)
  }
  tryBox(p.x,p.y+v*dy,0)
  for(const sign of [u,-u]){
   tryBox(p.x+sign*W*.44,p.y+v*dy,9)
   tryBox(p.x+sign*dx,p.y,12)
   tryBox(p.x+sign*dx,p.y+v*dy,16)
   tryBox(p.x+sign*dx,p.y-v*dy,28)
  }
  if(best>=1000){
   for(const k of [1,-1,2,-2,3,-3,4,-4]){
    for(const j of [0,u,-u])tryBox(p.x+j*dx,p.y+k*(H+8),35+Math.abs(k))
   }
  }
  if(!box||best>=1000){
   // Search the two free lanes flanking a docked pill before covering a palm.
   for(const r of obstacles)for(const sign of [1,-1]){
    tryBox(p.x,r.y+r.height/2+sign*(r.height/2+H/2+9),46)
    tryBox(r.x+r.width/2+sign*(r.width/2+W/2+9),p.y,48)
   }
  }
  if(best>=1000){
   for(const x of [W/2+8,w-W/2-8,p.x-W,p.x+W]) for(const dy of [0,-44,-88,44,88,-132,132])tryBox(x,p.y+dy,50)
  }
  if((!box||best>=1000)&&m.t&&W>100){
   const wide=box,prior=best
   W=70
   for(const x of [p.x,p.x-55,p.x+55,43,w-43])for(const d of [0,-42,42,-84,84,-126,126])tryBox(x,p.y+d,64)
   if(box&&box.width===70)m.text=m.mode==='hold'?'Hold':m.on?'On':'Off'
   else {box=wide;best=prior;W=m.width}
  }
  if(!box&&m.t){
   m.text=m.mode==='hold'?'Hold':m.on?'On':'Off';W=70
   for(let y=8+H/2;y<=h-H/2-8;y+=H+8)
    for(const x of [p.x,p.x-55,p.x+55,8+W/2,w-W/2-8])tryBox(x,y,64)
  }
  if(box){obstacles.push(box);plan.set(m.id,{...m,...box})}
 }
 return plan
}
function drawHandTimer(draw,label,c,w,h,layout){
 const m=c&&layout?.get(c.pointerId)
 if(!m){label.setVisible(false);return}
 const {x,y,width:W,height:H,mode,text,color,t,on}=m
 const X=x+18,Y=y+H/2
 const capsule=(x,y,w,h,fill,a)=>{draw.fillStyle(fill,a);draw.fillRoundedRect(x,y,w,h,h/2)}
 const ring=(r,width,ink,a=1)=>{draw.lineStyle(width,ink,a);draw.strokeCircle(X,Y,r)}
 const dot=(r,ink,a=1)=>{draw.fillStyle(ink,a);draw.fillCircle(X,Y,r)}
 const line=(points,ink,width)=>{draw.lineStyle(width,ink,1);draw.beginPath();draw.moveTo(X+points[0],Y+points[1]);for(let i=2;i<points.length;i+=2)draw.lineTo(X+points[i],Y+points[i+1]);draw.strokePath()}
 capsule(x-2,y+1,W+4,H+4,0x132b48,.055)
 capsule(x-1,y+1,W+2,H+2,0x132b48,.10)
 capsule(x,y,W,H,0xf3f8ff,.94)
 draw.lineStyle(1,0x172b40,.21);draw.strokeRoundedRect(x+.5,y+.5,W-1,H-1,(H-1)/2)
 draw.lineStyle(1,0xffffff,.96);draw.strokeRoundedRect(x+1.5,y+1.5,W-3,H-3,(H-3)/2)
 if(mode==='hold'){
  ring(10,2.8,color,.18)
  const progress=Math.max(0,Math.min(1,t.progress))
  if(progress<1){draw.lineStyle(2.8,color,1);draw.beginPath();draw.arc(X,Y,10,-Math.PI/2+2*Math.PI*progress,Math.PI*1.5,false);draw.strokePath()}
  const d=on?-1:1
  line([0,-4*d,0,4*d],color,1.8);line([-4,0,0,4*d,4,0],color,1.8)
 }else if(mode==='confirmed'){
  dot(9,color);line([-4,0,-1,3,5,-3],0xffffff,2.1)
 }else if(mode==='press'){
  dot(10,color,.14);dot(6,color);dot(2.5,0xffffff)
 }else if(mode==='ready'){
  dot(10,color,.1);ring(6.5,2,color);dot(2.2,color)
 }else{
  ring(7,1.8,color);line([-4.8,4.8,4.8,-4.8],color,1.8)
 }
 if(!label.wristStyled){
  label.setOrigin(.5,.5).setStyle({fontFamily:'system-ui, sans-serif',fontStyle:'bold',fontSize:'13px',strokeThickness:0})
  label.setColor('#172b40')
  label.wristStyled=true
 }
 if(label.wristText!==text){label.setText(text);label.wristText=text}
 label.setPosition(x+(W+22)*.5,Y).setVisible(true)
}

let refreshWristLabels;
function cursorView(P, parent2, shape) {
  let timerGraphics, lastHands=[], priorLayout=null;
  function paintTimers(cursors2){
    if(!timerGraphics || !usable())return;
    const draw=timerGraphics;
    draw.clear();
    const chips=zoneHands && p1Prefs?.wristLabels!==false;
    const layout=chips && cursors2.length?createWristLayout(cursors2,innerWidth,innerHeight,document.getElementById("pill")?.getBoundingClientRect(),priorLayout,
      globalThis.document.querySelector("#panel:not([hidden])")?.getBoundingClientRect()):null;
    priorLayout=layout;
    timers.forEach((label,i)=>{
      if(!cursors2[i])return label.setVisible(false);
      if(chips && layout?.has(cursors2[i].pointerId))return drawHandTimer(draw,label,cursors2[i],innerWidth,innerHeight,layout);
      if(label.wristStyled){
        label.wristStyled=false;label.wristText=null;label.timerState=null;
        label.setStyle({fontFamily:"system-ui,sans-serif",fontStyle:"bold",fontSize:"11px",strokeThickness:0});
      }
      drawCompactTimer(draw,label,cursors2[i],innerWidth,innerHeight);
    });
  }
  const refresh=()=>paintTimers(lastHands);
  refreshWristLabels=refresh;
  const timers=[];
  let graphics;
  let pending = false, frames = 0;
  const labels = [];
  let addLabel;
  const trails = /* @__PURE__ */ new Map();
  const previousState = /* @__PURE__ */ new Map();
  let presentation;
  const game = new P.Game({
    type: P.CANVAS,
    parent: parent2,
    transparent: true,
    width: innerWidth,
    height: innerHeight,
    banner: false,
    audio: { noAudio: true },
    // The host owns optional cue playback. The overlay only draws.
    input: { mouse: false, touch: false, keyboard: false, windowEvents: false },
    scene: {
      create() {
        graphics = this.add.graphics();
        timerGraphics = this.add.graphics();
        addLabel = () => this.add.text(0, 0, "", {
          fontFamily: "system-ui",
          fontSize: "18px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#142128",
          strokeThickness: 5
        });
      }
    }
  });
  const usable = () => {
    const canvas = game.canvas;
    if (!canvas?.isConnected || canvas.width <= 0 || canvas.height <= 0) return false;
    const context = canvas.getContext("2d");
    return !!context && context.isContextLost?.() !== true;
  };
  game.events.on("prestep", () => { if (presentation && usable()) presentation(); });
  game.events.on("postrender", () => {
    if (pending && usable()) frames++;
    pending = false;
  });
  return {
    onPresentation(fn) { presentation=fn; },
    flushOverlay() {
      // The input-disabled display scene may have painted before replay or
      // camera delivery. Re-render graphics only. Never advance game time.
      if (!graphics || game.isPaused || !usable()) return;
      const renderer = game.renderer;
      renderer.preRender();
      game.scene.render(renderer);
      renderer.postRender();
    },
    get frames() {
      return frames;
    },
    resize({ width, height }) {
      const canvas = game.canvas;
      if (!canvas || width <= 0 || height <= 0) return;
      if (canvas.width === width && canvas.height === height) return;
      game.scale.resize(width, height);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      priorLayout=null;
      trails.clear();
    },
    draw(cursors2, pixel) {
      if (!graphics || !addLabel || !usable()) return;
      const draw = graphics;
      draw.clear();
      while (labels.length < cursors2.length) labels.push(addLabel());
      for (const id of trails.keys()) if (!cursors2.some((c) => c.pointerId === id)) {
        trails.delete(id);
        previousState.delete(id);
      }
      labels.forEach((label, i) => {
        const cursor2 = cursors2[i];
        label.setVisible(!!cursor2 && (shape.showLabels?.() ?? true));
        if (!cursor2) return;
        const { pointerId, seat, point: point4, state } = cursor2;
        const tip = pixel(dwell.stockProgress(pointerId) === null ? cursor2.visualPoint ?? point4 : point4);
        const px2 = {
          x: tip.x,
          y: tip.y
        };
        const tail = previousState.get(pointerId) === "cancelled" && state === "down" ? [] : trails.get(pointerId) ?? [];
        tail.push(tip);
        if (tail.length > 7) tail.shift();
        trails.set(pointerId, tail);
        previousState.set(pointerId, state);
        const cue = cursorCue(cursor2);
        const color = { Cancelled: 16740978, Ignored: 16760650, Touching: 16034047, Armed: 3338180, Disarmed: 15068658 }[cue];
        if (tip.x !== px2.x || tip.y !== px2.y) {
          draw.fillStyle(color, 1);
          draw.fillCircle(tip.x, tip.y, 4);
        }
        tail.forEach((p, index) => {
          graphics?.fillStyle(color, 0.08 + index * 0.07);
          graphics?.fillCircle(p.x, p.y, 2 + index * 0.4);
        });
        shape(draw, px2, cue, color, pointerId);
        const preview = cursor2.early && { arm: "Checking arm", commit: "Checking touch", lift: "Preparing lift" }[cursor2.early];
        if (preview) {
          draw.lineStyle(5, 1319208, 1);
          draw.strokeCircle(px2.x, px2.y, 19);
          draw.lineStyle(2, 16774064, 1);
          draw.strokeCircle(px2.x, px2.y, 19);
        }
        const armProgress = cursor2.armProgress ?? 0;
        const progress2 = Math.floor((cursor2.disarmHolding ? cursor2.disarmProgress ?? 0 : armProgress) * 100);
        const detail = cursor2.disarmHolding ? `
Disarming ${progress2}%` : armProgress > 0 ? `
Arming ${progress2}%` : preview ? `
${preview}` : "";
        label.setText(`#${seat} ${cue}${detail}`);
        const left = px2.x > label.width + 20 ? px2.x - label.width - 18 : px2.x + 18;
        const top = px2.y > label.height + 20 ? px2.y - label.height - 16 : px2.y + 30;
        label.setPosition(
          Math.max(3, Math.min(left, innerWidth - label.width - 3)),
          Math.max(3, Math.min(top, innerHeight - label.height - 3))
        );
      });
      while(timers.length<cursors2.length)timers.push(addLabel().setOrigin(.5,.5).setStyle({
        fontFamily:"system-ui,sans-serif",fontStyle:"bold",fontSize:"11px",strokeThickness:0
      }));
      lastHands=cursors2;
      paintTimers(lastHands);
      pending = cursors2.length > 0;
    },
    dispose() {
      if(refreshWristLabels===refresh)refreshWristLabels=undefined;
      lastHands=[];priorLayout=null;
      game.destroy(true);
    }
  };
}
function cursorCue(cursor2) {
  if (cursor2.state === "cancelled") return "Cancelled";
  if (cursor2.ignored) return "Ignored";
  if (dwell.stockProgress(cursor2.pointerId) !== null) return "Armed";
  if (cursor2.state === "down") return "Touching";
  return cursor2.armed ? "Armed" : "Disarmed";
}
async function createJointWireframe(href, canvas) {
  return wireframe(await import(href), canvas);
}
async function createPhaserCursors(href, parent2, shape = classic_default.draw) {
  return cursorView(await import(href), parent2, shape);
}
var links;
var init_touch_overlays = __esm({
  "bridge/plugins/scenes/touch-overlays.ts"() {
    "use strict";
    init_classic();
    links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]];
    for (const base2 of [6, 11, 16, 21]) {
      links.push([1, base2], [base2, base2 + 1], [base2 + 1, base2 + 2], [base2 + 2, base2 + 3], [base2 + 3, base2 + 4]);
    }
  }
});


var openxr_exports = {};
__export(openxr_exports, {
  default: () => openxr_default
});
var openxr_default;
var init_openxr = __esm({
  "bridge/plugins/scenes/show/openxr.ts"() {
    "use strict";
    init_touch_overlays();
    openxr_default = {
      id: "openxr",
      label: "OpenXR wireframe",
      async create({ base: base2, canvas }) {
        const wire = await createJointWireframe(new URL("three-0.170.0.module.min.js", base2).href, canvas);
        let width = 0, height = 0;
        return { draw: ({ cursors: cursors2, size, preview }) => {
          if (width !== size.width || height !== size.height) {
            ({ width, height } = size);
            wire.resize(size);
          }
          wire.draw(cursors2, size, preview);
        }, dispose: wire.dispose };
      }
    };
  }
});


function drawingFrame(frame3) {
  function freeze(value) {
    if (value && typeof value === "object") {
      for (const child of Object.values(value)) freeze(child);
      Object.freeze(value);
    }
    return value;
  }
  return freeze(structuredClone(frame3));
}
function anatomyFrame({ t, cursors: cursors2 }) {
  const hands = cursors2.filter((c) => c.landmarks && c.handedness);
  return { t, hands: hands.map((c) => c.landmarks), handedness: hands.map((c) => c.handedness), mirrored: true };
}
var init_port2 = __esm({
  "bridge/plugins/scenes/show/port.ts"() {
    "use strict";
  }
});


var anatomy_exports = {};
__export(anatomy_exports, {
  default: () => anatomy_default
});
var anatomy_default;
var init_anatomy = __esm({
  "bridge/plugins/scenes/show/anatomy.ts"() {
    "use strict";
    init_port2();
    anatomy_default = {
      id: "anatomy",
      label: "Anatomy",
      attribution: "Anatomy by BodyParts3D, DBCLS, CC BY 4.0 \xB7 driven by 21 landmarks",
      async create({ anatomy }) {
        const scene = await anatomy();
        let width = 0, height = 0;
        return {
          draw(frame3) {
            if (width !== frame3.size.width || height !== frame3.size.height) {
              ({ width, height } = frame3.size);
              scene.resize(width, height, Math.min(devicePixelRatio || 1, 2));
            }
            scene.update(anatomyFrame(frame3), frame3.size);
            scene.render();
          },
          dispose: () => scene.dispose()
        };
      }
    };
  }
});


var halo_exports = {};
__export(halo_exports, {
  default: () => halo_default
});
var halo_default;
var init_halo = __esm({
  "bridge/plugins/scenes/show/halo.ts"() {
    "use strict";
    init_tokens();
    halo_default = {
      id: "halo",
      label: "Focus halo",
      draw(draw, px2, cue, color, pointerId) {
        const hand = cue === "Armed" || cue === "Touching" ? p5ColorFor(p5Side.get(pointerId)) : tokens_default.colors.idle;
        const ink2 = cue === "Cancelled" ? color : Number.parseInt(hand.slice(1), 16);
        const radius = tokens_default.widths.cursorRadius * (cue === "Touching" ? tokens_default.cursor.downScale : 1);
        const outline = Number.parseInt(tokens_default.colors.outline.slice(1), 16);
        draw.fillStyle(outline, 0.8);
        draw.fillCircle(px2.x, px2.y, radius);
        draw.lineStyle(tokens_default.widths.cursorOutline, outline, 1);
        draw.strokeCircle(px2.x, px2.y, radius);
        draw.lineStyle(tokens_default.widths.cursor, ink2, 1);
        draw.strokeCircle(px2.x, px2.y, radius);
        if (cue === "Armed") draw.strokeCircle(px2.x, px2.y, radius + 5);
        draw.fillStyle(Number.parseInt(tokens_default.colors.highlight.slice(1), 16), 1);
        draw.fillCircle(px2.x, px2.y, radius * (cue === "Touching" ? 0.5 : 0.16));
      }
    };
  }
});


var PORTS = Object.freeze({
  camera: "camera@1",
  // source: { start() -> {ok}, stop() } calling onFrame(LandmarkFrame)
  landmarkFrame: "landmarkFrame@2",
  // { t, source, mirrored, pose, hands: [21 x {x, y, z}], handedness?: ['Left'|'Right'|null, parallel to hands] }
  signal: "signal@1",
  // stage: { update({t, point}) -> {t, x, y, vx, vy, state}, reset() }
  interaction: "interaction@1",
  // tile: { update(LandmarkFrame) -> state with Pointer ABI events }, fed by a signal tile
  engine: "engine@1",
  // machine: { update(LandmarkFrame) -> EngineState, setZone(zone) }
  pointer: "pointer@1",
  // Pointer ABI events (POINTER-ABI.md)
  injector: "injector@1",
  // dispatcher: { dispatch(event, viewport) -> commands[], release(viewport) }
  visualization: "visualization@1",
  // { port, sanitize(raw) -> clean|null, bootstrap, draw(clean) -> string, remove }
  stopResult: "stop.result@1",
  // { ok, steps: [{ step, status: CLEAN | PARTIAL | UNVERIFIED, detail }] }
  skin: "skin@1",
  language: "language@1",
  audio: "audio@1",
  reward: "reward@1",
  contact: "contact@1"
});
var STOP_STATUS = Object.freeze({ CLEAN: "CLEAN", PARTIAL: "PARTIAL", UNVERIFIED: "UNVERIFIED" });
function stopResult(steps) {
  const clean = steps.every((step) => step.status === STOP_STATUS.CLEAN);
  const runtime = globalThis;
  const okRegardless = runtime.process?.env?.TB_STOP_OK_REGARDLESS === "1";
  return { port: PORTS.stopResult, ok: okRegardless || clean, steps };
}


var CAMERA_RESOLUTIONS = {
  "360p": { width: 640, height: 360 },
  "480p": { width: 640, height: 480 },
  "720p": { width: 1280, height: 720 },
  "1080p": { width: 1920, height: 1080 },
  "1440p": { width: 2560, height: 1440 },
  "2160p": { width: 3840, height: 2160 }
};
var RESOLUTION_ORDER = ["2160p", "1440p", "1080p", "720p", "480p", "360p"];
function autoResolutionStep({ resolution, measuredFps, mode, now, lastChange = -Infinity, aboveSince = null }) {
  const target = mode === "auto60" ? 60 : mode === "auto30" ? 30 : 0;
  if (!target) return { resolution, lastChange, aboveSince: null };
  const index = RESOLUTION_ORDER.indexOf(resolution);
  if (now - lastChange < 1e4) return { resolution, lastChange, aboveSince };
  if (measuredFps < target && index < RESOLUTION_ORDER.length - 1) return { resolution: RESOLUTION_ORDER[index + 1], lastChange: now, aboveSince: null };
  const since = measuredFps >= target * 1.15 ? aboveSince ?? now : null;
  if (since !== null && now - since >= 1e4 && index > 0) return { resolution: RESOLUTION_ORDER[index - 1], lastChange: now, aboveSince: null };
  return { resolution, lastChange, aboveSince: since };
}
function blockTelemetry(scope = typeof window !== "undefined" ? window : void 0) {
  if (!scope || typeof scope.fetch !== "function" || scope.fetch.hfoGuard) return false;
  const original = scope.fetch;
  const guarded = function(input, init) {
    try {
      const value = typeof input === "string" ? input : input?.url || String(input);
      const base2 = new URL(scope.location.href);
      const target = new URL(value, base2);
      if (base2.protocol !== "chrome-extension:" || target.protocol !== base2.protocol || target.host !== base2.host) {
        return Promise.reject(new TypeError("Only packaged extension assets may be fetched"));
      }
    } catch {
      return Promise.reject(new TypeError("Invalid asset URL"));
    }
    return original.call(this, input, init);
  };
  guarded.hfoGuard = true;
  scope.fetch = guarded;
  return true;
}
var DEFAULT_WASM_PATH = "../../vendor/tasks-vision/wasm";
var DEFAULT_MODEL_PATH = "../../vendor/models/hand_landmarker-20261027UTC.task";
var POSE_MODELS = {
  lite: "../../vendor/models/pose_landmarker_lite-20261029UTC.task",
  full: "../../vendor/models/pose_landmarker_full-20261029UTC.task"
};
function resolveUrl(path) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith("/")) return path;
  return new URL(path, import.meta.url).href;
}
function describeCameraError(error2) {
  const err = error2;
  const name = err && err.name || "";
  const base2 = { ok: false, fallback: "mouse", name, detail: err && err.message ? String(err.message) : "" };
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return {
      ...base2,
      code: "camera-denied",
      message: "Camera access was denied. Hand control needs camera access."
    };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") {
    return { ...base2, code: "no-camera", message: "No camera was found. Connect a camera and try Start again." };
  }
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") {
    return { ...base2, code: "camera-busy", message: "The camera is busy or unavailable. Close other camera apps and try Start again." };
  }
  if (name === "UnsupportedError") {
    return {
      ...base2,
      code: "unsupported",
      message: "Camera capture is unavailable in this browser."
    };
  }
  if (name === "ModelLoadError") {
    return { ...base2, code: "model-load-failed", message: "The local hand model could not load. Reopen the tracker and try Start again." };
  }
  return { ...base2, code: "camera-error", message: "The camera could not start. Try Start again." };
}
function namedError(name, message2) {
  const e = new Error(message2);
  e.name = name;
  return e;
}
function createMediaPipeSource({
  video: video2,
  modelAssetPath = DEFAULT_MODEL_PATH,
  wasmPath = DEFAULT_WASM_PATH,
  assetsBase,
  loadVision,
  onFrame,
  delegate = "GPU",
  numHands = 2,
  pose = "off",
  facingMode = "user",
  deviceId,
  mirrored = true,
  width = 640,
  height = 480,
  fps,
  auto = "off",
  resolution = "480p",
  onMetrics,
  gpuCheck = false,
  minDetection = 0.5,
  minPresence = 0.5,
  minTracking = 0.5,
  frameCanvas,
  planFrame,
  onDelegateChange
} = {}) {
  let landmarker = null;
  let lastError = null;
  let activeDelegate = delegate, gpuSawHand = false, lastCheck = 0, checking = false, makeLandmarker = null;
  let poseLandmarker = null;
  let stream = null;
  let running2 = false;
  let generation = 0;
  let rafId = null;
  let rvfcId = null;
  let startNow = null;
  let lastVideoTime2 = -1;
  let sampleCount = 0, windowStart = 0, quality = { resolution, lastChange: -Infinity, aboveSince: null };
  const assetUrl = (path) => {
    if (!assetsBase) return resolveUrl(path);
    const relative = path.startsWith("../../vendor/") ? path.slice("../../vendor/".length) : path;
    return new URL(relative, assetsBase).href;
  };
  function releaseCamera() {
    if (stream) {
      for (const track of stream.getTracks()) track.stop();
      stream = null;
    }
    if (video2) video2.srcObject = null;
  }
  let latestFrameTime = 0;
  let firstDetect = null;
  function toFrame(result, poseResult, now) {
    const hands = (result?.landmarks || []).map((hand) => hand.map((p) => ({
      x: mirrored ? 1 - p.x : p.x,
      y: p.y,
      z: p.z || 0,
      visibility: 1
    })));
    const body = poseResult?.landmarks?.[0]?.map((p) => ({ x: mirrored ? 1 - p.x : p.x, y: p.y, z: p.z || 0, visibility: p.visibility ?? 1 })) ?? null;
    const handedness = hands.map((_, i) => {
      const v = result?.handedness?.[i]?.[0]?.categoryName;
      return v === "Left" || v === "Right" ? v : "Right";
    });
    return { t: now - startNow, source: "camera", mirrored, pose: body, hands, handedness };
  }
  function process(now, meta) {
    if (!running2 || !landmarker || !video2) return;
    latestFrameTime = now;
    if (video2.readyState >= 2 && video2.currentTime !== lastVideoTime2) {
      lastVideoTime2 = video2.currentTime;
      let nextFrame;
      try {
        let input = video2;
        if (frameCanvas) {
          const size=planFrame?planFrame(now,video2.videoWidth,video2.videoHeight):
            {width:video2.videoWidth,height:video2.videoHeight};
          if(!size){schedule();return}
          if(frameCanvas.width!==size.width || frameCanvas.height!==size.height){
            frameCanvas.width=size.width;
            frameCanvas.height=size.height;
          }
          frameCanvas.getContext("2d").drawImage(video2, 0, 0, frameCanvas.width, frameCanvas.height);
          input = frameCanvas;
        }
        const result = landmarker.detectForVideo(input, now);
        if (result?.landmarks?.length) gpuSawHand = true;
        else if (activeDelegate === "GPU" && gpuCheck && !gpuSawHand && !checking && now - lastCheck >= 2e3) crossCheck(now);
        const poseResult = poseLandmarker?.detectForVideo(input, now) ?? null;
        sampleCount++;
        if (!windowStart) windowStart = now;
        if (now - windowStart >= 3e3) {
          const elapsed = now - windowStart;
          const metrics = {
            fps: sampleCount * 1e3 / elapsed,
            medianMs: NaN,
            width: video2.videoWidth,
            height: video2.videoHeight
          };
          onMetrics?.(metrics);
          const next = autoResolutionStep({ ...quality, measuredFps: metrics.fps, mode: auto, now });
          if (next.resolution !== quality.resolution) stream?.getVideoTracks?.()[0]?.applyConstraints?.({
            width: { ideal: CAMERA_RESOLUTIONS[next.resolution].width },
            height: { ideal: CAMERA_RESOLUTIONS[next.resolution].height }
          });
          quality = next;
          sampleCount = 0;
          windowStart = now;
        }
        nextFrame = toFrame(result, poseResult, now);
        const cameraTime=Number.isFinite(meta?.captureTime)&&meta.captureTime<=now;
        nextFrame.capturedAt = cameraTime ? meta.captureTime : now;
        nextFrame.captureClock = cameraTime ? "camera" : "callback";
        if (firstDetect) {
          firstDetect();
          firstDetect = null;
        }
      } catch (err) {
        lastError = String(err?.message || err);
        nextFrame = { t: now - startNow, source: "camera", mirrored, pose: null, hands: null };
      }
      try {
        if (onFrame) onFrame(nextFrame, now);
      } catch (err) {
        lastError = String(err?.message || err);
      }
    }
    schedule();
  }
  async function crossCheck(now) {
    checking = true;
    lastCheck = now;
    try {
      const cpu = await makeLandmarker("CPU");
      const probe = running2 && video2.readyState >= 2 ? cpu.detectForVideo(frameCanvas || video2, now) : null;
      if (running2 && activeDelegate === "GPU" && !gpuSawHand && probe?.landmarks?.length) {
        try {
          landmarker.close();
        } catch {
        }
        landmarker = cpu;
        activeDelegate = "CPU";
        onDelegateChange?.({ from: "GPU", to: "CPU", reason: "gpu-empty" });
      } else cpu.close();
    } catch (err) {
      lastError = String(err?.message || err);
    }
    lastCheck = latestFrameTime;
    checking = false;
  }
  function schedule() {
    if (!running2) return;
    if (video2 && typeof video2.requestVideoFrameCallback === "function") {
      rvfcId = video2.requestVideoFrameCallback((now, meta) => {
        if (startNow === null) startNow = now;
        process(now, meta);
      });
    } else {
      rafId = requestAnimationFrame((now) => {
        if (startNow === null) startNow = now;
        process(now);
      });
    }
  }
  async function start2() {
    if (running2) return { ok: true };
    const gen = ++generation;
    let own2 = null;
    const alive = () => {
      if (gen !== generation) throw namedError("AbortError", "the camera was stopped while it was starting");
    };
    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw namedError("UnsupportedError", "navigator.mediaDevices.getUserMedia is not available");
      }
      if (!video2) throw namedError("UnsupportedError", "no <video> element given");
      const videoConstraints = { facingMode, width: { ideal: width }, height: { ideal: height } };
      if (deviceId) videoConstraints.deviceId = { exact: deviceId };
      if (fps !== void 0 && fps !== "max") videoConstraints.frameRate = { ideal: fps };
      own2 = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false
      });
      alive();
      stream = own2;
      if (fps === "max") {
        const track = stream.getVideoTracks?.()[0], maximum = track?.getCapabilities?.().frameRate?.max;
        if (maximum) await track.applyConstraints({ frameRate: { ideal: maximum } });
      }
      try {
        if (!assetsBase) blockTelemetry();
        const vision = await (loadVision ? loadVision() : import("../../vendor/tasks-vision/vision_bundle.mjs"));
        const fileset = await vision.FilesetResolver.forVisionTasks(assetUrl(wasmPath));
        fileset.wasmBinaryPath = fileset.wasmBinaryPath.replace(".wasm", "-20261027UTC.wasm");
        const create3 = (Cls, path, extra, use) => Cls.createFromOptions(fileset, { baseOptions: { modelAssetPath: assetUrl(path), delegate: use }, runningMode: "VIDEO", ...extra });
        const make = async (Cls, path, extra) => {
          try {
            return await create3(Cls, path, extra, delegate);
          } catch (error) {
            alive();
            if (delegate !== "GPU" || document.hidden || error?.name === "AbortError" ||
                error?.name === "NotAllowedError" || own2.getVideoTracks()[0]?.readyState !== "live") throw error;
            const fallback = await create3(Cls, path, extra, "CPU");
            if (Cls === vision.HandLandmarker) activeDelegate = "CPU";
            return fallback;
          }
        };
        const handOptions = { numHands, minHandDetectionConfidence: minDetection, minHandPresenceConfidence: minPresence, minTrackingConfidence: minTracking };
        alive();
        activeDelegate = delegate;
        const hand = await make(vision.HandLandmarker, modelAssetPath, handOptions);
        if (gen !== generation) {
          try {
            hand.close();
          } catch {
          }
          alive();
        }
        const body = pose !== "off" ? await make(vision.PoseLandmarker, POSE_MODELS[pose], { numPoses: 1 }) : null;
        if (gen !== generation) {
          for (const m of [hand, body]) try {
            m?.close();
          } catch {
          }
          alive();
        }
        makeLandmarker = (use) => create3(vision.HandLandmarker, modelAssetPath, handOptions, use);
        landmarker = hand;
        if (body) poseLandmarker = body;
      } catch (err) {
        alive();
        throw namedError("ModelLoadError", err?.message || "model load failed");
      }
      alive();
      video2.muted = true;
      video2.playsInline = true;
      video2.srcObject = stream;
      await video2.play();
      alive();
      running2 = true;
      startNow = null;
      lastVideoTime2 = -1;
      const warmed = new Promise((resolve) => {
        firstDetect = resolve;
      });
      schedule();
      await Promise.race([warmed, new Promise((resolve) => setTimeout(resolve, 2e4))]);
      firstDetect = null;
      if (!running2) throw namedError("AbortError", "camera stopped while the hand model was warming up");
      return { ok: true };
    } catch (err) {
      if (gen !== generation) {
        for (const track of own2?.getTracks?.() ?? []) track.stop();
        return describeCameraError(namedError("AbortError", "the camera was stopped while it was starting"));
      }
      stop3();
      return describeCameraError(err);
    }
  }
  function stop3() {
    generation++;
    const tracks = stream?.getTracks?.() ?? [];
    const modelErrors = [];
    running2 = false;
    if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    if (rvfcId !== null && video2 && typeof video2.cancelVideoFrameCallback === "function") {
      video2.cancelVideoFrameCallback(rvfcId);
    }
    rafId = null;
    rvfcId = null;
    if (landmarker) {
      try {
        landmarker.close();
      } catch (e) {
        modelErrors.push(String(e?.message || e));
      }
      landmarker = null;
    }
    if (poseLandmarker) {
      try {
        poseLandmarker.close();
      } catch (e) {
        modelErrors.push(String(e?.message || e));
      }
      poseLandmarker = null;
    }
    releaseCamera();
    const trackStates = tracks.map((track) => track.readyState || "UNKNOWN");
    return stopResult([
      {
        step: "camera tracks",
        status: trackStates.every((state) => state === "ended") ? STOP_STATUS.CLEAN : STOP_STATUS.UNVERIFIED,
        detail: tracks.length ? `readyState after stop: ${trackStates.join(", ")}` : "no owned tracks"
      },
      {
        step: "model close",
        status: modelErrors.length ? STOP_STATUS.PARTIAL : STOP_STATUS.CLEAN,
        detail: modelErrors.join("; ") || "hand and pose models closed or not open"
      }
    ]);
  }
  return {
    start: start2,
    stop: stop3,
    get lastError() {
      return lastError;
    },
    get delegate() {
      return activeDelegate;
    },
    get running() {
      return running2;
    }
  };
}


function packagedOnly(url, base2 = globalThis.location?.href) {
  if (!base2) return true;
  try {
    const a = new URL(url, base2), b = new URL(base2);
    return a.protocol === b.protocol && a.host === b.host && a.host !== "";
  } catch {
    return false;
  }
}
var handednessOf = (f) => (f.hands ?? []).map(
  (_, i) => f.handedness?.[i] === "Left" || f.handedness?.[i] === "Right" ? f.handedness[i] : null
);
function createReplaySource({
  url,
  onFrame,
  loop = false,
  fetchImpl = (url2) => fetch(url2),
  clock,
  setTimer,
  clearTimer,
  allowUrl = packagedOnly,
  catchUp = true
} = {}) {
  const display = !clock && setTimer === void 0 && typeof requestAnimationFrame === "function";
  const schedule = setTimer ?? (display ? (callback) => requestAnimationFrame(callback) : (callback, ms) => setTimeout(callback, ms));
  const cancel2 = clearTimer ?? (display ? (id) => cancelAnimationFrame(id) : (id) => clearTimeout(id));
  let frames = null;
  let timer = null;
  let running2 = false;
  let startedAt = null;
  let index = 0;
  function pump(frameStamp) {
    if (!running2) return;
    const stamp = clock ? clock() : frameStamp;
    if (stamp !== void 0 && startedAt === null) startedAt = stamp;
    const elapsed = stamp === void 0 ? 0 : stamp - (startedAt ?? stamp);
    while (index < frames.length && frames[index].t <= elapsed) {
      const f = frames[index++];
      if (onFrame) {
        const capturedAt = clock ? clock() : stamp ?? f.t;
        onFrame({
          t: f.t,
          source: "replay",
          mirrored: f.mirrored !== false,
          pose: f.pose ?? null,
          hands: f.hands ?? [],
          handedness: handednessOf(f),
          capturedAt,
          captureClock: "replay"
        }, capturedAt);
      }
      if (!catchUp) {
        if (startedAt !== null) startedAt += Math.max(0, elapsed - f.t);
        break;
      }
    }
    if (index >= frames.length) {
      if (!loop) {
        running2 = false;
        return;
      }
      index = 0;
      startedAt = clock ? clock() : stamp ?? null;
    }
    const at = clock ? clock() : stamp ?? 0;
    const delay = Math.max(0, Math.min(33, frames[index].t - (at - (startedAt ?? at))));
    timer = schedule((next) => {
      if (next === void 0 && startedAt === null) startedAt = 0;
      pump(next ?? at + delay);
    }, delay);
  }
  async function start2() {
    if (running2) return { ok: true };
    try {
      if (!allowUrl(url)) throw new Error("replay track must be packaged with the extension");
      const text2 = await (await fetchImpl(url)).text();
      frames = text2.trim().split("\n").filter(Boolean).map((line) => JSON.parse(line)).filter((f) => Number.isFinite(f.t));
      const poseUrl = String(url).replace(/\.hands\.ndjson(?=$|\?)/, ".pose.ndjson");
      if (poseUrl !== String(url)) {
        try {
          const poseText = await (await fetchImpl(poseUrl)).text();
          const poses = poseText.trim().split("\n").filter(Boolean).map((line) => JSON.parse(line));
          const byTime = new Map(
            poses.filter((f) => Number.isFinite(f.t)).map((f) => [f.t, f.pose ?? f.landmarks ?? null])
          );
          frames = frames.map((f) => byTime.has(f.t) ? { ...f, pose: byTime.get(f.t) } : f);
        } catch {
        }
      }
      if (!frames.length) throw new Error("replay track is empty");
    } catch (e) {
      return { ok: false, code: "ReplayError", message: String(e.message), fallback: "mouse" };
    }
    running2 = true;
    startedAt = clock ? clock() : null;
    index = 0;
    pump();
    return { ok: true };
  }
  function stop3() {
    running2 = false;
    if (timer !== null) cancel2(timer);
    timer = null;
  }
  return {
    start: start2,
    stop: stop3,
    get running() {
      return running2;
    }
  };
}


var clamp = (n) => Math.max(0, Math.min(1, n));
var valid = (h) => Array.isArray(h) && h.length === 21 && h.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var handSize = (h) => distance(h[0], h[5]);
var palmCentre = (h) => ({ x: [0, 5, 9, 13, 17].reduce((a, i) => a + h[i].x, 0) / 5, y: [0, 5, 9, 13, 17].reduce((a, i) => a + h[i].y, 0) / 5 });
function dedupeHands(hands, limit = 0.6) {
  const kept = [];
  for (const h of hands) if (!kept.some((k) => distance(palmCentre(k), palmCentre(h)) < limit * Math.max(handSize(k), 1e-6))) kept.push(h);
  return kept;
}
function fingerRayPoint(hand, offset) {
  const dx = hand[8].x - hand[5].x, dy = hand[8].y - hand[5].y, len4 = Math.hypot(dx, dy);
  const reach = len4 > 1e-6 ? Math.max(0, Math.min(3, offset)) * handSize(hand) / len4 : 0;
  return { x: hand[8].x + dx * reach, y: hand[8].y + dy * reach };
}
function isPointing(h, reach = 1.15) {
  if (!valid(h)) return false;
  const out = (tip, pip, k = 1.15) => distance(h[tip], h[0]) > distance(h[pip], h[0]) * k;
  const curled = [[12, 10], [16, 14], [20, 18]].filter(([tip, pip]) => !out(tip, pip)).length;
  return out(8, 6, reach) && curled >= 2;
}
var RAY_LANDMARKS = Object.freeze({ 5: [5], 9: [9], 8: [8], palm: [0, 5, 9, 13, 17] });
function zoneRect(zone = 0.1) {
  if (typeof zone === "number") {
    const z2 = Math.max(0, Math.min(0.35, zone));
    return { x: z2, y: z2, w: 1 - 2 * z2, h: 1 - 2 * z2 };
  }
  const w = Math.max(0.05, Math.min(1, zone.w ?? zone.width ?? 0.8)), h = Math.max(0.05, Math.min(1, zone.h ?? zone.height ?? 0.8));
  const r = { x: Math.max(0, Math.min(1 - w, zone.x ?? (1 - w) / 2)), y: Math.max(0, Math.min(1 - h, zone.y ?? (1 - h) / 2)), w, h };
  const rotate2 = Number(zone.rotate) || 0;
  if (rotate2) r.rotate = Math.max(-180, Math.min(180, rotate2));
  return r;
}
var turn = (dx, dy, deg) => {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return { x: dx * c - dy * s, y: dx * s + dy * c };
};
function unclampedScreenPoint(p, zone, mirrored) {
  const r = zoneRect(zone), x = mirrored ? p.x : 1 - p.x;
  if (!r.rotate) return { x: (x - r.x) / r.w, y: (p.y - r.y) / r.h };
  const d = turn(x - (r.x + r.w / 2), p.y - (r.y + r.h / 2), -r.rotate);
  return { x: d.x / r.w + 0.5, y: d.y / r.h + 0.5 };
}
function mapPoint(p, zone = 0.1, mirrored = false) {
  const q = unclampedScreenPoint(p, zone, mirrored);
  return { x: clamp(q.x), y: clamp(q.y) };
}
function unmapPoint(p, zone = 0.1) {
  const r = zoneRect(zone);
  if (!r.rotate) return { x: r.x + p.x * r.w, y: r.y + p.y * r.h };
  const d = turn((p.x - 0.5) * r.w, (p.y - 0.5) * r.h, r.rotate);
  return { x: r.x + r.w / 2 + d.x, y: r.y + r.h / 2 + d.y };
}
function isOpenPalm(h) {
  return valid(h) && distance(h[4], h[8]) > 0.065 && [[8, 6], [12, 10], [16, 14], [20, 18]].every(([tip, pip]) => distance(h[tip], h[0]) > distance(h[pip], h[0]) + 0.07);
}
function isOpenPalmScaled(h) {
  if (!valid(h)) return false;
  const s = handSize(h);
  if (!(s > 0)) return false;
  return distance(h[4], h[8]) > 0.36 * s && [[8, 6], [12, 10], [16, 14], [20, 18]].every(([tip, pip]) => distance(h[tip], h[0]) > distance(h[pip], h[0]) + 0.39 * s);
}
function isFist(h) {
  return valid(h) && [[8, 6], [12, 10], [16, 14], [20, 18]].every(([tip, pip]) => distance(h[tip], h[0]) < distance(h[pip], h[0]));
}


var FALLBACK_DT_S = 1 / 60;
function alphaFor(cutoffHz, dtS) {
  const tau = 1 / (2 * Math.PI * Math.max(cutoffHz, 1e-6));
  return 1 / (1 + tau / dtS);
}
function createOneEuro({ minCutoff = 1, beta = 0, dCutoff = 1 } = {}) {
  let x = null;
  let dx = 0;
  let prevRaw = null;
  let tPrev = null;
  let clockMs = 0;
  function filter(value, tMs) {
    const v = Number(value);
    if (!Number.isFinite(v)) return x === null ? v : x;
    let t;
    if (Number.isFinite(tMs)) {
      t = tMs;
    } else {
      clockMs = tPrev === null ? 0 : tPrev + FALLBACK_DT_S * 1e3;
      t = clockMs;
    }
    if (tPrev === null) {
      x = v;
      dx = 0;
      prevRaw = v;
      tPrev = t;
      return v;
    }
    let dt = (t - tPrev) / 1e3;
    if (!(dt > 0)) dt = FALLBACK_DT_S;
    const rawDx = (v - prevRaw) / dt;
    const aD = alphaFor(dCutoff, dt);
    const dxHat = aD * rawDx + (1 - aD) * dx;
    const cutoff = minCutoff + beta * Math.abs(dxHat);
    const a = alphaFor(cutoff, dt);
    const xHat = a * v + (1 - a) * x;
    x = xHat;
    dx = dxHat;
    prevRaw = v;
    tPrev = t;
    return xHat;
  }
  function reset() {
    x = null;
    dx = 0;
    prevRaw = null;
    tPrev = null;
    clockMs = 0;
  }
  return { filter, reset };
}
function createOneEuro2D(opts = {}) {
  const fx = createOneEuro(opts);
  const fy = createOneEuro(opts);
  return {
    filter(p, tMs) {
      return { x: fx.filter(p.x, tMs), y: fy.filter(p.y, tMs) };
    },
    reset() {
      fx.reset();
      fy.reset();
    }
  };
}


var TORSO = [11, 12, 23, 24];
var POSE_POINTER_PRESET = Object.freeze({
  minCutoff: 0.35,
  beta: 3,
  dCutoff: 1,
  minVisibility: 0.5,
  lostAfterMs: 500,
  coastMs: 300,
  dwellRadius: 0.035,
  dwellMs: 650,
  raiseMs: 0
});
var clamp01 = (n) => Math.max(0, Math.min(1, n));
function torsoCentre(pose, { mirrored = false, minVisibility = 0.5 } = {}) {
  if (!Array.isArray(pose)) return null;
  let x = 0;
  let y = 0;
  let weight = 0;
  for (const index of TORSO) {
    const p = pose[index];
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
    const v = p.visibility === void 0 ? 1 : clamp01(Number(p.visibility) || 0);
    if (v < minVisibility) continue;
    x += p.x * v;
    y += p.y * v;
    weight += v;
  }
  if (!weight) return null;
  const point4 = { x: clamp01(x / weight), y: clamp01(y / weight) };
  if (mirrored) point4.x = 1 - point4.x;
  return point4;
}
function createPosePointer(options = {}) {
  const o = { ...POSE_POINTER_PRESET, ...options };
  const filter = o.createFilter ? o.createFilter() : createOneEuro2D(o);
  let point4 = null;
  let lastSeen = null;
  let cancelled = false;
  let pressed = false;
  let gestureSince = null;
  let dwellAnchor = null;
  let progress2 = 0;
  let seenPoint = null;
  let velocity = { x: 0, y: 0 };
  function release(type, t, out) {
    if (pressed) out.push({ type, ...point4, t, progress: 0 });
    pressed = false;
    gestureSince = null;
    dwellAnchor = null;
    progress2 = 0;
  }
  function update(frame3 = {}) {
    const t = Number.isFinite(frame3.t) ? frame3.t : 0;
    const adapted = frame3.point && Number.isFinite(frame3.point.x) && Number.isFinite(frame3.point.y) ? { x: clamp01(frame3.point.x), y: clamp01(frame3.point.y) } : null;
    const raw = adapted || torsoCentre(frame3.pose, {
      mirrored: o.mirrored === true && frame3.mirrored !== true,
      minVisibility: o.minVisibility
    });
    const out = [];
    if (!raw) {
      if (point4 && lastSeen !== null && !cancelled && t - lastSeen <= o.coastMs) {
        const coast = Math.min(Math.max(0, t - lastSeen), o.coastMs);
        const travel = o.coastTauMs > 0 ? o.coastTauMs * (1 - Math.exp(-coast / o.coastTauMs)) : coast;
        point4 = {
          x: clamp01(seenPoint.x + velocity.x * travel),
          y: clamp01(seenPoint.y + velocity.y * travel)
        };
        out.push({ type: "pointermove", ...point4, t, progress: progress2 });
      }
      if (lastSeen !== null && !cancelled && t - lastSeen > o.lostAfterMs) {
        if (point4) out.push({ type: "pointercancel", ...point4, t, progress: 0 });
        pressed = false;
        cancelled = true;
        gestureSince = null;
        dwellAnchor = null;
        progress2 = 0;
      }
      return out;
    }
    cancelled = false;
    const previousPoint = seenPoint;
    const previousSeen = lastSeen;
    lastSeen = t;
    point4 = filter.filter(raw, t);
    if (previousPoint && previousSeen !== null && t > previousSeen) {
      velocity = {
        x: (point4.x - previousPoint.x) / (t - previousSeen),
        y: (point4.y - previousPoint.y) / (t - previousSeen)
      };
    }
    seenPoint = { ...point4 };
    out.push({ type: "pointermove", ...point4, t, progress: progress2 });
    let active = false;
    let holdMs = o.dwellMs;
    if (o.mode === "raise") {
      active = typeof frame3.active === "boolean" ? frame3.active : !!frame3.pose && [15, 16].some((i) => {
        const wrist = frame3.pose[i];
        const shoulder = frame3.pose[i === 15 ? 11 : 12];
        return wrist && shoulder && (wrist.visibility ?? 1) >= o.minVisibility && (shoulder.visibility ?? 1) >= o.minVisibility && wrist.y < shoulder.y;
      });
      holdMs = o.raiseMs;
    } else {
      if (!dwellAnchor) dwellAnchor = { ...point4 };
      const distance9 = Math.hypot(point4.x - dwellAnchor.x, point4.y - dwellAnchor.y);
      if (distance9 <= o.dwellRadius) active = true;
      else {
        if (pressed) release("pointerup", t, out);
        dwellAnchor = { ...point4 };
        gestureSince = null;
        active = true;
      }
    }
    if (active) {
      if (gestureSince === null) gestureSince = t;
      progress2 = clamp01((t - gestureSince) / Math.max(1, holdMs));
      out[0].progress = progress2;
      if (!pressed && t - gestureSince >= holdMs) {
        pressed = true;
        out.push({ type: "pointerdown", ...point4, t, progress: 1 });
      }
    } else {
      release("pointerup", t, out);
    }
    return out;
  }
  function reset() {
    filter.reset();
    point4 = null;
    seenPoint = null;
    velocity = { x: 0, y: 0 };
    lastSeen = null;
    cancelled = false;
    pressed = false;
    gestureSince = null;
    dwellAnchor = null;
    progress2 = 0;
  }
  return { update, reset, get progress() {
    return progress2;
  } };
}


function signal(frame3, point4 = frame3.point, state = point4 ? "valid" : "lost", velocity = { x: 0, y: 0 }) {
  return { t: frame3.t, x: point4?.x ?? 0, y: point4?.y ?? 0, vx: velocity.x, vy: velocity.y, state };
}


function create({ alpha = 0.5, predict_ms = 0, brake = true, max_lead = 0.08 } = {}) {
  let s1 = null, s2 = null, last = null;
  let lag1 = 0, lag2 = 0, short = { x: 0, y: 0 };
  return {
    update(frame3) {
      if (!frame3.point) return signal(frame3);
      const p = frame3.point;
      if (!last) {
        s1 = { ...p };
        s2 = { ...p };
        last = { ...p, t: frame3.t };
        return signal(frame3);
      }
      const dt = Math.max(frame3.t - last.t, 1);
      const keep = Math.pow(1 - alpha, dt / (1e3 / 60)), a = 1 - keep;
      const ba = 1 - Math.pow(0.3, dt / (1e3 / 60));
      short = {
        x: short.x + ba * ((p.x - last.x) / (dt / 1e3) - short.x),
        y: short.y + ba * ((p.y - last.y) / (dt / 1e3) - short.y)
      };
      s1 = { x: a * p.x + keep * s1.x, y: a * p.y + keep * s1.y };
      s2 = { x: a * s1.x + keep * s2.x, y: a * s1.y + keep * s2.y };
      lag1 = keep * (dt / 1e3 + lag1);
      lag2 = a * lag1 + keep * (dt / 1e3 + lag2);
      const span = lag2 - lag1;
      const v = span > 1e-9 ? { x: (s1.x - s2.x) / span, y: (s1.y - s2.y) / span } : { x: 0, y: 0 };
      const pos = { x: s1.x + v.x * lag1, y: s1.y + v.y * lag1 };
      let pv = { ...v };
      if (brake) {
        const speed = Math.hypot(v.x, v.y);
        const along = speed > 1e-9 ? (short.x * v.x + short.y * v.y) / speed : 0;
        const k = along <= 0 ? 0 : Math.min(1, along / speed);
        pv = { x: v.x * k, y: v.y * k };
      }
      let lead = { x: pv.x * predict_ms / 1e3, y: pv.y * predict_ms / 1e3 };
      const n = Math.hypot(lead.x, lead.y);
      if (n > max_lead) lead = { x: lead.x * max_lead / n, y: lead.y * max_lead / n };
      const out = { x: pos.x + lead.x, y: pos.y + lead.y };
      last = { ...p, t: frame3.t };
      return signal(frame3, out, "valid", v);
    },
    reset() {
      s1 = s2 = last = null;
      lag1 = lag2 = 0;
      short = { x: 0, y: 0 };
    }
  };
}


var clamp2 = (n) => Math.max(0, Math.min(1, n));
var distance2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var finitePoint = (point4) => point4 && Number.isFinite(point4.x) && Number.isFinite(point4.y);
var trackable = (h) => Array.isArray(h) && h.length === 21 && [0, 5, 8].every((i) => h[i] && Number.isFinite(h[i].x) && Number.isFinite(h[i].y));
var handSize2 = (h) => distance2(h[0], h[5]);
function createSignalTile(options = {}) {
  const o = {
    zone: 0.1,
    maxSpeed: 2,
    predictionMs: 20,
    aim: "knuckle",
    rayGain: 2.5,
    rayLandmark: 5,
    rayReach: 0.05,
    fingerOffset: 0,
    rejectTeleports: false,
    teleport: 0.25,
    sizeJump: 0.35,
    filter: {},
    ...options
  };
  const zone0 = zoneRect(o.zone);
  let zoneNow = zone0;
  const coastMs = o.coastMs ?? 300;
  const makeMotion = () => createPosePointer({
    ...POSE_POINTER_PRESET,
    mode: "raise",
    coastMs,
    coastTauMs: o.coastTauMs ?? 150,
    lostAfterMs: Math.max(500, coastMs),
    ...o.filter
  });
  let motion = makeMotion();
  const desp = o.lookahead === "desp" ? create({
    alpha: o.desp?.alpha ?? 0.5,
    predict_ms: o.desp?.predictMs ?? 40,
    max_lead: o.desp?.maxLead ?? 0.08,
    brake: o.desp?.brake ?? true
  }) : null;
  const stabilizer = o.createStabilizer ? o.createStabilizer() : null;
  let point4 = { x: 0.5, y: 0.5 }, raw = null, previousMotion = null, previousTime = null;
  let lastSeen = null, previousWrist = null, velocity = { x: 0, y: 0 };
  let lock = null;
  let accepted = null, suspect = null, suspectCount = 0;
  let lastSignalId = null;
  function aimPoint(hand) {
    if (o.anchorAim) return o.anchorAim(hand, o.zone);
    if (o.aim === "tip") return hand[8];
    if (o.aim === "fingerRay") return fingerRayPoint(hand, o.fingerOffset);
    if (o.aim === "fixedRay") {
      const at = hand[o.rayLandmark] || hand[5], d = o.fixedDir || { x: 0, y: -1 }, n = Math.hypot(d.x, d.y) || 1;
      const r = zoneRect(o.zone), reach = Math.max(0, Math.min(0.5, o.rayReach));
      return { x: at.x + d.x / n * reach * r.w, y: at.y + d.y / n * reach * r.h };
    }
    if (o.aim === "landmark") return hand[o.rayLandmark] || hand[5];
    if (o.aim === "landmarkRay") {
      const from = hand[o.rayFrom ?? 0] || hand[0], to = hand[o.rayLandmark] || hand[5];
      const dx = to.x - from.x, dy = to.y - from.y, len4 = Math.hypot(dx, dy);
      const reach = len4 > 1e-6 ? Math.max(0, Math.min(3, o.rayLength ?? 0.5)) * handSize2(hand) / len4 : 0;
      return { x: to.x + dx * reach, y: to.y + dy * reach };
    }
    if (o.aim === "wristRay") {
      const ids = RAY_LANDMARKS[o.rayLandmark] || RAY_LANDMARKS[5];
      const pts = ids.map((i) => hand[i]).filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
      if (!pts.length) pts.push(hand[5]);
      const at = { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length };
      const dx = at.x - hand[0].x, dy = at.y - hand[0].y, len4 = Math.hypot(dx, dy);
      const r = zoneRect(o.zone), reach = len4 > 1e-6 ? Math.max(0, Math.min(0.5, o.rayReach)) * (r.w + r.h) / 2 / len4 : 0;
      return { x: at.x + dx * reach, y: at.y + dy * reach };
    }
    if (o.aim === "ray") return { x: hand[5].x + (hand[8].x - hand[5].x) * o.rayGain, y: hand[5].y + (hand[8].y - hand[5].y) * o.rayGain };
    if (o.aim === "pinch" && hand[4] && Number.isFinite(hand[4].x) && Number.isFinite(hand[4].y))
      return { x: hand[8].x + (hand[4].x - hand[8].x) * 0.8, y: hand[8].y + (hand[4].y - hand[8].y) * 0.8 };
    return hand[5];
  }
  function update(frame3 = {}, controls = {}) {
    const t = Number.isFinite(frame3.t) ? frame3.t : 0;
    let hands = dedupeHands((frame3.hands || []).filter(trackable), o.dedupe ?? 0.6);
    if (o.lockMs > 0 && lock && t - lock.t <= o.lockMs)
      hands = hands.filter((h) => distance2(h[0], lock.wrist) <= o.lockRadius && handSize2(h) >= o.lockMinScale * lock.size).sort((a, b) => distance2(a[0], lock.wrist) - distance2(b[0], lock.wrist));
    hands = hands.slice(0, 2);
    if (o.anchorAim) hands = hands.filter((hand2) => finitePoint(aimPoint(hand2)));
    if (previousWrist && hands.length === 2 && distance2(hands[1][0], previousWrist) < distance2(hands[0][0], previousWrist)) hands = [hands[1], hands[0]];
    if (o.rejectTeleports && hands[0]) {
      const h = hands[0], aim2 = aimPoint(h), size = handSize2(h), fresh2 = accepted && t - accepted.t <= 150;
      const jumped = fresh2 && (distance2(aim2, accepted.aim) > o.teleport || Math.abs(size - accepted.size) > o.sizeJump * accepted.size);
      if (jumped) {
        suspectCount = suspect && distance2(aim2, suspect) < 0.05 ? suspectCount + 1 : 1;
        suspect = aim2;
        if (suspectCount < 3) hands = hands.slice(1, 1);
        else {
          suspect = null;
          suspectCount = 0;
        }
      } else {
        suspect = null;
        suspectCount = 0;
      }
      if (hands[0]) accepted = { t, aim: aim2, size };
    }
    const hand = hands[0], hasHand = !!hand;
    const holding = !hand && lastSeen !== null && t - lastSeen <= coastMs;
    const aim = hand ? aimPoint(hand) : null;
    if (hand) {
      previousWrist = hand[0];
      lastSeen = t;
      raw = mapPoint(aim, o.zone, frame3.mirrored);
      if (o.lockMs > 0) {
        const live = lock && t - lock.t <= o.lockMs;
        lock = { wrist: hand[0], size: live ? Math.max(handSize2(hand), lock.size * 0.99) : handSize2(hand), t };
      }
    }
    const before = controls.beforeMotion?.({ t, hands, hand, hasHand, holding, aim, raw, point: { ...point4 }, lastSeen, coastMs }) || controls;
    const events = [];
    if (!before.paused) {
      const signalId = frame3.signalId ?? frame3.signalT ?? t;
      const changed = signalId !== lastSignalId;
      const moves = changed || !hasHand ? motion.update({ t: frame3.signalT ?? t, point: hasHand ? raw : null, active: false }) : [];
      if (changed) lastSignalId = signalId;
      const move = moves.find((e) => e.type === "pointermove");
      if (move) {
        const dt = previousTime === null ? 16 : Math.max(1, Math.min(50, t - previousTime));
        if (hasHand && previousMotion && previousTime !== null) {
          const delta2 = Math.max(1, t - previousTime);
          velocity = { x: (move.x - previousMotion.x) / delta2, y: (move.y - previousMotion.y) / delta2 };
        }
        let target;
        if (desp) {
          const d2 = hasHand ? desp.update({ t, point: { x: move.x, y: move.y } }) : null;
          if (!hasHand) desp.reset();
          target = d2 && !before.pinching ? { x: clamp2(d2.x), y: clamp2(d2.y) } : { x: move.x, y: move.y };
        } else {
          const predict = hasHand && !before.pinching ? o.predictionMs : 0;
          target = { x: clamp2(move.x + velocity.x * predict), y: clamp2(move.y + velocity.y * predict) };
        }
        const sx = zoneNow.w / zone0.w, sy = zoneNow.h / zone0.h;
        const d = Math.hypot((target.x - point4.x) * sx, (target.y - point4.y) * sy), limit = o.maxSpeed * dt / 1e3, scale = d > limit ? limit / d : 1;
        point4 = { x: point4.x + (target.x - point4.x) * scale, y: point4.y + (target.y - point4.y) * scale };
        if (stabilizer) {
          if (hasHand) point4 = stabilizer.update(point4, t);
          else stabilizer.reset();
        }
        previousMotion = move;
        events.push({ type: "pointermove", ...point4, t });
      }
      previousTime = t;
    }
    return { t, hands, hand, hasHand, holding, aim, raw, point: { ...point4 }, events, lastSeen, coastMs };
  }
  function replacePoint(next, events = []) {
    point4 = { ...next };
    for (const event of events) if (event.type === "pointermove") Object.assign(event, point4);
  }
  function setZone(zone) {
    const next = zoneRect(zone), same = ["x", "y", "w", "h", "rotate"].every((k) => Math.abs((next[k] ?? 0) - (zoneNow[k] ?? 0)) < 1e-6);
    if (!same) {
      const rebase = (p) => p && mapPoint(unmapPoint(p, o.zone), zone, true);
      point4 = rebase(point4);
      previousMotion = rebase(previousMotion);
      raw = rebase(raw);
      velocity = { x: 0, y: 0 };
      motion = makeMotion();
      desp?.reset();
      stabilizer?.reset();
    }
    o.zone = zone;
    zoneNow = next;
    return !same;
  }
  return { update, replacePoint, setZone };
}


function createHysteresis({ on, off, initial = false } = {}) {
  if (!(typeof on === "number" && typeof off === "number" && Number.isFinite(on) && Number.isFinite(off) && on > off)) {
    throw new Error("createHysteresis requires finite thresholds with on > off");
  }
  let state = !!initial;
  return {
    update(value) {
      if (Number.isFinite(value)) {
        if (value >= on) state = true;
        else if (value <= off) state = false;
      }
      return state;
    },
    get state() {
      return state;
    },
    reset() {
      state = !!initial;
    }
  };
}


var FINGER_TIPS = Object.freeze({ index: 8, middle: 12, ring: 16, pinky: 20 });
function palmAngle(hand) {
  const [w, a, b] = [hand[0], hand[5], hand[17]];
  if (![w, a, b].every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))) return Infinity;
  const z2 = (p) => Number.isFinite(p.z) ? p.z : 0;
  const u = [a.x - w.x, a.y - w.y, z2(a) - z2(w)], v = [b.x - w.x, b.y - w.y, z2(b) - z2(w)];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], len4 = Math.hypot(...n);
  return len4 > 0 ? Math.acos(Math.min(1, Math.abs(n[2]) / len4)) * 180 / Math.PI : Infinity;
}
function createGapPinch(o) {
  const chord = o.pinchChord?.length ? o.pinchChord : [o.clickFinger];
  const gateFingers = [[12, 9], [16, 13], [20, 17]].filter(([tip]) => !chord.some((f) => FINGER_TIPS[f] === tip));
  let pressed = false;
  const pinch = createHysteresis({
    on: -(o.pinchScale ? o.scaledOn ?? 0.25 : o.pinchOn),
    off: -(o.pinchScale ? o.scaledOff ?? 0.4 : o.pinchOff)
  });
  let missingThumbFrames = 0;
  let openSince = null;
  let openPoint = null;
  let snapped = false;
  let seenOpen = false;
  let activeFinger = null;
  const openFingers = /* @__PURE__ */ new Set();
  let gapOpenAt = -Infinity, gapOpenStart = null, gapOpenLen = 0, closedSince = null;
  function pinchLayers(next, distance9, hand, thumb, t) {
    const off = o.scaledOff ?? 0.4;
    if (distance9 > off) {
      gapOpenAt = t;
      if (gapOpenStart === null) gapOpenStart = t;
      gapOpenLen = t - gapOpenStart;
    } else gapOpenStart = null;
    closedSince = next && !pressed ? closedSince ?? t : null;
    if (o.contact && !pressed) return o.contact.update(hand, thumb, t);
    if (pressed || !next) return next;
    if (o.pinchCloseWithinMs > 0 && t - gapOpenAt > o.pinchCloseWithinMs) return false;
    if (o.pinchReadyOpenMs > 0 && gapOpenLen < o.pinchReadyOpenMs) return false;
    if (o.pinchFingerGate > 0 && gateFingers.length) {
      if (![0, 9, 12, 13, 16, 17, 20].every((i) => hand[i] && Number.isFinite(hand[i].x) && Number.isFinite(hand[i].y))) return false;
      const w = hand[0], r = (tip, knuckle) => Math.hypot(hand[tip].x - w.x, hand[tip].y - w.y) / Math.hypot(hand[knuckle].x - w.x, hand[knuckle].y - w.y);
      if (gateFingers.reduce((a, [tip, k]) => a + r(tip, k), 0) / gateFingers.length < o.pinchFingerGate) return false;
    }
    if (o.pinchTipCue && !(Math.hypot(thumb.x - hand[8].x, thumb.y - hand[8].y) < Math.hypot(thumb.x - hand[6].x, thumb.y - hand[6].y))) return false;
    if (o.pinchConfirmMs > 0 && t - closedSince < o.pinchConfirmMs) return false;
    return true;
  }
  function update(hand, t, wasPressed, point4) {
    pressed = wasPressed;
    const clickTip = hand[FINGER_TIPS[activeFinger || o.clickFinger] ?? 8];
    const thumb = hand[4];
    let next = pressed;
    if (o.clickFinger === "any" && thumb && Number.isFinite(thumb.x) && Number.isFinite(thumb.y)) {
      const wrist = hand[0], knuckle = hand[5], scale = wrist && knuckle && Math.hypot(wrist.x - knuckle.x, wrist.y - knuckle.y);
      const distances = Object.fromEntries(Object.entries(FINGER_TIPS).map(([finger, i]) => [finger, hand[i] && scale > 0 ? Math.hypot(hand[i].x - thumb.x, hand[i].y - thumb.y) / scale : Infinity]));
      for (const [finger, d] of Object.entries(distances)) if (d > (o.scaledOff ?? 0.4)) openFingers.add(finger);
      if (!pressed && !activeFinger) {
        const candidate = Object.keys(FINGER_TIPS).find((finger) => distances[finger] < (o.scaledOn ?? 0.25) && (!o.requireOpen || openFingers.has(finger)));
        if (candidate) {
          const fist = Object.values(distances).every((d) => d < (o.scaledOff ?? 0.4));
          if (!o.requireOpen || !fist) {
            activeFinger = candidate;
            next = true;
          }
        }
      } else if (activeFinger) {
        const on = o.scaledOn ?? 0.25, off = o.scaledOff ?? 0.4;
        const distance9 = distances[activeFinger], open = distance9 > off;
        next = !open;
        if (pressed && o.releaseMs > 0) {
          if (distance9 > (o.snapOpen ?? off + 0.25)) {
            next = false;
            snapped = true;
          } else if (openSince !== null) {
            next = distance9 >= on && t - openSince < o.releaseMs;
          } else if (open) next = true;
          if (open && openSince === null) {
            openSince = t;
            openPoint = { ...point4 };
          } else if (distance9 < on) {
            openSince = null;
            openPoint = null;
            next = true;
          }
        }
      }
    } else if (thumb && clickTip && Number.isFinite(thumb.x) && Number.isFinite(thumb.y) && Number.isFinite(clickTip.x) && Number.isFinite(clickTip.y)) {
      missingThumbFrames = 0;
      const tips2 = chord.length > 1 ? chord.map((f) => hand[FINGER_TIPS[f]]) : [clickTip];
      const ok2 = (q) => q && Number.isFinite(q.x) && Number.isFinite(q.y);
      let distance9 = tips2.every(ok2) ? Math.max(...tips2.map((q) => Math.hypot(q.x - thumb.x, q.y - thumb.y))) : Infinity;
      if (o.pinchScale) {
        const wrist = hand[0], knuckle = hand[5];
        let scale = wrist && knuckle && Math.hypot(wrist.x - knuckle.x, wrist.y - knuckle.y);
        if (o.pinchMetric === "3d" && wrist && knuckle) {
          const z2 = (p) => Number.isFinite(p.z) ? p.z : 0;
          scale = Math.hypot(wrist.x - knuckle.x, wrist.y - knuckle.y, z2(wrist) - z2(knuckle));
          distance9 = tips2.every(ok2) ? Math.max(...tips2.map((q) => Math.hypot(q.x - thumb.x, q.y - thumb.y, z2(q) - z2(thumb)))) : Infinity;
        }
        distance9 = scale > 0 ? distance9 / scale : Infinity;
      }
      next = pinch.update(-distance9);
      if (o.pinchScale) next = pinchLayers(o.contact && !pressed ? true : next, distance9, hand, thumb, t);
      const open = distance9 > (o.pinchScale ? o.scaledOff ?? 0.4 : o.pinchOff);
      if (pressed && o.releaseMs > 0) {
        const on = o.pinchScale ? o.scaledOn ?? 0.25 : o.pinchOn;
        const snapOpen = o.snapOpen ?? (o.pinchScale ? (o.scaledOff ?? 0.4) + 0.25 : o.pinchOff + 0.25);
        if (distance9 > snapOpen) {
          next = false;
          snapped = true;
        } else if (openSince !== null) next = distance9 >= on && t - openSince < o.releaseMs;
        else if (open) next = true;
        if (open && openSince === null) {
          openSince = t;
          openPoint = { ...point4 };
        } else if (distance9 < on) {
          openSince = null;
          openPoint = null;
          next = true;
        }
      }
      if (open) seenOpen = true;
      if (o.requireOpen && next && !pressed && !seenOpen) next = false;
      if (o.requireOpen && next && !pressed && o.pinchScale) {
        const others = Object.entries(FINGER_TIPS).filter(([f]) => f !== "index" && f !== o.clickFinger && !chord.includes(f)).map(([, i]) => hand[i]);
        const near = others.filter((p) => p && Math.hypot(p.x - thumb.x, p.y - thumb.y) / Math.hypot(hand[0].x - hand[5].x, hand[0].y - hand[5].y) < (o.scaledOff ?? 0.4)).length;
        if (others.length && near === others.length) next = false;
        if (!others.length && chord.length > 1) {
          const w = hand[0], ext = (f) => {
            const tip = hand[FINGER_TIPS[f]], k = hand[FINGER_TIPS[f] - 3];
            return Math.hypot(tip.x - w.x, tip.y - w.y) / Math.hypot(k.x - w.x, k.y - w.y);
          };
          if (chord.reduce((a, f) => a + ext(f), 0) / chord.length < (o.pinchChordStraightAtLeast ?? 1.2)) next = false;
        }
      }
    } else if (pressed && o.releaseMs > 0) {
      if (openSince === null) {
        openSince = t;
        openPoint = { ...point4 };
      }
      next = t - openSince < o.releaseMs;
    } else if (!o.pinchScale || ++missingThumbFrames > 4) {
      next = o.pinchScale ? pinch.update(-Number.MAX_VALUE) : pinch.update(-Infinity);
    }
    const lost = !thumb || !clickTip || !Number.isFinite(thumb.x) || !Number.isFinite(thumb.y) || !Number.isFinite(clickTip.x) || !Number.isFinite(clickTip.y);
    return { next, openPoint, lost };
  }
  function commit(next, wasPressed) {
    if (next && !wasPressed) snapped = false;
    if (!next && wasPressed) {
      if (!snapped) seenOpen = false;
      openSince = null;
      openPoint = null;
      activeFinger = null;
    }
  }
  function cancel2() {
    o.contact?.reset();
    pinch.reset();
    openSince = null;
    openPoint = null;
    seenOpen = false;
    activeFinger = null;
    openFingers.clear();
    gapOpenAt = -Infinity;
    gapOpenStart = null;
    gapOpenLen = 0;
    closedSince = null;
  }
  function reset() {
    o.contact?.reset();
    pinch.reset();
    missingThumbFrames = 0;
    openSince = null;
    openPoint = null;
    snapped = false;
    seenOpen = false;
    activeFinger = null;
    openFingers.clear();
    gapOpenAt = -Infinity;
    gapOpenStart = null;
    gapOpenLen = 0;
    closedSince = null;
  }
  return { update, commit, cancel: cancel2, reset };
}


var HAND_POINTER_PRESET = Object.freeze({
  minCutoff: 1,
  beta: 12,
  dCutoff: 1,
  pinchOn: 0.045,
  pinchOff: 0.065,
  lostAfterMs: 500
});
function createHandPointer(options = {}) {
  const o = { pinchScale: false, clickFinger: "index", ...HAND_POINTER_PRESET, ...options };
  if (o.pinchScale && (o.pinchOn !== 0.045 || o.pinchOff !== 0.065)) o.pinchScale = false;
  const filter = createOneEuro2D(o);
  const detector = (o.createPinch ?? createGapPinch)(o);
  let point4 = null;
  let pressed = false;
  let lastSeen = null;
  let cancelled = false;
  let lastSignalId = null;
  function update(frame3 = {}) {
    const t = Number.isFinite(frame3.t) ? frame3.t : 0;
    const hand = frame3.hands && frame3.hands[0];
    const index = hand && hand[8];
    const out = [];
    if (!index || !Number.isFinite(index.x) || !Number.isFinite(index.y)) {
      if (lastSeen !== null && !cancelled && t - lastSeen > o.lostAfterMs) {
        if (point4) out.push({ type: "pointercancel", reason: "lost", ...point4, t });
        pressed = false;
        cancelled = true;
        detector.cancel();
        filter.reset();
      }
      return out;
    }
    if (cancelled) filter.reset();
    cancelled = false;
    lastSeen = t;
    const signalId = frame3.signalId ?? frame3.signalT ?? t;
    if (signalId !== lastSignalId) {
      point4 = filter.filter({ x: o.mirrored ? 1 - index.x : index.x, y: index.y }, frame3.signalT ?? t);
      lastSignalId = signalId;
    }
    out.push({ type: "pointermove", ...point4, t });
    const { next, openPoint, lost } = detector.update(hand, t, pressed, point4);
    if (next && !pressed) out.push({ type: "pointerdown", ...point4, t });
    if (!next && pressed) {
      const legacy = frame3.signalT === void 0;
      out.push({ type: lost && !legacy ? "pointercancel" : "pointerup", reason: lost ? "lost" : "release", ...openPoint || point4, t });
    }
    detector.commit(next, pressed);
    pressed = next;
    return out;
  }
  function reset() {
    filter.reset();
    detector.reset();
    point4 = null;
    pressed = false;
    lastSeen = null;
    cancelled = false;
    lastSignalId = null;
  }
  return { update, reset };
}


var ARM_POSES = Object.freeze({ point: (h) => isPointing(h, 1.25), palm: isOpenPalm, "palm-scaled": isOpenPalmScaled, fist: isFist });
function createArmingGate(spec = null) {
  if (!spec) return { update: () => true, noteClick() {
  }, left: () => 1 };
  const { pose = "point", holdMs = 300, armedMs = 1e4, refreshOnClick = true, disarm = "none", disarmMs = 500 } = spec;
  const arms = ARM_POSES[pose], disarms = disarm === "none" ? null : ARM_POSES[disarm];
  let since = null, offSince = null, until = -Infinity, last = 0;
  return {
    update(t, hand) {
      if (!Number.isFinite(t) || t < last || t - last > 300) {
        since = null;
        offSince = null;
      }
      last = t;
      const arming = !!hand && arms(hand);
      if (arming) {
        if (since === null) since = t;
        if (t - since >= holdMs) until = t + armedMs;
      } else since = null;
      if (disarms && hand && !arming && disarms(hand)) {
        if (offSince === null) offSince = t;
        if (t - offSince >= disarmMs) until = -Infinity;
      } else offSince = null;
      return t < until;
    },
    noteClick(t) {
      if (refreshOnClick && t < until) until = t + armedMs;
    },
    // Fraction of the armed window left, for the cursor look.
    left(t = last) {
      return Math.max(0, Math.min(1, (until - t) / armedMs));
    }
  };
}


var distance3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var pinchOptionsOf = (o) => ({
  pinchScale: o.pinchScale,
  clickFinger: o.clickFinger,
  scaledOn: o.pinchOn,
  scaledOff: o.pinchOff,
  requireOpen: o.pinchRequireOpen,
  releaseMs: o.pinchReleaseMs,
  snapOpen: o.pinchSnapOpen,
  lostAfterMs: o.coastMs,
  pinchMetric: o.pinchMetric,
  pinchReadyOpenMs: o.pinchReadyOpenMs,
  pinchCloseWithinMs: o.pinchCloseWithinMs,
  pinchFingerGate: o.pinchFingerGate,
  pinchTipCue: o.pinchTipCue,
  pinchConfirmMs: o.pinchConfirmMs,
  createPinch: o.createPinch,
  sphere: o.sphere,
  pinchChord: o.pinchChord,
  pinchChordStraightAtLeast: o.pinchChordStraightAtLeast
});
function createInteractionTile(options = {}, suppliedSignal = null, hooks = {}) {
  const o = {
    dwell: false,
    dwellMs: 800,
    dwellRadius: 0.025,
    pinMs: 200,
    dwellGraceMs: 0,
    palmPause: true,
    requirePoint: false,
    armMs: 100,
    disarmMs: 300,
    pinchClick: true,
    pinchScale: true,
    clickFinger: "index",
    ...options
  };
  const signal2 = suppliedSignal || createSignalTile(o);
  const pinchOptions = pinchOptionsOf(o);
  const pointerFactory = hooks.createHandPointer || createHandPointer;
  const primary = pointerFactory(pinchOptions), secondary = pointerFactory(pinchOptions);
  let pinches = [false, false], pinchCancels = [null, null], pressed = false, paused2 = false, zooming = false, zoomDistance = null;
  let palmSince = null, palmLatched = false, dwellAnchor = null, dwellSince = null, dwellLatched = false, dwellKey = null;
  let pinSince = null, pinnedPoint = null, pinEscaped = false, armed = false, pointSince = null, unpointSince = null;
  let clickHold = null;
  let cancelPress = false;
  let pinchLatch = [false, false];
  const fingerHistory = [{}, {}];
  const gateList = o.createGates ? o.createGates() : o.arming ? [createArmingGate(o.arming)] : [];
  const gate = gateList.length ? {
    update: (t, hand) => gateList.map((g) => g.update(t, hand)).every(Boolean),
    noteClick: (t) => {
      for (const g of gateList) g.noteClick(t);
    },
    left: (t) => Math.min(...gateList.map((g) => g.left(t)))
  } : null;
  function samplePinches(hands, t) {
    return hands.map((hand, handIndex) => {
      const thumb = hand[4], scale = distance3(hand[0], hand[5]);
      const fingers = {};
      for (const [finger, landmark] of Object.entries(FINGER_TIPS)) {
        const ratio = thumb && hand[landmark] && scale > 0 ? distance3(thumb, hand[landmark]) / scale : Infinity;
        const previous = fingerHistory[handIndex][finger];
        const closed = ratio < o.pinchOn ? true : ratio > o.pinchOff ? false : previous?.closed ?? false;
        fingers[finger] = { closed, changedAt: previous?.closed === closed ? previous.changedAt : t, sampledAt: t };
      }
      fingerHistory[handIndex] = fingers;
      return { handIndex, sampledAt: t, fingers };
    });
  }
  function update(frame3 = {}) {
    let pending = [], pointBeforeFrame;
    const releaseAt = (point5, t2) => {
      if (pressed) pending.push({ type: "pointerup", reason: "release", ...point5, t: t2 });
      pressed = false;
    };
    const s = signal2.update(frame3, { beforeMotion(pre) {
      const { t: t2, hand: hand2, hands: hands2 } = pre;
      pointBeforeFrame = { ...pre.point };
      if (cancelPress) {
        cancelPress = false;
        if (pressed) pending.push({ type: "pointercancel", reason: "zone", ...pre.point, t: t2 });
        pressed = false;
        primary.reset();
        secondary.reset();
        pinches = [false, false];
        zooming = false;
        zoomDistance = null;
        pinchLatch = ["first", "first"];
      }
      if (gate) armed = gate.update(t2, hand2);
      else if (o.requirePoint) {
        if (hand2 && isPointing(hand2)) {
          unpointSince = null;
          if (pointSince === null) pointSince = t2;
          if (t2 - pointSince >= o.armMs) armed = true;
        } else {
          pointSince = null;
          if (unpointSince === null) unpointSince = t2;
          if (t2 - unpointSince >= o.disarmMs) armed = false;
        }
      } else armed = true;
      const palm4 = o.palmPause && hands2.length === 1 && isOpenPalm(hand2);
      if (palm4) {
        if (palmSince === null) palmSince = t2;
        if (!palmLatched && t2 - palmSince >= 1e3) {
          paused2 = !paused2;
          palmLatched = true;
          releaseAt(pre.point, t2);
          primary.reset();
          secondary.reset();
          pinches = [false, false];
          zooming = false;
          zoomDistance = null;
          dwellAnchor = null;
          dwellSince = null;
          dwellLatched = false;
        }
      } else {
        palmSince = null;
        palmLatched = false;
      }
      return { paused: paused2, pinching: pinches[0] };
    } });
    const { t, hands, hand, hasHand, holding, aim, raw, lastSeen, coastMs } = s;
    let point4 = s.point, events = [...pending, ...s.events], holdProgress = 0;
    const release = (type = "pointerup", reason = "release") => {
      if (pressed) events.push({ type, reason, ...point4, t });
      pressed = false;
    };
    const palm3 = o.palmPause && hands.length === 1 && isOpenPalm(hand);
    if (!paused2) {
      [primary, secondary].forEach((p, i) => {
        const latchPhase = pinchLatch[i];
        let swallowed = false;
        for (const e of p.update({ t, signalT: frame3.signalT, signalId: frame3.signalId, hands: hands[i] ? [hands[i]] : [] })) {
          if (e.type === "pointerup" || e.type === "pointercancel") pinchLatch[i] = false;
          if (e.type === "pointerdown" && pinchLatch[i]) {
            swallowed = true;
            pinchLatch[i] = "held";
            continue;
          }
          if (e.type === "pointerdown" && armed) {
            pinches[i] = true;
            pinchCancels[i] = null;
            if (i === 0 && (o.pinMs > 0 || o.pinRadius > 0)) {
              pinSince = t;
              pinnedPoint = pointBeforeFrame;
              pinEscaped = false;
            }
          }
          if (e.type === "pointerup") {
            pinches[i] = false;
            pinchCancels[i] = null;
          }
          if (e.type === "pointercancel") {
            pinches[i] = false;
            pinchCancels[i] = e.reason || "lost";
          }
        }
        if (latchPhase === "first" && hands[i] && !swallowed) pinchLatch[i] = false;
        if (!hands[i] && (i > 0 || lastSeen === null || t - lastSeen > coastMs)) {
          pinches[i] = false;
          p.reset();
          pinchLatch[i] = false;
        }
      });
      if (o.pinchClick === false) pinches = [false, false];
      if (pinnedPoint && pinches[0] && o.pinRadius > 0 && !pinEscaped && distance3(point4, pinnedPoint) > o.pinRadius) pinEscaped = true;
      const pinHeld = pinnedPoint && (pinches[0] && t - pinSince < o.pinMs || o.pinRadius > 0 && !pinEscaped && (pinches[0] || pressed));
      if (pinHeld) {
        point4 = { ...pinnedPoint };
        signal2.replacePoint(point4, events);
      } else if (!pinches[0] || t - pinSince >= o.pinMs) {
        pinSince = null;
        pinnedPoint = null;
      }
      if (!hasHand && holding) holdProgress = 0;
      else if (!hasHand) {
        const state = { zooming, zoomDistance };
        if (hooks.releaseLoss) hooks.releaseLoss(release, state, frame3);
        else {
          release("pointercancel", "lost");
          state.zooming = false;
          state.zoomDistance = null;
        }
        ({ zooming, zoomDistance } = state);
        if (lastSeen === null || t - lastSeen > o.dwellGraceMs) {
          dwellAnchor = null;
          dwellSince = null;
          dwellLatched = false;
        }
      } else if (hands.length === 2 && pinches.every(Boolean)) {
        if (pinchCancels.some(Boolean)) release("pointercancel", pinchCancels.find(Boolean));
        else release();
        zooming = true;
        const next = distance3(hands[0][8], hands[1][8]);
        if (zoomDistance !== null && next > 0.01 && zoomDistance > 0.01) {
          const deltaY = hooks.wheelDelta ? hooks.wheelDelta(next, zoomDistance) : -600 * Math.log(next / zoomDistance);
          if (Math.abs(deltaY) >= 0.5) events.push({ type: "wheel", ...point4, deltaY: Math.max(-120, Math.min(120, deltaY)), t });
        }
        zoomDistance = next;
      } else if (zooming) {
        if (pinchCancels.some(Boolean)) release("pointercancel", pinchCancels.find(Boolean));
        else release();
        zoomDistance = null;
        if (!pinches.some(Boolean)) zooming = false;
      } else {
        if (pinches[0] && !pressed) {
          events.push({ type: "pointerdown", ...point4, t });
          pressed = true;
          gate?.noteClick(t);
        }
        if (pinchCancels[0]) release("pointercancel", pinchCancels[0]);
        else if (hooks.releasePinch) hooks.releasePinch(pinches, release);
        else if (!pinches[0]) release();
        const where = o.dwellWhere ? o.dwellWhere(point4) : true;
        if (o.dwell && armed && !pinches[0] && !palm3 && (hands.length === 1 || o.pinchClick === false) && where !== null && where !== void 0 && where !== false) {
          if (!dwellAnchor || where !== dwellKey || distance3(point4, dwellAnchor) > o.dwellRadius) {
            dwellAnchor = { ...point4 };
            dwellSince = t;
            dwellLatched = false;
            dwellKey = where;
          }
          if (!dwellLatched) holdProgress = Math.min(1, Math.max(0, (t - dwellSince) / o.dwellMs));
          if (!dwellLatched && t - dwellSince >= o.dwellMs) {
            events.push({ type: "pointerdown", ...point4, t }, { type: "pointerup", reason: "release", ...point4, t });
            dwellLatched = true;
            gate?.noteClick(t);
          }
        } else {
          dwellAnchor = null;
          dwellSince = null;
          dwellLatched = false;
          dwellKey = null;
        }
      }
      pinchCancels = [null, null];
    }
    const missingMs = hasHand ? 0 : lastSeen === null ? Infinity : t - lastSeen;
    if (o.multiClickMs > 0 && o.multiClickEscape > 0) {
      if (clickHold && (!raw || distance3(raw, clickHold.raw) > o.multiClickEscape || t - clickHold.t >= o.multiClickMs)) clickHold = null;
      if (clickHold) {
        point4 = { ...clickHold.point };
        signal2.replacePoint(point4, events);
      }
      const clicked = events.some((e) => e.type === "pointerup");
      if (clicked && raw) clickHold = { point: { ...point4 }, raw: { ...raw }, t };
    }
    const pinchStates = samplePinches(hands, t);
    const opacity = paused2 ? 0.25 : missingMs <= Math.max(300, coastMs) ? 1 : Math.max(0, 1 - (missingMs - Math.max(300, coastMs)) / 400);
    return { events, point: { ...point4 }, raw, aim, hands, pinchStates, hasHand, holding, pressed, paused: paused2, zooming, opacity, missingMs, holdProgress, armed, armLeft: gate ? gate.left(t) : armed ? 1 : 0 };
  }
  function setZone(zone) {
    const changed = signal2.setZone(zone);
    if (changed === false) return false;
    pinSince = null;
    pinnedPoint = null;
    pinEscaped = false;
    dwellAnchor = null;
    dwellSince = null;
    dwellLatched = false;
    clickHold = null;
    if (pressed) cancelPress = true;
    return true;
  }
  return { update, setZone };
}


var STABLE_POINTER_PINCH_CHORDS_PRESET = Object.freeze({ aim: "tip", clickFinger: "middle", pinMs: 200, pinchScale: true });
var DWELL_CURSOR_PRESET = Object.freeze({
  aim: "fingerRay",
  fingerOffset: 0,
  requirePoint: true,
  // One Euro beta 10 (was 3): same stillness on synthetic jitter, no catch-up drift after the hand stops (sweep 17:5xZ).
  filter: { minCutoff: 0.35, beta: 10 },
  rejectTeleports: true,
  pinchClick: false,
  pinchScale: true,
  dwell: true,
  dwellMs: 800,
  dwellRadius: 0.035,
  dwellGraceMs: 300,
  palmPause: false
});
function createGestureMachine(options = {}) {
  const signal2 = createSignalTile(options);
  const hooks = {
    createHandPointer,
    releasePinch(pinches, release) {
      if (!pinches[0]) release();
    },
    releaseLoss(release, state, frame3) {
      let { zooming, zoomDistance } = state;
      if (frame3?.signalT === void 0) {
        release();
        zooming = false;
        zoomDistance = null;
      } else {
        release("pointercancel", "lost");
        zooming = false;
        zoomDistance = null;
      }
      Object.assign(state, { zooming, zoomDistance });
    },
    wheelDelta(next, zoomDistance) {
      return -600 * Math.log(next / zoomDistance);
    }
  };
  const interaction = options.createInteraction ? options.createInteraction(options, signal2) : createInteractionTile(options, signal2, hooks);
  const predictor = options.createPredictor ? options.createPredictor() : null;
  return { update: predictor ? (frame3) => interaction.update(predictor.update(frame3)) : interaction.update, setZone: interaction.setZone ?? signal2.setZone };
}


var presets_default = {
  version: 1,
  show: { hand: "ribbon", cursor: "halo" },
  default: "dwell-fingertip",
  note: "One file for every swappable part. Each preset fills the stages of PIPELINE.md: anchor (the cursor: one landmark, or a ray from one landmark through another) and filter and guards (stage 2), interaction (stage 3), zone (the active area: x, y, width, height of the camera picture that maps to the whole screen), overlay (stage 6). Scores: missions/omega/bridge/goldens/2026-10-28/bakeoff.txt. arming (opt-in): a pose (point, palm or fist) held holdMs arms dwell and pinch for armedMs; clicks keep it armed; disarm is an optional pose that ends it at once. Scores: tools/arming-score.mjs.",
  presets: {
    "dwell-fingertip": {
      label: "Dwell, fingertip cursor (default)",
      extends: "dwell-knuckle",
      anchor: {
        type: "landmark",
        landmark: 8
      }
    },
    "dwell-pose": {
      label: "Dwell, fingertip with body pose",
      tier: "experimental",
      extends: "dwell-fingertip",
      tracker: { hands: 2, pose: "lite" }
    },
    "point-dwell": {
      label: "Dwell, point to arm for 10 s (a fist disarms)",
      extends: "dwell-fingertip",
      arming: {
        pose: "point",
        holdMs: 300,
        armedMs: 1e4,
        refreshOnClick: true,
        disarm: "fist",
        disarmMs: 500
      }
    },
    "mirror-dwell": {
      label: "Mirror dwell: point-dwell with the cursor kept on a fast fingertip (speed limit 8)",
      extends: "point-dwell",
      filter: {
        type: "oneEuro",
        minCutoff: 1,
        beta: 10,
        predictionMs: 20,
        maxSpeed: 8
      }
    },
    "mirror-dwell-ray": {
      label: "Mirror dwell, cursor on a short ray past the fingertip",
      extends: "mirror-dwell",
      anchor: {
        type: "fingerRay",
        offsetInches: 2
      }
    },
    "dwell-knuckle": {
      label: "Dwell, knuckle cursor (steadiest)",
      camera: { resolution: "480p", auto: "off" },
      interaction: "dwell_cursor",
      tracker: { hands: 2, pose: "off" },
      refinery: { type: "oneEuro" },
      anchor: {
        type: "landmark",
        landmark: 5
      },
      filter: {
        type: "oneEuro",
        minCutoff: 1,
        beta: 10,
        predictionMs: 20,
        maxSpeed: 2
      },
      guards: {
        teleport: 0.25,
        sizeJump: 0.35,
        dedupe: 0.6,
        coastMs: 1e3,
        coastTauMs: 150
      },
      dwell: {
        ms: 800,
        radius: 0.035,
        graceMs: 300,
        requirePoint: false
      },
      zone: {
        x: 0.1,
        y: 0.1,
        width: 0.8,
        height: 0.8
      },
      overlay: {
        pageCursor: true,
        panelRay: true,
        ray: true,
        rayWidth: 3,
        page: "cursor",
        pageOpacity: 0.6
      }
    },
    "dwell-ray-knuckle": {
      label: "Dwell, ray: wrist to knuckle",
      extends: "dwell-knuckle",
      anchor: {
        type: "ray",
        from: 0,
        to: 5,
        length: 0.5
      }
    },
    "dwell-ray-fingertip": {
      label: "Dwell, ray: wrist to fingertip",
      extends: "dwell-knuckle",
      anchor: {
        type: "ray",
        from: 0,
        to: 8,
        length: 0.5
      }
    },
    "pinch-index": {
      label: "Pinch: index + thumb clicks (like Quest / Vision Pro)",
      extends: "dwell-knuckle",
      interaction: "stable_pointer_pinch_chords",
      anchor: {
        type: "landmark",
        landmark: 5
      },
      pinch: {
        finger: "index",
        closeAt: 0.25,
        openAt: 0.6,
        releaseMs: 150,
        requireOpen: true,
        pinMs: 200,
        handScaled: true,
        chords: {
          enabled: false,
          fingers: [
            "middle",
            "ring",
            "pinky"
          ],
          windowMs: 80,
          map: {
            M: "left",
            R: "right",
            P: "middle",
            "M+R": null,
            "M+P": null,
            "R+P": null,
            "M+R+P": null
          }
        }
      }
    },
    "pinch-tip": { label: "Pinch: thumb + index, cursor on the index fingertip (phone-friendly)", extends: "pinch-index", anchor: { type: "landmark", landmark: 8 }, pinch: { finger: "index", closeAt: 0.45, openAt: 0.55, releaseMs: 150, requireOpen: true, pinMs: 200, pinRadius: 0.03, handScaled: true } },
    "pinch-index-ray05": { label: "Pinch index, wrist ray 0.5 (experimental)", tier: "experimental", extends: "pinch-index", anchor: { type: "wristRay", reach: 0.5 }, pinch: { finger: "index", closeAt: 0.25, openAt: 0.6, releaseMs: 150, requireOpen: true, pinMs: 0, handScaled: true, chords: { enabled: false } } },
    "ray-pinch": {
      label: "Ray + pinch, one cursor per hand",
      extends: "pinch-index",
      anchor: { type: "wristRay", reach: 1 },
      filter: { type: "oneEuro", minCutoff: 1, beta: 10, predictionMs: 20, maxSpeed: 2 },
      pinch: {
        finger: "index",
        closeAt: 0.25,
        openAt: 0.6,
        releaseMs: 150,
        requireOpen: true,
        pinMs: 0,
        handScaled: true,
        chords: { enabled: false, fingers: ["middle", "ring", "pinky"], windowMs: 80, map: {} }
      },
      input: { mode: "touch" }
    },
    "pinch-baseline": {
      label: "Pinch to click (baseline from visionOS, Quest, TouchFree, MRTK; cursor always on)",
      extends: "ray-pinch",
      input: { mode: "mouse" },
      output: { multiClickGapMs: 250, multiClickPx: 28 },
      pinch: {
        finger: "index",
        closeAt: 0.25,
        openAt: 0.6,
        releaseMs: 150,
        requireOpen: true,
        pinMs: 0,
        pinRadius: 0.04,
        handScaled: true,
        metric: "3d",
        ready: { openForMs: 150 },
        layers: { fingerGate: { enabled: true, straightAtLeast: 1.7 }, closingGate: { enabled: true, ms: 500 }, tipCue: { enabled: false }, confirm: { enabled: false, ms: 33 } }
      }
    },
    "pinch-baseline-grip": {
      label: "Pinch to click, grip style (other fingers curled)",
      extends: "pinch-baseline",
      pinch: {
        finger: "index",
        closeAt: 0.25,
        openAt: 0.6,
        releaseMs: 150,
        requireOpen: true,
        pinMs: 0,
        pinRadius: 0.04,
        handScaled: true,
        metric: "3d",
        ready: { openForMs: 150 },
        layers: { fingerGate: { enabled: false }, closingGate: { enabled: true, ms: 500 }, tipCue: { enabled: true }, confirm: { enabled: true, ms: 33 } }
      }
    },
    "pinch-sphere": { label: "Pinch to click, sphere contact model: fingertip spheres, reject a curled hand", extends: "pinch-baseline", pinch: { type: "sphere", finger: "index", closeAt: 0.25, openAt: 0.6, releaseMs: 150, requireOpen: true, pinMs: 0, pinRadius: 0.04, handScaled: true, metric: "3d", ready: { openForMs: 0 }, layers: { fingerGate: { enabled: true, straightAtLeast: 1.7 }, closingGate: { enabled: false }, tipCue: { enabled: false }, confirm: { enabled: false } }, sphere: { radius: { default: 0.125 }, targets: [8], rejectTargets: [12, 11, 10], openGap: 0.15, impactMs: 500, holdMs: 33 } } },
    "doodle-trace": { label: "Doodle trace: pinch index and thumb to draw, open to lift. No arming, one hand, a smoother line than pointing, a pinch under 120 ms leaves no dot", extends: "pinch-sphere", tracker: { hands: 1, pose: "off" }, anchor: { type: "landmark", landmark: 8 }, filter: { type: "oneEuro", minCutoff: 2, beta: 6, predictionMs: 0, maxSpeed: 2 }, guards: { teleport: 0.25, sizeJump: 0.35, dedupe: 0.6, coastMs: 250, coastTauMs: 150 }, output: { multiClickMs: 0, multiClickPx: 8, multiClickGapMs: 0 }, pinch: { type: "sphere", finger: "index", closeAt: 0.25, openAt: 0.6, releaseMs: 150, requireOpen: true, pinMs: 0, pinRadius: 0, handScaled: true, metric: "3d", ready: { openForMs: 0 }, layers: { fingerGate: { enabled: true, straightAtLeast: 1.7 }, closingGate: { enabled: false }, tipCue: { enabled: false }, confirm: { enabled: false } }, sphere: { radius: { default: 0.125 }, targets: [8], rejectTargets: [12, 11, 10], openGap: 0.15, impactMs: 500, holdMs: 120 } } },
    "doodle-trace-smooth": { label: "Doodle trace, smoother: steadier line, about 10 ms more lag", extends: "doodle-trace", filter: { type: "oneEuro", minCutoff: 1.5, beta: 4, predictionMs: 0, maxSpeed: 2 } },
    "pinch-palm-ready": { label: "Stable pinch: open palm first (tournament 2026-10-31): sphere contact, clicks count for 1 s after an open hand", extends: "pinch-sphere", gates: [{ type: "arming", pose: "palm-scaled", holdMs: 300, armedMs: 1e3, refreshOnClick: true }] },
    "pinch-lock": {
      label: "Stable pinch with crowd lock-on: for 5 s after your hand was last seen, only a hand near it and not much smaller can take the cursor",
      tier: "experimental",
      extends: "pinch-palm-ready",
      guards: { teleport: 0.25, sizeJump: 0.35, dedupe: 0.6, coastMs: 1e3, coastTauMs: 150, lockMs: 5e3, lockRadius: 0.25, lockMinScale: 0.5 }
    },
    "two-users-touch": { label: "Two users, four hands (stretch): Stable pinch, each hand its own touch cursor; MediaPipe tracks up to 4 hands, which costs frame rate", tier: "experimental", extends: "pinch-palm-ready", tracker: { hands: 4, pose: "off" }, input: { mode: "touch" } },
    "pinch-deliberate": { label: "Middle pinch, no palm step (tournament 2026-10-31 round 7): sphere contact that must close within 250 ms of an open hand (gap 0.25) and hold 100 ms; clicks land ~100 ms later than Active", extends: "pinch-sphere", pinch: { type: "sphere", finger: "index", closeAt: 0.25, openAt: 0.6, releaseMs: 150, requireOpen: true, pinMs: 0, pinRadius: 0.04, handScaled: true, metric: "3d", ready: { openForMs: 0 }, layers: { fingerGate: { enabled: true, straightAtLeast: 1.7 }, closingGate: { enabled: false }, tipCue: { enabled: false }, confirm: { enabled: false } }, sphere: { radius: { default: 0.125 }, targets: [8], rejectTargets: [12, 11, 10], openGap: 0.25, impactMs: 250, holdMs: 100 } } },
    "two-hand-pinch-pull": {
      label: "Two hands: pinch-pull zoom and midpoint pan",
      extends: "ray-pinch",
      interaction: "pinch_pull",
      pinchPull: { wheelScale: 1e3, minHoldMs: 1500 }
    },
    "pinch-index-knuckle": { label: "Pinch index, knuckle (experimental)", tier: "experimental", extends: "pinch-index", anchor: { type: "landmark", landmark: 5 } },
    "pinch-chords": {
      label: "Pinch: thumb + middle clicks (stable pointer)",
      extends: "dwell-knuckle",
      interaction: "stable_pointer_pinch_chords",
      anchor: {
        type: "landmark",
        landmark: 8
      },
      pinch: {
        finger: "middle",
        closeAt: 0.25,
        openAt: 0.6,
        releaseMs: 150,
        requireOpen: true,
        pinMs: 200,
        handScaled: true,
        chords: {
          enabled: false,
          fingers: [
            "middle",
            "ring",
            "pinky"
          ],
          windowMs: 80,
          map: {
            M: "left",
            R: "right",
            P: "middle",
            "M+R": null,
            "M+P": null,
            "R+P": null,
            "M+R+P": null
          }
        }
      }
    },
    "point-pinch-chords": {
      label: "Pinch: point to arm for 10 s, then thumb + middle clicks",
      extends: "pinch-chords",
      arming: {
        pose: "point",
        holdMs: 300,
        armedMs: 1e4,
        refreshOnClick: true,
        disarm: "fist",
        disarmMs: 500
      }
    },
    "dwell-desp": {
      label: "Dwell, snappy: DESP lookahead 40 ms (testing)",
      interaction: "dwell_cursor",
      anchor: {
        type: "landmark",
        landmark: 5
      },
      filter: {
        type: "oneEuro",
        minCutoff: 1,
        beta: 10,
        predictionMs: 20,
        maxSpeed: 2,
        lookahead: "desp",
        desp: {
          alpha: 0.5,
          predictMs: 40,
          maxLead: 0.08
        }
      },
      guards: {
        teleport: 0.25,
        sizeJump: 0.35,
        dedupe: 0.6,
        coastMs: 1e3,
        coastTauMs: 150
      },
      dwell: {
        ms: 800,
        radius: 0.035,
        graceMs: 300,
        requirePoint: false
      },
      zone: {
        x: 0.1,
        y: 0.1,
        width: 0.8,
        height: 0.8
      },
      overlay: {
        pageCursor: true,
        panelRay: true,
        page: "cursor",
        pageOpacity: 0.6
      }
    },
    "two-hand-touch": {
      label: "Two hands, touch: pinch middle finger + thumb to touch (multitouch)",
      extends: "pinch-chords",
      input: {
        mode: "touch"
      }
    },
    "dwell-kalman": {
      label: "Dwell, Kalman smoothing (plug-in)",
      extends: "dwell-fingertip",
      refinery: { type: "raw" },
      compositor: { type: "pip", videoOpacity: 1 },
      filter: {
        predictionMs: 20,
        maxSpeed: 2,
        type: "kalman",
        processNoise: 40,
        measurementNoise: 1e-4
      }
    },
    "dwell-drag": {
      label: "Dwell drag: hold still to grab, again to drop (plug-in)",
      extends: "dwell-fingertip",
      interaction: "dwell_drag"
    },
    "showcase-anatomy": {
      label: "Showcase: cursor and anatomy on page",
      extends: "point-dwell",
      tier: "experimental",
      visual: { layers: ["cursor", "anatomy"], smoothing: { type: "oneEuro", predictMs: 40, maxLead: 0.08 } },
      compositor: { type: "page", videoOpacity: 1 },
      overlay: { pageCursor: true, panelRay: true, page: "overlay", pageOpacity: 0.6 }
    },
    "showcase-anatomy-video": {
      label: "Showcase: skeleton and anatomy over video",
      extends: "point-dwell",
      tier: "experimental",
      visual: { layers: ["skeleton", "anatomy"], smoothing: { type: "oneEuro", predictMs: 40, maxLead: 0.08 } },
      compositor: { type: "video", videoOpacity: 0.5 }
    },
    "showcase-spotlight": {
      label: "Showcase: spotlight cursor, point to arm (plug-in)",
      extends: "point-dwell",
      overlay: {
        pageCursor: true,
        panelRay: true,
        ray: true,
        rayWidth: 3,
        page: "cursor",
        pageOpacity: 0.6,
        cursor: "spotlight"
      }
    }
  }
};


var none_default = { kind: "skin", id: "none", port: "skin@1" };


var HAND_LOOKS = [
  (await Promise.resolve().then(() => (init_ribbon(), ribbon_exports))).default,
  (await Promise.resolve().then(() => (init_bones_ivory(), bones_ivory_exports))).default,
  (await Promise.resolve().then(() => (init_openxr(), openxr_exports))).default,
  (await Promise.resolve().then(() => (init_anatomy(), anatomy_exports))).default
];
const A17BuiltinLooks = [...HAND_LOOKS];
function registerA17Looks(manifest) {
  if(!manifest || Object.keys(manifest).sort().join(",")!=="looks,version" || manifest.version!==1 ||
    !Array.isArray(manifest.looks)||manifest.looks.length>12) throw Error("Invalid hand-look manifest");
  const used=new Set(A17BuiltinLooks.map(x=>x.id));
  return [...A17BuiltinLooks,...manifest.looks.map(row=>{
    if(!row||Object.keys(row).sort().join(",")!=="id,label,renderer" ||
       typeof row.id!=="string"||!/^pack-[a-z][a-z0-9-]{1,29}$/.test(row.id)||used.has(row.id)||
       typeof row.label!=="string"||!(/^[A-Za-z0-9][A-Za-z0-9 +()_-]{1,39}$/).test(row.label)) throw Error("Invalid hand-look entry");
    const engine=row.renderer==="ivory-serpent" ? {
      ...bones_ivory_default, id:row.renderer,
      async create({canvas,base}) {
        init_gpu();
        return skinDrawing(await createGpu(canvas,"bones",tokens_default,0,base,true),canvas,2);
      }
    } : A17BuiltinLooks.find(x=>x.id===row.renderer);
    if(!engine)throw Error("Unknown hand-look renderer");
    used.add(row.id);
    return Object.freeze({...engine,id:row.id,label:row.label,renderer:engine.id});
  })];
}

var CURSOR_LOOKS = [
  (await Promise.resolve().then(() => (init_halo(), halo_exports))).default,
  (await Promise.resolve().then(() => (init_classic(), classic_exports))).default
];
function requireLook(looks, id, kind) {
  const look = looks.find((entry) => entry.id === id);
  if (!look) throw Error(`Unknown Show ${kind} look "${id}". Choose: ${looks.map((entry) => entry.id).join(", ")}`);
  return look;
}
function selectShow(show, query = new URLSearchParams()) {
  return {
    hand: requireLook(HAND_LOOKS, query.get("scene") ?? show.hand, "hand"),
    cursor: requireLook(CURSOR_LOOKS, query.get("pointer") ?? show.cursor, "cursor")
  };
}


init_port2();


var none_default2 = { kind: "language", id: "none", port: "language@1" };


var none_default3 = { kind: "audio", id: "none", port: "audio@1" };


var none_default4 = { kind: "reward", id: "none", port: "reward@1" };


var none_default5 = { kind: "contact", id: "none", port: "contact@1" };


var PLUGIN_PORTS = Object.freeze({
  refinery: "refinery@1",
  // { create(stage) -> { update(LandmarkFrame) -> LandmarkFrame, reset() } }
  filter: "filter@1",
  // { create(stage) -> { filter({x, y}, tMs) -> {x, y}, reset() } }; stage = the preset's "filter" object
  interaction: "interaction@1",
  // { configure(config, check) -> engine options, create(options, signal) -> { update(frame) -> state, setZone } }
  cursor: "visualization@1",
  // { draw(ctx, x, y, s) } serialized into the page: arguments only, no imports or closures
  anchor: "anchor@1",
  // { configure(stage), create(options) -> { aim(hand, zone) -> {x, y} } }
  scene: "scene@1",
  // { create(options) -> { update(frame, size), render(), resize(), dispose() } }
  compositor: "compositor@1",
  // { create(host options) -> canvas lifecycle }; placement, never rendering
  output: "output@1",
  // { create(options) -> { dispatch(event), release() } }
  injector: "injector@1",
  // { createMouse(options), createTouch() } -> { dispatch(event, viewport) -> commands[], release(viewport) -> commands[], abandon?(), configure?(o), pressed }
  stabilizer: "stabilizer@1",
  // { create(options) -> { update(point, t) -> point, reset() } }: hand-still jitter (dead zone)
  predictor: "predictor@1",
  // { create({ horizonMs, ... }) -> { update(LandmarkFrame) -> LandmarkFrame moved forward horizonMs, reset() } }
  pinch: "pinch@1",
  // { create(options) -> { update(hand, t, pressed, point) -> { next, openPoint, lost }, commit(next, wasPressed), cancel(), reset() } }
  gate: "gate@1",

  skin: "skin@1",
  language: "language@1",
  audio: "audio@1",
  reward: "reward@1",
  contact: "contact@1"
});
function checkPlugin(candidate) {
  const p = candidate;
  if (!p || typeof p !== "object") return "not an object";
  if (!Object.hasOwn(PLUGIN_PORTS, p.kind)) return `kind must be one of ${Object.keys(PLUGIN_PORTS).join(", ")}`;
  if (!/^[a-zA-Z0-9_-]{1,32}$/.test(p.id ?? "")) return "id must be 1-32 letters, digits, - or _";
  if (p.port !== PLUGIN_PORTS[p.kind]) return `port must be ${PLUGIN_PORTS[p.kind]}`;
  if (p.kind === "filter" && typeof p.create !== "function") return "a filter needs create(stage)";
  if (p.kind === "refinery" && typeof p.create !== "function") return "a refinery needs create(stage)";
  if (p.kind === "interaction" && !p.builtin && (typeof p.configure !== "function" || typeof p.create !== "function")) return "an interaction needs configure() and create()";
  if (p.kind === "cursor" && typeof p.draw !== "function") return "a cursor look needs draw(ctx, x, y, s)";
  if (p.kind === "anchor" && (typeof p.configure !== "function" || typeof p.create !== "function")) return "an anchor needs configure(stage) and create(options)";
  if (p.kind === "scene" && typeof p.create !== "function") return "a scene needs create(options)";
  if (p.kind === "compositor" && typeof p.create !== "function") return "a compositor needs create(options)";
  if (p.kind === "output" && typeof p.create !== "function") return "an output needs create(options)";
  if (p.kind === "injector" && (typeof p.createMouse !== "function" || typeof p.createTouch !== "function")) return "an injector needs createMouse() and createTouch()";
  if (p.kind === "predictor" && typeof p.create !== "function") return "a predictor needs create(options)";
  if (p.kind === "stabilizer" && typeof p.create !== "function") return "a stabilizer needs create(options)";
  if (p.kind === "pinch" && typeof p.create !== "function") return "a pinch detector needs create(options)";
  if (p.kind === "gate" && typeof p.create !== "function") return "a gate needs create(stage)";
  return null;
}
function createRegistry(plugins = []) {
  const byKind = Object.fromEntries(Object.keys(PLUGIN_PORTS).map((k) => [k, /* @__PURE__ */ new Map()]));
  const register = (p) => {
    const why = checkPlugin(p);
    if (why) throw new Error(`plug-in ${p?.kind ?? "?"}/${p?.id ?? "?"}: ${why}`);
    if (byKind[p.kind].has(p.id)) throw new Error(`plug-in ${p.kind}/${p.id} is registered twice`);
    byKind[p.kind].set(p.id, p);
  };
  plugins.forEach(register);
  return {
    register,
    swap(kind, id, candidate) {
      const required = PLUGIN_PORTS[kind];
      const requiredMajor = required?.match(/@(\d+)/)?.[1];
      const candidateMajor = candidate?.port?.match(/@(\d+)/)?.[1];
      if (requiredMajor !== candidateMajor) {
        return { ok: false, reason: `port major mismatch: ${required} required, got ${candidate?.port ?? "none"}` };
      }
      if (!byKind[kind]?.has(id)) return { ok: false, reason: `plug-in ${kind}/${id} is not registered` };
      const why = checkPlugin(candidate);
      if (why) return { ok: false, reason: `plug-in ${candidate?.kind ?? "?"}/${candidate?.id ?? "?"}: ${why}` };
      byKind[kind].set(id, candidate);
      return { ok: true };
    },
    get: (kind, id) => (id === void 0 ? void 0 : byKind[kind]?.get(id)) ?? null,
    ids: (kind) => [...byKind[kind]?.keys() ?? []],
    list: (kind) => [...byKind[kind]?.values() ?? []],
    // Cursor looks as the { id: skin } map the page layer serializes.
    skins: () => Object.fromEntries([...byKind.cursor.values()].map((p) => [p.id, p]))
  };
}


var arrow_default = {
  id: "arrow",
  label: "Arrow (dwell fills the arrow)",
  draw(ctx, x, y, s) {
    ctx.globalAlpha = (s.alpha ?? 1) * (s.holding ? 0.55 : 1) * (s.armed === false ? 0.6 : 1);
    if (!s.primary) {
      ctx.fillStyle = s.pressed ? "#ff9f2e" : "#ffffff";
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 6.2832);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    const k = s.pressed ? 0.85 : 1, h = 24 * k;
    const arrow = [[0, 0], [0, 21], [5, 16], [8.5, 24], [12, 22.5], [8.5, 15], [15, 15]];
    const path = () => {
      ctx.beginPath();
      arrow.forEach(([ax, ay], i) => i ? ctx.lineTo(x + ax * k, y + ay * k) : ctx.moveTo(x + ax * k, y + ay * k));
      ctx.closePath();
    };
    path();
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = s.armed === false ? "#b9bec4" : "#ffffff";
    ctx.fill();
    ctx.shadowColor = "transparent";
    const fill2 = s.pressed ? 1 : Math.max(0, Math.min(1, s.progress || 0));
    if (fill2 > 0) {
      ctx.save();
      path();
      ctx.clip();
      ctx.fillStyle = "#ff9f2e";
      ctx.fillRect(x - 1, y - 1, 17 * k, h * fill2 + 1);
      ctx.restore();
    }
    path();
    ctx.lineJoin = "round";
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#111";
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
};


var arrow_ring_default = {
  id: "arrow-ring",
  label: "Arrow with dwell ring",
  draw(ctx, x, y, s) {
    ctx.globalAlpha = s.alpha ?? 1;
    const r = s.pressed ? 13 : 22;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(16,24,30,.45)";
    ctx.fillStyle = s.pressed ? "rgba(255,201,135,.55)" : "rgba(255,255,255,.12)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    if (s.progress > 0 && !s.pressed) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ff9f2e";
      ctx.beginPath();
      ctx.arc(x, y, r, -1.5708, -1.5708 + s.progress * 6.2832);
      ctx.stroke();
    }
    if (s.primary) {
      const arrow = [[0, 0], [0, 21], [5, 16], [8.5, 24], [12, 22.5], [8.5, 15], [15, 15]];
      ctx.beginPath();
      arrow.forEach(([ax, ay], i) => i ? ctx.lineTo(x + ax, y + ay) : ctx.moveTo(x + ax, y + ay));
      ctx.closePath();
      ctx.shadowColor = "rgba(0,0,0,.35)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1;
      ctx.fillStyle = s.holding ? "#c9d3d1" : "#ffffff";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.lineJoin = "round";
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#111";
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
};


var ring_default = {
  id: "ring",
  label: "Ring only",
  draw(ctx, x, y, s) {
    ctx.globalAlpha = s.alpha ?? 1;
    ctx.lineWidth = 3;
    ctx.strokeStyle = s.pressed ? "#ffc987" : "#b8ffe2";
    ctx.fillStyle = s.pressed ? "rgba(255,201,135,.45)" : "rgba(16,24,30,.25)";
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#10181e";
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = s.holding ? "#9db5b0" : "#e8fff5";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 6.2832);
    ctx.fill();
    if (s.progress > 0) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#ffc987";
      ctx.beginPath();
      ctx.arc(x, y, 22, -1.5708, -1.5708 + s.progress * 6.2832);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
};


var SKINS = Object.freeze({ [arrow_default.id]: arrow_default, [arrow_ring_default.id]: arrow_ring_default, [ring_default.id]: ring_default });


var one_euro_default = {
  kind: "filter",
  id: "oneEuro",
  port: "filter@1",
  label: "One Euro (adaptive low-pass)",
  create: (stage) => createOneEuro2D({ minCutoff: stage.minCutoff ?? 1, beta: stage.beta ?? 10, dCutoff: stage.dCutoff ?? 1 })
};


var kalman_default = {
  kind: "filter",
  id: "kalman",
  port: "filter@1",
  label: "Kalman (constant velocity)",
  create(stage = {}) {
    const q = Number.isFinite(stage.processNoise) ? Math.max(1e-6, stage.processNoise) : 40;
    const r = Number.isFinite(stage.measurementNoise) ? Math.max(1e-9, stage.measurementNoise) : 2e-5;
    const axis2 = () => ({ p: null, v: 0, P00: r, P01: 0, P11: 1 });
    let ax = axis2(), ay = axis2(), last = null, estimate = null;
    function step(a, z2, dt) {
      if (a.p === null) {
        a.p = z2;
        return z2;
      }
      a.p += a.v * dt;
      const P00 = a.P00 + dt * 2 * a.P01 + dt * dt * a.P11 + q * dt ** 4 / 4;
      const P01 = a.P01 + dt * a.P11 + q * dt ** 3 / 2;
      const P11 = a.P11 + q * dt * dt;
      const k0 = P00 / (P00 + r), k1 = P01 / (P00 + r), y = z2 - a.p;
      a.p += k0 * y;
      a.v += k1 * y;
      a.P00 = (1 - k0) * P00;
      a.P01 = (1 - k0) * P01;
      a.P11 = P11 - k1 * P01;
      return a.p;
    }
    return {
      filter(point4, tMs) {
        if (!point4 || !Number.isFinite(point4.x) || !Number.isFinite(point4.y) || !Number.isFinite(tMs))
          return estimate ? { ...estimate } : { x: 0, y: 0 };
        const dt = last === null ? 0 : Math.max(1e-3, Math.min(0.1, (tMs - last) / 1e3));
        last = tMs;
        estimate = { x: step(ax, point4.x, dt), y: step(ay, point4.y, dt) };
        return { ...estimate };
      },
      reset() {
        ax = axis2();
        ay = axis2();
        last = null;
        estimate = null;
      }
    };
  }
};


var distance4 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var dwell_drag_default = {
  kind: "interaction",
  id: "dwell_drag",
  port: "interaction@1",
  label: "Dwell drag: hold still to grab, hold still again to drop",
  configure(c, { num: num2 }) {
    const d = c.dwell || {};
    return {
      pinchClick: false,
      dwell: true,
      requirePoint: false,
      dwellMs: num2(d.ms ?? 800, 200, 3e3, "dwell.ms"),
      dwellRadius: num2(d.radius ?? 0.035, 5e-3, 0.2, "dwell.radius")
    };
  },
  create(o, signal2 = createSignalTile(o)) {
    const gate = createArmingGate(o.arming ?? null);
    let pressed = false, anchor = null, since = null, latched = false;
    let cancelPress = false;
    function update(frame3 = {}) {
      let armed = true;
      const s = signal2.update(frame3, { beforeMotion(pre) {
        armed = gate.update(pre.t, pre.hand);
        return { paused: false, pinching: false };
      } });
      const { t, hasHand, holding, point: point4, lastSeen, coastMs } = s;
      const events = [...s.events];
      if (cancelPress) {
        cancelPress = false;
        if (pressed) events.push({ type: "pointercancel", reason: "zone", ...point4, t });
        pressed = false;
      }
      let holdProgress = 0;
      if (!hasHand && !holding) {
        if (pressed) events.push({ type: "pointerup", ...point4, t });
        pressed = false;
        anchor = null;
        latched = false;
      } else if (hasHand) {
        if (!anchor || distance4(point4, anchor) > o.dwellRadius) {
          anchor = { ...point4 };
          since = t;
          latched = false;
        }
        if (!latched && (armed || pressed)) {
          holdProgress = Math.min(1, Math.max(0, (t - since) / o.dwellMs));
          if (t - since >= o.dwellMs) {
            events.push({ type: pressed ? "pointerup" : "pointerdown", ...point4, t });
            pressed = !pressed;
            latched = true;
            gate.noteClick(t);
          }
        }
      }
      const missingMs = hasHand ? 0 : lastSeen === null ? Infinity : t - lastSeen;
      const opacity = missingMs <= Math.max(300, coastMs) ? 1 : Math.max(0, 1 - (missingMs - Math.max(300, coastMs)) / 400);
      return {
        events,
        point: { ...point4 },
        raw: s.raw,
        aim: s.aim,
        hands: s.hands,
        hasHand,
        holding,
        pressed,
        paused: false,
        zooming: false,
        opacity,
        missingMs,
        holdProgress,
        armed
      };
    }
    function setZone(zone) {
      const changed = signal2.setZone(zone);
      if (changed === false) return false;
      anchor = null;
      since = null;
      latched = false;
      if (pressed) cancelPress = true;
      return true;
    }
    return { update, setZone };
  }
};


var distance5 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function createPinchPull({ wheelScale = 1e3, minHoldMs = 1500 } = {}) {
  let previous = null, heldSince = null, active = false;
  return {
    update(cursors2, t = 0) {
      const held = cursors2.filter((cursor2) => cursor2.state?.pressed).sort((a2, b2) => a2.pointerId - b2.pointerId);
      const moves = cursors2.filter((cursor2) => cursor2.pointerId >= 0).map((cursor2) => ({ type: "pointermove", ...cursor2.point, t, pointerId: cursor2.pointerId }));
      if (held.length !== 2) {
        const releases = active ? cursors2.filter((cursor2) => cursor2.pointerId >= 0).map((cursor2) => ({ type: "pointerup", ...cursor2.point, t, pointerId: cursor2.pointerId })) : [];
        previous = null;
        heldSince = null;
        active = false;
        return cursors2.length >= 2 ? [...moves, ...releases] : releases;
      }
      const a = held[0].point, b = held[1].point;
      const sample = { distance: distance5(a, b), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      heldSince ??= t;
      if (!active && t - heldSince < minHoldMs) {
        previous = sample;
        return moves;
      }
      const starts = !active ? held.map((cursor2) => ({ type: "pointerdown", ...cursor2.point, t, pointerId: cursor2.pointerId })) : [];
      active = true;
      if (!previous) {
        previous = sample;
        return [...moves, ...starts];
      }
      const event = {
        type: "wheel",
        x: sample.x,
        y: sample.y,
        t,
        deltaX: -(sample.x - previous.x) * wheelScale,
        deltaY: -(sample.distance - previous.distance) * wheelScale,
        distanceChange: sample.distance - previous.distance,
        ctrlKey: true,
        pointers: held.map((cursor2) => cursor2.pointerId)
      };
      previous = sample;
      return [...moves, ...starts, event];
    },
    reset() {
      previous = null;
    }
  };
}
var pinch_pull_default = {
  kind: "interaction",
  id: "pinch_pull",
  port: "interaction@1",
  label: "Two-hand pinch-pull: stretch to zoom, midpoint to pan",
  configure(c, { num: num2 }) {
    const p = c.pinch || {};
    const pinchOn = num2(p.closeAt ?? 0.25, 0.05, 1, "pinch.closeAt");
    const pinchOff = num2(p.openAt ?? 0.6, 0.05, 1.5, "pinch.openAt");
    if (pinchOff <= pinchOn) throw new Error("pinch.openAt must be larger than pinch.closeAt (hysteresis)");
    return {
      pinchClick: true,
      dwell: false,
      requirePoint: false,
      clickFinger: p.finger ?? "middle",
      pinMs: num2(p.pinMs ?? 200, 0, 1e3, "pinch.pinMs"),
      pinchReleaseMs: num2(p.releaseMs ?? 0, 0, 500, "pinch.releaseMs"),
      pinchSnapOpen: num2(p.snapOpen ?? 2, 0.05, 2, "pinch.snapOpen"),
      pinchScale: p.handScaled !== false,
      pinchOn,
      pinchOff,
      pinchRequireOpen: p.requireOpen !== false,
      twoHandWheelScale: num2(c.pinchPull?.wheelScale ?? 1e3, 100, 4e3, "pinchPull.wheelScale"),
      twoHandMinHoldMs: num2(c.pinchPull?.minHoldMs ?? 1500, 0, 3e3, "pinchPull.minHoldMs")
    };
  },
  // The ordinary interaction machine supplies each independent cursor.
  create() {
    throw new Error("pinch_pull is a coordinated interaction");
  },
  createMulti(options) {
    return createPinchPull({ wheelScale: options.twoHandWheelScale, minHoldMs: options.twoHandMinHoldMs });
  }
};


function getGlobal() {
  if (typeof globalThis !== "undefined") {
    return globalThis;
  }
  if (typeof self !== "undefined") {
    return self;
  }
  if (typeof window !== "undefined") {
    return window;
  }
  if (typeof global !== "undefined") {
    return global;
  }
}
function getDevTools() {
  const w = getGlobal();
  if (w.__xstate__) {
    return w.__xstate__;
  }
  return void 0;
}
var devToolsAdapter = (service) => {
  if (typeof window === "undefined") {
    return;
  }
  const devTools = getDevTools();
  if (devTools) {
    devTools.register(service);
  }
};


var Mailbox = class {
  constructor(_process) {
    this._process = _process;
    this._active = false;
    this._current = null;
    this._last = null;
  }
  start() {
    this._active = true;
    this.flush();
  }
  clear() {
    if (this._current) {
      this._current.next = null;
      this._last = this._current;
    }
  }
  enqueue(event) {
    const enqueued = {
      value: event,
      next: null
    };
    if (this._current) {
      this._last.next = enqueued;
      this._last = enqueued;
      return;
    }
    this._current = enqueued;
    this._last = enqueued;
    if (this._active) {
      this.flush();
    }
  }
  flush() {
    while (this._current) {
      const consumed = this._current;
      this._process(consumed.value);
      this._current = consumed.next;
    }
    this._last = null;
  }
};
var STATE_DELIMITER = ".";
var TARGETLESS_KEY = "";
var NULL_EVENT = "";
var STATE_IDENTIFIER = "#";
var WILDCARD = "*";
var XSTATE_INIT = "xstate.init";
var XSTATE_ERROR = "xstate.error";
var XSTATE_STOP = "xstate.stop";
function createAfterEvent(delayRef, id) {
  return {
    type: `xstate.after.${delayRef}.${id}`
  };
}
function createDoneStateEvent(id, output) {
  return {
    type: `xstate.done.state.${id}`,
    output
  };
}
function createDoneActorEvent(invokeId, output) {
  return {
    type: `xstate.done.actor.${invokeId}`,
    output,
    actorId: invokeId
  };
}
function createErrorActorEvent(id, error2) {
  return {
    type: `xstate.error.actor.${id}`,
    error: error2,
    actorId: id
  };
}
function createInitEvent(input) {
  return {
    type: XSTATE_INIT,
    input
  };
}
function reportUnhandledError(err) {
  setTimeout(() => {
    throw err;
  });
}
var symbolObservable = (() => typeof Symbol === "function" && Symbol.observable || "@@observable")();
function matchesState(parentStateId, childStateId) {
  const parentStateValue = toStateValue(parentStateId);
  const childStateValue = toStateValue(childStateId);
  if (typeof childStateValue === "string") {
    if (typeof parentStateValue === "string") {
      return childStateValue === parentStateValue;
    }
    return false;
  }
  if (typeof parentStateValue === "string") {
    return parentStateValue in childStateValue;
  }
  return Object.keys(parentStateValue).every((key) => {
    if (!(key in childStateValue)) {
      return false;
    }
    return matchesState(parentStateValue[key], childStateValue[key]);
  });
}
function toStatePath(stateId) {
  if (isArray(stateId)) {
    return stateId;
  }
  const result = [];
  let segment = "";
  for (let i = 0; i < stateId.length; i++) {
    const char = stateId.charCodeAt(i);
    switch (char) {
      // \
      case 92:
        segment += stateId[i + 1];
        i++;
        continue;
      // .
      case 46:
        result.push(segment);
        segment = "";
        continue;
    }
    segment += stateId[i];
  }
  result.push(segment);
  return result;
}
function toStateValue(stateValue) {
  if (isMachineSnapshot(stateValue)) {
    return stateValue.value;
  }
  if (typeof stateValue !== "string") {
    return stateValue;
  }
  const statePath = toStatePath(stateValue);
  return pathToStateValue(statePath);
}
function pathToStateValue(statePath) {
  if (statePath.length === 1) {
    return statePath[0];
  }
  const value = {};
  let marker = value;
  for (let i = 0; i < statePath.length - 1; i++) {
    if (i === statePath.length - 2) {
      marker[statePath[i]] = statePath[i + 1];
    } else {
      const previous = marker;
      marker = {};
      previous[statePath[i]] = marker;
    }
  }
  return value;
}
function mapValues(collection, iteratee) {
  const result = {};
  const collectionKeys = Object.keys(collection);
  for (let i = 0; i < collectionKeys.length; i++) {
    const key = collectionKeys[i];
    result[key] = iteratee(collection[key], key, collection, i);
  }
  return result;
}
function toArrayStrict(value) {
  if (isArray(value)) {
    return value;
  }
  return [value];
}
function toArray(value) {
  if (value === void 0) {
    return [];
  }
  return toArrayStrict(value);
}
function resolveOutput(mapper, context, event, self2) {
  if (typeof mapper === "function") {
    return mapper({
      context,
      event,
      self: self2
    });
  }
  return mapper;
}
function isArray(value) {
  return Array.isArray(value);
}
function isErrorActorEvent(event) {
  return event.type.startsWith("xstate.error.actor");
}
function toTransitionConfigArray(configLike) {
  return toArrayStrict(configLike).map((transitionLike) => {
    if (typeof transitionLike === "undefined" || typeof transitionLike === "string") {
      return {
        target: transitionLike
      };
    }
    return transitionLike;
  });
}
function normalizeTarget(target) {
  if (target === void 0 || target === TARGETLESS_KEY) {
    return void 0;
  }
  return toArray(target);
}
function toObserver(nextHandler, errorHandler, completionHandler) {
  const isObserver = typeof nextHandler === "object";
  const self2 = isObserver ? nextHandler : void 0;
  return {
    next: (isObserver ? nextHandler.next : nextHandler)?.bind(self2),
    error: (isObserver ? nextHandler.error : errorHandler)?.bind(self2),
    complete: (isObserver ? nextHandler.complete : completionHandler)?.bind(self2)
  };
}
function createInvokeId(stateNodeId, index) {
  return `${index}.${stateNodeId}`;
}
function resolveReferencedActor(machine, src) {
  const match = src.match(/^xstate\.invoke\.(\d+)\.(.*)/);
  if (!match) {
    return machine.implementations.actors[src];
  }
  const [, indexStr, nodeId] = match;
  const node = machine.getStateNodeById(nodeId);
  const invokeConfig = node.config.invoke;
  return (Array.isArray(invokeConfig) ? invokeConfig[indexStr] : invokeConfig).src;
}
function matchesEventDescriptor(eventType, descriptor) {
  if (descriptor === eventType) {
    return true;
  }
  if (descriptor === WILDCARD) {
    return true;
  }
  if (!descriptor.endsWith(".*")) {
    return false;
  }
  const partialEventTokens = descriptor.split(".");
  const eventTokens = eventType.split(".");
  for (let tokenIndex = 0; tokenIndex < partialEventTokens.length; tokenIndex++) {
    const partialEventToken = partialEventTokens[tokenIndex];
    const eventToken = eventTokens[tokenIndex];
    if (partialEventToken === "*") {
      const isLastToken = tokenIndex === partialEventTokens.length - 1;
      return isLastToken;
    }
    if (partialEventToken !== eventToken) {
      return false;
    }
  }
  return true;
}
function createScheduledEventId(actorRef, id) {
  return `${actorRef.sessionId}.${id}`;
}
var idCounter = 0;
function createSystem(rootActor, options) {
  const children = /* @__PURE__ */ new Map();
  const keyedActors = /* @__PURE__ */ new Map();
  const reverseKeyedActors = /* @__PURE__ */ new WeakMap();
  const inspectionObservers = /* @__PURE__ */ new Set();
  const timerMap = {};
  const {
    clock,
    logger
  } = options;
  const scheduler = {
    schedule: (source, target, event, delay, id = Math.random().toString(36).slice(2)) => {
      const scheduledEvent = {
        source,
        target,
        event,
        delay,
        id,
        startedAt: Date.now()
      };
      const scheduledEventId = createScheduledEventId(source, id);
      system._snapshot._scheduledEvents[scheduledEventId] = scheduledEvent;
      const timeout = clock.setTimeout(() => {
        delete timerMap[scheduledEventId];
        delete system._snapshot._scheduledEvents[scheduledEventId];
        system._relay(source, target, event);
      }, delay);
      timerMap[scheduledEventId] = timeout;
    },
    cancel: (source, id) => {
      const scheduledEventId = createScheduledEventId(source, id);
      const timeout = timerMap[scheduledEventId];
      delete timerMap[scheduledEventId];
      delete system._snapshot._scheduledEvents[scheduledEventId];
      if (timeout !== void 0) {
        clock.clearTimeout(timeout);
      }
    },
    cancelAll: (actorRef) => {
      for (const scheduledEventId in system._snapshot._scheduledEvents) {
        const scheduledEvent = system._snapshot._scheduledEvents[scheduledEventId];
        if (scheduledEvent.source === actorRef) {
          scheduler.cancel(actorRef, scheduledEvent.id);
        }
      }
    }
  };
  const sendInspectionEvent = (event) => {
    if (!inspectionObservers.size) {
      return;
    }
    const resolvedInspectionEvent = {
      ...event,
      rootId: rootActor.sessionId
    };
    inspectionObservers.forEach((observer) => observer.next?.(resolvedInspectionEvent));
  };
  const system = {
    _snapshot: {
      _scheduledEvents: (options?.snapshot && options.snapshot.scheduler) ?? {}
    },
    _bookId: () => `x:${idCounter++}`,
    _register: (sessionId, actorRef) => {
      children.set(sessionId, actorRef);
      return sessionId;
    },
    _unregister: (actorRef) => {
      children.delete(actorRef.sessionId);
      const systemId = reverseKeyedActors.get(actorRef);
      if (systemId !== void 0) {
        keyedActors.delete(systemId);
        reverseKeyedActors.delete(actorRef);
      }
    },
    get: (systemId) => {
      return keyedActors.get(systemId);
    },
    getAll: () => {
      return Object.fromEntries(keyedActors.entries());
    },
    _set: (systemId, actorRef) => {
      const existing = keyedActors.get(systemId);
      if (existing && existing !== actorRef) {
        throw new Error(`Actor with system ID '${systemId}' already exists.`);
      }
      keyedActors.set(systemId, actorRef);
      reverseKeyedActors.set(actorRef, systemId);
    },
    inspect: (observerOrFn) => {
      const observer = toObserver(observerOrFn);
      inspectionObservers.add(observer);
      return {
        unsubscribe() {
          inspectionObservers.delete(observer);
        }
      };
    },
    _sendInspectionEvent: sendInspectionEvent,
    _relay: (source, target, event) => {
      system._sendInspectionEvent({
        type: "@xstate.event",
        sourceRef: source,
        actorRef: target,
        event
      });
      target._send(event);
    },
    scheduler,
    getSnapshot: () => {
      return {
        _scheduledEvents: {
          ...system._snapshot._scheduledEvents
        }
      };
    },
    start: () => {
      const scheduledEvents = system._snapshot._scheduledEvents;
      system._snapshot._scheduledEvents = {};
      for (const scheduledId in scheduledEvents) {
        const {
          source,
          target,
          event,
          delay,
          id
        } = scheduledEvents[scheduledId];
        scheduler.schedule(source, target, event, delay, id);
      }
    },
    _clock: clock,
    _logger: logger
  };
  return system;
}
var executingCustomAction = false;
var $$ACTOR_TYPE = 1;
var ProcessingStatus = /* @__PURE__ */ (function(ProcessingStatus2) {
  ProcessingStatus2[ProcessingStatus2["NotStarted"] = 0] = "NotStarted";
  ProcessingStatus2[ProcessingStatus2["Running"] = 1] = "Running";
  ProcessingStatus2[ProcessingStatus2["Stopped"] = 2] = "Stopped";
  return ProcessingStatus2;
})({});
var defaultOptions = {
  clock: {
    setTimeout: (fn, ms) => {
      return setTimeout(fn, ms);
    },
    clearTimeout: (id) => {
      return clearTimeout(id);
    }
  },
  logger: console.log.bind(console),
  devTools: false
};
var Actor = class {
  /**
   * Creates a new actor instance for the given logic with the provided options,
   * if any.
   *
   * @param logic The logic to create an actor from
   * @param options Actor options
   */
  constructor(logic, options) {
    this.logic = logic;
    this._snapshot = void 0;
    this.clock = void 0;
    this.options = void 0;
    this.id = void 0;
    this.mailbox = new Mailbox(this._process.bind(this));
    this.observers = /* @__PURE__ */ new Set();
    this.eventListeners = /* @__PURE__ */ new Map();
    this.logger = void 0;
    this._processingStatus = ProcessingStatus.NotStarted;
    this._parent = void 0;
    this._syncSnapshot = void 0;
    this.ref = void 0;
    this._actorScope = void 0;
    this.systemId = void 0;
    this.sessionId = void 0;
    this.system = void 0;
    this._doneEvent = void 0;
    this.src = void 0;
    this._deferred = [];
    const resolvedOptions = {
      ...defaultOptions,
      ...options
    };
    const {
      clock,
      logger,
      parent: parent2,
      syncSnapshot,
      id,
      systemId,
      inspect
    } = resolvedOptions;
    this.system = parent2 ? parent2.system : createSystem(this, {
      clock,
      logger
    });
    if (inspect && !parent2) {
      this.system.inspect(toObserver(inspect));
    }
    this.sessionId = this.system._bookId();
    this.id = id ?? this.sessionId;
    this.logger = options?.logger ?? this.system._logger;
    this.clock = options?.clock ?? this.system._clock;
    this._parent = parent2;
    this._syncSnapshot = syncSnapshot;
    this.options = resolvedOptions;
    this.src = resolvedOptions.src ?? logic;
    this.ref = this;
    this._actorScope = {
      self: this,
      id: this.id,
      sessionId: this.sessionId,
      logger: this.logger,
      defer: (fn) => {
        this._deferred.push(fn);
      },
      system: this.system,
      stopChild: (child) => {
        if (child._parent !== this) {
          throw new Error(`Cannot stop child actor ${child.id} of ${this.id} because it is not a child`);
        }
        child._stop();
      },
      emit: (emittedEvent) => {
        const listeners = this.eventListeners.get(emittedEvent.type);
        const wildcardListener = this.eventListeners.get("*");
        if (!listeners && !wildcardListener) {
          return;
        }
        const allListeners = [...listeners ? listeners.values() : [], ...wildcardListener ? wildcardListener.values() : []];
        for (const handler of allListeners) {
          try {
            handler(emittedEvent);
          } catch (err) {
            reportUnhandledError(err);
          }
        }
      },
      actionExecutor: (action) => {
        const exec = () => {
          this._actorScope.system._sendInspectionEvent({
            type: "@xstate.action",
            actorRef: this,
            action: {
              type: action.type,
              params: action.params
            }
          });
          if (!action.exec) {
            return;
          }
          const saveExecutingCustomAction = executingCustomAction;
          try {
            executingCustomAction = true;
            action.exec(action.info, action.params);
          } finally {
            executingCustomAction = saveExecutingCustomAction;
          }
        };
        if (this._processingStatus === ProcessingStatus.Running) {
          exec();
        } else {
          this._deferred.push(exec);
        }
      }
    };
    this.send = this.send.bind(this);
    this.system._sendInspectionEvent({
      type: "@xstate.actor",
      actorRef: this
    });
    if (systemId) {
      this.systemId = systemId;
      this.system._set(systemId, this);
    }
    this._initState(options?.snapshot ?? options?.state);
    if (systemId && this._snapshot.status !== "active") {
      this.system._unregister(this);
    }
  }
  _initState(persistedState) {
    try {
      this._snapshot = persistedState ? this.logic.restoreSnapshot ? this.logic.restoreSnapshot(persistedState, this._actorScope) : persistedState : this.logic.getInitialSnapshot(this._actorScope, this.options?.input);
    } catch (err) {
      this._snapshot = {
        status: "error",
        output: void 0,
        error: err
      };
    }
  }
  update(snapshot2, event) {
    this._snapshot = snapshot2;
    let deferredFn;
    while (deferredFn = this._deferred.shift()) {
      try {
        deferredFn();
      } catch (err) {
        this._deferred.length = 0;
        this._snapshot = {
          ...snapshot2,
          status: "error",
          error: err
        };
      }
    }
    switch (this._snapshot.status) {
      case "active":
        for (const observer of this.observers) {
          try {
            observer.next?.(snapshot2);
          } catch (err) {
            reportUnhandledError(err);
          }
        }
        break;
      case "done":
        for (const observer of this.observers) {
          try {
            observer.next?.(snapshot2);
          } catch (err) {
            reportUnhandledError(err);
          }
        }
        this._stopProcedure();
        this._complete();
        this._doneEvent = createDoneActorEvent(this.id, this._snapshot.output);
        if (this._parent) {
          this.system._relay(this, this._parent, this._doneEvent);
        }
        break;
      case "error":
        this._error(this._snapshot.error);
        break;
    }
    this.system._sendInspectionEvent({
      type: "@xstate.snapshot",
      actorRef: this,
      event,
      snapshot: snapshot2
    });
  }
  /**
   * Subscribe an observer to an actor’s snapshot values.
   *
   * @remarks
   * The observer will receive the actor’s snapshot value when it is emitted.
   * The observer can be:
   *
   * - A plain function that receives the latest snapshot, or
   * - An observer object whose `.next(snapshot)` method receives the latest
   *   snapshot
   *
   * @example
   *
   * ```ts
   * // Observer as a plain function
   * const subscription = actor.subscribe((snapshot) => {
   *   console.log(snapshot);
   * });
   * ```
   *
   * @example
   *
   * ```ts
   * // Observer as an object
   * const subscription = actor.subscribe({
   *   next(snapshot) {
   *     console.log(snapshot);
   *   },
   *   error(err) {
   *     // ...
   *   },
   *   complete() {
   *     // ...
   *   }
   * });
   * ```
   *
   * The return value of `actor.subscribe(observer)` is a subscription object
   * that has an `.unsubscribe()` method. You can call
   * `subscription.unsubscribe()` to unsubscribe the observer:
   *
   * @example
   *
   * ```ts
   * const subscription = actor.subscribe((snapshot) => {
   *   // ...
   * });
   *
   * // Unsubscribe the observer
   * subscription.unsubscribe();
   * ```
   *
   * When the actor is stopped, all of its observers will automatically be
   * unsubscribed.
   *
   * @param observer - Either a plain function that receives the latest
   *   snapshot, or an observer object whose `.next(snapshot)` method receives
   *   the latest snapshot
   */
  subscribe(nextListenerOrObserver, errorListener, completeListener) {
    const observer = toObserver(nextListenerOrObserver, errorListener, completeListener);
    if (this._processingStatus !== ProcessingStatus.Stopped) {
      this.observers.add(observer);
    } else {
      switch (this._snapshot.status) {
        case "done":
          try {
            observer.complete?.();
          } catch (err) {
            reportUnhandledError(err);
          }
          break;
        case "error": {
          const err = this._snapshot.error;
          if (!observer.error) {
            reportUnhandledError(err);
          } else {
            try {
              observer.error(err);
            } catch (err2) {
              reportUnhandledError(err2);
            }
          }
          break;
        }
      }
    }
    return {
      unsubscribe: () => {
        this.observers.delete(observer);
      }
    };
  }
  on(type, handler) {
    let listeners = this.eventListeners.get(type);
    if (!listeners) {
      listeners = /* @__PURE__ */ new Set();
      this.eventListeners.set(type, listeners);
    }
    const wrappedHandler = handler.bind(void 0);
    listeners.add(wrappedHandler);
    return {
      unsubscribe: () => {
        listeners.delete(wrappedHandler);
      }
    };
  }
  select(selector2, equalityFn = Object.is) {
    return {
      subscribe: (observerOrFn) => {
        const observer = toObserver(observerOrFn);
        const snapshot2 = this.getSnapshot();
        let previousSelected = selector2(snapshot2);
        return this.subscribe((snapshot3) => {
          const nextSelected = selector2(snapshot3);
          if (!equalityFn(previousSelected, nextSelected)) {
            previousSelected = nextSelected;
            observer.next?.(nextSelected);
          }
        });
      },
      get: () => selector2(this.getSnapshot())
    };
  }
  /** Starts the Actor from the initial state */
  start() {
    if (this._processingStatus === ProcessingStatus.Running) {
      return this;
    }
    if (this._syncSnapshot) {
      this.subscribe({
        next: (snapshot2) => {
          if (snapshot2.status === "active") {
            this.system._relay(this, this._parent, {
              type: `xstate.snapshot.${this.id}`,
              snapshot: snapshot2
            });
          }
        },
        error: () => {
        }
      });
    }
    this.system._register(this.sessionId, this);
    if (this.systemId) {
      this.system._set(this.systemId, this);
    }
    this._processingStatus = ProcessingStatus.Running;
    const initEvent = createInitEvent(this.options.input);
    this.system._sendInspectionEvent({
      type: "@xstate.event",
      sourceRef: this._parent,
      actorRef: this,
      event: initEvent
    });
    const status = this._snapshot.status;
    switch (status) {
      case "done":
        this.update(this._snapshot, initEvent);
        return this;
      case "error":
        this._error(this._snapshot.error);
        return this;
    }
    if (!this._parent) {
      this.system.start();
    }
    if (this.logic.start) {
      try {
        this.logic.start(this._snapshot, this._actorScope);
      } catch (err) {
        this._snapshot = {
          ...this._snapshot,
          status: "error",
          error: err
        };
        this._error(err);
        return this;
      }
    }
    this.update(this._snapshot, initEvent);
    if (this.options.devTools) {
      this.attachDevTools();
    }
    this.mailbox.start();
    return this;
  }
  _process(event) {
    let nextState;
    let caughtError;
    try {
      nextState = this.logic.transition(this._snapshot, event, this._actorScope);
    } catch (err) {
      caughtError = {
        err
      };
    }
    if (caughtError) {
      const {
        err
      } = caughtError;
      this._snapshot = {
        ...this._snapshot,
        status: "error",
        error: err
      };
      this._error(err);
      return;
    }
    this.update(nextState, event);
    if (event.type === XSTATE_STOP) {
      this._stopProcedure();
      this._complete();
    }
  }
  _stop() {
    if (this._processingStatus === ProcessingStatus.Stopped) {
      return this;
    }
    this.mailbox.clear();
    if (this._processingStatus === ProcessingStatus.NotStarted) {
      this._processingStatus = ProcessingStatus.Stopped;
      return this;
    }
    this.mailbox.enqueue({
      type: XSTATE_STOP
    });
    return this;
  }
  /** Stops the Actor and unsubscribe all listeners. */
  stop() {
    if (this._parent) {
      throw new Error("A non-root actor cannot be stopped directly.");
    }
    return this._stop();
  }
  _complete() {
    for (const observer of this.observers) {
      try {
        observer.complete?.();
      } catch (err) {
        reportUnhandledError(err);
      }
    }
    this.observers.clear();
    this.eventListeners.clear();
  }
  _reportError(err) {
    if (!this.observers.size) {
      if (!this._parent) {
        reportUnhandledError(err);
      }
      this.eventListeners.clear();
      return;
    }
    let reportError = false;
    for (const observer of this.observers) {
      const errorListener = observer.error;
      reportError ||= !errorListener;
      try {
        errorListener?.(err);
      } catch (err2) {
        reportUnhandledError(err2);
      }
    }
    this.observers.clear();
    this.eventListeners.clear();
    if (reportError) {
      reportUnhandledError(err);
    }
  }
  _error(err) {
    this._stopProcedure();
    this._reportError(err);
    if (this._parent) {
      this.system._relay(this, this._parent, createErrorActorEvent(this.id, err));
    }
  }
  // TODO: atm children don't belong entirely to the actor so
  // in a way - it's not even super aware of them
  // so we can't stop them from here but we really should!
  // right now, they are being stopped within the machine's transition
  // but that could throw and leave us with "orphaned" active actors
  _stopProcedure() {
    if (this._processingStatus !== ProcessingStatus.Running) {
      return this;
    }
    this.system.scheduler.cancelAll(this);
    this.mailbox.clear();
    this.mailbox = new Mailbox(this._process.bind(this));
    this._processingStatus = ProcessingStatus.Stopped;
    this.system._unregister(this);
    return this;
  }
  /** @internal */
  _send(event) {
    if (this._processingStatus === ProcessingStatus.Stopped) {
      return;
    }
    this.mailbox.enqueue(event);
  }
  /**
   * Sends an event to the running Actor to trigger a transition.
   *
   * @param event The event to send
   */
  send(event) {
    this.system._relay(void 0, this, event);
  }
  attachDevTools() {
    const {
      devTools
    } = this.options;
    if (devTools) {
      const resolvedDevToolsAdapter = typeof devTools === "function" ? devTools : devToolsAdapter;
      resolvedDevToolsAdapter(this);
    }
  }
  toJSON() {
    return {
      xstate$$type: $$ACTOR_TYPE,
      id: this.id
    };
  }
  /**
   * Obtain the internal state of the actor, which can be persisted.
   *
   * @remarks
   * The internal state can be persisted from any actor, not only machines.
   *
   * Note that the persisted state is not the same as the snapshot from
   * {@link Actor.getSnapshot}. Persisted state represents the internal state of
   * the actor, while snapshots represent the actor's last emitted value.
   *
   * Can be restored with {@link ActorOptions.state}
   * @see https://stately.ai/docs/persistence
   */
  getPersistedSnapshot(options) {
    return this.logic.getPersistedSnapshot(this._snapshot, options);
  }
  [symbolObservable]() {
    return this;
  }
  /**
   * Read an actor’s snapshot synchronously.
   *
   * @remarks
   * The snapshot represent an actor's last emitted value.
   *
   * When an actor receives an event, its internal state may change. An actor
   * may emit a snapshot when a state transition occurs.
   *
   * Note that some actors, such as callback actors generated with
   * `fromCallback`, will not emit snapshots.
   * @see {@link Actor.subscribe} to subscribe to an actor’s snapshot values.
   * @see {@link Actor.getPersistedSnapshot} to persist the internal state of an actor (which is more than just a snapshot).
   */
  getSnapshot() {
    return this._snapshot;
  }
};
function createActor(logic, ...[options]) {
  return new Actor(logic, options);
}
function resolveCancel(_, snapshot2, actionArgs, actionParams, {
  sendId
}) {
  const resolvedSendId = typeof sendId === "function" ? sendId(actionArgs, actionParams) : sendId;
  return [snapshot2, {
    sendId: resolvedSendId
  }, void 0];
}
function executeCancel(actorScope, params) {
  actorScope.defer(() => {
    actorScope.system.scheduler.cancel(actorScope.self, params.sendId);
  });
}
function cancel(sendId) {
  function cancel2(_args, _params) {
  }
  cancel2.type = "xstate.cancel";
  cancel2.sendId = sendId;
  cancel2.resolve = resolveCancel;
  cancel2.execute = executeCancel;
  return cancel2;
}
function resolveSpawn(actorScope, snapshot2, actionArgs, _actionParams, {
  id,
  systemId,
  src,
  input,
  syncSnapshot
}) {
  const logic = typeof src === "string" ? resolveReferencedActor(snapshot2.machine, src) : src;
  const resolvedId = typeof id === "function" ? id(actionArgs) : id;
  let actorRef;
  let resolvedInput = void 0;
  if (logic) {
    resolvedInput = typeof input === "function" ? input({
      context: snapshot2.context,
      event: actionArgs.event,
      self: actorScope.self
    }) : input;
    actorRef = createActor(logic, {
      id: resolvedId,
      src,
      parent: actorScope.self,
      syncSnapshot,
      systemId,
      input: resolvedInput
    });
  }
  return [cloneMachineSnapshot(snapshot2, {
    children: {
      ...snapshot2.children,
      [resolvedId]: actorRef
    }
  }), {
    id,
    systemId,
    actorRef,
    src,
    input: resolvedInput
  }, void 0];
}
function executeSpawn(actorScope, {
  actorRef
}) {
  if (!actorRef) {
    return;
  }
  actorScope.defer(() => {
    if (actorRef._processingStatus === ProcessingStatus.Stopped) {
      return;
    }
    actorRef.start();
  });
}
function spawnChild(...[src, {
  id,
  systemId,
  input,
  syncSnapshot = false
} = {}]) {
  function spawnChild2(_args, _params) {
  }
  spawnChild2.type = "xstate.spawnChild";
  spawnChild2.id = id;
  spawnChild2.systemId = systemId;
  spawnChild2.src = src;
  spawnChild2.input = input;
  spawnChild2.syncSnapshot = syncSnapshot;
  spawnChild2.resolve = resolveSpawn;
  spawnChild2.execute = executeSpawn;
  return spawnChild2;
}
function resolveStop(_, snapshot2, args, actionParams, {
  actorRef
}) {
  const actorRefOrString = typeof actorRef === "function" ? actorRef(args, actionParams) : actorRef;
  const resolvedActorRef = typeof actorRefOrString === "string" ? snapshot2.children[actorRefOrString] : actorRefOrString;
  let children = snapshot2.children;
  if (resolvedActorRef) {
    children = {
      ...children
    };
    delete children[resolvedActorRef.id];
  }
  return [cloneMachineSnapshot(snapshot2, {
    children
  }), resolvedActorRef, void 0];
}
function unregisterRecursively(actorScope, actorRef) {
  const snapshot2 = actorRef.getSnapshot();
  if (snapshot2 && "children" in snapshot2) {
    for (const child of Object.values(snapshot2.children)) {
      unregisterRecursively(actorScope, child);
    }
  }
  actorScope.system._unregister(actorRef);
}
function executeStop(actorScope, actorRef) {
  if (!actorRef) {
    return;
  }
  unregisterRecursively(actorScope, actorRef);
  if (actorRef._processingStatus !== ProcessingStatus.Running) {
    actorScope.stopChild(actorRef);
    return;
  }
  actorScope.defer(() => {
    actorScope.stopChild(actorRef);
  });
}
function stopChild(actorRef) {
  function stop3(_args, _params) {
  }
  stop3.type = "xstate.stopChild";
  stop3.actorRef = actorRef;
  stop3.resolve = resolveStop;
  stop3.execute = executeStop;
  return stop3;
}
function checkAnd(snapshot2, {
  context,
  event
}, {
  guards
}) {
  return guards.every((guard) => evaluateGuard(guard, context, event, snapshot2));
}
function and(guards) {
  function and2(_args, _params) {
    return false;
  }
  and2.check = checkAnd;
  and2.guards = guards;
  return and2;
}
function evaluateGuard(guard, context, event, snapshot2) {
  const {
    machine
  } = snapshot2;
  const isInline = typeof guard === "function";
  const resolved = isInline ? guard : machine.implementations.guards[typeof guard === "string" ? guard : guard.type];
  if (!isInline && !resolved) {
    throw new Error(`Guard '${typeof guard === "string" ? guard : guard.type}' is not implemented.'.`);
  }
  if (typeof resolved !== "function") {
    return evaluateGuard(resolved, context, event, snapshot2);
  }
  const guardArgs = {
    context,
    event
  };
  const guardParams = isInline || typeof guard === "string" ? void 0 : "params" in guard ? typeof guard.params === "function" ? guard.params({
    context,
    event
  }) : guard.params : void 0;
  if (!("check" in resolved)) {
    return resolved(guardArgs, guardParams);
  }
  const builtinGuard = resolved;
  return builtinGuard.check(
    snapshot2,
    guardArgs,
    resolved
    // this holds all params
  );
}
function isAtomicStateNode(stateNode) {
  return stateNode.type === "atomic" || stateNode.type === "final";
}
function getChildren(stateNode) {
  return Object.values(stateNode.states).filter((sn) => sn.type !== "history");
}
function getProperAncestors(stateNode, toStateNode) {
  const ancestors = [];
  if (toStateNode === stateNode) {
    return ancestors;
  }
  let m = stateNode.parent;
  while (m && m !== toStateNode) {
    ancestors.push(m);
    m = m.parent;
  }
  return ancestors;
}
function getAllStateNodes(stateNodes) {
  const nodeSet = new Set(stateNodes);
  const adjList = getAdjList(nodeSet);
  for (const s of nodeSet) {
    if (s.type === "compound" && (!adjList.get(s) || !adjList.get(s).length)) {
      getInitialStateNodesWithTheirAncestors(s).forEach((sn) => nodeSet.add(sn));
    } else {
      if (s.type === "parallel") {
        for (const child of getChildren(s)) {
          if (child.type === "history") {
            continue;
          }
          if (!nodeSet.has(child)) {
            const initialStates = getInitialStateNodesWithTheirAncestors(child);
            for (const initialStateNode of initialStates) {
              nodeSet.add(initialStateNode);
            }
          }
        }
      }
    }
  }
  for (const s of nodeSet) {
    let m = s.parent;
    while (m) {
      nodeSet.add(m);
      m = m.parent;
    }
  }
  return nodeSet;
}
function getValueFromAdj(baseNode, adjList) {
  const childStateNodes = adjList.get(baseNode);
  if (!childStateNodes) {
    return {};
  }
  if (baseNode.type === "compound") {
    const childStateNode = childStateNodes[0];
    if (childStateNode) {
      if (isAtomicStateNode(childStateNode)) {
        return childStateNode.key;
      }
    } else {
      return {};
    }
  }
  const stateValue = {};
  for (const childStateNode of childStateNodes) {
    stateValue[childStateNode.key] = getValueFromAdj(childStateNode, adjList);
  }
  return stateValue;
}
function getAdjList(stateNodes) {
  const adjList = /* @__PURE__ */ new Map();
  for (const s of stateNodes) {
    if (!adjList.has(s)) {
      adjList.set(s, []);
    }
    if (s.parent) {
      if (!adjList.has(s.parent)) {
        adjList.set(s.parent, []);
      }
      adjList.get(s.parent).push(s);
    }
  }
  return adjList;
}
function getStateValue(rootNode, stateNodes) {
  const config = getAllStateNodes(stateNodes);
  return getValueFromAdj(rootNode, getAdjList(config));
}
function isInFinalState(stateNodeSet, stateNode) {
  if (stateNode.type === "compound") {
    return getChildren(stateNode).some((s) => s.type === "final" && stateNodeSet.has(s));
  }
  if (stateNode.type === "parallel") {
    return getChildren(stateNode).every((sn) => isInFinalState(stateNodeSet, sn));
  }
  return stateNode.type === "final";
}
var isStateId = (str) => str[0] === STATE_IDENTIFIER;
function getCandidates(stateNode, receivedEventType) {
  const exactMatch = stateNode.transitions.get(receivedEventType);
  const wildcardCandidates = [...stateNode.transitions.keys()].filter((eventDescriptor) => eventDescriptor !== receivedEventType && matchesEventDescriptor(receivedEventType, eventDescriptor)).sort((a, b) => b.length - a.length).flatMap((key) => stateNode.transitions.get(key));
  return exactMatch ? [...exactMatch, ...wildcardCandidates] : wildcardCandidates;
}
function getDelayedTransitions(stateNode) {
  const afterConfig = stateNode.config.after;
  if (!afterConfig) {
    return [];
  }
  const mutateEntryExit = (delay) => {
    const afterEvent = createAfterEvent(delay, stateNode.id);
    const eventType = afterEvent.type;
    stateNode.entry.push(raise(afterEvent, {
      id: eventType,
      delay
    }));
    stateNode.exit.push(cancel(eventType));
    return eventType;
  };
  const delayedTransitions = Object.keys(afterConfig).flatMap((delay) => {
    const configTransition = afterConfig[delay];
    const resolvedTransition = typeof configTransition === "string" ? {
      target: configTransition
    } : configTransition;
    const resolvedDelay = Number.isNaN(+delay) ? delay : +delay;
    const eventType = mutateEntryExit(resolvedDelay);
    return toArray(resolvedTransition).map((transition) => ({
      ...transition,
      event: eventType,
      delay: resolvedDelay
    }));
  });
  return delayedTransitions.map((delayedTransition) => {
    const {
      delay
    } = delayedTransition;
    return {
      ...formatTransition(stateNode, delayedTransition.event, delayedTransition),
      delay
    };
  });
}
function formatTransition(stateNode, descriptor, transitionConfig) {
  const normalizedTarget = normalizeTarget(transitionConfig.target);
  const reenter = transitionConfig.reenter ?? false;
  const target = resolveTarget(stateNode, normalizedTarget);
  const transition = {
    ...transitionConfig,
    actions: toArray(transitionConfig.actions),
    guard: transitionConfig.guard,
    target,
    source: stateNode,
    reenter,
    eventType: descriptor,
    toJSON: () => ({
      ...transition,
      source: `#${stateNode.id}`,
      target: target ? target.map((t) => `#${t.id}`) : void 0
    })
  };
  return transition;
}
function formatTransitions(stateNode) {
  const transitions = /* @__PURE__ */ new Map();
  if (stateNode.config.on) {
    for (const descriptor of Object.keys(stateNode.config.on)) {
      if (descriptor === NULL_EVENT) {
        throw new Error('Null events ("") cannot be specified as a transition key. Use `always: { ... }` instead.');
      }
      const transitionsConfig = stateNode.config.on[descriptor];
      transitions.set(descriptor, toTransitionConfigArray(transitionsConfig).map((t) => formatTransition(stateNode, descriptor, t)));
    }
  }
  if (stateNode.config.onDone) {
    const descriptor = `xstate.done.state.${stateNode.id}`;
    transitions.set(descriptor, toTransitionConfigArray(stateNode.config.onDone).map((t) => formatTransition(stateNode, descriptor, t)));
  }
  for (const invokeDef of stateNode.invoke) {
    if (invokeDef.onDone) {
      const descriptor = `xstate.done.actor.${invokeDef.id}`;
      transitions.set(descriptor, toTransitionConfigArray(invokeDef.onDone).map((t) => formatTransition(stateNode, descriptor, t)));
    }
    if (invokeDef.onError) {
      const descriptor = `xstate.error.actor.${invokeDef.id}`;
      transitions.set(descriptor, toTransitionConfigArray(invokeDef.onError).map((t) => formatTransition(stateNode, descriptor, t)));
    }
    if (invokeDef.onSnapshot) {
      const descriptor = `xstate.snapshot.${invokeDef.id}`;
      transitions.set(descriptor, toTransitionConfigArray(invokeDef.onSnapshot).map((t) => formatTransition(stateNode, descriptor, t)));
    }
  }
  for (const delayedTransition of stateNode.after) {
    let existing = transitions.get(delayedTransition.eventType);
    if (!existing) {
      existing = [];
      transitions.set(delayedTransition.eventType, existing);
    }
    existing.push(delayedTransition);
  }
  return transitions;
}
function formatRouteTransitions(rootStateNode) {
  const routeTransitions = [];
  const collectRoutes = (states) => {
    Object.values(states).forEach((sn) => {
      if (sn.config.route && sn.config.id) {
        const routeId = sn.config.id;
        const userGuard = sn.config.route.guard;
        const routeMatches = ({
          event
        }) => event.to === `#${routeId}`;
        const transition = {
          ...sn.config.route,
          guard: userGuard ? and([routeMatches, userGuard]) : routeMatches,
          target: `#${routeId}`
        };
        routeTransitions.push(formatTransition(rootStateNode, "xstate.route", transition));
      }
      if (sn.states) {
        collectRoutes(sn.states);
      }
    });
  };
  collectRoutes(rootStateNode.states);
  if (routeTransitions.length > 0) {
    rootStateNode.transitions.set("xstate.route", routeTransitions);
  }
}
function formatInitialTransition(stateNode, _target) {
  const resolvedTarget = typeof _target === "string" ? stateNode.states[_target] : _target ? stateNode.states[_target.target] : void 0;
  if (!resolvedTarget && _target) {
    throw new Error(
      // oxlint-disable-next-line typescript/restrict-template-expressions, typescript/no-base-to-string
      `Initial state node "${_target}" not found on parent state node #${stateNode.id}`
    );
  }
  const transition = {
    source: stateNode,
    actions: !_target || typeof _target === "string" ? [] : toArray(_target.actions),
    eventType: null,
    reenter: false,
    target: resolvedTarget ? [resolvedTarget] : [],
    meta: typeof _target === "object" ? _target.meta : void 0,
    description: typeof _target === "object" ? _target.description : void 0,
    toJSON: () => ({
      ...transition,
      source: `#${stateNode.id}`,
      target: resolvedTarget ? [`#${resolvedTarget.id}`] : []
    })
  };
  return transition;
}
function resolveTarget(stateNode, targets) {
  if (targets === void 0) {
    return void 0;
  }
  return targets.map((target) => {
    if (typeof target !== "string") {
      return target;
    }
    if (isStateId(target)) {
      return stateNode.machine.getStateNodeById(target);
    }
    const isInternalTarget = target[0] === STATE_DELIMITER;
    if (isInternalTarget && !stateNode.parent) {
      return getStateNodeByPath(stateNode, target.slice(1));
    }
    const resolvedTarget = isInternalTarget ? stateNode.key + target : target;
    if (stateNode.parent) {
      try {
        const targetStateNode = getStateNodeByPath(stateNode.parent, resolvedTarget);
        return targetStateNode;
      } catch (err) {
        throw new Error(`Invalid transition definition for state node '${stateNode.id}':
${err.message}`);
      }
    } else {
      throw new Error(`Invalid target: "${target}" is not a valid target from the root node. Did you mean ".${target}"?`);
    }
  });
}
function resolveHistoryDefaultTransition(stateNode) {
  const normalizedTarget = normalizeTarget(stateNode.config.target);
  if (!normalizedTarget) {
    if (stateNode.parent.type === "parallel") {
      return {
        target: [stateNode.parent]
      };
    }
    return stateNode.parent.initial;
  }
  return {
    target: normalizedTarget.map((t) => typeof t === "string" ? getStateNodeByPath(stateNode.parent, t) : t)
  };
}
function isHistoryNode(stateNode) {
  return stateNode.type === "history";
}
function getInitialStateNodesWithTheirAncestors(stateNode) {
  const states = getInitialStateNodes(stateNode);
  for (const initialState of states) {
    for (const ancestor of getProperAncestors(initialState, stateNode)) {
      states.add(ancestor);
    }
  }
  return states;
}
function getInitialStateNodes(stateNode) {
  const set = /* @__PURE__ */ new Set();
  function iter(descStateNode) {
    if (set.has(descStateNode)) {
      return;
    }
    set.add(descStateNode);
    if (descStateNode.type === "compound") {
      iter(descStateNode.initial.target[0]);
    } else if (descStateNode.type === "parallel") {
      for (const child of getChildren(descStateNode)) {
        iter(child);
      }
    }
  }
  iter(stateNode);
  return set;
}
function getStateNode(stateNode, stateKey) {
  if (isStateId(stateKey)) {
    return stateNode.machine.getStateNodeById(stateKey);
  }
  if (!stateNode.states) {
    throw new Error(`Unable to retrieve child state '${stateKey}' from '${stateNode.id}'; no child states exist.`);
  }
  const result = stateNode.states[stateKey];
  if (!result) {
    throw new Error(`Child state '${stateKey}' does not exist on '${stateNode.id}'`);
  }
  return result;
}
function getStateNodeByPath(stateNode, statePath) {
  if (typeof statePath === "string" && isStateId(statePath)) {
    try {
      return stateNode.machine.getStateNodeById(statePath);
    } catch {
    }
  }
  const arrayStatePath = toStatePath(statePath).slice();
  let currentStateNode = stateNode;
  while (arrayStatePath.length) {
    const key = arrayStatePath.shift();
    if (!key.length) {
      break;
    }
    currentStateNode = getStateNode(currentStateNode, key);
  }
  return currentStateNode;
}
function getStateNodes(stateNode, stateValue) {
  if (typeof stateValue === "string") {
    const childStateNode = stateNode.states[stateValue];
    if (!childStateNode) {
      throw new Error(`State '${stateValue}' does not exist on '${stateNode.id}'`);
    }
    return [stateNode, childStateNode];
  }
  const childStateKeys = Object.keys(stateValue);
  const childStateNodes = childStateKeys.map((subStateKey) => getStateNode(stateNode, subStateKey)).filter(Boolean);
  return [stateNode.machine.root, stateNode].concat(childStateNodes, childStateKeys.reduce((allSubStateNodes, subStateKey) => {
    const subStateNode = getStateNode(stateNode, subStateKey);
    if (!subStateNode) {
      return allSubStateNodes;
    }
    const subStateNodes = getStateNodes(subStateNode, stateValue[subStateKey]);
    return allSubStateNodes.concat(subStateNodes);
  }, []));
}
function transitionAtomicNode(stateNode, stateValue, snapshot2, event) {
  const childStateNode = getStateNode(stateNode, stateValue);
  const next = childStateNode.next(snapshot2, event);
  if (!next || !next.length) {
    return stateNode.next(snapshot2, event);
  }
  return next;
}
function transitionCompoundNode(stateNode, stateValue, snapshot2, event) {
  const subStateKeys = Object.keys(stateValue);
  const childStateNode = getStateNode(stateNode, subStateKeys[0]);
  const next = transitionNode(childStateNode, stateValue[subStateKeys[0]], snapshot2, event);
  if (!next || !next.length) {
    return stateNode.next(snapshot2, event);
  }
  return next;
}
function transitionParallelNode(stateNode, stateValue, snapshot2, event) {
  const allInnerTransitions = [];
  for (const subStateKey of Object.keys(stateValue)) {
    const subStateValue = stateValue[subStateKey];
    if (!subStateValue) {
      continue;
    }
    const subStateNode = getStateNode(stateNode, subStateKey);
    const innerTransitions = transitionNode(subStateNode, subStateValue, snapshot2, event);
    if (innerTransitions) {
      allInnerTransitions.push(...innerTransitions);
    }
  }
  if (!allInnerTransitions.length) {
    return stateNode.next(snapshot2, event);
  }
  return allInnerTransitions;
}
function transitionNode(stateNode, stateValue, snapshot2, event) {
  if (typeof stateValue === "string") {
    return transitionAtomicNode(stateNode, stateValue, snapshot2, event);
  }
  if (Object.keys(stateValue).length === 1) {
    return transitionCompoundNode(stateNode, stateValue, snapshot2, event);
  }
  return transitionParallelNode(stateNode, stateValue, snapshot2, event);
}
function getHistoryNodes(stateNode) {
  return Object.keys(stateNode.states).map((key) => stateNode.states[key]).filter((sn) => sn.type === "history");
}
function isDescendant(childStateNode, parentStateNode) {
  let marker = childStateNode;
  while (marker.parent && marker.parent !== parentStateNode) {
    marker = marker.parent;
  }
  return marker.parent === parentStateNode;
}
function hasIntersection(s1, s2) {
  const set1 = new Set(s1);
  const set2 = new Set(s2);
  for (const item of set1) {
    if (set2.has(item)) {
      return true;
    }
  }
  for (const item of set2) {
    if (set1.has(item)) {
      return true;
    }
  }
  return false;
}
function removeConflictingTransitions(enabledTransitions, stateNodeSet, historyValue) {
  const filteredTransitions = /* @__PURE__ */ new Set();
  for (const t1 of enabledTransitions) {
    let t1Preempted = false;
    const transitionsToRemove = /* @__PURE__ */ new Set();
    for (const t2 of filteredTransitions) {
      if (hasIntersection(computeExitSet([t1], stateNodeSet, historyValue), computeExitSet([t2], stateNodeSet, historyValue))) {
        if (isDescendant(t1.source, t2.source)) {
          transitionsToRemove.add(t2);
        } else {
          t1Preempted = true;
          break;
        }
      }
    }
    if (!t1Preempted) {
      for (const t3 of transitionsToRemove) {
        filteredTransitions.delete(t3);
      }
      filteredTransitions.add(t1);
    }
  }
  return Array.from(filteredTransitions);
}
function findLeastCommonAncestor(stateNodes) {
  const [head, ...tail] = stateNodes;
  for (const ancestor of getProperAncestors(head, void 0)) {
    if (tail.every((sn) => isDescendant(sn, ancestor))) {
      return ancestor;
    }
  }
}
function getEffectiveTargetStates(transition, historyValue) {
  if (!transition.target) {
    return [];
  }
  const targets = /* @__PURE__ */ new Set();
  for (const targetNode of transition.target) {
    if (isHistoryNode(targetNode)) {
      if (historyValue[targetNode.id]) {
        for (const node of historyValue[targetNode.id]) {
          targets.add(node);
        }
      } else {
        for (const node of getEffectiveTargetStates(resolveHistoryDefaultTransition(targetNode), historyValue)) {
          targets.add(node);
        }
      }
    } else {
      targets.add(targetNode);
    }
  }
  return [...targets];
}
function getTransitionDomain(transition, historyValue) {
  const targetStates = getEffectiveTargetStates(transition, historyValue);
  if (!targetStates) {
    return;
  }
  if (!transition.reenter && targetStates.every((target) => target === transition.source || isDescendant(target, transition.source))) {
    return transition.source;
  }
  const lca = findLeastCommonAncestor(targetStates.concat(transition.source));
  if (lca) {
    return lca;
  }
  if (transition.reenter) {
    return;
  }
  return transition.source.machine.root;
}
function computeExitSet(transitions, stateNodeSet, historyValue) {
  const statesToExit = /* @__PURE__ */ new Set();
  for (const t of transitions) {
    if (t.target?.length) {
      const domain = getTransitionDomain(t, historyValue);
      if (t.reenter && t.source === domain) {
        statesToExit.add(domain);
      }
      for (const stateNode of stateNodeSet) {
        if (isDescendant(stateNode, domain)) {
          statesToExit.add(stateNode);
        }
      }
    }
  }
  return [...statesToExit];
}
function areStateNodeCollectionsEqual(prevStateNodes, nextStateNodeSet) {
  if (prevStateNodes.length !== nextStateNodeSet.size) {
    return false;
  }
  for (const node of prevStateNodes) {
    if (!nextStateNodeSet.has(node)) {
      return false;
    }
  }
  return true;
}
function initialMicrostep(root, preInitialState, actorScope, initEvent, internalQueue) {
  return microstep([{
    target: [...getInitialStateNodes(root)],
    source: root,
    reenter: true,
    actions: [],
    eventType: null,
    toJSON: null
  }], preInitialState, actorScope, initEvent, true, internalQueue);
}
function microstep(transitions, currentSnapshot, actorScope, event, isInitial, internalQueue) {
  const actions = [];
  if (!transitions.length) {
    return [currentSnapshot, actions];
  }
  const originalExecutor = actorScope.actionExecutor;
  actorScope.actionExecutor = (action) => {
    actions.push(action);
    originalExecutor(action);
  };
  try {
    const mutStateNodeSet = new Set(currentSnapshot._nodes);
    let historyValue = currentSnapshot.historyValue;
    const filteredTransitions = removeConflictingTransitions(transitions, mutStateNodeSet, historyValue);
    let nextState = currentSnapshot;
    if (!isInitial) {
      [nextState, historyValue] = exitStates(nextState, event, actorScope, filteredTransitions, mutStateNodeSet, historyValue, internalQueue, actorScope.actionExecutor);
    }
    nextState = resolveActionsAndContext(nextState, event, actorScope, filteredTransitions.flatMap((t) => t.actions), internalQueue, void 0);
    nextState = enterStates(nextState, event, actorScope, filteredTransitions, mutStateNodeSet, internalQueue, historyValue, isInitial);
    const nextStateNodes = [...mutStateNodeSet];
    if (nextState.status === "done") {
      nextState = resolveActionsAndContext(nextState, event, actorScope, nextStateNodes.sort((a, b) => b.order - a.order).flatMap((state) => state.exit), internalQueue, void 0);
    }
    try {
      if (historyValue === currentSnapshot.historyValue && areStateNodeCollectionsEqual(currentSnapshot._nodes, mutStateNodeSet)) {
        return [nextState, actions];
      }
      return [cloneMachineSnapshot(nextState, {
        _nodes: nextStateNodes,
        historyValue
      }), actions];
    } catch (e) {
      throw e;
    }
  } finally {
    actorScope.actionExecutor = originalExecutor;
  }
}
function getMachineOutput(snapshot2, event, actorScope, rootNode, rootCompletionNode) {
  if (rootNode.output === void 0) {
    return;
  }
  const doneStateEvent = createDoneStateEvent(rootCompletionNode.id, rootCompletionNode.output !== void 0 && rootCompletionNode.parent ? resolveOutput(rootCompletionNode.output, snapshot2.context, event, actorScope.self) : void 0);
  return resolveOutput(rootNode.output, snapshot2.context, doneStateEvent, actorScope.self);
}
function enterStates(currentSnapshot, event, actorScope, filteredTransitions, mutStateNodeSet, internalQueue, historyValue, isInitial) {
  let nextSnapshot = currentSnapshot;
  const statesToEnter = /* @__PURE__ */ new Set();
  const statesForDefaultEntry = /* @__PURE__ */ new Set();
  computeEntrySet(filteredTransitions, historyValue, statesForDefaultEntry, statesToEnter);
  if (isInitial) {
    statesForDefaultEntry.add(currentSnapshot.machine.root);
  }
  const completedNodes = /* @__PURE__ */ new Set();
  for (const stateNodeToEnter of [...statesToEnter].sort((a, b) => a.order - b.order)) {
    mutStateNodeSet.add(stateNodeToEnter);
    const actions = [];
    actions.push(...stateNodeToEnter.entry);
    for (const invokeDef of stateNodeToEnter.invoke) {
      actions.push(spawnChild(invokeDef.src, {
        ...invokeDef,
        syncSnapshot: !!invokeDef.onSnapshot
      }));
    }
    if (statesForDefaultEntry.has(stateNodeToEnter)) {
      const initialActions = stateNodeToEnter.initial.actions;
      actions.push(...initialActions);
    }
    nextSnapshot = resolveActionsAndContext(nextSnapshot, event, actorScope, actions, internalQueue, stateNodeToEnter.invoke.map((invokeDef) => invokeDef.id));
    if (stateNodeToEnter.type === "final") {
      const parent2 = stateNodeToEnter.parent;
      let ancestorMarker = parent2?.type === "parallel" ? parent2 : parent2?.parent;
      let rootCompletionNode = ancestorMarker || stateNodeToEnter;
      if (parent2?.type === "compound") {
        internalQueue.push(createDoneStateEvent(parent2.id, stateNodeToEnter.output !== void 0 ? resolveOutput(stateNodeToEnter.output, nextSnapshot.context, event, actorScope.self) : void 0));
      }
      while (ancestorMarker?.type === "parallel" && !completedNodes.has(ancestorMarker) && isInFinalState(mutStateNodeSet, ancestorMarker)) {
        completedNodes.add(ancestorMarker);
        internalQueue.push(createDoneStateEvent(ancestorMarker.id));
        rootCompletionNode = ancestorMarker;
        ancestorMarker = ancestorMarker.parent;
      }
      if (ancestorMarker) {
        continue;
      }
      nextSnapshot = cloneMachineSnapshot(nextSnapshot, {
        status: "done",
        output: getMachineOutput(nextSnapshot, event, actorScope, nextSnapshot.machine.root, rootCompletionNode)
      });
    }
  }
  return nextSnapshot;
}
function computeEntrySet(transitions, historyValue, statesForDefaultEntry, statesToEnter) {
  for (const t of transitions) {
    const domain = getTransitionDomain(t, historyValue);
    for (const s of t.target || []) {
      if (!isHistoryNode(s) && // if the target is different than the source then it will *definitely* be entered
      (t.source !== s || // we know that the domain can't lie within the source
      // if it's different than the source then it's outside of it and it means that the target has to be entered as well
      t.source !== domain || // reentering transitions always enter the target, even if it's the source itself
      t.reenter)) {
        statesToEnter.add(s);
        statesForDefaultEntry.add(s);
      }
      addDescendantStatesToEnter(s, historyValue, statesForDefaultEntry, statesToEnter);
    }
    const targetStates = getEffectiveTargetStates(t, historyValue);
    for (const s of targetStates) {
      const ancestors = getProperAncestors(s, domain);
      if (domain?.type === "parallel") {
        ancestors.push(domain);
      }
      addAncestorStatesToEnter(statesToEnter, historyValue, statesForDefaultEntry, ancestors, !t.source.parent && t.reenter ? void 0 : domain);
    }
  }
}
function addDescendantStatesToEnter(stateNode, historyValue, statesForDefaultEntry, statesToEnter) {
  if (isHistoryNode(stateNode)) {
    if (historyValue[stateNode.id]) {
      const historyStateNodes = historyValue[stateNode.id];
      for (const s of historyStateNodes) {
        statesToEnter.add(s);
        addDescendantStatesToEnter(s, historyValue, statesForDefaultEntry, statesToEnter);
      }
      for (const s of historyStateNodes) {
        addProperAncestorStatesToEnter(s, stateNode.parent, statesToEnter, historyValue, statesForDefaultEntry);
      }
    } else {
      const historyDefaultTransition = resolveHistoryDefaultTransition(stateNode);
      for (const s of historyDefaultTransition.target) {
        statesToEnter.add(s);
        if (historyDefaultTransition === stateNode.parent?.initial) {
          statesForDefaultEntry.add(stateNode.parent);
        }
        addDescendantStatesToEnter(s, historyValue, statesForDefaultEntry, statesToEnter);
      }
      for (const s of historyDefaultTransition.target) {
        addProperAncestorStatesToEnter(s, stateNode.parent, statesToEnter, historyValue, statesForDefaultEntry);
      }
    }
  } else {
    if (stateNode.type === "compound") {
      const [initialState] = stateNode.initial.target;
      if (!isHistoryNode(initialState)) {
        statesToEnter.add(initialState);
        statesForDefaultEntry.add(initialState);
      }
      addDescendantStatesToEnter(initialState, historyValue, statesForDefaultEntry, statesToEnter);
      addProperAncestorStatesToEnter(initialState, stateNode, statesToEnter, historyValue, statesForDefaultEntry);
    } else {
      if (stateNode.type === "parallel") {
        for (const child of getChildren(stateNode).filter((sn) => !isHistoryNode(sn))) {
          if (![...statesToEnter].some((s) => isDescendant(s, child))) {
            if (!isHistoryNode(child)) {
              statesToEnter.add(child);
              statesForDefaultEntry.add(child);
            }
            addDescendantStatesToEnter(child, historyValue, statesForDefaultEntry, statesToEnter);
          }
        }
      }
    }
  }
}
function addAncestorStatesToEnter(statesToEnter, historyValue, statesForDefaultEntry, ancestors, reentrancyDomain) {
  for (const anc of ancestors) {
    if (!reentrancyDomain || isDescendant(anc, reentrancyDomain)) {
      statesToEnter.add(anc);
    }
    if (anc.type === "parallel") {
      for (const child of getChildren(anc).filter((sn) => !isHistoryNode(sn))) {
        if (![...statesToEnter].some((s) => isDescendant(s, child))) {
          statesToEnter.add(child);
          addDescendantStatesToEnter(child, historyValue, statesForDefaultEntry, statesToEnter);
        }
      }
    }
  }
}
function addProperAncestorStatesToEnter(stateNode, toStateNode, statesToEnter, historyValue, statesForDefaultEntry) {
  addAncestorStatesToEnter(statesToEnter, historyValue, statesForDefaultEntry, getProperAncestors(stateNode, toStateNode));
}
function exitStates(currentSnapshot, event, actorScope, transitions, mutStateNodeSet, historyValue, internalQueue, _actionExecutor) {
  let nextSnapshot = currentSnapshot;
  const statesToExit = computeExitSet(transitions, mutStateNodeSet, historyValue);
  statesToExit.sort((a, b) => b.order - a.order);
  let changedHistory;
  for (const exitStateNode of statesToExit) {
    for (const historyNode of getHistoryNodes(exitStateNode)) {
      let predicate;
      if (historyNode.history === "deep") {
        predicate = (sn) => isAtomicStateNode(sn) && isDescendant(sn, exitStateNode);
      } else {
        predicate = (sn) => {
          return sn.parent === exitStateNode;
        };
      }
      changedHistory ??= {
        ...historyValue
      };
      changedHistory[historyNode.id] = Array.from(mutStateNodeSet).filter(predicate);
    }
  }
  for (const s of statesToExit) {
    nextSnapshot = resolveActionsAndContext(nextSnapshot, event, actorScope, [...s.exit, ...s.invoke.map((def) => stopChild(def.id))], internalQueue, void 0);
    mutStateNodeSet.delete(s);
  }
  return [nextSnapshot, changedHistory || historyValue];
}
function getAction(machine, actionType) {
  return machine.implementations.actions[actionType];
}
function resolveAndExecuteActionsWithContext(currentSnapshot, event, actorScope, actions, extra, retries) {
  const {
    machine
  } = currentSnapshot;
  let intermediateSnapshot = currentSnapshot;
  for (const action of actions) {
    const isInline = typeof action === "function";
    const resolvedAction = isInline ? action : (
      // the existing type of `.actions` assumes non-nullable `TExpressionAction`
      // it's fine to cast this here to get a common type and lack of errors in the rest of the code
      // our logic below makes sure that we call those 2 "variants" correctly
      getAction(machine, typeof action === "string" ? action : action.type)
    );
    const actionArgs = {
      context: intermediateSnapshot.context,
      event,
      self: actorScope.self,
      system: actorScope.system
    };
    const actionParams = isInline || typeof action === "string" ? void 0 : "params" in action ? typeof action.params === "function" ? action.params({
      context: intermediateSnapshot.context,
      event
    }) : action.params : void 0;
    if (!resolvedAction || !("resolve" in resolvedAction)) {
      actorScope.actionExecutor({
        type: typeof action === "string" ? action : typeof action === "object" ? action.type : action.name || "(anonymous)",
        info: actionArgs,
        params: actionParams,
        exec: resolvedAction
      });
      continue;
    }
    const builtinAction = resolvedAction;
    const [nextState, params, actions2] = builtinAction.resolve(
      actorScope,
      intermediateSnapshot,
      actionArgs,
      actionParams,
      resolvedAction,
      // this holds all params
      extra
    );
    intermediateSnapshot = nextState;
    if ("retryResolve" in builtinAction) {
      retries?.push([builtinAction, params]);
    }
    if ("execute" in builtinAction) {
      actorScope.actionExecutor({
        type: builtinAction.type,
        info: actionArgs,
        params,
        exec: builtinAction.execute.bind(null, actorScope, params)
      });
    }
    if (actions2) {
      intermediateSnapshot = resolveAndExecuteActionsWithContext(intermediateSnapshot, event, actorScope, actions2, extra, retries);
    }
  }
  return intermediateSnapshot;
}
function resolveActionsAndContext(currentSnapshot, event, actorScope, actions, internalQueue, deferredActorIds) {
  const retries = deferredActorIds ? [] : void 0;
  const nextState = resolveAndExecuteActionsWithContext(currentSnapshot, event, actorScope, actions, {
    internalQueue,
    deferredActorIds
  }, retries);
  retries?.forEach(([builtinAction, params]) => {
    builtinAction.retryResolve(actorScope, nextState, params);
  });
  return nextState;
}
function macrostep(snapshot2, event, actorScope, internalQueue) {
  let nextSnapshot = snapshot2;
  const microsteps = [];
  function addMicrostep(step, event2, transitions) {
    actorScope.system._sendInspectionEvent({
      type: "@xstate.microstep",
      actorRef: actorScope.self,
      event: event2,
      snapshot: step[0],
      _transitions: transitions
    });
    microsteps.push(step);
  }
  if (event.type === XSTATE_STOP) {
    nextSnapshot = cloneMachineSnapshot(stopChildren(nextSnapshot, event, actorScope), {
      status: "stopped"
    });
    addMicrostep([nextSnapshot, []], event, []);
    return {
      snapshot: nextSnapshot,
      microsteps
    };
  }
  let nextEvent = event;
  if (nextEvent.type !== XSTATE_INIT) {
    const currentEvent = nextEvent;
    const isErr = isErrorActorEvent(currentEvent);
    const transitions = selectTransitions(currentEvent, nextSnapshot);
    if (isErr && !transitions.length) {
      nextSnapshot = cloneMachineSnapshot(stopChildren(nextSnapshot, currentEvent, actorScope), {
        status: "error",
        error: currentEvent.error
      });
      addMicrostep([nextSnapshot, []], currentEvent, []);
      return {
        snapshot: nextSnapshot,
        microsteps
      };
    }
    const step = microstep(
      transitions,
      snapshot2,
      actorScope,
      nextEvent,
      false,
      // isInitial
      internalQueue
    );
    nextSnapshot = step[0];
    addMicrostep(step, currentEvent, transitions);
  }
  let shouldSelectEventlessTransitions = true;
  const maxIterations = snapshot2.machine.options?.maxIterations ?? Infinity;
  let iterationCount = 0;
  while (nextSnapshot.status === "active") {
    iterationCount++;
    if (iterationCount > maxIterations) {
      throw new Error(`Infinite loop detected: the machine has processed more than ${maxIterations} microsteps without reaching a stable state. This usually happens when there's a cycle of transitions (e.g., eventless transitions or raised events causing state A -> B -> C -> A).`);
    }
    let enabledTransitions = shouldSelectEventlessTransitions ? selectEventlessTransitions(nextSnapshot, nextEvent) : [];
    const previousState = enabledTransitions.length ? nextSnapshot : void 0;
    if (!enabledTransitions.length) {
      if (!internalQueue.length) {
        break;
      }
      nextEvent = internalQueue.shift();
      enabledTransitions = selectTransitions(nextEvent, nextSnapshot);
    }
    const step = microstep(enabledTransitions, nextSnapshot, actorScope, nextEvent, false, internalQueue);
    nextSnapshot = step[0];
    shouldSelectEventlessTransitions = nextSnapshot !== previousState;
    addMicrostep(step, nextEvent, enabledTransitions);
  }
  if (nextSnapshot.status !== "active") {
    stopChildren(nextSnapshot, nextEvent, actorScope);
  }
  return {
    snapshot: nextSnapshot,
    microsteps
  };
}
function stopChildren(nextState, event, actorScope) {
  return resolveActionsAndContext(nextState, event, actorScope, Object.values(nextState.children).map((child) => stopChild(child)), [], void 0);
}
function selectTransitions(event, nextState) {
  return nextState.machine.getTransitionData(nextState, event);
}
function selectEventlessTransitions(nextState, event) {
  const enabledTransitionSet = /* @__PURE__ */ new Set();
  const atomicStates = nextState._nodes.filter(isAtomicStateNode);
  for (const stateNode of atomicStates) {
    loop: for (const s of [stateNode].concat(getProperAncestors(stateNode, void 0))) {
      if (!s.always) {
        continue;
      }
      for (const transition of s.always) {
        if (transition.guard === void 0 || evaluateGuard(transition.guard, nextState.context, event, nextState)) {
          enabledTransitionSet.add(transition);
          break loop;
        }
      }
    }
  }
  return removeConflictingTransitions(Array.from(enabledTransitionSet), new Set(nextState._nodes), nextState.historyValue);
}
function resolveStateValue(rootNode, stateValue) {
  const allStateNodes = getAllStateNodes(getStateNodes(rootNode, stateValue));
  return getStateValue(rootNode, [...allStateNodes]);
}
function isMachineSnapshot(value) {
  return !!value && typeof value === "object" && "machine" in value && "value" in value;
}
var machineSnapshotMatches = function matches(testValue) {
  return matchesState(testValue, this.value);
};
var machineSnapshotHasTag = function hasTag(tag) {
  return this.tags.has(tag);
};
var machineSnapshotCan = function can(event) {
  const transitionData = this.machine.getTransitionData(this, event);
  return !!transitionData?.length && // Check that at least one transition is not forbidden
  transitionData.some((t) => t.target !== void 0 || t.actions.length);
};
var machineSnapshotToJSON = function toJSON() {
  const {
    _nodes: nodes,
    tags,
    machine,
    getMeta: getMeta2,
    toJSON: toJSON2,
    can: can2,
    hasTag: hasTag2,
    matches: matches2,
    ...jsonValues
  } = this;
  return {
    ...jsonValues,
    tags: Array.from(tags)
  };
};
var machineSnapshotGetMeta = function getMeta() {
  return this._nodes.reduce((acc, stateNode) => {
    if (stateNode.meta !== void 0) {
      acc[stateNode.id] = stateNode.meta;
    }
    return acc;
  }, {});
};
function createMachineSnapshot(config, machine) {
  return {
    status: config.status,
    output: config.output,
    error: config.error,
    machine,
    context: config.context,
    _nodes: config._nodes,
    value: getStateValue(machine.root, config._nodes),
    tags: new Set(config._nodes.flatMap((sn) => sn.tags)),
    children: config.children,
    historyValue: config.historyValue || {},
    matches: machineSnapshotMatches,
    hasTag: machineSnapshotHasTag,
    can: machineSnapshotCan,
    getMeta: machineSnapshotGetMeta,
    toJSON: machineSnapshotToJSON
  };
}
function cloneMachineSnapshot(snapshot2, config = {}) {
  return createMachineSnapshot({
    ...snapshot2,
    ...config
  }, snapshot2.machine);
}
function serializeHistoryValue(historyValue) {
  if (typeof historyValue !== "object" || historyValue === null) {
    return {};
  }
  const result = {};
  for (const key in historyValue) {
    const value = historyValue[key];
    if (Array.isArray(value)) {
      result[key] = value.map((item) => ({
        id: item.id
      }));
    }
  }
  return result;
}
function getPersistedSnapshot(snapshot2, options) {
  const {
    _nodes: nodes,
    tags,
    machine,
    children,
    context,
    can: can2,
    hasTag: hasTag2,
    matches: matches2,
    getMeta: getMeta2,
    toJSON: toJSON2,
    ...jsonValues
  } = snapshot2;
  const childrenJson = {};
  for (const id in children) {
    const child = children[id];
    childrenJson[id] = {
      snapshot: child.getPersistedSnapshot(options),
      src: child.src,
      systemId: child.systemId,
      syncSnapshot: child._syncSnapshot
    };
  }
  const persisted = {
    ...jsonValues,
    context: persistContext(context),
    children: childrenJson,
    historyValue: serializeHistoryValue(jsonValues.historyValue)
  };
  return persisted;
}
function persistContext(contextPart) {
  let copy;
  for (const key in contextPart) {
    const value = contextPart[key];
    if (value && typeof value === "object") {
      if ("sessionId" in value && "send" in value && "ref" in value) {
        copy ??= Array.isArray(contextPart) ? contextPart.slice() : {
          ...contextPart
        };
        copy[key] = {
          xstate$$type: $$ACTOR_TYPE,
          id: value.id
        };
      } else {
        const result = persistContext(value);
        if (result !== value) {
          copy ??= Array.isArray(contextPart) ? contextPart.slice() : {
            ...contextPart
          };
          copy[key] = result;
        }
      }
    }
  }
  return copy ?? contextPart;
}
function resolveRaise(_, snapshot2, args, actionParams, {
  event: eventOrExpr,
  id,
  delay
}, {
  internalQueue
}) {
  const delaysMap = snapshot2.machine.implementations.delays;
  if (typeof eventOrExpr === "string") {
    throw new Error(
      // oxlint-disable-next-line typescript/restrict-template-expressions
      `Only event objects may be used with raise; use raise({ type: "${eventOrExpr}" }) instead`
    );
  }
  const resolvedEvent = typeof eventOrExpr === "function" ? eventOrExpr(args, actionParams) : eventOrExpr;
  let resolvedDelay;
  if (typeof delay === "string") {
    const configDelay = delaysMap && delaysMap[delay];
    resolvedDelay = typeof configDelay === "function" ? configDelay(args, actionParams) : configDelay;
  } else {
    resolvedDelay = typeof delay === "function" ? delay(args, actionParams) : delay;
  }
  if (typeof resolvedDelay !== "number") {
    internalQueue.push(resolvedEvent);
  }
  return [snapshot2, {
    event: resolvedEvent,
    id,
    delay: resolvedDelay
  }, void 0];
}
function executeRaise(actorScope, params) {
  const {
    event,
    delay,
    id
  } = params;
  if (typeof delay === "number") {
    actorScope.defer(() => {
      const self2 = actorScope.self;
      actorScope.system.scheduler.schedule(self2, self2, event, delay, id);
    });
    return;
  }
}
function raise(eventOrExpr, options) {
  function raise2(_args, _params) {
  }
  raise2.type = "xstate.raise";
  raise2.event = eventOrExpr;
  raise2.id = options?.id;
  raise2.delay = options?.delay;
  raise2.resolve = resolveRaise;
  raise2.execute = executeRaise;
  return raise2;
}


function fromTransition(transition, initialContext) {
  return {
    config: transition,
    transition: (snapshot2, event, actorScope) => {
      return {
        ...snapshot2,
        context: transition(snapshot2.context, event, actorScope)
      };
    },
    getInitialSnapshot: (_, input) => {
      return {
        status: "active",
        output: void 0,
        error: void 0,
        context: typeof initialContext === "function" ? initialContext({
          input
        }) : initialContext
      };
    },
    getPersistedSnapshot: (snapshot2) => snapshot2,
    restoreSnapshot: (snapshot2) => snapshot2
  };
}
var emptyLogic = fromTransition((_) => void 0, void 0);


function createSpawner(actorScope, {
  machine,
  context
}, event, spawnedChildren) {
  const spawn = (src, options) => {
    if (typeof src === "string") {
      const logic = resolveReferencedActor(machine, src);
      if (!logic) {
        throw new Error(`Actor logic '${src}' not implemented in machine '${machine.id}'`);
      }
      const actorRef = createActor(logic, {
        id: options?.id,
        parent: actorScope.self,
        syncSnapshot: options?.syncSnapshot,
        input: typeof options?.input === "function" ? options.input({
          context,
          event,
          self: actorScope.self
        }) : options?.input,
        src,
        systemId: options?.systemId
      });
      spawnedChildren[actorRef.id] = actorRef;
      return actorRef;
    } else {
      const actorRef = createActor(src, {
        id: options?.id,
        parent: actorScope.self,
        syncSnapshot: options?.syncSnapshot,
        input: options?.input,
        src,
        systemId: options?.systemId
      });
      return actorRef;
    }
  };
  return (src, options) => {
    const actorRef = spawn(src, options);
    spawnedChildren[actorRef.id] = actorRef;
    actorScope.defer(() => {
      if (actorRef._processingStatus === ProcessingStatus.Stopped) {
        return;
      }
      actorRef.start();
    });
    return actorRef;
  };
}
function resolveAssign(actorScope, snapshot2, actionArgs, actionParams, {
  assignment
}) {
  if (!snapshot2.context) {
    throw new Error("Cannot assign to undefined `context`. Ensure that `context` is defined in the machine config.");
  }
  const spawnedChildren = {};
  const assignArgs = {
    context: snapshot2.context,
    event: actionArgs.event,
    spawn: createSpawner(actorScope, snapshot2, actionArgs.event, spawnedChildren),
    self: actorScope.self,
    system: actorScope.system
  };
  let partialUpdate = {};
  if (typeof assignment === "function") {
    partialUpdate = assignment(assignArgs, actionParams);
  } else {
    for (const key of Object.keys(assignment)) {
      const propAssignment = assignment[key];
      partialUpdate[key] = typeof propAssignment === "function" ? propAssignment(assignArgs, actionParams) : propAssignment;
    }
  }
  const updatedContext = Object.assign({}, snapshot2.context, partialUpdate);
  return [cloneMachineSnapshot(snapshot2, {
    context: updatedContext,
    children: Object.keys(spawnedChildren).length ? {
      ...snapshot2.children,
      ...spawnedChildren
    } : snapshot2.children
  }), void 0, void 0];
}
function assign(assignment) {
  function assign2(_args, _params) {
  }
  assign2.type = "xstate.assign";
  assign2.assignment = assignment;
  assign2.resolve = resolveAssign;
  return assign2;
}


var cache = /* @__PURE__ */ new WeakMap();
function memo(object2, key, fn) {
  let memoizedData = cache.get(object2);
  if (!memoizedData) {
    memoizedData = {
      [key]: fn()
    };
    cache.set(object2, memoizedData);
  } else if (!(key in memoizedData)) {
    memoizedData[key] = fn();
  }
  return memoizedData[key];
}
var EMPTY_OBJECT = {};
var toSerializableAction = (action) => {
  if (typeof action === "string") {
    return {
      type: action
    };
  }
  if (typeof action === "function") {
    if ("resolve" in action) {
      return {
        type: action.type
      };
    }
    return {
      type: action.name
    };
  }
  return action;
};
var StateNode = class _StateNode {
  constructor(config, options) {
    this.config = config;
    this.key = void 0;
    this.id = void 0;
    this.type = void 0;
    this.path = void 0;
    this.states = void 0;
    this.history = void 0;
    this.entry = void 0;
    this.exit = void 0;
    this.parent = void 0;
    this.machine = void 0;
    this.meta = void 0;
    this.output = void 0;
    this.order = -1;
    this.description = void 0;
    this.tags = [];
    this.transitions = void 0;
    this.always = void 0;
    this.parent = options._parent;
    this.key = options._key;
    this.machine = options._machine;
    this.path = this.parent ? this.parent.path.concat(this.key) : [];
    this.id = this.config.id || [this.machine.id, ...this.path].join(STATE_DELIMITER);
    this.type = this.config.type || (this.config.states && Object.keys(this.config.states).length ? "compound" : this.config.history ? "history" : "atomic");
    this.description = this.config.description;
    this.order = this.machine.idMap.size;
    this.machine.idMap.set(this.id, this);
    this.states = this.config.states ? mapValues(this.config.states, (stateConfig, key) => {
      const stateNode = new _StateNode(stateConfig, {
        _parent: this,
        _key: key,
        _machine: this.machine
      });
      return stateNode;
    }) : EMPTY_OBJECT;
    if (this.type === "compound" && !this.config.initial) {
      throw new Error(`No initial state specified for compound state node "#${this.id}". Try adding { initial: "${Object.keys(this.states)[0]}" } to the state config.`);
    }
    this.history = this.config.history === true ? "shallow" : this.config.history || false;
    this.entry = toArray(this.config.entry).slice();
    this.exit = toArray(this.config.exit).slice();
    this.meta = this.config.meta;
    this.output = this.type === "final" || !this.parent ? this.config.output : void 0;
    this.tags = toArray(config.tags).slice();
  }
  /** @internal */
  _initialize() {
    this.transitions = formatTransitions(this);
    if (this.config.always) {
      this.always = toTransitionConfigArray(this.config.always).map((t) => formatTransition(this, NULL_EVENT, t));
    }
    Object.keys(this.states).forEach((key) => {
      this.states[key]._initialize();
    });
  }
  /** The well-structured state node definition. */
  get definition() {
    return {
      id: this.id,
      key: this.key,
      version: this.machine.version,
      type: this.type,
      initial: this.initial ? {
        target: this.initial.target,
        source: this,
        actions: this.initial.actions.map(toSerializableAction),
        eventType: null,
        reenter: false,
        meta: this.initial.meta,
        description: this.initial.description,
        toJSON: () => ({
          target: this.initial.target.map((t) => `#${t.id}`),
          source: `#${this.id}`,
          actions: this.initial.actions.map(toSerializableAction),
          eventType: null,
          meta: this.initial.meta,
          description: this.initial.description
        })
      } : void 0,
      history: this.history,
      states: mapValues(this.states, (state) => state.definition),
      on: this.on,
      transitions: [...this.transitions.values()].flat().map((t) => ({
        ...t,
        actions: t.actions.map(toSerializableAction)
      })),
      entry: this.entry.map(toSerializableAction),
      exit: this.exit.map(toSerializableAction),
      meta: this.meta,
      order: this.order || -1,
      output: this.output,
      invoke: this.invoke,
      description: this.description,
      tags: this.tags
    };
  }
  /** @internal */
  toJSON() {
    return this.definition;
  }
  /** The logic invoked as actors by this state node. */
  get invoke() {
    return memo(this, "invoke", () => toArray(this.config.invoke).map((invokeConfig, i) => {
      const {
        src,
        systemId
      } = invokeConfig;
      const resolvedId = invokeConfig.id ?? createInvokeId(this.id, i);
      const sourceName = typeof src === "string" ? src : `xstate.invoke.${createInvokeId(this.id, i)}`;
      return {
        ...invokeConfig,
        src: sourceName,
        id: resolvedId,
        systemId,
        toJSON() {
          const {
            onDone,
            onError,
            ...invokeDefValues
          } = invokeConfig;
          return {
            ...invokeDefValues,
            type: "xstate.invoke",
            src: sourceName,
            id: resolvedId
          };
        }
      };
    }));
  }
  /** The mapping of events to transitions. */
  get on() {
    return memo(this, "on", () => {
      const transitions = this.transitions;
      return [...transitions].flatMap(([descriptor, t]) => t.map((t2) => [descriptor, t2])).reduce((map, [descriptor, transition]) => {
        map[descriptor] = map[descriptor] || [];
        map[descriptor].push(transition);
        return map;
      }, {});
    });
  }
  get after() {
    return memo(this, "delayedTransitions", () => getDelayedTransitions(this));
  }
  get initial() {
    return memo(this, "initial", () => formatInitialTransition(this, this.config.initial));
  }
  /** @internal */
  next(snapshot2, event) {
    const eventType = event.type;
    const actions = [];
    let selectedTransition;
    const candidates = memo(this, `candidates-${eventType}`, () => getCandidates(this, eventType));
    for (const candidate of candidates) {
      const {
        guard
      } = candidate;
      const resolvedContext = snapshot2.context;
      let guardPassed = false;
      try {
        guardPassed = !guard || evaluateGuard(guard, resolvedContext, event, snapshot2);
      } catch (err) {
        const guardType = typeof guard === "string" ? guard : typeof guard === "object" ? guard.type : void 0;
        throw new Error(`Unable to evaluate guard ${guardType ? `'${guardType}' ` : ""}in transition for event '${eventType}' in state node '${this.id}':
${err.message}`);
      }
      if (guardPassed) {
        actions.push(...candidate.actions);
        selectedTransition = candidate;
        break;
      }
    }
    return selectedTransition ? [selectedTransition] : void 0;
  }
  /** All the event types accepted by this state node and its descendants. */
  get events() {
    return memo(this, "events", () => {
      const {
        states
      } = this;
      const events = new Set(this.ownEvents);
      if (states) {
        for (const stateId of Object.keys(states)) {
          const state = states[stateId];
          if (state.states) {
            for (const event of state.events) {
              events.add(`${event}`);
            }
          }
        }
      }
      return Array.from(events);
    });
  }
  /**
   * All the events that have transitions directly from this state node.
   *
   * Excludes any inert events.
   */
  get ownEvents() {
    const keys = Object.keys(Object.fromEntries(this.transitions));
    const events = new Set(keys.filter((descriptor) => {
      return this.transitions.get(descriptor).some((transition) => !(!transition.target && !transition.actions.length && !transition.reenter));
    }));
    return Array.from(events);
  }
};
var STATE_IDENTIFIER2 = "#";
var StateMachine = class _StateMachine {
  constructor(config, implementations) {
    this.config = config;
    this.version = void 0;
    this.schemas = void 0;
    this.implementations = void 0;
    this.options = void 0;
    this.__xstatenode = true;
    this.idMap = /* @__PURE__ */ new Map();
    this.root = void 0;
    this.id = void 0;
    this.states = void 0;
    this.events = void 0;
    this.id = config.id || "(machine)";
    this.implementations = {
      actors: implementations?.actors ?? {},
      actions: implementations?.actions ?? {},
      delays: implementations?.delays ?? {},
      guards: implementations?.guards ?? {}
    };
    this.version = this.config.version;
    this.schemas = this.config.schemas;
    this.options = {
      maxIterations: Infinity,
      ...this.config.options
    };
    this.transition = this.transition.bind(this);
    this.getInitialSnapshot = this.getInitialSnapshot.bind(this);
    this.getPersistedSnapshot = this.getPersistedSnapshot.bind(this);
    this.restoreSnapshot = this.restoreSnapshot.bind(this);
    this.start = this.start.bind(this);
    this.root = new StateNode(config, {
      _key: this.id,
      _machine: this
    });
    this.root._initialize();
    formatRouteTransitions(this.root);
    this.states = this.root.states;
    this.events = this.root.events;
  }
  /**
   * Clones this state machine with the provided implementations.
   *
   * @param implementations Options (`actions`, `guards`, `actors`, `delays`) to
   *   recursively merge with the existing options.
   * @returns A new `StateMachine` instance with the provided implementations.
   */
  provide(implementations) {
    const {
      actions,
      guards,
      actors,
      delays
    } = this.implementations;
    return new _StateMachine(this.config, {
      actions: {
        ...actions,
        ...implementations.actions
      },
      guards: {
        ...guards,
        ...implementations.guards
      },
      actors: {
        ...actors,
        ...implementations.actors
      },
      delays: {
        ...delays,
        ...implementations.delays
      }
    });
  }
  resolveState(config) {
    const resolvedStateValue = resolveStateValue(this.root, config.value);
    const nodeSet = getAllStateNodes(getStateNodes(this.root, resolvedStateValue));
    return createMachineSnapshot({
      _nodes: [...nodeSet],
      context: config.context || {},
      children: {},
      status: isInFinalState(nodeSet, this.root) ? "done" : config.status || "active",
      output: config.output,
      error: config.error,
      historyValue: config.historyValue
    }, this);
  }
  /**
   * Determines the next snapshot given the current `snapshot` and received
   * `event`. Calculates a full macrostep from all microsteps.
   *
   * @param snapshot The current snapshot
   * @param event The received event
   */
  transition(snapshot2, event, actorScope) {
    return macrostep(snapshot2, event, actorScope, []).snapshot;
  }
  /**
   * Determines the next state given the current `state` and `event`. Calculates
   * a microstep.
   *
   * @param state The current state
   * @param event The received event
   */
  microstep(snapshot2, event, actorScope) {
    return macrostep(snapshot2, event, actorScope, []).microsteps.map(([s]) => s);
  }
  getTransitionData(snapshot2, event) {
    return transitionNode(this.root, snapshot2.value, snapshot2, event) || [];
  }
  /**
   * The initial state _before_ evaluating any microsteps. This "pre-initial"
   * state is provided to initial actions executed in the initial state.
   *
   * @internal
   */
  _getPreInitialState(actorScope, initEvent, internalQueue) {
    const {
      context
    } = this.config;
    const preInitial = createMachineSnapshot({
      context: typeof context !== "function" && context ? context : {},
      _nodes: [this.root],
      children: {},
      status: "active"
    }, this);
    if (typeof context === "function") {
      const assignment = ({
        spawn,
        event,
        self: self2
      }) => context({
        spawn,
        input: event.input,
        self: self2
      });
      return resolveActionsAndContext(preInitial, initEvent, actorScope, [assign(assignment)], internalQueue, void 0);
    }
    return preInitial;
  }
  /**
   * Returns the initial `State` instance, with reference to `self` as an
   * `ActorRef`.
   */
  getInitialSnapshot(actorScope, input) {
    const initEvent = createInitEvent(input);
    const internalQueue = [];
    let snapshot2 = createMachineSnapshot({
      context: typeof this.config.context !== "function" && this.config.context ? this.config.context : {},
      _nodes: [this.root],
      children: {},
      status: "active"
    }, this);
    try {
      snapshot2 = this._getPreInitialState(actorScope, initEvent, internalQueue);
      const [nextState] = initialMicrostep(this.root, snapshot2, actorScope, initEvent, internalQueue);
      const {
        snapshot: macroState
      } = macrostep(nextState, initEvent, actorScope, internalQueue);
      return macroState;
    } catch (error2) {
      return cloneMachineSnapshot(snapshot2, {
        status: "error",
        error: error2
      });
    }
  }
  start(snapshot2) {
    Object.values(snapshot2.children).forEach((child) => {
      if (child.getSnapshot().status === "active") {
        child.start();
      }
    });
  }
  getStateNodeById(stateId) {
    const fullPath = toStatePath(stateId);
    const relativePath = fullPath.slice(1);
    const resolvedStateId = isStateId(fullPath[0]) ? fullPath[0].slice(STATE_IDENTIFIER2.length) : fullPath[0];
    const stateNode = this.idMap.get(resolvedStateId);
    if (!stateNode) {
      throw new Error(`Child state node '#${resolvedStateId}' does not exist on machine '${this.id}'`);
    }
    return getStateNodeByPath(stateNode, relativePath);
  }
  get definition() {
    return this.root.definition;
  }
  toJSON() {
    return this.definition;
  }
  getPersistedSnapshot(snapshot2, options) {
    return getPersistedSnapshot(snapshot2, options);
  }
  restoreSnapshot(snapshot2, _actorScope) {
    const children = {};
    const snapshotChildren = snapshot2.children;
    Object.keys(snapshotChildren).forEach((actorId) => {
      const actorData = snapshotChildren[actorId];
      const childState = actorData.snapshot;
      const src = actorData.src;
      const logic = typeof src === "string" ? resolveReferencedActor(this, src) : src;
      if (!logic) {
        return;
      }
      const actorRef = createActor(logic, {
        id: actorId,
        parent: _actorScope.self,
        syncSnapshot: actorData.syncSnapshot,
        snapshot: childState,
        src,
        systemId: actorData.systemId
      });
      children[actorId] = actorRef;
    });
    function resolveHistoryReferencedState(root, referenced) {
      if (referenced instanceof StateNode) {
        return referenced;
      }
      try {
        return root.machine.getStateNodeById(referenced.id);
      } catch {
      }
    }
    function reviveHistoryValue(root, historyValue) {
      if (!historyValue || typeof historyValue !== "object") {
        return {};
      }
      const revived = {};
      for (const key in historyValue) {
        const arr = historyValue[key];
        for (const item of arr) {
          const resolved = resolveHistoryReferencedState(root, item);
          if (!resolved) {
            continue;
          }
          revived[key] ??= [];
          revived[key].push(resolved);
        }
      }
      return revived;
    }
    const revivedHistoryValue = reviveHistoryValue(this.root, snapshot2.historyValue);
    const restoredSnapshot = createMachineSnapshot({
      ...snapshot2,
      children,
      _nodes: Array.from(getAllStateNodes(getStateNodes(this.root, snapshot2.value))),
      historyValue: revivedHistoryValue
    }, this);
    const seen2 = /* @__PURE__ */ new Set();
    function reviveContext(contextPart, children2) {
      if (seen2.has(contextPart)) {
        return;
      }
      seen2.add(contextPart);
      for (const key in contextPart) {
        const value = contextPart[key];
        if (value && typeof value === "object") {
          if ("xstate$$type" in value && value.xstate$$type === $$ACTOR_TYPE) {
            contextPart[key] = children2[value.id];
            continue;
          }
          reviveContext(value, children2);
        }
      }
    }
    reviveContext(restoredSnapshot.context, children);
    return restoredSnapshot;
  }
};


function resolveEmit(_, snapshot2, args, actionParams, {
  event: eventOrExpr
}) {
  const resolvedEvent = typeof eventOrExpr === "function" ? eventOrExpr(args, actionParams) : eventOrExpr;
  return [snapshot2, {
    event: resolvedEvent
  }, void 0];
}
function executeEmit(actorScope, {
  event
}) {
  actorScope.defer(() => actorScope.emit(event));
}
function emit(eventOrExpr) {
  function emit2(_args, _params) {
  }
  emit2.type = "xstate.emit";
  emit2.event = eventOrExpr;
  emit2.resolve = resolveEmit;
  emit2.execute = executeEmit;
  return emit2;
}
var SpecialTargets = /* @__PURE__ */ (function(SpecialTargets2) {
  SpecialTargets2["Parent"] = "#_parent";
  SpecialTargets2["Internal"] = "#_internal";
  return SpecialTargets2;
})({});
function resolveSendTo(actorScope, snapshot2, args, actionParams, {
  to,
  event: eventOrExpr,
  id,
  delay
}, extra) {
  const delaysMap = snapshot2.machine.implementations.delays;
  if (typeof eventOrExpr === "string") {
    throw new Error(
      // oxlint-disable-next-line typescript/restrict-template-expressions
      `Only event objects may be used with sendTo; use sendTo({ type: "${eventOrExpr}" }) instead`
    );
  }
  const resolvedEvent = typeof eventOrExpr === "function" ? eventOrExpr(args, actionParams) : eventOrExpr;
  let resolvedDelay;
  if (typeof delay === "string") {
    const configDelay = delaysMap && delaysMap[delay];
    resolvedDelay = typeof configDelay === "function" ? configDelay(args, actionParams) : configDelay;
  } else {
    resolvedDelay = typeof delay === "function" ? delay(args, actionParams) : delay;
  }
  const resolvedTarget = typeof to === "function" ? to(args, actionParams) : to;
  let targetActorRef;
  if (typeof resolvedTarget === "string") {
    if (resolvedTarget === SpecialTargets.Parent) {
      targetActorRef = actorScope.self._parent;
    } else if (resolvedTarget === SpecialTargets.Internal) {
      targetActorRef = actorScope.self;
    } else if (resolvedTarget.startsWith("#_")) {
      targetActorRef = snapshot2.children[resolvedTarget.slice(2)];
    } else {
      targetActorRef = extra.deferredActorIds?.includes(resolvedTarget) ? resolvedTarget : snapshot2.children[resolvedTarget];
    }
    if (!targetActorRef) {
      throw new Error(`Unable to send event to actor '${resolvedTarget}' from machine '${snapshot2.machine.id}'.`);
    }
  } else {
    targetActorRef = resolvedTarget || actorScope.self;
  }
  return [snapshot2, {
    to: targetActorRef,
    targetId: typeof resolvedTarget === "string" ? resolvedTarget : void 0,
    event: resolvedEvent,
    id,
    delay: resolvedDelay
  }, void 0];
}
function retryResolveSendTo(_, snapshot2, params) {
  if (typeof params.to === "string") {
    params.to = snapshot2.children[params.to];
  }
}
function executeSendTo(actorScope, params) {
  actorScope.defer(() => {
    const {
      to,
      event,
      delay,
      id
    } = params;
    if (typeof delay === "number") {
      actorScope.system.scheduler.schedule(actorScope.self, to, event, delay, id);
      return;
    }
    actorScope.system._relay(
      actorScope.self,
      // at this point, in a deferred task, it should already be mutated by retryResolveSendTo
      // if it initially started as a string
      to,
      event.type === XSTATE_ERROR ? createErrorActorEvent(actorScope.self.id, event.data) : event
    );
  });
}
function sendTo(to, eventOrExpr, options) {
  function sendTo2(_args, _params) {
  }
  sendTo2.type = "xstate.sendTo";
  sendTo2.to = to;
  sendTo2.event = eventOrExpr;
  sendTo2.id = options?.id;
  sendTo2.delay = options?.delay;
  sendTo2.resolve = resolveSendTo;
  sendTo2.retryResolve = retryResolveSendTo;
  sendTo2.execute = executeSendTo;
  return sendTo2;
}
function sendParent(event, options) {
  return sendTo(SpecialTargets.Parent, event, options);
}
function resolveEnqueueActions(actorScope, snapshot2, args, actionParams, {
  collect
}) {
  const actions = [];
  const enqueue = function enqueue2(action) {
    actions.push(action);
  };
  enqueue.assign = (...args2) => {
    actions.push(assign(...args2));
  };
  enqueue.cancel = (...args2) => {
    actions.push(cancel(...args2));
  };
  enqueue.raise = (...args2) => {
    actions.push(raise(...args2));
  };
  enqueue.sendTo = (...args2) => {
    actions.push(sendTo(...args2));
  };
  enqueue.sendParent = (...args2) => {
    actions.push(sendParent(...args2));
  };
  enqueue.spawnChild = (...args2) => {
    actions.push(spawnChild(...args2));
  };
  enqueue.stopChild = (...args2) => {
    actions.push(stopChild(...args2));
  };
  enqueue.emit = (...args2) => {
    actions.push(emit(...args2));
  };
  collect({
    context: args.context,
    event: args.event,
    enqueue,
    check: (guard) => evaluateGuard(guard, snapshot2.context, args.event, snapshot2),
    self: actorScope.self,
    system: actorScope.system
  }, actionParams);
  return [snapshot2, void 0, actions];
}
function enqueueActions(collect) {
  function enqueueActions2(_args, _params) {
  }
  enqueueActions2.type = "xstate.enqueueActions";
  enqueueActions2.collect = collect;
  enqueueActions2.resolve = resolveEnqueueActions;
  return enqueueActions2;
}
function resolveLog(_, snapshot2, actionArgs, actionParams, {
  value,
  label
}) {
  return [snapshot2, {
    value: typeof value === "function" ? value(actionArgs, actionParams) : value,
    label
  }, void 0];
}
function executeLog({
  logger
}, {
  value,
  label
}) {
  if (label) {
    logger(label, value);
  } else {
    logger(value);
  }
}
function log(value = ({
  context,
  event
}) => ({
  context,
  event
}), label) {
  function log2(_args, _params) {
  }
  log2.type = "xstate.log";
  log2.value = value;
  log2.label = label;
  log2.resolve = resolveLog;
  log2.execute = executeLog;
  return log2;
}


function assertEvent(event, type) {
  const types = toArray(type);
  const matches2 = types.some((descriptor) => matchesEventDescriptor(event.type, descriptor));
  if (!matches2) {
    const typesText = types.length === 1 ? `type matching "${types[0]}"` : `one of types matching "${types.join('", "')}"`;
    throw new Error(`Expected event ${JSON.stringify(event)} to have ${typesText}`);
  }
}
function createMachine(config, implementations) {
  return new StateMachine(config, implementations);
}
function setup({
  schemas,
  actors,
  actions,
  guards,
  delays
}) {
  return {
    assign,
    sendTo,
    raise,
    log,
    cancel,
    stopChild,
    enqueueActions,
    emit,
    spawnChild,
    createStateConfig: (config) => config,
    createAction: (fn) => fn,
    createMachine: (config) => createMachine({
      ...config,
      schemas
    }, {
      actors,
      actions,
      guards,
      delays
    }),
    extend: (extended) => setup({
      schemas,
      actors,
      actions: {
        ...actions,
        ...extended.actions
      },
      guards: {
        ...guards,
        ...extended.guards
      },
      delays: {
        ...delays,
        ...extended.delays
      }
    })
  };
}


var earlyCurlDefaults = {
  enabled: false,
  samples: 3,
  maxGapMs: 150,
  minRate: 0.18,
  settleRate: 0.05,
  leadMs: 50,
  confirmMs: 225
};
var curlAdaptationDefaults = { enabled: false, downFraction: 0.72, liftFraction: 0.22 };
function createCurlSignal(config) {
  const ring2 = new Array(config.samples);
  let count = 0, next = 0;
  const moving = { index: false, outer: false };
  const reset = () => {
    count = next = 0;
    moving.index = moving.outer = false;
  };
  function push(sample) {
    const before = count && ring2[(next + ring2.length - 1) % ring2.length];
    const earlier = count >= 2 ? ring2[(next + ring2.length - 2) % ring2.length] : void 0;
    const gap = before ? sample.t - before.t : Infinity;
    if (!Number.isFinite(sample.t) || gap <= 0 || gap > config.maxGapMs) reset();
    ring2[next] = sample;
    next = (next + 1) % ring2.length;
    count = Math.min(count + 1, ring2.length);
    const oldest = ring2[(next + ring2.length - count) % ring2.length];
    const continuous = count === ring2.length;
    const motion = (key) => {
      const slope = continuous ? (sample[key] - oldest[key]) * 1e3 / (sample.t - oldest.t) : 0;
      const tail = before && gap > 0 && gap <= config.maxGapMs ? (sample[key] - before[key]) * 1e3 / gap : 0;
      const finished = continuous && moving[key] && Math.abs(slope) <= config.settleRate && Math.abs(tail) <= config.settleRate;
      const prior = before && earlier ? (before[key] - earlier[key]) * 1e3 / (before.t - earlier.t) : 0;
      const rate = slope * tail > 0 && tail * prior > 0 ? Math.sign(slope) * Math.min(Math.abs(slope), Math.abs(tail), Math.abs(prior)) : 0;
      if (finished) moving[key] = false;
      else if (Math.abs(rate) >= config.minRate) moving[key] = true;
      return { level: sample[key], rate, recentRate: tail, finished };
    };
    return { index: motion("index"), outer: motion("outer"), continuous };
  }
  return { push, reset };
}


var curlDefaults = {
  measure: "bend-world",
  bend: { commitMean: 120, liftMean: 70, indexMax: 55, startMin: 55, fistIndexMin: 100 },
  straightness: {
    curled: 0.8,
    straight: 0.885,
    indexStraight: 0.95,
    fistIndex: 0.78,
    fistIndexBendMin: null,
    startMaxStraightness: 0.9,
    fourCurledMax: 0.85,
    relaxedOpenMin: null,
    combine: "second-straightest"
  },
  earlyRatePerSecond: 0,
  early: earlyCurlDefaults,
  adaptation: curlAdaptationDefaults
};
var delta = (a, b, aspect2) => [(b.x - a.x) * aspect2, b.y - a.y, ((b.z ?? 0) - (a.z ?? 0)) * aspect2];
var length = (v) => Math.hypot(...v);
var angle = (a, b) => {
  const cosine = a.reduce((sum, n, i) => sum + n * b[i], 0) / (length(a) * length(b));
  return Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI;
};
var validPoint = (p) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z ?? 0);
var validHand = (hand) => !!hand && hand.length === 21 && hand.every(validPoint);
var fingerBend = (hand, knuckle, aspect2) => {
  const a = delta(hand[knuckle], hand[knuckle + 1], aspect2);
  const b = delta(hand[knuckle + 1], hand[knuckle + 2], aspect2);
  const c = delta(hand[knuckle + 2], hand[knuckle + 3], aspect2);
  return angle(a, b) + angle(b, c);
};
// A12: independent angle cue; image/world joint bend in degrees, not chord ratio.
function createJointAngleCue(maxGapMs) {
  let last, prior, pose = null;
  const reset = () => { last = prior = undefined; pose = null; };
  function push(hand, aspect, t) {
    const bends = [5,9,13,17].map(k => fingerBend(hand,k,aspect));
    if (!Number.isFinite(t) || !bends.every(Number.isFinite)) { reset(); return null; }
    const dt = last ? t-last.t : 0;
    if (last && (!(dt > 0) || dt > maxGapMs)) reset();
    const slope = (a,b) => a.bends.map((x,i)=>(x-b.bends[i])*1000/(a.t-b.t));
    const now = { t, bends };
    const v = last ? slope(now,last) : null;
    const pv = prior && last ? slope(last,prior) : null;
    const [ix,...outer] = bends;
    const all = (a,f) => a.every(f);
    // Separate enter/exit boundaries stop near-boundary chatter.
    if (pose === "point" && (ix > 42 || !all(outer,x=>x>=31))) pose = null;
    if (pose === "open" && (ix > 39 || !all(outer,x=>x<=39))) pose = null;
    if (pose === "fist" && !all(bends,x=>x>=55)) pose = null;
    if (all(bends,x=>x>=70)) pose = "fist";
    else if (ix<=30 && all(outer,x=>x<=23)) pose = "open";
    else if (ix<=30 && all(outer,x=>x>=44)) pose = "point";
    const motion = v && pv;
    const fast = (sign,min) => motion && [1,2,3].every(i=>sign*v[i]>=min && sign*pv[i]>=min/2);
    const prevOuter = last?.bends.slice(1);
    const quietIndex = motion && v[0]<=65 && pv[0]<=85 && ix+Math.max(0,v[0])*.05<=35;
    const entered = motion && prevOuter.every(x=>x>=55) && pv.slice(1).every(x=>x>=140);
    const holdsPoint = all(outer,x=>x>=55) && motion && v.slice(1).every(x=>x>=-650);
    const commit = pose==="point" && quietIndex &&
      (fast(1,70) && prevOuter.every(x=>x>=44) || entered && holdsPoint);
    // After two coherent opening samples, the release is near-open, not a projection.
    const lift = ix<=30 && all(outer,x=>x<=38) && fast(-1,75);
    prior = last; last = now;
    return { pose, commit: !!commit, lift: !!lift };
  }
  return {push,reset};
}
// One instance per tracked reader. Dimensionless outer curl, not joint ROM.
// Never grants a touch. Call limits before reading the next observation.
function createLearn(tuning={}){
 const maxRaise=Number.isFinite(tuning.maxRaise)?Math.max(0,Math.min(.02,tuning.maxRaise)):0
 const median=a=>[...a].sort((a,b)=>a-b)[a.length>>1]
 let side,last,phase,window,rest,point,collect
 function reset(){
   side=null;last=-Infinity;phase='';window=[];rest=[];point=[];collect=false
 }
 reset()
 function observe(v){
   if(!v||v.inside!==true||!['Left','Right'].includes(v.side)||!Number.isFinite(v.t)||v.t<0||
      !Number.isFinite(v.outerLevel)||v.outerLevel<0||v.outerLevel>1){reset();return}
   if(v.side!==side||v.t<=last||v.t-last>150)reset()
   side=v.side;last=v.t
   const kind=v.indexStraight===true&&v.fist===false&&v.victoryFlash===false?
     v.fullOpen===true&&v.outerLevel<=.02?'rest':
     v.fullOpen===false&&v.canPoint===true&&v.outerLevel>=.09?'point':'':''
   if(!kind||phase!==kind){window=[];phase=kind}
   if(!kind)return
   window.push(v.outerLevel)
   if(window.length>3)window.shift()
   if(window.length<3||Math.max(...window)-Math.min(...window)>.03)return
   if(kind==='rest'&&!collect){rest.push(median(window));collect=true}
   else if(kind==='point'&&collect){point.push(median(window));collect=false}
   if(rest.length>9)rest.shift()
   if(point.length>9)point.shift()
 }
 function limits(fixedDown,fixedLift){
   const low=rest.length?median(rest):null,high=point.length?median(point):null
   const ready=low!==null&&high!==null&&high-low>=.05
   const candidate=ready?low+.72*(high-low):fixedDown
   return {down:Math.max(fixedDown,Math.min(fixedDown+maxRaise,candidate)),lift:fixedLift,ready,
     open:low,point:high,pairs:point.length,span:ready?high-low:null}
 }
 return {observe,limits,reset}
}

var profileChoices={"cursor":{"horizonMs":33,"smoothMaxPx":18},"enabled":true,"maxRaise":0.0,"offOpacity":0.45,"profiles":{"Balanced":{"leadMs":50,"cursor":"smooth","fast":true,"detail":"Recommended \u00b7 smooth hover"},"Steady":{"leadMs":25,"cursor":"locked","fast":false,"detail":"Follows fingertip \u00b7 deliberate presses"},"Responsive":{"leadMs":50,"cursor":"predictive","fast":true,"detail":"Earlier cursor preview \u00b7 may overshoot"}},"selected":"Balanced","session":{"biomechanics":false,"enabled":true,"fast":true,"horizonMs":33,"timing":true},"zone":{"size":0.8,"x":0.5,"y":0.5}};
var activeAnticipation=profileChoices.selected;
function controlPreset(){return profileChoices.profiles[activeAnticipation]}
function anticipationProfile(){return controlPreset().leadMs}
function effectiveGestureLead(){return typeof cfg!=="undefined"&&cfg?Math.min(75,cfg.gestureLeadMs):anticipationProfile()}
// One session, at most two confirmed hands. All numeric coordinates are normalized.
// Two three-link virtual finger chains. Model response is used for preview braking only.
function createRange(R,settings={}){
 const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v))
 const ms=(v,d,m)=>Number.isFinite(v)?clamp(v,0,m):d
 const lead=ms(settings.leadMs,50,75),horizon=ms(settings.horizonMs,33,50)
 const physical=settings.biomechanics!==false,angular=settings.angular!==false,slots=new Map()
 const zero=()=>({ready:false,creditMs:0,dx:0,dy:0,span:0,observations:0,modeled:false,braking:false,pairs:0,excursion:null,angularReady:false,completion:0,closing:false})
 const minus=(x,y)=>x.map((v,i)=>v-y[i]),mag=v=>Math.hypot(...v),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
 const median=a=>[...a].sort((x,y)=>x-y)[a.length>>1]
 const bounds=[1.65,2.05,1.4],arms=[.5,.30,.14],lengths=[1,.67,.47]
 let closed=false
 function cut(id){slots.get(id)?.world?.free();slots.delete(id)}
 function reset(){for(const id of slots.keys())cut(id)}
 function dispose(){reset();closed=true}
 function bends(points){
  const fingers=[5,9,13,17].map(k=>{
    const bones=[minus(points[k],points[0]),...[1,2,3].map(j=>minus(points[k+j],points[k+j-1]))]
    return bounds.map((bound,j)=>{
     const a=bones[j],b=bones[j+1],d=mag(a)*mag(b)
     return d>1e-10?clamp(Math.acos(clamp(dot(a,b)/d,-1,1)),0,bound):NaN
    })
  })
  if(!fingers.flat().every(Number.isFinite))return null
  return [fingers[0],bounds.map((_,i)=>median(fingers.slice(1).map(q=>q[i])))]
 }
 function setup(s,q){
  const world=s.world=new R.World({x:0,y:0})
  world.numSolverIterations=6
  const base=world.createRigidBody(R.RigidBodyDesc.fixed())
  s.chains=q.map((angles,d)=>{
    let x=0,y=d*3,parent=base,a=0
    return angles.map((v,i)=>{
     const l=lengths[i];a+=v
     const dx=Math.cos(a)*l/2,dy=Math.sin(a)*l/2
     const b=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x+dx,y+dy).setRotation(a).setAngularDamping(1.8).setCanSleep(false))
     world.createCollider(R.ColliderDesc.cuboid(l/2,.04).setSensor(true).setMass(l),b)
     const joint=world.createImpulseJoint(R.JointData.revolute(i?{x:lengths[i-1]/2,y:0}:{x,y},{x:-l/2,y:0}),parent,b,true)
     joint.setLimits(0,bounds[i]);joint.configureMotorModel(R.MotorModel.ForceBased)
     joint.setMotorMaxForce([6000,3000,1500][i])
     parent=b;x+=2*dx;y+=2*dy
     return {b,joint}
    })
  })
 }
 function step(s,q,dt){
  if(!s.world)setup(s,q)
  const n=Math.max(1,Math.ceil(dt*.18)),drive=[0,0]
  s.world.timestep=dt?dt/(1000*n):1/180
  const read=chain=>chain.map(({b},i)=>{
    const a=b.rotation()-(i?chain[i-1].b.rotation():0)
    return Math.atan2(Math.sin(a),Math.cos(a))
  })
  for(const [d,chain] of s.chains.entries()){
    const demand=dot(minus(q[d],read(chain)),arms)*12
    const flex=clamp(demand),extend=clamp(-demand)
    drive[d]=flex-extend
    for(const {b} of chain)b.resetTorques(true)
    for(const [i,{b,joint}] of chain.entries()){
     joint.configureMotorPosition(q[d][i],8000,350)
     const torque=arms[i]*drive[d]*45
     b.addTorque(torque,true)
     if(i)chain[i-1].b.addTorque(-torque,true)
    }
  }
  for(let k=0;k<n;k++)s.world.step()
  const state=s.chains.map(c=>dot(read(c),arms))
  if(!state.every(Number.isFinite))throw Error('Invalid model')
  const change=state[0]-(s.model?.[0]??state[0])
  const opposed=change*drive[0]<0||change*(dot(q[0],arms)-(s.index??dot(q[0],arms)))<0||drive[0]*(s.drive?.[0]??0)<0
  s.model=state;s.index=dot(q[0],arms);s.drive=drive
  return opposed
 }
 function observe(v){
  const id=v?.id,side=v?.side,t=v?.t,aspect=v?.aspect,h=v?.landmarks
  if(closed)return zero()
  if((!Number.isSafeInteger(id)&&!(typeof id==='string'&&id.length))||!Number.isFinite(t)||t<0){reset();return zero()}
  if(!['Left','Right'].includes(side)||v.confirmed!==true||v.inside!==true||!(aspect>0&&aspect<16)||
      !Array.isArray(h)||h.length!==21||!h.every(p=>[p?.x,p?.y,p?.z].every(n=>Number.isFinite(n)&&Math.abs(n)<4))){
    cut(id);return zero()
  }
  try{
   if(physical&&R?.version?.()!=='0.21.0'){cut(id);return zero()}
   for(const [key,s] of slots)if(t-s.t>150||key!==id&&s.side===side)cut(key)
   let s=slots.get(id)
   if(s&&(s.side!==side||s.aspect!==aspect||t<=s.t)){cut(id);s=null}
   if(!s){s={side,aspect,n:0,group:[],pairs:[],phase:'',last:null};slots.set(id,s)}
   const dt=s.n?t-s.t:0,p=h.map(q=>[q.x,q.y/aspect,q.z]),angles=bends(p)
   const palm=[0,5,9,13,17].map(i=>p[i].slice(0,2)),tip=p[8].slice(0,2),length=mag(minus(palm[2],palm[0]))
   if(!angles||length<.004){cut(id);return zero()}
   const opposed=physical&&step(s,angles,dt)
   const value=v.outerLevel
   const signal=Number.isFinite(value)&&value>=0&&value<=1
   const phase=signal&&v.fist!==true?(v.open===true&&value<=.02?'open':
     v.point===true&&v.armed===true&&value>=.09?'point':''):''
   if(!phase||s.phase!==phase)s.group=[]
   s.phase=phase
   if(phase){
    s.group.push([value,...angles[1]])
    if(s.group.length>3)s.group.shift()
    const levels=s.group.map(a=>a[0])
    if(levels.length===3&&Math.max(...levels)-Math.min(...levels)<=.03){
     const center=s.group[0].map((_,i)=>median(s.group.map(a=>a[i])))
     if(phase==='open'){
      if(s.pending&&s.open&&s.pending[0]-s.open[0]>=.05){
       s.pairs.push(minus(s.pending,s.open));if(s.pairs.length>9)s.pairs.shift()
      }
      s.open=center;s.pending=null
     }else if(s.open&&!s.pending)s.pending=center
    }
   }
   const span=s.pairs.length?median(s.pairs.map(q=>q[0])):0
   const ready=span>=.05,excursion=ready?bounds.map((_,i)=>median(s.pairs.map(q=>q[i+1]))):null
   // Project observed bending onto this reader's completed movement. Only
   // joints with a positive excursion above the prior 5-degree noise floor
   // participate. Neither motor target nor predicted motion can grant time.
   const basis=ready?excursion.map(q=>q>=Math.PI/36?q:0):null
   const energy=ready?dot(basis,basis):0
   const angularReady=!!(angular&&ready&&energy>0)
   const completion=angularReady?clamp(dot(minus(angles[1],s.open.slice(1)),basis)/energy):0
   const closing=!!(angularReady&&s.priorBend&&dot(minus(angles[1],s.priorBend),basis)>0)
   const opening=!!(angularReady&&s.priorBend&&dot(minus(angles[1],s.priorBend),basis)<0&&value<s.priorValue)
   const scalar=ready&&signal?clamp((value-s.open[0])/span):0
   const progress=angularReady?(opening?0:closing?completion:Math.min(completion,scalar)):scalar
   const creditMs=ready&&phase==='point'?Math.round(lead*progress):0
   // Forecast completion only. The signed excursion is measured from a
   // confirmed open of this same actor, and never changes touch position.
   const delta=angularReady?minus(angles[1],s.open.slice(1)):null
   const aligned=angularReady&&dot(delta,basis)>=.9*mag(delta)*Math.sqrt(energy)
   const prev=angularReady&&s.priorBend?clamp(dot(minus(s.priorBend,s.open.slice(1)),basis)/energy):completion
   const expected=dt>0&&dt<=150?clamp(completion+Math.min(.15,Math.max(0,completion-prev)*Math.min(1,horizon/dt))):completion
   s.priorBend=angles[1];s.priorValue=value
   let dx=0,dy=0,braking=false
   if(dt>0&&s.last&&horizon>0&&!v.fist){
    const diff=palm.map((q,i)=>minus(q,s.last.palm[i]).map(x=>x/dt))
    const bulk=[0,1].map(i=>median(diff.map(q=>q[i])))
    const noise=median(diff.map(q=>mag(minus(q,bulk))))
    const local=minus(minus(tip,s.last.tip).map(x=>x/dt),bulk)
    const reversal=!!s.bulk&&dot(s.bulk,bulk)<0
    const trust=reversal?0:clamp(mag(bulk)/Math.max(noise,1e-9))
    const frac=s.local?clamp(dot(s.local,local)/Math.max(dot(local,local),1e-12)):0
    braking=!!(opposed&&frac>0)
    const d=bulk.map((x,i)=>(x*trust+(braking?0:local[i]*frac))*Math.min(dt,horizon))
    const gain=clamp(.5*length/Math.max(mag(d),1e-9))
    dx=d[0]*gain;dy=d[1]*gain*aspect;s.bulk=bulk;s.local=local
   }else{s.bulk=null;s.local=null}
   s.n++;s.last=v.fist?null:{palm,tip};s.t=t
   return {ready,creditMs,dx,dy,span,observations:s.n,modeled:physical,braking,pairs:s.pairs.length,excursion,angularReady,completion,closing,aligned,expected}
  }catch{cut(id);return zero()}
 }
 return {observe,cut,reset,dispose}
}

function curlProvider(config, readThumb = false) {
  const history2 = createCurlSignal(config.early);
  const angleCue = config.jointAngleCue ? createJointAngleCue(config.early.maxGapMs) : null;
  let learned=createLearn(profileChoices),lastSide,seenAt=-Infinity,qualified=null;
  const resetMotion = () => { history2.reset(); angleCue?.reset(); learned.reset();qualified=null;lastSide=null;seenAt=-Infinity; };
  let observedStraight = Infinity, observedCurl = -Infinity;
  const resetCalibration = () => {
    observedStraight = Infinity;
    observedCurl = -Infinity;
    resetMotion();
  };
  const read = ({ image, world, aspect: aspect2, t, handedness:side, learnable, inCrop, id, sessionRange, rangeArmed }) => {
    const useWorld = config.measure === "bend-world";
    const hand = useWorld ? world : image;
    if (hand?.length !== 21) {
      resetMotion();
      return { scores: {} };
    }
    const scale = useWorld ? 1 : aspect2;
    const segment = (a, b) => delta(hand[a], hand[b], scale);
    const finger = (k) => {
      for (let i = k; i < k + 4; i++) {
        if (!validPoint(hand[i]) || useWorld && !Number.isFinite(hand[i].z)) return NaN;
      }
      const a = segment(k, k + 1), b = segment(k + 1, k + 2), c = segment(k + 2, k + 3);
      if ([a, b, c].some((v) => length(v) <= 1e-9)) return NaN;
      return useWorld ? angle(a, b) + angle(b, c) : length(segment(k, k + 3)) / (length(a) + length(b) + length(c));
    };
    const [index, middle, ring2, little] = [5, 9, 13, 17].map(finger);
    const others = [middle, ring2, little];
    if (![index, ...others].every(Number.isFinite)) {
      resetMotion();
      return { scores: {} };
    }
    const { bend, straightness: imageLimits } = config;
    const mean = others.reduce((sum, n) => sum + n, 0) / others.length;
    const value = useWorld || imageLimits.combine === "mean" ? mean : [...others].sort((a, b) => b - a)[imageLimits.combine === "straightest" ? 0 : 1];
    const level = (n) => useWorld ? n / 180 : 1 - n;
    const indexLevel = level(index), outerLevel = level(value), outer = others.map(level);
    const curlSignal = history2.push({ t, index: indexLevel, outer: outerLevel });
    const fixedDown = level(useWorld ? bend.commitMean : imageLimits.curled);
    const fixedLift = level(useWorld ? bend.liftMean : imageLimits.relaxedOpenMin ?? imageLimits.straight);
    const straightLimit = level(useWorld ? bend.liftMean : imageLimits.straight);
    const indexLimit = level(useWorld ? bend.indexMax : imageLimits.indexStraight);
    let downLimit = fixedDown, liftLimit = fixedLift;
    const inside=learnable===true&&inCrop!==false&&!useWorld&&profileChoices.enabled&&config.adaptation.enabled&&config.early.enabled;
    if(!inside||lastSide!==side||t<=seenAt||t-seenAt>150){learned.reset();qualified=null};
    seenAt=t;lastSide=side;
    const previous=learned.limits(fixedDown,fixedLift);
    // Only an observed reopening can make the prior pair active.
    // Never change the threshold mid-gesture.
    if(inside&&previous.ready&&index>=imageLimits.indexStraight&&others.every(n=>n>=imageLimits.straight))qualified=previous;
    const measured=qualified??{ready:false};
    if(inside&&measured.ready)downLimit=measured.down;
    let learnedMs=inside&&measured.ready?Math.round(effectiveGestureLead()*Math.min(1,Math.max(0,(outerLevel-measured.open)/measured.span))):0;
    const straight = (n) => useWorld ? n <= bend.liftMean : n >= imageLimits.straight;
    const curled = (n) => useWorld ? bend.startMin === null || n >= bend.startMin : imageLimits.startMaxStraightness === null || n <= imageLimits.startMaxStraightness;
    const indexStraight = useWorld ? index <= bend.indexMax : index >= imageLimits.indexStraight;
    const indexCurled = useWorld ? index >= bend.fistIndexMin : index <= imageLimits.fistIndex && (imageLimits.fistIndexBendMin === null || fingerBend(image, 5, aspect2) >= imageLimits.fistIndexBendMin);
    const groupCurled = outerLevel >= fixedDown;
    const canPoint = indexStraight && others.every(curled);
    const fist = indexCurled && groupCurled && others.every(curled);
    const fullOpen = indexStraight && others.every(straight);
    const { relaxedOpenMin } = imageLimits;
    const liftLevel = useWorld || relaxedOpenMin === null ? outerLevel : Math.max(...outer);
    const relaxedOpen = liftLevel <= liftLimit;
    const victory = indexStraight && straight(middle) && curled(ring2) && curled(little);
    const victoryFlash = indexStraight && straight(middle) && level(ring2) > straightLimit + 0.025 && level(little) > straightLimit + 0.025;
    learned.observe({t,indexStraight,fullOpen,outerLevel,canPoint,fist,victoryFlash,inside,side});
    const sensorMargin=inCrop===false&&learnable===true&&image[8]?.x>=0&&image[8]?.x<=1&&image[8]?.y>=0&&image[8]?.y<=1;
    const from=sessionRange?.observe({t,id,side,landmarks:image,aspect:aspect2,inside:inCrop===true||sensorMargin,confirmed:inside||sensorMargin,
      armed:rangeArmed&&inside,open:fullOpen&&inside,point:inside&&canPoint&&outerLevel>=fixedDown,fist:fist||victoryFlash,outerLevel});
    if(from){
      from.baseMs=learnedMs;from.appliedMs=0;
      if(profileChoices.session.timing&&inside&&rangeArmed&&from.ready&&canPoint&&outerLevel>=downLimit&&
         !fist&&!victoryFlash&&curlSignal.continuous&&Number.isFinite(from.creditMs)){
        learnedMs=Math.max(0,Math.min(effectiveGestureLead(),Math.round(effectiveGestureLead()*from.creditMs/75)));
        from.appliedMs=learnedMs;
        from.fast=profileChoices.session.fast&&controlPreset().fast&&from.angularReady&&
          from.closing&&from.aligned&&from.completion>=.85&&from.expected>=.95&&effectiveGestureLead()>0;
      }
    }
    const scores = {
      point: Number(canPoint && outerLevel >= downLimit),
      open: fullOpen ? 1 : relaxedOpen ? 0.75 : 0,
      fist: Number(fist),
      "four-curled": Number(!useWorld && [index, ...others].every((n) => n <= imageLimits.fourCurledMax)),
      victory: Number(victory)
    };
    const earlyCandidates = {};
    if (config.early.enabled && curlSignal.continuous && !victoryFlash) {
      const {minRate,settleRate}=config.early, leadMs=effectiveGestureLead();
      const indexRate = curlSignal.index.rate, rate = curlSignal.outer.rate;
      const legacyRate = config.earlyRatePerSecond / (useWorld ? 180 : 1);
      const eta = (distance9, speed) => Math.max(0, distance9) * 1e3 / speed;
      if (rate >= Math.max(minRate, legacyRate)) {
        const commit = eta(downLimit - outerLevel, rate);
        const indexClosing = Math.max(0, indexRate, curlSignal.index.recentRate);
        const indexProjected = indexLevel + indexClosing * leadMs / 1e3;
        if (canPoint && commit <= leadMs && indexProjected <= indexLimit) earlyCandidates.commit = commit;
        if (indexCurled || indexClosing > settleRate && indexProjected >= indexLimit - 0.015) earlyCandidates.disarm = 0;
      } else if (rate <= -minRate) {
        const opening = -rate;
        const armOuter = eta(Math.max(...outer) - straightLimit, opening);
        const armIndex = indexStraight ? 0 : indexRate < -settleRate ? eta(indexLevel - indexLimit, -indexRate) : Infinity;
        const arm = Math.max(armOuter, armIndex);
        const lift = Math.max(eta(liftLevel - liftLimit, opening), armIndex);
        if (arm <= leadMs) earlyCandidates.arm = arm;
        if (lift <= leadMs) earlyCandidates.lift = lift;
      }
    }
    const thumb = readThumb && fist && [1, 2, 3, 4].every((i) => validPoint(image[i])) ? thumbDirection(image, aspect2) : null;
    const liftScore=undefined;
    return {
      closureSupport:!useWorld && index<=.96 && others.filter(n=>n<=imageLimits.curled).length>=2,
      scores: thumb ? { ...scores, [`thumbs-${thumb}`]: 1 } : scores,
      curl: value,
      from,learnedMs,personalReady:measured.ready,downLimit,
      curlSignal,
      earlyCandidates,
      angleCue: angleCue?.push(hand,scale,t),
      liftScore
    };
  };
  return Object.assign(read, { resetCalibration, resetMotion });
}
function thumbDirection(hand, aspect2) {
  const a = delta(hand[1], hand[2], aspect2), b = delta(hand[2], hand[3], aspect2);
  const c = delta(hand[3], hand[4], aspect2), axis2 = delta(hand[1], hand[4], aspect2);
  if (angle(a, b) + angle(b, c) > 45 || ![a, b, c].every((v) => length(v) > 1e-9) || Math.abs(axis2[1]) < 0.65 * length(axis2)) return null;
  return axis2[1] < 0 ? "up" : "down";
}
var classes = {
  Pointing_Up: "point",
  Open_Palm: "open",
  Closed_Fist: "fist",
  Victory: "victory",
  Thumb_Up: "thumbs-up",
  Thumb_Down: "thumbs-down"
};
var mediaPipeProvider = ({ gestures }) => {
  const scores = {};
  for (const { name, score } of gestures ?? []) {
    const shape = Object.hasOwn(classes, name) ? classes[name] : void 0;
    if (shape && Number.isFinite(score)) scores[shape] = Math.max(scores[shape] ?? 0, Math.min(1, score));
  }
  if (scores.fist !== void 0) scores["four-curled"] = scores.fist;
  return { scores };
};
function pinchProvider({ close, open }) {
  let pinched = false;
  return ({ image, aspect: aspect2 }) => {
    const gap = length(delta(image[4], image[8], aspect2)) / Math.max(1e-6, length(delta(image[0], image[9], aspect2)));
    pinched = gap < (pinched ? open : close);
    return { scores: { pinch: Number(pinched), release: Number(!pinched) } };
  };
}


var roles = ["arm", "commit", "lift", "disarm"];
var timeLeft = (lease, t, grace) => lease && t - lease.seen <= grace ? Math.max(0, Math.min(lease.until, lease.commitBy) - t) : 0;
function updateBucket(previous,{fillMs},t,matching,uncertain=false){
  // Missing or doubtful samples may pause a hold. Neither the gap nor the
  // first matching observation on return adds any time to that hold.
  const dt=previous?t-previous.t:0;
  const retain=previous?.lastMatch!==undefined && dt>0 && t-previous.lastMatch<=150;
  if(!matching){
    if(uncertain && retain)return {...previous,t,matching:false,paused:true};
    return {level:0,t,matching:false};
  }
  const level=retain?previous.level+(previous.matching?dt:0):0;
  return {level:Math.min(level,fillMs),t,matching:true,lastMatch:t};
}
var roleEvents = { arm: "ARM", commit: "COMMIT", lift: "LIFT", disarm: "DISARM" };
function selectEarlyExit(table, candidates, facing) {
  if (!table || !candidates) return void 0;
  const possible = roles.filter((role2) => {
    if (candidates[role2] === void 0 || role2 === "arm" && !facing) return false;
    const entries = Reflect.get(table, roleEvents[role2]);
    return [entries].flat().some((rule) => typeof rule === "string" || !!rule && typeof rule === "object" && "target" in rule && !!rule.target);
  });
  const [role] = possible;
  return possible.length === 1 && role !== "disarm" ? { role, eta: candidates[role] } : void 0;
}
var fresh = (config) => ({
  holds: {},
  buckets: {},
  progress: 0,
  t: 0,
  neutral: !config.neutralBeforeCommit,
  priorCommit: false,
  blocked: false,
  armBlocked: false,
  shared: false,
  liftNeutral: true,
  resuming: false,
  lease: void 0,
  reading: void 0,
  early: void 0,
  pending: void 0
});
var liftTransitions = {
  latched: { guard: "heldLift", target: "armed", actions: "lift" },
  unlatched: { guard: "commitReleased", target: "armed", actions: "lift" }
};
// P12: recognize a real observed open palm on an already confirmed touch.
function observedPointRelease(context, config) {
  const r = context.reading;
  const signal = r?.curlSignal;
  return config.curl.early.enabled && config.latch && config.commit === "point" &&
    config.lift === "open" && !context.pending && !context.edge && !context.resuming &&
    r?.raw.lift && !r.raw.commit && !r.raw.disarm && !r.fist &&
    r.readings.lift.shape === 1 && signal?.continuous &&
    signal.outer.recentRate < 0 && signal.outer.rate <= 0;
}
function a24StockPoint(config) {
  return config.a25GesturePreview === true && config.curl.early.enabled && config.latch && config.commit === "point" && config.lift === "open";
}
function a24PointMayCommit(context) {
  const r = context.reading;
  if (!r?.raw.commit || !r.facing || r.raw.disarm || r.raw.lift || r.fist ||
    r.angleCue?.pose === "fist" || r.earlyCandidates?.disarm !== undefined) return false;
  return r.nativePoint >= .5 || r.angleCue?.commit || r.p6Edge === "pointerdown" ||
    (context.holds.commit?.frames ?? 0) >= 2;
}
function a24CorroboratedRelease(context, config) {
  const r = context.reading, signal = r?.curlSignal;
  return !context.pending && !context.edge && !context.resuming && context.priorCommit &&
    r?.facing && r.nativeOpen >= .55 && !r.raw.commit && !r.raw.disarm && !r.fist &&
    r.angleCue?.pose !== "fist" && signal?.continuous && signal.outer.rate <= 0 &&
    signal.outer.recentRate <= -config.curl.early.minRate &&
    (r.raw.lift || r.earlyCandidates?.lift <= config.curl.early.leadMs);
}
function createRoleMachine(config) {
  const a24 = a24StockPoint(config);
  const sharedShape = (context) => config.arm === config.disarm || !!(context.reading?.raw.arm && context.reading.raw.disarm);
  const renew = (t) => ({
    until: t + config.lease.leaseMs,
    commitBy: t + (config.lease.maxArmToPointMs ?? config.lease.leaseMs),
    seen: t
  });
  const cancel2 = (reason) => ({ type: "pointercancel", reason });
  const blockedAtArm = (context) => context.blocked || !!(context.reading?.raw.commit && (context.priorCommit || context.reading.raw.arm && config.arm === config.commit));
  const canArm = (context) => config.lease.enabled && !context.armBlocked && !context.shared;
  const canDisarm = (context) => !!context.reading?.held.disarm && !context.shared;
  const ready = (context, role) => {
    const { early, reading, pending, holds, t } = context;
    if (early?.role !== role || !reading || pending || context.edge || reading.held[role] || reading.raw.disarm) return false;
    const start2 = holds[role];
    const remaining = Math.max(0, reading.readings[role].holdMs - (start2 ? t - start2.t : 0));
    if(role==="commit"&&(!reading.raw.commit||reading.fist||reading.raw.lift||reading.learnedMs>0))return false;
    return (start2?.frames ?? 1) >= config.hold[role].frames && early.eta + remaining <= effectiveGestureLead();
  };
  const pendingFor = (context, role) => ({
    role,
    until: context.t + config.curl.early.confirmMs,
    sawShape: !!context.reading?.raw[role]
  });
  const rejected = (context, allowCommit) => {
    const { pending, reading, t } = context;
    if (!pending) return false;
    const { role, until, sawShape } = pending;
    if (!reading?.curlSignal?.continuous || t > until || reading.raw.disarm || role === "commit" && (!allowCommit || reading.raw.lift) || role === "arm" && reading.raw.commit) return true;
    if (reading.held[role]) return false;
    return t >= until || sawShape && !reading.raw[role];
  };
  return setup({
    types: { context: {}, events: {} },
    guards: {
      newArm: ({ context, event }) => {
        assertEvent(event, "ARM");
        return canArm(context) && (!!context.reading?.held.arm || !config.timing && ready(context, "arm"));
      },
      renewArm: ({ context, event }) => {
        assertEvent(event, "ARM");
        return canArm(context) && !sharedShape(context) && !!context.reading?.held.arm;
      },
      renewOnLift: ({ context, event }) => {
        assertEvent(event, "ARM");
        const reading = context.reading;
        return canArm(context) && !sharedShape(context) && !!reading && (reading.held.arm || config.arm === config.lift && reading.held.lift && reading.facing && (config.latch || !reading.raw.commit));
      },
      commit: ({ context }) => !context.edge && !context.pending && context.neutral && !context.blocked &&
        !!context.reading?.raw.commit && !context.reading.raw.disarm && !context.reading.fist &&
        (a24 ? !!context.reading?.held.commit && a24PointMayCommit(context) :
          !!context.reading?.held.commit || ready(context, "commit")),
      heldLift: ({ context }) => context.pending?.role !== "commit" && context.liftNeutral &&
        (!!context.reading?.held.lift || observedPointRelease(context, config) ||
          a24 && a24CorroboratedRelease(context,config)),
      previewLift: ({ context }) => context.liftNeutral && ready(context, "lift"),
      rejectedArm: ({ context, event }) => context.pending?.role === "arm" && event.type === "VERIFY" && rejected(context, event.allowCommit),
      rejectedDown: ({ context, event }) => context.pending?.role === "commit" && event.type === "VERIFY" && rejected(context, event.allowCommit),
      lostArm: ({ context }) => context.pending?.role === "arm",
      commitReleased: ({ context }) => !!context.reading && !context.reading.raw.commit,
      disarm: ({ context }) => canDisarm(context),
      disarmScreenFromIdle: ({ context }) => config.lease.enabled && config.lease.scope === "screen" && canDisarm(context) && !sharedShape(context),
      geometryCancel: ({ context }) => context.reading?.stopInk || (config.cancel.enabled && !!context.reading?.fist),
      screenAdmission: ({ context }) => !context.armBlocked,
      contactExpired: ({ context, event }) => {
        assertEvent(event, "HAND_LOST");
        return event.contactExpired || context.pending?.role === "commit";
      },
      usesLease: () => config.lease.enabled,
      leaseFree: () => !config.lease.enabled
    },
    actions: {
      tick: assign(({ context, event }) => {
        assertEvent(event, "TICK");
        const lease = context.lease && (event.screenLease ?? (event.visible ? { ...context.lease, seen: event.t } : context.lease));
        return { t: event.t, edge: void 0, lease };
      }),
      observe: assign(({ context, event }) => {
        assertEvent(event, ["OBSERVE", "HAND_BACK"]);
        const { reading, t, allowCommit, early } = event;
        const holds = {}, held = {};
        const buckets = {};
        for (const role of roles) {
          if (config.timing && (role === "arm" || role === "disarm")) {
            const timing = config.timing[role];
            const allowed=role!=="arm" || !event.outsideStart;
            const bucket = updateBucket(context.buckets[role],timing,t,allowed&&reading.raw[role],
              allowed && reading.uncertainHold);
            buckets[role] = bucket;
            held[role] = bucket.matching && bucket.level >= timing.fillMs;
            continue;
          }
          const { frames } = config.hold[role];
          const { holdMs: holdMs2 } = reading.readings[role];
          if (reading.raw[role] && (role !== "commit" || allowCommit)) {
            const start4 = context.holds[role] ?? { t, frames: 0 };
            holds[role] = { t: start4.t, frames: start4.frames + 1 };
          }
          const start3 = holds[role];
          held[role] = !!start3 && start3.frames >= frames && t - start3.t >= holdMs2;
        }
        // P6: the armed/neutral/disarm and permission guards still own the edge.
        // Offer a fast confirmation when the measured, non-projected curl shape
        // and a separate signed motion cue agree. Do not initiate a press on a
        // lone flick. A real open palm can stop existing ink immediately.
        if (typeof p6Active!=="undefined" && p6Active && config.curl.early.enabled &&
            config.commit==="point" && config.lift==="open" && reading.curlSignal?.continuous &&
            !reading.raw.disarm && !reading.fist && !context.resuming && !context.edge) {
          const trend=reading.curlSignal.outer;
          if(allowCommit && !held.commit && reading.raw.commit && !reading.raw.lift &&
             reading.earlyCandidates?.commit===0 && reading.earlyCandidates?.disarm===undefined &&
             trend.rate>=config.curl.early.minRate && trend.recentRate>0 &&
             holds.commit?.frames>=config.hold.commit.frames){
            held.commit=true; reading.p6Edge="pointerdown";
          } else if(!held.lift && reading.raw.lift && !reading.raw.commit &&
             (reading.earlyCandidates?.lift===0 ||
              (reading.readings.lift.shape===1 && trend.recentRate<=-config.curl.early.minRate)) &&
             holds.lift?.frames>=config.hold.lift.frames) {
            held.lift=true;reading.p6Edge="pointerup";
          }
        }
        // Complement the original shape/label route. Never disable its fallback.
        // No contact or lease is minted here: the existing role guards own it.
        // Match an observed Point against that same hand completed calibration.
        // A forecast is insufficient. Keep all normal contact guards and times.
        if(reading.from?.fast&&allowCommit&&reading.facing&&reading.raw.commit&&!reading.raw.lift&&
           !reading.fist&&!reading.raw.disarm&&!context.resuming&&!context.edge&&!context.pending&&
           !held.commit&&holds.commit?.frames>=config.hold.commit.frames&&
           reading.readings.commit.shape===1&&reading.curlSignal?.continuous){
          held.commit=true;reading.from.accepted=true;
        }
        const cue = reading.angleCue;
        if (cue && config.curl.early.enabled && !context.resuming && !context.edge &&
            !context.pending && !reading.fist && !reading.raw.disarm && cue.pose !== "fist") {
          if (allowCommit && reading.facing && cue.commit && reading.raw.commit && !reading.raw.lift &&
              !held.commit && holds.commit?.frames >= config.hold.commit.frames) {
            held.commit = true;
            reading.angleEdge = reading.p6Edge = "pointerdown";
          } else if (cue.lift && !reading.raw.commit && !held.lift &&
                     config.hold.lift.frames === 1) {
            held.lift = true;
            reading.angleEdge = reading.p6Edge = "pointerup";
          }
        }
        const start2 = holds.disarm, { holdMs } = reading.readings.disarm;
        const progress2 = config.timing ? buckets.disarm.level / config.timing.disarm.fillMs : start2 ? Math.min(
          1,
          start2.frames / config.hold.disarm.frames,
          holdMs ? (t - start2.t) / holdMs : 1
        ) : 0;
        return {
          reading: { ...reading, held },
          holds,
          buckets,
          progress: progress2,
          early: allowCommit || early?.role !== "commit" ? early : void 0,
          priorCommit: context.reading?.raw.commit ?? false,
          // A held point entering from outside cannot become a new press.
          blocked: reading.raw.commit && (context.blocked || context.resuming || event.outsideStart === true),
          neutral: context.neutral || !reading.raw.commit,
          armBlocked: context.armBlocked && reading.raw.arm,
          shared: context.shared && (reading.raw.arm || reading.raw.disarm),
          liftNeutral: context.liftNeutral || !reading.raw.lift,
          resuming: false
        };
      }),
      arm: assign(({ context, event }) => {
        assertEvent(event, "ARM");
        return {
          lease: renew(event.t),
          shared: sharedShape(context),
          blocked: blockedAtArm(context),
          pending: context.reading?.held.arm ? void 0 : pendingFor(context, "arm"),
          buckets: { arm: context.buckets.arm },
          progress: 0
        };
      }),
      renew: assign(({ event }) => {
        assertEvent(event, "ARM");
        return { lease: renew(event.t) };
      }),
      screenArm: assign(({ context, event }) => {
        assertEvent(event, "SCREEN_ARM");
        return { lease: event.lease, blocked: blockedAtArm(context), buckets: { arm: context.buckets.arm }, progress: 0 };
      }),
      commit: assign(({ context }) => ({
        lease: context.lease && context.reading?.held.commit ? { ...context.lease, commitBy: Infinity } : context.lease,
        edge: { type: "pointerdown" },
        liftNeutral: !config.latch || config.commit !== config.lift,
        pending: context.reading?.held.commit ? void 0 : pendingFor(context, "commit")
      })),
      lift: assign(({ context }) => ({
        edge: { type: "pointerup" },
        blocked: !!context.reading?.raw.commit,
        pending: void 0
      })),
      previewLift: assign(({ context }) => ({ pending: pendingFor(context, "lift") })),
      verify: assign(({ context, event }) => {
        assertEvent(event, "VERIFY");
        const { pending, reading } = context;
        if (!pending) return {};
        const { role } = pending;
        if (reading?.held[role] && !rejected(context, event.allowCommit)) {
          const lease = context.lease && role === "commit" ? { ...context.lease, commitBy: Infinity } : context.lease;
          return { pending: void 0, lease };
        }
        return { pending: rejected(context, event.allowCommit) ? void 0 : { ...pending, sawShape: pending.sawShape || !!reading?.raw[role] } };
      }),
      rejectArm: assign(() => ({ ...fresh(config), edge: cancel2("early-arm") })),
      rejectDown: assign(({ context }) => ({ ...fresh(config), lease: context.lease, resuming: true, edge: cancel2("early-commit") })),
      disarm: assign(({ context }) => ({
        lease: void 0,
        holds: {},
        buckets: {},
        progress: 0,
        pending: void 0,
        shared: sharedShape(context),
        armBlocked: sharedShape(context) ? context.armBlocked : !!context.reading?.raw.arm,
        edge: cancel2(config.disarm ?? "disarm")
      })),
      screenDisarm: assign(({ context }) => ({
        lease: void 0,
        holds: {},
        buckets: {},
        progress: 0,
        pending: void 0,
        armBlocked: context.armBlocked || !!context.reading?.raw.arm,
        edge: cancel2(config.disarm ?? "disarm")
      })),
      leaseEnd: assign({ lease: void 0, buckets: () => ({}), progress: 0, pending: void 0, edge: () => cancel2("lease") }),
      geometryCancel: assign({ pending: void 0, edge: () => cancel2("fist-geometry") }),
      cut: assign(({ context, event }) => {
        assertEvent(event, "CANCEL");
        return {
          ...fresh(config),
          lease: context.lease,
          armBlocked: context.armBlocked,
          resuming: true,
          edge: cancel2(event.reason)
        };
      }),
      lost: assign(({ context, event }) => {
        assertEvent(event, "HAND_LOST");
        const timing = config.timing;
        const buckets = timing ? {
          arm: updateBucket(context.buckets.arm, timing.arm, context.t, false,true),
          disarm: updateBucket(context.buckets.disarm, timing.disarm, context.t, false,true)
        } : {};
        return { reading: void 0, holds: {}, buckets, progress: 0, pending: void 0, early: void 0 };
      }),
      // Decide the terminal edge once. An expired stock stroke ends at the
      // last admitted contact sample. No transport cancel precedes this lift.
      lostContact: assign({ edge: () => config.finishOnLoss
        ? { type: "pointerup", reason: "lost" } : cancel2("lost") })
    }
  }).createMachine({
    id: "hand-gesture",
    initial: "disarmed",
    context: () => fresh(config),
    on: {
      TICK: { actions: "tick" },
      OBSERVE: { actions: "observe" },
      HAND_LOST: { actions: "lost" },
      HAND_BACK: { actions: "observe" },
      SCREEN_DISARM: { target: ".disarmed", actions: "screenDisarm" },
      LEASE_END: { target: ".disarmed", actions: "leaseEnd" },
      CANCEL: { actions: "cut" }
    },
    states: {
      disarmed: {
        on: {
          ARM: { guard: "newArm", target: "armed", actions: "arm" },
          DISARM: { guard: "disarmScreenFromIdle", actions: "disarm" },
          SCREEN_ARM: { guard: "screenAdmission", target: "armed", actions: "screenArm" },
          SLOT_TAKEN: "ignored",
          SLOT_FREED: { guard: "leaseFree", target: "armed" }
        }
      },
      ignored: {
        on: {
          SLOT_FREED: [{ guard: "usesLease", target: "disarmed" }, { target: "armed" }],
          DISARM: { guard: "disarmScreenFromIdle", actions: "disarm" }
        }
      },
      armed: {
        tags: "slot",
        on: {
          ARM: { guard: "renewArm", actions: "renew" },
          DISARM: { guard: ({ context }) => config.lease.enabled && canDisarm(context), target: "disarmed", actions: "disarm" },
          COMMIT: { guard: "commit", target: "down", actions: "commit" },
          VERIFY: [{ guard: "rejectedArm", target: "disarmed", actions: "rejectArm" }, { actions: "verify" }],
          HAND_LOST: [{ guard: "lostArm", target: "disarmed", actions: "rejectArm" }, { actions: "lost" }]
        }
      },
      down: {
        tags: ["slot", "touching"],
        on: {
          ARM: { guard: "renewOnLift", actions: "renew" },
          DISARM: [
            { guard: ({ context }) => config.lease.enabled && canDisarm(context), target: "disarmed", actions: "disarm" },
            { guard: "disarm", target: "armed", actions: "disarm" }
          ],
          LIFT: liftTransitions[config.latch ? "latched" : "unlatched"],
          PREVIEW_LIFT: { guard: "previewLift", actions: "previewLift" },
          VERIFY: [{ guard: "rejectedDown", target: "armed", actions: "rejectDown" }, { actions: "verify" }],
          GEOMETRY_CANCEL: { guard: "geometryCancel", target: "armed", actions: "geometryCancel" },
          CANCEL: { target: "armed", actions: "cut" },
          HAND_LOST: [
            { guard: "contactExpired", target: "armed", actions: ["lost", "lostContact"] },
            { actions: "lost" }
          ]
        }
      }
    }
  });
}


var defaults = {
  arm: "open",
  commit: "point",
  lift: "open",
  disarm: "fist",
  latch: true,
  palmConeDeg: 60,
  neutralBeforeCommit: false,
  maxArmed: 2,
  hold: {
    arm: { score: 1, holdMs: 100, frames: 1 },
    commit: { score: 1, holdMs: 0, frames: 3 },
    lift: { score: 0.75, holdMs: 0, frames: 1 },
    disarm: { score: 1, holdMs: 1500, frames: 1 }
  },
  lease: { enabled: true, scope: "hand", leaseMs: 3e5, maxArmToPointMs: null, occlusionGraceMs: 1e4 },
  curl: curlDefaults,
  cancel: { enabled: false },
  weights: { curl: 1, mediapipe: 0, pinch: 0 },
  pinch: { close: 0.3, open: 0.45 }
};
var roleSettings = (o) => o.gestureRoles ?? defaults;
function configure(c, { num: num2, oneOf: oneOf2 }) {
  const stage = typeof c.interaction === "object" ? c.interaction : void 0;
  const result = {
    ...defaults,
    ...stage,
    hold: { ...defaults.hold },
    lease: { ...defaults.lease, ...stage?.lease },
    curl: {
      ...defaults.curl,
      ...stage?.curl,
      bend: { ...defaults.curl.bend, ...stage?.curl?.bend },
      straightness: { ...defaults.curl.straightness, ...stage?.curl?.straightness },
      early: { ...defaults.curl.early, ...stage?.curl?.early },
      adaptation: { ...defaults.curl.adaptation, ...stage?.curl?.adaptation }
    },
    weights: { ...defaults.weights, ...stage?.weights },
    pinch: { ...defaults.pinch, ...stage?.pinch },
    cancel: { ...defaults.cancel, ...stage?.cancel }
  };
  for (const role of roles) {
    const shape = result[role];
    if ((shape !== null || role !== "disarm") && (typeof shape !== "string" || !/^[a-z][a-z0-9-]*$/.test(shape)))
      throw new Error(`interaction.${role} must name a shape${role === "disarm" ? " or be null" : ""}`);
    const hold = { ...result.hold[role], ...stage?.hold?.[role] };
    const timing = role === "commit" ? stage?.down : role === "lift" ? stage?.up : void 0;
    if (timing) {
      if (stage?.hold?.[role]?.holdMs !== void 0) throw new Error(`interaction has two hold durations for ${role}`);
      hold.holdMs = timing.holdMs;
    }
    if (result.timing && (role === "arm" || role === "disarm")) {
      const bucket = result.timing[role];
      num2(bucket.fillMs, 1, 1e4, `${role}.fillMs`);
      num2(bucket.drainMs, 1, 1e4, `${role}.drainMs`);
      hold.holdMs = bucket.fillMs;
      hold.frames = 1;
    }
    num2(hold.score, 0, 1, `${role}.score`);
    num2(hold.holdMs, 0, 1e4, `${role}.holdMs`);
    num2(hold.frames, 1, 300, `${role}.frames`);
    if (hold.mediapipeWeight !== void 0) num2(hold.mediapipeWeight, 0, 1, `${role}.mediapipeWeight`);
    if (!Number.isInteger(hold.frames)) throw new Error(`${role}.frames must be an integer`);
    result.hold[role] = hold;
  }
  for (const value of [result.latch, result.neutralBeforeCommit, result.lease.enabled])
    if (typeof value !== "boolean") throw new Error("interaction latch, neutralBeforeCommit and lease.enabled must be booleans");
  if (typeof result.cancel.enabled !== "boolean") throw new Error("interaction.cancel.enabled must be a boolean");
  if (result.palmConeDeg !== null) num2(result.palmConeDeg, 0, 90, "interaction.palmConeDeg");
  oneOf2(result.lease.scope, ["screen", "hand"], "lease.scope");
  num2(result.maxArmed, 1, 4, "interaction.maxArmed");
  if (!Number.isInteger(result.maxArmed)) throw new Error("interaction.maxArmed must be an integer");
  num2(result.lease.leaseMs, 1, 36e5, "lease.leaseMs");
  num2(result.lease.occlusionGraceMs, 0, 36e5, "lease.occlusionGraceMs");
  if (result.lease.maxArmToPointMs !== null) num2(result.lease.maxArmToPointMs, 1, 36e5, "lease.maxArmToPointMs");
  oneOf2(result.curl.measure, ["bend-world", "straightness-image"], "curl.measure");
  if (result.curl.measure === "bend-world" && roles.some((role) => result[role] === "four-curled"))
    throw new Error("interaction shape four-curled requires curl.measure straightness-image");
  oneOf2(result.curl.straightness.combine, ["mean", "straightest", "second-straightest"], "curl.straightness.combine");
  for (const [key, value] of Object.entries(result.curl.bend))
    if (key !== "startMin" || value !== null) num2(value, 0, 360, `bend.${key}`);
  const { combine: _combine, startMaxStraightness, fistIndexBendMin, relaxedOpenMin, ...limits } = result.curl.straightness;
  for (const [key, value] of Object.entries(limits)) num2(value, 0, 1, `straightness.${key}`);
  if (startMaxStraightness !== null) num2(startMaxStraightness, 0, 1, "straightness.startMaxStraightness");
  if (relaxedOpenMin !== null) num2(relaxedOpenMin, 0, 1, "straightness.relaxedOpenMin");
  if (fistIndexBendMin !== null) num2(fistIndexBendMin, 0, 360, "straightness.fistIndexBendMin");
  num2(result.curl.earlyRatePerSecond, 0, 1e5, "curl.earlyRatePerSecond");
  const { early, adaptation } = result.curl;
  if (typeof early.enabled !== "boolean" || typeof adaptation.enabled !== "boolean")
    throw new Error("curl early and adaptation enabled must be booleans");
  num2(early.samples, 3, 12, "curl.early.samples");
  if (!Number.isInteger(early.samples)) throw new Error("curl.early.samples must be an integer");
  num2(early.maxGapMs, 100, 500, "curl.early.maxGapMs");
  num2(early.minRate, 0.01, 100, "curl.early.minRate");
  num2(early.settleRate, 0, early.minRate, "curl.early.settleRate");
  num2(early.leadMs, 1, 150, "curl.early.leadMs");
  num2(early.confirmMs, early.leadMs, 500, "curl.early.confirmMs");
  num2(adaptation.downFraction, 0.1, 0.99, "curl.adaptation.downFraction");
  num2(adaptation.liftFraction, 0.01, adaptation.downFraction - 0.05, "curl.adaptation.liftFraction");
  if (early.enabled && (!result.latch || result.arm !== "open" || result.commit !== "point" || result.lift !== "open" || !["fist", "four-curled"].includes(result.disarm ?? "") || result.lease.scope !== "hand" || !result.weights.curl))
    throw new Error("early curl requires the latched open/point/open/fist hand grammar and curl scoring");
  for (const [key, value] of Object.entries(result.weights)) num2(value, 0, 1, `weights.${key}`);
  if (!Object.values(result.weights).some((value) => value > 0)) throw new Error("interaction requires a positive shape-provider weight");
  num2(result.pinch.close, 0, 1, "pinch.close");
  num2(result.pinch.open, result.pinch.close, 1, "pinch.open");
  // Stock timing follows the selected profile in the current camera session.
  // Only the already validated stock grammar uses these live values.
  if(early.liveProfile===true)Object.defineProperties(early,{
    enabled:{enumerable:true,get:()=>effectiveGestureLead()>0},
    leadMs:{enumerable:true,get:()=>effectiveGestureLead()}
  });
  return { aim: "landmark", rayLandmark: c.anchor?.type === "landmark" ? c.anchor.landmark ?? 8 : 8, gestureRoles: result };
}
var roleDecision = /* @__PURE__ */ Symbol("role decision");
// P12: a rotation-invariant thumb depth witness, not projected palm winding alone.
function geometricPalmSide(hand, mirrored, aspect2) {
  if (!Number.isFinite(aspect2) || aspect2 <= 0 ||
      ![0,2,3,4,5,17].every(i => validPoint(hand?.[i]) && Number.isFinite(hand[i].z))) return null;
  const w = hand[0];
  const a = delta(w, hand[5], aspect2), b = delta(w, hand[17], aspect2);
  const normal = [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const area = length(normal), scale = Math.max(length(a), length(b));
  if (!(scale > 1e-6 && area >= 0.10 * scale * scale)) return null;
  const offsets = [2,3,4].map(i => {
    const q = delta(w, hand[i], aspect2);
    return (q[0]*normal[0]+q[1]*normal[1]+q[2]*normal[2]) / (area*scale);
  });
  const sign = Math.sign(offsets[2]);
  // A flattened or opposing thumb is ambiguous. Do not guess from noisy depth.
  if (sign === 0 || sign * offsets[0] <= 0 ||
      sign * offsets[1] < 0.12 || sign * offsets[2] < 0.12) return null;
  // MediaPipe image Z increases away from the camera. Unmirror anatomical side.
  return (sign < 0) === (mirrored === true) ? "Right" : "Left";
}
function facesCamera(hand, side, mirrored, cone, aspect2) {
  if (cone === null) return true;
  if (!side) return false;
  const [w, a, b] = [hand[0], hand[5], hand[17]];
  const x = (a.x - w.x) * aspect2, y = a.y - w.y, z2 = ((a.z ?? 0) - (w.z ?? 0)) * aspect2;
  const u = (b.x - w.x) * aspect2, v = b.y - w.y, s = ((b.z ?? 0) - (w.z ?? 0)) * aspect2;
  const winding = x * v - y * u;
  const normal = Math.hypot(y * s - z2 * v, z2 * u - x * s, winding);
  return normal > 0 && Math.abs(winding) / normal >= Math.cos(cone * Math.PI / 180) && winding > 0 === (side === "Right" === mirrored);
}
// A29 SAMPLE: explicit alternate finger grammar for the Stock touch profile.
const A29_TIPS = Object.freeze({ index:8, thumb:4, middle:12, ring:16, little:20 });
const A29_TIP_ORDER = Object.keys(A29_TIPS);
const A29_DEFAULT_TIPS = Object.freeze(["index"]);
function a29SelectedTips(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 5 ||
      value.some(n => typeof n !== "string" || !Object.hasOwn(A29_TIPS,n)) ||
      new Set(value).size !== value.length) return A29_DEFAULT_TIPS;
  return A29_TIP_ORDER.filter(n => value.includes(n));
}
function a29LaneKey(hand, name) {
  return hand + A29_TIP_ORDER.indexOf(name) * STOCK_HAND_CAPACITY;
}
function a29FingerReader(config) {
  let extended = false, previousT;
  function reset() { extended = false; previousT = undefined; }
  function read(input) {
    const { image, aspect, t, fingertip, handedness, mirrored } = input;
    if (previousT !== undefined && (t < previousT || t - previousT > config.curl.early.maxGapMs)) reset();
    if (Number.isFinite(t)) previousT = t;
    const bends = [1,5,9,13,17].map(k => fingerBend(image,k,aspect));
    const i = [4,8,12,16,20].indexOf(fingertip);
    const valid = i >= 0 && bends.every(Number.isFinite);
    const facing = facesCamera(image, handedness, mirrored, config.palmConeDeg, aspect);
    const enter = i === 0 ? 35 : 30;
    const exit = i === 0 ? 49 : 42;
    if (!valid || !facing) extended = false;
    else if (extended && bends[i] >= exit) extended = false;
    else if (bends[i] <= enter) extended = true;
    const fingers = bends.slice(1);
    const open = valid && fingers.every(n => n <= 27) && (i !== 0 || bends[0] <= enter);
    const fist = valid && fingers.every(n => n >= 58) && bends[0] >= 34;
    const companion = bends.some((n,k) => k !== i && n >= (k === 0 ? 43 : 48));
    const raw = {
      arm: !!(facing && open),
      commit: !!(valid && facing && extended && companion && !open && !fist),
      lift: !!(facing && valid && !fist && (open || bends[i] >= exit)),
      disarm: !!fist
    };
    const readings = Object.fromEntries(roles.map(role => [role,{
      shape:Number(raw[role]), blend:Number(raw[role]), threshold:config.hold[role].score,
      holdMs:config.hold[role].holdMs
    }]));
    // No index-specific MediaPipe label or speculative action can press this lane.
    return {raw,readings,facing,nativeOpen:0,nativePoint:0,
      word:raw.commit?"point":open?"open":fist?"fist":"–",earlyCandidates:{},fist};
  }
  return Object.assign(read,{resetMotion:reset,resetCalibration:reset});
}
function handReader(config) {
  const readThumb = roles.some((role) => config[role]?.startsWith("thumbs-"));
  const curl = curlProvider(config.curl, readThumb);
  let pinch = pinchProvider(config.pinch);
  const weights = config.weights;
  const useDetector = a24StockPoint(config) || roles.some((role) => (config.hold[role].mediapipeWeight ?? weights.mediapipe) > 0);
  const read = (input) => {
    const shape = weights.curl ? curl(input) : { scores: {} };
    const detector = useDetector ? mediaPipeProvider(input).scores : {};
    const pinches = weights.pinch ? pinch(input).scores : {};
    const facing = facesCamera(input.image, input.handedness, input.mirrored, config.palmConeDeg, input.aspect);
    const raw = {}, readings = {};
    for (const role of roles) {
      const name = config[role], hold = config.hold[role];
      const scoreFor = (scores) => name && Object.hasOwn(scores, name) ? scores[name] : 0;
      const score = role === "lift" && name === "open" ? shape.liftScore ?? scoreFor(shape.scores) : scoreFor(shape.scores);
      const { mediapipeWeight } = hold;
      const match = scoreFor(detector);
      const total = weights.curl + weights.mediapipe + weights.pinch;
      const blend = mediapipeWeight !== void 0 ? score : total ? (weights.curl * score + weights.mediapipe * match + weights.pinch * scoreFor(pinches)) / total : 0;
      const bucket = config.timing && (role === "arm" || role === "disarm");
      const holdMs = bucket ? hold.holdMs : hold.holdMs * (1 - (mediapipeWeight ?? 0) * match);
      const credit=role==="commit"&&facing&&shape.scores.point===1&&!shape.scores.fist&&shape.curlSignal?.continuous?shape.learnedMs||0:0;
      readings[role] = { shape: score, blend, threshold: hold.score, holdMs:Math.max(0,holdMs-credit) };
      raw[role] = blend > 0 && blend >= hold.score && (role !== "arm" || facing);
    }
    // Require a measured curl even when the SDK reports a closed hand.
    // An outlying outer finger need not veto the remaining three.
    let uncertainHold=false;
    const stockHold=config.timing && config.disarm==="four-curled" && config.commit==="point";
    if(stockHold){
      const sdkFist=(detector.fist??0)>=.6;
      const closed=raw.disarm || shape.scores.fist===1 || (sdkFist && shape.closureSupport);
      if(closed && !raw.commit && !raw.arm && !raw.lift){
        raw.disarm=true;
        readings.disarm={...readings.disarm,shape:1,blend:1};
      }
      if(sdkFist){raw.commit=false;raw.arm=false}
      uncertainHold=!raw.arm&&!raw.disarm&&!raw.commit&&!raw.lift &&
        !(detector.point>=.55||detector.open>=.55||detector.victory>=.55);
    }
    const word = Object.entries({ ...detector, ...shape.scores, ...pinches }).filter(([, value]) => value >= 0.75).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "\u2013";
    return {
      readings,
      raw,
      facing,
      uncertainHold,stopInk:!!stockHold&&(raw.disarm||detector.fist>=.6),
      nativeOpen: detector.open ?? 0,
      nativePoint: detector.point ?? 0,
      word,
      curl: shape.curl,
      from:shape.from,learnedMs:shape.learnedMs,personalReady:shape.personalReady,downLimit:shape.downLimit,
      curlSignal: shape.curlSignal,
      earlyCandidates: shape.earlyCandidates,
      angleCue: shape.angleCue,
      fist: shape.scores.fist === 1
    };
  };
  return Object.assign(read, {
    resetMotion() {
      curl.resetMotion();
      pinch = pinchProvider(config.pinch);
    },
    resetCalibration: curl.resetCalibration
  });
}
function createRoleCoordinator(config) {
  const sessionRange=profileChoices.session.enabled?createRange(
    typeof a17Rapier!=="undefined"&&a17Rapier?a17Rapier:typeof RAPIER!=="undefined"?RAPIER:null,
    {...profileChoices.session,leadMs:75}):null;
  const machine = createRoleMachine(config);
  const spawn = () => createActor(machine).start();
  const actors = /* @__PURE__ */ new Map();
  const readers = /* @__PURE__ */ new Map();
  const { scope, occlusionGraceMs: grace, enabled } = config.lease;
  const screen = enabled && scope === "screen";
  let screenLease;
  function forget(id) {
    sessionRange?.cut(id); actors.get(id)?.stop();
    actors.delete(id);
    readers.delete(id);
  }
  const isDown = (id) => actors.get(id)?.getSnapshot().hasTag("touching") === true;
  const isArmed = (id) => actors.get(id)?.getSnapshot().hasTag("slot") === true;
  function earlyDeadline() {
    let earliest;
    for (const actor of actors.values()) {
      const pending = actor.getSnapshot().context.pending;
      if (pending?.role === "commit") earliest = Math.min(earliest ?? Infinity, pending.until);
    }
    return earliest;
  }
  function expireEarly(t) {
    const expired = /* @__PURE__ */ new Map();
    for (const [id, actor] of actors) {
      const pending = actor.getSnapshot().context.pending;
      if (pending?.role !== "commit" || t < pending.until) continue;
      actor.send({ type: "TICK", t, visible: false });
      actor.send({ type: "VERIFY", allowCommit: false });
      const edge = actor.getSnapshot().context.edge;
      if (edge?.type === "pointercancel") expired.set(id, edge);
    }
    return expired;
  }
  function cut(id, reason, preserve) {
    const actor = actors.get(id);
    const down = isDown(id);
    actor?.send(reason === "lost" ? { type: "HAND_LOST", contactExpired: true } : { type: "CANCEL", reason });
    sessionRange?.cut(id); readers.get(id)?.resetMotion();
    const edge = down ? actor?.getSnapshot().context.edge : void 0;
    if (!preserve) forget(id);
    return edge;
  }
  function update(inputs, t, allowCommit = true) {
    const live = new Set(inputs.map((input) => input.id));
    const previouslyDown = new Set([...actors.keys()].filter(isDown));
    const expired = /* @__PURE__ */ new Set();
    if (screen && !timeLeft(screenLease, t, grace)) screenLease = void 0;
    else if (screenLease && inputs.length) screenLease = { ...screenLease, seen: t };
    for (const [id, actor] of actors) {
      const previous = actor.getSnapshot().context.lease;
      actor.send({ type: "TICK", t, visible: live.has(id), screenLease });
      if (previous && (screen ? !screenLease : !timeLeft(previous, t, grace))) {
        actor.send({ type: "LEASE_END" });
        expired.add(id);
      }
      if (!live.has(id)) {
        actor.send({ type: "HAND_LOST", contactExpired: false });
        sessionRange?.cut(id); readers.get(id)?.resetMotion();
      }
    }
    const seen2 = inputs.map((input) => {
      const { id } = input;
      const actor = actors.get(id) ?? spawn();
      actors.set(id, actor);
      const reader = readers.get(id) ?? (input.fingertip === undefined ? handReader(config) : a29FingerReader(config));
      readers.set(id, reader);
      const before = actor.getSnapshot(), reading = reader({...input,sessionRange,rangeArmed:isArmed(id)});
      const table = machine.config.states?.[String(before.value)]?.on;
      const early = config.curl.early.enabled && selectEarlyExit(table, reading.earlyCandidates, reading.facing) || void 0;
      reading.earlyProposal = early?.role;
      // An existing stroke keeps its captured pointer across the edge.
      const outsideStart = input.inCrop === false && !previouslyDown.has(id);
      actor.send({ type: before.context.reading ? "OBSERVE" : "HAND_BACK", t, reading,
        allowCommit: allowCommit && !outsideStart, outsideStart, early });
      if (before.context.pending) actor.send({ type: "VERIFY", allowCommit });
      return { id, actor, outsideStart };
    });
    const disarmed = /* @__PURE__ */ new Set();
    for (const { id, actor } of seen2) {
      const previous = actor.getSnapshot().context.edge;
      actor.send({ type: "DISARM" });
      const edge = actor.getSnapshot().context.edge;
      if (edge !== previous && edge?.reason === config.disarm) disarmed.add(id);
    }
    if (screen && disarmed.size) {
      screenLease = void 0;
      for (const actor of actors.values()) actor.send({ type: "SCREEN_DISARM" });
    }
    const screenClear = !screen || !seen2.some(({ actor }) => actor.getSnapshot().context.reading?.raw.disarm);
    let slots = [...actors.values()].filter((actor) => actor.getSnapshot().hasTag("slot")).length;
    const armedByGesture = /* @__PURE__ */ new Set();
    for (const { id, actor, outsideStart } of seen2) {
      const before = actor.getSnapshot();
      if (before.context.edge?.type === "pointercancel" || expired.has(id)) continue;
      const heldSlot = before.hasTag("slot");
      if (!heldSlot) actor.send({ type: slots < config.maxArmed ? "SLOT_FREED" : "SLOT_TAKEN" });
      if (!outsideStart && screenClear && (heldSlot || slots < config.maxArmed)) {
        if (!heldSlot && screenLease) actor.send({ type: "SCREEN_ARM", lease: screenLease });
        actor.send({ type: "ARM", t });
        if (screen && actor.getSnapshot().context.lease !== before.context.lease) {
          screenLease = actor.getSnapshot().context.lease;
        }
      }
      if (!heldSlot && actor.getSnapshot().hasTag("slot")) {
        slots++;
        if (enabled) armedByGesture.add(id);
      }
    }
    if (screenClear && screenLease) for (const { id, actor } of seen2) {
      if (slots >= config.maxArmed) break;
      if (!actor.getSnapshot().matches("disarmed") || expired.has(id)) continue;
      actor.send({ type: "SCREEN_ARM", lease: screenLease });
      if (actor.getSnapshot().hasTag("slot")) {
        slots++;
        armedByGesture.add(id);
      }
    }
    const decisions = /* @__PURE__ */ new Map();
    for (const { id, actor } of seen2) {
      actor.send({ type: "GEOMETRY_CANCEL" });
      if (config.curl.early.enabled) actor.send({ type: "PREVIEW_LIFT" });
      actor.send({ type: "LIFT" });
      actor.send({ type: "COMMIT" });
      const snapshot2 = actor.getSnapshot();
      const { context } = snapshot2;
      const armed = snapshot2.hasTag("slot"), edge = context.edge;
      if (screen && screenLease && edge?.type === "pointerdown") screenLease = { ...screenLease, commitBy: Infinity };
      const role=armed?"disarm":"arm", bucket=context.buckets[role];
      const holdTimer=config.timing && (bucket?.matching||bucket?.paused) && !snapshot2.matches("ignored") &&
        !context.shared && (armed||!context.armBlocked) && bucket.level<config.timing[role].fillMs ?
        {action:armed?"off":"on",progress:bucket.level/config.timing[role].fillMs,confirmed:false}:undefined;
      decisions.set(id, {
        holdTimer,armed,
        down: snapshot2.hasTag("touching"),
        ignored: snapshot2.matches("ignored"),
        armProgress: !armed && !snapshot2.matches("ignored") ? (context.buckets.arm?.level ?? 0) / (config.timing?.arm.fillMs ?? 1) : 0,
        disarmProgress: armed ? context.progress : 0,
        disarmHolding: armed && (!!context.reading?.raw.disarm || !!config.timing && context.progress > 0),
        disarmedByGesture: disarmed.has(id),
        armedByGesture: armedByGesture.has(id),
        early: context.pending?.role,
        edge: edge?.type !== "pointercancel" || previouslyDown.has(id) ? edge : void 0,
        reading: context.reading
      });
    }
    const cancelled = (id) => previouslyDown.has(id) ? actors.get(id)?.getSnapshot().context.edge : void 0;
    return { decisions, cancelled };
  }
  return {
    update,
    isDown,
    isArmed,
    cut,
    forget,
    earlyDeadline,
    expireEarly,
    disposeRange:()=>sessionRange?.dispose(),
    resetCalibration() {
      sessionRange?.reset(); for (const reader of readers.values()) reader.resetCalibration();
    },
    remaining(t) {
      if (screen) return timeLeft(screenLease, t, grace);
      return Math.max(0, ...Array.from(actors.values(), (actor) => timeLeft(actor.getSnapshot().context.lease, t, grace)));
    },
    reset() {
      sessionRange?.reset(); for (const id of actors.keys()) forget(id);
      screenLease = void 0;
    }
  };
}
var makeSample = (point4, t, type, reason) => ({ ...point4, type, t, ...reason === void 0 ? {} : { reason } });
var gesture_roles_default = {
  kind: "interaction",
  id: "gesture-roles",
  port: "interaction@1",
  label: "Gesture roles: arm, commit, lift and disarm",
  configure,
  create(options, signal2) {
    const config = roleSettings(options);
    let standalone;
    let last = null;
    return {
      setZone: signal2.setZone,
      update(frame3 = {}) {
        const t = frame3.t ?? 0, candidate = frame3.hands?.[0];
        const hand = validHand(candidate) ? candidate : void 0;
        const motion = signal2.update(frame3);
        const label = frame3.handedness?.[0];
        const handedness = label === "Left" || label === "Right" ? label : null;
        const { width = 1, height = 1 } = frame3.imageSize ?? {};
        const ratio = width / height;
        const aspect2 = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
        if (!frame3[roleDecision]) standalone ??= createRoleCoordinator(config);
        const local = !frame3[roleDecision] && standalone?.update(hand ? [{
          id: 0,
          image: hand,
          world: frame3.worldLandmarks?.[0],
          gestures: frame3.gestures?.[0],
          aspect: aspect2,
          mirrored: frame3.mirrored === true,
          handedness,
          t
        }] : [], t);
        const decision = frame3[roleDecision] ?? (local ? local.decisions.get(0) : void 0);
        const point4 = decision?.point ?? motion.point;
        const edge = decision?.edge ?? (local && !hand && (local.cancelled(0) ?? standalone?.cut(0, "lost", true)));
        const events = [];
        if (edge) events.push(makeSample(edge.type === "pointercancel" ? last ?? point4 : point4, t, edge.type, edge.reason));
        else if (decision?.down && last && Math.hypot(last.x - point4.x, last.y - point4.y) > 1e-7) {
          events.push(makeSample(point4, t, "pointermove"));
        }
        if (hand) last = point4;
        return {
          events,
          point: point4,
          raw: motion.raw,
          aim: motion.aim,
          hands: hand ? [hand] : [],
          hasHand: !!hand,
          pressed: decision?.down ?? false,
          holding: false,
          zooming: false,
          paused: false,
          opacity: 1,
          missingMs: hand ? 0 : t - (motion.lastSeen ?? t),
          holdProgress: 0,
          armed: decision?.armed ?? false
        };
      }
    };
  }
};


var spotlight_default = {
  kind: "cursor",
  id: "spotlight",
  port: "visualization@1",
  label: "Spotlight (glowing dot)",
  draw(ctx, x, y, s) {
    ctx.globalAlpha = (s.alpha ?? 1) * (s.holding ? 0.55 : 1) * (s.armed === false ? 0.5 : 1);
    const r = s.primary ? 16 : 9, glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    glow.addColorStop(0, "rgba(255,255,255,0.85)");
    glow.addColorStop(0.35, "rgba(120,200,255,0.45)");
    glow.addColorStop(1, "rgba(120,200,255,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, 6.2832);
    ctx.fill();
    const fill2 = s.pressed ? 1 : Math.max(0, Math.min(1, s.progress || 0));
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.35, 0, 6.2832);
    ctx.fill();
    if (fill2 > 0) {
      ctx.fillStyle = "#ff9f2e";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.35 + r * 0.45 * fill2, 0, 6.2832);
      ctx.fill();
    }
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(0,0,0,0.6)";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, 0, 6.2832);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
};


var distance6 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var rayVector = (from, to) => {
  if (![from?.x, from?.y, to?.x, to?.y].every(Number.isFinite)) return null;
  const dx = to.x - from.x, dy = to.y - from.y, length2 = Math.hypot(dx, dy);
  return length2 > 1e-6 ? { dx, dy, length: length2 } : null;
};
var zoneRect2 = (z2) => typeof z2 === "number" ? { x: z2, y: z2, w: 1 - 2 * z2, h: 1 - 2 * z2 } : z2;
var plugin = (id, label, configure2, aim) => ({
  kind: "anchor",
  id,
  label,
  port: "anchor@1",
  configure: configure2,
  create(options) {
    return { aim: (hand, zone) => aim(hand, zone, options) };
  }
});


var landmark_default = plugin(
  "landmark",
  "Landmark",
  (a, { num: num2 }) => ({ aim: "landmark", rayLandmark: num2(a.landmark ?? 8, 0, 20, "anchor.landmark") }),
  (hand, zone, o) => hand[o.rayLandmark] || hand[5]
);


var ray = plugin("ray", "Landmark ray", (a, { num: num2 }) => {
  const src = num2(a.from ?? 0, 0, 20, "anchor.from"), to = num2(a.to ?? 5, 0, 20, "anchor.to");
  if (src === to) throw new Error("anchor.from and anchor.to must be different landmarks");
  return { aim: "landmarkRay", rayFrom: src, rayLandmark: to, rayLength: num2(a.length ?? 0.5, 0, 3, "anchor.length") };
}, (hand, zone, o) => {
  const from = hand[o.rayFrom] || hand[0], to = hand[o.rayLandmark] || hand[5], vector = rayVector(from, to);
  if (!vector) return null;
  const gain = o.rayLength * distance6(hand[0], hand[5]) / vector.length;
  return { x: to.x + vector.dx * gain, y: to.y + vector.dy * gain };
});
var ray_default = ray;


var fixed_ray_default = plugin("fixedRay", "Fixed ray", (a, { num: num2 }) => {
  const [x, y] = Array.isArray(a.direction) ? a.direction : [0, -1];
  return { aim: "fixedRay", rayLandmark: num2(a.landmark ?? 5, 0, 20, "anchor.landmark"), fixedDir: { x: num2(x, -1, 1, "anchor.direction[0]"), y: num2(y, -1, 1, "anchor.direction[1]") }, rayReach: num2(a.reach ?? 0.05, 0, 0.5, "anchor.reach") };
}, (hand, zone, o) => {
  const at = hand[o.rayLandmark] || hand[5], n = Math.hypot(o.fixedDir.x, o.fixedDir.y) || 1, r = zoneRect2(zone);
  return { x: at.x + o.fixedDir.x / n * o.rayReach * r.w, y: at.y + o.fixedDir.y / n * o.rayReach * r.h };
});


var finger_ray_default = plugin(
  "fingerRay",
  "Finger ray",
  (a, { num: num2 }) => ({ aim: "fingerRay", fingerOffset: num2(a.offsetInches ?? 2, 0, 10, "anchor.offsetInches") / 3.5 }),
  (hand, zone, o) => {
    const a = hand[5], b = hand[8], len4 = distance6(a, b), gain = len4 > 1e-6 ? o.fingerOffset * distance6(hand[0], hand[5]) / len4 : 0;
    return { x: b.x + (b.x - a.x) * gain, y: b.y + (b.y - a.y) * gain };
  }
);


var wrist_ray_default = plugin(
  "wristRay",
  "Wrist through index knuckle",
  (a, { num: num2 }) => ({ reach: num2(a.reach ?? 1, 0.3, 3, "anchor.reach") }),
  (hand, zone, o) => {
    const wrist = hand[0], knuckle = hand[5], vector = rayVector(wrist, knuckle);
    if (!vector) return null;
    const span = Math.max(vector.length, distance6(knuckle, hand[17]));
    const gain = o.reach * span / vector.length;
    return { x: knuckle.x + vector.dx * gain, y: knuckle.y + vector.dy * gain };
  }
);


init_rig();


init_rig();
var sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
var dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var len3 = (a) => Math.hypot(a[0], a[1], a[2]);
var lenXY = (a) => Math.hypot(a[0], a[1]);
var norm2 = (a) => {
  const l = len3(a);
  return l > 1e-12 ? mul3(a, 1 / l) : [0, 0, 0];
};
var mid2 = (a, b) => mul3(add3(a, b), 0.5);
var POSE = {
  nose: 0,
  ear_l: 7,
  ear_r: 8,
  shoulder_l: 11,
  shoulder_r: 12,
  wrist_l: 15,
  wrist_r: 16,
  pinky_l: 17,
  pinky_r: 18,
  index_l: 19,
  index_r: 20,
  hip_l: 23,
  hip_r: 24,
  knee_l: 25,
  knee_r: 26,
  ankle_l: 27,
  ankle_r: 28,
  heel_l: 29,
  heel_r: 30,
  toe_l: 31,
  toe_r: 32
};
var BODY_SEGMENTS = [
  { id: "pelvis", a: "hips", b: "shoulders", anchor: "a", ref: "hipLat" },
  { id: "chest", a: "hips", b: "shoulders", anchor: "b", ref: "shoulderLat" },
  // The head turns with the ear line only: its up axis is the ear line turned 90 degrees in the picture, so a tilted
  // shoulder line or noisy ear depth does not tip the skull.
  { id: "head", a: "shoulders", b: "ears", anchor: "b", ref: "earLat", up: true },
  ...["l", "r"].flatMap((s) => [
    { id: `thigh_${s}`, a: `hip_${s}`, b: `knee_${s}`, anchor: "a", ref: "hipLat", limb: true },
    { id: `shin_${s}`, a: `knee_${s}`, b: `ankle_${s}`, anchor: "a", ref: "hipLat", limb: true },
    { id: `foot_${s}`, a: `ankle_${s}`, b: `toe_${s}`, anchor: "a", ref: "hipLat", limb: true }
  ])
];
var LIMB_STRETCH = [0.75, 1.25];
function decodeBody(doc, buffer) {
  const bytes = buffer instanceof ArrayBuffer ? buffer : buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  const order = doc.segments.map((id) => BODY_SEGMENTS.findIndex((s) => s.id === id));
  if (order.some((i) => i < 0)) throw new Error("body asset: unknown segment");
  const parts = doc.parts.map((p) => {
    const q = new Int16Array(bytes, p.positions, p.vertexCount * 3), positions = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) positions[i] = q[i] * doc.quant;
    const indices = p.index32 ? new Uint32Array(bytes, p.indices, p.indexCount) : new Uint16Array(bytes, p.indices, p.indexCount);
    const part = { id: p.id, name: p.name, system: p.system, positions, indices };
    if (p.seg !== void 0) part.seg = order[p.seg];
    else {
      const raw = new Uint8Array(bytes, p.bind, p.vertexCount * 3), s = new Uint8Array(p.vertexCount * 2), w = new Float32Array(p.vertexCount * 2);
      for (let i = 0; i < p.vertexCount; i++) {
        s[i * 2] = order[raw[i * 3]];
        s[i * 2 + 1] = order[raw[i * 3 + 1]];
        w[i * 2] = raw[i * 3 + 2] / 255;
        w[i * 2 + 1] = 1 - w[i * 2];
      }
      part.bind = { s, w };
    }
    return part;
  });
  return { parts, rest: doc.rest };
}
function mirrorBody({ parts, rest }) {
  const out = parts.map((p) => {
    const positions = p.positions.slice(), indices = p.indices.slice();
    for (let i = 0; i < positions.length; i += 3) positions[i] = -positions[i];
    for (let i = 0; i < indices.length; i += 3) {
      const t = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = t;
    }
    return { ...p, positions, indices };
  });
  return { parts: out, rest: Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, [-v[0], v[1], v[2]]])) };
}
function derive(J) {
  const out = { ...J, hips: mid2(J.hip_l, J.hip_r), shoulders: mid2(J.shoulder_l, J.shoulder_r), ears: mid2(J.ear_l, J.ear_r) };
  out.hipLat = norm2(sub3(J.hip_l, J.hip_r));
  out.shoulderLat = norm2(sub3(J.shoulder_l, J.shoulder_r));
  const ear = sub3(J.ear_l, J.ear_r);
  out.earLat = norm2([ear[0], ear[1], ear[2] * 0.4]);
  out.headUp = norm2([-out.earLat[1], out.earLat[0], 0]);
  if (out.headUp[1] < 0) out.headUp = mul3(out.headUp, -1);
  return out;
}
function frame2(d, r, fallback) {
  let e2 = sub3(r, mul3(d, dot3(r, d)));
  if (len3(e2) < 0.2) e2 = sub3(fallback, mul3(d, dot3(fallback, d)));
  e2 = norm2(e2);
  return [d, e2, cross3(d, e2)];
}
function matrix(d0, r0, f0, d, r, f, s, k, anchor0, anchor) {
  const F0 = frame2(d0, r0, f0), F = frame2(d, r, f), M = new Float64Array(12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    let v = 0;
    for (let m = 0; m < 3; m++) {
      const rot = F[0][i] * F0[0][m] + F[1][i] * F0[1][m] + F[2][i] * F0[2][m];
      v += rot * ((m === j ? 1 : 0) + (k - 1) * d0[m] * d0[j]);
    }
    M[i * 3 + j] = s * v;
  }
  for (let i = 0; i < 3; i++) M[9 + i] = anchor[i] - (M[i * 3] * anchor0[0] + M[i * 3 + 1] * anchor0[1] + M[i * 3 + 2] * anchor0[2]);
  return M;
}
var seen = (p, margin2 = 0.1) => p && (p.visibility ?? 1) > 0.5 && p.x > -margin2 && p.x < 1 + margin2 && p.y > -margin2 && p.y < 1 + margin2;
function solveBody(rest, pose, W, H) {
  if (!Array.isArray(pose) || pose.length < 33 || !seen(pose[11], 0) || !seen(pose[12], 0)) return null;
  const P = (k) => {
    const p = pose[POSE[k]];
    return [p.x * W, -p.y * H, -(p.z || 0) * W];
  };
  const R = derive(rest);
  const live = {};
  for (const k of ["shoulder_l", "shoulder_r", "ear_l", "ear_r"]) live[k] = P(k);
  const hipsSeen = seen(pose[23], 0.05) && seen(pose[24], 0.05);
  const restTorso = len3(sub3(R.shoulders, R.hips)), restShoulderW = len3(sub3(rest.shoulder_l, rest.shoulder_r));
  const restHipW = len3(sub3(rest.hip_l, rest.hip_r));
  let s;
  if (hipsSeen) {
    live.hip_l = P("hip_l");
    live.hip_r = P("hip_r");
    const sm = mid2(live.shoulder_l, live.shoulder_r), hm = mid2(live.hip_l, live.hip_r);
    const widths = (lenXY(sub3(live.shoulder_l, live.shoulder_r)) / restShoulderW + lenXY(sub3(live.hip_l, live.hip_r)) / restHipW) / 2;
    s = Math.max(widths, lenXY(sub3(sm, hm)) / restTorso);
  } else {
    s = lenXY(sub3(live.shoulder_l, live.shoulder_r)) / restShoulderW;
    const drop = [0, -s * (rest.shoulder_l[1] - rest.hip_l[1]), 0];
    live.hip_l = add3(add3(live.shoulder_l, drop), mul3(sub3(live.shoulder_r, live.shoulder_l), (restShoulderW - restHipW) / 2 / restShoulderW));
    live.hip_r = add3(add3(live.shoulder_r, drop), mul3(sub3(live.shoulder_l, live.shoulder_r), (restShoulderW - restHipW) / 2 / restShoulderW));
  }
  const has = { pelvis: hipsSeen, chest: true, head: seen(pose[7], 0) && seen(pose[8], 0) };
  for (const side of ["l", "r"]) {
    let prev = `hip_${side}`, ok2 = hipsSeen;
    for (const [seg, joint] of [["thigh", `knee_${side}`], ["shin", `ankle_${side}`], ["foot", `toe_${side}`]]) {
      ok2 = ok2 && seen(pose[POSE[joint]], 0.05);
      has[`${seg}_${side}`] = ok2;
      if (!ok2) continue;
      const raw = P(joint), from = live[prev], want = s * len3(sub3(rest[joint], rest[prev])), flat = lenXY(sub3(raw, from));
      const dz = flat < want ? Math.sqrt(want * want - flat * flat) : 0;
      live[joint] = [raw[0], raw[1], from[2] + Math.sign(raw[2] - P(prev)[2] || 1) * dz];
      prev = joint;
    }
  }
  if (!has.head) {
    live.ear_l = add3(live.shoulder_l, mul3(sub3(R.ear_l, rest.shoulder_l), s));
    live.ear_r = add3(live.shoulder_r, mul3(sub3(R.ear_r, rest.shoulder_r), s));
  }
  const L = derive(live);
  const mats = new Float64Array(BODY_SEGMENTS.length * 12);
  BODY_SEGMENTS.forEach((seg, i) => {
    if (seg.limb && !has[seg.id]) {
      const parent2 = i - (seg.id.startsWith("thigh") ? i : 1);
      mats.set(mats.slice(parent2 * 12, parent2 * 12 + 12), i * 12);
      return;
    }
    const a0 = R[seg.a], b0 = R[seg.b], a = L[seg.a], b = L[seg.b];
    const k = seg.limb ? Math.max(LIMB_STRETCH[0], Math.min(LIMB_STRETCH[1], len3(sub3(b, a)) / (s * len3(sub3(b0, a0)) || 1))) : 1;
    const other = seg.ref === "hipLat" ? "shoulderLat" : "hipLat";
    const d0 = seg.up ? R.headUp : norm2(sub3(b0, a0)), d = seg.up ? L.headUp : norm2(sub3(b, a));
    mats.set(matrix(
      d0,
      R[seg.ref],
      R[other],
      d,
      L[seg.ref],
      L[other],
      s,
      k,
      seg.anchor === "a" ? a0 : b0,
      seg.anchor === "a" ? a : b
    ), i * 12);
  });
  if (!mats.every(Number.isFinite) || !(s > 0)) return null;
  return { mats, has, scale: s, joints: L };
}
function poseHand(pose, side, restHand, scale, W, H) {
  const ids = side === "l" ? [15, 17, 19] : [16, 18, 20];
  if (!ids.every((i) => seen(pose?.[i], 0.05))) return null;
  const [w, p, x] = ids.map((i) => [pose[i].x * W, -pose[i].y * H, -(pose[i].z || 0) * W]);
  const R0 = restHand;
  const d0 = norm2(sub3(mid2(R0[5], R0[17]), R0[0])), l0 = norm2(sub3(R0[5], R0[17]));
  const d = norm2(sub3(mid2(x, p), w)), l = norm2(sub3(x, p));
  const n0 = cross3(d0, l0), n = cross3(d, l);
  const F0 = frame2(d0, l0, n0), F = frame2(d, l, n);
  const rot = (v) => [0, 1, 2].map((i) => F[0][i] * dot3(F0[0], v) + F[1][i] * dot3(F0[1], v) + F[2][i] * dot3(F0[2], v));
  return Array.from({ length: 21 }, (_, j) => add3(w, mul3(rot(sub3(R0[j], R0[0])), scale)));
}


var LAYERS = ["bones", "muscles", "arteries", "veins"];
var GAP_MS = 250;
var INTRINSIC = /interosse|lumbrical|flexor pollicis brevis|abductor pollicis brevis|adductor pollicis|opponens|abductor digiti minimi|flexor digiti minimi brevis|palmaris brevis/i;
var ARM_SEGS = /* @__PURE__ */ new Set([SEGMENT_INDEX.forearm, SEGMENT_INDEX.upperarm]);
var isVessel = (p) => p.system === "arterial" || p.system === "venous";
var intrinsic = (p) => !isVessel(p) && INTRINSIC.test(p.name);
var inHand = (p) => p.seg !== void 0 ? !ARM_SEGS.has(p.seg) : intrinsic(p);
var HAND_ENDS = ["whole", "fade-2", "fade-4", "fade-6", "tendons"];
var validHandEnd = (value) => HAND_ENDS.includes(value);
var isExtrinsic = (p) => p.system !== "skeletal" && !intrinsic(p);
function updatePoseLatch(state = {}, candidate, config = {}) {
  const good = !!candidate?.elbow;
  const next = { ...state, good: good ? (state.good || 0) + 1 : 0, bad: good ? 0 : (state.bad || 0) + 1 };
  if (!next.latched && next.good >= (config.acquireFrames ?? 2)) next.latched = true;
  if (next.latched && next.bad >= (config.releaseFrames ?? 3)) next.latched = false;
  if (good) next.arm = candidate;
  return next;
}
function wristMaterial(THREE, source, variant) {
  const material = source.clone();
  material.transparent = true;
  const state = material.userData.wrist = { point: new THREE.Vector3(), axis: new THREE.Vector3(0, 1, 0), pxPerCm: 1 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wristPoint = { value: state.point };
    shader.uniforms.wristAxis = { value: state.axis };
    shader.uniforms.wristPxPerCm = { value: state.pxPerCm };
    shader.vertexShader = `varying vec3 vWristPosition;
${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nvWristPosition = transformed;");
    const alpha = variant === "tendons" ? "float wristAlpha = signedCm >= 0.0 ? 0.0 : smoothstep(0.0, 0.5, -signedCm);" : `float wristAlpha = clamp(1.0 - signedCm / ${Number(variant.slice(5)).toFixed(1)}, 0.0, 1.0);`;
    shader.fragmentShader = `varying vec3 vWristPosition;
uniform vec3 wristPoint;
uniform vec3 wristAxis;
uniform float wristPxPerCm;
${shader.fragmentShader}`.replace("#include <dithering_fragment>", `float signedCm = dot(vWristPosition - wristPoint, wristAxis) / wristPxPerCm;
${alpha}
gl_FragColor.a *= wristAlpha;
if (gl_FragColor.a < 0.01) discard;
#include <dithering_fragment>`);
  };
  material.customProgramCacheKey = () => `anatomy-wrist-${variant}`;
  return material;
}
function create2({
  THREE,
  canvas,
  asset,
  vessels = null,
  body: bodyAsset = null,
  layers = { bones: true, muscles: true, arteries: false, veins: false },
  muscleOpacity = 0.62,
  smoother = null,
  handEnd = "whole",
  poseAnchor = {}
}) {
  if (!validHandEnd(handEnd)) throw Error(`Unknown handEnd: ${handEnd}`);
  const makeSmoother = (n) => smoother ? smoother(n) : { update: (points) => points, reset() {
  } };
  const parts = [...decodeAsset(asset.doc, asset.bin), ...vessels ? decodeAsset(vessels.doc, vessels.bin) : []];
  const rigs = { right: buildRig(parts, "right"), left: buildRig(parts, "left") };
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -1e5, 1e5);
  scene.add(new THREE.HemisphereLight(16774890, 3811882, 1.6));
  const key = new THREE.DirectionalLight(16777215, 2.2);
  key.position.set(-0.4, 0.7, 1);
  scene.add(key);
  const fill2 = new THREE.DirectionalLight(12572927, 0.7);
  fill2.position.set(0.6, -0.3, 0.8);
  scene.add(fill2);
  const mats = {
    bone: new THREE.MeshStandardMaterial({ color: 15852486, roughness: 0.5, metalness: 0 }),
    muscle: new THREE.MeshStandardMaterial({
      color: 13125180,
      roughness: 0.42,
      metalness: 0,
      transparent: true,
      opacity: muscleOpacity,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    artery: new THREE.MeshStandardMaterial({ color: 14230821, roughness: 0.36 }),
    vein: new THREE.MeshStandardMaterial({ color: 2386375, roughness: 0.36 })
  };
  function makeGroup(rigParts) {
    const group = new THREE.Group();
    const meshes = rigParts.map((p) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p.positions.length), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(p.positions.length), 3));
      g.setIndex(new THREE.BufferAttribute(p.indices, 1));
      const bone = p.system === "skeletal";
      const extrinsic = isExtrinsic(p);
      const baseMaterial = bone ? mats.bone : p.system === "arterial" ? mats.artery : p.system === "venous" ? mats.vein : mats.muscle;
      const material = !bone && extrinsic && handEnd !== "whole" ? wristMaterial(THREE, baseMaterial, handEnd) : baseMaterial;
      const m = new THREE.Mesh(g, material);
      m.renderOrder = bone ? 0 : 1;
      m.frustumCulled = false;
      m.userData.part = p;
      group.add(m);
      return m;
    });
    scene.add(group);
    return { group, meshes };
  }
  const drawPart = (mesh, solvedMats) => {
    const pos = mesh.geometry.attributes.position, nrm = mesh.geometry.attributes.normal;
    skinPart(mesh.userData.part, solvedMats, pos.array, nrm.array);
    pos.needsUpdate = true;
    nrm.needsUpdate = true;
    return mesh.userData.part.positions.length / 3;
  };
  const layerOn = (p) => p.system === "skeletal" ? layers.bones : p.system === "arterial" ? layers.arteries : p.system === "venous" ? layers.veins : layers.muscles;
  function drawArm(slot, hand, pose, W, H) {
    const rig = rigs[slot.side];
    const candidate = armFromPose(pose, hand, rig.rest, palmSize(hand) / palmSize(rig.rest), W, H, poseAnchor);
    slot.poseLatch = updatePoseLatch(slot.poseLatch, candidate, poseAnchor);
    const arm = slot.poseLatch.latched ? slot.poseLatch.arm : {};
    const solved = solve(rig.rest, { hand, ...arm });
    if (!solved) {
      slot.group.visible = false;
      return { vertices: 0, forearm: false };
    }
    let vertices = 0;
    const wx = hand[0][0], wy = hand[0][1], wz = hand[0][2] || 0;
    const ax = wx - hand[9][0], ay = wy - hand[9][1], az = wz - (hand[9][2] || 0);
    const axisLength = Math.hypot(ax, ay, az) || 1;
    for (const mesh of slot.meshes) {
      const p = mesh.userData.part;
      const upper = p.seg === void 0 ? p.upperShare > 0.3 : p.name.toLowerCase().includes("humerus");
      const handOnly = inHand(p) || handEnd !== "whole" && isExtrinsic(p);
      mesh.visible = layerOn(p) && (!upper || solved.has.upperarm) && (solved.has.forearm || handOnly);
      const wrist = mesh.material.userData.wrist;
      if (wrist) {
        wrist.point.set(wx, wy, wz);
        wrist.axis.set(ax / axisLength, ay / axisLength, az / axisLength);
        wrist.pxPerCm = axisLength / 8;
      }
      if (mesh.visible) vertices += drawPart(mesh, solved.mats);
    }
    slot.group.visible = true;
    return { vertices, forearm: solved.has.forearm };
  }
  const handSlots = [], armSlots = {};
  const slotFor = (store, key2, side) => {
    if (store[key2] && store[key2].side !== side) {
      scene.remove(store[key2].group);
      store[key2] = null;
    }
    return store[key2] ??= { side, ...makeGroup(rigs[side].parts), smoother: makeSmoother(21), smooth: null, t: null };
  };
  let body = null;
  const bodyFor = (mirrored) => {
    if (!bodyAsset) return null;
    body ??= {};
    const key2 = mirrored ? "mirrored" : "plain";
    if (!body[key2]) {
      body.base ??= decodeBody(bodyAsset.doc, bodyAsset.bin);
      const src = mirrored ? mirrorBody(body.base) : body.base;
      const prepared = src.parts.map((p) => {
        const share = new Float64Array(BODY_SEGMENTS.length);
        if (p.seg !== void 0) share[p.seg] = 1;
        else {
          for (let i = 0; i < p.bind.s.length; i++) share[p.bind.s[i]] += p.bind.w[i];
          share.forEach((v, i) => {
            share[i] = v * 2 / p.bind.s.length;
          });
        }
        return { ...p, normals: vertexNormals(p.positions, p.indices), share };
      });
      body[key2] = { rest: src.rest, ...makeGroup(prepared) };
    }
    for (const k of ["plain", "mirrored"]) if (body[k]) body[k].group.visible = false;
    return body[key2];
  };
  const poseSmoother = makeSmoother(33);
  let poseT = null;
  let lastInfo = { hands: 0, arms: 0, body: false, vertices: 0 };
  function update(frame3, size) {
    const W = size.width, H = size.height;
    camera.left = 0;
    camera.right = W;
    camera.top = 0;
    camera.bottom = -H;
    camera.updateProjectionMatrix();
    const hands = Array.isArray(frame3?.hands) ? frame3.hands.slice(0, 2) : [];
    let vertices = 0, arms = 0;
    const rawPose = Array.isArray(frame3?.pose) && frame3.pose.length >= 33 ? frame3.pose : null;
    if (!rawPose || !(frame3.t - poseT <= GAP_MS)) poseSmoother.reset();
    const pose = rawPose ? poseSmoother.update(rawPose, frame3.t) : null;
    poseT = rawPose ? frame3.t : null;
    const trackedHands = [];
    for (let i = 0; i < 2; i++) {
      const h = hands[i];
      const valid2 = h && h.length === 21 && h.every((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
      if (!valid2) {
        const slot2 = handSlots[i];
        if (slot2) {
          slot2.group.visible = false;
          slot2.smooth = null;
        }
        continue;
      }
      const slot = slotFor(handSlots, i, handSide(frame3.handedness?.[i] ?? "Right", frame3.mirrored));
      const raw = h.map((p) => toWorld(p, W, H));
      const jump = slot.smooth && Math.hypot(raw[0][0] - slot.smooth[0][0], raw[0][1] - slot.smooth[0][1]) > palmPx(raw);
      if (!slot.smooth || jump || !(frame3.t - slot.t <= GAP_MS)) slot.smoother.reset();
      slot.smooth = slot.smoother.update(h, frame3.t).map((p) => toWorld(p, W, H));
      slot.t = frame3.t;
      const r = drawArm(slot, slot.smooth, pose, W, H);
      vertices += r.vertices;
      if (r.forearm) arms++;
      trackedHands.push(slot.smooth);
    }
    let bodyOn = false;
    const B = pose && bodyAsset ? bodyFor(!!frame3.mirrored) : null;
    const solvedBody = B ? solveBody(B.rest, pose, W, H) : null;
    if (B && solvedBody) {
      bodyOn = true;
      for (const mesh of B.meshes) {
        const p = mesh.userData.part;
        let seenShare = 0;
        p.share.forEach((v, i) => {
          if (solvedBody.has[BODY_SEGMENTS[i].id] !== false) seenShare += v;
        });
        mesh.visible = layerOn(p) && seenShare >= 0.85;
        if (mesh.visible) vertices += drawPart(mesh, solvedBody.mats);
      }
      B.group.visible = true;
    }
    for (const side of ["l", "r"]) {
      const slotSide = handSide(side === "r" ? "Right" : "Left", frame3.mirrored);
      const wristIdx = side === "l" ? 15 : 16;
      const covered = pose && trackedHands.some((h) => Math.hypot(h[0][0] - pose[wristIdx].x * W, h[0][1] + pose[wristIdx].y * H) < palmPx(h) * 2);
      const hand = solvedBody && !covered ? poseHand(pose, side, rigs[slotSide].rest, solvedBody.scale, W, H) : null;
      if (!hand) {
        if (armSlots[side]) armSlots[side].group.visible = false;
        continue;
      }
      const r = drawArm(slotFor(armSlots, side, slotSide), hand, pose, W, H);
      vertices += r.vertices;
      if (r.forearm) arms++;
    }
    lastInfo = { hands: hands.length, arms, body: bodyOn, vertices };
    return lastInfo;
  }
  function resize2(width, height, dpr = 1) {
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
  }
  return {
    update,
    resize: resize2,
    render: () => renderer.render(scene, camera),
    info: () => lastInfo,
    setLayers: (next) => Object.assign(layers, next),
    dispose: () => {
      scene.traverse((o) => o.isMesh && o.geometry.dispose());
      scene.traverse((o) => o.isMesh && o.material !== mats.bone && o.material !== mats.muscle && o.material.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      renderer.dispose();
    }
  };
}
var palmPx = (J) => Math.hypot(J[0][0] - J[9][0], J[0][1] - J[9][1]) * 1.5;
var anatomy_scene_default = { kind: "scene", id: "anatomy", port: "scene@1", label: "Anatomy: bones, muscles and vessels (BodyParts3D, CC BY 4.0)", create: create2 };


var EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]];
var skeleton_default = {
  kind: "scene",
  id: "skeleton",
  port: "scene@1",
  label: "Hand skeleton wireframe",
  create({ canvas, opacity = 0.8, lineWidth = 1 }) {
    const ctx = canvas.getContext("2d");
    let frame3 = null, size = { width: 1, height: 1 };
    return {
      update(next, nextSize) {
        frame3 = next;
        size = nextSize;
      },
      resize(w, h, dpr = 1) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      },
      render() {
        ctx.clearRect(0, 0, size.width, size.height);
        ctx.globalAlpha = opacity;
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = "#b8ffe2";
        ctx.beginPath();
        for (const hand of frame3?.hands ?? []) for (const [a, b] of EDGES) {
          const from = hand?.[a], to = hand?.[b];
          if (![from?.x, from?.y, to?.x, to?.y].every(Number.isFinite)) continue;
          ctx.moveTo(from.x * size.width, from.y * size.height);
          ctx.lineTo(to.x * size.width, to.y * size.height);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      },
      info: () => ({ hands: frame3?.hands?.length ?? 0 }),
      setLayers() {
      },
      dispose() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }
};


function createPlacement(type, style) {
  return { kind: "compositor", id: type, port: "compositor@1", label: `${type} canvas`, create({ document: document2, host, video: video2, videoOpacity = 1 }) {
    const canvas = document2.createElement("canvas");
    canvas.dataset.touchlessScene = type;
    canvas.style.cssText = `pointer-events:none;${style}`;
    if (video2) video2.style.opacity = String(videoOpacity);
    host.append(canvas);
    return { canvas, resize(w, h, dpr = 1) {
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }, remove() {
      canvas.remove();
    } };
  } };
}


var page_default = createPlacement("page", "position:absolute;inset:0;width:100%;height:100%");


var pip_default = createPlacement("pip", "position:absolute;right:16px;bottom:16px;width:260px;aspect-ratio:4/3");


var video_default = createPlacement("video", "position:absolute;inset:0;width:100%;height:100%");


var one_euro_default2 = {
  kind: "refinery",
  id: "oneEuro",
  port: "refinery@1",
  label: "One Euro landmark refinery",
  create(stage = {}) {
    const banks = /* @__PURE__ */ new Map();
    const refine = (points, key, t) => Array.isArray(points) ? points.map((point4, i) => {
      if (!point4 || !Number.isFinite(point4.x) || !Number.isFinite(point4.y)) return null;
      const id = `${key}:${i}`;
      if (!banks.has(id)) banks.set(id, createOneEuro2D(stage));
      return { ...point4, ...banks.get(id).filter(point4, t) };
    }).filter((p) => p !== null) : [];
    return {
      update(frame3 = {}) {
        const t = Number.isFinite(frame3.t) ? frame3.t : 0;
        return {
          ...frame3,
          t,
          hands: (frame3.hands ?? []).map((h, i) => refine(h, `hand:${i}`, t)),
          pose: frame3.pose ? refine(frame3.pose, "pose", t) : frame3.pose,
          refined: true
        };
      },
      resetLandmark(index) { banks.delete("hand:0:" + index); },
      reset() {
        for (const filter of banks.values()) filter.reset();
        banks.clear();
      }
    };
  }
};


var raw_default = {
  kind: "refinery",
  id: "raw",
  port: "refinery@1",
  label: "Raw landmark passthrough",
  create: () => ({ update: (frame3) => frame3, reset() {
  } })
};


var buttons = { left: 0, middle: 1, right: 2 };
var masks = { left: 1, right: 2, middle: 4 };
var touchShape = { radiusX: 8, radiusY: 6, force: 0.5 };
var pointerShape = { width: touchShape.radiusX * 2, height: touchShape.radiusY * 2 };
var nextTouchId = 1073741824;
function createDOMOutput({
  document: document2,
  multiClickMs = 500,
  multiClickPx = 8,
  touchTapSlopPx = 12,
  pointerCaptureSignal,
  mayEmit = () => true,
  stockTouch = () => false
} = {}) {
  if (!document2?.elementFromPoint) throw new TypeError("dom@1 needs a document");
  const view = document2.defaultView;
  const win = view ?? globalThis;
  const contacts = /* @__PURE__ */ new Map();
  let lastClick = null;
  let lastTap = null;
  let mouseTarget = null;
  let touchMoveCommitted = false;
  const pixel = (event) => ({
    x: event.registeredTip===true&&Number.isFinite(event.x)&&(event.x*Math.max(1,(win.innerWidth??1)-1))>=0&&(event.x*Math.max(1,(win.innerWidth??1)-1))<win.innerWidth?(event.x*Math.max(1,(win.innerWidth??1)-1)):Math.max(0, Math.min(1, Number(event.x) || 0)) * Math.max(1, (win.innerWidth ?? 1) - 1),
    y: event.registeredTip===true&&Number.isFinite(event.y)&&(event.y*Math.max(1,(win.innerHeight??1)-1))>=0&&(event.y*Math.max(1,(win.innerHeight??1)-1))<win.innerHeight?(event.y*Math.max(1,(win.innerHeight??1)-1)):Math.max(0, Math.min(1, Number(event.y) || 0)) * Math.max(1, (win.innerHeight ?? 1) - 1)
  });
  const screenPoint = (x, y) => {
    for (let frame3 = view?.frameElement; frame3; frame3 = frame3.ownerDocument.defaultView?.frameElement) {
      const rect = frame3.getBoundingClientRect();
      x += rect.left + frame3.clientLeft;
      y += rect.top + frame3.clientTop;
    }
    return { screenX: x + (win.screenX ?? 0), screenY: y + (win.screenY ?? 0) };
  };
  const makeTouch = (identifier, target, point4) => {
    const { clientX = 0, clientY = 0, screenX = 0, screenY = 0 } = point4;
    const init = {
      identifier,
      target,
      clientX,
      clientY,
      screenX,
      screenY,
      ...touchShape,
      pageX: clientX + (win.scrollX ?? 0),
      pageY: clientY + (win.scrollY ?? 0)
    };
    return win.Touch ? new win.Touch(init) : init;
  };
  const fire = (target, EventType, type, init) => {
    const event = new EventType(type, { bubbles: true, cancelable: true, composed: true, ...init });
    target.dispatchEvent(event);
    return event;
  };
  const capture = view?.Element ? createCapture(view, pointerCaptureSignal) : null;
  const touch = (target, type, changedTouches, instant = false) => {
    if (!win.TouchEvent) return;
    const ending = type === "touchend" || type === "touchcancel";
    const active = [...contacts.values()].filter((c) => c.pointerType === "touch").map((c) => c.touch).filter((t) => !(ending && changedTouches.includes(t)));
    const lists = { touches: active, targetTouches: active.filter((t) => t.target === target), changedTouches };
    const cancelable = type !== "touchcancel" && (instant || type === "touchstart" || !touchMoveCommitted);
    const eventInit = { bubbles: true, cancelable, composed: true, view };
    let dispatched;
    if (win.Touch) {
      const { touches, targetTouches, changedTouches: changedTouches2 } = lists;
      dispatched = fire(target, win.TouchEvent, type, { ...eventInit, touches, targetTouches, changedTouches: changedTouches2 });
    } else {
      const event = new win.TouchEvent(type, eventInit);
      for (const [name, points] of Object.entries(lists)) Object.defineProperty(event, name, { value: points });
      target.dispatchEvent(event);
      dispatched = event;
    }
    if (dispatched.defaultPrevented) {
      for (const contact of contacts.values()) {
        if (contact.pointerType === "touch" && (!instant || changedTouches.includes(contact.touch))) contact.touchBlocked = true;
      }
    } else if (type === "touchmove") touchMoveCommitted = true;
    return dispatched;
  };
  const parent2 = (node) => node.parentElement ?? node.getRootNode().host;
  function boundary(from, to, pointer2, init, sent) {
    if (from === to) return;
    const chain = (node) => {
      const path = [];
      for (let current2 = node; current2; current2 = parent2(current2)) path.push(current2);
      return path;
    };
    const old = chain(from), next = chain(to);
    const prefix = pointer2 ? "pointer" : "mouse";
    const ctor = pointer2 ? win.PointerEvent : win.MouseEvent;
    const emit2 = (node, type, relatedTarget, direct = false) => {
      if (pointer2 && !mayEmit()) return;
      fire(node, ctor, prefix + type, {
        ...init,
        relatedTarget,
        bubbles: !direct,
        cancelable: !direct,
        composed: !direct
      });
      sent.push(prefix + type);
    };
    if (from) emit2(from, "out", to);
    for (const node of old) if (!next.includes(node)) emit2(node, "leave", to, true);
    if (to) emit2(to, "over", from);
    for (const node of next.reverse()) if (!old.includes(node)) emit2(node, "enter", from, true);
  }
  function tap(held, target, init, t, sent) {
    const position = { x: held.start.x, y: held.start.y };
    const at = {
      ...init,
      clientX: Math.round(position.x),
      clientY: Math.round(position.y),
      screenX: Math.round(init.screenX ?? 0),
      screenY: Math.round(init.screenY ?? 0),
      button: 0,
      buttons: 0,
      pressure: 0,
      width: 1,
      height: 1
    };
    const detail = lastTap && lastTap.target === target && t >= lastTap.t && t - lastTap.t <= multiClickMs && Math.hypot(position.x - lastTap.x, position.y - lastTap.y) <= multiClickPx ? lastTap.detail + 1 : 1;
    lastTap = { ...position, target, detail, t };
    boundary(mouseTarget, target, false, at, sent);
    mouseTarget = target;
    if (held.compatibility) {
      const mouse = (type, next) => {
        sent.push(type);
        return fire(target, win.MouseEvent, type, { ...at, ...next });
      };
      mouse("mousemove", {});
      if (!mouse("mousedown", { buttons: 1, detail }).defaultPrevented) {
        const focusable = target.closest('button,input,select,textarea,a[href],[tabindex],[contenteditable]:not([contenteditable="false"])');
        if (focusable && !focusable.matches(":disabled")) focusable.focus({ preventScroll: true });
        else if (document2.activeElement instanceof win.HTMLElement) document2.activeElement.blur();
      }
      mouse("mouseup", { detail });
    }
    fire(target, win.PointerEvent, "click", { ...at, detail, isPrimary: false });
    sent.push("click");
    if (detail === 2) {
      fire(target, win.MouseEvent, "dblclick", { ...at, detail });
      sent.push("dblclick");
    }
  }
  const deepest = (x, y) => {
    let target = document2.elementFromPoint(x, y);
    for (let depth = 0; target?.shadowRoot?.elementFromPoint && depth < 32; depth++) {
      const inner = target.shadowRoot.elementFromPoint(x, y);
      if (!inner || inner === target) break;
      target = inner;
    }
    return target;
  };
  function dispatch(event, moved, instantTarget) {
    if (!event || !["pointermove", "pointerdown", "pointerup", "pointercancel", "wheel"].includes(event.type)) return [];
    if (!Number.isFinite(event.x) || !Number.isFinite(event.y) || pointerCaptureSignal?.aborted) return [];
    const { x, y } = pixel(event), sourceId = event.pointerId ?? 1;
    if (pointerCaptureSignal && (!Number.isInteger(sourceId) || sourceId < 0 || sourceId > 2147483646)) return [];
    const held = contacts.get(sourceId);
    const pointerType = held?.pointerType ?? event.pointerType ?? (sourceId > 1 ? "touch" : "mouse");
    const isTouch = pointerType === "touch";
    if (isTouch && (event.type === "pointerdown" ? held : !held)) return [];
    const buttonName = event.button ?? held?.button ?? "left";
    const button = buttons[buttonName] ?? 0;
    const point4 = { clientX: x, clientY: y, ...screenPoint(x, y), view };
    if (event.type === "wheel") {
      const target2 = held?.target ?? deepest(x, y);
      if (!target2) return [];
      fire(target2, win.WheelEvent, "wheel", { ...point4, deltaX: Number(event.deltaX) || 0, deltaY: event.deltaY });
      return ["wheel"];
    }
    const id = held?.id ?? (isTouch ? nextTouchId++ : pointerCaptureSignal ? -2 - sourceId : sourceId);
    const isPrimary = held?.primary ?? (!isTouch || ![...contacts.values()].some((c) => c.pointerType === "touch"));
    const down = event.type === "pointerdown" || event.type === "pointermove" && held;
    const common = {
      ...point4,
      pointerId: id,
      pointerType,
      isPrimary,
      button: isTouch && (event.type === "pointermove" || event.type === "pointercancel") ? -1 : button,
      buttons: down ? masks[buttonName] : 0
    };
    const init = isTouch ? {
      ...common,
      pressure: down ? touchShape.force : 0,
      ...event.type === "pointerup" ? { width: 1, height: 1 } : pointerShape,
      cancelable: event.type !== "pointercancel"
    } : { ...common, pressure: down ? 0.5 : 0 };
    const captured = capture?.advance(id, init);
    const target = captured === void 0 ? held?.target ?? instantTarget ?? deepest(x, y) : captured ?? deepest(x, y) ?? held?.target;
    if (!target) return [];
    const sent = [];
    if (isTouch) boundary(held?.boundary ?? null, target, true, init, sent);
    if (isTouch && !mayEmit() && (down || event.type === "pointerdown")) return sent;
    if (held) held.boundary = target;
    if (event.type === "pointerdown") capture?.start(id, isTouch ? target : void 0);
    // Install the pointer lease before a receiver can synchronously stop us.
    // A touch lease begins separately, only when touchstart is actually sent.
    const ending = event.type === "pointerup" || event.type === "pointercancel";
    if (ending) contacts.delete(sourceId);
    if (held && isTouch) held.excursion = Math.max(held.excursion, Math.hypot(x - held.start.x, y - held.start.y));
    if (event.type === "pointerdown") {
      const touchPoint = makeTouch(sourceId, target, point4);
      if (isTouch && isPrimary) touchMoveCommitted = false;
      if (isTouch && !isPrimary && !instantTarget) {
        for (const c of contacts.values()) if (c.pointerType === "touch") c.multiTouch = true;
      }
      contacts.set(sourceId, {
        id,
        target,
        button: buttonName,
        touch: touchPoint,
        pointerType,
        primary: isPrimary,
        start: { x, y },
        excursion: 0,
        compatibility: false, touchStarted: false,
        touchBlocked: false,
        multiTouch: isTouch && !isPrimary,
        boundary: target
      });
    }
    sent.push(event.type);
    const pointer2 = fire(target, win.PointerEvent, event.type, init);
    if (!ending && !mayEmit()) return sent;
    if (event.type === "pointerdown") {
      const active = contacts.get(sourceId);
      active.compatibility = !pointer2.defaultPrevented;
      if (isTouch) {
        active.touchStarted = !!win.TouchEvent;
        if (touch(target, "touchstart", [active.touch], !!instantTarget)) sent.push("touchstart");
      } else fire(target, win.MouseEvent, "mousedown", common);
    } else if (event.type === "pointermove") {
      if (isTouch && held) {
        held.touch = makeTouch(sourceId, held.target, point4);
        if (stockTouch() || held.multiTouch || held.excursion >= touchTapSlopPx) {
          if (moved) moved(held.target, held.touch);
          else if (touch(held.target, "touchmove", [held.touch])) sent.push("touchmove");
        }
      } else fire(target, win.MouseEvent, "mousemove", common);
    } else {
      if (isTouch && held) {
        capture?.end(id, init);
        boundary(held.boundary, null, true, init, sent);
        held.touch = makeTouch(sourceId, held.target, point4);
        const type = event.type === "pointercancel" ? "touchcancel" : "touchend";
        if (held.touchStarted && touch(held.target, type, [held.touch], !!instantTarget)) sent.push(type);
        if (!stockTouch() && event.type === "pointerup" && (instantTarget || held.primary && !held.multiTouch) && !held.touchBlocked && held.excursion < touchTapSlopPx) {
          tap(held, target, init, Number.isFinite(event.t) ? event.t : win.performance.now(), sent);
        }
      } else {
        fire(target, win.MouseEvent, "mouseup", { ...common, buttons: 0 });
        if (event.type === "pointerup") {
          const t = Number.isFinite(event.t) ? event.t : 0;
          const close = lastClick && t - lastClick.t <= multiClickMs && Math.hypot(x - lastClick.x, y - lastClick.y) <= multiClickPx && buttonName === lastClick.button;
          const detail = close ? lastClick.detail + 1 : 1;
          lastClick = { t, x, y, button: buttonName, detail };
          const activation = buttonName === "right" ? "contextmenu" : buttonName === "middle" ? "auxclick" : "click";
          fire(target, win.MouseEvent, activation, { ...common, buttons: 0, detail });
          if (buttonName === "left" && detail === 2) fire(target, win.MouseEvent, "dblclick", { ...common, buttons: 0, detail });
        }
      }
      if (!isTouch) capture?.end(id, init);
    }
    return sent;
  }
  const cancel2 = (event) => dispatch({ ...event, type: "pointercancel" });
  function release() {
    for (const [id, c] of [...contacts]) cancel2({
      pointerId: id,
      pointerType: c.pointerType,
      x: c.touch.clientX / Math.max(1, win.innerWidth - 1),
      y: c.touch.clientY / Math.max(1, win.innerHeight - 1)
    });
  }
  function batchMoves() {
    const targets = /* @__PURE__ */ new Map();
    return {
      dispatch(event) {
        return dispatch(event, (target, point4) => {
          let points = targets.get(target);
          if (!points) targets.set(target, points = /* @__PURE__ */ new Map());
          points.set(point4.identifier, point4);
        });
      },
      flush() {
        const batches = [...targets];
        targets.clear();
        const sent = [];
        for (const [target, points] of batches) {
          if (touch(target, "touchmove", [...points.values()])) sent.push("touchmove");
        }
        return sent;
      }
    };
  }
  function tapOnDown(event, isControl) {
    if (event.type !== "pointerdown" || event.pointerType !== "touch") return null;
    const { x, y } = pixel(event);
    const target = deepest(x, y);
    if (!target || !isControl(target)) return null;
    const down = dispatch(event, void 0, target);
    if (!down.length) return null;
    return [...down, ...dispatch({ ...event, type: "pointerup" }, void 0, target)];
  }
  return { dispatch: (event) => dispatch(event), cancel: cancel2, release, batchMoves, tapOnDown };
}
function createCapture(win, signal2) {
  const proto = win.Element.prototype;
  const { setPointerCapture, releasePointerCapture, hasPointerCapture } = proto;
  const active = /* @__PURE__ */ new Map();
  if (signal2 && !signal2.aborted) {
    proto.setPointerCapture = function(id) {
      const contact = active.get(id);
      if (!contact || this.ownerDocument !== win.document) return setPointerCapture.call(this, id);
      if (!this.isConnected) throw new win.DOMException("The capture element is detached", "InvalidStateError");
      contact.pending = this;
    };
    proto.releasePointerCapture = function(id) {
      const contact = active.get(id);
      if (!contact || this.ownerDocument !== win.document) return releasePointerCapture.call(this, id);
      if (contact.pending === this) contact.pending = null;
    };
    proto.hasPointerCapture = function(id) {
      const contact = active.get(id);
      if (!contact || this.ownerDocument !== win.document) return hasPointerCapture.call(this, id);
      return contact.pending === this;
    };
    signal2.addEventListener("abort", () => {
      Object.assign(proto, { setPointerCapture, releasePointerCapture, hasPointerCapture });
      active.clear();
    }, { once: true });
  }
  function notify(target, type, init) {
    (target.isConnected ? target : win.document).dispatchEvent(new win.PointerEvent(type, {
      ...init,
      bubbles: true,
      composed: true,
      cancelable: false
    }));
  }
  return {
    start(id, pending) {
      if (!active.has(id)) active.set(id, { pending });
    },
    advance(id, init) {
      const contact = active.get(id);
      if (!contact) return void 0;
      if (contact.pending && !contact.pending.isConnected) contact.pending = null;
      const next = contact.pending, previous = contact.target;
      if (next !== previous) {
        contact.target = next;
        if (previous) notify(previous, "lostpointercapture", init);
        if (next) notify(next, "gotpointercapture", init);
      }
      return next;
    },
    end(id, init) {
      const target = active.get(id)?.target;
      active.delete(id);
      if (target) notify(target, "lostpointercapture", init);
    }
  };
}
var dom_default = { kind: "output", id: "dom", port: "output@1", label: "In-page DOM events", create: createDOMOutput };


var gap_default = { kind: "pinch", id: "gap", port: "pinch@1", label: "Gap: thumb-to-finger distance with hysteresis", create: createGapPinch };


var z = (q) => Number.isFinite(q.z) ? q.z : 0;
var D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, z(a) - z(b));
var ok = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y);
function createSphereContact(o) {
  const S = { radius: { default: 0.125 }, targets: [8], match: "any", rejectTargets: [], openGap: 0.15, impactMs: 0, holdMs: 0, ttiMs: 0, ...o.sphere || {} };
  const gateFingers = [[8, 5], [12, 9], [16, 13], [20, 17]].filter(([tip]) => !S.targets.includes(tip));
  const pick = S.match === "all" ? Math.max : Math.min;
  let g0 = null, t0 = null, v = 0, openAt = -Infinity, armed = false, contactSince = null;
  function update(hand, thumb, t) {
    const reject = () => {
      contactSince = null;
      return false;
    };
    if (!ok(thumb) || !ok(hand[0]) || !ok(hand[5]) || !S.targets.every((i) => ok(hand[i]))) return reject();
    const scale = D(hand[0], hand[5]);
    if (!(scale > 0)) return reject();
    if (o.pinchFingerGate > 0 && ![0, ...gateFingers.flat()].every((i) => ok(hand[i]))) return reject();
    const r = (i) => (S.radius[i] ?? S.radius.default) * scale, gapTo = (i) => D(thumb, hand[i]) - r(4) - r(i);
    const g = pick(...S.targets.map(gapTo)) / scale;
    if (g0 !== null && t > t0) v += 0.5 * ((g - g0) / (t - t0) - v);
    g0 = g;
    t0 = t;
    if (g > S.openGap) {
      openAt = t;
      armed = true;
    }
    const tti = v < 0 ? g / -v : Infinity;
    let contact = g <= 0 || S.ttiMs > 0 && tti <= S.ttiMs && g < S.openGap;
    if (contact && S.rejectTargets.some((i) => ok(hand[i]) && gapTo(i) <= 0)) contact = false;
    if (contact && S.impactMs > 0 && t - openAt > S.impactMs) contact = false;
    if (contact && o.requireOpen && !armed) contact = false;
    if (contact && o.pinchFingerGate > 0 && gateFingers.length) {
      const w = hand[0], rr = (tip, knuckle) => Math.hypot(hand[tip].x - w.x, hand[tip].y - w.y) / Math.hypot(hand[knuckle].x - w.x, hand[knuckle].y - w.y);
      if (gateFingers.reduce((a, [tip, k]) => a + rr(tip, k), 0) / gateFingers.length < o.pinchFingerGate) contact = false;
    }
    contactSince = contact ? contactSince ?? t : null;
    if (contact && S.holdMs > 0 && t - contactSince < S.holdMs) contact = false;
    if (contact) armed = false;
    return contact;
  }
  function reset() {
    g0 = null;
    t0 = null;
    v = 0;
    openAt = -Infinity;
    armed = false;
    contactSince = null;
  }
  return { update, reset };
}
var sphere_default = {
  kind: "pinch",
  id: "sphere",
  port: "pinch@1",
  label: "Sphere contact: fingertip spheres with physics checks",
  configure: (o) => o,
  create: (o) => createGapPinch({ ...o, contact: createSphereContact(o) })
};


var clamp012 = (n) => Math.max(0, Math.min(1, Number(n) || 0));
function toViewportPixels(point4, viewport2) {
  return { x: clamp012(point4.x) * Math.max(1, viewport2.width - 1), y: clamp012(point4.y) * Math.max(1, viewport2.height - 1) };
}


function createCDPDispatcher(options = {}) {
  let pressed = false;
  let pressedButton = "left", pressedCount = 1;
  let lastPress = null;
  let multiClickMs = options.multiClickMs ?? 500, multiClickPx = options.multiClickPx ?? 8, multiClickGapMs = options.multiClickGapMs ?? 0;
  let point4 = { x: 0.5, y: 0.5 };
  let lastGood = null;
  const usable = (v) => Number.isFinite(v?.width) && v.width >= 1 && Number.isFinite(v?.height) && v.height >= 1;
  function dispatch(event, viewport2) {
    if (!usable(viewport2)) {
      const releasing = pressed && lastGood && (event?.type === "pointerup" || event?.type === "pointercancel");
      if (!releasing) return [];
      viewport2 = lastGood;
    }
    lastGood = { width: viewport2.width, height: viewport2.height };
    if (!event || !["pointermove", "pointerdown", "pointerup", "pointercancel", "wheel"].includes(event.type)) return [];
    if (!Number.isFinite(event.x) || !Number.isFinite(event.y)) return [];
    point4 = { x: clamp012(event.x), y: clamp012(event.y) };
    const p = {
      ...toViewportPixels(point4, viewport2),
      pointerType: "mouse",
      buttons: pressed ? { left: 1, right: 2, middle: 4 }[pressedButton] ?? 1 : 0
    };
    if (event.type === "pointerdown") {
      if (pressed) return [];
      const button = ["left", "right", "middle"].includes(event.button) ? event.button : "left";
      const at = Number.isFinite(event.t) ? event.t : 0;
      const since = multiClickGapMs > 0 ? lastPress?.upAt ?? Infinity : lastPress?.t;
      const limit = multiClickGapMs > 0 ? multiClickGapMs : multiClickMs;
      const close = lastPress && limit > 0 && at - since <= limit && Math.hypot(p.x - lastPress.x, p.y - lastPress.y) <= multiClickPx && button === lastPress.button;
      pressedCount = close ? Math.min(3, lastPress.count + 1) : 1;
      lastPress = { t: at, x: p.x, y: p.y, button, count: pressedCount };
      pressedButton = button;
      pressed = true;
      return [{ method: "Input.dispatchMouseEvent", params: { ...p, type: "mousePressed", button, buttons: { left: 1, right: 2, middle: 4 }[button], clickCount: pressedCount } }];
    }
    if (event.type === "pointerup" || event.type === "pointercancel") {
      if (!pressed) return [];
      pressed = false;
      if (lastPress) lastPress.upAt = Number.isFinite(event.t) ? event.t : 0;
      if (event.type === "pointercancel") return [{ method: "Input.dispatchMouseEvent", params: {
        ...p,
        type: "mouseMoved",
        button: "none",
        buttons: 0
      } }];
      return [{ method: "Input.dispatchMouseEvent", params: { ...p, type: "mouseReleased", button: pressedButton, buttons: 0, clickCount: pressedCount } }];
    }
    if (event.type === "wheel") {
      if (!Number.isFinite(event.deltaY)) return [];
      return [{ method: "Input.dispatchMouseEvent", params: {
        ...p,
        type: "mouseWheel",
        modifiers: event.ctrlKey ? 2 : 0,
        deltaX: Math.max(-120, Math.min(120, Number(event.deltaX) || 0)),
        deltaY: Math.max(-120, Math.min(120, event.deltaY))
      } }];
    }
    return [{ method: "Input.dispatchMouseEvent", params: { ...p, type: "mouseMoved", button: pressed ? "left" : "none" } }];
  }
  function release(viewport2) {
    return dispatch({ type: "pointerup", ...point4 }, viewport2);
  }
  function abandon() {
    pressed = false;
    pressedButton = "left";
    pressedCount = 1;
  }
  function configure2(next = {}) {
    multiClickMs = next.multiClickMs ?? multiClickMs;
    multiClickPx = next.multiClickPx ?? multiClickPx;
    multiClickGapMs = next.multiClickGapMs ?? multiClickGapMs;
  }
  return { dispatch, release, abandon, configure: configure2, get pressed() {
    return pressed;
  } };
}


var TYPES = /* @__PURE__ */ new Set(["pointerdown", "pointermove", "pointerup", "pointercancel"]);
var validViewport = (viewport2) => Number.isFinite(viewport2?.width) && viewport2.width >= 1 && Number.isFinite(viewport2?.height) && viewport2.height >= 1;
function createTouchDispatch() {
  const contacts = /* @__PURE__ */ new Map();
  function dispatch(event, viewport2) {
    if (!event || !TYPES.has(event.type) || !validViewport(viewport2)) return [];
    if (event.pointerId !== 0 && event.pointerId !== 1 || !Number.isFinite(event.x) || !Number.isFinite(event.y) || event.x < 0 || event.x > 1 || event.y < 0 || event.y > 1) return [];
    const pressed = contacts.has(event.pointerId);
    if (event.type === "pointerdown" && pressed) return [];
    if (event.type !== "pointerdown" && !pressed) return [];
    const point4 = {
      id: event.pointerId,
      x: event.x * Math.max(1, viewport2.width - 1),
      y: event.y * Math.max(1, viewport2.height - 1)
    };
    let type;
    if (event.type === "pointerdown") {
      contacts.set(event.pointerId, point4);
      type = "touchStart";
    } else if (event.type === "pointermove") {
      contacts.set(event.pointerId, point4);
      type = "touchMove";
    } else {
      contacts.delete(event.pointerId);
      type = event.type === "pointerup" ? "touchEnd" : "touchCancel";
      if (type === "touchCancel") {
        if (contacts.size) return [{ method: "Input.dispatchTouchEvent", params: { type: "touchEnd", touchPoints: [point4] } }];
        return [{ method: "Input.dispatchTouchEvent", params: { type, touchPoints: [] } }];
      }
      return [{ method: "Input.dispatchTouchEvent", params: { type, touchPoints: [point4] } }];
    }
    return [{
      method: "Input.dispatchTouchEvent",
      params: { type, touchPoints: [...contacts.values()].sort((a, b) => a.id - b.id) }
    }];
  }
  function release() {
    if (!contacts.size) return [];
    contacts.clear();
    return [{ method: "Input.dispatchTouchEvent", params: { type: "touchCancel", touchPoints: [] } }];
  }
  return { dispatch, release, get pressed() {
    return contacts.size > 0;
  } };
}


var cdp_default = {
  kind: "injector",
  id: "cdp",
  port: "injector@1",
  label: "Chrome DevTools input (mouse, or touch for two hands)",
  createMouse: (options) => createCDPDispatcher(options),
  createTouch: () => createTouchDispatch()
};


var recorder = () => {
  const log2 = [];
  let pressed = false;
  return {
    log: log2,
    dispatch(event) {
      if (event?.type === "pointerdown") pressed = true;
      if (event?.type === "pointerup" || event?.type === "pointercancel") pressed = false;
      log2.push(event);
      return [];
    },
    release() {
      pressed = false;
      return [];
    },
    abandon() {
      pressed = false;
    },
    configure() {
    },
    get pressed() {
      return pressed;
    }
  };
};
var recording_default = {
  kind: "injector",
  id: "recording",
  port: "injector@1",
  label: "Recording (dry run: sends no input)",
  createMouse: recorder,
  createTouch: recorder
};


var none_default6 = { kind: "predictor", id: "none", port: "predictor@1", label: "No prediction", create: () => ({ update: (f) => f, reset() {
} }) };


function landmarkPredictor(makePoint) {
  return (options = {}) => {
    const horizonMs = options.horizonMs ?? 0;
    let slots = [], key = null, lastId = null, lastOut = null;
    const reset = () => {
      slots = [];
      key = null;
      lastId = null;
      lastOut = null;
    };
    function update(frame3) {
      const hands = frame3?.hands;
      if (!Array.isArray(hands) || !hands.length) {
        if (hands && !hands.length) {
          slots = [];
          key = null;
        }
        return frame3;
      }
      const id = frame3.signalId ?? frame3.signalT ?? frame3.t;
      if (id === lastId && lastOut) return { ...frame3, hands: lastOut };
      const k = hands.length + ":" + (frame3.handedness || []).join();
      if (k !== key) {
        slots = [];
        key = k;
      }
      const t = frame3.signalT ?? frame3.t;
      const out = hands.map((hand, h) => {
        slots[h] ??= hand.map(() => makePoint(options));
        return hand.map((p, i) => p && Number.isFinite(p.x) && Number.isFinite(p.y) ? { ...p, ...slots[h][i](p, t, horizonMs) } : p);
      });
      lastId = id;
      lastOut = out;
      return { ...frame3, hands: out };
    }
    return { update, reset };
  };
}
var capLead = (p, q, maxLead) => {
  const dx = q.x - p.x, dy = q.y - p.y, n = Math.hypot(dx, dy);
  return n > maxLead ? { x: p.x + dx * maxLead / n, y: p.y + dy * maxLead / n, z: q.z } : q;
};


var point = (o) => {
  const d = create({ alpha: o.alpha ?? 0.5, predict_ms: o.horizonMs ?? 0, brake: o.brake !== false, max_lead: o.maxLead ?? 0.08 });
  let lastZ = null, lastT = null, vz = 0;
  return (p, t) => {
    const s = d.update({ t, point: { x: p.x, y: p.y } });
    const z2 = Number.isFinite(p.z) ? p.z : 0;
    if (lastT !== null && t > lastT) vz += 0.5 * ((z2 - lastZ) / (t - lastT) - vz);
    lastZ = z2;
    lastT = t;
    return { x: s.x, y: s.y, z: z2 + vz * (o.horizonMs ?? 0) };
  };
};
var desp_default = { kind: "predictor", id: "desp", port: "predictor@1", label: "DESP: double exponential smoothing lead", create: landmarkPredictor(point) };


var point2 = (o) => {
  const memoryMs = o.memoryMs ?? 60, maxLead = o.maxLead ?? 0.08;
  let s = null, last = null;
  return (p, t, H) => {
    const z2 = Number.isFinite(p.z) ? p.z : 0, m = { x: p.x, y: p.y, z: z2 };
    if (!s) {
      s = { x: { p: p.x, v: 0, a: 0 }, y: { p: p.y, v: 0, a: 0 }, z: { p: z2, v: 0, a: 0 } };
      last = t;
      return m;
    }
    const dt = Math.max(1, t - last);
    last = t;
    const th = Math.exp(-dt / memoryMs), ka = 1 - th ** 3, kb = 1.5 * (1 - th * th) * (1 - th) / dt, kg = 2 * 0.5 * (1 - th) ** 3 / (dt * dt);
    for (const c of ["x", "y", "z"]) {
      const st = s[c], pp = st.p + st.v * dt + 0.5 * st.a * dt * dt, pv = st.v + st.a * dt, r = m[c] - pp;
      st.p = pp + ka * r;
      st.v = pv + kb * r;
      st.a += kg * r;
    }
    const sp = Math.hypot(s.x.v, s.y.v), along = sp > 1e-12 ? (s.x.a * s.x.v + s.y.a * s.y.v) / sp : 0;
    const brake = along < 0 ? -along : 0, tau = brake > 0 ? Math.min(H, sp / brake) : H;
    const go = (c) => s[c].p + s[c].v * tau - (brake > 0 && sp > 0 ? 0.5 * brake * tau * tau * s[c].v / sp : 0);
    return capLead({ x: s.x.p, y: s.y.p }, { x: go("x"), y: go("y"), z: s.z.p + s.z.v * tau }, maxLead);
  };
};
var physics_default = { kind: "predictor", id: "physics", port: "predictor@1", label: "Physics: point mass that brakes when the hand slows", create: landmarkPredictor(point2) };


var axis = (q, r) => {
  let x = null, v = 0, P = [[1, 0], [0, 1]];
  return (m, dt) => {
    if (x === null) {
      x = m;
      P = [[r, 0], [0, 1e-4]];
      return [x, v];
    }
    x += v * dt;
    const [[a, b], [, d]] = P, q11 = q * dt ** 3 / 3, q12 = q * dt ** 2 / 2, q22 = q * dt;
    P = [[a + 2 * dt * b + dt * dt * d + q11, b + dt * d + q12], [b + dt * d + q12, d + q22]];
    const S = P[0][0] + r, k0 = P[0][0] / S, k1 = P[1][0] / S, y = m - x;
    x += k0 * y;
    v += k1 * y;
    P = [[(1 - k0) * P[0][0], (1 - k0) * P[0][1]], [P[1][0] - k1 * P[0][0], P[1][1] - k1 * P[0][1]]];
    return [x, v];
  };
};
var point3 = (o) => {
  const q = o.accelNoise ?? 2e-8, r = o.measureNoise ?? 2e-5, maxLead = o.maxLead ?? 0.08;
  const ax = { x: axis(q, r), y: axis(q, r), z: axis(q, r) };
  let last = null;
  return (p, t, H) => {
    const dt = last === null ? 33 : Math.max(1, t - last);
    last = t;
    const z2 = Number.isFinite(p.z) ? p.z : 0;
    const [x, vx] = ax.x(p.x, dt), [y, vy] = ax.y(p.y, dt), [zz, vz] = ax.z(z2, dt);
    return capLead({ x, y }, { x: x + vx * H, y: y + vy * H, z: zz + vz * H }, maxLead);
  };
};
var kalman_default2 = { kind: "predictor", id: "kalman", port: "predictor@1", label: "Kalman: constant velocity", create: landmarkPredictor(point3) };


var none_default7 = { kind: "stabilizer", id: "none", port: "stabilizer@1", label: "No dead zone", create: () => ({ update: (p) => p, reset() {
} }) };


var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var deadzone_default = {
  kind: "stabilizer",
  id: "deadzone",
  port: "stabilizer@1",
  label: "Dead zone (rubber band)",
  create({ radius = 6e-3 } = {}) {
    let held = null;
    return {
      update(p) {
        if (!held) {
          held = { ...p };
          return { ...held };
        }
        const d = dist(p, held);
        if (d > radius) {
          const k = (d - radius) / d;
          held = { x: held.x + (p.x - held.x) * k, y: held.y + (p.y - held.y) * k };
        }
        return { ...held };
      },
      reset() {
        held = null;
      }
    };
  }
};


var dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var still_lock_default = {
  kind: "stabilizer",
  id: "still-lock",
  port: "stabilizer@1",
  label: "Lock when still",
  create({ radius = 8e-3, holdMs = 150, releaseRadius = 0.02 } = {}) {
    let anchor = null, since = null, lock = null;
    return {
      update(p, t) {
        if (lock) {
          if (dist2(p, lock) <= releaseRadius) return { ...lock };
          lock = null;
          anchor = { ...p };
          since = t;
          return { ...p };
        }
        if (!anchor || dist2(p, anchor) > radius) {
          anchor = { ...p };
          since = t;
          return { ...p };
        }
        if (t - since >= holdMs) {
          lock = { ...anchor };
          return { ...lock };
        }
        return { ...p };
      },
      reset() {
        anchor = null;
        since = null;
        lock = null;
      }
    };
  }
};


var arming_default = {
  kind: "gate",
  id: "arming",
  port: "gate@1",
  label: "Pose latch: a pose arms clicks for a while",
  create: (stage) => createArmingGate(stage)
};


var palm_cone_default = {
  kind: "gate",
  id: "palm-cone",
  port: "gate@1",
  label: "Palm cone: palm must face the camera",
  create: ({ deg = 60 } = {}) => ({ update: (t, hand) => !!hand && palmAngle(hand) <= deg, noteClick() {
  }, left: () => 1 })
};


var always_default = {
  kind: "gate",
  id: "always",
  port: "gate@1",
  label: "No gate: every press counts",
  create: () => ({ update: () => true, noteClick() {
  }, left: () => 1 })
};


var cursor = (skin) => ({ kind: "cursor", port: "visualization@1", ...skin });
var builtinInteraction = (id, label) => ({ kind: "interaction", port: "interaction@1", builtin: true, id, label });
var PLUGINS = createRegistry([
  one_euro_default,
  builtinInteraction("dwell_cursor", "Dwell: hold still to click (core interaction tile)"),
  builtinInteraction("stable_pointer_pinch_chords", "Pinch: thumb + finger clicks (core interaction tile)"),
  ...Object.values(SKINS).map(cursor),
  kalman_default,
  dwell_drag_default,
  pinch_pull_default,
  gesture_roles_default,
  spotlight_default,
  skeleton_default,
  anatomy_scene_default,
  page_default,
  pip_default,
  video_default,
  landmark_default,
  ray_default,
  fixed_ray_default,
  finger_ray_default,
  wrist_ray_default,
  one_euro_default2,
  raw_default,
  dom_default,
  gap_default,
  sphere_default,
  cdp_default,
  recording_default,
  none_default6,
  desp_default,
  physics_default,
  kalman_default2,
  none_default7,
  deadzone_default,
  still_lock_default,
  always_default,
  arming_default,
  palm_cone_default,
  ...[...HAND_LOOKS, ...CURSOR_LOOKS].map((look) => ({ ...look, kind: "skin", port: "skin@1" })),
  none_default,
  none_default2,
  none_default3,
  none_default4,
  none_default5
]);


var MIRROR_QUALITIES = Object.freeze(["low", "medium", "high", "ultra"]);
var MIRROR_RESOLUTIONS = Object.freeze(["360p", "480p", "720p", "1080p"]);
var CAMERA_RESOLUTIONS2 = Object.freeze({
  "360p": { width: 640, height: 360 },
  "480p": { width: 640, height: 480 },
  "720p": { width: 1280, height: 720 },
  "1080p": { width: 1920, height: 1080 },
  "1440p": { width: 2560, height: 1440 },
  "2160p": { width: 3840, height: 2160 }
});
function cameraOptions(camera = {}) {
  const resolution = camera.resolution ?? "480p", fps = camera.fps, auto = camera.auto ?? "off";
  if (!CAMERA_RESOLUTIONS2[resolution]) throw new Error(`camera.resolution must be one of ${Object.keys(CAMERA_RESOLUTIONS2).join(", ")}`);
  if (fps !== void 0 && !["max", 120, 90, 60, 30, 15].includes(fps)) throw new Error("camera.fps must be one of max, 120, 90, 60, 30, 15");
  if (!["off", "auto30", "auto60"].includes(auto)) throw new Error("camera.auto must be one of off, auto30, auto60");
  const facingMode = oneOf(camera.facingMode ?? "user", ["user", "environment"], "camera.facingMode");
  if (camera.deviceId !== void 0 && typeof camera.deviceId !== "string") throw new Error("camera.deviceId must be a string");
  if (typeof (camera.mirrored ?? true) !== "boolean") throw new Error("camera.mirrored must be a boolean");
  return { resolution, fps, auto, facingMode, deviceId: camera.deviceId, mirrored: camera.mirrored ?? true, ...CAMERA_RESOLUTIONS2[resolution] };
}
var STAGES = ["camera", "tracker", "refinery", "predictor", "stabilizer", "interaction", "output", "session", "anchor", "filter", "guards", "dwell", "zone", "overlay", "visual", "compositor", "pinch", "input", "arming", "gates", "label", "tier"];
var oneOf = (v, list, name) => {
  if (!list.includes(v)) throw new Error(`${name} must be one of ${list.join(", ")}`);
  return v;
};
var num = (v, lo, hi, name) => {
  if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi) throw new Error(`${name} must be a number from ${lo} to ${hi}`);
  return v;
};
function activeArea(z2 = {}) {
  if (z2.width === void 0 && z2.height === void 0 && z2.x === void 0 && z2.y === void 0) {
    const m = num(z2.margin ?? 0.1, 0, 0.35, "zone.margin");
    if (!z2.rotate) return m;
    z2 = { width: 1 - 2 * m, height: 1 - 2 * m, rotate: z2.rotate };
  }
  const w = num(z2.width ?? 0.8, 0.1, 1, "zone.width"), h = num(z2.height ?? 0.8, 0.1, 1, "zone.height");
  const x = num(z2.x ?? (1 - w) / 2, 0, 0.9, "zone.x"), y = num(z2.y ?? (1 - h) / 2, 0, 0.9, "zone.y");
  if (x + w > 1.0001) throw new Error("zone.x + zone.width must be at most 1");
  if (y + h > 1.0001) throw new Error("zone.y + zone.height must be at most 1");
  const rotate2 = num(z2.rotate ?? 0, -180, 180, "zone.rotate");
  return rotate2 ? { x, y, w, h, rotate: rotate2 } : { x, y, w, h };
}
function resolvePreset(file, name) {
  const seen2 = /* @__PURE__ */ new Set();
  const walk = (id) => {
    if (seen2.has(id)) throw new Error(`preset ${id} extends itself`);
    seen2.add(id);
    const p = file.presets?.[id];
    if (!p) throw new Error(`no preset named ${id}`);
    const base2 = p.extends ? walk(p.extends) : {};
    const out = { ...base2 };
    for (const k of STAGES) if (p[k] !== void 0) out[k] = typeof p[k] === "object" && !Array.isArray(p[k]) ? { ...p[k] } : p[k];
    return out;
  };
  return walk(name);
}
function toEngineOptions(c, plugins = PLUGINS) {
  const tracker = c.tracker || {};
  if (c.session?.followTab !== void 0 && typeof c.session.followTab !== "boolean") throw new Error("session.followTab must be a boolean");
  const trackerOptions = {

    hands: num(tracker.hands ?? 2, 1, 4, "tracker.hands"),
    pose: oneOf(tracker.pose ?? "off", ["off", "lite", "full"], "tracker.pose")
  };
  cameraOptions(c.camera);
  const interactionStage = typeof c.interaction === "object" ? c.interaction : {};
  const interactionId = typeof c.interaction === "object" ? c.interaction.type : c.interaction;
  const interaction = plugins.get("interaction", interactionId);
  if (!interaction) throw new Error(`interaction must be one of ${plugins.ids("interaction").join(", ")}`);
  const smoother = plugins.get("filter", c.filter?.type ?? "oneEuro");
  if (!smoother) throw new Error(`filter.type must be one of ${plugins.ids("filter").join(", ")}`);
  const refineryStage = c.refinery ?? { type: "oneEuro" };
  const refinery = plugins.get("refinery", refineryStage.type ?? "oneEuro");
  if (!refinery) throw new Error(`refinery.type must be one of ${plugins.ids("refinery").join(", ")}`);
  const a = c.anchor || {}, f = c.filter || {}, g = c.guards || {}, d = c.dwell || {}, z2 = c.zone || {}, overlay = c.overlay || {}, output = c.output || {};
  const legacyPlacement = { cursor: "page", overlay: "page", pip: "pip", highlight: "page" };
  const visual = c.visual ?? { layers: ["cursor", ...overlay.page === "overlay" || overlay.page === "pip" ? ["skeleton"] : []] };
  const compositor = c.compositor ?? { type: legacyPlacement[overlay.page ?? "cursor"], videoOpacity: 1 };
  if (!Array.isArray(visual.layers) || !visual.layers.length || visual.layers.some((id) => !/^[a-zA-Z0-9_-]{1,32}$/.test(id))) throw new Error("visual.layers must be a non-empty list of plug-in ids");
  if (c.visual) {
    for (const id of visual.layers) if (!plugins.get("cursor", id === "cursor" ? overlay.cursor ?? "arrow" : id) && !plugins.get("scene", id)) throw new Error(`visual layer ${id} is not registered`);
  }
  if (c.compositor && !plugins.get("compositor", compositor.type)) throw new Error(`compositor.type must be one of ${plugins.ids("compositor").join(", ")}`);
  num(compositor.videoOpacity ?? 1, 0, 1, "compositor.videoOpacity");
  if (typeof (overlay.ray ?? true) !== "boolean") throw new Error("overlay.ray must be a boolean");
  num(overlay.rayWidth ?? 3, 0.5, 20, "overlay.rayWidth");
  oneOf(overlay.page ?? "cursor", ["cursor", "overlay", "pip", "highlight"], "overlay.page");
  num(overlay.pageOpacity ?? 0.6, 0.1, 1, "overlay.pageOpacity");
  if (!plugins.get("cursor", overlay.cursor ?? "arrow")) throw new Error(`overlay.cursor must be one of ${plugins.ids("cursor").join(", ")}`);
  const anchor = plugins.get("anchor", a.type);
  if (!anchor) throw new Error(`anchor.type must be one of ${plugins.ids("anchor").join(", ")}`);
  const o = {
    createRefinery: () => refinery.create({ ...f, ...refineryStage }),
    tracker: trackerOptions,
    session: { followTab: c.session?.followTab === true },
    visual: { ...visual, compositor: { ...compositor } },
    zone: activeArea(z2),
    filter: { minCutoff: num(f.minCutoff ?? 1, 0.01, 1e3, "filter.minCutoff"), beta: num(f.beta ?? 10, 0, 1e3, "filter.beta") },
    predictionMs: num(f.predictionMs ?? 20, 0, 100, "filter.predictionMs"),
    lookahead: oneOf(f.lookahead ?? "linear", ["linear", "desp"], "filter.lookahead"),
    desp: {
      alpha: num(f.desp?.alpha ?? 0.5, 0.01, 1, "filter.desp.alpha"),
      predictMs: num(f.desp?.predictMs ?? 40, 0, 150, "filter.desp.predictMs"),
      maxLead: num(f.desp?.maxLead ?? 0.08, 0, 0.3, "filter.desp.maxLead"),
      brake: f.desp?.brake !== false
    },
    maxSpeed: num(f.maxSpeed ?? 2, 0.1, 100, "filter.maxSpeed"),
    rejectTeleports: g.teleport !== false && g.teleport !== 0,
    teleport: num(g.teleport || 0.25, 0.01, 2, "guards.teleport"),
    sizeJump: num(g.sizeJump ?? 0.35, 0.01, 5, "guards.sizeJump"),
    dedupe: num(g.dedupe ?? 0.6, 0, 3, "guards.dedupe"),
    coastMs: num(g.coastMs ?? 1e3, 0, 1500, "guards.coastMs"),

    // (lockRadius, image units) and not much smaller (lockMinScale of its size) can drive the cursor, so a passer-by's
    // hand cannot take it. 0 = off (older presets unchanged).
    lockMs: num(g.lockMs ?? 0, 0, 1e4, "guards.lockMs"),
    lockRadius: num(g.lockRadius ?? 0.25, 0.01, 1, "guards.lockRadius"),
    lockMinScale: num(g.lockMinScale ?? 0.5, 0, 1, "guards.lockMinScale"),
    coastTauMs: num(g.coastTauMs ?? 150, 0, 1e3, "guards.coastTauMs"),
    palmPause: false,

    inputMode: oneOf(c.input?.mode ?? "mouse", ["mouse", "touch"], "input.mode"),
    // predictor (negative latency, charter chunk 4): a predictor@1 plug-in moves landmarks forward horizonMs before
    // the pointer and pinch see them. Absent = none, so older presets are unchanged.
    createPredictor: (() => {
      const pr = c.predictor || {};
      if ((pr.type ?? "none") === "none") return null;
      const p = plugins.get("predictor", pr.type);
      if (!p) throw new Error(`predictor.type must be one of ${plugins.ids("predictor").join(", ")}`);
      const stage2 = { ...pr, horizonMs: num(pr.horizonMs ?? 0, 0, 300, "predictor.horizonMs") };
      return () => p.create(stage2);
    })(),

    // Absent = none, so older presets are unchanged.
    createStabilizer: (() => {
      const st = c.stabilizer || {};
      if ((st.type ?? "none") === "none") return null;
      const p = plugins.get("stabilizer", st.type);
      if (!p) throw new Error(`stabilizer.type must be one of ${plugins.ids("stabilizer").join(", ")}`);
      const stage2 = { ...st };
      for (const k of ["radius", "releaseRadius"]) if (st[k] !== void 0) stage2[k] = num(st[k], 0, 0.1, `stabilizer.${k}`);
      if (st.holdMs !== void 0) stage2.holdMs = num(st.holdMs, 0, 2e3, "stabilizer.holdMs");
      return () => p.create(stage2);
    })(),
    // output.type: the injector@1 plug-in the session sends through (seed step 3): cdp (default) or recording (dry run).
    outputType: plugins.get("injector", output.type ?? "cdp") ? output.type ?? "cdp" : (() => {
      throw new Error(`output.type must be one of ${plugins.ids("injector").join(", ")}`);
    })(),
    multiClickMs: num(output.multiClickMs ?? 500, 0, 2e3, "output.multiClickMs"),
    multiClickPx: num(output.multiClickPx ?? 8, 0, 100, "output.multiClickPx"),
    // 0 = mouse rule (window from the last press); above 0 = pinch rule (window from the last release), see cdp-dispatch.js.
    multiClickGapMs: num(output.multiClickGapMs ?? 0, 0, 1e3, "output.multiClickGapMs"),
    multiClickEscape: num(interactionStage.multiClickEscape ?? 0.06, 0, 1, "interaction.multiClickEscape")
  };
  const anchorOptions = anchor.configure(a, { num, oneOf });
  Object.assign(o, anchorOptions);
  o.anchorAim = anchor.create(anchorOptions).aim;
  const stage = { ...f, minCutoff: o.filter.minCutoff, beta: o.filter.beta };
  o.filter.createFilter = () => smoother.create(stage);
  if (!interaction.builtin) {
    Object.assign(o, interaction.configure(c, { num, oneOf }));
    if (interaction.createMulti) o.createMultiInteraction = (options) => interaction.createMulti(options);
    else o.createInteraction = (options, signal2) => interaction.create(options, signal2);
  } else if (interactionId === "dwell_cursor") {
    Object.assign(o, {
      pinchClick: false,
      pinchScale: true,
      dwell: true,
      dwellMs: num(d.ms ?? 800, 200, 3e3, "dwell.ms"),
      dwellRadius: num(d.radius ?? 0.035, 5e-3, 0.2, "dwell.radius"),
      dwellGraceMs: num(d.graceMs ?? 300, 0, 2e3, "dwell.graceMs"),
      requirePoint: d.requirePoint !== false
    });
  } else {
    const p = c.pinch || {};
    const detector = plugins.get("pinch", p.type ?? "gap");
    if (!detector) throw new Error(`pinch.type must be one of ${plugins.ids("pinch").join(", ")}`);
    o.createPinch = detector.create;
    if (p.sphere !== void 0) {
      const s = p.sphere, ids = (v, k) => {
        if (!Array.isArray(v) || v.some((i) => !Number.isInteger(i) || i < 0 || i > 20)) throw new Error(`pinch.sphere.${k} must be landmark numbers 0-20`);
        return [...v];
      };
      if (p.type !== "sphere") throw new Error("pinch.sphere needs pinch.type sphere");
      const radius = { default: num(s.radius?.default ?? 0.125, 0.01, 0.5, "pinch.sphere.radius.default") };
      for (const [k, v] of Object.entries(s.radius || {})) if (k !== "default") {
        if (!/^([0-9]|1[0-9]|20)$/.test(k)) throw new Error("pinch.sphere.radius keys are default or 0-20");
        radius[k] = num(v, 0.01, 0.5, `pinch.sphere.radius.${k}`);
      }
      if (s.targets !== void 0 && (!s.targets.length || s.targets.some((i) => ![8, 12, 16, 20].includes(i)) || new Set(s.targets).size !== s.targets.length)) throw new Error("pinch.sphere.targets must be 1-4 distinct fingertips: 8 index, 12 middle, 16 ring, 20 pinky");
      o.sphere = {
        radius,
        targets: ids(s.targets ?? [8], "targets"),
        match: oneOf(s.match ?? "any", ["any", "all"], "pinch.sphere.match"),
        rejectTargets: ids(s.rejectTargets ?? [], "rejectTargets"),
        openGap: num(s.openGap ?? 0.15, 0, 2, "pinch.sphere.openGap"),
        impactMs: num(s.impactMs ?? 0, 0, 3e3, "pinch.sphere.impactMs"),
        holdMs: num(s.holdMs ?? 0, 0, 1e3, "pinch.sphere.holdMs"),
        ttiMs: num(s.ttiMs ?? 0, 0, 500, "pinch.sphere.ttiMs")
      };
    }
    if (!["index", "middle", "ring", "pinky", "any"].includes(p.finger ?? "middle")) throw new Error("pinch.finger must be index, middle, ring, pinky or any");
    const on = num(p.closeAt ?? 0.25, 0.05, 1, "pinch.closeAt"), off = num(p.openAt ?? 0.6, 0.05, 1.5, "pinch.openAt");
    if (off <= on) throw new Error("pinch.openAt must be larger than pinch.closeAt (hysteresis)");
    if (p.chords && p.chords.enabled) throw new Error("pinch.chords are not built yet; leave chords.enabled false");
    Object.assign(o, {
      pinchClick: true,
      dwell: false,
      requirePoint: false,
      clickFinger: p.finger ?? "middle",
      pinMs: num(p.pinMs ?? 200, 0, 1e3, "pinch.pinMs"),
      pinRadius: num(p.pinRadius ?? 0, 0, 0.2, "pinch.pinRadius"),
      pinchReleaseMs: num(p.releaseMs ?? 0, 0, 500, "pinch.releaseMs"),
      // Snap-open (instant release on a wide open) is off by default (2 hand sizes is never reached): at 0.85 it split

      pinchSnapOpen: num(p.snapOpen ?? 2, 0.05, 2, "pinch.snapOpen"),
      pinchScale: p.handScaled !== false,
      pinchOn: on,
      pinchOff: off,
      pinchRequireOpen: p.requireOpen !== false
    });
    const L = p.layers || {}, on_ = (k) => L[k] && L[k].enabled !== false;
    if (p.metric !== void 0 && !["2d", "3d"].includes(p.metric)) throw new Error("pinch.metric must be 2d or 3d");
    if (p.handScaled === false && (p.metric === "3d" || p.ready || Object.values(L).some((l) => l && l.enabled !== false))) throw new Error("pinch.metric 3d, pinch.ready and pinch.layers need handScaled (they are in hand-size units)");
    Object.assign(o, {
      pinchMetric: p.metric ?? "2d",
      pinchReadyOpenMs: num(p.ready?.openForMs ?? 0, 0, 2e3, "pinch.ready.openForMs"),
      pinchCloseWithinMs: on_("closingGate") ? num(L.closingGate.ms ?? 500, 50, 3e3, "pinch.layers.closingGate.ms") : 0,
      pinchFingerGate: on_("fingerGate") ? num(L.fingerGate.straightAtLeast ?? 1.7, 0.5, 3, "pinch.layers.fingerGate.straightAtLeast") : 0,
      pinchTipCue: on_("tipCue"),
      pinchConfirmMs: on_("confirm") ? num(L.confirm.ms ?? 33, 0, 500, "pinch.layers.confirm.ms") : 0,

      pinchPalmConeDeg: on_("palmCone") ? num(L.palmCone.deg ?? 60, 5, 90, "pinch.layers.palmCone.deg") : 0
    });
    if (p.chord !== void 0) {
      const f2 = ["index", "middle", "ring", "pinky"];
      if (!Array.isArray(p.chord) || !p.chord.length || p.chord.length > 4 || p.chord.some((x) => !f2.includes(x)) || new Set(p.chord).size !== p.chord.length) throw new Error("pinch.chord must be 1-4 different fingers from index, middle, ring, pinky");
      if (p.type === "sphere" || p.finger === "any") throw new Error("pinch.chord needs pinch.type gap and a named finger");
      Object.assign(o, { pinchChord: [...p.chord], clickFinger: p.chord[0], pinchChordStraightAtLeast: num(p.chordStraightAtLeast ?? 1.2, 0.5, 3, "pinch.chordStraightAtLeast") });
    }
  }
  const poses = ["point", "palm", "palm-scaled", "fist"];
  const armingStage = (ar2, k) => {
    const a2 = {
      pose: oneOf(ar2.pose ?? "point", poses, `${k}.pose`),
      holdMs: num(ar2.holdMs ?? 300, 0, 3e3, `${k}.holdMs`),
      armedMs: num(ar2.armedMs ?? 1e4, 300, 12e4, `${k}.armedMs`),
      refreshOnClick: ar2.refreshOnClick !== false,
      disarm: oneOf(ar2.disarm ?? "none", ["none", ...poses], `${k}.disarm`),
      disarmMs: num(ar2.disarmMs ?? 500, 0, 3e3, `${k}.disarmMs`)
    };
    if (a2.disarm === a2.pose) throw new Error(`${k}.disarm must be a different pose from ${k}.pose`);
    return a2;
  };
  const gateStage = (g2, k) => {
    if (!g2 || typeof g2 !== "object" || !plugins.get("gate", g2.type)) throw new Error(`${k}.type must be one of ${plugins.ids("gate").join(", ")}`);
    if (g2.type === "arming") return { type: "arming", ...armingStage(g2, k) };
    if (g2.type === "palm-cone") return { type: "palm-cone", deg: num(g2.deg ?? 60, 5, 90, `${k}.deg`) };
    return { type: g2.type };
  };
  const gates = [];
  const ar = c.arming;
  if (ar && ar.pose !== "none") {
    const arming = armingStage(ar, "arming");
    gates.push({ type: "arming", ...arming });
    Object.assign(o, { arming });
  }
  if (o.pinchPalmConeDeg > 0) {
    gates.push({ type: "palm-cone", deg: o.pinchPalmConeDeg });
    delete o.pinchPalmConeDeg;
  }
  if (c.gates !== void 0) {
    if (!Array.isArray(c.gates) || c.gates.length > 8) throw new Error("gates must be a list of at most 8 gate@1 stages");
    c.gates.forEach((g2, i) => gates.push(gateStage(g2, `gates[${i}]`)));
  }
  if (gates.some((g2) => g2.type === "arming")) o.requirePoint = false;
  if (gates.length) Object.assign(o, { gates, createGates: () => gates.map((g2) => {
    const { type, ...stage2 } = g2;
    return plugins.get("gate", type).create(stage2);
  }) });
  return o;
}


var FRAME_STALL_RELEASE_MS = 200;
function createFrameWatchdog({
  limitMs = FRAME_STALL_RELEASE_MS,
  onStall,
  setTimer = (f, ms) => setTimeout(f, ms),
  clearTimer = (id) => clearTimeout(id)
} = {}) {
  let id = null;
  const clear = () => {
    if (id !== null) {
      clearTimer(id);
      id = null;
    }
  };
  return {
    feed() {
      clear();
      id = setTimer(() => {
        id = null;
        onStall?.();
      }, limitMs);
    },
    stop: clear
  };
}
function createStallGuard({
  release,
  hide,
  notify,
  limitMs = FRAME_STALL_RELEASE_MS,
  setTimer,
  clearTimer
} = {}) {
  let pressed = false, orphan = false;
  const wd = createFrameWatchdog({ limitMs, setTimer, clearTimer, onStall() {
    if (pressed) {
      release?.();
      pressed = false;
      orphan = true;
    }
    hide?.();
    notify?.();
  } });
  return {
    feed: () => wd.feed(),
    stop: () => wd.stop(),
    filter(event) {
      if (event?.type === "pointerdown") {
        pressed = true;
        orphan = false;
      } else if (event?.type === "pointerup" || event?.type === "pointercancel") {
        if (orphan) {
          orphan = false;
          return null;
        }
        pressed = false;
      }
      return event;
    }
  };
}


function videoBox(container, video2, fit = "cover") {
  if (!container || !video2) return null;
  const W = container.width, H = container.height, vw = video2.width, vh = video2.height;
  if (!(W > 0 && H > 0 && vw > 0 && vh > 0)) return null;
  const s = fit === "contain" ? Math.min(W / vw, H / vh) : Math.max(W / vw, H / vh);
  const width = vw * s, height = vh * s;
  return { x: (W - width) / 2, y: (H - height) / 2, width, height };
}
function visibleZone(container, video2) {
  const box = videoBox(container, video2, "cover");
  if (!box) return null;
  return { x: -box.x / box.width, y: -box.y / box.height, w: container.width / box.width, h: container.height / box.height };
}


var MAX_OVERSCAN = 0.6;
var clampOverscan = (total) => Number.isFinite(total) ? Math.min(MAX_OVERSCAN, Math.max(0, total)) : 0;
function overscanZone(zone, total) {
  const o = clampOverscan(total) / 2;
  return o === 0 ? zone : { ...zone, x: zone.x + zone.w * o, y: zone.y + zone.h * o, w: zone.w * (1 - 2 * o), h: zone.h * (1 - 2 * o) };
}


var targetDocument = (options, host) => options.outputDocument ?? host;
function boundsMapper(options, host) {
  const doc = targetDocument(options, host), win = doc.defaultView ?? globalThis;
  return (p) => {
    const wanted = options.bounds, el = typeof wanted === "string" ? doc.querySelector(wanted) : wanted;
    if (!el) return p;
    const r = el.getBoundingClientRect();
    return { ...p, x: (r.left + p.x * r.width) / win.innerWidth, y: (r.top + p.y * r.height) / win.innerHeight };
  };
}


function anatomySmoother({ leadMs = 40 } = {}) {
  return (n) => {
    const make = () => Array.from({ length: n }, () => ({
      x: createOneEuro({ minCutoff: 1, beta: 10 }),
      y: createOneEuro({ minCutoff: 1, beta: 10 }),
      z: createOneEuro({ minCutoff: 1, beta: 10 }),
      lead: create({ alpha: 0.5, predict_ms: leadMs, max_lead: 0.08, brake: true })
    }));
    let filters = make();
    return {
      update(points, t) {
        return points.map((p, i) => {
          const f = filters[i];
          const x = f.x.filter(p.x, t);
          const y = f.y.filter(p.y, t);
          const z2 = f.z.filter(p.z || 0, t);
          const q = f.lead.update({ t, point: { x, y } });
          return { ...p, x: q.x, y: q.y, z: z2 };
        });
      },
      reset() {
        filters = make();
      }
    };
  };
}


var THREE_FILE = "three-0.170.0.module.min.js";
var ANATOMY_FILES = Object.freeze({ arm: "upper-limb", body: "body", vessels: "vessels" });
var cache2 = /* @__PURE__ */ new Map();
function anatomyOptions(look = {}) {
  const layers = { bones: true, muscles: true, arteries: false, veins: false, ...look.layers || {} };
  for (const k of Object.keys(layers)) if (!LAYERS.includes(k) || typeof layers[k] !== "boolean") throw new Error(`anatomy layer ${k} must be one of ${LAYERS.join(", ")} and true or false`);
  const handEnd = look.handEnd ?? "fade-4";
  if (!validHandEnd(handEnd)) throw new Error(`anatomy handEnd ${handEnd} is not known`);
  const muscleOpacity = look.muscleOpacity ?? 0.6;
  if (!(muscleOpacity >= 0 && muscleOpacity <= 1)) throw new Error("anatomy muscleOpacity must be 0 to 1");
  return { layers, handEnd, muscleOpacity };
}
function load(assetsBase, withVessels, fetchImpl, importImpl) {
  const key = `${assetsBase}|${withVessels}`;
  if (!cache2.has(key)) {
    const get = (name, kind) => fetchImpl(new URL(`anatomy/${name}`, assetsBase).href).then((r) => {
      if (!r.ok) throw new Error(`Missing anatomy asset: ${name}`);
      return r[kind]();
    });
    const pair = (id) => Promise.all([get(`${id}.json`, "json"), get(`${id}.bin`, "arrayBuffer")]).then(([doc, bin]) => ({ doc, bin }));
    const loading = Promise.all([importImpl(new URL(THREE_FILE, assetsBase).href), pair(ANATOMY_FILES.arm), pair(ANATOMY_FILES.body), withVessels ? pair(ANATOMY_FILES.vessels) : null]).then(([THREE, asset, body, vessels]) => ({ THREE, asset, body, vessels }));
    loading.catch(() => cache2.delete(key));
    cache2.set(key, loading);
  }
  return cache2.get(key);
}
var anatomy_default2 = {
  kind: "scene",
  id: "anatomy",
  port: "scene@1",
  label: "Anatomy: bones, muscles and vessels (BodyParts3D, CC BY 4.0)",
  lazy: true,
  // Same build: only the layers change, so the scene is kept and its layers switched.
  restyle(scene, before, after) {
    const a = anatomyOptions(before?.look), b = anatomyOptions(after?.look), vessels = (o) => o.layers.arteries || o.layers.veins;
    if (a.handEnd !== b.handEnd || a.muscleOpacity !== b.muscleOpacity || vessels(b) && !vessels(a) || before?.assetsBase !== after?.assetsBase) return false;
    scene.setLayers(b.layers);
    return true;
  },
  async create({ canvas, assetsBase, look, frameLocked = false, fetchImpl = (...a) => fetch(...a), importImpl = (href) => import(new URL(href).href) }) {
    const { layers, handEnd, muscleOpacity } = anatomyOptions(look);
    const { THREE, asset, body, vessels } = await load(assetsBase, layers.arteries || layers.veins, fetchImpl, importImpl);
    return create2({ THREE, canvas, asset, vessels, body, layers, muscleOpacity, handEnd, smoother: anatomySmoother({ leadMs: frameLocked ? 0 : 40 }) });
  }
};


var PLACES = Object.freeze(["top", "bottom", "left", "right"]);
var BUTTON_COUNTS = Object.freeze([2, 4]);
var BAR = {
  top: "top:0;left:0;right:0;grid-auto-flow:column;grid-auto-columns:1fr;padding:max(12px,env(safe-area-inset-top)) 12px 12px",
  bottom: "bottom:0;left:0;right:0;grid-auto-flow:column;grid-auto-columns:1fr;padding:12px 12px max(12px,env(safe-area-inset-bottom))",
  left: "left:0;top:0;bottom:0;width:clamp(120px,22vw,240px);grid-auto-rows:1fr;padding:12px 12px 12px max(12px,env(safe-area-inset-left))",
  right: "right:0;top:0;bottom:0;width:clamp(120px,22vw,240px);grid-auto-rows:1fr;padding:12px max(12px,env(safe-area-inset-right)) 12px 12px"
};
var BUTTON = "min-width:0;margin:0;padding:4px;border-radius:16px;border:3px solid rgba(255,255,255,.75);background:rgba(16,16,16,.72);color:#fff;font-weight:600;line-height:1.15;font-family:system-ui,sans-serif;cursor:pointer;touch-action:manipulation;overflow:hidden;white-space:nowrap;text-shadow:0 1px 3px #000";
var SIZE = "clamp(18px,2.4vw,26px)";
var ACTIVE = "background:#ff9f2e;color:#111;border-color:#fff;text-shadow:none";
function createPresetBar({ container = document.body, doc = document, place = "top", items, active = null, onPick }) {
  if (!PLACES.includes(place)) throw new Error(`buttons.place must be one of ${PLACES.join(", ")}`);
  if (!Array.isArray(items) || !BUTTON_COUNTS.includes(items.length)) throw new Error("buttons.items must hold 2 or 4 buttons");
  const bar = doc.createElement("nav");
  bar.dataset.posepointerButtons = place;
  bar.setAttribute("aria-label", "Presets");
  bar.style.cssText = `position:fixed;z-index:2147483647;display:grid;gap:12px;box-sizing:border-box;pointer-events:none;${BAR[place]}`;
  const buttons2 = items.map((item) => {
    const b = doc.createElement("button");
    b.type = "button";
    b.textContent = item.label;
    b.dataset.posepointerButton = item.id;
    if (item.title) b.title = item.title;
    b.addEventListener("click", () => onPick?.(item));
    bar.append(b);
    return b;
  });
  const paint = (id) => buttons2.forEach((b, i) => {
    const on = items[i].id === id;
    b.setAttribute("aria-pressed", String(on));
    b.style.cssText = `${BUTTON};pointer-events:auto;${on ? ACTIVE : ""}`;
  });
  const layout = () => {
    const compact = (place === "top" || place === "bottom") && items.length === 4 && innerWidth < 600;
    bar.style.gridAutoFlow = compact ? "row" : place === "top" || place === "bottom" ? "column" : "row";
    bar.style.gridTemplateColumns = compact ? "repeat(2,minmax(0,1fr))" : "";
    buttons2.forEach((b) => {
      b.style.minHeight = compact ? "clamp(64px,9vh,100px)" : "clamp(72px,14vh,140px)";
    });
  };
  const fit = () => {
    const sizes = buttons2.map((b) => {
      b.style.fontSize = SIZE;
      let px3 = parseFloat(getComputedStyle(b).fontSize) || 16;
      while (b.scrollWidth > b.clientWidth && px3 > 14) b.style.fontSize = `${--px3}px`;
      return px3;
    });
    const px2 = Math.min(...sizes);
    buttons2.forEach((b) => {
      b.style.fontSize = `${px2}px`;
    });
  };
  const paintAndFit = (id) => {
    paint(id);
    layout();
    fit();
  };
  const relayout = () => {
    layout();
    fit();
  };
  container.append(bar);
  paintAndFit(active);
  addEventListener("resize", relayout);
  return { el: bar, buttons: buttons2, setActive: paintAndFit, remove: () => {
    removeEventListener("resize", relayout);
    bar.remove();
  } };
}


function createStartButton({ container = document.body, doc = document, label = "Start hand control", inline = false, start: start2 }) {
  const wrap = doc.createElement("div");
  wrap.style.cssText = (inline ? "pointer-events:auto;" : "position:fixed;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483647;") + "display:grid;justify-items:center;gap:8px;max-width:calc(100vw - 32px)";
  const b = doc.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.dataset.posepointerStart = "";
  b.style.cssText = "min-height:64px;min-width:220px;padding:0 28px;border:0;border-radius:32px;background:#ff9f2e;color:#111;font:700 20px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 12px #0008";
  const why = doc.createElement("p");
  why.setAttribute("role", "status");
  why.hidden = true;
  why.style.cssText = "margin:0;padding:6px 10px;border-radius:8px;background:#000c;color:#fff;font:14px/1.35 system-ui,sans-serif;text-align:center";
  wrap.append(b, why);
  container.append(wrap);
  b.addEventListener("click", async () => {
    b.disabled = true;
    why.hidden = true;
    let result;
    try {
      result = await start2();
    } catch (e) {
      result = { ok: false, message: e?.message || String(e) };
    }
    if (result?.ok) {
      wrap.remove();
      return;
    }
    b.textContent = "Try again";
    b.disabled = false;
    why.textContent = result?.message || "The camera did not start.";
    why.hidden = false;
  });
  return { el: wrap, button: b, remove: () => wrap.remove() };
}


var APP_KEYS = Object.freeze(["about", "app", "title", "input", "view", "look", "looks", "buttons", "start", "credit", "hint", "cursor"]);
var CURSOR_MODES = Object.freeze(["hand", "buttons"]);
var LOOK_KEYS = Object.freeze(["label", "scene", "videoOpacity", "layers", "muscleOpacity", "handEnd"]);
var ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
var isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var text = (v, max = 200) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
function validateApp(config, { presets: presets2, scenes, views: views2 }) {
  const errors = [], err = (m) => errors.push(m);
  if (!isObj(config)) return { ok: false, errors: ["the app config must be a JSON object"] };
  for (const k of Object.keys(config)) if (!APP_KEYS.includes(k) && k !== "assets") err(`unknown key "${k}"`);
  if (!ID.test(config.app ?? "")) err('app must be a lowercase id like "anatomy-mirror"');
  if (config.title !== void 0 && !text(config.title, 80)) err("title must be text up to 80 characters");
  if (!Object.hasOwn(presets2.presets ?? presets2, config.input ?? "")) err(`input "${config.input}" is not a PosePointer preset`);
  if (!views2.includes(config.view)) err(`view must be one of ${views2.join(", ")}`);
  if (Object.hasOwn(config, "assets")) err("assets is not an app setting: an app always uses its PosePointer version's own vendor folder");
  if (config.credit !== void 0 && !text(config.credit, 300)) err("credit must be text up to 300 characters");
  if (config.cursor !== void 0 && !CURSOR_MODES.includes(config.cursor)) err(`cursor must be one of ${CURSOR_MODES.join(", ")}`);
  if (config.hint !== void 0 && !text(config.hint, 120)) err("hint must be text up to 120 characters");
  if (config.start !== void 0 && config.start !== false && !(isObj(config.start) && Object.keys(config.start).every((k) => k === "label") && text(config.start.label, 40))) err('start must be false or { "label": text }');
  const looks = isObj(config.looks) ? config.looks : (err("looks must be an object of named looks"), {});
  for (const [id, look] of Object.entries(looks)) {
    if (!ID.test(id)) err(`look id "${id}" must be a lowercase id`);
    if (!isObj(look)) {
      err(`look "${id}" must be an object`);
      continue;
    }
    for (const k of Object.keys(look)) if (!LOOK_KEYS.includes(k)) err(`look "${id}": unknown key "${k}"`);
    if (!Object.hasOwn(scenes, look.scene ?? "")) err(`look "${id}": scene must be one of ${Object.keys(scenes).join(", ")}`);
    if (!(typeof look.videoOpacity === "number" && look.videoOpacity >= 0 && look.videoOpacity <= 1)) err(`look "${id}": videoOpacity must be 0 to 1`);
    if (look.label !== void 0 && !text(look.label, 40)) err(`look "${id}": label must be text up to 40 characters`);
    if (look.layers !== void 0 && !(isObj(look.layers) && Object.values(look.layers).every((v) => typeof v === "boolean"))) err(`look "${id}": layers must map layer names to true or false`);
    if (look.muscleOpacity !== void 0 && !(look.muscleOpacity >= 0 && look.muscleOpacity <= 1)) err(`look "${id}": muscleOpacity must be 0 to 1`);
  }
  if (!Object.hasOwn(looks, config.look ?? "")) err(`look "${config.look}" is not one of the looks`);
  const b = config.buttons;
  if (!isObj(b) || Object.keys(b).some((k) => !["place", "items"].includes(k))) err('buttons must be { "place", "items" }');
  else {
    if (!PLACES.includes(b.place)) err(`buttons.place must be one of ${PLACES.join(", ")}`);
    if (!Array.isArray(b.items) || !BUTTON_COUNTS.includes(b.items.length)) err("buttons.items must hold 2 or 4 buttons (menus are a toggle or a pick of 4)");
    const seen2 = /* @__PURE__ */ new Set();
    for (const [i, item] of (Array.isArray(b.items) ? b.items : []).entries()) {
      if (!isObj(item) || Object.keys(item).some((k) => !["label", "look", "preset", "title"].includes(k))) {
        err(`button ${i + 1} may only have label, look or preset, and title`);
        continue;
      }
      const most = b.items.length === 4 ? 12 : 24;
      if (!text(item.label, most)) err(`button ${i + 1}: label must be text up to ${most} characters (big buttons, short words)`);
      if (item.look === void 0 === (item.preset === void 0)) err(`button ${i + 1}: needs exactly one of look or preset`);
      if (item.look !== void 0 && !Object.hasOwn(looks, item.look)) err(`button ${i + 1}: look "${item.look}" is not one of the looks`);
      if (item.preset !== void 0 && !Object.hasOwn(presets2.presets ?? presets2, item.preset)) err(`button ${i + 1}: preset "${item.preset}" is not a PosePointer preset`);
      const id = item.look ?? item.preset;
      if (seen2.has(id)) err(`button ${i + 1}: "${id}" is on two buttons`);
      seen2.add(id);
    }
  }
  return { ok: errors.length === 0, errors };
}
var buttonItems = (config) => config.buttons.items.map((item) => ({ ...item, id: item.look ?? item.preset }));
function rectAt(point4, rects = []) {
  if (!point4 || !Number.isFinite(point4.x) || !Number.isFinite(point4.y)) return null;
  const i = rects.findIndex((r) => point4.x >= r.x0 && point4.x <= r.x1 && point4.y >= r.y0 && point4.y <= r.y1);
  return i < 0 ? null : i;
}
function cursorShown(mode, hasHand, point4, rects = []) {
  if (!hasHand) return false;
  if ((mode ?? "hand") === "hand") return true;
  if (!point4 || !Number.isFinite(point4.x) || !Number.isFinite(point4.y)) return false;
  return rects.some((r) => point4.x >= r.x0 && point4.x <= r.x1 && point4.y >= r.y0 && point4.y <= r.y1);
}


var VIEWS = Object.freeze(["onscreen", "pip", "mirror", "none"]);
var SCENES = Object.freeze({ none: null, skeleton: skeleton_default, anatomy: anatomy_default2 });
var presentationOf = (config, view, scene) => ({
  view: view ?? (config.compositor?.type === "pip" ? "pip" : config.compositor?.type === "video" ? "mirror" : "onscreen"),
  scene: scene ?? (config.visual?.layers?.includes("skeleton") ? "skeleton" : "none")
});
var embedScript = document.currentScript;
var embedBase = embedScript?.src || document.baseURI;
var RAY_ANCHORS = Object.freeze(["fingerRay", "ray", "wristRay", "fixedRay"]);
var PIP = "position:fixed;right:12px;bottom:12px;width:min(240px,max(96px,26vw));height:auto;aspect-ratio:4/3;border-radius:8px;";
var pipWidth = (viewportWidth) => Math.min(240, Math.max(96, viewportWidth * 0.26));
var ring = (p) => p > 0 ? `conic-gradient(#ff9f2e ${Math.round(p * 360)}deg, rgba(0,0,0,.35) 0)` : "transparent";
var cursorLayer = (container, view, video2, frameCanvas, scene0, replay, onZone, pageSceneId = "none") => {
  if (view === "none") return { update() {
  }, draw() {
  }, setScene() {
  }, remove() {
  } };
  const layer = document.createElement("div");
  layer.dataset.posepointerView = view;
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
  const cursor2 = document.createElement("i");
  cursor2.style.cssText = "visibility:hidden;position:absolute;width:22px;height:22px;border:3px solid #ff9f2e;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 2px #fff";
  const ray2 = document.createElement("b");
  ray2.style.cssText = "visibility:hidden;position:absolute;left:0;top:0;height:3px;margin-top:-1.5px;border-radius:2px;background:#ff9f2e;box-shadow:0 0 0 1px #fff;transform-origin:0 50%";
  let canvas = null, scene = null, sceneId = "none", drawn = 0, box = null, token = 0, fitted = "", pending = null, last = null;
  const picture = () => replay ? { width: 1280, height: 720 } : { width: video2.videoWidth, height: video2.videoHeight };
  const size = () => view === "pip" ? { width: pipWidth(innerWidth), height: pipWidth(innerWidth) * 0.75 } : view === "mirror" ? box ? { width: box.width, height: box.height } : null : { width: innerWidth, height: innerHeight };
  const pageCanvas = view === "pip" && SCENES[pageSceneId] ? document.createElement("canvas") : null;
  if (pageCanvas) {
    pageCanvas.dataset.posepointerScene = pageSceneId;
    pageCanvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    layer.append(pageCanvas);
  }
  const pageScene = pageCanvas ? SCENES[pageSceneId].create({ canvas: pageCanvas }) : null;
  const fit = () => {
    if (view === "mirror") {
      const pic = picture();
      box = videoBox({ width: innerWidth, height: innerHeight }, pic, "cover");
      fitted = `${pic.width}x${pic.height}`;
      const zone = visibleZone({ width: innerWidth, height: innerHeight }, pic);
      if (zone) onZone?.(zone);
      for (const el of [canvas, frameCanvas]) if (el) Object.assign(el.style, box ? { left: `${box.x}px`, top: `${box.y}px`, width: `${box.width}px`, height: `${box.height}px`, visibility: "" } : { visibility: "hidden" });
    }
    const s = size();
    if (scene && s) scene.resize(s.width, s.height, Math.min(devicePixelRatio || 1, 2));
    if (pageScene) pageScene.resize(innerWidth, innerHeight, devicePixelRatio || 1);
  };
  let built = null;
  const setScene = async (id, options = {}) => {
    if (scene && id === sceneId && SCENES[id]?.restyle?.(scene, built, options)) {
      built = options;
      const s = size();
      if (last && s) {
        scene.update(last, s);
        scene.render();
      }
      return;
    }
    const mine = ++token;
    scene?.dispose();
    scene = null;
    canvas?.remove();
    canvas = null;
    sceneId = id;
    layer.dataset.posepointerScene = id;
    if (!SCENES[id]) return;
    const next = document.createElement("canvas");
    next.dataset.posepointerScene = id;
    next.style.cssText = view === "pip" ? `${PIP}pointer-events:none` : view === "mirror" ? "position:absolute;visibility:hidden" : "position:absolute;inset:0;width:100%;height:100%";
    layer.prepend(next);
    canvas = next;
    const made = await SCENES[id].create({ canvas: next, opacity: 1, lineWidth: 3, ...options });
    if (mine !== token) {
      made.dispose();
      return;
    }
    scene = made;
    built = options;
    fit();
  };
  const ready = setScene(scene0.id, scene0.options);
  addEventListener("resize", fit);
  video2.addEventListener("resize", fit);
  video2.addEventListener("loadedmetadata", fit);
  const top = document.createElement("div");
  top.dataset.posepointerView = view;
  top.dataset.posepointerCursor = "";
  top.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
  top.append(ray2, cursor2);
  container.append(layer, top);
  if (view === "mirror" && replay) fit();
  return {
    ready,
    update(e) {
      cursor2.style.left = `${e.x * 100}%`;
      cursor2.style.top = `${e.y * 100}%`;
    },
    progress(p) {
      cursor2.style.background = ring(p);
    },
    // Frames that arrive in one task (a replay catching up after a stall) draw once, with the newest frame, at the end of
    // that task: a camera frame still draws in the same task that put its picture on screen (frame lock), and a burst
    // can no longer queue one heavy anatomy render per frame and stall the page.
    draw(frame3, pageFrame) {
      if (pageScene) {
        pageScene.update(pageFrame ?? frame3, { width: innerWidth, height: innerHeight });
        pageScene.render();
      }
      const first = pending === null;
      pending = frame3;
      if (!first) return;
      queueMicrotask(() => {
        const next = pending;
        pending = null;
        if (view === "mirror" && (!box || !replay && video2.videoWidth && fitted !== `${video2.videoWidth}x${video2.videoHeight}`)) fit();
        const s = size();
        if (!scene || !s) return;
        last = next;
        scene.update(next, s);
        scene.render();
        layer.dataset.posepointerDrawn = String(++drawn);
      });
    },
    // The cursor shows only while a hand is in view (before, it sat in the top-left corner until the first hand).
    showCursor(on) {
      cursor2.style.visibility = on ? "" : "hidden";
    },
    // from and to are screen fractions (0..1); null hides the ray.
    ray(from, to) {
      if (!from || !to) {
        ray2.style.visibility = "hidden";
        return;
      }
      const x0 = from.x * innerWidth, y0 = from.y * innerHeight, dx = to.x * innerWidth - x0, dy = to.y * innerHeight - y0;
      Object.assign(ray2.style, { visibility: "", width: `${Math.hypot(dx, dy)}px`, transform: `translate(${x0}px,${y0}px) rotate(${Math.atan2(dy, dx)}rad)` });
    },
    setScene,
    get sceneId() {
      return sceneId;
    },
    raise() {
      container.append(top);
    },
    remove() {
      token++;
      removeEventListener("resize", fit);
      scene?.dispose();
      pageScene?.dispose();
      layer.remove();
      top.remove();
    }
  };
};
var PosePointer = Object.freeze({
  createDOMOutput,
  create({ preset = "default", presets: presets2 = presets_default, container = document.body, assetsBase = "../bridge/vendor/", view: viewOption, scene: sceneOption, pageScene: pageSceneOption, inputMode: inputModeOption, bounds: boundsOption, outputDocument, postMessage = false, replayUrl, delegate, cameraSource = createMediaPipeSource, looks, look: lookOption, cursor: cursorMode = "hand", cursorRects = () => [], overscan = 0 } = {}) {
    const listeners = /* @__PURE__ */ new Map(), base2 = new URL(assetsBase, embedBase);
    const first = resolvePreset(presets2, preset === "default" ? presets2.default : preset);
    const { view, scene: presetScene } = presentationOf(first, viewOption, looks ? looks[lookOption]?.scene : sceneOption);
    if (!VIEWS.includes(view)) throw new Error(`view must be one of ${VIEWS.join(", ")}`);
    if (looks && !looks[lookOption]) throw new Error(`look ${lookOption} is not one of the looks`);
    const lookOf = (id) => looks?.[id] ?? { scene: presetScene, videoOpacity: 0.35 };
    if (!(lookOf(lookOption).scene in SCENES)) throw new Error(`scene must be one of ${Object.keys(SCENES).join(", ")}`);
    const video2 = document.createElement("video");
    video2.playsInline = video2.defaultMuted = video2.muted = video2.autoplay = true;
    video2.hidden = view !== "pip" && view !== "mirror";
    const frameLock = view === "mirror" && !replayUrl;
    const frameCanvas = frameLock ? document.createElement("canvas") : null;
    if (view === "pip") video2.style.cssText = `${PIP}object-fit:cover;transform:scaleX(-1);z-index:2147483646;pointer-events:none`;
    if (view === "mirror") video2.style.cssText = "position:fixed;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);z-index:2147483646;pointer-events:none";
    if (frameCanvas) {
      frameCanvas.style.cssText = "position:fixed;visibility:hidden;transform:scaleX(-1);z-index:2147483646;pointer-events:none";
    }
    container.append(video2);
    if (frameCanvas) container.append(frameCanvas);
    let lookId = lookOption ?? null;
    const sceneOptions = (look) => ({ assetsBase: base2.href, look, frameLocked: frameLock });
    const paintLook = (look) => {
      if (view !== "mirror") return;
      video2.style.opacity = frameLock ? "0.001" : String(look.videoOpacity);
      if (frameCanvas) frameCanvas.style.opacity = String(look.videoOpacity);
    };
    paintLook(lookOf(lookId));
    let mirrorZone = null, machineRef = null, zoneRef;
    const onZone = (shown) => {
      const z2 = overscanZone(shown, overscan);
      mirrorZone = z2;
      zoneRef = z2;
      machineRef?.setZone(z2);
    };
    const pageSceneId = view !== "pip" ? "none" : pageSceneOption ?? (first.overlay?.page === "overlay" && lookOf(lookId).scene === "skeleton" ? "skeleton" : "none");
    if (!(pageSceneId in SCENES)) throw new Error(`pageScene must be one of ${Object.keys(SCENES).join(", ")}`);
    const cursor2 = cursorLayer(container, view, video2, frameCanvas, { id: lookOf(lookId).scene, options: sceneOptions(lookOf(lookId)) }, !!replayUrl, onZone, pageSceneId);
    cursor2.ready?.catch((e) => emit2("error", { where: "scene", message: e?.message || String(e) }));
    const target = { bounds: boundsOption, outputDocument }, output = createDOMOutput({ document: targetDocument(target, document) });
    let lastFrameTime = 0;
    const guard = createStallGuard({ release: () => output.release(), hide: () => cursor2.showCursor?.(false), notify: () => emit2("stall", { t: lastFrameTime }) });
    let starting = null, startGen = 0, handSeen = false, machine, zone, inputMode = "mouse", source, running2 = false, selected = preset === "default" ? presets2.default : preset;
    const emit2 = (name, value) => listeners.get(name)?.forEach((fn) => fn(value));
    const toBounds = boundsMapper(target, document);
    const deliver = (rawEvent) => {
      const event = guard.filter(rawEvent);
      if (!event) return;
      const placed = Number.isFinite(event.x) && Number.isFinite(event.y) ? toBounds(event) : event;
      output.dispatch(inputMode === "touch" ? { ...placed, pointerType: "touch" } : placed);
      cursor2.update(placed);
      if (postMessage) window.postMessage({ type: "posepointer", ...placed }, "*");
    };
    const configure2 = (id) => {
      const config = resolvePreset(presets2, id);
      const engine = toEngineOptions(config);
      if (cursorMode !== "hand") engine.dwellWhere = (p) => rectAt(p, cursorRects());
      machine = createGestureMachine(engine);
      zone = engine.zone;
      inputMode = inputModeOption ?? engine.inputMode ?? "mouse";
      machineRef = machine;
      zoneRef = zone;
      if (mirrorZone) {
        machine.setZone(mirrorZone);
        zoneRef = mirrorZone;
      }
      const rayAnchor = RAY_ANCHORS.includes(config.anchor?.type);
      source?.stop();
      const place = (p, mirrored) => view === "onscreen" ? { ...p, ...toBounds(mapPoint(p, zone, mirrored)) } : { ...p, ...mapPoint(p, { x: 0, y: 0, w: 1, h: 1 }, mirrored) };
      const onFrame = (frame3) => {
        lastFrameTime = frame3.t;
        guard.feed();
        const state = machine.update({ ...frame3, signalT: frame3.t });
        state.events.forEach(deliver);
        const shown = cursorShown(cursorMode, !!state.hasHand, state.point, cursorMode === "hand" ? [] : cursorRects());
        const tip = rayAnchor && shown ? state.hands?.[0]?.[8] : null;
        cursor2.ray?.(tip ? mapPoint(tip, zoneRef, frame3.mirrored) : null, tip ? state.point : null);
        cursor2.progress?.(state.pressed ? 0 : state.holdProgress || 0);
        cursor2.showCursor?.(shown);
        if (!!state.hasHand !== handSeen) emit2("hand", handSeen = !!state.hasHand);
        cursor2.draw({ ...frame3, hands: (frame3.hands ?? []).map((h) => h.map((p) => place(p, frame3.mirrored))) }, pageSceneId === "none" ? void 0 : { ...frame3, hands: (frame3.hands ?? []).map((h) => h.map((p) => ({ ...p, ...toBounds(mapPoint(p, zone, frame3.mirrored)) }))) });
        state.point = toBounds(state.point);
        emit2("frame", { t: state.t, x: state.point.x, y: state.point.y, hasHand: !!state.hasHand, pressed: !!state.pressed, armed: !!state.armed });
      };
      source = replayUrl ? createReplaySource({ url: replayUrl, onFrame }) : cameraSource({
        video: video2,
        onFrame,
        assetsBase: base2.href,
        loadVision: () => import(new URL("tasks-vision/vision_bundle.mjs", base2).href),
        numHands: config.tracker?.hands,
        pose: config.tracker?.pose,
        delegate: delegate ?? defaultDelegate(),
        ...frameCanvas ? { frameCanvas } : {}
      });
      selected = id;
    };
    configure2(selected);
    return {
      // A second start() while the first is still opening the camera gets the first one's result (RT-ANATOMY-APP-1 #4),
      // never a success of its own.
      // A stop() or setPreset() while a start is still pending ends that start (its source stops any late camera grant);
      // its result is then returned to its own caller only, so it never marks a newer start as failed.
      start() {
        if (starting) return starting;
        if (running2) return Promise.resolve({ ok: true, already: true });
        running2 = true;
        const g = ++startGen;
        const settle2 = (result) => {
          if (g === startGen) {
            if (!result?.ok) running2 = false;
            emit2("start", result);
          }
          return result;
        };
        const p = source.start().then(settle2, (e) => settle2({ ok: false, message: e?.message || String(e) })).finally(() => {
          if (starting === p) starting = null;
        });
        return starting = p;
      },
      stop() {
        startGen++;
        starting = null;
        if (running2) {
          running2 = false;
          guard.stop();
          source.stop();
          output.release();
          cursor2.showCursor?.(false);
          cursor2.ray?.(null, null);
          emit2("stop", void 0);
        }
      },
      setPreset(id) {
        const wasRunning = running2;
        this.stop();
        configure2(id);
        emit2("preset", id);
        if (wasRunning) return this.start();
      },
      // Looks (0.2.0): what is drawn and how much camera picture shows. Pointer events never change with the look.
      async setLook(id) {
        if (!looks?.[id]) throw new Error(`look ${id} is not one of the looks`);
        lookId = id;
        paintLook(looks[id]);
        await cursor2.setScene(looks[id].scene, sceneOptions(looks[id]));
        emit2("look", id);
      },
      get look() {
        return lookId;
      },
      // Puts the cursor above anything the host added since create() (app buttons, dock, credit).
      raiseCursor() {
        cursor2.raise?.();
      },
      get preset() {
        return selected;
      },
      on(event, fn) {
        if (typeof fn !== "function") throw new TypeError("listener must be a function");
        const set = listeners.get(event) ?? /* @__PURE__ */ new Set();
        set.add(fn);
        listeners.set(event, set);
        return () => set.delete(fn);
      },
      destroy() {
        this.stop();
        listeners.clear();
        cursor2.remove();
        video2.remove();
        frameCanvas?.remove();
      }
    };
  },
  // app@1 (0.2.0): a whole app from one JSON config (web/app.js): input preset, view, looks, 2 or 4 big buttons that
  // switch looks or presets (pressed by the cursor's own click, dwell or pinch), a Start button that retries, a credit.
  app(config, { container = document.body, presets: presets2 = presets_default, assetsBase, replayUrl, delegate, autostart = false } = {}) {
    const check = validateApp(config, { presets: presets2, scenes: SCENES, views: VIEWS });
    if (!check.ok) throw new Error(`app config: ${check.errors.join("; ")}`);
    const assets = new URL(assetsBase ?? (embedScript?.src ? "vendor/" : "../bridge/vendor/"), embedScript?.src || document.baseURI);
    if (assets.origin !== location.origin) throw new Error("app config: assets must be on this site");
    let bar = null;
    const cursorRects = () => bar ? Array.from(bar.el.querySelectorAll("[data-posepointer-button]")).map((b) => {
      const r = b.getBoundingClientRect();
      return { x0: r.left / innerWidth, y0: r.top / innerHeight, x1: r.right / innerWidth, y1: r.bottom / innerHeight };
    }) : [];
    const pp = PosePointer.create({
      preset: config.input,
      presets: presets2,
      container,
      view: config.view,
      looks: config.looks,
      look: config.look,
      assetsBase: assets.href,
      replayUrl,
      delegate,
      cursor: config.cursor ?? "hand",
      cursorRects
    });
    const items = buttonItems(config);
    bar = createPresetBar({
      container,
      place: config.buttons.place,
      items,
      active: config.look,
      onPick: (item) => item.look !== void 0 ? pp.setLook(item.look) : pp.setPreset(item.preset)
    });
    pp.on("look", (id) => bar.setActive(id));
    pp.on("preset", (id) => {
      if (items.some((i) => i.preset === id)) bar.setActive(id);
    });
    const credit = config.credit ? document.createElement("footer") : null;
    if (credit) {
      credit.textContent = config.credit;
      credit.style.cssText = "position:fixed;left:8px;bottom:max(6px,env(safe-area-inset-bottom));z-index:2147483647;max-width:min(560px,calc(100vw - 16px));box-sizing:border-box;padding:3px 8px;border-radius:6px;background:#000c;font:12px/1.3 system-ui,sans-serif;color:#fff;pointer-events:none";
      container.append(credit);
    }
    const placeCredit = () => {
      if (credit && config.buttons.place === "top") {
        credit.style.bottom = "auto";
        credit.style.top = `${Math.round(bar.el.getBoundingClientRect().bottom)}px`;
      }
    };
    placeCredit();
    addEventListener("resize", placeCredit);
    if (config.title) document.title = config.title;
    const dock2 = document.createElement("div");
    const dockAt = (middle) => {
      dock2.style.cssText = `position:fixed;left:0;right:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;gap:14px;padding:0 16px;box-sizing:border-box;pointer-events:none;${middle ? "top:50%;transform:translateY(-50%)" : "bottom:calc(max(6px,env(safe-area-inset-bottom)) + 48px)"}`;
    };
    const hint = config.hint ? document.createElement("p") : null;
    if (hint) {
      hint.textContent = config.hint;
      hint.setAttribute("role", "status");
      hint.style.cssText = "max-width:min(100%,640px);margin:0;padding:8px 14px;border-radius:10px;background:#000b;color:#fff;font:600 17px/1.35 system-ui,sans-serif;text-align:center";
      dock2.append(hint);
      pp.on("hand", (on) => {
        hint.hidden = on;
      });
    }
    const start2 = config.start === false || autostart ? null : createStartButton({ container: dock2, inline: true, label: config.start?.label, start: () => pp.start() });
    dockAt(!!start2);
    if (start2) pp.on("start", (result) => {
      if (result?.ok) {
        start2.remove();
        dockAt(false);
      }
    });
    container.append(dock2);
    pp.raiseCursor();
    if (autostart) queueMicrotask(() => pp.start());
    const destroy = pp.destroy;
    return Object.assign(pp, {
      app: config.app,
      buttons: bar,
      startButton: start2,
      destroy() {
        destroy.call(pp);
        removeEventListener("resize", placeCredit);
        bar.remove();
        dock2.remove();
        credit?.remove();
      }
    });
  }
});
function defaultDelegate(nav = globalThis.navigator) {
  const mobile = nav?.userAgentData?.mobile ?? /Android|iPhone|iPad|Mobile/i.test(nav?.userAgent || "");
  return mobile ? "CPU" : "GPU";
}
var script = embedScript;
var scriptDelegate = () => ["CPU", "GPU"].includes((script.dataset.delegate || "").toUpperCase()) ? script.dataset.delegate.toUpperCase() : void 0;
if (script?.dataset.config) {
  const configUrl = new URL(script.dataset.config, document.baseURI);
  window.PosePointerApp = (configUrl.origin === location.origin ? fetch(configUrl, { cache: "no-store", mode: "same-origin", credentials: "same-origin" }) : Promise.reject(new Error("app config must be on this site"))).then((r) => {
    if (r.url && new URL(r.url).origin !== location.origin) throw new Error("app config must be on this site");
    if (!r.ok) throw new Error(`app config ${script.dataset.config} did not load (${r.status})`);
    if (!/^application\/(?:[\w.-]+\+)?json\s*(?:;|$)/i.test(r.headers.get("content-type") || "")) throw new Error(`app config ${script.dataset.config} is not served as JSON`);
    return r.json();
  }).then((config) => window.posePointer = PosePointer.app(config, {
    replayUrl: script.dataset.replay,
    delegate: scriptDelegate(),
    autostart: script.dataset.autostart !== void 0
  }));
  window.PosePointerApp.catch((e) => {
    const p = document.createElement("p");
    p.setAttribute("role", "alert");
    p.textContent = e.message;
    p.style.cssText = "position:fixed;inset:40% 16px auto;color:#fff;background:#000c;padding:12px;border-radius:8px;font:16px system-ui;z-index:2147483647";
    document.body.append(p);
  });
} else if (script?.dataset.autostart !== void 0) {
  const instance = PosePointer.create({
    preset: script.dataset.preset || "default",
    assetsBase: script.dataset.assets || "../bridge/vendor/",
    view: script.dataset.view || void 0,
    scene: script.dataset.scene || void 0,
    pageScene: script.dataset.pageScene || void 0,
    inputMode: ["mouse", "touch"].includes(script.dataset.inputMode) ? script.dataset.inputMode : void 0,
    bounds: script.dataset.bounds || void 0,
    postMessage: script.dataset.postMessage !== void 0,
    replayUrl: script.dataset.replay,
    delegate: scriptDelegate()
  });
  window.posePointer = instance;
  queueMicrotask(() => instance.start());
}


var SCALE = 1e3;
var GHOST = 1;
var WALL = 2;
var gh = (m, f) => (m & 65535) << 16 | f & 65535;
function createRapierDespPlugin(deps) {
  const { RAPIER, createDesp } = deps;
  return {
    kind: "predictor",
    id: deps.id ?? "rapier-desp",
    port: "predictor@1",
    label: "Rapier lookahead: ghost body per landmark, DESP state, zone colliders",
    create(options = {}) {
      if (!RAPIER || typeof RAPIER.World !== "function") throw new Error("[DEGRADED] rapier-desp: Rapier is not loaded. Await RAPIER.init() first. No fallback predictor is used.");
      let probe = null;
      try {
        probe = new RAPIER.World({ x: 0, y: 0 });
      } catch (e) {
        throw new Error("[DEGRADED] rapier-desp: Rapier WASM is not initialised (" + String(e?.message ?? e) + "). Await RAPIER.init() first. No fallback predictor is used.");
      }
      probe.free();
      const H0 = Math.max(0, options.horizonMs ?? 0), ts = options.fromTimestamps ?? null, tsScale = ts?.scale ?? 1, tsOff = ts?.offsetMs ?? 0, tsMax = ts?.maxMs ?? 300;
      let H = H0, usedTs = 0, usedFixed = 0;
      const alpha = options.alpha ?? 0.75, maxLead = options.maxLead ?? 0.08, damping = options.dampingPerS ?? 1, brakeGain = options.brakeGain ?? 5;
      const accelMs = options.accelMs ?? 15, gate = options.speedGate ?? 0.08, stepMs = Math.max(2, options.stepMs ?? 8), obstacles = options.obstacles ?? [], B = options.bounds ?? { x0: 0, y0: 0, x1: 1, y1: 1 }, rad = 2 / SCALE;
      let world = null, slots = [], key = null, lastId = null, lastOut = null;
      const build = () => {
        world?.free();
        world = new RAPIER.World({ x: 0, y: 0 });
        slots = [];
        const wall = (cx2, cy2, hx, hy) => {
          const b = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(cx2 * SCALE, cy2 * SCALE));
          world.createCollider(RAPIER.ColliderDesc.cuboid(hx * SCALE, hy * SCALE).setCollisionGroups(gh(WALL, GHOST)).setRestitution(0).setFriction(0), b);
        };
        const T = 0.5, w = B.x1 - B.x0, h = B.y1 - B.y0, cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2;
        wall(B.x0 - T, cy, T, h / 2 + 2 * T);
        wall(B.x1 + T, cy, T, h / 2 + 2 * T);
        wall(cx, B.y0 - T, w / 2 + 2 * T, T);
        wall(cx, B.y1 + T, w / 2 + 2 * T, T);
        for (const o of obstacles) wall(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
      };
      const ensure = (hands) => {
        const k = hands.length + ":" + hands.map((h) => h.length).join(",");
        if (k !== key) {
          build();
          key = k;
        }
        hands.forEach((hand, h) => {
          slots[h] ??= hand.map(() => {
            const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setLinearDamping(damping).setCcdEnabled(true).setGravityScale(0));
            world.createCollider(RAPIER.ColliderDesc.ball(2).setDensity(1).setCollisionGroups(gh(GHOST, WALL)).setRestitution(0).setFriction(0), body);
            return { body, desp: createDesp({ alpha, predict_ms: 0, brake: false, max_lead: maxLead }), vx: 0, vy: 0, ax: 0, ay: 0, vz: 0, lastT: null, lastZ: null };
          });
        });
      };
      const point4 = (s, p, t) => {
        const z2 = Number.isFinite(p.z) ? p.z : 0;
        const d = s.desp.update({ t, point: { x: p.x, y: p.y } });
        const dt = s.lastT === null ? 0 : Math.max(1, t - s.lastT), first = s.lastT === null;
        if (!first) {
          const k = 1 - Math.exp(-dt / accelMs);
          s.ax += k * ((d.vx - s.vx) / (dt / 1e3) - s.ax);
          s.ay += k * ((d.vy - s.vy) / (dt / 1e3) - s.ay);
          s.vz += 0.5 * ((z2 - (s.lastZ ?? z2)) / dt - s.vz);
        }
        s.vx = d.vx;
        s.vy = d.vy;
        s.lastT = t;
        s.lastZ = z2;
        const out = { x: d.x, y: d.y, z: z2 };
        if (H <= 0) return out;
        const sp = Math.hypot(d.vx, d.vy);
        if (!(sp > gate * 0.5)) return out;
        const g = Math.min(1, Math.max(0, (sp - gate * 0.5) / (gate * 0.5)));
        const ux = d.vx / sp, uy = d.vy / sp, along = s.ax * ux + s.ay * uy, brake = along < 0 ? -along * brakeGain : 0;
        const sx = Math.min(B.x1 - rad, Math.max(B.x0 + rad, d.x)), sy = Math.min(B.y1 - rad, Math.max(B.y0 + rad, d.y));
        s.body.setTranslation({ x: sx * SCALE, y: sy * SCALE }, true);
        s.body.setLinvel({ x: d.vx * SCALE, y: d.vy * SCALE }, true);
        s.body.resetForces(true);
        return Object.assign(out, { _g: g, _ux: ux, _uy: uy, _brake: brake, _sp: sp, _sx: sx, _sy: sy });
      };
      const update = (frame3) => {
        const hands = frame3?.hands;
        if (!Array.isArray(hands) || !hands.length) {
          if (hands && !hands.length) {
            key = null;
            slots = [];
          }
          return frame3;
        }
        const id = frame3.signalId ?? frame3.signalT ?? frame3.t;
        if (id === lastId && lastOut) return { ...frame3, hands: lastOut };
        ensure(hands);
        const t = frame3.signalT ?? frame3.t;
        if (ts) {
          const lat = Number.isFinite(frame3.latencyMs) ? frame3.latencyMs : Number.isFinite(frame3.displayT) ? frame3.displayT - t : NaN;
          if (Number.isFinite(lat)) {
            H = Math.min(tsMax, Math.max(0, tsScale * lat + tsOff));
            usedTs++;
          } else {
            H = H0;
            usedFixed++;
          }
        }
        const pend = hands.map((hand, h) => hand.map((p, i) => p && Number.isFinite(p.x) && Number.isFinite(p.y) ? point4(slots[h][i], p, t) : p));
        if (H > 0 && world) {
          const active = [];
          hands.forEach((_, h) => pend[h].forEach((q, i) => {
            if (q && q._ux !== void 0) active.push({ s: slots[h][i], q });
          }));
          const vmax = active.reduce((m, { q }) => Math.max(m, (q._sp ?? 0) * SCALE), 0), n = Math.min(160, Math.max(1, Math.round(H / stepMs), Math.ceil(H / 1e3 * vmax / 2.5))), dtS = H / n / 1e3;
          world.timestep = dtS;
          for (let k = 0; k < n; k++) {
            for (const { s, q } of active) {
              const v = s.body.linvel(), along = v.x * q._ux + v.y * q._uy;
              s.body.resetForces(true);
              if (q._brake > 0 && along > 0) {
                const m = s.body.mass(), F = Math.min(q._brake * SCALE, along / dtS) * m;
                s.body.addForce({ x: -q._ux * F, y: -q._uy * F }, true);
              }
            }
            world.step();
            for (const { s, q } of active) {
              const v = s.body.linvel();
              if (v.x * q._ux + v.y * q._uy < 0) s.body.setLinvel({ x: 0, y: 0 }, true);
            }
          }
          for (const { s, q } of active) {
            const p = s.body.translation();
            const gx = p.x / SCALE, gy = p.y / SCALE, g = q._g;
            let lx = (gx - q._sx) * g, ly = (gy - q._sy) * g;
            const ln = Math.hypot(lx, ly);
            if (ln > maxLead) {
              lx *= maxLead / ln;
              ly *= maxLead / ln;
            }
            // Optional forecast displacement witness; default touch-path shape is unchanged.
            if (options.reportLead === true) q.visualForecastDelta = {x:lx,y:ly};
            q.x += lx;
            q.y += ly;
            q.z = (q.z ?? 0) + s.vz * H * g;
          }
        }
        const out = pend.map((hand) => hand.map((p) => {
          if (p && "_g" in p) {
            const { _g, _ux, _uy, _brake, _sp, _sx, _sy, ...c } = p;
            void _g;
            void _ux;
            void _uy;
            void _brake;
            void _sp;
            void _sx;
            void _sy;
            return c;
          }
          return p;
        }));
        lastId = id;
        lastOut = out;
        return { ...frame3, hands: out };
      };
      const stats = () => ({ horizonMs: H, framesFromTimestamps: usedTs, framesFallback: usedFixed });
      // Integrate a collision-free unit-mass sensor between two already admitted
      // receiver points, not between hypothetical future poses. Substeps are
      // dispatched at B, never backdated. Model time is descriptive metadata.
      let segmentWorld,segmentBody;
      const bracket=(a,b)=>{
        const elapsed=b.t-a.t;
        if(!(elapsed>stepMs && elapsed<=1000/10))return [];
        const n=Math.ceil(elapsed/stepMs);
        const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy;
        if(!Number.isFinite(den)||den===0)return [];
        if(!segmentWorld){
          segmentWorld=new RAPIER.World({x:0,y:0});
          segmentBody=segmentWorld.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setLinearDamping(0).setCanSleep(false));
          segmentWorld.createCollider(RAPIER.ColliderDesc.ball(.001).setSensor(true).setMass(1),segmentBody);
        }
        segmentBody.setTranslation({x:0,y:0},true);
        segmentBody.setLinvel({x:dx*1000/elapsed,y:dy*1000/elapsed},true);
        segmentWorld.timestep=elapsed/(1000*n);
        const result=[];
        let previous=0;
        for(let k=1;k<n;k++){
          segmentWorld.step();
          const q=segmentBody.translation();
          const u=(q.x*dx+q.y*dy)/den;
          if(!(u>previous && u<1))return [];
          result.push({...b,x:a.x+u*dx,y:a.y+u*dy,interpolated:true,sourceSubstepT:a.t+elapsed*k/n});
          previous=u;
        }
        return result;
      };

      const reset = () => {
        segmentWorld?.free();segmentWorld=segmentBody=undefined;
        world?.free();
        world = null;
        slots = [];
        key = null;
        lastId = null;
        lastOut = null;
      };
      return { update, reset, stats, bracket };
    }
  };
}
// P5-R8, Public beta.
// This is the JavaScript orchestration of the shipped Rapier plugin, not a new WASM API.
// Preserve original input references for matching, OpenXR conversion and measured recognition.
// The tip has its own world so a fast little finger cannot alter its substep count.
const p5Mode = (() => {
  const choice = new URLSearchParams().get("p5Motion");
  return choice === "legacy" || choice === "shadow" ? choice : "whole";
})();
const p5MotionCounts = {mode:p5Mode, hands:0, points:0, predictions:0, shadowPoints:0, resets:0, boundaries:0, reversals:0};
Object.defineProperty(window, "posePointerMotion", { get:()=>({...p5MotionCounts}) });
function createRapierHandStage(makeRefinery, makePredictor, anchor, mode) {
  const filter = makeRefinery(), tip = makePredictor();
  const shadow = mode==="shadow" ? makePredictor() : null;
  let lastId, output, forecast, prior, velocity;
  return {
    update(frame, hand, edge, down) {
      const t=frame.signalT ?? frame.t, id=frame.signalId ?? t;
      if (lastId === id && output) return output;
      if(hand.length!==21 || !hand.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))) {
        this.reset(); throw Error("Invalid complete hand");
      }
      const raw=hand[anchor];
      const delta=prior && {x:raw.x-prior.x,y:raw.y-prior.y};
      const reversal=down && velocity && delta && delta.x*velocity.x + delta.y*velocity.y < 0;
      if (edge || reversal) {
        // Use observed position as a new seed. Clear only this hand’s index state.
        // A second hand, its motion and the raw classifier's decision remain untouched.
        tip.reset();
        filter.resetLandmark?.(anchor);
        if (edge) { p5MotionCounts.boundaries++; shadow?.reset(); }
        else p5MotionCounts.reversals++;
        velocity=undefined;
      } else if (down && delta && (delta.x||delta.y)) velocity=delta;
      prior=down ? {x:raw.x,y:raw.y} : undefined;
      const refined=filter.update({t,hands:[hand]}).hands[0];
      if(refined.length!==hand.length) {this.reset();throw Error("Invalid refined hand");}
      p5MotionCounts.hands++; p5MotionCounts.points+=refined.length;
      const predicted=tip.update({...frame,hands:[[refined[anchor]]]}).hands?.[0]?.[0];
      if (predicted) p5MotionCounts.predictions++;
      output=refined.slice();
      if(predicted) output[anchor]=predicted;
      // Optional measurement path only: remaining 20 signals share ONE extra world per contact.
      // No shadow point feeds contact delivery, the renderer, role assignment, or recognition.
      if(shadow){
        const rest=refined.filter((_,i)=>i!==anchor);
        const projected=shadow.update({...frame,hands:[rest]}).hands[0];
        if(projected.length!==20) throw Error("Incomplete shadow");
        forecast=projected.slice();forecast.splice(anchor,0,output[anchor]);
        p5MotionCounts.shadowPoints+=projected.length;
      }
      lastId=id;
      return output;
    },
    shadowSample(){return forecast?.map(p=>({...p}));},
    reset(){
      filter.reset();tip.reset();shadow?.reset();
      lastId=output=forecast=prior=velocity=undefined;
      p5MotionCounts.resets++;
    }
  };
}


// P6-R9 | Public beta.
// Reversible JS Rapier module. Raw hand observations remain the sole source for
// classification, assignment and ground-truth; forecasts are never fed back.
const p6Active = new URLSearchParams().get("p6Motion")!=="r8" && p5Mode==="whole";
Object.assign(p5MotionCounts,{profile:p6Active?"r9":"r8",transformed:0,projected:0,joints:0,renderFallbacks:0,
  bridges:0,substeps:0,earlyDown:0,earlyUp:0,bounded:0,seeded:0});
function makeWholeHandStage(makeRefinery,makePredictor,anchor,maxGap) {
  const filter=makeRefinery(),tip=makePredictor(),other=makePredictor();
  let previous,velocity,signal,time,edgeKey,output,stepReady=false;
  function clean(){
    filter.reset();tip.reset();other.reset();previous=velocity=signal=time=edgeKey=output=undefined;
    stepReady=false;p5MotionCounts.resets++;
  }
  function update(frame,hand,edge,down,active){
    const now=frame.signalT??frame.t,id=frame.signalId??now;
    stepReady=false;
    if(output && id===signal && (!edge||edge===edgeKey)) return output;
    if(hand.length!==21 || !hand.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))) {
      clean();throw Error("Invalid whole hand");
    }
    const raw=hand[anchor];
    const delta=previous&&{x:raw.x-previous.x,y:raw.y-previous.y};
    const priorOutput=output?.[anchor];
    const gap=time!==undefined && (now<=time || now-time>maxGap);
    const turn=!!(down && velocity && delta &&
      velocity.x*delta.x+velocity.y*delta.y<=0 && (delta.x||delta.y));
    // Eliminate existing motion and acceleration histories before processing
    // the observed edge. Neither the hand filter nor a ghost keeps old velocity.
    if(edge||turn||gap){
      clean();
      if(edge)p5MotionCounts.boundaries++;
      if(turn)p5MotionCounts.reversals++;
    }
    if (down && delta && !edge && !turn && !gap && (delta.x||delta.y)) velocity=delta;
    if (!down) velocity=undefined;
    stepReady=!!(down&&previous&&!edge&&!turn&&!gap&&active&&id!==signal);
    previous=down?{x:raw.x,y:raw.y}:undefined;
    const refined=filter.update({t:now,hands:[hand]}).hands[0];
    if(refined.length!==21){clean();throw Error("Incomplete filter");}
    const tipPoint=tip.update({...frame,hands:[[refined[anchor]]]}).hands[0][0];
    const rest=other.update({...frame,hands:[refined.filter((_,i)=>i!==anchor)]}).hands[0];
    if(!tipPoint||rest.length!==20){clean();throw Error("Incomplete Rapier forecast");}
    const combined=rest.slice();combined.splice(anchor,0,tipPoint);
    // Only XY are modelled by Rapier2D. Preserve depth and visibility from the
    // real sample. A committed tip may recover filter lag but never outrun the
    // observation; restrict correction to the causal segment smoothed->raw.
    output=combined.map((q,i)=>{
      const p=hand[i];
      if (!Number.isFinite(q?.x)||!Number.isFinite(q?.y)) {clean();throw Error("Invalid forecast");}
      if (edge||turn||gap) {p5MotionCounts.seeded++;return {...p};}
      if (i===anchor&&down){
        if(delta && !delta.x && !delta.y && priorOutput) {
          stepReady=false;
          return {...p,x:priorOutput.x,y:priorOutput.y};
        }
        const a=priorOutput??refined[i],dx=p.x-a.x,dy=p.y-a.y,den=dx*dx+dy*dy;
        if(delta && delta.x*dx+delta.y*dy<=0) {
          stepReady=false;
          return {...p,x:a.x,y:a.y};
        }
        const u=den?Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*dy)/den)):1;
        p5MotionCounts.bounded++;
        return {...p,x:a.x+dx*u,y:a.y+dy*u};
      }
      return {...p,x:q.x,y:q.y};
    });
    p5MotionCounts.hands++;p5MotionCounts.points+=21;p5MotionCounts.predictions+=21;
    p5MotionCounts.transformed+=combined.filter((q,i)=>output[i].x!==hand[i].x||output[i].y!==hand[i].y).length;
    signal=id;time=now;edgeKey=edge;
    return output;
  }
  return {update,reset:clean,canBridge:()=>stepReady,bracket:(a,b)=>stepReady?tip.bracket(a,b):[]};
}

// A17: parallel visual estimator, never the owner of touch or identity.
let a17Rapier;
const a17Speed = 3, a17Accel = 40, a17PalmMeters = .095;
const a17Cap=(p,max)=>{const n=Math.hypot(p.x,p.y,p.z);return n>max?mul(p,max/n):p;};
const a17BendLimit={4:105,7:115,8:90,11:115,12:90,15:115,16:90,19:115,20:90};
const a17Parents=[-1,0,1,2,3,0,5,6,7,0,9,10,11,0,13,14,15,0,17,18,19];
function createA17Hand(aspect) {
  if(!a17Rapier || !(aspect>0)) throw Error("Bounded hand requires Rapier and aspect");
  const R=a17Rapier,camera=p=>({x:p.x,y:p.y/aspect,z:p.z??0});
  const image=p=>({x:p.x,y:p.y*aspect,z:p.z});
  const norm=(a,b)=>len(sub(a,b));
  const palmOf=p=>mul([0,5,9,13,17].map(i=>p[i]).reduce(add),.2);
  let world, body, points, velocity, last, size, bones, depth, depthV=0;
  const zero=()=>({x:0,y:0,z:0});
  const dispose=()=>{world?.free();world=body=points=velocity=last=undefined;};
  function update(now,measured,predicted) {
    if(!Number.isFinite(now)||measured.length!==21||!measured.every(validPoint)) return null;
    const obs=measured.map(camera), samplePalm=palmOf(obs);
    if(!points) {
      size=norm(obs[9],obs[0]);
      if(!(size>.005))return null;
      const lengths=obs.map((p,i)=>i===0?0:norm(p,obs[a17Parents[i]]));
      if(lengths.slice(1).some(x=>x<.003*size))return null;
      bones=lengths;
      world=new R.World({x:0,y:0});
      body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(samplePalm.x,samplePalm.y).setCanSleep(false));
      world.createCollider(R.ColliderDesc.ball(Math.max(.001,size*.1)),body);
      depth=samplePalm.z; points=obs; velocity=obs.map(zero);last=now;
      return {points:points.map(image),forecast:points.map(image),metersPerUnit:a17PalmMeters/size};
    }
    if(now<=last)return null;
    // Capped elapsed time avoids assimilating a missing window in one step.
    const dt=Math.min((now-last)/1000,.05), vmax=a17Speed*size/a17PalmMeters, acc=a17Accel*size/a17PalmMeters;
    const root={...body.translation(),z:depth}, vb={...body.linvel(),z:depthV};
    const vTarget=a17Cap(mul(sub(samplePalm,root),13),vmax);
    const nextV=a17Cap(add(vb,a17Cap(sub(vTarget,vb),acc*dt)),vmax);
    body.setLinvel({x:nextV.x,y:nextV.y},true);
    world.timestep=dt;world.step();
    depthV=nextV.z;depth+=depthV*dt;
    const stepped={...body.translation(),z:depth};
    // 21 observations pull the palm-anchored rig. Bone-length targets are
    // soft after the safety projection; rejected innovations cannot pop a joint.
    const target=obs.map(p=>add(stepped,a17Cap(sub(p,samplePalm),size*2.4)));
    for(let i=1;i<21;i++){
      const k=a17Parents[i], g=a17Parents[k], q=sub(target[i],target[k]), l=len(q), b=bones[i];
      if(l>1e-8) {
        const bounded=Math.min(b*1.16,Math.max(b*.84,l));
        let direction=mul(q,1/l);
        if(g>=0&&a17BendLimit[i]){
          const axis=unit(sub(target[k],target[g])), cos=Math.cos(a17BendLimit[i]*Math.PI/180);
          if(axis&&dot(axis,direction)<cos){
            const tangent=unit(sub(direction,mul(axis,dot(axis,direction))));
            if(tangent)direction=add(mul(axis,cos),mul(tangent,Math.sqrt(1-cos*cos)));
          }
        }
        target[i]=lerp(target[i],add(target[k],mul(direction,bounded)),.68);
      }
    }
    const response=1-Math.exp(-dt*21);
    const previous=points;
    points=target.map((p,i)=>{
      const wish=a17Cap(mul(sub(p,previous[i]),response/dt),vmax);
      velocity[i]=a17Cap(add(velocity[i],a17Cap(sub(wish,velocity[i]),acc*dt)),vmax);
      return add(previous[i],mul(velocity[i],dt));
    });
    last=now;
    const horizon=.025;
    const forecast=points.map((p,i)=>{
      const q=predicted?.[i];
      const f=validPoint(q)?a17Cap(sub(camera(q),obs[i]),vmax*horizon):zero();
      return add(p,a17Cap(lerp(mul(velocity[i],horizon),f,.25),vmax*horizon));
    });
    return {points:points.map(image),forecast:forecast.map(image),metersPerUnit:a17PalmMeters/size};
  }
  return {update,dispose};
}
function a17ProjectedRig(model,mapping,mirrored,handedness,frameTime,prior) {
  const frame=model.points.map(p=>({...mapping.displayJoint(p,mirrored),z:-(p.z??0)}));
  // Fit orientation directly in the display basis (x right, y up), NOT by
  // attaching a camera quaternion to an independently mirrored flat pose.
  const screen=mapping.pixel({x:1,y:1}), aspect=screen.x/screen.y;
  const display=frame.map(p=>({x:p.x*aspect,y:1-p.y,z:p.z*aspect/mapping.zone.w}));
  const fit=adaptHand(display,{handedness});
  if(!fit.ok)return null;
  const source=fit.hand.joints;
  const previous=prior?.joints;
  const dt=prior?Math.max(.001,(frameTime-prior.t)/1000):0;
  const parents=[1,-1,1,2,3,4,1,6,7,8,9,1,11,12,13,14,1,16,17,18,19,1,21,22,23,24];
  const joints=source.map((j,i)=>{
    const pv=previous?.[i]?.orientation,q=j.orientation;
    const cos=pv?Math.abs(pv.x*q.x+pv.y*q.y+pv.z*q.z+pv.w*q.w):1;
    const k=parents[i],kk=parents[k];
    const a=kk>=0?sub(source[k].position,source[kk].position):null,b=k>=0?sub(j.position,source[k].position):null;
    const flex=a&&b&&len(a)>1e-7&&len(b)>1e-7?angle([a.x,a.y,a.z],[b.x,b.y,b.z]):null;
    const before=previous?.[i]?.flexionDeg;
    return {...j,fitOrigin:j.origin==="tracked"?"observation-supported":"inferred",
      angularSpeedDegPerS:dt?Math.acos(Math.min(1,cos))*360/Math.PI/dt:null,
      flexionDeg:flex,flexionRateDegPerS:dt&&flex!==null&&before!=null?(flex-before)/dt:null};
  });
  if(!joints.every(j=>j.radius>0&&Number.isFinite(j.radius)&&Math.abs(Math.hypot(j.orientation.x,j.orientation.y,j.orientation.z,j.orientation.w)-1)<1e-5))return null;
  return {t:frameTime,aspect,joints};
}

function bindRapierDesp(deps) {
  if (!deps || typeof deps.createDesp !== "function") throw new Error("[DEGRADED] rapier-desp: createDesp (the trunk core/signal/desp create) was not handed in. The adapter imports nothing from core and uses no fallback smoother.");
  if (!deps.RAPIER || typeof deps.RAPIER.World !== "function") throw new Error("[DEGRADED] rapier-desp: Rapier was not handed in. Await RAPIER.init() and pass it to bindRapierDesp({ RAPIER, createDesp }). No fallback predictor is used.");
  return createRapierDespPlugin({ RAPIER: deps.RAPIER, createDesp: deps.createDesp });
}
function registerRapierDesp(registry2, deps) {
  registry2.register(bindRapierDesp(deps));
}


var wiredBy = /* @__PURE__ */ new WeakMap();
function wireRapierDesp(registry2, rapier2) {
  const again = wiredBy.get(registry2);
  if (again) return again;
  if (!rapier2 || typeof rapier2.World !== "function") throw new Error("[DEGRADED] rapier-desp host: Rapier was not handed in (await RAPIER.init() first). No fallback predictor is used.");
  let steps = 0, worlds = 0;
  a17Rapier = rapier2;
  const Base = rapier2.World;
  class CountedWorld extends Base {
    constructor(gravity) {
      super(gravity);
      worlds++;
    }
    step() {
      steps++;
      super.step();
    }
  }
  const counted = { ...rapier2, World: CountedWorld };
  registerRapierDesp(registry2, { RAPIER: counted, createDesp: create });
  const wired2 = { id: "rapier-desp", steps: () => steps, worlds: () => worlds };
  wiredBy.set(registry2, wired2);
  return wired2;
}


var SWITCHES = Object.freeze({ M: 12, R: 16, P: 20 });
var ORDER = Object.freeze(Object.keys(SWITCHES));


var MODIFIERS = ["Control", "Alt", "Shift", "Meta"];
var NAMED_KEYS = /* @__PURE__ */ new Set([
  ...MODIFIERS,
  "AltGraph",
  "CapsLock",
  "NumLock",
  "ScrollLock",
  "Fn",
  "FnLock",
  "Enter",
  "Tab",
  " ",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
  "Backspace",
  "Clear",
  "Copy",
  "CrSel",
  "Cut",
  "Delete",
  "EraseEof",
  "ExSel",
  "Insert",
  "Paste",
  "Redo",
  "Undo",
  "Accept",
  "Again",
  "Attn",
  "Cancel",
  "ContextMenu",
  "Escape",
  "Execute",
  "Find",
  "Help",
  "Pause",
  "Play",
  "Props",
  "Select",
  "ZoomIn",
  "ZoomOut",
  ...Array.from({ length: 24 }, (_, i) => `F${i + 1}`)
]);
var NAMED_CODES = /* @__PURE__ */ new Set([
  "Escape",
  "Tab",
  "CapsLock",
  "Enter",
  "Space",
  "Backspace",
  "Insert",
  "Delete",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ContextMenu",
  "NumLock",
  "ScrollLock",
  "Pause",
  "PrintScreen"
]);
function validKey(key) {
  return typeof key === "string" && (NAMED_KEYS.has(key) || [...key].length === 1);
}
function defaultCode(key) {
  if (/^[a-z]$/i.test(key)) return `Key${key.toUpperCase()}`;
  if (/^[0-9]$/.test(key)) return `Digit${key}`;
  if (MODIFIERS.includes(key)) return `${key}Left`;
  if (key === " ") return "Space";
  return key;
}
function validCode(code) {
  return typeof code === "string" && (NAMED_CODES.has(code) || /^(?:Key[A-Z]|Digit[0-9]|F(?:[1-9]|1[0-9]|2[0-4]))$/.test(code) || /^(?:Control|Shift|Alt|Meta)(?:Left|Right)$/.test(code) || /^Numpad(?:[0-9]|Add|Backspace|Clear|Comma|Decimal|Divide|Enter|Equal|Hash|MemoryAdd|MemoryClear|MemoryRecall|MemoryStore|MemorySubtract|Multiply|ParenLeft|ParenRight|Star|Subtract)$/.test(code));
}
function normaliseBinding(chord, raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new TypeError(`binding for ${chord} must be an object`);
  }
  const binding2 = raw;
  const keys = binding2.keys ?? (binding2.key === void 0 ? null : [binding2.key]);
  if (!Array.isArray(keys) || keys.length === 0 || !keys.every(validKey)) {
    throw new TypeError(`binding for ${chord} contains an invalid W3C key name`);
  }
  const codes = binding2.codes ?? (binding2.code === void 0 ? keys.map(defaultCode) : [binding2.code]);
  if (!Array.isArray(codes) || codes.length !== keys.length || !codes.every(validCode)) {
    throw new TypeError(`binding for ${chord} contains invalid W3C code values`);
  }
  if (binding2.repeatMs !== void 0 && (typeof binding2.repeatMs !== "number" || !Number.isFinite(binding2.repeatMs) || binding2.repeatMs <= 0)) {
    throw new TypeError(`repeatMs for ${chord} must be positive`);
  }
  return { keys: keys.map((key, i) => ({ key, code: codes[i] })), repeatMs: binding2.repeatMs ?? null };
}
function snapshot(chordEvents, gesture, eventState) {
  if (Array.isArray(chordEvents) && chordEvents.every((event) => typeof event === "string")) {
    eventState.clear();
    chordEvents.forEach((chord) => eventState.add(chord));
  } else {
    for (const event of chordEvents ?? []) {
      if (!event || typeof event === "string") continue;
      const chord = event.chord ?? event.gesture;
      if (!chord) continue;
      if (["end", "up", "chordEnd", "chordUp"].includes(event.type)) eventState.delete(chord);
      else if (["start", "down", "chordStart", "chordDown"].includes(event.type)) eventState.add(chord);
    }
  }
  const direct = typeof gesture === "string" ? gesture : gesture?.chord ?? gesture?.name;
  if (direct) return /* @__PURE__ */ new Set([...eventState, direct]);
  return new Set(eventState);
}
function createKeyMap(map) {
  if (!map || typeof map !== "object" || Array.isArray(map)) throw new TypeError("key map must be an object");
  const bindings2 = new Map(Object.entries(map).map(([chord, binding2]) => [chord, normaliseBinding(chord, binding2)]));
  const held = /* @__PURE__ */ new Map();
  const eventState = /* @__PURE__ */ new Set();
  const modifiers = /* @__PURE__ */ new Set();
  function emit2(type, item) {
    if (type === "keyDown" && MODIFIERS.includes(item.key)) modifiers.add(item.key);
    if (type === "keyUp" && MODIFIERS.includes(item.key)) modifiers.delete(item.key);
    return { type, ...item, modifiers: MODIFIERS.filter((key) => modifiers.has(key)) };
  }
  function update({ t, chordEvents = [], gesture = null } = {}) {
    if (typeof t !== "number" || !Number.isFinite(t)) throw new TypeError("update t must be finite");
    const active = snapshot(chordEvents, gesture, eventState);
    const output = [];
    for (const [chord, state] of held) {
      if (!active.has(chord)) {
        for (const item of state.binding.keys.toReversed()) output.push(emit2("keyUp", item));
        held.delete(chord);
      }
    }
    for (const chord of active) {
      const binding2 = bindings2.get(chord);
      if (!binding2) continue;
      const state = held.get(chord);
      if (!state) {
        binding2.keys.forEach((item) => output.push(emit2("keyDown", item)));
        held.set(chord, { binding: binding2, last: t });
      } else if (binding2.repeatMs && t - state.last >= binding2.repeatMs) {
        const repeated = binding2.keys.findLast((item) => !MODIFIERS.includes(item.key)) ?? binding2.keys.at(-1);
        output.push(emit2("keyDown", repeated));
        state.last = t;
      }
    }
    return output;
  }
  return { update };
}


var ORDER2 = ["thumb-middle", "thumb-ring", "thumb-pinky"];
var FINGERS4 = ["thumb", "index", "middle", "ring", "pinky"];
var BLOCKED = /* @__PURE__ */ new Set(["Meta", "Alt", "AltGraph", "ContextMenu", "PrintScreen", "Delete", "Insert", "Fn", "FnLock", "CapsLock", "NumLock", "ScrollLock", "Pause", "Clear"]);
var NAMED_OK = /* @__PURE__ */ new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Tab", " ", "Backspace", "Escape", "Home", "End", "PageUp", "PageDown", "Shift", "Control"]);
var KEYS_ALLOWED = ["enabled", "maxKeyDownsPerSecond", "holdMs", "debounceMs", "allowCombos", "lossMs"];
var TOP_ALLOWED = ["adapter", "keys", "bindings", "sphere"];
var SPHERE_RANGES = {
  radius: [0, 20],
  openGap: [0, 2],
  impactMs: [0, 2e3],
  holdMs: [0, 500],
  releaseMs: [0, 1e3],
  joinMs: [0, 300],
  closingSpeed: [0, 50],
  closingWindowMs: [30, 1e3],
  maxWristSpeed: [0, 100],
  motionWindowMs: [30, 1e3]
};
var BINDING_ALLOWED = ["key", "keys", "action", "button"];
var record = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var inRange = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
var ContactError = class extends Error {
  problems;
  constructor(problems) {
    super(problems.join("; "));
    this.name = "ContactError";
    this.problems = problems;
  }
};
function contactName(raw, problems) {
  const toks = String(raw).split("+");
  const bad = toks.filter((t) => !["thumb-index", ...ORDER2].includes(t));
  for (const t of bad) {
    const parts = t.split("-");
    if (parts.length === 2 && parts.every((p) => FINGERS4.includes(p))) problems.push(`contact pair not enabled in this slice: "${t}"`);
    else problems.push(`unknown contact "${t}"`);
  }
  if (bad.length) return null;
  if (toks.length > 1 && toks.includes("thumb-index")) {
    problems.push("thumb-index cannot be part of a combination in this slice");
    return null;
  }
  if (new Set(toks).size !== toks.length) {
    problems.push(`contact "${raw}" repeats a finger`);
    return null;
  }
  return toks.length === 1 ? toks[0] : ORDER2.filter((n) => toks.includes(n)).join("+");
}
function parseContacts(spec) {
  const problems = [];
  const c = spec?.contacts;
  if (!record(c)) throw new ContactError(["preset has no contacts object"]);
  for (const k of Object.keys(c)) if (!TOP_ALLOWED.includes(k)) problems.push(`unknown key "${k}" in contacts is refused`);
  const adapter = c.adapter ?? "chords";
  if (adapter !== "chords" && adapter !== "sphere") problems.push(`adapter "${adapter}" is not built (chords or sphere)`);
  const sp = c.sphere ?? {};
  if (typeof sp !== "object" || Array.isArray(sp)) problems.push("contacts.sphere must be an object");
  else for (const [k, v] of Object.entries(sp)) {
    if (k === "useZ") {
      if (typeof v !== "boolean") problems.push("contacts.sphere.useZ must be true or false");
    } else if (!(k in SPHERE_RANGES)) problems.push(`unknown key "${k}" in contacts.sphere is refused`);
    else if (!inRange(v, ...SPHERE_RANGES[k])) problems.push(`contacts.sphere.${k} must be ${SPHERE_RANGES[k][0]} to ${SPHERE_RANGES[k][1]}`);
  }
  const ko = c.keys ?? {};
  for (const k of Object.keys(ko)) if (!KEYS_ALLOWED.includes(k)) problems.push(`unknown key "${k}" in contacts.keys is refused`);
  const keys = { enabled: ko.enabled === true, maxKeyDownsPerSecond: ko.maxKeyDownsPerSecond ?? 10, holdMs: ko.holdMs ?? 100, debounceMs: ko.debounceMs ?? 150, allowCombos: ko.allowCombos ?? [], lossMs: ko.lossMs ?? 150 };
  if ("enabled" in ko && typeof ko.enabled !== "boolean") problems.push("contacts.keys.enabled must be true or false");
  if (!inRange(keys.maxKeyDownsPerSecond, 1, 60)) problems.push("contacts.keys.maxKeyDownsPerSecond must be 1 to 60");
  if (!inRange(keys.holdMs, 0, 1e3)) problems.push("contacts.keys.holdMs must be 0 to 1000");
  if (!inRange(keys.lossMs, 20, 1e3)) problems.push("contacts.keys.lossMs must be 20 to 1000");
  if (!inRange(keys.debounceMs, 0, 2e3)) problems.push("contacts.keys.debounceMs must be 0 to 2000");
  if (!Array.isArray(keys.allowCombos) || keys.allowCombos.some((x) => typeof x !== "string")) problems.push("contacts.keys.allowCombos must be a list of strings");
  const b = c.bindings;
  if (!b || typeof b !== "object" || Array.isArray(b)) problems.push("contacts.bindings must be an object");
  const bindings2 = /* @__PURE__ */ new Map();
  const seen2 = /* @__PURE__ */ new Map();
  const buttonOwner = /* @__PURE__ */ new Map();
  let clickOn = null;
  for (const [raw, binding2] of Object.entries(b && typeof b === "object" ? b : {})) {
    const name = contactName(raw, problems);
    if (!name) continue;
    if (seen2.has(name)) {
      problems.push(`two bindings use the same finger set: "${seen2.get(name)}" and "${raw}"`);
      continue;
    }
    seen2.set(name, raw);
    if (!record(binding2)) {
      problems.push(`binding for ${raw} must be an object`);
      continue;
    }
    for (const k of Object.keys(binding2)) if (!BINDING_ALLOWED.includes(k)) problems.push(`unknown key "${k}" in binding for ${raw} is refused`);
    if (binding2.action !== void 0) {
      if (binding2.action === "pointer.button") {
        if (binding2.button !== "right" && binding2.button !== "middle") problems.push(`pointer.button for ${raw} needs button "right" or "middle" (left is the click)`);
        else if (name === "thumb-index") problems.push("thumb-index is the click: it cannot be bound to a right or middle button");
        else if (buttonOwner.has(binding2.button)) problems.push(`two contacts are bound to the ${binding2.button} button: "${buttonOwner.get(binding2.button)}" and "${raw}" (one button has one owner, so one release cannot lift it while the other is held)`);
        else {
          buttonOwner.set(binding2.button, raw);
          bindings2.set(name, { action: "pointer.button", button: binding2.button });
        }
        continue;
      }
      if (binding2.button !== void 0) problems.push(`"button" in binding for ${raw} is only allowed with action pointer.button`);
      if (binding2.action !== "pointer.click") problems.push(`action "${binding2.action}" is not built (pointer.click or pointer.button)`);
      else if (clickOn) problems.push(`pointer.click is bound twice: ${clickOn} and ${name}`);
      else clickOn = name;
      if (binding2.action === "pointer.click") bindings2.set(name, { action: binding2.action });
      continue;
    }
    const list = binding2.keys ?? (binding2.key === void 0 ? null : [binding2.key]);
    if (!Array.isArray(list) || !list.length) {
      problems.push(`binding for ${raw} needs key, keys or action`);
      continue;
    }
    let refused = false;
    for (const key of list) {
      if (BLOCKED.has(key) || /^F\d{1,2}$/.test(key) || typeof key === "string" && key.length > 1 && !NAMED_OK.has(key) && !BLOCKED.has(key)) {
        problems.push(`key "${key}" for ${raw} is not allowed (blocked or not on the allowlist)`);
        refused = true;
      }
    }
    if (!refused && list.includes("Control") && !keys.allowCombos.includes(list.join("+"))) {
      problems.push(`key combination "${list.join("+")}" for ${raw} is not allowed unless listed in contacts.keys.allowCombos`);
      refused = true;
    }
    if (!refused) {
      try {
        createKeyMap({ [name]: binding2 });
      } catch (e) {
        problems.push(e.message);
        refused = true;
      }
    }
    if (!refused) bindings2.set(name, { keys: list });
  }
  const idx = bindings2.get("thumb-index");
  if (idx && idx.keys && !clickOn) problems.push("thumb-index is bound to a key and shadows the click: rebind pointer.click (the click) to another contact in the same preset");
  if (!idx && !clickOn) {
    bindings2.set("thumb-index", { action: "pointer.click" });
  }
  if (problems.length) throw new ContactError(problems);
  return { adapter, keys, bindings: bindings2, sphere: sp };
}


var distance7 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));
function bindPinchChords(deps, o) {
  return {
    kind: "interaction",
    port: "interaction@1",
    id: "pinch-chords",
    label: "One-hand mouse chords",
    configure: () => ({ pinchClick: false, dwell: false }),
    create(_options, signal2) {
      const contacts = Object.entries(deps.tips).map(([finger, tip]) => ({
        finger,
        tip,
        contact: deps.hysteresis({ on: -o.closeAt, off: -o.openAt, initial: true })
      }));
      let phase = "blocked";
      let button = null, buttonChord = "", onset = 0, wheelY = 0;
      let pin2 = null, cancelZone = false;
      function update(frame3 = {}) {
        const count = frame3.hands?.length ?? 0;
        const s = signal2.update(frame3, { pinching: phase === "joining" || phase === "button" || phase === "wheel" });
        const { t, hand } = s;
        let point4 = s.point;
        const scale = hand && distance7(hand[0], hand[5]);
        const valid2 = hand && scale && Number.isFinite(scale) && contacts.every(({ tip }) => hand[4] && hand[tip] && hand[tip - 1] && Number.isFinite(distance7(hand[4], hand[tip])) && Number.isFinite(distance7(hand[4], hand[tip - 1])));
        const events = count === 1 && valid2 ? [...s.events] : [];
        const release = (type, reason) => {
          if (button) events.push({ type, ...point4, t, button, reason });
          button = null;
          pin2 = null;
          phase = "blocked";
        };
        if (cancelZone || count !== 1 || !hand || !valid2 || !scale || deps.isFist(hand)) {
          release("pointercancel", cancelZone ? "zone" : count > 1 ? "multiple-hands" : valid2 ? "fist" : "lost");
          cancelZone = false;
          for (const { contact } of contacts) contact.reset();
        } else {
          const closed = contacts.filter(({ tip, contact }) => {
            const gap = distance7(hand[4], hand[tip]);
            const tipContact = contact.state || distance7(hand[4], hand[tip - 1]) - gap >= scale * o.tipMargin;
            return contact.update(tipContact ? -gap / scale : -o.openAt);
          });
          const chord = closed.map(({ finger }) => finger).join("+");
          if (phase === "ready" && chord) {
            phase = "joining";
            onset = t;
            pin2 = previousPoint ?? point4;
          }
          if (pin2 && (phase === "joining" || phase === "button" && t - onset < o.pinMs)) {
            point4 = pin2;
            signal2.replacePoint(point4, events);
          }
          if (phase === "joining") {
            if (!chord) {
              phase = "ready";
              pin2 = null;
            } else if (chord === deps.wheel) {
              phase = "wheel";
              wheelY = hand[0].y;
              pin2 = null;
            } else if (closed.length > 1) {
              phase = "blocked";
              pin2 = null;
            } else if (t - onset >= o.joinMs) {
              const next = deps.buttons.get(chord);
              if (next) {
                phase = "button";
                button = next;
                buttonChord = chord;
                onset = t;
                events.push({ type: "pointerdown", ...point4, t, button });
              } else {
                phase = "blocked";
                pin2 = null;
              }
            }
          } else if (phase === "button") {
            if (chord === deps.wheel) {
              release("pointercancel", "chord-changed");
              phase = "wheel";
              wheelY = hand[0].y;
            } else if (!closed.some(({ finger }) => finger === buttonChord)) release("pointerup", "release");
          } else if (phase === "wheel") {
            if (chord !== deps.wheel) phase = "blocked";
            else {
              const dy = hand[0].y - wheelY;
              if (Math.abs(dy) >= o.wheelDeadZone) {
                events.push({ type: "wheel", ...point4, t, deltaY: dy * o.wheelScale });
                wheelY = hand[0].y;
              }
            }
          }
          if (phase === "blocked" && !chord) phase = "ready";
        }
        previousPoint = count === 1 && valid2 ? point4 : null;
        deps.observe({ t, hands: count, phase });
        const missingMs = s.hasHand ? 0 : s.lastSeen === null ? Infinity : t - s.lastSeen;
        return {
          ...s,
          events,
          point: point4,
          missingMs,
          opacity: s.hasHand ? 1 : 0,
          pressed: button !== null,
          armed: count === 1,
          paused: false,
          zooming: phase === "wheel",
          holdProgress: 0
        };
      }
      let previousPoint = null;
      function setZone(zone) {
        if (!signal2.setZone(zone)) return false;
        cancelZone = true;
        previousPoint = null;
        return true;
      }
      return { update, setZone };
    }
  };
}


var chord_mouse_default = {
  contacts: {
    adapter: "chords",
    bindings: {
      "thumb-index": { action: "pointer.click" },
      "thumb-middle": { action: "pointer.button", button: "right" },
      "thumb-ring": { action: "pointer.button", button: "middle" }
    }
  },
  wheel: ["index", "middle"],
  thresholds: {
    closeAt: 0.32,
    openAt: 0.48,
    joinMs: 72,
    pinMs: 200,
    wheelDeadZone: 0.012,
    wheelScale: 1100,
    tipMargin: 0.03
  }
};


var tips = { index: FINGER_TIPS.index, middle: FINGER_TIPS.middle, ring: FINGER_TIPS.ring };
var witnesses = /* @__PURE__ */ new WeakMap();
function wirePinchChords(registry2, overrides = {}) {
  const existing = witnesses.get(registry2);
  if (existing) return existing;
  const options = { ...chord_mouse_default.thresholds, ...overrides };
  if (Object.values(options).some((n) => !Number.isFinite(n) || n < 0) || options.openAt <= options.closeAt)
    throw new Error("Mouse chords require finite nonnegative options and openAt > closeAt");
  const buttons2 = /* @__PURE__ */ new Map();
  for (const [contact, binding2] of parseContacts(chord_mouse_default).bindings) {
    const finger = contact.slice("thumb-".length);
    if (!Object.hasOwn(tips, finger) || !binding2.action) throw new Error(`Unsupported mouse contact ${contact}`);
    buttons2.set(finger, binding2.action === "pointer.click" ? "left" : binding2.button);
  }
  const wheel = Object.keys(tips).filter((finger) => chord_mouse_default.wheel.includes(finger));
  if (wheel.length < 2 || wheel.length !== chord_mouse_default.wheel.length) throw new Error("Wheel needs distinct supported fingers");
  let sample = null;
  registry2.register(bindPinchChords({
    hysteresis: createHysteresis,
    isFist,
    tips: { ...tips, pinky: FINGER_TIPS.pinky },
    buttons: buttons2,
    wheel: wheel.join("+"),
    observe: (next) => {
      sample = next;
    }
  }, options));
  const witness = { latest: () => sample };
  witnesses.set(registry2, witness);
  return witness;
}


var chord_mouse_preset_default = {
  label: "One-hand mouse (left, right, middle, scroll)",
  interaction: "pinch-chords",
  tracker: { hands: 2, pose: "off" },
  anchor: { type: "landmark", landmark: 5 },
  filter: { type: "oneEuro", minCutoff: 1, beta: 10, predictionMs: 0, maxSpeed: 3 },
  guards: { teleport: 0, coastMs: 0 },
  zone: { margin: 0.2 },
  input: { mode: "mouse" }
};


var layout_default = {
  camera: { view: "mirror", strength: 10 },
  lessonMinMs: 3e3,
  portraitMaxWidth: 540,
  shortMaxHeight: 440,
  desktop: { dockY: 83, pipX: 86, pipY: 55 },
  portrait: { dockY: 73, pipX: 81, pipY: 42 },
  short: { dockY: 69, pipX: 81, pipY: 41 },
  apps: receiverPositions,
  pillSnap: {
    reason: "U2: manual drops use screen edges, independently of the camera projection",
    edgeMarginPx: 6,
    dragSlopPx: 5,
    targets: {
      left: { x: 0, y: 0.5 },
      right: { x: 1, y: 0.5 },
      top: { x: 0.5, y: 0 },
      bottom: { x: 0.5, y: 1 }
    }
  },
  pillControls: {
    actionLimit: 8,
    targetPx: 44,
    widthPx: 48,
    labelPx: 11,
    iconPx: 18,
    statePx: 12,
    notePx: 24,
    statusWidthPx: 148,
    minDwellMs: 450,
    maxDwellMs: 900,
    panel: {
      gapPx: 8,
      minWidthPx: 150,
      maxWidthPx: 342,
      minHeightPx: 84,
      tightHeightPx: 254,
      lowAreaPx: 500
    }
  },
  lookRecovery: {
    kind: "pose-menu-study",
    version: 3,
    opening: "animated",
    palette: "B",
    toolbar: "glass",
    menu: "glass",
    mapping: "fit",
    mirror: "mirror",
    reach: "room",
    pip: "show",
    pipX: 1,
    pipY: 0,
    cue: "silent",
    dock: "bottom",
    dockX: 0.5,
    dockY: 1,
    dwellMs: 600
  }
};


var contactSafety = {
  matchSlackHandSizes: 0.6,
  maxMatchHandSizesPerSecond: 24,
  maxContactCameraWidthsPerSecond: 4
};
function matchElapsedMs(elapsed, missedFrames, returnFrameMs) {
  if (returnFrameMs === void 0 || missedFrames === 0) return elapsed;
  return missedFrames === 1 ? Math.min(elapsed, returnFrameMs) : 0;
}
function matchesHandReturn(last, next, missedFrames, returnFrameMs, reach) {
  return returnFrameMs === void 0 || missedFrames < 2 || last.every((point4, index) => Math.hypot(next[index].x - point4.x, next[index].y - point4.y) <= reach);
}
function matchesMovingReturn(last, next, velocity, elapsed, frameMs, slack) {
  const speedSquared = velocity ? velocity.x ** 2 + velocity.y ** 2 : 0;
  if (!velocity || speedSquared === 0) return false;
  const wristX = next[0].x - last[0].x, wristY = next[0].y - last[0].y;
  const along = (wristX * velocity.x + wristY * velocity.y) / speedSquared;
  const lookahead = Math.min(elapsed, 2 * frameMs, Math.max(frameMs, along));
  const dx = velocity.x * lookahead, dy = velocity.y * lookahead;
  return last.every((point4, index) => Math.hypot(next[index].x - point4.x - dx, next[index].y - point4.y - dy) <= slack);
}
function palm(hand) {
  const points = [0, 5, 9, 13, 17].map((index) => hand[index]);
  const x = points.reduce((sum, point4) => sum + point4.x, 0) / points.length;
  const y = points.reduce((sum, point4) => sum + point4.y, 0) / points.length;
  return { x, y, size: Math.hypot(hand[5].x - hand[0].x, hand[5].y - hand[0].y) };
}
function createRoleContacts({
  options,
  identify,
  machine,
  handLostMs,
  handLostFrames,
  handLostGraceFrames,
  finishOnLoss = false,
  safety = contactSafety,
  createRefinery,
  createPredictor,
  filter = true,
  fingertips
}) {
  let identity = identify();
  let clock;
  const usesFrameGrace = handLostGraceFrames !== void 0;
  const allowMovingReturn = usesFrameGrace && handLostGraceFrames > 1;
  const lossFrame = usesFrameGrace ? handLostGraceFrames + 1 : handLostFrames;
  const frameGraceCeilingMs = 600;
  const settings = { ...roleSettings(options), finishOnLoss };
  const coordinator = createRoleCoordinator(fingertips ? {
    ...settings, maxArmed: settings.maxArmed * fingertips.length, a25GesturePreview:false,
  } : settings);
  const laneKeys = hand => fingertips ? fingertips.map(name => a29LaneKey(hand,name)) : [hand];
  const handLease = settings.lease.enabled && settings.lease.scope === "hand";
  const contacts = /* @__PURE__ */ new Map();
  const continuity = /* @__PURE__ */ new Map();
  const notices = /* @__PURE__ */ new Map();
  const schemeAnchor = options.rayLandmark ?? 8;
// A single delivered Pencil stroke may wait for a fresh Point. Motion
  // predicts association only. It never supplies the contact coordinates.
  function strokeCandidate(id,last,projection,t,allowCommit) {
    const c=contacts.get(id)?.cursor, r=c?.reading;
    if(!allowCommit || !finishOnLoss || usesFrameGrace || fingertips || !projection.liveGeometry ||
       t-last.t>Math.min(225,handLostMs*1.5) || t<=last.t ||
       !last.sideConfirmed || last.suspect || !last.strokeVelocity || last.lastLabel!==last.side ||
       !c?.armed || c.state!=="down" || !coordinator.isDown(id) || !c.inCrop || c.ignored || c.early ||
       !r?.raw.commit || r.raw.lift || r.raw.disarm || r.fist || r.stopInk ||
       !projection.heldStroke?.(c.pointerId))return false;
    return true;
  }
  function strokeMatch(last,next,projection,t,far){
    if(!next || next.handedness!==last.side || !projection.insideCrop(next.image[8],next.mirrored))return false;
    const r=handReader(settings)(next);
    if(!r.raw.commit || r.raw.lift || r.raw.disarm || r.fist || r.stopInk ||
       r.nativeOpen>=.5 || !r.facing)return false;
    const aspect=projection.aspect, a=last.hand,b=next.image;
    const bends=[5,9,13,17].map(k=>[fingerBend(a,k,aspect),fingerBend(b,k,aspect)]);
    // The outer finger group is redundant. Keep at least two angle
    // witnesses and require all three fingers to remain visibly curled.
    if(!bends.every(([x,y],i)=>i?Math.min(x,y)>=44:Math.max(x,y)<=42) ||
       Math.abs(bends[0][0]-bends[0][1])>25 ||
       bends.slice(1).filter(([x,y])=>Math.abs(x-y)<=55).length<2)return false;
    const p=palm(b),q=last.palm,ratio=p.size/q.size;
    if(!(ratio>=.75 && ratio<=1.33))return false;
    const dt=t-last.t,v=last.strokeVelocity,dx=p.x-q.x,dy=p.y-q.y;
    const size=Math.max(q.size,p.size),dist=Math.hypot(dx,dy);
    if(Math.hypot(b[8].x-a[8].x,(b[8].y-a[8].y)/aspect)>safety.maxContactCameraWidthsPerSecond*dt/1000 ||
       dist>2*size || ![0,5,8,9,13,17].every(k=>Math.hypot(b[k].x-a[k].x-dx,b[k].y-a[k].y-dy)<=.6*size))return false;
    // Use the track's last measured palm velocity, with no extrapolation
    // past 100 ms. Reject unexplained jumps and competing trajectories.
    const horizon=Math.min(dt,100);
    const residual=Math.hypot(dx-v.x*horizon,dy-v.y*horizon);
    return far ? residual<=safety.matchSlackHandSizes*size && residual<dist*.5 :
      dist<=size || residual<=size && dx*v.x+dy*v.y>0;
  }

  let nextPointerId = 1;
  function allocatePointerId() {
    if (nextPointerId > 2147483646) throw new RangeError("Touch pointer IDs exhausted");
    return nextPointerId++;
  }
  const deliver = (cursor2, event) => {
    // Loss or Stop during a pending lift must finish at the same ink
    // endpoint as an ordinary release. Keep the observed cursor independent.
    const end=(event.type==="pointerup"||event.type==="pointercancel")&&cursor2.liftAnchor;
    return {...event,...(end?{x:end.x,y:end.y}:{}),pointerId:cursor2.pointerId,pointerType:"touch"};
  };
  function resetSignal(contact) {
    contact.handStage?.reset();
    contact.refinery?.reset();
    contact.refined = void 0;
    contact.predictor?.reset();
  }
  function update(frame3, projection, allowCommit = true) {
    const t = frame3.t, mirrored = frame3.mirrored === true;
    const observed = /* @__PURE__ */ new Map();
    const invalid = /* @__PURE__ */ new Set();
    frame3.hands?.forEach((image, index) => {
      const label = frame3.jointFrame?.hands[index]?.handedness ?? frame3.handedness?.[index];
      const handedness = label === "Left" || label === "Right" ? label : null;
      const joints = frame3.jointFrame?.hands[index]?.joints;
      if (!joints || joints.length !== 26 || !Array.from(joints).every((joint, i) => joint?.index === i && [
        joint.position?.x,
        joint.position?.y,
        joint.position?.z,
        joint.orientation?.x,
        joint.orientation?.y,
        joint.orientation?.z,
        joint.orientation?.w,
        joint.radius,
        joint.image?.x,
        joint.image?.y
      ].every(Number.isFinite)) || !validHand(image)) {
        invalid.add(handedness);
        return;
      }
      observed.set(image, {
        image,
        world: frame3.worldLandmarks?.[index],
        gestures: frame3.gestures?.[index],
        handedness,
        t,
        mirrored,
        aspect: projection.aspect
      });
    });
    const hands = [...observed.keys()];
    const elapsed = clock ? Math.max(0, t - clock.t) : 0;
    const returnFrameMs = usesFrameGrace ? Math.min(elapsed, clock?.frameMs || elapsed) : void 0;
    const identityElapsed = clock?.hands && hands.length ? Math.min(elapsed, handLostMs) : elapsed;
    clock = { t, identityT: (clock?.identityT ?? t) + identityElapsed, hands: hands.length > 0, frameMs: elapsed };
    // Only widen a single-hand association that the standard distance gate
    // would reject despite a coherent, already measured trajectory.
    let sweepId;
    if(hands.length===1 && continuity.size===1 && !invalid.size){
      const [id,last]=continuity.entries().next().value;
      const p=palm(hands[0]),dt=t-last.t;
      const gate=safety.matchSlackHandSizes+safety.maxMatchHandSizesPerSecond*dt/1000;
      if(!last.absent && Math.hypot(p.x-last.palm.x,p.y-last.palm.y)>gate*Math.max(p.size,last.palm.size) &&
         strokeCandidate(id,last,projection,t,allowCommit) && strokeMatch(last,observed.get(hands[0]),projection,t,true))sweepId=id;
    }
    const tracked = identity.update({ t: clock.identityT, hands, labels: hands.map(h=>observed.get(h)?.handedness),sweepId }, returnFrameMs, allowMovingReturn);
    if(tracked.holdPair){
      // One observation is not enough to choose which physical hand crossed.
      // No events, no velocity carry, no new IDs. Wait only for the next
      // observation; normal loss/release rules still own a continuing absence.
      for(const c of contacts.values()){
        resetSignal(c);c.tip=c.rejectedTip=undefined;c.signalGap=true;
      }
      p5MotionCounts.ambiguousPairs=(p5MotionCounts.ambiguousPairs??0)+1;
      return {events:[],cursors:[],idleSeats:[]};
    }
    const events = [];
    const cursors2 = /* @__PURE__ */ new Map();
    const idleSeats = [];
    function terminal(id, cursor2, event) {
      events.push(deliver(cursor2, event));
      if (event.type === "pointerup") return;
      const cancelled2 = {
        pointerId: cursor2.pointerId,
        seat: cursor2.seat,
        point: { x: event.x, y: event.y },
        handedness: cursor2.handedness,
        state: "cancelled"
      };
      if(event.reason!=="fist-geometry")notices.set(id, { cursor: cancelled2, until: t + 420 });
    }
    function retire(id, reason, preserve = false, awaitReturn = false) {
      const contact = contacts.get(id);
      const edge = coordinator.cut(id, reason, preserve);
      if (contact && edge) terminal(id, contact.cursor, { ...contact.cursor.point, ...edge, t });
      if (!preserve && !awaitReturn && continuity.get(id)?.ready) idleSeats.push(contact?.cursor.seat ?? id + 1);
      if (contact) resetSignal(contact);
      contacts.delete(id);
    }
    const observedIds = new Set(tracked.hands.flatMap(({ id }) => laneKeys(id)));
    for (const [id, { cursor: cursor2 }] of contacts) {
      if (!observedIds.has(id) && (invalid.has(null) || cursor2.handedness === null && invalid.size || invalid.has(cursor2.handedness))) {
        retire(id, "invalid-joints");
        continuity.delete(id);
      }
    }
    for (const hand of tracked.freed) for (const id of laneKeys(hand)) {
      retire(id, "lost");
      continuity.delete(id);
    }
    const matched = new Map(tracked.hands.flatMap(({ id, hand }) => {
      const input = observed.get(hand), location = palm(hand);
      if (!fingertips) return [[id, { input: { ...input, id }, palm: location }]];
      return fingertips.map(name => {
        const key = a29LaneKey(id,name);
        return [key, { input: { ...input, id:key, physicalHand:id, fingertip:A29_TIPS[name] }, palm:location }];
      });
    }));
    for (const [id, last] of continuity) {
      const next = matched.get(id);
      const contact = contacts.get(id);
      const missedFrames = contact?.missedFrames ?? 0;
      if (!next && last.ready) last.readyUntil ??= last.t + settings.lease.occlusionGraceMs;
      if (usesFrameGrace && (!next || last.absent) && t - last.t >= frameGraceCeilingMs) {
        retire(id, "lost");
        continuity.delete(id);
        continue;
      }
      if (contact) {
        contact.missedFrames = next ? 0 : missedFrames + 1;
        // Balanced stock uses elapsed time for a held stroke. At 25 fps a
        // two-frame blink is still inside the configured loss interval.
        // Explicit frame-grace profiles and hand identity gates still apply.
        const timedStroke = finishOnLoss && !usesFrameGrace && coordinator.isDown(id);
        if (contact.missedFrames === lossFrame && !timedStroke) {
          if (coordinator.isDown(id)) {
            retire(id, "lost");
            continuity.delete(id);
            continue;
          }
          if (handLease) coordinator.cut(id, "lost", false);
        }
      }
      last.absent ||= !next;
      if (!usesFrameGrace && last.absent && t - last.t > handLostMs){
        const keep=elapsed>0 && elapsed<handLostMs && !invalid.size &&
          strokeCandidate(id,last,projection,t,allowCommit) &&
          (!next ? !hands.length : hands.length===1 && strokeMatch(last,next.input,projection,t,false));
        if(!keep)retire(id,"lost",!handLease,true);
      }
      else if (next && last.absent && handLease && usesFrameGrace && !coordinator.isDown(id)) {
        coordinator.cut(id, "lost", false);
      }
      if (!next) continue;
      const distance9 = Math.hypot(next.palm.x - last.palm.x, next.palm.y - last.palm.y);
      const size = Math.max(next.palm.size, last.palm.size, 1e-6);
      const elapsed2 = Math.max(0, t - last.t);
      const matchMs = matchElapsedMs(elapsed2, missedFrames, returnFrameMs);
      const gate = safety.matchSlackHandSizes + safety.maxMatchHandSizesPerSecond * matchMs / 1e3;
      const outsideGate = distance9 / size > gate;
      const followsMotion = outsideGate && allowMovingReturn && missedFrames === 1 && returnFrameMs !== void 0 && distance9 / size <= safety.matchSlackHandSizes + safety.maxMatchHandSizesPerSecond * elapsed2 / 1e3 && matchesMovingReturn(last.hand, next.input.image, last.velocity, elapsed2, returnFrameMs, safety.matchSlackHandSizes * size);
      const far = id!==sweepId && outsideGate && !followsMotion || !matchesHandReturn(last.hand, next.input.image, missedFrames, returnFrameMs, gate * size);
      const label = next.input.handedness;
      // Before pinning a side, reject an opposing hand only when both palms faced the camera.
      const oppositePalm = handLease && last.sideConfirmed && label && label !== last.side &&
        settings.palmConeDeg !== null &&
        facesCamera(last.hand, last.side, mirrored, settings.palmConeDeg, projection.aspect) &&
        facesCamera(next.input.image, label, mirrored, settings.palmConeDeg, projection.aspect);
      if (oppositePalm || last.absent && label && last.side && !last.sideConfirmed && label !== last.side || far && (last.absent || last.suspect)) {
        retire(id, "lost");
        continuity.delete(id);
      } else if (far) {
        last.suspect = true;
        matched.delete(id);
      }
    }
    const rawSideCounts=new Map();
    const countedHands = new Set();
    for(const row of matched.values()){
      const side=row.input.handedness, hand=row.input.physicalHand;
      if (fingertips && countedHands.has(hand)) continue;
      if (fingertips) countedHands.add(hand);
      if(side)rawSideCounts.set(side,(rawSideCounts.get(side)??0)+1);
    }
    const inputs = [...matched].map(([id, next]) => {
      const last = continuity.get(id);
      const label = next.input.handedness;
      if(last?.sideConfirmed && last.side)next.input.handedness=last.side;
      const dt = last ? t - last.t : 0;
      const velocity = allowMovingReturn && last && !last.absent && !last.suspect && dt > 0 ? { x: (next.palm.x - last.palm.x) / dt, y: (next.palm.y - last.palm.y) / dt } : void 0;
      continuity.set(id, {
        hand: next.input.image,
        palm: next.palm,
        t,
        absent: false,
        suspect: false,
        strokeVelocity: projection.liveGeometry && last && !last.absent && !last.suspect && dt>0 && dt<=handLostMs &&
          contacts.get(id)?.cursor.state==="down" && last.side===label ?
          {x:(next.palm.x-last.palm.x)/dt,y:(next.palm.y-last.palm.y)/dt}:undefined,
        lastLabel: label,
        pointerId: last?.pointerId ?? allocatePointerId(),
        ready: last?.ready ?? false,
        // Dwell is available on first use. An explicit disarm persists only
        // for this tracked identity, including short observation gaps.
        holdAck:last&&!last.suspect&&dt>=0&&dt<=150?last.holdAck:undefined,
        dwellOff: last?.dwellOff ?? false,
        readyUntil: last?.readyUntil,
        velocity,
        side: last?.sideConfirmed ? last.side : !last || label && label === last.lastLabel ? label : last.side,
        sideConfirmed: last?.sideConfirmed || !!(label && label===last?.lastLabel &&
          rawSideCounts.get(label)===1)
      });
      const identity=continuity.get(id);
      next.input.learnable=Boolean(label&&identity.sideConfirmed&&identity.side===label&&rawSideCounts.get(label)===1&&!last?.suspect&&!last?.absent);
      // Gate each observed fingertip before smoothing, forecasts or clamping.
      if (projection.checkCrop) {
        next.input.inCrop = projection.insideCrop(next.input.image[next.input.fingertip ?? schemeAnchor], mirrored);
      }
      return next.input;
    });
    const { decisions, cancelled } = coordinator.update(inputs, t, allowCommit);
    for (const [id, last] of continuity) {
      if (!decisions.has(id) && last.ready && !coordinator.isArmed(id) && t >= (last.readyUntil ?? t)) {
        idleSeats.push(id + 1);
        last.ready = false;
      }
    }
    for (const { id, image, gestures, handedness, physicalHand, fingertip, inCrop } of inputs) {
      const anchor = fingertip ?? schemeAnchor;
      const laneOptions = fingertip === undefined ? options : {...options,rayLandmark:anchor,anchorAim: hand => hand[anchor]};
      let contact = contacts.get(id);
      if (!contact) {
        contact = {
          motion: machine({ ...laneOptions, zone: projection.zone }),
          ...(fingertips && {laneOptions}),
          missedFrames: 0,
          cursor: {
            pointerId: continuity.get(id).pointerId,
            seat: (physicalHand ?? id) + 1,
            ...(fingertips && { physicalHand, fingertip }),
            point: { x: 0.5, y: 0.5 },
            state: "open",
            handedness: null
          }
        };
        contacts.set(id, contact);
      }
      contact.motion.setZone?.(projection.zone);
      const decision = decisions.get(id);
      if (p5Mode !== "legacy" && decision.edge) {
        contact.tip = contact.rejectedTip = undefined;
      }
      if(p6Active&&decision.edge&&decision.reading?.p6Edge===decision.edge.type){
        if(decision.edge.type==="pointerdown")p5MotionCounts.earlyDown++;
        if(decision.edge.type==="pointerup")p5MotionCounts.earlyUp++;
      }
      let hand = image;
      let tip = image[anchor];
      const tooFast = ({ point: point4, t: before }) => Math.hypot(tip.x - point4.x, (tip.y - point4.y) / projection.aspect) > safety.maxContactCameraWidthsPerSecond * Math.max(1, t - before) / 1e3;
      if (contact.cursor.state === "down" && contact.tip && tooFast(contact.tip) && (!contact.rejectedTip || tooFast(contact.rejectedTip))) {
        contact.rejectedTip = { point: tip, t };
        tip = contact.tip.point;
      } else {
        contact.tip = { point: tip, t };
        contact.rejectedTip = void 0;
      }
      if (tip !== image[anchor]) {
        hand = [...image];
        hand[anchor] = tip;
      }
      if (filter && createPredictor && p5Mode !== "legacy") {
        contact.handStage ??= p6Active
          ? makeWholeHandStage(createRefinery,createPredictor,anchor,settings.curl.early.maxGapMs)
          : createRapierHandStage(createRefinery,createPredictor,anchor,p5Mode);
        contact.signalGap=false;
        const stable=!!(decision.down && !decision.early && decision.reading?.raw.commit &&
          !decision.reading.raw.lift && !decision.reading.raw.disarm && !contact.rejectedTip && allowCommit);
        hand=contact.handStage.update(frame3,hand,decision.edge?.type,decision.down,stable);
      } else if (filter) {
        const signalId = frame3.signalId ?? frame3.signalT ?? t;
        if (contact.refined?.signalId !== signalId) {
          contact.refinery ??= createRefinery();
          const refined = contact.refinery.update({ t: frame3.signalT ?? t, hands: [hand] }).hands[0];
          contact.refined = { signalId, hand: refined };
        }
        hand = contact.refined.hand;
        if (createPredictor) {
          contact.predictor ??= createPredictor();
          const predicted = contact.predictor.update({ ...frame3, hands: [[hand[anchor]]] }).hands?.[0]?.[0];
          if (predicted) {
            hand = [...hand];
            hand[anchor] = predicted;
          }
        }
      }
      const raw = projection.liveGeometry ? projection.displayJoint(image[anchor],mirrored)
        : filter ? void 0 : projection.sourcePoint(tip, mirrored);
      const input = { ...frame3, hands: [hand], handedness: [handedness], [roleDecision]: { ...decision, point: raw } };
      const state = contact.motion.update(input);
      // An abrupt measured opening must not drag a remote line from the
      // last Point while the normal lift confirmation is pending.
      const seen=decision.reading;
      if(contact.cursor.state!=="down" || seen?.raw.commit)contact.liftAnchor=undefined;
      else if(!contact.liftAnchor && seen?.nativeOpen>=.55 &&
        Math.hypot(state.point.x-contact.cursor.point.x,state.point.y-contact.cursor.point.y)>palm(image).size &&
        projection.heldStroke?.(contact.cursor.pointerId)){
        // An opening can precede the full lift gate by one observation.
        // Apply the existing open-angle boundary to the index and a majority
        // of the other fingers. A continuing measured Point always wins above.
        const extended=k=>fingerBend(image,k,projection.aspect)<=39;
        if(seen.raw.lift || seen.raw.arm ||
           (!seen.fist && !seen.raw.disarm && extended(5) && [9,13,17].filter(extended).length>=2))
          contact.liftAnchor=contact.cursor.point;
      }
      for (const sample of state.events) {
        if(contact.liftAnchor && sample.type==="pointermove")continue;
        const event=contact.liftAnchor?{...sample,x:contact.liftAnchor.x,y:contact.liftAnchor.y}:sample;
        if (event.type === "pointerdown") notices.delete(id);
        if (event.type === "pointercancel") terminal(id, contact.cursor, event);
        else events.push(deliver(contact.cursor, event));
      }
      const gesture = gestures?.reduce((best, next) => !best || next.score > best.score ? next : best, void 0);
      const { pointerId, seat } = contact.cursor;
      const last = continuity.get(id);
      const readyCue = decision.armedByGesture && !last.ready;
      if(decision.disarmedByGesture||decision.armedByGesture)
        last.holdAck={action:state.armed?"on":"off",until:t+400};
      else if(decision.holdTimer||decision.ignored||inCrop===false||state.pressed||
           t>=last.holdAck?.until||(last.holdAck&&state.armed!==(last.holdAck.action==="on")))last.holdAck=undefined;
      const holdTimer=decision.holdTimer??(last.holdAck?
        {action:last.holdAck.action,progress:1,confirmed:true}:undefined);
      if (decision.disarmedByGesture) last.dwellOff = true;
      else if (decision.armedByGesture && state.armed) last.dwellOff = false;
      if (state.armed) {
        last.ready = true;
        last.readyUntil = void 0;
      } else if (decision.disarmedByGesture || last.ready && t >= (last.readyUntil ?? t)) {
        idleSeats.push(seat);
        last.ready = false;
        last.readyUntil = void 0;
      }
      contact.cursor = {
        pointerId,
        seat,
        ...(fingertips && { physicalHand, fingertip }),
        point: state.point,
        liftAnchor: state.pressed ? contact.liftAnchor : undefined,
        state: state.pressed ? "down" : "open",
        handedness,
        sideConfirmed: last.sideConfirmed,
        inCrop,
        hand: image,
        motionHand:p6Active&&hand!==image?hand:undefined,
        activeBracket:!projection.liveGeometry&&p6Active&&decision.down&&!decision.early&&decision.reading?.raw.commit&&
           !decision.reading.raw.lift&&!decision.reading.raw.disarm&&!contact.rejectedTip&&allowCommit
           ?contact.handStage:undefined,
        armed: state.armed,
        gesture,
        reading: decision.reading,
        ignored: decision.ignored,
        holdTimer,armProgress: decision.armProgress,
        disarmHolding: decision.disarmHolding,
        disarmProgress: decision.disarmProgress,
        disarmedByGesture: decision.disarmedByGesture,
        armedByGesture: decision.armedByGesture,
        readyCue,
        dwellOff: last.dwellOff,
        early: decision.early
      };
      cursors2.set(id, contact.cursor);
    }
    for (const [id, contact] of contacts) if (!cursors2.has(id)) {
      if (contact.handStage && !contact.signalGap) {
        contact.handStage.reset(); contact.tip=undefined; contact.signalGap=true;
      }
      contact.rejectedTip = void 0;
      const edge = cancelled(id);
      if (edge) {
        terminal(id, contact.cursor, { ...contact.cursor.point, ...edge, t });
        contact.cursor = { ...contact.cursor, state: "open" };
        resetSignal(contact);
        contact.motion = machine({ ...(contact.laneOptions ?? options), zone: projection.zone });
      } else if (coordinator.isDown(id)) {
        const { hand: _hand, motionHand:_render,activeBracket:_segment, reading: _reading, gesture: _gesture, ...last } = contact.cursor;
        cursors2.set(id, {
          ...last,
          holdTimer:undefined,armProgress: 0,
          disarmHolding: false,
          disarmProgress: 0,
          disarmedByGesture: false,
          armedByGesture: false,
          readyCue: false,
          early: void 0
        });
      }
    }
    for (const [id, notice2] of notices) {
      if (t > notice2.until) notices.delete(id);
      else {
        const cursor2 = cursors2.get(id);
        cursors2.set(id, cursor2 ? { ...cursor2, state: "cancelled" } : notice2.cursor);
      }
    }
    return { events, cursors: [...cursors2.values()], idleSeats };
  }
  function cancel2(reason) {
    const events = [];
    // A tracking stall ends the lease too. A returning held point cannot
    // begin a new stock stroke until this hand has armed again.
    if (finishOnLoss && reason === "stall") reason = "lost";
    for (const [id, contact] of contacts) {
      const edge = coordinator.cut(id, reason, reason === "stall");
      if (edge) events.push(deliver(contact.cursor, { ...contact.cursor.point, ...edge }));
      resetSignal(contact);
      if (reason !== "stall") contacts.delete(id);
      else {
        contact.cursor = { ...contact.cursor, state: "open" };
        contact.motion = machine(contact.laneOptions ?? options);
      }
    }
    notices.clear();
    if (reason !== "stall") {
      coordinator.reset();
      identity = identify();
      clock = void 0;
      continuity.clear();
    }
    return events;
  }
  function expireEarly(t) {
    const events = [];
    for (const [id, edge] of coordinator.expireEarly(t)) {
      const contact = contacts.get(id);
      if (!contact) continue;
      const { cursor: cursor2 } = contact;
      events.push(deliver(cursor2, { ...cursor2.point, ...edge, t }));
      if (p5Mode !== "legacy") {
        resetSignal(contact);
        contact.tip = contact.rejectedTip = undefined;
      }
      contact.cursor = { ...cursor2, state: "open", early: void 0 };
      notices.set(id, { cursor: { ...contact.cursor, state: "cancelled" }, until: t + 420 });
    }
    return events;
  }
  return {
    update,
    cancel: cancel2,
    earlyDeadline: coordinator.earlyDeadline,
    expireEarly,
    disposeRange:coordinator.disposeRange, resetCalibration: coordinator.resetCalibration,
    leaseRemaining: coordinator.remaining,
    alwaysArmed: !settings.lease.enabled
  };
}


var palm2 = [0, 5, 9, 13, 17];
var reflectionJoints = [1, 2, 5, 9, 13, 17];
var distance8 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var dot4 = (a, b) => a.x * b.x + a.y * b.y;
var unit2 = ({ x, y }) => {
  const length2 = Math.hypot(x, y);
  return length2 ? { x: x / length2, y: y / length2 } : void 0;
};
function palmDirection(hand) {
  return unit2({ x: hand[17].x - hand[5].x, y: hand[17].y - hand[5].y });
}
function describe(hand) {
  const centre = palm2.reduce((sum, id) => ({
    x: sum.x + hand[id].x / palm2.length,
    y: sum.y + hand[id].y / palm2.length
  }), { x: 0, y: 0 });
  const forward = unit2({ x: centre.x - hand[0].x, y: centre.y - hand[0].y });
  return { hand, centre, size: Math.max(distance8(hand[0], hand[5]), 1e-6), direction: palmDirection(hand), forward };
}
function palmJoint({ hand, size }, axis2, index) {
  const wrist = hand[0], joint = hand[index];
  const offset = { x: joint.x - wrist.x, y: joint.y - wrist.y };
  return {
    along: dot4(offset, axis2) / size,
    across: (offset.y * axis2.x - offset.x * axis2.y) / size,
    depth: ((joint.z ?? 0) - (wrist.z ?? 0)) / size
  };
}
function reversedPalm(a, b, minimumCosine) {
  const axisA = a.forward, axisB = b.forward;
  if (!a.direction || !b.direction || !axisA || !axisB || dot4(a.direction, b.direction) > minimumCosine || dot4(axisA, axisB) < -minimumCosine) return false;
  const jointSlack = Math.sqrt(2 + 2 * minimumCosine);
  return reflectionJoints.every((index) => {
    const u = palmJoint(a, axisA, index), v = palmJoint(b, axisB, index);
    return Math.hypot(u.along - v.along, u.across + v.across, u.depth - v.depth) <= jointSlack;
  });
}
function createTouchIdentity(limit, unseenMs, safety) {
  const minPalmReversalDeg = safety.minPalmReversalDeg ?? 165;
  if (!Number.isFinite(minPalmReversalDeg) || minPalmReversalDeg < 90 || minPalmReversalDeg > 180) {
    throw new Error("safety.minPalmReversalDeg must be between 90 and 180 degrees");
  }
  const minimumCosine = Math.cos(minPalmReversalDeg * Math.PI / 180);
  const tracks = /* @__PURE__ */ new Map();
  const slots = Array.from({ length: limit }, (_, i) => i);
  let frame3 = 0;
  return {
    update({ t = 0, hands = [], labels = [], sweepId } = {}, returnFrameMs, allowMovingReturn = false) {
      const previousFrame = frame3++;
      const freed = [];
      for (const [id, track] of tracks) {
        if (t - track.seen <= unseenMs) continue;
        tracks.delete(id);
        freed.push(id);
      }
      const labelsByHand = new Map(hands.map((h,i)=>[h,labels[i]]));
      const detections = (hands ?? []).filter(validHand).slice(0, limit).map(h=>({...describe(h), label:labelsByHand.get(h)}));
      const trustedSide = s => (s==="Left" || s==="Right") && detections.filter(d=>d.label===s).length===1;
      const sideUnique = s => trustedSide(s) && [...tracks.values()].filter(t=>t.label===s).length===1;
      // Only use a label when the previous velocity prediction has expired. Favor
      // independent palm-orientation continuity over conflicting classification.
      const stalePair = tracks.size===2 && detections.length===2 &&
        [...tracks.values()].every(t0=>t-t0.seen>100 && t0.frame===previousFrame);
      const chirality = a => a.direction&&a.forward ? Math.sign(a.forward.x*a.direction.y-a.forward.y*a.direction.x) : 0;
      const polarity = (a,b) => chirality(a)*chirality(b);
      const distinctOrientation = stalePair && polarity(...detections)<0 && polarity(...tracks.values())<0 &&
        detections.every(d=>[...tracks.values()].filter(t0=>polarity(d,t0)>0).length===1) &&
        [...tracks.values()].every(t0=>detections.filter(d=>polarity(d,t0)>0).length===1);
      const dropping = [...tracks.values()].filter((track) => track.frame === previousFrame).length > detections.length;
      const choices2 = detections.flatMap((detection, index) => [...tracks].flatMap(([id, track]) => {
        const size = Math.max(detection.size, track.size);
        const dt = Math.max(0, t - track.seen);
        const missedFrames = previousFrame - track.frame;
        const matchMs = matchElapsedMs(dt, missedFrames, returnFrameMs);
        const gate = safety.matchSlackHandSizes + safety.maxMatchHandSizesPerSecond * matchMs / 1e3;
        const displacement = distance8(detection.centre, track.centre);
        if (id!==sweepId && displacement > gate * size && !(allowMovingReturn && missedFrames === 1 && returnFrameMs !== void 0 && displacement <= (safety.matchSlackHandSizes + safety.maxMatchHandSizesPerSecond * dt / 1e3) * size && matchesMovingReturn(
          track.hand,
          detection.hand,
          track.consecutive ? track.velocity : void 0,
          dt,
          returnFrameMs,
          safety.matchSlackHandSizes * size
        ))) return [];
        if (!matchesHandReturn(track.hand, detection.hand, missedFrames, returnFrameMs, gate * size)) return [];
        const predicted = track.velocity && dt <= 100 ? { x: track.centre.x + track.velocity.x * dt, y: track.centre.y + track.velocity.y * dt } : track.centre;
        const appearance = dropping && track.frame === previousFrame && detection.direction && track.direction ? gate * distance8(detection.direction, track.direction) / 2 : 0;
        return [{
          id,
          index,
          sameSide: stalePair && (distinctOrientation ? polarity(track,detection)>0 :
            sideUnique(detection.label) && track.confirmedLabel===detection.label && track.label===detection.label),
          frame: track.frame,
          cost: distance8(detection.centre, predicted) / size + appearance,
          reversed: reversedPalm(track, detection, minimumCosine)
        }];
      })).sort((a, b) => Number(b.sameSide)-Number(a.sameSide) || b.frame - a.frame || a.cost - b.cost);
      // A physical crossing and a symmetric bounce can present *identical*
      // observations when a reflected palm has lost its label. Do not guess.
      // Suspend that ambiguous sample once; only a distinct, speed-admissible,
      // unambiguous return resolves continuity. No partial or cloned pair.
      if(tracks.size===2&&detections.length===2){
        const pair=[...tracks.entries()];
        const sign = h => h.direction&&h.forward?
          Math.sign(h.forward.x*h.direction.y-h.forward.y*h.direction.x):0;
        const priorAgreement = sign(pair[0][1])*sign(pair[1][1]);
        const agreement=sign(detections[0])*sign(detections[1]);
        const priorHold=pair.every(([,v])=>v.deferred || v.recoverSide);
        const samePose=detections[0].hand.every((p,i)=>{
          const q=detections[1].hand[i],a=detections[0].hand[0],b=detections[1].hand[0];
          return Math.max(Math.abs((p.x-a.x)-(q.x-b.x)),Math.abs((p.y-a.y)-(q.y-b.y)),
            Math.abs(((p.z??0)-(a.z??0))-((q.z??0)-(b.z??0))))<=Number.EPSILON*8;
        });
        const samePlace=distance8(detections[0].hand[0],detections[1].hand[0])<=Number.EPSILON*8;
        const retirePair=()=>{
          for(const [id]of pair){tracks.delete(id);freed.push(id);}
          return {freed:freed.sort(),hands:[]};
        };
        if(samePose&&samePlace)return retirePair();
        if(priorHold){
          const options=choices2.filter(c=>(tracks.get(c.id).recoverSide||sign(tracks.get(c.id)))===sign(detections[c.index]));
          if(agreement!==-1||options.length!==2||options[0].index===options[1].index||
            options[0].id===options[1].id)return retirePair();
          choices2.splice(0,choices2.length,...options.map(c=>({...c,reversed:false})));
        } else if(priorAgreement===-1 && agreement===1 && pair.every(([,s])=>s.frame===previousFrame)){
          const candidates=pair.map(([id,track])=>{
            const dt=t-track.seen,w=track.hand[0],v=track.wristVelocity;
            if(!(dt>0&&dt<=unseenMs&&track.consecutive&&v&&(v.x||v.y)))return null;
            const expected={x:w.x+dt*v.x,y:w.y+dt*v.y};
            const edges=choices2.filter(e=>e.id===id).map(e=>{
              const d=detections[e.index], wrist=d.hand[0], size=Math.max(track.size,d.size);
              return {e,gap:distance8(wrist,expected)/size,travel:distance8(wrist,w)/size};
            }).sort((a,b)=>a.gap-b.gap);
            if(!edges.length || !(edges[0].gap<=safety.matchSlackHandSizes) ||
              edges[0].travel>safety.matchSlackHandSizes+safety.maxMatchHandSizesPerSecond*dt/1e3 ||
              edges[1] && !(edges[0].gap<edges[1].gap))return null;
            return edges[0];
          });
          const unorderedSame = detections.every(d=>pair.some(([,a])=>
            distance8(d.hand[0],a.hand[0])<=Number.EPSILON*8));
          if((samePose&&unorderedSame)||!candidates.every(Boolean)||
             candidates[0].e.index===candidates[1].e.index||
             candidates.some(c=>c.e.reversed&&c.gap>=c.travel)||
             candidates.every(c=>c.e.reversed)){
            for(const [,v]of pair)v.deferred=true;
            return {freed:freed.sort(),hands:[],holdPair:true};
          }
          for(const {e} of candidates)detections[e.index].recoverSide=sign(tracks.get(e.id));
          choices2.splice(0,choices2.length,...candidates.map(({e})=>({...e,reversed:false})));
        }
      }

      const assigned = /* @__PURE__ */ new Map(), used = /* @__PURE__ */ new Set();
      for (const { id, index, reversed } of choices2) {
        if (reversed || assigned.has(id) || used.has(index)) continue;
        const detection = detections[index], track = tracks.get(id);
        const dt = Math.max(1, t - track.seen);
        tracks.set(id, { ...detection,
          wristVelocity:{x:(detection.hand[0].x-track.hand[0].x)/dt,y:(detection.hand[0].y-track.hand[0].y)/dt}, confirmedLabel: trustedSide(detection.label) && detection.label===track.label ? detection.label : undefined, seen: t, frame: frame3, consecutive: track.frame === previousFrame && t > track.seen, velocity: {
          x: (detection.centre.x - track.centre.x) / dt,
          y: (detection.centre.y - track.centre.y) / dt
        } });
        assigned.set(id, detection.hand);
        used.add(index);
      }
      for (const [index, detection] of detections.entries()) {
        if (used.has(index)) continue;
        const displaced = choices2.find((choice) => choice.index === index && choice.reversed && !assigned.has(choice.id));
        if (displaced) freed.push(displaced.id);
        let id = displaced?.id ?? slots.find((slot) => !tracks.has(slot));
        if (id === void 0) {
          const oldest = [...tracks].filter(([, track]) => track.frame !== frame3).sort(([, a], [, b]) => a.seen - b.seen || a.frame - b.frame)[0];
          if (oldest) {
            [id] = oldest;
            freed.push(id);
          }
        }
        if (id === void 0) break;
        tracks.set(id, { ...detection, seen: t, frame: frame3 });
        assigned.set(id, detection.hand);
      }
      return { freed: freed.sort(), hands: [...assigned].sort(([a], [b]) => a - b).map(([id, hand]) => ({ id, hand })) };
    }
  };
}


function createTouchMapping({ visibleZone: visibleZone2, overscanZone: overscanZone2, mapPoint: mapPoint2 }) {
  return (viewport2, image, overscan) => {
    const width = Math.max(1, viewport2.width - 1), height = Math.max(1, viewport2.height - 1);
    const crop = visibleZone2({ width, height }, image) ?? { x: 0, y: 0, w: 1, h: 1 };
    const zone = overscanZone2({ ...crop }, overscan);
    const w = Math.max(0.05, zone.w), h = Math.max(0.05, zone.h);
    zone.x -= (w - zone.w) / 2;
    zone.y -= (h - zone.h) / 2;
    zone.w = w;
    zone.h = h;
    const pixel = (point4) => ({ x: point4.x * width, y: point4.y * height });
    const pictureWidth = width / zone.w, pictureHeight = height / zone.h;
    return {
      zone,
      pixel,
      aspect: image.width / image.height,
      sourcePoint: (point4, mirrored) => mapPoint2(point4, zone, mirrored),
      // The physical crop is wider than the active zone. Keep its overscan
      // margins reachable, but never infer visibility from clamped output.
      insideCrop(point, mirrored) {
        const p = unclampedScreenPoint(point, crop, mirrored);
        return p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;
      },
      // Display geometry can extend outside the viewport; never use this for touch.
      displayJoint: (point4, mirrored) => unclampedScreenPoint(point4, zone, mirrored),
      picture: { left: -zone.x * pictureWidth, top: -zone.y * pictureHeight, width: pictureWidth, height: pictureHeight }
    };
  };
}
function touchPreview(size) {
  const scale = Math.min(240, size.width * 0.26) / size.width;
  return { scale, width: size.width * scale, height: size.height * scale, inset: 12 };
}
function projectJoints(hand, mirrored, mapping) {
  return hand.joints.map((joint) => ({
    name: joint.name,
    origin: joint.origin,
    ...mapping.displayJoint(joint.image, mirrored),
    z: (joint.image.z??0)-(hand.joints[1]?.image?.z??0)
  }));
}


var touchMapping = createTouchMapping({ mapPoint, visibleZone, overscanZone });
function anatomicalHand(label, inferenceMirrored) {
  if (label !== "Left" && label !== "Right") return null;
  return inferenceMirrored ? label === "Left" ? "Right" : "Left" : label;
}


function createTouchSteady(settings, tapSlopPx) {
  const held = /* @__PURE__ */ new Map();
  for (const value of [settings.radiusPx, settings.liftRewindMs, tapSlopPx]) {
    if (!Number.isFinite(value) || value < 0) throw new Error("Touch steadying values must be finite and nonnegative");
  }
  const { radiusPx, liftRewindMs, finishInterruptedStroke } = settings;
  function apply3(events, cursors2, pixel, system = false) {
    const output = [];
    for (const event of events) {
      const id = event.pointerId ?? 1;
      if (event.type === "pointerdown") {
        held.set(id, { start: event, last: event, excursion: 0, openingUntil: -Infinity });
        output.push(event);
        continue;
      }
      const contact = held.get(id);
      if (!contact) continue;
      if (event.type === "pointerup" || event.type === "pointercancel") {
        held.delete(id);
        const interrupted = event.reason === "lost" || event.reason === "fist-geometry" || event.reason === "fist" || event.reason === "four-curled" || event.reason === "stall" || event.reason === "hand-replaced";
        const lift = event.type === "pointercancel" && !system && finishInterruptedStroke && interrupted && contact.excursion > 0 && contact.excursion >= tapSlopPx;
        const point4 = event.type === "pointercancel" || liftRewindMs > 0 || !contact.excursion ? contact.last : event;
        output.push({ ...event, x: point4.x, y: point4.y, type: lift ? "pointerup" : event.type });
        continue;
      }
      if (event.type !== "pointermove") continue;
      const reading = cursors2.find((cursor2) => cursor2.pointerId === id)?.reading;
      const time = event.t ?? 0;
      if (reading && liftRewindMs > 0) {
        const opening = reading.raw.lift || !reading.raw.commit && (reading.curlSignal?.outer.recentRate ?? 0) < -0.18;
        if (opening) contact.openingUntil = time + liftRewindMs;
        else if (reading.raw.commit) contact.openingUntil = -Infinity;
        if (reading.raw.disarm || time <= contact.openingUntil) continue;
      }
      const from = pixel(contact.start), to = pixel(event);
      const distance9 = Math.hypot(to.x - from.x, to.y - from.y);
      if (!contact.excursion && distance9 <= radiusPx) continue;
      contact.last = event;
      contact.excursion = Math.max(contact.excursion, distance9);
      output.push(event);
    }
    return output;
  }
  return { apply: apply3 };
}


init_mediapipe_to_openxr();
function selectScheme(bindings2, name) {
  return name && Object.hasOwn(bindings2.schemes, name) ? name : bindings2.active;
}
function selectTouchTiming(bindings2, name) {
  const { presets: presets2, default: fallback } = bindings2.touchTiming;
  const key = name?.trim().toLowerCase();
  return Object.keys(presets2).find((id) => id === key || presets2[id].label.toLowerCase() === key) ?? fallback;
}
function touchTimingScheme(bindings2, id, timing) {
  const selected = bindings2.schemes[id];
  if (id !== bindings2.touchTiming.scheme) return selected;
  const { arm, disarm, maxMatchHandSizesPerSecond, handLostGraceFrames } = bindings2.touchTiming.presets[selectTouchTiming(bindings2, timing)];
  return {
    ...selected,
    maxMatchHandSizesPerSecond,
    interaction: { ...selected.interaction, timing: { arm, disarm } },
    ...handLostGraceFrames === void 0 ? {} : { handLostGraceFrames }
  };
}
function touchPredictionOptions(bindings2, timing, leadMs) {
  const { maxLead, brakeGain } = bindings2.touchTiming.presets[selectTouchTiming(bindings2, timing)];
  return { horizonMs: leadMs, maxLead, brakeGain };
}
function loadRoleOptions(scheme2) {
  const preset = resolvePreset({ presets: { touch: {
    interaction: scheme2.interaction,
    anchor: { type: "landmark", landmark: scheme2.cursor },
    input: { mode: "touch" }
  } } }, "touch");
  return toEngineOptions(preset);
}
var describeRoles = (scheme2) => roleSettings(loadRoleOptions(scheme2));
const STOCK_HAND_CAPACITY = 4;
function trackerHands(scheme2) {
  const count = scheme2.trackerHands ?? 2;
  if (!Number.isInteger(count) || count < 1 || count > STOCK_HAND_CAPACITY) throw new Error("trackerHands must be an integer from 1 to 4");
  return count;
}
// A24 job 1. Forecast used by the cursor renderer, never by recognition, hit-testing or delivery.
// Origins are display-only, outside all cursor and interaction records.
const displayOrigins = new WeakMap();
const cursorHorizonMs = 25, cursorCapPx = 18;
function createVisualCursorLead(makeFilter, makePredictor, gapMs) {
  let previous, direction, good = 0, model, filter, latest;
  function reset() {
    model?.reset(); filter?.reset();
    previous = direction = latest = undefined;
    good = 0;
  }
  return {
    reset,
    sample(t, raw, size) {
      if (![t,raw?.x,raw?.y,size.x,size.y].every(Number.isFinite)) { reset(); return; }
      if (previous?.t === t) return latest;
      const dt = previous ? t-previous.t : 0;
      const dx = previous ? (raw.x-previous.x)*size.x : 0;
      const dy = previous ? (raw.y-previous.y)*size.y : 0;
      const span = Math.hypot(dx,dy), speed = dt > 0 ? span/dt : 0;
      const unit = span > 0 ? {x:dx/span,y:dy/span} : null;
      const continuous = dt > 0 && dt <= gapMs && span >= 1 && speed <= 3 &&
        (!direction || unit.x*direction.x + unit.y*direction.y >= .76);
      if (!continuous) reset();
      previous = {t,x:raw.x,y:raw.y};
      direction = continuous ? unit : undefined;
      if (!continuous) return;
      filter ??= makeFilter();
      model ??= makePredictor();
      const smooth = filter.update({t,hands:[[raw]]}).hands?.[0]?.[0];
      if (!smooth) { reset(); return; }
      const forecast = model.update({t,hands:[[smooth]]}).hands?.[0]?.[0];
      latest = undefined;
      if (++good < 2 || !forecast) return;
      // Read only the Rapier/DESP displacement, excluding the smoothed origin's lag.
      const delta = forecast.visualForecastDelta;
      const forward = delta ? delta.x*size.x*unit.x + delta.y*size.y*unit.y : 0;
      const lead = Math.min(cursorCapPx,speed*cursorHorizonMs,forward);
      if (!(lead > 0)) return;
      const clamp = v => Math.min(1,Math.max(0,v));
      latest = {x:clamp(raw.x + unit.x*lead/size.x),y:clamp(raw.y + unit.y*lead/size.y)};
      return latest;
    }
  };
}
// Resolved profile wins over the raw query (including settings loaded from a preset).
function a25InputModes(config, query, createPredictor) {
  const setting = query.getAll("gestureA24");
  return {
    a25GesturePreview: config.inputProfile === "stock" && setting.length === 1 && setting[0] === "on",
    makeVisualCursorPredictor: config.inputProfile === "stock" && query.get("cursorLead") !== "off"
      ? () => createPredictor(cursorHorizonMs,true) : undefined
  };
}
function createTouchPipeline({
  scheme: scheme2,
  safety,
  createPredictor,
  leadMs,
  filter,
  maxSpeed = Infinity,
  makeVisualCursorPredictor,
  a25GesturePreview = false,
  steady = safety.touchSteady,
  nativePair = false,
  finishOnLoss = false,
  cursorFingertips,
  convertJoints = convertJointFrame
}) {
  const selectedTips = a29SelectedTips(cursorFingertips);
  const fingertips = selectedTips.length === 1 && selectedTips[0] === "index" ? undefined : selectedTips;
  const baseOptions = loadRoleOptions(scheme2);
  const options = a25GesturePreview && !fingertips ? {...baseOptions,gestureRoles:{...roleSettings(baseOptions),a25GesturePreview:true}} : baseOptions;
  const limit = trackerHands(scheme2);
  const lease = roleSettings(options).lease;
  const touchSteady = steady && createTouchSteady(steady, safety.tapSlopPx);
  const lastAdmitted=new Map();
  const a17Enabled=new URLSearchParams().get("handModel")==="bounded";
  const rigs=new Map();
  const cursorForecasts = new Map();
  const clearCursorForecasts = () => {
    for (const model of cursorForecasts.values()) model.reset();
    cursorForecasts.clear();
  };
  const freeRig=(key,rig)=>{rig.model.dispose();rigs.delete(key);};
  const { handLostGraceFrames } = scheme2;
  if (handLostGraceFrames !== void 0 && (!Number.isSafeInteger(handLostGraceFrames) || handLostGraceFrames < 0)) {
    throw new Error("handLostGraceFrames must be a nonnegative integer");
  }
  const { handLostMs, handLostFrames } = safety;
  const unseenMs = Math.max(handLostMs, lease.enabled && lease.scope === "hand" ? lease.occlusionGraceMs : 0);
  const limits = {
    matchSlackHandSizes: safety.matchSlackHandSizes ?? contactSafety.matchSlackHandSizes,
    maxMatchHandSizesPerSecond: scheme2.maxMatchHandSizesPerSecond ?? safety.maxMatchHandSizesPerSecond ?? contactSafety.maxMatchHandSizesPerSecond,
    maxContactCameraWidthsPerSecond: safety.maxContactCameraWidthsPerSecond ?? contactSafety.maxContactCameraWidthsPerSecond
  };
  for (const [key, limit2] of Object.entries(limits))
    if (!Number.isFinite(limit2) || limit2 < 0) throw new Error(`safety.${key} must be finite and nonnegative`);
  if (handLostFrames !== void 0 && (!Number.isInteger(handLostFrames) || handLostFrames < 1)) {
    throw new Error("safety.handLostFrames must be a positive integer");
  }
  const contacts = createRoleContacts({
    options: {
      ...options,
      maxSpeed: Math.min(maxSpeed, limits.maxContactCameraWidthsPerSecond),
      predictionMs: 0,
      coastMs: 0,
      // Keep core mapping and speed limits. The contact's landmark refinery owns smoothing.
      rejectTeleports: false,
      dedupe: 0,
      filter: { createFilter: () => ({ filter: (point4) => point4, reset() {
      } }) }
    },
    machine: createGestureMachine,
    handLostMs,
    handLostFrames,
    handLostGraceFrames,
    finishOnLoss,
    createRefinery: () => one_euro_default2.create({ minCutoff: 1.5, beta: 16 }),
    identify: () => createTouchIdentity(limit, unseenMs, { ...limits, minPalmReversalDeg: safety.minPalmReversalDeg }),
    // A zero-horizon Rapier stage still runs DESP. Omit the entire stage for an exact bypass.
    safety: limits,
    createPredictor: leadMs === 0 ? void 0 : createPredictor,
    filter,
    fingertips
  });
  return {
    ...contacts,
    cancel(reason) {
      clearCursorForecasts();
      for(const [key,rig] of rigs)freeRig(key,rig);
      const events = contacts.cancel(reason);
      return touchSteady?.apply(events, [], (p) => p, reason !== "stall") ?? events;
    },
    expireEarly(t) {
      const events = contacts.expireEarly(t);
      return touchSteady?.apply(events, [], (p) => p, true) ?? events;
    },
    update(frame3, mapping, allowCommit = true) {
      if (scheme2.interaction.arm === "open" && scheme2.interaction.commit === "point" &&
          scheme2.interaction.lift === "open" && lease.scope === "hand" && frame3.hands?.length) {
        const handedness = frame3.hands.map((hand, i) =>
          geometricPalmSide(hand, frame3.mirrored === true, mapping.aspect) ?? frame3.handedness?.[i] ?? null);
        frame3 = { ...frame3, handedness };
      }
      const jointFrame = convertJoints(frame3, mapping.aspect);
      const missing = { x: NaN, y: NaN, z: NaN };
      const hands = jointFrame.hands.map((hand) => JOINT_ANCHORS.map((index) => hand?.joints?.find((j) => j?.index === index)?.image ?? missing));
      const worldLandmarks = jointFrame.hands.map((hand) => hand?.joints?.some((j) => j?.world) ? JOINT_ANCHORS.map((index) => hand.joints.find((j) => j?.index === index)?.world ?? missing) : void 0);
      const { events, cursors: cursors2, idleSeats } = contacts.update({ ...frame3, jointFrame, hands, worldLandmarks }, mapping, allowCommit);
      const stable = mapping.liveGeometry?events:touchSteady?.apply(events,cursors2,mapping.pixel)??events;
      // Preserve each measured contact. Only generate retrospective stroke
      // samples for drawing, never for a two-contact stock navigation frame.
      const navigation = nativePair && cursors2.filter(c => c.state === "down").length === 2;
      const samples2=[];
      const current = new Map();
      for(const e of stable){
        const c=cursors2.find(q=>q.pointerId===e.pointerId),a=lastAdmitted.get(e.pointerId);
        if(c?.activeBracket && (e.type==="pointermove"||e.type==="pointerdown")){
          if(!navigation && e.type==="pointermove" && a && c.activeBracket===a.group && c.activeBracket.canBridge()){
            const sub=c.activeBracket.bracket(a.event,e);
            if(sub.length){samples2.push(...sub);p5MotionCounts.bridges++;p5MotionCounts.substeps+=sub.length;}
          }
          current.set(e.pointerId,{event:e,group:c.activeBracket});
        }
        samples2.push(e);
      }
      // Absence, filtering, stationary frames, rejected tips, lift and
      // non-commit frames invalidate the prior bracket rather than bridging.
      lastAdmitted.clear();for(const [key,value] of current)lastAdmitted.set(key,value);
      const mirrored=frame3.mirrored===true;
      const visibleRigs=new Set(cursors2.filter(c=>c.hand).map(c=>c.pointerId));
      const cursorFrames = new Set();
      const viewportSize = mapping.pixel({x:1,y:1});
      const contacting = new Set(samples2.filter(e => e.type !== "pointermove").map(e=>e.pointerId));
      for(const [key,rig] of rigs)if(!visibleRigs.has(key) && frame3.t-rig.seen>1500)freeRig(key,rig);
      const visualHands = new Set();
      const projected=cursors2.map(({hand,motionHand,activeBracket,reading,...cursor2})=>{
        const hasSkin = !fingertips || !visualHands.has(cursor2.physicalHand) && !!hand;
        if (fingertips && hasSkin) visualHands.add(cursor2.physicalHand);
        const source=hand?hands.indexOf(hand):-1;
        const rawJoints=jointFrame.hands[source];
        let show=hand,render=rawJoints;
        if(!mapping.liveGeometry && hasSkin && hand && rawJoints && motionHand){
          const projectedFrame=convertJoints({...frame3,hands:[motionHand],handedness:[cursor2.handedness],
             worldLandmarks:[frame3.worldLandmarks?.[source]]},mapping.aspect);
          if(projectedFrame.hands[0]?.joints?.length===26){
            show=motionHand;render=projectedFrame.hands[0];
            p5MotionCounts.projected+=show.length;p5MotionCounts.joints+=render.joints.length;
          }else p5MotionCounts.renderFallbacks++;
        }
        let boundedRig;
        if(!mapping.liveGeometry && hasSkin && a17Enabled && a17Rapier && hand && cursor2.handedness){
          const key=cursor2.pointerId, t=frame3.signalT??frame3.t;
          try{
            let rig=rigs.get(key);
            if(rig&&rig.aspect!==mapping.aspect){freeRig(key,rig);rig=undefined;}
            if(!rig){rig={model:createA17Hand(mapping.aspect),aspect:mapping.aspect,seen:frame3.t};rigs.set(key,rig);}
            rig.seen=frame3.t;
            if(rig.at!==t){
              const model=rig.model.update(t,hand,motionHand);
              if(model){
                const fit=a17ProjectedRig(model,mapping,mirrored,cursor2.handedness,t,rig.pose);
                if(fit){rig.pose={...fit,model};rig.at=t;}
              }
            }
            boundedRig=rig.pose;
          }catch{
            p5MotionCounts.a17Fallback=(p5MotionCounts.a17Fallback??0)+1;
            // Isolate a model/visual problem from the already-committed contact.
          }
        }
        let visualPoint;
        if (!mapping.liveGeometry && makeVisualCursorPredictor && hand && allowCommit && cursor2.armed && !cursor2.ignored &&
          cursor2.state === "open" && !cursor2.early && !cursor2.disarmHolding &&
          !contacting.has(cursor2.pointerId) && !reading?.raw?.commit) {
          const id = cursor2.pointerId;
          const fingertip = hand[cursor2.fingertip ?? scheme2.cursor];
          try {
            if (fingertip) {
              cursorFrames.add(id);
              if (!cursorForecasts.has(id)) cursorForecasts.set(id,createVisualCursorLead(
                () => one_euro_default2.create({ minCutoff: 1.5, beta: 16 }),
                makeVisualCursorPredictor, Math.min(140,safety.stallMs)));
              const raw = mapping.sourcePoint(fingertip,mirrored);
              visualPoint = cursorForecasts.get(id).sample(frame3.signalT ?? frame3.t,raw,viewportSize) ?? raw;
              if (shellLook.displayClock === "preview") displayOrigins.set(visualPoint,raw);
            }
          } catch {
            cursorForecasts.get(id)?.reset(); cursorForecasts.delete(id);
          }
        }
        return ({
        ...cursor2,
        visualPoint,
        boundedRig,
        ...(fingertips && {a29Observed:!!hand}),
        landmarks: hasSkin ? (boundedRig?.model.points??show)?.map(p=>({...p,...mapping.sourcePoint(p,mirrored)})) : undefined,
        joints: hasSkin && show && cursor2.handedness && render ? projectJoints(mapping.liveGeometry ? rawJoints ?? render : render,mirrored,mapping) : undefined,
        // Read the observed shape from the existing gesture engine. No
        // prediction, touch lease or cursor forecast can arm a control.
        dwellPose: reading?.facing && !reading.fist && !reading.raw.disarm
          ? reading.raw.arm ? "palm" : reading.raw.commit ? "point" : null
          : null,
        blend: reading?.readings,
        curl: reading?.curl,
        word: reading?.word,
        from:reading?.from,learnedMs:reading?.learnedMs,personalReady:reading?.personalReady,
        curlSignal: reading?.curlSignal,
        earlyCandidates: reading?.earlyCandidates,
        earlyProposal: reading?.earlyProposal
      });});
      for (const [id,model] of cursorForecasts) if (!cursorFrames.has(id)) {
        model.reset(); cursorForecasts.delete(id);
      }
      return {
        events: samples2,
        cursors: projected,
        idleSeats,
        interpreted: projected.filter((cursor2) => cursor2.gesture || cursor2.curl !== void 0 || cursor2.blend?.commit.blend).length
      };
    }
  };
}


async function loadCueClip(context, pack, clip3) {
  if (!/^[\w-]+$/.test(clip3)) throw new Error("Invalid audio clip name");
  const response = await fetch(new URL(`${clip3}.mp3`, pack));
  if (!response.ok) throw new Error("Audio clip unavailable");
  return context.decodeAudioData(await response.arrayBuffer());
}
function createHeartVoice(context, output, enabled, pack, clips2, degraded) {
  const buffers = /* @__PURE__ */ new Map();
  const pending = /* @__PURE__ */ new Map();
  let active;
  function disconnect(source) {
    try {
      source.disconnect();
    } catch {
      degraded();
    }
  }
  const stop3 = () => {
    pending.clear();
    const source = active;
    active = void 0;
    if (!source) return;
    try {
      source.onended = null;
      source.stop();
    } catch {
      degraded();
    }
    disconnect(source);
  };
  function drain() {
    try {
      if (!enabled()) {
        stop3();
        return;
      }
      if (active || context.state !== "running") return;
      const next = pending.entries().next().value;
      if (!next) return;
      const [hand, key] = next;
      pending.delete(hand);
      const source = context.createBufferSource();
      active = source;
      source.buffer = buffers.get(key);
      source.connect(output);
      source.onended = () => {
        if (active === source) active = void 0;
        disconnect(source);
        drain();
      };
      source.start();
    } catch {
      stop3();
      degraded();
    }
  }
  for (const hand of [1, 2]) for (const state of ["ready", "idle"]) {
    const clip3 = clips2[hand][state];
    void loadCueClip(context, pack, clip3).then((buffer) => buffers.set(`${hand}-${state}`, buffer)).catch(degraded);
  }
  return {
    stop: stop3,
    play(hand, state) {
      const key = `${hand}-${state}`;
      if (!enabled() || context.state !== "running" || hand !== 1 && hand !== 2 || !buffers.has(key)) return;
      pending.set(hand, key);
      drain();
    }
  };
}


function playFrameCues({ cursors: cursors2, events, idleSeats }, play, previous = []) {
  const wasReady = (cursor2) => previous.some((before) => before.pointerId === cursor2.pointerId && before.armed);
  for (const cursor2 of cursors2) if (cursor2.readyCue ?? cursor2.armedByGesture) play("arm", cursor2.seat);
  for (const event of events) {
    if (event.type === "pointerdown") play("down");
    if (event.type === "pointerup") play("up");
  }
  const idle = idleSeats ?? cursors2.filter((cursor2) => cursor2.disarmedByGesture || cursor2.landmarks && !cursor2.armed && wasReady(cursor2)).map((cursor2) => cursor2.seat);
  for (const seat of idle) play("disarm", seat);
}
function browserAudioContext() {
  const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  return Context && new Context();
}
function createTouchAudio(config, enabled, open = browserAudioContext, assets) {
  const effects = /* @__PURE__ */ new Map();
  let context;
  let output, effectOutput;
  let voice;
  const activeCues = new Map();
  let degraded = false;
  const markDegraded = () => {
    if (degraded) return;
    degraded = true;
    console.warn("[PosePointer] Cue audio unavailable.");
  };
  function disconnect(source) {
    try {
      source.disconnect();
    } catch {
      markDegraded();
    }
  }
  function stop3() {
    voice?.stop();
    for (const source of activeCues.values()) {
      try { source.onended=null; source.stop(); } catch { markDegraded(); }
      disconnect(source);
    }
    activeCues.clear();
  }
  function sync() {
    const audible = enabled();
    try {
      if (output) output.gain.value = audible ? 1 : 0;
    } catch {
      markDegraded();
    }
    if (!audible) stop3();
  }
  return {
    get degraded() {
      return degraded;
    },
    sync,
    stop: stop3,
    // Call synchronously from a trusted user action so it can unlock playback.
    unlock() {
      if (!enabled() && !assets) return;
      try {
        context ??= open();
        if (!context || context.state === "closed") {
          markDegraded();
          return;
        }
        if (!output) {
          const bus = context.createGain();
          const effectsBus = assets && context.createGain();
          if (effectsBus) {
            effectsBus.gain.value = config.clipGain;
            effectsBus.connect(bus);
          }
          bus.connect(context.destination);
          if (assets && effectsBus) {
            if(config.voiceClips) voice = createHeartVoice(context, bus, enabled, new URL("heart/audio/", assets), config.voiceClips, markDegraded);
            effectOutput = effectsBus;
            const pack = new URL("kenney-soft/", assets);
            for (const cue of Object.keys(config.clips)) {
              const clip3 = config.clips[cue];
              if (clip3) void loadCueClip(context, pack, clip3).then((buffer) => effects.set(cue, buffer)).catch(markDegraded);
            }
          }
          output = bus;
        }
        sync();
        if (context.state !== "running") void context.resume().catch(markDegraded);
      } catch {
        markDegraded();
      }
    },
    play(cue, seat) {
      if (!enabled() || !context || !output) return false;
      try {
        if (context.state === "closed") {
          markDegraded();
          return false;
        }
        if (context.state !== "running") return false;
        if (cue === "arm" || cue === "disarm") voice?.play(seat, cue === "arm" ? "ready" : "idle");
        const clip3 = effects.get(cue);
        if (clip3 && effectOutput) {
          if (activeCues.has(cue)) {
            const previous=activeCues.get(cue);previous.onended=null;previous.stop();disconnect(previous);activeCues.delete(cue);
          }
          const source = context.createBufferSource();
          source.buffer = clip3;
          source.connect(effectOutput);
          source.onended = () => {
            if (activeCues.get(cue) === source) activeCues.delete(cue);
            disconnect(source);
          };
          activeCues.set(cue, source);
          try {
            source.start();
            const flags=document.documentElement.dataset;
            flags.p3LastSound=cue;
            flags.p3SoundStarts=String(Number(flags.p3SoundStarts||0)+1);
          } catch {
            activeCues.delete(cue);
            disconnect(source);
            markDegraded();
            return false;
          }
        }
        if (config.gain === 0) return !!(clip3 && effectOutput);
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start2 = context.currentTime;
        const end = start2 + config.durationMs / 1e3;
        oscillator.type = "sine";
        oscillator.frequency.value = config.frequencyHz[cue];
        gain.gain.setValueAtTime(1e-4, start2);
        gain.gain.exponentialRampToValueAtTime(config.gain, start2 + 4e-3);
        gain.gain.exponentialRampToValueAtTime(1e-4, end);
        oscillator.connect(gain);
        gain.connect(output);
        oscillator.start(start2);
        oscillator.stop(end + 5e-3);
        return true;
      } catch {
        markDegraded();
        return false;
      }
    }
  };
}


var bindings_default = {
  active: "ipn-c",
  delegate: { coarse: "cpu", fine: "gpu" },
  audio: {
    name: "touch-cues",
    masterMute: false,
    cues: {
      gain: 0.045,
      durationMs: 36,
      frequencyHz: { arm: 740, down: 440, up: 580, disarm: 300 },
      clipGain: 0.12,
      clips: { arm: "select_001", disarm: "back_001" },
    }
  },
  deliver: { name: "dom" },
  touchTiming: {
    scheme: "ipn-c",
    default: "balanced",
    presets: {
      responsive: {
        label: "Snappy",
        arm: { fillMs: 60, drainMs: 180 },
        disarm: { fillMs: 550, drainMs: 800 },
        predictionStatus: "proposed",
        leadMs: 165,
        maxLead: 0.044,
        brakeGain: 2,
        maxMatchHandSizesPerSecond: 32,
        maxMatchHandSizesPerSecondProposed: true,
        handLostGraceFrames: 2,
        handLostGraceFramesProposed: true
      },
      balanced: {
        label: "Balanced",
        arm: { fillMs: 300, drainMs: 180 },
        disarm: { fillMs: 600, drainMs: 750 },
        predictionStatus: "proposed",
        leadMs: 100,
        maxMatchHandSizesPerSecond: 24
      },
      stable: {
        label: "Secure",
        arm: { fillMs: 160, drainMs: 180 },
        disarm: { fillMs: 780, drainMs: 650 },
        predictionStatus: "proposed",
        leadMs: 65,
        maxMatchHandSizesPerSecond: 16,
        maxMatchHandSizesPerSecondProposed: true,
        handLostGraceFrames: 1,
        handLostGraceFramesProposed: true
      }
    }
  },
  schemes: {
    "ipn-a": {
      source: "mediapipe",
      cursor: 8,
      interaction: {
        type: "gesture-roles",
        arm: "open",
        commit: "point",
        lift: "open",
        disarm: "fist",
        latch: true,
        palmConeDeg: 60,
        down: {
          holdMs: 100
        },
        up: {
          holdMs: 30
        },
        cancel: {
          enabled: false
        },
        hold: {
          arm: {
            score: 1,
            holdMs: 100,
            frames: 1
          },
          commit: {
            score: 1,
            frames: 1
          },
          lift: {
            score: 0.75,
            frames: 1
          },
          disarm: {
            score: 1,
            holdMs: 300,
            frames: 1
          }
        },
        lease: {
          enabled: true,
          scope: "screen",
          leaseMs: 3e5,
          maxArmToPointMs: null,
          occlusionGraceMs: 1e4
        },
        curl: {
          measure: "bend-world",
          earlyRatePerSecond: 0,
          bend: {
            commitMean: 120,
            liftMean: 65,
            indexMax: 55,
            startMin: null,
            fistIndexMin: 150
          }
        },
        weights: {
          curl: 1,
          mediapipe: 0,
          pinch: 0
        }
      }
    },
    "ipn-b": {
      source: "mediapipe",
      cursor: 8,
      interaction: {
        type: "gesture-roles",
        arm: "open",
        commit: "point",
        lift: "open",
        disarm: "fist",
        latch: true,
        palmConeDeg: 60,
        down: {
          holdMs: 60
        },
        up: {
          holdMs: 60
        },
        cancel: {
          enabled: false
        },
        hold: {
          arm: {
            score: 1,
            holdMs: 100,
            frames: 1
          },
          commit: {
            score: 1,
            frames: 1
          },
          lift: {
            score: 0.75,
            frames: 1
          },
          disarm: {
            score: 1,
            holdMs: 300,
            frames: 1
          }
        },
        lease: {
          enabled: true,
          scope: "screen",
          leaseMs: 3e5,
          maxArmToPointMs: null,
          occlusionGraceMs: 1e4
        },
        curl: {
          measure: "straightness-image",
          earlyRatePerSecond: 0,
          straightness: {
            combine: "straightest",
            curled: 0.91,
            straight: 0.99,
            indexStraight: 0.985,
            fistIndex: 0.5,
            fistIndexBendMin: 150,
            startMaxStraightness: null
          }
        },
        weights: {
          curl: 1,
          mediapipe: 0,
          pinch: 0
        }
      }
    },
    "ipn-c": {
      source: "mediapipe",
      cursor: 8,
      trackerHands: 2,
      interaction: {
        type: "gesture-roles",
        arm: "open",
        commit: "point",
        lift: "open",
        disarm: "four-curled",
        latch: true,
        palmConeDeg: 60,
        maxArmed: 2,
        down: {
          holdMs: 100
        },
        up: {
          holdMs: 60
        },
        cancel: {
          enabled: false
        },
        hold: {
          arm: {
            score: 1,
            holdMs: 100,
            frames: 1,
            mediapipeWeight: 0
          },
          commit: {
            score: 1,
            frames: 1,
            mediapipeWeight: 0
          },
          lift: {
            score: 0.75,
            frames: 1,
            mediapipeWeight: 0
          },
          disarm: {
            score: 1,
            holdMs: 600,
            frames: 1,
            mediapipeWeight: 0.05
          }
        },
        lease: {
          enabled: true,
          scope: "hand",
          leaseMs: 3e5,
          maxArmToPointMs: null,
          occlusionGraceMs: 1e3
        },
        curl: {
          measure: "straightness-image",
          earlyRatePerSecond: 0,
          straightness: {
            combine: "straightest",
            curled: 0.91,
            straight: 0.98,
            indexStraight: 0.985,
            fourCurledMax: 0.85,
            relaxedOpenMin: 0.975,
            startMaxStraightness: 1
          },
          early: { enabled: true, samples: 3, maxGapMs: 150, minRate: 0.18, settleRate: 0.05, leadMs: 50, confirmMs: 225 },
          adaptation: { enabled: false, downFraction: 0.72, liftFraction: 0.22 }
        },
        weights: {
          curl: 1,
          mediapipe: 0,
          pinch: 0
        }
      }
    },
    "image-1.3.0": {
      source: "mediapipe",
      cursor: 8,
      interaction: {
        type: "gesture-roles",
        arm: "open",
        commit: "point",
        lift: "open",
        disarm: "fist",
        latch: true,
        palmConeDeg: 60,
        hold: {
          arm: {
            score: 1,
            holdMs: 100,
            frames: 1
          },
          commit: {
            score: 1,
            holdMs: 100,
            frames: 1
          },
          lift: {
            score: 0.75,
            holdMs: 0,
            frames: 1
          },
          disarm: {
            score: 1,
            holdMs: 60,
            frames: 1
          }
        },
        lease: {
          enabled: true,
          scope: "screen",
          leaseMs: 3e5,
          maxArmToPointMs: null,
          occlusionGraceMs: 1e4
        },
        curl: {
          measure: "straightness-image",
          bend: {
            commitMean: 120,
            liftMean: 70,
            indexMax: 55,
            startMin: 55,
            fistIndexMin: 100
          },
          straightness: {
            curled: 0.8,
            straight: 0.885,
            indexStraight: 0.95,
            fistIndex: 0.78,
            startMaxStraightness: 0.9,
            combine: "second-straightest"
          },
          earlyRatePerSecond: 0
        },
        weights: {
          curl: 1,
          mediapipe: 0,
          pinch: 0
        }
      }
    },
    "owner-touch": {
      source: "mediapipe",
      cursor: 8,
      interaction: {
        type: "gesture-roles",
        arm: "open",
        commit: "point",
        lift: "open",
        disarm: "fist",
        latch: true,
        palmConeDeg: 60,
        hold: {
          arm: { score: 1, holdMs: 100, frames: 1 },
          commit: { score: 1, holdMs: 0, frames: 3 },
          lift: { score: 0.75, holdMs: 0, frames: 1 },
          disarm: { score: 1, holdMs: 60, frames: 1 }
        },
        lease: {
          enabled: true,
          scope: "screen",
          leaseMs: 3e5,
          maxArmToPointMs: null,
          occlusionGraceMs: 1e4
        },
        curl: {
          measure: "bend-world",
          bend: { commitMean: 120, liftMean: 70, indexMax: 55, startMin: 55, fistIndexMin: 100 },
          straightness: {
            curled: 0.8,
            straight: 0.885,
            indexStraight: 0.95,
            fistIndex: 0.78,
            startMaxStraightness: 0.9,
            combine: "second-straightest"
          },
          earlyRatePerSecond: 0
        },
        weights: { curl: 1, mediapipe: 0, pinch: 0 }
      }
    },
    "mediapipe-classes": {
      source: "mediapipe",
      cursor: 8,
      interaction: {
        type: "gesture-roles",
        lease: { enabled: false },
        neutralBeforeCommit: true,
        curl: { measure: "straightness-image" },
        hold: {
          commit: { score: 0.65, holdMs: 60, frames: 1 },
          lift: { score: 0.65, holdMs: 60 },
          disarm: { score: 0.65, holdMs: 60 }
        },
        weights: { curl: 0, mediapipe: 1 }
      }
    },
    "pinch-touch": {
      source: "geometry",
      cursor: 8,
      interaction: {
        type: "gesture-roles",
        commit: "pinch",
        lift: "release",
        lease: { enabled: false },
        neutralBeforeCommit: true,
        curl: { measure: "straightness-image" },
        hold: {
          commit: { score: 0.5, holdMs: 60, frames: 1 },
          lift: { score: 0.5, holdMs: 60 },
          disarm: { score: 0.5, holdMs: 60 }
        },
        pinch: { close: 0.3, open: 0.45 },
        weights: { curl: 1, mediapipe: 0, pinch: 1 }
      }
    }
  },
  safety: {
    handLostMs: 150,
    handLostFrames: 2,
    stallMs: 200,
    tapSlopPx: 12,
    touchSteady: { radiusPx: 20, liftRewindMs: 90, finishInterruptedStroke: true },
    matchSlackHandSizes: 0.6,
    maxMatchHandSizesPerSecond: 24,
    minPalmReversalDeg: 165,
    maxContactCameraWidthsPerSecond: 4
  }
};


var touchCueAudio = bindings_default.audio.cues;
var defaultAudio = "touch-cues";
var audioChoices = /* @__PURE__ */ new Map([
  [defaultAudio, (cues, enabled, assets) => createTouchAudio(cues, enabled, void 0, assets)],
  ["none", () => ({ degraded: false, unlock() {
  }, sync() {
  }, stop() {
  }, play: () => false })]
]);
function createInputLabAudio(binding2, enabled, assets, reportFallback2) {
  const name = binding2?.name ?? defaultAudio;
  const create3 = audioChoices.get(name);
  if (create3) return create3(binding2?.cues ?? touchCueAudio, enabled, assets);
  reportFallback2(`Unknown audio choice ${JSON.stringify(name)}. Using "${defaultAudio}".`);
  return audioChoices.get(defaultAudio)(touchCueAudio, enabled, assets);
}


var defaultPreset = "chord-mouse";
var presets = { ...presets_default, presets: { [defaultPreset]: chord_mouse_preset_default, ...presets_default.presets } };
var cursors = {
  tip: { label: "Index fingertip", anchor: { type: "landmark", landmark: 8 } },
  knuckle: { label: "Index knuckle", anchor: { type: "landmark", landmark: 5 } },
  rayk: { label: "Wrist to knuckle", anchor: { type: "ray", from: 0, to: 5, length: 0.5 } },
  rayt: { label: "Wrist to fingertip", anchor: { type: "ray", from: 0, to: 8, length: 0.5 } },
  wrist: { label: "Wrist ray", anchor: { type: "wristRay", reach: 1 } }
};
var clips={"":"Live camera"};
var views = ["mirror", "pip", "none"];
var mouseScenes = ["skeleton", "anatomy", "none"];
var predictors = ["none", "desp", "rapier-desp"];
var delegates = ["cpu", "gpu"];
var processor = (delegate) => delegate === "gpu" ? "GPU" : "CPU";
function defaultCurlControls(scheme2) {
  const curl = scheme2.interaction.curl;
  return {
    gestureLeadMs: curl?.early?.enabled ? curl.early.leadMs ?? 50 : 0,
    adaptCurl: !!curl?.adaptation && profileChoices.enabled
  };
}
function configFrom(q, bindings2, testers2, primary = "fine", touchEdgeDefault = 0) {
  const one = (value, choices2, fallback2) => choices2.find((choice) => value === choice) ?? fallback2;
  const number = (key, fallback2, max) => {
    const value = Number(q.get(key) ?? fallback2);
    return Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : fallback2;
  };
  const clip3 = "";
  const fallback = testers2.keys().next().value;
  const requested = q.get("tester") ?? fallback;
  const tester = testers2.has(requested) ? requested : fallback;
  const touch = testers2.get(tester)?.input !== "mouse";
  const timing = selectTouchTiming(bindings2, q.get("timing"));
  const defaultLeadMs = touch ? bindings2.touchTiming.presets[timing].leadMs : 60;
  const rawLead = q.get("leadMs")?.trim();
  const leadOverride = !!rawLead && Number.isFinite(Number(rawLead)) && (!touch || Number(rawLead) >= 0);
  const show = touch ? selectShow(presets_default.show, q) : void 0;
  const inputProfile = q.get("inputProfile") === "legacy" ? "legacy" : "stock";
  const scheme2 = inputProfile === "stock" && touch ? "ipn-c" : selectScheme(bindings2, q.get("scheme"));
  const selected = bindings2.schemes[scheme2];
  const source = one(q.get("source"), ["mediapipe", "geometry"], selected.source);
  const curl = selected.interaction.curl;
  const curlControls = defaultCurlControls(selected);
  const gestureLeadMs = curl?.early ? Math.round(number("gestureLeadMs", anticipationProfile(), 75)) : 0;
  const adaptCurl = profileChoices.enabled && (curl?.adaptation && q.has("adaptCurl") ? q.get("adaptCurl") === "1" : curlControls.adaptCurl);
  return {
    tester,
    clip: "",
    view: one(q.get("view"), views, q.get("view") === "onscreen" ? "none" : one(layout_default.camera.view, views, "mirror")),
    scene: show?.hand.id ?? one(q.get("scene"), mouseScenes, "skeleton"),
    pointer: show?.cursor.id ?? presets_default.show.cursor,
    scheme: scheme2,
    source,
    timing,
    delegate: one(q.get("delegate"), delegates, bindings2.delegate[primary]),
    preset: one(q.get("preset"), Object.keys(presets.presets), defaultPreset),
    cursor: one(
      q.get("cursor"),
      touch ? ["tip", "knuckle"] : Object.keys(cursors),
      touch ? bindings2.schemes[scheme2].cursor === 5 ? "knuckle" : "tip" : ""
    ),
    predictor: touch ? "rapier-desp" : one(q.get("predictor"), predictors, "rapier-desp"),
    leadMs: leadOverride ? number("leadMs", defaultLeadMs, 300) : defaultLeadMs,
    leadOverride,
    picture: number("picture", layout_default.camera.strength, 100),
    overscan: number("overscan", touch ? touchEdgeDefault : 0, 60),
    touchRadiusPx: number("touchRadiusPx", bindings2.safety.touchSteady?.radiusPx ?? 0, 80),
    liftRewindMs: number("liftRewindMs", bindings2.safety.touchSteady?.liftRewindMs ?? 0, 250),
    touch,
    inputProfile,
    jointAngleCue: q.get("angleEarly") !== "off",
    tapOnPoint: one(q.get("tapOnPoint"), ["on", "off"], "on"),
    cueSounds: "muted", // A38: local session starts quiet, including shared links.
    gestureLeadMs,
    adaptCurl,
    pad: q.get("pad") ?? "",
    padsel: q.get("padsel") ?? "",
    padfrac: q.get("padfrac") ?? "0,0,1,1",
    hint: q.get("hint") ?? "",
    title: q.get("title") ?? ""
  };
}
function linkOf(config) {
  const url = new URL(location.href);
  const keepQ10 = q10Flag(url.searchParams);
  const { leadOverride, leadMs, cueSounds: _localCueSounds, ...settings } = config;
  const linked = leadOverride ? { ...settings, leadMs } : settings;
  url.search = new URLSearchParams(Object.entries(linked).filter(([, value]) => value !== "").map(([key, value]) => [key, typeof value === "boolean" ? String(Number(value)) : String(value)])).toString();
  if (keepQ10) url.searchParams.set("ppDwellProbe","1");
  return url;
}
function enginePresets(config) {
  const selected = "input-lab-active";
  const active = {
    extends: config.preset,
    predictor: { type: config.predictor, horizonMs: config.leadMs },
    ...config.cursor ? { anchor: cursors[config.cursor].anchor } : {}
  };
  return { selected, file: { ...presets, presets: { ...presets.presets, [selected]: active } } };
}
function chooseTester(config, tester, bindings2) {
  const touch = tester.input !== "mouse";
  if (config.touch !== touch) config.leadOverride = false;
  config.tester = tester.id;
  config.touch = touch;
  const show = config.touch ? selectShow(presets_default.show) : void 0;
  config.scene = show?.hand.id ?? "skeleton";
  if (show) config.pointer = show.cursor.id;
  config.cursor = config.touch ? "tip" : "";
  if (!config.leadOverride) config.leadMs = config.touch ? bindings2.touchTiming.presets[config.timing].leadMs : 60;
  if (config.touch) config.predictor = "rapier-desp";
}
function chooseTouchTiming(config, bindings2, timing) {
  config.timing = selectTouchTiming(bindings2, timing);
  if (config.touch && !config.leadOverride) config.leadMs = bindings2.touchTiming.presets[config.timing].leadMs;
}


var defaults2 = bindings_default;
var object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var fields = (value) => object(value) ? value : {};
var own = (value, key) => Object.hasOwn(value, key) ? value[key] : void 0;
var nullable = /* @__PURE__ */ new Set([
  "disarm",
  "palmConeDeg",
  "maxArmToPointMs",
  "startMin",
  "startMaxStraightness",
  "relaxedOpenMin",
  "fistIndexBendMin"
]);
var choices = /* @__PURE__ */ new Map([
  ["coarse", ["cpu", "gpu"]],
  ["fine", ["cpu", "gpu"]],
  ["source", ["mediapipe", "geometry"]],
  ["cursor", [5, 8]],
  ["type", ["gesture-roles"]],
  ["predictionStatus", ["proposed"]]
]);
function validValue(value, example, key) {
  const allowed = choices.get(key);
  if (allowed) return allowed.includes(value);
  if (nullable.has(key) && (key !== "disarm" || example === null || typeof example === "string")) {
    if (value === null) return true;
    if (example === null) example = key === "disarm" ? "" : 0;
  }
  if (Array.isArray(example)) return Array.isArray(value) && value.length === example.length && value.every((entry, i) => validValue(entry, example[i], ""));
  if (object(example)) return object(value);
  if (typeof example === "number") {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return false;
    if (key === "trackerHands") return Number.isInteger(value) && value >= 1 && value <= STOCK_HAND_CAPACITY;
    if (key === "handLostFrames") return Number.isSafeInteger(value) && value >= 1;
    if (key === "handLostGraceFrames") return Number.isSafeInteger(value);
    if (key === "minPalmReversalDeg") return value >= 90 && value <= 180;
    if (key === "fillMs" || key === "drainMs") return value >= 1 && value <= 1e4;
  }
  return example === void 0 || typeof value === typeof example;
}
function fill(fallback, value, report, example = fallback, key = "") {
  if (value === void 0) {
    if (fallback !== void 0) report("missing");
    return fallback;
  }
  if (!validValue(value, example, key)) {
    report("invalid");
    return fallback;
  }
  if (!object(value) || !object(example)) return value;
  const prior = fields(fallback);
  const keys = /* @__PURE__ */ new Set([...Object.keys(prior), ...Object.keys(value)]);
  const merged = [...keys].map((name) => {
    const supplied = own(value, name);
    const defaultValue = own(prior, name);
    const base2 = name === "adaptive" && supplied !== void 0 ? defaultValue ?? own(example, name) : defaultValue;
    return [name, fill(base2, supplied, report, Object.hasOwn(example, name) ? example[name] : defaultValue, name)];
  });
  return Object.fromEntries(merged.filter(([, entry]) => entry !== void 0));
}
function readObject(value, report) {
  if (object(value)) return value;
  report(value === void 0 ? "missing" : "invalid");
  return {};
}
function named(fallback, value, report, repair) {
  const supplied = readObject(value, report);
  const keys = /* @__PURE__ */ new Set([...Object.keys(fallback), ...Object.keys(supplied)]);
  return Object.fromEntries([...keys].map((key) => [
    key,
    repair(Object.hasOwn(fallback, key) ? fallback[key] : void 0, own(supplied, key))
  ]));
}
function keepValid(prior, edits, valid2) {
  let result = prior;
  for (const [key, value] of Object.entries(edits)) {
    const withValue = (candidate) => ({ ...result, [key]: candidate });
    if (valid2(withValue(value))) result = withValue(value);
    else if (object(value)) {
      const partial = keepValid(fields(own(result, key)), value, (next) => valid2(withValue(next)));
      if (valid2(withValue(partial))) result = withValue(partial);
    }
  }
  return result;
}
function repairSettings(value, report, describeRoles2) {
  const { active, schemes, touchTiming, ...base2 } = defaults2;
  const { active: requested, schemes: schemeInput, touchTiming: timingInput, ...settings } = value;
  const standard = schemes[active];
  const roleShape = { ...standard.interaction, ...describeRoles2(standard) };
  const repairedSchemes = named(schemes, schemeInput, report, (prior, candidate) => {
    const input = readObject(candidate, report);
    const { interaction, ...selection } = prior ?? standard;
    const { interaction: rawRole, ...rawSelection } = input;
    const basic = fill(prior ? selection : { source: standard.source, cursor: standard.cursor }, rawSelection, report, selection);
    const baseRole = prior || rawRole === void 0 ? interaction : { type: interaction.type };
    const role = fill(baseRole, rawRole, report, roleShape);
    const valid2 = (input2) => {
      try {
        describeRoles2({ ...basic, interaction: input2 });
        return true;
      } catch {
        return false;
      }
    };
    if (valid2(fields(role))) return { ...basic, interaction: role };
    report("invalid");
    const recovered = keepValid(fields(baseRole), fields(role), valid2);
    return { ...basic, interaction: recovered };
  });
  const timing = readObject(timingInput, report);
  const standardTiming = touchTiming.presets[touchTiming.default];
  const { label, leadMs, arm, disarm } = standardTiming;
  const timingShape = { ...touchTiming.presets.responsive, ...standardTiming };
  const repairedPresets = named(touchTiming.presets, timing.presets, report, (prior, input) => fill(prior ?? { label, leadMs, arm, disarm }, input, report, timingShape));
  function reference(key, dictionary, fallback) {
    if (typeof key === "string" && Object.hasOwn(dictionary, key)) return key;
    report(key === void 0 ? "missing" : "invalid");
    return fallback;
  }
  return {
    ...fill(base2, settings, report),
    active: reference(requested, repairedSchemes, active),
    schemes: repairedSchemes,
    touchTiming: {
      scheme: reference(timing.scheme, repairedSchemes, touchTiming.scheme),
      default: reference(timing.default, repairedPresets, touchTiming.default),
      presets: repairedPresets
    }
  };
}
async function readBindings(base2, describeRoles2) {
  const useDefaults = (reason2) => ({ bindings: defaults2, notices: [`${reason2} Using built-in defaults.`] });
  let response;
  try {
    response = await fetch(new URL("bindings.json", base2));
  } catch {
    return useDefaults("The settings file could not be loaded.");
  }
  if (response.status === 404) return useDefaults("The settings file is missing.");
  if (!response.ok) return useDefaults("The settings file could not be loaded.");
  let value;
  try {
    value = await response.json();
  } catch (error2) {
    return useDefaults(error2 instanceof SyntaxError ? "The settings file is not valid JSON." : "The settings file could not be read.");
  }
  if (!object(value)) return useDefaults("The settings must be a JSON object.");
  const problems = /* @__PURE__ */ new Set();
  let bindings2;
  try {
    bindings2 = repairSettings(value, (problem) => problems.add(problem), describeRoles2);
  } catch {
    return useDefaults("The settings file contains invalid settings.");
  }
  const reason = problems.size === 2 ? "missing or invalid" : [...problems][0];
  return { bindings: bindings2, notices: reason ? [`Used built-in defaults for ${reason} settings.`] : [] };
}


var buttonInputs = /* @__PURE__ */ new Set(["button", "submit", "reset", "image", "checkbox", "radio"]);
var controlRoles = /* @__PURE__ */ new Set(["button", "radio", "checkbox", "switch", "tab", "menuitem", "menuitemradio", "menuitemcheckbox", "option"]);
var heldRoles = /* @__PURE__ */ new Set(["slider", "scrollbar", "application"]);
var disabled = ':disabled,[disabled],[aria-disabled="true" i],[inert]';
var heldElements = 'canvas,textarea,select,[contenteditable=""],[contenteditable="true" i],[contenteditable="plaintext-only" i],[draggable="true" i]';
var parent = (element2) => element2.assignedSlot ?? element2.parentElement ?? element2.getRootNode().host ?? null;
function isTapControl(target) {
  let control;
  for (let node = target; node; node = parent(node)) {
    if (node.matches(disabled)) return false;
    if (control) continue;
    const role = node.getAttribute("role")?.trim().split(/\s+/)[0] ?? "";
    if (node.matches(heldElements) || heldRoles.has(role)) return false;
    if (node.matches("input")) {
      if (!buttonInputs.has(node.type)) return false;
      control = node;
    } else if (node.matches("label")) {
      const input = node.control;
      if (!input || !(input.matches("button") || input.matches("input") && buttonInputs.has(input.type))) return false;
      for (let ancestor = input; ancestor; ancestor = parent(ancestor)) {
        if (ancestor.matches(disabled)) return false;
      }
      control = node;
    } else if (node.matches("button,a[href],summary") || controlRoles.has(role)) control = node;
  }
  return !!control;
}
function createDOMDelivery(createOutput, iframe2, chrome, touchTapSlopPx, tapOnPoint, stockTouch = () => false) {
  const host = createOutput({ document, touchTapSlopPx });
  let tester = null;
  let capture = null;
  const contacts = /* @__PURE__ */ new Map();
  const completedTaps = /* @__PURE__ */ new Set();
  // Let the current DOM listener unwind before ending a pointer or
  // replacing capture hooks. Invalidate the remaining batch immediately.
  let epoch = 0, busy = false, canceled = false, rebind, releaseAll = false, onReleased;
  const endings = new Map();
  const mayEmit = () => !canceled;
  function drain(results) {
    if (releaseAll) completedTaps.clear();
    for (const [id, contact] of [...contacts]) {
      const edge = endings.get(id);
      if (!edge && !releaseAll) continue;
      contacts.delete(id);
      dwell.boardEnd(id);
      const { output, sample } = contact;
      const events = edge?.type === "pointerup"
        ? output.dispatch({ ...sample, type:"pointerup", reason:edge.reason })
        : output.cancel(sample);
      if (events.length) results.push({ into:output===host?"settings":"tester", sourceId:id, events });
    }
    endings.clear();
    releaseAll = false;
    if (rebind) {
      const { doc } = rebind;
      rebind = undefined;
      capture?.abort();
      capture = doc ? new AbortController() : null;
      tester = doc ? createOutput({ document:doc, touchTapSlopPx, pointerCaptureSignal:capture.signal, stockTouch, mayEmit }) : null;
    }
  }
  function release() {
    epoch++;
    releaseAll = true;
    if (busy) { canceled = true; return; }
    const receipts = [];
    busy = true;
    try { drain(receipts); }
    finally { busy = canceled = false; }
    if (receipts.length) onReleased?.(receipts);
  }
  function attach(doc) {
    rebind = { doc };
    release();
  }
  function dispatch(event, touch, move) {
    if (stockTouch() && (!touch || !["pointerdown","pointermove","pointerup","pointercancel"].includes(event.type))) return null;
    const id = event.pointerId ?? 1;
    if (touch && completedTaps.has(id)) {
      if (event.type === "pointerup" || event.type === "pointercancel") completedTaps.delete(id);
      return null;
    }
    const held = contacts.get(id);
    if (touch && !held && event.type !== "pointerdown") return null;
    // A deliberate fist is a user end, not sensor loss. Stock Excalidraw
    // finishes its normal stroke on pointerup; its cancel only drops the ID.
    if (stockTouch() && held && event.type === "pointercancel" &&
        ["fist","four-curled","fist-geometry"].includes(event.reason)) {
      event = { ...event, type: "pointerup" };
    }
    const x = event.x * Math.max(1, innerWidth - 1), y = event.y * Math.max(1, innerHeight - 1);
    const over = document.elementFromPoint(x, y);
    // Stock point drives the board, not shell controls or stock-toolbar activation.
    if(stockTouch()&&!held&&!dwell.mayStartBoard(id,x,y,
        !zoneEditing&&!manualBusy()&&over===iframe2&&!stockDwellExclusion(over,iframe2,x,y)))return null;
    const output = held?.output ?? (chrome.contains(over) ? host : over === iframe2 ? tester : null);
    if (!output || !held && (event.type === "pointerup" || event.type === "pointercancel")) {
      if(!held)dwell.boardEnd(id);
      return null;
    }
    const button = held?.button ?? (output === host && event.type === "pointerdown" ? over?.closest("button, wa-button") ?? null : null);
    const leftButton = !!held && (held.leftButton || !!button && !button.contains(over));
    const rect = iframe2.getBoundingClientRect();
    const pointerType = touch ? "touch" : "mouse";
    const sample = output === host ? { ...event, pointerType } : {
      ...event,
      x: (x - rect.left) / Math.max(1, rect.width - 1),
      y: (y - rect.top) / Math.max(1, rect.height - 1),
      pointerType
    };
    if (touch && !held && output === tester && event.type === "pointerdown" && tapOnPoint()) {
      const events2 = output.tapOnDown(sample, isTapControl);
      if (events2) {
        dwell.boardEnd(id);
        completedTaps.add(id);
        return { into: "tester", events: events2, sourceId:id, deliveredAt:performance.now() };
      }
    }
    const starting = event.type === "pointerdown";
    if (event.type === "pointerup" || event.type === "pointercancel") {contacts.delete(id);dwell.boardEnd(id);}
    else if (held || starting) contacts.set(id, { output, sample, button, leftButton });
    const events = output === host && event.type === "pointerup" && (leftButton || touch && event.reason) ? output.cancel(sample) : (output === tester && move ? move : output.dispatch)(sample);
    if (starting && !events.includes("pointerdown")) {contacts.delete(id);dwell.boardEnd(id);}
    return { into: output === host ? "settings" : "tester", events, sourceId:id, deliveredAt:event.type==="pointerdown"?performance.now():undefined };
  }
  function dispatchFrame(frame3, touch) {
    if (busy) {
      for (const e of frame3) if (e.type === "pointercancel" || e.type === "pointerup") {
        canceled = true;
        epoch++;
        if (!endings.has(e.pointerId)) endings.set(e.pointerId, e);
      }
      return [];
    }
    const results = [];
    busy = true;
    try { dispatchBatch(frame3, touch, results); }
    finally {
      try { if (canceled) drain(results); }
      finally { busy = canceled = false; }
    }
    return results;
  }
  function dispatchBatch(frame3, touch, results) {
    const batch=touch?tester?.batchMoves():undefined;
    function flushMoves(){
      if (canceled) return;
      const events=batch?.flush();
      if(events?.length)results.push({into:"tester",events});
    }
    // Group both hands by a common retrospective model time. Never exchange
    // across a down, lift or cancel, and never suppress a PointerEvent.
    for(let i=0;i<frame3.length && !canceled;){
      const e=frame3[i];
      if(e.type!=="pointermove"){
        const r=dispatch(e,touch);
        if(r)results.push(r);
        i++;continue;
      }
      let j=i;while(j<frame3.length&&frame3[j].type==="pointermove")j++;
      const moves=frame3.slice(i,j);
      const phase=e=>e.sourceSubstepT??e.t;
      const sub=touch&&moves.some(e=>e.interpolated);
      if(sub)moves.sort((a,b)=>phase(a)-phase(b));
      let previous;
      for(const step of moves){
        if(sub&&previous!==undefined&&phase(step)!==previous)flushMoves();
        if (canceled) return;
        const r=dispatch(step,touch,batch?.dispatch);
        if(r)results.push(r);
        previous=phase(step);
      }
      flushMoves();i=j;
    }
    return results;
  }

  return { attach, dispatchFrame, release, hasContact:()=>contacts.size>0,
    heldStroke:id=>contacts.size===1 && contacts.get(id)?.output===tester && !!tester && stockTouch() &&
      !!iframe2.contentDocument?.querySelector('input[data-testid="toolbar-freedraw"]:checked'),
    getEpoch:()=>epoch, onRelease:fn=>{onReleased=fn;} };
}
var defaultDelivery = "dom";
var deliveryChoices = /* @__PURE__ */ new Map([
  [defaultDelivery, createDOMDelivery],
  ["none", () => ({ attach() {
  }, dispatchFrame: () => [], release() {
  } })]
]);


var pointerTypes = ["pointermove", "pointerdown", "pointerup", "pointercancel", "wheel"];
function isPointerSample(data) {
  if (!data || typeof data !== "object") return false;
  const p = data;
  return pointerTypes.includes(p.type ?? "") && Number.isFinite(p.x) && Number.isFinite(p.y);
}
function createDelivery(iframe2, chrome, touchTapSlopPx, tapOnPoint, name = defaultDelivery, reportFallback2 = () => {
}, stockTouch = () => false) {
  const create3 = deliveryChoices.get(name);
  if (create3) return { name, ...create3(createDOMOutput, iframe2, chrome, touchTapSlopPx, tapOnPoint, stockTouch) };
  reportFallback2(`Unknown delivery choice ${JSON.stringify(name)}. Using "${defaultDelivery}".`);
  return { name: defaultDelivery, ...deliveryChoices.get(defaultDelivery)(createDOMOutput, iframe2, chrome, touchTapSlopPx, tapOnPoint, stockTouch) };
}


import { initDwellClicking } from "./vendor/tracky-mouse/src/dwell-clicker.js";
var selector = '[data-dwell]:not([disabled],[aria-disabled="true"])';
var tolerance = 14;
var inside = (box, x, y) => x >= box.left && x < box.right && y >= box.top && y < box.bottom;
var dwellHolds = [250, 500, 650];
var menuTimeouts = [1500, 3e3, 5e3];
// A23: stock UI dwell is a control activation only, evaluated on fresh frames.
const a30DwellTargets = new WeakMap();
let a38DispatchingDwell = false;
const a38Inactive = "[hidden],[inert],[disabled],:disabled,[aria-disabled='true']";
function a38ActivateDwell(target, owner) {
  if (!target.isConnected || target.closest(a38Inactive) || typeof target.click !== "function") return false;
  a30DwellTargets.set(target,owner);
  try {
    if (target.ownerDocument === document) target.dispatchEvent(new CustomEvent("ml3-dwell", { bubbles:true }));
    target.click(); // Same control/action as ordinary physical activation.
    return true;
  } finally {
    a30DwellTargets.delete(target);
  }
}
function a30Primary(e, target) {
  return a30DwellTargets.has(target) || (e.isTrusted && (e.button === 0 || e.button === undefined));
}
// A41 Q10: diagnostics are memory-only and exist only for one exact opt-in.
const q10SafeKey = /^[-a-zA-Z0-9][a-zA-Z0-9_ -]{0,63}$/;
const q10ToolKey = /^toolbar-([a-z][a-z0-9-]{0,31})$/;
const q10ShapeRadio = 'input[type="radio"][name="editor-current-shape"]';
function q10SelectedTool(doc) {
  if (!doc) return null;
  const ids = new Set();
  for (const radio of doc.querySelectorAll(q10ShapeRadio + ":checked")) {
    if (radio.checked !== true) continue;
    const name = q10ToolKey.exec(radio.getAttribute("data-testid") ?? "")?.[1];
    if (!name) return null;
    ids.add(name);
  }
  // Do not guess Selection from a missing/hidden toolbar or an unidentified tool.
  return ids.size === 1 ? ids.values().next().value : null;
}
function q10ControlKey(control, scopeDocument) {
  if (!control) return null;
  if (control.ownerDocument === scopeDocument) {
    const key = [control.id,control.dataset?.action,control.dataset?.do,control.dataset?.choice,control.dataset?.stage]
      .find(v => typeof v === "string" && q10SafeKey.test(v));
    return key ? "shell:"+key.toLowerCase().replaceAll(" ","-") : "shell:"+control.localName;
  }
  const radio = control.matches?.(q10ShapeRadio) ? control : control.querySelector?.(":scope > " + q10ShapeRadio);
  const key = radio?.getAttribute("data-testid") ?? control.getAttribute("data-testid") ?? control.id;
  return "stock:"+(typeof key === "string" && q10SafeKey.test(key) ? key : control.localName);
}
function q10Flag(query) {
  const choices = query.getAll("ppDwellProbe");
  return choices.length===1 && choices[0]==="1";
}
function q10CreateProbe(query, page) {
  if (!q10Flag(query)) return null;
  const capacity = 512, rows = new Array(capacity);
  let seq = 0;
  const api = Object.freeze({
    capacity,
    get latest() { return seq ? rows[(seq-1)%capacity] : null; },
    read(afterSequence=0) {
      const after = Number.isSafeInteger(afterSequence) && afterSequence>=0 ? afterSequence : 0;
      const oldest = Math.max(1,seq-capacity+1);
      const copy = [];
      for (let n=Math.max(oldest,after+1);n<=seq;n++) copy.push(rows[(n-1)%capacity]);
      return Object.freeze({firstAvailable:seq ? oldest : null,latestSequence:seq,missed:Math.max(0,oldest-after-1),rows:Object.freeze(copy)});
    }
  });
  Object.defineProperty(page,"posePointerQ10",{value:api,configurable:true});
  return Object.freeze({
    frame(source, controls, receiverDoc, state) {
      const frame = Object.freeze({
        sequence:seq+1,
        frameIndex:Number.isSafeInteger(source.index) ? source.index : null,
        sourceTimeMs:Number.isFinite(source.t) ? source.t : null,
        stockInput:state.stockInput,
        deliveryActive:state.deliveryActive,
        selectedTool:q10SelectedTool(receiverDoc),
        cursors:Object.freeze(controls.map(row=>Object.freeze(row))),
      });
      rows[seq%capacity]=frame;
      seq++;
    }
  });
}

// Presentation only. Reuse the same Web Awesome controls, input handlers and names.
function decorateMenu(panel) {
  menuFeedback();
  const page=panel.dataset.page;
  const grid=panel.querySelector(".grid");
  const get=name=>Array.from(grid.querySelectorAll("wa-button")).find(b=>b.dataset.do===name);
  const submenus={
    Menu:["Camera & view","Controls","More settings","Appearance","Apps","Help"],"More settings":["Menu layout","Appearance","Apps","Credits & notices"],"Camera quality":["Quality help"], Controls:["Dwell"],
    View:["Tracking","Camera quality","Move preview","Mirror strength","Move toolbar"],
    Apps:["Drawing","Switch apps"], Appearance:["Hands","Finishes"],
    Help:["About","Trailer"], Hands:["Left color","First color","Right color","Second color","Skin"],
    "Left color":["Custom color"],"Right color":["Custom color"]
  };
  panel.dataset.polished="";
  if(page==="Menu"){
    for(const name of ["Play","Camera & view","Controls","Help","More settings","Wrist labels","Full screen","Exit full screen","Appearance","Mute","Unmute","Apps"]){
      const b=get(name);
      if(b)grid.append(b);
    }
  }
  for(const name of submenus[page]||[])get(name)?.setAttribute("data-next","");
  const glyphs={"Wrist labels":"closed-captioning","Full screen":"expand","Exit full screen":"compress",
    "Tracking":"filter","Window":"picture-in-picture","Hidden":"eye-slash","Cursor only":"circle",
    "Cursor + hand":"user","Balanced":"gauge","Steady":"thumbtack","Responsive":"forward",
    "Early recognition":"forward-step","Dwell":"clock","Unmute":"volume","Mute":"volume-xmark"};
  for(const [name,key] of Object.entries(glyphs)){
    if(isPillIcon("system",key))get(name)?.querySelector("wa-icon")?.setAttribute("name",key);
  }
  const qualityIcon=get("Camera quality")?.querySelector("wa-icon");
  if(qualityIcon){qualityIcon.setAttribute("library","phosphor");qualityIcon.setAttribute("name","video-camera-fill")}
  for(const b of panel.querySelectorAll("wa-button")){
    if(b.id==="device-full"){
      b.dataset.tapOnly="";
      if(b.id==="device-full"){
        const label=document.createElement("small");
        label.textContent="Tap only";
        b.querySelector("span").append(label);
      }
    }
    if(b.dataset.do==="Back")b.title="Back";
  }
  if(page==="Controls"){
    for(const name of Object.keys(profileChoices.profiles))get(name)?.setAttribute("data-profile","");
  }
}
let menuFeedbackTarget;
function menuFeedback({target,remaining,duration,active}={}){
  const b=target?.closest?.("#pill wa-button[data-action][data-dwell], #grip, #panel wa-button, #heart-coach button");
  const next=b?.isConnected && !b.closest("[hidden],[disabled],[inert],[aria-disabled=true]")?b:null;
  if(menuFeedbackTarget && menuFeedbackTarget!==next){
    menuFeedbackTarget.removeAttribute("data-hand");
    menuFeedbackTarget.style.removeProperty("--hold-progress");
    const head=menuFeedbackTarget.closest("#panel")?.querySelector("header");
    head?.removeAttribute("data-cue");
    head?.querySelector("#heading")?.removeAttribute("data-mirror");
  }
  menuFeedbackTarget=next;
  if(!next)return;
  const hold=active && !next.hasAttribute("data-tap-only") && Number.isFinite(duration) && duration>0 && Number.isFinite(remaining);
  const state=hold?"hold":"over";
  if(next.dataset.hand!==state)next.dataset.hand=state;
  const h=next.closest("#panel")?.querySelector("header");
  const cue=next.hasAttribute("data-tap-only")?"Tap only":next.dataset.do;
  if(h && cue && h.dataset.cue!==cue){
    h.dataset.cue=cue;
    h.querySelector("#heading").dataset.mirror=cue;
  }
  if(hold)next.style.setProperty("--hold-progress",Math.min(1,Math.max(0,1-remaining/duration)).toFixed(3));
  else next.style.removeProperty("--hold-progress");
}

function stockDwellClock({ hit, activate, readHold, now, slop, stall, connected, box, halfway, inspectFrame }) {
  const hands = createControlInteractions();
  const occupied = new Set();
  const firedAt = new Map();
  const ticked = new Set();
  let last, recent = [], completedThisFrame, reservations=[];
  let emptyAt, absent=false;
  // Retain the target only. A cursor never moves toward a button and
  // confirmation always requires the measured tip on that exact control.
  const grace=160;
  const near=(r,x,y)=>r && x>=r.left-12 && x<r.right+12 && y>=r.top-12 && y<r.bottom+12;
  function retains(state,t,x,y){
    return state.shell && t-(state.edge||state.seen)<=grace && connected(state.target) &&
      !state.target.closest?.("[hidden],[disabled],[inert],[aria-disabled=true],[data-tap-only]") &&
      (x===undefined || near(box(state.target),x,y));
  }
  function clear() { hands.clear(); ticked.clear(); last = undefined; menuFeedback(); }
  function lock(target,manual=false) {
    if (!target) return;
    if(!manual)occupied.add(target);
    const rect = box(target);
    for (const point of recent) {
      const { x,y } = point;
      if (point.target !== target && !(rect && inside(rect,x,y))) continue;
      firedAt.set(point.id,{target,x,y,manual,shell:manual,prior:point.pose,seen:now(),left:rect?.left ?? x-slop,right:rect?.right ?? x+slop,
        top:rect?.top ?? y-slop,bottom:rect?.bottom ?? y+slop});
      hands.cancel(point.id);
    }
  }
  // Only a real change of option while tracking has observed no hands can
  // release a prior receiver Point. Never infer a choice from a dropout.
  function manualChoice(target){
    if(!absent || now()-emptyAt>=stall() || !target || target.ownerDocument===document)return;
    for(const guard of firedAt.values()){
      const old=guard.target;
      if(!guard.receiver || !guard.point || old.ownerDocument!==target.ownerDocument)continue;
      const a=old.control,b=target.control;
      const radios=a?.type==="radio" && b?.type==="radio" && a.name && a.name===b.name && a.form===b.form;
      const siblings=old.parentElement && old.parentElement===target.parentElement &&
        old.localName==="button" && target.localName==="button";
      guard.changed=!!(old!==target && connected(old) && (radios||siblings));
    }
  }
  function update(points, blocked, empty=points.length===0) {
    const t = now(), ms = readHold();
    absent=empty && t>emptyAt && t-emptyAt<stall();
    emptyAt=empty?t:undefined;
    if (last !== undefined && (t <= last || t - last >= stall())) { hands.clear(); ticked.clear(); }
    last = t;
    const targets = points.map(p => ({...p, target: hit(p.x,p.y)}));
    recent = targets;
    if(!blocked && reservations.length){
      for(const before of reservations){
        if(t-before.seen>=1000)continue;
        const target=hit(before.x,before.y);
        if(!target)continue;
        const r=box(target);if(!r)continue;
        const {left,top,right,bottom}=r;
        firedAt.set(before.id,{target,x:before.x,y:before.y,manual:true,shell:target.ownerDocument===document,receiver:target.ownerDocument!==document,prior:before.pose,seen:t,left,top,right,bottom});
        hands.cancel(before.id);
      }
      reservations=[];
    }
    if (inspectFrame) completedThisFrame = undefined;
    for (const [id, guard] of firedAt) {
      const p = targets.find(q => q.id === id);
      // While a menu rebuilds or scrolls, protect only the successor
      // under the accepted sample. The previous box may span several
      // new controls or cut through a single control. Never carry time.
      if(guard.shell && guard.target?.ownerDocument===document){
        const replacement=hit(guard.x,guard.y);
        if(replacement?.ownerDocument===document && connected(replacement)){
          const r=box(replacement);
          if(r)Object.assign(guard,{target:replacement,left:r.left,top:r.top,right:r.right,bottom:r.bottom});
        }
      }
      // A missed observation does not mean the hand left a replaced button.
      if(!p && t-guard.seen<1000){
        if(guard.initial?.id==="menu" && guard.origin!==id && targets.some(q=>q.id===guard.origin && q.eligible && !q.engaged && q.pose==="palm" && !inside(guard,q.x,q.y) && !near(guard,q.x,q.y))){firedAt.delete(id);occupied.delete(guard.target);continue;}
        const replacement=targets.find(q=>inside(guard,q.x,q.y));
        if(replacement && guard.shell){
          firedAt.delete(id);
          delete guard.back;firedAt.set(replacement.id,guard);
          hands.cancel(replacement.id);
        }
        continue;
      }
      if(guard.back){
        if(t>=guard.back.until || guard.target!==guard.back.target || id!==guard.back.owner || blocked || p?.reject || p?.off ||
          (p && p.target!==guard.target)) delete guard.back;
        else if(p?.eligible && p.pose==="palm" && !p.engaged && !p.point && p.target.id==="menu"){
          delete guard.back;
          firedAt.delete(id); occupied.delete(guard.target); hands.cancel(id);
          continue;
        }
      }
      if (p) guard.seen=t;
      if(guard.changed && p){
        if(p.reject || p.engaged || p.point || blocked)guard.changed=false;
        else if(p.eligible && p.pose==="palm" && p.target===guard.target){
          firedAt.delete(id);occupied.delete(guard.target);hands.cancel(id);
          continue;
        }
      }
      // An accepted control may be replaced under the same fingertip.
      // Only a measured release followed by a new confirmed Point can
      // shorten this guard. A continuing Point or Palm cannot repeat.
      if(p && (guard.shell||guard.receiver) && !blocked && p.eligible){
        if(p.pose==="palm" && !p.engaged)guard.released=true;
        if(guard.released && p.press){
          firedAt.delete(id);occupied.delete(guard.target);hands.cancel(id);
          continue;
        }
      }
      if(p && guard.manual && !blocked){
        if(p.off)guard.prior=null;
        if(p.eligible && ((p.press && guard.prior!=="point") || p.pose==="palm" && guard.prior!=="palm")){
          firedAt.delete(id);occupied.delete(guard.target);hands.cancel(id);
          continue;
        }
      }
      if(p && guard.shell && !p.target && near(guard,p.x,p.y))continue;
      if(p && guard.shell && p.target?.ownerDocument===document && p.target!==guard.target){
        firedAt.delete(id);
        continue;
      }
      if (!p || !(p.target === guard.target ||
          p.x >= guard.left && p.x < guard.right && p.y >= guard.top && p.y < guard.bottom)) firedAt.delete(id);
    }
    hands.prune(firedAt);
    for (const old of occupied) if (!targets.some(p => p.target === old)) occupied.delete(old);
    for (const old of ticked) if (!targets.some(p => p.target === old && p.eligible)) ticked.delete(old);
    if (blocked || !Number.isFinite(ms) || ms <= 0) { hands.clear(); ticked.clear(); return; }
    for (const [id,state] of hands.entries()) {
      const p=targets.find(q=>q.id===id);
      // An excluded control (e.g. tap-only Full screen) is not an empty gap.
      // Drop both the dwell credit and any buffered Point when crossing one.
      const crossed=state.shell && p && !p.target && document.elementFromPoint?.(p.x,p.y)
        ?.closest?.("#panel wa-button, #pill wa-button[data-action][data-dwell], #grip, #mini, #zone-map, [data-tap-only], input, button, [role=button]");
      if(crossed || !retains(state,t,p?.x,p?.y) || state.ms!==ms || occupied.has(state.target) ||
         firedAt.has(id) || (p && (p.reject || p.target && p.target!==state.target)) ||
         targets.some(q=>q.id!==id && q.engaged)) {
        if(state.shell || !p?.eligible)hands.cancel(id);
        continue;
      }
      if(!p || !p.eligible || !p.target){
        hands.freeze(id,t,!!(p?.eligible&&p.point&&p.engaged),!!p?.press);
      }
    }
    for (const p of targets.sort((a,b) => a.id - b.id)) {
      const retained=hands.current(p.id);
      if (retained?.frozen && (!p.eligible || !p.target))continue;
      if (!p.eligible || p.reject || !p.target || occupied.has(p.target) || firedAt.has(p.id) || !connected(p.target) || hit(p.x,p.y) !== p.target) {
        hands.cancel(p.id);
        continue;
      }
      const shellButton = p.target.ownerDocument===document && p.target.matches("#pill wa-button[data-action][data-dwell], #panel wa-button[data-dwell], #grip, #mini, #heart-coach button[data-dwell]");
      // Only targetFor-approved receiver controls can reach this point.
      // They have no shell feedback, edge magnetism or buffered Point.
      const receiverButton=p.target.ownerDocument!==document;
      // Moving onto a button with an already-held Point still takes a full dwell.
      const press = (receiverButton && p.press) || (shellButton && (p.press || (retained?.edge && p.point && p.engaged && !p.owned)));
      if((p.owned && !shellButton) || ((shellButton || receiverButton) && targets.some(q=>q.id!==p.id && q.engaged))){
        hands.cancel(p.id); continue;
      }
      const command=hands.hit(p.id,{type:"HIT",target:p.target,shell:shellButton,receiver:receiverButton,
        t,ms,x:p.x,y:p.y,slop,eligible:p.eligible&&!p.reject,point:!!p.point,press:!!press});
      if(command==="activate"){
        occupied.add(p.target);
        const rect = box(p.target);
        const guard = {origin:p.id,initial:p.target,target:p.target,shell:shellButton,receiver:receiverButton,seen:t,left:rect?.left ?? p.x-slop,right:rect?.right ?? p.x+slop,
          top:rect?.top ?? p.y-slop,bottom:rect?.bottom ?? p.y+slop};
        for (const other of targets) if (other.target === p.target) firedAt.set(other.id,{...guard,x:other.x,y:other.y,point:other===p&&p.point});
        hands.cancel(p.id);
        if (inspectFrame) completedThisFrame = p;
        if(shellButton)menuFeedback({target:p.target,owner:p.id,remaining:0,duration:ms,active:true});
        activate(p.target,shellButton?p.id:undefined,p.point);
        break; // One accepted hold per frame; rendering may replace or move controls.
      }
      if (command==="halfway" && !ticked.has(p.target)) {
        ticked.add(p.target);
        halfway(p.target);
      }
    }
  }
  return {
    update, clear, lock, manualChoice,
    escape(){
      for(const [owner,g] of firedAt) {
        if(g.origin===owner && g.initial===g.target && g.shell && g.target.id==="menu" && !g.manual && now()-g.seen<1000)
          g.back={owner,target:g.target,until:now()+1000};
      }
    },
    owners:hands.owners, owns:hands.owns, releasePoint:hands.lift,
    mayStartBoard(id,x,y,eligible){return hands.board(id,eligible,this.reserved(id,x,y));},
    boardEnd:hands.endBoard,
    reserved(id,x,y){
      const state=hands.current(id);
      if(state && retains(state,now(),x,y))return true;
      const guard=firedAt.get(id);
      return !!guard?.shell && near(guard,x,y);
    },
    highlight(){
      for(const [owner,state] of hands.entries()){
        if(state.shell && !state.frozen && connected(state.target) && !occupied.has(state.target))
          return {target:state.target,owner,duration:state.ms,active:true,remaining:state.ms*(1-state.fraction)};
      }
    },
    handoff(){
      // Resolve the old hand position against the next layout, after the tap.
      reservations=recent.filter(p=>p.eligible).map(({x,y,id,pose})=>({x,y,id,pose,seen:now()}));
    },
    reset() { clear(); hands.reset(); recent = []; reservations=[]; emptyAt=undefined;absent=false;occupied.clear(); firedAt.clear(); completedThisFrame = undefined; },
    ...(inspectFrame && {
      inspect(id) {
        const point = recent.find(row=>row.id===id);
        const state = hands.current(id);
        const completed = !!point && point===completedThisFrame;
        const active = !!point && !!state && point.target===state.target && !occupied.has(state.target);
        return { target:point?.target ?? null, progress:completed ? 1 : active ? state.fraction : 0, completed, active };
      }
    }),
    progress(id) {
      const state = hands.current(id);
      return state && !state.frozen && !occupied.has(state.target) ? state.fraction : null;
    }
  };
}
function menuDwell(lab2, readHold, inspectFrame, controls) {
  let layer = null;
  let surface;
  let engine;
  let pointerId;
  let current2 = null;
  let fired = null;
  let anchor = { x: 0, y: 0 };
  let holdMs = readHold();
  let toolbar;
  let started = 0;
  let hauling, halfwayTicked = false;
  function halfway(target) {
    if (!target?.closest("[data-a38-silent]")) a38Play("tick");
  }
  function legacyHalf(target, fraction) {
    if (!halfwayTicked && fraction >= .5 && fraction < 1) {
      halfwayTicked = true;
      halfway(target);
    }
  }
  const localGuard = (x, y) => new DOMRect(x - tolerance, y - tolerance, 2 * tolerance, 2 * tolerance);
  function targetAt(x, y) {
    const hit = document.elementFromPoint(x, y);
    const target = hit?.closest(selector);
    if(gmRun?.live){
      if(!target || target.closest(a38Inactive))return null;
      if(target.matches("#heart-coach button"))return target;
      if(gmRun.target==="menu" && target===gmRun.menu)return target;
      if(gmRun.target==="close" && target===gmRun.close)return target;
      return null;
    }
    if (target && lab2.contains(target) && !target.closest(a38Inactive)) return target;
    return cfg.inputProfile === "stock" && paused ? null : targetFor(hit,iframe,cfg,intro,x,y);
  }
  function hostBox(target) {
    const box=target.getBoundingClientRect();
    if(target.ownerDocument===document)return box;
    const frameBox=iframe.getBoundingClientRect(),view=target.ownerDocument.defaultView;
    const sx=frameBox.width/Math.max(1,view.innerWidth),sy=frameBox.height/Math.max(1,view.innerHeight);
    const b=innerBox(target,box);
    return new DOMRect(frameBox.left+b.left*sx,frameBox.top+b.top*sy,b.width*sx,b.height*sy);
  }
  // A Point accepted by the shell owns this pose through lift, even if the
  // edit panel closes and board recognition resumes before the next sample.
  const stock = stockDwellClock({
    hit: targetAt, readHold, now: () => performance.now(), slop: tolerance,
    stall: () => bindings.safety.stallMs,
    connected: target => target.isConnected, box: hostBox, halfway, inspectFrame,
    activate(target,owner,point) {
      if (a38ActivateDwell(target,owner) && target.ownerDocument !== document) a38Play("dwell");
    }
  });
  function attach(next) {
    engine?.dispose();
    surface?.remove();
    layer = next;
    surface = document.createElement("div");
    surface.dataset.dwellSurface = "";
    layer.append(surface);
    engine = initDwellClicking({
      targets: selector + "," + receiverTargets,
      externalInput: true,
      movementTolerance: tolerance,
      noCenter: () => true,
      beforeDispatch: () => { a38DispatchingDwell = true; },
      afterDispatch: () => { a38DispatchingDwell = false; },
      document: {
        body: surface,
        visibilityState: document.visibilityState,
        createElement: document.createElement.bind(document),
        elementFromPoint: targetAt,
        elementsFromPoint: (x, y) => {
          const el = targetAt(x, y);
          return el ? [el] : [];
        },
        addEventListener: document.addEventListener.bind(document),
        removeEventListener: document.removeEventListener.bind(document)
      },
      click({ target, x, y }) {
        if (target !== current2 || fired || targetAt(x, y) !== current2) return;
        fired = target.getBoundingClientRect();
        a38ActivateDwell(target);
      }
    });
  }
  function clear() {
    stock.clear();
    if (current2?.ownerDocument === document) current2.style.removeProperty("--dwell-fill");
    current2 = null;
    started = 0;
    halfwayTicked = false;
    engine?.clear();
  }
  function follow(cursors2, blocked, pointing) {
    if (!hauling || !toolbar) return;
    const owner = cursors2.find((h) => h.pointerId === hauling.owner && h.landmarks && h.armed && !h.ignored);
    if (!owner || owner.state === "cancelled" || blocked || document.hidden || !toolbar.carrying()) {
      hauling = void 0;
      clear();
      toolbar.finishCarry("loss");
      fired = owner ? localGuard(owner.point.x * (innerWidth - 1), owner.point.y * (innerHeight - 1)) : null;
      return;
    }
    const x = owner.point.x * Math.max(1, innerWidth - 1), y = owner.point.y * Math.max(1, innerHeight - 1);
    const cancel2 = toolbar.carryTo(x, y);
    if (owner.disarmHolding || pointing(owner) || owner.state === "down") {
      clear();
      return;
    }
    if (!hauling.moved && Math.hypot(x - hauling.origin.x, y - hauling.origin.y) <= tolerance) return;
    const now = performance.now();
    if (!current2 || !hauling.moved || cancel2 !== hauling.cancel || Math.hypot(anchor.x - x, anchor.y - y) > tolerance) {
      clear();
      hauling.moved = true;
      hauling.cancel = cancel2;
      current2 = document.getElementById(cancel2 ? "carry-cancel" : "grip");
      anchor = { x, y };
      started = now;
    }
    const fraction = Math.min(1, (now - started) / readHold());
    current2?.style.setProperty("--dwell-fill", String(fraction));
    legacyHalf(current2, fraction);
    if (fraction < 1) return;
    const completed = current2;
    hauling = void 0;
    clear();
    fired = localGuard(x, y);
    completed?.dispatchEvent(new CustomEvent("ml3-dwell", { bubbles: true }));
    toolbar.finishCarry(cancel2 ? "cancel" : "drop");
  }
  return {
    bind(value) {
      toolbar = value;
    },
    ...(inspectFrame && {
      inspect(cursors2) {
        return cursors2.filter(cursor=>Number.isSafeInteger(cursor.pointerId) &&
          Number.isFinite(cursor.point?.x) && Number.isFinite(cursor.point?.y)).map(cursor=>{
          const clock = cfg.inputProfile === "stock" ? stock.inspect(cursor.pointerId) : null;
          const usePoint = cfg.inputProfile === "stock" && stock.progress(cursor.pointerId) !== null;
          const drawn = usePoint ? cursor.point : cursor.visualPoint ?? cursor.point;
          const x = drawn.x*Math.max(1,innerWidth-1), y = drawn.y*Math.max(1,innerHeight-1);
          let hit = targetAt(x,y);
          if (!hit) {
            const e = document.elementFromPoint(x,y);
            const controls = 'button,wa-button,input,select,textarea,label,summary,a[href],[role="button"]';
            const hostControl=e?.closest(controls);
            if (hostControl && lab2.contains(hostControl)) hit=hostControl;
            else if (e===iframe && !iframe.inert && cfg.tester==="excalidraw") {
              const doc = receiverDocument, rect=iframe.getBoundingClientRect(), v=doc?.defaultView;
              if (doc && doc===iframe.contentDocument && v && rect.width>0 && rect.height>0) {
                hit=doc.elementFromPoint((x-rect.left)*v.innerWidth/rect.width,(y-rect.top)*v.innerHeight/rect.height)?.closest(controls);
              }
            }
          }
          return { cursorId:cursor.pointerId, hoveredControl:q10ControlKey(hit,document),
            dwellControl:q10ControlKey(clock?.target,document), dwellProgress:clock?.progress ?? 0,
            dwellCompleted:clock?.completed ?? false };
        });
      }
    }),
    handoff(){stock.handoff()},
    escape:stock.escape,
    manualChoice:stock.manualChoice,
    mayStartBoard:(id,x,y,eligible)=>stock.mayStartBoard(id,x,y,eligible),
    boardEnd:stock.boardEnd,
    update(cursors2, blocked, pointing, edges=[]) {
      for(const id of stock.owners()){
        const c=cursors2.find(c=>c.pointerId===id);
        if(!c || c.disarmedByGesture || c.state==="cancelled" ||
           (c.landmarks && !c.ignored && c.dwellPose==="palm" && c.state==="open"))stock.releasePoint(id);
      }
      if (cfg.inputProfile === "stock") {
        // Dwell is control-only. A Point over an excluded button owns no
        // board contact. A captured drawing stroke must never activate UI.
        const points = cursors2.filter(c => (c.landmarks || c.a29Observed) && !c.ignored &&
          Number.isFinite(c.point?.x) && Number.isFinite(c.point?.y)).map(c => ({
          id:c.pointerId, x:c.point.x*Math.max(1,innerWidth-1), y:c.point.y*Math.max(1,innerHeight-1),
          reject:c.inCrop===false || c.disarmedByGesture || c.disarmHolding || c.gesture?.name==="Closed_Fist" ||
            c.blend?.disarm?.shape || c.state==="cancelled",
          pose:c.dwellPose,off:c.disarmedByGesture,point:c.dwellPose==="point",owned:stock.owns(c.pointerId),
          engaged:c.state==="down" || !!c.early,
          press:!stock.owns(c.pointerId) && c.dwellPose==="point" && c.state==="down" && edges.some(e=>e.pointerId===c.pointerId && e.type==="pointerdown"),
          eligible: c.inCrop !== false && !c.disarmHolding && c.state !== "cancelled" &&
            (controls ? controls.accepts(c) : c.armed && !pointing(c))
        }));
        // The Menu exercise teaches open-palm dwell. A pointing hand
        // may still press the coach's own Skip and Stop buttons.
        if(gmRun?.target==="menu")for(const p of points){
          if(p.pose!=="palm" && targetAt(p.x,p.y)===gmRun.menu)p.eligible=false;
        }
        const activity = controls ? controls.busy() :
          cursors2.some(c => c.state === "down" || c.early === "commit" || c.early === "lift");
        const suppressed=blocked || activity || document.hidden;
        stock.update(points,suppressed,!cursors2.some(c=>c.landmarks||c.a29Observed));
        let feedback=stock.highlight();
        if(!feedback && !suppressed)for(const p of points){
          if(!p.eligible)continue;
          const target=document.elementFromPoint(p.x,p.y)?.closest("#pill wa-button[data-action][data-dwell], #grip, #panel wa-button");
          if(!target)continue;
          const progress=stock.progress(p.id),duration=readHold();
          if(!feedback||progress!==null)feedback={target,duration,owner:p.id,active:progress!==null,remaining:duration*(1-(progress??0))};
          if(progress!==null)break;
        }
        menuFeedback(feedback);
        return points.find(p => p.eligible) ?? null;
      }
      if (hauling) {
        follow(cursors2, blocked, pointing);
        return null;
      }
      const hands = cursors2.filter((hand2) => hand2.landmarks && hand2.armed && !hand2.ignored);
      const hand = hands.find((hand2) => hand2.pointerId === pointerId) ?? hands.reduce((first, next) => !first || next.pointerId < first.pointerId ? next : first, void 0);
      if (pointerId !== hand?.pointerId) {
        clear();
        // Short observation loss must not re-arm a replacement menu button at the same point.
        if (hand || !fired || !lab2.querySelector("#panel:not([hidden])")) {
          fired = null;
          pointerId = hand?.pointerId;
        }
      }
      const point4 = hand && { x: hand.point.x * Math.max(1, innerWidth - 1), y: hand.point.y * Math.max(1, innerHeight - 1) };
      if (blocked || !hand || document.hidden || hand.disarmHolding || pointing(hand) || cursors2.some((cursor2) => cursor2.state === "down" || cursor2.early === "commit" || cursor2.early === "lift")) {
        if (point4 && hand && (pointing(hand) || hand.state === "down")) {
          const underPoint = targetAt(point4.x, point4.y);
          if (underPoint) fired = hostBox(underPoint);
        }
        clear();
        return point4 ?? null;
      }
      if (!point4) return null;
      const { x, y } = point4;
      const target = targetAt(x, y);
      if (fired && !inside(fired, x, y)) fired = null;
      if (!target || fired) {
        clear();
        return point4;
      }
      const nextLayer = document.querySelector("[data-touch-cursors]");
      if (!nextLayer) return point4;
      if (nextLayer !== layer) {
        clear();
        attach(nextLayer);
      }
      const nextHold = readHold();
      if (target !== current2 || Math.hypot(anchor.x - x, anchor.y - y) > tolerance || holdMs !== nextHold) {
        clear();
        current2 = target;
        anchor = { x, y };
        holdMs = nextHold;
        started = performance.now();
      }
      const fraction = (performance.now() - started) / holdMs;
      legacyHalf(target, fraction);
      if (target.ownerDocument !== document) {
        // Same dwell clock for Tutorial Undo and the active board Library label/Close, never canvas, links or file actions.
        if (fraction >= 1 && targetAt(x, y) === target) {
          const view = target.ownerDocument.defaultView;
          fired = hostBox(target);
          if (!fired.width || !fired.height) fired = localGuard(x,y);
          if (cfg.inputProfile === "legacy") target.dispatchEvent(new view.CustomEvent("ml3-dwell", { bubbles: true }));
          if (a38ActivateDwell(target)) a38Play("dwell");
        }
        return point4;
      }
      if (surface && layer?.dataset.touchCursors === "halo") {
        // Avoid superimposing Tracky's shrinking disk on the active Phaser ring.
        surface.style.visibility = diagnosticsOpen || layer.hasAttribute("data-cursor-stalled") ? "" : "hidden";
      }
      engine?.feed(x, y, holdMs);
      if (target.ownerDocument === document) {
        if (!fired && engine?.progress) target.style.setProperty("--dwell-fill", String(engine.progress));
        else target.style.removeProperty("--dwell-fill");
      }
      return point4;
    },
    // Existing feed/hold state only. No extra animation, hit test, click or timeout.
    stockProgress(id) {
      return cfg.inputProfile === "stock" && !document.hidden ? stock.progress(id) : null;
    },
    p2Remaining(id) {
      if (!current2 || pointerId !== id || document.hidden) return 1;
      if (fired) return 0;
      // Embedded Undo and Library use the existing hold start and duration, no inline CSS.
      // Grip, carry/drop and ordinary targets already write their true fraction.
      const elapsed = current2.ownerDocument === document
        ? Number(current2.style.getPropertyValue("--dwell-fill"))
        : (performance.now() - started) / holdMs;
      return Number.isFinite(elapsed) ? 1 - Math.min(1, Math.max(0, elapsed)) : 1;
    },
    guardLessonExit(button, cursors2) {
      if (cfg.inputProfile === "stock") {
        stock.lock(button);
        return;
      }
      const hand = cursors2.find((cursor2) => cursor2.pointerId === pointerId && cursor2.landmarks && cursor2.armed);
      if (!hand) return;
      const box = button.getBoundingClientRect();
      const { x, y } = hand.point;
      if (inside(box, x * Math.max(1, innerWidth - 1), y * Math.max(1, innerHeight - 1))) {
        clear();
        fired = box;
      }
    },
    clear,
    manual(target) {
      if (cfg.inputProfile === "stock") stock.lock(target,true);
      else if (current2 === target) {
        fired = hostBox(target);
        clear();
      }
    },
    dispose() {
      stock.reset();
      if (hauling) toolbar?.finishCarry("loss");
      hauling = void 0;
      clear();
      engine?.dispose();
      surface?.remove();
      engine = void 0;
      layer = null;
      pointerId = void 0;
      fired = null;
    }
  };
}


var pinnedPressModes = ["chord-mouse", "pinch-index", "pinch-sphere", "pinch-chords", "point-pinch-chords", "dwell-fingertip"];
var pressModes = [.../* @__PURE__ */ new Set([...pinnedPressModes, ...Object.keys(presets.presets)])];
function settingsUI(root, bindings2, testers2, read, commit, calibrationReset, changed, showDiagnostics, readMenu, saveMenu, afterMenuHide) {
  const sheet2 = root.querySelector("#sheet");
  const choices2 = root.querySelector("#choices");
  const back = root.querySelector("#back");
  const apply3 = root.querySelector("#apply");
  const gear = root.querySelector("#settings");
  const compact = root.querySelector("#panel-toggle");
  let draft = { ...read() }, page = 0, group = "", range = null;
  let menu2 = { ...readMenu() };
  let advanced = false;
  const pageSize = 6;
  const groups = () => ({
    tester: {
      label: "App",
      options: [...testers2.values()].map((app) => [app.id, app.label]),
      current: () => draft.tester,
      select: (value) => {
        const app = testers2.get(value);
        if (app) chooseTester(draft, app, bindings2);
      }
    },
    view: {
      label: "Camera view",
      options: [["mirror", "Full-screen mirror"], ["pip", "Picture in picture"], ["none", "No mirror"]],
      current: () => draft.view,
      select: (value) => {
        draft.view = value;
      }
    },
    dwellHold: {
      label: "Dwell speed",
      options: dwellHolds.map((ms) => [String(ms), `${ms} ms`]),
      current: () => String(menu2.hold),
      select: (value) => {
        menu2.hold = Number(value);
      }
    },
    menuAway: {
      label: "Close menu after hand leaves",
      options: menuTimeouts.map((ms) => [String(ms), `${ms / 1e3} s`]),
      current: () => String(menu2.away),
      select: (value) => {
        menu2.away = Number(value);
      }
    },
    delegate: {
      label: "Hand tracking processor",
      options: delegates.map((value) => [value, processor(value)]),
      current: () => draft.delegate,
      select: (value) => {
        draft.delegate = value;
      }
    },
    scene: {
      label: "Overlay",
      options: draft.touch ? HAND_LOOKS.map(({ id, label }) => [id, label]) : [["skeleton", "21-landmark wireframe"], ["anatomy", "Anatomy"], ["none", "Cursor only"]],
      current: () => draft.scene,
      select: (value) => {
        draft.scene = draft.touch ? requireLook(HAND_LOOKS, value, "hand").id : value;
      }
    },
    ...draft.touch ? {
      pointer: {
        label: "Cursor look",
        options: CURSOR_LOOKS.map(({ id, label }) => [id, label]),
        current: () => draft.pointer,
        select: (value) => {
          draft.pointer = requireLook(CURSOR_LOOKS, value, "cursor").id;
        }
      },
      scheme: {
        label: "Touch scheme",
        options: Object.keys(bindings2.schemes).map((id) => [id, id]),
        current: () => draft.scheme,
        select: (id) => {
          if (draft.scheme === id) return;
          const selected = bindings2.schemes[id];
          draft.scheme = id;
          draft.source = selected.source;
          draft.cursor = selected.cursor === 5 ? "knuckle" : "tip";
          Object.assign(draft, defaultCurlControls(selected));
          render2();
        }
      },
      ...draft.scheme === bindings2.touchTiming.scheme ? {
        timing: {
          label: "Touch timing",
          options: Object.entries(bindings2.touchTiming.presets).map(([id, preset]) => [id, preset.label]),
          current: () => draft.timing,
          select: (value) => chooseTouchTiming(draft, bindings2, value)
        }
      } : {},
      source: {
        label: "Gesture source",
        options: [["mediapipe", "MediaPipe"], ["geometry", "Geometry"]],
        current: () => draft.source,
        select: (value) => {
          draft.source = value === "geometry" ? "geometry" : "mediapipe";
        }
      },
      cueSounds: {
        label: "Audio",
        options: [["on", "On"], ["muted", "Muted"]],
        current: () => draft.cueSounds,
        select: (value) => {
          draft.cueSounds = value === "muted" ? "muted" : "on";
        }
      },
      tapOnPoint: {
        label: "Buttons act as soon as you point",
        options: [["on", "On"], ["off", "Off"]],
        current: () => draft.tapOnPoint,
        select: (value) => {
          draft.tapOnPoint = value === "off" ? "off" : "on";
        }
      }
    } : { preset: {
      label: "Press mode",
      options: pressModes.map((id) => [id, presets.presets[id].label ?? id]),
      current: () => draft.preset,
      select: (value) => {
        draft.preset = value;
      }
    } },
    predictor: {
      label: "Predictor",
      options: draft.touch ? [["rapier-desp", "Rapier + DESP"]] : [["none", "Off"], ["desp", "DESP"], ["rapier-desp", "Rapier + DESP"]],
      current: () => draft.predictor,
      select: (value) => {
        draft.predictor = value;
      }
    },
    clip: {
      label: "Hand source",
      options: Object.entries(clips),
      current: () => draft.clip,
      select: (value) => {
        draft.clip = value;
      }
    },
    cursor: {
      label: "Cursor anchor",
      options: [
        ...draft.touch ? [] : [["", "From press mode"]],
        ...Object.entries(cursors).filter(([id]) => !draft.touch || id === "tip" || id === "knuckle").map(([id, c]) => [id, c.label])
      ],
      current: () => draft.cursor,
      select: (value) => {
        draft.cursor = value;
      }
    }
  });
  function button(label, key, action) {
    const el = document.createElement("wa-button");
    el.setAttribute("type", "button");
    el.setAttribute("appearance", "outlined");
    el.className = "choice";
    el.dataset.choice = key;
    el.dataset.dwell = "";
    el.textContent = label;
    el.addEventListener("click", (event) => {
      if ((a30Primary(event, el) || cfg.inputProfile === "legacy" && event.button === 0) && !el.hasAttribute("disabled")) action();
    });
    return el;
  }
  function dirty() {
    apply3.toggleAttribute("disabled", JSON.stringify(draft) === JSON.stringify(read()) && menu2.hold === readMenu().hold && menu2.away === readMenu().away);
  }
  function slider(key, label, max, step, unit3) {
    const title = document.createElement("h3");
    const row = document.createElement("div");
    row.className = "range";
    const input = document.createElement("input");
    input.type = "range";
    const minimum = key === "picture" ? 10 : key === "leadMs" && draft.touch ? 1 : 0;
    input.min = String(minimum);
    input.max = String(max);
    input.step = String(step);
    input.setAttribute("aria-label", label);
    const display = () => {
      input.value = String(draft[key]);
      const off = (key === "gestureLeadMs" || key === "leadMs") && draft[key] === 0;
      title.textContent = `${label} \xB7 ${off ? "Off" : `${draft[key]}${unit3}`}`;
    };
    const update = (n) => {
      draft[key] = Math.max(minimum, Math.min(max, n));
      if (key === "leadMs") draft.leadOverride = true;
      display();
      dirty();
    };
    display();
    input.addEventListener("input", () => update(input.valueAsNumber));
    const point4 = (event) => {
      const r = input.getBoundingClientRect();
      update(Math.round((event.clientX - r.left) / Math.max(1, r.width) * max / step) * step);
    };
    input.addEventListener("pointerdown", (event) => {
      if (!event.isTrusted && event.button === 0) {
        range = input;
        point4(event);
      }
    });
    input.addEventListener("pointermove", (event) => {
      if (range === input && event.buttons & 1) point4(event);
    });
    input.addEventListener("pointerup", () => {
      range = null;
    });
    input.addEventListener("pointercancel", () => {
      range = null;
    });
    row.append(
      button("\u2212", `${key}-less`, () => update(draft[key] - step)),
      input,
      button("+", `${key}-more`, () => update(draft[key] + step))
    );
    row.firstElementChild?.setAttribute("aria-label", `Decrease ${label}`);
    row.lastElementChild?.setAttribute("aria-label", `Increase ${label}`);
    choices2.append(title, row);
  }
  function render2() {
    choices2.replaceChildren();
    choices2.scrollTop = 0;
    back.hidden = !group && !advanced;
    const list = groups();
    if (!group) {
      const basic = ["dwellHold", "view", "cueSounds", "tapOnPoint", "menuAway", "tester"];
      const rows = advanced ? Object.entries(list).filter(([id]) => !basic.includes(id)) : basic.filter((id) => id in list).map((id) => [id, list[id]]);
      for (const [key, item] of rows) {
        const current2 = item.options.find(([value]) => value === item.current())?.[1] ?? item.current();
        choices2.append(button(`${item.label} \xB7 ${current2}`, key, () => {
          group = key;
          page = 0;
          render2();
        }));
      }
      choices2.append(advanced ? button("Show diagnostics", "diagnostics", () => {
        toggle(false);
        showDiagnostics();
      }) : button("Advanced", "advanced", () => {
        advanced = true;
        render2();
      }));
    } else {
      const item = list[group];
      const heading = document.createElement("h3");
      heading.textContent = item.label;
      choices2.append(heading);
      for (const [value, label] of item.options.slice(page * pageSize, (page + 1) * pageSize)) {
        const el = button(label, value, () => {
          item.select(value);
          if (!el.isConnected) return;
          choices2.querySelectorAll("[data-group-option]").forEach((sibling) => sibling.setAttribute("aria-pressed", String(sibling === el)));
          dirty();
        });
        el.dataset.groupOption = "";
        el.setAttribute("aria-pressed", String(item.current() === value));
        choices2.append(el);
      }
      if (item.options.length > pageSize) {
        const row = document.createElement("div");
        row.className = "pagination";
        const prev = button("Previous choices", "previous", () => {
          page--;
          render2();
        });
        const next = button("More choices", "next", () => {
          page++;
          render2();
        });
        prev.toggleAttribute("disabled", page === 0);
        next.toggleAttribute("disabled", (page + 1) * pageSize >= item.options.length);
        row.append(prev, next);
        choices2.append(row);
      }
      if (group === "view") {
        slider("picture", "Mirror strength", 100, 10, "%");
        slider("overscan", "Edge reach", 60, 5, "%");
      }
      if (group === "scheme") {
        slider("touchRadiusPx", "Tap steadying radius", 80, 1, " px");
        slider("liftRewindMs", "Finish at the point before opening", 250, 5, " ms");
        const curl = bindings2.schemes[draft.scheme].interaction.curl;
        if (curl?.early && draft.inputProfile!=="stock") slider("gestureLeadMs", "Early gesture lead", 75, 1, " ms");
        if (curl?.adaptation && profileChoices.enabled) {
          const adapt = button("Adapt curl to each hand", "adapt-curl", () => {
            draft.adaptCurl = !draft.adaptCurl;
            adapt.setAttribute("aria-pressed", String(draft.adaptCurl));
            dirty();
          });
          adapt.setAttribute("aria-pressed", String(draft.adaptCurl));
          choices2.append(adapt);
          const reset = draft.scheme === read().scheme ? calibrationReset() : void 0;
          if (reset) choices2.append(button("Reset curl calibration", "reset-curl-calibration", reset));
        }
      }
      if (group === "predictor") slider("leadMs", "Lookahead", 300, draft.touch ? 1 : 10, " ms");
    }
    dirty();
  }
  function toggle(open) {
    if (open) {
      draft = { ...read() };
      menu2 = { ...readMenu() };
      group = "";
      advanced = false;
      render2();
    }
    range = null;
    sheet2.hidden = !open;
    gear.setAttribute("aria-expanded", String(open));
    compact.setAttribute("aria-expanded", String(open));
    changed();
  }
  gear.addEventListener("click", (event) => {
    if (event.button === 0) toggle(true);
  });
  compact.addEventListener("click", (event) => {
    if (event.button === 0) afterMenuHide(() => toggle(true), event.isTrusted);
  });
  const closeSheet = root.querySelector("#close");
  closeSheet.dataset.dwell = "";
  closeSheet.addEventListener("click", (event) => {
    if (a30Primary(event, closeSheet) || cfg.inputProfile === "legacy" && event.button === 0) toggle(false);
  });
  for (const [id, direction] of [["sheet-up", -1], ["sheet-down", 1]]) {
    root.querySelector(`#${id}`).addEventListener("click", () => {
      choices2.scrollTop += direction * Math.max(72, choices2.clientHeight / 2);
    });
  }
  back.dataset.dwell = "";
  back.addEventListener("click", (event) => {
    if (!a30Primary(event, back) && !(cfg.inputProfile === "legacy" && event.button === 0)) return;
    if (group) group = "";
    else advanced = false;
    render2();
  });
  apply3.dataset.dwell = "";
  apply3.addEventListener("click", (event) => {
    if ((!a30Primary(event, apply3) && !(cfg.inputProfile === "legacy" && event.button === 0)) || apply3.hasAttribute("disabled")) return;
    toggle(false);
    queueMicrotask(() => {
      saveMenu(menu2);
      commit(draft, event.isTrusted);
    });
  });
  sheet2.addEventListener("wheel", (event) => {
    if (!event.isTrusted) choices2.scrollTop += event.deltaY;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !sheet2.hidden) toggle(false);
  });
}


function panelAction(control, activate) {
  let touch;
  let handledTouch = false;
  control.addEventListener("pointerdown", (event) => {
    handledTouch = false;
    touch = event.isTrusted && event.pointerType === "touch" && event.isPrimary ? event : void 0;
  });
  control.addEventListener("pointercancel", () => {
    touch = void 0;
  });
  control.addEventListener("pointermove", (event) => {
    if (touch?.pointerId === event.pointerId && Math.hypot(event.clientX - touch.clientX, event.clientY - touch.clientY) > 8) {
      touch = void 0;
    }
  });
  control.addEventListener("pointerup", (event) => {
    if (!touch || touch.pointerId !== event.pointerId || !event.isTrusted) return;
    const { left, top, right, bottom } = control.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    touch = void 0;
    if (x < left || x >= right || y < top || y >= bottom) return;
    handledTouch = true;
    requestAnimationFrame(() => { if (!control.closest(a38Inactive)) activate(); });
  });
  control.addEventListener("click", (event) => {
    if (!a30Primary(event,control) && !(cfg.inputProfile === "legacy" && event.button === 0)) return;
    if ((!event.isTrusted || !event.detail || !handledTouch) && !control.closest(a38Inactive)) activate();
  });
}
function floatingPanel(panel, grip, fold, label, defaultFolded = () => false, resize2, control) {
  const motion = control && "move" in control ? control : void 0;
  const button = control && "tap" in control ? control : void 0;
  const key = `ml3.${panel.id}.layout`;
  const widths = [500, 680, 320];
  const foldIcon = fold?.querySelector("wa-icon");
  let state = {};
  if (!motion) try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (saved?.position && Number.isFinite(saved.position.x) && Number.isFinite(saved.position.y)) {
      state.position = saved.position;
    }
    if (typeof saved?.folded === "boolean") state.folded = saved.folded;
    if (typeof saved?.size === "number" && widths[saved.size] !== void 0) state.size = saved.size;
  } catch {
  }
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
    }
  };
  let drag;
  const place = () => {
    if (panel.hidden) return;
    const { width, height } = panel.getBoundingClientRect();
    if (!width || !height) return;
    const margin2 = 6;
    const clamp3 = (p, extent, limit) => Math.round(
      Math.min(Math.max(margin2, limit - extent - margin2), Math.max(margin2, p))
    );
    if (!state.position) panel.removeAttribute("data-placed");
    const rect = panel.getBoundingClientRect();
    const position = state.position ?? rect;
    const clamped = { x: clamp3(position.x, width, innerWidth), y: clamp3(position.y, height, innerHeight) };
    const placed = !drag && button ? button.place(clamped, width, height) : clamped;
    panel.style.setProperty("--panel-x", `${placed.x}px`);
    panel.style.setProperty("--panel-y", `${placed.y}px`);
    panel.dataset.placed = "";
  };
  const refresh2 = () => {
    const folded = state.folded ?? defaultFolded();
    panel.toggleAttribute("data-folded", folded);
    fold?.setAttribute("aria-expanded", String(!folded));
    fold?.setAttribute("aria-label", folded ? `Expand ${label}` : `Fold ${label}`);
    foldIcon?.setAttribute("name", folded ? "expand" : "compress");
    if (resize2) panel.style.setProperty("--sheet-width", `${widths[state.size ?? 0]}px`);
    place();
  };
  if (fold) panelAction(fold, () => {
    state.folded = !panel.hasAttribute("data-folded");
    save();
    refresh2();
  });
  if (resize2) panelAction(resize2, () => {
    state.size = ((state.size ?? 0) + 1) % widths.length;
    save();
    refresh2();
  });
  grip.addEventListener("pointerdown", (event) => {
    if (drag || event.button !== 0 || a38DispatchingDwell) return;
    if (button && !event.isTrusted && event.pointerType !== "touch") return;
    if (motion && (!event.isPrimary || !motion.begin(event))) return;
    const rect = panel.getBoundingClientRect();
    drag = {
      id: event.pointerId,
      dx: event.clientX - rect.x,
      dy: event.clientY - rect.y,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      trusted: event.isTrusted
    };
    if (event.isTrusted) {
      if (motion) grip.setPointerCapture(event.pointerId);
      else panel.dataset.dragging = "";
    }
    event.preventDefault();
  });
  function moveTo(event) {
    if (!drag) return;
    if ((motion || button) && !drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < (motion?.slop ?? 10)) return;
    drag.moved = true;
    const position = { x: event.clientX - drag.dx, y: event.clientY - drag.dy };
    if (motion) motion.move(position);
    else {
      state.position = position;
      place();
    }
  }
  window.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId || drag.trusted !== event.isTrusted) return;
    if (!event.buttons) {
      finish();
      return;
    }
    moveTo(event);
  }, true);
  function finish(event) {
    if (!drag || event && (drag.id !== event.pointerId || drag.trusted !== event.isTrusted)) return;
    if (motion) {
      const release = event?.type === "pointerup" ? event : void 0;
      if (release) moveTo(release);
      const held = drag;
      drag = void 0;
      if (held.trusted && grip.hasPointerCapture(held.id)) grip.releasePointerCapture(held.id);
      motion.finish(held.moved, release);
      return;
    }
    const tap = button && !drag.moved && event?.isTrusted && event.type === "pointerup" && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 10;
    const moved = drag.moved;
    drag = void 0;
    delete panel.dataset.dragging;
    if (!button || moved) {
      save();
      if (button) place();
    }
    if (tap) button.tap();
  }
  if (button) grip.addEventListener("click", (event) => {
    if (!event.detail && !drag) button.tap();
  });
  window.addEventListener("pointerup", finish, true);
  window.addEventListener("pointercancel", finish, true);
  window.addEventListener("blur", () => finish());
  if (motion) {
    grip.addEventListener("lostpointercapture", finish);
    return () => finish();
  }
  window.addEventListener("resize", refresh2);
  new ResizeObserver(place).observe(panel);
  refresh2();
  return refresh2;
}


var storageKey = "ml3.hand-controls";
var HandControls = class extends HTMLElement {
  dialog = document.createElement("dialog");
  constructor() {
    super();
    this.dialog.setAttribute("part", "dialog");
    this.dialog.setAttribute("aria-label", "Hand controls");
    this.dialog.append(document.createElement("slot"));
    this.attachShadow({ mode: "open" }).append(this.dialog);
  }
  get open() {
    return this.dialog.open;
  }
};
customElements.define("hand-controls", HandControls);
function readMenuPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    return {
      hold: dwellHolds.find((value) => value === saved.hold) ?? dwellHolds[0],
      away: menuTimeouts.find((value) => value === saved.away) ?? menuTimeouts[0]
    };
  } catch {
    return { hold: dwellHolds[0], away: menuTimeouts[0] };
  }
}
function saveMenuPreferences(value) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
  }
}
function placeClearOfApp(frame3, position, width, height, bounds, normal, preview) {
  const doc = frame3.contentDocument;
  const view = doc?.defaultView;
  const frameRect = frame3.getBoundingClientRect();
  const selectors = avoidedControls(cfg.tester);
  const controls = !doc || !view ? [] : Array.from(doc.querySelectorAll(selectors)).flatMap((element2) => {
    const style = view.getComputedStyle(element2);
    const rect = element2.getBoundingClientRect();
    if (!rect.width || !rect.height || style.visibility === "hidden" || style.display === "none" || style.opacity === "0" || rect.right <= 0 || rect.bottom <= 0 || rect.left >= frameRect.width || rect.top >= frameRect.height) return [];
    return [{
      left: rect.left + frameRect.x,
      right: rect.right + frameRect.x,
      top: rect.top + frameRect.y,
      bottom: rect.bottom + frameRect.y
    }];
  });
  if (preview) controls.push({
    left: Math.floor(preview.left),
    right: Math.ceil(preview.left + preview.width),
    top: Math.floor(preview.top),
    bottom: Math.ceil(preview.top + preview.height)
  });
  const fits = ({ x, y }) => !controls.some((rect) => x < rect.right && x + width > rect.left && y < rect.bottom && y + height > rect.top);
  if (fits(position)) return position;
  const xs = /* @__PURE__ */ new Set([position.x, bounds.x, bounds.x + bounds.w]);
  const ys = /* @__PURE__ */ new Set([position.y, bounds.y, bounds.y + bounds.h]);
  for (const rect of controls) {
    xs.add(rect.left - width);
    xs.add(rect.right);
    ys.add(rect.top - height);
    ys.add(rect.bottom);
  }
  const legal = (values, lo, span, origin) => [...values].filter((v) => v >= lo && v <= lo + span).sort((a, b) => Math.abs(a - origin) - Math.abs(b - origin));
  const horizontal = legal(xs, bounds.x, bounds.w, position.x);
  const vertical = legal(ys, bounds.y, bounds.h, position.y);
  if (normal === "x") {
    for (const x of horizontal) for (const y of vertical) if (fits({ x, y })) return { x, y };
    return void 0;
  }
  if (normal === "y") {
    for (const y of vertical) for (const x of horizontal) if (fits({ x, y })) return { x, y };
    return void 0;
  }
  let nearest;
  let distance9 = Infinity;
  for (const x of horizontal) {
    if (Math.abs(x - position.x) >= distance9) break;
    for (const y of vertical) {
      const delta2 = Math.hypot(x - position.x, y - position.y);
      if (delta2 >= distance9) break;
      if (fits({ x, y })) {
        nearest = { x, y };
        distance9 = delta2;
        break;
      }
    }
  }
  return nearest;
}
function floatingMenu(button, menu2, readAway) {
  let timer;
  let openedByDwell = false;
  let dwellOpen = false;
  function clearTimer() {
    clearTimeout(timer);
    timer = void 0;
  }
  function close() {
    clearTimer();
    if (!menu2.open) return;
    openedByDwell = false;
    menu2.dialog.close();
    button.setAttribute("aria-expanded", "false");
    menu2.dispatchEvent(new Event("wa-after-hide", { bubbles: true, composed: true }));
  }
  function toggle() {
    if (menu2.open) {
      close();
      return;
    }
    const rect = button.getBoundingClientRect();
    const margin2 = 6, width = Math.min(288, innerWidth - 2 * margin2);
    const height = Math.min(244, innerHeight - 2 * margin2);
    const topHalf = rect.top + rect.height / 2 <= innerHeight / 2;
    const verticalRoom = topHalf ? innerHeight - rect.bottom : rect.top;
    const align = rect.left + rect.width / 2 <= innerWidth / 2 ? rect.right + 8 : rect.left - width - 8;
    const x = verticalRoom >= height + 8 ? rect.left : align;
    const y = topHalf ? rect.bottom + 8 : rect.top - height - 8;
    menu2.style.setProperty("--menu-x", `${Math.max(margin2, Math.min(x, innerWidth - width - margin2))}px`);
    menu2.style.setProperty("--menu-top", `${Math.max(margin2, Math.min(y, innerHeight - height - margin2))}px`);
    openedByDwell = dwellOpen;
    dwellOpen = false;
    menu2.dialog.show();
    button.setAttribute("aria-expanded", "true");
    menu2.dispatchEvent(new Event("wa-show", { bubbles: true, composed: true }));
  }
  button.addEventListener("ml3-dwell", () => {
    dwellOpen = true;
  });
  function dismiss() {
    close();
    button.focus();
  }
  menu2.querySelector("#menu-close")?.addEventListener("click", (event) => {
    if (event.button === 0) dismiss();
  });
  document.addEventListener("keydown", (event) => {
    if (menu2.open && event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      dismiss();
    }
  });
  menu2.addEventListener("pointerenter", (event) => {
    if (event.isTrusted) clearTimer();
  });
  function hover(point4) {
    if (!menu2.open || !openedByDwell) return;
    const box = menu2.dialog.getBoundingClientRect();
    if (point4 && point4.x >= box.left && point4.x < box.right && point4.y >= box.top && point4.y < box.bottom) {
      clearTimer();
    } else if (timer === void 0) {
      timer = setTimeout(close, readAway());
    }
  }
  function afterHide(action) {
    close();
    action();
  }
  return { toggle, close, hover, afterHide, get manualOpen() {
    return menu2.open && !openedByDwell;
  } };
}


init_touch_overlays();


function keepCursorAbove(layer) {
  layer.setAttribute("aria-hidden", "true");
  if (typeof layer.showPopover !== "function") return () => {
  };
  layer.setAttribute("popover", "manual");
  const raise2 = () => {
    if (!layer.isConnected) return;
    if (layer.matches(":popover-open")) layer.hidePopover();
    layer.showPopover();
  };
  const onOpening = (event) => {
    if (event.target !== layer && event.newState === "open") queueMicrotask(raise2);
  };
  const onComponentShow = () => queueMicrotask(raise2);
  const observer = new MutationObserver((records) => {
    if (records.some((record3) => record3.target instanceof HTMLDialogElement && record3.target.open)) raise2();
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });
  document.addEventListener("beforetoggle", onOpening, true);
  document.addEventListener("toggle", onOpening, true);
  document.addEventListener("wa-show", onComponentShow, true);
  document.addEventListener("wa-after-show", onComponentShow, true);
  raise2();
  return () => {
    observer.disconnect();
    document.removeEventListener("beforetoggle", onOpening, true);
    document.removeEventListener("toggle", onOpening, true);
    document.removeEventListener("wa-show", onComponentShow, true);
    document.removeEventListener("wa-after-show", onComponentShow, true);
    if (layer.matches(":popover-open")) layer.hidePopover();
  };
}
function cursorBackup(layer, stallMs) {
  const root = document.createElement("div");
  root.dataset.cursorBackup = "";
  root.hidden = true;
  const line = document.createElement("div");
  line.textContent = "Cursor renderer stalled. Backup cursors active.";
  root.append(line);
  layer.append(root);
  const rings = [];
  let lastPaint = 0;
  let hadHands = false;
  let freshSince = performance.now();
  return {
    draw(paints, cursors2, pixel, size) {
      const now = performance.now();
      const tracked = cursors2.filter((cursor2) => cursor2.landmarks);
      if (paints !== lastPaint || !hadHands) freshSince = now;
      hadHands = tracked.length > 0;
      lastPaint = paints;
      root.hidden = !hadHands || now - freshSince < stallMs;
      layer.toggleAttribute("data-cursor-stalled", !root.hidden);
      if (root.hidden) return;
      while (rings.length < tracked.length) {
        const ring2 = document.createElement("i");
        root.append(ring2);
        rings.push(ring2);
      }
      rings.forEach((ring2, index) => {
        const cursor2 = tracked[index];
        ring2.hidden = !cursor2;
        if (!cursor2) return;
        const { x, y } = pixel(dwell.stockProgress(cursor2.pointerId) === null ? cursor2.visualPoint ?? cursor2.point : cursor2.point);
        ring2.dataset.state = cursorCue(cursor2);
        ring2.style.left = `${x}px`;
        ring2.style.top = `${y}px`;
      });
    }
  };
}


var stageNames = ["See", "Stabilize", "Predict", "Model", "Interpret", "Bind", "Deliver", "Show"];
function createStages(strip, reason, dots) {
  const status = /* @__PURE__ */ new Map();
  let selected = "See";
  for (const name of stageNames) {
    const button = document.createElement("wa-button");
    const text2 = document.createElement("span");
    const dot5 = document.createElement("span");
    button.setAttribute("type", "button");
    button.setAttribute("size", "s");
    button.setAttribute("appearance", "outlined");
    button.dataset.stage = name;
    button.dataset.dwell = "";
    button.append(name, text2);
    text2.className = "state";
    button.addEventListener("click", (event) => {
      if (!a30Primary(event, button) && !(cfg.inputProfile === "legacy" && event.button === 0)) return;
      selected = name;
      reason.textContent = status.get(name)?.reason ?? "";
    });
    strip.append(button);
    dot5.className = "state";
    dot5.setAttribute("role", "img");
    dots.append(dot5);
    status.set(name, { button, text: text2, dot: dot5, reason: "" });
  }
  return (name, state, note) => {
    const row = status.get(name);
    row.text.textContent = state;
    row.text.dataset.level = state;
    row.dot.dataset.level = state;
    row.dot.setAttribute("aria-label", `${name} ${state}`);
    row.reason = `${name} \xB7 ${note}`;
    row.button.title = note;
    if (selected === name && reason.textContent !== row.reason) reason.textContent = row.reason;
  };
}


import { isPillIcon } from "./pill-icon-runtime.js";
var emergency = ["menu"];
var geometry = layout_default.pillControls;
function record2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function validLook(value) {
  if (!record2(value) || value.kind !== "pose-menu-study" || value.version !== 3) return false;
  const member = (v, ...choices2) => typeof v === "string" && choices2.includes(v);
  return member(value.opening, "animated", "original", "reduced") && member(value.palette, "A", "B") && member(value.toolbar, "glass", "ink") && member(value.menu, "glass", "ink") && member(value.mapping, "fit", "stretch") && member(value.mirror, "mirror", "direct") && member(value.reach, "room", "short") && member(value.pip, "show", "hide") && member(value.cue, "silent", "wood") && member(value.dock, ...Object.keys(layout_default.pillSnap.targets), "free") && [value.dockX, value.dockY, value.pipX, value.pipY].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1) && typeof value.dwellMs === "number" && Number.isInteger(value.dwellMs) && value.dwellMs >= geometry.minDwellMs && value.dwellMs <= geometry.maxDwellMs;
}
async function readShellLook(fetchLook) {
  try {
    const value = await fetchLook();
    if (validLook(value)) return { ...value, recovery: false };
  } catch {
  }
  const fallback = layout_default.lookRecovery;
  if (!validLook(fallback)) throw new Error("Invalid embedded recovery settings");
  return { ...fallback, recovery: true };
}
function registry(ops, open) {
  const actions = /* @__PURE__ */ new Map();
  actions.set("interactions", {
    run: ops.interactions,
    immediate: () => true,
    face: () => ops.paused() ? { mode: 1, label: "Play", detail: "Resume touches", pressed: true } : { label: "Pause", detail: "Pause touches", pressed: false }
  });
  actions.set("camera", {
    run: ops.camera,
    immediate: ops.cameraOn,
    face: () => ops.cameraOn() ? { label: "Stop camera", detail: "Stop camera", pressed: true } : { mode: 1, label: "Tap to start", detail: "Tap to start camera", pressed: false }
  });
  let firstMirrorView, mirrorCycled = false;
  actions.set("mirror", {
    run: ops.mirror,
    face: () => {
      const view = ops.read().view;
      if (document.body.classList.contains("hand-board")) {
        if (firstMirrorView === void 0) firstMirrorView = view;
        else if (firstMirrorView !== view) mirrorCycled = true;
      }
      return {
        mode: view === "pip" && !mirrorCycled ? void 0 : { mirror: 1, pip: 2, none: 3 }[view],
        label: "View",
        detail: "Camera view: " + { mirror: "Full", pip: "Window", none: "Hidden" }[view]
      };
    }
  });
  actions.set("rotate", {
    run: ops.rotate,
    face: () => ({ label: "Switch", detail: "Switch camera", disabled: !ops.cameraOn() })
  });
  actions.set("audio", {
    run: ops.audio,
    face: () => {
      const on = ops.read().cueSounds === "on";
      return { mode: on ? 1 : void 0, label: "Audio", detail: on ? "Mute audio" : "Enable audio", pressed: on };
    }
  });
  actions.set("menu", { run: open, face: () => ({ label: "Menu" }) });
  return actions;
}
function select(look, actions) {
  const fallback = (reason) => ({ ids: emergency, message: reason + " Using Menu." });
  if (look.recovery) return fallback("Could not read the look file.");
  const p = look.pill;
  if (!record2(p) || !record2(p.layouts) || typeof p.default !== "string" || !p.default.trim() || !Object.hasOwn(p.layouts, p.default)) return fallback("No matching toolbar layout.");
  const raw = p.layouts[p.default];
  if (!Array.isArray(raw) || !raw.length) return fallback("Invalid toolbar layout.");
  const ids = [], notes = /* @__PURE__ */ new Set();
  const max = geometry.actionLimit;
  if (raw.length > max) notes.add("first " + max + " only");
  for (const id of raw.slice(0, max)) {
    if (typeof id !== "string" || !actions.has(id)) notes.add("unknown removed");
    else if (ids.includes(id)) notes.add("duplicate removed");
    else ids.push(id);
  }
  if (!ids.includes("menu")) ids.push("menu");
  return { ids, message: notes.size ? "Toolbar: " + [...notes].join(", ") + "." : "" };
}
function pillIconPolicy(look) {
  const p = record2(look.pill) ? look.pill : {};
  const notes = /* @__PURE__ */ new Set();
  const selected = p.iconSet === "system" ? "system" : "phosphor";
  if (p.iconSet !== "system" && p.iconSet !== "phosphor") notes.add("invalid iconSet");
  const sets = record2(p.iconSets) ? p.iconSets : {};
  const entry = sets[selected];
  const values = record2(entry) ? entry : {};
  const first = record2(values.icons) ? values.icons : {};
  const alt = record2(values.iconsAlt) ? values.iconsAlt : {};
  const defaults3 = record2(values.iconDefaults) ? values.iconDefaults : {};
  const tagged = (v) => typeof v === "string" && isPillIcon(selected, v);
  function pick(id, mode) {
    const a = alt[id], fallback = defaults3[id];
    const desired = id === "mirror" && mode ? Array.isArray(a) ? a[mode - 1] : void 0 : mode ? a : first[id];
    if (tagged(desired)) return desired;
    notes.add(id + (mode ? ":" + mode : "") + " missing or invalid in " + selected);
    const safe = Array.isArray(fallback) ? fallback[id === "mirror" ? (mode ?? 1) - 1 : mode ?? 0] : fallback;
    if (tagged(safe)) return safe;
    notes.add(id + " has no valid fallback");
    return void 0;
  }
  return { selected, pick, notes };
}
function pillPresentation(look){
  const p=look?.pill;
  // Legacy values apply only where a nested field is absent.
  const style=p?.gripStyle===undefined && look?.gripStyle==="B" ? "side" : p?.gripStyle;
  const mode=p?.menuDisplay===undefined && look?.gripStyle==="A-compact" ? "icon" : p?.menuDisplay;
  return {
    gripStyle:["side","top"].includes(style)?style:"dots",
    menuDisplay:["icon","label"].includes(mode)?mode:"icon-label"
  };
}
function buildPill(pill, look, ops, toggle, ready, closePanel) {
  Object.assign(pill.dataset,pillPresentation(look));
  pill.dataset.hotbar="";
  const actions = registry(ops, toggle);
  let { ids, message: message2 } = select(look, actions);
  const icons = pillIconPolicy(look);
  for (const id of [...ids, "grip"]) {
    icons.pick(id);
    if (id === "mirror") for (const mode of [1, 2, 3]) icons.pick(id, mode);
    if (["interactions", "camera", "audio"].includes(id)) icons.pick(id, 1);
  }
  if ([...icons.notes].some((s) => s.endsWith("has no valid fallback") && !s.startsWith("grip "))) {
    ids = emergency;
    message2 = [message2, "Toolbar icon fallback incomplete. Using Menu."].filter(Boolean).join(" ");
  }
  const setIcon = (node, name) => {
    if (!name) {
      node.removeAttribute("name");
      node.toggleAttribute("hidden", true);
      return;
    }
    node.toggleAttribute("hidden", false);
    if (node.getAttribute("library") !== icons.selected) node.setAttribute("library", icons.selected);
    if (node.getAttribute("name") !== name) node.setAttribute("name", name);
  };
  const gripIcon = pill.querySelector("#grip wa-icon");
  if (gripIcon) setIcon(gripIcon, icons.pick("grip"));
  document.addEventListener("keydown", (event) => {
    if (event.isTrusted && ["Tab", "Enter", " ", "Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      pill.toggleAttribute("data-keyboard", true);
    }
  }, true);
  document.addEventListener("pointerdown", () => pill.removeAttribute("data-keyboard"), true);
  const buttons2 = /* @__PURE__ */ new Map();
  const warning = document.getElementById("pill-notice");
  const status = document.createElement("span");
  status.id = "pill-state";
  status.setAttribute("role", "status");
  status.hidden = true;
  const variables = {
    target: geometry.targetPx,
    width: geometry.widthPx,
    label: geometry.labelPx,
    icon: geometry.iconPx,
    state: geometry.statePx,
    note: geometry.notePx,
    "status-width": geometry.statusWidthPx
  };
  for (const [key, n] of Object.entries(variables)) pill.style.setProperty("--pill-" + key, String(n) + "px");
  function invoke(id, trusted, audible = "tool", owner) {
    const action = actions.get(id);
    if (!ready() || action.face().disabled || !(action.immediate?.() || ops.idle(owner,trusted))) return;
    const lesson=ops.practice?.();
    if(lesson && (id!=="menu" || lesson.target!=="menu" || lesson.menu!==menu2 ||
       !menu2.isConnected || !lesson.panel.hidden || lesson.panel.dataset.route!=="closed" ||
       (!trusted && owner===undefined)))return;
    if (id === "camera" && !ops.cameraOn() && !trusted) return;
    if (!trusted) pill.removeAttribute("data-keyboard");
    if (id !== "menu") closePanel();
    ops.accepted(() => action.run(trusted), id === "audio" ? null : audible);
    if(lesson && lesson===ops.practice?.() && !lesson.panel.hidden &&
       lesson.panel.dataset.route==="menu" && lesson.close?.isConnected)gmToolbar(lesson,"close");
  }
  for (const id of ids) {
    const b = document.createElement("wa-button");
    b.setAttribute("type", "button");
    b.setAttribute("appearance", id === "menu" ? "accent" : "plain");
    b.setAttribute("variant", id === "menu" ? "brand" : "neutral");
    b.id = id === "menu" ? id : "pill-" + id;
    b.dataset.action = id;
    b.dataset.dwell = "";
    if (id === "audio") b.dataset.a38Silent = "";
    const icon = document.createElement("wa-icon");
    icon.slot = "start";
    icon.setAttribute("aria-hidden", "true");
    b.append(icon, document.createElement("span"));
    b.addEventListener("click", (event) => {
      if ((!a30Primary(event,b) && !(cfg.inputProfile === "legacy" && event.button === 0)) || b.hidden || b.hasAttribute("disabled")) return;
      const owner = a30DwellTargets.get(b), audible = a30DwellTargets.has(b) ? "dwell" : "tool";
      queueMicrotask(() => {
        if (!b.hidden) invoke(id, event.isTrusted, audible, owner);
      });
    });
    buttons2.set(id, b);
    pill.append(b);
  }
  pill.append(status);
  const menu2 = buttons2.get("menu");
  menu2.setAttribute("aria-controls", "panel");
  menu2.setAttribute("aria-expanded", "false");
  pill.style.setProperty("--hotbar-count",String(ids.length));
  let visible = ids, fitKey = "", oldCamera;
  let lastIconNotice = "";
  function report() {
    const iconNotice = icons.notes.size ? "Toolbar icons: " + [...icons.notes].join("; ") + "." : "";
    if (iconNotice && iconNotice !== lastIconNotice) console.warn(iconNotice);
    lastIconNotice = iconNotice;
    const line = [message2, iconNotice].filter(Boolean).join(" ");
    if (line !== warning.textContent) warning.textContent = line;
    warning.hidden = !line;
  }
  report();
  const pxWidth = (message3) => (message3 ? geometry.statusWidthPx * 2 : geometry.statusWidthPx) + "px";
  function update() {
    for (const [id, b] of buttons2) {
      const face = actions.get(id).face(), icon = b.firstElementChild, label = b.lastElementChild;
      setIcon(icon, icons.pick(id, face.mode));
      if (label.textContent !== face.label) {
        label.textContent = face.label;
        b.setAttribute("aria-label", face.label);
      }
      if (face.pressed !== void 0 && b.getAttribute("aria-pressed") !== String(face.pressed)) {
        b.setAttribute("aria-pressed", String(face.pressed));
      }
      b.toggleAttribute("disabled", !!face.disabled);
      if(id==="camera"){
        b.toggleAttribute("data-tap-only",!ops.cameraOn());
        b.toggleAttribute("data-dwell",ops.cameraOn());
      }
      const title = face.detail ?? face.label;
      if (b.title !== title) b.title = title;
    }
    report();
    const line = ops.paused() ? ops.cameraOn() ? "Paused, camera on" : "Paused" : "";
    const comeback = "";
    const summary = [line, comeback].filter(Boolean).join(". ");
    pill.toggleAttribute("data-paused", ops.paused());
    const cameraChanged = oldCamera !== ops.cameraOn();
    oldCamera = ops.cameraOn();
    if (summary === status.textContent) return cameraChanged;
    status.textContent = summary;
    status.hidden = !summary;
    pill.toggleAttribute("data-note", !!summary);
    pill.style.setProperty("--pill-status-width", pxWidth(comeback));
    return true;
  }
  function show(next) {
    if (next.length === visible.length && next.every((id, i) => visible[i] === id)) return;
    const focused = document.activeElement;
    for (const [id, b] of buttons2) b.hidden = !next.includes(id);
    visible = next;
    pill.style.setProperty("--hotbar-count",String(next.length));
    pill.toggleAttribute("data-compact", next.length < ids.length);
    if (focused === menu2 || focused instanceof HTMLElement && focused.hidden && pill.contains(focused)) {
      menu2.focus({ preventScroll: true });
    }
    report();
  }
  function fewer() {
    const last=visible.filter(id=>id!=="menu").pop();
    if(!last)return false;
    show(visible.filter(id=>id!==last));
    return true;
  }
  function fit(vertical, refresh2) {
    const key = [vertical, innerWidth, innerHeight, pill.dataset.gripStyle, pill.dataset.menuDisplay, status.textContent].join(":");
    if (key === fitKey && !(refresh2 && visible.length < ids.length)) return;
    fitKey = key;
    pill.toggleAttribute("data-vertical", vertical);
    pill.toggleAttribute("data-single", ids.length === 1);
    show(ids);
    const margin2 = 2 * layout_default.pillSnap.edgeMarginPx;
    while (pill.offsetWidth > innerWidth - margin2 || pill.offsetHeight > innerHeight - margin2) {
      if (!fewer()) break;
    }
  }
  return {
    menu: menu2,
    update,
    fit,
    fewer,
    invoke,
    compact: () => visible.length < ids.length,
    overflow: () => ids.filter(id=>!visible.includes(id)),
    face: id=>actions.get(id).face(),
    displaced: (id) => ids.includes(id) && !visible.includes(id)
  };
}


var clip = (n, a, b) => Math.max(a, Math.min(b, n));
function fitTarget(p, b) {
  return { x: clip(p.x, b.x, b.x + b.w), y: clip(p.y, b.y, b.y + b.h) };
}
function rectangle(p, w, h) {
  return { left: p.x, top: p.y, right: p.x + w, bottom: p.y + h };
}
function edgeVertical(x, y, w, h) {
  return Math.min(x, w - x) < Math.min(y, h - y);
}
function pieces(boxes) {
  const out = [];
  const xs = [...new Set(boxes.flatMap((b) => [b.left, b.right]))].sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) {
    const left = xs[i - 1], right = xs[i];
    const ys = boxes.filter((b) => b.left < right && b.right > left).map((b) => [b.top, b.bottom]).sort((a, b) => a[0] - b[0]);
    let latest;
    for (const [top, bottom] of ys) {
      if (latest && top <= latest.bottom) latest.bottom = Math.max(latest.bottom, bottom);
      else {
        latest = { left, right, top, bottom };
        out.push(latest);
      }
    }
  }
  return out;
}
function settle(p, w, h, bounds, boxes, gap) {
  const target = fitTarget(p, bounds);
  const clear = (q) => !boxes.some((b) => q.x < b.right + gap - 1e-6 && q.x + w > b.left - gap + 1e-6 && q.y < b.bottom + gap - 1e-6 && q.y + h > b.top - gap + 1e-6);
  if (clear(target)) return { ...target, clear: true, overlap: 0 };
  const xs = /* @__PURE__ */ new Set([target.x, bounds.x, bounds.x + bounds.w]), ys = /* @__PURE__ */ new Set([target.y, bounds.y, bounds.y + bounds.h]);
  const add4 = (set, lo, span, ...n) => n.filter((v) => v >= lo && v <= lo + span).forEach((v) => set.add(v));
  for (const b of boxes) {
    add4(xs, bounds.x, bounds.w, b.left - gap - w, b.right + gap);
    add4(ys, bounds.y, bounds.h, b.top - gap - h, b.bottom + gap);
  }
  let best, dist3 = Infinity;
  const sq = (q) => (q.x - target.x) ** 2 + (q.y - target.y) ** 2;
  const closer = (q, d) => !best || d < dist3 - 1e-6 || Math.abs(d - dist3) <= 1e-6 && (q.y < best.y || q.y === best.y && q.x < best.x);
  const order = (s, n) => [...s].sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || a - b);
  for (const x of order(xs, target.x)) {
    if ((x - target.x) ** 2 > dist3) break;
    for (const y of order(ys, target.y)) {
      const q = { x, y }, d = sq(q);
      if (d > dist3 + 1e-6) break;
      if (closer(q, d) && clear(q)) {
        best = { ...q, clear: true, overlap: 0 };
        dist3 = d;
      }
    }
  }
  if (best) return best;
  const union = pieces(boxes);
  let area = Infinity;
  for (const b of boxes) {
    add4(xs, bounds.x, bounds.w, b.left - w, b.left, b.right - w, b.right);
    add4(ys, bounds.y, bounds.h, b.top - h, b.top, b.bottom - h, b.bottom);
  }
  for (const x of xs) for (const y of ys) {
    const overlap = union.reduce((a, b) => a + Math.max(0, Math.min(x + w, b.right) - Math.max(x, b.left)) * Math.max(0, Math.min(y + h, b.bottom) - Math.max(y, b.top)), 0);
    const q = { x, y }, d = sq(q);
    if (overlap < area - 1e-6 || Math.abs(overlap - area) <= 1e-6 && closer(q, d)) {
      best = { ...q, clear: false, overlap };
      area = overlap;
      dist3 = d;
    }
  }
  return best ?? { ...target, clear: false, overlap: 0 };
}
function extremeClear(target, w, h, b, boxes, gap, axis2, low) {
  const span = axis2 === "x" ? b.w : b.h, edge = b[axis2], extent = axis2 === "x" ? w : h;
  const candidates = [edge, edge + span, ...boxes.flatMap((o) => axis2 === "x" ? [o.left - gap - extent, o.right + gap] : [o.top - gap - extent, o.bottom + gap])].filter((n) => n >= edge && n <= edge + span).sort((x, y) => low ? x - y : y - x);
  for (const n of [...new Set(candidates)]) {
    const fence = axis2 === "x" ? { ...b, x: n, w: 0 } : { ...b, y: n, h: 0 };
    const v = settle({ ...target, [axis2]: n }, w, h, fence, boxes, gap);
    if (v.clear) return v;
  }
  return void 0;
}


var clip2 = (n) => Math.max(0, Math.min(1, n));
var px = (n) => String(n) + "px";
var current;
let hoverMode=controlPreset().cursor;
let zoneHands=true, zoneEditing=false;
function zoneKey(q){return [q.size,q.x,q.y].join(":")}
function setZoneHands(value){
  zoneHands=value;
  document.documentElement.dataset.handLayer=value?"shown":"cursor";
  refreshWristLabels?.();
}
function zoneCut(){
  // End against the old projection before accepting a different mapping.
  touchSession?.changeZone();
  dwell.clear();
}
var aspect = 0;
var refresh;
var shownPreview;
// Map canonical mirrored normalized coordinates. CSS pixels and backing pixels are distinct.
// Host input points are canonical mirrored coordinates. Zone x and y run
// from 0 to 1 over the spare travel in the displayed full-camera preview.
// Full, unmodified sensor coordinates. project/joint/screen take canonical
// mirrored input. Source sampling and CSS clipping use raw video orientation.
// Visual-only. Use a measured, canonical mirrored fingertip, never a prior prediction.
// project the returned point once via geometry.transport for the cursor alone.
function createCursorLead({horizonMs=33}={}){
 const horizon=Number.isFinite(horizonMs)?Math.max(0,Math.min(33,horizonMs)):0
 const tracks=new Map()
 const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)
 const clip=v=>Math.max(0,Math.min(1,v))
 const dot=(a,b)=>a.x*b.x+a.y*b.y
 const mag=v=>Math.hypot(v.x,v.y)
 const velocity=(p,q,dt)=>({x:(p.x-q.x)/dt,y:(p.y-q.y)/dt})
 const median=a=>a.sort((x,y)=>x-y)[2]
 function cut(id){tracks.delete(id)}
 function reset(){tracks.clear()}
 function sample({id,t,side,tip,palm,confirmed,inside,allowed,geometry:g}={}){
  const hold=reason=>({point:valid(tip)?{x:tip.x,y:tip.y}:null,dx:0,dy:0,leadMs:0,offsetPx:0,reason})
  if(!Number.isFinite(t)||t<0||(!Number.isSafeInteger(id)&&!(typeof id==='string'&&id))){reset();return hold('invalid')}
  if(!horizon||confirmed!==true||allowed!==true||inside!==true||!['Right','Left'].includes(side)||!valid(tip)||!g?.inside(tip,true)){
   cut(id);return hold(!horizon?'disabled':'ineligible')
  }
  for(const [k,q] of tracks)if(t-q.t>140||k!==id&&q.side===side)cut(k)
  const p=tracks.get(id),now={side,t,g,xy:g.screen(tip)}
  if(Array.isArray(palm)&&palm.length===5&&palm.every(valid))now.palm=palm.map(q=>g.screen(q))
  tracks.set(id,now)
  if(!p||p.side!==side||p.g!==g||t<=p.t||t-p.t>140)return hold('reset')
  const dt=t-p.t,v=now.v=velocity(now.xy,p.xy,dt),speed=mag(v)
  if(speed<=.0225)return hold('rest')
  if(speed>3||dt<1){cut(id);return hold('jump')}
  const prior=p.v?mag(p.v):0
  let gain=clip((speed-.0225)/.0525)
  if(prior>.0225){
    const cosine=dot(v,p.v)/(speed*prior)
    if(cosine<=0)return hold('reversal')
    gain*=Math.min(1,cosine*2)*Math.min(1,speed/prior)
  }
  if(now.palm&&p.palm){
    const shifts=now.palm.map((q,i)=>velocity(q,p.palm[i],dt))
    const bulk={x:median(shifts.map(d=>d.x)),y:median(shifts.map(d=>d.y))}
    if(mag(bulk)>.0225&&dot(v,bulk)<=0)return hold('conflict')
  }
  const step=Math.min(horizon,dt)*gain
  const leadMs=Math.min(step,18/speed)
  const delta={x:v.x*leadMs,y:v.y*leadMs}
  const point=g.inverse({x:now.xy.x+delta.x,y:now.xy.y+delta.y})
  if(!g.inside(point,true))return hold('edge')
  return {point,dx:point.x-tip.x,dy:point.y-tip.y,leadMs,offsetPx:mag(delta),reason:leadMs<Math.min(dt,horizon)?'bounded':'lead'}
 }
 return {sample,cut,reset}
}

// Pure presentation only. Inputs are already registered to the camera plane.
// The original cursor and all hand joints stay untouched for input and anatomy.
// Canonical input from this measurement only. Never feed output into touch or pose.
function createFluid(config={}){
 const tracks=new Map()
 const cap=Number.isFinite(config.maxPx)?Math.min(18,Math.max(0,config.maxPx)):18
 const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)
 const clamp=x=>Math.min(1,Math.max(0,x))
 const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y})
 const mag=a=>Math.hypot(a.x,a.y)
 const dot=(a,b)=>a.x*b.x+a.y*b.y
 const scale=(a,s)=>({x:a.x*s,y:a.y*s})
 const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y})
 const median=q=>q.sort((a,b)=>a-b)[2]
 function cut(id){tracks.delete(id)}
 function reset(){tracks.clear()}
 function paint(id,wall){
  const q=tracks.get(id),age=wall-q?.wall
  if(!q||!Number.isFinite(wall)||age<0||age>=120){cut(id);return null}
  const ms=Math.min(age,q.duration),d=add(q.bias,scale(q.step,ms))
  const n=mag(d),offsetPx=Math.min(cap,n)
  const point=q.g.inverse(add(q.xy,n>cap?scale(d,cap/n):d))
  if(!q.g.inside(point,true))return {point:{...q.tip},offsetPx:0,leadMs:0,reason:'edge'}
  return {point,offsetPx,leadMs:ms*q.gain*(n>cap?cap/n:1),reason:q.reason}
 }
 function sample({id,side,tip,palm,confirmed,inside,allowed,geometry:g,t,wall}={}){
  if(!Number.isFinite(t)||t<0||!Number.isFinite(wall)||(!Number.isSafeInteger(id)&&!(typeof id==='string'&&id))){reset();return null}
  if(confirmed!==true||inside!==true||allowed!==true||!['Right','Left'].includes(side)||!valid(tip)||!g?.inside(tip,true)){cut(id);return null}
  for(const [k,h] of tracks)if(wall-h.wall>=120||t-h.t>140||k!==id&&h.side===side)cut(k)
  const p=tracks.get(id),xy=g.screen(tip)
  const q={tip:{x:tip.x,y:tip.y},g,side,t,wall,xy,noise:.75,step:{x:0,y:0},bias:{x:0,y:0},gain:0,duration:0,reason:'fresh'}
  if(Array.isArray(palm)&&palm.length===5&&palm.every(valid))q.palm=palm.map(x=>g.screen(x))
  tracks.set(id,q)
  const dt=t-p?.t
  if(!p||side!==p.side||g!==p.g||wall<p.wall||dt<1||dt>140)return paint(id,wall)
  const v=scale(sub(xy,p.xy),1/dt),speed=mag(v)
  if(speed>3){q.reason='jump';return paint(id,wall)}
  q.v=v;q.noise=p.noise
  const prior=p.v?mag(p.v):0,travel=speed*(1000/15)
  const quiet=Math.min(1.5,.65+p.noise)
  if(prior>.0225&&dot(v,p.v)<=0){q.reason='turn';return paint(id,wall)}
  if(travel<=1.5){
    q.noise=p.noise+.15*(travel-p.noise)
    if(prior<=.0225){
      const error=sub(add(p.xy,p.bias),xy)
      q.bias=scale(error,Math.min(.72,quiet/Math.max(.001,mag(error))))
    }
    q.reason='rest';return paint(id,wall)
  }
  if(q.palm&&p.palm){
    const shifts=q.palm.map((x,i)=>sub(x,p.palm[i]))
    const bulk={x:median(shifts.map(d=>d.x)),y:median(shifts.map(d=>d.y))}
    if(mag(bulk)>.0225*dt&&dot(v,bulk)<=0){q.reason='conflict';return paint(id,wall)}
  }
  let gain=clamp((travel-1.5)/(2+2*quiet))
  if(prior>.0225)gain*=clamp(2*dot(v,p.v)/(speed*prior))*clamp(speed/prior)
  q.step=scale(v,gain);q.duration=Math.min(dt,1000/15);q.gain=gain;q.reason='motion'
  return paint(id,wall)
 }
 return {sample,paint,cut,reset}
}


function projectFluid(c,g,tracker,t,wall,allowed,clear,observe){
 const id=c.pointerId
 if(!(allowed&&c.landmarks?.length===21&&c.state==="open"&&c.dwellPose==="palm"&&
   c.armed&&c.sideConfirmed&&!c.disarmHolding&&!c.dwellOff&&!c.early&&!c.ignored&&c.inCrop===true)){
   tracker.cut(id);return c
 }
 const raw=i=>g.inverse({x:c.landmarks[i].x*g.width,y:c.landmarks[i].y*g.height})
 const point=observe?tracker.sample({t,id,side:c.handedness,tip:raw(c.fingertip??8),
     palm:[0,5,9,13,17].map(raw),confirmed:true,inside:true,allowed:true,geometry:g,wall})?.point
     :tracker.paint(id,wall)?.point
 if(!point||!g.inside(point))return c
 const p=g.transport(point),d=Math.hypot((p.x-c.point.x)*(g.width-1),(p.y-c.point.y)*(g.height-1))
 if(!Number.isFinite(d)||d<.01)return c
 if(d>18.001||!clear(c.point,p)){tracker.cut(id);return c}
 return {...c,visualPoint:p}
}

function presentHover(c,g,tracker,t,allowed,clear){
 const id=c.pointerId
 const ok=allowed&&c.landmarks?.length===21&&c.state==="open"&&c.dwellPose==="palm"&&
   c.armed&&c.sideConfirmed&&!c.disarmHolding&&!c.dwellOff&&!c.early&&!c.ignored&&c.inCrop===true
 if(!ok){tracker.cut(id);return c}
 const raw=i=>g.inverse({x:c.landmarks[i].x*g.width,y:c.landmarks[i].y*g.height})
 const tip=raw(c.fingertip??8)
 const r=tracker.sample({t,id,side:c.handedness,tip,palm:[0,5,9,13,17].map(raw),
  confirmed:true,inside:g.inside(tip),allowed:true,geometry:g})
 if(!(r?.leadMs>0&&r.point&&g.inside(r.point)))return c
 const p=g.transport(r.point)
 if(!clear(c.point,p)){tracker.cut(id);return c}
 return {...c,visualPoint:p}
}
function hoverPathClear(a,b){
 const doc=iframe.contentDocument,win=doc?.defaultView
 if(!win||iframe.inert||document.hidden)return false
 const r=iframe.getBoundingClientRect(),W=innerWidth-1,H=innerHeight-1
 const d=Math.hypot((b.x-a.x)*W,(b.y-a.y)*H)
 if(!Number.isFinite(d)||d<.01||d>36||r.width<=0||r.height<=0)return false
 function canvasAt(x,y){
   if(document.elementFromPoint(x,y)!==iframe)return false
   const element=doc.elementFromPoint((x-r.left)*win.innerWidth/r.width,(y-r.top)*win.innerHeight/r.height)
   return !!element?.matches('canvas.excalidraw__canvas.interactive')
 }
 // Confirm both ends, the path, and room for the halo near controls.
 const n=Math.ceil(d/3)
 for(let i=0;i<=n;i++){
   const x=(a.x+(b.x-a.x)*i/n)*W,y=(a.y+(b.y-a.y)*i/n)*H
   if(!canvasAt(x,y))return false
   if(i===0||i===n){
    for(const [u,v] of [[12,0],[-12,0],[0,12],[0,-12]])if(!canvasAt(x+u,y+v))return false
   }
 }
 return true
}

function cameraGeometry({width,height,imageWidth,imageHeight,fit=true,direct=false,zone}){
 const positive=v=>Number.isFinite(v)&&v>0
 if(![width,height,imageWidth,imageHeight].every(positive))throw Error('Invalid camera dimensions')
 const freeze=Object.freeze
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
 const anchor=v=>Number.isFinite(v)?clamp(v,0,1):.5
 const size=Number.isFinite(zone?.size)?clamp(zone.size,.25,2):.8
 const x=anchor(zone?.x),y=anchor(zone?.y),spare=1-size
 const box=(left,top,width,height)=>freeze({left,top,width,height})
 const view=box(0,0,width,height)
 const selected=box(spare*x,spare*y,size,size)
 const sourceRect=box(direct?selected.left:spare-selected.left,selected.top,size,size)
 const fitScale=Math.min(width/imageWidth,height/imageHeight)
 const aw=fit?imageWidth*fitScale:width,ah=fit?imageHeight*fitScale:height
 const activeRect=box((width-aw)/2,(height-ah)/2,aw,ah)
 const w=aw/size,h=ah/size
 const rect=box(activeRect.left-selected.left*w,activeRect.top-selected.top*h,w,h)
 const visibleRect=size<=1?activeRect:rect
 const meshSide=side=>!direct&&side==='Left'?'Right':!direct&&side==='Right'?'Left':side
 const project=p=>({...p,x:(rect.left+(direct?1-p.x:p.x)*w)/width,y:(rect.top+p.y*h)/height})
 const joint=p=>({...project(p),z:-(p.z??0)*w})
 const screen=(p,b=view)=>{
  const q=project(p)
  return {x:(b.left??0)+q.x*b.width,y:(b.top??0)+q.y*b.height}
 }
 const inverse=(p,b=view)=>{
  const u=((p.x-(b.left??0))*width/b.width-rect.left)/w
  return {x:direct?1-u:u,y:((p.y-(b.top??0))*height/b.height-rect.top)/h}
 }
 // Fixed round-off allowance for exact corners round-tripped through a
 // fractional CSS preview. No position is snapped to the sensor or board.
 const eps=64*Number.EPSILON
 const inside=(p,mirrored=true)=>{
  if(!Number.isFinite(p?.x)||!Number.isFinite(p?.y)||p.x< -eps||p.y< -eps||p.x>1+eps||p.y>1+eps)return false
  const u=direct===!!mirrored?1-p.x:p.x
  return u>=selected.left-eps&&u<=selected.left+size+eps&&p.y>=selected.top-eps&&p.y<=selected.top+size+eps
 }
 // Pixel-edge coordinates into the source raster. Null in transparent padding.
 const sample=(p,b=view)=>{
  const q=inverse(p,b)
  return inside(q)?{x:(1-q.x)*imageWidth,y:q.y*imageHeight}:null
 }
 const clip=[sourceRect.top,spare-sourceRect.left,spare-sourceRect.top,sourceRect.left]
 const style=freeze({inset:'auto',left:rect.left+'px',top:rect.top+'px',width:w+'px',height:h+'px',
  objectFit:'fill',transformOrigin:'center center',transform:direct?'none':'scaleX(-1)',
  clipPath:spare>0?'inset('+clip.map(n=>100*n+'%').join(' ')+')':'none'})
 // Only an already-held contact terminating at the image edge may use this.
 const edge=(p,previous)=>{
  const q=project(p),r=visibleRect
  const lo=[r.left/width,r.top/height],hi=[(r.left+r.width)/width,(r.top+r.height)/height]
  if(previous&&inside(previous)){
   const prior=project(previous)
   let f=1
   for(const [i,k] of ['x','y'].entries()){
    const d=q[k]-prior[k]
    if(d)f=Math.min(f,((d>0?hi[i]:lo[i])-prior[k])/d)
   }
   q.x=prior.x+f*(q.x-prior.x);q.y=prior.y+f*(q.y-prior.y)
  }
  return {...q,x:clamp(q.x,lo[0],hi[0]),y:clamp(q.y,lo[1],hi[1])}
 }
 const drag=(dx,dy,b)=>{
  if(!positive(b?.width)||!positive(b?.height)||![dx,dy].every(Number.isFinite))throw Error('Invalid drag')
  return freeze({size,x:spare?anchor(x+dx/(b.width*spare)):x,y:spare?anchor(y+dy/(b.height*spare)):y})
 }
 const transport=p=>{
  const q=project(p)
  return {...q,registeredTip:true,x:q.x*width/Math.max(1,width-1),y:q.y*height/Math.max(1,height-1)}
 }
 return freeze({transport,rect,style,activeRect,visibleRect,selected,sourceRect,zone:freeze({size,x,y}),width,height,
   imageWidth,imageHeight,direct,fit,project,joint,inside,meshSide,screen,inverse,sample,edge,drag})
}

function projectCameraCursor(c,g){
 const joints=c.joints?.map(g.joint)
 const point=g.transport(c.point)
 const out={...c,point,landmarks:c.landmarks?.map(g.joint),joints,meshSide:g.meshSide(c.handedness),
            visualPoint:point}
 if(c.boundedRig){
   const W=g.width,H=g.height
   out.boundedRig={...c.boundedRig,joints:c.boundedRig.joints.map(j=>{
     const v=j.position
     const p=g.joint({x:v.x*(H-1)/(W-1||1),y:1-v.y,z:-v.z*(H-1)/(W-1||1)})
     return {...j,position:{x:p.x*W/H,y:1-p.y,z:p.z/H}}
   })}
 }
 return out
}
// Presentation only. Stable pointer first, confirmed side + proximity after replacement.
function makeCursorSlots(){
 const slots=[null,null]
 function reset(){slots.fill(null)}
 function update(rows,mode='order',t=0){
   const out=new Map(),tracks=new Map(),used=new Set()
   for(const c of rows){
     if(!c.landmarks||c.ignored||!Number.isSafeInteger(c.pointerId))continue
     const id=c.pointerId,side=c.sessionSide??c.handedness
     const p=c.landmarks[0]??c.point
     if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue
     if(mode==='anatomical'){if(side==='Left'||side==='Right')out.set(id,side);continue}
     tracks.set(id,{id,side,confirmed:!!(c.sessionSide||c.sideConfirmed),x:p.x,y:p.y})
   }
   const sorted=[...tracks.values()].sort((a,b)=>a.id-b.id)
   const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
   function bind(r,i,prior){
     if(used.has(i)||out.has(r.id))return
     slots[i]={...r,t,side:prior?.side??r.side}
     used.add(i);out.set(r.id,i===0?'Left':'Right')
   }
   for(const r of sorted){
     const i=slots.findIndex(s=>s?.id===r.id)
     if(i>=0)bind(r,i,slots[i])
   }
   // A fresh pointer may arrive one frame before the side is confirmed.
   // A color association gives no authority to the pointer. Existing keys
   // have already been reserved, so a neighbor cannot lose its color.
   const candidates=[]
   for(const r of sorted){
     if(out.has(r.id)||!['Left','Right'].includes(r.side))continue
     slots.forEach((s,i)=>{
       if(!s||used.has(i)||s.side!==r.side||t<s.t)return
       const gap=t-s.t, delta=distance(s,r)
       if(r.confirmed || gap<=1500 && delta<.28 || sorted.length===1 && slots.filter(Boolean).length===1)
         candidates.push({r,i,delta})
     })
   }
   candidates.sort((a,b)=>Number(b.r.confirmed)-Number(a.r.confirmed)||a.delta-b.delta||a.r.id-b.r.id)
   for(const {r,i} of candidates)bind(r,i,slots[i])
   for(const r of sorted){
     if(out.has(r.id))continue
     const i=slots.findIndex((s,k)=>!used.has(k)&&!s)
     const spare=[0,1].filter(k=>!used.has(k)).sort((a,b)=>slots[a]?.t-slots[b]?.t)
     if(i>=0)bind(r,i)
     else if(spare.length)bind(r,spare[0])
   }
   return out
 }
 return {update,reset}
}

function viewport(size, ratio) {
  const width = Math.max(1, size.width - 1), height = Math.max(1, size.height - 1);
  const fit = current.mapping === "fit", reach = current.reach === "short" ? 0.66 : 1;
  const w = (fit ? Math.min(1, ratio * height / width) : 1) / reach;
  const h = (fit ? Math.min(1, width / (ratio * height)) : 1) / reach;
  const direct = current.mirror === "direct";
  const project2 = (p) => ({
    ...p,
    x: clip2(0.5 + (direct ? -1 : 1) * (p.x - 0.5) * w),
    y: clip2(0.5 + (p.y - 0.5) * h)
  });
  return { project: project2, w, h, direct, width, height };
}
function shellLayoutKey() {
  return [current.mapping,current.mirror,zoneKey(current.activeZone)].join(":");
}
function sourceAspect(value) {
  aspect = value;
  refresh?.();
}
function previewBox(size) {
  const p = touchPreview(size);
  const resolved = shownPreview?.viewportWidth === size.width && shownPreview.viewportHeight === size.height ? shownPreview : void 0;
  return {
    ...p,
    left: resolved?.left ?? p.inset + current.pipX * Math.max(0, size.width - 2 * p.inset - p.width),
    top: resolved?.top ?? p.inset + current.pipY * Math.max(0, size.height - 2 * p.inset - p.height)
  };
}
var { targets: sides, edgeMarginPx: margin, dragSlopPx } = layout_default.pillSnap;
var edges = Object.keys(sides);
const captureChoices={
  auto:{label:"Auto",short:480},
  light:{label:"360p",short:360},
  balanced:{label:"480p",short:480},
  detail:{label:"720p",short:720},
  full:{label:"1080p",short:1080}
};
function captureOptions(video,live,cut){
  const cfg=typeof shellLook!=="undefined" ? shellLook?.cameraQuality??{} : {};
  const heights=[360,480,720,1080,1440,2160,4320],rates=[30,60,90,120];
  const bounded=(n,min,max,fallback)=>Number.isInteger(n)&&n>=min&&n<=max?n:fallback;
  const downWindows=bounded(cfg.downWindows,2,10,2),upWindows=bounded(cfg.upWindows,4,30,5);
  const cooldownMs=bounded(cfg.cooldownMs,3000,60000,7000);
  let mode=Object.hasOwn(captureChoices,cfg.model)?cfg.model:"auto";
  let cameraShort=heights.includes(cfg.cameraShort)?cfg.cameraShort:1080;
  let cameraFps=rates.includes(cfg.cameraFps)?cfg.cameraFps:60;
  let targetFps=cfg.targetFps===60?60:30,autoShort=480;
  let changing=false,message="",notify,owner,epoch=0,expiry;
  let due=0,clock=-Infinity,width=0,height=0,start,last,count=0,rate=0,handCount=0,handRate=0;
  let sdkSum=0,prepSum=0,costMs=null;
  const presets=new Map();
  for(const key of ["low","medium","high"]){
    const p=cfg.presets?.[key];
    if(p && heights.includes(p.cameraShort) && rates.includes(p.cameraFps) &&
       Object.hasOwn(captureChoices,p.model) && [30,60].includes(p.targetFps))presets.set(key,p);
  }
  const sameRequest=p=>p.cameraShort===cameraShort && p.cameraFps===cameraFps;
  let partial=false;
  const selected=()=>partial?"low":[...presets].find(([,p])=>sameRequest(p)&&p.model===mode&&p.targetFps===targetFps)?.[0]??null;
  let slow=0,fast=0,changedAt=-Infinity,sourceW=0,sourceH=0;
  const track=()=>video.srcObject?.getVideoTracks?.()[0];
  const current=tr=>live() && tr && tr===track() && tr.readyState!=="ended";
  const read=(tr,method)=>{try{return tr?.[method]?.()??{}}catch{return {}}};
  function settings(tr){
    const s=read(tr,"getSettings");
    return {w:s.width||video.videoWidth,h:s.height||video.videoHeight,fps:s.frameRate};
  }
  function dimensions(short,w,h){
    const scale=short/Math.min(w,h);
    return {width:Math.round(w*scale/2)*2,height:Math.round(h*scale/2)*2};
  }
  function available(short,fps){
    if(!heights.includes(short)||!rates.includes(fps))return false;
    const tr=track(),caps=read(tr,"getCapabilities"),{w,h}=settings(tr);
    const inRange=(r,n)=>(!r?.max||n<=r.max)&&(!r?.min||n>=r.min);
    if(!inRange(caps.frameRate,fps))return false;
    if(!w||!h)return true;
    const size=dimensions(short,w,h);
    return inRange(caps.width,size.width)&&inRange(caps.height,size.height);
  }
  function status(){
    const tr=track(),{w,h,fps}=settings(tr),caps=read(tr,"getCapabilities");
    const hz=Number.isFinite(fps)&&fps>0?Number(fps.toFixed(1))+" fps":"fps unavailable";
    const size=w&&h?w+" × "+h:"Size unavailable";
    const fresh=!!rate&&current(tr)&&performance.now()-last<1600;
    return {mode,requested:mode,preset:selected(),costMs:fresh?costMs:null,changing,message,actual:size+" · "+hz,
      handRate:fresh?handRate:null,detector:fresh?rate.toFixed(1)+" checks/s":"Measuring…",
      processing:(width&&height?width+" × "+height:"Measuring…")+" · target "+targetFps+" fps",
      width,height,targetFps,cameraShort,cameraFps,sourceWidth:w,sourceHeight:h,sourceFps:fps??null,
      maxWidth:caps.width?.max??null,maxHeight:caps.height?.max??null,maxFps:caps.frameRate?.max??null,
      cameraMinFps:caps.frameRate?.min??null,autoShort,limited:!!fresh&&rate<targetFps*.9,
      supported:!!current(tr)&&typeof tr.applyConstraints==="function"};
  }
  function reset(){
    start=last=undefined;count=rate=handCount=handRate=sdkSum=prepSum=slow=fast=0;
  }
  function plan(now,w,h){
    const tr=track();
    if(!current(tr)||!Number.isFinite(now)||!(w>0&&h>0))return null;
    if(tr!==owner){
      owner=tr;epoch++;changing=false;partial=false;message="";reset();clock=-Infinity;due=0;changedAt=-Infinity;autoShort=480;
    }
    if(changing||now<=clock)return null;
    if(now-clock>1600 || sourceW!==w || sourceH!==h){reset();due=0;sourceW=w;sourceH=h}
    const interval=now-clock;clock=now;
    // Fractional deadlines in callback milliseconds. At most one fresh input,
    // even after suspension. Never run a catch-up batch.
    const period=1000/targetFps;
    // Near-rate streams can present a frame early. Borrow at most one
    // period, only when the incoming cadence is slower than 1.67x target.
    if(now+.25<due && !(interval>.6*period && due-now<=period))return null;
    // No catch-up after a gap. Discard expired credit on slow streams.
    due=due>0&&interval<2*period ? Math.max(due,now-period)+period : now+period;
    const short=mode==="auto"?autoShort:captureChoices[mode].short;
    const size=dimensions(short,w,h);
    const prior=width!==Math.min(w,size.width)||height!==Math.min(h,size.height);
    width=Math.min(w,size.width);height=Math.min(h,size.height);
    if(prior)notify?.();
    return {width,height};
  }
  function sample(now,sdkMs=0,hasLandmarks=false,prepMs=0){
    if(changing||!current(owner)||!Number.isFinite(now))return;
    if(last===undefined||now-last>1600){reset();start=last=now;return}
    if(now<=last)return;
    last=now;count++;if(hasLandmarks)handCount++;
    sdkSum+=Math.max(0,sdkMs);prepSum+=Math.max(0,prepMs);
    if(now-start<1000)return;
    rate=1000*count/(now-start);handRate=1000*handCount/(now-start);handCount=0;
    const budget=1000/targetFps,mean=(sdkSum+prepSum)/count;
    costMs=Number.isFinite(mean)?mean:null;
    count=sdkSum=prepSum=0;start=now;
    // Slow capture alone is not evidence of expensive inference.
    slow=rate<.9*targetFps && mean>.85*budget?slow+1:0;
    fast=rate>=.94*targetFps && mean<.58*budget?fast+1:0;
    if(mode==="auto" && Math.min(sourceW,sourceH)>360 && now-changedAt>=cooldownMs &&
       (autoShort===480?slow>=downWindows:fast>=upWindows)){
      autoShort=autoShort===480?360:480;changedAt=now;
      slow=fast=0;
    }
    notify?.();
  }
  function changeProcessing(key,fps){
    if(!Object.hasOwn(captureChoices,key)||![30,60].includes(fps)||changing||!current(track()))return;
    if(mode===key&&fps===targetFps)return;
    partial=false;mode=key;targetFps=fps;autoShort=480;changedAt=-Infinity;
    message="";reset();notify?.();
  }
  // Commit the tracking settings only on the same valid stream that
  // accepted the camera request. No second permission prompt or restart.
  function preset(key){
    const p=presets.get(key);
    if(!p||changing||!current(track()))return;
    if(sameRequest(p))return changeProcessing(p.model,p.targetFps);
    if(key==="low" && (typeof track().applyConstraints!=="function" || !available(p.cameraShort,p.cameraFps))){
      changeProcessing(p.model,p.targetFps);
      partial=true;message="Low tracking active. Camera unchanged.";notify?.();return;
    }
    if(typeof track().applyConstraints!=="function"){
      message="Camera settings are fixed.";notify?.();return;
    }
    return capture(p.cameraShort,p.cameraFps,p);
  }
  async function capture(short,fps,profile){
    const tr=track();
    if(changing||!current(tr)||typeof tr.applyConstraints!=="function")return;
    if(!available(short,fps)){message="Camera setting unavailable.";notify?.();return}
    const before=settings(tr);
    if(!before.w||!before.h){message="Waiting for camera dimensions.";notify?.();return}
    const prior=read(tr,"getConstraints"),size=dimensions(short,before.w,before.h);
    const wanted={width:{ideal:size.width},height:{ideal:size.height},frameRate:{ideal:fps},
      aspectRatio:{ideal:before.w/before.h},resizeMode:{ideal:"none"}};
    owner=tr;const ticket=++epoch,valid=()=>ticket===epoch&&current(tr);
    changing=true;message="Applying…";cut();reset();notify?.();
    try{
      await tr.applyConstraints(wanted);
      if(!valid())return;
      const s=settings(tr),ratio=(s.w/s.h)/(before.w/before.h);
      if(!Number.isFinite(ratio)||ratio<.97||ratio>1.03){
        message="Camera shape changed. Could not confirm restoration.";
        try{
          await tr.applyConstraints(prior);
          if(!valid())return;
          const after=settings(tr);
          if(after.w===before.w&&after.h===before.h)message="That shape is unavailable. Previous frame restored.";
        }catch{}
        return;
      }
      cameraShort=short;cameraFps=fps;partial=false;
      if(profile){mode=profile.model;targetFps=profile.targetFps;autoShort=480;changedAt=-Infinity}
      const differs=s.w!==size.width||s.h!==size.height||s.fps>0&&Math.abs(s.fps-fps)>.6;
      message=differs?"The camera supplied a different setting.":!(s.fps>0)?
        "Camera frame rate unavailable. Open your palm to resume.":"Open your palm to resume.";
    }catch{
      if(valid())message="Request unavailable. Previous settings kept.";
    }finally{
      if(ticket===epoch){
        changing=false;
        if(valid()){reset();cut();notify?.()}
      }
    }
  }
  // The contact watchdog cuts input immediately. Its 200ms limit must
  // not erase valid slow measurements. Expire only the visible readout.
  function stall(){
    if(!notify||!rate||last===undefined)return;
    clearTimeout(expiry);
    expiry=setTimeout(()=>notify?.(),Math.max(0,Math.ceil(1601-performance.now()+last)));
  }
  return {plan,capture,available,preset,profile:key=>presets.get(key),initial:{width:Math.round(cameraShort*16/9/2)*2,height:cameraShort,fps:cameraFps},
    stall,get changing(){return changing},status,sample,choose:key=>changeProcessing(key,targetFps),
    pace:fps=>changeProcessing(mode,fps),subscribe(fn){
      notify=fn;fn();
      if(rate&&last!==undefined&&performance.now()-last<1600)stall();
      return ()=>{clearTimeout(expiry);notify=undefined};
    }};
}

// Keep telemetry out of the interaction tree. No replacement of focused
// controls, no live-region chatter on every measurement window.
function mountQualityReadout(grid,compact=false){
  const root=globalThis.document.createElement("div");
  root.className="quality-stats"+(compact?" quality-compact":"");
  function line(id){
    const el=globalThis.document.createElement("p");
    el.id="quality-"+id;root.append(el);return el;
  }
  const request=compact?null:line("request"),actual=compact?null:line("actual");
  const processing=compact?null:line("processing"),route=line("processor");
  const detector=line("detector"),hands=line("hands"),cost=line("cost"),hint=line("limit");
  const message=compact?null:line("message");
  message?.setAttribute("role","status");
  grid.append(root);
  const set=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};
  function update(s,processor){
    set(request,"Requested · "+s.cameraShort+"p · "+s.cameraFps+" fps");
    set(actual,"Reported · "+s.actual);
    set(processing,"Model · "+s.processing);
    set(route,processor||"Inactive");
    set(detector,"Measured · "+s.detector);
    set(hands,"With hands · "+(Number.isFinite(s.handRate)?s.handRate.toFixed(1)+"/s":"Measuring…"));
    set(cost,Number.isFinite(s.costMs)?Math.round(s.costMs)+" ms/check":"Cost pending");
    const cameraLimited=s.sourceFps>0&&s.sourceFps<s.targetFps*.9&&s.costMs!==null&&s.costMs<850/s.targetFps;
    set(hint,!s.limited?"":cameraLimited?"Camera rate below target":
      s.mode==="light"?"Below target":"Below target · try Low");
    const mismatch=(s.sourceWidth&&s.sourceHeight&&Math.min(s.sourceWidth,s.sourceHeight)!==s.cameraShort)||
      (s.sourceFps>0&&Math.abs(s.sourceFps-s.cameraFps)>.6);
    set(message,s.message||(!s.supported?"Camera settings are fixed.":mismatch?"The camera supplied a different setting.":""));
  }
  return {root,update,request,actual,processing};
}

function installShell(look, ops) {
  current = look;
  const node = (id) => document.getElementById(id);
  const dock2 = node("dock"), pill = node("pill"), grip = node("grip");
  const panel = node("panel"), shade = node("shade"), mini = node("mini");
  const shield = node("carry-shield"), hint = node("carry-hint"), cancelCarry = node("carry-cancel");
  hint.style.setProperty("--menu-target", px(layout_default.pillControls.targetPx));
  const navigation=createMenuNavigation();
  let page=navigation.read().page;
  panel.dataset.route=navigation.read().route;
  const p7Fine={Left:false,Right:false};
  let refreshScroll;
  panel.addEventListener("scroll", () => refreshScroll?.());
  let live = false, suppressGrip = false, suppressMini = false;
  let drag;
  const asObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v) ? v : void 0;
  const anchor = (v) => {
    const a = asObject(v);
    return a && typeof a.x === "number" && Number.isFinite(a.x) && a.x >= 0 && a.x <= 1 && typeof a.y === "number" && Number.isFinite(a.y) && a.y >= 0 && a.y <= 1 ? { x: a.x, y: a.y } : void 0;
  };
  const options = asObject(look.placement);
  const orientations=["nearest-edge","horizontal","vertical"];
  const orientation=()=>orientations.includes(look.placement?.orientation)?look.placement.orientation:"nearest-edge";
  const defaultsPill = anchor(options?.pill) ?? { x: look.dockX, y: look.dockY };
  const defaultsPreview = anchor(options?.preview) ?? { x: look.pipX, y: look.pipY };
  const gapAt1280 = typeof options?.gapAt1280 === "number" && Number.isFinite(options.gapAt1280) && options.gapAt1280 >= 1 && options.gapAt1280 <= 32 ? options.gapAt1280 : 8;
  const profileNote = look.placement !== void 0 && (!options || !orientations.includes(options.orientation) || !anchor(options.pill) || !anchor(options.preview) || gapAt1280 !== options.gapAt1280) ? "Invalid placement defaults; using safe values." : "";
  const storageKey2 = "posepointer.placement.v1";
  let remembered = {}, storageNote = "", dragPoint, priority = "pill";
  try {
    const raw = localStorage.getItem(storageKey2);
    if (raw !== null) {
      const value = asObject(JSON.parse(raw)), rawPill = asObject(value?.pill), pp = anchor(rawPill), pv = anchor(value?.preview);
      if (!value || value.version !== 1 || value.pill !== void 0 && (!rawPill || !pp || typeof rawPill.vertical !== "boolean") || value.preview !== void 0 && !pv) storageNote = "Invalid saved placement; using defaults.";
      if (value?.version === 1) {
        remembered = { pill: pp && typeof rawPill?.vertical === "boolean" ? { ...pp, vertical: rawPill.vertical } : void 0, preview: pv };
        if (value.priority === "preview" || value.priority === "pill") priority = value.priority;
      }
    }
  } catch {
    storageNote = "Saved placement unavailable; using defaults.";
  }
  function savePlacement() {
    try {
      if (!remembered.pill && !remembered.preview) localStorage.removeItem(storageKey2);
      else localStorage.setItem(storageKey2, JSON.stringify({ version: 1, ...remembered, priority }));
      storageNote = "";
    } catch {
      storageNote = "Placement could not be saved in this browser.";
    }
  }
  const notice2 = document.createElement("p");
  notice2.id = "placement-notice";
  notice2.hidden = true;
  notice2.setAttribute("role", "status");
  node("lab").append(notice2);
  let manual = !!remembered.pill, vertical = remembered.pill?.vertical ?? edgeVertical(defaultsPill.x * innerWidth, defaultsPill.y * innerHeight, innerWidth, innerHeight);
  let carrying;
  const sizes = layout_default.pillControls.panel;
  panel.style.setProperty("--menu-target", px(layout_default.pillControls.targetPx));
  const snapshot2 = () => ({ control:{profile:p1Prefs.profile,earlyRecognition:p1Prefs.earlyRecognition,cursorOverride:p1Prefs.cursorOverride},prefs: { ...look }, manual, cfg: { ...ops.read() }, places: { ...remembered }, priority });
  const defaults3 = snapshot2();
  defaults3.control={profile:profileChoices.selected,earlyRecognition:true,cursorOverride:undefined};
  defaults3.places = {};
  defaults3.manual = false;
  defaults3.priority = "pill";
  defaults3.cfg.tester = primaryReceiver;
  defaults3.cfg.tapOnPoint = "on";
  defaults3.cfg.inputProfile = "stock";
  let undo;
  function restore(group, saved, trusted) {
    const all = group === "Menu", p = saved.prefs, before = ops.read(), cfg2 = { ...before };
    if(all){
      Object.assign(p1Prefs,saved.control);
      applyControlProfile();
      cfg2.gestureLeadMs=cfg.gestureLeadMs;
    }
    if (all || group === "Dwell time") look.dwellMs = p.dwellMs;
    if (all || group === "Move toolbar") {
      manual = saved.manual;
      look.dock = p.dock;
      look.dockX = p.dockX;
      look.dockY = p.dockY;
      remembered.pill = saved.places.pill;
      priority = saved.priority;
      vertical = remembered.pill?.vertical ?? edgeVertical(defaultsPill.x * innerWidth, defaultsPill.y * innerHeight, innerWidth, innerHeight);
      savePlacement();
      orient(true);
    }
    if (all || group === "Tracking") {
      if(zoneKey(look.activeZone)!==zoneKey(p.activeZone)||look.mapping!==p.mapping||look.mirror!==p.mirror)zoneCut();
      look.activeZone=p.activeZone;
      document.documentElement.dataset.activeZone=zoneKey(p.activeZone);
      look.mapping = p.mapping;
      look.reach = p.reach;
      look.mirror = p.mirror;
      look.pip = p.pip;
      cfg2.view = saved.cfg.view;
    }
    if (all || group === "Tracking" || group === "Move preview") {
      look.pipX = p.pipX;
      look.pipY = p.pipY;
      remembered.preview = saved.places.preview;
      priority = saved.priority;
      savePlacement();
    }
    if (all || group === "Appearance") {
      look.pill = p.pill;
      look.placement = p.placement;
      look.cue = p.cue;
      cfg2.cueSounds = saved.cfg.cueSounds;
    }
    if (all || group === "Appearance" || group === "Finishes") {
      look.palette = p.palette;
      look.menu = p.menu;
      look.toolbar = p.toolbar;
    }
    if (all || group === "Drawing") {
      cfg2.tapOnPoint = saved.cfg.tapOnPoint;
      if (!running && !busy) cfg2.inputProfile = saved.cfg.inputProfile;
    }
    if (all || group === "Switch apps") cfg2.tester = saved.cfg.tester;
    if (cfg2.view !== before.view || cfg2.cueSounds !== before.cueSounds || cfg2.tester !== before.tester || cfg2.tapOnPoint !== before.tapOnPoint || cfg2.inputProfile !== before.inputProfile) ops.apply(cfg2, trusted);
  }
  const bar = buildPill(
    pill,
    look,
    ops,
    () => navigate(navigation.read().route==="closed"?"OPEN":"CLOSE"),
    () => live && !drag && !document.hidden,
    () => {
      if (page) navigate("CLOSE");
    }
  );
  const menu2 = bar.menu;
  const resume = node("resume-access");
  resume.style.setProperty("--resume-target", px(layout_default.pillControls.targetPx));
  resume.style.setProperty("--resume-inset", px(layout_default.pillControls.iconPx));
  resume.addEventListener("click", (event) => {
    const audible = a30DwellTargets.has(resume) ? "dwell" : "tool";
    if ((a30Primary(event, resume) || cfg.inputProfile === "legacy" && event.button === 0) && !resume.hidden) queueMicrotask(() => {
      if (!resume.hidden && ops.paused()) bar.invoke("interactions", event.isTrusted, audible);
    });
  });
  function orient(refresh2 = false) {
    const requested=ops.practice?.()?"horizontal":orientation();
    vertical=requested==="nearest-edge" ? remembered.pill?.vertical ?? edgeVertical(defaultsPill.x*globalThis.innerWidth,defaultsPill.y*globalThis.innerHeight,globalThis.innerWidth,globalThis.innerHeight) : requested==="vertical";
    bar.fit(vertical, refresh2);
  }
  function area(w, h, screen) {
    let x = margin, y = margin;
    if (!screen) {
      const box = viewport({ width: innerWidth, height: innerHeight }, aspect || innerWidth / innerHeight);
      x += Math.max(0, (innerWidth - box.width * box.w) / 2);
      y += Math.max(0, (innerHeight - box.height * box.h) / 2);
    }
    x = Math.max(0, Math.min(x, (innerWidth - w) / 2));
    y = Math.max(0, Math.min(y, (innerHeight - h) / 2));
    return { x, y, w: Math.max(0, innerWidth - 2 * x - w), h: Math.max(0, innerHeight - 2 * y - h) };
  }
  const normalized = (x, y) => ({ x: clip2(x / Math.max(1, innerWidth)), y: clip2(y / Math.max(1, innerHeight)) });
  const insets = (extra = margin) => {
    const css = getComputedStyle(node("lab"));
    const value = (side) => Math.max(extra, Number.parseFloat(css.getPropertyValue("--placement-" + side)) || 0);
    return { left: value("left"), right: value("right"), top: value("top"), bottom: value("bottom") };
  };
  function reachableCamera(){
    if(!(aspect>0) || (look.mapping!=="fit" && look.activeZone.size<=1))return null;
    return cameraGeometry({width:innerWidth,height:innerHeight,imageWidth:aspect,imageHeight:1,
      zone:look.activeZone,fit:look.mapping==="fit",direct:look.mirror==="direct"}).visibleRect;
  }
  function reachableBounds(a,w,h,r){
    if(!r)return a;
    const axis=(start,span,origin,length,size)=>{
      const pad=Math.min(8,Math.max(0,(length-size)/2));
      const lo=Math.max(start,Math.ceil(origin+pad)),hi=Math.min(start+span,Math.floor(origin+length-pad-size));
      if(hi>=lo)return [lo,hi-lo];
      return [Math.max(start,Math.min(start+span,origin+(length-size)/2)),0];
    };
    const [x,width]=axis(a.x,a.w,r.left,r.width,w);
    const [y,height]=axis(a.y,a.h,r.top,r.height,h);
    return {x,y,w:width,h:height};
  }
  const safeBounds = (w, h, extra = margin) => {
    const inset = insets(extra), x = inset.left, y = inset.top;
    return {
      x: Math.min(x, Math.max(0, innerWidth - w)),
      y: Math.min(y, Math.max(0, innerHeight - h)),
      w: Math.max(0, innerWidth - x - inset.right - w),
      h: Math.max(0, innerHeight - y - inset.bottom - h)
    };
  };
  function commitPill(anchor2) {
    vertical = edgeVertical(anchor2.x * innerWidth, anchor2.y * innerHeight, innerWidth, innerHeight);
    remembered.pill = { ...anchor2, vertical };
    manual = true;
    priority = "pill";
    savePlacement();
  }
  function landPill() {
    const r = pill.getBoundingClientRect();
    commitPill(normalized(r.left + r.width / 2, r.top + r.height / 2));
  }
  function landPreview() {
    const r = mini.getBoundingClientRect();
    remembered.preview = normalized(r.left + r.width / 2, r.top + r.height / 2);
    priority = "preview";
    savePlacement();
  }
  function resumeAccess() {
    resume.hidden = true;
    if (!ops.paused() || !ops.cameraOn() || page || drag) return;
    resume.textContent = ops.paused() ? "Play" : "Pause";
    const control = pill.querySelector('[data-action="interactions"]:not([hidden])');
    const box = control?.getBoundingClientRect(), zone = area(0, 0, false);
    if (box && box.x + box.width / 2 >= zone.x && box.x + box.width / 2 <= zone.x + zone.w && box.y + box.height / 2 >= zone.y && box.y + box.height / 2 <= zone.y + zone.h) return;
    resume.hidden = false;
    const { width, height } = resume.getBoundingClientRect();
    const a = area(width, height, false);
    const point4 = ops.avoid({ x: a.x + a.w / 2, y: a.y + a.h / 2 }, width, height, a);
    if (!point4) {
      resume.hidden = true;
      return;
    }
    resume.style.left = px(point4.x);
    resume.style.top = px(point4.y);
  }
  function positionRecovery(stock) {
    const note = node("fab-note");
    if (note.hidden || !["Tracking stalled.", "Open your hand to resume"].includes(note.textContent)) {
      note.style.removeProperty("left");
      note.style.removeProperty("top");
      return;
    }
    const anchor = pill.getBoundingClientRect();
    const {width, height} = note.getBoundingClientRect();
    if (!anchor.width || !width) return;
    const gap = 10;
    const limits = safeBounds(width, height);
    const boxes = [...(stock ?? ops.obstacles()).boxes, anchor];
    for (const control of [panel, mini, resume, node("carry-cancel")]) {
      const r = control.getBoundingClientRect();
      if (r.width && r.height) boxes.push(r);
    }
    const x = anchor.left + (anchor.width - width) / 2;
    const above = {x, y: anchor.top - height - gap};
    const below = {x, y: anchor.bottom + gap};
    const high = settle(above, width, height, limits, boxes, gap);
    let target = high;
    if (!high.clear || Math.abs(high.y - above.y) > 1) {
      const low = settle(below, width, height, limits, boxes, gap);
      if (low.clear && (!high.clear || Math.abs(low.y - below.y) < 1)) target = low;
    }
    note.style.left = px(target.x + width / 2);
    note.style.top = px(target.y);
  }
  function place(recheck = false) {
    if (!live || dock2.hidden) return;
    orient(recheck && !drag);
    let w = pill.offsetWidth, h = pill.offsetHeight;
    if (!w || !h) return;
    let a = safeBounds(w, h);
    const fitsViewport = (w2, h2) => w2 <= innerWidth && h2 <= innerHeight;
    const safe = (w2, h2, edge = margin) => {
      const i = insets(edge);
      return w2 + i.left + i.right <= innerWidth && h2 + i.top + i.bottom <= innerHeight;
    };
    while(!drag && !safe(w,h) && bar.fewer()){
      w=pill.offsetWidth;
      h=pill.offsetHeight;
      a=safeBounds(w,h);
    }
    const camera=reachableCamera();
    dock2.toggleAttribute("data-camera-panel",Boolean(page && page!=="Move toolbar"));
    const reach=reachableBounds(a,w,h,camera);
    const boxSize = touchPreview({ width: innerWidth, height: innerHeight });
    const pa = ops.practice?.()?{x:.5,y:1}:remembered.pill ?? defaultsPill, va = remembered.preview ?? defaultsPreview;
    const targetP = { x: pa.x * innerWidth - w / 2, y: pa.y * innerHeight - h / 2 };
    const targetV = { x: va.x * innerWidth - boxSize.width / 2, y: va.y * innerHeight - boxSize.height / 2 };
    const vBounds = safeBounds(boxSize.width, boxSize.height, boxSize.inset);
    const gap = gapAt1280 * Math.max(1 / gapAt1280, Math.min(innerWidth / 1280, innerHeight / 720));
    const stock = ops.obstacles();
    const previewVisible = ops.cameraOn() && look.pip === "show" && (!page || page === "Move preview");
    const doP = (extra = []) => settle(targetP, w, h, reach, [...stock.boxes, ...extra], gap);
    const doV = (extra = []) => settle(targetV, boxSize.width, boxSize.height, vBounds, [...stock.boxes, ...extra], gap);
    const draggingP = drag?.target === grip && dragPoint !== void 0;
    const draggingV = drag?.target === mini && dragPoint !== void 0;
    let pp = doP(), pv = doV();
    if (draggingP) pp = { ...fitTarget(dragPoint, reach), clear: false, overlap: 0 };
    else if (draggingV) pv = { ...fitTarget(dragPoint, vBounds), clear: false, overlap: 0 };
    else if (previewVisible) {
      const pair = (first2) => first2 === "pill" ? { p: pp, v: doV([rectangle(pp, w, h)]) } : { p: doP([rectangle(pv, boxSize.width, boxSize.height)]), v: pv };
      const first = priority === "pill" ? "preview" : "pill";
      const preferred = pair(first);
      const alternate = preferred.p.clear && preferred.v.clear ? preferred : pair(first === "pill" ? "preview" : "pill");
      const useAlt = alternate !== preferred && (alternate.p.clear && alternate.v.clear || alternate.p.overlap + alternate.v.overlap < preferred.p.overlap + preferred.v.overlap);
      let choice = useAlt ? alternate : preferred;
      if (!choice.p.clear || !choice.v.clear) {
        const distance9 = (p, v) => (p.x - targetP.x) ** 2 + (p.y - targetP.y) ** 2 + (v.x - targetV.x) ** 2 + (v.y - targetV.y) ** 2;
        for (const axis2 of ["x", "y"]) for (const low of [true, false]) {
          const ep = extremeClear(targetP, w, h, reach, stock.boxes, gap, axis2, low);
          const ev = extremeClear(targetV, boxSize.width, boxSize.height, vBounds, stock.boxes, gap, axis2, low);
          const extra = [
            ...ep ? [{ p: ep, v: doV([rectangle(ep, w, h)]) }] : [],
            ...ev ? [{ p: doP([rectangle(ev, boxSize.width, boxSize.height)]), v: ev }] : []
          ];
          for (const q of extra) {
            const clear = q.p.clear && q.v.clear, wasClear = choice.p.clear && choice.v.clear;
            const coverage = q.p.overlap + q.v.overlap, before = choice.p.overlap + choice.v.overlap;
            if (clear && !wasClear || clear === wasClear && (coverage < before || coverage === before && distance9(q.p, q.v) < distance9(choice.p, choice.v))) choice = q;
          }
        }
      }
      pp = choice.p;
      pv = choice.v;
    }
    const { x: left, y: top } = pp;
    pill.style.left = px(left);
    pill.style.setProperty("--bar-y", px(top));
    const notes = [profileNote, storageNote];
    if (!stock.known) notes.push("Stock control positions are unverified for this app.");

    if (!drag && (!pp.clear || previewVisible && !pv.clear)) notes.push("Not enough room for the requested clearance. Using the least-overlap position found.");
    if (!fitsViewport(w, h) || previewVisible && !fitsViewport(boxSize.width, boxSize.height)) notes.push("This display is smaller than the controls.");
    else if (!safe(w, h) || previewVisible && !safe(boxSize.width, boxSize.height, boxSize.inset)) notes.push("The controls fit the screen but cannot clear its full safe area.");
    const line = notes.filter(Boolean).join(" ");
    if (notice2.textContent !== line) notice2.textContent = line;
    notice2.hidden = !line || Boolean(drag);
    pill.dataset.clearance = draggingP ? "dragging" : pp.clear ? "clear" : "limited";
    mini.dataset.clearance = draggingV ? "dragging" : pv.clear ? "clear" : "limited";
    shownPreview = { left: pv.x, top: pv.y, width: boxSize.width, height: boxSize.height, viewportWidth: innerWidth, viewportHeight: innerHeight };
    resumeAccess();
    if (page) {
      // Anchor a stable envelope to the chosen toolbar position, independent of content.
      const mw=Math.min(innerWidth-2*margin,Math.max(166,Math.min(432,(camera?.width??innerWidth)-12)));
      const mh=Math.min(innerHeight-2*margin,Math.max(mw<280?196:168,Math.min(512,(camera?.height??innerHeight)-12)));
      const bounds=reachableBounds(safeBounds(mw,mh),mw,mh,camera);
      const origin=fitTarget({x:targetP.x+w/2-mw/2,y:targetP.y+h/2-mh},bounds);
      panel.style.width=px(mw);
      panel.toggleAttribute("data-tight",mh<sizes.tightHeightPx);
      panel.style.setProperty("--panel-h",px(mh));
      panel.style.setProperty("--panel-x",px(origin.x+mw/2));
      panel.style.setProperty("--panel-y",px(origin.y));
      refreshScroll?.();
    }
    Object.assign(mini.style, { left: px(pv.x), top: px(pv.y), width: px(boxSize.width), height: px(boxSize.height) });
    mini.hidden = !previewVisible;
    positionRecovery(stock);
  }
  refresh = place;
  function appearance() {
    Object.assign(pill.dataset,pillPresentation(look));
    document.body.dataset.palette = look.palette;
    pill.classList.toggle("ink", look.toolbar === "ink");
    panel.classList.toggle("ink", look.menu === "ink");
  }
  function navigate(type,focus){
    const previous=navigation.read();
    const current=navigation.send({type});
    if(current)render2(current,focus,type==="BACK"?previous.route:null);
  }
  function visit(route){
    const current=navigation.go(route);
    if(current)render2(current);
  }
  const p7WireShown=()=> (touchSession?.handScene??cfg.scene)===p7Model?.wireframe;
  let releaseTrailer,releaseQuality;
  let refreshControlReadout,lastPalmThreshold,dwellExpanded=false;
  function mountControlReadout(kind,grid,output){
    output.id=kind+"-live";
    if(kind==="controls"||kind==="tracking")grid.append(output);
    const quality=touchSession?.quality;
    const metrics=kind==="controls"&&quality?mountQualityReadout(grid,true):null;
    function refresh(){
      if(!output.isConnected)return;
      const session=touchSession;
      const off=!ops.cameraOn()?"Camera off":ops.paused()?"Controls paused":
        !session||!quality?"Waiting for camera":quality.changing?"Camera changing":"";
      if(metrics)metrics.root.hidden=!!off;
      const age=session?globalThis.performance.now()-session.lastAt:Infinity;
      const unavailable=off||(session.stalled||!(age>=0&&age<bindings.safety.stallMs)?"Waiting for tracking":"");
      let text=unavailable;
      if(unavailable)lastPalmThreshold=undefined;
      else{
        const seen=session.cursors.filter(c=>c.landmarks&&!c.absent&&!c.ignored);
        const inside=seen.filter(c=>c.inCrop!==false);
        const active=inside.filter(c=>c.armed&&!c.disarmHolding&&!c.disarmedByGesture&&c.state!=="cancelled");
        if(kind==="controls"){
          const points=active.filter(c=>c.dwellPose==="point").length;
          text="Hands · "+seen.length+" seen · "+active.length+" active · "+points+" pointing";
        }else if(kind==="tracking"){
          text=seen.length?"Inside active area · "+inside.length+" of "+seen.length+" hands":"No hands seen";
        }else{
          const holds=active.map(c=>dwell.stockProgress(c.pointerId)).filter(Number.isFinite);
          text=holds.length?"Hold · "+Math.floor(100*Math.max(...holds))+"%":
            !seen.length?"No hands seen":!active.length?"Open palm to activate":
            lastPalmThreshold?"Last palm ≥ "+lastPalmThreshold+" ms":"No hold";
        }
      }
      if(kind==="dwell")text="Target "+look.dwellMs+" ms · "+text;
      if(output.textContent!==text)output.textContent=text;
    }
    refreshControlReadout=refresh;
    refresh();
    if(metrics)releaseQuality=quality.subscribe(()=>{
      if(!output.isConnected)return;
      metrics.update(quality.status(),touchSession?.processor);
      refresh();
      refreshScroll?.();
    });
  }
  function syncFullscreen(){
    const control=panel.querySelector("#device-full");
    if(!control)return;
    const active=document.fullscreenElement===document.documentElement;
    control.p7Label(active?"Exit full screen":"Full screen",active?"compress":"expand");
    control.setAttribute("aria-pressed",String(active));
    place();
  }
  document.addEventListener("fullscreenchange",syncFullscreen);
  let shownPhase;
  const cameraPhase=()=>cameraControl.read();
  function render2({route,page:next},focus,returnRoute) {
    panel.dataset.route=route;
    releaseQuality?.();releaseQuality=undefined;
    refreshControlReadout=undefined;
    if(next!=="Dwell time"){lastPalmThreshold=undefined;dwellExpanded=false}
    releaseTrailer?.(); releaseTrailer=undefined;
    ops.clear();
    page = next;
    zoneEditing=["View","Tracking","Move preview","Mirror strength","Camera quality","Quality help"].includes(next);
    document.documentElement.toggleAttribute("data-zone-edit",zoneEditing);
    appearance();
    menu2.setAttribute("aria-expanded", String(!!page));
    panel.hidden = shade.hidden = !page;
    panel.dataset.page=page;
    if(tabTicket)syncTabCamera(element("start-error").textContent,!!page||!sheet.hidden||diagnosticsOpen);
    document.body.classList.toggle("position-preview", page === "Move preview");
    refreshScroll = void 0;
    panel.replaceChildren();
    if (!page) {
      place();
      if (live) menu2.focus({ preventScroll: true });
      return;
    }
    const header = document.createElement("header");
    const title = document.createElement("h1");
    title.id = "heading";
    title.textContent = page==="View"?"Camera & view":page;
    const grid = document.createElement("div");
    grid.className = "grid";
    function button(label, action, selected, value, iconName="gear", feedback=true) {
      const b = document.createElement("wa-button");
      b.setAttribute("type", "button");
      b.setAttribute("appearance", "plain");
      if (value) b.className = "setting";
      if (next === "Tracking" && value === label) value = void 0;
      b.dataset.dwell = "";
      b.dataset.do = label;
      if (!feedback) b.dataset.a38Silent = "";
      const icon = document.createElement("wa-icon");
      icon.slot="start";
      icon.setAttribute("aria-hidden","true");
      icon.setAttribute("library","system");
      const name = document.createElement("b");
      b.p7Label=(text,iconKey)=>{
        b.dataset.do=name.textContent=text;
        icon.setAttribute("name",isPillIcon("system",iconKey)?iconKey:"gear");
      };
      b.p7Label(label,iconName);
      const content = document.createElement("span");
      content.append(name);
      if (value) {
        const detail = document.createElement("small");
        detail.textContent = value;
        content.append(detail);
      }
      if (selected !== void 0) b.setAttribute("aria-pressed", String(selected));
      b.append(icon,content);
      b.addEventListener("click", (e) => {
        if (!a30Primary(e, b) && !(cfg.inputProfile === "legacy" && e.button === 0)) return;
        const owner = a30DwellTargets.get(b), audible = a30DwellTargets.has(b) ? "dwell" : "tool";
        queueMicrotask(() => {
          if (live && b.isConnected && !b.closest("[disabled],[inert],[hidden],[aria-disabled='true']") && !drag && ((b.id==="menu-camera"&&e.isTrusted)||ops.idle(owner,e.isTrusted))) {
            if (!e.isTrusted && b.hasAttribute("data-tap-only")) return;
            const lesson=ops.practice?.();
            if(lesson && (lesson.target!=="close" || lesson.close!==b || panel.hidden ||
               navigation.read().route!=="menu" || (!e.isTrusted && owner===undefined)))return;
            ops.accepted(() => action(e.isTrusted,owner), feedback ? audible : null);
            if(lesson && lesson===ops.practice?.() && panel.hidden &&
               navigation.read().route==="closed")gmFinish(true);
          }
        });
      });
      grid.append(b);
      return b;
    }
// Preserve the native range for touch, pointer and keyboard. Each step
    // uses the same guarded action path as every other stock menu button.
    function rangeSteps(input,title,apply){
      const strip=document.createElement("div");
      strip.className="range-steps";
      strip.setAttribute("role","group");
      strip.setAttribute("aria-label",title);
      const readout=document.createElement("output");
      readout.htmlFor.add(input.id);
      readout.id=input.id+"-value";
      readout.setAttribute("aria-live","polite");
      const min=Number(input.min),max=Number(input.max),step=Number(input.step);
      function makeStep(direction){
        const down=direction<0;
        const name=(down?"Decrease ":"Increase ")+title.toLowerCase();
        const b=button(name,trusted=>{
          const current=input.valueAsNumber;
          const value=Math.max(min,Math.min(max,current+direction*step));
          if(current!==value)apply(value,trusted);
        },undefined,undefined,down?"minus":"plus");
        b.id=input.id+(down?"-less":"-more");
        b.setAttribute("aria-label",name+" by "+step+" percentage points");
        b.setAttribute("aria-controls",input.id);
        b.querySelector("b").textContent=down?"−":"+";
        return b;
      }
      const less=makeStep(-1),more=makeStep(1);
      strip.append(less,readout,more);
      function sync(){
        const n=input.valueAsNumber;
        readout.textContent=n+"%";
        input.setAttribute("aria-valuetext",n+" percent");
        less.toggleAttribute("disabled",n<=min);
        more.toggleAttribute("disabled",n>=max);
      }
      input.addEventListener("input",e=>{if(e.isTrusted&&page===next)apply(input.valueAsNumber,true)});
      return {strip,sync};
    }

    function link(label,dest,icon="gear",value){
      const control=button(label,()=>visit(dest),undefined,value,icon);
      control.dataset.routeTarget=dest;
      return control;
    }
    if(route!=="menu")header.append(button("Back",()=>navigate("BACK"),undefined,undefined,"chevron-left"));
    const practice=ops.practice?.();
    const close=button("Close",()=>navigate("CLOSE"),undefined,undefined,"xmark");
    if(practice){
      practice.close=close;
      close.dataset.practiceClose="";
    }
    const more = button("Scroll", () => {
      const room = panel.clientHeight - header.offsetHeight;
      const step = Math.max(44,room-44);
      panel.scrollTop = more.dataset.do === "Top" ? 0 : panel.scrollTop + step;
      refreshScroll?.();
    }, void 0, void 0, "arrow-down");
    more.hidden = true;
    header.prepend(title);
    shownPhase=cameraPhase();
    const viewState=shownPhase;
    const {on,failed,label,description,icon,name,phase,hand}=cameraControl.presentation(viewState);
    const slot=button(label,trusted=>ops.camera(trusted,true,viewState),undefined,undefined,"eye",false);
    slot.id="menu-camera";
    slot.dataset.state=phase;
    slot.setAttribute("aria-label",name);
    slot.setAttribute("aria-description",description);
    const symbol=slot.querySelector("wa-icon");
    symbol.setAttribute("library","phosphor");
    symbol.setAttribute("name",icon);
    if(!hand){slot.removeAttribute("data-dwell");slot.dataset.tapOnly=""}
    slot.title=description;
    close.setAttribute("aria-label","Close menu");
    header.append(slot);
    header.append(more, close);
    panel.append(header, grid);
    if(failed){
      const issue=document.createElement("p");
      issue.id="camera-retry-note";issue.setAttribute("role","alert");
      issue.textContent=/denied/i.test(error)?"Camera access denied. Allow camera access in site settings, then select Retry.":error+" Check the camera, then select Retry.";
      grid.before(issue);
    }
    refreshScroll = () => {
      const limit = panel.scrollHeight - panel.clientHeight;
      more.hidden = limit <= 1 || grid.inert;
      if (more.hidden) return;
      const label = panel.scrollTop >= limit - 1 ? "Top" : "Scroll";
      if (more.dataset.do !== label) more.p7Label(label,label==="Top"?"arrow-up":"arrow-down");
    };
    const note = (s) => {
      const el = document.createElement("p");
      el.className = "note";
      el.textContent = s;
      panel.append(el);
      return el;
    };
    const change = (name, value, active, update, icon, feedback=true) => button(name, (trusted) => {
      undo = void 0;
      update(trusted);
      navigate("REFRESH", name);
    }, active, value, icon, feedback);
    function audioChoice(){
      button(ops.read().cueSounds==="on"?"Mute":"Unmute",trusted=>{
        ops.audio(trusted);
        navigate("REFRESH");
      },undefined,undefined,"volume-xmark",false);
    }
    function applyHands(label, value, forceVisual=false) {
      undo=void 0;
      void p7ChangeAppearance(value,forceVisual).then(()=>{ if (page===next) navigate("REFRESH",label); });
    }
    function p13TutorialFigure(surface){
      const box=document.createElement("figure");box.className="gm-cover";box.id="tutorial-"+surface;
      panel.append(box);const entry=gmMount(box,surface,matchMedia("(prefers-reduced-motion: reduce)").matches);
      const toggle=button(entry.paused?"Play trailer":"Pause trailer",()=>{
        const current=gmMounts.get(box);
        if(!current)return;
        current.paused=!current.paused;current.show(current.paused);
        toggle.p7Label(current.paused?"Play trailer":"Pause trailer",current.paused?"play":"pause");
      },undefined,undefined,"play");
      releaseTrailer=()=>gmClear(box);place()
    }
    function colorChange(side,color,label) {
      applyHands(label,{...p7Appearance,colors:{...p7Appearance.colors,[side]:color}});
    }
    switch (page) {
      case "Menu": {
        link("Controls","controls","gauge");
        link("Camera & view","view","eye");
        link("More settings","more","gear",bar.compact()?"Toolbar options":undefined);
        change("Wrist labels",p1Prefs.wristLabels?"On":"Off",p1Prefs.wristLabels,()=>{
          p1Prefs.wristLabels=!p1Prefs.wristLabels;
          document.documentElement.dataset.wristLabels=p1Prefs.wristLabels?"on":"off";
          saveP1Prefs();
          refreshWristLabels?.();
        },"eye");
        if(document.fullscreenEnabled && typeof document.documentElement.requestFullscreen==="function" && typeof document.exitFullscreen==="function"){
          const control=button(document.fullscreenElement===document.documentElement?"Exit full screen":"Full screen",async trusted=>{
            if(!trusted||!control.isConnected)return;
            try{
              if(document.fullscreenElement===document.documentElement)await document.exitFullscreen();
              else await document.documentElement.requestFullscreen();
            }catch{
              if(control.isConnected)note("Full screen unavailable. Try the browser's full screen option.");
            }
            syncFullscreen();
          },document.fullscreenElement===document.documentElement,undefined,"monitor-fill",false);
          control.id="device-full";
          control.removeAttribute("data-dwell");
        }
        if(p1Prefs.menuLayout!=="Quick")link("Appearance","appearance","palette");
        if(p1Prefs.menuLayout==="Advanced")link("Apps","apps","table-cells-large");
        link("Help","help","circle-question");
        if(p1Prefs.menuLayout!=="Quick")audioChoice();
        if (ops.paused()) button("Play", (trusted) => {
          navigate("CLOSE");
          bar.invoke("interactions", trusted);
        },void 0,void 0,"play");
        break;
      }
      case "Menu layout":{
        for(const [mode,detail] of [["Quick","Essential actions"],["Standard","Adds sound and appearance shortcuts"],["Advanced","Also adds an Apps shortcut"]]){
          const choice=button(mode,()=>{
            if(p1Prefs.menuLayout!==mode){
              p1Prefs.menuLayout=mode;saveP1Prefs();
            }
            navigate("HOME");
          },mode===p1Prefs.menuLayout,detail,"gear");
          choice.dataset.profile="";
        }
        note("Changes the shortcuts in Menu. Tracking stays the same.");
        break;
      }
      case "More settings":{
        link("Menu layout","layout","gear",p1Prefs.menuLayout);
        if(p1Prefs.menuLayout==="Quick"){
          link("Appearance","appearance","palette");
          audioChoice();
        }
        if(p1Prefs.menuLayout!=="Advanced")link("Apps","apps","table-cells-large");
        // Use the existing camera slot, Sound and Play where already exposed.
        for(const id of bar.overflow()){
          if(id==="camera" || id==="audio" || id==="interactions"&&ops.paused())continue;
          const face=bar.face(id);
          const shortcut=button(face.label,(trusted,owner)=>bar.invoke(id,trusted,"tool",owner),
            face.pressed,undefined,({interactions:"pause",mirror:"eye",rotate:"rotate-left"})[id],false);
          shortcut.dataset.overflow=id;
          shortcut.toggleAttribute("disabled",!!face.disabled);
        }
        const credits=link("Credits & notices","credits","file");
        credits.id="menu-credits";
        credits.dataset.next="";
        break;
      }
      case "Controls": {
        for(const [name,preset] of Object.entries(profileChoices.profiles)){
          change(name,preset.detail,name===activeAnticipation,()=>{
            p1Prefs.profile=name;applyControlProfile();
          },"gauge");
        }
        change("Early recognition",p1Prefs.earlyRecognition?"On":"Off",p1Prefs.earlyRecognition,()=>{
          p1Prefs.earlyRecognition=!p1Prefs.earlyRecognition;applyControlProfile();
        },"gauge");
        link("Dwell","dwell", "gauge");
        button("Reset profile",()=>{
          undo=void 0;
          p1Prefs.profile=profileChoices.selected;
          p1Prefs.earlyRecognition=true;
          delete p1Prefs.cursorOverride;
          applyControlProfile();
          navigate("REFRESH","Reset profile");
        },undefined,undefined,"rotate-left");
        mountControlReadout("controls",grid,note(""));
        const early=ops.read().gestureLeadMs;
        note(cursorName(hoverMode)+" cursor"+(p1Prefs.cursorOverride?" (set in Camera & view)":"")+(early?" · "+early+" ms lookahead":" · Early recognition off"));
        break;
      }
case "View": {
        const view=ops.read().view;
        for(const [id,title] of [["mirror","Full mirror"],["pip","Window"],["none","Hidden"]]){
          button(title,trusted=>{
            if(view===id)return;
            look.pip=id==="pip"?"show":"hide";
            ops.apply({...ops.read(),view:id},trusted);
            navigate("REFRESH",title);
          },view===id,undefined,"eye");
        }
        const area=look.activeZone;
        const sizes=document.createElement("div");
        sizes.className="frame-actions grid";
        sizes.setAttribute("role","group");
        sizes.setAttribute("aria-label","Active camera area");
        for(const [name,size] of [["Centered 80%",.8],["Full frame 100%",1]]){
          const centered=size===1||area.x===.5&&area.y===.5;
          const entry=button(name,()=>{
            if(area.size===size&&centered)return;
            zoneCut();
            look.activeZone={size,x:.5,y:.5};
            document.documentElement.dataset.activeZone=zoneKey(look.activeZone);
            undo=undefined;
            navigate("REFRESH",name);
          },area.size===size&&centered,undefined,size===1?"expand":"compress");
          sizes.append(entry);
        }
        grid.prepend(sizes);
        const strength=link("Mirror strength","strength","eye");
        strength.toggleAttribute("disabled",view!=="mirror");
        sizes.before(strength);
        sizes.before(link("Camera quality","quality","video-camera"));
        const qualityButton=grid.querySelector('[data-do="Camera quality"]');
        qualityButton.id="camera-quality";
        qualityButton.toggleAttribute("disabled",!on || !touchSession?.quality);

        const trackingChoice=link("Tracking","tracking","gauge");
        sizes.after(trackingChoice);
        const leadChoice=change("Cursor lead",p1Prefs.cursorOverride?cursorName(hoverMode):"Auto · "+cursorName(hoverMode),!!p1Prefs.cursorOverride,()=>{
          const nextMode=cursorModes[cursorModes.indexOf(p1Prefs.cursorOverride)+1];
          if(nextMode)p1Prefs.cursorOverride=nextMode;
          else delete p1Prefs.cursorOverride;
          applyControlProfile();
        },"gauge");
        for(const [id,title] of [[true,"Cursor + hand"],[false,"Cursor only"]]){
          button(title,()=>{
            setZoneHands(id);navigate("REFRESH",title);
          },zoneHands===id,undefined,"hand");
        }
        if(view==="pip")link("Move preview","preview","grip-lines");

        link("Move toolbar","toolbar","grip-lines");
        const switcher=button("Switch camera",(trusted,owner)=>{navigate("CLOSE");bar.invoke("rotate",trusted,"tool",owner);},undefined,undefined,"rotate-left");
        switcher.toggleAttribute("disabled",!on);
        trackingChoice.after(leadChoice);
        note(!on?"Start the camera to switch inputs or adjust quality.":view==="none"?"Picture hidden. Tracking stays on. Choose Stop camera in Menu to stop.":view==="pip"?"Drag the camera window after closing the menu.":"Tracking sets one area for both hands.");
        break;
      }

      case "Apps":
        link("Drawing","drawing","gear");
        link("Switch apps","switchApps","table-cells-large");
        break;
case "Camera quality": {
        const quality=touchSession?.quality;
        if(!quality){note("Start the camera to adjust its picture.");break}
        const initial=quality.status();
        let short=initial.cameraShort,fps=initial.cameraFps;
        const sizes=[360,480,720,1080,1440,2160,4320],rates=[30,60,90,120];
        const modes=Object.keys(captureChoices);
        const sizeLabel=n=>n+"p"+({1440:" QHD/2K",2160:" 4K",4320:" 8K"}[n]||"");
        const allowedRates=n=>rates.filter(rate=>quality.available(n,rate));
        const allowedSizes=()=>sizes.filter(n=>rates.some(rate=>quality.available(n,rate)));
        const cycle=(list,value)=>list.find(n=>n>value)??list[0]??value;
        const presets=[];
        for(const [key,name,detail] of [["low","Low","Less work"],["medium","Medium","Adaptive"],["high","High","More detail"]]){
          if(!quality.profile(key))continue;
          const choice=button(name,()=>{
            const sync=()=>{
              if(!info.isConnected)return;
              const applied=quality.status();
              short=applied.cameraShort;fps=applied.cameraFps;
              update();
            };
            const pending=quality.preset(key);
            if(pending)void pending.then(sync);else sync();
          },false,detail,"gauge");
          choice.id="quality-"+key;
          presets.push([key,choice]);
        }
        const extras=grid.cloneNode(false);
        extras.id="quality-controls";
        extras.hidden=true;
        const advanced=button("Advanced",()=>{
          ops.clear();
          dwell.handoff();
          extras.hidden=!extras.hidden;
          advanced.setAttribute("aria-expanded",String(!extras.hidden));
          update();
          place();
        });
        advanced.id="quality-advanced";
        advanced.setAttribute("aria-expanded","false");
        advanced.setAttribute("aria-controls",extras.id);
        const add=(id,label,act,icon="gauge")=>{
          const b=button(label,act,undefined,"…",icon);
          b.id="quality-"+id;
          extras.append(b);
          return b;
        };
        const cameraSize=add("camera-size","Camera size",()=>{
          short=cycle(allowedSizes(),short);
          if(!quality.available(short,fps))fps=allowedRates(short)[0]??fps;
          update();
        },"video");
        const cameraRate=add("camera-fps","Camera rate",()=>{
          fps=cycle(allowedRates(short),fps);
          update();
        });
        const apply=add("apply","Apply camera",()=>void quality.capture(short,fps),"check");
        const modelSize=add("model-size","Model input",()=>{
          quality.choose(modes[(modes.indexOf(quality.status().mode)+1)%modes.length]);
        });
        const modelRate=add("model-fps","Model rate",()=>quality.pace(quality.status().targetFps===30?60:30));
        const auto=button("Auto tracking",()=>quality.choose("auto"),false,undefined,"gauge");
        auto.id="quality-auto";
        extras.append(auto);
        const readout=mountQualityReadout(grid);
        const info=readout.root;
        info.className="quality-stats quality-compact quality-live";
        const detail=globalThis.document.createElement("div");
        detail.className="quality-stats quality-detail";
        detail.append(readout.request,readout.actual,readout.processing);
        grid.append(extras,detail);
        const help=link("Quality help","qualityHelp","circle-question");
        help.id="quality-help";
        function update(){
          if(!info.isConnected||page!=="Camera quality")return;
          const s=quality.status(),busy=s.changing;
          const active=touchSession?.processor;
          readout.update(s,active==="CPU"&&ops.read().delegate==="gpu"?"CPU (fallback)":active);
          for(const [key,choice] of presets){
            choice.setAttribute("aria-pressed",String(key===s.preset));
            choice.toggleAttribute("disabled",busy);
          }
          auto.setAttribute("aria-pressed",String(s.mode==="auto"));
          auto.toggleAttribute("disabled",busy);
          if(!extras.hidden){
            const set=(b,text,disabled=false)=>{
              const detail=b.querySelector("small");
              if(detail.textContent!==text)detail.textContent=text;
              b.toggleAttribute("disabled",busy||disabled);
            };
            const canApply=s.supported&&quality.available(short,fps);
            const changed=short!==s.cameraShort||fps!==s.cameraFps;
            const sizesNow=allowedSizes(),ratesNow=allowedRates(short);
            set(cameraSize,sizeLabel(short),!s.supported||!sizesNow.some(n=>n!==short));
            set(cameraRate,fps+" fps",!s.supported||!ratesNow.some(n=>n!==fps));
            set(apply,busy?"Applying…":!canApply?"Unavailable":sizeLabel(short)+" · "+fps+" fps",!canApply||!changed);
            set(modelSize,captureChoices[s.mode].label);
            set(modelRate,s.targetFps+" fps");
          }
          refreshScroll?.();
        }
        releaseQuality=quality.subscribe(update);
        break;
      }
      case "Quality help": {
        grid.hidden=true;
        note("Low reduces work. Medium adjusts detail as you go. High asks for more detail and faster tracking. The camera may supply less.");
        note("Advanced: choose a camera size and rate, then Apply camera. Tracking choices take effect immediately.");
        note("Cost averages frame preparation and recognition time per check.");
        note("Auto tracking starts at 480p and can drop to 360p. Model input and rate change immediately without changing the mirror. The model uses at most the available detail.");
        note("Start at 30 fps. Around 15 checks per second can still work. Try 60 fps on fast devices.");
        note("Measured counts every completed check. With hands counts only the frames that returned hand landmarks, once per frame even with two hands.");
        note("Settings last until you turn the camera off. After a camera change, open your palm to resume.");
        break;
      }

      case "Credits & notices": {
        grid.hidden=true;
        note("Hand illustrations adapted from BodyParts3D by DBCLS, licensed under CC BY 4.0.");
        note("The heart example uses recorded hand motion. It contains no camera footage.");
        note("Camera processing stays on this device. This browser can remember preferences and cache app files. Save a copy of your drawing before leaving.");
        const links=document.createElement("div");
        links.className="notice-links";
        for(const [label,path] of [["Credits and licenses","credits.html"],["Privacy and storage","privacy.html"]]){
          const link=document.createElement("a");
          link.textContent=label;link.href="./"+path;link.target="_blank";link.rel="noopener noreferrer";
          links.append(link);
        }
        panel.append(links);
        break;
      }
      case "About":
        note("PosePointer Whiteboard · Public beta");

        break;
      case "Help":
        const help=document.createElement("div");
        help.className="gesture-help";
        for(const text of [
          "Hold your palm open to turn one hand on. Point to draw. Open to lift.",
          "Point at a button to select it, or hold still over it. Use touch for Tap only buttons.",
          "Hold a fist to turn one hand off. Stop camera turns both hands off."
        ]){
          const line=document.createElement("p");line.textContent=text;help.append(line);
        }
        panel.insertBefore(help,grid);
        if(ops.cameraOn()&&touchSession&&!ops.paused())button("Replay tutorial",()=>{
          navigate("CLOSE");
          gmBegin(true,true);
        },undefined,undefined,"play");
        if(!tutorialSaved)note("Settings unavailable. This choice lasts only in this tab.");
        link("About","about","circle-question");
        link("Trailer","trailer","play");
        change("Skip tutorial on this device", p1Prefs.skip_tutorial_on_device ? "On" : "Off", p1Prefs.skip_tutorial_on_device, () => {
          setTutorialSkip(!p1Prefs.skip_tutorial_on_device);
        },"check");
        break;
      case "Trailer":
        p13TutorialFigure("trailer");
        break;
      case "Hands":
        if (!p7Appearance) {note("Hand appearance is unavailable. The current look was kept.");break;}
        const bySide=shellLook.cursorColors==="anatomical";
        button("Cursor colors",()=>{shellLook.cursorColors=bySide?"order":"anatomical";navigate("REFRESH","Cursor colors");},undefined,bySide?"Left / right":"First / second","palette");
        link(bySide?"Left color":"First color","left","eyedropper");
        link(bySide?"Right color":"Second color","right","eyedropper");
        link("Skin","skin","palette");
        button("Wireframe",()=>applyHands("Wireframe",{...p7Appearance,wireframe:!p7WireShown()},true),
          p7WireShown(),p7WireShown()?"On":"Off","grip-lines");
        if (touchSession?.profileControls) {
          const controls=touchSession.profileControls;
          button("Session profiles",()=>{controls.toggle();navigate("REFRESH","Session profiles");},
            controls.enabled(),controls.enabled()?"On":"Off","grip-lines");
          note(controls.status());
        }
        if (p7DisplayNote) note(p7DisplayNote);
        break;
      case "Hand skin":
        if (!p7Appearance) break;
        for (const row of p7Model.skins) button(row.label,
          ()=>applyHands(row.label,{...p7Appearance,skin:row.scene,wireframe:false},true),
          !p7Appearance.wireframe&&p7Appearance.skin===row.scene,void 0,"palette");
        if (p7DisplayNote) note(p7DisplayNote);
        break;
      case "Left color":
      case "Right color": {
        if (!p7Appearance) break;
        const side=page==="Left color"?"Left":"Right";
        const color=p7Appearance.colors[side];
        const custom=side==="Left"?"customLeft":"customRight";
        link("Custom color",custom,"eyedropper");
        for (const swatch of p7Model.swatches) {
          const row=button(swatch.label,()=>colorChange(side,swatch.color,swatch.label),
            color===swatch.color.toUpperCase(),void 0,"circle");
          row.classList.add("p7-swatch");
          row.style.setProperty("--p7-swatch",swatch.color);
        }
        const reset=()=>colorChange(side,p7Defaults().colors[side],"Default");
        button("Default",reset,color===p7Defaults().colors[side],void 0,"rotate-left");
        if (p7DisplayNote) note(p7DisplayNote);
        break;
      }
      case "Custom left":
      case "Custom right": {
        if (!p7Appearance) break;
        const side=page==="Custom left"?"Left":"Right";
        const hex=p7Appearance.colors[side];
        const selected=note(side+" hand "+hex);
        selected.classList.add("p7-color-value");
        selected.style.setProperty("--p7-swatch",hex);
        selected.setAttribute("role","status");
        const fine=!!p7Fine[side];
        change("Fine adjustment",fine?"On":"Off",fine,()=>{p7Fine[side]=!fine;},"gear");
        for (const [idx,channel] of ["Red","Green","Blue"].entries()) {
          const values=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
          for (const [dir,word,icon] of [[-1," less","minus"],[1," more","plus"]]) {
            const label=channel+word;
            const row=button(label,()=>{
              const copy=[...values];
              copy[idx]=Math.max(0,Math.min(255,copy[idx]+dir*(fine?p7Model.fine:p7Model.coarse)));
              colorChange(side,"#"+copy.map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase(),label);
            },void 0,void 0,icon);
            row.disabled=(dir<0&&values[idx]===0)||(dir>0&&values[idx]===255);
          }
        }
        if (p7DisplayNote) note(p7DisplayNote);
        break;
      }

      case "Dwell time": {
        const labels = typeof look.dwellLabels === "object" && look.dwellLabels !== null ? look.dwellLabels : {};
        const keys = ["fast", "normal", "slow"];
        const options2 = keys.map(key => [look.dwellDurationsMs?.[key], key]);
        if (!options2.every(([ms, key]) => Number.isInteger(ms) && ms >= geometry.minDwellMs && ms <= geometry.maxDwellMs &&
          typeof labels[key] === "string" && /^[A-Za-z ]+$/.test(String(labels[key])))) {
          note("Dwell options are unavailable. Existing timing kept.");
          console.warn("Toolbar: invalid dwell options.");
          break;
        }
        const presets=options2.map(([ms,key])=>[ms,button(String(labels[key]),
          (trusted,owner)=>setDuration(ms,owner),look.dwellMs===ms,ms+" ms","gauge")]);
        const advanced=button("Advanced",(trusted,owner)=>{
          recordPalm(owner);
          dwellExpanded=!dwellExpanded;
          syncDwell();
          place();
        });
        advanced.id="dwell-advanced";
        advanced.setAttribute("aria-controls","dwell-less dwell-more");
        const min=geometry.minDwellMs,max=geometry.maxDwellMs;
        const less=button("−50 ms",(trusted,owner)=>setDuration(look.dwellMs-50,owner),undefined,undefined,"minus");
        const moreTime=button("+50 ms",(trusted,owner)=>setDuration(look.dwellMs+50,owner),undefined,undefined,"plus");
        less.id="dwell-less";moreTime.id="dwell-more";
        less.setAttribute("aria-label","Decrease dwell by 50 milliseconds");
        moreTime.setAttribute("aria-label","Increase dwell by 50 milliseconds");
        function recordPalm(owner){
          // A confirmed Point can act instantly. Only a palm proves the old hold threshold.
          if(owner!==undefined&&touchSession?.cursors.some(c=>c.pointerId===owner&&
            c.landmarks&&c.armed&&!c.ignored&&c.dwellPose==="palm"))lastPalmThreshold=look.dwellMs;
        }
        function setDuration(ms,owner){
          recordPalm(owner);
          undo=undefined;
          panel.querySelector('.reset-actions [data-do="Undo"]')?.setAttribute("disabled","");
          look.dwellMs=Math.max(min,Math.min(max,ms));
          syncDwell();
        }
        function syncDwell(initial=false){
          if(!initial){ops.clear();dwell.handoff()}
          const focused=globalThis.document.activeElement;
          for(const [ms,entry] of presets)entry.setAttribute("aria-pressed",String(ms===look.dwellMs));
          advanced.setAttribute("aria-expanded",String(dwellExpanded));
          less.hidden=moreTime.hidden=!dwellExpanded;
          less.toggleAttribute("disabled",look.dwellMs<=min);
          moreTime.toggleAttribute("disabled",look.dwellMs>=max);
          if(focused===less&&look.dwellMs<=min)moreTime.focus({preventScroll:true});
          if(focused===moreTime&&look.dwellMs>=max)less.focus({preventScroll:true});
          refreshControlReadout?.();
          refreshScroll?.();
        }
        mountControlReadout("dwell",grid,note(""));
        syncDwell(true);
        break;
      }
      case "Move toolbar":
      case "Move preview":
        for (const side of edges) {
          const label = side[0].toUpperCase() + side.slice(1);
          button(label, () => {
            undo = void 0;
            if (page === "Move preview") {
              const pos = remembered.preview ?? defaultsPreview;
              remembered.preview = side === "left" || side === "right" ? { ...pos, x: sides[side].x } : { ...pos, y: sides[side].y };
              priority = "preview";
              savePlacement();
              navigate("REFRESH", label);
            } else {
              commitPill(sides[side]);
              orient(true);
              navigate("CLOSE");
            }
          }, page === "Move toolbar" ? look.dock === side : void 0);
        }
        break;
case "Tracking": {
        const updateZone=(size,x,y)=>{
          const nextArea={size:Math.min(2,Math.max(.25,Math.round(size*20)/20)),x,y};
          if(nextArea.size===1){nextArea.x=.5;nextArea.y=.5}
          if(zoneKey(nextArea)===zoneKey(look.activeZone))return;
          zoneCut();
          look.activeZone=nextArea;
          undo=undefined;
          refreshZone();
        };
        const control=document.createElement("label"),caption=document.createElement("span"),sizeInput=document.createElement("input");
        control.className="zone-size";
        sizeInput.type="range";sizeInput.id="zone-size";sizeInput.min="25";sizeInput.max="200";sizeInput.step="5";
        sizeInput.setAttribute("aria-label","Active area size");
        const steps=rangeSteps(sizeInput,"Active area size",n=>updateZone(n/100,look.activeZone.x,look.activeZone.y));
        control.append(caption,sizeInput);
const area=document.createElement("div"),selection=document.createElement("i");
        area.id="zone-map";area.setAttribute("role","group");
        area.setAttribute("aria-label","Position active area. Drag or use arrow keys.");area.tabIndex=0;
        selection.id="zone-selection";area.append(selection);
        const group=document.createElement("div");group.className="zone-options";
        group.append(area,control);grid.append(group,steps.strip);
        change("Map",look.mapping==="fit"?"Fit":"Stretch",look.mapping==="stretch",()=>{
          zoneCut();look.mapping=look.mapping==="fit"?"stretch":"fit";
        });
        change("Mirror",look.mirror==="mirror"?"Mirror":"Direct",look.mirror==="mirror",()=>{
          zoneCut();look.mirror=look.mirror==="mirror"?"direct":"mirror";
        });
        let moving=null;
        area.addEventListener("pointerdown",e=>{
          if(!e.isTrusted||!e.isPrimary||e.button!==0||moving||!ops.idle())return;
          e.stopPropagation();e.preventDefault();
          area.setPointerCapture(e.pointerId);area.focus({preventScroll:true});
          const box=area.getBoundingClientRect(),q=look.activeZone;
          const size=q.size===1?.5:q.size;
          const rx=(e.clientX-box.left)/box.width,ry=(e.clientY-box.top)/box.height;
          const span=size>1?1/size:size, hit=q.size!==1&&e.target===selection;
          moving={id:e.pointerId,box,size,span,dx:hit?rx-(1-span)*q.x:span/2,dy:hit?ry-(1-span)*q.y:span/2};
          moveArea(e);
        });
        const clipZone=n=>Math.round(1000*Math.min(1,Math.max(0,n)))/1000;
        function moveArea(e){
          if(!e.isTrusted||moving?.id!==e.pointerId||page!=="Tracking")return;
          const {box,size,span,dx,dy}=moving;
          updateZone(size,clipZone(((e.clientX-box.left)/box.width-dx)/(1-span)),clipZone(((e.clientY-box.top)/box.height-dy)/(1-span)));
        }
        area.addEventListener("pointermove",moveArea);
        area.addEventListener("pointerup",moveArea);
        area.addEventListener("lostpointercapture",()=>{moving=null});
        area.addEventListener("keydown",e=>{
          const delta={ArrowUp:[0,-.1],ArrowDown:[0,.1],ArrowLeft:[-.1,0],ArrowRight:[.1,0]}[e.key];
          if(!e.isTrusted||!delta||!ops.idle())return;
          e.stopPropagation();e.preventDefault();
          const q=look.activeZone;updateZone(q.size===1?.5:q.size,clipZone(q.x+delta[0]),clipZone(q.y+delta[1]));
        });

        const presets=[];
        for(const [title,x,y,size] of [["Top left",0,0],["Top right",1,0],["Bottom left",0,1],["Bottom right",1,1],["Center",.5,.5],["Full area",.5,.5,1]]){
          const b=button(title,()=>updateZone(size??(look.activeZone.size===1&&x!==.5?.5:look.activeZone.size),x,y),false,undefined,"grip-lines");
          presets.push({b,x,y,size});
        }
        function refreshZone(){
          const q=look.activeZone;
          const n=Math.round(q.size*100);
          const span=Math.min(q.size,1/q.size);
          Object.assign(selection.style,{left:(1-span)*q.x*100+"%",top:(1-span)*q.y*100+"%",width:span*100+"%",height:span*100+"%"});
          area.title=q.size>1?"Drag the camera within the board":"Drag the active area on the camera";
          caption.textContent=q.size>1?"Camera inset":"Active area";
          sizeInput.value=String(n);steps.sync();
          for(const p of presets)p.b.setAttribute("aria-pressed",String(p.size?q.size===1:q.size!==1&&q.x===p.x&&q.y===p.y));
          document.documentElement.dataset.activeZone=zoneKey(q)
        }
        refreshZone();
        mountControlReadout("tracking",grid,note(""));
        note("80% leaves a tracking margin. 100% shows the full frame. Fit keeps proportions. Stretch fills the board. Open your palm inside to activate. Point to draw.");
        break;
      }

case "Mirror strength": {
        const range=document.createElement("input");
        range.type="range";range.id="mirror-strength";
        range.min="10";range.max="100";range.step="10";range.value=String(p1Prefs.picture);
        range.setAttribute("aria-label","Mirror strength");
        const choices=[];
        function syncStrength(){
          range.value=String(p1Prefs.picture);
          steps.sync();
          for(const [value,b] of choices)b.setAttribute("aria-pressed",String(value===p1Prefs.picture));
        }
        function selectStrength(value,trusted){
          if(!p1Opacity.includes(value))return;
          if(value!==p1Prefs.picture)ops.apply({...ops.read(),picture:value},trusted);
          syncStrength();
        }
        const steps=rangeSteps(range,"Mirror strength",selectStrength);
        grid.append(steps.strip,range);
        for(const value of [10,20,40,60]){
          const b=button(value+"%",trusted=>selectStrength(value,trusted),value===p1Prefs.picture,undefined,"eye");
          choices.push([value,b]);
        }
        note("20% keeps the board clear. At 100% the camera covers the board.");
        syncStrength();
        break;
      }

      case "Appearance": {
        for(const [field,label,values,icon] of [
          ["menuDisplay","Menu button",[["icon-label","Icon + label"],["icon","Icon only"],["label","Label only"]],"bars"],
          ["gripStyle","Grip",[["dots","Dots"],["side","Side rail"],["top","Top bar"]],"grip-vertical"]
        ]){
          const position=values.findIndex(([key])=>key===pillPresentation(look)[field]);
          change(label,values[position][1],undefined,()=>{
            look.pill={...look.pill,[field]:values[(position+1)%values.length][0]};
          },icon);
        }
        const mode=orientation();
        change("Orientation",({"nearest-edge":"Nearest edge",horizontal:"Horizontal",vertical:"Vertical"})[mode],undefined,()=>{
          look.placement={...look.placement,orientation:orientations[(orientations.indexOf(mode)+1)%orientations.length]};
        },"rotate-left");
        link("Hands","hands","palette");
        change("Sound", ops.read().cueSounds === "on" ? "On" : "Off", ops.read().cueSounds === "on", (trusted) => {
          ops.audio(trusted);
        }, "volume-xmark", false);
        link("Finishes","finishes", "palette");
        break;
      }
      case "Finishes":
        for (const [field, label] of [["menu", "Menu finish"], ["toolbar", "Toolbar finish"]]) {
          change(
            label,
            look[field] === "glass" ? "Light" : "Dark",
            look[field] === "ink",
            () => {
              look[field] = look[field] === "glass" ? "ink" : "glass";
            }
          );
        }
        change(
          "Colors",
          look.palette === "B" ? "Mint" : "Blue",
          look.palette === "A",
          () => {
            look.palette = look.palette === "B" ? "A" : "B";
          }
        );
        break;
      case "Drawing": {
        const current = ops.read().inputProfile;
        for (const [profile,label] of [["stock","Stock input"],["legacy","Legacy gestures"]]) {
          const row = button(label, trusted => {
            if (running || busy || profile === current) return;
            ops.apply({...ops.read(),inputProfile:profile},trusted);
            navigate("REFRESH",label);
          },profile === current,void 0,"gear");
          row.disabled = running || busy;
        }
        note("Stop to switch input. Stock input leaves zoom to the board.");
        break;
      }
      case "Switch apps":
        for (const {id,label} of testers.values()) {
          button(label, (trusted) => {
            undo = void 0;
            if (ops.read().tester !== id) ops.apply({ ...ops.read(), tester: id }, trusted);
            navigate("CLOSE");
          }, ops.read().tester === id);
        }
        note("Save before switching apps or resetting. Undo restores settings, not app content.");
        break;
    }
    const group = page;
    function resetRow(scope) {
      const label = "Reset " + (scope === "Menu" ? "everything" : scope === "Dwell time" ? "Dwell" : scope === "Switch apps" ? "Apps" : scope);
      const pair = document.createElement("div");
      pair.className = "grid reset-actions";
      let asking = false;
      const reset = button(label, () => {
        if (asking) {
          navigate("REFRESH", label);
          return;
        }
        asking = true;
        ops.clear();
        grid.inert = true;
        more.hidden = true;
        panel.querySelectorAll(".reset-actions").forEach((other) => {
          other.inert = other !== pair;
        });
        title.textContent = label + "?";
        reset.p7Label("Cancel","xmark");
        commit.p7Label("Confirm","check");
        commit.removeAttribute("disabled");
        reset.focus({ preventScroll: true });
      },void 0,void 0,"rotate-left");
      const commit = button("Undo", (trusted) => {
        if (asking) {
          undo = { group: scope, saved: snapshot2() };
          restore(scope, defaults3, trusted);
        } else if (undo?.group === scope) {
          const prior = undo;
          undo = void 0;
          restore(scope, prior.saved, trusted);
        } else return;
        navigate("REFRESH", asking ? "Undo" : label);
      },void 0,void 0,"rotate-left");
      commit.toggleAttribute("disabled", undo?.group !== scope);
      pair.append(reset, commit);
      panel.append(pair);
    }
    if (["Dwell time","Move toolbar","Move preview","Tracking","Appearance","Finishes","Drawing","Switch apps"].includes(group)) resetRow(group);
    if (group === "Apps") resetRow("Menu");
    if (group === "Apps" && ops.read().tester !== defaults3.cfg.tester) {
      note("Reset everything switches apps. Save your work first. Undo restores settings only.");
    }
    decorateMenu(panel);
    if(practice){
      // Keep the real Menu layout. Only the actual Close action and
      // persistent coach controls are available in this exercise.
      for(const b of panel.querySelectorAll("wa-button"))if(b!==close)b.inert=true;
      grid.inert=true;
    }
    if(page==="View"){
      for(const [caption,labels] of [["Camera picture",["Full mirror","Window","Hidden"]],["Pointer",["Cursor + hand","Cursor only"]]]){
        const choices=labels.map(label=>grid.querySelector('[data-do="'+label+'"]'));
        if(!choices.every(Boolean))continue;
        const group=document.createElement("div");
        group.className="visual-choices grid";
        group.setAttribute("role","group");group.setAttribute("aria-label",caption);
        choices[0].before(group);
        group.append(...choices);
      }
    }
    panel.scrollTop = 0;
    place();
    const focusTargets=Array.from(panel.querySelectorAll("wa-button:not([disabled])"));
    const opposite=focus?.endsWith(" less")?focus.replace(/ less$/," more"):focus?.endsWith(" more")?focus.replace(/ more$/," less"):null;
    const target=focus==="@camera"?slot:focusTargets.find(b=>returnRoute&&b.dataset.routeTarget===returnRoute)??focusTargets.find(b=>b.dataset.do===focus)??focusTargets.find(b=>b.dataset.do===opposite)??close;
    requestAnimationFrame(() => {
      if (target.isConnected && !target.closest("[hidden],[inert]")) {
        target.focus({ preventScroll: true });
        place();
        if (grid.contains(target) || target.closest(".reset-actions")) {
          const tr=target.getBoundingClientRect(),pr=panel.getBoundingClientRect(),hr=header.getBoundingClientRect();
          const below=tr.bottom-pr.bottom;
          const above=hr.bottom-tr.top;
          if (below>0) panel.scrollTop+=below+sizes.gapPx;
          else if(above>0) panel.scrollTop-=above+sizes.gapPx;
        }
      }
    });
  }
  const toggle = (target, audible = "tool", owner) => {
    if (!live || drag || ops.practice?.()) return;
    queueMicrotask(() => {
      if (live && !drag && !ops.practice?.() && ops.idle(owner)) ops.accepted(() => navigate(target), audible);
    });
  };
  shade.addEventListener("click", () => toggle("CLOSE"));
  mini.addEventListener("click", (e) => {
    if (!a30Primary(e,mini) || mini.hidden) return;
    const held = a30DwellTargets.has(mini);
    if (!suppressMini || held || !e.detail) toggle("PREVIEW", held ? "dwell" : "tool",a30DwellTargets.get(mini));
  });
  grip.addEventListener("click", (e) => {
    if (!a30Primary(e, grip) && cfg.inputProfile !== "legacy") return;
    const dwell = a30DwellTargets.has(grip);
    if (!suppressGrip || dwell || !e.detail) toggle("TOOLBAR", dwell ? "dwell" : "tool",a30DwellTargets.get(grip));
  });
  grip.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!e.repeat && e.key === "Enter") toggle("TOOLBAR");
  });
  grip.addEventListener("keyup", (e) => {
    if (e.key === " ") {
      e.preventDefault();
      toggle("TOOLBAR");
    }
  });
  function moveGrip(point4) {
    dragPoint = point4;
  }
  function pickup(x, y) {
    if (!live || drag || document.hidden || !ops.idle() || !ops.cameraOn()) return false;
    const r = pill.getBoundingClientRect();
    if (page) navigate("CLOSE");
    const restore2 = [node("app"), pill, mini, ...Array.from(document.querySelectorAll("#lab > :not(#dock)"))].filter((el) => !el.inert);
    carrying = { manual, vertical, offset: { x: x - r.left, y: y - r.top }, restore: restore2 };
    drag = { target: grip, original: { ...look } };
    dock2.dataset.carrying = "";
    document.body.classList.add("dragging");
    for (const el of restore2) el.inert = true;
    shield.hidden = false;
    const { width, height } = hint.getBoundingClientRect();
    const a = area(width, height, false);
    const requested = { x: a.x + a.w / 2, y: y < innerHeight / 2 ? a.y + a.h : a.y };
    const clear = ops.avoid(requested, width, height, a) ?? requested;
    hint.style.left = px(clear.x);
    hint.style.top = px(clear.y);
    cancelCarry.focus({ preventScroll: true });
    place();
    ops.accepted();
    return true;
  }
  function carryTo(x, y) {
    if (!carrying) return false;
    moveGrip({ x: x - carrying.offset.x, y: y - carrying.offset.y });
    place();
    const r = cancelCarry.getBoundingClientRect();
    return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
  }
  function finishCarry(reason) {
    if (!carrying || !drag) return;
    if (reason === "drop" && dragPoint) landPill();
    else {
      Object.assign(look, drag.original);
      manual = carrying.manual;
      vertical = carrying.vertical;
    }
    for (const el of carrying.restore) el.inert = false;
    carrying = drag = void 0;
    dragPoint = void 0;
    shield.hidden = true;
    delete dock2.dataset.carrying;
    document.body.classList.remove("dragging");
    ops.clear();
    place(true);
    if (live) grip.focus({ preventScroll: true });
    if (reason !== "loss") ops.accepted();
  }
  cancelCarry.addEventListener("click", (e) => {
    if (a30Primary(e, cancelCarry)) finishCarry("cancel");
  });
  const cancel2 = [grip, mini].map((target) => floatingPanel(
    target === grip ? pill : mini,
    target,
    null,
    target.id,
    void 0,
    void 0,
    {
      slop: dragSlopPx,
      begin(e) {
        if (!live || drag || e.isTrusted && !ops.idle()) return false;
        if (target === grip) suppressGrip = false;
        else suppressMini = false;
        drag = { target, original: { ...look } };
        dock2.dataset.dragging = "";
        ops.clear();
        return true;
      },
      move(point4) {
        if (target === grip) {
          suppressGrip = true;
          document.body.classList.add("dragging");
          moveGrip(point4);
        } else {
          suppressMini = true;
          dragPoint = point4;
        }
        place();
      },
      finish(moved, release) {
        if (!drag) return;
        if (target === grip) {
          if (moved && release && dragPoint) landPill();
          if (!release) suppressGrip = true;
        } else {
          if (moved && release && dragPoint) landPreview();
          if (!release) suppressMini = true;
        }
        drag = void 0;
        dragPoint = void 0;
        delete dock2.dataset.dragging;
        document.body.classList.remove("dragging");
        place();
        if (moved && release) ops.accepted();
      }
    }
  ));
  const interrupt = () => {
    finishCarry("loss");
    for (const stop3 of cancel2) stop3();
  };
  window.addEventListener("blur", () => {
    finishCarry("loss");
    ops.clear();
  });
  window.addEventListener("resize", () => {
    interrupt();
    ops.clear();
    place();
  });
  new ResizeObserver(() => place()).observe(pill);
  document.addEventListener("keydown", (e) => {
    if (!live || e.key !== "Escape" || !drag && !page) return;
    e.preventDefault();
    if (carrying) finishCarry("cancel");
    else if (drag) interrupt();
    else {
      const lesson=ops.practice?.();
      navigate("CLOSE");
      if(lesson && !page)gmToolbar(lesson,"menu");
      else if(e.isTrusted && !page && cfg.inputProfile==="stock")dwell.escape();
    }
  });
  mini.addEventListener("keydown", (e) => {
    if (!live || drag || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const q = remembered.preview ?? defaultsPreview;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") remembered.preview = { ...q, x: clip2(q.x + (e.key === "ArrowRight" ? 0.1 : -0.1)) };
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") remembered.preview = { ...q, y: clip2(q.y + (e.key === "ArrowDown" ? 0.1 : -0.1)) };
    else return;
    priority = "preview";
    savePlacement();
    place();
  });
  function deactivate() {
    live = false;
    resume.hidden = notice2.hidden = true;
    interrupt();
    navigate("CLOSE");
    aspect = 0;
    shownPreview = void 0;
  }
  window.addEventListener("pagehide", deactivate);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) deactivate();
  });
  appearance();
  return {
    closePractice(){if(page)navigate("CLOSE")},
    pickup,
    carryTo,
    finishCarry,
    carrying: () => Boolean(carrying),
    positionRecovery,
    place: () => place(true),
    update(visible) {
      const sizeChanged = bar.update();
      if(visible)refreshControlReadout?.();
      if(visible&&page&&shownPhase!==cameraPhase()){
        const y=panel.scrollTop;
        const focus=panel.contains(document.activeElement)&&document.activeElement.id!=="menu-camera"?document.activeElement.dataset.do:null;
        navigate("REFRESH",focus||"@camera");
        // Preserve the subpage offset through custom-element updates and focus restoration.
        const slot=panel.querySelector("#menu-camera");
        const restore=()=>{if(slot?.isConnected){panel.scrollTop=shownPhase==="retry"?0:y;refreshScroll?.();}};
        restore();
        requestAnimationFrame(restore);
        refreshScroll?.();
      }
      if (visible === live) {
        if (sizeChanged) place();
        return;
      }
      live = visible;
      if (!visible) deactivate();
      else place();
    }
  };
}


// P2-R5 Public beta: shell display only.
// Use the same Phaser canvas as the ivory overlay's pointer, never a second clock.
const makeSessionDisplay = (()=>{
// Session-local projection estimates. No identity survives reset or leaves this process.
let sessionSequence=0;
const sides=["Left","Right"];
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const rms=(a,b)=>dist(a,b)/Math.sqrt(a.length);
function observe(row,aspect) {
  const h=row?.landmarks;
  if(!sides.includes(row?.handedness)||row.ignored||row.inCrop===false||!Number.isSafeInteger(row.pointerId)||
     !Array.isArray(h)||h.length!==21||!(aspect>0&&aspect<=8)||!h.every(p=>p&&[p.x,p.y,p.z].every(Number.isFinite)&&
       p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1&&Math.abs(p.z)<2))return;
  const p=h.map(q=>[q.x*aspect,q.y,q.z*aspect]);
  const d=(i,j)=>dist(p[i],p[j]);
  const width=d(5,17),span=d(0,9);
  if(width<.018||span<.018||span/width<.35||span/width>3.5)return;
  const palm=[span,d(0,5),d(0,17),d(5,9),d(9,13),d(13,17)].map(x=>x/width);
  if(palm.some(x=>x<.025||x>4))return;
  const cross=((p[5][0]-p[0][0])*(p[17][1]-p[0][1])-(p[17][0]-p[0][0])*(p[5][1]-p[0][1]));
  const winding=Math.sign(cross);
  if(Math.abs(cross)<width*span*.10)return;
  const angles=[];
  for(const k of [1,5,9,13,17]){
    for(let i=k;i<k+3;i++)if(d(i,i+1)<.01*width||d(i,i+1)>2*width)return;
    for(const j of [k+1,k+2]){
      const a=d(j-1,j),b=d(j,j+1),c=d(j-1,j+1);
      angles.push(Math.acos(Math.min(1,Math.max(-1,(c*c-a*a-b*b)/(2*a*b))))*180/Math.PI);
    }
  }
  const center=[0,1].map(k=>(p[0][k]+p[5][k]+p[9][k]+p[17][k])/4);
  return {palm,width,winding,angles,center,id:row.pointerId,side:row.handedness};
}
function learn(p,x){
  p.count++;
  x.angles.forEach((a,i)=>{
    const delta=a-p.mean[i];
    p.mean[i]+=delta/p.count;
    p.m2[i]+=delta*(a-p.mean[i]);
  });
  x.palm.forEach((r,i)=>p.palm[i]+=(r-p.palm[i])/p.count);
}
function createProfile(settings={}){
  const enabled=settings?.enabled===true;
  const bounded=(n,lo,hi,d)=>Number.isInteger(n)&&n>=lo&&n<=hi?n:d;
  const windowMs=bounded(settings?.windowMs,150,1000,750);
  const initialFrames=bounded(settings?.initialFrames,4,20,4);
  const returnFrames=bounded(settings?.returnFrames,3,12,3);
  const bank=new Map(),pending=new Map();
  let last=-Infinity,session=++sessionSequence;
  function cut(){
    pending.clear();
    for(const p of bank.values()){p.motion=null;p.missing=true}
  }
  function reset(){cut();bank.clear();last=-Infinity;session=++sessionSequence}
  function summary(){
    return Object.fromEntries(sides.map(s=>{
      const p=bank.get(s);
      return [s,p?{profileId:p.id,count:p.count,mean:[...p.mean],variance:p.m2.map(v=>v/(p.count-1)),palm:[...p.palm]}:null];
    }));
  }
  function update(t,rows,aspect=1){
    if(!Array.isArray(rows))return [];
    const result=rows.map(r=>({pointerId:r?.pointerId,side:null,profileId:null,recovered:false,learned:false,reason:'unknown'}));
    if(!enabled||!Number.isFinite(t)||t<0||t<=last)return result;
    last=t;
    const xs=rows.map(r=>observe(r,aspect));
    function absent(side){
      pending.delete(side);
      const p=bank.get(side);
      if(p){p.missing=true;if(p.motion&&t-p.motion.t>windowMs)p.motion=null}
    }
    if(rows.length>2||xs.some(x=>!x)||new Set(xs.map(x=>x.side)).size!==xs.length||
       new Set(xs.map(x=>x.id)).size!==xs.length||
       (xs.length===2&&dist(xs[0].center,xs[1].center)<.85*Math.max(xs[0].width,xs[1].width))){
      sides.forEach(absent);return result;
    }
    for(const s of sides)if(!xs.some(x=>x.side===s))absent(s);
    xs.forEach((x,i)=>{
      const row=rows[i],out=result[i],s=x.side;
      let p=bank.get(s);
      const m=p?.motion,dt=m?t-m.t:Infinity;
      const fresh=!!m&&dt<=windowMs;
      const nearby=fresh&&dist(x.center,m.center.map((v,j)=>v+Math.min(dt,120)*m.velocity[j]))<Math.min(.32,1.2*m.width+.0002*dt)&&Math.abs(Math.log(x.width/m.width))<.44;
      const established=!!p&&!p.missing&&dt<=150&&m.id===x.id&&nearby;
      if(row.state!=='open'||row.early||row.disarmHolding||row.disarmedByGesture){
        absent(s);out.reason='bypass';return;
      }
      const confirmed=row.sideConfirmed===true;
      if(p){
        if(x.winding!==p.winding){absent(s);out.reason="orientation";return}
        const shape=rms(x.palm,p.palm);
        const angular=rms(x.angles,p.mean);
        const scatter=Math.sqrt(p.m2.reduce((a,b)=>a+b,0)/(p.count-1)/10);
        if(shape>(fresh ? .15 : .095)||(!established&&angular>(fresh?32:20)+Math.min(12,scatter))){
          absent(s);out.reason='mismatch';return;
        }
        if(fresh&&!nearby){absent(s);out.reason='trajectory';return}
      }
      if(!p||!fresh){
        if(!confirmed){absent(s);out.reason='unconfirmed';return}
        let trial=pending.get(s);
        if(!trial||trial.id!==x.id||trial.winding!==x.winding||t-trial.t>150||dist(x.center,trial.center)>x.width||
           rms(trial.palm,x.palm)>.1)trial={id:x.id,winding:x.winding,samples:[]};
        trial.samples.push(x);Object.assign(trial,{t,center:x.center,palm:x.palm});
        pending.set(s,trial);
        if(trial.samples.length<(p?returnFrames:initialFrames)){out.reason='confirming';return}
        if(!p){
          p={winding:x.winding,id:'session-'+session+'-'+s,count:0,mean:Array(10).fill(0),m2:Array(10).fill(0),palm:Array(6).fill(0)};
          bank.set(s,p);
        }else out.recovered=true;
        trial.samples.forEach(v=>learn(p,v));pending.delete(s);out.learned=true;
      }else{
        out.recovered=!established;
        if(confirmed){learn(p,x);out.learned=true}
      }
      // An unconfirmed inference cannot extend its own association window.
      if(confirmed){
        p.motion={id:x.id,t,center:x.center,width:x.width,velocity:x.center.map((v,j)=>established?Math.max(-.001,Math.min(.001,(v-m.center[j])/dt)):0)};
        p.missing=false;
      }
      Object.assign(out,{side:s,profileId:p.id,reason:out.recovered?'recovered':'matched'});
    });
    return result;
  }
  return {update,summary,cut,reset};
}

function sessionDisplay(settings) {
  const profiles=createProfile(settings);
  let active=settings?.enabled===true;
  const restored=new Set();
  function clear(){profiles.reset();restored.clear()}
  function stop(){active=false;clear()}
  function toggle(){clear();active=!active&&settings?.enabled===true}
  function status(){
    if(!active)return "Off. No hand profiles retained.";
    const snapshot=profiles.summary();
    return ["Left","Right"].map(side=>side+" "+(!snapshot[side]?"learning":restored.has(side)?"recovered":"ready")).join(" / ")+". RAM only. Stop clears both.";
  }
  function project(frame,cursors,aspect){
    if(!active)return cursors;
    try{
      const hands=frame.hands??[], labels=frame.handedness??[];
      const visible=cursors.filter(c=>c.landmarks&&!c.ignored);
      const ambiguous=hands.length!==visible.length||hands.length!==labels.length||
        new Set(labels).size!==hands.length||visible.some(c=>!labels.includes(c.handedness));
      const rows=ambiguous?[]:visible.map(c=>({
        pointerId:c.pointerId,handedness:c.handedness,state:c.state,
        sideConfirmed:c.sideConfirmed,inCrop:c.inCrop,early:c.early,
        disarmHolding:c.disarmHolding,disarmedByGesture:c.disarmedByGesture,
        landmarks:frame.mirrored===false ? hands[labels.indexOf(c.handedness)].map(q=>({...q,x:1-q.x})) : hands[labels.indexOf(c.handedness)]
      }));
      const matches=profiles.update(frame.t,rows,aspect);
      const assigned=new Map();
      for(const m of matches)if(m.profileId){
        assigned.set(m.pointerId,m.side);
        if(m.recovered)restored.add(m.side);
      }
      return cursors.map(c=>{
        const side=assigned.get(c.pointerId);
        if(!side||c.state!=="open"||c.ignored||!c.landmarks)return c;
        return {...c,sessionSide:side};
      });
    }catch{profiles.cut();return cursors}
  }
  return {project,stop,toggle,status,enabled:()=>active,cut:profiles.cut};
}

return sessionDisplay;})();
const p5Side = new Map();
function p5ColorFor(side) {
  const choice=shellLook?.handAccents;
  const tint=choice?.enabled===true && (side==="Left"||side==="Right") ? p7Appearance?.colors[side] ?? choice[side] : null;
  return typeof tint==="string"&&/^#[0-9a-f]{6}$/i.test(tint) ? tint : tokens_default.colors.idle;
}
function p5RecordSides(rows) {
  p5Side.clear();
  for(const c of rows) if((c.landmarks || c.a29Observed) && !c.ignored && c.armed && c.sideConfirmed &&
    new Set(rows.filter(q=>(q.landmarks || q.a29Observed) && !q.ignored && q.handedness===c.handedness)
      .map(q=>q.physicalHand ?? q.pointerId)).size===1)
    p5Side.set(c.pointerId,c.handedness);
  for (const c of rows) if (c.sessionSide && c.armed && c.state==="open" && !c.ignored && !p5Side.has(c.pointerId))
    p5Side.set(c.pointerId,c.sessionSide);
}
function p2DwellCursor(draw, pos, cue, color, pointerId) {
  if(cue==="Disarmed"){
    const r=tokens_default.widths.cursorRadius;
    draw.lineStyle(4,0xffffff,.55);draw.strokeCircle(pos.x,pos.y,r);
    draw.lineStyle(2,0x657585,.84);draw.strokeCircle(pos.x,pos.y,r);
    return;
  }
  if (diagnosticsOpen && dwell.stockProgress(pointerId) === null) return halo_default.draw(draw, pos, cue, color, pointerId);
  const { x, y } = pos;
  const { colors, widths, cursor } = tokens_default;
  const rgb = (value) => Number.parseInt(value.slice(1), 16);
  const pressed = cue === "Touching";
  const radius = widths.cursorRadius * (pressed ? cursor.downScale : 1);
  const stockFill = cue === "Armed" ? dwell.stockProgress(pointerId) : null;
  const remaining = stockFill ?? (cue === "Armed" ? dwell.p2Remaining(pointerId) : 1);
  const outline = rgb(colors.outline);
  const ink = pressed || cue === "Armed" || (p5Side.has(pointerId) && cue!=="Ignored" && cue!=="Cancelled") ? rgb(p5ColorFor(p5Side.get(pointerId))) :
      cue === "Cancelled" || cue === "Ignored" ? color : outline;
  const thickness = widths.bold;
  // Thin translucent rim remains as a reference. The bright band drains clockwise from noon.
  draw.lineStyle(widths.cursor, outline, 0.35);
  draw.strokeCircle(x, y, radius);
  if (remaining > 0) {
    const noon = Math.PI * 1.5;
    const end = stockFill === null ? noon : noon + 2 * Math.PI * remaining;
    const start = stockFill === null ? end - 2 * Math.PI * remaining : noon;
    for (const [weight, tint] of [[widths.boldOutline, outline], [thickness, rgb(colors.white)]]) {
      draw.lineStyle(weight, tint, 1);
      draw.beginPath();
      draw.arc(x, y, radius, start, end, false);
      draw.strokePath();
    }
  }
  const dot = pressed ? widths.tipOutline : widths.dot;
  draw.fillStyle(rgb(colors.white), 1);
  draw.fillCircle(x, y, dot + widths.glassCore);
  draw.fillStyle(ink, 1);
  draw.fillCircle(x, y, dot);
}
p2DwellCursor.showLabels = () => diagnosticsOpen;
async function createTouchRenderer(base2, root, handId, cursorId, stallMs) {
  const cursorLook = requireLook(CURSOR_LOOKS, cursorId, "cursor");
  const cursorLayer2 = document.createElement("div");
  cursorLayer2.dataset.touchCursors = cursorLook.id;
  async function handView(id) {
    const handLook=requireLook(HAND_LOOKS,id,"hand");
    const canvas=document.createElement("canvas");
    canvas.dataset.touchScene=handLook.id;
    const visual=await handLook.create({canvas,base:base2,anatomy:()=>anatomy_default2.create({
      canvas,assetsBase:base2.href,frameLocked:true,
      look:{layers:{bones:true,muscles:true,arteries:true,veins:true}}
    })});
    return {id,canvas,visual};
  }
  let display=await handView(handId), disposed=false, changeSequence=0;
  root.append(display.canvas);
  document.body.append(cursorLayer2);
  const releaseLayer = keepCursorAbove(cursorLayer2);
  let cursor2;
  try {
    const paintCursor = cursorLook.id === "halo" ? p2DwellCursor : (draw,pos,cue,color,id) =>
      cue === "Armed" && dwell.stockProgress(id) !== null
        ? p2DwellCursor(draw,pos,cue,color,id) : cursorLook.draw(draw,pos,cue,color,id);
    paintCursor.showLabels = () => diagnosticsOpen;
    cursor2 = await createPhaserCursors(new URL("phaser-4.2.1.mjs", base2).href, cursorLayer2, paintCursor);
  } catch (error2) {
    releaseLayer();
    cursorLayer2.remove();
    display.canvas.remove();
    display.visual.dispose();
    throw error2;
  }
  const backup = cursorBackup(cursorLayer2, stallMs);
  const cursorSlots=makeCursorSlots();
  let wireFrames = 0;
  return {
    get handScene(){return display.id;},
    onPresentation(fn){cursor2.onPresentation(fn);},
    flushOverlay(){cursor2.flushOverlay();},
    cursorOnly(rows,map){cursor2.draw(rows,map.pixel);},
    async setHandLook(id){
      if(disposed)return false;
      const change=++changeSequence;
      if(id===display.id)return true;
      const next=await handView(id);
      if(disposed || change!==changeSequence){
        next.visual.dispose();
        return false;
      }
      const prior=display;
      display=next;
      prior.canvas.replaceWith(next.canvas);
      prior.visual.dispose();
      return true;
    },
    get wireFrames() {
      return wireFrames;
    },
    get cursorFrames() {
      return cursor2.frames;
    },
    draw(t, size, cursors2, mapping, preview) {
      p5RecordSides(cursors2);
      const palette=cursorSlots.update(cursors2,shellLook.cursorColors,t);
      for (const [id,key] of palette) p5Side.set(id,key);
      cursor2.resize(size);
      const frame3 = drawingFrame({ t, size, cursors: cursors2.filter(c=>c.inCrop!==false), preview });
      try {
        display.visual.draw(frame3);
        display.canvas.hidden=false;
        delete root.dataset.handSkinFault;
      } catch {
        // Do not present stale hands, and do not cancel delivery for artwork.
        display.canvas.hidden=true;
        root.dataset.handSkinFault="isolated";
      }
      if (cursors2.some((c) => c.joints || c.landmarks)) wireFrames++;
      cursor2.draw(frame3.cursors, mapping.pixel);
      backup.draw(cursor2.frames, frame3.cursors, mapping.pixel, size);
    },
    dispose() {
      disposed=true;
      cursorSlots.reset(); p5Side.clear();
      cursor2.onPresentation(null);
      changeSequence++;
      releaseLayer();
      display.visual.dispose();
      cursor2.dispose();
      display.canvas.remove();
      cursorLayer2.remove();
    }
  };
}


function labCamera(options, base2, source, delegate, observe, touchFrame) {
  const { video: video2, frameCanvas } = options;
  const portrait = matchMedia("(orientation: portrait)").matches;
  const clock=()=>performance.now();
  let latest,prepStart;
  const loadVision = async () => {
    const vision = await import(new URL("tasks-vision/vision_bundle.mjs", base2).href);
    const HandLandmarker = {
      async createFromOptions(fileset, options2) {
        const baseOptions = options2.baseOptions;
        if (!baseOptions || typeof baseOptions !== "object" || !("delegate" in baseOptions) || (baseOptions.delegate !== delegate && !(delegate === "GPU" && baseOptions.delegate === "CPU"))) {
          throw new Error("The selected hand model processor could not start");
        }
        const recognizer = source === "mediapipe" ? await vision.GestureRecognizer.createFromOptions(fileset, options2) : null;
        const landmarker = recognizer ? null : await vision.HandLandmarker.createFromOptions(fileset, options2);
        return {
          close() {
            recognizer?.close();
            landmarker?.close();
          },
          detectForVideo(input, stamp) {
            const preparing=prepStart;
            prepStart=undefined;
            const started=clock();
            latest = recognizer ? recognizer.recognizeForVideo(input, stamp) : landmarker.detectForVideo(input, stamp);
            const done=clock();
            const prepMs=preparing===undefined?0:started-preparing;
            options.measured?.(done,done-started,(latest?.landmarks?.length??0)>0,prepMs);
            return { ...latest, handedness: latest.handedness ?? latest.handednesses };
          }
        };
      }
    };
    return { ...vision, HandLandmarker };
  };
  const camera = createMediaPipeSource({
    ...portrait ? { width: 480, height: 640 } : {},
    ...options,
    // Only time accepted camera frames, before canvas resize and drawImage.
    ...options.planFrame&&options.measured?{planFrame(now,w,h){
      const size=options.planFrame(now,w,h);
      prepStart=size?clock():undefined;
      return size;
    }}:{},
    assetsBase: base2.href,
    loadVision,
    delegate,
    gpuCheck: false,
    ...source === "mediapipe" ? { modelAssetPath: "models/gesture_recognizer.task" } : {},
    onFrame(frame3, at) {
      observe({
        at,
        width: video2?.videoWidth ?? 0,
        height: video2?.videoHeight ?? 0,
        hands: frame3.hands?.length ?? 0,
        error: camera.lastError ? "The hand model could not process a camera frame." : ""
      });
      options.onFrame?.(frame3, at);
      if (!touchFrame || !frameCanvas) return;
      const result = frame3.hands?.length ? latest : void 0;
      const rawLabels = result?.handedness ?? result?.handednesses;
      const handedness = frame3.hands?.map((_, index) => anatomicalHand(rawLabels?.[index]?.[0]?.categoryName, false));
      const gestures = result?.gestures?.map((categories) => categories.map((c) => ({ name: c.categoryName, score: c.score })));
      touchFrame({
        ...frame3,
        handedness,
        gestures,
        worldLandmarks: result?.worldLandmarks,
        imageSize: { width: video2.videoWidth, height: video2.videoHeight }
      });
    }
  });
  return camera;
}
function p3Observe(){return {sample(){},delivered(){},reset(){}}}
function touchReplay(){throw Error("Replay unavailable")}

// A30: presentation is decoupled from MediaPipe's tracking canvas.
function a30MirrorReady(video) {
  return !video.paused && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0;
}
function a30Visible(node) {
  if (typeof node.checkVisibility === "function") return node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  if (!node.getClientRects().length || node.closest("[hidden]")) return false;
  const style = getComputedStyle(node);
  return style.visibility === "visible" && Number(style.opacity) > 0;
}
async function createTouchSession({ mediaJob=null,config, scheme: scheme2, safety, base: base2, createPredictor, send: send2, fault, allowTouch, observe, cue, armed, onCursors, observeDwellFrames }, deviceId) {
  const root = document.createElement("div");
  root.id = "touch-view";
  root.dataset.view = config.view;
  const picture = document.createElement("div");
  picture.id = "touch-picture";
  let { view } = config;
  const canvas = document.createElement("canvas");
  const video2 = document.createElement("video");
  video2.playsInline = video2.defaultMuted = video2.muted = video2.autoplay = true;
  video2.className = "a30-camera-video";
  picture.dataset.view = view;
  picture.dataset.cameraReady = "false";
  picture.dataset.cameraDirect = String(shellLook.mirror === "direct");
  picture.append(video2);
  if(!config.clip){
    // Presentation follows the video clock. The private inference canvas
    // contains an unmirrored full-field sample only on accepted frames.
  }
  const refreshPicture = () => {
    const ready = !config.clip && a30MirrorReady(video2);
    picture.dataset.cameraReady = String(ready);
  };
  const pictureEvents = ["loadeddata", "playing", "resize", "pause", "ended", "emptied", "error"];
  for (const name of pictureEvents) video2.addEventListener(name, refreshPicture);
  const setStrength = (strength) => {
    picture.style.setProperty("--mirror-strength", String(strength / 100));
  };
  const renderer = await createTouchRenderer(base2, root, config.scene, config.pointer, safety.stallMs);
  if (config.clip) picture.hidden = true;
  setStrength(config.picture);
  document.body.append(picture, root);
  const engine = createTouchPipeline({ scheme: scheme2, safety, createPredictor, leadMs: config.leadMs,
    ...a25InputModes(config,new URLSearchParams(),createPredictor),
    cursorFingertips: config.inputProfile === "stock" ? shellLook.cursorFingertips : undefined,
    nativePair: config.inputProfile === "stock" && config.tester === "excalidraw",
    finishOnLoss: config.inputProfile === "stock" && safety.touchSteady?.finishInterruptedStroke === true,
    steady: config.inputProfile === "legacy" ? {
      radiusPx: config.touchRadiusPx,
      liftRewindMs: config.liftRewindMs,
      finishInterruptedStroke: false
    } : null });
  const handLimit = trackerHands(scheme2);
  const witnesses2 = { frames: 0, stabilized: 0, joints: 0, interpreted: 0, binds: 0 };
  let lastAt = -Infinity, lastFrameT = 0, stopped = false, stalled = false;
  let cursors2 = [];
  let earlyTimer, scheduledEarly;
  let lastLayout = "";
  let mapping = touchMapping({ width: innerWidth, height: innerHeight }, { width: 1280, height: 720 }, config.overscan / 100);
  let projection = viewport({ width: innerWidth, height: innerHeight }, mapping.aspect);
  // On first exit finish the captured stroke at its last real in-zone position.
  // Ignore subsequent held moves until the engine admits a fresh observed down.
  const captured=new Map();
  function deliver(events){
    if(!projection.transport)return send2(events.map(projection.project));
    const out=[];
    for(const e of events){
      const id=e.pointerId,prior=captured.get(id),valid=projection.inside(e);
      if(e.type==="pointerdown"){
        if(!valid || (zoneEditing && config.inputProfile==="stock"))continue;
        captured.set(id,e);
      }else{
        if(!prior)continue;
        if(!valid||e.type!=="pointermove")captured.delete(id);
        else captured.set(id,e);
      }
      out.push(projection.transport(valid?e:{...e,x:prior.x,y:prior.y,...(e.type==="pointermove"?{type:"pointerup",reason:"area-exit"}:{})}));
    }
    return send2(out);
  }
  let status = "Waiting for the first tracking frame";
  let needsOpenAfterStall = false;
  // One rigid translation per displayed hand. Project the selected fingertip
  // to the same CSS pixel as its cursor, including overscan at the edge.
  // Preserve link lengths. Never feed a display forecast into touch or dwell.
  function displayHand(c, size) {
    if (!c.joints || config.inputProfile !== "stock") return c;
    const index = c.fingertip ?? scheme2.cursor;
    const joint = JOINT_ANCHORS[index], anchor = c.joints[joint];
    if (!anchor) return c;
    if(mapping.liveGeometry){
      // Only the observed substrate drives anatomy. Do not move bones to a filtered touch.
      const stretchY=projection.rect.height*projection.imageWidth/(projection.rect.width*projection.imageHeight);
      const display={...c,stretchY,landmarks:JOINT_ANCHORS.map(i=>c.joints[i])};
      display.visualPoint=display.point;
      return display;
    }
    const point = dwell.stockProgress(c.pointerId) === null ? c.visualPoint ?? c.point : c.point;
    const target = mapping.pixel(point);
    const dx = target.x / size.width - anchor.x, dy = target.y / size.height - anchor.y;
    const move = p => ({ ...p, x: p.x + dx, y: p.y + dy });
    const joints = c.joints.map(move);
    const display = { ...c, joints, landmarks: JOINT_ANCHORS.map(i => joints[i]) };
    if (c.boundedRig) {
      const ref = c.boundedRig.joints[joint].position;
      const x = target.x / size.height - ref.x, y = 1 - target.y / size.height - ref.y;
      display.boundedRig = { ...c.boundedRig, joints: c.boundedRig.joints.map(j => ({
        ...j, position: { ...j.position, x: j.position.x + x, y: j.position.y + y }
      })) };
    }
    return display;
  }
  const hover=createCursorLead(profileChoices.cursor),hoverIds=new Set();
  let hoverStats={samples:0,shifted:0,maxPx:0};
  function resetHover(){hover.reset();hoverIds.clear()}
  const fluid=createFluid({maxPx:profileChoices.cursor.smoothMaxPx});
  const emptyFluid=()=>({samples:0,paints:0,shifted:0,maxPx:0});
  let batch=null,fluidStats=emptyFluid();
  function stats(){document.documentElement.dataset.fluidStats=JSON.stringify({...fluidStats,mode:hoverMode})}
  function fluidReset(restore=false){
    const b=batch;batch=null;fluid.reset();
    if(restore&&b&&!stopped)renderer.cursorOnly(b.real,b.map);
  }
  function canPaint(){
    return hoverMode==="smooth"&&view!=="none"&&!zoneEditing&&!gmActive&&!stalled&&!paused&&!stopped&&
      !document.hidden&&mapping.liveGeometry&&config.inputProfile==="stock"&&config.tester==="excalidraw"&&!delivery.hasContact();
  }
  function fluidPass(b,wall,observe){
    return b.real.map(c=>{
      const p=projectFluid(c,b.g,fluid,b.t,wall,dwell.stockProgress(c.pointerId)===null,hoverPathClear,observe);
      if(p!==c){
        fluidStats.shifted++;
        fluidStats.maxPx=Math.max(fluidStats.maxPx,Math.hypot((p.visualPoint.x-c.point.x)*(b.g.width-1),(p.visualPoint.y-c.point.y)*(b.g.height-1)));
      }
      return p
    })
  }
  // Phaser owns the display clock. Never sample the recognizer or touch here.
  function fluidTick(){
    const b=batch;if(!b)return;
    try{
      const wall=performance.now();
      if(!canPaint()||b.g!==projection||innerWidth!==b.g.width||innerHeight!==b.g.height||wall-b.wall>=120){
        fluidReset(true);return;
      }
      const rows=fluidPass(b,wall,false);
      if(!rows.some((c,i)=>Math.hypot(c.visualPoint.x-b.last[i].visualPoint.x,c.visualPoint.y-b.last[i].visualPoint.y)>1e-6))return;
      renderer.cursorOnly(rows,b.map);b.last=rows;fluidStats.paints++;
    }catch{fluidReset(true);root.dataset.fluidFault="reset"}
  }
  function paintOverlay(t, size, cursors, currentMapping, preview) {
    try {
      const real=cursors.map(c=>displayHand(c,size));
      let shown=real;
      try{
        const eligible=hoverMode==="predictive"&&view!=="none"&&!zoneEditing&&!gmActive&&!stalled&&!paused&&!stopped&&
          !document.hidden&&currentMapping.liveGeometry&&config.inputProfile==="stock"&&config.tester==="excalidraw"&&
          !delivery.hasContact()&&real.every(c=>c.state!=="down"&&!c.early);
        if(!eligible)resetHover();
        else{
          for(const id of hoverIds)if(!real.some(c=>c.pointerId===id)){hover.cut(id);hoverIds.delete(id)}
          shown=real.map(c=>{
            hoverIds.add(c.pointerId);
            const next=presentHover(c,projection,hover,t,dwell.stockProgress(c.pointerId)===null,hoverPathClear);
            hoverStats.samples++;
            if(next!==c){
              hoverStats.shifted++;
              hoverStats.maxPx=Math.max(hoverStats.maxPx,Math.hypot((next.visualPoint.x-c.point.x)*(size.width-1),(next.visualPoint.y-c.point.y)*(size.height-1)));
            }
            return next;
          });
        }
        if(stopped)hoverStats={samples:0,shifted:0,maxPx:0};
        document.documentElement.dataset.hoverStats=JSON.stringify({...hoverStats,mode:hoverMode});
      }catch{resetHover();shown=real;root.dataset.hoverFault="disabled"}
      try {
        const wall=performance.now();
        if(canPaint()&&real.length&&real.every(c=>c.state!=="down"&&!c.early)){
          if(batch)for(const c of batch.real)if(!real.some(q=>q.inCrop!==false&&q.pointerId===c.pointerId))fluid.cut(c.pointerId);
          batch={real:real.filter(c=>c.inCrop!==false),map:currentMapping,g:projection,t,wall};
          shown=batch.last=fluidPass(batch,wall,true);fluidStats.samples++;
        }else fluidReset();
        if(stopped)fluidStats=emptyFluid();
        stats();
      }catch{fluidReset();shown=real;root.dataset.fluidFault="sample"}
      renderer.draw(t,size,shown,currentMapping,preview);
      delete root.dataset.cursorDrawFault;
    } catch {
      root.dataset.cursorDrawFault="isolated";
    }
  }
  const blankStats=()=>({frames:0,observed:0,ready:0,modeled:0,credited:0,changed:0,fast:0,stopped:false});
  const rangeStats=blankStats();
  const profiles=makeSessionDisplay(config.inputProfile==="stock"?shellLook.sessionHand:null);
  const syncOverlay = config.inputProfile==="stock" && ["sync","preview"].includes(shellLook.displayClock);
  const previewEnabled = config.inputProfile==="stock" && shellLook.displayClock==="preview";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let predictor, predictionMap, scheduledPaint;
  function resetDisplay(){
    scheduledPaint=undefined;
    predictor?.reset();
    predictionMap=undefined;
  }
  function drawOnly(t, size, cursors, currentMapping, preview) {
    drawObservation(t,size,cursors,currentMapping,preview);
    if (syncOverlay) {
      try { renderer.flushOverlay(); }
      catch { root.dataset.cursorDrawFault="flush"; }
    }
  }
  function drawObservation(t,size,cursors,currentMapping,preview) {
    if (!previewEnabled) return paintOverlay(t,size,cursors,currentMapping,preview);
    const valid=c=>c.armed && c.state==="open" && c.sideConfirmed && !c.ignored &&
      !c.early && !c.disarmHolding && !c.dwellOff && c.inCrop!==false &&
      c.joints && c.dwellPose==="palm" && c.visualPoint && displayOrigins.has(c.visualPoint) &&
      dwell.stockProgress(c.pointerId)===null;
    if (stopped || paused || document.hidden || reduceMotion.matches || view!=="mirror" ||
        shellLook.mirror==="direct" || preview || delivery.hasContact?.() ||
        !cursors.length || cursors.length>2 || !cursors.every(valid)){
      resetDisplay();
      return paintOverlay(t,size,cursors,currentMapping,preview);
    }
    try {
      const w=size.width,h=size.height;
      if (currentMapping!==predictionMap){
        resetDisplay();
        predictor=makeDisplayPreview({w,h,lead:25,radial:18});
        predictionMap=currentMapping;
      }
      const observations=cursors.map(c=>({
        id:c.seat-1, key:c.pointerId, shape:"open", armed:true,
        ...currentMapping.pixel(displayOrigins.get(c.visualPoint))
      }));
      if (observations.some(p=>p.id!==0&&p.id!==1) || new Set(observations.map(p=>p.id)).size!==observations.length)
        throw Error("Unsupported display identity");
      const prior=scheduledPaint?.observations || [];
      for (const p of prior) if (!observations.some(q=>q.id===p.id&&q.key===p.key)) predictor.lose(p.id);
      predictor.frame(t,observations,t);
      scheduledPaint={observations,t,size,cursors,currentMapping,preview,received:performance.now()};
      presentCurrent();
    } catch {
      resetDisplay();
      paintOverlay(t,size,cursors,currentMapping,preview);
    }
  }
  renderer.onPresentation(previewEnabled ? presentCurrent : fluidTick);
  function presentCurrent(){
    const state=scheduledPaint;
    if (!state || state.finished) return;
    const {observations,t,size,cursors,currentMapping,preview,received}=state;
    if (stopped || paused || document.hidden || mapping!==currentMapping ||
        innerWidth!==size.width || innerHeight!==size.height || performance.now()-received>=100) {
      resetDisplay();return;
    }
    try {
      // Spread the existing raw-to-forecast displacement over presentation
      // frames. Neither add to nor advance past the original 25 ms endpoint.
      const now=performance.now();
      state.first??=now;
      const elapsed=(now-state.first)/2;
      let moving=false;
      const shown=cursors.map((c,i)=>{
        const p=observations[i], q=predictor.sample(p.id,t+Math.min(25,elapsed));
        if (!q || reduceMotion.matches || dwell.stockProgress(c.pointerId)!==null) return c;
        const end=currentMapping.pixel(c.visualPoint);
        const x=end.x-p.x,y=end.y-p.y,span=x*x+y*y;
        if (span<.25) return c;
        moving=true;
        const amount=Math.max(0,Math.min(1,((q.x-p.x)*x+(q.y-p.y)*y)/span));
        return {...c,visualPoint:{x:(p.x+x*amount)/(size.width-1),y:(p.y+y*amount)/(size.height-1)}};
      });
      paintOverlay(t,size,shown,currentMapping,preview);
      state.finished=!moving || elapsed>=25;
    } catch {
      resetDisplay();
      paintOverlay(t,size,cursors,currentMapping,preview);
    }
  }
  function previewFor(size) {
    if (view !== "pip" || config.clip) return;
    return previewBox(size);
  }
  function setPicture(nextView, strength, _nextTester) {
    fluidReset(true);
    view = nextView;
    root.dataset.view = picture.dataset.view = view;
    picture.dataset.cameraDirect = String(shellLook.mirror === "direct");
    setStrength(strength);
    refreshPicture();
    // Keep the decoded picture registered across view-only switches.
    lastLayout = "";
    const size = { width: innerWidth, height: innerHeight };
    const preview = previewFor(size);
    if (preview) placePreview(preview, size);
    else {
      for (const property of ["inset", "width", "height", "transform"]) picture.style.removeProperty(property);
    }
  }
  function placePreview(preview, size) {
    Object.assign(picture.style, {
      inset: `${preview.top}px auto auto ${preview.left}px`,
      width: `${size.width}px`,
      height: `${size.height}px`,
      transform: `scale(${preview.scale})`
    });
  }
  function clearEarlyTimer() {
    if (earlyTimer !== void 0) clearTimeout(earlyTimer);
    earlyTimer = scheduledEarly = void 0;
  }
  function scheduleEarlyExpiry(sourceTime) {
    const deadline = engine.earlyDeadline();
    if (deadline === scheduledEarly) return;
    clearEarlyTimer();
    if (deadline === void 0) return;
    scheduledEarly = deadline;
    earlyTimer = setTimeout(() => {
      clearEarlyTimer();
      try {
        const events = engine.expireEarly(deadline);
        if (events.length) {
          deliver(events);
          witnesses2.binds += events.length;
          const expired = new Set(events.map((event) => event.pointerId));
          cursors2 = cursors2.map((cursor2) => expired.has(cursor2.pointerId) ? { ...cursor2, state: "cancelled", early: void 0 } : cursor2);
          const size = { width: innerWidth, height: innerHeight };
          drawOnly(deadline, size, cursors2, mapping, previewFor(size));
        }
        scheduleEarlyExpiry(deadline);
      } catch (error2) {
        cut("frame-error");
        fault(error2);
      }
    }, Math.max(0, deadline - sourceTime));
  }
  let cameraEpoch = 0,zoneNeedsArm=false;
  function cut(reason) {
    gmActive?.interrupt();profiles.cut();resetHover();fluidReset();
    cameraEpoch++;
    clearEarlyTimer();
    signals.reset();
    const terminalReceipts = deliver(engine.cancel(reason));captured.clear();
    try { signals.delivered({ t:lastFrameT },terminalReceipts); } catch {}
    cursors2 = [];
    drawOnly(lastFrameT, { width: innerWidth, height: innerHeight }, cursors2, mapping);
    onCursors(cursors2);
  }
  function onStall() {
    if(stalled||stopped)return;
    stalled = true;
    quality?.stall();
    const replayFinished = config.clip && !source.running;
    needsOpenAfterStall = config.inputProfile === "stock" && !replayFinished;
    status = replayFinished ? "Replay finished" : "Tracking stalled. Active contacts ended.";
    cut("stall");
  }
  const watchdog = createFrameWatchdog({limitMs:safety.stallMs,onStall});
  function frame3(frame4) {
    if (stopped) return;
    try {
      // A synchronous model call may finish after the watchdog was due.
      if(!config.clip&&!mediaJob){
        const age=performance.now()-frame4.capturedAt;
        if(!Number.isFinite(age)||age<0||age>=safety.stallMs){
          watchdog.stop();
          onStall();
          return;
        }
      }
      const size = { width: innerWidth, height: innerHeight };
      const image = frame4.imageSize ?? (config.clip ? { width: 1280, height: 720 } : { width: canvas.width, height: canvas.height });
      const preview = previewFor(size);
      const key = [view, size.width, size.height, image.width, image.height, shellLayoutKey()].join(":");
      if (key !== lastLayout) {
        fluidReset();
        const ratio = image.width / image.height;
        if (!Number.isFinite(ratio) || ratio <= 0) throw new Error("Invalid camera dimensions");
        const unit3 = {width:Math.max(1,size.width-1),height:Math.max(1,size.height-1)};
        if(!config.clip){
          projection=cameraGeometry({...size,imageWidth:image.width,imageHeight:image.height,
            fit:current.mapping==="fit",direct:current.mirror==="direct",reach:current.reach==="short"?.66:1,
            overscan:config.overscan/100,zone:current.activeZone});
          mapping={...touchMapping(size,unit3,0),aspect:ratio,liveGeometry:true,
            heldStroke:id=>!gmActive && config.tester==="excalidraw" && !paused && !manualBusy() &&
              !zoneEditing && captured.has(id) && delivery.heldStroke?.(id),
            checkCrop:config.inputProfile==="stock",insideCrop:projection.inside};
          picture.dataset.cameraDirect=String(projection.direct);
          const crop=projection.visibleRect;
          root.style.clipPath="inset("+[crop.top,size.width-crop.left-crop.width,size.height-crop.top-crop.height,crop.left].map(v=>Math.max(0,v)+"px").join(" ")+")";
          picture.dataset.zone=zoneKey(projection.zone);
          Object.assign(video2.style,projection.style);
        }else{
          mapping={...touchMapping(size,view==="mirror"?image:unit3,config.overscan/100),aspect:ratio};
          mapping.checkCrop=config.inputProfile==="stock"&&view==="mirror";
          projection=view==="mirror"?{direct:current.mirror==="direct",width:size.width,height:size.height,
            project:p=>current.mirror==="direct"?{...p,x:1-p.x}:p}:viewport(size,ratio);
        }
        lastLayout=key;
        sourceAspect(ratio);
      }
      if (preview) placePreview(preview, size);
      // The editor needs a real, observed Point edge for shell buttons.
      // Block new canvas contacts at delivery, not the hand state machine.
      const next = engine.update(frame4, mapping, allowTouch()&&!zoneNeedsArm&&!quality?.changing&&
        (!zoneEditing || config.inputProfile==="stock"));
      rangeStats.frames++;
      for(const c of next.cursors){
        const r=c.from;if(!r?.observations||c.absent)continue;
        rangeStats.observed++;if(r.accepted)rangeStats.fast++;if(r.ready)rangeStats.ready++;if(r.modeled)rangeStats.modeled++;
        if(r.appliedMs>0)rangeStats.credited++;if(r.appliedMs>0&&r.appliedMs!==r.baseMs)rangeStats.changed++;
      }
      document.documentElement.dataset.rangeStats=JSON.stringify(rangeStats);
      if(zoneNeedsArm&&next.cursors.some(c=>c.armed&&c.landmarks&&!c.ignored&&c.inCrop!==false&&practicePose(c)==="palm")){
        zoneNeedsArm=false;delete root.dataset.zonePending;
      }
      try { signals.sample(frame4,next.cursors); } catch { document.documentElement.dataset.p3Signals="UNKNOWN"; }
      witnesses2.frames++;
      witnesses2.stabilized += next.cursors.filter((cursor2) => cursor2.landmarks).length;
      witnesses2.joints += next.cursors.reduce((sum, cursor2) => sum + (cursor2.joints?.length ?? 0), 0);
      witnesses2.interpreted += next.interpreted;
      const { project: project2 } = projection;
      cursors2 = !config.clip ? next.cursors.map(c=>projectCameraCursor(c,projection)) : next.cursors.map((cursor2) => ({
        ...cursor2,
        point: project2(cursor2.point),
        visualPoint: cursor2.visualPoint && project2(cursor2.visualPoint),
        landmarks: cursor2.landmarks?.map(project2),
        meshSide:projection.direct?cursor2.handedness:cursor2.handedness==="Left"?"Right":"Left",
        joints: cursor2.joints?.map(p=>({...project2(p),z:-(p.z??0)*mapping.picture.width*(projection.w??1)}))
      }));
      for (const event of next.events) {
        if (event.type !== "pointermove") witnesses2.binds++;
      }
      const sourceEpoch=cameraEpoch, receiverEpoch=delivery.getEpoch?.();
      const valid = () => !stopped && sourceEpoch===cameraEpoch && receiverEpoch===delivery.getEpoch?.();
      const deliverSamples = samples => {
        const receipts = deliver(samples);
        if(gmActive)gmActive.accepted(frame4,cursors2,samples.map(projection.transport??projection.project),receipts);
        try { signals.delivered(frame4, receipts); } catch { document.documentElement.dataset.p4DownMs="UNKNOWN"; }
      };
      // A simultaneous pair must expose two discrete presses to the stock
      // editor. Let it commit the first down before it evaluates the second
      // for native navigation, without deferring a solitary press or a move.
      const [first, second] = next.events;
      if (config.inputProfile === "stock" && config.tester === "excalidraw" &&
          next.events.length === 2 && first.type === "pointerdown" &&
          second.type === "pointerdown" && first.pointerId !== second.pointerId &&
          first.t === second.t) {
        deliverSamples([first]);
        queueMicrotask(() => {
          if (valid() && !stalled && !document.hidden) deliverSamples([second]);
        });
      } else deliverSamples(next.events);
      if (!valid()) return;
      playFrameCues(next, cue);
      if(!mediaJob)scheduleEarlyExpiry(frame4.t);
      lastFrameT = frame4.t;
      if(gmActive)gmActive.update(cursors2,frame4.t);
      if (observeDwellFrames) onCursors(cursors2,frame4,next.events);
      else onCursors(cursors2);
      drawOnly(frame4.t, size, profiles.project(frame4,cursors2,mapping.aspect), mapping, preview);
      lastAt = performance.now();
      stalled = false;
      const hasHands = next.cursors.some((c) => c.landmarks);
      if (next.cursors.some(c => c.landmarks && c.armedByGesture && c.armed)) {
        needsOpenAfterStall = false;
        // The HUD refreshes more slowly than the activation badge.
        // Clear only this obsolete cue in the same turn as the real activation.
        for (const id of ["fab-note","fab-status"]) {
          const cue = document.getElementById(id);
          if (cue?.textContent !== "Open your hand to resume") continue;
          cue.textContent = "";
          if (id === "fab-note") cue.hidden = true;
        }
      }
      status = config.clip && hasHands && scheme2.interaction.curl?.measure === "bend-world" && !frame4.worldLandmarks?.some(Boolean) ? "This replay has image landmarks. Select straightness-image in the touch preset to interpret it." : config.clip && hasHands && scheme2.interaction.weights?.curl === 0 && !frame4.gestures ? "This replay carries landmarks only. Select Geometry to interpret it." : cursors2.length ? "" : `Show up to ${handLimit} hands to the camera.`;
      if(!mediaJob||mediaJob.draw&&mediaJob.type!=="heart")watchdog.feed();
      if (cursors2.some((cursor2) => cursor2.landmarks && cursor2.armed)) armed();
    } catch (error2) {
      cut("frame-error");
      fault(error2);
    }
  }
  const signals=p3Observe(config,scheme2.interaction);
  delivery.onRelease?.(rows => signals.delivered({t:lastFrameT},rows));
  function changeZone(){
    if(stopped)return;
    zoneNeedsArm=true;root.dataset.zonePending="true";
    cut("zone");lastLayout="";
  }
  const quality=config.clip||mediaJob?null:captureOptions(video2,()=>!stopped&&!document.hidden,changeZone);
  const source = labCamera({
    measured:quality?.sample,planFrame:quality?.plan,
    ...quality?{...quality.initial,...matchMedia("(orientation: portrait)").matches?
      {width:quality.initial.height,height:quality.initial.width}:{}}:{},
    video: video2,
    frameCanvas: canvas,
    numHands: handLimit,
    pose: "off",
    mirrored: true,
    resolution: "480p",
    ...deviceId ? { deviceId } : {}
  }, base2, scheme2.source, processor(config.delegate), observe, frame3);
  return {
    start: source.start,
    quality,changeZone,
    get processor(){ return source.running ? source.delegate : null; },
    setPicture,
    profileControls:shellLook.sessionHand?.enabled===true && config.inputProfile==="stock" ?
      {enabled:profiles.enabled,toggle:profiles.toggle,status:profiles.status}:null,
    setHandLook:renderer.setHandLook,
    get handScene(){return renderer.handScene;},
    resetCalibration: engine.resetCalibration,
    stop(reason = "stop") {
      if (stopped) return;
      stopped = true;
      profiles.stop();
      needsOpenAfterStall = false;
      watchdog.stop();
      source.stop();
      canvas.width=canvas.height=0;
      cut(reason);
      engine.disposeRange?.();
      document.documentElement.dataset.rangeStats=JSON.stringify({...blankStats(),stopped:true});
      delivery.onRelease?.(undefined);
      renderer.dispose();
      for (const name of pictureEvents) video2.removeEventListener(name, refreshPicture);
      picture.remove();
      root.remove();
    },
    get cursors() {
      return cursors2;
    },
    get leaseRemaining() {
      return engine.leaseRemaining(lastFrameT + (config.clip ? 0 : performance.now() - lastAt));
    },
    get alwaysArmed() {
      return engine.alwaysArmed;
    },
    get counters() {
      return { ...witnesses2, wire: renderer.wireFrames, phaser: renderer.cursorFrames };
    },
    get lastAt() {
      return lastAt;
    },
    get stalled() {
      return stalled;
    },
    get showRearmHint() {
      return needsOpenAfterStall && cursors2.some(c => c.landmarks && !c.armed);
    },
    get status() {
      return status;
    }
  };
}


var freshMs = 2e3;
var rateWindowMs = 3e3;
var noHandMs = 5e3;
function createCameraStatus() {
  let last;
  let sinceHands = 0;
  let error2 = "";
  const times = [];
  return {
    reset() {
      last = void 0;
      sinceHands = 0;
      error2 = "";
      times.length = 0;
    },
    observe(sample) {
      if (!last || sample.at - last.at >= freshMs) {
        sinceHands = sample.at;
        times.length = 0;
      }
      if (sample.hands) sinceHands = sample.at;
      if (sample.error) error2 = sample.error;
      last = sample;
      times.push(sample.at);
      while (sample.at - times[0] > rateWindowMs) times.shift();
    },
    fail(message2) {
      error2 = message2;
    },
    snapshot(now = performance.now()) {
      const current2 = last && now - last.at < freshMs ? last : void 0;
      const span = times.length > 1 ? times[times.length - 1] - times[0] : 0;
      return {
        width: last?.width ?? 0,
        height: last?.height ?? 0,
        fps: current2 && span ? 1e3 * (times.length - 1) / span : 0,
        hands: current2?.hands ?? 0,
        noHands: !!current2 && current2.at - sinceHands >= noHandMs,
        error: error2
      };
    }
  };
}


var lessonMinMs = layout_default.lessonMinMs;
var appPositions = layout_default.apps;
function layoutFor(app, width, height) {
  const short = height <= layout_default.shortMaxHeight;
  const layout = short ? layout_default.short : width <= layout_default.portraitMaxWidth ? layout_default.portrait : layout_default.desktop;
  const appPosition = appPositions[app];
  return {
    ...layout,
    pipX: appPosition?.pipX ?? layout.pipX,
    ...short && appPosition?.short,
    dockX: appPosition?.dockX ?? 50,
    dockFolded: width <= (appPosition?.foldDockAtWidth ?? 0)
  };
}

// A38: one feedback leader on nested actions; null is an explicit silent action.
function q1AcceptedAction(play) {
  let acting = false;
  return (action, audible = "tool") => {
    if (acting) return action?.();
    acting = true;
    try {
      const result = action?.();
      if (audible) play(audible);
      return result;
    } finally { acting = false; }
  };
}


var version = "1.5.15";
var date = "2026-12-08";
var element = (id) => document.getElementById(id);
var lab = element("lab");
var iframe = element("app");
var pad = element("pad");
var start = element("start");
var progress = element("startup");
var stages = createStages(element("stages"), element("stage-reason"), element("stage-dots"));
var panelToggle = element("panel-toggle");
var mirrorToggle = element("mirror-toggle");
var dock = element("dock");
var sheet = element("sheet");
var fab = element("fab");
var intro = element("gesture-intro");
var continueGesture = element("gesture-continue");
var cameraLine = element("camera-status");
var cameraStatus = createCameraStatus();
var diagnosticsOpen = false;
var directSettings = false;
var eventRelay = document.implementation.createHTMLDocument("Input lab relay");
var base = new URL("./", location.href);
async function loadJSON(name) {
  const response = await fetch(new URL(name, base));
  if (!response.ok) throw new Error(`The local ${name} could not be loaded`);
  return await response.json();
}
async function loadBindings(base2) {
  return readBindings(base2, describeRoles);
}
var [{ bindings, notices: fallbacks }, apps] = await Promise.all([loadBindings(base), loadJSON("apps.json")]).catch((e) => {
  const problem = element("start-error");
  problem.textContent = String(e);
  problem.hidden = false;
  start.setAttribute("disabled", "");
  throw e;
});
var lookValueKinds = Object.freeze({ "v001": "color", "v002": "color", "v003": "color", "v004": "color", "v005": "color", "v006": "color", "v007": "color", "v008": "color", "v009": "color", "v010": "color", "v011": "color", "v012": "opacity", "v013": "color", "v014": "length", "v015": "color", "v016": "color", "v017": "color", "v018": "color", "v019": "opacity", "v020": "color", "v021": "opacity", "v022": "length", "v023": "length", "v024": "color", "v025": "color", "v026": "color", "v027": "color", "v028": "color", "v029": "length", "v030": "length", "v031": "color", "v032": "length", "v033": "length", "v034": "color", "v035": "color", "v036": "color", "v037": "color", "v038": "color", "v039": "color", "v040": "color", "v041": "factor", "v042": "color", "v043": "color", "v044": "color", "v045": "color", "v046": "color", "v047": "color", "v048": "color", "v049": "color", "v050": "length", "v051": "length", "v052": "color", "v053": "length", "v054": "color", "v055": "color", "v056": "color", "v057": "color", "v058": "color", "v059": "color", "v060": "color", "v061": "color", "v062": "opacity", "v063": "color", "v064": "color", "v065": "color", "v066": "color", "v067": "color", "v068": "length", "v069": "color", "v070": "color", "v071": "color", "v072": "color", "v073": "color", "v074": "color", "v075": "color", "v076": "color", "v077": "color", "v078": "color", "v079": "color", "v080": "length", "v081": "length", "v082": "color", "v083": "color", "v084": "color", "v085": "color", "v086": "color", "v087": "color", "v088": "color", "v089": "color", "v090": "color", "v091": "color", "v092": "length", "v093": "color", "v094": "color", "v095": "color", "v096": "color", "v097": "color", "v098": "color", "v099": "color", "v100": "color", "v101": "color", "v102": "color", "v103": "color", "v104": "color", "v105": "color", "v106": "color", "v107": "color", "v108": "color", "v109": "color", "v110": "color", "v111": "color", "v112": "color", "v113": "color", "v114": "color", "v115": "length", "v116": "length", "v117": "color", "v118": "length", "v119": "color", "v120": "color", "v121": "color", "v122": "color", "v123": "color", "v124": "color", "v125": "opacity", "v126": "color", "v127": "opacity", "v128": "color", "v129": "color", "v130": "color", "v131": "color", "v132": "color", "v133": "color", "v134": "color", "v135": "color", "v136": "color", "v137": "color", "v138": "length", "v139": "color", "v140": "color", "v141": "color", "v142": "color", "v143": "color", "v144": "color", "v145": "color", "v146": "length", "v147": "color", "v148": "color", "v149": "color", "v150": "length", "v151": "color", "v152": "opacity", "v153": "color", "v154": "color", "v155": "color", "v156": "color", "v157": "color", "v158": "color", "v159": "color", "v160": "color", "v161": "color", "v162": "color", "v163": "color", "v164": "color", "v165": "color", "v166": "color", "v167": "color", "v168": "color", "v169": "color", "v170": "length", "v171": "color", "v172": "color", "v173": "color", "v174": "length", "v175": "color", "v176": "length", "v177": "color", "v178": "length", "v179": "factor", "v180": "color", "v181": "color", "v182": "color", "v183": "color", "v184": "color", "v185": "color", "v186": "color", "v187": "color", "v188": "color", "v189": "color", "v190": "color", "v191": "color", "v192": "color", "v193": "color", "v194": "color", "v195": "color", "v196": "color", "v197": "color", "v198": "length", "v199": "color", "v200": "length", "v201": "color", "v202": "color", "v203": "color", "v204": "color", "v205": "color", "v206": "color", "v207": "color", "v208": "color", "v209": "color", "v210": "color", "brandOnLoud": "color", "headerBlur": "related-length", "gripSurface": "related-color", "v211": "color", "v212": "color", "v213": "color", "v214": "color", "v215": "color", "v216": "color", "v217": "color", "v218": "color", "v219": "factor", "v220": "length", "v221": "color", "v222": "color", "v223": "color", "v224": "color", "v225": "color", "v226": "color", "v227": "color", "v228": "color", "v229": "color", "v230": "color", "v231": "color", "v232": "color" });
function validateLookValues(raw) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid look tokens");
  const values = raw;
  if (Object.keys(values).length !== Object.keys(lookValueKinds).length) throw new Error("Incomplete look tokens");
  const checked = /* @__PURE__ */ Object.create(null);
  for (const [key, kind] of Object.entries(lookValueKinds)) {
    const value = values[key];
    if (key === "headerBlur" && value === "var(--wa-space-s)" || key === "gripSurface" && value === "var(--wa-color-neutral-fill-normal)") {
      checked[key] = value;
      continue;
    }
    if (typeof value !== "string" || value.length === 0 || value.length > 240 || value !== value.trim() || /[;{}<>\\]|\b(?:url|var|env)\s*\(/i.test(value) || /^(?:inherit|initial|unset|revert(?:-layer)?)$/i.test(value))
      throw new Error("Invalid look token");
    const ok2 = kind === "color" || kind === "related-color" ? CSS.supports("color", value) : kind === "length" || kind === "related-length" ? /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|em|rem|vh|vw|dvh|vmin|vmax|ch|pt|q|cm|mm|in|pc)$/i.test(value) : kind === "factor" ? /^(?:\d+(?:\.\d+)?|\.\d+)%$/.test(value) : CSS.supports("opacity", value) && /^(?:\d+(?:\.\d+)?|\.\d+)%?$/.test(value) && Number.parseFloat(value) <= (value.endsWith("%") ? 100 : 1);
    if (!ok2) throw new Error("Invalid look token");
    checked[key] = value;
  }
  return checked;
}
try {
  const url=new URL("hand-looks.json",base);
  const response=await fetch(url,{mode:"same-origin",redirect:"error",signal:AbortSignal.timeout(1800)});
  if(!response.ok||response.redirected)throw Error("Unavailable manifest");
  const payload=await response.text();
  if(payload.length>16384)throw Error("Oversize manifest");
  HAND_LOOKS=registerA17Looks(JSON.parse(payload));
} catch {
  fallbacks.push("Hand-look pack unavailable or invalid; using the built-in looks.");
}
var lookValues;
var shellLook = await readShellLook(async () => {
  const raw = await loadJSON("shell-look.json");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid look");
  lookValues = validateLookValues(raw.theme014);
  if (raw.cursorFingertips !== undefined && a29SelectedTips(raw.cursorFingertips) === A29_DEFAULT_TIPS)
    fallbacks.push("Fingertip cursor selection invalid; index only.");
  return { ...raw, cursorFingertips: a29SelectedTips(raw.cursorFingertips) };
});
shellLook.activeZone=cameraGeometry({width:1,height:1,imageWidth:1,imageHeight:1,zone:profileChoices.zone}).zone;
setZoneHands(shellLook.showHand!==false);
document.documentElement.dataset.activeZone=zoneKey(shellLook.activeZone);
if (!shellLook.recovery && lookValues) {
  for (const [key, value] of Object.entries(lookValues)) {
    document.documentElement.style.setProperty(
      key === "brandOnLoud" ? "--wa-color-brand-on-loud" : "--pp-look-" + key,
      value
    );
  }
}
function refuseReceiver(reason) {
  const problem = element("start-error");
  problem.textContent = reason;
  problem.hidden = false;
  start.setAttribute("disabled", "");
  throw new Error(reason);
}
var testers = readReceivers(apps,refuseReceiver);
var routeQuery = new URLSearchParams();
if(new URLSearchParams(location.search).get("tester")==="touch")routeQuery.set("tester","touch");
var receiverId = routeQuery.get("tester") ?? primaryReceiver;
if (!testers.has(receiverId)) refuseReceiver("Choose an available app.");
if (typeof window.TouchEvent !== "function") refuseReceiver("This browser cannot send touch events.");
routeQuery.set("tester", receiverId);
var chords = wirePinchChords(PLUGINS);
document.documentElement.dataset.anticipation=activeAnticipation;
var cfg = configFrom(
  routeQuery,
  bindings,
  testers,
  matchMedia("(pointer: fine)").matches ? "fine" : "coarse",
  Number.isSafeInteger(shellLook.edgeReachDefaultPct)&&shellLook.edgeReachDefaultPct>=0&&shellLook.edgeReachDefaultPct<=60
    ? shellLook.edgeReachDefaultPct:0
);
var reportFallback = (line) => {
  fallbacks.push(line);
};
// P7 appearance state is presentation only, never a scheme/receiver/source choice.
const p7Hex = value => typeof value === "string" && /^#[a-f0-9]{6}$/i.test(value);
const p7Name = value => typeof value === "string" && /^[a-z][a-z 0-9-]{1,25}$/i.test(value);
const p7Model = (() => {
  const views=shellLook.handAppearance;
  if (!views || !Array.isArray(views.skins) || views.skins.length<1 || views.skins.length>6 ||
      !views.skins.every(r=>p7Name(r.label) && HAND_LOOKS.some(l=>r.scene===l.id)) ||
      new Set(views.skins.map(row=>row.scene)).size!==views.skins.length ||
      !views.skins.some(r=>r.scene===views.defaultSkin) ||
      !HAND_LOOKS.some(l=>l.id===views.wireframe) || views.skins.some(r=>r.scene===views.wireframe) ||
      !Array.isArray(views.swatches) || views.swatches.length<2 || views.swatches.length>12 ||
      !views.swatches.every(r=>p7Name(r.label) && p7Hex(r.color)) ||
      new Set(views.swatches.map(row=>row.label)).size!==views.swatches.length ||
      !Number.isInteger(views.coarse) || views.coarse<2 || views.coarse>64 ||
      !Number.isInteger(views.fine) || views.fine!==1 ||
      !p7Hex(shellLook.handAccents?.Left) || !p7Hex(shellLook.handAccents?.Right) ||
      shellLook.handAccents.enabled!==true) return null;
  return views;
})();
function p7Defaults(){
  return p7Model && {
    skin:p7Model.defaultSkin,
    wireframe:false,
    colors:{Left:shellLook.handAccents.Left.toUpperCase(),Right:shellLook.handAccents.Right.toUpperCase()}
  };
}
function p7AppearanceValid(v){
  return !!(p7Model && v && typeof v==="object" && p7Model.skins.some(row=>row.scene===v.skin) &&
    typeof v.wireframe==="boolean" && p7Hex(v.colors?.Left) && p7Hex(v.colors?.Right));
}
const p7AppearanceKey="posepointer.hand-appearance.v1";
let p7Appearance=p7Defaults(), p7DisplayBusy=false, p7DisplayNote="";
try {
  const record=JSON.parse(localStorage.getItem(p7AppearanceKey) || "null");
  if (record?.version===1 && p7AppearanceValid(record)) {
    p7Appearance={skin:record.skin,wireframe:record.wireframe,
      colors:{Left:record.colors.Left.toUpperCase(),Right:record.colors.Right.toUpperCase()}};
  }
} catch { /* Invalid or unavailable local preference must not gate Start. */ }
function p7Scene(prefs) { return prefs?.wireframe ? p7Model?.wireframe : prefs?.skin; }
async function p7ChangeAppearance(prefs, forceVisual=false) {
  if (!p7AppearanceValid(prefs) || p7DisplayBusy) return false;
  const old=p7Appearance;
  const clean={skin:prefs.skin,wireframe:prefs.wireframe,
    colors:{Left:prefs.colors.Left.toUpperCase(),Right:prefs.colors.Right.toUpperCase()}};
  const nextScene=p7Scene(clean);
  const session=touchSession;
  const changedScene=forceVisual || clean.skin!==old.skin || clean.wireframe!==old.wireframe;
  p7DisplayNote="";
  if (changedScene) {
    p7DisplayBusy=true;
    try {
      if (session && session.handScene!==nextScene && !await session.setHandLook(nextScene)) return false;
      if (session!==touchSession) return false;
      cfg={...cfg,scene:nextScene}; // bookkeeping only; do not call apply2 or restart the source
    } catch {
      p7DisplayNote="That hand look could not load. The current look was kept.";
      return false;
    } finally { p7DisplayBusy=false; }
  }
  p7Appearance=clean;
  try { localStorage.setItem(p7AppearanceKey,JSON.stringify({version:1,...clean})); }
  catch { p7DisplayNote="This hand look could not be saved on this device."; }
  if (changedScene) render(); // refresh existing attribution and selected display only
  return true;
}
var p1SettingsKey = "posepointer.038.settings.v1";
var p1Opacity = [10,20,30,40,50,60,70,80,90,100];
const cursorModes=["locked","predictive","smooth"];
const cursorName=mode=>mode[0].toUpperCase()+mode.slice(1);
const validProfile=mode=>typeof mode==="string"&&Object.hasOwn(profileChoices.profiles,mode);
function applyControlProfile(save=true){
  activeAnticipation=p1Prefs.profile;
  hoverMode=p1Prefs.cursorOverride??controlPreset().cursor;
  cfg.gestureLeadMs=p1Prefs.earlyRecognition?anticipationProfile():0;
  Object.assign(document.documentElement.dataset,{
    anticipation:activeAnticipation,cursorLead:hoverMode,
    gestureLeadMs:String(cfg.gestureLeadMs),cursorOverride:p1Prefs.cursorOverride??"auto"
  });
  if(save)saveP1Prefs();
}
var p1Prefs = { menuLayout:"Quick", profile:profileChoices.selected,earlyRecognition:cfg.gestureLeadMs>0,wristLabels: true, skip_tutorial_on_device: shellLook.skip_tutorial_on_device === true, picture: 20, directOpacity:true };
try {
  const saved = JSON.parse(localStorage.getItem(p1SettingsKey) || "{}");
  if(["Quick","Standard","Advanced"].includes(saved.menuLayout))p1Prefs.menuLayout=saved.menuLayout;
  if(validProfile(saved.profile))p1Prefs.profile=saved.profile;
  if(cursorModes.includes(saved.cursorOverride))p1Prefs.cursorOverride=saved.cursorOverride;
  if(typeof saved.earlyRecognition==="boolean")p1Prefs.earlyRecognition=saved.earlyRecognition;
  if (typeof saved.wristLabels === "boolean") p1Prefs.wristLabels=saved.wristLabels;
  if (typeof saved.skip_tutorial_on_device === "boolean") p1Prefs.skip_tutorial_on_device = saved.skip_tutorial_on_device;
  if (saved.directOpacity===true && Object.hasOwn(saved, "picture")) {
    if (p1Opacity.includes(saved.picture)) p1Prefs.picture = saved.picture;
    else reportFallback("Mirror strength: invalid stored value; default kept.");
  }
} catch { reportFallback("Device settings unavailable."); }
applyControlProfile(false);
document.documentElement.dataset.wristLabels=p1Prefs.wristLabels?"on":"off";
function saveP1Prefs() {
  try { localStorage.setItem(p1SettingsKey, JSON.stringify(p1Prefs)); return true; }
  catch { reportFallback("Device settings unavailable."); return false; }
}
if (cfg.touch) {
  cfg.view = ["pip","none"].includes(shellLook.cameraView)?shellLook.cameraView:"mirror";
  cfg.scene = routeQuery.has("scene") ? cfg.scene : p7Scene(p7Appearance) ?? "bones-ivory";
  if (!routeQuery.has("pointer")) cfg.pointer = shellLook.cursor === "classic" ? "classic" : "halo";
  cfg.picture = p1Prefs.picture;
  shellLook.pip = cfg.view==="pip"?"show":"hide";
  shellLook.cue = cfg.cueSounds === "on" ? "wood" : "silent";
}
var soundEnabled = () => cfg.touch && cfg.cueSounds === "on" &&
  !bindings.audio?.masterMute && bindings.audio?.name !== "none";
var audio = createQ1Audio({
  pack:new URL("audio/kenney-soft/",base), enabled:soundEnabled,
  visible:()=>!document.hidden, open:browserAudioContext, now:()=>performance.now(),
  started(cue) {
    const flags=document.documentElement.dataset;
    flags.p3LastSound=cue;
    flags.p3SoundStarts=String(Number(flags.p3SoundStarts||0)+1);
  },
  degraded() { console.warn("[PosePointer] Kenney cue audio unavailable."); }
});
function a38Play(cue) { return audio.play(cue); }
var q1Accepted = q1AcceptedAction(a38Play);
var delivery = createDelivery(
  iframe,
  lab,
  bindings.safety.tapSlopPx,
  () => cfg.inputProfile === "legacy" && cfg.tapOnPoint === "on",
  bindings.deliver?.name,
  reportFallback,
  () => cfg.inputProfile === "stock"
);
var deliveryOff = delivery.name === "none";
var notice = element("binding-notice");
notice.textContent = fallbacks.join(" ");
notice.hidden = !fallbacks.length;
function unlockAudio() {
  if (!cfg.touch || bindings.audio?.masterMute || bindings.audio?.name === "none") return;
  audio.unlock();
}
var menuPreferences = readMenuPreferences();
var menu = floatingMenu(fab, element("fab-menu"), () => menuPreferences.away);
const q10Probe = q10CreateProbe(routeQuery,window);
var dwell = menuDwell(lab, () => shellLook.dwellMs, !!q10Probe, {
  busy: () => delivery.hasContact?.() || paused,
  accepts: c => shellLook.dwell === true && c.armed && c.sideConfirmed && !c.dwellOff && !c.early &&
    c.gesture?.name !== "Closed_Fist" && !c.disarmHolding && !c.blend?.disarm?.shape &&
    (c.dwellPose === "palm" || c.dwellPose === "point") &&
    Array.isArray(shellLook.dwellGestures) && shellLook.dwellGestures.includes(c.dwellPose)
});
function q1ReserveNative(event) {
  if (!event.isTrusted || event.button !== 0 && event.button !== undefined) return;
  const target = event.composedPath().find(node => node instanceof Element &&
    node.matches(selector) && lab.contains(node));
  if (target && !target.closest(a38Inactive)) dwell.manual(target);
}
lab.addEventListener("pointerdown", q1ReserveNative, true);
lab.addEventListener("click", q1ReserveNative, true);
var paused = false;
// Camera controls reuse the same bundled XState as the hand actors.
// Only an accepted transition can issue a command. No permission prompts on entry.
// BEGIN typed-menu
"use strict";
function menuCameraMetadata() {
    const video = "video-camera-fill", idle = "video-camera-slash-fill";
    return {
        stopped: { label: "Start camera", description: "Camera off. Tap or press Enter to start.", icon: idle, name: "Start camera" },
        pending: { label: "Cancel", description: "Camera starting. Tap or press Enter to cancel.", icon: idle, name: "Cancel camera start" },
        active: { label: "Stop camera", description: "Camera on. Hand gestures ask for confirmation.", icon: video, name: "Stop camera" },
        retry: { label: "Retry", description: "Camera off. Tap or press Enter to retry.", icon: idle, name: "Retry camera" }
    };
}
// Slugs are machine identities. Captions remain compatible with the board's display code.
const menuPages = {
    closed: "", menu: "Menu", more: "More settings", layout: "Menu layout", credits: "Credits & notices",
    view: "View", quality: "Camera quality", qualityHelp: "Quality help", toolbar: "Move toolbar", preview: "Move preview",
    tracking: "Tracking", strength: "Mirror strength", controls: "Controls", dwell: "Dwell time",
    appearance: "Appearance", finishes: "Finishes", hands: "Hands", skin: "Hand skin",
    left: "Left color", right: "Right color", customLeft: "Custom left", customRight: "Custom right",
    apps: "Apps", drawing: "Drawing", switchApps: "Switch apps", help: "Help", about: "About", trailer: "Trailer"
};
const menuLinks = {
    menu: ["view", "controls", "more", "help", "apps", "appearance"],
    more: ["layout", "credits", "appearance", "apps"],
    view: ["quality", "toolbar", "preview", "tracking", "strength"], quality: ["qualityHelp"],
    controls: ["dwell"], appearance: ["finishes", "hands"], hands: ["skin", "left", "right"],
    left: ["customLeft"], right: ["customRight"], apps: ["drawing", "switchApps"], help: ["about", "trailer"]
};
const menuParents = {
    more: "menu", layout: "more", credits: "more", view: "menu", quality: "view", qualityHelp: "quality",
    toolbar: "view", preview: "view", tracking: "view", strength: "view", controls: "menu", dwell: "controls",
    finishes: "appearance", hands: "appearance", skin: "hands", left: "hands", right: "hands",
    customLeft: "left", customRight: "right", drawing: "apps", switchApps: "apps", help: "menu", about: "help", trailer: "help"
};
function isMenuEdge(value) {
    if (!Object.hasOwn(menuLinks, value.from))
        return false;
    return menuLinks[value.from].some(dest => dest === value.to);
}
function createMenuNavigation() {
    const routes = Object.keys(menuPages);
    function stateFor(route) {
        if (route === "closed")
            return { on: { OPEN: "menu", TOOLBAR: "toolbar", PREVIEW: "preview" } };
        const destinations = Object.hasOwn(menuLinks, route) ? menuLinks[route] : [];
        const on = {
            CLOSE: "closed",
            REFRESH: { actions: "refresh" },
            GO: destinations.map(to => ({
                target: to,
                guard: ({ event }) => event.type === "GO" && event.from === route && event.to === to,
                ...(to === "appearance" || to === "apps" ? { actions: "rememberOrigin" } : {})
            })),
            ...(route === "layout" ? { HOME: "menu" } : {}),
            ...(route === "menu" ? {} : { BACK: route === "apps" || route === "appearance"
                    ? [{ target: "more", guard: ({ context }) => context.origin === "more" }, { target: "menu" }]
                    : menuParents[route] })
        };
        return { on };
    }
    const states = Object.fromEntries(routes.map(route => [route, stateFor(route)]));
    const machine = createMachine({
        id: "menuNavigation", initial: "closed", types: {},
        context: { origin: "menu" }, states
    }, {
        actions: {
            rememberOrigin: assign({ origin: ({ event }) => event.type === "GO" && event.from === "more" ? "more" : "menu" }),
            refresh: () => { }
        }
    });
    const actor = createActor(machine).start();
    function read() {
        const value = actor.getSnapshot().value;
        if (typeof value !== "string" || !Object.hasOwn(menuPages, value))
            throw new Error("Unknown menu route");
        const route = value;
        return { route, page: menuPages[route] };
    }
    function send(event) {
        const before = actor.getSnapshot();
        if (before.status !== "active" || !before.can(event))
            return null;
        actor.send(event);
        if (actor.getSnapshot() === before && event.type !== "REFRESH")
            return null;
        return read();
    }
    function go(to) {
        const event = { type: "GO", from: read().route, to };
        return isMenuEdge(event) ? send(event) : null;
    }
    return { actor, machine, read, send, go };
}
function createControlInteractions() {
    const controls = {
        HIT: { target: "dwelling", actions: "measure", guard: "validHit" },
        BOARD: { target: "board", actions: "dropHold", guard: "freeBoard" },
        CANCEL: { target: "idle", actions: "dropHold" },
        LIFT: { actions: "unown" }
    };
    const machine = createMachine({
        id: "controlInteraction", initial: "idle",
        types: {},
        context: { hold: null, pressOwned: false },
        states: {
            idle: { on: controls },
            dwelling: {
                on: { ...controls, FREEZE: { target: "frozen", actions: "freeze" } },
                always: { guard: "complete", target: "consumed", actions: "dropHold" }
            },
            frozen: { on: { ...controls, FREEZE: { actions: "freeze" } } },
            consumed: { on: controls },
            board: { on: { END_BOARD: "idle" } }
        }
    }, {
        guards: {
            validHit: ({ event }) => event.type === "HIT" && event.eligible && event.ms > 0 && Number.isFinite(event.ms),
            complete: ({ context }) => context.hold?.fraction === 1,
            freeBoard: ({ event, context }) => event.type === "BOARD" && event.eligible && !event.reserved && !context.pressOwned
        },
        actions: {
            measure: assign(({ event, context, self }) => {
                if (event.type !== "HIT")
                    throw new Error("Expected an observed control");
                const { target, shell, t, x, y, ms, slop } = event;
                const control = shell || event.receiver === true;
                const previous = context.hold;
                const keep = previous && previous.target === target && previous.ms === ms &&
                    (control || Math.hypot(x - previous.x, y - previous.y) <= slop);
                const hold = keep ? { ...previous } : { target, shell, x, y, ms, started: t, seen: t, edge: false, fraction: 0, chimed: false };
                if (keep && self.getSnapshot().matches("frozen"))
                    hold.started += t - hold.seen;
                hold.seen = t;
                hold.edge = false;
                hold.fraction = control && event.press && !context.pressOwned ? 1 : Math.min(1, Math.max(0, (t - hold.started) / ms));
                hold.chimed = hold.fraction >= .5;
                return { hold, pressOwned: context.pressOwned || (hold.fraction === 1 && control && event.point) };
            }),
            freeze: assign(({ context, event }) => {
                if (!context.hold || event.type !== "FREEZE")
                    throw new Error("Missing control to freeze");
                const edge = event.held ? (event.press ? event.t : context.hold.edge) : false;
                return { hold: { ...context.hold, edge } };
            }),
            dropHold: assign({ hold: () => null }),
            unown: assign({ pressOwned: () => false })
        }
    });
    const start = () => createActor(machine).start();
    const sessions = new Map();
    function send(id, event) {
        let session = sessions.get(id);
        if (!session) {
            if (event.type !== "HIT" && event.type !== "BOARD")
                return;
            session = start();
            sessions.set(id, session);
        }
        const before = session.getSnapshot();
        session.send(event);
        const next = session.getSnapshot();
        if (next.matches("idle") && !next.context.pressOwned) {
            session.stop();
            sessions.delete(id);
        }
        return next !== before && next.status === "active" ? next : undefined;
    }
    function read(id) { return sessions.get(id)?.getSnapshot(); }
    function current(id) {
        const s = read(id);
        return s?.context.hold ? { ...s.context.hold, frozen: s.matches("frozen") } : undefined;
    }
    function* entries() {
        for (const id of sessions.keys()) {
            const hold = current(id);
            if (hold)
                yield [id, hold];
        }
    }
    return {
        machine, read, current, entries,
        hit(id, event) {
            const before = current(id);
            const after = send(id, event);
            if (!after)
                return;
            if (after.matches("consumed"))
                return "activate";
            if (!before?.chimed && after.context.hold?.chimed)
                return "halfway";
            return undefined;
        },
        prune(guards) {
            for (const [id, session] of sessions) {
                const s = session.getSnapshot();
                if (s.matches("consumed") && !s.context.pressOwned && !guards.has(id)) {
                    session.stop();
                    sessions.delete(id);
                }
            }
        },
        freeze(id, t, held, press) { send(id, { type: "FREEZE", t, held, press }); },
        cancel(id) { if (read(id)?.context.hold)
            send(id, { type: "CANCEL" }); },
        clear() { for (const id of sessions.keys())
            if (read(id)?.context.hold)
                send(id, { type: "CANCEL" }); },
        owns(id) { return read(id)?.context.pressOwned === true; },
        *owners() { for (const [id, s] of sessions)
            if (s.getSnapshot().context.pressOwned)
                yield id; },
        lift(id) { send(id, { type: "LIFT" }); },
        board(id, eligible, reserved) {
            return send(id, { type: "BOARD", eligible, reserved })?.matches("board") === true;
        },
        endBoard(id) { send(id, { type: "END_BOARD" }); },
        reset() { for (const session of sessions.values())
            session.stop(); sessions.clear(); }
    };
}
// END typed-menu
function createCameraControl(){
  const {stopped,pending,active,retry}=menuCameraMetadata();
  const resetBoard=assign({board:({event})=>!!event.board});
  const keepBoard=assign({board:()=>true});
  const trusted=({event})=>event.trusted===true;
  const choose={target:"choosing",guard:trusted,actions:"choose"};
  const begin={target:"starting",guard:trusted,actions:"start"};
  const cancel={target:"off",guard:trusted,actions:[keepBoard,"stop"]};
  let command;
  const machine=createMachine({
    id:"cameraControl",initial:"off",context:{board:false},
    on:{RESET:{target:".off",actions:resetBoard}},
    states:{
      off:{meta:stopped,on:{PRESS:choose,BEGIN:begin}},
      retry:{meta:retry,
        tags:"problem",on:{PRESS:choose,BEGIN:begin}},
      choosing:{meta:pending,tags:"busy",on:{
        PRESS:cancel,BEGIN:{target:"starting",actions:"start"},
        DECLINE:{target:"off"},FAIL:{target:"retry"}
      }},
      starting:{meta:pending,tags:"busy",on:{
        PRESS:cancel,READY:{target:"on",actions:[keepBoard,"publish"]},FAIL:{target:"retry"}
      }},
      on:{meta:active,tags:["live","hand"],on:{
        PRESS:[{target:"off",guard:({event})=>event.direct===true&&event.trusted===true,actions:"stop"},
          {target:"confirming",actions:"ask"}],
        BEGIN:{target:"starting",guard:({event})=>event.reconfigure===true,actions:"start"}
      }},
      confirming:{meta:active,tags:"live",on:{
        CONFIRM:{target:"off",actions:"stop"},DECLINE:{target:"on"}
      }}
    }
  },{actions:{
    choose:()=>{command="choose"},start:()=>{command="start"},publish:()=>{command="publish"},
    stop:()=>{command="stop"},ask:()=>{command="ask"}
  }});
  const actor=createActor(machine).start();
  const read=()=>actor.getSnapshot();
  function send(event,expected=read()){
    if(expected!==read()||expected.status!=="active")return;
    command=undefined;
    actor.send(event);
    if(read()!==expected&&read().status==="active")return command;
  }
  function presentation(snapshot){
    const meta=snapshot.getMeta()["cameraControl."+snapshot.value];
    return {...meta,phase:snapshot.value,on:snapshot.hasTag("live"),failed:snapshot.hasTag("problem"),hand:snapshot.hasTag("hand")};
  }
  return {read,send,presentation,observe(fn){fn(read());return actor.subscribe(fn)}};
}

const cameraControl=createCameraControl();
// Legacy readers of the capture flags receive projections, never authority.
var cameraStopped, running, busy;
cameraControl.observe(snapshot=>{
  running=snapshot.hasTag("live");
  busy=snapshot.hasTag("busy");
  cameraStopped=snapshot.context.board&&!running;
});

var rotating = false;
var receiverDocument = null;
function q10RecordFrame(sourceFrame,cursors,deliveryActive) {
  try {
    const doc = cfg.tester === "excalidraw" && receiverDocument === iframe.contentDocument ? receiverDocument : null;
    q10Probe.frame(sourceFrame,dwell.inspect(cursors),doc,{stockInput:cfg.inputProfile==="stock",deliveryActive});
  } catch { /* Diagnostics cannot block camera, drawing, or dwell. */ }
}
var shell = installShell(shellLook, {
  practice:()=>gmRun?.live&&gmRun.target?gmRun:null,
  paused: () => paused,
  cameraOn: () => running,
  interactions: toggleInteractions,
  camera: toggleCamera,
  rotate: () => {
    void rotateCamera();
  },
  mirror: cycleView,
  audio: quickAudio,
  read: () => cfg,
  apply: apply2,
  clear: dwell.clear,
  accepted: q1Accepted,
  idle: (owner,manual=false) => !busy && !rotating && (running || cameraStopped) && intro.hidden && !appContacts.size &&
    (owner===undefined || (running && !paused && !document.hidden && !delivery.hasContact?.())) &&
    (manual && !delivery.hasContact?.() || !touchSession?.cursors.some(c => c.early==="commit" || c.early==="lift" ||
      (c.state==="down" && !(owner!==undefined && c.pointerId===owner && c.dwellPose==="point")))),
  obstacles: () => stockControlBoxes(iframe, cfg.tester),
  avoid: (point4, width, height, bounds, normal) => placeClearOfApp(
    iframe,
    point4,
    width,
    height,
    bounds,
    normal,
    running && shellLook.pip === "show" ? previewBox({ width: innerWidth, height: innerHeight }) : void 0
  )
});
dwell.bind(shell);
var refreshDock = shell.place;
var refreshSheet = floatingPanel(
  sheet,
  element("sheet-title"),
  element("sheet-fold"),
  "Settings",
  void 0,
  element("sheet-size")
);
var createMousePointer;
var pointer = null;
var releaseCursor;
var touchSession = null;
var launched = 0;
var touchSample = { frames: 0, stabilized: 0, joints: 0, interpreted: 0, binds: 0, wire: 0, phaser: 0 };
var sentSample = 0;
var rapier = null;
var wired = null;
var lastStep = 0;
var lastDraw = 0;
var lastHand = false;
var lastFrame = -Infinity;
var lastMotion = -Infinity;
var video = null;
var lastVideoTime = -1;
var lastVideoFrame = -Infinity;
var openedAt = -Infinity;

var sceneError = "";
var error = "";
var resumingCamera = false;
var seenChord = null;
var bound = 0;
var counts = {};
var received = { tester: 0, settings: 0 };
var diagnostics = {
  get config() {
    return { ...cfg };
  },
  get rapierSteps() {
    return wired?.steps() ?? 0;
  },
  get camera() {
    return cfg.clip ? null : { processor: touchSession?.processor ?? (cfg.touch ? "Inactive" : processor(cfg.delegate)), ...cameraStatus.snapshot() };
  },
  get chord() {
    return chords.latest();
  },
  get hand() {
    return lastHand;
  },
  get error() {
    return error || sceneError;
  },
  get running() {
    return running;
  },
  get touch() {
    return touchSession?.counters;
  },
  get cursors() {
    return touchSession?.cursors;
  },
  counts,
  received,
  frames: 0,
  last: { x: 0, y: 0 }
};
Object.assign(window, { __host: diagnostics });
function wireRapier() {
  if (!rapier) {
    rapier = (async () => {
      const mod = await import(new URL("vendor/rapier2d-compat-0.21.0.mjs", base).href);
      const R = mod.default;
      await R.init();
      return wireRapierDesp(PLUGINS, R);
    })().catch((e) => {
      rapier = null;
      throw e;
    });
  }
  return rapier;
}
function calibrate() {
  pad.removeAttribute("style");
  const place = (l, t, w, h) => {
    if ([l, t, w, h].every(Number.isFinite) && w > 0 && h > 0) Object.assign(
      pad.style,
      { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px` }
    );
  };
  if (cfg.pad) {
    const [l, t, w, h] = cfg.pad.split(",").map(Number);
    place(l, t, w, h);
  }
  if (cfg.padsel) {
    let target;
    try {
      target = selectPad(iframe.contentDocument,cfg.padsel);
    } catch {
      return;
    }
    if (target) {
      const r = target.getBoundingClientRect(), f = iframe.getBoundingClientRect();
      const [x, y, w, h] = cfg.padfrac.split(",").map(Number);
      place(f.left + r.left + x * r.width, f.top + r.top + y * r.height, w * r.width, h * r.height);
    }
  }
}
function bindReceiver(doc) {
  receiverDocument = doc;
  delivery.attach(paused ? null : doc);
}
function toggleInteractions() {
  if (busy || rotating || !intro.hidden || !running && !cameraStopped) return;
  paused = !paused;
  dwell.clear();
  bindReceiver(receiverDocument === iframe.contentDocument ? receiverDocument : null);
  render();
}
function loadTester() {
  const receiver = testers.get(cfg.tester);
  if (!cfg.touch || !receiver) {
    bindReceiver(null);
    refuseReceiver("This shell requires a stock touch app.");
  }
  const url = new URL(receiver.url, base);
  iframe.title = receiver.label;
  if (iframe.src !== url.href) {
    bindReceiver(null);
    receiverInputs?.abort();clearNative();
    iframe.src = url.href;
  }
}
// Trusted physical contacts arbitrate new gesture starts only. Do not steal a
// captured stroke, impose a timeout on a stationary finger, or synthesize taps.
const appContacts=new Map(), shellContacts=new Map();
const manualBusy=()=>!!(appContacts.size || shellContacts.size);
let receiverInputs,nativeGeneration=0;
function clearNative(){
  nativeGeneration++;
  appContacts.clear();shellContacts.clear();
  delete lab.dataset.appContact;
  dwell.clear();
}
function watchNative(doc,contacts){
  const inBoard=contacts===appContacts;
  const win=doc.defaultView;
  const lifetime=new AbortController();
  const listen=(target,name,fn,capture=true)=>target.addEventListener(name,fn,{capture,passive:true,signal:lifetime.signal});
  const sync=()=>{
    if(appContacts.size)lab.dataset.appContact="";
    else delete lab.dataset.appContact;
  };
  const pencil=()=>cfg.tester==="excalidraw" && !!doc.querySelector('input[data-testid="toolbar-freedraw"]:checked');
  if(inBoard)listen(win,"click",e=>{
    if(!e.isTrusted || e.button!==0 || !e.detail || doc!==receiverDocument ||
       manualBusy() || delivery.hasContact?.() || !running || paused || gmRun?.live)return;
    const r=iframe.getBoundingClientRect();
    const x=r.left+e.clientX*r.width/win.innerWidth, y=r.top+e.clientY*r.height/win.innerHeight;
    const target=targetFor(document.elementFromPoint(x,y),iframe,cfg,intro,x,y);
    if(target?.contains(e.target))dwell.manualChoice(target);
  });
  // Pointerup normally reaches stock through the window bubble phase.
  // If the edge was swallowed en route, touchend or explicit capture loss
  // can prove release. Keep at most one fallback per solo Pencil stroke.
  let awaiting;
  function settle(id,item){
    if(!item.canvas?.isConnected || !pencil() || doc!==receiverDocument ||
       manualBusy() || delivery.hasContact?.() || lifetime.signal.aborted)return;
    // Close only an existing physical Pencil mark, even a single-point mark.
    // No canvas edits, synthetic movement or button dispatch.
    win.dispatchEvent(new win.PointerEvent("pointerup",{pointerId:id,pointerType:item.kind,
      isPrimary:true,clientX:item.x,clientY:item.y,button:0,buttons:0,pressure:0}));
  }
  function fallback(id){
    if(!awaiting || id!==undefined && awaiting.id!==id)return;
    const prior=awaiting;awaiting=undefined;
    if(prior.generation===nativeGeneration)settle(prior.id,prior.item);
  }
  function end(id,e){
    const item=contacts.get(id);if(!item)return;
    contacts.delete(id);sync();
    if(!manualBusy())dwell.handoff();
    if(!item.canvas)return;
    if(e.type==="pointerup" && e.currentTarget===win){
      awaiting={id,item,generation:nativeGeneration};
      const held=awaiting;
      // A missing secondary signal cannot be treated as proof of a click.
      win.setTimeout(()=>{if(awaiting===held)awaiting=undefined},500);
    }else settle(id,item);
  }
  listen(win,"pointerup",e=>{
    if(e.isTrusted && awaiting?.id===e.pointerId)awaiting=undefined;
  },false);
  listen(win,"pointerdown",e=>{
    if(!e.isTrusted || (!inBoard&&!e.composedPath().includes(lab)))return;
    awaiting=undefined;
    const solo=!manualBusy() && !delivery.hasContact?.();
    if(!solo)for(const item of appContacts.values())item.canvas=null;
    const canvas=inBoard&&solo&&e.isPrimary&&e.button===0&&e.pointerType==="touch"&&
      e.target?.matches?.("canvas.excalidraw__canvas.interactive")&&pencil()?e.target:null;
    contacts.set(e.pointerId,{kind:e.pointerType,x:e.clientX,y:e.clientY,canvas,end});
    sync();dwell.clear();
  });
  function release(e){
    if(!e.isTrusted)return;
    for(const set of [appContacts,shellContacts]){
      const item=set.get(e.pointerId);
      if(!item||item.kind!==e.pointerType)continue;
      item.end(e.pointerId,e)
    }
  }
  listen(win,"pointerup",release);
  listen(win,"pointercancel",release);
  for(const type of ["pointermove","pointerover","lostpointercapture"])listen(win,type,e=>{
    if(!e.isTrusted)return;
    if(e.buttons===0){release(e);if(type==="lostpointercapture")fallback(e.pointerId);return}
    const item=contacts.get(e.pointerId);
    if(type==="pointermove"&&item?.canvas&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){
      item.x=e.clientX;item.y=e.clientY;
    }
  });
  for(const type of ["touchend","touchcancel"])listen(win,type,e=>{
    if(!e.isTrusted||e.touches.length)return;
    for(const [id,item] of contacts)if(item.kind==="touch")end(id,e);
    fallback();
  });
  listen(win,"mouseup",e=>{
    if(e.isTrusted&&e.buttons===0)for(const [id,item] of contacts)if(item.kind==="mouse")end(id,e);
  });
  listen(win,"blur",e=>{
    if(e.target===win&&!document.hasFocus())clearNative();
  },false);
  listen(doc,"visibilitychange",()=>{if(doc.hidden)clearNative()});
  listen(win,"pagehide",clearNative);
  return lifetime;
}
watchNative(document,shellContacts);

function matchesTesterDocument(loaded, requested) {
  const actual = new URL(loaded);
  if (actual.origin !== location.origin || !requested) return false;
  const expected = new URL(requested);
  if (expected.origin !== location.origin || actual.search !== expected.search) return false;
  const cleanPath = expected.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  return actual.pathname === expected.pathname || actual.pathname === cleanPath;
}
var stockLayout;
var stockSize;
var pendingLayout;
function scheduleDock() {
  if (pendingLayout !== void 0 || dock.hidden && intro.hidden || dock.hasAttribute("data-dragging")) return;
  pendingLayout = requestAnimationFrame(() => {
    pendingLayout = void 0;
    if (!intro.hidden) placePracticeCoach();
    if (!dock.hasAttribute("data-dragging")) refreshDock();
  });
}
iframe.addEventListener("load", () => {
  stockLayout?.disconnect();
  stockSize?.disconnect();
  receiverInputs?.abort();clearNative();
  const doc = iframe.contentDocument;
  const receiver = testers.get(cfg.tester);
  if (!doc || !receiver || !cfg.touch || !matchesTesterDocument(doc.URL, new URL(receiver.url, base).href) || typeof doc.defaultView?.TouchEvent !== "function") {
    bindReceiver(null);
    return;
  }
  bindReceiver(doc);
  refreshDock();
  receiverInputs=watchNative(doc,appContacts);
  stockSize = new ResizeObserver(scheduleDock);
  const observed = /* @__PURE__ */ new Set();
  const watchBoxes = () => {
    for (const el of observed) if (!el.isConnected) {
      stockSize?.unobserve(el);
      observed.delete(el);
    }
    for (const el of Array.from(doc.querySelectorAll(observedControls(cfg.tester)))) if (!observed.has(el)) {
      observed.add(el);
      stockSize?.observe(el);
    }
  };
  watchBoxes();
  stockLayout = new MutationObserver(() => {
    watchBoxes();
    scheduleDock();
  });
  stockLayout.observe(doc.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["class", "hidden", "aria-expanded"]
  });
  doc.addEventListener("click", scheduleDock, true);
  doc.addEventListener("click", (e) => {
    if (cfg.inputProfile !== "stock" || !running || !e.isTrusted || (e.button !== 0 && e.button !== undefined)) return;
    if (e.target?.closest?.("label")?.querySelector?.("input[type=radio]")) a38Play("tool");
  }, true);
  doc.addEventListener("transitionend", scheduleDock, true);
  doc.defaultView.addEventListener("resize", scheduleDock);
  void doc.fonts.ready.then(scheduleDock);
  calibrate();
});
window.addEventListener("resize", calibrate);
window.addEventListener("message", (event) => {
  if (!running || cfg.touch || event.source !== window || event.origin !== location.origin || !isPointerSample(event.data)) return;
  send([event.data]);
});
function send(frame3) {
  if (!frame3.length) return;
  for (const sample of frame3) {
    diagnostics.last = { x: sample.x, y: sample.y };
    if (sample.type === "pointermove") lastMotion = performance.now();
    if (sample.type === "pointerdown" || sample.type === "wheel") bound++;
  }
  try {
    const receipts = delivery.dispatchFrame(frame3, cfg.touch);
    for (const result of receipts) for (const name of result.events) {
      counts[name] = (counts[name] ?? 0) + 1;
      received[result.into]++;
    }
    if (soundEnabled()) q1ReceiptCues(receipts, a38Play);
    return receipts;
  } catch (e) {
    error = `DOM delivery failed. ${message(e)}`;
  }
}
var message = (e) => e instanceof Error ? e.message : String(e);
function scheme() {
  const stock = cfg.inputProfile === "stock" && cfg.touch;
  const selected = touchTimingScheme(bindings, stock ? "ipn-c" : cfg.scheme, cfg.timing);
  const interaction = stock
    ? { ...selected.interaction, maxArmed:trackerHands(selected), arm:"open", commit:"point", lift:"open", disarm:"four-curled" }
    : { ...selected.interaction };
  if (cfg.source === "geometry" && interaction.weights?.curl === 0) interaction.weights = { curl: 1, mediapipe: 0 };
  const curl = interaction.curl;
  if (curl) interaction.curl = {
    ...curl,
    jointAngleCue: stock && cfg.jointAngleCue !== false,
    ...curl.early && { early: {
      ...curl.early, liveProfile:stock,
      enabled: cfg.gestureLeadMs > 0,
      ...cfg.gestureLeadMs > 0 && { leadMs: cfg.gestureLeadMs }
    } },
    ...curl.adaptation && { adaptation: { ...curl.adaptation, enabled: cfg.adaptCurl } }
  };
  return { ...selected, interaction, source: cfg.source, cursor: cfg.cursor === "knuckle" ? 5 : 8 };
}
var shapeLabel = (shape) => shape === "open" ? "open palm" : shape === "four-curled" ? "four fingers curled" : shape.replaceAll("-", " ");
var holdLabel = (shape) => shape === "four-curled" ? "Curl four fingers" : `Hold ${shapeLabel(shape)}`;
var shownPreset = "";
var binding;
var cameraFree = false;
// Contacts are accepted only after ordinary stock dispatch. No clip identity or schedule here.
const gmStage=false;let gmActive=null;
async function gmStock(board){
 for(let i=0;i<600;i++){
   const doc=board.contentDocument
   if(doc?.querySelector('.excalidraw canvas')&&(!gmStage||location.hash==='#practice'||doc.querySelector('button.reset-zoom-button')))return doc
   await new Promise(resolve=>setTimeout(resolve,30))
 }
 throw Error('Practice board unavailable')
}
let gmRun=null,gmLeave=false,gmResume=false
function gmClearExit(){
 gmLeave=false;gmResume=false;element("heart-complete").hidden=true
}

const gmMounts=new Map()
function gmClear(box){
 gmMounts.get(box)?.stop()
 box.replaceChildren();gmMounts.delete(box)
}
function gmMount(box,kind,paused){
 gmClear(box)
 const image=document.createElement('img')
 const poster='./ui/heart.png', loop='./ui/heart.gif'
 image.alt='Two ivory hands trace a heart together, then move apart to zoom.'
 image.width=576;image.height=370
 image.decoding='async';image.fetchPriority='low'
 image.style.cssText='display:block;width:100%;height:100%;object-fit:contain;position:absolute;inset:0'
 const opening=kind==='opening',hud=opening?element('hud'):null
 let failed=false, observer
 function show(still){
   if(document.hidden||hud?.hidden){
     image.removeAttribute('src')
     box.style.removeProperty('background-image')
     return
   }
   const src=still||failed?poster:loop
   if(image.getAttribute('src')===src)return
   box.style.setProperty('background-image','url("'+poster+'")','important')
   image.src=src
 }
 function sync(){show(entry.paused)}
 const entry={paused,show,stop(){
   observer?.disconnect()
   document.removeEventListener('visibilitychange',sync)
   image.onerror=null;image.removeAttribute('src')
   box.style.removeProperty('background-image')
 }}
 image.onerror=()=>{
   if(image.getAttribute('src')!==loop)return
   failed=true;entry.paused=true;show(true)
   if(opening)element('preview-motion').hidden=true
 }
 gmMounts.set(box,entry);box.replaceChildren(image)
 if(opening){
   observer=new MutationObserver(sync)
   observer.observe(hud,{attributes:true,attributeFilter:['hidden']})
 }
 document.addEventListener('visibilitychange',sync)
 sync();return entry
}
function createEasyLesson(){
 const steps=["palm","point","lift","fist","reopen","done"]
 const candidates=new Map(),down=new Set()
 let stage,owner,side,last,seen,opened
 function reset(){
   stage=0;owner=null;side=null;last=-Infinity;seen=-Infinity;opened=0
   candidates.clear();down.clear()
 }
 function interrupt(){if(stage<5)reset()}
 function status(){return {step:steps[stage],done:stage===5,owner}}
 function observe(t,rows,events=[]){
   if(stage===5||!Number.isFinite(t)||t<0||t<=last)return status()
   if(t-last>200&&last!==-Infinity)interrupt()
   last=t
   const valid=rows.filter(c=>Number.isSafeInteger(c.pointerId)&&c.landmarks?.length===21&&
     c.inCrop!==false&&!c.ignored&&["Left","Right"].includes(c.handedness))
   const unique=new Map()
   for(const c of valid)if(valid.filter(r=>r.pointerId===c.pointerId).length===1)unique.set(c.pointerId,c)
   for(const e of events){
     if(e.type==="pointerdown")down.add(e.id)
     else if(e.type==="pointerup"||e.type==="pointercancel")down.delete(e.id)
   }
   if(stage<2){
     for(const [id,side] of candidates){
       const c=unique.get(id)
       if(!c||!c.armed||c.handedness!==side)candidates.delete(id)
     }
     for(const e of events){
       const c=unique.get(e.id)
       if(e.type==="pointerdown"&&c&&candidates.get(e.id)===c.handedness&&c.pose==="point"&&c.armed){
         owner=c.pointerId;side=c.handedness;stage=2;seen=t
         return status()
       }
     }
     for(const c of unique.values())if(c.pose==="palm"&&c.armed&&!down.has(c.pointerId))
       candidates.set(c.pointerId,c.handedness)
     stage=candidates.size?1:0
     return status()
   }
   const c=unique.get(owner)
   if(!c||c.handedness!==side){
     opened=0
     if(t-seen>200||events.some(e=>e.id===owner&&e.type!=="pointermove"))interrupt()
     return status()
   }
   seen=t
   if(stage===2){
     const edge=events.find(e=>e.id===owner&&(e.type==="pointerup"||e.type==="pointercancel"))
     if(edge){
       if(edge.type==="pointerup"&&!edge.reason&&c.pose==="palm")stage=3
       else interrupt()
     }
   }else if(stage===3){
     if(c.pose==="fist"&&!c.armed&&c.disarmedByGesture&&!down.has(owner))stage=4
   }else if(stage===4){
     opened=c.pose==="palm"&&c.armed&&!down.size?opened+1:0
     if(opened>=2)stage=5
   }
   return status()
 }
 reset()
 return {observe,status,reset,interrupt}
}

function gmCreateTracker(board,notify){
 if(gmStage&&location.hash!=="#practice")return gmPreviewObserver(board,notify)
 const lesson=createEasyLesson()
 let receipts=[],reported="",demo=""
 function accepted(frame,rows,samples,results){
   for(const r of results??[]){
     if(r.into!=="tester")continue
     for(const type of r.events){
       if(type!=="pointerdown"&&type!=="pointerup"&&type!=="pointercancel")continue
       const e=samples.find(x=>(x.pointerId??1)===r.sourceId&&x.type===type)
       if(e)receipts.push({id:r.sourceId,type,reason:e.reason})
     }
   }
 }
 function update(cursors,t){
   const rows=cursors.map(c=>({...c,pose:practicePose(c)}))
   const result=lesson.observe(t,rows,receipts)
   receipts=[]
   if(result.step!==reported){reported=result.step;notify(result)}
   if(gmStage&&result.step==="fist"){
     const pressing=rows.filter(c=>c.state==="down"&&c.landmarks&&!c.ignored)
     const action=pressing.length>1?"zoom":pressing.length===1?"draw":""
     if(action!==demo){demo=action;gmPost("activity",action)}
   }
 }
 function interrupt(){receipts=[];lesson.interrupt();reported=""}
 return {accepted,update,interrupt,done:()=>lesson.status().done}
}
const easyCards={
 palm:["activate","Open your palm","Hold it open to turn your hand on."],
 point:["point","Point to press","Keep pointing and move to draw."],
 lift:["lift","Open to lift","Open your palm to finish the line."],
 fist:["fist","Make a fist","Hold it closed to turn your hand off."],
 reopen:["reopen","Open again","Open your palm to turn your hand back on."],
 menu:["activate","Hover over Menu","With your palm open, hover over Menu until the ring empties."],
 close:["point","Close the menu","Hover over × to close, or point at × to click."],
 done:["reopen","Ready to draw","Your hand is on."]
}
function gmMessage(step){
 const label=element("heart-step"),card=easyCards[step]
 element("easy-example").hidden=false
 label.dataset.step=step
 label.textContent=card?.[1]??step
 if(!card)return
 const n=Object.keys(easyCards).indexOf(step)
 element("easy-count").textContent=step!=="done"?(n+1)+" of "+(gmRun?.live?7:5)+" · "+(gmRun?.live?"Practice":"Recorded practice"):"Complete"
 element("easy-help").textContent=card[2]
 const example=element("easy-example")
 const still=matchMedia("(prefers-reduced-motion: reduce)").matches
 example.onerror=()=>{example.onerror=null;example.src="./ui/ivory-"+(card[0]==="point"?"point":n===3?"fist":"open")+".png"}
 example.src="./ui/practice/"+card[0]+(still?".png":".webp")
}
function gmActivity(action){
 if(element("heart-step").dataset.step!=="fist")return
 if(action!=="draw"&&action!=="zoom"){gmMessage("fist");return}
 element("easy-count").textContent="Optional · Recorded practice"
 element("easy-example").hidden=true
 element("heart-step").textContent=action==="draw"?"Another stroke":"Two-hand zoom"
 element("easy-help").textContent=action==="draw"?"The other hand can draw too.":"Spread two pointing hands apart to zoom."
}

let tutorialSaved=true
function showTutorialPreference(){
 const pref=element("heart-never"),note=element("heart-pref-note")
 pref.setAttribute("aria-checked",String(p1Prefs.skip_tutorial_on_device))
 note.hidden=tutorialSaved
 note.textContent=tutorialSaved?"":"Settings unavailable. This choice lasts only in this tab."
}
function setTutorialSkip(value){
 p1Prefs.skip_tutorial_on_device=value
 tutorialSaved=saveP1Prefs()
 showTutorialPreference()
}
function gmToolbar(run,target){
 if(!run?.live || gmRun!==run || run.target===target)return;
 if(!run.target){
   if(target!=="menu" || !gmActive?.done())return;
   gmActive=null;
   run.port.release();
   run.menu=element("menu");run.panel=element("panel");
   run.locks=[run.frame,iframe,element("mini"),element("grip"),
     ...globalThis.document.querySelectorAll("#pill [data-action]:not(#menu)")].filter(el=>el&&!el.inert);
   for(const el of run.locks)el.inert=true;
 }else if(target==="close" && (!run.close?.isConnected || element("panel").hidden))return;
 run.target=target;
 globalThis.document.body.dataset.practiceTarget=target;
 globalThis.document.body.classList.add("gm-toolbar-practice");
 dwell.clear();
 dwell.handoff();
 gmMessage(target);
 shell.place();
 if(target==="menu")run.menu.focus({preventScroll:true});
}
function gmFinish(success=false){
 if(!gmRun)return
 const was=gmRun
 gmRun=null;gmActive=null
 if(was.target){
   shell.closePractice();
   globalThis.document.body.classList.remove("gm-toolbar-practice");
   delete globalThis.document.body.dataset.practiceTarget;
   for(const el of was.locks)el.inert=false;
 }
 if(was.live){was.port?.release();was.port?.attach(null);was.frame.remove()}
 else gmClear(element('heart-play'))
 document.body.classList.remove('gm-practicing')
 element('heart-coach').hidden=true
 element('heart-play').hidden=true
 if(was.live){
   gmLeave=gmResume=false
   needFreshPalm=(touchSession?.cursors??[]).some(c=>c.landmarks&&(c.state==="down"||practicePose(c)==="point"))
   if(was.target)shell.place();
   dwell.clear();dwell.handoff();dwell.guardLessonExit(element("menu")??fab,touchSession?.cursors??[])
   render()
 }else{cameraFree=true;render()}
 if(success){
   gmMessage("done")
   const toast=element("heart-complete")
   toast.textContent=tutorialSaved?"Practice complete. Ready to draw.":"Practice complete. Settings unavailable. This tab only."
   toast.hidden=false
   setTimeout(()=>{toast.hidden=true},1800)
 }
 iframe.focus()
}
function gmBegin(live,replay=false,permit){
 if(gmRun||gmStage||(busy&&!(live&&!replay&&permit===cameraControl.read()&&permit.matches("starting")))||document.hidden||(running&&!replay))return
 if(replay){
   if(!live||!running||!touchSession||paused||delivery.hasContact?.())return
   touchSession.changeZone()
   dwell.clear()
 }
 showTutorialPreference()
 const play=element('heart-play')
 element('heart-complete').hidden=true
 element('heart-coach').hidden=false
 document.body.classList.add('gm-practicing')
 element('heart-stop').hidden=!live
 element('heart-never').hidden=!live
 element('heart-skip').focus({preventScroll:true})
 if(!live){
   play.hidden=false
   gmRun={live:false,...gmMount(play,'practice')}
 }else{
   const board=document.createElement('iframe')
   board.id='heart-board';board.title='Separate camera practice board'
   board.src=new URL('./apps/excalidraw/index.html',base).href
   document.body.append(board)
   const run=gmRun={live:true,frame:board}
   run.port=createDelivery(board,lab,bindings.safety.tapSlopPx,()=>false,bindings.deliver?.name,reportFallback,()=>true)
   gmStock(board).then(doc=>{
     if(gmRun!==run)return
     run.port.attach(doc);run.ready=true
     gmActive=gmCreateTracker(board,s=>{
       if(s.done)queueMicrotask(()=>gmToolbar(run,"menu"))
       else gmMessage(s.step)
     })
   }).catch(()=>{if(gmRun===run)gmMessage('Practice board unavailable. Choose Skip.')})
 }
 gmMessage('palm')
}
function gmShowStart(){
 const box=element("tutorial-v2"),toggle=element("preview-motion")
 const reduce=matchMedia("(prefers-reduced-motion: reduce)")
 const show=()=>{
   const entry=gmMount(box,"opening",reduce.matches)
   function renderToggle(){
     toggle.hidden=false
     toggle.textContent=entry.paused?"▶":"Ⅱ"
     toggle.setAttribute("aria-label",entry.paused?"Play example":"Pause example")
   }
   toggle.onclick=()=>{entry.paused=!entry.paused;entry.show(entry.paused);renderToggle()}
   renderToggle()
 }
 reduce.addEventListener("change",show);show()
 const action=(id,fn)=>{
   const b=element(id)
   b.onclick=e=>{
     const run=gmRun
     if(!run||b.hidden||!a30Primary(e,b))return
     if(e.isTrusted)dwell.manual(b)
     queueMicrotask(()=>{if(gmRun===run)fn()})
   }
 }
 action("heart-never",()=>setTutorialSkip(!p1Prefs.skip_tutorial_on_device))
 action("heart-skip",()=>gmFinish(false))
 action("heart-stop",()=>{gmFinish(false);endCamera()})
}
function createGuidedHold({holdMs=500,dwellMs=650}={}){
 const bounded=(v,min,max,d)=>Number.isInteger(v)&&v>=min&&v<=max?v:d
 let owner,last,credit,done
 function reset(){owner=null;last=null;credit=0;done=false}
 reset()
 function sample(t,rows,pose,inside=()=>true){
   const limit=pose==='menu'?bounded(dwellMs,350,1500,650):bounded(holdMs,250,1500,500)
   const result=()=>({remaining:Math.max(0,1-credit/limit),done,owner})
   if(done||!Number.isFinite(t)||last!==null&&t<=last)return result()
   const valid=rows.filter(r=>r.landmarks?.length===21&&!r.ignored&&r.inCrop!==false&&Number.isSafeInteger(r.pointerId))
   if(valid.length!==1){reset();return result()}
   const r=valid[0]
   const wanted=pose==='menu'?'palm':pose
   if(r.pose!==wanted||!inside(r)){reset();return result()}
   if(owner!==r.pointerId)reset()
   if(last!==null && t-last<=150)credit+=t-last
   last=t;owner=r.pointerId
   done=credit>=limit
   return result()
 }
 return {sample,reset}
}

const guidedConfig=shellLook.guidedPractice;
const lessonHold=createGuidedHold({holdMs:guidedConfig?.holdMs,dwellMs:guidedConfig?.dwellMs??shellLook.dwellMs});
const lessonBar=element("practice-remaining"),lessonTarget=element("practice-target");
let needFreshPalm=false,lessonHand=null;
function practicePose(c){
  if(c.inCrop===false||!c.landmarks||c.ignored)return "";
  const native=c.gesture?.name;
  if(native==="Closed_Fist"||matchesRole(c,"disarm"))return "fist";
  if(c.dwellPose==="point"||matchesRole(c,"commit"))return native==="Open_Palm"?"":"point";
  if(c.dwellPose==="palm"||matchesRole(c,"arm")||matchesRole(c,"lift"))return native==="Pointing_Up"?"":"palm";
  return "";
}
function guidedObserve(cursors,frame){
  if(!frame||!running||intro.hidden||document.hidden||!promptPainted)return;
  const target=["palm","point","palm","fist","palm","menu"][lessonStep];
  if(!target)return;
  const samples=cursors.filter(c=>c.landmarks&&!c.ignored);
  const visible=frame.hands?.length===1&&samples.length===1?samples:[];
  if(!visible.length)lessonHand=null;
  const rows=visible.map(c=>({...c,pose:practicePose(c)}));
  const inside=c=>{
    if(target!=="menu")return true;
    const box=lessonTarget.getBoundingClientRect(),p=c.point;
    const x=p.x*(innerWidth-1),y=p.y*(innerHeight-1);
    return x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom;
  };
  if(lessonHand!==null&&rows[0]?.pointerId!==lessonHand){lessonHold.reset();lessonHand=null}
  const reading=lessonHold.sample(frame.t,rows,target,inside);
  lessonHand=reading.owner;
  lessonBar.value=reading.remaining;
  if(reading.done){
    promptPainted=false;
    lessonAction(()=>practice(lessonStep+1));
  }
}

var lessonStep = 0;
var lessonRevision = 0;
var returningHand;
var promptPainted = false;
var waitForRelease = /* @__PURE__ */ new Set();
var lessonRoles;
var p1CuePlan = ["Open_Palm", "Pointing_Up", "Open_Palm", "Closed_Fist", "Open_Palm"];
var p1PriorGestures = new Map();
function practice(step, returnId) {
  const role = lessonRoles;
  const palm3 = role.arm === "open" && role.lift === "open";
  const fist = role.disarm === "four-curled" || role.disarm === "fist";
  const cues = [
    {
      name: palm3 ? "Palm" : "Move",
      art: palm3 ? "./ui/ivory-open.png" : "",
      text: palm3 ? "Open your hand to move or finish a line." : "Lift: " + shapeLabel(role.lift ?? "release") + "."
    },
    {
      name: role.commit === "point" ? "Point" : "Touch",
      art: role.commit === "point" ? "./ui/ivory-point.png" : "",
      text: role.commit === "point" ? "Point to touch. Open your hand to lift." : "Touch: " + shapeLabel(role.commit) + "."
    },
    {
      name: role.lease.enabled && fist ? "Fist" : "Finish",
      art: role.lease.enabled && fist ? "./ui/ivory-fist.png" : "",
      text: role.lease.enabled && role.disarm ? holdLabel(role.disarm) + (role.lease.scope === "hand" ? " to disarm this hand." : " to disarm the screen.") : "Use Stop camera to finish."
    }
  ];
  cues.splice(2, 0, { name: "Palm", art: "./ui/ivory-open.png", text: "Open your hand to lift." });
  cues.push({ name: "Palm", art: "./ui/ivory-open.png", text: "Open your hand to draw again." });
  if(cfg.inputProfile==="stock"){
    cues[0].text="Show an open palm until the bar empties.";
    cues[1].text="Extend your index finger to touch.";
    cues[2].name="Reopen";
    cues[3].text="Make a fist to turn this hand off.";
    cues[4].text="Open your hand to start again.";
    if(shellLook.dwell && guidedConfig?.menu!==false)
      cues.push({name:"Menu",text:"Hold your open hand cursor over Menu in the center.",art:"./ui/ivory-open.png"});
    lessonTarget.hidden=step!==5;
    lessonHold.reset();
    lessonBar.value=1;
  }
  if (step >= cues.length) {
    dismissLesson();
    return;
  }
  lessonStep = step;
  returningHand = returnId;
  const revision = ++lessonRevision;
  promptPainted = false;
  waitForRelease.clear();
  for (const hand of touchSession?.cursors ?? []) {
    if (attemptingPrompt(hand)) waitForRelease.add(hand.pointerId);
  }
  const cue = returnId === void 0 ? cues[step] : {
    name: "Palm",
    art: "./ui/ivory-open.png",
    text: step === 1 ? "Open your hand to lift." : "Open your hand to draw again."
  };
  const symbol = element("practice-symbol");
  symbol.replaceChildren();
  symbol.hidden = !cue.art;
  if (cue.art) {
    const image = new Image();
    image.alt = "";
    image.onerror = () => {
      if (symbol.contains(image)) symbol.hidden = true;
    };
    image.src = cue.art;
    symbol.append(image);
    void image.decode().then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (revision === lessonRevision && symbol.contains(image)) promptPainted = true;
    }))).catch(() => {
      if (symbol.contains(image)) symbol.hidden = true;
    });
  }
  element("practice-counter").textContent = "Practice \xB7 " + (step + 1) + " of " + cues.length;
  element("gesture-intro-title").textContent = cue.name;
  element("practice-hint").textContent = cue.text;
  element("gesture-next").textContent = step + 1 === cues.length ? "Draw" : "Next";
  requestAnimationFrame(placePracticeCoach);
}
function attemptingPrompt(hand) {
  if (returningHand !== void 0 || lessonStep === 0)
    return hand.early === "arm" || hand.early === "lift" || matchesRole(hand, returningHand !== void 0 && lessonStep === 1 ? "lift" : "arm");
  if (lessonStep === 1) return hand.early === "commit" || hand.state === "down" || matchesRole(hand, "commit");
  return hand.disarmHolding || hand.disarmedByGesture || matchesRole(hand, "disarm");
}
function matchesRole(hand, role) {
  const reading = hand.blend?.[role];
  return !!reading && reading.blend > 0 && reading.blend >= reading.threshold;
}
function p1ObserveCues(cursors) {
  if (!running || intro.hidden || document.hidden) return;
  const latest = new Map();
  let advance = false;
  for (const hand of cursors) {
    if (!hand.landmarks?.length || hand.ignored || hand.early || !hand.gesture?.name) continue;
    const name = hand.gesture.name, id = hand.pointerId;
    latest.set(id, name);
    if (promptPainted && p1PriorGestures.has(id) && p1PriorGestures.get(id) !== name && name === p1CuePlan[lessonStep] &&
        !document.elementFromPoint(hand.point.x * (innerWidth - 1), hand.point.y * (innerHeight - 1))?.closest("#gesture-continue")) advance = true;
  }
  p1PriorGestures = latest;
  if (advance) lessonAction(() => practice(lessonStep + 1));
}
function observePractice(cursors2) {
  if (intro.hidden || !running || document.hidden) return;
  const role = lessonRoles;
  if (!role.lease.enabled || role.arm !== "open" || role.lift !== "open" || role.commit !== "point" || role.disarm !== "four-curled" && role.disarm !== "fist") return;
  const fresh2 = cursors2.filter((c) => c.landmarks?.length && !c.ignored && (c.state !== "cancelled" || c.disarmedByGesture));
  if (returningHand !== void 0 && !fresh2.some((c) => c.pointerId === returningHand)) {
    lessonAction(() => practice(lessonStep));
    return;
  }
  for (const hand of fresh2) {
    if (!attemptingPrompt(hand)) waitForRelease.delete(hand.pointerId);
    else if (!promptPainted && lessonStep > 0) waitForRelease.add(hand.pointerId);
  }
  if (!promptPainted) return;
  if (fresh2.some((c) => document.elementFromPoint(
    c.point.x * (innerWidth - 1),
    c.point.y * (innerHeight - 1)
  )?.closest("#practice-card wa-button"))) return;
  for (const hand of fresh2) {
    if (hand.early || waitForRelease.has(hand.pointerId) || returningHand !== void 0 && returningHand !== hand.pointerId) continue;
    const palm3 = hand.armed && hand.state === "open" && !hand.disarmHolding;
    const accepted = returningHand !== void 0 ? palm3 && matchesRole(hand, lessonStep === 1 ? "lift" : "arm") : lessonStep === 0 ? palm3 && matchesRole(hand, "arm") : lessonStep === 1 ? hand.armed && hand.state === "down" && matchesRole(hand, "commit") : hand.disarmedByGesture && !hand.armed;
    if (!accepted) continue;
    const paired = lessonStep > 0 && returningHand === void 0;
    lessonAction(() => paired ? practice(lessonStep, hand.pointerId) : practice(lessonStep + 1));
    break;
  }
}
function placePracticeCoach() {
  if (intro.hidden) return;
  const coach = element("practice-card");
  const w = innerWidth, h = innerHeight, pad = 8;
  const landscape = w > h;
  const w0 = landscape ? 280 : 312;
  const center = landscape ? { left: w * .32, right: w * .68, top: h * .20, bottom: h * .80 }
    : { left: w * .18, right: w * .82, top: h * .36, bottom: h * .64 };
  const boxes = stockControlBoxes(iframe, cfg.tester).boxes;
  const area = (x, y, width, height, box) => Math.max(0, Math.min(x + width, box.right) - Math.max(x, box.left)) *
    Math.max(0, Math.min(y + height, box.bottom) - Math.max(y, box.top));
  let chosen;
  for (const candidate of [w0, w0 - 24, w0 - 48, w0 - 72]) {
    intro.style.setProperty("--coach-width", candidate + "px");
    const { width, height } = coach.getBoundingClientRect();
    const clipX = v => Math.max(pad, Math.min(w - width - pad, Math.round(v)));
    const clipY = v => Math.max(pad, Math.min(h - height - pad, Math.round(v)));
    const xs = new Set([pad, clipX(w - width - pad), clipX((w - width) / 2),
      ...boxes.flatMap(b => [clipX(b.left - width - pad), clipX(b.right + pad)])]);
    const ys = new Set([pad, clipY(h - height - pad), clipY((h - height) / 2),
      clipY(center.top - height - pad), clipY(center.bottom + pad),
      ...boxes.flatMap(b => [clipY(b.top - height - pad), clipY(b.bottom + pad)])]);
    const picture = cfg.view === "pip" && document.querySelector("#touch-picture")?.getBoundingClientRect();
    for (const x of xs) for (const y of ys) {
      const blocked = boxes.reduce((n, b) => n + area(x, y, width, height, b), 0);
      const centerArea = area(x, y, width, height, center);
      const viewArea = picture ? area(x, y, width, height, picture) : 0;
      const score = blocked * 1e4 + centerArea * 100 + viewArea + (w0 - candidate) * 20
        + (landscape ? x + y * .01 : Math.abs(x - (w - width) * .5) + y * .02);
      if (!chosen || score < chosen.score) chosen = { x, y, candidate, score };
    }
  }
  if (!chosen) return;
  intro.style.setProperty("--coach-width", chosen.candidate + "px");
  intro.style.setProperty("--coach-x", chosen.x + "px");
  intro.style.setProperty("--coach-y", chosen.y + "px");
}
window.addEventListener("resize", placePracticeCoach);
iframe.addEventListener("load", placePracticeCoach);
function showIntro(selected) {
  lessonHand=null;
  lessonBar.hidden=cfg.inputProfile!=="stock";
  lessonRoles = describeRoles(selected);
  intro.hidden = false;
  p1PriorGestures.clear();
  practice(0);
  continueGesture.focus();
  requestAnimationFrame(placePracticeCoach);
}
function closeIntro() {
  if (intro.hidden) return;
  intro.hidden = true;
  lessonRevision++;
  dwell.clear();
  for (const target of [iframe, element("dock"), element("hud"), element("sheet"), element("diagnostics")]) target.inert = false;
}
function dismissLesson() {
  if (intro.hidden) return;
  if(cfg.inputProfile==="stock"){
    needFreshPalm=(touchSession?.cursors??[]).some(c=>c.landmarks&&practicePose(c)!=="palm");
    lessonHold.reset();lessonHand=null;
  }
  closeIntro();
  render();
  const control = document.getElementById("menu") ?? fab;
  dwell.guardLessonExit(control, touchSession?.cursors ?? []);
  control.focus();
}
function lessonAction(action, audible) {
  const id = launched, revision = lessonRevision;
  queueMicrotask(() => {
    if (id !== launched || !running || intro.hidden || lessonRevision !== revision || document.hidden) return;
    action();
    if (audible) a38Play(audible);
  });
}
function a30LessonClick(event, element, action) {
  if (!a30Primary(event, element) && cfg.inputProfile !== "legacy") return;
  lessonAction(action, element.id === "gesture-stop" ? null : a30DwellTargets.has(element) ? "dwell" : "tool");
}
continueGesture.addEventListener("click", (e) => a30LessonClick(e, continueGesture, dismissLesson));
const a30Next = element("gesture-next");
a30Next.addEventListener("click", (e) => a30LessonClick(e, a30Next, () => {
  delivery.release();
  practice(lessonStep + 1);
}));
function endCamera() {
  stop2("stop");
  cameraStatus.reset();
  render();
  start.focus();
}
var practiceStop = element("gesture-stop");
practiceStop.dataset.dwell = "";
practiceStop.addEventListener("click", (e) => a30LessonClick(e, practiceStop, endCamera));
intro.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    lessonAction(dismissLesson);
  }
});
document.addEventListener("freeze", suspendForTab);
element("startup-cancel").addEventListener("click", (event) => {
  if (event.isTrusted && busy) endCamera();
});
element("camera-free").addEventListener("click", (event) => {
  if (!event.isTrusted || event.button !== 0 || running || busy || document.hidden || cfg.tester === "none" || !sheet.hidden) return;
  cameraFree = true;
  render();
  iframe.focus();
});
element("camera-free-return").addEventListener("click", (event) => {
  if (!event.isTrusted || !cameraFree) return;
  cameraFree = false;
  render();
  start.focus();
});
var firstStartAvailable = true;
var p1ModelExhausted = false;
var p1CameraFailed = false;
var cancelChoice;
async function cameras() {
  const inputs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput");
  const count = inputs.length;
  if (count && inputs.every((d) => !d.deviceId && !d.label)) return { count, items: [{ front: false }] };
  const result = [];
  for (const input of inputs) {
    const id = input.deviceId;
    if (!id.trim() || id === "default" || id === "communications" || inputs.filter((d) => d.deviceId === id).length !== 1) continue;
    const device = input;
    const direction = device.getCapabilities?.().facingMode ?? [];
    if (direction.some((mode) => mode !== "user")) continue;
    result.push({ id, front: direction.length > 0 });
  }
  return { count, items: result };
}
async function chooseCamera(attempt, rotate2 = false, forceChooser = false, firstStart = false, trustedRestart = false) {
  if (window.top !== window || !navigator.mediaDevices?.enumerateDevices) {
    throw new Error("Open in its own secure tab or use touch or a mouse.");
  }
  const { count, items } = await cameras();
  if (attempt !== launched || document.hidden) return null;
  if (!rotate2 && !items.length) throw new Error("No suitable camera available. Retry or use touch.");
  if (trustedRestart && !rotate2 && count === 1 && items.length === 1 && items[0]?.id) {
    return { ...items[0], automatic: true };
  }
  if (!rotate2 && !forceChooser && items.length === 1) {
    const only = items[0];
    if (firstStart && count === 1 && only.id) return { ...only, automatic: true };
    if (!firstStart && only.front) return only;
  }
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.id = "cameraChoice";
    dialog.setAttribute("aria-labelledby", "choiceHeading");
    dialog.setAttribute("aria-describedby", "choiceNote");
    const heading = document.createElement("h2"), note = document.createElement("p");
    heading.id = "choiceHeading";
    heading.textContent = "Choose a camera";
    note.id = "choiceNote";
    note.textContent = items[0]?.id ? "Camera off. No audio. Processing stays on this device." : "Camera off. Your browser hides camera details until permission. No audio.";
    if (rotate2) note.textContent = cfg.clip ? "Replaying a recording. Camera switching is unavailable." : !items.length ? "No other camera is available." : "Dwell or tap to switch cameras. Cancel keeps this camera on.";
    dialog.append(heading, note);
    const finish = (choice) => {
      if (cancelChoice !== cancel2) return;
      cancelChoice = void 0;
      dialog.close();
      dialog.remove();
      resolve(choice);
    };
    const cancel2 = () => finish(null);
    const button = (label, choice) => {
      const control = document.createElement("wa-button");
      control.setAttribute("type", "button");
      control.setAttribute("variant", choice ? "brand" : "neutral");
      control.textContent = label;
      if (rotate2 && running && !cfg.clip) control.dataset.dwell = "";
      if (rotate2 && choice && cfg.clip) control.setAttribute("disabled", "");
      control.addEventListener("click", (event) => {
        const trusted = event.isTrusted;
        if (!a30Primary(event, control) || control.hasAttribute("disabled")) return;
        const audible = a30DwellTargets.has(control) ? "dwell" : "tool";
        queueMicrotask(() => {
          if (!dialog.open || attempt !== launched || document.hidden) return;
          if (trusted || rotate2 && running && !cfg.clip) q1Accepted(() => finish(choice), audible);
        });
      });
      dialog.append(control);
      return control;
    };
    const back = button("Cancel", null);
    back.autofocus = true;
    items.forEach((item, index) => button(item.id ? "Use camera " + (index + 1) + (item.front ? " \xB7 Front" : "") : "Use browser-selected camera", item));
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      cancel2();
    });
    cancelChoice = cancel2;
    (rotate2 ? lab : document.body).append(dialog);
    dialog.showModal();
    requestAnimationFrame(() => {
      if (dialog.open) back.focus({ preventScroll: true });
    });
  });
}
async function rotateCamera() {
  if (busy || rotating || !running || !intro.hidden || document.hidden) return;
  const attempt = launched;
  rotating = true;
  dwell.clear();
  try {
    const selection = await chooseCamera(attempt, true);
    if (selection && !cfg.clip && attempt === launched && running && !document.hidden) {
      void launch("settings", selection);
    }
  } catch (e) {
    if (attempt === launched) {
      notice.textContent = "Camera chooser unavailable. " + message(e);
      notice.hidden = false;
    }
  } finally {
    if (attempt === launched) {
      rotating = false;
      dwell.clear();
    }
  }
}
function confirmCameraOff(attempt) {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.id = "cameraChoice";
    dialog.setAttribute("aria-labelledby", "choiceHeading");
    dialog.setAttribute("aria-describedby", "choiceNote");
    const heading = document.createElement("h2"), note = document.createElement("p");
    heading.id = "choiceHeading";
    heading.textContent = "Turn off the camera?";
    note.id = "choiceNote";
    note.textContent = "Hand control will stop. Your drawing stays here. Choose Cancel to keep using your hands.";
    dialog.append(heading, note);
    const finish = (confirmed) => {
      if (cancelChoice !== cancel2) return;
      cancelChoice = void 0;
      dialog.close();
      dialog.remove();
      resolve(confirmed);
    };
    const cancel2 = () => finish(false);
    const action = (label, confirm) => {
      const button = document.createElement("wa-button");
      button.setAttribute("type", "button");
      button.setAttribute("variant", confirm ? "brand" : "neutral");
      button.textContent = label;
      if (!cfg.clip) button.dataset.dwell = "";
      button.addEventListener("click", (event) => {
        if (!a30Primary(event, button) || cfg.clip && !event.isTrusted) return;
        const audible = a30DwellTargets.has(button) ? "dwell" : "tool";
        queueMicrotask(() => {
          if (dialog.open && running && attempt === launched && !document.hidden) q1Accepted(() => finish(confirm), audible);
        });
      });
      dialog.append(button);
      return button;
    };
    const back = action("Cancel", false);
    back.autofocus = true;
    action("Turn off camera", true);
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      cancel2();
    });
    cancelChoice = cancel2;
    lab.append(dialog);
    dialog.showModal();
    requestAnimationFrame(() => {
      if (dialog.open) back.focus({ preventScroll: true });
    });
  });
}
async function toggleCamera(trusted,direct=false,snapshot=cameraControl.read()) {
  if(rotating || !intro.hidden || document.hidden || tabAway)return;
  const attempt=launched;
  const command=cameraControl.send({type:"PRESS",trusted,direct},snapshot);
  if(!command)return;
  const grant=cameraControl.read();
  const valid=()=>attempt===launched && grant===cameraControl.read() && !document.hidden && !tabAway;
  const stop=()=>{
    stop2("camera-off");
    cameraStatus.reset();
    error="";
    render();
    if(element("panel").hidden)element("menu").focus({preventScroll:true});
  };
  if(command==="stop"){stop();return;}
  dwell.clear();
  try {
    if(command==="ask"){
      rotating=true;
      const confirmed=await confirmCameraOff(attempt);
      if(valid() && cameraControl.send({type:confirmed?"CONFIRM":"DECLINE"},grant)==="stop")stop();
      return;
    }
    if(command!=="choose")return;
    unlockAudio();
    render();
    if(tabTicket && (p1ModelExhausted||document.documentElement.dataset.p1Expired)){
      cameraControl.send({type:"FAIL"},grant);return;
    }
    const selection=tabTicket?.choice ?? (cfg.clip?{}:await chooseCamera(attempt,false,true,false,true));
    if(!valid())return;
    if(!selection){cameraControl.send({type:"DECLINE"},grant);return;}
    void launch(cfg.clip?"replay":"settings",selection,false,false,grant);
  } catch(e){
    if(valid()){
      cancelChoice?.();
      error=message(e);
      cameraControl.send({type:command==="ask"?"DECLINE":"FAIL"},grant);
    }
  } finally {
    if(attempt===launched){
      rotating=false;
      dwell.clear();
      render();
    }
  }
}

function stop2(reason) {
  if (reason !== "pagehide" && reason !== "restart" && reason !== "start-error") tabTicket = null;
  if (reason === "stop" || reason === "camera-off") tabChoice = null;
  gmClearExit();
  launched++;
  cancelChoice?.();
  rotating = resumingCamera = cameraFree = false;
  audio.stop();
  menu.close();
  clearNative();dwell.dispose();
  touchSession?.stop(reason);
  touchSession = null;
  delivery.release();
  diagnostics.last={x:0,y:0};diagnostics.frames=0;lastHand=undefined;
  for(const k of ["p3Signals","p4Pairs","p6Edges","p6Lifecycle","p3Observations","p3Injection"])delete document.documentElement.dataset[k];
  releaseCursor?.();
  releaseCursor = void 0;
  pointer?.destroy();
  pointer = null;
  video = null;
  // Close media and release ink even when the actor cannot respond.
  if(reason!=="restart"&&reason!=="start-error"){
    cameraControl.send({type:"RESET",board:reason==="camera-off"||reason==="pagehide"&&(cameraStopped||!!tabTicket)});
  }
  diagnosticsOpen = false;
  closeIntro();
}
function mousePointerOptions(view) {
  const { selected, file } = enginePresets(cfg);
  return {
    preset: selected,
    presets: file,
    replayUrl: cfg.clip || void 0,
    postMessage: !deliveryOff,
    outputDocument: eventRelay,
    container: document.body,
    view,
    scene: cfg.scene === "openxr" ? "skeleton" : cfg.scene,
    pageScene: cfg.view === "pip" && cfg.scene === "skeleton" ? "skeleton" : "none",
    looks: { lab: { scene: cfg.scene === "openxr" ? "skeleton" : cfg.scene, videoOpacity: cfg.picture / 100 } },
    look: "lab",
    bounds: cfg.pad || cfg.padsel ? pad : void 0,
    assetsBase: new URL("vendor/", base).href,
    cameraSource: (options = {}) => labCamera(options, new URL("vendor/", base), "geometry", processor(cfg.delegate), cameraStatus.observe),
    inputMode: cfg.touch ? "touch" : "mouse",
    overscan: view === "mirror" ? cfg.overscan / 100 : 0
  };
}
async function launch(trigger,choice,keepReplayTutorialClosed=false,trusted=false,source=cameraControl.read()) {
  if(document.hidden||tabAway||trigger==="replay"&&!cfg.clip)return;
  if(cameraControl.send({type:"BEGIN",trusted:trusted||trigger==="replay"&&!!cfg.clip,reconfigure:trigger==="settings"},source)!=="start"){
    cameraControl.send({type:"DECLINE"},source);
    return;
  }
  const permit=cameraControl.read();
  if(trigger !== "settings")tabTicket = null;
  const mediaJob=null;
  const heartLive=!gmStage&&trigger==="start"&&!cfg.clip&&cfg.inputProfile==="stock"&&!p1Prefs.skip_tutorial_on_device&&shellLook.easyPractice?.enabled===true;
  const firstStart = trigger === "start" && cfg.touch && !cfg.clip && firstStartAvailable;
  if (firstStart) firstStartAvailable = false;
  stop2("restart");
  if(heartLive)gmBegin(true,false,permit);
  resumingCamera = trigger === "settings";
  const launchId = launched;
  function publishCamera(){
    if(document.hidden||tabAway||launchId!==launched||cameraControl.send({type:"READY"},permit)!=="publish")
      throw new Error("Camera start interrupted.");
  }
  const readiness = setTimeout(() => {
    if (launchId !== launched || !busy) return;
    error = "Tracking stalled.";
    stop2("start-error");
    cameraControl.send({type:"FAIL"},permit);
    render();
  }, 30000);
  try {
    wired = null;
    error = sceneError = "";
    p1CameraFailed = false;
    cameraStatus.reset();
    lastFrame = lastMotion = lastVideoFrame = -Infinity;
    lastHand = false;
    lastVideoTime = -1;
    seenChord = chords.latest();
    lastDraw = 0;
    openedAt = performance.now();
    for (const key of Object.keys(counts)) delete counts[key];
    received.tester = received.settings = diagnostics.frames = bound = 0;
    touchSample = { frames: 0, stabilized: 0, joints: 0, interpreted: 0, binds: 0, wire: 0, phaser: 0 };
    sentSample = 0;
    progress.value = 1;
    lab.dataset.view = cfg.view;
    render();
    if (!cfg.clip && !window.isSecureContext) {
      const problem = "The camera needs a secure page. Open the HTTPS link and try again.";
      cameraStatus.fail(problem);
      throw new Error(problem);
    }
    let selectedCamera = null;
    if (!mediaJob && cfg.touch && !cfg.clip) {
      selectedCamera = choice ?? (trigger === "start" ? { id: "" } : await chooseCamera(launchId, false, false, firstStart));
      if (launchId !== launched) return;
      if (!selectedCamera || document.hidden) {
        endCamera();
        return;
      }
      if (selectedCamera.id) {
        const selected = selectedCamera;
        const latest = await cameras();
        const present = (!selected.automatic || latest.count === 1) && latest.items.some((item) => item.id === selected.id && item.front === selected.front);
        if (launchId !== launched) return;
        if (!present) throw new Error("Selected camera unavailable. Tap Retry.");
      }
    }
    if (cfg.touch || cfg.predictor === "rapier-desp") wired = await wireRapier();
    if (launchId !== launched) return;
    lastStep = wired?.steps() ?? 0;
    progress.value = 2;
    if (cfg.touch) {
      const predictor = PLUGINS.get("predictor", "rapier-desp");
      if (!predictor) throw new Error("The Rapier + DESP predictor is missing");
      const selected = scheme();
      const showLesson = cfg.inputProfile!=="stock" && !heartLive && (trigger === "start" || trigger === "replay" && !keepReplayTutorialClosed) &&
        !p1Prefs.skip_tutorial_on_device && (cfg.inputProfile!=="stock" || guidedConfig?.enabled===true);
      needFreshPalm=false;
      let waitingForIntro = true;
      const instance2 = await createTouchSession({
        mediaJob,
        config: mediaJob ? {...cfg,view:"mirror",picture:100} : cfg,
        scheme: selected,
        safety: bindings.safety,
        base: new URL("vendor/", base),
        send: samples=>gmStage&&gmActive?.done()?[]:gmRun?.live ? gmRun.ready&&!gmRun.target?gmRun.port.dispatchFrame(samples,true):[] : mediaJob&&!mediaJob.draw?[]:cfg.inputProfile==="stock"&&(waitingForIntro||!intro.hidden||needFreshPalm)?[]:send(samples),
        cue() {}, // Cues come from delivery receipts, not pre-delivery edges.
        allowTouch: () => !(gmStage&&gmActive?.done())&&(!gmRun?.live||gmRun.ready)&&(!mediaJob||mediaJob.draw)&&!waitingForIntro && !shell.carrying() && (cfg.inputProfile!=="stock" || intro.hidden&&!needFreshPalm),
        armed: () => {
        },
        createPredictor: (horizon = cfg.leadMs, display = false) => predictor.create({
          ...touchPredictionOptions(bindings, cfg.timing, horizon),
          ...(display && { reportLead:true, speedGate:.02 })
        }),
        fault(e) {
          if (!error) a38Play("error");
          error = message(e);
        },
        observe: cameraStatus.observe,
        observeDwellFrames:true,
        onCursors(cursors2, sourceFrame, edges) {
          if(mediaJob)return;
          if(gmRun?.live){
            // While live, targetAt restricts hits to the current exercise and coach.
            // A line already captured by the practice board owns the hand.
            dwell.update(cursors2,!running||busy||manualBusy()||gmRun.port.hasContact?.()||gmActive?.done(),()=>false,edges);
            return;
          }
          if(cfg.inputProfile==="stock"&&!intro.hidden){
            guidedObserve(cursors2,sourceFrame);
            return;
          }
          if(gmLeave){
            if(sourceFrame?.hands?.length===0){
              gmLeave=false
              element("heart-complete").textContent="Show an open palm to resume."
            }
            return
          }
          if(needFreshPalm){
            if(sourceFrame&&cursors2.some(c=>c.landmarks)&&cursors2.every(c=>!c.landmarks||practicePose(c)==="palm")){needFreshPalm=false;if(gmResume)gmClearExit()}
            return;
          }
          if (deliveryOff) {
            if (q10Probe&&sourceFrame) q10RecordFrame(sourceFrame,[],false);
            return;
          }
          if (cfg.inputProfile === "legacy") p1ObserveCues(cursors2);
          const directControls = cfg.inputProfile !== "stock" && (menu.manualOpen || !sheet.hidden && directSettings);
          const pointing = (cursor3) => (cursor3.fingertip === undefined && cursor3.gesture?.name === "Pointing_Up") || (cursor3.blend?.commit.shape ?? 0) >= 0.5;
          const blocked = !running || touchSession?.quality?.changing || directControls || manualBusy() || dock.hasAttribute("data-dragging");
          if (intro.hidden) {
            menu.hover(dwell.update(cursors2, blocked, pointing, edges));
          } else {
            if (cfg.inputProfile === "stock") dwell.update(cursors2, blocked, pointing);
            else if (cursors2.some((c) => c.state === "down" || c.early || pointing(c))) dwell.clear();
            else dwell.update(cursors2, blocked, pointing);
          }
          if (q10Probe&&sourceFrame) q10RecordFrame(sourceFrame,cursors2,true);
        }
      }, selectedCamera?.id);
      if (launchId !== launched) {
        instance2.stop();
        return;
      }
      touchSession = instance2;
      const result2 = await instance2.start();
      if (launchId !== launched) return;
      if (!result2.ok) {
        if (!cfg.clip) cameraStatus.fail(result2.message);
        if (result2.code === "model-load-failed") p1ModelExhausted = true;
        if (!cfg.clip && /permission|not.?allowed|no (suitable )?camera|camera.*(denied|not found|unavailable)/i.test(result2.message)) p1CameraFailed = true;
        throw new Error(result2.message);
      }
      p1ModelExhausted = false;
      tabChoice = !cfg.clip && selectedCamera ? {...selectedCamera} : null;
      tabTicket = null;
      publishCamera();
      progress.value = 3;
      if (showLesson) showIntro(selected);
      waitingForIntro = false;
      return;
    }
    const pipAnatomy = cfg.view === "pip" && cfg.scene === "anatomy";
    const view = cfg.view === "none" || pipAnatomy ? "onscreen" : cfg.view;
    const instance = createMousePointer(mousePointerOptions(view));
    pointer = instance;
    const cursor2 = document.querySelector("[data-posepointer-cursor]");
    if (cursor2) releaseCursor = keepCursorAbove(cursor2);
    video = document.querySelector("body > video");
    if (video && !cfg.clip && view === "onscreen") {
      video.hidden = false;
      video.className = pipAnatomy ? "camera-corner" : "camera-hidden";
    }
    instance.on("frame", (frame3) => {
      lastFrame = performance.now();
      lastHand = frame3.hasHand;
      diagnostics.frames++;
    });
    instance.on("stall", delivery.release);
    instance.on("stop", delivery.release);
    instance.on("error", (fault) => {
      const detail = `${fault.where} \xB7 ${fault.message}`;
      if (fault.where === "scene") sceneError = detail;
      else error = detail;
    });
    const result = await instance.start();
    if (launchId !== launched) return;
    if (!result.ok) {
      const problem = "message" in result && result.message || "The camera or recording could not start.";
      if (!cfg.clip) cameraStatus.fail(problem);
      throw new Error(problem);
    }
    publishCamera();
    progress.value = 3;
  } catch (e) {
    if (launchId !== launched) return;
    error = message(e);
    if(gmRun?.live)gmFinish(false);
    stop2("start-error");
    cameraControl.send({type:"FAIL"},permit);
    a38Play("error");
  } finally {
    clearTimeout(readiness);
    if (launchId === launched) {
      resumingCamera = false;
    }
    render();
  }
}
function render() {
  element("stamp").textContent = "PosePointer Whiteboard · Public beta";
  const appChanged = lab.dataset.tester !== cfg.tester;
  lab.dataset.tester = cfg.tester;
  lab.dataset.previewLayout = previewClass(cfg.tester);
  lab.dataset.view = cfg.view;
  const layout = layoutFor(cfg.tester, innerWidth, innerHeight);
  document.body.style.setProperty("--dock-x", `${layout.dockX}%`);
  document.body.style.setProperty("--dock-y", `${layout.dockY}%`);
  document.body.style.setProperty("--pip-x", `${layout.pipX}%`);
  document.body.style.setProperty("--pip-y", `${layout.pipY}%`);
  const sheetOpen = !sheet.hidden;
  if (diagnosticsOpen) {
    const counts2 = touchSession?.counters;
    const viewport2 = window.visualViewport;
    const line = `${navigator.userAgent} \xB7 ${innerWidth}\xD7${innerHeight} \xB7 visible ${Math.round(viewport2?.width ?? innerWidth)}\xD7${Math.round(viewport2?.height ?? innerHeight)} \xB7 DPR ${devicePixelRatio} \xB7 Cursor ${counts2?.phaser ?? 0} / tracking ${counts2?.frames ?? 0} frames`;
    const cursorDiagnostics = element("cursor-diagnostics");
    if (cursorDiagnostics.textContent !== line) cursorDiagnostics.textContent = line;
  }
  const board = running || cameraStopped || !!tabTicket;

  const dockHidden = !board || sheetOpen || diagnosticsOpen;
  const dockChanged = dock.hidden !== dockHidden;
  dock.hidden = dockHidden;
  if (dockHidden && dockChanged) menu.close();
  document.body.classList.toggle("welcome", !board && !cameraFree);
  document.body.classList.toggle("interactions-paused", paused);
  document.body.classList.toggle("camera-on", running);
  document.body.classList.toggle("hand-board", board);
  document.body.classList.toggle("coaching", running && !intro.hidden);
  shell.update(!dockHidden);
  element("arm-cue").hidden = !cfg.touch;
  const menuStatus = element("fab-status");
  const degradedAudio = cfg.touch && cfg.cueSounds === "on" && audio.degraded;
  const trackMessage = touchSession?.status ?? "";
  const rearmText = "Open your hand to resume";
  const message2 = degradedAudio ? "An audio clip is unavailable." : !intro.hidden ? "" : error ? "Camera controls unavailable." : trackMessage === "Replay finished" ? trackMessage : trackMessage.startsWith("Tracking stalled.") ? "Tracking stalled." : touchSession?.showRearmHint ? rearmText : "";
  const note = element("fab-note");
  const recoveryChanged = menuStatus.textContent !== message2;
  if (recoveryChanged) {
    menuStatus.textContent = message2;
    note.textContent = message2;
    note.hidden = !running || !message2;
    note.getAnimations().forEach((animation) => animation.cancel());
    if (!note.hidden && !degradedAudio && message2 !== rearmText) note.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }],
      { duration: 2600, fill: "forwards" }
    );
  }
  if (degradedAudio && running && intro.hidden) note.hidden = false;
  else if (!running || !intro.hidden) note.hidden = true;
  if (dockChanged || appChanged) refreshDock();
  if (recoveryChanged) shell.positionRecovery();
  const viewLabel = { mirror: "Full", pip: "PiP", none: "Hidden" }[cfg.view];
  mirrorToggle.dataset.view = cfg.view;
  mirrorToggle.title = `Camera view: ${viewLabel}`;
  const soundToggle = element("sound-toggle");
  soundToggle.hidden = !cfg.touch;
  soundToggle.setAttribute("aria-pressed", String(cfg.cueSounds === "on"));
  soundToggle.setAttribute("aria-label", cfg.cueSounds === "on" ? "Sound on" : "Sound muted");
  mirrorToggle.setAttribute("aria-label", `Camera view: ${{
    mirror: "Full-screen",
    pip: "Picture in picture",
    none: "Hidden"
  }[cfg.view]}`);
  element("hud").hidden = sheetOpen || board || diagnosticsOpen || cameraFree;
  element("camera-free-return").hidden = !cameraFree;
  iframe.inert = shell.carrying() || !board && !cameraFree;
  element("diagnostics").hidden = !diagnosticsOpen;
  const startError = element("start-error");
  if (document.documentElement.dataset.p1Expired && !running) error ||= "Tracking stalled.";
  const startProblem = /Camera access was denied/i.test(error) ? "Camera access was denied. Open this site\u2019s permissions beside the address, set Camera to Allow, then press Retry." : error;
  if (startError.textContent !== startProblem) startError.textContent = startProblem;
  startError.hidden = !startProblem;
  syncTabCamera(startProblem, sheetOpen || diagnosticsOpen || !element("panel").hidden);
  start.hidden = resumingCamera;
  start.toggleAttribute("disabled", busy || p1ModelExhausted || !!document.documentElement.dataset.p1Expired);
  const launchLabel = startProblem ? "Retry" : "Start camera";
  element("camera-free").hidden = busy;

  if (element("start-label").textContent !== launchLabel) element("start-label").textContent = launchLabel;
  element("startup-cancel").hidden = !busy;
  element("camera-free").toggleAttribute("disabled", busy || cfg.tester === "none");
  element("settings").toggleAttribute("disabled", busy);
  progress.hidden = !busy;
  element("startup-help").hidden = !busy || !!cfg.clip;
  const noteText = busy ? cfg.clip ? "Starting replay." : "Starting camera\u2026" : "On this device only";
  if (element("start-note").textContent !== noteText) element("start-note").textContent = noteText;
  renderCamera();
  if (cfg.touch) {
    renderTouch();
    return;
  }
  renderArmState(false, "");
  element("hand-words").textContent = "";
  element("status").hidden = false;
  element("legend").textContent = "";
  element("contacts").textContent = "";
  const now = performance.now(), framesFresh = now - lastFrame < 1e3;
  const hand = framesFresh && lastHand;
  const waiting = now - openedAt < 3500;
  if (video?.currentTime !== void 0 && video.currentTime !== lastVideoTime && video.readyState >= 2) {
    lastVideoTime = video.currentTime;
    lastVideoFrame = now;
  }
  const see = framesFresh && (!!cfg.clip || now - lastVideoFrame < 3e3);
  stages(
    "See",
    see ? "on" : error || running && !waiting ? "degraded" : "off",
    see ? cfg.clip ? "Recorded landmark frames arriving" : "Camera picture advancing and tracker frames arriving" : error || (running ? "Waiting for frames; check camera and hand tracking" : "Source is stopped or starting")
  );
  const motion = now - lastMotion < 1e3 && hand;
  stages("Stabilize", motion ? "on" : "off", motion ? "Smoothed cursor samples are arriving" : "Waiting for a tracked cursor sample");
  const stepsNow = wired?.steps() ?? 0;
  const stepped = stepsNow > lastStep;
  lastStep = stepsNow;
  stages(
    "Predict",
    stepped ? "on" : cfg.predictor === "none" || !running ? "off" : "degraded",
    stepped ? `Rapier steps rising \xB7 ${stepsNow} total` : cfg.predictor === "none" ? "Prediction is disabled" : cfg.predictor === "desp" && hand ? "DESP path receiving hand frames; Rapier is disabled" : "No rising Rapier step count"
  );
  stages("Model", "off", "OpenXR 26 joints not wired (needs a new port: core card, packet RG1 phase B)");
  const chord = chords.latest();
  const interpreted = framesFresh && (cfg.preset !== defaultPreset || chord !== null && chord !== seenChord);
  stages("Interpret", interpreted ? "on" : "off", interpreted ? cfg.preset === defaultPreset ? `Chord state \xB7 ${chord?.phase}, ${chord?.hands} source hand(s)` : "Selected interaction returns frame states" : "Waiting for the configured interaction");
  stages("Bind", bound ? "on" : "off", bound ? `${bound} press or wheel actions observed` : "Waiting for a press or scroll action");
  const sent = received.tester + received.settings;
  stages("Deliver", sent ? "on" : "off", deliveryOff ? "Delivery is off in bindings.json." : sent ? `${received.tester} tester events \xB7 ${received.settings} host control events` : "Waiting for an event to reach a page target");
  const drawn = Number(document.querySelector("[data-posepointer-drawn]")?.dataset.posepointerDrawn ?? 0);
  const cursor2 = document.querySelector("[data-posepointer-cursor] i");
  const visible = !!cursor2 && cursor2.style.visibility !== "hidden" && motion;
  const show = cfg.scene === "none" ? visible : drawn > lastDraw;
  lastDraw = drawn;
  stages(
    "Show",
    sceneError ? "degraded" : show ? "on" : "off",
    `${sceneError || (show ? cfg.scene === "none" ? "Cursor visible" : "Scene redraws advancing" : "Waiting for a cursor or scene redraw")}. Phaser is not used by this page.`
  );
  element("status").textContent = error || sceneError || (busy ? "Starting local camera or replay and tracker\u2026" : !running ? "Press Start camera, then allow access. Video stays on this device." : !framesFresh ? "Waiting for the next tracking frame." : !lastHand ? "Show one hand to the camera." : cfg.preset === defaultPreset ? "Pinch index for left, middle for right, ring for middle. Pinch index and middle together and move to scroll." : "Use the selected press mode.");
  const hint = cfg.hint;
  element("hint").hidden = !hint;
  element("hint").textContent = hint;
}
function renderCamera() {
  const camera = diagnostics.camera;
  cameraLine.hidden = !camera || !diagnosticsOpen;
  if (!camera || !diagnosticsOpen) return;
  const size = camera.width && camera.height ? `${camera.width} \xD7 ${camera.height}` : "Camera size pending";
  const warning = camera.noHands ? " \xB7 No hands seen for 5 seconds." : "";
  const problem = camera.error ? ` \xB7 ${camera.error}` : "";
  const line = `${camera.processor} \xB7 ${size} \xB7 ${camera.fps.toFixed(1)} fps \xB7 Hands ${camera.hands}${warning}${problem}`;
  if (cameraLine.textContent !== line) cameraLine.textContent = line;
}
function renderArmState(on, message2) {
  const cue = element("arm-cue");
  cue.dataset.armed = String(on);
  const status = element("arm-state"), text2 = on ? "ON" : "OFF";
  if (status.textContent !== text2) status.textContent = text2;
  element("arm-message").textContent = message2;
}
function renderTouch() {
  const current2 = touchSession?.counters;
  const modelHands = touchSession?.cursors.filter((cursor2) => cursor2.landmarks) ?? [];
  const fresh2 = !!touchSession && !touchSession.stalled && performance.now() - touchSession.lastAt < 500;
  const witnessed = (key) => fresh2 && !!current2 && current2[key] > touchSample[key];
  const totalSent = received.tester + received.settings;
  const step = wired?.steps() ?? 0;
  stages(
    "See",
    witnessed("frames") ? "on" : error || touchSession?.stalled && !cfg.clip ? "degraded" : "off",
    `${cfg.clip ? "Replay" : "Camera"} frames \xB7 ${current2?.frames ?? 0}`
  );
  stages("Stabilize", witnessed("stabilized") ? "on" : "off", `One Euro cursor samples \xB7 ${current2?.stabilized ?? 0}`);
  stages(
    "Predict",
    cfg.leadMs === 0 ? "off" : fresh2 && step > lastStep ? "on" : modelHands.length ? "degraded" : "off",
    cfg.leadMs === 0 ? "Prediction is disabled by this link" : `Rapier steps with DESP \xB7 ${step}`
  );
  stages(
    "Model",
    witnessed("joints") ? "on" : modelHands.length ? "degraded" : "off",
    `26 joints -> wireframe \xB7 ${current2?.joints ?? 0} joints adapted \xB7 Gestures and cursor use 21 landmarks`
  );
  const selected = `${cfg.scheme}:${cfg.source}:${cfg.timing}`;
  if (selected !== shownPreset) {
    binding = describeRoles(scheme());
    shownPreset = selected;
  }
  const interpretation = binding.weights.curl ? binding.curl.measure : "MediaPipe GestureRecognizer";
  const words = modelHands.filter((cursor2) => cursor2.word).map((cursor2) => `#${cursor2.seat} ${cursor2.word} \xB7 ${cursorCue(cursor2)}`).join(" / ");
  element("hand-words").textContent = words;
  stages(
    "Interpret",
    witnessed("interpreted") ? "on" : modelHands.length ? "degraded" : "off",
    `${interpretation} \xB7 ${current2?.interpreted ?? 0} hand observations${words ? " \xB7 " + words : ""}`
  );
  stages("Bind", witnessed("binds") ? "on" : "off", `Contact transitions \xB7 ${current2?.binds ?? 0}`);
  stages("Deliver", totalSent > sentSample ? "on" : "off", deliveryOff ? "Delivery is off in bindings.json." : `Page events \xB7 ${received.tester} tester, ${received.settings} controls`);
  stages(
    "Show",
    witnessed("phaser") || witnessed("wire") ? "on" : error ? "degraded" : "off",
    `Phaser cursor draws \xB7 ${current2?.phaser ?? 0} \xB7 ${cfg.scene === "openxr" ? "three.js wireframe" : cfg.scene} draws \xB7 ${current2?.wire ?? 0}`
  );
  lastStep = step;
  if (current2) touchSample = current2;
  sentSample = totalSent;
  diagnostics.frames = current2?.frames ?? 0;
  lastHand = modelHands.length > 0;
  const active = cfg.touch && (running || busy);
  const remaining = touchSession?.leaseRemaining ?? 0;
  const activeHands = modelHands.filter((cursor2) => cursor2.armed).length;
  const on = running && fresh2 && !error && activeHands > 0 && (remaining > 0 || !!touchSession?.alwaysArmed);
  const handScope = binding.lease.scope === "hand";
  const scope = handScope ? "a hand" : "the screen";
  const instructions = on ? `${shapeLabel(binding.lift ?? "open")} to lift` : binding.lease.enabled ? `${shapeLabel(binding.arm)} to arm ${scope}` : "Show a hand";
  renderArmState(on, running ? instructions : "");
  element("legend").textContent = roles.filter((role) => binding[role] && (role !== "arm" || binding.lease.enabled)).map((role) => `${shapeLabel(binding[role])} = ${role}`).join(" \xB7 ");
  element("contacts").textContent = (touchSession?.cursors ?? []).map((cursor2) => {
    const gesture = cursor2.gesture ? `${cursor2.gesture.name} ${cursor2.gesture.score.toFixed(2)}` : "\u2014";
    const contact = `#${cursor2.seat} ${cursor2.handedness ?? "hand"} \xB7 ${gesture} \xB7 ${cursor2.state}`;
    const readings = cursor2.blend;
    if (!readings) return contact;
    const scores = roles.map((role) => {
      const { shape, blend, threshold } = readings[role];
      return `${role} ${shape.toFixed(2)} \u2192 ${blend.toFixed(2)}/${threshold.toFixed(2)}`;
    });
    const curl = cursor2.curl === void 0 ? "\u2014" : `${cursor2.curl.toFixed(2)}${binding.curl.measure === "bend-world" ? "\xB0" : ""}`;
    return `${contact} \xB7 ${cursor2.word} \xB7 ${cursorCue(cursor2)}
Curl ${curl} \xB7 Shape \u2192 blend/gate \xB7 ${scores.join(" \xB7 ")}`;
  }).join("\n");
  element("status").textContent = error || (busy ? "Starting local tracker and renderers\u2026" : active ? touchSession?.status ?? "" : cfg.clip ? "Press Start replay." : "Press Start camera, then allow access. Video stays on this device.");
  element("status").hidden = !element("status").textContent;
  element("hint").hidden = true;
}
function apply2(next, trusted, reason) {
  if (busy || running && next.inputProfile !== cfg.inputProfile) return;
  // Keep a dismissed coach closed only across this same replay's early toggle.
  const keepReplayTutorialClosed = reason === "early-recognition" && running &&
    !!cfg.clip && cfg.clip === next.clip && intro.hidden;
  const { cueSounds: _oldSounds, tapOnPoint: _oldTap, view: oldView, picture: oldPicture, tester: oldTester, ...previousSettings } = cfg;
  const { cueSounds: _newSounds, tapOnPoint: _newTap, view, picture, tester, ...nextSettings } = next;
  const pictureChanged = oldView !== view || oldPicture !== picture;
  const testerChanged = oldTester !== tester;
  const resumeLive = running && !cfg.clip && !next.clip;
  const restart = JSON.stringify(previousSettings) !== JSON.stringify(nextSettings) || !cfg.touch && pictureChanged || testerChanged && !resumeLive && !cameraStopped;
  if (restart && !resumeLive) {
    stop2("settings-change");
    cameraStatus.reset();
  }
  const a38Unmuted = cfg.cueSounds !== "on" && next.cueSounds === "on";
  cfg = next;
  shellLook.cue = cfg.cueSounds === "on" ? "wood" : "silent"; // Existing settings enum; plays only Kenney originals.
  if (cfg.touch && pictureChanged && p1Opacity.includes(cfg.picture) && cfg.picture!==p1Prefs.picture) {
    p1Prefs.picture=cfg.picture;saveP1Prefs();
  }
  audio.sync();
  if (trusted) unlockAudio();
  if (a38Unmuted) audio.confirmUnmute();
  history.replaceState(null, "", linkOf(cfg));
  if (testerChanged || restart) loadTester();
  if (!restart) {
    if (pictureChanged || testerChanged) touchSession?.setPicture(view, picture, tester);
    render();
    return;
  }
  if (cfg.clip) void launch("replay", undefined, keepReplayTutorialClosed);
  else if (resumeLive) void launch("settings");
  else render();
}
settingsUI(
  lab,
  bindings,
  testers,
  () => cfg,
  apply2,
  () => cfg.adaptCurl ? touchSession?.resetCalibration : void 0,
  () => {
    if (sheet.hidden) directSettings = false;
    render();
    refreshSheet();
  },
  () => {
    diagnosticsOpen = true;
    render();
    element("close-diagnostics").focus();
  },
  () => menuPreferences,
  (value) => {
    menuPreferences = value;
    saveMenuPreferences(value);
  },
  (action, trusted) => {
    const openedDirectly = trusted || menu.manualOpen;
    menu.afterHide(() => {
      if (!running) return;
      directSettings = openedDirectly;
      action();
    });
  }
);
element("close-diagnostics").addEventListener("click", (event) => {
  if (!a30Primary(event, element("close-diagnostics"))) return;
  diagnosticsOpen = false;
  render();
  element(running ? "fab" : "settings").focus();
});
function cycleView(trusted) {
  const view = cfg.view==="mirror"?"pip":cfg.view==="pip"?"none":"mirror";
  shellLook.pip = view === "pip" ? "show" : "hide";
  apply2({ ...cfg, view }, trusted);
  refreshDock();
}
function quickAudio(trusted) {
  const cueSounds = cfg.cueSounds === "on" ? "muted" : "on";
  shellLook.cue = cueSounds === "on" ? "wood" : "silent";
  apply2({ ...cfg, cueSounds }, trusted);
}
mirrorToggle.addEventListener("click", (event) => {
  if (event.button === 0) queueMicrotask(() => cycleView(event.isTrusted));
});
element("sound-toggle").addEventListener("click", (event) => {
  if (event.button === 0) queueMicrotask(() => quickAudio(event.isTrusted));
});
start.addEventListener("click", (event) => {
  if (!event.isTrusted || event.button !== 0) return;
  if (!running) unlockAudio();
  const source=cameraControl.read();
  queueMicrotask(() => {
    if (!running) void launch(cfg.clip ? "replay" : "start",undefined,false,event.isTrusted,source);
  });
});
// A ticket only exists for an interrupted live camera in this document.
// Keep device selection in RAM. Only a fresh trusted tap can start another stream.
var tabTicket=null, tabChoice=null, tabAway=false;
function syncTabCamera(problem, covered){
  const panel=element("tab-camera"), button=element("tab-resume"), note=element("tab-status");
  panel.hidden=!tabTicket||running||document.hidden||tabAway||covered;
  if(panel.hidden)return;
  const blocked=p1ModelExhausted||!!document.documentElement.dataset.p1Expired;
  button.disabled=busy||rotating||blocked;
  const denied=/access was denied|permission|notallowed/i.test(problem);
  const label=busy?"Starting…":problem?"Retry camera":"Resume camera";
  if(button.textContent!==label)button.textContent=label;
  const text=busy?"":blocked?"Tracking unavailable. Continue with touch or a mouse.":
    denied?"Camera blocked. Allow camera access in site settings to retry.":
    problem?"Camera unavailable. You can keep drawing.":"";
  if(note.textContent!==text)note.textContent=text;
  note.hidden=!text;
}
function suspendForTab(){
  if(tabAway)return;
  tabAway=true;
  const wasFree=cameraFree;
  if(cfg.touch && !cfg.clip && running && tabChoice)tabTicket={choice:{...tabChoice}};
  stop2("pagehide");
  cameraFree=wasFree;
  if(gmRun?.live)gmFinish(false);
  needFreshPalm=false;
  render();
}
function returnToTab(){
  if(document.hidden)return;
  tabAway=false;
  render();
}
element("tab-resume").addEventListener("click",event=>{
  if(!event.isTrusted||event.button!==0||!tabTicket||running||busy||rotating||tabAway||document.hidden||
     element("tab-camera").hidden||element("tab-resume").disabled||manualBusy())return;
  unlockAudio();
  void launch("settings",tabTicket.choice,false,event.isTrusted);
});
element("tab-dismiss").addEventListener("click",event=>{
  if(!event.isTrusted||event.button!==0||!tabTicket||tabAway||document.hidden)return;
  stop2("camera-off");
  cameraStatus.reset();
  render();
  iframe.focus();
});
window.addEventListener("pagehide",event=>{
  suspendForTab();
  if(!event.persisted)delivery.attach(null);
});
window.addEventListener("pageshow",returnToTab);
document.addEventListener("resume",returnToTab);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)suspendForTab();else returnToTab();
});

if (cfg.title) iframe.title = cfg.title;
window.addEventListener("resize", () => {
  render();
  refreshDock();
});
function startInputLab(createPointer) {
  createMousePointer = createPointer;
  element("settings").removeAttribute("disabled");
  element("settings").inert = false;
  loadTester();
  render();
  setInterval(render, 350);
  document.documentElement.removeAttribute("data-p4-boot");

  document.documentElement.dataset.p1Ready = "true";
  gmShowStart();
  if (document.documentElement.dataset.p1Queued && !document.hidden) {
    delete document.documentElement.dataset.p1Queued;
    if (cfg.clip) void launch("replay");
    else void launch("start",undefined,false,true); // trusted boot click queued by host.html
  }
}


startInputLab(PosePointer.create);


// Presentation only. CSS pixels. Never feed projected points into recognition or ink.
function makeDisplayPreview({w=1280,h=720,lead=60,radial=18,fade=112,gain=1,brake=1}={}){
  if(![w,h].every(n=>Number.isSafeInteger(n)&&n>0) ||
    ![lead,radial,fade,gain,brake].every(Number.isFinite) ||
    lead<0||lead>60||radial<0||radial>18||fade<=60||fade>150||
    gain<0||gain>1||brake<0||brake>1)throw RangeError('preview settings');
  const clamp=(v,b)=>Math.min(b,Math.max(0,v));
  const valid=n=>Number.isFinite(n)&&n>=0;
  const idOK=i=>i===0||i===1;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let slots=[],clock=-1,arrival=-1;
  const reset=()=>{slots=[];clock=arrival=-1;};
  const lose=id=>{if(idOK(id)) delete slots[id];else reset();};
  function observe({id,t,x,y,confidence=1,shape='point',armed=true},received=t,ambiguous=false){
    if(!idOK(id)||!valid(t)||!valid(received)||received<t||received-t>=100||
       ![x,y,confidence].every(Number.isFinite)||confidence<=0||confidence>1||
       !['point','open'].includes(shape)||armed!==true){lose(id);return;}
    const a=slots[id];
    if(a&&(t<=a.t||received<a.received)){lose(id);return;}
    const p={x:clamp(x,w-1),y:clamp(y,h-1),t,received,shape,confidence,vx:0,vy:0,s:0,trust:0};
    slots[id]=p;
    if(!a||a.absent||ambiguous||shape!==a.shape||t-a.t<20||received-a.t>=100)return;
    const d=dist(a,p);
    if(d<=2||d>64)return;
    p.vx=(p.x-a.x)/(t-a.t);p.vy=(p.y-a.y)/(t-a.t);p.s=d/(t-a.t);
    if(!a.s)return;
    const cosine=(p.vx*a.vx+p.vy*a.vy)/(p.s*a.s);
    if(cosine<.8)return;
    const agreement=clamp((cosine-.8)*5,1)*Math.min(1,p.s/a.s);
    p.trust=Math.min(confidence,a.confidence)*gain*(1-brake+brake*agreement);
  }
  // Supply a complete stable-ID snapshot when two hands may cross.
  function frame(t,points,received=t){
    if(!valid(t)||!valid(received)||t<=clock||received<arrival||received<t||received-t>=100||
      !Array.isArray(points)||points.length>2||points.some(p=>!idOK(p?.id))||
      new Set(points.map(p=>p.id)).size!==points.length){reset();return;}
    clock=t;arrival=received;
    const a=points.find(p=>p.id===0),b=points.find(p=>p.id===1),[c,d]=slots;
    const uncertain=!!(a&&b&&c&&d&&dist(a,d)+dist(b,c)<=dist(a,c)+dist(b,d));
    for(const id of [0,1]){
      if(points.some(p=>p.id===id)||!slots[id])continue;
      if(points.some(p=>!slots[p.id]))lose(id);else {slots[id].absent=true;slots[id].stop??=received;}
    }
    for(const p of points)observe({...p,t},received,uncertain);
  }
  function sample(id,t){
    const p=idOK(id)&&slots[id];
    if(!p||!valid(t)||t<p.received||t<arrival)return null;
    const ageMs=t-p.t;
    if(ageMs>=150-1e-7)return null;
    const decay=clamp((fade-ageMs)/(fade-60),1);
    const dt=p.trust*decay*Math.min(ageMs,lead,radial/(p.s||1),(p.stop??t)-p.t);
    return {x:clamp(p.x+dt*p.vx,w-1),y:clamp(p.y+dt*p.vy,h-1),ageMs};
  }
  return {observe,frame,lose,sample,reset};
}

