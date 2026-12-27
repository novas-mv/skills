#!/usr/bin/env python3
"""Pick the smallest test set for a design/UX branch from its diff.

Usage: python3 test_scope.py --config <profile>.test-scope.json [--base <ref>] [--repo <dir>]

Prints the tier (visual | ux), why, any high-risk files, and the exact commands to run.
visual = no functional file changed. ux = functional files changed (still design scope: test the
changed files and the flows they touch). High-risk files add their named contract tests and a flag
for the hub's report. The full suite is never printed: CI runs it once on the MR.
"""
import argparse, fnmatch, json, os, re, subprocess, sys

ORDER = ["ux", "visual"]  # first matching tier wins per file; ux wins overall


def git(repo, *args):
    return subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, check=True).stdout


def changed_files(repo, base):
    if not base:
        for ref in ("origin/main", "main"):
            try:
                base = git(repo, "merge-base", "HEAD", ref).strip()
                break
            except subprocess.CalledProcessError:
                continue
    committed = git(repo, "diff", "--name-only", f"{base}...HEAD").split()
    working = git(repo, "diff", "--name-only", "HEAD").split()
    untracked = git(repo, "ls-files", "--others", "--exclude-standard").split()
    return base, sorted(set(committed + working + untracked))


def tier_of(path, tiers):
    for name in ORDER:
        if any(fnmatch.fnmatch(path, g) for g in tiers.get(name, [])):
            return name
    return "ux"  # unknown files are treated as functional UI, never silently as visual


def mapped_tests(path, repo, rules):
    found = []
    for rule in rules:
        m = re.match(rule["from"], path)
        if not m:
            continue
        if "to" in rule:
            cand = m.expand(rule["to"])
            if os.path.exists(os.path.join(repo, cand)):
                found.append(cand)
        if "grep" in rule:
            needle = m.expand(rule["pattern"])
            try:
                out = git(repo, "grep", "-l", "-F", needle, "--", *rule["grep"])
                found += out.split()[: rule.get("max", 5)]
            except subprocess.CalledProcessError:
                pass
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    ap.add_argument("--base")
    ap.add_argument("--repo", default=".")
    a = ap.parse_args()
    cfg = json.load(open(a.config))
    base, files = changed_files(a.repo, a.base)
    if not files:
        print("No changes against", base)
        return 0

    by_tier = {t: [] for t in ORDER}
    for f in files:
        by_tier[tier_of(f, cfg["tiers"])].append(f)
    tier = next(t for t in ORDER if by_tier[t])
    risky = {}
    for rule in cfg.get("high_risk", []):
        hits = [f for f in files if any(fnmatch.fnmatch(f, g) for g in rule["globs"])]
        if hits:
            risky[rule["name"]] = (hits, rule.get("tests", []))

    print(f"base: {base}\ntier: {tier}")
    for t in ORDER:
        if by_tier[t]:
            print(f"  {t} files ({len(by_tier[t])}): " + ", ".join(by_tier[t]))
    for name, (hits, _) in risky.items():
        print(f"  HIGH-RISK {name}: " + ", ".join(hits) + "  -> flag in the report to the hub")
    shared = [f for f in files if any(fnmatch.fnmatch(f, g) for g in cfg.get("shared", []))]
    print("regression scope: " + ("ALL registry pages (shared files changed: " + ", ".join(shared) + ")"
                                  if shared else "touched pages only"))

    tests = []
    for f in by_tier["ux"] + (by_tier["visual"] if cfg.get("map_visual_files", True) else []):
        tests += mapped_tests(f, a.repo, cfg.get("map", []))
    tests = [t for t in dict.fromkeys(tests) if t not in files or t.endswith(cfg.get("test_suffix", "_test.rb"))]
    tests += [f for f in files if f.endswith(cfg.get("test_suffix", "_test.rb"))]
    tests = list(dict.fromkeys(tests))
    unit = [t for t in tests if not any(t.startswith(p) for p in cfg.get("browser_test_dirs", []))]
    browser = [t for t in tests if t not in unit]

    print("\nrun, in order:")
    for cmd in cfg["always"].get(tier, []):
        print("  " + cmd)
    for name, (_, extra) in risky.items():
        if extra:
            print(f"  {cfg['unit_cmd'].format(files=' '.join(extra))}   # {name} contract tests")
    if unit:
        print("  " + cfg["unit_cmd"].format(files=" ".join(unit)))
    if tier == "ux" and browser:
        print("  " + cfg["browser_cmd"].format(files=" ".join(browser)))
    elif browser:
        print(f"  (skipped {len(browser)} browser test(s): visual-only change; the harness covers it)")
    print("\nnot run here: the full suite (CI runs it once on the MR).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
