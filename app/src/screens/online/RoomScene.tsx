import logo from "../../assets/title/logo.png";
import { type Picture, Sprite } from "../../parts/Sprite";
import { useSkin } from "../../skins/use-skin";
import { Icon } from "./OnlineIcon";

const LOGO: Picture = { src: logo, width: 1040, height: 516 };
const WOOD = { width: 196, height: 160 };

interface RoomSceneProps {
  mode: string;
  height: number;
}

const Swords = ({ height }: RoomSceneProps) => <Icon name="swords" size={height} />;
const Wood = ({ height }: RoomSceneProps) => (
  <Icon name="wood" size={(height * WOOD.width) / WOOD.height} />
);
const Logo = ({ height }: RoomSceneProps) => (
  <Sprite of={LOGO} rect={[0, 0, LOGO.width, LOGO.height]} scale={height / LOGO.height} />
);

/** The picture of what a room plays. */
export function RoomScene(props: RoomSceneProps) {
  const Picture = useSkin({ pixel: props.mode === "versus" ? Swords : Wood, astra: Logo });
  return (
    <div className="mode-scene">
      <Picture {...props} />
    </div>
  );
}
