// Reads settings.json (the only copy of the settings), then loads the fluid. Holds the Menu commands and the sound, and turns
// to a lighter picture when this page draws too slowly. One way only, so the picture does not flicker between two looks.
(() => {
    const page = window.posePointerPage = {
        fullScreen: true, // the colors fill the screen and the shared bar floats over them; nothing is pressed down there
        actions: [],
        leave: () => '', // nothing here is work that could be lost
    };
    const quality = new URLSearchParams(location.search).get('quality'); // "full" or "light" holds one of the two
    let set, mood, style, light = quality === 'light', audio, voice, volume, singing = false, watching = 0;

    const hint = document.getElementById('hint');
    let moves = 0, away;
    addEventListener('pointermove', () => { if (++moves > 20) hint.className = 'gone'; });

    // With every hand gone for a while the words come back; the next move takes them away again.
    function awaitHand() {
        clearTimeout(away);
        if (!rings.size && document.getElementById('problem').hidden) away = setTimeout(() => { hint.className = ''; }, set.hint.backMs);
    }

    window.fluidProblem = text => {
        clearTimeout(away);
        hint.className = 'gone';
        const box = document.getElementById('problem');
        box.textContent = text;
        box.hidden = false;
    };

    // A ring at each pointer's place, in the color it paints. The mood's ring colors are light enough that the ring or its
    // dark edge stands out against anything behind.
    const rings = new Map();
    let layer;

    function colorRing(id, ring) {
        const pointer = pointers.find(p => p.id === id);
        if (!pointer) return;
        const { r, g } = pointer.color, color = config.MOOD_COLORS.rings[r ? 0 : g ? 1 : 2];
        ring.style.setProperty('--color', color);
        ring.style.setProperty('--halo', color + '73'); // the soft glow is the same color, under half as strong
    }

    function moveRing(e) {
        clearTimeout(away);
        let ring = rings.get(e.pointerId);
        if (!ring?.isConnected) {
            if (layer.childElementCount >= 16) layer.firstChild.remove(); // fading ones do not pile up
            ring = layer.appendChild(document.createElement('i'));
            rings.set(e.pointerId, ring);
        }
        ring.style.translate = `${e.clientX}px ${e.clientY}px`;
        colorRing(e.pointerId, ring);
    }

    function fadeRing(e) {
        const ring = rings.get(e.pointerId);
        if (!ring) return;
        rings.delete(e.pointerId);
        awaitHand();
        ring.animate({ opacity: [1, 0] }, { duration: set.ring.fadeMs, fill: 'forwards' }).onfinish = () => ring.remove();
    }

    // Called after script.js has its own listeners, so the pointer and its color are known here.
    function showRings() {
        layer = document.createElement('div');
        layer.id = 'rings';
        layer.setAttribute('aria-hidden', 'true');
        layer.hidden = window.parent !== window; // inside PosePointer the hand's own cursor is the only one
        for (const [name, value] of Object.entries({ size: set.ring.size, band: set.ring.band, edge: set.ring.edge, line: set.ring.line, 'edge-color': set.ring.edgeColor, glow: set.ring.glow }))
            layer.style.setProperty('--' + name, value);
        canvas.after(layer);
        for (const type of ['pointerdown', 'pointermove']) canvas.addEventListener(type, moveRing);
        for (const type of ['pointerleave', 'pointercancel']) canvas.addEventListener(type, fadeRing);
    }

    function apply() {
        const sizes = () => [config.SIM_RESOLUTION, config.DYE_RESOLUTION, config.BLOOM].join();
        const before = sizes();
        Object.assign(config, set.look, set.stroke, { PALM: set.palm }, set.styles[style].change, set.picture[light ? 'light' : 'full'], { MOOD_COLORS: set.moods[mood] });
        if (!ext.supportLinearFiltering) Object.assign(config, { SHADING: false, BLOOM: false, SUNRAYS: false });
        document.body.style.backgroundColor = config.MOOD_COLORS.ground;
        updateKeywords();
        rings.forEach((ring, id) => colorRing(id, ring));
        if (sizes() !== before) initFramebuffers();
        document.documentElement.dataset.quality = light ? 'light' : 'full';
    }

    // The person's two choices stay on this device. A browser that keeps nothing, or a word from an older version, starts as before.
    const KEPT = 'posepointer.fluid.v1';
    function recall() {
        let kept = {};
        try { kept = JSON.parse(localStorage.getItem(KEPT)) ?? {}; } catch { /* starts as before */ }
        style = Object.hasOwn(set.styles, kept.style) ? kept.style : set.startStyle;
        mood = Object.hasOwn(set.moods, kept.mood) ? kept.mood : set.start;
    }
    function keep() {
        apply();
        try { localStorage.setItem(KEPT, JSON.stringify({ style, mood })); } catch { /* the choice lasts until the page closes */ }
    }

    function clear() {
        gl.clearColor(0, 0, 0, 1);
        for (const target of [dye.read, dye.write, velocity.read, velocity.write]) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            gl.clear(gl.COLOR_BUFFER_BIT);
        }
    }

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

    // Higher on the screen is a higher note; it fades by itself after the last move.
    addEventListener('pointermove', e => {
        if (!singing || e.target !== canvas) return;
        const t = audio.currentTime, a = set.sound;
        voice.frequency.setTargetAtTime(a.hz + a.span * (1 - e.clientY / innerHeight), t, a.attack);
        volume.gain.cancelScheduledValues(t);
        volume.gain.setTargetAtTime(a.gain, t, a.attack);
        volume.gain.setTargetAtTime(0, t + a.attack, a.release);
    });

    // The time between this page's own pictures, nothing else.
    function watchPace() {
        const gaps = [];
        let last = 0;
        const look = now => {
            const gap = now - last;
            last = now;
            if (gap <= set.slow.maxGapMs) gaps.push(gap);
            if (gaps.length > set.slow.pictures) gaps.shift();
            if (gaps.length === set.slow.pictures && [...gaps].sort((a, b) => a - b)[gaps.length >> 1] > set.slow.ms) {
                light = true;
                apply();
            } else watching = requestAnimationFrame(look);
        };
        watching = requestAnimationFrame(look);
    }

    const dots = ({ first, second, accent }) => [first, second, accent];

    function ready() {
        if (typeof update !== 'function' || !window.fluidRunning) return; // it could not draw, and has said so
        apply();
        showRings();
        page.actions = [
            // Each opens a page of the shared Menu with one button for each choice, so the Menu still fits a phone.
            {
                label: set.words.style,
                get detail() { return set.styles[style].label; },
                choices: Object.entries(set.styles).map(([name, { label, detail }]) => ({ label, detail, on: () => name === style, run() { style = name; keep(); } })),
            },
            {
                label: set.words.colors,
                get swatch() { return dots(set.moods[mood]); },
                choices: Object.entries(set.moods).map(([name, its]) => ({ label: its.label, swatch: dots(its), on: () => name === mood, run() { mood = name; keep(); } })),
            },
            { label: set.words.sound, on: () => singing, run: toggleSound },
            { label: set.words.clear, run: clear },
        ];
        if (!quality) watchPace();
    }

    // Leaving stops the drawing, the sound and the 3D. A page brought back from the browser's memory starts anew.
    addEventListener('pagehide', () => {
        cancelAnimationFrame(watching);
        window.fluidStop?.();
        singing = false;
        audio?.close();
        audio = null;
        page.actions = [];
    });
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

    fetch('settings.json').then(answer => {
        if (!answer.ok) throw new Error('settings.json ' + answer.status);
        return answer.json();
    }).then(given => {
        window.fluidSettings = set = given;
        recall();
        document.querySelector('h1').textContent = set.words.title;
        hint.textContent = set.words.hint;
        const script = document.createElement('script');
        script.src = 'script.js';
        script.onload = ready;
        script.onerror = () => window.fluidProblem(set.words.notLoaded);
        document.body.append(script);
    }).catch(error => {
        console.error('Fluid settings', error);
        window.fluidProblem('The colors did not load. Reload the page to try again.'); // the words file itself is what is missing
    });
})();
