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

/** The game answered that there is nothing, which is not the same as no answer yet. */
const NOTHING: unique symbol = Symbol("nothing");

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
      answers.set(key, reply.length === 0 ? NOTHING : reuse(answers.get(key), reply[0]));
    }
  } while (question.again);
  question.asking = false;
}

const listen = (events: readonly string[], ask: () => void) =>
  events.map((event) => onEvent(`event.${event}` as EventName, ask));

const NO_EVENTS: readonly GameEvent[] = [];

/**
 * An answer is asked again on `<module>.changed`, on the event of its own name, on `on` and each
 * time a component starts to read it: not all that the game answers has an event.
 */
function useAnswer<Name extends QueryName>(
  name: Name,
  args: readonly Argument[],
  on: readonly GameEvent[],
): [
  subscribe: (notify: Notify) => () => void,
  read: () => Answer<Name> | typeof NOTHING | undefined,
] {
  const text = JSON.stringify(args);
  const key = name + text;
  const extra = on.join();
  const subscribe = useCallback(
    (notify: Notify) => {
      const again = () => void ask(name, text, key);
      if (answers.listen(key, notify)) {
        questionOf(key).leave = listen([`${name.split(".")[0]}.changed`, name], again);
      }
      const own = listen(extra === "" ? [] : extra.split(","), again);
      again();
      return () => {
        for (const leave of own) leave();
        if (!answers.leave(key, notify)) return;
        const question = questionOf(key);
        for (const leave of question.leave) leave();
        if (answers.get(key) !== NOTHING) return;
        answers.set(key, undefined);
        question.text = "";
      };
    },
    [name, text, key, extra],
  );
  return [subscribe, () => answers.get(key) as Answer<Name> | typeof NOTHING | undefined];
}

export function useQueryWith<Name extends QueryName>(
  name: Name,
  args: readonly Argument[],
  on: readonly GameEvent[] = NO_EVENTS,
): Answer<Name> | undefined {
  const [subscribe, read] = useAnswer(name, args, on);
  return useSyncExternalStore(subscribe, () => {
    const answer = read();
    return answer === NOTHING ? undefined : answer;
  });
}

/** Like `useQuery`, with null once the game answered that there is nothing. */
export function useQueryOrNull<Name extends QueryName>(
  name: Name,
): Answer<Name> | null | undefined {
  const [subscribe, read] = useAnswer(name, NO_ARGUMENTS, NO_EVENTS);
  return useSyncExternalStore(subscribe, () => {
    const answer = read();
    return answer === NOTHING ? null : answer;
  });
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
    return answer === undefined || answer === NOTHING ? undefined : part(answer);
  });
}
