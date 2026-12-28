import type { ComponentType } from "react";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { DropText } from "../../parts/DropText";
import { type PerSkin, useSkin } from "../../skins/use-skin";

const CODE_LETTERS = 4;
const CODE_DROP = 4;

/** The host waits with the code of its room. */
export function Hosting() {
  const connection = useQuery("versus.connection");
  const code = connection?.code ?? "";
  const label = useText("versus.hosting.code");
  return (
    <>
      <p>{useText(connection ? `versus.hosting.${connection.stage || "creating"}` : "")}</p>
      {code !== "" && (
        <>
          <p className="versus-label">{label}</p>
          <DropText text={code} drop={CODE_DROP} look="versus-code" />
        </>
      )}
      <p className="versus-about">{useText("versus.hosting.network")}</p>
    </>
  );
}

const TYPED: PerSkin<ComponentType<{ typed: string }>> = { pixel: TypedCells, astra: TypedLine };

function TypedLine({ typed }: { typed: string }) {
  return <p className="versus-typed">{typed}_</p>;
}

/** A cell for each letter, with the one that comes next underlined. */
function TypedCells({ typed }: { typed: string }) {
  return (
    <div className="versus-cells">
      {Array.from({ length: CODE_LETTERS }, (_, at) => (
        <span key={at} className={`versus-cell ${at === typed.length ? "next" : ""}`}>
          {typed[at] ?? ""}
        </span>
      ))}
    </div>
  );
}

/** The guest writes the code of the host's room. */
export function JoinEntry() {
  const entry = useQuery("versus.entry");
  const bad = useText("versus.join.bad");
  const Typed = useSkin(TYPED);
  return (
    <>
      <p>{useText("versus.join.prompt")}</p>
      <Typed typed={entry?.typed ?? ""} />
      {entry?.bad && <p className="versus-warning">{bad}</p>}
      <p className="versus-about">{useText("versus.join.hint")}</p>
    </>
  );
}

export function Joining() {
  return <p>{useText("versus.joining")}</p>;
}

export function WaitingLineup() {
  return <p>{useText("versus.waiting_lineup")}</p>;
}

export function Stopped() {
  const stopped = useQuery("versus.error");
  const logged = useText("common.details_logged");
  const detail = stopped && stopped.detail !== "" ? logged : "";
  return (
    <>
      <p className="versus-warning">{useText(stopped?.key ?? "")}</p>
      <p className="versus-about">{stopped?.species || detail}</p>
    </>
  );
}
