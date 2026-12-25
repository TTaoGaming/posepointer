/* global canvas, ext, gl, velocity, Program, baseVertexShader, blit, compileShader, createDoubleFBO, getResolution, fluidSettings, idbKeyval, step:writable, render:writable */
// A logo, a drawing (SVG) or words in the water. One more layer is carried along by the flow that the stock app works out, so a hand smears
// the logo as it smears the paint, and where the water is calm the layer turns back into the logo. At rest it is shown dot for dot, in its
// own colors. It is drawn over the stock app's finished picture and uses the stock app's own Program, blit and flow. Off, it costs nothing.
window.fluidLogo = (() => {
    const FLOAT = 'precision highp float; precision highp sampler2D; varying vec2 vUv;';
    let programs = null, shown = null, layer = null, box = [0, 0, 1, 1], around = [0, 0, 1, 1], ground = [0, 0, 0], source = null, kind = 'none', then = 0;
    const words = () => fluidSettings.logo;

    function make() {
        const both = `
            uniform sampler2D uLayer; // as the flow has left it
            uniform sampler2D uRest;  // as it is when nobody has touched it`;
        programs = {
            carry: new Program(baseVertexShader, compileShader(gl.FRAGMENT_SHADER, `${FLOAT}${both}
                uniform sampler2D uVelocity;
                uniform vec2 uDot;
                uniform float dt;
                uniform float real;
                uniform float uGather;
                uniform float uFade;
                uniform float uStill;
                void main () {
                    vec2 flow = texture2D(uVelocity, vUv).xy;
                    float speed = length(flow);
                    flow *= smoothstep(uStill * 0.3, uStill, speed); // the last slow drift does not blur the logo
                    vec4 was = texture2D(uLayer, vUv - dt * flow * uDot);
                    vec4 logo = texture2D(uRest, vUv);
                    float rate = mix(uFade, uGather, logo.a) / (1.0 + speed / (uStill * 4.0)); // it gathers as the water calms
                    gl_FragColor = mix(was, logo, rate * real / (1.0 + rate * real));
                }`)),
            show: new Program(baseVertexShader, compileShader(gl.FRAGMENT_SHADER, `${FLOAT}${both}
                uniform sampler2D uLogo;  // as sharp as the screen allows
                uniform sampler2D uClear; // the room around it
                uniform vec4 uBox;
                uniform vec4 uAround;
                uniform vec3 uGround;
                uniform float uVeil;
                vec4 within (sampler2D picture, vec4 box) {
                    vec2 p = (vUv - box.xy) / box.zw;
                    if (p.x < 0.0 || p.y < 0.0 || p.x > 1.0 || p.y > 1.0) return vec4(0.0);
                    return texture2D(picture, p);
                }
                void main () {
                    vec4 paint = clamp(texture2D(uLayer, vUv), 0.0, 1.0);
                    vec4 logo = within(uLogo, uBox);
                    float room = within(uClear, uAround).a;
                    vec4 off = abs(paint - (logo.a > 0.0 || room > 0.0 ? texture2D(uRest, vUv) : vec4(0.0)));
                    float whole = 1.0 - smoothstep(0.04, 0.22, max(max(off.r, off.g), max(off.b, off.a)));
                    float holds = smoothstep(0.3, 0.6, paint.a); // thinning paint lets go at its edge and does not turn to a haze
                    paint = mix(vec4(paint.rgb * holds / max(paint.a, 0.001), holds), logo, whole);
                    float veil = room * uVeil * (1.0 - paint.a);
                    gl_FragColor = vec4(min(paint.rgb, vec3(paint.a)) + uGround * veil, paint.a + veil);
                }`)),
        };
    }

    function textureOf(picture) {
        const texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
        return { texture, attach(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, texture); return id; } };
    }

    const ROOM = 0.35; // how far the clear room reaches out of the logo's box, as a share of its shorter side
    function clearRoom(logo) { // the logo's own outline, spread out and soft
        const room = Math.min(logo.width, logo.height) * ROOM, wide = logo.width + 2 * room, high = logo.height + 2 * room, k = 96 / Math.max(wide, high), small = document.createElement('canvas');
        small.width = Math.max(4, Math.round(wide * k)); small.height = Math.max(4, Math.round(high * k));
        const c = small.getContext('2d');
        for (let ring = 1; ring >= 0; ring -= 0.125) {
            c.globalAlpha = 0.16;
            for (let turn = 0; turn < 12; turn++) c.drawImage(logo, (room + ring * room * 0.8 * Math.cos(turn * Math.PI / 6)) * k, (room + ring * room * 0.8 * Math.sin(turn * Math.PI / 6)) * k, logo.width * k, logo.height * k);
        }
        return small;
    }

    function lettering(text, light) {
        const c = document.createElement('canvas'), pen = c.getContext('2d'), font = '800 220px system-ui, "Segoe UI", Roboto, sans-serif', lines = text.split('\n');
        pen.font = font;
        c.width = Math.ceil(Math.max(...lines.map(l => pen.measureText(l).width))) + 24;
        c.height = 250 * lines.length + 20;
        Object.assign(pen, { font, textAlign: 'center', textBaseline: 'middle', fillStyle: light ? '#14181f' : '#ffffff' });
        lines.forEach((l, i) => pen.fillText(l, c.width / 2, 250 * i + 135));
        return c;
    }

    function drop() {
        for (const t of [shown?.logo, shown?.rest, shown?.clear]) if (t) gl.deleteTexture(t.texture);
        if (layer) for (const f of [layer.read, layer.write]) { gl.deleteFramebuffer(f.fbo); gl.deleteTexture(f.texture); }
        shown = layer = null;
    }

    // In the middle, as large as fits in its share of the screen, and clear of PosePointer's bar along the lower edge.
    function place() {
        drop();
        if (!source) return;
        if (!programs) make();
        const { width: W, height: H } = canvas, s = words(), ratio = source.width / source.height, bar = parent === window ? 0 : s.barRoom * H / canvas.clientHeight;
        const wide = Math.round(Math.min(Math.min(0.86, s.size * (1 + 0.35 * Math.max(0, Math.log2(ratio)))) * W, s.size * 0.8 * H * ratio)), high = Math.max(1, Math.round(wide / ratio));
        const left = Math.round((W - wide) / 2), under = Math.round((H + bar - high) / 2), room = Math.min(wide, high) * ROOM;
        const on = (w, h, x = 0, y = 0, a = w, b = h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const pen = c.getContext('2d'); pen.imageSmoothingQuality = 'high'; pen.drawImage(source, x, y, a, b); return textureOf(c); };
        const size = getResolution(Math.min(s.layer, W, H)), kx = size.width / W, ky = size.height / H;
        box = [left / W, under / H, wide / W, high / H];
        around = [(left - room) / W, (under - room) / H, (wide + 2 * room) / W, (high + 2 * room) / H];
        shown = { W, H, logo: on(wide, high), rest: on(size.width, size.height, left * kx, (H - under - high) * ky, wide * kx, high * ky), clear: textureOf(clearRoom(source)) };
        layer = createDoubleFBO(size.width, size.height, ext.formatRGBA.internalFormat, ext.formatRGBA.format, ext.halfFloatTexType, ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST);
    }

    function carry(dt) {
        const u = programs.carry.uniforms, s = words(), now = performance.now(), real = Math.min(0.1, Math.max(dt, (now - then) / 1000)); // after a stop nothing jumps
        then = now;
        gl.disable(gl.BLEND);
        programs.carry.bind();
        gl.uniform1i(u.uVelocity, velocity.read.attach(0));
        gl.uniform1i(u.uLayer, layer.read.attach(1));
        gl.uniform1i(u.uRest, shown.rest.attach(2));
        gl.uniform2f(u.uDot, velocity.texelSizeX, velocity.texelSizeY);
        gl.uniform1f(u.dt, dt);
        gl.uniform1f(u.real, real);
        gl.uniform1f(u.uGather, s.gather);
        gl.uniform1f(u.uFade, s.fade);
        gl.uniform1f(u.uStill, s.still);
        blit(layer.write);
        layer.swap();
    }

    function show() {
        const u = programs.show.uniforms;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        programs.show.bind();
        gl.uniform1i(u.uLayer, layer.read.attach(0));
        gl.uniform1i(u.uRest, shown.rest.attach(1));
        gl.uniform1i(u.uLogo, shown.logo.attach(2));
        gl.uniform1i(u.uClear, shown.clear.attach(3));
        gl.uniform4f(u.uBox, ...box);
        gl.uniform4f(u.uAround, ...around);
        gl.uniform3f(u.uGround, ...ground);
        gl.uniform1f(u.uVeil, words().veil);
        blit(null);
        gl.disable(gl.BLEND);
    }

    const stockStep = step, stockRender = render;
    step = dt => { stockStep(dt); if (shown) carry(dt); };
    render = target => {
        stockRender(target);
        if (target !== null || !source) return;
        if (shown?.W !== canvas.width || shown.H !== canvas.height) place(); // the screen was turned or resized
        show();
    };

    async function own() { // {picture: a PNG in the file} or {words}, kept by logo.html on this device
        const { createStore, get } = idbKeyval;
        return get('own', createStore('fluid-logo', 'logo'));
    }

    async function wear(next, theme) {
        const mine = kind = {}; // a later choice wins
        ground = [1, 3, 5].map(i => parseInt(theme.ground.slice(i, i + 2), 16) / 255);
        let picture = null;
        if (next === 'sample') picture = lettering(words().sample, theme.light);
        if (next === 'own') {
            const kept = await own().catch(() => null); // some browsers keep nothing
            if (kept?.words) picture = lettering(kept.words, theme.light);
            else if (kept?.picture) { picture = new Image(); picture.src = kept.picture; await picture.decode().catch(() => { picture = null; }); }
        }
        if (mine !== kind) return;
        source = picture;
        place();
        document.documentElement.dataset.logo = source ? next : 'none';
    }
    return { wear, lettering };
})();
