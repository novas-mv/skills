#!/usr/bin/env node
// Lock a design. One command does what used to be manual:
//   1. runs the page rules on the mockup (refuses to lock if a hard rule fails; --force to override)
//   2. saves a screenshot per viewport as the locked reference
//   3. derives the checks from the mockup itself (headings, primary-button count)
//   4. writes the registry entry, so the build is checked with no extra work
//
//   node lock.mjs --page quote-guest --mockup http://localhost:8733/dives.html \
//        [--build-url http://localhost:3000/book/x/quotes/abc] [--viewports 375x812,1440x900] \
//        [--max-diff <pct>] [--registry .design/registry.json] [--force] [--check-only]
// --check-only: run the page rules on the mockup and write nothing (the pre-show check).
// Screenshots and the registry are written only after the hard-rule gate passes (or --force).
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openBrowser } from "./browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > -1 ? process.argv[i + 1] : d; };
const page = arg("page"), mockup = arg("mockup");
if (!page || !mockup) { console.error("need --page and --mockup"); process.exit(2); }
const regPath = resolve(arg("registry", ".design/registry.json"));
const viewports = arg("viewports", "1440x900").split(",");
const force = process.argv.includes("--force");
const checkOnly = process.argv.includes("--check-only");
const { dir: TMP, br } = openBrowser("design-lock-");

const reg = existsSync(regPath) ? JSON.parse(readFileSync(regPath, "utf8")) : { rules: {}, entries: [] };
const checkJs = readFileSync(join(here, "check.js"), "utf8");
const primarySel = reg.rules.primary_selector || ".os-btn--primary,.dv-btn--primary,.btn-primary,.ec-btn--primary";
const lockDir = join(dirname(regPath), "locked", page);
const shots = [];

let derived = null, blocked = 0;
for (const vp of viewports) {
  br("viewport", vp);
  br("goto", mockup);
  // 1. page rules on the mockup
  const entry = { page, must_have_text: [], max_count: {} };
  writeFileSync(join(TMP, "lock-payload.js"), `window.__RULES=${JSON.stringify(reg.rules || {})};window.__ENTRY=${JSON.stringify(entry)};` + checkJs);
  const raw = br("eval", join(TMP, "lock-payload.js"));
  const rep = JSON.parse(raw.slice(raw.indexOf("{")));
  if (rep.hard.length) {
    blocked += rep.hard.length;
    console.log(`\n${vp}: ${rep.hard.length} hard problem(s) in the mockup:`);
    for (const x of rep.hard.slice(0, 8)) console.log(`  - ${x.rule}: ${x.msg}${x.where ? "  @ " + x.where : ""}`);
  }
  // 3. derive checks from the mockup (once, from the first viewport)
  if (!derived) {
    writeFileSync(join(TMP, "lock-derive.js"), `(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const heads = [...document.querySelectorAll("h1,h2")].filter(vis).map(e => e.innerText.trim()).filter(Boolean).slice(0, 3);
      const prim = [...document.querySelectorAll(${JSON.stringify(primarySel)})].filter(vis).length;
      return JSON.stringify({ heads, prim }); })()`);
    const d = br("eval", join(TMP, "lock-derive.js")); derived = JSON.parse(d.slice(d.indexOf("{")));
  }
  // 2. locked screenshot (into the run dir; copied to the project only after the gate)
  if (!checkOnly) { const p = join(TMP, `lock-${vp}.png`); br("screenshot", "--viewport", p); shots.push([vp, p]); }
}
if (checkOnly) {
  console.log(blocked ? `\nCHECK FAILED: ${blocked} hard problem(s). Nothing written.` : `\nCHECK PASSED. Nothing written (--check-only).`);
  process.exit(blocked ? 1 : 0);
}
if (blocked && !force) { console.log(`\nNOT locked. Fix the mockup first (or pass --force). Nothing written.`); process.exit(1); }
mkdirSync(lockDir, { recursive: true });
for (const [vp, p] of shots) writeFileSync(join(lockDir, `${vp}.png`), readFileSync(p));

// 4. registry entry
const entry = {
  page,
  url: arg("build-url", null),            // the real app route; the build session fills this in
  viewports,
  mockup_png: `locked/${page}/{vp}.png`,
  ...(arg("max-diff") !== undefined ? { max_diff_pct: Number(arg("max-diff")) } : {}), // unset: diff is info only
  must_have_text: derived.heads,
  max_count: derived.prim ? { [primarySel]: derived.prim } : {},
  locked_from: mockup,
  locked_at: new Date().toISOString().slice(0, 10),
};
// Parallel locks: re-read the registry under a lock right before writing, so no entry is lost.
const lockPath = regPath + ".lock";
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
for (let t = 0; ; t++) {
  try { mkdirSync(lockPath); break; } catch (e) {
    if (e.code !== "EEXIST") throw e;
    try { if (Date.now() - statSync(lockPath).mtimeMs > 30000) { rmSync(lockPath, { recursive: true, force: true }); continue; } } catch {}
    if (t > 600) { console.error(`registry is locked: ${lockPath}`); process.exit(2); }
    sleep(100);
  }
}
try {
  const fresh = existsSync(regPath) ? JSON.parse(readFileSync(regPath, "utf8")) : { rules: reg.rules || {}, entries: [] };
  fresh.entries = (fresh.entries || []).filter((e) => e.page !== page).concat(entry);
  const tmp = `${regPath}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(fresh, null, 2) + "\n");
  renameSync(tmp, regPath);
} finally { rmSync(lockPath, { recursive: true, force: true }); }
console.log(`\nLocked "${page}" at ${viewports.join(", ")}${blocked ? " (FORCED past " + blocked + " hard problems)" : ""}.`);
console.log(`  checks derived: headings ${JSON.stringify(derived.heads)}, primary buttons ${derived.prim}`);
console.log(`  registry: ${regPath}`);
console.log(entry.url ? `  build url: ${entry.url}` : `  build url: not set yet. Set "url" on this entry (or re-run with --build-url) before the build check can run.`);
