import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};
/** Under a folder, as GitHub Pages serves a project's page. */
const UNDER = "/sub/";

/** Serves a folder on this computer. */
export async function serve(folder) {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(request.url.split("?")[0]).replace(UNDER, "") || "index.html";
    try {
      const body = readFileSync(join(folder, path));
      response.setHeader("Content-Type", TYPES[extname(path)] ?? "application/octet-stream");
      response.end(body);
    } catch {
      response.statusCode = 404;
      response.end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return {
    page: `http://127.0.0.1:${server.address().port}${UNDER}`,
    close: () => server.close(),
  };
}
