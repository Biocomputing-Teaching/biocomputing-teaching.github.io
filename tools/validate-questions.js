#!/usr/bin/env node
// Checks the private source of the self-assessment question bank (question-bank/*.js).
// Usage: node tools/validate-questions.js [file ...]   (default: every bank file)
// Exit code 1 if any error is found.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DIR = path.join(__dirname, "..", "question-bank");
const BLOCKS = {
  "Python": "py", "SQL and databases": "sql", "Unix shell": "sh", "Remote computing (HPC)": "hpc",
  "Git and GitHub": "git", "Development tools and AI": "tool", "Quantitative foundations": "qf"
};
const POSITIONAL = /\b(first|second|third|fourth|last|above|below|previous|next) (option|answer|choice)s?\b|\boption [a-e1-5]\b|\b[a-d]\)\s/i;

const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DIR).filter(f => f.endsWith(".js")).map(f => path.join(DIR, f));
const errors = [], warnings = [];
const ids = new Map(), prompts = new Map();
const perBlock = {};
const longest = {}; // how often the correct option is the longest one (a giveaway)

for (const file of files) {
  const ctx = { window: {} };
  try { vm.runInNewContext(fs.readFileSync(file, "utf8"), ctx, { filename: file }); }
  catch (e) { errors.push(`${path.basename(file)}: does not parse: ${e.message}`); continue; }
  const bank = ctx.window.QUESTION_BANK;
  if (!Array.isArray(bank)) { errors.push(`${path.basename(file)}: window.QUESTION_BANK is not an array`); continue; }
  for (const q of bank) {
    const where = `${path.basename(file)}:${q && q.id || "?"}`;
    const err = m => errors.push(`${where}: ${m}`);
    if (!q || typeof q !== "object") { err("not an object"); continue; }
    if (!(q.block in BLOCKS)) err(`unknown block "${q.block}"`);
    else {
      perBlock[q.block] = (perBlock[q.block] || 0) + 1;
      if (!new RegExp(`^${BLOCKS[q.block]}-\\d{3}$`).test(q.id || "")) err(`id must look like ${BLOCKS[q.block]}-001`);
    }
    if (ids.has(q.id)) err(`duplicate id (also in ${ids.get(q.id)})`); else ids.set(q.id, path.basename(file));
    if (q.level != null && q.level !== "easy") err(`level must be "easy" or absent`);
    if (typeof q.prompt !== "string" || q.prompt.trim().length < 15) err("prompt missing or too short");
    else {
      const key = (q.prompt + "|" + (q.code || "")).toLowerCase().replace(/<[^>]+>/g, "").replace(/\W+/g, " ").trim();
      if (prompts.has(key)) err(`duplicate prompt+code (same as ${prompts.get(key)})`); else prompts.set(key, q.id);
    }
    if (typeof q.explanation !== "string" || q.explanation.trim().length < 30) err("explanation missing or too short");
    if (POSITIONAL.test(q.explanation || "") || POSITIONAL.test(q.prompt || "")) err("refers to options by position (options are shuffled)");
    if (q.code != null && typeof q.code !== "string") err("code must be a string");
    if (q.link != null && !(q.link.text && /^https:\/\//.test(q.link.url || ""))) err("link must be {text, url: https://...}");
    if (q.type === "choice") {
      if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 5) err("choice needs 3-5 options");
      else {
        if (q.options.some(o => typeof o !== "string" || !o.trim())) err("empty option");
        if (new Set(q.options.map(o => o.trim().toLowerCase())).size !== q.options.length) err("repeated option");
        if (q.options.some(o => /^(all|none) of the (above|these)/i.test(o) || /i don.t know/i.test(o))) err("no 'all/none of the above' or 'I don't know' options (shuffled; IDK is added automatically)");
        const L = q.options.map(o => String(o).trim().length);
        // measured separately for the easy warm-up questions and for the rest
        const group = q.block + (q.level === "easy" ? " (easy)" : "");
        const lb = longest[group] || (longest[group] = { n: 0, longest: 0, shortest: 0 });
        lb.n++;
        if (L[0] > Math.max(...L.slice(1))) lb.longest++;
        if (L[0] < Math.min(...L.slice(1))) lb.shortest++;
      }
      if (q.answer !== 0) err("answer must be 0 (write the correct option first; they are shuffled)");
      if (q.codeOptions != null && typeof q.codeOptions !== "boolean") err("codeOptions must be boolean");
      if (q.accepted) err("choice question must not have 'accepted'");
    } else if (q.type === "blank") {
      if (!Array.isArray(q.accepted) || !q.accepted.length || q.accepted.some(a => typeof a !== "string" || !a.trim())) err("blank needs a non-empty 'accepted' list");
      if (q.options) err("blank question must not have 'options'");
      if (!q.hint) warnings.push(`${where}: blank without hint`);
    } else err(`type must be "choice" or "blank"`);
  }
}

for (const [b, v] of Object.entries(longest)) {
  for (const what of ["longest", "shortest"]) {
    const pct = Math.round(100 * v[what] / v.n);
    if (v.n >= 8 && pct > 40) warnings.push(`${b}: the correct option is the ${what} in ${pct}% of choice questions (aim for 40% or less, so that "pick the ${what}" is not a winning strategy)`);
  }
}
for (const w of warnings) console.log("warning: " + w);
for (const e of errors) console.log("ERROR:   " + e);
console.log(`\n${ids.size} questions` + Object.entries(perBlock).map(([b, n]) => `\n  ${b}: ${n}`).join(""));
console.log(errors.length ? `\n${errors.length} error(s)` : "\nOK");
process.exit(errors.length ? 1 : 0);
