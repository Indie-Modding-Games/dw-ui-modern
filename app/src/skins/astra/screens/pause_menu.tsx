import { type OwnOptions, PauseMenu } from "../../../screens/pause/PauseMenu";
import { OptionsWindow } from "./options/OptionsWindow";
import { PauseWindow } from "./pause/PauseWindow";

const OPTIONS: OwnOptions = { Page: OptionsWindow, room: { width: 1200, height: 712 } };

/** The first page and the options are windows of its own; the pages of the player are the common ones. */
export default function AstraPauseMenu() {
  return <PauseMenu Main={PauseWindow} options={OPTIONS} />;
}
