import { useState } from "react";
import { act, cue, useStep } from "../../contract/game";
import { useText } from "../../contract/text";

interface Option {
  text: string;
  hint?: string;
  choose?: () => void;
}

const host = (listed: boolean) => () => act("online.host", listed);

/** The last option of each is the one cancel takes. */
const DIALOGS = {
  create: {
    title: "online.create.title",
    text: "",
    options: [
      { text: "online.create.public", hint: "online.create.public_hint", choose: host(true) },
      { text: "online.create.private", hint: "online.create.private_hint", choose: host(false) },
      { text: "online.create.cancel" },
    ],
  },
  quick: {
    title: "online.quick.none",
    text: "online.quick.create",
    options: [{ text: "common.yes", choose: host(true) }, { text: "common.no" }],
  },
} satisfies Record<string, { title: string; text: string; options: Option[] }>;
export type DialogName = keyof typeof DIALOGS;

function OptionRow({ of, at, onPress }: { of: Option; at: boolean; onPress: () => void }) {
  const name = useText(of.text);
  const hint = useText(of.hint ?? "");
  return (
    <div className={`dialog-option choice ${at ? "at" : ""}`} onClick={onPress}>
      <span className="entry-cursor" />
      <span className="option-name">{name}</span>
      {of.hint && <span className="option-hint">{hint}</span>}
    </div>
  );
}

interface RoomDialogProps {
  name: DialogName;
  settled: () => boolean;
  onClose: () => void;
}

/** A question over the rooms. */
export function RoomDialog({ name, settled, onClose }: RoomDialogProps) {
  const { title, text } = DIALOGS[name];
  const options: readonly Option[] = DIALOGS[name].options;
  const [at, setAt] = useState(0);
  const about = useText(text);
  const choose = (option: Option | undefined) => {
    onClose();
    if (name === "quick") act("online.dismiss");
    option?.choose?.();
  };
  const walk = (to: number) => {
    if (!options[to]) return;
    setAt(to);
    cue("move");
  };
  useStep((step) => {
    if (step === "up") walk(at - 1);
    else if (step === "down") walk(at + 1);
    else if (step === "confirm" && settled()) choose(options[at]);
    else if (step === "cancel") choose(options.at(-1));
  });
  return (
    <div className="room-dialog">
      <p className="room-dialog-title">{useText(title)}</p>
      {text !== "" && <p className="room-dialog-text">{about}</p>}
      {options.map((option, index) => (
        <OptionRow key={option.text} of={option} at={index === at} onPress={() => choose(option)} />
      ))}
    </div>
  );
}
