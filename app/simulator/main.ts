// Puts the pieces together. Each folder has one concern, and docs/en/architecture.md says who may use whom.
import { startDom } from "@adoriona/orion-preview";
import { fonts, pictures } from "virtual:simulator-content";
import { shelf } from "../mocks/recorded/pictures";
import { player } from "../mocks/recorded/player";
import { lentFigure } from "./orion/figures";
import { followFocus } from "./orion/focus";
import { fewerRules } from "./orion/rules";
import { standIns } from "./orion/stand-ins";
import { addPanel } from "./panel/panel";
import { followAddress } from "./simulation/address-bar";
import { connectHost } from "./simulation/host";
import { Publisher } from "./simulation/publisher";
import { Simulation } from "./simulation/simulation";
import { Stage } from "./stage/stage";
import { viewFrom } from "./view/address";

const elementOf = (id: string): HTMLElement => document.getElementById(id)!;

const root = elementOf("root");
const errors = elementOf("errors");

function showError(error: unknown): void {
  errors.hidden = false;
  errors.textContent = error instanceof Error ? error.message : String(error);
}

async function startOrion(stage: Stage): Promise<void> {
  standIns();
  fewerRules();
  const preview = await startDom({ root, errors, fonts });
  followFocus({ element: root, idOf: (node) => preview.idOf(node), scale: () => stage.scale });
}

async function start(): Promise<void> {
  const stage = new Stage(elementOf("stage"), elementOf("window"), elementOf("backdrop"));
  shelf.has = (file) => pictures.has(file);
  shelf.webp = true;
  shelf.lent = (reference) => lentFigure(reference, shelf.has);
  player.window = () => stage.window();
  await startOrion(stage);

  const host = connectHost(() => simulation);
  const simulation = new Simulation(new Publisher(host), stage, viewFrom(location.search));
  followAddress(simulation);
  // The screens ask the game as soon as they are there.
  await import("../src/main");
  await simulation.show();
  document.body.dataset.ready = "";
  addPanel(document.body, simulation);
}

start().catch(showError);
