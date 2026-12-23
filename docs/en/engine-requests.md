# What we would ask of the engine

What its UI contract could do better, found while moving the screens. No screen waits for any of them.

1. **`choose_slot` takes a number.** The contract declares its value as text, but the game drops anything that is not a
   number. *Meanwhile:* `Schema.cpp` calls it a number for our app.
2. **Pictures drawn without smoothing.** The host's drawing interface always smooths a texture, so the game's small
   pictures come out soft at three times their size. It needs a sampler per draw. The same is missing in Orion
   ([request 15](orion-requests.md)).
3. **The page a menu opens on as an argument.** The game sets `pause_menu.start_page`, shows the menu and empties the
   setting in the same call. A UI that draws once per frame only sees it empty. As an argument of the screen it would
   need no care. *Meanwhile:* `Bridge.cpp` keeps the page until the menu closes.
