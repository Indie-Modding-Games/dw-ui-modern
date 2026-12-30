import { group } from "../scene";
import { award } from "./award";
import { choice } from "./choice";
import { devMenu } from "./dev-menu";
import { city } from "./field";
import { found } from "./found";
import { talk } from "./talk";
import { throwAway } from "./throw-away";

/** In the order of the panel. */
export const field = group({
  id: "field",
  name: { en: "Field", es: "Campo" },
  scenes: [city, talk, choice, found, throwAway, award, devMenu],
});
