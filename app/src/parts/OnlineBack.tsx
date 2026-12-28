import astra from "../skins/astra/art/online_back.png";
import retro from "../skins/pixel/art/online_back.png";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { WholePicture } from "./WholePicture";

const PICTURES: PerSkin<string> = { pixel: retro, astra };

/** The picture behind the online screens and the card mode's first one. */
export const OnlineBack = () => <WholePicture src={useSkin(PICTURES)} />;
