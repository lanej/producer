import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { readRuntimeStatus } from "./runtime/status.ts";
import { createRuntimeDashboard } from "./runtime/status-tui.ts";

export default function producerUI(pi: ExtensionAPI): void {
  pi.registerCommand("producer", {
    description: "Inspect approved work and return to the Studio conversation",
    async handler(_args, ctx) {
      if (!ctx.hasUI) throw new Error("The Producer dashboard needs an interactive terminal");
      const snapshot = await readRuntimeStatus();
      await ctx.ui.custom<void>(async (tui, _theme, _keys, done) => {
        const view = await createRuntimeDashboard(
          snapshot,
          tui,
          () => done(),
          (error) => {
            ctx.ui.notify(error instanceof Error ? error.message : String(error), "error");
            done();
          },
          () => Math.max(3, tui.terminal.rows - Math.max(4, Math.floor(tui.terminal.rows * 0.16))),
        );
        return view.component;
      });
    },
  });
}
