import type { Answer, Row } from "../../contract/names";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { NAMES } from "./letters";
import { OnlineIcon } from "./OnlineIcon";

export type Profile = NonNullable<Answer<"online.profile">>;

interface RowProps {
  at: boolean;
  onPress: () => void;
}

const LABEL_ROOM = 190;
const CHOICE: PerSkin<number> = { pixel: 42, astra: 40 };

function Label({ text }: { text: string }) {
  return (
    <div className="profile-label">
      <FitText text={text} room={LABEL_ROOM} {...useSkin(NAMES)} />
    </div>
  );
}

const lookOf = (at: boolean) => `profile-row choice ${at ? "at" : ""}`;

export function NameRow({
  profile,
  editing,
  at,
  onPress,
}: RowProps & { profile: Profile; editing: boolean }) {
  const label = useText("online.profile.name");
  const hint = useText(editing ? "online.profile.name_editing" : "online.profile.name_hint");
  const byDefault = !editing && !profile.named;
  return (
    <>
      <div className={lookOf(at)} onClick={onPress}>
        <Label text={label} />
        <div className={`typed-name ${editing ? "editing" : ""} ${byDefault ? "by-default" : ""}`}>
          <span>{editing ? profile.draft : profile.name}</span>
          {editing && <span className="caret">_</span>}
        </div>
      </div>
      <p className="profile-hint of-name">{hint}</p>
    </>
  );
}

interface IconRowProps {
  icons: readonly Row<"online.icons">[];
  picked: string;
  at: boolean;
  onPick: (index: number) => void;
}

export function IconRow({ icons, picked, at, onPick }: IconRowProps) {
  const label = useText("online.profile.icon");
  const side = useSkin(CHOICE);
  const name = useText(icons.find(({ id }) => id === picked)?.label_key ?? "");
  const lookOfIcon = (id: string) => (id === picked ? `selected ${at ? "at" : ""}` : "");
  return (
    <div className="profile-row icons">
      <Label text={label} />
      {icons.map(({ id }, index) => (
        <div key={id} className={`icon-choice ${lookOfIcon(id)}`} onClick={() => onPick(index)}>
          <OnlineIcon name={id} size={side} />
        </div>
      ))}
      <span className="icon-name">{name}</span>
    </div>
  );
}

export function RelayRow({ on, at, onPress }: RowProps & { on: boolean }) {
  const label = useText("online.profile.relay");
  const value = useText(on ? "online.profile.relay_on" : "online.profile.relay_off");
  const hint = useText("online.profile.relay_hint");
  return (
    <>
      <div className={lookOf(at)} onClick={onPress}>
        <Label text={label} />
        <span className={`relay-value ${on ? "on" : ""}`}>{value}</span>
      </div>
      <p className="profile-hint">{hint}</p>
    </>
  );
}

export function RecordRow({ wins, losses }: { wins: number; losses: number }) {
  const label = useText("online.profile.record");
  const won = useText("online.profile.wins");
  const lost = useText("online.profile.losses");
  return (
    <div className="profile-row">
      <Label text={label} />
      <span className="tally-name">{won}</span>
      <span className="tally">{wins}</span>
      <span className="tally-name">{lost}</span>
      <span className="tally">{losses}</span>
    </div>
  );
}
