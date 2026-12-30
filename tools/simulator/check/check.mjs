// Opens views of the built web page in a Chrome without a window, takes their pictures and tells what went wrong.
//
//   node tools/simulator/check.mjs                          every scene in both skins and all the languages
//   node tools/simulator/check.mjs "scene=bag" "scene=bag Down Enter"   these addresses, then these keys
//
// SKINS are those to open (pixel,astra). SITE is the folder to serve (build/simulator) or the address of a page that is already served, OUT where the pictures go (build/simulator-check), CHROME the browser.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const site = process.env.SITE ?? join(root, "build/simulator");
const out = process.env.OUT ?? join(root, "build/simulator-check");
const chrome =
  process.env.CHROME ??
  {
    win32: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  }[process.platform] ??
  "google-chrome";
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};
const AT_ONCE = 4;
/** A key of the texts that shows because it has no text. */
const RAW = /\b(?:game|main|ui|menu|prompt|hud|language)\.[a-z_]+(?:\.[a-z0-9_]+)*\b/;
/** Any other key is one only if the texts have it. The screens may show it in capitals. */
const KEY = /\b[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+\b/g;
const KEYS = new Set(
  Object.keys(JSON.parse(readFileSync(join(root, "app/simulator/public/texts/en.json"), "utf8"))),
);

/** A key that is shown where its text should be. */
function rawKey(shown) {
  const text = shown.toLowerCase();
  return RAW.exec(text)?.[0] ?? text.match(KEY)?.find((word) => KEYS.has(word));
}

/** Fewer elements than this are only the empty layers. */
const LEAST_DRAWN = 12;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const server = createServer((request, response) => {
  const path =
    decodeURIComponent(request.url.split("?")[0]).replace(/^\/sub\//, "") || "index.html";
  try {
    const body = readFileSync(join(site, path));
    response.setHeader("Content-Type", TYPES[extname(path)] ?? "application/octet-stream");
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
// Under a folder, as GitHub Pages serves a project's page.
const page = site.startsWith("http") ? site : `http://127.0.0.1:${server.address().port}/sub/`;

const profile = mkdtempSync(join(tmpdir(), "simulator-check-"));
const browser = spawn(
  chrome,
  [
    "--headless=new",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);
let port;
for (let tries = 0; tries < 100 && !port; tries++) {
  await sleep(100);
  try {
    port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
  } catch {}
}

async function openTab() {
  const target = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })
  ).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  const waiting = new Map();
  const tab = { problems: new Set() };
  let last = 0;
  tab.call = (method, params = {}) =>
    new Promise((done) => {
      waiting.set(++last, done);
      socket.send(JSON.stringify({ id: last, method, params }));
    });
  tab.run = async (expression) => {
    const { result, exceptionDetails } = await tab.call("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails)
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  socket.onmessage = ({ data }) => {
    const { id, result, method, params } = JSON.parse(data);
    waiting.get(id)?.(result);
    if (method === "Runtime.exceptionThrown") {
      tab.problems.add(String(params.exceptionDetails.exception?.description).slice(0, 300));
    }
    if (method === "Runtime.consoleAPICalled" && ["warning", "error"].includes(params.type)) {
      tab.problems.add(
        params.args
          .map((arg) => arg.value ?? arg.description)
          .join(" ")
          .slice(0, 200),
      );
    }
    if (method === "Network.responseReceived" && params.response.status >= 400) {
      tab.problems.add(`${params.response.status} ${params.response.url.replace(page, "")}`);
    }
  };
  for (const domain of ["Runtime", "Network", "Page"]) await tab.call(`${domain}.enable`);
  await tab.call("Emulation.setFocusEmulationEnabled", { enabled: true });
  return tab;
}

const CODES = {
  F2: 113,
  Enter: 13,
  Escape: 27,
  Tab: 9,
  ArrowUp: 38,
  ArrowDown: 40,
  ArrowLeft: 37,
  ArrowRight: 39,
};

async function press(tab, name) {
  const key = ["Up", "Down", "Left", "Right"].includes(name) ? `Arrow${name}` : name;
  const event = {
    key,
    code: key.length === 1 ? `Key${key.toUpperCase()}` : key,
    windowsVirtualKeyCode: CODES[key] ?? key.toUpperCase().charCodeAt(0),
  };
  await tab.call("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
  await tab.call("Input.dispatchKeyEvent", { type: "keyUp", ...event });
  await sleep(350);
}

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

/** Chrome may not give the picture of a tab that is behind the others. */
async function pictureOf(tab) {
  for (let tries = 0; tries < 5; tries++) {
    const shot = tab.call("Page.captureScreenshot", { format: "png" });
    const answer = await Promise.race([shot, sleep(4000)]);
    if (answer?.data) return answer.data;
    await tab.call("Page.bringToFront");
  }
  throw new Error("Chrome gives no picture of the page");
}

async function check(tab, view, number) {
  tab.problems.clear();
  const [address, ...keys] = view.split(" ");
  const [width, height] = (/window=(\d+)x(\d+)/.exec(address)?.slice(1) ?? [1280, 720]).map(Number);
  await tab.call("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await tab.call("Page.navigate", { url: "about:blank" });
  await tab.call("Page.navigate", { url: `${page}?${address}` });
  for (let tries = 0; tries < 200; tries++) {
    await sleep(100);
    if (await tab.run("document.querySelector('body[data-ready], #errors:not([hidden])') !== null"))
      break;
  }
  await tab.run(
    `Promise.race([
      Promise.all([...document.images].map((picture) => picture.decode().catch(() => {}))).then(() => document.fonts.ready),
      new Promise((done) => setTimeout(done, 4000)),
    ]).then(() => true)`,
  );
  await sleep(800);
  for (const key of keys) await press(tab, key);
  let seen = await tab.run(SEEN);
  for (let tries = 0; tries < 20 && seen.drawn < LEAST_DRAWN; tries++) {
    await sleep(100);
    seen = await tab.run(SEEN);
  }
  const data = await pictureOf(tab);
  writeFileSync(join(out, `${String(number).padStart(3, "0")}.png`), Buffer.from(data, "base64"));
  if (seen.error) tab.problems.add(seen.error.slice(0, 300));
  if (seen.drawn < LEAST_DRAWN) tab.problems.add("nothing is drawn");
  for (const picture of seen.broken) tab.problems.add(`broken picture ${picture.slice(0, 80)}`);
  const raw = rawKey(seen.text);
  if (raw) tab.problems.add(`no text for ${raw}`);
  const problems = [...tab.problems];
  console.log(
    `${String(number).padStart(3, "0")} ${problems.length ? "BAD" : "ok "} ${view} | ${seen.address} | ${seen.focus} ${problems.join("\n      ")}`,
  );
  return problems.length === 0;
}

const scenes = readFileSync(join(root, "app/simulator/scenes/list.yaml"), "utf8").match(/^[\w-]+(?=:)/gm);
const languages = JSON.parse(readFileSync(join(root, "app/simulator/content/languages.json"), "utf8"));
const given = process.argv.slice(2);
const views = given.length
  ? given
  : (process.env.SKINS ?? "pixel,astra")
      .split(",")
      .flatMap((skin) =>
        languages.flatMap((language) =>
          scenes.map((scene) => `scene=${scene}&skin=${skin}&language=${language}`),
        ),
      );
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let next = 0;
let bad = 0;
process.on("exit", () => browser.kill());
await Promise.all(
  Array.from({ length: Math.min(AT_ONCE, views.length) }, async () => {
    const tab = await openTab();
    while (next < views.length) {
      const number = next++;
      if (!(await check(tab, views[number], number))) bad++;
    }
  }),
);
console.log(`${views.length} views, ${bad} with problems; pictures in ${out}`);
browser.kill();
server.close();
await sleep(300);
try {
  rmSync(profile, { recursive: true, force: true });
} catch {}
process.exit(bad ? 1 : 0);
