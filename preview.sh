#!/usr/bin/env bash
# Preview the website (docs/ folder) locally, the way GitHub Pages will publish it.
# Works on macOS and Ubuntu. Usage:
#   ./preview.sh          -> full site with Jekyll  (http://localhost:4000)
#   ./preview.sh --quick  -> static files only, no Jekyll (http://localhost:8000)
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(pwd)"

# Rebuild the published question bank from the private source, if it is here and Node.js is installed
if [[ -d "$ROOT/question-bank" ]]; then
  if command -v node >/dev/null 2>&1; then
    node "$ROOT/tools/build-questions.js" || exit 1
  else
    echo "Warning: Node.js not found; docs/self-assessment/bank.js was not rebuilt." >&2
  fi
fi

if [[ "${1:-}" == "--quick" ]]; then
  echo "Static server at http://localhost:8000/self-assessment/  (Ctrl+C to stop)"
  echo "Note: Markdown pages are not rendered in this mode."
  exec python3 -m http.server 8000 --directory "$ROOT/docs"
fi

if ! command -v bundle >/dev/null 2>&1; then
  echo "'bundle' (Ruby) not found. See the install instructions in README.md," >&2
  echo "or use the quick mode: ./preview.sh --quick" >&2
  exit 1
fi

export BUNDLE_GEMFILE="$ROOT/preview/Gemfile"
export BUNDLE_PATH="$ROOT/vendor/bundle"   # gems stay inside the project (git-ignored)
bundle check >/dev/null 2>&1 || bundle install

echo "Site at http://localhost:4000/  ·  self-assessment at http://localhost:4000/self-assessment/"
exec bundle exec jekyll serve \
  --source "$ROOT/docs" \
  --destination "$ROOT/_site" \
  --config "$ROOT/preview/_config.yml" \
  --livereload
