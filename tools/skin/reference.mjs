// Writes docs/{en,es}/skin-reference.md: all that a skin can change, out of the code itself.
import { readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { APP, broughtBy, filesUnder, json, ROOT, screens, sizeOf, SOURCES } from "./files.mjs";

const WORDS = {
  en: {
    title: "What a skin can change",
    about:
      "`node tools/skin.mjs reference` writes this page out of the code; do not change it by hand. What each thing is for is in\n[Making a skin](skins.md).",
    tokens: ["## Tokens", "Token", "What it paints", "Retro", "Astra"],
    sheets: ["## Sheets", "Sheet", "Screens that wear it"],
    every: "every screen",
    art: ["## Pictures of the base: `art/`", "Picture", "Retro", "Astra"],
    assets: ["## Pictures of every skin: `assets/`", "Picture", "Size"],
    screens: ["## Screens", "The names that `screens/<name>.tsx` can take."],
  },
  es: {
    title: "Qué puede cambiar una skin",
    about:
      "`node tools/skin.mjs reference` escribe esta página a partir del código; no se cambia a mano. Para qué sirve cada cosa está\nen [Hacer una skin](skins.md).",
    tokens: ["## Tokens", "Token", "Qué pinta", "Retro", "Astra"],
    sheets: ["## Hojas", "Hoja", "Pantallas que la llevan"],
    every: "todas las pantallas",
    art: ["## Imágenes de la base: `art/`", "Imagen", "Retro", "Astra"],
    assets: ["## Imágenes de todas las skins: `assets/`", "Imagen", "Tamaño"],
    screens: ["## Pantallas", "Los nombres que puede tener `screens/<nombre>.tsx`."],
  },
};

const code = (text) => `\`${text}\``;
const table = (heads, rows) =>
  [heads, heads.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");

/** Each sheet with the screens that bring it, by themselves or through their parts. */
function sheetsOf() {
  const found = new Map(filesUnder(join(SOURCES, "styles")).map((sheet) => [sheet, []]));
  for (const [name, file] of screens()) {
    for (const brought of broughtBy(file)) found.get(basename(brought))?.push(name);
  }
  return found;
}

const sizeText = (file) => {
  const size = sizeOf(file);
  return size ? size.join(" x ") : "";
};

export function writeReference() {
  const { properties } = json(join(APP, "skin-package/tokens.schema.json"));
  const bases = ["pixel", "astra"].map((base) => join(SOURCES, "skins", base));
  const values = bases.map((base) => json(join(base, "tokens.json")));
  const sheets = sheetsOf();
  const art = bases.map(
    (base) => new Map(filesUnder(join(base, "art")).map((file) => [file, join(base, "art", file)])),
  );
  const pictures = [...new Set(art.flatMap((files) => [...files.keys()]))].sort();
  const assets = filesUnder(join(SOURCES, "assets")).filter((file) => file.endsWith(".png"));
  for (const [language, words] of Object.entries(WORDS)) {
    const tokens = Object.entries(properties).filter(([name]) => name !== "$schema");
    const parts = [
      `# ${words.title}`,
      words.about,
      words.tokens[0],
      table(
        words.tokens.slice(1),
        tokens.map(([name, about]) => [
          code(`$${name}`),
          language === "es" ? about["x-es"] : about.description,
          ...values.map((of) => code(of[name])),
        ]),
      ),
      words.sheets[0],
      table(
        words.sheets.slice(1),
        [...sheets].map(([sheet, names]) => [
          code(sheet),
          names.length ? names.map(code).join(", ") : words.every,
        ]),
      ),
      words.art[0],
      table(
        words.art.slice(1),
        pictures.map((file) => [
          code(file),
          ...art.map((files) => (files.has(file) ? sizeText(files.get(file)) : "")),
        ]),
      ),
      words.assets[0],
      table(
        words.assets.slice(1),
        assets.map((file) => [code(file), sizeText(join(SOURCES, "assets", file))]),
      ),
      ...words.screens,
      [...screens().keys()].map(code).join(", "),
    ];
    const file = join(ROOT, "docs", language, "skin-reference.md");
    const text = `${parts.join("\n\n")}\n`;
    writeFileSync(file, text);
    console.log(file, readFileSync(file).length, "bytes");
  }
}
