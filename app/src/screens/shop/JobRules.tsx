import type { ReactNode } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Key } from "../../parts/Prompt";
import { PackIcon } from "../../parts/Sprite";
import { useRows } from "../../parts/use-rows";
import "../../styles/job-rules.css";

const TEXTS = "shop_job.rules";
const CHARACTERS = ["spendthrift", "haggler", "miser", "fickle"];
/** In the order of their sheet. */
export const FACES = ["delighted", "pleased", "doubtful", "annoyed", "furious"] as const;
export const FACE_SHEET = "/map/gcan11/texture4/000?palette=0";
export const FACE_SIZE = 32;
const SHOWN_FACE = 40;
const BONUS_ICON = 28;

function Tier({ look, children }: { look: string; children: ReactNode }) {
  return <div className={`rules-tier ${look}`}>{children}</div>;
}

function Pay({ improved }: { improved: boolean }) {
  const better = useSetting("shop_job_rules.better_pay") ?? 0;
  const joins = useSetting("shop_job_rules.joins") ?? 0;
  const bonus = useSetting("shop_job_rules.bonus") ?? 0;
  const itemKey = useSetting("shop_job_rules.bonus_item") ?? "";
  const item = useText(itemKey);
  const icon = useSetting("shop_job_rules.bonus_icon") ?? "";
  const rect = useSetting("shop_job_rules.bonus_icon_rect") ?? "";
  const bonusText = useText(`${TEXTS}.pay_bonus`, { tally: bonus, item });
  return (
    <div className="rules-group">
      <Tier look="lowest">
        <span>{useText(`${TEXTS}.pay_lowest`, { tally: better })}</span>
      </Tier>
      <Tier look="better">
        <span>{useText(`${TEXTS}.pay_better`, { tally: better })}</span>
      </Tier>
      <Tier look="joins">
        <span>{useText(`${TEXTS}.pay_joins`, { tally: joins })}</span>
      </Tier>
      {improved && itemKey !== "" && bonus > 0 && (
        <Tier look="bonus">
          {icon !== "" && (
            <div className="rules-bonus-icon">
              <PackIcon icon={icon} rect={rect} size={BONUS_ICON} />
            </div>
          )}
          <span>{bonusText}</span>
        </Tier>
      )}
    </div>
  );
}

const Line = ({ text, needs }: { text: string; needs?: number }) => (
  <span className="rules-line">{useText(text, needs === undefined ? undefined : { needs })}</span>
);

const Face = ({ face, at }: { face: string; at: number }) => (
  <div className={`rules-face ${face}`}>
    <PackIcon
      icon={FACE_SHEET}
      rect={`${at * FACE_SIZE} 0 ${FACE_SIZE} ${FACE_SIZE}`}
      size={SHOWN_FACE}
    />
    <span>{useText(`shop_job.reaction.${face}`)}</span>
  </div>
);

function Haggling() {
  return (
    <div className="rules-haggle">
      <Line text={`${TEXTS}.prices`} />
      <div className="rules-faces">
        {FACES.map((face, at) => (
          <Face key={face} face={face} at={at} />
        ))}
      </div>
      <Line text={`${TEXTS}.faces`} />
      <Line text={`${TEXTS}.talk`} needs={useSetting("shop_job_rules.talk_needs") ?? 0} />
      <Line text={`${TEXTS}.dismiss`} />
    </div>
  );
}

/** What the job in the shop asks and pays. */
export function JobRules() {
  const improved = useSetting("shop_job_rules.improved") === true;
  const customers = useSetting("shop_job_rules.customers") ?? 0;
  const original = useText(`${TEXTS}.original`);
  const characters = useText(`${TEXTS}.characters`);
  const focus = useRows("close").row("close");
  const close = () => send("shop_job_rules_close");
  useStep((step) => {
    if (step === "cancel" || step === "menu") close();
  });
  return (
    <div className="scrim">
      <div className={`panel rules-panel ${improved ? "" : "original"}`}>
        <div className="rules-head">
          <span className="rules-title">{useText(`${TEXTS}.title`)}</span>
          {!improved && <span>{original}</span>}
          <span>{useText(`${TEXTS}.goal`, { customers })}</span>
        </div>
        <div className="rules-columns">
          <div className="rules-side">
            <Pay improved={improved} />
            {improved && (
              <div className="rules-group">
                <span className="rules-characters">{characters}</span>
                {CHARACTERS.map((character) => (
                  <Line key={character} text={`shop_job.character.${character}`} />
                ))}
              </div>
            )}
          </div>
          {improved && <Haggling />}
        </div>
        <div className="rules-foot">
          <button
            className="rules-close"
            ref={focus.ref}
            onFocus={focus.onFocus}
            tabIndex={focus.tabIndex}
            onClick={close}
          >
            <Key action="confirm" />
            <span>{useText(`${TEXTS}.close`)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
