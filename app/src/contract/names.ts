import type {
  CommandArgs,
  CommandName,
  CommandResult,
  EventName,
  HostState,
  StateKey,
} from "@adoriona/orion-host";

type NameIn<Module extends string, Key extends string> = Key extends `${Module}.${infer Name}`
  ? Name
  : never;

export type SettingName = NameIn<"setting", StateKey>;
export type ScreenName = NameIn<"screen", StateKey>;
export type QueryName = NameIn<"query", CommandName>;
export type ActionName = NameIn<"action", CommandName>;
export type SendName = NameIn<"command", CommandName>;
export type GameEvent = NameIn<"event", EventName>;

export type SettingValue<Name extends SettingName> = HostState[`setting.${Name}`];
export type SendValue<Name extends SendName> = CommandArgs<`command.${Name}`>["value"];
export type Answer<Name extends QueryName> = CommandResult<`query.${Name}`>[number];
export type Row<Name extends QueryName> =
  Answer<Name> extends readonly (infer Item)[] ? Item : never;
export type Argument = boolean | number | string | null;
export type Cue = "move" | "confirm" | "cancel" | "box_open" | "box_close";
