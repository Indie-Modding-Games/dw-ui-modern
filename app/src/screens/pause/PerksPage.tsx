import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Prompt, Prompts } from "../../parts/Prompt";

const LEVELS = Array.from({ length: 10 }, (_, at) => at + 1);

/** "fishing_line_bonus=2,birth_lifetime_hours=24" */
const perksOf = (line: string) =>
  line
    .split(",")
    .filter((perk) => perk.includes("="))
    .map((perk) => perk.split("=") as [name: string, value: string]);

function Perk({ name, value }: { name: string; value: string }) {
  const signed = Number(value) >= 0 ? `+${value}` : value;
  return <span>{useText(`pause_menu.perk.${name}`, { value, signed })}</span>;
}

function PerkRow({ level, reached, line }: { level: number; reached: number; line: string }) {
  const perks = perksOf(line);
  const none = useText("pause_menu.perks_none");
  const look = `${level <= reached ? "reached" : ""} ${level === reached ? "current" : ""}`;
  return (
    <div className={`perk-row ${look}`}>
      <span className="perk-level">{useText("pause_menu.perk_level", { level })}</span>
      {perks.length === 0 && <span>{none}</span>}
      {perks.map(([name, value], at) => (
        <div className="perk" key={name}>
          {at > 0 && <span className="perk-gap">/</span>}
          <Perk name={name} value={value} />
        </div>
      ))}
    </div>
  );
}

export function PerksPage() {
  const level = useSetting("player.level") ?? 0;
  const lines = usePlaces("player.perks.level.<n>");
  return (
    <div className="panel city-page">
      <span className="title ruled">{useText("pause_menu.player_tab_perks")}</span>
      <div className="city-head">
        <span className="city-label">{useText("pause_menu.perks_level")}</span>
        <span className="city-prosperity perks">{level}</span>
      </div>
      <div className="perk-list">
        {LEVELS.map((one) => (
          <PerkRow key={one} level={one} reached={level} line={lines.text(`${one}`)} />
        ))}
      </div>
      <Prompts>
        <Prompt action="cancel" text="common.back" />
      </Prompts>
    </div>
  );
}
