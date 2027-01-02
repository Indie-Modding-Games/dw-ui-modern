import { Curve } from "../lines/Curve";
import type { Forest } from "../use-forest";
import type { MapLayout } from "./layout";

const WIDTHS = { past: 4, other: 2, next: 3 };

/** The way to the chosen form from its baby, the others it can come from, and what it can become. */
export function MapWays({
  forest: { kin, families },
  layout: { side, tiles },
  chosen,
}: {
  forest: Forest;
  layout: MapLayout;
  chosen: number;
}) {
  const line = families.line(chosen);
  const parent = line.at(-2);
  const ways = [
    ...(kin.children[chosen] ?? []).map((to) => ({ from: chosen, to, look: "next" as const })),
    ...(kin.parents[chosen] ?? [])
      .filter((from) => from !== parent)
      .map((from) => ({ from, to: chosen, look: "other" as const })),
    ...line.slice(1).map((to, at) => ({ from: line[at]!, to, look: "past" as const })),
  ];
  return (
    <>
      {ways.map(({ from, to, look }) => {
        const [start, end] = [tiles.get(from)!, tiles.get(to)!];
        return (
          <Curve
            key={`${from}.${to}`}
            from={{ x: start.x + side / 2, y: start.y }}
            to={{ x: end.x - side / 2, y: end.y }}
            width={WIDTHS[look]}
            look={look}
          />
        );
      })}
    </>
  );
}
