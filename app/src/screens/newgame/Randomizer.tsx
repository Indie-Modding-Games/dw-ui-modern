import { useHostState } from "@adoriona/orion-react";
import { send, useSetting, useStep } from "../../contract/game";
import { presetOf, type Shuffled, useShuffle } from "../../contract/screens/new_game/shuffle";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompts } from "../../parts/Prompt";
import { TextFieldPrompts } from "../../parts/TextFieldPrompts";
import { useRing } from "../../parts/use-ring";
import { useRows } from "../../parts/use-rows";
import { RuleEntry, SwitchEntry } from "./RuleEntry";
import { Scrim } from "../../parts/Scrim";
import "../../styles/new-game.css";
import { Scenery } from "../title/Scenery";

const TEXTS = "new_game_randomizer";
const PRESETS = ["off", "chaos"] as const;

const ask = (what: string) => send("new_game_randomizer", what);

interface AboutState {
  active: boolean;
  chaos: boolean;
  editing: boolean;
  invalid: boolean;
}

function aboutOf(row: string, { active, chaos, editing, invalid }: AboutState): string {
  if (row.startsWith("preset-") && chaos) return "chaos_note";
  if (row === "preset-off" && active) return "custom_note";
  if (row === "seed" && invalid) return "seed_invalid";
  if (row === "seed" && editing) return "seed_typing";
  return row === "" || row === "back" ? "" : `about_${row.replaceAll("-", "_")}`;
}

/** What a new game shuffles, and the seed it does it with. */
export function Randomizer() {
  const shuffle = useShuffle();
  const active = useSetting("new_game_randomizer.active") === true;
  const chaos = presetOf(shuffle) === "chaos";
  const editing = useSetting("new_game_randomizer.editing") === true;
  const invalid = useSetting("new_game_randomizer.invalid") === true;
  const draft = useSetting("new_game_randomizer.draft") ?? "";
  const seed = useSetting("new_game_randomizer.seed") ?? "";
  const code = useSetting("new_game_randomizer.code") ?? "";
  const gamepad = useHostState("host.device") === "gamepad";
  const rows = useRows("preset-off", !editing);
  useRing(rows, { down: { reseed: "start" } });
  const about = aboutOf(rows.focused, { active, chaos, editing, invalid });

  useStep((step) => {
    const back = step === "cancel" || step === "menu";
    if (editing && back) ask("erase");
    else if (editing && step === "confirm" && gamepad) ask("commit");
    else if (back && !editing) ask("back");
  });

  const plain = (id: string, text: string, look = "") => (
    <Entry id={id} look={look} text={text} focus={rows.row(id)} onChoose={() => ask(id)} />
  );
  const turned = (id: Shuffled) => (
    <SwitchEntry
      id={id}
      text={`${TEXTS}.${id}`}
      on={shuffle[id]}
      focus={rows.row(id)}
      onChoose={() => ask(`toggle:${id}`)}
    />
  );
  return (
    <Scrim look="scrim title-back at-top" back={<Scenery soft />}>
      <div className="panel new-game randomizer" data-focus-wrap="vertical">
        <span className="title ruled">{useText(`${TEXTS}.title`)}</span>
        <div className="presets" data-focus-wrap="horizontal">
          {PRESETS.map((preset) => (
            <Entry
              key={preset}
              id={`preset-${preset}`}
              text={`${TEXTS}.preset_${preset}`}
              look={(preset === "off" ? !active : chaos) ? "preset selected" : "preset"}
              focus={rows.row(`preset-${preset}`)}
              onChoose={() => {
                rows.focus(`preset-${preset}`);
                ask(`preset:${preset}`);
              }}
            />
          ))}
        </div>
        {turned("evolutions")}
        <RuleEntry
          id="learn"
          text={`${TEXTS}.learn`}
          value={useText(`${TEXTS}.learn_${shuffle.learn}`)}
          focus={rows.row("learn")}
          onChoose={() => ask("learn")}
        />
        {turned("starter")}
        {turned("enemies")}
        {turned("items")}
        {turned("drops")}
        <RuleEntry
          id="seed"
          text={`${TEXTS}.seed`}
          value={editing ? `${draft}_` : seed}
          focus={rows.row("seed")}
          onChoose={() => ask(editing ? "commit" : "edit")}
        />
        {plain("paste", `${TEXTS}.paste`)}
        {plain("reseed", `${TEXTS}.reseed`)}
        <span className="run-code">
          {useText(`${TEXTS}.code${active ? "" : "_off"}`, { code })}
        </span>
        <div className="rule-about">{useText(about === "" ? "" : `${TEXTS}.${about}`)}</div>
        <div className="new-game-ends">
          {plain("start", "new_game_rules.start", "go")}
          {plain("back", "common.back")}
        </div>
        <Prompts>
          <TextFieldPrompts editing={editing} confirm="common.accept" cancel="common.back" />
        </Prompts>
      </div>
    </Scrim>
  );
}
