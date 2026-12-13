// Logic for the CBBL self-assessment. Everything runs in the browser; state is kept in localStorage.
(function () {
  "use strict";

  const STORAGE_KEY = "cbbl-self-assessment-v2"; // v2: answers keyed by question id
  const IDK = -1; // value of "I don't know"

  // Display names for the `area` column of keywords.tsv
  const AREAS = {
    simulation: { name: "Molecular simulation and physical chemistry", desc: "Molecular dynamics, free energies, QM/MM, EVB, chemical kinetics and quantum effects." },
    enzymes: { name: "Enzymes: catalysis, design and evolution", desc: "Reaction mechanisms, enzyme design, directed and ancestral evolution, stability." },
    structure: { name: "Protein structure and drug discovery", desc: "Structure prediction, interactions, mutations, docking, QSAR and drug discovery." },
    omics: { name: "Omics and cellular data", desc: "Single-cell transcriptomics, multi-omics, epigenomics and gene-disease associations." },
    networks: { name: "Networks, systems biology and AI", desc: "Regulatory networks, dynamical models, parameter estimation and machine learning." },
    immunology: { name: "Immunology and disease", desc: "T cells, TCR-pMHC recognition, infection and disease." },
    ecology: { name: "Ecology and environmental chemistry", desc: "Aquatic ecology, environmental DNA, ecotoxicology and atmospheric chemistry." },
    tools: { name: "Tools, software and data", desc: "Scientific software, HPC, workflows, FAIR data, visualisation and teaching." }
  };
  const KINDS = { method: "method", topic: "topic", system: "system", data: "data", software: "software" };
  const LEVELS = { 1: "Interested", 2: "Experienced" };

  const BANK = window.QUESTION_BANK || [];
  const SALT = window.BANK_SALT || "";
  const DRAW = window.DRAW || {};
  let KW = [];
  let state = loadState();
  const Q = pickQuestions();

  // ------------------------------------------------------------ helpers
  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (s && typeof s === "object") return { ids: Array.isArray(s.ids) ? s.ids : [], answers: s.answers || {}, kw: s.kw || {}, checked: !!s.checked };
    } catch (_) { /* corrupt state: start again */ }
    return { ids: [], answers: {}, kw: {}, checked: false };
  }

  // Each browser gets its own random set of questions, drawn once from the bank (DRAW questions per
  // block, see questions.js) and then kept in localStorage, so reloading the page does not change it.
  function pickQuestions() {
    const byId = new Map(BANK.map(q => [q.id, q]));
    // DRAW[block] is { easy, other }: warm-up questions (level "easy") first, then the rest
    const plan = Object.entries(DRAW).map(([block, d]) => {
      const pool = BANK.filter(q => q.block === block);
      const n = typeof d === "number" ? { easy: 0, other: d } : d;
      return [
        { pool: pool.filter(q => q.level === "easy"), n: n.easy || 0 },
        { pool: pool.filter(q => q.level !== "easy"), n: n.other || 0 }
      ];
    }).flat();
    const wanted = plan.reduce((s, p) => s + Math.min(p.n, p.pool.length), 0);
    if (state.ids.length === wanted && state.ids.every(id => byId.has(id))) return state.ids.map(id => byId.get(id));
    const picked = [];
    for (const { pool, n } of plan) picked.push(...shuffled(pool.length).slice(0, n).map(k => pool[k]));
    state.ids = picked.map(q => q.id);
    state.answers = {};
    state.checked = false;
    save();
    return picked;
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* private browsing */ }
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  // normalise, hash and mask must stay identical to the ones in tools/build-questions.js
  function normalise(s) {
    return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/;+\s*$/, "").replace(/\s+/g, " ").trim();
  }
  function hash(str) { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function mask(bytes, key) {
    const out = new Uint8Array(bytes.length);
    let state = key;
    for (let i = 0; i < bytes.length; i += 8) {
      state = hash(state + i);
      for (let j = 0; j < 8 && i + j < bytes.length; j++) out[i + j] = bytes[i + j] ^ state.charCodeAt(j % state.length);
    }
    return out;
  }
  // Answers are stored as salted hashes, and the explanation as masked text (see tools/build-questions.js)
  const matches = (q, text) => q.key.includes(hash(SALT + q.id + "|" + normalise(text)));
  const correctIndex = q => q.options.findIndex(o => matches(q, o));
  function secret(q) {
    if (!q._secret) {
      const bytes = Uint8Array.from(atob(q.fb), c => c.charCodeAt(0));
      q._secret = JSON.parse(new TextDecoder().decode(mask(bytes, SALT + q.id)));
    }
    return q._secret;
  }
  function shuffled(n) {
    const a = [...Array(n).keys()];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const $ = id => document.getElementById(id);
  const isEmpty = (q, r) => r == null || r === IDK || (q.type === "blank" && String(r).trim() === "");

  // ------------------------------------------------------------ part 1: questions
  function renderQuestions() {
    const ol = $("questions");
    ol.innerHTML = "";
    Q.forEach((q, i) => {
      const li = document.createElement("li");
      li.className = "question";
      li.id = "q" + i;
      let html = `<div class="question-head"><p class="prompt">${q.prompt}</p><span class="block">${esc(q.block)}</span></div>`;
      if (q.code) html += `<pre><code>${esc(q.code)}</code></pre>`;
      if (q.type === "blank") {
        const v = state.answers[q.id] != null ? state.answers[q.id] : "";
        html += `<div class="blank"><input type="text" data-q="${esc(q.id)}" value="${esc(v)}" placeholder="${esc(q.hint || "Your answer")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Answer to question ${i + 1}"></div>`;
      } else {
        html += `<div class="options" role="radiogroup">`;
        shuffled(q.options.length).concat([IDK]).forEach(k => {
          const txt = k === IDK ? "I don't know" : q.options[k];
          const cl = ["option", q.codeOptions && k !== IDK ? "is-code" : "", k === IDK ? "idk" : ""].join(" ");
          const sel = state.answers[q.id] === k ? "checked" : "";
          html += `<label class="${cl}" data-k="${k}"><input type="radio" name="q${i}" data-q="${esc(q.id)}" value="${k}" ${sel}><span class="txt">${esc(txt)}</span></label>`;
        });
        html += `</div>`;
      }
      html += `<div class="feedback" hidden></div>`;
      li.innerHTML = html;
      ol.appendChild(li);
    });

    ol.addEventListener("change", e => {
      const t = e.target;
      if (t.type === "radio") { state.answers[t.dataset.q] = Number(t.value); onAnswer(); }
    });
    ol.addEventListener("input", e => {
      const t = e.target;
      if (t.type === "text" && t.dataset.q != null) { state.answers[t.dataset.q] = t.value; onAnswer(); }
    });
  }

  const track = name => { if (window.track) window.track(name); };

  function onAnswer() {
    track("start");
    if (state.checked) { state.checked = false; hideFeedback(); }
    save();
    updateProgress();
    updateSummary();
  }

  function updateProgress() {
    const n = Q.filter((q, i) => {
      const r = state.answers[q.id];
      return q.type === "blank" ? r != null && String(r).trim() !== "" : r != null;
    }).length;
    $("progress-bar").style.width = (100 * n / Q.length) + "%";
    $("progress-text").textContent = `${n} of ${Q.length} answered`;
  }

  function isRight(q, r) {
    if (q.type === "blank") {
      if (r == null) return false;
      return normalise(r) !== "" && matches(q, r);
    }
    return r != null && r !== IDK && q.options[r] != null && matches(q, q.options[r]);
  }

  function level(v) {
    const f = v.right / v.total;
    return f >= 0.75 ? { cls: "", label: "solid" } : f >= 0.4 ? { cls: "mid", label: "partial" } : { cls: "low", label: "to learn" };
  }

  function score() {
    const byBlock = {};
    let total = 0, idk = 0;
    Q.forEach((q, i) => {
      const r = state.answers[q.id];
      const b = byBlock[q.block] || (byBlock[q.block] = { right: 0, total: 0 });
      b.total++;
      if (isRight(q, r)) { b.right++; total++; }
      if (isEmpty(q, r)) idk++;
    });
    return { total, idk, byBlock };
  }

  function showFeedback() {
    Q.forEach((q, i) => {
      const li = $("q" + i);
      const r = state.answers[q.id];
      const ok = isRight(q, r);
      li.classList.toggle("right", ok);
      li.classList.toggle("wrong", !ok);
      const answer = q.type === "choice" ? correctIndex(q) : null;
      li.querySelectorAll(".option").forEach(l => {
        const k = Number(l.dataset.k);
        l.classList.toggle("is-right", k === answer);
        l.classList.toggle("is-wrong", k === r && k !== answer && k !== IDK);
      });
      const fb = li.querySelector(".feedback");
      let html = `<span class="verdict">${ok ? "✓ Correct." : isEmpty(q, r) ? "No answer." : "✗ Not quite."}</span> `;
      if (!ok && q.type === "blank") html += `Expected answer: <span class="solution">${esc(secret(q).s)}</span>. `;
      html += secret(q).e;
      if (q.link) html += ` <a href="${esc(q.link.url)}" target="_blank" rel="noopener">${esc(q.link.text)} →</a>`;
      fb.innerHTML = html;
      fb.className = "feedback " + (ok ? "good" : "bad");
      fb.hidden = false;
    });

    const { total, idk, byBlock } = score();
    const blocks = Object.entries(byBlock);
    const solid = blocks.filter(([, v]) => level(v).label === "solid").map(([b]) => b);
    const weak = blocks.filter(([, v]) => level(v).label === "to learn").map(([b]) => b);

    let html = `<p class="message"><b>Your profile by block.</b> Look at the profile rather than the total score: it shows where you could start working straight away and where you would need some training first.</p>`;
    html += `<div class="bars">`;
    for (const [b, v] of blocks) {
      const l = level(v);
      html += `<div class="bar"><span>${esc(b)} <span class="tag">· ${l.label}</span></span><span class="track"><span class="fill ${l.cls}" style="width:${100 * v.right / v.total}%"></span></span><span class="value">${v.right}/${v.total}</span></div>`;
    }
    html += `</div>`;
    if (solid.length) html += `<p class="message">✓ Solid foundation in: <b>${solid.map(esc).join(", ")}</b>.</p>`;
    if (weak.length) html += `<p class="message">→ Worth strengthening: <b>${weak.map(esc).join(", ")}</b>. This does not rule you out; it helps us think about which project and which initial training would suit you best. The links under each question are a good place to start.</p>`;
    html += `<p class="message tag">Total: ${total}/${Q.length}${idk ? ` · «I don't know» or unanswered: ${idk}` : ""}. The feedback for each question is shown above. Continue with <a href="#part2">part 2</a>.</p>`;
    $("result").innerHTML = html;
    $("result").hidden = false;
  }

  function hideFeedback() {
    document.querySelectorAll(".question").forEach(li => {
      li.classList.remove("right", "wrong");
      li.querySelector(".feedback").hidden = true;
      li.querySelectorAll(".option").forEach(l => l.classList.remove("is-right", "is-wrong"));
    });
    $("result").hidden = true;
  }

  // ------------------------------------------------------------ part 2: keywords
  function parseTSV(txt) {
    const lines = txt.split(/\r?\n/).filter(l => l.trim() !== "");
    const head = lines.shift().split("\t").map(s => s.trim());
    return lines.map(l => {
      const c = l.split("\t");
      const o = {};
      head.forEach((h, i) => { o[h] = (c[i] || "").trim(); });
      // the synonyms column may be called "sinonims" or "synonyms"
      const syn = o.synonyms || o.sinonims || "";
      return { keyword: o.keyword, area: o.area, kind: o.kind, synonyms: syn.split("|").map(s => s.trim()).filter(Boolean) };
    }).filter(k => k.keyword);
  }

  function renderAreas() {
    const box = $("areas");
    box.innerHTML = "";
    const order = Object.keys(AREAS).concat([...new Set(KW.map(k => k.area))].filter(a => !AREAS[a]));
    order.forEach(a => {
      const kws = KW.filter(k => k.area === a);
      if (!kws.length) return;
      const meta = AREAS[a] || { name: a, desc: "" };
      const div = document.createElement("div");
      div.className = "area";
      div.dataset.area = a;
      div.innerHTML = `<h3>${esc(meta.name)} <span class="count"></span></h3>${meta.desc ? `<p class="desc">${esc(meta.desc)}</p>` : ""}<div class="chips"></div>`;
      const chips = div.querySelector(".chips");
      kws.sort((x, y) => x.keyword.localeCompare(y.keyword)).forEach(k => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.textContent = k.keyword;
        b.dataset.kw = k.keyword;
        b.title = `${KINDS[k.kind] || k.kind}${k.synonyms.length ? " · related: " + k.synonyms.join(", ") : ""}`;
        b._search = normalise([k.keyword].concat(k.synonyms).join(" | "));
        chips.appendChild(b);
      });
      box.appendChild(div);
    });
    updateChips();

    box.addEventListener("click", e => {
      const b = e.target.closest(".chip");
      if (!b) return;
      const k = b.dataset.kw;
      const n = ((state.kw[k] || 0) + 1) % 3;
      if (n) state.kw[k] = n; else delete state.kw[k];
      track("keywords");
      save();
      updateChips();
      updateSummary();
    });
  }

  function updateChips() {
    document.querySelectorAll(".area").forEach(div => {
      let n = 0;
      div.querySelectorAll(".chip").forEach(b => {
        const s = state.kw[b.dataset.kw] || 0;
        b.classList.toggle("state-1", s === 1);
        b.classList.toggle("state-2", s === 2);
        b.setAttribute("aria-pressed", s ? "true" : "false");
        b.setAttribute("aria-label", b.dataset.kw + (s ? " — " + LEVELS[s] : ""));
        if (s) n++;
      });
      div.querySelector(".count").textContent = n ? `${n} selected` : "";
    });
  }

  function filterChips() {
    const q = normalise($("search").value);
    document.querySelectorAll(".area").forEach(div => {
      let visible = 0;
      div.querySelectorAll(".chip").forEach(b => {
        const v = !q || b._search.includes(q);
        b.hidden = !v;
        if (v) visible++;
      });
      div.hidden = visible === 0;
    });
  }

  // ------------------------------------------------------------ summary
  function affinityByArea() {
    const r = {};
    KW.forEach(k => {
      const s = state.kw[k.keyword];
      if (!s) return;
      const a = r[k.area] || (r[k.area] = { interest: 0, exp: 0 });
      if (s === 2) a.exp++; else a.interest++;
    });
    return Object.entries(r)
      .map(([area, v]) => ({ area, name: (AREAS[area] || { name: area }).name, ...v, points: 2 * v.exp + v.interest }))
      .sort((x, y) => y.points - x.points);
  }

  function updateSummary() {
    const aff = affinityByArea();
    const max = aff.length ? aff[0].points : 1;
    const exp = KW.filter(k => state.kw[k.keyword] === 2).map(k => k.keyword);
    const int = KW.filter(k => state.kw[k.keyword] === 1).map(k => k.keyword);

    let html = "";
    if (state.checked) {
      const { byBlock } = score();
      html += `<p><b>Basic tools:</b> ${Object.entries(byBlock).map(([b, v]) => `${esc(b)} <span class="tag">(${level(v).label})</span>`).join(" · ")}</p>`;
    } else {
      html += `<p><b>Basic tools:</b> you have not checked <a href="#part1">part 1</a> yet.</p>`;
    }
    if (aff.length) {
      html += `<p><b>Affinity by area</b> <span class="chip sample state-2">experienced</span> <span class="chip sample state-1">interested</span></p><div class="bars">`;
      aff.forEach(a => {
        html += `<div class="bar"><span>${esc(a.name)}</span><span class="track">` +
          `<span class="fill" style="width:${100 * 2 * a.exp / max}%"></span>` +
          `<span class="fill interest" style="width:${100 * a.interest / max}%"></span>` +
          `</span><span class="value">${a.exp + a.interest}</span></div>`;
      });
      html += `</div>`;
    } else {
      html += `<p><b>Affinity:</b> you have not selected any keywords in <a href="#part2">part 2</a> yet.</p>`;
    }
    $("profile").innerHTML = html;

    const today = new Date().toISOString().slice(0, 10);
    const t = [`CBBL SELF-ASSESSMENT (${today})`, "", "1. BASIC TOOLS"];
    if (state.checked) {
      const { total, idk, byBlock } = score();
      for (const [b, v] of Object.entries(byBlock)) t.push(`   - ${b}: ${v.right}/${v.total} (${level(v).label})`);
      t.push(`   Total: ${total}/${Q.length}  («I don't know» or unanswered: ${idk})`);
      t.push(`   Questions: ${Q.map(q => q.id).join(" ")}`);
    } else {
      t.push("   (not checked)");
    }
    t.push("", "2. RESEARCH AFFINITY");
    if (aff.length) {
      t.push("   Areas (by affinity):");
      aff.forEach(a => t.push(`   - ${a.name}: ${a.exp} experienced, ${a.interest} interested`));
      t.push("", "   Experienced: " + (exp.join(", ") || "—"));
      t.push("   Interested: " + (int.join(", ") || "—"));
    } else {
      t.push("   (no keywords selected)");
    }
    $("summary-text").value = t.join("\n");
  }

  // ------------------------------------------------------------ start
  function init() {
    if ($("n-questions")) $("n-questions").textContent = Q.length;
    if ($("n-bank")) $("n-bank").textContent = BANK.length;
    renderQuestions();
    updateProgress();

    $("check").addEventListener("click", () => {
      track("check");
      state.checked = true;
      save();
      showFeedback();
      updateSummary();
      $("result").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $("reset").addEventListener("click", () => {
      if (!confirm("Clear all your answers in part 1?")) return;
      state.answers = {};
      state.checked = false;
      save();
      const old = $("questions");
      old.replaceWith(old.cloneNode(false)); // drops the old listeners
      $("result").hidden = true;
      renderQuestions();
      updateProgress();
      updateSummary();
    });
    $("search").addEventListener("input", filterChips);
    $("clear-kw").addEventListener("click", () => {
      if (!Object.keys(state.kw).length || !confirm("Deselect all keywords?")) return;
      state.kw = {};
      save();
      updateChips();
      updateSummary();
    });
    $("copy").addEventListener("click", async () => {
      track("summary");
      const txt = $("summary-text").value;
      try { await navigator.clipboard.writeText(txt); }
      catch (_) { $("summary-text").select(); document.execCommand("copy"); }
      $("copied").hidden = false;
      setTimeout(() => { $("copied").hidden = true; }, 2000);
    });
    $("download").addEventListener("click", () => {
      track("summary");
      const blob = new Blob([$("summary-text").value], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "cbbl-self-assessment.txt";
      a.click();
      URL.revokeObjectURL(a.href);
    });

    if (state.checked) showFeedback();
    updateSummary();

    fetch("keywords.tsv")
      .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(txt => {
        KW = parseTSV(txt);
        const valid = new Set(KW.map(k => k.keyword));
        Object.keys(state.kw).forEach(k => { if (!valid.has(k)) delete state.kw[k]; });
        renderAreas();
        updateSummary();
      })
      .catch(() => {
        $("areas").innerHTML = `<p class="loading">The keywords could not be loaded. If you opened the file directly from disk, use a local server instead (see the README).</p>`;
      });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
