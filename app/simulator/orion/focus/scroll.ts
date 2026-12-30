/** One already in view moves nothing; any other lands in the middle of its list. */
export function bringIntoView(root: Element, element: HTMLElement, scale: number): void {
  for (let box = element.parentElement; box && box !== root; box = box.parentElement) {
    const target = element.getBoundingClientRect();
    const view = box.getBoundingClientRect();
    if (
      box.scrollHeight > box.clientHeight &&
      (target.top < view.top || target.bottom > view.bottom)
    ) {
      box.scrollTop += (target.top - view.top + target.bottom - view.bottom) / 2 / scale;
    }
    if (
      box.scrollWidth > box.clientWidth &&
      (target.left < view.left || target.right > view.right)
    ) {
      box.scrollLeft += (target.left - view.left + target.right - view.right) / 2 / scale;
    }
  }
}
