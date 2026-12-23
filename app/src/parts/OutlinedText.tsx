import "../styles/outlined-text.css";

/** Around the letters, in steps of the line's width. */
const AROUND = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

interface OutlinedTextProps {
  text: string;
  /** How wide the dark line around the letters is. */
  line: number;
  look: string;
}

/** Letters to read over the scene. */
export function OutlinedText({ text, line, look }: OutlinedTextProps) {
  return (
    <div className={`outlined ${look}`}>
      {AROUND.map(([across, down], at) => (
        <span key={at} className="outlined-edge" style={{ left: across * line, top: down * line }}>
          {text}
        </span>
      ))}
      <span className="outlined-face">{text}</span>
    </div>
  );
}
