import { startDom } from "@adoriona/orion-preview";
import { type AnyMock, connectMocks } from "@adoriona/orion-host/mock";
import { fonts, pictures } from "virtual:web-content";
import schema from "../host.schema.json";
import action from "../mocks/action.mock";
import command from "../mocks/command.mock";
import host from "../mocks/host.mock";
import query from "../mocks/query.mock";
import { shelf } from "../mocks/recorded/pictures";
import { player } from "../mocks/recorded/player";
import report from "../mocks/report.mock";
import screen from "../mocks/screen.mock";
import setting from "../mocks/setting.mock";
import { viewFrom } from "./address";
import { followFocus } from "./focus";
import { moving, returning } from "./moves";
import { addPanel } from "./panel/panel";
import { standIns } from "./pictures";
import { fewerRules } from "./rules";
import { Simulation } from "./simulation";
import { Stage } from "./stage";

const elementOf = (id: string): HTMLElement => document.getElementById(id)!;

const root = elementOf("root");
const errors = elementOf("errors");

function showError(error: unknown): void {
  errors.hidden = false;
  errors.textContent = error instanceof Error ? error.message : String(error);
}

async function start(): Promise<void> {
  shelf.has = (file) => pictures.has(file);
  const stage = new Stage(elementOf("stage"), elementOf("window"), elementOf("backdrop"));
  standIns();
  fewerRules();
  player.window = () => stage.window();
  const preview = await startDom({ root, errors, fonts });
  followFocus(
    root,
    (node) => preview.idOf(node),
    () => stage.scale,
  );

  let simulation: Simulation;
  const now = () => simulation;
  const mocks: AnyMock[] = [
    returning(host, now),
    moving(command, now),
    action,
    query,
    report,
    screen,
    setting,
  ];
  simulation = new Simulation(connectMocks(schema, mocks), stage, viewFrom(location.search));
  await import("../src/main");
  await simulation.show();
  document.body.dataset.ready = "";
  addPanel(document.body, simulation);
}

start().catch(showError);
