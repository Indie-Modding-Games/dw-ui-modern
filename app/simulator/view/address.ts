import { SKINS } from "../../src/skins/skins";
import { isLanguage } from "../content/languages";
import { isScreen } from "../content/screens";
import { isScene } from "../scenes";
import { FIRST, PADS, type View } from "./view";
import { cutFrom, cutText, sizeFrom, sizeText } from "./words";

/** How the address says a part of the view, and what it reads there: nothing when it does not know the value. */
interface Part<Value> {
  read: (text: string) => Value | undefined;
  write: (value: Value) => string;
}

const itself = <Text extends string>(value: Text): Text => value;

const PARTS: { readonly [Name in keyof View]: Part<View[Name]> } = {
  scene: { read: (text) => (isScene(text) ? text : undefined), write: itself },
  open: {
    read: (text) => {
      const open = text.split(",").filter(isScreen);
      return open.length ? open : undefined;
    },
    write: (open) => open?.join(",") ?? "",
  },
  skin: { read: (text) => SKINS.find(({ id }) => id === text)?.id, write: itself },
  language: { read: (text) => (isLanguage(text) ? text : undefined), write: itself },
  pad: { read: (text) => PADS.find((pad) => pad === text), write: itself },
  size: { read: sizeFrom, write: sizeText },
  cut: { read: cutFrom, write: cutText },
};
const NAMES = Object.keys(PARTS) as readonly (keyof View)[];

function readPart<Name extends keyof View>(name: Name, given: URLSearchParams): View[Name] {
  const text = given.get(name);
  return (text === null ? undefined : PARTS[name].read(text)) ?? FIRST[name];
}

const writePart = <Name extends keyof View>(name: Name, view: View): string =>
  PARTS[name].write(view[name]);

/** What the address asks for. A value that nothing knows is as if it were not there. */
export function viewFrom(search: string): View {
  const given = new URLSearchParams(search);
  return Object.fromEntries(NAMES.map((name) => [name, readPart(name, given)])) as unknown as View;
}

/** The address has only what is not as at first. */
export function addressOf(view: View): string {
  const told = NAMES.filter((name) => writePart(name, view) !== writePart(name, FIRST));
  return told.length ? `?${told.map((name) => `${name}=${writePart(name, view)}`).join("&")}` : "";
}
