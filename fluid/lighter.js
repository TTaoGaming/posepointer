// Reads settings.json (the only copy of the settings), then loads the fluid. Holds the Menu commands and the sound, and turns
// to a lighter picture when this page draws too slowly. One way only, so the picture does not flicker between two looks.
(() => {
    const page = window.posePointerPage = {
        fullScreen: true, // the colors fill the screen and the shared bar floats over them; nothing is pressed down there
        actions: [],
        leave: () => '', // nothing here is work that could be lost
    };
    const quality = new URLSearchParams(location.search).get('quality'); // "full" or "light" holds one of the two
    let set, mood, light = quality === 'light', audio, voice, volume, singing = false, watching = 0;

    const hint = document.getElementById('hint');
    let moves = 0;
    addEventListener('pointermove', () => { if (++moves > 20) hint.className = 'gone'; });

    window.fluidProblem = text => {
        hint.className = 'gone';
        const box = document.getElementById('problem');
        box.textContent = text;
        box.hidden = false;
    };

    function apply() {
        const sizes = () => [config.SIM_RESOLUTION, config.DYE_RESOLUTION, config.BLOOM].join();
        const before = sizes();
        Object.assign(config, set.look, set.stroke, set.picture[light ? 'light' : 'full'], { MOOD_COLORS: set.moods[mood] });
        if (!ext.supportLinearFiltering) Object.assign(config, { SHADING: false, BLOOM: false, SUNRAYS: false });
        document.body.style.backgroundColor = config.MOOD_COLORS.ground;
        updateKeywords();
        if (sizes() !== before) initFramebuffers();
        document.documentElement.dataset.quality = light ? 'light' : 'full';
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

    function ready() {
        if (typeof update !== 'function' || !window.fluidRunning) return; // it could not draw, and has said so
        apply();
        page.actions = [
            // One button steps through the color sets, so the shared Menu still fits a phone.
            { get label() { return set.words.color + set.moods[mood].label; }, run() { const all = Object.keys(set.moods); mood = all[(all.indexOf(mood) + 1) % all.length]; apply(); } },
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
        mood = set.start;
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
