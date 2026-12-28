import { useEffect, useState } from "react";
import { closeScreen, send, useSetting, useStep } from "../../contract/game";
import { CityPage } from "./CityPage";
import { MainPage } from "./MainPage";
import { MinimapPage } from "./MinimapPage";
import { OptionsPage } from "./OptionsPage";
import { PerksPage } from "./PerksPage";
import { PlayerPage } from "./PlayerPage";
import type { Page } from "./pages";
import { MENU } from "../../contract/needs";
import type { Room } from "../../contract/safe-area";
import { useTouch } from "../../contract/touch";
import { Fitted } from "../../parts/Fitted";
import { Scrim } from "../../parts/Scrim";
import "../../styles/options.css";
import "../../styles/pause.css";
import "../../styles/player.css";

/** With the options open the list has fewer rows in a low window. */
const OPTIONS: Room = { width: 960, height: 500 };

export function PauseMenu() {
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
    if (step === "menu") leave();
    else if (step === "cancel" && asking) setAsking(false);
    else if (step === "cancel") back();
  });

  const props = { left, onOpen: open, onBack: back };
  return (
    <Fitted need={page === "options" && !touch ? OPTIONS : MENU}>
      <Scrim look={`scrim pause-pages ${page === "main" ? "bare" : ""}`}>
        {page === "main" && <MainPage {...props} />}
        {page === "player" && <PlayerPage {...props} />}
        {page === "city" && <CityPage />}
        {page === "perks" && <PerksPage />}
        {page === "minimap" && <MinimapPage onBack={back} />}
        {page === "options" && (
          <OptionsPage asking={asking} ask={setAsking} atTitle={atTitle} onBack={back} />
        )}
      </Scrim>
    </Fitted>
  );
}
