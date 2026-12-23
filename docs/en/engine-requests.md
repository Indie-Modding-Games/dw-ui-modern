# What we would ask of the engine

What its UI contract could do better, found while moving the screens. No screen waits for any of them.

1. **`choose_slot` takes a number.** The contract declares its value as text, but the game drops anything that is not a
   number. *Meanwhile:* the slot list sends the number and says so in a comment.
2. **Pictures drawn without smoothing.** The host's drawing interface always smooths a texture, so the game's small
   pictures come out soft at three times their size. It needs a sampler per draw. The same is missing in Orion
   ([request 15](orion-requests.md)).
