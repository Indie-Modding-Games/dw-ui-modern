import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/computer-notices.css";

const MOST = 5;

const partsOf = (text: string | null | undefined) => (text ?? "").split("|").filter(Boolean);

/** An effect a pack adds may have no text of its own. */
function useEffectName(id: string): string {
  const key = `stream_effects.${id}`;
  const text = useText(id === "" ? "" : key);
  return text === "" || text === key ? id : text;
}

function Choice({ number, id, votes }: { number: number; id: string; votes: string }) {
  return (
    <div className="vote">
      <span>{`${number}. ${useEffectName(id)}`}</span>
      <span className="votes">{votes}</span>
    </div>
  );
}

/** What the people who watch vote for, and what they chose last. */
export function StreamNotice() {
  const seconds = useSetting("stream.seconds") ?? 0;
  const tallies = partsOf(useSetting("stream.tallies"));
  const choices = partsOf(useSetting("stream.choices")).slice(0, MOST);
  const [fired = "", who] = partsOf(useSetting("stream.fired"));
  const name = useEffectName(fired);
  const vote = useText("stream_effects.vote");
  const chosen = useText("stream_effects.fired");
  return (
    <SafeArea>
      <div className="computer-notice stream">
        <span className="computer-notice-title">{`${vote} · ${seconds} s`}</span>
        {choices.map((id, at) => (
          <Choice key={at} number={at + 1} id={id} votes={tallies[at] ?? "0"} />
        ))}
        {fired !== "" && (
          <span className="vote-fired">{`${chosen} ${name}${who ? ` (${who})` : ""}`}</span>
        )}
      </div>
    </SafeArea>
  );
}
