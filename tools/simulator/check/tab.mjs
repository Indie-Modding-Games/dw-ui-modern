import { sleep } from "./paths.mjs";

const CODES = {
  F2: 113,
  Enter: 13,
  Escape: 27,
  Tab: 9,
  q: 81,
  ArrowUp: 38,
  ArrowDown: 40,
  ArrowLeft: 37,
  ArrowRight: 39,
};
const MOST_LETTERS = 300;
/** A picture with less than this, in base64, is of one colour: Chrome had not drawn the page yet. */
const LEAST_PICTURE = 7_000;

/** A tab of Chrome, by its DevTools protocol. It gathers what goes wrong in its page. */
export class Tab {
  problems = new Set();
  #socket;
  #waiting = new Map();
  #last = 0;

  /** Each has a window of its own: Chrome stops drawing a tab that is behind another. */
  static async open(port) {
    const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const browser = new Tab();
    await browser.#connect(version.webSocketDebuggerUrl);
    const window = { url: "about:blank", newWindow: true };
    const { targetId } = await browser.call("Target.createTarget", window);
    browser.#socket.close();
    const tab = new Tab();
    await tab.#connect(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
    for (const domain of ["Runtime", "Network", "Page"]) await tab.call(`${domain}.enable`);
    await tab.call("Emulation.setFocusEmulationEnabled", { enabled: true });
    return tab;
  }

  call(method, params = {}) {
    return new Promise((done) => {
      this.#waiting.set(++this.#last, done);
      this.#socket.send(JSON.stringify({ id: this.#last, method, params }));
    });
  }

  /** What an expression gives in the page. */
  async run(expression) {
    const { result, exceptionDetails: failed } = await this.call("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (failed) throw new Error(failed.exception?.description ?? failed.text);
    return result.value;
  }

  async go(url, width, height) {
    const size = { width, height, deviceScaleFactor: 1, mobile: false };
    await this.call("Emulation.setDeviceMetricsOverride", size);
    await this.call("Page.navigate", { url: "about:blank" });
    this.problems.clear();
    await this.call("Page.navigate", { url });
  }

  async press(name) {
    const key = ["Up", "Down", "Left", "Right"].includes(name) ? `Arrow${name}` : name;
    const event = {
      key,
      code: key.length === 1 ? `Key${key.toUpperCase()}` : key,
      windowsVirtualKeyCode: CODES[key] ?? key.toUpperCase().charCodeAt(0),
    };
    await this.call("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
    await this.call("Input.dispatchKeyEvent", { type: "keyUp", ...event });
    await sleep(350);
  }

  /** Chrome may give no picture, or give it before it draws. */
  async picture() {
    let found;
    for (let tries = 0; tries < 5; tries++) {
      const shot = this.call("Page.captureScreenshot", { format: "png" });
      const answer = await Promise.race([shot, sleep(4000)]);
      found = answer?.data ?? found;
      if (answer?.data?.length >= LEAST_PICTURE) return found;
      await this.call("Page.bringToFront");
      await sleep(200);
    }
    if (found) this.problems.add("the picture has a single colour");
    else this.problems.add("Chrome gives no picture of the page");
    return found ?? "";
  }

  async #connect(url) {
    this.#socket = new WebSocket(url);
    await new Promise((done) => (this.#socket.onopen = done));
    this.#socket.onmessage = ({ data }) => {
      const { id, result, method, params } = JSON.parse(data);
      this.#waiting.get(id)?.(result);
      this.#waiting.delete(id);
      const problem = this.#problemOf(method, params);
      if (problem) this.problems.add(problem.slice(0, MOST_LETTERS));
    };
  }

  #problemOf(method, params) {
    if (method === "Runtime.exceptionThrown") {
      return String(params.exceptionDetails.exception?.description);
    }
    if (method === "Runtime.consoleAPICalled" && ["warning", "error"].includes(params.type)) {
      return params.args.map((arg) => arg.value ?? arg.description).join(" ");
    }
    if (method === "Network.responseReceived" && params.response.status >= 400) {
      return `${params.response.status} ${params.response.url}`;
    }
    return undefined;
  }
}
