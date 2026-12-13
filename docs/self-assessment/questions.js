// Configuration of the CBBL self-assessment question bank.
//
// The questions are written in question-bank/<block>.js, at the root of the repository (one file per
// block). That folder is private: it is git-ignored and never published. tools/build-questions.js turns
// it into docs/self-assessment/bank.js, with the answers hashed and the explanations masked. Every browser draws its own set once: DRAW[block] random questions from each
// block. The set is then kept in localStorage, so reloading the page shows the same questions.
// After editing the bank, rebuild it with:   node tools/build-questions.js   (it validates first)
//
// Each question is an object with:
//   id          : unique id, prefix of the block + 3 digits (py-001, sql-001, sh-001, hpc-001,
//                 git-001, tool-001, qf-001). Never reuse or renumber ids: they appear in the summary.
//   block       : topic block (used to build the per-block profile)
//   level       : (optional) "easy" for the warm-up questions shown first in each block
//   type        : "choice" (multiple choice) or "blank" (fill in the blank)
//   prompt      : question text (HTML allowed)
//   code        : (optional) code snippet shown under the prompt
//   options     : ("choice") answers; "I don't know" is appended automatically.
//                 Options are shuffled on every page load, so never refer to them by position.
//   codeOptions : (optional) true if the options are code (monospaced font)
//   answer      : ("choice") index of the correct option in `options` (0-based)
//   accepted    : ("blank") valid answers; compared ignoring case, accents and extra spaces
//   hint        : ("blank") placeholder text inside the box
//   explanation : feedback shown after checking
//   link        : (optional) {text, url} for further reading
//
// Questions are deliberately basic. Their purpose is to tell apart students who have a working
// knowledge of each topic from those who do not, so distractors should be plausible mistakes.
// To add or change questions, edit the files in question-bank/ only, then rebuild.

// Number of questions drawn from each block: `easy` warm-up questions (shown first, so that nobody
// gets frustrated) plus `other` questions. The total is the length of the questionnaire.
// The order here is the order of the blocks on the page.
window.DRAW = {
  "Python":                   { easy: 2, other: 4 },
  "SQL and databases":        { easy: 2, other: 2 },
  "Unix shell":               { easy: 2, other: 4 },
  "Remote computing (HPC)":   { easy: 2, other: 2 },
  "Git and GitHub":           { easy: 2, other: 4 },
  "Development tools and AI": { easy: 2, other: 4 },
  "Quantitative foundations": { easy: 2, other: 2 }
};
