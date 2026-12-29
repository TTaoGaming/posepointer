/* global fetch */
/* The hand cursor's engine, drawing only: nothing here presses. The press point stays the palm centre the caller
   passes in (x, y). What a cursor looks like is a content pack, mirror/cursors/<name>/{pack.json, draw.js}; this
   file keeps the state each one is drawn from: appearing, on a button, filling, done, hand lost.
   Behaviour taken from Apple's pages, no artwork:
   - iPad pointer https://developer.apple.com/design/human-interface-guidelines/pointing-devices
   - Dwell Control https://support.apple.com/guide/mac-help/mchl437b47b0/mac
   - Liquid Glass https://developer.apple.com/design/human-interface-guidelines/materials
   draw(hands, now) depends only on the calls so far: the same calls give the same pictures. */
export async function loadPack(url) {
    const pack = await (await fetch(`${url}/pack.json`)).json();
    return { ...pack, draw: (await import(`${url}/draw.js`)).draw };
}

export function cursorSize(palm, viewportHeight, size) {
    return Math.round(Math.min(Math.max(palm * size.ofPalm, viewportHeight * size.minOfHeight),
        viewportHeight * size.maxOfHeight));
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;

export function createCursors(pack, doc) {
    const look = pack.colours;
    const times = pack.timingsMs;
    const NS = 'http://www.w3.org/2000/svg';
    const root = doc.createElement('div');
    root.className = 'g-cursors';
    root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000';
    doc.body.appendChild(root);
    const kept = new Map(); // hand id -> what is on screen for it
    let last = null;

    const div = (css) => {
        const el = doc.createElement('div');
        el.style.cssText = `position:absolute;box-sizing:border-box;left:0;top:0;${css}`;
        root.appendChild(el);
        return el;
    };
    const svg = () => {
        const el = doc.createElementNS(NS, 'svg');
        el.style.cssText = 'position:absolute;left:0;top:0;overflow:visible';
        root.appendChild(el);
        return el;
    };

    function make(hand) {
        const c = {
            hover: div(''), body: div(''), art: svg(), x: hand.x, y: hand.y, size: hand.size, shown: 0, held: 0, on: 0, press: 0,
            pressedAt: -1e9, was: false, rect: null, hand,
        };
        return c;
    }

    /* A circle drawn as two strokes, dark under light, so it shows on white and on black alike. */
    const ring = (x, y, r, width, colour, opacity = 1, under = 2 * pack.edgePx) => r <= 0 ? '' :
        `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${look.dark}" stroke-width="${width + under}" opacity="${opacity}"/>` +
        `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${colour}" stroke-width="${width}" opacity="${opacity}"/>`;
    const arc = (x, y, r, share, width, colour) => {
        if (share <= 0.001) return '';
        const length = 2 * Math.PI * r;
        const part = (w, stroke) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}" ` +
            `stroke-linecap="round" stroke-dasharray="${length * share} ${length}" transform="rotate(-90 ${x} ${y})"/>`;
        return part(width + pack.edgePx, look.dark) + part(width, colour);
    };
    /* The one mark every style shares: where the press really is. */
    const dot = (x, y, s, colour, opacity) =>
        `<circle cx="${x}" cy="${y}" r="${Math.max(3.5, s * 0.033)}" fill="${colour}" stroke="${look.dark}" stroke-width="1.5" opacity="${opacity}"/>`;
    function place(el, x, y, w, h, radius) {
        el.style.transform = `translate(${x - w / 2}px,${y - h / 2}px)`;
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        el.style.borderRadius = `${radius}px`;
    }

    function draw(hands, now) {
        const dt = last === null ? 16 : Math.max(0, now - last);
        last = now;
        const ease = (value, target, tau) => value + (target - value) * (1 - Math.exp(-dt / tau));
        const seen = new Set();
        for (const hand of hands) {
            seen.add(hand.id);
            let c = kept.get(hand.id);
            if (!c) kept.set(hand.id, c = make(hand));
            c.hand = hand;
            c.lost = false;
        }
        let marks = '';
        for (const [id, c] of kept) {
            const h = c.hand;
            const lost = !seen.has(id);
            /* a cancelled hold unwinds first, in full view; then the cursor goes */
            c.shown = ease(c.shown, lost && c.held < 0.05 ? 0 : 1, lost ? times.vanish : times.appear);
            if (lost && c.shown < 0.03) {
                c.hover.remove();
                c.under?.remove();
                if (c.rect?.el) c.rect.el.style.transform = '';
                c.body.remove();
                c.art.remove();
                kept.delete(id);
                continue;
            }
            if (!lost) {
                c.x = h.x;
                c.y = h.y;
                c.size = ease(c.size, h.size, 120);
            }
            const live = !lost && !h.disabled;
            if (live && h.target) c.rect = h.target;
            c.on = ease(c.on, (live && h.target) || c.held > 0.05 ? 1 : 0, times.onButton);
            /* the caller owns the hold's timing; a cancelled hold runs back instead of vanishing */
            const held = live ? h.held || 0 : 0;
            c.held = held >= c.held ? held : ease(c.held, held, times.cancel);
            if (live && h.pressed && !c.was) c.pressedAt = now;
            c.was = !!(live && h.pressed);
            c.press = ease(c.press, c.was ? 1 : 0, c.was ? 40 : 140);
            if (c.was) c.held = 1;
            const tint = kept.size > 1 ? look.hands[h.hand ?? 0] : null;
            const inner = pack.draw(c, now, { pack, tint, place, ring, arc, dot, mix, clamp01, doc });
            const opacity = c.shown * (h.disabled ? 0.45 : 1);
            c.body.style.opacity = opacity;
            c.art.style.opacity = opacity;
            c.art.innerHTML = inner;
            /* the button answers too, gently (visionOS hover); melt is its own highlight */
            if (c.rect && !c.under) {
                const b = c.rect;
                place(c.hover, b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, b.radius);
                c.hover.style.background = c.press > 0.02 ? `rgba(255,176,46,${0.3 * c.press})` : 'rgba(255,255,255,0.11)';
                c.hover.style.boxShadow = 'inset 0 0 0 2.5px rgba(255,255,255,0.92)';
                c.hover.style.opacity = c.on * c.shown;
            }
            marks += `${id}:${c.held.toFixed(2)} `;
        }
        return marks;
    }

    return { element: root, draw, remove: () => { root.remove(); kept.clear(); last = null; } };
}
