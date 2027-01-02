# What we would ask of the engine

What its UI contract could do better, found while moving the screens. No screen waits for any of them.

1. **`choose_slot`, `choose_bait` and `choose_destination` take a number.** The contract declares the first as text and
   the others as anything, but the game drops what is not a number. *Meanwhile:* `Schema.cpp` calls them numbers for our
   app.
2. **The page a menu opens on as an argument.** The game sets `pause_menu.start_page`, shows the menu and empties the
   setting in the same call. A UI that draws once per frame only sees it empty. As an argument of the screen it would
   need no care. *Meanwhile:* `Bridge.cpp` keeps the page until the menu closes.
3. **A backend without documents hears of a new window size.** *Solved* in the engine: `TableFrame` gives the new size.
4. **The deck builder's steps in `dwe_ui_host.h`.** The game sends the steps 31 to 38 (`deck_remove` to
   `deck_page_next`), and the header's names stop at `BATTLE_SLOT4`. *Meanwhile:* `Backend.cpp` counts them by hand.
5. **The pictures of what a shop sells.** The bag comes with `icon` and `icon_rect` for each item, and `shop.row.<n>` without
   them. *Meanwhile:* Astra takes the picture from the number in the key of the name, and only our own drawings.
6. **Whether a shop buys.** `shop.choice_count` is 3 also at a stall, which only sells and closes when it is left.
   *Meanwhile:* Astra offers to change between buying and selling once the choices have been shown.
7. **The model of any Digimon.** The game lends the partner's figure, and the evolution chart would show the one that is
   open. `host.image` could answer `/runtime/digimon/<id>` with a picture that it draws while a screen shows it, as
   `PartnerPortrait` already loads the species it is told. *Meanwhile:* Astra asks for that name and, as no picture comes,
   shows the small one enlarged. The simulator draws the models of the player's own packs.
8. **How to get a form without its requirements.** `evoreq.req.<species>` says `special:` of those that an event gives, and
   nothing of the items. A setting for each species with its item and its special rule (`evolution.yaml`, `specials` and
   `items`) would also tell those of a pack. So would the points that are enough (`pass_points`), which only come with the
   partner's own. The same goes for what `gate:` stands for, and for those that wake up on a map (`all_species.yaml`,
   `wake_up`). *Meanwhile:* `chart/other-ways.ts` has those of the original rules, and `PASSES` is 3.
