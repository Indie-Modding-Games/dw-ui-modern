import { useHostState } from "@adoriona/orion-react";
import { useEffect, useState } from "react";
import { act, closeScreen, cue, openScreen, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { Prompt } from "../../parts/Prompt";
import { TextFieldPrompts } from "../../parts/TextFieldPrompts";
import { useCursor } from "../../parts/use-cursor";
import { OnlineButton } from "./OnlineButton";
import { type DialogName, RoomDialog } from "./RoomDialog";
import { RoomList, SHOWN_ROOMS } from "./RoomList";
import { CodeField, FilterField } from "./RoomSearch";
import {
  lettersOf,
  padLetterAt,
  padTurn,
  SIDE_ITEMS,
  type SideItem,
  type State,
} from "./room-side";
import { useRoomOf } from "./room-screen";
import { Stage, StageNotice } from "./Stage";
import { useTyping, withoutLastLetter } from "./use-typing";
import "../../styles/online-rooms.css";

type Zone = "list" | "side";
type Field = "filter" | "code";

const WRITES = { filter: "online.set_filter", code: "online.set_code" } as const;

function leave() {
  closeScreen("online_rooms");
  openScreen("online_hub");
}

function joinByCode(state: State) {
  if (state.code.length < lettersOf(state)) return;
  act("online.edit", null);
  act("online.join_by_code");
}

/** The steps that write in a field; a pad picks the letters of a code one by one. */
function useWriting(state: State | undefined, field: string) {
  const gamepad = useHostState("host.device") === "gamepad";
  const [letter, setLetter] = useState(0);
  useEffect(() => setLetter(0), [field]);
  const padLetter = gamepad && field === "code" ? padLetterAt(letter) : "";

  const write = (step: string) => {
    if (!state) return;
    const at = field as Field;
    const text = state[at];
    const put = (value: string) => act(WRITES[at], value);
    if (step === "cancel") {
      if (text === "") act("online.edit", null);
      else put(withoutLastLetter(text));
    } else if (gamepad && at === "filter" && step === "confirm") act("online.edit", null);
    else if (padLetter === "") return;
    else if (step === "up" || step === "down") setLetter(padTurn(letter, step === "up" ? 1 : -1));
    else if (step === "left") put(withoutLastLetter(text));
    else if (step === "right" || step === "confirm") {
      if (text.length < lettersOf(state)) {
        put(text + padLetter);
        setLetter(0);
      } else if (step === "confirm") joinByCode(state);
    }
  };
  return { padLetter, write };
}

/** A search for a quick game that found none asks whether to open a room. */
function useDialog(quick: string | undefined) {
  const [dialog, setDialog] = useState<DialogName | null>(null);
  useEffect(() => {
    if (quick === "none") setDialog((open) => open ?? "quick");
  }, [quick]);
  return [dialog, setDialog] as const;
}

/** Where the cursor was beside the list the last time the search was open. */
let lastSide: SideItem = "code";

/** The public rooms, a room by its code, and a room of one's own. */
export function OnlineRooms() {
  useRoomOf("online_rooms");
  const state = useQuery("online.state");
  const list = useQuery("online.list");
  const rooms = list?.rooms ?? [];
  const cursor = useCursor(rooms.length, SHOWN_ROOMS);
  const [zone, setZone] = useState<Zone>("list");
  const [side, setSide] = useState<SideItem>(lastSide);
  useEffect(() => {
    lastSide = side;
  }, [side]);
  const { field, settled } = useTyping();
  const { padLetter, write } = useWriting(state, field);
  const [dialog, setDialog] = useDialog(state?.quick);

  useEffect(() => act("online.open"), []);
  const none = list !== undefined && rooms.length === 0;
  useEffect(() => {
    if (none) setZone("side");
  }, [none]);

  const press: Readonly<Record<SideItem, () => void>> = {
    filter: () => act("online.edit", "filter"),
    code: () => act("online.edit", "code"),
    enter: () => state && joinByCode(state),
    create: () => setDialog("create"),
    quick: () => act("online.quick_match"),
  };
  const stopTyping = (item: string) => {
    if (field !== "" && field !== item) act("online.edit", null);
  };
  const click = (item: SideItem) => () => {
    stopTyping(item);
    setZone("side");
    setSide(item);
    if (field !== item) press[item]();
  };
  const join = (at: number) => {
    const room = rooms[at];
    if (room) act("online.join", room.id);
  };

  const walkSide = (by: number) => {
    const next = SIDE_ITEMS[SIDE_ITEMS.indexOf(side) + by];
    if (!next) return;
    setSide(next);
    cue("move");
  };
  const cross = (to: Zone) => {
    if (to === zone || (to === "list" && rooms.length === 0)) return;
    setZone(to);
    cue("move");
  };
  const steps: Readonly<Record<string, () => void>> = {
    cancel: leave,
    menu: () => state?.sample_offered && act("online.set_sample", !state.sample),
    tab_next: () => act("online.refresh"),
    tab_previous: () => act("online.quick_match"),
    confirm: () => {
      if (!settled()) return;
      if (zone === "list") join(cursor.at);
      else press[side]();
    },
    left: () => cross("list"),
    right: () => cross("side"),
    up: () => (zone === "list" ? cursor.move("up") : walkSide(-1)),
    down: () => (zone === "list" ? cursor.move("down") : walkSide(1)),
  };
  useStep((step) => {
    if (field !== "") write(step);
    else if (!dialog) steps[step]?.();
  });

  if (!state || !list) return null;
  const onItem = zone === "side" && !dialog ? side : null;
  return (
    <Stage title="online.rooms_title">
      <RoomList
        list={list}
        filter={state.filter}
        cursor={cursor}
        here={zone === "list" && !dialog}
        onPress={(at) => {
          stopTyping("");
          setZone("list");
          cursor.pick(at);
          join(at);
        }}
      />
      <FilterField
        state={state}
        editing={field === "filter"}
        at={onItem === "filter"}
        onPress={click("filter")}
      />
      <CodeField
        state={state}
        editing={field === "code"}
        at={onItem === "code"}
        onPress={click("code")}
        letters={lettersOf(state)}
        padLetter={padLetter}
        onItem={onItem}
        onEnter={click("enter")}
      />
      <div className="online-box own-box">
        <OnlineButton
          text="online.create"
          place="create"
          at={onItem === "create"}
          onPress={click("create")}
        />
        <OnlineButton
          place="quick"
          text="online.quick"
          at={onItem === "quick"}
          onPress={click("quick")}
        />
      </div>
      <div className="stage-prompts of-rooms">
        <TextFieldPrompts editing={field !== ""} confirm="online.accept" cancel="online.back" />
        <Prompt action="tab_next" text="online.refresh" />
        {state.sample_offered && <Prompt action="menu" text="online.sample" />}
      </div>
      {state.notice_key !== "" && <StageNotice of="rooms" text={state.notice_key} warning />}
      {dialog && <RoomDialog name={dialog} settled={settled} onClose={() => setDialog(null)} />}
    </Stage>
  );
}
