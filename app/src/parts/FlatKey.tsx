import { type Control, useControl } from "../contract/game";
import "../styles/key-face.css";
import { arrowOf, capOf } from "./key-art";
import { Key } from "./Prompt";
import { isDrawn } from "./SmallKey";
import { usePicture } from "./Sprite";

const SHORTENED = ["button", "stick"];

/** Whether a hint gives a control its short sign: a pad's button with a long name, or a key of a direction. */
export const isShortened = (control: Control): boolean =>
  isDrawn(control) && (SHORTENED.includes(control.kind) || arrowOf(control) !== "");

/** A key with its short sign when its name is too long for a hint. */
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
