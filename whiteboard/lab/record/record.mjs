// @ts-check
// The person's own range-of-motion file. Nothing is kept by the tool: the user exports it, opens it next time to add
// to it, and saves a new copy. Rows are only ever added. A therapist's or a clinic's reading is a row of its own that
// points at the camera row, so the camera value is never overwritten.
// Angles are bend in degrees: 0 = straight, positive = toward the palm, negative = bent back (rom.mjs's convention).

export const FORMAT = 'posepointer-hand-rom', VERSION = 1;
export const COLUMNS = ['id', 'kind', 'of', 'time', 'side', 'finger', 'joint', 'movement', 'motion', 'bend_deg', 'by', 'method',
  'tries', 'trust', 'phone', 'camera', 'palm_share', 'hand_view', 'app_version', 'sample'];
// tries: the held tries behind a camera value. trust: 'rough' when one front camera cannot carry that joint and movement.
// palm_share: palm length as a share of the picture height, to see whether the hand was as close as last time.
const KINDS = ['camera', 'therapist', 'clinic'], NUMBERS = ['bend_deg', 'palm_share'];
const ONE_OF = {side: ['Left', 'Right'], finger: ['thumb', 'index', 'middle', 'ring', 'little'], joint: ['mcp', 'pip', 'dip', 'ip'],
  movement: ['flexion', 'extension'], motion: ['active', 'passive']};

/** @typedef {Record<string, string|number|boolean|null>} Row */

/** Returns a clean copy, or throws saying what is wrong. @param {any} raw @param {number} n @returns {Row} */
function row(raw, n) {
  const bad = (/** @type {string} */ why) => { throw new Error(`row ${n}: ${why}`); };
  if (!raw || typeof raw !== 'object') bad('not a row');
  /** @type {Row} */ const out = {};
  for (const k of COLUMNS) {
    const v = raw[k] ?? null;
    if (v !== null && (NUMBERS.includes(k) ? !Number.isFinite(v) : k === 'sample' ? typeof v !== 'boolean' : typeof v !== 'string')) bad(`${k} is damaged`);
    out[k] = v;
  }
  if (!out.id) bad('no id');
  if (!KINDS.includes(String(out.kind))) bad('unknown kind');
  if (!out.time || Number.isNaN(Date.parse(String(out.time)))) bad('no time');
  for (const [k, ok] of Object.entries(ONE_OF)) if (!ok.includes(String(out[k]))) bad(`${k} is not one of ${ok.join(', ')}`);
  if (out.bend_deg === null || Math.abs(Number(out.bend_deg)) > 180) bad('angle out of range');
  if (out.kind !== 'camera' && !out.of) bad('does not say which camera row it belongs to');
  return out;
}

/** @param {string} text the file the user opened @returns {Row[]} */
export function open(text) {
  let file;
  try { file = JSON.parse(text); } catch { throw new Error('This file is damaged or is not a hand record.'); }
  if (file?.format !== FORMAT || !Array.isArray(file.rows)) throw new Error('This file is damaged or is not a hand record.');
  if (file.version !== VERSION) throw new Error(`This file is version ${file.version}; this app reads version ${VERSION}.`);
  return append([], file.rows);
}

/** Old rows stay exactly as they were. The same row twice is skipped; the same id with other values is refused.
 * @param {Row[]} old @param {any[]} added @returns {Row[]} */
export function append(old, added) {
  const out = old.slice(), seen = new Map(old.map(r => [r.id, JSON.stringify(r)]));
  added.forEach((raw, i) => {
    const r = row(raw, out.length + 1 + i), was = seen.get(r.id), now = JSON.stringify(r);
    if (was === now) return;
    if (was) throw new Error(`Two different rows share the id ${r.id}. Nothing was added.`);
    seen.set(r.id, now);
    out.push(r);
  });
  const camera = new Set(out.filter(r => r.kind === 'camera').map(r => r.id));
  for (const r of out) if (r.kind !== 'camera' && !camera.has(r.of)) throw new Error(`Row ${r.id} points at a camera row that is not in the file.`);
  return out;
}

/** @param {Row[]} rows */
export const toJSON = rows => JSON.stringify({format: FORMAT, version: VERSION, rows}, null, 1);

/** One spreadsheet cell. @param {Row[string]} v */
export function csvCell(v) {
  let s = v === null ? '' : String(v);
  // a spreadsheet would run text that starts like a formula
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}
/** @param {Row[]} rows */
export const toCSV = rows => [COLUMNS.join(','), ...rows.map(r => COLUMNS.map(k => csvCell(r[k])).join(','))].join('\r\n') + '\r\n';
