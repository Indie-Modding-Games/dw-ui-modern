import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import "../../styles/computer-notices.css";

const REASONS: readonly string[] = [
  "basic-display-adapter",
  "dedicated-gpu-unused",
  "driver-too-old",
  "no-vendor-driver",
  "vulkan-too-old",
  "missing-features",
  "gpu-unsuitable",
  "hardware-no-vulkan",
  "instance-failed",
  "device-failed",
  "device-lost",
  "out-of-memory",
  "virtual-machine",
  "remote-session",
  "implicit-layers",
  "compatible-path",
  "no-gpu",
];

/** Why the game draws without a graphics card, and how to mend it. */
export function SoftwareNotice() {
  const compatible = useSetting("software_notice.kind") === "compatible";
  const reason = useSetting("software_notice.reason") ?? "";
  const values = usePlaces("software_notice.<value>");
  const yourCard = useText("software_notice.your_card");
  const texts = `software_notice${compatible ? ".compatible" : ""}`;
  const known = REASONS.includes(reason);
  const mend = known ? `software_notice.reason.${reason.replaceAll("-", "_")}` : `${texts}.fix`;
  return (
    <div className="computer-notice software">
      <span className="computer-notice-title">{useText(`${texts}.title`)}</span>
      <span>{useText(`${texts}.body`)}</span>
      <span className="notice-fix">
        {useText(mend, {
          gpu: values.text("gpu") || yourCard,
          adapter: values.text("adapter") || yourCard,
          dedicated: values.text("dedicated") || yourCard,
          driver: values.text("driver"),
          minimum: values.text("minimum"),
          api: values.text("api"),
        })}
      </span>
    </div>
  );
}
