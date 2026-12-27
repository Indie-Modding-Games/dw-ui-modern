import { useEffect, useRef, useState } from "react";
import { send, useSetting } from "../../contract/game";
import { useKept } from "./kept";
import type { Words } from "./words";

export interface Said {
  words: Words;
  failed: boolean;
}

/** What the quick page does once more, with the menu that is open then. */
export interface Again {
  words: Words;
  go: (asks: Asks) => void;
}

export interface Ask {
  /** Lines of the console. */
  lines: readonly string[];
  /** What they did, read from the game once it answers; null when nothing changed. */
  outcome: () => Words | null | Promise<Words | null>;
  /** What to do once more, these same lines when left out; null keeps what there was. */
  again?: Partial<Again> | null;
}

export interface Asks {
  said: Said | null;
  last: Again | null;
  run: (ask: Ask) => void;
  refuse: (key: string) => void;
  say: (words: Words) => void;
}

/** What the menu asks the game to do, and what came of the last thing. */
export function useAsks(): Asks {
  const [said, setSaid] = useState<Said | null>(null);
  const [last, setLast] = useKept<Again | null>("last", null);
  const asked = useRef<Ask | null>(null);
  const answer = useSetting("dev_menu.answer");

  const tell = (ask: Ask, words: Words | null) => {
    setSaid({ words: words ?? { key: "dev_menu.not_done" }, failed: words === null });
    if (words && ask.again !== null) {
      setLast({ words, go: (asks) => asks.run(ask), ...ask.again });
    }
  };

  useEffect(() => {
    if (!asked.current) return undefined;
    // The values of the answer are all in a frame later.
    const frame = requestAnimationFrame(() => {
      const ask = asked.current;
      asked.current = null;
      if (ask) void Promise.resolve(ask.outcome()).then((words) => tell(ask, words));
    });
    return () => cancelAnimationFrame(frame);
  }, [answer]);

  return {
    said,
    last,
    run: (ask) => {
      ask.lines.forEach((line) => send("dev_menu_run", line));
      asked.current = ask;
    },
    refuse: (key) => {
      asked.current = null;
      setSaid({ words: { key }, failed: true });
    },
    say: (words) => setSaid({ words, failed: false }),
  };
}
