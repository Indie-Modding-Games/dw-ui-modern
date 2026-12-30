import { existsSync, readdirSync } from "node:fs";
import type { Plugin } from "vite";
import { FONTS } from "../../vite.shared.ts";
import { inApp } from "./paths.ts";

/** The player's own pictures, which tools/preview/content.py gathers. They are never in the page that is published. */
export const OWN = "../build/preview";
const CONTENT = "virtual:simulator-content";

function filesOf(folder: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/"));
}

/** Tells the page its fonts and which of the player's pictures it may ask for. */
export function simulatorContent(own: boolean): Plugin {
  const root = inApp(`${OWN}/`);
  return {
    name: "simulator-content",
    resolveId: (source) => (source === CONTENT ? `\0${CONTENT}` : undefined),
    load(id) {
      if (id !== `\0${CONTENT}`) return undefined;
      const files = own ? filesOf(`${root}pictures`) : [];
      const fonts = FONTS.map(
        ({ family, weight }, at) => `{ url: font${at}, family: "${family}", weight: ${weight} }`,
      );
      return [
        ...FONTS.map(
          ({ file }, at) => `import font${at} from ${JSON.stringify(`${inApp(file)}?url`)};`,
        ),
        `export const fonts = [${fonts.join(", ")}];`,
        `export const pictures = new Set(${JSON.stringify(files.map((file) => file.slice(root.length)))});`,
      ].join("\n");
    },
  };
}
