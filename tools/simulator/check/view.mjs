import { sleep } from "./paths.mjs";
import { rawKey } from "./raw-keys.mjs";

/** Fewer elements than this are only the empty layers. */
const LEAST_DRAWN = 12;

/** What the page shows, as a check wants it. */
const SEEN = `(() => {
  const root = document.getElementById("root");
  const focus = document.activeElement;
  return {
    text: root.innerText,
    drawn: root.querySelectorAll("*").length,
    broken: [...root.querySelectorAll("img")].filter((img) => img.getAttribute("src") && img.complete && !img.naturalWidth).map((img) => img.getAttribute("src")),
    focus: root.contains(focus) ? (focus.innerText || focus.className).replace(/\\s+/g, " ").slice(0, 40) : "",
    error: document.getElementById("errors").textContent,
    address: location.search,
  };
})()`;
const READY = "document.querySelector('body[data-ready], #errors:not([hidden])') !== null";
const PICTURES = `Promise.race([
  Promise.all([...document.images].map((picture) => picture.decode().catch(() => {}))).then(() => document.fonts.ready),
  new Promise((done) => setTimeout(done, 4000)),
]).then(() => true)`;
/** Waits for a page to be there; a slow one may take several times. */
async function until(isDone, times) {
  for (let tries = 0; tries < times; tries++) {
    if (await isDone()) return;
    await sleep(100);
  }
}

/** Opens `scene=bag Down Enter`, an address and then keys, and tells what is there and what went wrong. */
export async function look(tab, page, view) {
  const [address, ...keys] = view.split(" ");
  const [, width = 1280, height = 720] = /window=(\d+)x(\d+)/.exec(address) ?? [];
  await tab.go(`${page}?${address}`, Number(width), Number(height));
  await until(() => tab.run(READY), 200);
  await tab.run(PICTURES);
  await sleep(800);
  for (const key of keys) await tab.press(key);
  let seen;
  await until(async () => (seen = await tab.run(SEEN)).drawn >= LEAST_DRAWN, 20);
  const picture = await tab.picture();
  return { ...seen, picture, problems: [...tab.problems, ...problemsOf(seen)] };
}

function problemsOf({ error, drawn, broken, text }) {
  const raw = rawKey(text);
  return [
    error.slice(0, 300),
    drawn < LEAST_DRAWN && "nothing is drawn",
    ...broken.map((picture) => `broken picture ${picture.slice(0, 80)}`),
    raw && `no text for ${raw}`,
  ].filter(Boolean);
}
