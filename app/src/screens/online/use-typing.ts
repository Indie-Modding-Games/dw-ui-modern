import { useEffect, useRef } from "react";
import { useQuery } from "../../contract/query";

/** How long the key that ends a field is not taken as a choice. */
const SETTLE_MS = 250;

/** The field the game takes the keyboard's letters for, "" with none. */
export function useTyping(): { field: string; settled: () => boolean } {
  const field = useQuery("online.state")?.field ?? "";
  const last = useRef(field);
  const ended = useRef(0);
  useEffect(() => {
    if (last.current !== "" && field === "") ended.current = Date.now();
    last.current = field;
  }, [field]);
  return { field, settled: () => Date.now() - ended.current > SETTLE_MS };
}

export function withoutLastLetter(text: string): string {
  return [...text].slice(0, -1).join("");
}
