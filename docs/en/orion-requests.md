# What we would ask of Orion

What this host misses in Orion `73939e8`, most blocking first, and what it does meanwhile. Every request is generic: none
needs to know about a game engine. No screen waits for any of them.

1. **A radius per corner.** Tabs are round at the top only. *Meanwhile:* they are square.
2. **A bundle from memory.** A pack can be inside an archive. *Meanwhile:* the files go to a private folder first.
3. **Calls that answer at once**, for texts and key names. *Meanwhile:* the host runs up to six rounds of update and
   answers in a frame.
4. **Nullable records, unions and maps in the host schema.** *Meanwhile:* a value that may be missing is a list of zero or
   one, and names with a place in them are a list of `{at, value}`.
5. **The glyphs again on request**, for a host that loses its atlas, and the pictures a bundle lacks in the C interface.
6. **Sources that pass `noUncheckedIndexedAccess`.** The packages are TypeScript sources, so ours is the check they go
   through. *Meanwhile:* it is off.
