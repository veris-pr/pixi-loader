import { createPixiLoader, loaders } from "./index";
import type { PixiLoaderTheme, PixiLoaderInstance, PixiLoaderType } from "./types";
import { paintLandscape } from "./landscape";

const icons: Record<string, string> = {
  reset: "M3 11a9 9 0 1 1 3 8M3 4v7h7",
  replay: "M21 10a9 9 0 1 0-2 8M21 3v7h-7",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  close: "M6 6l12 12M6 18 18 6",
  send: "M12 20V4M5 11l7-7 7 7",
  pause: "M8 5v14M16 5v14",
  play: "M6 4l13 8-13 8Z",
  stop: "M8 8h8v8H8Z",
  code: "m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  speed: "M3 18a10 10 0 1 1 18 0M12 15l5-6M3 13h2m14 0h2M12 4v2M5 7l2 2",
  palette:
    "M12 2a10 10 0 1 0 0 20q3 0 2-3l-1-2q-1-2 2-2h3c6 0 4-13-6-13ZM7 10h.5M11 6h.5M16 8h.5M6 14h.5",
};
for (const el of document.querySelectorAll<HTMLElement>("[data-icon]")) {
  const name = el.dataset.icon!;
  el.innerHTML =
    '<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="' +
    (name === "palette" ? 2 : 1.8) +
    '" fill="' +
    (name === "stop" ? "currentColor" : "none") +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    icons[name] +
    '"/></svg>';
}
const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const scene = get<HTMLCanvasElement>("landscape");
paintLandscape(scene);
window.addEventListener("resize", () => paintLandscape(scene));
const ids = Object.keys(loaders) as PixiLoaderType[];
const theme = get<HTMLSelectElement>("theme");
const speed = get<HTMLSelectElement>("speed");
const library = get<HTMLDialogElement>("library");
const snippet = get<HTMLDialogElement>("snippet");
const form = get<HTMLFormElement>("form");
const input = get<HTMLInputElement>("message");
const log = get("log");
const status = get("status");
const canvas = get<HTMLCanvasElement>("player");
const params = new URLSearchParams(location.search);
let selected = Math.max(
  0,
  ids.findIndex((id) => id === params.get("game")),
);
let active: PixiLoaderInstance | undefined;
let timer: number | undefined;
let pending: string | undefined;
let resumeFocus = false;
const cards = new Map<Element, PixiLoaderInstance>();
const visibleCards = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const loader = cards.get(entry.target);
      if (entry.isIntersecting) loader?.start();
      else loader?.stop();
    }
  },
  { root: library },
);
const pause = get<HTMLButtonElement>("pause");
function setPaused(paused: boolean) {
  pause.title = paused ? "Resume animation" : "Pause animation";
  pause.setAttribute("aria-label", pause.title);
  pause.setAttribute("aria-pressed", String(paused));
  if (paused) active?.stop();
  else active?.start();
}
pause.onclick = () => setPaused(pause.getAttribute("aria-pressed") !== "true");

function options(type = ids[selected]) {
  return {
    type,
    respectReducedMotion: false,
    theme: theme.value as PixiLoaderTheme,
    speed: Number(speed.value),
    label: loaders[type].title + " loading animation",
  };
}

function append(text: string, bot: boolean, ago = 0) {
  const row = document.createElement("div");
  row.className = "entry" + (bot ? " bot" : "");
  const author = document.createElement("span");
  const name = document.createElement("b");
  name.textContent = bot ? "Pip" : "You";
  author.append(
    name,
    new Date(Date.now() - ago * 60000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );
  const message = document.createElement("p");
  message.textContent = text;
  row.append(author, message);
  log.append(row);
  log.scrollTop = log.scrollHeight;
}

const hint = get("hint");

function finish(cancelled = false) {
  clearTimeout(timer);
  timer = undefined;
  active?.destroy();
  active = undefined;
  get("working").hidden = true;
  form.hidden = false;
  if (pending && !cancelled) append(pending, true);
  pending = undefined;
  status.textContent = "Online";
  hint.textContent = "Simulated chat · Send a message or replay a loader";
  status.classList.remove("busy");
  if (
    resumeFocus &&
    !library.open &&
    !snippet.open &&
    (document.activeElement === document.body || document.activeElement === get("stop"))
  )
    input.focus({ preventScroll: true });
  resumeFocus = false;
}

function play(seconds = 10) {
  active?.destroy();
  const { title } = loaders[ids[selected]];
  get("working").hidden = false;
  form.hidden = true;
  get("gameName").textContent = title;
  get("count").textContent = String(selected + 1).padStart(2, "0") + " / " + ids.length;
  get("speedText").textContent = speed.value + "×";
  get("themeText").textContent = theme.selectedOptions[0].text;
  status.textContent = "Thinking…";
  hint.textContent = "Simulated chat · Switch games while Pip thinks";
  status.classList.add("busy");
  active = createPixiLoader(canvas, options());
  setPaused(false);
  // Changing the animation must not postpone an in-flight reply.
  if (!pending || timer === undefined) {
    clearTimeout(timer);
    timer = window.setTimeout(() => finish(), seconds * 1000);
  }
}

function reset() {
  clearTimeout(timer);
  timer = undefined;
  resumeFocus = false;
  log.replaceChildren();
  append("Hi, I’m Pip! What’s the plan today?", true, 2);
  append("I want to go stargazing tonight ✨", false, 2);
  append("How far would you like to travel?", true, 1);
  append("An hour or so. Somewhere scenic!", false);
  pending =
    "Try a hilltop away from city lights. Bring a blanket and give your eyes 20 minutes to adjust to the dark.";
  play(15);
}

function reply(text: string) {
  if (/star|moon|night|sky/i.test(text))
    return "Try looking for the North Star. The two stars at the far edge of the Big Dipper’s bowl point toward it.";
  if (/game|loader|play/i.test(text))
    return (
      "You just tried " +
      loaders[ids[selected]].title +
      "! Open the game picker below to try another loader."
    );
  if (/hello|hey|^hi\b/i.test(text))
    return "Hi! I’m Pip, a local demo bot. Try asking me about stargazing or the loaders.";
  return "Message received! This is a local demo. Your message stayed in this browser. Try another game below.";
}

form.onsubmit = (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text || active) return;
  append(text, false);
  pending = reply(text);
  input.value = "";
  resumeFocus = true;
  play(7);
};

function choose(index: number) {
  selected = (index + ids.length) % ids.length;
  const url = new URL(location.href);
  url.searchParams.set("game", ids[selected]);
  history.replaceState(null, "", url);
  play();
}
get("prev").onclick = () => choose(selected - 1);
get("next").onclick = () => choose(selected + 1);
get("replay").onclick = () => play();
get("reset").onclick = reset;
get("stop").onclick = () => {
  resumeFocus = true;
  finish(true);
};
speed.onchange = theme.onchange = () => play();

for (const button of document.querySelectorAll<HTMLElement>("[data-close]")) {
  button.onclick = () => button.closest("dialog")?.close();
}
get("games").onclick = () => {
  library.showModal();
  const choices = get("choices");
  choices.replaceChildren();
  for (const [i, id] of ids.entries()) {
    const button = document.createElement("button");
    const preview = document.createElement("canvas");
    preview.setAttribute("aria-hidden", "true");
    button.append(preview, loaders[id].title);
    button.setAttribute("aria-pressed", String(i === selected));
    button.onclick = () => {
      library.close();
      choose(i);
    };
    choices.append(button);
    const card = createPixiLoader(preview, options(id));
    cards.set(preview, card);
    visibleCards.observe(preview);
  }
  choices.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
};
library.onclose = () => {
  visibleCards.disconnect();
  cards.forEach((card) => card.destroy());
  cards.clear();
};

get("code").onclick = () => {
  get("source").textContent = `<canvas id="wait" width="600" height="120"></canvas>
<input id="composer" hidden placeholder="Message…">
<script type="module">
  import { createPixiLoader } from "pixi-loader";

  const canvas = document.querySelector("#wait");
  const loader = createPixiLoader(canvas, {
    type: "${ids[selected]}",
    theme: "${theme.value}",
    speed: ${speed.value},
    respectReducedMotion: false,
  });
  loader.start();

  // Replace the demo timeout with your agent’s
  // completion or cancellation callback.
  setTimeout(() => {
    loader.destroy();
    canvas.hidden = true;
    document.querySelector("#composer").hidden = false;
  }, 7000);
</script>`;
  get("copy").textContent = "Copy code";
  snippet.showModal();
};
get("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(get("source").textContent ?? "");
    get("copy").textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(get("source"));
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    get("copy").textContent = "Selected — copy manually";
  }
};
reset();
