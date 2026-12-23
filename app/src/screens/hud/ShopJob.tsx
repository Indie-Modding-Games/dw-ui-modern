import type { ReactNode } from "react";
import { send, useSetting } from "../../contract/game";
import type { Answer, GameEvent } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { percentOf } from "../../parts/Bar";
import { Key } from "../../parts/Prompt";
import { PackIcon } from "../../parts/PackIcon";
import "../../styles/shop-job.css";

const ON: readonly GameEvent[] = ["field.shop_job"];

type Job = Answer<"field.shop_job">;

function Mark({ at, look, text, children }: MarkProps) {
  return (
    <div className={`job-mark ${look}`} style={{ left: `${at}%` }}>
      {children}
      <span className="job-mark-label">{useText(text)}</span>
    </div>
  );
}

interface MarkProps {
  at: number;
  look: string;
  text: string;
  children?: ReactNode;
}

function nextMark({ tier, bonus, goal, better_pay }: Job): [key: string, tally: number] {
  if (tier === "bonus") return ["hud.shop_job.bonus_reached", 0];
  if (tier === "joins") {
    return bonus > 0 ? ["hud.shop_job.bonus_from", bonus] : ["hud.shop_job.joins", 0];
  }
  return tier === "better"
    ? ["hud.shop_job.join_from", goal]
    : ["hud.shop_job.better_pay", better_pay];
}

function Foot({ job, top }: { job: Job; top: number }) {
  const [key, tally] = nextMark(job);
  return (
    <div className="job-foot">
      <span className="job-tally">
        {useText("hud.shop_job.tally", { tally: job.tally, goal: top })}
      </span>
      <span className={`job-next ${job.tier}`}>{useText(key, { tally })}</span>
    </div>
  );
}

function Panel({ job }: { job: Job }) {
  const top = job.top > 0 ? job.top : job.goal;
  const at = (tally: number) => percentOf(tally, 0, top);
  const served = { served: job.customer, total: job.customers };
  return (
    <div className="shop-job">
      <div className="job-head">
        <span className="job-title">{useText("hud.shop_job.title")}</span>
        <span className="job-customers">{useText("hud.shop_job.customers", served)}</span>
        <button className="shop-job-rules" tabIndex={-1} onClick={() => send("shop_job_rules")}>
          <Key action="help" />
          <span>?</span>
        </button>
      </div>
      <div className="job-bar">
        <div className={`job-fill ${job.tier}`} style={{ width: `${at(job.tally)}%` }} />
        <Mark at={at(job.better_pay)} look="pay" text="hud.shop_job.mark.pay" />
        <Mark
          at={at(job.goal)}
          look={job.improved ? "join" : "join last"}
          text="hud.shop_job.mark.join"
        />
        {job.bonus > 0 && (
          <Mark at={at(job.bonus)} look="extra" text="hud.shop_job.mark.bonus">
            <div className="job-mark-icon">
              <PackIcon icon={job.bonus_icon} rect={job.bonus_icon_rect} size={22} />
            </div>
          </Mark>
        )}
      </div>
      <Foot job={job} top={top} />
    </div>
  );
}

/** How the job at the shop goes, while it runs. */
export function ShopJob() {
  const job = useQuery("field.shop_job", ON);
  return useSetting("shop_job_bar") !== false && job ? <Panel job={job} /> : null;
}
