import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { TerminalScreen } from "@lanej/studio/acceptance/terminal-screen.ts";

const fixture = await mkdtemp(join(tmpdir(), "producer-ui-"));
const launcher = fileURLToPath(new URL("./producer", import.meta.url));
const screen = new TerminalScreen(110, 28);
const config = join(fixture, "studio.json");
await writeFile(config, JSON.stringify({ integrations: { zellij: { enabled: false } } }));
const child = Bun.spawn([launcher, "lead", "--", "--offline", "--no-mcp"], {
  cwd: fixture,
  env: {
    ...process.env,
    TERM: "xterm-256color",
    COLORTERM: "truecolor",
    PI_CODING_AGENT_DIR: join(fixture, "agent"),
    STUDIO_CONFIG: config,
    STUDIO_STATE_DIR: join(fixture, "state"),
  },
  terminal: {
    cols: screen.columns,
    rows: screen.rows,
    data(_terminal, data) {
      void screen.feed(data);
    },
  },
});
async function see(pattern: RegExp): Promise<void> {
  const deadline = Date.now() + 10_000;
  do {
    await screen.settled();
    if (pattern.test(screen.display.join("\n"))) return;
    await Bun.sleep(25);
  } while (child.exitCode === null && Date.now() < deadline);
  throw new Error(`Missing ${pattern.source} in the terminal.\n${screen.display.join("\n")}`);
}

try {
  const terminal = child.terminal;
  assert.ok(terminal);
  await see(/full startup help/u);
  terminal.write("/producer\r");
  await see(/No retained attempts/u);
  await see(/Esc close/u);
  terminal.write("q");
  terminal.write("ready-to-edit");
  await see(/ready-to-edit/u);
  assert.doesNotMatch(screen.display.join("\n"), /No retained attempts/u);
  console.log(
    "The Studio composer opened, Producer displayed its dashboard, and closing it restored the Studio editor.",
  );
} finally {
  child.kill();
  await child.exited;
  screen.dispose();
  await rm(fixture, { recursive: true, force: true });
}
