import { PackIcon } from "../../parts/PackIcon";
import type { ChartIcon } from "./use-chart";

interface FaceProps {
  picture: ChartIcon | undefined;
  /** What it stands for, whose first letter shows when it has no picture. */
  name: string;
  size: number;
}

export function Face({ picture, name, size }: FaceProps) {
  return (
    <div className="dev-face" style={{ width: size, height: size }}>
      {picture ? <PackIcon {...picture} size={size} /> : <span>{[...name][0] ?? ""}</span>}
    </div>
  );
}
