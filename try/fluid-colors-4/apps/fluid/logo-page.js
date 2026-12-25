/* global fluidBrandFile, idbKeyval */
// The page where a person gives their own logo, drawing or words. Kept in this browser's own store and sent nowhere. brand.js opens the file
// and says in plain words what is wrong with one it cannot use.
(() => {
    const $ = id => document.getElementById(id), store = idbKeyval.createStore('fluid-logo', 'logo');
    let next = null;
    // In a copy of this one app (store/pack.py) the paint is that copy's first page, two folders up.
    if (/\/apps\/fluid\/[^/]*$/.test(location.pathname)) $('back').href = '../../index.html';

    function say(text, bad = false) { $('status').textContent = text; $('status').classList.toggle('bad', bad); }
    function show(what, picture) {
        next = what;
        $('use').disabled = !what;
        $('shown').hidden = !picture;
        $('shown').replaceChildren(...picture ? [picture] : []);
    }
    function small(canvas) { // at most 1200 dots, which is as large as it is ever shown
        const k = Math.min(1, 1200 / Math.max(canvas.width, canvas.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(canvas.width * k)); c.height = Math.max(1, Math.round(canvas.height * k));
        const pen = c.getContext('2d');
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(canvas, 0, 0, c.width, c.height);
        return c;
    }
    $('words').addEventListener('input', () => {
        const words = $('words').value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 2).join('\n');
        say('');
        show(words ? { words } : null);
    });
    $('file').addEventListener('change', async e => {
        const [file] = e.target.files;
        e.target.value = '';
        if (!file) return;
        say('Opening…');
        try {
            const canvas = small(await fluidBrandFile.read(file));
            $('words').value = '';
            show({ picture: canvas.toDataURL('image/png') }, canvas);
            say('');
        } catch (error) { show(null); say(error.message, true); }
    });
    $('use').addEventListener('click', async () => {
        try { await idbKeyval.set('own', next, store); location.assign($('back').href); } catch { say('This browser does not keep things, so your logo cannot be used here.', true); }
    });
    idbKeyval.get('own', store).then(kept => { if (kept?.words && !next) $('words').value = kept.words; }).catch(() => {});
})();
