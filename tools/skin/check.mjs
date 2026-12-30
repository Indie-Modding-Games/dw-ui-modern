// Holds a skin to the contract (docs/en/skins.md). Errors stop its build; warnings are what may not look as meant.
import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import {
  APP,
  filesUnder,
  json,
  read,
  screens,
  sheetsOfOwn,
  sizeOf,
  SOURCES,
  unwornSheets,
} from "./files.mjs";
import { ADVANCES, wrongLetters } from "./font.mjs";

const KNOWN = ["skin.json", "tokens.json", "README.md", "LICENSE"];
const FOLDERS = ["styles", "art", "assets", "fonts", "screens"];
const NOTES = /\/\*[\s\S]*?\*\//g;
const CLASS = /\.([a-z][\w-]*)/gi;
const TOKEN = /\$([a-z][a-z\d-]*)/g;
const PICTURE = /url\("?([^")]+)"?\)/g;

function checkTokens(folder, errors) {
  const file = join(folder, "tokens.json");
  if (!existsSync(file)) return;
  const { properties, $defs } = json(join(APP, "skin-package/tokens.schema.json"));
  const colour = new RegExp($defs.colour.pattern);
  for (const [name, value] of Object.entries(json(file))) {
    if (name === "$schema") continue;
    const known = properties[name];
    if (!known) errors.push(`tokens.json: there is no token ${name}`);
    else if (known.enum ? !known.enum.includes(value) : !colour.test(value)) {
      errors.push(
        `tokens.json: ${name} is ${known.enum ? `one of ${known.enum.join(", ")}` : $defs.colour.description}`,
      );
    }
  }
}

/** Every word of the screens' code that can be a class, and every class of their sheets. */
function knownClasses(base) {
  const code = filesUnder(SOURCES).filter((file) => /\.tsx?$/.test(file));
  const sheets = [
    ...filesUnder(join(SOURCES, "styles")).map((file) => join(SOURCES, "styles", file)),
    ...filesUnder(join(SOURCES, "skins", base)).map((file) => join(SOURCES, "skins", base, file)),
  ].filter((file) => file.endsWith(".css"));
  return new Set([
    ...code.flatMap((file) => read(join(SOURCES, file)).match(/[A-Za-z][\w-]*/g) ?? []),
    ...sheets.flatMap((file) => [...read(file).matchAll(CLASS)].map(([, name]) => name)),
  ]);
}

function checkSheets(folder, base, errors, warnings) {
  const known = new Set([
    ...filesUnder(join(SOURCES, "styles")),
    ...sheetsOfOwn(base).map(({ sheet }) => sheet),
  ]);
  const { properties } = json(join(APP, "skin-package/tokens.schema.json"));
  const classes = knownClasses(base);
  const unworn = unwornSheets(base);
  for (const sheet of filesUnder(join(folder, "styles"))) {
    const where = `styles/${sheet}`;
    const by = unworn.get(sheet.replace(/\.over\.css$/, ".css"));
    if (by)
      warnings.push(`${where}: ${base} draws ${by.join(", ")} itself, and wears no such sheet`);
    if (!known.has(sheet.replace(/\.over\.css$/, ".css"))) {
      errors.push(`${where}: the screens have no sheet of that name (docs/en/skin-reference.md)`);
      continue;
    }
    const css = read(join(folder, "styles", sheet)).replace(NOTES, "");
    for (const [, name] of css.matchAll(TOKEN)) {
      if (!properties[name]) errors.push(`${where}: there is no token $${name}`);
    }
    for (const [, path] of css.matchAll(PICTURE)) {
      const own = join(folder, "styles", path);
      const ofBase = join(SOURCES, "skins", base, path.replace(/^\.\.\//, ""));
      if (!existsSync(own) && !existsSync(ofBase))
        errors.push(`${where}: there is no picture ${path}`);
    }
    const selectors = css.replace(PICTURE, "").replace(/\{[^{}]*\}/g, " ");
    const unknown = [...selectors.matchAll(CLASS)]
      .map(([, name]) => name)
      .filter((name) => !classes.has(name));
    for (const name of new Set(unknown)) warnings.push(`${where}: no screen has the class ${name}`);
  }
}

function checkPictures(folder, own, theirs, errors, warnings) {
  const known = new Set(filesUnder(theirs));
  const css = filesUnder(join(folder, "styles"))
    .map((file) => read(join(folder, "styles", file)))
    .join("\n");
  const code = filesUnder(join(folder, "screens"))
    .filter((file) => /\.(tsx?|css)$/.test(file))
    .map((file) => read(join(folder, "screens", file)))
    .join("\n");
  for (const file of filesUnder(join(folder, own))) {
    const where = `${own}/${file}`;
    const size = sizeOf(join(folder, own, file));
    if (!size) errors.push(`${where} is not a PNG`);
    else if (!known.has(file)) {
      if (!css.includes(where) && !code.includes(where)) warnings.push(`${where}: nothing uses it`);
    } else {
      const theirSize = sizeOf(join(theirs, file));
      // The sheets and the code cut it by its pixels.
      if (`${size}` !== `${theirSize}`) {
        errors.push(
          `${where} is ${size.join(" x ")}, and the one it replaces is ${theirSize.join(" x ")}`,
        );
      }
    }
  }
}

function checkFonts(folder, errors) {
  for (const file of filesUnder(join(folder, "fonts"))) {
    if (/\.(txt|md)$/i.test(file)) continue;
    const advance = ADVANCES[basename(file, ".ttf")];
    if (!file.endsWith(".ttf") || !advance) {
      errors.push(`fonts/${file}: the fonts are body.ttf and small.ttf`);
      continue;
    }
    const wrong = wrongLetters(join(folder, "fonts", file), advance);
    if (wrong)
      errors.push(
        `fonts/${file}: every letter has to take ${advance.toFixed(3)} of its size: ${wrong}`,
      );
  }
}

function checkScreens(folder, errors) {
  const known = screens();
  for (const file of filesUnder(join(folder, "screens"))) {
    if (file.includes("/") || !file.endsWith(".tsx")) continue;
    // A part that is no screen has its name in capitals, as every component.
    if (/^[A-Z]/.test(file) || known.has(basename(file, ".tsx"))) continue;
    errors.push(`screens/${file}: the game has no screen ${basename(file, ".tsx")}`);
  }
}

function checkPlaces(folder, warnings) {
  for (const file of filesUnder(folder)) {
    const [first] = file.split("/");
    if (!KNOWN.includes(file) && !FOLDERS.includes(first) && !first.startsWith(".")) {
      warnings.push(`${file}: a skin has no such file`);
    }
  }
}

export function checkSkin({ folder, base }) {
  const errors = [];
  const warnings = [];
  checkPlaces(folder, warnings);
  checkTokens(folder, errors);
  checkSheets(folder, base, errors, warnings);
  checkPictures(folder, "art", join(SOURCES, "skins", base, "art"), errors, warnings);
  checkPictures(folder, "assets", join(SOURCES, "assets"), errors, warnings);
  checkFonts(folder, errors);
  checkScreens(folder, errors);
  return { errors, warnings };
}
