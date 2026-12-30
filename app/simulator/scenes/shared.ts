/** What is over the field while the player walks. */
export const FIELD = ["hud", "care_hud"] as const;

/** The keys of a page that is at the same place in both skins. */
export const inBoth = <const Keys extends readonly string[]>(...keys: Keys) => ({
  pixel: keys,
  astra: keys,
});
