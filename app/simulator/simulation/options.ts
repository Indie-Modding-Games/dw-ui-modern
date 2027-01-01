import type { AnyMock, MockHost } from "@adoriona/orion-host/mock";
import { play, recording } from "../../mocks/recorded/state";

type Handler = (args: { args?: string }, host: MockHost) => unknown;

interface Listed {
  name: string;
  /** Only those of the style have its two sides. */
  classic?: unknown;
  retail?: unknown;
}

const LIST = "options.list[]";
const STYLE = "options.style[]";

const listed = (): readonly Listed[] => (recording.query[LIST] ?? []) as readonly Listed[];

/** Those of the style that the recorded game had. */
const styledOnes = () =>
  listed().filter(
    ({ name, classic }) =>
      (classic ?? null) !== null && recording.query[`options.available["${name}"]`] !== false,
  );

/** The side that the options of the style are all on, or neither. */
function styleOf(settings: Readonly<Record<string, unknown>>): string {
  const styled = styledOnes();
  const all = (side: "classic" | "retail") =>
    styled.every((option) => settings[option.name] === option[side]);
  return all("classic") ? "classic" : all("retail") ? "retail" : "";
}

let version = 0;

function choose(host: MockHost, chosen: Readonly<Record<string, unknown>>): void {
  const setting = { ...recording.setting, ...chosen };
  play({ ...recording, setting, query: { ...recording.query, [STYLE]: styleOf(setting) } });
  for (const [name, value] of Object.entries(chosen)) {
    host.set(`setting.${name}` as never, value as never);
    const event = { version: ++version, name, value: String(value) };
    host.emit("event.options.changed" as never, event as never);
  }
}

function chooseStyle(host: MockHost, side: "classic" | "retail"): void {
  const styled = styledOnes();
  choose(host, Object.fromEntries(styled.map((option) => [option.name, option[side]])));
}

const handlersOf = (mock: AnyMock) => (mock.commands ?? {}) as Record<string, Handler>;

/** The game takes what it is asked. */
const ASKED = { asked: true, reason: "" };

function after(handler: Handler, then: Handler): Handler {
  return (args, host) => {
    void handler(args, host);
    then(args, host);
    return ASKED;
  };
}

/** The mock of what the screens ask of the game, where an option takes the value it is given. */
export function choosing(mock: AnyMock): AnyMock {
  const handlers = handlersOf(mock);
  const set: Handler = ({ args = "[]" }, host) => {
    const [name, value] = JSON.parse(args) as [string, unknown];
    choose(host, { [name]: value });
  };
  const setStyle: Handler = ({ args = "[]" }, host) => {
    const [side] = JSON.parse(args) as ["classic" | "retail"];
    chooseStyle(host, side);
  };
  const mine = {
    "options.set": after(handlers["options.set"]!, set),
    "options.set_style": after(handlers["options.set_style"]!, setStyle),
  };
  return { ...mock, commands: { ...handlers, ...mine } };
}
