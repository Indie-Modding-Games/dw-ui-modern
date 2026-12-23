import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText, useTexts } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";

type Folder = Answer<"battle.folder">;

const PHASES = ["processing", "positioning", "preparing", "executing", "recovering"];
/** The phase at whose start the order can no longer be taken back. */
const LOCKED_AT = 3;
const MOST_WAITING = 2;
const REPLACED = "battle.folder.end.replaced";
const REPLACED_BY = "battle.folder.end.replaced_by";

function useNotice({ notice: [notice] }: Folder): string {
  const by = useText(notice?.by_key ?? "");
  const move = useText(notice?.move_key ?? "");
  const reason = useText(notice?.reason_key ?? "");
  const replaced = notice?.key === REPLACED && notice.by_key !== "";
  const said = useText(replaced ? REPLACED_BY : (notice?.key ?? ""), { move: by });
  if (!notice) return "";
  const what = move !== "" && !replaced ? `${move}: ${said}` : said;
  return reason === "" ? what : `${what} (${reason})`;
}

/** What just happened to an order, or the partner's state. */
export function FolderNotice({ folder }: { folder: Folder }) {
  const status = useText(useQuery("battle.fighters")?.[0]?.status_key ?? "");
  const broken = useText("battle.folder.broken");
  const notice = useNotice(folder);
  const [text, kind] = folder.broken
    ? [broken, "broken"]
    : notice !== ""
      ? [notice, "notice"]
      : [status, "status"];
  if (text === "") return null;
  return <div className={`folder-notice ${kind}`}>{text}</div>;
}

function Stance({ folder }: { folder: Folder }) {
  const stance = useText(folder.stance && `battle.stance.${folder.stance}`);
  const forced = useText("battle.folder.forced");
  const seconds = folder.broken ? folder.broken_seconds : folder.stance_delay_seconds;
  const wait = useText("battle.folder.seconds", { seconds });
  if (stance === "") return null;
  const why = [folder.broken && forced, seconds > 0 && wait].filter(Boolean).join(" ");
  const text = why === "" ? stance : `${stance} · ${why}`;
  return <span className={`folder-stance ${folder.broken ? "forced" : ""}`}>{text}</span>;
}

function useActive(folder: Folder): string {
  const [move = "", aimed = "", target = "", label = ""] = useTexts([
    folder.move_key,
    folder.active_target_key,
    folder.target_key,
    "battle.folder.target",
  ]);
  if (folder.move_key !== "") {
    const foe = folder.active_tag || aimed;
    return foe === "" ? move : `${move} > ${foe}`;
  }
  return target === "" ? "" : `${label}: ${[target, folder.target_tag].filter(Boolean).join(" ")}`;
}

function Phases({ folder }: { folder: Folder }) {
  const now = PHASES.indexOf(folder.phase);
  return (
    <div className="folder-phases">
      {PHASES.map((phase, at) => (
        <div
          key={phase}
          className={`folder-phase ${at < now ? "done" : ""} ${at === now ? "now" : ""}`}
        >
          {at === LOCKED_AT && (
            <div className={`folder-lock ${folder.committed ? "locked" : ""}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function Waiting({ folder, at }: { folder: Folder; at: number }) {
  const [move = "", target = ""] = useTexts([
    folder.queue[at] ?? "",
    folder.queue_targets[at] ?? "",
  ]);
  const other = folder.queue_targets[at] === folder.target_key ? "" : target;
  const foe = folder.queue_tags[at] || other;
  return (
    <span className="folder-chip">
      {at + 1} {foe === "" ? move : `${move} > ${foe}`}
    </span>
  );
}

/** The guard that breaks, what the partner is doing and the orders that wait. */
export function FolderPanel({ folder }: { folder: Folder }) {
  const guard = useText("battle.folder.guard");
  const active = useActive(folder);
  const alone = folder.phase === "";
  return (
    <div className="folder-panel">
      <div className="folder-line">
        <span className="folder-label">{guard}</span>
        <Bar
          fill={percentOf(folder.bar, 0, folder.bar_max)}
          look={`folder-guard ${folder.broken ? "broken" : ""}`}
        />
        <Stance folder={folder} />
      </div>
      <div className="folder-line">
        <div className={`folder-active ${alone ? "alone" : ""}`}>{active}</div>
        {!alone && <Phases folder={folder} />}
        <div className="folder-queue">
          {folder.queue.slice(0, MOST_WAITING).map((_, at) => (
            <Waiting key={at} folder={folder} at={at} />
          ))}
        </div>
      </div>
    </div>
  );
}
