// The makeup looks, as data. A new look is a new entry here and no new code: ./makeup.js (the photo) and ./live.js (the mirror) paint what it lists.
// Every look starts from a public picture of what people use, named in `from`: no source, no look. The pictures themselves are private reference
// and stay out of here; `shot` is their name in the project's reference list. Nothing was copied from them but the idea of the look.
// wears: the makeup at full strength. Colours are light, not screen numbers:
//   lip: its colour. lipShade: how bright beside the skin. lipMix: how much of the lip's own colour it covers. finish: a name in FINISHES.
//   nude: how far the lip's colour goes to this guest's own skin colour, so that a nude lip suits every skin.
//   blush, shadow: what the skin's own light is multiplied by (1 leaves it). blushMuch, shadowMuch, contour, glow, brows, liner: how much.
//   lid: the colour of shimmer on the lids, or null. line: the liner's own colour. wing: how long its wing is. lash: how long the lashes are.
//   smoke: 0 keeps the shadow on the lid, 1 takes it up to the brow bone and under the eye.

/** How lipstick takes the light. gloss: shine added to the lips' bright spots. flat: how much of their own shine is taken away. */
export const FINISHES = { matte: { gloss: 0, flat: 0.65 }, satin: { gloss: 0.4, flat: 0 }, gloss: { gloss: 1, flat: 0 } };
/** How the whole picture is coloured, over any look or none. */
export const TONES = { color: 'Color', classic: 'Black and white', gold: 'Gold room' };

const READ = '2027-01-02', STORE = 'https://play.google.com/store/apps/details?id=', VIRAL = 'https://www.essence.eu/en-de/make-up-tips/most-viral-make-up-looks', USED = 'https://www.newbeauty.com/view/most-popular-virtual-try-on-makeup-2020';
const seen = (shot, maker, app, id, took) => ({ shot, maker, app, link: STORE + id, date: READ, took });
const WORE = { nude: 0, lipMix: 0.85, finish: 'satin', blush: [1.06, 0.6, 0.62], blushMuch: 0.45, contour: 0.5, glow: 0.55, shadow: [0.66, 0.5, 0.44], shadowMuch: 0.65, lid: null, liner: 0.92, line: [0, 0, 0], wing: 0.4, lash: 1, smoke: 0, brows: 0.45 };
export const LOOKS = {
  redlips: {
    name: 'Red lips', wears: { ...WORE, lip: [0.5, 0.012, 0.022], lipShade: 0.17, lipMix: 0.96, finish: 'matte', blushMuch: 0.35, brows: 0.6 },
    popular: { what: 'Lipstick is the most used try-on in YouCam Makeup, 2020 and early 2021', link: USED },
    from: [seen('makeup-redlips-1', 'Perfect Corp.', 'Pretty Makeup', 'photo.photoeditor.snappycamera.prettymakeup', 'deep matte red, strong brows, quiet eyes'), seen('makeup-redlips-2', 'Beauty Hut', 'Magic Beauty Makeup Camera', 'beautyhut.magic.beauty.makeup.camera', 'blue-red shade, long lashes')],
  },
  smoky: {
    name: 'Smoky eyes', wears: { ...WORE, lip: [0.47, 0.115, 0.12], nude: 0.15, lipShade: 0.56, lipMix: 0.72, blushMuch: 0.3, contour: 0.8, shadow: [0.17, 0.13, 0.13], shadowMuch: 1.08, liner: 0.97, wing: 1.2, lash: 1.2, smoke: 1, brows: 0.6 },
    popular: { what: "YouCam's top eye look: pink and mauve smoky in 2020, gray and black smoky in early 2021", link: USED },
    from: [seen('makeup-smoky-1', 'Perfect Corp.', 'Pretty Makeup', 'photo.photoeditor.snappycamera.prettymakeup', 'dark liner round the eye, soft gray shadow, pink nude lips, bronzed cheeks')],
  },
  cateye: {
    name: 'Cat eye', wears: { ...WORE, lip: [0.5, 0.025, 0.018], lipShade: 0.21, lipMix: 0.9, blushMuch: 0.35, contour: 0.35, shadow: [0.85, 0.74, 0.68], shadowMuch: 0.5, liner: 1, wing: 2.3, lash: 1.1 },
    popular: { what: 'Number 1 of 88 looks by searches and posts, February 2025', link: VIRAL },
    from: [seen('makeup-cateye-1', 'Lyrebird Studio', 'Beauty Makeup Editor & Camera', 'com.lyrebirdstudio.beauty', 'long black wing, almost no shadow, warm red lips')],
  },
  glow: {
    name: 'Glass skin and glow', wears: { ...WORE, lip: [0.44, 0.105, 0.115], nude: 0.15, lipShade: 0.45, lipMix: 0.75, finish: 'gloss', blush: [1.1, 0.7, 0.6], blushMuch: 0.55, contour: 0.6, glow: 1.9, shadow: [0.85, 0.62, 0.48], lid: [1, 0.8, 0.6], liner: 0.7, line: [0.02, 0.01, 0.006], wing: 0.2 },
    popular: { what: 'Number 3 of 88 looks by searches and posts, February 2025', link: VIRAL },
    from: [seen('makeup-glow-1', 'Ticket to the Moon', 'Persona', 'com.tickettothemoon.persona', 'bright cheekbones, mauve nude lips'), seen('makeup-glow-2', 'Wolf Kan', 'Beauty Camera Sweet Makeup App', 'com.beautyplus.makeupfilter.sweetcamera.photo', 'sun warmth, shine on the lids')],
  },
  natural: {
    name: 'Natural makeup', wears: { ...WORE, lip: [0.5, 0.085, 0.09], nude: 0, lipShade: 0.42, lipMix: 0.72, blush: [1.1, 0.62, 0.62], contour: 0.3, glow: 0.7, shadow: [0.8, 0.64, 0.58], shadowMuch: 0.6, liner: 0.7, line: [0.02, 0.01, 0.006], wing: 0.15, lash: 0.8, brows: 0.35 },
    popular: { what: 'Number 4 of 88 looks by searches and posts, February 2025', link: VIRAL },
    from: [seen('makeup-natural-1', 'Lyrebird Studio', 'Beauty Makeup Editor & Camera', 'com.lyrebirdstudio.beauty', 'coral pink lips, open eyes, light lashes'), seen('makeup-natural-2', 'Perfect365, Inc.', 'Perfect365', 'com.arcsoft.perfect365', 'fresh cheeks, soft lips')],
  },
  gloss: {
    name: 'Glossy lips', wears: { ...WORE, lip: [0.45, 0.04, 0.085], lipShade: 0.21, lipMix: 0.9, finish: 'gloss', blush: [1.08, 0.58, 0.66], blushMuch: 0.5, liner: 0.85, lash: 1.1, wing: 0.3 },
    popular: { what: 'Number 12 of 88 looks by searches and posts, February 2025', link: VIRAL },
    from: [seen('makeup-gloss-1', 'Phdpan', 'Perfect Beauty Makeup Camera', 'pdhpan.perfect.photo.editor.beauty.makeupcam.magiccamera', 'wet shine on rose lips'), seen('makeup-gloss-2', 'Daily Aims', 'Face Beauty Makeup Camera', 'com.magicvfacemakeup.beauty.makeup.camera.selfie.photoeditor.dailyaims', 'berry pink shade')],
  },
  softglam: {
    name: 'Soft glam', wears: { ...WORE, lip: [0.44, 0.09, 0.085], nude: 0.15, lipShade: 0.36, lipMix: 0.85, contour: 0.75, glow: 0.85, shadow: [0.5, 0.33, 0.26], shadowMuch: 0.8, liner: 0.88, line: [0.01, 0.005, 0.003], wing: 0.5, lash: 1.1, brows: 0.55 },
    popular: { what: 'Number 14 of 88 looks by searches and posts, February 2025', link: VIRAL },
    from: [seen('makeup-softglam-2', 'KUCO Apps', 'Makeup Camera & Selfie Editor', 'beauty.camera.makeup.filter', 'brown eyes, rose brick lips, shaped cheeks'), seen('makeup-softglam-1', 'Perfect Mobile Corp.', 'YouCam Makeup', 'com.cyberlink.youcammakeup', 'even warmth, nude to rose lips')],
  },
};
/** Every name `style` takes: a look, or a tone alone, which is the studio finish without makeup. */
export const STYLES = [...Object.keys(TONES), ...Object.keys(LOOKS)];
/** What a name and a tone come to: { tone, wears }, or null for a name that is not there. */
export function styled(style, tone = 'color') {
  if (!TONES[tone]) return null;
  return TONES[style] ? { tone: style, wears: null } : LOOKS[style] ? { tone, wears: LOOKS[style].wears } : null;
}
/** What an owner picks for an event: the four looks in the mirror's four places, beside None. Standard is the four most popular, in order. */
export const PRESETS = {
  standard: { name: 'Standard', looks: ['redlips', 'smoky', 'cateye', 'glow'] },
  wedding: { name: 'Wedding', looks: ['softglam', 'natural', 'glow', 'redlips'] },
  party: { name: 'Party', looks: ['smoky', 'cateye', 'redlips', 'gloss'] },
};
