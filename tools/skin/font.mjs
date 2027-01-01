// How wide the letters of a font are, for the texts are measured without drawing them (app/src/parts/text-width.ts).
import { readFileSync } from "node:fs";

/** In sizes of the letters, what each font of a skin advances with every one. */
export const ADVANCES = { body: 9 / 15, small: 7 / 13 };
const LETTERS = "ABCXYZabcilmxyz0123456789.,:!?/+-";

function tablesOf(font) {
  const count = font.readUInt16BE(4);
  return new Map(
    Array.from({ length: count }, (_, at) => {
      const row = 12 + 16 * at;
      return [font.toString("latin1", row, row + 4), font.readUInt32BE(row + 8)];
    }),
  );
}

/** The glyph of a letter, by the format 4 of cmap, which every font for Windows has. */
function glyphs(font, cmap) {
  const count = font.readUInt16BE(cmap + 2);
  const table = Array.from(
    { length: count },
    (_, at) => cmap + font.readUInt32BE(cmap + 8 + 8 * at),
  ).find((start) => font.readUInt16BE(start) === 4);
  if (table === undefined) return undefined;
  const size = font.readUInt16BE(table + 6);
  const [ends, starts] = [table + 14, table + 16 + size];
  const [deltas, offsets] = [starts + size, starts + 2 * size];
  return (code) => {
    for (let at = 0; at < size; at += 2) {
      if (code > font.readUInt16BE(ends + at)) continue;
      const start = font.readUInt16BE(starts + at);
      if (code < start) return 0;
      const offset = font.readUInt16BE(offsets + at);
      const delta = font.readUInt16BE(deltas + at);
      if (offset === 0) return (code + delta) & 0xffff;
      const glyph = font.readUInt16BE(offsets + at + offset + 2 * (code - start));
      return glyph && (glyph + delta) & 0xffff;
    }
    return 0;
  };
}

/** How many wrong letters are enough to see what is wrong. */
const SAID = 4;

/** The letters that do not advance as the screens count on, each with what it does; or why it cannot be told. */
export function wrongLetters(file, advance) {
  const font = readFileSync(file);
  const tables = tablesOf(font);
  if (!["cmap", "head", "hhea", "hmtx"].every((name) => tables.has(name)))
    return "it is not a TrueType font";
  const glyphOf = glyphs(font, tables.get("cmap"));
  if (!glyphOf) return "its letters have no table that Windows reads (cmap format 4)";
  const unit = font.readUInt16BE(tables.get("head") + 18);
  const widths = font.readUInt16BE(tables.get("hhea") + 34);
  const wrong = [...LETTERS].flatMap((letter) => {
    const glyph = glyphOf(letter.codePointAt(0));
    if (!glyph) return [`${letter} is missing`];
    const width = font.readUInt16BE(tables.get("hmtx") + 4 * Math.min(glyph, widths - 1)) / unit;
    return Math.abs(width - advance) > 0.005 ? [`${letter} takes ${width.toFixed(3)}`] : [];
  });
  const more = wrong.length > SAID ? ` and ${wrong.length - SAID} more` : "";
  return wrong.length ? wrong.slice(0, SAID).join(", ") + more : undefined;
}
