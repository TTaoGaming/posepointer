// plug/src/auto.ts
var asked = new URL(import.meta.url).searchParams;
var given = {};
for (const [name, value] of asked) given[name] = name === "hands" ? Number(value) : value;
var WORDS = {
  off: "Hand control",
  starting: "Starting the camera\u2026",
  looking: "Show your open hand",
  hand: "Point to touch",
  touching: "Touching",
  paused: "Paused: show your open hand"
};
var STYLE = `:host{all:initial}button{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483646;
min-height:44px;padding:10px 16px;border:2px solid #fff;border-radius:22px;background:#0b1620;color:#fff;font:600 15px/1.2 system-ui,sans-serif;cursor:pointer;max-width:min(320px,80vw)}
button:focus-visible{outline:3px solid #8af1bd;outline-offset:2px}button[aria-pressed="true"]{background:#0f5132}`;
function add() {
  const host = document.createElement("posepointer-button"), root = host.attachShadow({ mode: "open" });
  const button = Object.assign(document.createElement("button"), { type: "button", textContent: WORDS.off });
  button.setAttribute("aria-pressed", "false");
  root.append(Object.assign(document.createElement("style"), { textContent: STYLE }), button);
  document.documentElement.append(host);
  let hand = null, loading = false;
  const show = (words) => {
    button.textContent = words;
    button.setAttribute("aria-pressed", String(!!hand && hand.state !== "off"));
  };
  const trouble = (words) => {
    show(words);
    console.warn("[PosePointer]", words);
  };
  async function load() {
    const { posePointer } = await import("./index.js"), made = posePointer({ settings: given });
    made.on("state", (state) => show(WORDS[state]));
    made.on("trouble", trouble);
    return made;
  }
  async function press() {
    if (loading) return;
    if (hand && hand.state !== "off") {
      await hand.stop();
      return;
    }
    if (!hand) {
      loading = true;
      show(WORDS.starting);
      try {
        hand = await load();
      } catch (error) {
        trouble(error instanceof Error ? error.message : "Hand control could not be loaded.");
        return;
      } finally {
        loading = false;
      }
    }
    await hand.start().catch(() => void 0);
  }
  button.addEventListener("click", () => {
    void press();
  });
}
if (document.body) add();
else addEventListener("DOMContentLoaded", add, { once: true });
