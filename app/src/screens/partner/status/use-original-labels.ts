import { useHostState } from "@adoriona/orion-react";
import { useText } from "../../../contract/text";
import { type PerSkin, useSkin } from "../../../skins/use-skin";

export interface OriginalLabels {
  life: string;
  /** The short names of two meters, where they are the original's. */
  discipline?: string;
  virus?: string;
}

const SHORT: PerSkin<boolean> = { pixel: true, astra: false };

/** The names the original draws in one text: discipline, life and virus. */
export function useOriginalLabels(): OriginalLabels {
  const [discipline, life = "", virus] = useText("main.status_view_labels.0001")
    .trim()
    .split(/\s+/);
  const language = useHostState("host.look")?.language;
  const short = useSkin(SHORT) && language === "en";
  return short ? { life, discipline, virus } : { life };
}
