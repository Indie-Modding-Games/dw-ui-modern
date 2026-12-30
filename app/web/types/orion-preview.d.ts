// What the page uses of Orion's preview. Its sources need the WASM core, which the page leaves out.
export interface DomPreview {
  idOf(node: Node | null): number | undefined;
}

export function startDom(options: {
  root: HTMLElement;
  errors: HTMLElement;
  fonts: { url: string; family: string; weight: number }[];
}): Promise<DomPreview>;
