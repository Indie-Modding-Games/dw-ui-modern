import { useText, useTexts } from "../../contract/text";
import type { Answer } from "../../contract/names";

export type Carer = Answer<"carer.state">;
type NextReward = Answer<"carer.next_reward">;

export interface Reward {
  items: { name_key: string; count: number }[];
  gifts: number;
  bits: number;
  happiness: number;
  bag_size?: number;
  title?: boolean;
}

export interface CareRow {
  id: string;
  name: string;
  /** What the row says at its right. */
  brief: string;
  held: boolean;
  /** News of the carer, never dimmed as an achievement still to win. */
  news?: boolean;
  progress?: number | null;
  goal?: number | null;
}

/** A row and what the card beside it says. */
export interface CareEntry extends CareRow {
  tag: string;
  count?: string;
  lines: string[];
  origin: string;
}

const NO_REWARD: Reward = { items: [], gifts: 0, bits: 0, happiness: 0 };

/** All a reward gives, in one line. */
export function useRewardText(reward: Reward | null): string {
  const { items, gifts, bits, happiness, bag_size: bag = 0, title } = reward ?? NO_REWARD;
  const names = useTexts(items.map(({ name_key: name }) => name));
  const item = useText("poop_care.screen.reward_item");
  const gift = useText("poop_care.screen.reward_gift");
  const parts = [
    ...items.map(({ count }, at) =>
      item.replace("{count}", String(count)).replace("{name}", names[at] ?? ""),
    ),
    gifts === 1 ? gift : "",
    useWhen(gifts > 1, "poop_care.screen.reward_gifts", gifts),
    useWhen(bits > 0, "poop_care.screen.reward_bits", bits),
    useWhen(bag > 0, "poop_care.screen.reward_bag", bag),
    useWhen(title === true, "poop_care.screen.reward_title"),
    useWhen(happiness > 0, "poop_care.screen.reward_happiness", happiness),
  ];
  return parts.filter(Boolean).join(useText("poop_care.screen.reward_separator"));
}

function useWhen(shown: boolean, key: string, count = 0): string {
  return useText(shown ? key : "", { count });
}

function useLevel(carer: Carer, reward: NextReward | null): CareEntry {
  const top = carer.next < 0;
  const best = useText("poop_care.bar.top");
  const next = useText("poop_care.bar.next", { next: carer.next });
  const level = useText(reward?.level_key ?? "");
  const wanted = useText("poop_care.screen.level_desc", { next: carer.next, level });
  const reached = useText("poop_care.screen.level_top");
  return {
    id: "level",
    name: useText(carer.level_key),
    brief: top ? best : `${carer.score}/${carer.next}`,
    tag: useText("poop_care.bar.score", { score: carer.score }),
    lines: top ? [reached, best] : [wanted, next],
    origin: "",
    held: top,
    news: true,
    ...(top
      ? {}
      : { progress: carer.score - carer.level_from, goal: carer.next - carer.level_from }),
  };
}

function useNextReward(reward: NextReward | null): CareEntry | null {
  const entry = {
    id: "reward",
    name: useText("poop_care.screen.next_reward"),
    brief: useText(reward?.level_key ?? ""),
    tag: useText("poop_care.bar.next", { next: reward?.from ?? 0 }),
    lines: [useRewardText(reward)],
    origin: "",
    held: false,
    news: true,
  };
  return reward && entry;
}

function useStreak({ streak, streak_next: next }: Carer): CareEntry {
  const more = next >= 0;
  const left = useText("poop_care.screen.streak_next", { days: next });
  const about = useText("poop_care.screen.streak_desc");
  return {
    id: "streak",
    name: useText("poop_care.screen.streak"),
    brief: more ? `${streak}/${next}` : String(streak),
    tag: useText("poop_care.screen.count.streak", { days: streak }),
    lines: more ? [about, left] : [about],
    origin: "",
    held: !more && streak > 0,
    news: true,
    ...(more ? { progress: streak, goal: next } : {}),
  };
}

function useMedal(carer: Carer): CareEntry {
  const held = carer.next < 0;
  return {
    id: "medal",
    name: useText("poop_care.medal.name"),
    brief: "",
    tag: useText(held ? "poop_care.screen.held" : "poop_care.screen.locked"),
    lines: [useText("poop_care.screen.medal_desc")],
    origin: "",
    held,
  };
}

/** The carer's own page: the level, what comes next, the clean days and the medal. */
export function useOverview(carer: Carer, reward: NextReward | null): CareEntry[] {
  const entries = [
    useLevel(carer, reward),
    useNextReward(reward),
    useStreak(carer),
    useMedal(carer),
  ];
  return entries.filter((entry) => entry !== null);
}
