// Shared browser setup for run.mjs and lock.mjs.
// Each run gets its own temp dir and its own gstack browse daemon (BROWSE_STATE_FILE
// points at a state file inside the run dir), so concurrent runs never share a page.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function openBrowser(prefix = "design-check-") {
  const BROWSE = process.env.BROWSE || join(process.env.HOME || "", ".claude/skills/gstack/browse/dist/browse");
  if (!existsSync(BROWSE)) {
    console.error(`design-check: gstack browse binary not found at ${BROWSE}.\nInstall gstack (browse skill) or set BROWSE=/path/to/browse.`);
    process.exit(2);
  }
  const dir = mkdtempSync(join(tmpdir(), prefix));
  const env = { ...process.env, BROWSE_STATE_FILE: join(dir, "browse-state.json") };
  delete env.BROWSE_PORT; delete env.BROWSE_SERVER_PORT;
  const br = (...a) => execFileSync(BROWSE, a, { encoding: "utf8", env }).trim();
  const close = () => { try { br("stop"); } catch {} };
  process.on("exit", close);
  return { dir, br, close };
}
