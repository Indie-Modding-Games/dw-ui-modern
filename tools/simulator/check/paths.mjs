import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
