import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { grouped, timeOf } from "./facts";
import { useDate } from "./use-date";
import { useWords } from "./words";

/** What the game says now. */
function Now() {
  const { date, time } = useDate();
  const money = useSetting("dev_menu.money") ?? 0;
  const speed = useSetting("dev_menu.clock_speed") ?? 1;
  const bits = useText("common.bits");
  const facts = [
    useWords(date),
    timeOf(time.hour, time.minute),
    `${grouped(money)} ${bits}`,
    `x${speed}`,
  ];
  return facts.map((fact, at) => (
    <span key={at} className="dev-now">
      {fact}
    </span>
  ));
}

export function DevHead({ atTitle }: { atTitle: boolean }) {
  return (
    <div className="dev-head">
      <span className="dev-title">{useText("dev_menu.title")}</span>
      {!atTitle && <Now />}
    </div>
  );
}
