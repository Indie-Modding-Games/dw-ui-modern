import { type ComponentType, useEffect, useState } from "react";
import { closeScreen, send, useSetting, useStep } from "../../contract/game";
import { MainPage } from "./MainPage";
import { MinimapPage } from "./MinimapPage";
import { OptionsPage, type OptionsPageProps } from "./OptionsPage";
import { PlayerPages } from "./player/PlayerPages";
import type { Page, PageProps } from "./pages";
import { MENU } from "../../contract/needs";
import type { Room } from "../../contract/safe-area";
import { useTouch } from "../../contract/touch";
import { Fitted } from "../../parts/Fitted";
import { BesideTouch } from "../../parts/SafeArea";
import { Scrim } from "../../parts/Scrim";
import "../../styles/options.css";
import "../../styles/pause.css";

/** With the options open the list has fewer rows in a low window. */
const OPTIONS: Room = { width: 960, height: 500 };

/** The page of the options as a skin draws it, and the room it is laid out for. */
export interface OwnOptions {
  Page: ComponentType<OptionsPageProps>;
  room: Room;
}

interface PauseMenuProps {
  /** The first page as a skin draws it. */
  Main?: ComponentType<PageProps>;
  options?: OwnOptions;
}

export function PauseMenu({ Main = MainPage, options }: PauseMenuProps) {
  const touch = useTouch();
  const atTitle = useSetting("pause_menu.at_title") === true;
  const start = useSetting("pause_menu.start_page");
  const first: Page = start === "options" || atTitle ? "options" : "main";
  const [opened, setOpened] = useState<readonly Page[]>([]);
  const [left, setLeft] = useState<Page | null>(null);
  const [asking, setAsking] = useState(false);
  const page = opened.at(-1) ?? first;
  // Esc over a menu that is already open turns it to the options.
  useEffect(() => setOpened([]), [first]);

  const open = (next: Page) => {
    setLeft(null);
    setOpened([...opened, next]);
  };
  const leave = () => {
    closeScreen("pause_menu");
    if (atTitle) send("title_options_back");
  };
  const back = () => {
    if (opened.length === 0) {
      leave();
      return;
    }
    setLeft(page);
    setOpened(opened.slice(0, -1));
  };

  useStep((step) => {
    if (page === "player") return;
    if (step === "menu") leave();
    else if (step === "cancel" && asking) setAsking(false);
    else if (step === "cancel") back();
  });

  const Options = options?.Page ?? OptionsPage;
  const optionsRoom = options?.room ?? (touch ? MENU : OPTIONS);
  const props = { left, onOpen: open, onBack: back };
  return (
    <BesideTouch on={page === "options"} menu={options?.room.width}>
      <Fitted need={page === "options" ? optionsRoom : MENU}>
        <Scrim look={`scrim pause-pages ${page === "main" ? "bare" : ""}`}>
          {page === "main" && <Main {...props} />}
          {page === "player" && <PlayerPages {...props} />}
          {page === "minimap" && <MinimapPage onBack={back} />}
          {page === "options" && (
            <Options asking={asking} ask={setAsking} atTitle={atTitle} onBack={back} />
          )}
        </Scrim>
      </Fitted>
    </BesideTouch>
  );
}
