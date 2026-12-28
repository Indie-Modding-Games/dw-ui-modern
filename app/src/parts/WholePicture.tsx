import { useWindow } from "../contract/safe-area";
import "../styles/whole-picture.css";

const SHAPE = 16 / 9;

/** A wide picture over the whole window, whatever its shape. */
export function WholePicture({ src }: { src: string }) {
  const room = useWindow();
  if (!room) return null;
  const width = Math.max(room.width, room.height * SHAPE);
  const height = width / SHAPE;
  const left = (room.width - width) / 2;
  const top = (room.height - height) / 2;
  return <img src={src} className="whole-picture" style={{ left, top, width, height }} />;
}
