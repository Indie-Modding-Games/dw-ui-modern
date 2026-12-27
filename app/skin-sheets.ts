import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { RewriteCss } from "@adoriona/orion-vite";
import type { Plugin } from "vite";
import { SKIN_IDS, type SkinId } from "./src/skins/ids.ts";

const SOURCES = fileURLToPath(new URL("src", import.meta.url));
const SKINS = `${SOURCES}/skins`;
const PREFIX = "\0skin-sheet:";
/** Vite's own CSS plugins would take an id that ends in .css. */
const SUFFIX = ".js";
const TOKEN = /\$([a-z][a-z\d-]*)/g;

const tokensOf = (skin: string): Readonly<Record<string, string>> =>
  JSON.parse(readFileSync(`${SKINS}/${skin}/tokens.json`, "utf8"));

/** `$name` in a sheet is what the skin of its import gives that name in its tokens.json. */
export const withTokens: RewriteCss = (source, file, query) => {
  const skin = query.get("skin");
  if (!skin) return source;
  const tokens = tokensOf(skin);
  return source.replace(TOKEN, (_, name: string) => {
    const value = tokens[name];
    if (value === undefined) throw new Error(`${file}: the skin ${skin} has no token ${name}`);
    return value;
  });
};

/** `<skin>/x.css` takes the place of `styles/x.css`, and `<skin>/x.over.css` goes over it. */
function filesOf(sheet: string, skin: SkinId): string[] {
  const own = `${SKINS}/${skin}/${basename(sheet)}`;
  const over = own.replace(/css$/, "over.css");
  return [existsSync(own) ? own : sheet, over].filter((file) => existsSync(file));
}

/** An imported sheet becomes a table for each skin, and `skins/wear.ts` puts one of them on. */
export const skinSheets: Plugin = {
  name: "skin-sheets",
  enforce: "pre",
  resolveId(source, importer) {
    if (!source.endsWith(".css") || !importer?.startsWith(SOURCES)) return undefined;
    return PREFIX + resolve(dirname(importer), source) + SUFFIX;
  },
  load(id) {
    if (!id.startsWith(PREFIX)) return undefined;
    const sheet = id.slice(PREFIX.length, -SUFFIX.length);
    const imports: string[] = [];
    const tableOf = (file: string, skin: SkinId): string => {
      const name = `table${imports.length}`;
      imports.push(`import ${name} from ${JSON.stringify(`${file}?table&skin=${skin}`)};`);
      return name;
    };
    const dressed = SKIN_IDS.map((skin) => {
      const tables = filesOf(sheet, skin).map((file) => tableOf(file, skin));
      return `${skin}: [${tables.join(", ")}]`;
    });
    return [
      `import { dress } from ${JSON.stringify(`${SKINS}/wear.ts`)};`,
      ...imports,
      `dress(${JSON.stringify(relative(SOURCES, sheet))}, { ${dressed.join(", ")} });`,
    ].join("\n");
  },
};
