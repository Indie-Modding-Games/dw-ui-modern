import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import type { Face } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";

type Held = "left" | "center" | "right";
type Slot = readonly [room: number, held: Held];

export type FieldName =
  | "name"
  | "species"
  | "food"
  | "active"
  | "age"
  | "weight"
  | "battles"
  | "mistakes"
  | "lifetime"
  | "evolution";

/** The room of the label and of the value of each field, in dp. */
const ROOMS: PerSkin<Readonly<Record<FieldName, readonly [Slot, Slot]>>> = {
  pixel: {
    name: [
      [230, "left"],
      [206, "left"],
    ],
    species: [
      [250, "left"],
      [230, "left"],
    ],
    food: [
      [250, "left"],
      [226, "left"],
    ],
    active: [
      [160, "left"],
      [134, "center"],
    ],
    age: [
      [116, "left"],
      [82, "center"],
    ],
    weight: [
      [116, "left"],
      [82, "center"],
    ],
    battles: [
      [128, "left"],
      [94, "center"],
    ],
    mistakes: [
      [128, "left"],
      [94, "center"],
    ],
    lifetime: [
      [262, "left"],
      [232, "left"],
    ],
    evolution: [
      [262, "left"],
      [232, "left"],
    ],
  },
  astra: {
    name: [
      [112, "right"],
      [200, "left"],
    ],
    species: [
      [112, "right"],
      [194, "left"],
    ],
    food: [
      [340, "left"],
      [316, "left"],
    ],
    active: [
      [112, "left"],
      [112, "left"],
    ],
    age: [
      [60, "right"],
      [82, "right"],
    ],
    weight: [
      [80, "right"],
      [62, "right"],
    ],
    battles: [
      [144, "left"],
      [80, "right"],
    ],
    mistakes: [
      [144, "left"],
      [80, "right"],
    ],
    lifetime: [
      [250, "left"],
      [230, "right"],
    ],
    evolution: [
      [250, "left"],
      [230, "right"],
    ],
  },
};

const LABEL = 26;
const VALUE: PerSkin<{ face: Face; size: number }> = {
  pixel: { face: "body", size: 30 },
  astra: { face: "small", size: 26 },
};

interface FieldProps {
  name: FieldName;
  label: string;
  value: string;
  look?: string;
}

/** What a value is, and the box with the value; the skins say where each one goes. */
export function Field({ name, label, value, look = "" }: FieldProps) {
  const [[labelRoom, labelHeld], [room, held]] = useSkin(ROOMS)[name];
  const letters = useSkin(VALUE);
  return (
    <>
      <div className={`field-label ${name} held-${labelHeld}`}>
        <FitText
          text={useText(label)}
          room={labelRoom}
          size={LABEL}
          face="small"
          held={labelHeld}
        />
      </div>
      <div className={`field ${name} held-${held} ${look}`}>
        <FitText text={value} room={room} {...letters} held={held} />
      </div>
    </>
  );
}
