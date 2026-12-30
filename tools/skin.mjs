#!/usr/bin/env node
// Makes skins of the game without the game (docs/en/skins.md).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { checkSkin } from "./skin/check.mjs";
import { APP, BUILD, read, ROOT } from "./skin/files.mjs";
import { writeReference } from "./skin/reference.mjs";
import { setUp } from "./skin/setup.mjs";

const USAGE = `node tools/skin.mjs <command>

  setup                 the first time: brings Orion and links its packages; needs Node 24 and git
  new <folder> [base]   starts a skin over pixel (Retro) or astra
  dev <folder>          the simulator with the skin, which follows every change
  check <folder>        holds it to the contract
  test <folder>         check, and then every scene of the simulator in a Chrome without a window
  build <folder>        check, and then the folder for the game, in build/skins
  reference             writes docs/{en,es}/skin-reference.md again`;

const VITE = join(APP, "node_modules/vite/bin/vite.js");

function run(args, env = {}) {
  const { status } = spawnSync(process.execPath, args, {
    cwd: APP,
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  if (status !== 0) process.exit(status ?? 1);
}

const vite = (folder, ...args) =>
  run([VITE, ...args, "--configLoader", "native"], { DW_SKIN: folder });

/** app/ has the packages only once `setup` was run. */
async function skinIn(path) {
  if (!path) throw new Error(USAGE);
  if (!existsSync(VITE)) throw new Error("Run this first: node tools/skin.mjs setup");
  const { readSkin } = await import("../app/skin-package/manifest.ts");
  return readSkin(path);
}

/** The types of the skin's own screens, against those of this repository. */
function checkTypes({ folder, id }) {
  if (!existsSync(join(folder, "screens"))) return;
  const file = join(BUILD, "skins", `${id}.tsconfig.json`);
  const slashed = (path) => path.replaceAll("\\", "/");
  const config = {
    extends: slashed(join(APP, "tsconfig.json")),
    compilerOptions: {
      paths: {
        "dw-ui/*": [slashed(join(APP, "src/*"))],
        "*": [slashed(join(APP, "node_modules/@types/*")), slashed(join(APP, "node_modules/*"))],
      },
    },
    include: [
      `${slashed(folder)}/screens`,
      slashed(join(APP, "src/*.d.ts")),
      slashed(join(APP, "src/assets/*.d.ts")),
    ],
  };
  mkdirSync(join(BUILD, "skins"), { recursive: true });
  writeFileSync(file, JSON.stringify(config));
  run([join(APP, "node_modules/typescript/bin/tsc"), "-p", file]);
}

async function check(path) {
  const skin = await skinIn(path);
  const { errors, warnings } = checkSkin(skin);
  for (const text of warnings) console.warn(`warning  ${text}`);
  for (const text of errors) console.error(`error    ${text}`);
  if (errors.length) process.exit(1);
  checkTypes(skin);
  console.log(`${skin.name} keeps to the contract`);
  return skin;
}

/** What the game reads of the skin. The version of its interface is that of this repository's own. */
function writeManifest({ id, name, version }, folder) {
  const own = read(join(ROOT, "packs/ui_modern/ui/addons/modern/addon.yaml"));
  const api = /^ui_api: (.*)$/m.exec(own)[1];
  const lines = [
    `id: ${id}`,
    `name: ${JSON.stringify(name)}`,
    `version: ${version}`,
    `ui_api: ${api}`,
    "type: ui",
    "backend: orion",
  ];
  writeFileSync(join(folder, "addon.yaml"), `${lines.join("\n")}\n`);
}

const COMMANDS = {
  setup: setUp,
  reference: writeReference,
  check,
  async new(path, base = "pixel") {
    if (!path) throw new Error(USAGE);
    const folder = resolve(path);
    if (existsSync(folder) && readdirSync(folder).length) throw new Error(`${folder} is not empty`);
    const id = basename(folder)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^[^a-z]+|_$/g, "");
    const schema = (file) => relative(folder, join(APP, file)).replaceAll("\\", "/");
    const skin = {
      $schema: schema("skin-package/skin.schema.json"),
      contract: 1,
      id,
      name: basename(folder),
      version: "0.1.0",
      author: "",
      description: "",
      base,
    };
    const tokens = JSON.parse(read(join(APP, "src/skins", base, "tokens.json")));
    mkdirSync(join(folder, "styles"), { recursive: true });
    const write = (file, content) =>
      writeFileSync(join(folder, file), `${JSON.stringify(content, null, 2)}\n`);
    write("skin.json", skin);
    write("tokens.json", { $schema: schema("skin-package/tokens.schema.json"), ...tokens });
    await skinIn(folder);
    console.log(
      `Change its colours in ${join(folder, "tokens.json")}\nSee it: node tools/skin.mjs dev "${path}"`,
    );
  },
  async dev(path) {
    const { folder } = await skinIn(path);
    vite(folder, "--config", "vite.simulator.config.ts", "--open");
  },
  async test(path) {
    const { folder, id, base } = await check(path);
    vite(folder, "build", "--config", "vite.simulator.config.ts", "--logLevel", "warn");
    run([join(ROOT, "tools/simulator/check/check.mjs")], {
      SITE: join(BUILD, `simulator-${id}`),
      OUT: join(BUILD, `simulator-${id}-check`),
      SKINS: base,
    });
  },
  async build(path) {
    const skin = await check(path);
    const folder = join(BUILD, "skins", skin.id);
    rmSync(folder, { recursive: true, force: true });
    vite(skin.folder, "build", "--logLevel", "warn");
    writeManifest(skin, folder);
    console.log(`Copy it to <data of the game>/ui/addons: ${folder}`);
  },
};

const [name, ...args] = process.argv.slice(2);
try {
  if (!Object.hasOwn(COMMANDS, name ?? "")) throw new Error(USAGE);
  await COMMANDS[name](...args);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
