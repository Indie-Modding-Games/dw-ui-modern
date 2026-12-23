import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { SafeArea } from "../../parts/SafeArea";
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
function CardNotice({ compatible }: { compatible: boolean }) {
  const reason = useSetting("software_notice.reason") ?? "";
  const values = usePlaces("software_notice.<value>");
  const yourCard = useText("software_notice.your_card");
  const texts = `software_notice${compatible ? ".compatible" : ""}`;
  const known = REASONS.includes(reason);
  const mend = known ? `software_notice.reason.${reason.replaceAll("-", "_")}` : `${texts}.fix`;
  const fix = useText(mend, {
    gpu: values.text("gpu") || yourCard,
    adapter: values.text("adapter") || yourCard,
    dedicated: values.text("dedicated") || yourCard,
    driver: values.text("driver"),
    minimum: values.text("minimum"),
    api: values.text("api"),
  });
  return <Notice title={useText(`${texts}.title`)} body={useText(`${texts}.body`)} fix={fix} />;
}

/** That maps and icons come in two styles, for a player who knew only one. */
function StyleNotice() {
  return (
    <Notice title={useText("pause_menu.style")} body={useText("pause_menu.style_notice")} fix="" />
  );
}

function Notice({ title, body, fix }: { title: string; body: string; fix: string }) {
  return (
    <SafeArea>
      <div className="computer-notice software">
        <span className="computer-notice-title">{title}</span>
        <span>{body}</span>
        <span className="notice-fix">{fix}</span>
      </div>
    </SafeArea>
  );
}

export function SoftwareNotice() {
  const kind = useSetting("software_notice.kind");
  return kind === "styles" ? <StyleNotice /> : <CardNotice compatible={kind === "compatible"} />;
}
