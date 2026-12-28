import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";

const LABELS = "main.main_menu_save_labels";
const MESSAGES = "main.main_menu_save_messages";
const TECHNIQUES = [`${MESSAGES}.0013`, `${MESSAGES}.0014`, `${MESSAGES}.0015`];

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="machine-stat">
      <span className="machine-stat-label">{useText(label)}</span>
      <span className="machine-stat-value">{value}</span>
    </div>
  );
}

const Technique = ({ label, name }: { label: string; name: string }) => (
  <Stat label={label} value={useText(name)} />
);

/** The partner about to be kept. */
export function MachineStats() {
  const techniques = usePlaces("save_machine.technique.<n>.name");
  return (
    <div className="machine-box machine-stats">
      <Stat label={`${LABELS}.0007`} value={useSetting("save_machine.name") ?? ""} />
      <Stat label={`${LABELS}.0008`} value={useText(useSetting("save_machine.species") ?? "")} />
      <Stat label={`${LABELS}.0009`} value={useSetting("save_machine.hp") ?? 0} />
      <Stat label={`${LABELS}.0010`} value={useSetting("save_machine.mp") ?? 0} />
      <Stat label={`${LABELS}.0011`} value={useSetting("save_machine.offense") ?? 0} />
      <Stat label={`${LABELS}.0012`} value={useSetting("save_machine.defense") ?? 0} />
      {TECHNIQUES.map((label, at) => (
        <Technique key={label} label={label} name={techniques.text(`${at}`)} />
      ))}
    </div>
  );
}
