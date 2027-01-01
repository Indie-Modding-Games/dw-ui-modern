import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import { inApp } from "./paths.ts";

/** Not index.html, which would take the place of the page of Orion's preview. */
export const PAGE = "simulator.html";
const INDEX = "index.html";

/** Orion's plugin builds one script for the game and serves a page of its own; here it is a page. */
const builtPage: Plugin = {
  name: "built-page",
  config: (config) => {
    delete config.build?.lib;
  },
  // The page has its last form once Vite's own plugins are done.
  enforce: "post",
  generateBundle(_, bundle) {
    bundle[PAGE]!.fileName = INDEX;
    for (const name of Object.keys(bundle)) {
      if (name === "orion.json" || name.startsWith("fonts/")) delete bundle[name];
    }
  },
};

/** The page at the root, before Orion's preview gives its own. */
const servedPage: Plugin = {
  name: "served-page",
  enforce: "pre",
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const url = request.url ?? "/";
      if (!["/", `/${INDEX}`].includes(url.split("?")[0]!)) return next();
      response.setHeader("Content-Type", "text/html");
      response.end(await server.transformIndexHtml(url, readFileSync(inApp(PAGE), "utf8")));
    });
  },
};

/** What comes before the other plugins, and what comes after them. */
export const page = { served: servedPage, built: builtPage };
