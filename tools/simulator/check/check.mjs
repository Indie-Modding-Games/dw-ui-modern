// Opens views of the simulator in a Chrome without a window, takes their pictures and tells what went wrong.
//
//   node tools/simulator/check/check.mjs                          every scene in both skins, in English and Spanish
//   node tools/simulator/check/check.mjs "scene=bag" "scene=bag Down Enter"   these addresses, then these keys
//
// SKINS are those to open (pixel,astra) and LANGUAGES those to read them in (en,es, or all). SITE is the folder to serve (build/simulator) or the address of a page that is
// already served, OUT where the pictures go (build/simulator-check), CHROME the browser.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openBrowser } from "./browser.mjs";
import { ROOT } from "./paths.mjs";
import { serve } from "./server.mjs";
import { look } from "./view.mjs";

const SITE = process.env.SITE ?? join(ROOT, "build/simulator");
const OUT = process.env.OUT ?? join(ROOT, "build/simulator-check");
const SKINS = (process.env.SKINS ?? "pixel,astra").split(",");
const LANGUAGES = process.env.LANGUAGES ?? "en,es";
const AT_ONCE = 4;

const read = (file) => readFileSync(join(ROOT, "app/simulator", file), "utf8");

/** Every scene, in each skin and language. */
function allViews() {
  const scenes = read("scenes/list.yaml").match(/^[\w-]+(?=:)/gm);
  const languages =
    LANGUAGES === "all"
      ? Object.keys(JSON.parse(read("content/languages.json")))
      : LANGUAGES.split(",");
  return SKINS.flatMap((skin) =>
    languages.flatMap((language) =>
      scenes.map((scene) => `scene=${scene}&skin=${skin}&language=${language}`),
    ),
  );
}

function tell(number, view, { address, focus, picture, problems }) {
  const name = String(number).padStart(3, "0");
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(picture, "base64"));
  const state = problems.length ? "BAD" : "ok ";
  console.log(`${name} ${state} ${view} | ${address} | ${focus} ${problems.join("\n      ")}`);
}

const given = process.argv.slice(2);
const views = given.length ? given : allViews();
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const site = SITE.startsWith("http") ? { page: SITE, close() {} } : await serve(SITE);
const browser = await openBrowser();
let next = 0;
let bad = 0;

async function lookAtTheRest() {
  const tab = await browser.openTab();
  while (next < views.length) {
    const number = next++;
    const seen = await look(tab, site.page, views[number]);
    tell(number, views[number], seen);
    if (seen.problems.length) bad++;
  }
}

await Promise.all(Array.from({ length: Math.min(AT_ONCE, views.length) }, lookAtTheRest));
console.log(`${views.length} views, ${bad} with problems; pictures in ${OUT}`);
site.close();
await browser.close();
process.exit(bad ? 1 : 0);
