import type { Language } from "../content/languages";

const ENGLISH = {
  title: "Simulator",
  toggle: "Simulator (F2)",
  close: "Close",
  skin: "Skin",
  language: "Language",
  scene: "Scene",
  screen: "Screen on its own",
  ofScene: "Those of the scene",
  withData: "With data",
  withoutData: "Without data in this scene",
  controls: "Controls",
  keyboard: "Keyboard",
  letters: "Pad: A B X Y",
  shapes: "Pad: shapes",
  positions: "Pad: B A Y X",
  touch: "Touch",
  size: "Window",
  wholePage: "The whole page",
  cut: "Cut-out: left, top, right, bottom",
  previous: "Previous scene",
  next: "Next scene",
  restart: "Start again",
  copy: "Copy link",
  copied: "Copied",
};

type Words = Readonly<Record<keyof typeof ENGLISH, string>>;

const SPANISH: Words = {
  title: "Simulador",
  toggle: "Simulador (F2)",
  close: "Cerrar",
  skin: "Aspecto",
  language: "Idioma",
  scene: "Escena",
  screen: "Pantalla suelta",
  ofScene: "Las de la escena",
  withData: "Con datos",
  withoutData: "Sin datos en esta escena",
  controls: "Controles",
  keyboard: "Teclado",
  letters: "Mando: A B X Y",
  shapes: "Mando: figuras",
  positions: "Mando: B A Y X",
  touch: "Táctil",
  size: "Ventana",
  wholePage: "Toda la página",
  cut: "Recorte: izquierda, arriba, derecha, abajo",
  previous: "Escena anterior",
  next: "Escena siguiente",
  restart: "Empezar de nuevo",
  copy: "Copiar enlace",
  copied: "Copiado",
};

export const WORDS: Readonly<Record<Language, Words>> = { en: ENGLISH, es: SPANISH };
export type { Words };
