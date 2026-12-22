# What we would ask of Orion

What this host misses in Orion `0940b77`, most blocking first, and what it does meanwhile. Every request is generic: none
needs to know about a game engine.

## Blocks more screens

1. **Parts of a picture, nine-slice and tint.** Icons of a sheet and skinned frames need them. *Meanwhile:* `Sprite.tsx`
   moves the whole picture inside a box that clips it; frames stay flat.
2. **A grid, `z-index`, a border per side, `white-space` and `text-overflow`.** Bags, charts and long names.
   *Meanwhile:* order in the document, one-pixel boxes as rules.
3. **`scale` and `rotate` in transforms, and `@keyframes`.** A bubble that grows in, a tail turned by 45 degrees, a
   mark that bobs. *Meanwhile:* the bubble rises and fades in, its tail is a picture and a timer turns the bob's class
   over.

## Would make a host simpler

4. **An answer from the pointer calls**: whether the pointer is over something that reacts, with `pointer-events: none`
   for what does not. *Meanwhile:* the screens name their buttons and the host asks for their boxes.
5. **A bundle from memory.** A pack can be inside an archive. *Meanwhile:* the files go to a private folder first.
6. **An answer from `orion_action`**: whether the UI took the step, so "cancel" can close a window when nothing else did.
   Also wrapping at the ends of a list.
7. **Calls that answer at once**, for texts and key names. *Meanwhile:* the host runs up to six rounds of update and
   answers in a frame.
8. **Nullable records, unions and maps in the host schema.** *Meanwhile:* a value that may be missing is a list of zero or
   one.
9. **The glyphs again on request**, for a host that loses its atlas, and the pictures a bundle lacks in the C interface.
