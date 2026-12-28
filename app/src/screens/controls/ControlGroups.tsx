import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { Key } from "../../parts/Prompt";
import { groupKey } from "./action-names";
import type { Group } from "./groups";
import { useSizes } from "./sizes";

interface GroupTabProps {
  name: string;
  shown: boolean;
  room: number;
  onPick: () => void;
}

function GroupTab({ name, shown, room, onPick }: GroupTabProps) {
  return (
    <div className={`control-group ${shown ? "shown" : ""}`} onClick={onPick}>
      <FitText text={useText(groupKey(name))} room={room} size={useSizes().letters} face="small" />
    </div>
  );
}

interface ControlGroupsProps {
  groups: readonly Group[];
  shown: number;
  /** The width of a group's name, in dp. */
  room: number;
  onPick: (at: number) => void;
}

export function ControlGroups({ groups, shown, room, onPick }: ControlGroupsProps) {
  return (
    <div className="control-groups">
      <Key action="tab_previous" />
      {groups.map(({ name }, at) => (
        <GroupTab
          key={name}
          name={name}
          shown={at === shown}
          room={room}
          onPick={() => onPick(at)}
        />
      ))}
      <Key action="tab_next" />
    </div>
  );
}
