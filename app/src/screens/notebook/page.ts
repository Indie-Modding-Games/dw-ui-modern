import type { View } from "./view";

export interface PageProps {
  view: View;
  onPick: (at: number) => void;
}
