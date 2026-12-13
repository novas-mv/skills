#!/usr/bin/env python3
"""Send one request to Jev (typesafe/jev-1.13) through OpenRouter and print the answers.

Usage: jev.py request.json
  request.json holds {"state": ..., "questions": {...}}; "model" is added if missing.

The API key is read from the macOS Keychain (service "openrouter-api-key") or the
OPENROUTER_API_KEY environment variable. It is never printed.
"""
import json, os, subprocess, sys, time, urllib.error, urllib.request

URL = "https://openrouter.ai/api/alpha/decisions"
MODEL = "typesafe/jev-1.13"


def get_key():
    key = os.environ.get("OPENROUTER_API_KEY")
    if key:
        return key.strip()
    r = subprocess.run(
        ["security", "find-generic-password", "-a", os.environ.get("USER", ""), "-s", "openrouter-api-key", "-w"],
        capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("No key. Run: security add-generic-password -a \"$USER\" -s openrouter-api-key -w")
    return r.stdout.strip()


def main():
    body = json.load(open(sys.argv[1]))
    body.setdefault("model", MODEL)
    req = urllib.request.Request(
        URL, data=json.dumps(body).encode(),
        headers={"Authorization": "Bearer " + get_key(), "Content-Type": "application/json"})
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw, status = resp.read(), resp.status
    except urllib.error.HTTPError as e:
        print(f"HTTP {e.code}\n{e.read().decode()}")
        sys.exit(1)
    ms = round((time.time() - t0) * 1000)
    out = json.loads(raw)
    print(json.dumps({"status": status, "elapsed_ms": ms, **out}, indent=2))


if __name__ == "__main__":
    main()
