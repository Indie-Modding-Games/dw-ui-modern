import { useCallback, useMemo, useState } from "react";

export interface ValueColumn {
  /** What the values of the tab read now. */
  texts: readonly string[];
  /** A row says what its value reads, or "" once it is gone. */
  report: (name: string, text: string) => void;
}

/** The column the values of a tab share, so a long one in some language moves no other row. */
export function useValueColumn(): ValueColumn {
  const [read, setRead] = useState<Readonly<Record<string, string>>>({});
  const report = useCallback(
    (name: string, text: string) => setRead((before) => ({ ...before, [name]: text })),
    [],
  );
  const texts = useMemo(() => Object.values(read), [read]);
  return { texts, report };
}
