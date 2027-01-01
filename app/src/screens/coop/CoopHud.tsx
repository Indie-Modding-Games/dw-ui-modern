import { useHostState } from "@adoriona/orion-react";
import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText, useTexts } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { PromptedText } from "../../parts/PromptedText";
import { useNameOr, usePlayerName } from "./player-name";
import { stacked, type Tag } from "./tag-stack";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/coop-hud.css";

const OTHER_TAGS = ["2", "3"];
const AWAY_ROWS = ["1", "2", "3"];

/** What the key of the trade takes, in letters. */
const KEY_LETTERS = 4;
/** What the button of the trade is taller than a line, in lines. */
const BUTTON_LINES = 2;

type SeenTag = Omit<PlayerTag, "letters">;

interface PlayerTag extends Tag {
  name: string;
  training: boolean;
  trade: boolean;
}

const linesOf = (training: boolean, trade: boolean) => Number(training) + Number(trade);

function useOwnTag() {
  const training = useSetting("coop_hud.tag.training") === true;
  const trade = useSetting("coop_hud.tag.trade") === true;
  return {
    visible: useSetting("coop_hud.tag.visible") === true,
    x: useSetting("coop_hud.tag.x") ?? 0,
    y: useSetting("coop_hud.tag.y") ?? 0,
    name: usePlayerName("coop_hud.tag"),
    training,
    trade,
    lines: linesOf(training, trade),
  };
}

function useOtherTags() {
  const visible = usePlaces("coop_hud.tag.<n>.visible");
  const x = usePlaces("coop_hud.tag.<n>.x");
  const y = usePlaces("coop_hud.tag.<n>.y");
  const names = usePlaces("coop_hud.tag.<n>.name");
  const keys = usePlaces("coop_hud.tag.<n>.name_key");
  const numbers = usePlaces("coop_hud.tag.<n>.number");
  const training = usePlaces("coop_hud.tag.<n>.training");
  const trade = usePlaces("coop_hud.tag.<n>.trade");
  const unnamed = useTexts(OTHER_TAGS.map((at) => keys.text(at)));
  return OTHER_TAGS.map((at, index) => ({
    visible: visible.on(at),
    x: x.number(at),
    y: y.number(at),
    name: names.text(at) || (unnamed[index] ?? "").replace("{number}", `${numbers.number(at)}`),
    training: training.on(at),
    trade: trade.on(at),
    lines: linesOf(training.on(at), trade.on(at)),
  }));
}

/** The key that asks for a trade, or a button for a finger. */
function TradeHint() {
  const named = useText("coop_trade.hint", { key: "{prompt:trade}" });
  const bare = useText("coop_trade.hint", { key: "" }).trim();
  if (useTouch()) {
    return (
      <div className="tag-trade pressable" onClick={() => send("coop_trade_ask")}>
        {bare}
      </div>
    );
  }
  return (
    <div className="tag-trade">
      <PromptedText text={named} />
    </div>
  );
}

function NameTag({ tag, bottom }: { tag: PlayerTag; bottom: number }) {
  const training = useText("online.coop.training");
  return (
    <div className="name-tag" style={{ left: tag.x, top: bottom }}>
      <span>{tag.name}</span>
      {tag.training && <span className="tag-training">{training}</span>}
      {tag.trade && <TradeHint />}
    </div>
  );
}

function NameTags() {
  const { width = 0, height = 0 } = useHostState("host.look") ?? {};
  const training = useText("online.coop.training").length;
  const trade = useText("coop_trade.hint", { key: "" }).length + KEY_LETTERS;
  const lettersOf = (tag: SeenTag) =>
    Math.max(tag.name.length, tag.training ? training : 0, tag.trade ? trade : 0);
  const touch = useTouch();
  const own = useOwnTag();
  const tags = [own, ...useOtherTags()]
    .filter(({ visible }) => visible)
    .map((tag) => ({
      ...tag,
      x: (tag.x / 100) * width,
      y: (tag.y / 100) * height,
      letters: lettersOf(tag),
      lines: tag.lines + (touch && tag.trade ? BUTTON_LINES : 0),
    }));
  const bottoms = stacked(tags);
  return tags.map((tag, at) => <NameTag key={at} tag={tag} bottom={bottoms[at] ?? tag.y} />);
}

interface AwayRowProps {
  name: string;
  nameKey: string;
  number: number;
  zoneKey: string;
}

function AwayRow({ name, nameKey, number, zoneKey }: AwayRowProps) {
  const shown = useNameOr(name, nameKey, number);
  const zone = useText(zoneKey);
  return (
    <div className="away-row">
      <span>{shown}</span>
      <span className="away-zone">{zone}</span>
    </div>
  );
}

function PlayersAway() {
  const visible = usePlaces("coop_hud.away.<n>.visible");
  const names = usePlaces("coop_hud.away.<n>.name");
  const keys = usePlaces("coop_hud.away.<n>.name_key");
  const numbers = usePlaces("coop_hud.away.<n>.number");
  const zones = usePlaces("coop_hud.away.<n>.zone_key");
  return (
    <div className="players-away">
      {AWAY_ROWS.filter((at) => visible.on(at)).map((at) => (
        <AwayRow
          key={at}
          name={names.text(at)}
          nameKey={keys.text(at)}
          number={numbers.number(at)}
          zoneKey={zones.text(at)}
        />
      ))}
    </div>
  );
}

function CoopNotice() {
  const name = usePlayerName("coop_hud.notice");
  const zone = useText(useSetting("coop_hud.notice.zone_key") ?? "");
  const text = useText(useSetting("coop_hud.notice.text") ?? "", { name, zone });
  return <div className="coop-notice">{text}</div>;
}

/** The other players over the field, those in another area, and what happens to them. */
export function CoopHud() {
  const noticed = useSetting("coop_hud.notice.shown") === true;
  return (
    <div className="coop-hud">
      <NameTags />
      <SafeArea>
        <PlayersAway />
      </SafeArea>
      {noticed && <CoopNotice />}
    </div>
  );
}
