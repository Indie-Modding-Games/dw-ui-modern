import { useText } from "../contract/text";
import "../styles/description-box.css";

interface DescriptionProps {
  text: string;
  /** The key of the species the text names. */
  species?: string;
  look?: string;
}

/** What an item does; "" with no text. */
export function useDescription(text: string, species = ""): string {
  const name = useText(species);
  return useText(text, { species: name });
}

/** The strip that says what the chosen item does. */
export function DescriptionBox({ text, species, look = "" }: DescriptionProps) {
  return <div className={`description-box ${look}`}>{useDescription(text, species)}</div>;
}
