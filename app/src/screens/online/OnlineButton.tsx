import { useText } from "../../contract/text";

interface OnlineButtonProps {
  text: string;
  at: boolean;
  onPress: () => void;
  look?: string;
  off?: boolean;
}

/** A button the cursor of its screen is on or not. */
export function OnlineButton({ text, at, onPress, look = "", off = false }: OnlineButtonProps) {
  return (
    <div
      className={`online-button ${look} ${off ? "off" : ""} ${at ? "at" : ""}`}
      onClick={onPress}
    >
      {useText(text)}
    </div>
  );
}
