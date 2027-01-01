import { Care } from "./Care";
import { Life } from "./Life";
import { Portrait } from "./Portrait";
import { Training } from "./Training";

/** The partner at a glance: who it is, what is trained of it, what is looked after and how its life goes. */
export function StatusPage({ extras }: { extras: boolean }) {
  return (
    <div className="astra-partner-body">
      <div className="astra-partner-box who">
        <Portrait />
      </div>
      <div className="astra-partner-how">
        <Training />
        <div className="astra-partner-halves">
          <Care extras={extras} />
          <Life extras={extras} />
        </div>
      </div>
    </div>
  );
}
