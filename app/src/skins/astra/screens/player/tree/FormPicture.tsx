import { memo } from "react";
import type { Cell } from "../../../../../screens/pause/player/chart/use-chart";
import { SmallSpecies } from "../../../../../screens/pause/player/SmallSpecies";

interface FormPictureProps {
  form: Cell;
  size: number;
  /** The other of its two pictures. */
  second?: boolean;
}

/** A form as the player knows it: its picture, or an empty mark until they have raised it. */
export const FormPicture = memo(function FormPicture({ form, size, second }: FormPictureProps) {
  const { raised, source, left, top } = form;
  return (
    <div className="astra-form" style={{ width: size, height: size }}>
      {raised ? (
        <SmallSpecies source={source} left={left} top={top} size={size} second={second} />
      ) : (
        <div className="astra-form-unknown" />
      )}
    </div>
  );
});
