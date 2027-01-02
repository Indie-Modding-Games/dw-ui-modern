import { FitText } from "../../../../../../parts/FitText";
import type { Score } from "../../../../../../screens/pause/player/chart/requirements";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { FormPicture } from "../FormPicture";
import { Curve } from "../lines/Curve";
import { useFormName } from "../use-form-name";
import { laterOf, type NextPlace, nextOf } from "./layout";

const LATER = 24;

/** A form that the open one can become. */
export interface NextForm {
  form: Cell;
  /** How the partner stands with it, when it is the one open. */
  score?: Score;
  /** What may come after it. */
  later: readonly Cell[];
}

interface NextProps {
  forms: readonly NextForm[];
  /** The one the cursor is on, if any. */
  pointed: number | null;
  onPoint: (at: number) => void;
}

/** What the open form can become, and what may come after that. */
export function Next({ forms, pointed, onPoint }: NextProps) {
  const places = nextOf(forms.length);
  return (
    <>
      {places.map(({ way }, at) => (
        <Curve
          key={at}
          {...way}
          width={at === pointed ? 6 : 3}
          look={at === pointed ? "pointed" : "next"}
        />
      ))}
      {forms.map((next, at) => (
        <NextRow
          key={next.form.at}
          next={next}
          place={places[at]!}
          among={forms.length}
          at={at === pointed}
          onPoint={() => onPoint(at)}
        />
      ))}
    </>
  );
}

interface NextRowProps {
  next: NextForm;
  place: NextPlace;
  among: number;
  at: boolean;
  onPoint: () => void;
}

const NAME_ROOM = 132;

function NextRow({ next: { form, score, later }, place, among, at, onPoint }: NextRowProps) {
  const { way, picture, close, ...box } = place;
  // What comes after a form that is not known is not told either.
  const after = form.raised ? laterOf(place, later.length, among) : [];
  return (
    <>
      {after.map((to, row) => (
        <Curve
          key={row}
          from={{ x: box.left + box.width, y: way.to.y }}
          to={to}
          width={1.5}
          look="later"
        />
      ))}
      {after.map(({ x, y }, row) => (
        <div
          key={row}
          className={`astra-later ${at ? "at" : ""}`}
          style={{ left: x, top: y - LATER / 2 }}
        >
          <FormPicture form={later[row]!} size={LATER} />
        </div>
      ))}
      <div
        className={`astra-next ${close ? "close" : ""} ${at ? "at" : ""}`}
        style={box}
        onClick={onPoint}
      >
        <FormPicture form={form} size={picture} />
        <div className={`astra-next-words ${form.raised ? "" : "off"}`}>
          <FitText text={useFormName(form)} room={NAME_ROOM} size={close ? 18 : 22} />
          {score && <Points of={score} />}
        </div>
      </div>
    </>
  );
}

/** A mark for each condition, lit for those that the partner meets. */
function Points({ of: { points, groups, passes } }: { of: Score }) {
  return (
    <div className="astra-points">
      {Array.from({ length: groups }, (_, at) => (
        <div key={at} className={`astra-point ${at < points ? (passes ? "pass" : "met") : ""}`} />
      ))}
    </div>
  );
}
