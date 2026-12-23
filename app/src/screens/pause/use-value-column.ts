import { useCallback, useMemo, useState } from "react";

/** Letters differ in width, so the longest text is not always the widest: two of them are measured. */
const RULERS = 2;

export interface ValueColumn {
  /** The longest values of the tab; each row lays them out unseen to be as wide as its widest. */
  rulers: readonly string[];
  /** A row says what its value reads, or "" once it is gone. */
  report: (name: string, text: string) => void;
}

/** The column the values of a tab share, so a long one in some language moves no other row. */
export function useValueColumn(): ValueColumn {
  const [texts, setTexts] = useState<Readonly<Record<string, string>>>({});
  const report = useCallback(
    (name: string, text: string) => setTexts((before) => ({ ...before, [name]: text })),
    [],
  );
  const rulers = useMemo(
    () => [...new Set(Object.values(texts))].sort((a, b) => b.length - a.length).slice(0, RULERS),
    [texts],
  );
  return { rulers, report };
}
