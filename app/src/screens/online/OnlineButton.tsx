import type { ReactNode } from "react";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { NAMES } from "./letters";

/** The room of the words, by the place of the button. */
const ROOMS: PerSkin<Record<Place, number>> = {
  pixel: { status: 212, back: 236, enter: 212, create: 356, quick: 356, start: 206, leave: 330 },
  astra: { status: 240, back: 220, enter: 200, create: 330, quick: 330, start: 216, leave: 320 },
};

type Place = "status" | "back" | "enter" | "create" | "quick" | "start" | "leave";

interface OnlineButtonProps {
  text: string;
  place: Place;
  at: boolean;
  onPress: () => void;
  off?: boolean;
  icon?: ReactNode;
}

/** A button the cursor of its screen is on or not. */
export function OnlineButton({ text, place, at, onPress, off = false, icon }: OnlineButtonProps) {
  const words = useText(text);
  const letters = useSkin(NAMES);
  const room = useSkin(ROOMS)[place];
  const width = Math.min(room, textWidth(words, letters.face) * letters.size);
  return (
    <div
      className={`online-button of-${place} ${off ? "off" : ""} ${at ? "at" : ""}`}
      onClick={onPress}
    >
      <span className="entry-cursor" />
      {icon}
      <div className="button-words" style={{ width }}>
        <FitText text={words} room={room} {...letters} />
      </div>
    </div>
  );
}
