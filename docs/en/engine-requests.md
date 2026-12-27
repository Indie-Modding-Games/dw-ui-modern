# What we would ask of the engine

What its UI contract could do better, found while moving the screens. No screen waits for any of them.

1. **`choose_slot`, `choose_bait` and `choose_destination` take a number.** The contract declares the first as text and
   the others as anything, but the game drops what is not a number. *Meanwhile:* `Schema.cpp` calls them numbers for our
   app.
2. **The page a menu opens on as an argument.** The game sets `pause_menu.start_page`, shows the menu and empties the
   setting in the same call. A UI that draws once per frame only sees it empty. As an argument of the screen it would
   need no care. *Meanwhile:* `Bridge.cpp` keeps the page until the menu closes.
3. **A backend without documents hears of a new window size.** `TableFrame::handleEvent` drops `ViewResized` and nobody
   calls `set_look` again, so after a resize or a switch to full screen the UI keeps the size of the start, in a corner.
   *Meanwhile:* there is no way round it from here. The fix is written with its tests, together with a line in
   `dwe_ui_host.h` about a list's first item and its count, and waits to go into the engine.
4. **The deck builder's steps in `dwe_ui_host.h`.** The game sends the steps 31 to 38 (`deck_remove` to
   `deck_page_next`), and the header's names stop at `BATTLE_SLOT4`. *Meanwhile:* `Backend.cpp` counts them by hand.
