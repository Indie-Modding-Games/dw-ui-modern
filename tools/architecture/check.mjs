#!/usr/bin/env node
// Holds the folders to layers.mjs, without circles between files of the simulator, and its scenes to their parts.
import { codeIn, importsOf } from "./imports.mjs";
import { LAYERS } from "./layers.mjs";
import { sceneProblems } from "./scenes.mjs";

/** Those with no circles. The screens of the product are not held to it. */
const WITHOUT_CIRCLES = ["app/simulator", "app/skin-package"];

const isIn = (file, place) => file === place || file.startsWith(`${place}/`);
const layerOf = (file) => LAYERS.find(({ folder }) => isIn(file, folder));

function layerProblems(files) {
  return files.flatMap((file) => {
    const { folder, may } = layerOf(file);
    const allowed = (to) =>
      layerOf(to)?.folder === folder ||
      may.some((place) => isIn(to, place)) ||
      // The one that puts the pieces together may use each of them.
      isIn(to, folder);
    return importsOf(file)
      .filter((to) => !allowed(to))
      .map((to) => `${file} uses ${to}, and ${folder} may not`);
  });
}

function circles(files) {
  const found = [];
  const done = new Set();
  const visit = (file, path) => {
    if (path.includes(file)) {
      found.push(`a circle: ${[...path.slice(path.indexOf(file)), file].join(" -> ")}`);
    } else if (!done.has(file)) {
      for (const to of importsOf(file)) if (files.includes(to)) visit(to, [...path, file]);
      done.add(file);
    }
  };
  for (const file of files) visit(file, []);
  return found;
}

const tops = ["app/src", "app/mocks", "app/simulator", "app/skin-package", "skins"];
const problems = [
  ...layerProblems(tops.flatMap(codeIn)),
  ...WITHOUT_CIRCLES.flatMap((folder) => circles(codeIn(folder))),
  ...sceneProblems(),
];
for (const problem of problems) console.error(problem);
if (problems.length) process.exit(1);
console.log("Every folder keeps to its layer");
