"""Short summaries of each open position for the website's detail panel.

For every position on the site (docs/data/jobs.json and docs/data/linkedin.json) this reads the
announcement once and keeps:
  tasks         up to 4 lines from the "tasks / Aufgaben / funciones / zadania ..." part
  requirements  up to 4 lines from the "requirements / Ihr Profil / requisitos / wymagania ..." part
  contact       the contact line (name), email, and the application link when the page has one
Lines are translated to English with the same offline models as the titles (collector/translate.py).

Cache: data/summaries.json (by URL, original language + English). Output: docs/data/summaries.json
(English only, for positions currently on the site). Pages are fetched politely (robots.txt, delay).
LinkedIn and EURAXESS pages can't be read from GitHub; their summaries are written by the daily picks
task (as "summary" inside linkedin.json) or added to the cache from a browser.
"""
from __future__ import annotations

import json
import re
import sys
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))

ROOT = Path(__file__).resolve().parent.parent
JOBS = ROOT / "docs/data/jobs.json"
LINKEDIN = ROOT / "docs/data/linkedin.json"
CACHE = ROOT / "data/summaries.json"
OUT = ROOT / "docs/data/summaries.json"
SKIP_HOSTS = ("linkedin.com", "euraxess.ec.europa.eu")
MAX_LINES = 4
MAX_CHARS = 220

TASKS = re.compile(
    r"^(your |main |key )?(tasks?|duties|responsibilities|role|job description|description of (the )?(position|tasks)|"
    r"what you will do|what you'll do|research (topic|project|tasks)|project description|"
    r"(ihre |deine )?aufgaben(gebiete?|bereich)?|t[aä]tigkeits?(bereich|feld|profil)|das erwartet sie|"
    r"funciones|tareas|descripci[oó]n del (puesto|trabajo)|actividades|objeto del contrato|"
    r"funcions|tasques|"
    r"zadania|zakres (obowi[aą]zk[oó]w|zada[nń])|opis stanowiska|"
    r"n[aá]pl[nň] pr[aá]ce|popis pozice|"
    r"sarcini|atribu[tț]ii|descrierea postului|"
    r"g[oö]rev(ler)?|i[sş] tan[ıi]m[ıi])\b", re.I)
REQS = re.compile(
    r"^(your |our |candidate |applicant )?(requirements?|qualifications?|profile|skills|eligibility|"
    r"we (are looking for|expect|seek)|what you (bring|offer)|who (we are looking for|you are)|selection criteria|"
    r"(ihr |dein )?profil|anforderungen|voraussetzungen|qualifikation(en)?|einstellungsvoraussetzungen|das bringen sie mit|"
    r"was sie mitbringen|requisitos|perfil|formaci[oó]n|m[eé]ritos|requisits|"
    r"wymagania|wymagane|oczekujemy|kwalifikacje|po[zž]adavky|kvalifika[cč]n[ií] p[rř]edpoklady|"
    r"cerin[tț]e|condi[tț]ii (de participare|specifice)|aranan (nitelikler|[sş]artlar)|ba[sş]vuru [sş]artlar[ıi])\b", re.I)
OTHER = re.compile(
    r"^(we offer|what we offer|our offer|benefits|wir bieten|unser angebot|ofrecemos|se ofrece|condiciones|"
    r"oferujemy|nab[ií]z[ií]me|oferim|application|how to apply|apply|bewerbung|ihre bewerbung|solicitud(es)?|"
    r"presentaci[oó]n de solicitudes|contact|kontakt|contacto|ansprechpartner|deadline|bewerbungsfrist|plazo|"
    r"termin|documents|unterlagen|documentaci[oó]n|about (us|the (institute|university|group|company))|"
    r"[uü]ber uns|sobre nosotros|selection process|equal opportunit|diversity|data protection|datenschutz)\b", re.I)
CONTACT = re.compile(r"\b(contact( person)?|for (further|more) information|questions|ansprechpartner(in)?|"
                     r"kontakt|r[uü]ckfragen|fragen|persona de contacto|contacto|informaci[oó]n adicional|"
                     r"osoba do kontaktu|kontaktn[ií] osoba|persoan[aă] de contact|ileti[sş]im)\b", re.I)
EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
NAME = re.compile(r"(?:(?:Prof\.|Dr\.|Dra\.|Prof\.ª|PD|Univ\.-Prof\.)\s*)+[A-ZÁÉÍÓÚÄÖÜŁŚŻŹĆŃČŘŠŽ][\w'’\-]+(?:\s+[A-ZÁÉÍÓÚÄÖÜŁŚŻŹĆŃČŘŠŽ][\w'’\-]+){0,3}"
                  r"|(?:Mr\.?|Ms\.?|Mrs\.?|Frau|Herr|Sr\.|Sra\.)\s+[A-ZÁÉÍÓÚÄÖÜ][\w'’\-]+(?:\s+[A-ZÁÉÍÓÚÄÖÜ][\w'’\-]+){0,2}")
APPLY = re.compile(r"apply|application (portal|form)|bewerb|solicit|inscrip|candidat|aplikuj|z[łl]o[zż] (wniosek|aplikacj)|"
                   r"p[rř]ihl[aá][sš]|aplic[aă]|ba[sş]vur", re.I)
BULLET = re.compile(r"^[\-–•·*▪◦●■►✓\d]+[.)]?\s+")


def heading_like(line: str) -> bool:
    s = line.strip()
    return len(s) <= 70 and (s.endswith(":") or len(s.split()) <= 6) and not s.endswith(".")


def section(lines: list[str], start: re.Pattern) -> list[str]:
    """Lines under the first heading that matches `start`, until the next heading."""
    for i, line in enumerate(lines):
        s = line.strip().rstrip(":").strip()
        if not start.match(s) or not heading_like(line):
            continue
        out = []
        for nxt in lines[i + 1:i + 40]:
            t = nxt.strip()
            if not t:
                continue
            bare = t.rstrip(":")
            if (OTHER.match(bare) or CONTACT.match(bare)) and out:
                break
            if heading_like(t) and (TASKS.match(bare) or REQS.match(bare) or OTHER.match(bare) or t.endswith(":")) and out:
                break
            t = BULLET.sub("", t)
            if len(t) < 12:
                continue
            out.append(t[:MAX_CHARS] + ("…" if len(t) > MAX_CHARS else ""))
            if len(out) >= MAX_LINES:
                break
        if out:
            return out
    return []


def contact_of(lines: list[str]) -> dict:
    text = "\n".join(lines)
    emails = [e for e in (m.group(0) for m in EMAIL.finditer(text))
              if not re.search(r"noreply|no-reply|datenschutz|privacy|dpo|protecciondedatos", e, re.I)]
    name = ""
    for i, line in enumerate(lines):
        if CONTACT.search(line):
            window = " ".join(lines[i:i + 3])
            m = NAME.search(window)
            if m:
                name = m.group(0).strip()
                break
    if not name and emails:
        # the line holding the first email often names the person
        for line in lines:
            if emails[0] in line:
                m = NAME.search(line)
                if m:
                    name = m.group(0).strip()
                break
    return {"contact": name, "email": emails[0] if emails else ""}


def summarize_lines(lines: list[str]) -> dict:
    out = {"tasks": section(lines, TASKS), "requirements": section(lines, REQS)}
    out.update(contact_of(lines))
    return out


def read(url: str) -> dict | None:
    """Fetch the announcement and return lines + an application link (None if it can't be read)."""
    from bs4 import BeautifulSoup
    from collect import clean, main_element, pdf_segments
    from fetch import Blocked, fetch
    try:
        r = fetch(url)
    except Blocked:
        return None
    except Exception:  # noqa: BLE001
        return None
    ctype = r.headers.get("Content-Type", "").lower()
    if "pdf" in ctype or url.lower().endswith(".pdf"):
        return {"lines": pdf_segments(url), "apply_url": ""}
    if "html" not in ctype:
        return None
    soup = BeautifulSoup(r.text, "lxml")
    for tag in soup(["script", "style", "nav", "header", "footer", "aside", "noscript"]):
        tag.decompose()
    main = main_element(soup)
    lines = [clean(x) for x in main.get_text("\n").split("\n") if clean(x)]
    apply_url = ""
    for a in main.find_all("a", href=True):
        label = clean(a.get_text(" ")) + " " + a["href"]
        if APPLY.search(label) and not a["href"].startswith(("mailto:", "#", "javascript")):
            apply_url = urldefrag(urljoin(r.url, a["href"]))[0]
            break
    if sum(len(x) for x in lines) < 2500:  # short page: the call text is in a linked PDF
        for a in main.find_all("a", href=True):
            if a["href"].lower().endswith(".pdf"):
                lines += pdf_segments(urldefrag(urljoin(r.url, a["href"]))[0])
                break
    return {"lines": lines[:3000], "apply_url": apply_url}


def lang_of(text: str, country: str) -> str:
    from translate import language
    return language(text[:400], country)


def main() -> None:
    jobs = json.loads(JOBS.read_text(encoding="utf-8"))
    li = json.loads(LINKEDIN.read_text(encoding="utf-8")) if LINKEDIN.exists() else {"items": []}
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    items = [i for i in jobs["items"] if i.get("kind") != "call"] + li.get("items", [])
    today = date.today().isoformat()

    new = 0
    for it in items:
        url = it["url"]
        if it.get("summary") or url in cache:
            continue
        if any(h in urlsplit(url).netloc for h in SKIP_HOSTS):
            continue
        got = read(url)
        if not got:
            cache[url] = {"fetched": today, "status": "unreadable"}
            continue
        s = summarize_lines(got["lines"])
        s.update(apply_url=got["apply_url"], fetched=today, status="ok",
                 lang=lang_of(" ".join(s["tasks"] + s["requirements"]) or it.get("title", ""), it.get("country", "ES")))
        cache[url] = s
        new += 1

    # English versions of the task/requirement lines
    todo = {}
    for url, s in cache.items():
        if s.get("status") == "ok" and "tasks_en" not in s:
            todo.setdefault(s.get("lang", "en"), []).append(s)
    if todo:
        tr = {}
        need = {l for l in todo if l != "en"}
        if need:
            try:
                from translate import load_translators
                tr = load_translators(need)
            except Exception as e:  # noqa: BLE001
                print("translator unavailable:", e)
        for lang, group in todo.items():
            f = (lambda t: t) if lang == "en" else tr.get(lang)
            if f is None:
                continue  # try again next run
            for s in group:
                try:
                    s["tasks_en"] = [f(t).strip() for t in s["tasks"]]
                    s["requirements_en"] = [f(t).strip() for t in s["requirements"]]
                except Exception as e:  # noqa: BLE001
                    print("translation failed:", e)

    # forget pages of positions that left the site more than 60 days ago
    live = {i["url"] for i in items}
    old = (date.today() - timedelta(days=60)).isoformat()
    cache = {u: s for u, s in cache.items() if u in live or s.get("fetched", "") >= old}
    CACHE.parent.mkdir(exist_ok=True)
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")

    out = {}
    for url in live:
        s = cache.get(url)
        if not s or s.get("status") != "ok":
            continue
        tasks = s.get("tasks_en") or (s["tasks"] if s.get("lang") == "en" else [])
        reqs = s.get("requirements_en") or (s["requirements"] if s.get("lang") == "en" else [])
        entry = {k: v for k, v in {"tasks": tasks, "requirements": reqs, "contact": s.get("contact", ""),
                                   "email": s.get("email", ""), "apply_url": s.get("apply_url", "")}.items() if v}
        if entry:
            out[url] = entry
    OUT.write_text(json.dumps({"generated": today, "items": out}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"summaries: {new} new pages read, {len(out)} positions with a summary")


if __name__ == "__main__":
    main()
