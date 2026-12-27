# What we would ask of Orion

What this host misses in the commit of Orion that `orion.ref` names, most blocking first, and what it does meanwhile.
Every request is generic: none needs to know about a game engine. No screen waits for any of them.

1. **A radius per corner.** Tabs are round at the top only. *Meanwhile:* they are square.
2. **A bundle from memory.** A pack can be inside an archive. *Meanwhile:* the files go to a private folder first.
3. **Calls that answer at once**, for texts and key names. *Meanwhile:* the host runs up to six rounds of update and
   answers in a frame.
4. **Nullable records, unions and maps in the host schema.** *Meanwhile:* a value that may be missing is a list of zero or
   one, and names with a place in them are a list of `{at, value}`.
5. **The glyphs again on request**, for a host that loses its atlas, and the pictures a bundle lacks in the C interface.
6. **Sources that pass `noUncheckedIndexedAccess`.** The packages are TypeScript sources, so ours is the check they go
   through. *Meanwhile:* it is off.
7. **A text that gets smaller until it fits.** Names have a fixed place and grow with the language. *Meanwhile:* the text
   ends in an ellipsis; the map and the card shop squeeze it with `transform`, from a table of the widths of the letters.
8. **`color` and margins in an inline style**, as sizes and places are. *Meanwhile:* a class per colour, and a box around
   for the place.
9. **`:nth-child`.** *Meanwhile:* the row says in its class what it is.
10. **The focus in the preview's DOM mode.** It stops at the first one with `unknown op "f"`. *Meanwhile:* the preview takes
    the focus out in that mode, so nothing is shown as chosen.
11. **An outline or a shadow for text.** Numbers and signs stand over the field. *Meanwhile:* the same text is drawn up to
    eight times under itself.
12. **Gradients.** *Meanwhile:* a box that fades from top to bottom is a strip of a picture, stretched.
13. **The box of an element**, read after the layout. What floats over a fight keeps clear of the panels. *Meanwhile:* the
    sizes of those panels are constants, and the names of nearby players are stacked by an estimate of
    their width.
14. **Nothing drawn for a box without a width.** A bar at 0 % shows a line of one pixel in the game, though not in the
    browser. *Meanwhile:* an empty bar has no fill.
15. **The boxes a part of the page draws.** The game asks a backend for everything the other screens draw, to hide the
    minimap under a window and to lift the save notice over it. The C interface only gives the first box of a class.
    *Meanwhile:* the host does not answer, and both stay where they are, with the windows over the minimap.
16. **A box round text that breaks into lines as wide as it may be.** Orion makes it as wide as its longest line; a browser
    leaves it at its `max-width`. *Meanwhile:* the hint of the card table is a little narrower than in the game.
17. **Pictures drawn far under their own size.** The runtime's own renderer reads four texels, so a large picture on a small
    box gets jagged, in the demo and in the wasm preview; a browser averages it. *Meanwhile:* nothing to do in the game,
    whose host makes mip maps for the pictures it shows whole.
18. **An entry that uses the arrows itself.** A slider or a list of values keeps left and right in a browser; here the focus
    leaves for the nearest entry first. *Meanwhile:* the screen puts the focus back (`useSides`).
19. **The baseline of a text for `align-items: baseline`.** The property is taken, but two texts of different sizes line up
    by their boxes. *Meanwhile:* the smaller one is moved by hand, as the count beside "Deck" in the duel.
20. **A radius for each corner.** The build refuses `border-radius: 6px 6px 0 0`. *Meanwhile:* the tabs of the partner's
    menu have a rounded piece behind them that is longer than the tab, which cuts its foot off.
21. **The mouse wheel for a screen.** The runtime scrolls a list with it and tells the app nothing. *Meanwhile:* the wheel
    does not turn the pages of the deck builder; its arrows and the page keys do.
22. **Its JavaScript engine for Android.** `rquickjs` ships no bindings for `aarch64-linux-android`, so the library does not
    build there. Its `bindgen` feature makes them with libclang, and only for that system it would be enough. *Meanwhile:*
    no Android build with this interface.
