#!/usr/bin/env node
// Driver: node run.mjs [registry.json] [--only <page>] [--allow-pending]   (default registry: .design/registry.json)
// For each registry entry and viewport: open the URL with the gstack browser,
// inject rules + entry + check.js, collect the JSON report, print pass/fail.
// Exit code 1 if any hard rule fails, any entry errors, or an entry has no url
// (pass --allow-pending at design time to skip entries without a url).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compare } from "./compare.mjs";
import { openBrowser } from "./browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));

const regArg = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : ".design/registry.json";
const regPath = resolve(regArg);
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
const reg = JSON.parse(readFileSync(regPath, "utf8"));
const checkJs = readFileSync(join(here, "check.js"), "utf8");
const allowPending = process.argv.includes("--allow-pending");
const { dir: TMP, br } = openBrowser();

let failed = 0;
const add = (rep, list, rule, msg) => rep[list].push({ rule, msg, where: "" });
const reports = [];
for (const entry of reg.entries) {
  if (only && entry.page !== only) continue;
  if (!entry.url) {
    if (allowPending) { console.log(`\nPENDING  ${entry.page}: locked, but no build url yet`); continue; }
    failed++;
    reports.push({ entry: entry.page, error: "no build url", hard: [{ rule: "no-url", msg: "entry has no url", where: "" }], soft: [] });
    console.log(`\nFAIL  ${entry.page}: no build url (set "url", or pass --allow-pending at design time)`);
    continue;
  }
  for (const vp of entry.viewports || ["1440x900"]) {
   try {
    br("viewport", vp);
    br("goto", entry.url);
    const payload = `window.__RULES=${JSON.stringify(reg.rules || {})};window.__ENTRY=${JSON.stringify(entry)};` + checkJs;
    const f = join(TMP, "payload.js");
    writeFileSync(f, payload);
    const raw = br("eval", f);
    const rep = JSON.parse(raw.slice(raw.indexOf("{")));
    rep.entry = entry.page; rep.viewport = vp;
    reports.push(rep);
    // Screenshot match: entry.mockup = URL of the locked HTML, or entry.mockup_png = a saved PNG.
    if (entry.mockup || entry.mockup_png) {
      const tag = `${entry.page}-${vp}`.replace(/[^\w.-]+/g, "_");
      mkdirSync(join(TMP, "shots"), { recursive: true });
      const built = join(TMP, "shots", tag + ".built.png"), ref = join(TMP, "shots", tag + ".locked.png"), diff = join(TMP, "shots", tag + ".diff.png");
      br("screenshot", "--viewport", built);
      let refPath = entry.mockup_png ? resolve(dirname(regPath), entry.mockup_png.replace("{vp}", vp)) : ref;
      if (entry.mockup) { br("goto", entry.mockup); br("screenshot", "--viewport", ref); }
      const c = compare(built, refPath, diff, entry.tolerance ?? 16);
      rep.match = { ...c, built, locked: refPath, diff };
      const max = entry.max_diff_pct;
      const msg = `${c.diff_pct}% of pixels differ from the locked mockup` + (c.same_size ? "" : ` (size ${c.a.w}x${c.a.h} vs ${c.b.w}x${c.b.h})`);
      if (!c.same_size) add(rep, "hard", "mockup-size", msg);
      else if (max !== undefined && c.diff_pct > max) add(rep, "hard", "mockup-match", `${msg}, max ${max}%`);
      else add(rep, "soft", "mockup-match", msg + (max === undefined ? " (no max set: informational)" : ""));
    }
    const hard = rep.hard.length, soft = rep.soft.length;
    if (hard) failed++;
    console.log(`\n${hard ? "FAIL" : "PASS"}  ${entry.page} @ ${vp}   hard:${hard} soft:${soft}`);
    const group = (list, tag) => {
      const by = {};
      for (const x of list) (by[x.rule] = by[x.rule] || []).push(x);
      for (const [rule, xs] of Object.entries(by)) {
        console.log(`  ${tag} ${rule} (${xs.length})`);
        for (const x of xs.slice(0, 4)) console.log(`      ${x.msg}${x.where ? "  @ " + x.where : ""}`);
        if (xs.length > 4) console.log(`      ... ${xs.length - 4} more`);
      }
    };
    group(rep.hard, "HARD");
    group(rep.soft, "soft");
   } catch (e) {
    failed++;
    const msg = String(e.stderr || e.message || e).trim().split("\n").slice(0, 3).join(" | ");
    reports.push({ entry: entry.page, viewport: vp, error: msg, hard: [{ rule: "run-error", msg, where: "" }], soft: [] });
    console.log(`\nFAIL  ${entry.page} @ ${vp}   error: ${msg}`);
   }
  }
}
writeFileSync(join(TMP, "last-report.json"), JSON.stringify(reports, null, 2));
console.log(`\n${failed ? failed + " page state(s) failed" : "all page states passed"}. Full report: ${join(TMP, "last-report.json")}`);
process.exit(failed ? 1 : 0);
