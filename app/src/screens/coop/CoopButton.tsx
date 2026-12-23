import { useText } from "../../contract/text";
import "../../styles/coop.css";

interface CoopButtonProps {
  text: string;
  at: boolean;
  onPress: () => void;
  look?: string;
}

export function CoopButton({ text, at, onPress, look = "" }: CoopButtonProps) {
  return (
    <div className={`coop-button ${look} ${at ? "at" : ""}`} onClick={onPress}>
      {useText(text)}
    </div>
  );
}
