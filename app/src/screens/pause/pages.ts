export type Page = "main" | "player" | "city" | "perks" | "minimap" | "options";

export interface PageProps {
  /** The entry the focus starts on; the page chooses without one. */
  first?: string | undefined;
  onOpen: (page: Page) => void;
  onBack: () => void;
}
