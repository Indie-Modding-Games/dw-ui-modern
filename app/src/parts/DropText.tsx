import "../styles/drop-text.css";

interface DropTextProps {
  text: string;
  /** How far the shade falls. */
  drop: number;
  look: string;
}

/** Letters with a hard shade under them. */
export function DropText({ text, drop, look }: DropTextProps) {
  return (
    <div className={`drop-text ${look}`}>
      <span className="drop-shade" style={{ left: drop, top: drop }}>
        {text}
      </span>
      <span className="drop-face">{text}</span>
    </div>
  );
}
