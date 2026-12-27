import { useEffect, useState } from "react";
import { closeScreen, openScreen, send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { Scrim } from "../../parts/Scrim";
import "../../styles/title.css";
import { LanguageBox } from "./LanguageBox";
import { PressStart } from "./PressStart";
import { Scenery } from "./Scenery";
import { TitleMenu } from "./TitleMenu";

type View = "language" | "press" | "menu";

/** How long the window takes to get dark or light; title.css says the same. */
const FADE = 667;

/** A match that is still on takes the title's place. */
function useOnlineRoom(): void {
  const room = useQuery("online.room");
  useEffect(() => {
    if (!room) return;
    closeScreen("main_menu");
    openScreen("online_room");
  }, [room]);
}

function useFirstView(): View {
  const boot = useSetting("title.boot") === true;
  const asks = useSetting("title.language_first") === true;
  const asked = useSetting("title.after_skin_picker") === true;
  if (!boot) return "menu";
  return asks && !asked ? "language" : "press";
}

/** What the title shows, which goes through black to the next one. */
function useViews() {
  const first = useFirstView();
  const [view, setView] = useState(first);
  const [next, setNext] = useState<View>();
  const [dark, setDark] = useState(first !== "menu");
  useEffect(() => setDark(false), []);
  useEffect(() => {
    if (!next) return undefined;
    setDark(true);
    const timer = setTimeout(() => {
      setView(next);
      setNext(undefined);
      setDark(false);
    }, FADE);
    return () => clearTimeout(timer);
  }, [next]);
  const go = (wanted: View) => setNext((going) => going ?? wanted);
  return { view, dark, leaving: next !== undefined, go };
}

/** The game goes back to its film when nobody answers, and only while this says that it waits. */
function useLanding(waiting: boolean): void {
  useEffect(() => {
    if (!waiting) return undefined;
    send("title_landing", true);
    return () => send("title_landing", false);
  }, [waiting]);
}

export function TitleScreen() {
  const { view, dark, leaving, go } = useViews();
  useOnlineRoom();
  useLanding(view === "press" && !leaving);
  return (
    <Scrim look="scrim title-back" back={<Scenery soft={view !== "press"} />}>
      {view === "language" && <LanguageBox onDone={() => go("press")} />}
      {view === "press" && <PressStart answered={leaving} onStart={() => go("menu")} />}
      {view === "menu" && <TitleMenu />}
      <div className={`title-fade ${dark ? "dark" : ""}`} />
    </Scrim>
  );
}
