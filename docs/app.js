(() => {
  const $ = (s) => document.querySelector(s);
  const COUNTRY = { ES: "Spain", DE: "Germany", PL: "Poland", CZ: "Czech Republic", RO: "Romania", TR: "Turkey" };
  const state = { showApplied: false, country: "all", level: "all", source: "all", topics: new Set(), q: "", region: "", sort: "new", matchf: "all", calls: false };
  let DATA = { items: [] };
  let SUM = {};
  let TOPICS = {};          // id -> {name, re: [RegExp]}
  const NAME2ID = {};       // topic display name -> id
  const STRONG = 60;

  // ---------- storage (each wrapped: private windows can block it) ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // "Applied" ticks are kept in this browser only (key pf_applied: {url: "YYYY-MM-DD"}).
  // The scheduled search reads them from his Chrome and marks the rows "Applied" in D:\Positions.xlsx.
  const AKEY = "pf_applied";
  let applied = load(AKEY, {}) || {};
  const isApplied = (it) => Object.prototype.hasOwnProperty.call(applied, it.url);

  // CV profile: only topic weights are stored (key pf_cv: {name, date, w: {topicId: 1|2|3}}); never the CV text.
  const CVKEY = "pf_cv";
  let CV = load(CVKEY, null);

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const daysTo = (iso) => Math.round((new Date(iso + "T00:00:00") - today) / 86400000);
  const fmt = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const STAGE = { R1: "PhD & master's", R2: "Postdoc / recognised researcher", R3: "Established researcher", R4: "Leading researcher" };
  const SHOW_COUNTRIES = new Set(["ES", "DE"]); // the site covers Spain and Germany for now
  // Only the employer's own page is ever linked: never LinkedIn, EURAXESS or other aggregators.
  const AGG = /linkedin\.com|euraxess|facultyradar|indeed\.|glassdoor/i;
  const applyUrl = (it) => {
    const s = it.summary || SUM[it.url] || {};
    return [it.apply_url, s.apply_url, it.url].find((u) => u && !AGG.test(u)) || null;
  };
  // Career stage (EU researcher profiles R1–R4); the collector sends it as "stage", this is the fallback.
  function stageOf(it) {
    if (it.stage !== undefined && it.stage !== null) return it.stage;
    if (it.level === "professional") return null;
    if (it.level === "phd") return "R1";
    const t = `${it.title} ${it.title_en || ""}`;
    if (/\b(full|associate) professor|catedr[aà]tic|\bW[23]\b|director|leading researcher|\bR4\b|icrea|principal investigator/i.test(t)) return "R4";
    if (/established researcher|\bR3\b|senior (researcher|scientist)|junior[- ](research[- ])?group[- ]leader|tenure[- ]track|ram[oó]n y cajal|lecturer|habilitation/i.test(t)) return "R3";
    if (it.level === "postdoc") return "R2";
    if (/\bR1\b|ph\.?\s?d\.? (student|candidate)|doctorand|doktorand|predoc/i.test(t)) return "R1";
    return "R2";
  }
  const levelLabel = (it) => it.kind === "call" ? "Fellowship call, all fields" : it.level === "professional" ? "Professional" : (s => s ? `${s} · ${STAGE[s]}` : "Researcher")(stageOf(it));
  const CC = (c) => c || "ES";

  // ---------- topic detection (same patterns as the collector, collector/match.py) ----------
  function counts(text) {
    const o = {};
    for (const id in TOPICS) {
      let n = 0;
      for (const r of TOPICS[id].re) { r.lastIndex = 0; n += (text.match(r) || []).length; }
      if (n) o[id] = Math.min(n, 50);
    }
    return o;
  }
  // Position topic strength: 1 = in the title or ≥2 mentions, 0.5 = one mention.
  function strengthOf(it) {
    if (it._st) return it._st;
    const st = {};
    if (it.strength && Object.keys(it.strength).length) Object.assign(st, it.strength);
    const row = counts(`${it.title} ${it.title_en || ""}`);
    const s = it.summary || SUM[it.url] || {};
    const det = counts([...(s.tasks || []), ...(s.requirements || []), it.note || ""].join("\n"));
    for (const id in TOPICS) {
      const v = row[id] || (det[id] || 0) >= 2 ? 1 : det[id] === 1 ? 0.5 : 0;
      if (v > (st[id] || 0)) st[id] = v;
    }
    (it.topics || []).forEach((n) => { if (NAME2ID[n]) st[NAME2ID[n]] = 1; }); // main topics found by the collector
    return (it._st = st);
  }
  function scoreFor(it) {
    if (!CV || it.kind === "call") return null;
    if (it._score !== undefined) return it._score;
    const st = strengthOf(it); let raw = 0, core = false; const hit = [];
    for (const [id, w] of Object.entries(CV.w)) {
      const v = st[id] || 0; if (!v) continue;
      raw += w * v; if (w === 3 && v >= 1) core = true; hit.push([id, w * v]);
    }
    let pct = Math.min(100, Math.round((100 * raw) / 8));
    if (!core) pct = Math.min(pct, 55);
    it._hit = hit.sort((a, b) => b[1] - a[1]).map(([id]) => TOPICS[id].name);
    return (it._score = pct);
  }
  const resetScores = () => DATA.items.forEach((i) => { delete i._score; delete i._hit; });

  // CV text -> topic weights: most-mentioned topics become main lines (3), next related (2), rest methods (1).
  function profileFrom(text, name) {
    const c = counts(text);
    const ranked = Object.entries(c).sort((a, b) => b[1] - a[1]);
    const w = {};
    ranked.forEach(([id, n], i) => { w[id] = i < 4 && n >= 2 ? 3 : i < 8 && n >= 2 ? 2 : 1; });
    return { name, date: new Date().toISOString().slice(0, 10), w };
  }

  // ---------- reading the file (libraries load only when needed) ----------
  const loadScript = (src) => new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  async function readFile(f) {
    const n = f.name.toLowerCase();
    if (n.endsWith(".pdf") || f.type === "application/pdf") {
      if (!window.pdfjsLib) {
        await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      }
      const pdf = await window.pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      let t = "";
      for (let p = 1; p <= Math.min(pdf.numPages, 30); p++) {
        const c = await (await pdf.getPage(p)).getTextContent();
        t += c.items.map((x) => x.str + (x.hasEOL ? "\n" : " ")).join("") + "\n";
      }
      return t;
    }
    if (n.endsWith(".docx")) {
      if (!window.mammoth) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js");
      return (await window.mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value;
    }
    if (n.endsWith(".doc")) throw new Error("Old .doc files can't be read. Save it as PDF or .docx, or paste the text.");
    return await f.text();
  }
  async function useText(text, name) {
    if (!text || text.trim().length < 80) { cvMsg("Couldn't find enough text in that file. Try another format or paste the text."); return; }
    const p = profileFrom(text, name);
    if (Object.keys(p.w).length < 2) { cvMsg("Your CV mentions very few of the research topics we track (urban planning, geography, GIS, landscape, climate adaptation, housing and related fields), so matching wouldn't be meaningful."); return; }
    CV = p; save(CVKEY, CV); resetScores();
    state.sort = "match"; state.matchf = "all"; syncControls();
    drawCV(); render();
    document.getElementById("results").scrollIntoView({ behavior: "smooth" });
  }
  function cvMsg(t) { $("#cvState").innerHTML = `<p class="cvmsg">${esc(t)}</p>` + cvUploadButton(); }
  const cvUploadButton = () => `<button type="button" class="btn wide" data-cv-upload>Upload CV</button><p class="cvsmall">PDF, Word (.docx) or text. Read in your browser only; never uploaded.</p>`;

  const WLABEL = { 3: "Main", 2: "Related", 1: "Minor" };
  function drawCV() {
    const has = !!CV;
    $("#cvCtaText").textContent = has ? "Update my CV" : "Match positions to my CV";
    $("#statStrongWrap").hidden = !has;
    $("#matchf").disabled = !has;
    if (!has) {
      $("#cvState").innerHTML = `<p class="cvsmall">Add your CV to see how well each position fits your research. The list is then ranked by your match.</p>` + cvUploadButton();
      return;
    }
    const ws = Object.entries(CV.w).sort((a, b) => b[1] - a[1]);
    $("#cvState").innerHTML = `<p class="cvfile"><b>${esc(CV.name || "Your CV")}</b> · ${esc(fmt(CV.date))}</p>
      <p class="cvsmall">Topics found in your CV. Click a topic to change its weight; “Minor” → removed.</p>
      <div class="cvtopics">${ws.map(([id, w]) => `<button type="button" class="cvt w${w}" data-tid="${id}" title="Weight: ${WLABEL[w]}. Click to change."><span>${esc(TOPICS[id] ? TOPICS[id].name : id)}</span><em>${WLABEL[w]}</em></button>`).join("")}</div>
      <div class="cvact"><button type="button" class="ghost" data-cv-upload>Replace CV</button><button type="button" class="ghost" id="cvRemove">Remove CV</button></div>`;
    const n = DATA.items.filter((i) => i.kind !== "call" && !(i.match && Math.max(...Object.values(i.match)) < 50) && (scoreFor(i) ?? 0) >= STRONG).length;
    $("#statStrong").textContent = n;
  }

  // ---------- filtering and list ----------
  function matches(it) {
    if (state.showApplied) return isApplied(it);
    if (isApplied(it)) return false;
    if (it.kind === "call" && !state.calls) return false;
    // scope: positions the collector rated as relevant to the site's fields (planning, geography, landscape, climate, housing)
    if (it.kind !== "call" && it.match && Math.max(...Object.values(it.match)) < 50) return false;
    if (CV && state.matchf !== "all" && it.kind !== "call" && (scoreFor(it) ?? 0) < +state.matchf) return false;
    if (state.country !== "all" && CC(it.country) !== state.country) return false;
    if (state.level !== "all" && it.kind !== "call" && (state.level === "professional" ? it.level !== "professional" : stageOf(it) !== state.level)) return false;
    if (state.source !== "all" && (it.source === "linkedin" ? "linkedin" : "web") !== state.source) return false;
    if (state.region && it.region !== state.region) return false;
    if (state.topics.size && !(it.topics || []).some((t) => state.topics.has(t))) return false;
    if (state.q) {
      const hay = `${it.title_en || ""} ${it.title} ${it.institution} ${it.city || ""} ${it.region} ${(it.topics || []).join(" ")}`.toLowerCase();
      if (!state.q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  function matchBox(it) {
    if (it.kind === "call") return `<div class="fit none"><span>Open to all fields</span></div>`;
    if (!CV) return `<button type="button" class="fit none add" data-cv-upload><span>Add your CV<br>to see your match</span></button>`;
    const v = scoreFor(it); const cls = v >= STRONG ? "hi" : v >= 40 ? "mid" : "lo";
    return `<div class="fit ${cls}" title="${it._hit.length ? "Matches your CV: " + esc(it._hit.join(", ")) : "Few topics from your CV"}"><span class="fl">Your match</span><b class="mono">${v}%</b><span class="bar"><i style="--w:${v}%"></i></span></div>`;
  }

  // Titles the translator hasn't handled yet: replace the most common German/Spanish job-title words.
  const EN_FIX = [
    [/(wissenschaftliche|akademische|wiss\.)[\w*:\/\-]*\s*(mitarbeiter|besch[aä]ftigte)[\w*:\/\-]*(\s*(\/|oder|bzw\.)\s*(wissenschaftliche|akademische)?[\w*:\/\-]*\s*(mitarbeiter|besch[aä]ftigte)[\w*:\/\-]*)?/gi, "Research associate"],
    [/postdoktorand[\w*:\/\-]*/gi, "Postdoc"], [/doktorand[\w*:\/\-]*/gi, "PhD candidate"],
    [/\s*\((m|w|d|f|x)\s*[\/|,]\s*(m|w|d|f|x)\s*[\/|,]\s*(m|w|d|f|x|div\.?)\)/gi, ""],
    [/\bim Bereich\b/gi, "in"], [/\bim (Forschungs)?projekt\b/gi, "in the project"], [/\bam Lehrstuhl für\b/gi, "at the Chair of"],
    [/\bzur Qualifizierung\b/gi, "(qualification post)"], [/\bin Teilzeit\b/gi, "part-time"], [/\bVollzeit\b/gi, "full-time"],
    [/\bund\b/g, "and"], [/\bfür\b/g, "for"],
    [/\bcontrato predoctoral\b/gi, "Predoctoral contract"], [/\binvestigador\/?a? (posdoctoral|postdoctoral)\b/gi, "Postdoctoral researcher"],
    [/\bt[eé]cnico\/?a? de\b/gi, "Technician in"],
  ];
  const enTitle = (it) => { let t = it.title_en || it.title; if (t === it.title && CC(it.country) !== "ES" || /mitarbeiter|doktorand|\bim\b|\bfür\b/i.test(t)) EN_FIX.forEach(([r, s]) => { t = t.replace(r, s); }); return t.replace(/\s{2,}/g, " ").trim(); };

  function card(it) {
    const en = enTitle(it);
    const orig = "";
    const isNew = it.first_seen && daysTo(it.first_seen) >= -7;
    let dl = '<div class="dl">Deadline<strong>Not stated</strong></div>';
    if (it.deadline) {
      const d = daysTo(it.deadline);
      const left = d >= 0 && d <= 45 ? `<span class="left">${d === 0 ? "Closes today" : d === 1 ? "1 day left" : d + " days left"}</span>` : "";
      dl = `<div class="dl${d <= 7 ? " soon" : ""}"${it.deadline_estimated ? ' title="Estimated from the call text. Check the announcement."' : ""}>Deadline<strong>${it.deadline_estimated ? "≈ " : ""}${fmt(it.deadline)}</strong>${left}</div>`;
    }
    const loc = [it.city, it.region].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
    const sub = [levelLabel(it), it.source === "linkedin" ? "via LinkedIn" : "employer site", ...(it.topics || [])].map(esc).join(" · ");
    const on = isApplied(it);
    return `<article class="job${on ? " applied" : ""}">
      <div class="job-main">
        <h3><a href="${esc(applyUrl(it))}" data-open="${esc(it.url)}">${esc(en)}</a>${isNew ? '<span class="new">New</span>' : ""}</h3>${orig}
        <p class="meta">${esc(it.institution)}${loc ? " · " + esc(loc) : ""}<span class="cc" title="${esc(COUNTRY[CC(it.country)])}">${esc(CC(it.country))}</span></p>
        <p class="sub">${sub}</p>
        ${it.note ? `<p class="note">${esc(it.note)}</p>` : ""}
      </div>
      ${matchBox(it)}
      ${dl}
      <div class="actions">
        <button type="button" class="btn" data-open="${esc(it.url)}">View posting</button>
        <label class="applbox" title="${on ? "Untick to show it in the list again" : "Tick when you have applied; it moves to your applied list"}"><input type="checkbox" data-url="${esc(it.url)}"${on ? " checked" : ""}><span>${on ? "Applied " + esc(applied[it.url] || "") : "I applied"}</span></label>
      </div>
    </article>`;
  }

  // Map: counts of positions that pass every filter except country; click a country to filter.
  const PTS = { DE: [242, 124], ES: [64, 264] };
  function setCountry(c) {
    state.country = state.country === c ? "all" : c;
    document.querySelectorAll("#country button").forEach((x) => x.classList.toggle("on", x.dataset.v === state.country));
    render();
  }
  function drawMap() {
    const pins = document.getElementById("pins"); if (!pins) return;
    const keep = state.country; state.country = "all";
    const n = {}; DATA.items.filter(matches).forEach((i) => { const c = CC(i.country); n[c] = (n[c] || 0) + 1; });
    state.country = keep;
    document.querySelectorAll(".map .c").forEach((p) => {
      const c = p.dataset.c;
      if (!SHOW_COUNTRIES.has(c)) { p.classList.add("off"); return; }
      p.classList.toggle("has", !!n[c]); p.classList.toggle("sel", keep === c); p.classList.toggle("dim", keep !== "all" && keep !== c && !!n[c]);
    });
    pins.innerHTML = Object.entries(PTS).map(([c, [x, y]]) => {
      const v = n[c] || 0, r = v > 99 ? 17 : v > 9 ? 14 : 12;
      return `<g class="pin${v ? "" : " zero"}" data-c="${c}" role="button" tabindex="0" aria-label="${COUNTRY[c]}: ${v} positions"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y}">${v}</text><title>${COUNTRY[c]}: ${v} open positions</title></g>`;
    }).join("");
  }

  // Detail panel: summary of the position (tasks, requirements, contact, deadline, place, application link).
  function openDetail(url) {
    const it = DATA.items.find((i) => i.url === url); if (!it) return;
    const s = it.summary || SUM[url] || {};
    const en = enTitle(it);
    const place = [it.city, it.region, COUNTRY[CC(it.country)]].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
    let dl = "Not stated in the listing";
    if (it.deadline) { const d = daysTo(it.deadline); dl = `<span class="${d <= 7 ? "soon" : ""}">${it.deadline_estimated ? "≈ " : ""}${fmt(it.deadline)}${d >= 0 ? ` (${d === 0 ? "closes today" : d === 1 ? "1 day left" : d + " days left"})` : ""}</span>`; }
    const list = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const contact = [s.contact ? esc(s.contact) : "", s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""].filter(Boolean).join(" · ");
    const v = scoreFor(it);
    const fit = v === null ? (it.kind === "call" ? "" : `<button type="button" class="linkish" data-cv-upload>Add your CV to see it</button>`)
      : `<b class="mono">${v}%</b>${it._hit.length ? `<span class="muted"> · matches your ${esc(it._hit.slice(0, 4).join(", "))}</span>` : ""}`;
    const has = (s.tasks && s.tasks.length) || (s.requirements && s.requirements.length);
    const apply = applyUrl(it);
    $("#dBody").innerHTML = `
      <div class="d-top"><span class="d-kind">${esc(levelLabel(it))} · official employer page</span><button type="button" class="d-close" aria-label="Close">×</button></div>
      <h2 id="dTitle">${esc(en)}</h2>
      <dl class="d-facts">
        <dt>Institution</dt><dd>${esc(it.institution)}</dd>
        <dt>City</dt><dd>${esc(it.city || "–")}</dd>
        <dt>Location</dt><dd>${esc(place)}</dd>
        <dt>Deadline</dt><dd>${dl}</dd>
        <dt>Contact</dt><dd>${contact || '<span class="muted">See the announcement</span>'}</dd>
        ${fit ? `<dt>Your match</dt><dd>${fit}</dd>` : ""}
      </dl>
      ${s.tasks && s.tasks.length ? `<section class="d-sec"><h3>Main tasks</h3>${list(s.tasks)}</section>` : ""}
      ${s.requirements && s.requirements.length ? `<section class="d-sec"><h3>Main requirements</h3>${list(s.requirements)}</section>` : ""}
      ${has ? "" : '<p class="d-none">No summary of the tasks and requirements yet. Open the announcement for the full details.</p>'}
      ${it.note ? `<p class="d-note">${esc(it.note)}</p>` : ""}
      <div class="d-cta">
        <a class="btn" href="${esc(apply)}" target="_blank" rel="noopener">Apply on the official page</a>
      </div>
      ${has ? '<p class="d-auto">Summary made from the announcement. Check the official text before applying.</p>' : ""}`;
    const dlg = $("#detail"); dlg.showModal();
    dlg.querySelector(".d-close").focus();
  }

  function render() {
    const items = DATA.items.filter(matches);
    const by = {
      match: (a, b) => (scoreFor(b) ?? -1) - (scoreFor(a) ?? -1) || (b.first_seen || "").localeCompare(a.first_seen || ""),
      deadline: (a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"),
      new: (a, b) => (b.first_seen || "").localeCompare(a.first_seen || "") || (a.deadline || "9999").localeCompare(b.deadline || "9999"),
    };
    items.sort(by[CV ? state.sort : state.sort === "match" ? "new" : state.sort] || by.new);
    $("#rows").innerHTML = items.length ? items.map(card).join("")
      : `<div class="empty">${state.showApplied ? "<strong>No applications yet</strong>Tick “I applied” on a position and it will be listed here." : "<strong>No positions match these filters</strong>Set “Match with your CV” to “Any match”, clear a topic, or check back tomorrow."}</div>`;
    const total = DATA.items.filter((i) => i.kind !== "call" && !(i.match && Math.max(...Object.values(i.match)) < 50)).length;
    drawMap();
    $("#summary").innerHTML = state.showApplied ? `<b>${items.length}</b> positions you applied for` : `Showing <b>${items.length}</b> of ${total} open positions${CV ? " · ranked by your CV" : ""}`;
  }

  function syncControls() {
    $("#sort").innerHTML = (CV ? [`<option value="match">Best match for my CV</option>`] : []).concat(
      [`<option value="new">Newest first</option>`, `<option value="deadline">Deadline soonest</option>`]).join("");
    if (!CV && state.sort === "match") state.sort = "new";
    $("#sort").value = state.sort;
    $("#matchf").innerHTML = CV ? `<option value="all">Any match</option><option value="40">40% or more</option><option value="60">Strong match (60%+)</option>`
      : `<option value="all">Add your CV first</option>`;
    $("#matchf").value = CV ? state.matchf : "all";
  }

  function seg(id, key) {
    document.querySelectorAll(`#${id} button`).forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(`#${id} button`).forEach((x) => x.classList.remove("on"));
      b.classList.add("on"); state[key] = b.dataset.v; render();
    }));
  }

  function setup() {
    const groups = {};
    DATA.items.forEach((i) => { if (i.region) (groups[CC(i.country)] ||= new Set()).add(i.region); });
    $("#region").insertAdjacentHTML("beforeend", Object.keys(groups).sort().reverse().map((c) =>
      `<optgroup label="${COUNTRY[c]}">${[...groups[c]].sort().map((r) => `<option>${esc(r)}</option>`).join("")}</optgroup>`).join(""));
    const topics = [...new Set(DATA.items.flatMap((i) => i.topics || []))].sort();
    $("#topics").innerHTML = topics.map((t) => `<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join("");
    $("#topics").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      const t = b.dataset.t; state.topics.has(t) ? state.topics.delete(t) : state.topics.add(t);
      b.classList.toggle("on"); render();
    });
    seg("country", "country"); seg("level", "level"); seg("source", "source");
    $("#q").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });
    $("#region").addEventListener("change", (e) => { state.region = e.target.value; render(); });
    $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
    $("#matchf").addEventListener("change", (e) => { state.matchf = e.target.value; render(); });
    $("#calls").addEventListener("change", (e) => { state.calls = e.target.checked; render(); });
    $("#rows").addEventListener("click", (e) => {
      const b = e.target.closest("[data-open]"); if (!b) return;
      if (b.tagName === "A" && (e.ctrlKey || e.metaKey || e.shiftKey)) return; // new tab: go to the announcement
      e.preventDefault(); openDetail(b.dataset.open);
    });
    const dlg = $("#detail");
    dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".d-close")) dlg.close(); });
    $("#rows").addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-url]"); if (!cb) return;
      const url = cb.dataset.url;
      if (cb.checked) applied[url] = new Date().toISOString().slice(0, 10); else delete applied[url];
      save(AKEY, applied);
      const c = cb.closest(".job"); if (c) c.classList.add("leaving");
      setTimeout(render, 350);
    });

    // CV: any [data-cv-upload] button opens the file picker
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-cv-upload]")) { e.preventDefault(); if (dlg.open) dlg.close(); $("#cvFile").click(); }
      const t = e.target.closest(".cvt");
      if (t && CV) {
        const id = t.dataset.tid; const w = CV.w[id];
        if (w === 1) delete CV.w[id]; else CV.w[id] = w - 1;
        save(CVKEY, CV); resetScores(); drawCV(); render();
      }
      if (e.target.closest("#cvRemove")) { CV = null; save(CVKEY, null); resetScores(); state.sort = "new"; state.matchf = "all"; syncControls(); drawCV(); render(); }
    });
    $("#cvFile").addEventListener("change", async (e) => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      $("#cvState").innerHTML = `<p class="cvmsg">Reading ${esc(f.name)}…</p>`;
      try { await useText(await readFile(f), f.name); } catch (err) { cvMsg(err && err.message && /\.doc/.test(err.message) ? err.message : "Couldn't read that file. Try PDF, .docx or plain text, or paste the text."); }
    });
    $("#cvTextGo").addEventListener("click", () => useText($("#cvText").value, "Pasted text"));

    const open = DATA.items.filter((i) => i.kind !== "call" && !(i.match && Math.max(...Object.values(i.match)) < 50));
    $("#statOpen").textContent = open.length;
    $("#statNew").textContent = open.filter((i) => i.first_seen && daysTo(i.first_seen) >= -7).length;
    $("#showApplied").addEventListener("click", (e) => {
      state.showApplied = !state.showApplied;
      e.currentTarget.classList.toggle("on", state.showApplied);
      e.currentTarget.textContent = state.showApplied ? "Back to open positions" : "Show applied";
      render();
    });
    const mapEl = document.querySelector(".map");
    if (mapEl) {
      mapEl.addEventListener("click", (e) => { const t = e.target.closest("[data-c]"); if (t && SHOW_COUNTRIES.has(t.dataset.c)) setCountry(t.dataset.c); });
      mapEl.addEventListener("keydown", (e) => { const t = e.target.closest(".pin"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setCountry(t.dataset.c); } });
    }
    if (window.matchMedia("(max-width: 960px)").matches) $("#filters").removeAttribute("open");

    if ($("#updated")) $("#updated").textContent = DATA.generated ? new Date(DATA.generated).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "–";
    if ($("#srcs")) $("#srcs").innerHTML = (DATA.sources || []).map((s) => `<tr><td>${esc(s.institution)}</td>
      <td><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a></td>
      <td class="${s.ok ? "ok" : "bad"}">${s.ok ? "OK" : esc(s.error || "error")}</td><td>${s.ok ? s.kept : "–"}</td></tr>`).join("");
    if (CV) state.sort = "match";
    syncControls(); drawCV();
  }

  // LinkedIn results are written by a separate daily search (docs/data/linkedin.json); hide expired ones
  // and ones without a deadline that were found more than 30 days ago.
  const liFresh = (it) => it.deadline ? daysTo(it.deadline) >= 0 : (!it.first_seen || daysTo(it.first_seen) >= -30);
  const getJSON = (u, d) => fetch(u, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : d)).catch(() => d);
  Promise.all([
    fetch("data/jobs.json", { cache: "no-cache" }).then((r) => r.json()),
    getJSON("data/linkedin.json", { items: [] }),
    getJSON("data/summaries.json", { items: {} }),
    getJSON("data/topics.json", {}),
  ])
    .then(([d, li, sm, tp]) => {
      SUM = sm.items || {};
      for (const [id, t] of Object.entries(tp)) {
        try { TOPICS[id] = { name: t.name, re: t.p.map(([p, f]) => new RegExp(p, f)) }; NAME2ID[t.name] = id; } catch (e) { /* skip a pattern the browser can't read */ }
      }
      if (CV) for (const id of Object.keys(CV.w)) if (!TOPICS[id]) delete CV.w[id];
      const urls = new Set(d.items.map((i) => i.url));
      const extra = (li.items || []).filter((i) => liFresh(i) && !urls.has(i.url)).map((i) => ({ ...i, source: "linkedin", kind: "position" }));
      DATA = { ...d, items: [...d.items, ...extra].filter((i) => SHOW_COUNTRIES.has(CC(i.country)) && applyUrl(i)) };
      setup(); render();
    })
    .catch(() => { $("#summary").textContent = "Couldn't load positions. Please try again later."; });
})();
