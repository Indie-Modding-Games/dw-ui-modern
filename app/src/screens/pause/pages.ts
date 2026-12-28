export type Page = "main" | "player" | "minimap" | "options";

export interface PageProps {
  /** The page the player comes back from. */
  left: Page | null;
  onOpen: (page: Page) => void;
  onBack: () => void;
}
