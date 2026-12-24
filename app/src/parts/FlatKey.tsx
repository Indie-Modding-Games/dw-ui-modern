import { type Control, useControl } from "../contract/game";
import "../styles/key-face.css";
import { capOf } from "./key-art";
import { Key } from "./Prompt";
import { isDrawn } from "./SmallKey";
import { usePicture } from "./Sprite";

const SHORTENED = ["button", "stick"];

/** Whether a row with little room gives a control its short sign: a pad's button with a long name. */
export const isShortened = (control: Control): boolean =>
  SHORTENED.includes(control.kind) && isDrawn(control);

/** A key for a row with little room: a pad's button with a long name shows its sign. */
export function FlatKey({ action }: { action: string }) {
  const control = useControl(action);
  const shortened = isShortened(control);
  const { text, sign } = capOf(control);
  const picture = usePicture(shortened ? sign : "");
  if (!shortened) return <Key action={action} />;
  return (
    <span className="key">
      {text || (!picture && control.label)}
      {picture && <img className="cap-sign" src={picture.src} />}
    </span>
  );
}
