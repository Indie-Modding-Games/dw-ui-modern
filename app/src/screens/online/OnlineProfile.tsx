import { useHostState } from "@adoriona/orion-react";
import { useState } from "react";
import { act, closeScreen, cue, openScreen, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { OnlineBack } from "../../parts/OnlineBack";
import { Prompts } from "../../parts/Prompt";
import { TextFieldPrompts } from "../../parts/TextFieldPrompts";
import type { Letters } from "../../parts/FitLabel";
import { OnlineButton } from "./OnlineButton";
import { OnlineIcon } from "./OnlineIcon";
import { IconRow, NameRow, type Profile, RecordRow, RelayRow } from "./ProfileRows";
import { SMALL, TITLE } from "./letters";
import { useTyping, withoutLastLetter } from "./use-typing";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { Scrim } from "../../parts/Scrim";
import "../../styles/online.css";
import "../../styles/online-profile.css";

const ROWS = ["name", "icon", "relay", "back"] as const;
type Row = (typeof ROWS)[number];

/** The head: the side of the icon, the letters of the name and the record and their room. */
const HEAD: PerSkin<{ icon: number; name: Letters; nameRoom: number; recordRoom: number }> = {
  pixel: { icon: 66, name: { face: "body", size: 36 }, nameRoom: 440, recordRoom: 240 },
  astra: { icon: 76, name: TITLE, nameRoom: 440, recordRoom: 220 },
};

function ProfileHead({ profile }: { profile: Profile }) {
  const record = useText("online.hub.record", { wins: profile.wins, losses: profile.losses });
  const { icon, name, nameRoom, recordRoom } = useSkin(HEAD);
  return (
    <div className="online-head">
      <OnlineIcon name={profile.icon} size={icon} />
      <div className="profile-name">
        <FitText text={profile.name} room={nameRoom} {...name} />
      </div>
      <div className="online-record">
        <FitText text={record} room={recordRoom} {...SMALL} held="right" />
      </div>
    </div>
  );
}

function ProfileNotice() {
  const key = useQuery("online.state")?.notice_key ?? "";
  const text = useText(key);
  return key === "" ? null : <div className="online-toast profile-notice">{text}</div>;
}

function leave() {
  act("online.dismiss");
  closeScreen("online_profile");
  openScreen("online_hub");
}

function ProfilePanel({ profile }: { profile: Profile }) {
  const icons = useQuery("online.icons") ?? [];
  const { field, settled } = useTyping();
  const editing = field === "name";
  const gamepad = useHostState("host.device") === "gamepad";
  const [at, setAt] = useState<Row>("name");
  const savedNote = useText("online.profile.saved_note");

  const keepTyped = () => {
    if (editing) act("online.save_name");
  };
  const press: Readonly<Record<Row, () => void>> = {
    name: () => {
      if (editing) return keepTyped();
      act("online.dismiss");
      act("online.edit", "name");
    },
    icon: () => {},
    relay: () => {
      keepTyped();
      act("online.dismiss");
      act("online.set_relay_only", !profile.relay_only);
    },
    back: () => {
      keepTyped();
      leave();
    },
  };
  const click = (row: Row) => () => {
    setAt(row);
    press[row]();
  };
  const pickIcon = (index: number) => {
    const icon = icons[index];
    if (icon) act("online.set_icon", icon.id);
  };

  const type = (step: string) => {
    if (step === "cancel") {
      if (profile.draft === "") act("online.edit", null);
      else act("online.set_name_draft", withoutLastLetter(profile.draft));
    } else if (step === "confirm" && gamepad) act("online.save_name");
  };
  const walk = (by: number) => {
    const row = ROWS[ROWS.indexOf(at) + by];
    act("online.dismiss");
    if (!row) return;
    setAt(row);
    cue("move");
  };
  const turn = (by: number) => {
    if (at === "relay") press.relay();
    if (at === "icon") pickIcon(icons.findIndex(({ id }) => id === profile.icon) + by);
  };
  const steps: Readonly<Record<string, () => void>> = {
    cancel: leave,
    confirm: () => settled() && press[at](),
    up: () => walk(-1),
    down: () => walk(1),
    left: () => turn(-1),
    right: () => turn(1),
  };
  useStep((step) => (editing ? type(step) : steps[step]?.()));

  return (
    <Scrim look="scrim online" back={<OnlineBack />}>
      <div className="online-panel online-profile">
        <span className="online-title">{useText("online.profile_title")}</span>
        <ProfileHead profile={profile} />
        <NameRow profile={profile} editing={editing} at={at === "name"} onPress={click("name")} />
        <IconRow
          icons={icons}
          picked={profile.icon}
          at={at === "icon"}
          onPick={(index) => {
            keepTyped();
            setAt("icon");
            pickIcon(index);
          }}
        />
        <RelayRow on={profile.relay_only} at={at === "relay"} onPress={click("relay")} />
        <RecordRow wins={profile.wins} losses={profile.losses} />
        <p className="saved-note">{savedNote}</p>
        <OnlineButton text="online.back" place="back" at={at === "back"} onPress={click("back")} />
        <ProfileNotice />
        <Prompts>
          <TextFieldPrompts
            editing={editing}
            confirm="online.accept"
            keep="online.profile.save"
            cancel="online.back"
          />
        </Prompts>
      </div>
    </Scrim>
  );
}

/** The name, the icon and the connection the player has with others. */
export function OnlineProfile() {
  const profile = useQuery("online.profile");
  return profile ? <ProfilePanel profile={profile} /> : null;
}
