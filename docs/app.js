(() => {
  const $ = (s) => document.querySelector(s);
  const COUNTRY = { ES: "Spain", DE: "Germany", PL: "Poland", CZ: "Czech Republic", RO: "Romania", TR: "Turkey" };
  const state = { showApplied: false, country: "all", level: "all", source: "all", topics: new Set(), q: "", region: "", sort: "match", matchf: "any", calls: false };
  let DATA = { items: [], sources: [], profiles: [], threshold: 60 };
  let SUM = {};

  // "Applied" ticks are kept in this browser only (key pf_applied: {url: "YYYY-MM-DD"}).
  // The scheduled search reads them from his Chrome and marks the rows "Applied" in D:\Positions.xlsx.
  const AKEY = "pf_applied";
  let applied = {};
  try { applied = JSON.parse(localStorage.getItem(AKEY) || "{}") || {}; } catch (e) { applied = {}; }
  const saveApplied = () => { try { localStorage.setItem(AKEY, JSON.stringify(applied)); } catch (e) {} };
  const isApplied = (it) => Object.prototype.hasOwnProperty.call(applied, it.url);

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const daysTo = (iso) => Math.round((new Date(iso + "T00:00:00") - today) / 86400000);
  const fmt = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const levelLabel = (l) => ({ postdoc: "Postdoc", research: "Researcher", professional: "Professional" }[l] || "Postdoc");
  const m = (it, pid) => (it.match ? it.match[pid] ?? 0 : null);
  const best = (it) => (it.match ? Math.max(...Object.values(it.match)) : -1);

  function matches(it) {
    const T = DATA.threshold;
    if (state.showApplied) return isApplied(it);
    if (isApplied(it)) return false;
    if (it.kind === "call") { if (!state.calls) return false; }
    else if (state.matchf === "any" && best(it) < T) return false;
    else if (state.matchf.startsWith("p:") && m(it, state.matchf.slice(2)) < T) return false;
    if (state.country !== "all" && (it.country || "ES") !== state.country) return false;
    if (state.level !== "all" && it.kind !== "call" && it.level !== state.level) return false;
    if (state.source !== "all" && (it.source === "linkedin" ? "linkedin" : "web") !== state.source) return false;
    if (state.region && it.region !== state.region) return false;
    if (state.topics.size && !(it.topics || []).some((t) => state.topics.has(t))) return false;
    if (state.q) {
      const hay = `${it.title_en || ""} ${it.title} ${it.institution} ${it.city || ""} ${it.region} ${(it.topics || []).join(" ")}`.toLowerCase();
      if (!state.q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  const CC = (c) => c || "ES";
  function scoreRow(it, p) {
    const v = m(it, p.id);
    if (v === null) return "";
    const cls = v >= DATA.threshold ? "hi" : v >= 40 ? "mid" : "lo";
    return `<div class="score ${cls}" title="Match with profile ${esc(p.id)}: ${esc(p.label)}"><span class="sl">${esc(p.id)}</span><span class="bar"><i style="--w:${v}%"></i></span><b>${v}%</b></div>`;
  }

  function card(it) {
    const en = it.title_en || it.title;
    const orig = en !== it.title ? `<p class="orig">${esc(it.title)}</p>` : "";
    const isNew = it.first_seen && daysTo(it.first_seen) >= -7;
    let dl = '<div class="dl">Deadline<strong>Not stated</strong></div>';
    if (it.deadline) {
      const d = daysTo(it.deadline);
      const left = d >= 0 && d <= 45 ? `<span class="left">${d === 0 ? "Closes today" : d === 1 ? "1 day left" : d + " days left"}</span>` : "";
      dl = `<div class="dl${d <= 7 ? " soon" : ""}"${it.deadline_estimated ? ' title="Estimated from the call text. Check the announcement."' : ""}>Deadline<strong>${it.deadline_estimated ? "≈ " : ""}${fmt(it.deadline)}</strong>${left}</div>`;
    }
    const loc = [it.city, it.region].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
    const sub = [it.kind === "call" ? "Fellowship call, all fields" : levelLabel(it.level), it.source === "linkedin" ? "via LinkedIn" : "employer site", ...(it.topics || [])].map(esc).join(" · ");
    const on = isApplied(it);
    return `<article class="job${on ? " applied" : ""}">
      <div class="job-main">
        <h3><a href="${esc(it.url)}" data-open="${esc(it.url)}">${esc(en)}</a>${isNew ? '<span class="new">New</span>' : ""}</h3>${orig}
        <p class="meta">${esc(it.institution)}${loc ? " · " + esc(loc) : ""}<span class="cc" title="${esc(COUNTRY[CC(it.country)])}">${esc(CC(it.country))}</span></p>
        <p class="sub">${sub}</p>
        ${it.note ? `<p class="note">${esc(it.note)}</p>` : ""}
      </div>
      <div class="scores">${DATA.profiles.map((p) => scoreRow(it, p)).join("")}</div>
      ${dl}
      <div class="actions">
        <button type="button" class="btn" data-open="${esc(it.url)}">View posting</button>
        <label class="applbox" title="${on ? "Untick to show it in the list again" : "Tick when you have applied; it moves to your applied list"}"><input type="checkbox" data-url="${esc(it.url)}"${on ? " checked" : ""}><span>${on ? "Applied " + esc(applied[it.url] || "") : "I applied"}</span></label>
      </div>
    </article>`;
  }

  // Map: counts of positions that pass every filter except country; click a country to filter.
  const PTS = {"PL":[330,110],"RO":[394,204],"DE":[242,124],"TR":[507,291],"ES":[64,264],"CZ":[291,147]};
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
    const en = it.title_en || it.title;
    const place = [it.city, it.region, COUNTRY[CC(it.country)]].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
    let dl = "Not stated in the listing";
    if (it.deadline) { const d = daysTo(it.deadline); dl = `<span class="${d <= 7 ? "soon" : ""}">${it.deadline_estimated ? "≈ " : ""}${fmt(it.deadline)}${d >= 0 ? ` (${d === 0 ? "closes today" : d === 1 ? "1 day left" : d + " days left"})` : ""}</span>`; }
    const list = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const contact = [s.contact ? esc(s.contact) : "", s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""].filter(Boolean).join(" · ");
    const scores = DATA.profiles.map((p) => (m(it, p.id) === null ? "" : `${esc(p.id)} ${m(it, p.id)}%`)).filter(Boolean).join(" · ");
    const has = (s.tasks && s.tasks.length) || (s.requirements && s.requirements.length);
    const apply = s.apply_url || it.url;
    $("#dBody").innerHTML = `
      <div class="d-top"><span class="d-kind">${it.kind === "call" ? "Fellowship call" : levelLabel(it.level)} · ${it.source === "linkedin" ? "via LinkedIn" : "employer site"}</span><button type="button" class="d-close" aria-label="Close">×</button></div>
      <h2 id="dTitle">${esc(en)}</h2>${en !== it.title ? `<p class="d-orig">${esc(it.title)}</p>` : ""}
      <dl class="d-facts">
        <dt>Institution</dt><dd>${esc(it.institution)}</dd>
        <dt>City</dt><dd>${esc(it.city || "–")}</dd>
        <dt>Location</dt><dd>${esc(place)}</dd>
        <dt>Deadline</dt><dd>${dl}</dd>
        <dt>Contact</dt><dd>${contact || '<span class="muted">See the announcement</span>'}</dd>
        ${scores ? `<dt>Scores</dt><dd class="mono">${scores}</dd>` : ""}
      </dl>
      ${s.tasks && s.tasks.length ? `<section class="d-sec"><h3>Main tasks</h3>${list(s.tasks)}</section>` : ""}
      ${s.requirements && s.requirements.length ? `<section class="d-sec"><h3>Main requirements</h3>${list(s.requirements)}</section>` : ""}
      ${has ? "" : '<p class="d-none">No summary of the tasks and requirements yet. Open the announcement for the full details.</p>'}
      ${it.note ? `<p class="d-note">${esc(it.note)}</p>` : ""}
      <div class="d-cta">
        <a class="btn" href="${esc(apply)}" target="_blank" rel="noopener">${s.apply_url ? "Apply" : "Apply on the official page"}</a>
        ${s.apply_url && s.apply_url !== it.url ? `<a class="ghost" href="${esc(it.url)}" target="_blank" rel="noopener">Full announcement</a>` : ""}
      </div>
      ${has ? '<p class="d-auto">Summary extracted and translated automatically from the announcement. Check the official text before applying.</p>' : ""}`;
    const dlg = $("#detail"); dlg.showModal();
    dlg.querySelector(".d-close").focus();
  }

  function render() {
    const items = DATA.items.filter(matches);
    const by = {
      match: (a, b) => best(b) - best(a),
      deadline: (a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"),
      new: (a, b) => (b.first_seen || "").localeCompare(a.first_seen || ""),
    };
    DATA.profiles.forEach((p) => { by["p:" + p.id] = (a, b) => (m(b, p.id) ?? -1) - (m(a, p.id) ?? -1); });
    items.sort(by[state.sort] || by.match);
    $("#rows").innerHTML = items.length ? items.map(card).join("")
      : `<div class="empty">${state.showApplied ? "<strong>No applications yet</strong>Tick “I applied” on a position and it will be listed here." : "<strong>No positions match these filters</strong>Set Score to “Any score”, clear a topic, or check back tomorrow."}</div>`;
    const total = DATA.items.filter((i) => i.kind !== "call").length;
    drawMap();
    $("#summary").innerHTML = state.showApplied ? `<b>${items.length}</b> positions you applied for` : `Showing <b>${items.length}</b> of ${total} open positions`;
  }

  function seg(id, key) {
    document.querySelectorAll(`#${id} button`).forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(`#${id} button`).forEach((x) => x.classList.remove("on"));
      b.classList.add("on"); state[key] = b.dataset.v; render();
    }));
  }

  function setup() {
    const P = DATA.profiles, T = DATA.threshold;
    $("#profiles").innerHTML = P.map((p) => `<div class="profile"><span class="pid">${esc(p.id)}</span><span>${esc(p.label)}</span></div>`).join("");
    $("#matchf").innerHTML = [`<option value="any">Strong match (${T}%+) for A or B</option>`,
      ...P.map((p) => `<option value="p:${p.id}">Strong match for ${p.id}</option>`),
      `<option value="all">Any score</option>`].join("");
    $("#sort").innerHTML = [`<option value="match">Best match first</option>`,
      ...P.map((p) => `<option value="p:${p.id}">Match ${p.id} first</option>`),
      `<option value="deadline">Deadline soonest</option>`, `<option value="new">Newest first</option>`].join("");

    const groups = {};
    DATA.items.forEach((i) => { if (i.region) (groups[i.country || "ES"] ||= new Set()).add(i.region); });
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
      saveApplied();
      const card = cb.closest(".job"); if (card) card.classList.add("leaving");
      setTimeout(render, 350);
    });

    const open = DATA.items.filter((i) => i.kind !== "call");
    $("#statOpen").textContent = open.length;
    $("#statNew").textContent = open.filter((i) => i.first_seen && daysTo(i.first_seen) >= -7).length;
    $("#statStrong").textContent = open.filter((i) => best(i) >= T).length;
    $("#showApplied").addEventListener("click", (e) => {
      state.showApplied = !state.showApplied;
      e.currentTarget.classList.toggle("on", state.showApplied);
      e.currentTarget.textContent = state.showApplied ? "Back to open positions" : "Show applied";
      render();
    });
    const mapEl = document.querySelector(".map");
    if (mapEl) {
      mapEl.addEventListener("click", (e) => { const t = e.target.closest("[data-c]"); if (t) setCountry(t.dataset.c); });
      mapEl.addEventListener("keydown", (e) => { const t = e.target.closest(".pin"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setCountry(t.dataset.c); } });
    }
    if (window.matchMedia("(max-width: 960px)").matches) $("#filters").removeAttribute("open");

    $("#updated").textContent = DATA.generated ? new Date(DATA.generated).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "–";
    $("#srcs").innerHTML = (DATA.sources || []).map((s) => `<tr><td>${esc(s.institution)}</td>
      <td><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a></td>
      <td class="${s.ok ? "ok" : "bad"}">${s.ok ? "OK" : esc(s.error || "error")}</td><td>${s.ok ? s.kept : "–"}</td></tr>`).join("");
  }

  // LinkedIn results are written by a separate daily search (docs/data/linkedin.json); hide expired ones
  // and ones without a deadline that were found more than 30 days ago.
  const liFresh = (it) => it.deadline ? daysTo(it.deadline) >= 0 : (!it.first_seen || daysTo(it.first_seen) >= -30);
  Promise.all([
    fetch("data/jobs.json", { cache: "no-cache" }).then((r) => r.json()),
    fetch("data/linkedin.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : { items: [] })).catch(() => ({ items: [] })),
    fetch("data/summaries.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : { items: {} })).catch(() => ({ items: {} })),
  ])
    .then(([d, li, sm]) => {
      SUM = sm.items || {};
      const urls = new Set(d.items.map((i) => i.url));
      const extra = (li.items || []).filter((i) => liFresh(i) && !urls.has(i.url)).map((i) => ({ ...i, source: "linkedin", kind: "position" }));
      DATA = { profiles: [], threshold: 60, ...d, items: [...d.items, ...extra] };
      setup(); render();
    })
    .catch(() => { $("#summary").textContent = "Couldn't load positions. Please try again later."; });
})();
