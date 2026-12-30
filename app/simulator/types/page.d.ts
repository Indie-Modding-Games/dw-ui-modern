declare module "virtual:simulator-content" {
  export const fonts: { url: string; family: string; weight: number }[];
  /** The files of the player's own content that the page may ask for; none in the page that is published. */
  export const pictures: ReadonlySet<string>;
}

declare module "*.svg" {
  const url: string;
  export default url;
}

declare module "*.css?raw" {
  const text: string;
  export default text;
}

/** What the page uses of Vite. */
interface ImportMeta {
  glob<Content>(files: string, options: { import: string }): Record<string, () => Promise<Content>>;
}
