# What we would ask of the engine

What its UI contract could do better, found while moving the screens. No screen waits for any of them.

1. **`choose_slot`, `choose_bait` and `choose_destination` take a number.** The contract declares the first as text and
   the others as anything, but the game drops what is not a number. *Meanwhile:* `Schema.cpp` calls them numbers for our
   app.
2. **The page a menu opens on as an argument.** The game sets `pause_menu.start_page`, shows the menu and empties the
   setting in the same call. A UI that draws once per frame only sees it empty. As an argument of the screen it would
   need no care. *Meanwhile:* `Bridge.cpp` keeps the page until the menu closes.
