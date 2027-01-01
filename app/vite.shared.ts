import { fontFile } from "./skin-package/active.ts";
import gameFonts from "./game-fonts.json" with { type: "json" };

/** The fonts of the pack, the default one first. */
export const FONTS = [
  { file: "../build/fonts/noto_sans.ttf", family: "Noto Sans", weight: 400 },
  { file: "../build/fonts/noto_sans_bold.ttf", family: "Noto Sans", weight: 700 },
  // They have one weight, which they give for bold as well.
  { file: fontFile("body", "fonts/pixel_body.ttf"), family: "Pixel Body", weight: 400 },
  { file: fontFile("small", "fonts/pixel_small.ttf"), family: "Pixel Small", weight: 400 },
  // Astra writes with Saira, which a package's own fonts also take the place of. The small text has a name of its own.
  {
    file: fontFile("body", "fonts/saira_semi_condensed_medium.ttf"),
    family: "Saira",
    weight: 400,
  },
  {
    file: fontFile("body", "fonts/saira_semi_condensed_semi_bold.ttf"),
    family: "Saira",
    weight: 700,
  },
  {
    file: fontFile("small", "fonts/saira_semi_condensed_medium.ttf"),
    family: "Saira Small",
    weight: 400,
  },
  // The letters of the languages' own names, which the first start shows before a language is chosen.
  ...gameFonts.map(({ id, family, weight }) => ({
    file: `fonts/${id.split("/").at(-1)}.otf`,
    family,
    weight,
  })),
];
