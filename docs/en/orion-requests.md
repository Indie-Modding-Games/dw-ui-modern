# What we would ask of Orion

What this host missed in Orion `a1cfb03`, most blocking first, and what it does meanwhile. Every request is generic: none
needs to know about a game engine.

## Blocks more screens

1. **A box that loses its last child can stop the program.** When a box is the containing block of `position: absolute`
   children and then loses all of them, the layout keeps the old list of hoisted children and the next
   `orion_update` panics ("invalid SlotMap key used"). A panic in a C function ends the whole program. Two requests:
   clear that list when the children go, and turn a panic into an error status at the C boundary.
   *Meanwhile:* an empty element stays in every such box (`Ground.tsx`).
   *Steps:* a root with one absolute child; update; remove the child; update.
2. **Font weight and family.** Titles, keys and values are bold in the design; here everything has one weight.
3. **Inline styles, or values set from code.** A bar's width, a mark's place over a character. *Meanwhile:* classes for
   the percentages; what follows a point of the 3D world is not drawn.
4. **Parts of a picture, nine-slice and tint.** Icons of a sheet and skinned frames need them.
5. **A grid, `z-index`, a border per side, `white-space` and `text-overflow`.** Bags, charts and long names.
   *Meanwhile:* order in the document, one-pixel boxes as rules.

## Would make a host simpler

6. **An answer from the pointer calls**: whether the pointer is over something that reacts, with `pointer-events: none`
   for what does not. *Meanwhile:* the screens name their buttons and the host asks for their boxes.
7. **A bundle from memory.** A pack can be inside an archive. *Meanwhile:* the files go to a private folder first.
8. **An answer from `orion_action`**: whether the UI took the step, so "cancel" can close a window when nothing else did.
   Also wrapping at the ends of a list.
9. **Calls that answer at once**, for texts and key names. *Meanwhile:* the host runs up to six rounds of update and
   answers in a frame.
10. **Nullable records, unions and maps in the host schema.** *Meanwhile:* a value that may be missing is a list of zero or
    one.
11. **The glyphs again on request**, for a host that loses its atlas, and the pictures a bundle lacks in the C interface.
