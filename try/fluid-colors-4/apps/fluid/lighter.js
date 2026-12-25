/* eslint @typescript-eslint/no-unused-vars: "off" -- script.js calls what is put in place of its own functions here */
/* global pointerPrototype, updatePointerDownData, updatePointerMoveData, resizeCanvas, splat, splatStack, fluidLogo */
/* global applyInputs:writable, generateColor:writable, calcDeltaTime:writable, scaleByPixelRatio:writable, update:writable, lastUpdateTime:writable */
// The thin layer over the stock fluid app. script.js is the stock app, byte for byte; everything here goes through its own settings and
// functions: the themes, styles and levels of settings.json, the hands, the Menu's commands, the sound and the words.
(() => {
    const page = window.posePointerPage = {
        fullScreen: true, // the colors fill the screen and the shared bar floats over them; nothing is pressed down there
        actions: [],
        leave: () => '', // nothing here is work that could be lost
    };
    const asked = new URLSearchParams(location.search).get('quality'); // the name of a level holds it
    const calm = matchMedia('(prefers-reduced-motion: reduce)'); // then the paint moves for hands only
    const hint = document.getElementById('hint'), KEPT = 'posepointer.fluid.v3';
    const STARTING = ['board', 'pending', 'camera', 'tracker']; // PosePointer's own names for the steps before the app is shown
    let set, stock, theme, style, level, logo = 'none', chosen = false, audio, voice, volume, singing = false;
    const clip = (v, least, most) => Math.min(most, Math.max(least, v));

    window.fluidProblem = text => {
        clearTimeout(away);
        hint.classList.add('gone');
        const box = document.getElementById('problem');
        box.textContent = text;
        box.hidden = false;
    };

    // --- Looks: the stock settings, then the theme's, the style's and the level's changes to them ---
    const parts = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

    function apply() {
        const sizes = () => [config.SIM_RESOLUTION, config.DYE_RESOLUTION, canvas.width].join(), before = sizes(), its = set.themes[theme], [r, g, b] = parts(its.ground);
        const { change = {} } = set.levels[level], dye = Math.min(stock.DYE_RESOLUTION, change.DYE_RESOLUTION ?? Infinity); // never finer than the stock app is on this device
        Object.assign(config, stock, its.change, set.styles[style].change, change, { DYE_RESOLUTION: dye, BACK_COLOR: { r, g, b } });
        if (its.change?.BLOOM === false) config.BLOOM = false;
        if (!ext.supportLinearFiltering) Object.assign(config, { SHADING: false, BLOOM: false, SUNRAYS: false });
        document.body.style.backgroundColor = its.ground;
        hint.classList.toggle('dark', !!its.light);
        updateKeywords();
        resizeCanvas();
        if (sizes() !== before) initFramebuffers();
        document.documentElement.dataset.quality = level;
        fluidLogo.wear(logo, its);
    }

    let turn = 0;
    function themeColor(of = turn++) {
        const { colors } = set.themes[theme];
        if (!colors) return null;
        const [r, g, b] = parts(colors[of % colors.length]).map(v => (v / 255) ** 2.2 * 0.15); // as strong as the stock app's own colors
        return { r, g, b };
    }

    // --- Hands: PosePointer moves each hand over this page as a pointer. The stock app paints for a pressed mouse or a finger; a hand paints
    // as it moves. Between two readings of the camera the paint goes on along the way at the speed of this screen. ---
    const hands = new Map();
    let away, last = 0, quietSince = 0, ghost = null;

    function meet(e, now) {
        const h = { pointer: new pointerPrototype(), at: hands.size, x: e.clientX, y: e.clientY, fromX: e.clientX, fromY: e.clientY, toX: e.clientX, toY: e.clientY, told: now, span: 33, speed: 0, was: 0, flick: 0, palm: 0, colored: 0 };
        updatePointerDownData(h.pointer, e.pointerId, h.x / innerWidth * canvas.width, h.y / innerHeight * canvas.height);
        return h;
    }

    function follow(e) {
        if (e.isTrusted || e.detail) return; // a real mouse or finger is the stock app's; a detail marks a hand that is lost for a moment
        const now = performance.now(), f = set.feel;
        if (hands.size === 0) { clearTimeout(away); hint.classList.add('gone'); }
        let h = hands.get(e.pointerId);
        if (!h) { hands.set(e.pointerId, h = meet(e, now)); return; }
        const gone = Math.max(1, now - h.told), palm = Math.max(e.width, e.height);
        h.palm = palm > 1 ? palm : innerHeight * f.palm.normal;
        const speed = Math.hypot(e.clientX - h.toX, e.clientY - h.toY) / h.palm / gone * 1000; // palms a second
        h.was = h.speed;
        h.speed += (speed - h.speed) * (1 - Math.exp(-gone / f.smoothMs));
        h.flick = Math.max(h.flick, clip((h.speed - h.was) / gone * 1000 / f.fullFlick, 0, 1)); // how hard it speeds up
        h.span += (clip(gone, ...f.between) - h.span) * 0.3;
        [h.fromX, h.fromY, h.toX, h.toY, h.told] = [h.x, h.y, e.clientX, e.clientY, now];
        if (h.speed > 0.2) quietSince = now;
    }

    function part(e) {
        if (e.isTrusted || !hands.delete(e.pointerId) || hands.size) return;
        clearTimeout(away);
        away = setTimeout(() => hint.classList.remove('gone'), set.hint.backMs);
    }

    function carry(h, now, dt) {
        const k = clip((now - h.told) / h.span, 0, 1), p = h.pointer, f = set.feel;
        h.x = h.fromX + (h.toX - h.fromX) * k;
        h.y = h.fromY + (h.toY - h.fromY) * k;
        updatePointerMoveData(p, h.x / innerWidth * canvas.width, h.y / innerHeight * canvas.height);
        h.flick *= Math.exp(-dt / f.flickMs);
        if (!p.moved) return;
        if (now - h.colored > f.recolorMs) { h.colored = now; h.color = themeColor(h.at++) ?? generateColor(); }
        const alongX = p.texcoordX - p.prevTexcoordX, alongY = p.texcoordY - p.prevTexcoordY;
        const fast = clip(h.speed / f.fullSpeed, 0, 1), far = Math.hypot(alongX * canvas.width / canvas.height, alongY), dabs = clip(Math.ceil(far / f.dabGap), 1, f.mostDabs);
        // One palm of movement pushes as hard from a small far hand as from a large near one; a fast hand paints wider, a flick throws the paint.
        const push = clip(f.palm.normal * innerHeight / (h.palm || innerHeight * f.palm.normal), f.palm.least, f.palm.most) * (1 + f.flickPush * h.flick) * f.force * config.SPLAT_FORCE / dabs;
        const much = (f.faint + (f.strong - f.faint) * fast + f.flickPaint * h.flick) * (set.themes[theme].strength ?? 1) * clip(far / dabs / f.fullDab, 0.12, 1), color = { r: h.color.r * much, g: h.color.g * much, b: h.color.b * much };
        const radius = config.SPLAT_RADIUS;
        config.SPLAT_RADIUS = radius * (f.thin + (f.thick - f.thin) * fast);
        for (let i = 1; i <= dabs; i++) splat(p.prevTexcoordX + alongX * i / dabs, p.prevTexcoordY + alongY * i / dabs, p.deltaX * push, p.deltaY * push, color);
        config.SPLAT_RADIUS = radius;
    }

    // The stock app finds a moving finger by its place among the fingers, so when the first of two lifts the other one stops painting. After
    // every lift the fingers that are left take the first places again. It also never hears of a finger that the phone takes away.
    function lift(e) {
        if (e.target !== canvas) return;
        const fingers = pointers.slice(1), left = [...e.targetTouches].map(t => fingers.find(p => p.down && p.id === t.identifier)).filter(Boolean);
        const gone = fingers.filter(p => !left.includes(p));
        for (const p of gone) p.down = false;
        pointers.splice(1, fingers.length, ...left, ...gone);
    }

    // With nobody there for a while, one quiet current wanders over the picture, so it is never still.
    function wander(now, dt) {
        if (!set.ours.idle || hands.size || pointers.some(p => p.down) || calm.matches || now - quietSince < set.idle.afterMs) { ghost = null; return; }
        const a = now / set.idle.aroundMs * 2 * Math.PI, x = innerWidth * (0.5 + set.idle.reach * Math.cos(a) * Math.cos(a * 0.37)), y = innerHeight * (0.48 + set.idle.reach * Math.sin(a * 1.3));
        ghost ??= Object.assign(meet({ pointerId: -2, clientX: x, clientY: y }, now), { palm: innerHeight * set.feel.palm.normal, speed: 1.5, span: 1 });
        [ghost.fromX, ghost.fromY, ghost.toX, ghost.toY, ghost.told] = [ghost.x, ghost.y, x, y, now - 1];
        carry(ghost, now, dt);
    }

    // --- The seams: functions of the stock app that go on doing their work, with ours beside it ---
    function join() {
        const inputs = applyInputs, color = generateColor, picture = update;
        // Behind PosePointer's start card nobody sees the paint, and the tracker needs the whole device to get ready: it waits.
        update = () => { if (covered()) setTimeout(update, 200); else picture(); };
        applyInputs = () => {
            inputs();
            const now = performance.now(), dt = clip(now - last, 0, 100);
            if (pointers.some(p => p.down)) quietSince = now;
            last = now;
            for (const h of hands.values()) carry(h, now, dt);
            wander(now, dt);
        };
        generateColor = () => themeColor(Math.floor(Math.random() * 99)) ?? color();
        // The stock app counts at most a sixtieth of a second for a picture, so on a slower screen its paint moves in slow motion.
        if (set.ours.trueTime) calcDeltaTime = () => {
            const now = Date.now(), dt = Math.min((now - lastUpdateTime) / 1000, set.mostStep);
            lastUpdateTime = now;
            return dt;
        };
        scaleByPixelRatio = input => Math.floor(input * Math.min(window.devicePixelRatio || 1, config.MOST_SHARP ?? Infinity));
        for (const type of ['touchend', 'touchcancel']) window.addEventListener(type, lift);
        canvas.addEventListener('pointerdown', () => { clearTimeout(away); hint.classList.add('gone'); away = setTimeout(() => { if (!hands.size) hint.classList.remove('gone'); }, set.hint.backMs); });
        canvas.addEventListener('pointermove', follow);
        for (const type of ['pointerleave', 'pointercancel']) canvas.addEventListener(type, part);
    }

    const covered = () => {
        try { return parent !== window && (parent.document.querySelector('#start')?.checkVisibility() === true || STARTING.includes(parent.document.documentElement.dataset.startupPhase)); } catch { return false; }
    };

    function stop() {
        update = () => {}; // the stock app asks for its next picture by this name
        config.PAUSED = true;
    }

    // --- What the person chose stays on this device. A browser that keeps nothing, or a word from an older version, starts as before. ---
    function recall() {
        let kept = {};
        try { kept = JSON.parse(localStorage.getItem(KEPT)) ?? {}; } catch { /* starts as before */ }
        const known = (group, name, start) => Object.hasOwn(set[group], name) ? name : start;
        theme = known('themes', kept.theme, set.startTheme);
        style = known('styles', kept.style, set.startStyle);
        chosen = Object.hasOwn(set.levels, kept.level) || Object.hasOwn(set.levels, asked);
        level = known('levels', asked, known('levels', kept.level, 'full'));
        logo = ['sample', 'own'].includes(kept.logo) ? kept.logo : 'none';
    }
    function keep() {
        apply();
        try { localStorage.setItem(KEPT, JSON.stringify({ theme, style, logo, ...(chosen && { level }) })); } catch { /* the choice lasts until the page closes */ }
    }

    function clear() {
        gl.clearColor(0, 0, 0, 1);
        for (const target of [dye.read, dye.write, velocity.read, velocity.write]) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            gl.clear(gl.COLOR_BUFFER_BIT);
        }
    }

    // --- Sound: higher on the screen is a higher note; it fades by itself after the last move ---
    function toggleSound() {
        if (!audio) {
            audio = new AudioContext();
            voice = audio.createOscillator();
            volume = audio.createGain();
            volume.gain.value = 0;
            voice.connect(volume).connect(audio.destination);
            voice.start();
        }
        singing = !singing;
        if (singing) audio.resume(); else audio.suspend();
    }
    addEventListener('pointermove', e => {
        if (!singing || e.target !== canvas) return;
        const t = audio.currentTime, a = set.sound;
        voice.frequency.setTargetAtTime(a.hz + a.span * (1 - e.clientY / innerHeight), t, a.attack);
        volume.gain.cancelScheduledValues(t);
        volume.gain.setTargetAtTime(a.gain, t, a.attack);
        volume.gain.setTargetAtTime(0, t + a.attack, a.release);
    });

    // --- Speed: the time between this page's own pictures. When they come too slowly the paint is made lighter by one level. If that does not
    // help, something else is slow, such as reading the camera, and the level goes back: the paint is not blamed for it.
    // Only in the first seconds of painting: after that the picture changes when a person or the Optimize button changes it. ---
    const gaps = [];
    function watchPace() {
        let before = performance.now(), some = [], tried = null, rest = 0, seen = false, painted = 0;
        const look = now => {
            const gap = Math.min(now - before, set.slow.maxGapMs), names = Object.keys(set.levels);
            before = now;
            requestAnimationFrame(look);
            if (document.hidden || covered() || !seen) { seen = !document.hidden && !covered(); some = []; return; } // the first picture after a hidden time says nothing
            gaps.push(gap);
            if (gaps.length > 300) gaps.shift();
            if (chosen || !set.ours.lighter || (painted += gap) > set.slow.settleMs || now < rest) { some = []; tried = null; return; }
            some.push(gap);
            const all = some.reduce((a, b) => a + b), usual = all / some.length; // long stops count for as long as they are
            if (all < set.slow.overMs || some.length < set.slow.pictures && all < 3 * set.slow.overMs) return;
            some = [];
            if (tried && usual > tried.usual * set.slow.helps) { level = tried.level; tried = null; rest = now + set.slow.restMs; apply(); return; }
            tried = null;
            if (usual <= set.slow.ms || level === names.at(-1)) return;
            tried = { usual, level };
            level = names[names.indexOf(level) + 1];
            apply();
            rest = 0;
        };
        requestAnimationFrame(look);
    }
    page.paint = { // for the Optimize button
        get levels() { return Object.keys(set.levels); },
        get level() { return level; },
        get chosen() { return chosen ? level : null; }, // what a person or Optimize picked, or nothing while the app decides
        set(name) { // nothing: the app decides again, from the heaviest level down
            if (name !== null && !Object.hasOwn(set.levels, name)) return;
            chosen = name !== null;
            level = name ?? 'full';
            keep();
        },
        pictures: () => [...gaps],
    };

    function ready() {
        try { if (!gl || lastUpdateTime === undefined) throw new Error('not drawing'); } catch { return window.fluidProblem(set.words.noDrawing); } // the stock app stopped on its way
        stock = { ...config };
        join();
        apply();
        clear(); // the stock app's first splashes are in its own colors
        if (!calm.matches) splatStack.push(set.splashes);
        window.fluidRunning = true;
        quietSince = performance.now();
        canvas.addEventListener('webglcontextlost', e => {
            if (config.PAUSED) return;
            e.preventDefault(); // so the browser may give it back
            stop();
            window.fluidProblem(set.words.stopped);
        });
        canvas.addEventListener('webglcontextrestored', () => location.reload());
        const w = set.words;
        page.actions = [
            // Each opens a page of the shared Menu with one button for each choice, so the Menu still fits a phone.
            {
                label: w.theme,
                get swatch() { return dots(set.themes[theme]); },
                choices: Object.entries(set.themes).map(([name, its]) => ({ label: its.label, swatch: dots(its), on: () => name === theme, run() { theme = name; keep(); } })),
            },
            {
                label: w.style,
                get detail() { return set.styles[style].label; },
                choices: Object.entries(set.styles).map(([name, { label, detail }]) => ({ label, detail, on: () => name === style, run() { style = name; keep(); } })),
            },
            {
                label: w.logo,
                get detail() { return { none: w.noLogo, sample: w.sampleLogo, own: w.ownLogo }[logo]; },
                choices: [
                    { label: w.noLogo, on: () => logo === 'none', run() { logo = 'none'; keep(); } },
                    { label: w.sampleLogo, on: () => logo === 'sample', run() { logo = 'sample'; keep(); } },
                    { label: w.ownLogo, on: () => logo === 'own', run() { logo = 'own'; keep(); parent.location.assign(new URL('logo.html', location.href)); } },
                ],
            },
            { label: w.sound, on: () => singing, run: toggleSound },
            { label: w.clear, run: clear },
        ];
        watchPace();
    }
    const dots = ({ colors, swatch }) => (swatch ?? colors).slice(0, 3);

    // Leaving stops the drawing, the sound and the 3D. A page brought back from the browser's memory starts anew.
    addEventListener('pagehide', () => {
        if (window.fluidRunning) { stop(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
        singing = false;
        audio?.close();
        audio = null;
        page.actions = [];
    });
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

    function load([src, ...rest]) {
        if (!src) return ready();
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => load(rest);
        script.onerror = () => window.fluidProblem(set.words.notLoaded);
        document.body.append(script);
    }

    fetch('settings.json').then(answer => {
        if (!answer.ok) throw new Error('settings.json ' + answer.status);
        return answer.json();
    }).then(answer => {
        window.fluidSettings = set = answer;
        recall();
        document.querySelector('h1').textContent = set.words.title;
        hint.textContent = set.words.hint;
        load(['script.js', 'logo.js']);
    }).catch(error => {
        console.error('Fluid settings', error);
        window.fluidProblem('The colors did not load. Reload the page to try again.'); // the words file itself is what is missing
    });
})();
