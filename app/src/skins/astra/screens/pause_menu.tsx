import { type OwnOptions, PauseMenu } from "../../../screens/pause/PauseMenu";
import { OptionsWindow } from "./options/OptionsWindow";

const OPTIONS: OwnOptions = { Page: OptionsWindow, room: { width: 1200, height: 712 } };

/** The options are windows of its own; the other pages are the common ones. */
export default function AstraPauseMenu() {
  return <PauseMenu options={OPTIONS} />;
}
