// The modules that a build with a package has in place of those of app/src/skins.
import { ownScreens } from "./files.ts";
import type { SkinPackage } from "./manifest.ts";
import { SOURCES } from "./sources.ts";

const SKINS_MODULE = `${SOURCES}/skins/skins`;
const SCREENS_MODULE = `${SOURCES}/skins/own-screens`;

const skinsCode = ({ base, name }: SkinPackage): string =>
  [
    `import { SKINS as THOSE } from ${JSON.stringify(`${SKINS_MODULE}.ts`)};`,
    `const SKIN = { ...THOSE.find(({ id }) => id === "${base}"), name: ${JSON.stringify(name)} };`,
    "export const SKINS = [SKIN];",
    "export const skinOf = () => SKIN;",
  ].join("\n");

/** The screens of the package go over those that its base draws itself. */
function screensCode(skin: SkinPackage): string {
  const names = ownScreens(skin);
  const imports = names.map(
    (name) => `import * as ${name} from ${JSON.stringify(`${skin.folder}/screens/${name}.tsx`)};`,
  );
  return [
    `import { SCREENS } from ${JSON.stringify(`${SOURCES}/skins/${skin.base}/screens/index.ts`)};`,
    ...imports,
    `export const OWN_SCREENS = { ${skin.base}: { ...SCREENS, ${names.join(", ")} } };`,
  ].join("\n");
}

interface Generated {
  /** What it takes the place of, without its type of file. */
  module: string;
  id: string;
  codeOf: (skin: SkinPackage) => string;
}

export const GENERATED: readonly Generated[] = [
  { module: SKINS_MODULE, id: "\0skin-package:skins", codeOf: skinsCode },
  { module: SCREENS_MODULE, id: "\0skin-package:screens", codeOf: screensCode },
];
