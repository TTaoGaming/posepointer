/* The iPad way. Away from a button: a soft circle on the palm. On one: the circle pours into it and the button
   itself fills, under its own words, so nothing is written twice and nothing covers the words. */
export function draw(c, now, { pack, tint, place, dot, mix, clamp01, doc }) {
    const { light, dark, lit } = pack.colours;
    const since = now - c.pressedAt;
    const pop = since >= 0 && since < pack.timingsMs.pop ? Math.sin(Math.PI * since / pack.timingsMs.pop) : 0;
    const s = c.size * (0.72 + 0.28 * c.shown);
    const rect = c.rect;
    const m = rect ? c.on : 0;
    const x = rect ? mix(c.x, rect.x + rect.w / 2, m) : c.x;
    const y = rect ? mix(c.y, rect.y + rect.h / 2, m) : c.y;
    place(c.body, x, y, rect ? mix(s, rect.w, m) : s, rect ? mix(s, rect.h, m) : s, rect ? mix(s / 2, rect.radius, m) : s / 2);
    c.body.style.border = `${pack.rimPx}px solid ${tint || light}`;
    c.body.style.boxShadow = `0 0 0 ${pack.edgePx}px ${dark}, inset 0 0 0 2px ${dark}, 0 10px 28px rgba(0,0,0,0.35)`;
    c.body.style.background = `rgba(255,255,255,${0.24 * (1 - m)})`;
    c.body.style.backdropFilter = m < 0.5 ? 'brightness(1.08)' : 'none';
    /* the travelling circle hands over to the button's own highlight as it arrives */
    /* it thins out as it grows, so that its rim never crosses the button's words */
    c.body.style.opacity = c.shown * clamp01(1 - 3 * m); // gone before the button's own light is up: never both
    c.body.style.visibility = m >= 0.5 ? 'hidden' : 'visible';

    if (rect?.el) {
        if (c.under?.parentNode !== rect.el) {
            c.under?.remove();
            c.under = doc.createElement('div');
            c.under.style.cssText = 'position:absolute;inset:-1.5px;border-radius:inherit;z-index:-1;pointer-events:none';
            rect.el.prepend(c.under); // first, not last: the booth sizes the words by being the last child
        }
        const fill = c.press > 0.02 ? 1 : c.held;
        const level = `${(fill * 100).toFixed(1)}%`;
        const wash = fill > 0
            ? `linear-gradient(to top, rgba(${lit},${mix(0.78, 0.94, c.press)}) ${level}, rgba(${lit},0) ${level}), ` : '';
        c.under.style.background = `${wash}rgba(255,255,255,0.10)`;
        c.under.style.boxShadow = `inset 0 0 0 ${pack.rimPx}px ${light}, 0 0 0 ${pack.edgePx}px ${dark}`;
        c.under.style.opacity = clamp01((m - 0.34) / 0.4) * c.shown;
        rect.el.style.transform = `scale(${1 + m * (0.04 * c.held + 0.03 * c.press + 0.05 * pop)})`;
    }
    /* where the palm really is, only while the circle is away from a button */
    return m < 0.5 ? dot(c.x, c.y, s, tint || light, 0.95 * (1 - 2 * m)) : '';
}
