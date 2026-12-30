# dw-ui-modern

A second interface for [dw-engine](https://github.com/Indie-Modding-Games/dw-engine) games: React components in
TypeScript, drawn by [Orion](https://github.com/adoriona/orion), without a browser. It talks to the engine only through
its C interface for UI backends, so the engine links it like any other.

It is on its way. The screens follow the base look of the classic interface, and
[a list](docs/en/screens.md) says which are done; every other screen shows nothing and says so once in the log.

- `host/`: the backend, in C++. It starts Orion, carries the settings, events, commands and queries, and turns Orion's
  display list into the engine's draws.
- `app/`: the screens, in `src`. `mocks` and `simulator` show them without the game.
- `skins/`: an example of a skin of its own, a folder that anyone can make.
- `packs/ui_modern/`: the pack the engine mounts. The player picks it in the options as another interface.

Read next:

- [How the project is laid out](docs/en/architecture.md) ([español](docs/es/architecture.md))
- [Building and running](docs/en/building.md) ([español](docs/es/building.md))
- [Writing screens](docs/en/writing-screens.md) ([español](docs/es/writing-screens.md))
- [The screens, done and to do](docs/en/screens.md) ([español](docs/es/screens.md))
- [Seeing the screens without the game](docs/en/preview.md) ([español](docs/es/preview.md))
- [Making a skin, without compiling the game](docs/en/skins.md) ([español](docs/es/skins.md))
- [How the host works](docs/en/host.md) ([español](docs/es/host.md))
- [What we would ask of the engine](docs/en/engine-requests.md) ([español](docs/es/engine-requests.md))
- [What we would ask of Orion](docs/en/orion-requests.md) ([español](docs/es/orion-requests.md))

## License

[MIT](LICENSE).
