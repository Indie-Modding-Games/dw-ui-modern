import { useEffect, useMemo, useRef, useState } from "react";
import { send, useSetting, useStep } from "../game";
import { type Places, usePlaces } from "../places";

export type Trade = "buy" | "sell";
/** What the seller waits for. */
export type Stage = "talk" | "choice" | "list" | "description" | "amount";

export interface Good {
  row: number;
  name: string;
  price: number;
  /** How many of them there are to sell. */
  count: number;
  owned: number;
  enabled: boolean;
  favourite: boolean;
  description: string;
  species: string;
}

/** How many are bought or sold, and what comes of it. */
export interface Deal {
  value: number;
  max: number;
  step: number;
  total: number;
  moneyAfter: number;
}

export interface Shop {
  stage: Stage;
  trade: Trade;
  money: number;
  moneyShown: boolean;
  /** What the last trade cost less than its price. */
  saved: number;
  goods: readonly Good[];
  deal: Deal;
  /** The key of what the seller says; over the choices, what was said before them. */
  line: string;
  /** How many there are, and the key of the lines that name them. */
  choices: { count: number; line: string };
  /** Whether the goods of the other trade are a step away. */
  turns: boolean;
  next: () => void;
  choose: (choice: number) => void;
  turn: () => void;
  point: (row: number) => void;
  pick: (good: Good) => void;
  change: (delta: number) => void;
  most: () => void;
  confirm: () => void;
  back: () => void;
}

const CHOICES: readonly string[] = ["buy", "sell"];
const ALL_CHOICES = 3;
/** The large step of the amount, until the game says it with the first one picked. */
const STEP = 10;
const STAGES: readonly string[] = ["talk", "choice", "list", "description", "amount"];

const useNumber = (name: Parameters<typeof useSetting>[0]): number => Number(useSetting(name) ?? 0);

function useGoods(): readonly Good[] {
  const count = useSetting("shop.rows") ?? 0;
  const [name, price, tally, owned] = [
    usePlaces("shop.row.<n>.name"),
    usePlaces("shop.row.<n>.price"),
    usePlaces("shop.row.<n>.count"),
    usePlaces("shop.row.<n>.owned"),
  ];
  const [enabled, favorite, description, species] = [
    usePlaces("shop.row.<n>.enabled"),
    usePlaces("shop.row.<n>.favorite"),
    usePlaces("shop.row.<n>.description"),
    usePlaces("shop.row.<n>.description_species"),
  ];
  const fields: readonly Places[] = [
    name,
    price,
    tally,
    owned,
    enabled,
    favorite,
    description,
    species,
  ];
  return useMemo(
    () =>
      Array.from({ length: count }, (_, row) => ({
        row,
        name: name.text(`${row}`),
        price: price.number(`${row}`),
        count: tally.number(`${row}`),
        owned: owned.number(`${row}`),
        enabled: enabled.on(`${row}`),
        favourite: favorite.on(`${row}`),
        description: description.text(`${row}`),
        species: species.text(`${row}`),
      })),
    [count, ...fields],
  );
}

const useDeal = (): Deal => ({
  value: useNumber("shop.amount.value"),
  max: useNumber("shop.amount.max"),
  step: useNumber("shop.amount.step") || STEP,
  total: useNumber("shop.amount.total"),
  moneyAfter: useNumber("shop.amount.money_after"),
});

/** Where the player wants to be, past what the seller says on the way. */
interface Errand {
  to: Trade | "choice";
  /** Something was bought or sold: what the seller says of it is worth keeping. */
  traded: boolean;
}

/**
 * The game goes back to its three choices after each trade. An errand goes through them by itself, a step for each
 * answer of the game. A second talk is news, as that nothing is left, so it stops there.
 */
function useErrand(phase: string, line: string) {
  const [errand, setErrand] = useState<Errand | null>(null);
  const passed = useRef("");
  const [said, setSaid] = useState("");
  useEffect(() => {
    if (!errand || phase === "amount") return;
    if (phase === "talk" && passed.current === "") {
      passed.current = line;
      if (errand.traded) setSaid(line);
      send("shop_next", true);
    } else if (phase === "choice" && errand.to !== "choice") {
      send("shop_choice", CHOICES.indexOf(errand.to));
    } else if (phase !== "talk" || passed.current !== line) {
      setErrand(null);
    }
  }, [phase, line]);
  const go = (to: Errand["to"], traded = false) => {
    passed.current = "";
    setSaid("");
    setErrand({ to, traded });
  };
  return { errand, said, go, hush: () => setSaid(""), stop: () => setErrand(null) };
}

/** A shop as the screens see it: what is on show, and what the player can do about it. */
export function useShop(): Shop {
  const found = useSetting("shop.phase") ?? "";
  const phase = STAGES.includes(found) ? (found as Stage) : "talk";
  const line = useSetting("shop.line_key") ?? "";
  const trade: Trade = useSetting("shop.mode") === "sell" ? "sell" : "buy";
  const goods = useGoods();
  const deal = useDeal();
  const count = Math.max(1, Math.min(ALL_CHOICES, useNumber("shop.choice_count")));
  const { errand, said, go, hush, stop } = useErrand(phase, line);

  const talked = useRef("");
  if (phase === "talk") talked.current = line;
  // A stall shows its goods at once and closes when they are left, so there is no other trade to go to.
  const chose = useRef(false);
  if (phase === "choice") chose.current = true;
  const turns = chose.current && count === ALL_CHOICES;

  const pointed = useRef(0);
  const stage = errand && phase !== "amount" ? "list" : phase;
  const idle = errand === null;

  const turn = () => {
    if (turns && idle && phase === "list") leaveFor(trade === "buy" ? "sell" : "buy");
  };
  const leaveFor = (to: Errand["to"]) => {
    go(to);
    send("shop_back", true);
  };
  const next = () => {
    stop();
    send("shop_next", true);
  };
  const back = () => {
    if (!idle || phase === "talk") next();
    else if (phase === "list" && chose.current) leaveFor("choice");
    else send("shop_back", true);
  };
  const change = (delta: number) => send("shop_amount", delta);

  const amounts: Readonly<Record<string, number>> = {
    up: 1,
    down: -1,
    right: deal.step,
    left: -deal.step,
  };
  useStep((step) => {
    if (step === "cancel" || (step === "confirm" && phase === "description")) back();
    // On the goods the game itself leaves with this button.
    else if (step === "menu" && phase !== "list" && phase !== "description") back();
    else if (step === "tab_previous" || step === "tab_next") turn();
    else if (phase === "amount" && amounts[step] !== undefined) change(amounts[step]);
  });

  return {
    stage,
    trade: errand && errand.to !== "choice" ? errand.to : trade,
    money: useNumber("shop.money"),
    moneyShown: useSetting("shop.bits_shown") === true,
    saved: useNumber("shop.saved"),
    goods,
    deal,
    line: stage === "choice" ? talked.current : stage === "list" && said !== "" ? said : line,
    choices: { count, line },
    turns,
    next,
    choose: (choice) => send("shop_choice", choice),
    turn,
    point: (row) => {
      if (row !== pointed.current) hush();
      pointed.current = row;
      send("shop_cursor", row);
    },
    pick: (good) => {
      if (!idle || phase !== "list" || !good.enabled) return;
      pointed.current = good.row;
      send("shop_pick", good.row);
    },
    change,
    most: () => send("shop_amount_max", true),
    confirm: () => {
      go(trade, true);
      send("shop_confirm", true);
    },
    back,
  };
}
