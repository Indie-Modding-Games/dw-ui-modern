import type { Answer } from "../../contract/names";

type Line = Answer<"battle.result">["lines"][number];

export interface Run {
  text: string;
  color: number;
}
export interface EndRow {
  runs: Run[];
  letters: number;
  /** Whether the text stops here until the player has read it. */
  waits: boolean;
}

const WHITE = 1;
const MOST_LINES = 10;
/** Two short rows go on one line. */
const WIDE = 30;
const MARK = /\{([^}]*)\}/;
const COLOUR = /^color:(\d+)$/;

/** The keys of the texts a line needs, in the order in which `rowsOf` reads them. */
export const keysOf = (lines: readonly Line[]): string[] =>
  lines
    .slice(0, MOST_LINES)
    .flatMap(({ name_key, subject_key, parts }) => [name_key, subject_key, ...parts.map(partKey)]);

const partKey = (part: string) => (part.startsWith("{") ? "" : part);

function append(row: EndRow, text: string, color: number): void {
  if (text === "") return;
  const last = row.runs.at(-1);
  if (last?.color === color) last.text += text;
  else row.runs.push({ text, color });
  row.letters += [...text].length;
}

function rowsOfLine(text: string, values: Readonly<Record<string, string>>): EndRow[] {
  const rows: EndRow[] = [];
  const fresh = (): EndRow => ({ runs: [], letters: 0, waits: false });
  let row = fresh();
  let color = WHITE;
  let open = true;
  text.split(MARK).forEach((piece, at) => {
    const isMark = at % 2 === 1;
    const colour = isMark ? COLOUR.exec(piece)?.[1] : undefined;
    if (colour !== undefined) color = Number(colour);
    else if (isMark && (piece === "br" || piece === "wait")) {
      rows.push({ ...row, waits: piece === "wait" });
      row = fresh();
      open = piece === "br";
    } else {
      const said = isMark ? (values[piece] ?? "") : piece;
      append(row, said, color);
      if (said !== "") open = true;
    }
  });
  if (open) rows.push({ ...row, waits: true });
  return rows;
}

function joined(rows: readonly EndRow[]): EndRow[] {
  const out: EndRow[] = [];
  for (const row of rows) {
    const last = out.at(-1);
    const both = last && last.runs.length > 0 && row.runs.length > 0;
    if (both && !last.waits && last.letters + 1 + row.letters <= WIDE) {
      append(last, " ", last.runs.at(-1)!.color);
      row.runs.forEach(({ text, color }) => append(last, text, color));
      last.waits = row.waits;
    } else {
      out.push(row);
    }
  }
  return out;
}

/** What the end says, a row at a time. */
export function rowsOf(lines: readonly Line[], texts: readonly string[]): EndRow[] {
  let at = 0;
  const next = () => texts[at++] ?? "";
  const rows = lines.slice(0, MOST_LINES).flatMap(({ parts, amount }) => {
    const values = { name: next(), subject: next(), amount: `${amount}` };
    const text = parts
      .map((part) => (next(), partKey(part) === "" ? part : texts[at - 1]))
      .join("");
    return rowsOfLine(text, values);
  });
  return joined(rows);
}
