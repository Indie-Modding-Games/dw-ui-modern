import { useHostState } from "@adoriona/orion-react";
import { type Control, useControl } from "../contract/game";
import "../styles/key-face.css";
import { capOf, isFace } from "./key-art";
import { Key } from "./Prompt";
import { isDrawn } from "./SmallKey";
import { usePicture } from "./Sprite";

/** Whether a row with little room gives a button its short sign: on a pad, when its name is long. */
export const isShortened = (control: Control, device: string | undefined): boolean =>
  device === "gamepad" && !isFace(control) && isDrawn(control);

/** A key for a row with little room: a pad's button with a long name shows its sign. */
export function FlatKey({ action }: { action: string }) {
  const device = useHostState("host.device");
  const control = useControl(action);
  const shortened = isShortened(control, device);
  const { text, sign } = capOf(control);
  const picture = usePicture(shortened ? sign : "");
  if (!shortened) return <Key action={action} />;
  return (
    <span className="key">
      {text}
      {picture && <img className="cap-sign" src={picture.src} />}
    </span>
  );
}
