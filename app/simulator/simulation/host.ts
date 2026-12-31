import { type AnyMock, connectMocks, type MockHost } from "@adoriona/orion-host/mock";
import schema from "../../host.schema.json";
import action from "../../mocks/action.mock";
import command from "../../mocks/command.mock";
import host from "../../mocks/host.mock";
import query from "../../mocks/query.mock";
import report from "../../mocks/report.mock";
import screen from "../../mocks/screen.mock";
import setting from "../../mocks/setting.mock";
import { moving, returning } from "./moves";
import { choosing } from "./options";
import type { Viewer } from "./viewer";

/** The game's place, with the mocks of the preview in it. `viewer` is asked for once a command arrives. */
export function connectHost(viewer: () => Viewer): MockHost {
  const mocks: AnyMock[] = [
    returning(host, viewer),
    moving(command, viewer),
    choosing(action),
    query,
    report,
    screen,
    setting,
  ];
  return connectMocks(schema, mocks);
}
