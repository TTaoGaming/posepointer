import { registerIconLibrary } from './vendor/webawesome/chunks/chunk.BC3PCNTX.js';
import { icons as systemIcons } from './vendor/webawesome/chunks/chunk.L5A4HNJK.js';
// Names are the supplied pack inventory, not any button's configured icon.
const supplied = new Set(["arrow-clockwise-fill", "dots-six-vertical-fill", "eye-slash-fill", "list-fill", "monitor-fill", "pause-fill", "picture-in-picture-fill", "play-fill", "speaker-high-fill", "speaker-slash-fill", "video-camera-fill", "video-camera-slash-fill"]);
export function isPillIcon(set, name) {
  return set === 'phosphor' ? supplied.has(name) : set === 'system' && (Object.hasOwn(systemIcons.solid, name) || Object.hasOwn(systemIcons.regular, name));
}
registerIconLibrary('phosphor', {
  resolver: name => supplied.has(name) ? new URL('./ui/phosphor-2.1.1-fill/' + name + '.svg', import.meta.url).href : ''
});
