import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { CoopButton } from "./CoopButton";
import { usePlayerName } from "./player-name";
import "../../styles/coop.css";

const FIGHTING_ROLES: readonly string[] = ["starter", "ally"];

const close = () => send("coop_battle_close");

/** How a fight in company goes, and its end. */
export function CoopBattle() {
  const shown = useSetting("coop_battle.shown") === true;
  const role = useSetting("coop_battle.role") ?? "";
  const phase = useSetting("coop_battle.phase") || "intro";
  const outcome = useSetting("coop_battle.outcome") ?? "";
  const waiting = useSetting("coop_battle.waiting") === true;
  const name = usePlayerName("coop_battle.starter");
  const closes = shown && role === "starter" && phase === "end";
  const ownRole = FIGHTING_ROLES.includes(role) ? role : "helper";
  const title = useText(
    `coop_battle.${outcome === "" ? `title_${ownRole}` : `outcome_${outcome}`}`,
  );
  const about = useText(`coop_battle.phase_${waiting ? "waiting" : phase}`, { name });

  useStep((step) => {
    if (step === "confirm" && closes) close();
  });
  if (!shown) return null;
  return (
    <div className="coop-box battle-box">
      <p className="coop-title battle-box-title">{title}</p>
      <p className="battle-box-phase">{about}</p>
      {closes && <CoopButton text="coop_battle.close" look="low" at onPress={close} />}
    </div>
  );
}
