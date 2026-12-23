import "../styles/text-colors.css";
import { Key } from "./Prompt";

/** The marks a text can have for a key: `{prompt:<action>}`, or the button the original's text names. */
const MARKS = /\{prompt:([\w.]+)\}|X button|[△✕×○□]/g;
const BUTTONS: Readonly<Record<string, string>> = {
  "X button": "confirm",
  "△": "confirm",
  "✕": "confirm",
  "×": "menu",
  "○": "alt",
  "□": "extra",
};

type Piece = { text: string } | { action: string };

function piecesOf(text: string, originalButtons: boolean): Piece[] {
  const pieces: Piece[] = [];
  let from = 0;
  for (const mark of text.matchAll(MARKS)) {
    const action = mark[1] ?? (originalButtons ? BUTTONS[mark[0]] : undefined);
    if (action === undefined) continue;
    if (mark.index > from) pieces.push({ text: text.slice(from, mark.index) });
    pieces.push({ action });
    from = mark.index + mark[0].length;
  }
  if (from < text.length) pieces.push({ text: text.slice(from) });
  return pieces;
}

interface PromptedTextProps {
  text: string;
  /** The number of a colour of the original's text. */
  color?: number;
  /** Whether a button the text names is one of the original's pad. */
  originalButtons?: boolean;
}

/** A text with the keys it names drawn as keys. */
export function PromptedText({ text, color, originalButtons = false }: PromptedTextProps) {
  return (
    <>
      {piecesOf(text, originalButtons).map((piece, at) =>
        "action" in piece ? (
          <Key key={at} action={piece.action} />
        ) : (
          <span key={at} className={color === undefined ? undefined : `text-color-${color}`}>
            {piece.text}
          </span>
        ),
      )}
    </>
  );
}
