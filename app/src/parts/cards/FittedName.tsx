import { memo } from "react";
import { fitName, type NameRoom } from "./card-texts";

interface FittedNameProps {
  name: string;
  room?: NameRoom;
  /** Its class, which draws `tight` and `long` too. */
  look: string;
}

export const FittedName = memo(function FittedName({ name, room, look }: FittedNameProps) {
  const fitted = fitName(name, room);
  return (
    <div className={`${look} ${fitted.look}`}>
      {fitted.lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  );
});
