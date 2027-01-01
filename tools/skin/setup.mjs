// Readies app/ to build skins: Orion at the commit of orion.ref, its Node packages, and the links to them.
import { execSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { APP, BUILD, read, ROOT } from "./files.mjs";

const ORION = "https://github.com/adoriona/orion.git";
const FROM_HUD = [
  "react",
  "vite",
  "@types/react",
  "@vitejs/plugin-react",
  "@adoriona/orion-host",
  "@adoriona/orion-preview",
  "@adoriona/orion-react",
  "@adoriona/orion-vite",
];

const run = (command, cwd) => execSync(command, { cwd, stdio: "inherit" });

/** A junction on Windows, which any user can make there. */
function link(target, at) {
  if (lstatSync(at, { throwIfNoEntry: false })) {
    if (existsSync(at) && realpathSync(at) === realpathSync(target)) return;
    if (!lstatSync(at).isSymbolicLink())
      throw new Error(`${at} is there and is no link: take it away`);
    rmSync(at);
  }
  mkdirSync(dirname(at), { recursive: true });
  symlinkSync(realpathSync(target), at, "junction");
}

function orionFolder() {
  const wanted = read(join(ROOT, "orion.ref")).trim();
  const folder = process.env.ORION_DIR ?? join(BUILD, "orion-source");
  if (!process.env.ORION_DIR) {
    mkdirSync(folder, { recursive: true });
    if (!existsSync(join(folder, ".git"))) run("git init --quiet", folder);
    run(`git fetch --quiet --depth 1 ${ORION} ${wanted}`, folder);
    run(`git checkout --quiet ${wanted}`, folder);
  }
  const here = execSync("git rev-parse HEAD", { cwd: folder, encoding: "utf8" }).trim();
  if (here !== wanted) throw new Error(`${folder} is at ${here}, and orion.ref asks for ${wanted}`);
  return folder;
}

export function setUp() {
  const orion = orionFolder();
  const packages = join(orion, "apps/hud/node_modules");
  if (!existsSync(join(packages, "vite"))) {
    run("npx --yes pnpm@11 install --frozen-lockfile --ignore-scripts", orion);
  }
  for (const name of FROM_HUD) link(join(packages, name), join(BUILD, "node", name));
  link(join(orion, "packages/orion-dom"), join(BUILD, "node/@adoriona/orion-dom"));
  link(join(orion, "node_modules/typescript"), join(BUILD, "node/typescript"));
  link(join(BUILD, "node"), join(APP, "node_modules"));
  mkdirSync(join(BUILD, "fonts"), { recursive: true });
  // The game's asset ids are lower-case.
  copyFileSync(
    join(orion, "packages/fonts/NotoSans-Regular.ttf"),
    join(BUILD, "fonts/noto_sans.ttf"),
  );
  copyFileSync(
    join(orion, "packages/fonts/NotoSans-Bold.ttf"),
    join(BUILD, "fonts/noto_sans_bold.ttf"),
  );
  console.log("Ready: node tools/skin.mjs new <folder>");
}
