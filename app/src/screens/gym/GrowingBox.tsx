const PIXEL = 3;
const CENTRE_Y = 120;

interface GrowingBoxProps {
  /** From the middle of the original's screen, in its pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
  look: string;
}

/** The outline of a box that is still opening. */
export function GrowingBox({ x, y, width, height, look }: GrowingBoxProps) {
  const place = {
    left: Math.floor(x) * PIXEL,
    top: (CENTRE_Y + Math.floor(y)) * PIXEL,
    width: Math.max(1, Math.floor(width)) * PIXEL,
    height: Math.max(1, Math.floor(height)) * PIXEL,
  };
  return (
    <div className="growing-middle">
      <div className={`growing-box ${look}`} style={place} />
    </div>
  );
}
