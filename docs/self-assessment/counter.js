// Anonymous usage counter for the self-assessment, using GoatCounter (https://www.goatcounter.com):
// free, open source, no cookies and no personal data, so no consent banner is needed.
//
// Setup:
//   1. Create a free account at https://www.goatcounter.com/signup and choose a code, e.g. "cbbl".
//   2. Write that code below. While it is empty, nothing is sent anywhere.
//   3. To show the usage banner (visits / started / completed) on the page, keep SHOW_BANNER true and, in
//      GoatCounter, enable Settings → "Allow adding visitor counts on your website". Without that setting
//      the counts cannot be read and the banner stays hidden.
//
// What is counted (each event at most once per page load; answers and keywords are NEVER sent):
//   - page views of /self-assessment/
//   - self-assessment/start      : the student answers a first question
//   - self-assessment/check      : the student checks the answers
//   - self-assessment/keywords   : the student selects a first keyword
//   - self-assessment/summary    : the student copies or downloads the summary
// The figures are on your GoatCounter dashboard: https://<code>.goatcounter.com
// Visits from localhost are not counted, so local previews do not inflate the figures.

window.COUNTER = {
  GOATCOUNTER_CODE: "cbbl",   // your GoatCounter code; empty = counter disabled
  SHOW_BANNER: true           // show the usage banner (visits / started / completed) on the page
};

(function () {
  "use strict";
  const code = (window.COUNTER.GOATCOUNTER_CODE || "").trim();
  const sent = new Set();
  const queue = [];

  // window.track(name): counts an event once per page load. Safe to call when the counter is disabled.
  window.track = function (name) {
    if (!code || sent.has(name)) return;
    sent.add(name);
    const ev = { path: "self-assessment/" + name, title: "Self-assessment: " + name, event: true };
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(ev);
    else queue.push(ev);
  };

  if (!code) return;

  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  s.onload = () => {
    const flush = () => {
      if (!window.goatcounter || !window.goatcounter.count) return setTimeout(flush, 200);
      queue.splice(0).forEach(ev => window.goatcounter.count(ev));
    };
    flush();
  };
  document.head.appendChild(s);

  if (!window.COUNTER.SHOW_BANNER) return;

  // Usage banner: reads the public counts. A path with no hits yet returns 404 (= 0); if the
  // "visitor counter" setting is off, every request fails with 403 and the banner stays hidden.
  const STATS = [
    { path: "/self-assessment/", label: "visits" },
    { path: "self-assessment/start", label: "started" },
    { path: "self-assessment/check", label: "completed" }
  ];
  function getCount(path) {
    return fetch(`https://${code}.goatcounter.com/counter/${encodeURIComponent(path)}.json`)
      .then(r => {
        if (r.status === 404) return "0";
        if (!r.ok) throw new Error(r.status);
        return r.json().then(d => String(d.count || "0"));
      });
  }
  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById("usage-banner");
    if (!el) return;
    Promise.allSettled(STATS.map(s => getCount(s.path))).then(res => {
      if (!res.some(r => r.status === "fulfilled")) return;
      el.innerHTML = `<span class="usage-title">Usage so far</span>` + STATS.map((s, i) => {
        const v = res[i].status === "fulfilled" ? res[i].value : "–";
        return `<span class="usage-stat"><b>${v.replace(/[^0-9,.\u2009 –-]/g, "")}</b> ${s.label}</span>`;
      }).join("");
      el.hidden = false;
    });
  });
})();
