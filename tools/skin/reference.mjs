// Writes docs/{en,es}/skin-reference.md: all that a skin can change, out of the code itself.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  APP,
  filesUnder,
  json,
  ownScreensOf,
  ROOT,
  screens,
  sheetsOf,
  sheetsOfOwn,
  sizeOf,
  SOURCES,
} from "./files.mjs";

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
    own: [
      "## Screens that a base draws itself",
      "Over that base the common sheets do not reach them: they wear their own, which `styles/` can change by its name.",
      ["Screen", "Base", "Its sheets"],
    ],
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
    own: [
      "## Pantallas que una base dibuja ella misma",
      "Sobre esa base no les llegan las hojas comunes: llevan las suyas, que `styles/` puede cambiar por su nombre.",
      ["Pantalla", "Base", "Sus hojas"],
    ],
  },
};

const code = (text) => `\`${text}\``;
const table = (heads, rows) =>
  [heads, heads.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");

const sizeText = (file) => {
  const size = sizeOf(file);
  return size ? size.join(" x ") : "";
};

const ownRows = () =>
  ["pixel", "astra"].flatMap((base) =>
    [...ownScreensOf(base).keys()].map((name) => [
      code(name),
      code(base),
      sheetsOfOwn(base)
        .filter(({ screen }) => screen === name)
        .map(({ sheet }) => code(sheet))
        .join(", "),
    ]),
  );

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
      ...words.own.slice(0, 2),
      table(words.own[2], ownRows()),
    ];
    const file = join(ROOT, "docs", language, "skin-reference.md");
    const text = `${parts.join("\n\n")}\n`;
    writeFileSync(file, text);
    console.log(file, readFileSync(file).length, "bytes");
  }
}
