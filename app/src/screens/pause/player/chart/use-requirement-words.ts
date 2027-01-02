import { useText } from "../../../../contract/text";
import type { Words } from "./requirements";

/** What a line of a requirement says. */
export function useRequirementWords(words: Words | undefined): string {
  const name = useText(words?.name ?? "");
  const text = useText(words?.key ?? "", { ...words?.values, name });
  return text + (words?.after ?? "");
}
