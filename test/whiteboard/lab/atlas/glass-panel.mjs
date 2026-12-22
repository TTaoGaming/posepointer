// COPY of site/shared/telemetry/panel.mjs from the telemetry panel thread (branch after-launch/telemetry-panel). Do not edit here;
// when that branch is in, delete this file and import the shared one.
// A glass panel that shows a list of readings. It knows nothing about PosePointer: give it a view and it draws it.
//
//   const panel = createGlassPanel({ mount, title, onClose });
//   panel.update(view);   // as often as you like; only changed text is rewritten
//   panel.close();
//
// view = {
//   status:  { text, tone }                                   tone: 'good' | 'warn' | 'bad' | 'quiet'
//   tiles:   [{ label, value, unit, band, note, tone, history: [number|null] }]   large numbers
//   chips:   { label, items: [{ label, state: 'on' | 'off' | 'warn', note }] }
//   groups:  [{ title, rows: [{ label, value, unit, band, note }] }]                shown under Details
//   log:     { title, empty, items: [{ time, text }] }                             shown under Details
//   actions: [{ id, label, run(trusted) }]
//   footnote: string
//   solid:   boolean                                          drop the blur, for slow devices
// }
// `mayPress()` is asked about every press that is not a real touch, so the host can say which hand pose counts.
// `band` is an error band, drawn as "42° ±5". A missing value is shown as "–", never as 0.
//
// Rules it keeps: only its own buttons take touches, except in Details, where the sheet also scrolls.
// Buttons are at least 72px and carry data-dwell, so a hand can press them by holding.

const STYLE = `
.gp{position:fixed;z-index:11;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:14px;
  top:calc(8px + env(safe-area-inset-top,0px));left:8px;right:8px;max-height:calc(100% - 132px);
  border-radius:28px;border:1.5px solid rgba(255,255,255,.22);background:rgba(16,20,28,.78);color:#fff;
  -webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);
  box-shadow:0 18px 50px rgba(8,16,30,.35),inset 0 1px 0 rgba(255,255,255,.18);pointer-events:none;
  font:500 15px/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,system-ui,sans-serif;
  font-variant-numeric:tabular-nums;-webkit-user-select:none;user-select:none}
.gp *{box-sizing:border-box;margin:0;padding:0}
.gp [hidden]{display:none!important}
@media (min-width:900px),(orientation:landscape) and (min-width:600px){.gp{left:auto;width:min(380px,46vw);top:68px;right:12px;max-height:calc(100% - 84px)}}
@media (max-height:500px){.gp{top:8px;max-height:calc(100% - 16px);padding:10px;gap:6px}.gp .gp-foot,.gp .gp-chips .gp-label,.gp svg{display:none!important}.gp .gp-num{font-size:24px}}
.gp[data-solid]{background:#141a25;-webkit-backdrop-filter:none;backdrop-filter:none}
@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){.gp{background:#10141c;-webkit-backdrop-filter:none;backdrop-filter:none;border-color:#fff}}
.gp[data-open]{pointer-events:auto}
.gp header{display:flex;align-items:center;justify-content:space-between;gap:10px}
.gp h2{font-size:17px;font-weight:700;letter-spacing:-.01em}
.gp .gp-status{font-size:13px;font-weight:600;padding:5px 11px;border-radius:99px;background:rgba(255,255,255,.12);text-align:right}
.gp [data-tone=good]{color:#7ef0b8}.gp [data-tone=warn]{color:#ffd27a}.gp [data-tone=bad]{color:#ff9d96}
.gp .gp-scroll{display:flex;flex-direction:column;gap:10px;min-height:0;overflow:hidden;flex:0 1 auto}
.gp[data-open] .gp-scroll{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.gp .gp-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;flex:none}
.gp .gp-card{background:rgba(255,255,255,.09);border-radius:18px;padding:10px 12px;min-width:0}
.gp .gp-label{font-size:12px;font-weight:600;color:rgba(255,255,255,.76);letter-spacing:.01em}
.gp .gp-num{font-size:32px;font-weight:700;letter-spacing:-.02em;line-height:1.1;white-space:nowrap}
.gp .gp-unit{font-size:13px;font-weight:600;color:rgba(255,255,255,.76);margin-left:3px}
.gp .gp-note{font-size:12px;color:rgba(255,255,255,.76)}
.gp svg{display:block;width:100%;height:22px;margin-top:4px}
.gp polyline{fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.gp .gp-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;flex:none}
.gp .gp-chips .gp-label{width:100%}
.gp .gp-chip{font-size:13px;font-weight:600;border-radius:99px;padding:5px 11px;border:1.5px solid rgba(255,255,255,.2);color:rgba(255,255,255,.7)}
.gp .gp-chip[data-state=on]{background:#7ef0b8;border-color:#7ef0b8;color:#08251a}
.gp .gp-chip[data-state=warn]{border-color:#ffd27a;color:#ffd27a}
.gp h3{font-size:12px;font-weight:700;color:rgba(255,255,255,.76);margin:2px 0 4px}
.gp .gp-row{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-top:1px solid rgba(255,255,255,.13);flex-wrap:wrap}
.gp .gp-row span:first-child{color:rgba(255,255,255,.82)}
.gp .gp-row span:last-child{font-weight:650;text-align:right;overflow-wrap:anywhere;margin-left:auto;max-width:100%}
.gp .gp-details{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;flex:none}
.gp .gp-actions{display:flex;gap:8px;flex:none}
.gp button{flex:1;min-width:0;min-height:72px;border-radius:24px;border:1.5px solid rgba(255,255,255,.24);background:rgba(255,255,255,.13);color:#fff;
  font:650 16px/1.2 inherit;font-family:inherit;pointer-events:auto;cursor:pointer;touch-action:manipulation;transition:transform .12s,background .12s}
.gp button:active{transform:scale(.97);background:rgba(255,255,255,.26)}
.gp button:focus-visible{outline:3px solid #7ef0b8;outline-offset:2px}
.gp button[data-primary]{background:#fff;border-color:#fff;color:#0d1522}
.gp .gp-foot{font-size:12px;color:rgba(255,255,255,.7);flex:none}
@media (prefers-reduced-motion:reduce){.gp button{transition:none}}
`;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
const put = (n, text) => { text = String(text ?? ''); if (n.textContent !== text) n.textContent = text; };
const attr = (n, name, value) => {
  if (value === null || value === undefined || value === false) n.removeAttribute(name);
  else if (n.getAttribute(name) !== String(value)) n.setAttribute(name, value);
};
export const shown = (value) => value === null || value === undefined || value === '' || Number.isNaN(value) ? '–' : String(value);
const banded = (item) => shown(item.value) + (item.unit && item.value != null ? item.unit : '') + (Number.isFinite(item.band) ? ' ±' + item.band : '');

// Keeps one node per item and reuses it, so a button under a finger or a hand is never replaced.
function list(parent, items, make, fill) {
  while (parent.children.length > items.length) parent.lastChild.remove();
  items.forEach((item, i) => {
    const node = parent.children[i] ?? parent.appendChild(make(item));
    fill(node, item);
  });
}

function spark(svg, history) {
  const values = history.filter(Number.isFinite), top = Math.max(1, ...values) * 1.1;
  let points = '';
  history.forEach((v, i) => { if (Number.isFinite(v)) points += `${(i / Math.max(1, history.length - 1) * 100).toFixed(1)},${(21 - v / top * 20).toFixed(1)} `; });
  attr(svg.firstChild, 'points', points.trim());
}

export function createGlassPanel({ mount = document.body, title = 'Readings', onClose, mayPress = () => true } = {}) {
  const style = el('style', '', STYLE);
  const root = el('section', 'gp');
  root.setAttribute('aria-label', title);
  const head = el('header'), status = el('span', 'gp-status');
  head.append(el('h2', '', title), status);
  const scroll = el('div', 'gp-scroll'), tiles = el('div', 'gp-tiles'), chips = el('div', 'gp-chips'), details = el('div', 'gp-details');
  details.hidden = true;
  scroll.append(tiles, chips, details);
  const actions = el('div', 'gp-actions'), foot = el('p', 'gp-foot');
  root.append(head, scroll, actions, foot);
  mount.append(style, root);
  let view = {}, open = false, closed = false;

  const button = (id) => {
    const b = el('button');
    b.type = 'button';
    b.dataset.dwell = '';
    b.dataset.action = id;
    b.addEventListener('click', (e) => {
      if (!e.isTrusted && !mayPress()) return;
      if (id === 'details') { open = !open; draw(); }
      else if (id === 'more') { // hands cannot swipe, so this turns the page
        const end = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 2;
        scroll.scrollTop = end ? 0 : scroll.scrollTop + scroll.clientHeight * .8;
      } else if (id === 'close') { close(); onClose?.(); }
      else view.actions?.find((a) => a.id === id)?.run(e.isTrusted);
    });
    return b;
  };

  function draw() {
    if (closed) return;
    attr(root, 'data-open', open ? '' : null);
    attr(root, 'data-solid', view.solid ? '' : null);
    put(status, view.status?.text);
    attr(status, 'data-tone', view.status?.tone);
    list(tiles, view.tiles ?? [], () => {
      const card = el('div', 'gp-card'), line = el('div', 'gp-num'), num = el('span'), unit = el('span', 'gp-unit');
      line.append(num, unit);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 100 22'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
      svg.append(document.createElementNS('http://www.w3.org/2000/svg', 'polyline'));
      card.append(el('div', 'gp-label'), line, el('div', 'gp-note'), svg);
      return card;
    }, (card, t) => {
      const [label, line, note, svg] = card.children;
      put(label, t.label);
      put(line.children[0], shown(t.value));
      put(line.children[1], (t.unit ?? '') + (Number.isFinite(t.band) ? ' ±' + t.band : ''));
      put(note, t.note);
      attr(line, 'data-tone', t.tone);
      svg.style.display = t.history ? '' : 'none';
      if (t.history) spark(svg, t.history);
    });
    const c = view.chips;
    chips.hidden = !c;
    if (c) list(chips, [{ head: c.label }, ...c.items], (i) => el('span', i.head !== undefined ? 'gp-label' : 'gp-chip'), (n, i) => {
      put(n, i.head !== undefined ? i.head : i.note ? `${i.label} · ${i.note}` : i.label);
      attr(n, 'data-state', i.state);
    });
    details.hidden = !open;
    if (open) {
      const blocks = [...(view.groups ?? [])];
      if (view.log) blocks.push({ title: view.log.title, rows: view.log.items.length ? view.log.items.map((i) => ({ label: i.time, value: i.text })) : [{ label: view.log.empty, value: '' }] });
      list(details, blocks, () => { const d = el('div'); d.append(el('h3'), el('div')); return d; }, (d, block) => {
        put(d.firstChild, block.title);
        list(d.lastChild, block.rows, () => { const r = el('div', 'gp-row'); r.append(el('span'), el('span')); return r; }, (r, row) => {
          put(r.firstChild, row.label);
          put(r.lastChild, row.value === '' ? '' : banded(row) + (row.note ? ' · ' + row.note : ''));
        });
      });
    }
    const buttons = [{ id: 'details', label: open ? 'Less' : 'Details' }, ...(open ? [{ id: 'more', label: 'More ↓' }] : []), ...(view.actions ?? []).map((a, i) => ({ ...a, primary: i === 0 })), { id: 'close', label: 'Close' }];
    if (actions.dataset.ids !== buttons.map((b) => b.id).join()) {
      actions.dataset.ids = buttons.map((b) => b.id).join();
      actions.replaceChildren(...buttons.map((b) => button(b.id)));
    }
    buttons.forEach((b, i) => { put(actions.children[i], b.label); attr(actions.children[i], 'data-primary', b.primary ? '' : null); });
    put(foot, view.footnote);
    foot.hidden = !view.footnote;
  }

  function close() {
    closed = true;
    root.remove();
    style.remove();
  }
  return { element: root, update(next) { view = next; draw(); }, close };
}
