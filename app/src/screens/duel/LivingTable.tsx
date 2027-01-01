import { memo, useLayoutEffect, useMemo, useRef } from "react";
import { useSetting } from "../../contract/game";
import { type Picture, usePictures } from "../../parts/Sprite";
import { useStagePoint } from "../../parts/Stage";
import "../../styles/duel-living.css";
import "../../styles/duel-living-tints.css";
import { countTo, useDuelPlaces, useWord } from "./duel";
import { Figures } from "./living/figures";
import { showLiving, touchTable } from "./living/living";
import { dressOf } from "./living/piece";
import { Player } from "./living/player";
import { type Row, type Scene, sceneOf } from "./living/scene";
import { SPECKS } from "./living/specks";

/** Keeps the elements of a list by their place. */
const keepIn = (list: HTMLElement[], at: number) => (element: HTMLElement | null) => {
  if (element) list[at] = element;
};

const sourceOf = (row: Row, sheets: readonly Picture[]): string =>
  row.live ? `host:${row.live}` : sheets[row.sheet - 1]!.src;

/** The pieces of a table over its picture, which is whole under them. */
const Pieces = memo(function Pieces({ scene, figures, sheets }: PiecesProps) {
  const pieces = useRef<HTMLElement[]>([]);
  const specks = useRef<HTMLElement[]>([]);
  const { rows } = figures;
  useLayoutEffect(() => {
    const sources = sheets.map(({ src }) => src);
    const parts = {
      scene,
      rows,
      sources,
      pieces: pieces.current,
      specks: specks.current,
    };
    showLiving({ figures, player: new Player(parts) });
    figures.ready();
    return () => showLiving(null);
  }, [scene, figures, sheets]);
  return (
    <>
      {rows.map((row, at) => (
        <img
          key={at}
          ref={keepIn(pieces.current, at)}
          className="living-piece"
          src={sourceOf(row, sheets)}
          style={dressOf(scene, row)}
        />
      ))}
      {countTo(SPECKS).map((at) => (
        <img key={`speck ${at}`} ref={keepIn(specks.current, at)} className="living-piece" />
      ))}
    </>
  );
});

interface PiecesProps {
  scene: Scene;
  figures: Figures;
  sheets: readonly Picture[];
}

const referencesOf = (path: string, scene: Scene): string[] => {
  const folder = path.slice(0, path.lastIndexOf("/") + 1);
  return scene.sheets.map((_, at) => `${folder}${scene.atlas}_${at + 1}.webp?downscale=smooth`);
};

function LivingScene({ path, scene }: { path: string; scene: Scene }) {
  const live = useDuelPlaces("side.<n>.figure");
  const figures = useMemo(() => new Figures(scene), [scene, live]);
  const sheets = usePictures(useMemo(() => referencesOf(path, scene), [path, scene]));
  const pointAt = useStagePoint();
  const touch = ({ clientX, clientY }: { clientX: number; clientY: number }) =>
    touchTable(...pointAt(clientX, clientY));
  return (
    <div className="living-table" onClick={touch}>
      {sheets && <Pieces scene={scene} figures={figures} sheets={sheets} />}
    </div>
  );
}

/**
 * The table under the cards moves and answers what happens on it. With the cards' movement off, for a
 * table without a scene and while its pictures load, the table's own picture is all there is.
 */
export function LivingTable() {
  const path = useWord("table");
  const motion = useSetting("card_motion");
  const reduced = useSetting("reduced_motion");
  const scene = motion === "off" || reduced ? null : sceneOf(path);
  return scene && <LivingScene key={scene.name} path={path} scene={scene} />;
}
