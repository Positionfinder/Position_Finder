"""Write docs/data/topics.json: the topic list and patterns from collector/match.py, for the website's
in-browser CV matching and field filters (the CV never leaves the visitor's browser)."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "collector"))
import match  # noqa: E402

topics = {}
for tid, (name, _) in match.TOPICS.items():
    topics[tid] = {"name": name, "field": match.FIELD_OF[tid], "weak": tid in match.WEAK,
                   "p": [[p.pattern, "giu" if p.flags & 2 else "gu"] for p in match._COMPILED[tid]]}
out = {"fields": {f: {"name": n, "topics": ts} for f, (n, ts) in match.FIELDS.items()},
       "off_field": match.OFF_FIELD.pattern, "teaching": match.TEACHING.pattern, "vague": match.VAGUE.pattern, "specific": sorted(match.SPECIFIC), "topics": topics}
(ROOT / "docs/data/topics.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
print(len(topics), "topics")
