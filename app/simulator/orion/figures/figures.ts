import { loadModel, type Model } from "./model";
import { Painter, SIZE } from "./painter";

/** By this name the game would lend the model of a species, and here its file is among the pictures. */
const LENT = /^(?:host:|\/)(runtime\/digimon\/[\w-]+)$/;
const FOLDER = "pictures/";

const RATE = 20;
const SECOND = 1000;
/** It looks from side to side. */
const SWAY = { middle: 0.35, reach: 0.55, speed: 0.55 };
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** A model on show: the file of the images that show it changes with each of its moments. */
class Figure {
  /** What its images show now. Each figure has its own, also before it is drawn. */
  src: string;
  readonly #painter: Painter;
  #model: Model | undefined;
  #timer: ReturnType<typeof setInterval> | undefined;
  readonly #born = Date.now();

  constructor(name: string, painter: Painter) {
    this.src = `${NOTHING}#${name}`;
    this.#painter = painter;
    void loadModel(`${FOLDER}${name}.json`).then((model) => {
      this.#model = model;
    });
  }

  show(): void {
    this.#timer ??= setInterval(() => this.#draw(), SECOND / RATE);
  }

  #draw(): void {
    const shown = this.#images();
    if (shown.length === 0) {
      clearInterval(this.#timer);
      this.#timer = undefined;
      return;
    }
    if (!this.#model) return;
    const time = (Date.now() - this.#born) / SECOND;
    const turn = SWAY.middle + Math.sin(time * SWAY.speed) * SWAY.reach;
    this.#painter.draw(this.#model, time % (this.#model.length || 1), turn);
    this.#painter.canvas.toBlob((drawn) => drawn && this.#change(URL.createObjectURL(drawn)));
  }

  #change(src: string): void {
    const images = this.#images();
    const last = this.src;
    this.src = src;
    for (const image of images) image.src = src;
    if (last.startsWith("blob:")) URL.revokeObjectURL(last);
  }

  #images(): readonly HTMLImageElement[] {
    return [...document.images].filter(({ src }) => src === this.src);
  }
}

const figures = new Map<string, Figure>();
let painter: Painter | undefined;

/** What the game would answer for the model of a species, if `has` its file. */
export function lentFigure(reference: string, has: (file: string) => boolean) {
  const name = LENT.exec(reference)?.[1];
  if (name === undefined || !has(`${FOLDER}${name}.json`)) return null;
  return { src: `host:${name}`, ...SIZE };
}

/** The picture of a model for now, or undefined for what is none. */
export function figureAt(source: string): string | undefined {
  const name = LENT.exec(source)?.[1];
  if (name === undefined) return undefined;
  painter ??= new Painter();
  const figure = figures.get(name) ?? new Figure(name, painter);
  figures.set(name, figure);
  figure.show();
  return figure.src;
}
