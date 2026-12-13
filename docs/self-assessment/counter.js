// Anonymous usage counter for the self-assessment, using GoatCounter (https://www.goatcounter.com):
// free, open source, no cookies and no personal data, so no consent banner is needed.
//
// Setup:
//   1. Create a free account at https://www.goatcounter.com/signup and choose a code, e.g. "cbbl".
//   2. Write that code below. While it is empty, nothing is sent anywhere.
//   3. (Optional) To show the public count on the page, set SHOW_PUBLIC_COUNT to true and, in GoatCounter,
//      enable Settings → "Allow adding visitor counts on your website".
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
  GOATCOUNTER_CODE: "cbbl",        // e.g. "cbbl"
  SHOW_PUBLIC_COUNT: false     // show "N students have completed it" on the page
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

  if (window.COUNTER.SHOW_PUBLIC_COUNT) {
    document.addEventListener("DOMContentLoaded", () => {
      const el = document.getElementById("usage-count");
      if (!el) return;
      fetch(`https://${code}.goatcounter.com/counter/${encodeURIComponent("self-assessment/check")}.json`)
        .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
        .then(d => {
          if (!d || !d.count) return;
          el.textContent = `${d.count} students have completed this self-assessment so far.`;
          el.hidden = false;
        })
        .catch(() => { /* no public count available: show nothing */ });
    });
  }
})();
