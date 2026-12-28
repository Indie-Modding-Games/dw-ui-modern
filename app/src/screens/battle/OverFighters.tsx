import type { Answer, GameEvent } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText, useTexts } from "../../contract/text";
import { ArrowMark } from "../../parts/ArrowMark";
import { FloatingNumber } from "../../parts/FloatingNumber";
import { type Box, boxOf, clearSpot, type Room } from "./clear-spot";
import { useInsets, useWindow } from "../../contract/safe-area";
import { HUD_LOOKS, hudBoxes } from "./hud-boxes";
import { LIFE_LOOKS, LifeBar, lifeBarBox } from "./LifeBar";
import { useSkin } from "../../skins/use-skin";

type Number = Answer<"battle.numbers">[number];
type Fighter = Answer<"battle.fighters">[number];
type Bars = Answer<"battle.hp_bars">["bars"];

const OVERLAYS: readonly GameEvent[] = ["battle.overlays"];
const PIXEL = 3;
const DIGIT = 24;
const ARROW = 24;
/** A number belongs to its fighter: it goes two digits aside at most. */
const NUMBER_REACH = 48;
const SHOUT = { letter: 36, height: 48, edge: 140, glyph: 12 };

const KINDS: Readonly<Record<string, "poison" | "gain">> = { poison: "poison", gain: "gain" };

function useRoom(): Room {
  const window = useWindow();
  const fighters = useQuery("battle.fighters") ?? [];
  const allies = useQuery("battle.allies")?.length ?? 0;
  const led = useQuery("battle.folder")?.active === true;
  const width = window?.width ?? 0;
  const height = window?.height ?? 0;
  const orders = useQuery("battle.commands")?.length ?? 0;
  const look = useSkin(HUD_LOOKS);
  const { left, top, right, bottom } = useInsets();
  const inside = { width: width - left - right, height: height - top - bottom };
  const taken = hudBoxes({
    ...inside,
    enemies: fighters.length - 1,
    allies,
    led,
    orders,
    look,
  }).map((box) => ({
    left: box.left + left,
    top: box.top + top,
    right: box.right + left,
    bottom: box.bottom + top,
  }));
  return { width, height, taken };
}

/** Places boxes one after another, each clear of the ones before. */
class Places {
  readonly #room: Room;
  readonly #taken: Box[];

  constructor(room: Room, signs: readonly Box[]) {
    this.#room = room;
    this.#taken = [...room.taken, ...signs];
  }

  across = (percent: number) => (percent / 100) * this.#room.width;
  down = (percent: number) => (percent / 100) * this.#room.height;

  take(left: number, top: number, width: number, height: number, reach?: number) {
    const room = { ...this.#room, taken: this.#taken };
    const spot = clearSpot(room, [left, top], width, height, reach);
    this.#taken.push(boxOf(spot, width, height));
    return spot;
  }
}

function useSigns(room: Room): Box[] {
  const signs = useQuery("battle.stun_signs", OVERLAYS) ?? [];
  return signs.map(({ left, top, width, height }) => {
    const spot = [(left / 100) * room.width, (top / 100) * room.height] as const;
    return boxOf(spot, (width / 100) * room.width, (height / 100) * room.height);
  });
}

function damage(number: Number, at: number, places: Places) {
  const { advantage } = number;
  const icon = number.icon === null ? 0 : DIGIT;
  const arrows = Math.min(2, Math.abs(advantage));
  const width = icon + (`${number.value}`.length + arrows) * DIGIT;
  const [across, down] = [number.dx * PIXEL, number.dy * PIXEL];
  const wanted = [places.across(number.x) + across - icon, places.down(number.y) + down] as const;
  const [left, top] = places.take(...wanted, width, DIGIT, NUMBER_REACH);
  return (
    <FloatingNumber
      key={at}
      place={{ left: 0, top: 0, across: left + icon, down: top }}
      value={number.value}
      kind={KINDS[number.kind] ?? ""}
      icon={number.icon ?? ""}
    >
      {Array.from({ length: arrows }, (_, arrow) => (
        <div key={arrow} className="floating-arrow">
          <ArrowMark look={advantage > 0 ? "stronger" : "weaker"} size={ARROW} />
        </div>
      ))}
    </FloatingNumber>
  );
}

function lifeBars(
  bars: Bars,
  fighters: readonly Fighter[],
  led: boolean,
  places: Places,
  look: (typeof LIFE_LOOKS)["pixel"],
) {
  return bars.map((bar) => {
    const fighter = led ? fighters.find(({ id }) => id === bar.enemy) : undefined;
    const box = lifeBarBox(bar, fighter?.tag !== undefined && fighter.tag !== "", look);
    const x = places.across(bar.x);
    const y = places.down(bar.y);
    const [left, top] = places.take(x + box.left, y + box.top, box.width, box.height);
    return (
      <LifeBar
        key={bar.enemy}
        bar={bar}
        fighter={fighter}
        left={left - box.left}
        top={top - box.top}
      />
    );
  });
}

/** What the rivals have left and the numbers that rise from who is hit, clear of the panels. */
export function OverFighters() {
  const room = useRoom();
  const signs = useSigns(room);
  const fighters = useQuery("battle.fighters") ?? [];
  const led = useQuery("battle.folder")?.active === true;
  const life = useQuery("battle.hp_bars", OVERLAYS);
  const numbers = useQuery("battle.numbers") ?? [];
  const look = useSkin(LIFE_LOOKS);
  const places = new Places(room, signs);
  const always = life?.always === true || led;
  return (
    <>
      {always && life && lifeBars(life.bars, fighters, led, places, look)}
      {numbers.map((number, at) => damage(number, at, places))}
    </>
  );
}

/** What the player shouts at the partner, over who shouts. */
export function Shout() {
  const shout = useQuery("battle.shout");
  const text = useText(shout?.text_key ?? "");
  const room = useRoom();
  if (!shout || text === "") return null;
  const half = Math.floor((text.length * SHOUT.glyph) / 2);
  const inside = Math.max(half - SHOUT.edge, Math.min(shout.node_x, SHOUT.edge - half));
  const x = (shout.x / 100) * room.width + (inside - shout.node_x) * PIXEL;
  const y = (shout.y / 100) * room.height + (shout.line + shout.hop - shout.node_y) * PIXEL;
  const reach = half * PIXEL;
  const [left, top] = clearSpot(room, [x - reach, y], 2 * reach, SHOUT.height);
  return (
    <div
      className="shout"
      style={{ transform: `translate(${left + reach}px, ${top}px) scale(${shout.scale})` }}
    >
      <span className="shout-line shadow">{text}</span>
      <span className="shout-line">{text}</span>
    </div>
  );
}

const MARKS = ["battle.mark.partner", "battle.mark.rival"];

/** Whose partner is whose, over them, when two players fight. */
export function OwnerMarks() {
  const marks = useQuery("battle.markers", OVERLAYS) ?? [];
  const texts = useTexts(MARKS);
  return marks.map(({ fighter, x, y }) => (
    <div
      key={fighter}
      className={`owner-mark ${fighter === 0 ? "own" : ""}`}
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {texts[fighter]}
    </div>
  ));
}
