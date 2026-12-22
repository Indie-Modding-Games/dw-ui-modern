import { command, onEvent, reuse, type CommandArgs, type EventName } from "@adoriona/orion-host";
import { useCallback, useSyncExternalStore } from "react";
import type { Answer, Argument, GameEvent, QueryName } from "./names";
import { AnswerStore, type Notify } from "./store";

interface Question {
  asking: boolean;
  again: boolean;
  text: string;
  leave: Notify[];
}

const answers = new AnswerStore<unknown>();
const questions = new Map<string, Question>();

function questionOf(key: string): Question {
  let question = questions.get(key);
  if (!question) {
    question = { asking: false, again: false, text: "", leave: [] };
    questions.set(key, question);
  }
  return question;
}

/** One question at a time; what changes meanwhile is asked again once it is answered. */
async function ask(name: QueryName, args: string, key: string): Promise<void> {
  const question = questionOf(key);
  if (question.asking) {
    question.again = true;
    return;
  }
  question.asking = true;
  do {
    question.again = false;
    await Promise.resolve();
    const reply = await command(`query.${name}`, { args } as CommandArgs<`query.${QueryName}`>);
    const text = JSON.stringify(reply);
    if (text !== question.text) {
      question.text = text;
      answers.set(key, reuse(answers.get(key), reply[0]));
    }
  } while (question.again);
  question.asking = false;
}

/** An answer is asked again on `<module>.changed`, on the event of its own name and on `on`. */
function eventsOf(name: QueryName, on: readonly GameEvent[]): Set<string> {
  return new Set([`${name.split(".")[0]}.changed`, name, ...on]);
}

const NO_EVENTS: readonly GameEvent[] = [];

function useAnswer<Name extends QueryName>(
  name: Name,
  args: readonly Argument[],
  on: readonly GameEvent[],
): [subscribe: (notify: Notify) => () => void, read: () => Answer<Name> | undefined] {
  const text = JSON.stringify(args);
  const key = name + text;
  const subscribe = useCallback(
    (notify: Notify) => {
      if (answers.listen(key, notify)) {
        const again = () => void ask(name, text, key);
        questionOf(key).leave = [...eventsOf(name, on)].map((event) =>
          onEvent(`event.${event}` as EventName, again),
        );
        again();
      }
      return () => {
        if (!answers.leave(key, notify)) return;
        for (const leave of questionOf(key).leave) leave();
      };
    },
    [name, text, key, on],
  );
  return [subscribe, () => answers.get(key) as Answer<Name> | undefined];
}

export function useQueryWith<Name extends QueryName>(
  name: Name,
  args: readonly Argument[],
  on: readonly GameEvent[] = NO_EVENTS,
): Answer<Name> | undefined {
  const [subscribe, read] = useAnswer(name, args, on);
  return useSyncExternalStore(subscribe, read);
}

const NO_ARGUMENTS: readonly Argument[] = [];

export function useQuery<Name extends QueryName>(
  name: Name,
  on?: readonly GameEvent[],
): Answer<Name> | undefined {
  return useQueryWith(name, NO_ARGUMENTS, on);
}

/** A part of an answer: the component renders again only when that part changes. */
export function useQueryPart<Name extends QueryName, Part>(
  name: Name,
  part: (answer: Answer<Name>) => Part,
  on: readonly GameEvent[] = NO_EVENTS,
): Part | undefined {
  const [subscribe, read] = useAnswer(name, NO_ARGUMENTS, on);
  return useSyncExternalStore(subscribe, () => {
    const answer = read();
    return answer === undefined ? undefined : part(answer);
  });
}
