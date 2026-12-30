import { readdirSync, readFileSync } from "node:fs";
import { codeIn, ROOT } from "./imports.mjs";

const SCENES = "app/simulator/scenes";
const ID = /= scene\(\{\s*id: "([\w-]+)"/;

const missingIn = (names, others) => names.filter((name) => !others.includes(name));

/** A scene is a file, a name in list.yaml and its data: each one that lacks something. */
export function sceneProblems() {
  const files = codeIn(SCENES).flatMap(
    (file) => ID.exec(readFileSync(ROOT + file, "utf8"))?.[1] ?? [],
  );
  const listed = readFileSync(`${ROOT}${SCENES}/list.yaml`, "utf8").match(/^[\w-]+(?=:)/gm);
  const data = readdirSync(`${ROOT}${SCENES}/data`)
    .map((file) => file.replace(".json", ""))
    .filter((name) => name !== "common");
  return [
    ...missingIn(files, listed).map((id) => `the scene ${id} is not in list.yaml`),
    ...missingIn(files, data).map((id) => `the scene ${id} has no data`),
    ...missingIn(listed, files).map((id) => `list.yaml has ${id}, and no file does`),
    ...missingIn(data, files).map((id) => `data/${id}.json is of no scene`),
  ];
}
