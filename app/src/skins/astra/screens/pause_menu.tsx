import { type OwnOptions, PauseMenu } from "../../../screens/pause/PauseMenu";
import { OptionsWindow } from "./options/OptionsWindow";
import { PauseWindow } from "./pause/PauseWindow";
import { PlayerWindow } from "./player/PlayerWindow";

const OPTIONS: OwnOptions = { Page: OptionsWindow, room: { width: 1200, height: 712 } };

/** The first page, the options and the player are windows of its own. */
export default function AstraPauseMenu() {
  return <PauseMenu Main={PauseWindow} Player={PlayerWindow} options={OPTIONS} />;
}
