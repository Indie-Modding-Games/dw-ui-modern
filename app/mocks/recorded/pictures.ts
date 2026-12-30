const PICTURES = "pictures";
/** The longest side of a picture, in pixels. */
const MOST = 2048;
const RECOLOURED = /\?palette=(\d+)/;
const GREYED = /[?&]tone=grey$/;

/** Which pictures of the packs are there to ask for. The web page knows them; the preview tries each one. */
export const shelf = { has: (_file: string): boolean => true };

async function pictureAt(file: string) {
  const src = `${PICTURES}${file}${file.endsWith(".webp") ? "" : ".png"}`;
  if (!shelf.has(src)) return null;
  const found = await fetch(src);
  if (!found.ok) return null;
  const picture = await createImageBitmap(await found.blob());
  const { width, height } = picture;
  return { src: Math.max(width, height) > MOST ? await smaller(picture) : src, width, height };
}

/** The preview's renderer takes no larger picture; the game does. */
async function smaller(picture: ImageBitmap): Promise<string> {
  const scale = MOST / Math.max(picture.width, picture.height);
  const [width, height] = [picture.width * scale, picture.height * scale];
  const canvas = new OffscreenCanvas(width, height);
  const drawing = canvas.getContext("2d")!;
  drawing.imageSmoothingQuality = "high";
  drawing.drawImage(picture, 0, 0, width, height);
  return URL.createObjectURL(await canvas.convertToBlob());
}

/** Grey pictures are made for the recoloured ones only; the others show in their colours. */
export async function image({ reference }: { reference: string }) {
  const plain = reference
    .replace(/\.png$/, "")
    .replace(GREYED, "")
    .replace(RECOLOURED, "@$1");
  const grey = GREYED.test(reference) ? await pictureAt(`${plain}@grey`) : null;
  return grey ?? (await pictureAt(plain)) ?? { src: "", width: 0, height: 0 };
}
