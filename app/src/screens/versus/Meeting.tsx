import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";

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
          <p className="versus-code">{code}</p>
        </>
      )}
      <p className="versus-about">{useText("versus.hosting.network")}</p>
    </>
  );
}

/** The guest writes the code of the host's room. */
export function JoinEntry() {
  const entry = useQuery("versus.entry");
  const bad = useText("versus.join.bad");
  return (
    <>
      <p>{useText("versus.join.prompt")}</p>
      <p className="versus-typed">{entry?.typed ?? ""}_</p>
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
