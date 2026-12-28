import { command } from "@adoriona/orion-host";
import { useEffect, useState } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { capitalsOf } from "../../parts/capitals";
import { Entry } from "../../parts/Entry";
import { lettersOf } from "../../parts/letters";
import { Prompt, Prompts } from "../../parts/Prompt";
import { usePicture } from "../../parts/Sprite";
import { type RowFocus, useRows } from "../../parts/use-rows";

/** A language in its own words, with its flag when the packs have one. */
function Language({ code, focus, onChoose }: LanguageProps) {
  const name = useText(`language.native.${code}`);
  const asset = useText(`language.flag.${code}`);
  const flag = usePicture(asset && `/${asset}`);
  return (
    <Entry id={`language-${code}`} look="language" focus={focus} onChoose={onChoose}>
      {flag ? <img className="flag" src={flag.src} /> : <div className="flag" />}
      <span className={`entry-text language-name ${lettersOf(code)}`}>
        {capitalsOf(name, code)}
      </span>
    </Entry>
  );
}

interface LanguageProps {
  code: string;
  focus: RowFocus;
  onChoose: () => void;
}

function Languages({ codes, onDone }: { codes: readonly string[]; onDone: () => void }) {
  const current = useSetting("language") ?? "";
  const rows = useRows(codes.includes(current) ? current : (codes[0] ?? ""));
  const heading = useText("main_menu.original.language_heading");
  useStep((step) => {
    if (step === "cancel" || step === "menu") onDone();
  });
  return (
    <div className="panel language-box">
      <span className="title ruled">{heading}</span>
      <div className="languages">
        {codes.map((code) => (
          <Language
            key={code}
            code={code}
            focus={rows.row(code)}
            onChoose={() => {
              send("language", code);
              onDone();
            }}
          />
        ))}
      </div>
      <Prompts>
        <Prompt action="confirm" text="common.accept" />
      </Prompts>
    </div>
  );
}

/** Asks for the language on the first start, before anything has to be read. */
export function LanguageBox({ onDone }: { onDone: () => void }) {
  const [codes, setCodes] = useState<readonly string[]>();
  useEffect(() => {
    void command("host.languages", {}).then(setCodes);
  }, []);
  return codes ? <Languages codes={codes} onDone={onDone} /> : null;
}
