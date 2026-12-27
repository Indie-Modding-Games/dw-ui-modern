import { memo, type ReactNode } from "react";
import { useControl, usePrompt } from "../../contract/game";
import { useSameControl } from "../../parts/Prompt";
import { useKept } from "../../contract/kept";
import { type TextValues, useText } from "../../contract/text";
import arrowDown from "../../assets/market/arrow_down.png";
import arrowLeft from "../../assets/market/arrow_left.png";
import arrowRight from "../../assets/market/arrow_right.png";
import arrowUp from "../../assets/market/arrow_up.png";
import trophy from "../../assets/market/trophy.png";
import { Fade, type FadeName } from "../../parts/Fade";
import { KeyFace } from "../../parts/KeyFace";
import { isShortened } from "../../parts/FlatKey";
import { capOf, isFace } from "../../parts/key-art";
import { usePicture } from "../../parts/Sprite";
import { type Odds, RARITIES, useWord } from "./market";
import { pressStep } from "./market-steps";
import { shop } from "./motion/shop";
import { ICONS, OWN_PACKS, SET_SIGNS } from "./market-pictures";

export type IconName = keyof typeof ICONS;

export const MarketIcon = memo(function MarketIcon({
  name,
  look = "",
}: {
  name: IconName;
  look?: string;
}) {
  return <img className={`market-icon ${look}`} src={ICONS[name]} />;
});

export const RarityIcon = ({ rarity, look }: { rarity: number; look?: string }) => (
  <MarketIcon name={`rarity-${rarity}` as IconName} look={look} />
);

export const SetSign = memo(function SetSign({ set, look = "" }: { set: string; look?: string }) {
  const sign = SET_SIGNS[set];
  return sign ? <img className={`market-icon ${look}`} src={sign} /> : null;
});

/** A text of the shop. */
export function useShopText(key: string, values?: TextValues): string {
  return useText(key === "" ? "" : `card_market.${key}`, values);
}

/** The name of a pack or a set, which share it. */
export const usePackName = (id: string): string => useShopText(id === "" ? "" : `pack.${id}`);

/** The family a pack belongs to, the name it goes by. */
export const useFamilyName = (id: string): string => useShopText(id === "" ? "" : `set.${id}`);

interface Filled {
  name: FadeName;
  /** In percent. */
  share: number;
}

export function MarketBar({ look, fills }: { look: string; fills: readonly Filled[] }) {
  return (
    <div className={`market-bar ${look}`}>
      {fills.map(({ name, share }, at) => (
        <div key={at} className="market-fill" style={{ width: `${share}%` }}>
          <Fade name={name} />
        </div>
      ))}
    </div>
  );
}

export const OddsBar = ({ look, odds }: { look: string; odds: Odds }) => (
  <MarketBar
    look={look}
    fills={RARITIES.map((rarity) => ({
      name: `rarity-${rarity}` as FadeName,
      share: odds[rarity] ?? 0,
    }))}
  />
);

const OddsOf = memo(function OddsOf({ rarity, chance }: { rarity: number; chance: number }) {
  return (
    <div className="odds-of">
      <RarityIcon rarity={rarity} />
      <span>{useShopText("percent", { value: chance })}</span>
    </div>
  );
});

/** Each rarity the cards can be, with its chance. */
export function OddsLine({ look, odds }: { look: string; odds: Odds }) {
  return (
    <div className={`odds-line market-small ${look}`}>
      {RARITIES.map((rarity) => ({ rarity, chance: odds[rarity] ?? 0 }))
        .filter(({ chance }) => chance > 0)
        .map(({ rarity, chance }) => (
          <OddsOf key={rarity} rarity={rarity} chance={chance} />
        ))}
    </div>
  );
}

const ARROWS: Readonly<Record<string, string>> = {
  "@left": arrowLeft,
  "@right": arrowRight,
  "@up": arrowUp,
  "@down": arrowDown,
};

/**
 * The key of a step. An arrow is drawn, as its word is long in some languages, and so is the mark of
 * a pad's button with a long name.
 */
export const MarketKey = memo(function MarketKey({ step }: { step: string }) {
  const settings = usePrompt("settings");
  const escape = useText("prompt.key.escape");
  const told = step === "cancel" && settings !== "" && settings === escape ? "settings" : step;
  const control = useControl(told);
  const arrow = ARROWS[control.symbol];
  const short = !arrow && isShortened(control);
  const { text, sign } = capOf(control);
  const mark = usePicture(short ? sign : "");
  const worded = control.label.length > 1 && !arrow && !short && !isFace(control);
  return (
    <span className={`market-key ${worded ? "worded" : ""} ${isFace(control) ? "face" : ""}`}>
      {arrow && <img className="market-arrow" src={arrow} />}
      {short && (text || (!mark && control.label))}
      {mark && <img className="cap-sign" src={mark.src} />}
      {!arrow && !short && <KeyFace of={control} />}
    </span>
  );
});

export interface Hint {
  step: string;
  text: string;
  values?: TextValues;
  /** The key of the other way. */
  other?: string;
}

const HintText = memo(function HintText({ step, text, values, other }: Hint) {
  const view = useWord("view");
  const stick = useSameControl(step, other ?? "");
  return (
    <div
      className={`market-hint ${other ? "" : "pressed"}`}
      onClick={other ? undefined : () => pressStep(step, view)}
    >
      <MarketKey step={step} />
      {other && !stick && <MarketKey step={other} />}
      <span>{useShopText(`hint.${text}`, values)}</span>
    </div>
  );
});

/** What each key does in the view, along its foot. */
export function Hints({ hints, look = "" }: { hints: readonly (Hint | null)[]; look?: string }) {
  const kept = useKept(hints);
  return (
    <div className={`market-box market-hints ${look}`}>
      {kept
        .filter((hint) => hint !== null)
        .map((hint) => (
          <HintText key={hint.step} {...hint} />
        ))}
    </div>
  );
}

const SMALL_COPY = "?downscale=smooth";

/** A picture of the pack: its face, a larger one, the torn one or the strip torn off. */
export const PackPicture = memo(function PackPicture(props: {
  pack: string;
  part: "front" | "hero" | "body" | "strip";
}) {
  const { pack, part } = props;
  const folder = useWord("art");
  const given = usePicture(
    folder === "" || pack === "" ? "" : `${folder}${pack}_${part}.png${SMALL_COPY}`,
  );
  const own = OWN_PACKS[pack]?.[part === "hero" ? "front" : part];
  const source = given?.src ?? (folder === "" ? own : undefined);
  return source ? <img className="pack-picture" src={source} /> : null;
});

export function Trophy({ look }: { look: string }) {
  const folder = useWord("art");
  const given = usePicture(folder === "" ? "" : `${folder}trophy.png${SMALL_COPY}`);
  return <img className={look} src={given?.src ?? trophy} />;
}

interface BoxProps {
  look: string;
  /** What moves it. */
  moves?: string;
  children?: ReactNode;
}

export function MarketBox({ look, moves, children }: BoxProps) {
  return (
    <div className={`market-box ${look}`} ref={moves ? shop.poses.ref(moves) : undefined}>
      {children}
    </div>
  );
}
