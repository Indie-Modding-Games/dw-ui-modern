import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import { type AskAnswer, AskBox } from "./AskBox";
import { usePlayerName } from "./player-name";
import "../../styles/coop.css";

const refuse = () => send("coop_duel_answer", false);
const cancel = () => send("coop_duel_cancel");

interface Ask {
  text: string;
  answers: readonly AskAnswer[];
  onCancel: () => void;
}

const ASKS: Readonly<Record<string, Ask>> = {
  menu: {
    text: "coop_duel.menu",
    answers: [
      { text: "coop_duel.challenge", choose: () => send("coop_duel_challenge") },
      { text: "coop_duel.close", choose: cancel },
    ],
    onCancel: cancel,
  },
  invited: {
    text: "coop_duel.invited",
    answers: [
      { text: "coop_duel.accept", choose: () => send("coop_duel_answer", true) },
      { text: "coop_duel.refuse", choose: refuse },
    ],
    onCancel: refuse,
  },
  asking: {
    text: "coop_duel.asking",
    answers: [{ text: "coop_duel.cancel", choose: cancel }],
    onCancel: cancel,
  },
};

function DuelAsk({ of: { text, answers, onCancel }, counts }: { of: Ask; counts: boolean }) {
  const name = usePlayerName("coop_duel.other");
  const line = useText(text, { name });
  const seconds = Math.floor(useSetting("coop_duel.seconds") ?? 0);
  const left = useText("coop_duel.seconds", { seconds });
  const help = useText("coop_duel.help", { pick: "{prompt:confirm}", cancel: "{prompt:cancel}" });
  return (
    <AskBox
      look="duel-ask"
      answers={answers}
      onCancel={onCancel}
      help={
        <div className="coop-help">
          <PromptedText text={help} />
        </div>
      }
    >
      <p className="coop-title duel-name">{name}</p>
      <p className="ask-line">{line}</p>
      {counts && <p className="ask-line duel-seconds">{left}</p>}
    </AskBox>
  );
}

function DuelBanner() {
  const first = usePlayerName("coop_duel.first");
  const second = usePlayerName("coop_duel.second");
  const title = useText("coop_duel.watching_title", { first, second });
  const text = useText("coop_duel.watching");
  return (
    <div className="coop-box duel-banner">
      <p className="coop-title">{title}</p>
      <p className="duel-banner-text">{text}</p>
    </div>
  );
}

/** A friendly duel: to ask for it, to answer it, and what those who only watch see. */
export function CoopDuel() {
  const shown = useSetting("coop_duel.shown") === true;
  const phase = useSetting("coop_duel.phase") ?? "";
  if (!shown) return null;
  if (phase === "watching") return <DuelBanner />;
  const ask = ASKS[phase];
  return ask ? <DuelAsk key={phase} of={ask} counts={phase === "invited"} /> : null;
}
