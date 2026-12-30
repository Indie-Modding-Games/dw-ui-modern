import { button, row } from "../parts";
import type { Control } from "./control";

const COPIED_MS = 1500;

export const actions: Control = ({ words, restart }) => {
  const copy = button(words.copy, async () => {
    await navigator.clipboard.writeText(location.href);
    copy.textContent = words.copied;
    setTimeout(() => (copy.textContent = words.copy), COPIED_MS);
  });
  return row(
    button(words.restart, () => void restart()),
    copy,
  );
};
