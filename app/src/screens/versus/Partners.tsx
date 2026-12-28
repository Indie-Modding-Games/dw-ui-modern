import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { CursorRow } from "../../parts/CursorRow";
import { FitText } from "../../parts/FitText";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { pick, type StepProps } from "./Setup";

const ROW_ROOM: PerSkin<number> = { pixel: 750, astra: 526 };
const ROW_SIZE = 30;
const MOST_SAVES = 8;
const MOST_PARTNERS = 10;

interface RowProps<Item> {
  of: Item;
  row: number;
  cursor: number;
}

function SaveRow({ of: save, row, cursor }: RowProps<Answer<"versus.saves">[number]>) {
  const { player, nickname: partner, partners: count } = save;
  const text = useText("versus.save_pick.row", { player, partner, count });
  return (
    <CursorRow
      look="versus-pick"
      at={row === cursor}
      dimmed={!save.usable}
      onChoose={() => pick(row)}
    >
      <FitText text={text} room={useSkin(ROW_ROOM)} size={ROW_SIZE} />
    </CursorRow>
  );
}

/** The save the partners come from. */
export function SavePick({ state }: StepProps) {
  const saves = useQuery("versus.saves");
  const none = useText("versus.save_pick.none");
  return (
    <>
      <p>{useText("versus.save_pick.title")}</p>
      {saves?.slice(0, MOST_SAVES).map((save, row) => (
        <SaveRow key={row} of={save} row={row} cursor={state.cursor} />
      ))}
      {saves?.length === 0 && <p className="versus-warning">{none}</p>}
    </>
  );
}

type Partner = Answer<"versus.lineup">["partners"][number];

function PartnerRow({ of: partner, row, cursor }: RowProps<Partner>) {
  const { name, stats } = partner;
  const species = useText(partner.species_key);
  const text = useText("versus.lineup.row", { name, species, stats });
  return (
    <CursorRow
      look="versus-pick"
      at={row === cursor}
      dimmed={partner.picked}
      onChoose={() => pick(row)}
    >
      <FitText text={text} room={useSkin(ROW_ROOM)} size={ROW_SIZE} />
    </CursorRow>
  );
}

/** Who fights each battle, in order. */
export function Lineup({ state }: StepProps) {
  const lineup = useQuery("versus.lineup");
  const picks = lineup?.picks ?? [];
  const picked = useText("versus.lineup.picked", { names: picks.join(", ") });
  const { battles } = state;
  return (
    <>
      <p>{useText("versus.lineup.title", { number: picks.length + 1, battles })}</p>
      {lineup?.partners.slice(0, MOST_PARTNERS).map((partner, row) => (
        <PartnerRow key={row} of={partner} row={row} cursor={state.cursor} />
      ))}
      <p className="versus-about">{picks.length > 0 ? picked : ""}</p>
    </>
  );
}
