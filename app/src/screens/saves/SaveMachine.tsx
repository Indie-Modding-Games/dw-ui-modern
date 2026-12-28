import type { ReactNode } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { type MachineView, useMachineState } from "./machine-views";
import { MachineSlots } from "./MachineSlots";
import { MachineStats } from "./MachineStats";
import { Scrim } from "../../parts/Scrim";
import { WireBack } from "../../parts/WireBack";
import "../../styles/save-machine.css";

const LABELS = "main.main_menu_save_labels";
const MESSAGES = "main.main_menu_save_messages";
const YES = 0;
const NO = 1;

const message = (number: number) => `${MESSAGES}.00${number}`;

function Box({ look, texts, children }: { look: string; texts?: number[]; children?: ReactNode }) {
  return (
    <div className={`machine-box ${look}`}>
      {texts?.map((number) => (
        <Line key={number} text={message(number)} />
      ))}
      {children}
    </div>
  );
}

const Line = ({ text }: { text: string }) => <span className="machine-line">{useText(text)}</span>;

const NameLine = () => (
  <span className="machine-line machine-name">{useSetting("save_machine.name") ?? ""}</span>
);

function PartnerLine({ text, species }: { text: string; species: string }) {
  const values = { name: useSetting("save_machine.name") ?? "", species: useText(species) };
  return <span className="machine-line">{useText(text, values)}</span>;
}

function DialogLines() {
  const file = useSetting("save_machine.dialog_file") ?? "";
  return (
    <>
      <Line text={useSetting("save_machine.dialog_text") ?? ""} />
      {file !== "" && <span className="machine-line">{file}</span>}
    </>
  );
}

function Boxes({ view }: { view: MachineView }) {
  const species = useSetting("save_machine.species") ?? "";
  const before = useSetting("save_machine.devolve_species") ?? "";
  const dialog = useSetting("save_machine.dialog_text") ?? "";
  switch (view) {
    case "register":
      return (
        <>
          <MachineStats />
          <Box look="register-question" texts={[16]} />
        </>
      );
    case "slots":
      return (
        <>
          <MachineSlots />
          <Box look="slots-question" texts={[17]} />
        </>
      );
    case "confirm_register":
      return (
        <>
          <Box look="confirm-question" texts={[18]}>
            <NameLine />
          </Box>
          <Box look="confirm-note" texts={[19, 20, 21]} />
        </>
      );
    case "no_slot":
      return <Box look="no-slot" texts={[22, 23, 24, 25]} />;
    case "in_training":
      return (
        <Box look="in-training">
          <PartnerLine text="save.machine_in_training" species={species} />
          <Line text={message(27)} />
          <Line text={message(28)} />
        </Box>
      );
    case "save_question":
      return <Box look="save-question" texts={[26]} />;
    case "save_dialog":
      return (
        <Box look="machine-dialog">
          <DialogLines />
        </Box>
      );
    case "intro":
      return (
        <Box look="machine-dialog machine-extra">
          <PartnerLine text={dialog} species={species} />
        </Box>
      );
    default:
      return (
        <Box look="machine-dialog machine-extra">
          <PartnerLine text={`save.machine_${view}`} species={before} />
        </Box>
      );
  }
}

const ANSWERS = [
  { id: "yes", text: `${LABELS}.0013`, answer: YES },
  { id: "no", text: `${LABELS}.0014`, answer: NO },
];
const GO_ON = [{ id: "ok", text: "common.accept", answer: YES }];

function Answers({ view, asking, first }: { view: MachineView; asking: boolean; first: string }) {
  const rows = useRows(first);
  const answers = asking ? ANSWERS : GO_ON;
  return (
    <div className={`machine-box machine-answers ${view}`}>
      {answers.map(({ id, text, answer }) => {
        const focus = rows.row(id);
        return (
          <button
            key={id}
            className="entry machine-answer"
            {...focus}
            onClick={() => send("save_machine_choose", answer)}
          >
            <span className="entry-cursor" />
            <Line text={text} />
          </button>
        );
      })}
    </div>
  );
}

const WITHOUT_ANSWERS: readonly MachineView[] = ["slots", "no_slot", "in_training"];
const JUST_READ: readonly MachineView[] = ["no_slot", "in_training"];

/** The machine that keeps a partner, changes it back and saves. */
export function SaveMachine() {
  const { view, headed, asking, startsOnNo } = useMachineState();
  useStep((step) => {
    if (step === "cancel" || step === "menu") send("save_machine_cancel", true);
    else if (step === "confirm" && view && JUST_READ.includes(view)) {
      send("save_machine_choose", YES);
    }
  });
  if (!view) return null;
  const first = asking ? (startsOnNo ? "no" : "yes") : "ok";
  const canGoBack = view === "slots" || (asking && view !== "save_question");
  return (
    <Scrim look="machine-scrim" back={<WireBack />}>
      <div className="machine-centre">
        {headed && (
          <div className="machine-box machine-heading">
            <Line text="main.main_menu_memcard_messages.0009" />
          </div>
        )}
        <Boxes view={view} />
        {!WITHOUT_ANSWERS.includes(view) && (
          <Answers key={`${view}-${first}`} view={view} asking={asking} first={first} />
        )}
      </div>
      <div className="machine-prompts">
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
          {canGoBack && <Prompt action="cancel" text="common.back" />}
        </Prompts>
      </div>
    </Scrim>
  );
}
