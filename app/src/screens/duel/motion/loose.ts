import type { Pose } from "../../../parts/motion/poses";
import type { DuelCardFace } from "../duel-cards";
import { type Place, poseOver } from "./places";
import { table } from "./table";

/** A copy of a card that leaves its place: the table already shows what comes after it. */
export interface LooseCard {
  /** Null for a card that may only show its back. */
  face: DuelCardFace | null;
  back: string;
  /** Of the place it leaves, so that its letters are the same ones. */
  width: number;
}

export const COPIES = 10;
export const looseId = (copy: number): string => `loose-${copy}`;

const used = new Map<string, LooseCard>();

/** A free copy with a face and its duellist's back, or null when all of them fly. */
export function take(face: DuelCardFace | null, back: string, from: Place): string | null {
  for (let copy = 0; copy < COPIES; copy += 1) {
    const id = looseId(copy);
    if (used.has(id)) continue;
    const card = { face, back, width: from.width };
    used.set(id, card);
    table.held.set(id, card);
    return id;
  }
  return null;
}

export function giveBack(id: string): void {
  used.delete(id);
  table.uncover(id);
  table.poses.clear(id);
  table.held.set(id, undefined);
}

export function giveAllBack(): void {
  for (const id of [...used.keys()]) {
    table.timeline.stop(id);
    giveBack(id);
  }
}

/** The pose that draws a copy over a place of the table. */
export const over = (id: string, place: Place): Pose =>
  poseOver(place, { x: 0, y: 0, width: used.get(id)?.width ?? place.width });
