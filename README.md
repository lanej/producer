# Producer

Producer opens the [Studio](https://github.com/lanej/studio) agent harness with an execution dashboard. Use Studio's conversation, models, tools, and local planning as usual. Open `/producer` to inspect approved work, then close the panel to return to the same composer.

Producer owns scheduling, the managed worker and reviewer hosts, and their dashboard. Beads owns readiness and claims. The worktree manager owns checkout allocation. Publisher owns pull requests and merge effects.

## Start

Producer uses Bun 1.4.5 or newer and a prepared Studio 0.1.1 installation or checkout. Binding keeps the Studio UI, Pi host, themes, and patched dependencies on the same revision.

```sh
git clone https://github.com/lanej/producer.git ~/src/producer
cd ~/src/producer
bun run link:studio
mkdir -p ~/.local/bin
ln -s "$PWD/scripts/producer" ~/.local/bin/producer
producer
```

If you develop against a Studio checkout, pass its absolute path to `bun run link:studio -- /path/to/studio` after installing Studio's pinned dependencies. An ordinary Studio install can run without Producer. With managed work enabled, Studio discovers `producer` on PATH and requests scheduling after handoff.

- `producer` or `producer lead` opens the Studio conversation with the Producer dashboard command.
- `producer status` opens the dashboard directly. Redirected output prints a summary. `--json` prints the retained snapshot for scripts.
- `producer start` requests a detached supervisor. Check `producer status --json` to confirm that it owns scheduling.
- `producer stop` stops admission. Existing task hosts settle under their retained ownership.
- `producer skill` prints workflow and recovery guidance.

## Studio compatibility

Producer's implementation lives in this repository. The current integration shares Studio's configuration, retained SQLite schema, task and handoff contracts, and Pi host. This preserves existing attempts and the supervisor fence across the repository split. Use compatible Studio and Producer versions when resuming managed work. The runtime and dashboard sources were extracted from the [Studio source at the split](https://github.com/lanej/studio/tree/a948cf614dcb98da598d6a8d2a5f527ab0a3ea27/execution).

Run `bun run check:build` and `bun run check:ui` after binding Studio. The UI check opens a native Pi session, enters the Producer dashboard, and returns to the Studio editor with a working composer.
