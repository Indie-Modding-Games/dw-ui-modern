import { existsSync } from "node:fs";
import { basename, dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { RewriteCss } from "@adoriona/orion-vite";
import { normalizePath, type Plugin } from "vite";
import { BUILT_SKINS, SKIN } from "./skin-package/active.ts";
import { readJson } from "./skin-package/manifest.ts";
import type { SkinId } from "./src/skins/ids.ts";

/** With `/` on Windows too, as Vite writes the files that import a sheet. */
const SOURCES = normalizePath(fileURLToPath(new URL("src", import.meta.url)));
const SKINS = `${SOURCES}/skins`;
const PREFIX = "\0skin-sheet:";
/** Vite's own CSS plugins would take an id that ends in .css. */
const SUFFIX = ".js";
const TOKEN = /\$([a-z][a-z\d-]*)/g;

/** The tokens of a skin, with those of the package over them. */
function tokensOf(skin: string): Readonly<Record<string, string>> {
  const own = `${SKIN?.folder}/tokens.json`;
  const over = SKIN && existsSync(own) ? readJson(own) : {};
  return { ...readJson(`${SKINS}/${skin}/tokens.json`), ...over } as Record<string, string>;
}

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

/**
 * `<skin>/x.css` takes the place of `styles/x.css`, and `<skin>/x.over.css` goes over it. The package's come after those
 * of its base, by the same rules; a sheet of one of its own screens is as it is. What is under a skin's folder is of
 * that skin alone.
 */
function filesOf(sheet: string, skin: SkinId): string[] {
  if (!sheet.startsWith(SOURCES)) return [sheet];
  if (sheet.startsWith(`${SKINS}/`) && !sheet.startsWith(`${SKINS}/${skin}/`)) return [];
  const folders = [`${SKINS}/${skin}`, ...(SKIN ? [`${SKIN.folder}/styles`] : [])];
  return folders.reduce<string[]>(
    (files, folder) => {
      const own = `${folder}/${basename(sheet)}`;
      const over = own.replace(/css$/, "over.css");
      return [...(existsSync(own) ? [own] : files), ...(existsSync(over) ? [over] : [])];
    },
    [sheet],
  );
}

const hasSheets = (importer: string): boolean =>
  [SOURCES, SKIN?.folder].some((folder) => folder && normalizePath(importer).startsWith(folder));

const PICTURE_IMPORT = /^import (picture\d+) from (".*");$/gm;
const PICTURE_USE = /"url":(picture\d+)/g;
const PICTURED = /"url":picture\d/;
const TABLE = /^export default (.*);$/m;

interface StyleTable {
  version: number;
  rules: readonly object[];
  keyframes?: readonly object[];
}

/** What Orion made of a sheet, with the files of its pictures in place of their imports. */
function readTable(code: string): StyleTable {
  const files = new Map([...code.matchAll(PICTURE_IMPORT)].map(([, name, file]) => [name, file]));
  const table = TABLE.exec(code)![1]!;
  return JSON.parse(table.replace(PICTURE_USE, (_, name: string) => `"url":${files.get(name)}`));
}

/**
 * The skins share most rules of a sheet, so the module has each one a single time. A text for JSON.parse starts
 * faster than the same rules as code.
 */
class SharedRules {
  readonly #plain: string[] = [];
  readonly #pictured: string[] = [];
  readonly #at = new Map<string, string>();
  readonly #pictures = new Map<string, string>();

  tableOf(tables: readonly StyleTable[]): string {
    const rules = this.#listOf(tables.flatMap((table) => table.rules));
    const keyframes = this.#listOf(tables.flatMap((table) => table.keyframes ?? []));
    return `{ version: ${tables[0]?.version ?? 0}, rules: ${rules}, keyframes: ${keyframes} }`;
  }

  toString(): string {
    const imports = [...this.#pictures].map(
      ([file, name]) => `import ${name} from ${JSON.stringify(file)};`,
    );
    return [
      ...imports,
      `const plain = JSON.parse(${JSON.stringify(`[${this.#plain.join(",")}]`)});`,
      `const pictured = [${this.#pictured.join(",\n")}];`,
    ].join("\n");
  }

  #listOf(parts: readonly object[]): string {
    return `[${parts.map((part) => this.#placeOf(this.#codeOf(part))).join(", ")}]`;
  }

  #placeOf(code: string): string {
    const known = this.#at.get(code);
    if (known !== undefined) return known;
    const plain = !PICTURED.test(code);
    const parts = plain ? this.#plain : this.#pictured;
    const place = `${plain ? "plain" : "pictured"}[${parts.push(code) - 1}]`;
    this.#at.set(code, place);
    return place;
  }

  #codeOf(part: object): string {
    return JSON.stringify(part).replace(/"url":("(?:[^"\\]|\\.)*")/g, (whole, text: string) => {
      const file: string = JSON.parse(text);
      if (!isAbsolute(file)) return whole;
      const name = this.#pictures.get(file) ?? `picture${this.#pictures.size}`;
      this.#pictures.set(file, name);
      return `"url":${name}`;
    });
  }
}

/** An imported sheet becomes a table for each skin, and `skins/wear.ts` puts one of them on. */
export const skinSheets: Plugin = {
  name: "skin-sheets",
  enforce: "pre",
  resolveId(source, importer) {
    if (!source.endsWith(".css") || !importer || !hasSheets(importer)) return undefined;
    return PREFIX + normalizePath(resolve(dirname(importer), source)) + SUFFIX;
  },
  async load(id) {
    if (!id.startsWith(PREFIX)) return undefined;
    const sheet = id.slice(PREFIX.length, -SUFFIX.length);
    const wear = [
      `import { dress } from ${JSON.stringify(`${SKINS}/wear.ts`)};`,
      `dress(${JSON.stringify(relative(SOURCES, sheet))}, {`,
    ];
    const askFor = (skin: SkinId) =>
      filesOf(sheet, skin).map((file) => `${file}?table&skin=${skin}`);

    // The preview's server hands over no code of another module.
    if (this.environment.mode !== "build") {
      const imports: string[] = [];
      const dressed = BUILT_SKINS.map((skin) => {
        const names = askFor(skin).map((table) => {
          const name = `table${imports.length}`;
          imports.push(`import ${name} from ${JSON.stringify(table)};`);
          return name;
        });
        return `${skin}: [${names.join(", ")}],`;
      });
      return [...imports, ...wear, ...dressed, "});"].join("\n");
    }

    const shared = new SharedRules();
    const dressed: string[] = [];
    for (const skin of BUILT_SKINS) {
      const tables: StyleTable[] = [];
      for (const table of askFor(skin)) {
        const found = await this.resolve(table, id);
        tables.push(readTable((await this.load(found!)).code!));
      }
      dressed.push(`${skin}: [${shared.tableOf(tables)}],`);
    }
    return [String(shared), ...wear, ...dressed, "});"].join("\n");
  },
};
