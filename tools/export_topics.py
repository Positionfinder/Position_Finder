"""Write docs/data/topics.json: the topic list and patterns from collector/match.py, for the website's
in-browser CV matching (the CV never leaves the visitor's browser)."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "collector"))
import match  # noqa: E402

out = {}
for tid, (name, _) in match.TOPICS.items():
    out[tid] = {"name": name, "p": [[p.pattern, "giu" if p.flags & 2 else "gu"] for p in match._COMPILED[tid]]}
(ROOT / "docs/data/topics.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
print(len(out), "topics")
