import type { ReactNode } from "react";
import { useSetting } from "../../contract/game";
import { Caption, type ChoiceOf, Choices } from "./Controls";
import { setSpeed, SPEEDS } from "./clock-speed";
import { Face } from "./Face";
import { grouped, timeOf } from "./facts";
import { byDays, byHours, daysWords, type HourName, hoursWords, toCup, toHour } from "./jumps";
import { addMoney, fillMoney } from "./money";
import type { PageProps } from "./page";
import { type PressId, pressPartner } from "./partner-values";
import type { Asks } from "./use-asks";
import { useCupWords } from "./use-cup-words";
import { useDate } from "./use-date";
import { usePartner } from "./use-partner";
import type { Words } from "./words";

/** The room a card leaves to what is in it. */
const INSIDE = 400;
const FACE = 40;
const FACE_GAP = 10;

interface CardProps {
  name: Words;
  value: Words;
  face?: ReactNode;
  children: ReactNode;
}

function Card({ name, value, face, children }: CardProps) {
  const half = (INSIDE - (face ? FACE + FACE_GAP : 0)) / 2;
  return (
    <div className="dev-card">
      <div className="dev-card-head">
        {face}
        <Caption words={name} width={half} />
        <Caption words={value} width={half} big held="right" />
      </div>
      {children}
    </div>
  );
}

const DAYS = [-1, 1, 5];
const DAY_IDS: Readonly<Record<number, string>> = { [-1]: "back", 1: "next", 5: "five" };
const HOURS: readonly HourName[] = ["dawn", "noon", "night"];
const BITS = [-10000, -1000, 1000, 10000];

export const dayChoices = (asks: Asks, can: boolean): ChoiceOf[] =>
  DAYS.map((days) => ({
    id: `day-${DAY_IDS[days]}`,
    words: daysWords(days),
    onPress: () => byDays(asks, days),
    off: !can,
  }));

export const speedChoices = (asks: Asks, now: number): ChoiceOf[] =>
  SPEEDS.map((speed) => ({
    id: `speed-${speed}`,
    words: { plain: `x${speed}` },
    onPress: () => setSpeed(asks, speed),
    on: speed === now,
  }));

export const hourChoice = (asks: Asks, name: HourName): ChoiceOf => ({
  id: name,
  words: { key: `dev_menu.${name}` },
  onPress: () => toHour(asks, name),
});
export const nextHour = (asks: Asks): ChoiceOf => ({
  id: "hour-next",
  words: hoursWords(1),
  onPress: () => byHours(asks, 1),
});

export const pressChoices = (asks: Asks, ids: readonly PressId[]): ChoiceOf[] =>
  ids.map((id) => ({
    id,
    words: { key: `dev_menu.${id}` },
    onPress: () => pressPartner(asks, id),
  }));

function PartnerCard({ rows, asks }: Pick<PageProps, "rows" | "asks">) {
  const { name, level, picture } = usePartner();
  return (
    <Card
      name={{ plain: name }}
      value={{ key: level }}
      face={<Face picture={picture} name={name} size={FACE} />}
    >
      <Choices of={pressChoices(asks, ["heal", "all_max"])} width={INSIDE} rows={rows} />
      <Choices of={pressChoices(asks, ["sleep", "toilet"])} width={INSIDE} rows={rows} />
    </Card>
  );
}

/** What is used most, each with its value now. */
export function QuickPage({ rows, asks, entry }: PageProps) {
  const { date, time } = useDate();
  const can = useSetting("dev_menu.can_jump") === true;
  const money = useSetting("dev_menu.money") ?? 0;
  const speed = useSetting("dev_menu.clock_speed") ?? 1;
  const cup = useCupWords();
  entry.current = () => "day-next";

  const speeds = speedChoices(asks, speed);
  const bits = BITS.map((more) => ({
    id: `money${more}`,
    words: { plain: `${more < 0 ? "-" : "+"}${grouped(Math.abs(more))}` },
    onPress: () => addMoney(asks, more),
  }));
  const most = {
    id: "money-full",
    words: { key: "dev_menu.maximum" },
    onPress: () => fillMoney(asks),
  };
  const { last } = asks;
  const again = {
    id: "again",
    words: { key: "dev_menu.again" },
    onPress: () => last?.go(asks),
    off: last === null,
  };
  const line = (of: readonly ChoiceOf[]) => <Choices of={of} width={INSIDE} rows={rows} />;
  return (
    <div className="dev-page dev-quick">
      <Card name={{ key: "dev_menu.day" }} value={date}>
        {line(dayChoices(asks, can))}
        {line([{ id: "cup", words: cup.words, onPress: () => toCup(asks), off: !cup.any || !can }])}
      </Card>
      <Card name={{ key: "dev_menu.hour" }} value={{ plain: timeOf(time.hour, time.minute) }}>
        {line(HOURS.map((name) => hourChoice(asks, name)))}
        {line([nextHour(asks)])}
      </Card>
      <Card name={{ key: "common.bits" }} value={{ plain: grouped(money) }}>
        {line(bits)}
        {line([most])}
      </Card>
      <Card name={{ key: "dev_menu.clock" }} value={{ plain: `x${speed}` }}>
        {line(speeds.slice(0, 3))}
        {line(speeds.slice(3))}
      </Card>
      <PartnerCard rows={rows} asks={asks} />
      <div className="dev-card">
        <div className="dev-card-head">
          <Caption words={{ key: "dev_menu.last" }} width={INSIDE} />
        </div>
        <div className="dev-last">
          <Caption words={last?.words ?? { key: "dev_menu.nothing_yet" }} width={INSIDE} />
        </div>
        {line([again])}
      </div>
    </div>
  );
}
