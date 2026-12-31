import { cpSync, existsSync, readdirSync } from "node:fs";
import type { Plugin } from "vite";
import { FONTS } from "../../vite.shared.ts";
import { inApp } from "./paths.ts";

/** What the page that is published brings. Its pictures are free to share: each folder has the license of its own. */
export const PUBLIC = "simulator/public";
/** The player's own content, which tools/preview/content.py gathers. It is never in the page that is published. */
export const OWN = "../build/preview";
const CONTENT = "virtual:simulator-content";

function filesOf(folder: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/"));
}

/** Tells the page its fonts and which pictures it may ask for. */
export function simulatorContent(own: boolean): Plugin {
  const root = inApp(`${own ? OWN : PUBLIC}/`);
  return {
    name: "simulator-content",
    // Vite serves one folder, so the player's takes the pictures of the other that it lacks.
    config() {
      if (!own) return;
      cpSync(inApp(`${PUBLIC}/pictures`), `${root}pictures`, { recursive: true, force: false });
    },
    resolveId: (source) => (source === CONTENT ? `\0${CONTENT}` : undefined),
    load(id) {
      if (id !== `\0${CONTENT}`) return undefined;
      const files = filesOf(`${root}pictures`);
      const fonts = FONTS.map(
        ({ family, weight }, at) => `{ url: font${at}, family: "${family}", weight: ${weight} }`,
      );
      return [
        ...FONTS.map(
          ({ file }, at) => `import font${at} from ${JSON.stringify(`${inApp(file)}?url`)};`,
        ),
        `export const fonts = [${fonts.join(", ")}];`,
        `export const pictures = new Set(${JSON.stringify(files.map((file) => file.slice(root.length)))});`,
        `export const own = ${own};`,
      ].join("\n");
    },
  };
}
