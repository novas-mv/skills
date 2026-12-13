#!/usr/bin/env python3
"""Model router: Jev sizes each message, Claude hands small jobs to a smaller model.

  route.py hook            UserPromptSubmit hook (reads the event on stdin)
  route.py on | off        flip the switch
  route.py status          switch, messages per size, Jev cost so far
  route.py test FILE.json  size a list of sample messages and print a table

State lives in ~/.claude/model-router/state.json (counts and cost only, never message text).
The API key comes from the macOS Keychain (service "openrouter-api-key") or OPENROUTER_API_KEY.
Anything that goes wrong in hook mode ends in silence: the message goes through as if the router
was not there.
"""
import json, os, subprocess, sys, time, urllib.request

URL = "https://openrouter.ai/api/alpha/decisions"
MODEL = "typesafe/jev-1.13"
SIZES = ["tiny", "everyday", "large", "hardest"]
MIN_CONFIDENCE = 0.6
MIN_STANDALONE = 0.5
TIMEOUT = 2.5
MAX_CHARS = 4000
DIR = os.path.expanduser("~/.claude/model-router")
STATE = os.path.join(DIR, "state.json")

QUESTIONS = {
    "size": {
        "type": "choice",
        "instructions": "What is the smallest model that can do this job well?",
        "criteria": {
            "tiny": "A lookup, a rename, or a one-line answer",
            "everyday": "A normal email, post or short document",
            "large": "A multi-step build, research, or a full report",
            "hardest": "Strategy, or anything where a wrong call is expensive",
        },
    },
    "standalone": {
        "type": "noul",
        "instructions": "Can this message be understood and done on its own, without the earlier conversation?",
        "criteria": {
            "true": "It names the whole task itself",
            "false": "It is a short reply that only makes sense inside the conversation, such as 'yes do that' or 'the second one'",
        },
    },
}


def load():
    try:
        s = json.load(open(STATE))
    except Exception:
        s = {}
    s.setdefault("enabled", False)
    s.setdefault("counts", {})
    for k in SIZES + ["self"]:
        s["counts"].setdefault(k, 0)
    s.setdefault("cost", 0.0)
    s.setdefault("errors", 0)
    return s


def save(s):
    os.makedirs(DIR, exist_ok=True)
    tmp = STATE + ".tmp"
    json.dump(s, open(tmp, "w"), indent=2)
    os.replace(tmp, STATE)


def key():
    k = os.environ.get("OPENROUTER_API_KEY")
    if k:
        return k.strip()
    r = subprocess.run(["security", "find-generic-password", "-a", os.environ.get("USER", ""),
                        "-s", "openrouter-api-key", "-w"], capture_output=True, text=True, timeout=2)
    if r.returncode != 0:
        raise RuntimeError("no key")
    return r.stdout.strip()


def ask(message, timeout=TIMEOUT):
    body = {"model": MODEL, "state": {"message": message[:MAX_CHARS]}, "questions": QUESTIONS}
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={
        "Authorization": "Bearer " + key(), "Content-Type": "application/json"})
    t0 = time.time()
    with urllib.request.urlopen(req, timeout=timeout) as r:
        out = json.load(r)
    a = out["answers"]
    return {
        "size": a["size"]["choice"],
        "confidence": a["size"]["confidence"],
        "standalone": a["standalone"]["noul"],
        "cost": out.get("usage", {}).get("cost", 0) or 0,
        "ms": round((time.time() - t0) * 1000),
    }


def decide(j):
    """Return the size to hand the job to, or None to handle it in the main chat."""
    if j["size"] not in SIZES or j["confidence"] < MIN_CONFIDENCE or j["standalone"] < MIN_STANDALONE:
        return None
    return j["size"]


def hook():
    try:
        s = load()
        if not s["enabled"]:
            return
        prompt = (json.load(sys.stdin).get("prompt") or "").strip()
        if not prompt or prompt.startswith("/"):
            return
        try:
            j = ask(prompt)
        except Exception:
            s["errors"] += 1
            save(s)
            return
        size = decide(j)
        s["cost"] += j["cost"]
        s["counts"][size or "self"] += 1
        save(s)
        if not size:
            return
        note = (f"[model-router] Jev sized this message as '{size}' ({round(j['confidence'] * 100)}% sure). "
                f"Hand the job to the Agent tool with subagent_type 'model-router:router-{size}'. "
                "Give it the user's full request plus any context it needs (it cannot see this chat). "
                "Then pass its answer back to the user as is, keeping its last line that names the model. "
                "If the agent fails, do the job yourself.")
        print(json.dumps({"hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": note}}))
    except Exception:
        return


def status():
    s = load()
    c = s["counts"]
    print("Router:", "ON" if s["enabled"] else "OFF")
    for k in SIZES:
        print(f"  {k:9} {c[k]}")
    print(f"  {'handled in main chat':9} {c['self']}")
    print(f"Jev cost so far: ${s['cost']:.6f}   Jev failures skipped: {s['errors']}")


def test(path):
    rows, total = [], 0.0
    for m in json.load(open(path)):
        j = ask(m, timeout=20)
        total += j["cost"]
        rows.append((m, j))
    print("| # | Message | Jev picked | Sure | Standalone | Goes to | ms |\n|---|---|---|---|---|---|---|")
    for i, (m, j) in enumerate(rows, 1):
        d = decide(j)
        short = (m[:60] + "...") if len(m) > 60 else m
        print(f"| {i} | {short} | {j['size']} | {round(j['confidence'] * 100)}% | {round(j['standalone'] * 100)}% | "
              f"{'router-' + d if d else 'main chat'} | {j['ms']} |")
    print(f"\nJev cost for {len(rows)} messages: ${total:.6f}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    if cmd == "hook":
        hook()
    elif cmd in ("on", "off"):
        s = load(); s["enabled"] = cmd == "on"; save(s); status()
    elif cmd == "status":
        status()
    elif cmd == "test":
        test(sys.argv[2])
    else:
        sys.exit(__doc__)
