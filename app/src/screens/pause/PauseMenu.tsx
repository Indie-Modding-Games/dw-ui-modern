import { useState } from "react";
import type { ScreenProps } from "../../App";
import { closeScreen, send, useSetting, useStep } from "../../contract/game";
import { MainPage } from "./MainPage";
import { MinimapPage } from "./MinimapPage";
import { OptionsPage } from "./OptionsPage";
import "../../styles/pause.css";

type Page = "main" | "minimap" | "options";

export function PauseMenu({ active }: ScreenProps) {
  const atTitle = useSetting("pause_menu.at_title") === true;
  const direct = useSetting("pause_menu.start_page") === "options" || atTitle;
  const [chosen, setPage] = useState<Page>("main");
  const [entry, setEntry] = useState("continue");
  const [asking, setAsking] = useState(false);
  const page = direct ? "options" : chosen;

  const leave = () => {
    closeScreen("pause_menu");
    if (atTitle) send("title_options_back");
  };
  const back = () => {
    if (page === "main" || direct) {
      leave();
      return;
    }
    setEntry(`open-${page}`);
    setPage("main");
  };

  useStep((step) => {
    if (!active) return;
    if (step === "menu") leave();
    else if (step === "cancel" && asking) setAsking(false);
    else if (step === "cancel") back();
  });

  return (
    <div className="scrim">
      {page === "main" && <MainPage active={active} first={entry} onOpen={setPage} />}
      {page === "minimap" && <MinimapPage active={active} onBack={back} />}
      {page === "options" && (
        <OptionsPage
          active={active}
          asking={asking}
          ask={setAsking}
          atTitle={atTitle}
          onBack={back}
        />
      )}
    </div>
  );
}
