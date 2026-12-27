#!/usr/bin/env node
// Pictures of the screens in the preview beside the game's own of the same moment.
//
//   shots.mjs <state[:Key,Key,...]>...     (640@205 instead of a key clicks there, in points of the page, and
//   ~640@205 taps with a finger)
//
// Opens on each recorded state the screens the game had open (or those of OPEN=<screen,...>, the last with the input),
// presses the keys, leaves out what CUT=<left,top,right,bottom> covers, and writes
// build/preview/orion/<state>.png, and build/preview/pairs/<state>.png with today's on the left, the preview's in the
// middle and what differs on the right. Needs Chrome and ffmpeg. MODE=dom lets the browser draw it instead of Orion.
// PAD=<letters|shapes|positions> writes the buttons of a pad in the hints in place of the keys. TEXTS=<language> takes the
// texts of another language, which content.py gathers. STILL=<times> waits for the picture to be the same that many times,
// for a loaded computer that is slow to read the pictures. SCALE=<times> is the interface's size in the options.
// FIT=monitor takes the menus' size on a large screen of a computer; without it the design fills the window.
// SKIN=<skin> is the one that the game has saved.
// SIZES=1 only says how large each open screen is, in dp, and which texts are not whole in the window, without a picture;
// it needs MODE=dom.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT = `${ROOT}build/preview/`;
const PORT = process.env.PORT ?? "4519";
const MODE = process.env.MODE ?? "wasm";
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "1280x720").split("x").map(Number);
/** The window the game draws its UI for: below 4:3 it widens until the window is a square. */
const DESIGN = { width: 960, height: 720, narrowest: 1280 };
const UNIT = unitOf(WIDTH, HEIGHT) * Number(process.env.SCALE ?? 1);
const LIMIT_MS = 900_000;
const START_MS = 60_000;
const SETTLE_MS = 60_000;
const SAME_MS = 500;
/** A picture shorter than this has nothing on it yet. */
const EMPTY = (WIDTH * HEIGHT) / 140;
const STILL = Number(process.env.STILL ?? 1);
const KEY_MS = 350;
const ANSWER_MS = 40_000;

const states = process.argv.slice(2);
const OPEN = process.env.OPEN ? `&open=${process.env.OPEN}` : "";
const CUT = process.env.CUT ? `&cut=${process.env.CUT}` : "";
const PAD = process.env.PAD ? `&pad=${process.env.PAD}` : "";
const SKIN = process.env.SKIN ? `&skin=${process.env.SKIN}` : "";
const TEXTS = process.env.TEXTS ? `&language=${process.env.TEXTS}` : "";
/** What the page says when a loaded computer was too slow to hand it the app. */
const UNLOADED = "Failed to fetch dynamically imported module";
const TRIES = 3;
const children = [];
let unloaded = false;

/** The host's rule (Fit.cpp): half steps, so that a large screen leaves room around the menus. */
function monitorUnit(height) {
  return Math.max(Math.floor(height / 480) / 2, 1);
}

function unitOf(width, height) {
  const widest = DESIGN.width / DESIGN.height;
  const shape = width / height;
  if (shape >= widest) {
    const whole = height / DESIGN.height;
    return process.env.FIT === "monitor" ? Math.min(whole, monitorUnit(height)) : whole;
  }
  const narrow = Math.min(1, (widest - shape) / (widest - 1));
  return width / (DESIGN.width + (DESIGN.narrowest - DESIGN.width) * narrow);
}

function start(command, args, cwd = ROOT) {
  const child = spawn(command, args, { cwd, stdio: "ignore", timeout: LIMIT_MS });
  children.push(child);
  return child;
}

async function until(check, what) {
  const end = Date.now() + START_MS;
  while (Date.now() < end) {
    const found = await check().catch(() => undefined);
    if (found) return found;
    await sleep(100);
  }
  throw new Error(`${what} did not start`);
}

async function browser() {
  const profile = `${OUT}chrome`;
  rmSync(profile, { recursive: true, force: true });
  start("google-chrome", [
    "--headless=new",
    "--no-first-run",
    "--mute-audio",
    "--disk-cache-dir=/dev/null",
    "--hide-scrollbars",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
    "--remote-debugging-port=0",
    `--window-size=${WIDTH},${HEIGHT}`,
    `--user-data-dir=${profile}`,
    "about:blank",
  ]);
  const page = await until(async () => {
    const [port] = readFileSync(`${profile}/DevToolsActivePort`, "utf8").split("\n");
    const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    return pages.find(({ type }) => type === "page");
  }, "Chrome");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((open) => socket.addEventListener("open", open));
  const waiting = new Map();
  let last = 0;
  socket.addEventListener("message", ({ data }) => {
    const { id, result, method, params } = JSON.parse(data);
    waiting.get(id)?.(result);
    const said = params?.args?.map((arg) => String(arg.value ?? arg.description).slice(0, 300));
    unloaded ||= said?.some((text) => text.includes(UNLOADED)) ?? false;
    if (method === "Runtime.consoleAPICalled" && params.type !== "debug") {
      console.log(`  ${params.type}:`, ...said);
    }
    if (method === "Runtime.exceptionThrown") {
      console.log("  exception:", params.exceptionDetails.exception?.description?.slice(0, 600));
    }
  });
  const call = (method, params = {}) =>
    new Promise((resolve) => {
      setTimeout(resolve, ANSWER_MS);
      waiting.set(++last, resolve);
      socket.send(JSON.stringify({ id: last, method, params }));
    });
  await call("Runtime.enable");
  await call("Emulation.setDeviceMetricsOverride", {
    width: Math.round(WIDTH / UNIT),
    height: Math.round(HEIGHT / UNIT),
    deviceScaleFactor: UNIT,
    mobile: false,
  });
  return call;
}

const CODES = {
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  Enter: 13,
  Escape: 27,
  Tab: 9,
};

async function press(call, key) {
  const code = CODES[key] ?? key.toUpperCase().charCodeAt(0);
  const event = {
    key,
    code: key.length > 1 ? key : `Key${key.toUpperCase()}`,
    windowsVirtualKeyCode: code,
  };
  await call("Input.dispatchKeyEvent", { type: "keyDown", ...event });
  await call("Input.dispatchKeyEvent", { type: "keyUp", ...event });
  await sleep(KEY_MS);
}

async function click(call, at) {
  const [x, y] = at.split("@").map(Number);
  const event = { x, y, button: "left", clickCount: 1 };
  await call("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await call("Input.dispatchMouseEvent", { type: "mousePressed", ...event });
  await call("Input.dispatchMouseEvent", { type: "mouseReleased", ...event });
  await sleep(KEY_MS);
}

async function tap(call, at) {
  const [x, y] = at.slice(1).split("@").map(Number);
  await call("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await call("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(KEY_MS);
}

/** The way a step of a state's name is played. */
function player(step) {
  if (step.startsWith("~")) return tap;
  return step.includes("@") ? click : press;
}

/** Empty while the page is being replaced. */
const picture = async (call) =>
  (await call("Page.captureScreenshot", { format: "png" }))?.data ?? "";

/** The picture once it stands still. */
async function settled(call) {
  const end = Date.now() + SETTLE_MS;
  let shown = await picture(call);
  let same = 0;
  while (Date.now() < end && same < STILL) {
    await sleep(SAME_MS);
    const next = await picture(call);
    same = next === shown && next.length > EMPTY ? same + 1 : 0;
    shown = next;
  }
  return shown;
}

/** Runs in the page. The texts of each layer: the box around all of them, and those that are not whole in the window. */
function sizesInPage() {
  const inks = (layer) =>
    [...layer.querySelectorAll("*")].filter(
      (element) =>
        [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim()) &&
        element.checkVisibility({ opacityProperty: true }),
    );
  const boxed = (element) => {
    for (let up = element; up && !up.matches(".layer"); up = up.parentElement) {
      if (up.matches(".panel, .online-panel, [class*=panel]")) return up;
    }
    return element;
  };
  return [...document.querySelectorAll(".layer")].flatMap((layer) => {
    const texts = inks(layer);
    if (texts.length === 0) return [];
    const boxes = [...new Set(texts.map(boxed))].map((element) => element.getBoundingClientRect());
    const side = (pick, of) => Math.round(pick(...boxes.map(of)));
    const [left, top] = [side(Math.min, (box) => box.left), side(Math.min, (box) => box.top)];
    const [right, bottom] = [
      side(Math.max, (box) => box.right),
      side(Math.max, (box) => box.bottom),
    ];
    const cut = texts.filter((element) => {
      const box = element.getBoundingClientRect();
      return (
        box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1
      );
    });
    const names = cut.slice(0, 4).map((element) => element.textContent.trim().slice(0, 24));
    const size = `${right - left}x${bottom - top} at ${left},${top} of ${innerWidth}x${innerHeight}`;
    return [cut.length ? `${size}, ${cut.length} cut: ${names.join(" | ")}` : size];
  });
}

/** The sizes once they are the same three times. */
async function saySizes(call) {
  const end = Date.now() + SETTLE_MS;
  let shown = "";
  let same = 0;
  while (Date.now() < end && same < 3) {
    await sleep(SAME_MS);
    const expression = `(${sizesInPage})().join("\\n")`;
    const answer = await call("Runtime.evaluate", { expression, returnByValue: true });
    const next = answer?.result?.value ?? "";
    same = next !== "" && next === shown ? same + 1 : 0;
    shown = next;
  }
  for (const line of (shown || "nothing to read").split("\n")) console.log("  size:", line);
}

function pair(state) {
  const today = `${OUT}today/${state}.png`;
  if (!existsSync(today)) return;
  const size = `scale=${WIDTH}:${HEIGHT}`;
  const filter =
    `[0]${size},format=rgb24,split[a][a2];[1]${size},format=rgb24,split[b][b2];` +
    `[a2][b2]blend=all_mode=difference,lutrgb=r=val*3:g=val*3:b=val*3[d];[a][b][d]hstack=3`;
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    today,
    "-i",
    `${OUT}orion/${state}.png`,
    "-filter_complex",
    filter,
    `${OUT}pairs/${state}.png`,
  ]);
}

/** Once the page has a screen, or said that it could not get the app. */
async function drawn(call) {
  const end = Date.now() + START_MS;
  const expression = "document.querySelector('.layer') !== null";
  while (Date.now() < end && !unloaded) {
    await sleep(SAME_MS);
    const answer = await call("Runtime.evaluate", { expression, returnByValue: true });
    if (answer?.result?.value) return;
  }
}

/** Shows a state and waits for its picture to stand still. */
async function open(call, state) {
  const url = `http://localhost:${PORT}/?mode=${MODE}&state=${state}${OPEN}${CUT}${PAD}${SKIN}${TEXTS}`;
  for (let tries = 0; tries < TRIES; tries += 1) {
    unloaded = false;
    await call("Page.navigate", { url });
    const shown = await (process.env.SIZES ? drawn(call) : settled(call));
    const empty = shown !== undefined && shown.length <= EMPTY;
    if (!unloaded && !empty) return;
  }
}

async function main() {
  for (const folder of ["orion", "pairs"]) mkdirSync(OUT + folder, { recursive: true });
  const vite = [
    "node_modules/vite/bin/vite.js",
    "--configLoader",
    "native",
    "--port",
    PORT,
    "--strictPort",
  ];
  start("node", vite, `${ROOT}app`);
  await until(async () => (await fetch(`http://localhost:${PORT}/`)).ok, "Vite");
  const call = await browser();
  // A window in the background hands no keys to its page.
  await call("Emulation.setFocusEmulationEnabled", { enabled: true });
  for (const entry of states) {
    const [state, keys = ""] = entry.split(":");
    console.log(state);
    await open(call, state);
    if (process.env.SIZES) {
      await saySizes(call);
      continue;
    }
    for (const key of keys.split(",").filter(Boolean)) {
      await player(key)(call, key);
    }
    writeFileSync(`${OUT}orion/${state}.png`, Buffer.from(await settled(call), "base64"));
    pair(state);
  }
}

process.on("SIGTERM", () => process.exit(1));
process.on("exit", () => children.forEach((child) => child.kill()));
await main();
process.exit();
