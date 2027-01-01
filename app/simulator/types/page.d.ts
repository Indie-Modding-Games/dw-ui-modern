declare module "virtual:simulator-content" {
  export const fonts: { url: string; family: string; weight: number }[];
  /** The pictures that the page may ask for. */
  export const pictures: ReadonlySet<string>;
  /** The player's own content is among them: never in the page that is published. */
  export const own: boolean;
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
