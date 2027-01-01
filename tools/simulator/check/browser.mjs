import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sleep } from "./paths.mjs";
import { Tab } from "./tab.mjs";

const CHROME =
  process.env.CHROME ??
  {
    win32: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  }[process.platform] ??
  "google-chrome";

/** A Chrome without a window, with a profile that goes away with it. */
export async function openBrowser() {
  const profile = mkdtempSync(join(tmpdir(), "simulator-check-"));
  const browser = spawn(
    CHROME,
    [
      "--headless=new",
      "--no-first-run",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  process.on("exit", () => browser.kill());
  let port;
  for (let tries = 0; tries < 100 && !port; tries++) {
    await sleep(100);
    try {
      port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
    } catch {}
  }
  if (!port) throw new Error(`${CHROME} does not start; CHROME names another`);
  return {
    openTab: () => Tab.open(port),
    async close() {
      browser.kill();
      await sleep(300);
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {}
    },
  };
}
