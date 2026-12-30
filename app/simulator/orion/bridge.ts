/** Where Orion's DOM mode calls the simulator, and where it is called: vite/orion-dom.ts writes the calls into it. */
interface Bridge {
  /** Gives the focus to a node, or takes it away. */
  __simulatorFocus?: (node: Node | undefined) => void;
  /** The rules that an element may match. */
  __simulatorRules?: <Rule extends { selector: string }>(
    rules: readonly Rule[],
    element: Element,
  ) => readonly Rule[];
  /** The file of a picture. */
  __simulatorPicture?: (source: string) => string;
  /** Orion's own: something happened to an element. */
  __orionDispatch?: (id: number, type: string, x: number, y: number, value?: string) => void;
}

export const bridge = globalThis as Bridge;
