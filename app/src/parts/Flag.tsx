import { useText } from "../contract/text";
import { usePicture } from "./Sprite";

interface FlagProps {
  /** The code of the language. */
  of: string;
  /** The class that gives it its size. */
  look: string;
  /** Keeps its place when the packs have no flag for it. */
  held?: boolean;
}

export function Flag({ of: code, look, held = false }: FlagProps) {
  const asset = useText(`language.flag.${code}`);
  const flag = usePicture(asset && `/${asset}`);
  if (flag) return <img className={look} src={flag.src} />;
  return held ? <div className={look} /> : null;
}
