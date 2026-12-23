import { useText } from "../../contract/text";
import type { DevLabel } from "./dev-pages";

const SWITCH = { on: "dev_menu.on", off: "dev_menu.off" };

/** The words of an entry of the developer's menu. */
export function useDevLabel({ key, plain, values, on, form, number }: DevLabel): string {
  const state = useText(on === undefined ? "" : on ? SWITCH.on : SWITCH.off);
  const words = useText(key ?? "", on === undefined ? values : { value: state });
  const name = key ? words : (plain ?? "");
  const formed = useText(form ?? "", { name, number: number ?? 0 });
  return form ? formed : name;
}
