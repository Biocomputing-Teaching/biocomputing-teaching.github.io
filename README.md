# biocomputing-teaching.github.io

Blog for beginners technicalities in Bioinformatics, and entry page of the
[Biocomputing-Teaching](https://github.com/Biocomputing-Teaching) organisation.

The published website lives in the **`docs/`** folder: GitHub Pages builds it from the `main` branch with
Jekyll and its default settings (the `primer` theme). The files at the root of the repository
(`_config.yml`, `_posts/`, `index.markdown`, …) are not published.

| Path | Content |
|---|---|
| `docs/index.md` | Home page (Research and Teaching sections) |
| `docs/comandaments_shell_linux.md` | Basic shell commands (Catalan) |
| `docs/self-assessment/` | Self-assessment questionnaire for prospective CBBL students (plain HTML/JS, no build step) |
| `check-ghpages.sh` | Regenerates the list of the organisation's GitHub Pages sites in `docs/index.md` |
| `preview.sh`, `preview/` | Local preview of the website (see below) |

## Editing the self-assessment

- **Questions:** `docs/self-assessment/questions.js`. The header of the file describes each field.
  Options are shuffled on every load, so explanations must never refer to an option by its position.
- **Research keywords:** `docs/self-assessment/keywords.tsv` (tab-separated: `keyword`, `area`, `kind`, `sinonims`;
  synonyms separated by `|`). New rows appear on the page automatically. The display names of the areas are
  in `AREAS`, at the top of `docs/self-assessment/app.js`.

Answers and keywords stay in the student's browser; they are never sent to any server.

### Usage counter

`docs/self-assessment/counter.js` keeps an anonymous count of how the questionnaire is used, with
[GoatCounter](https://www.goatcounter.com) (free, open source, no cookies, no personal data). It counts page views
and four events, each at most once per visit: `start` (first answer), `check` (answers checked),
`keywords` (first keyword selected) and `summary` (summary copied or downloaded).

It is configured with the GoatCounter code `cbbl` (`GOATCOUNTER_CODE` at the top of `counter.js`).
The full statistics are on the dashboard, <https://cbbl.goatcounter.com>. Visits from `localhost` are not counted.

A **usage banner** at the top of the page shows the number of visits, questionnaires started and questionnaires
completed. It reads GoatCounter's public counts, so it only appears once *Settings → Allow adding visitor counts on
your website* is enabled in GoatCounter; until then it stays hidden. To remove it, set `SHOW_BANNER: false`.
While `GOATCOUNTER_CODE` is empty, nothing is sent anywhere.

## Previewing the website locally before `git push`

From the root of the repository:

```bash
./preview.sh            # full site with Jekyll, as GitHub Pages will build it
```

Then open <http://localhost:4000/> (the self-assessment is at <http://localhost:4000/self-assessment/>).
Pages are rebuilt and the browser reloads automatically whenever you save a file in `docs/`. Stop it with `Ctrl+C`.

The first run installs the required gems into `vendor/bundle/` (git-ignored), so it does not touch your system
gems. You only need Ruby with Bundler and a C compiler, as described below.

### Quick mode (no Ruby needed)

If you only want to check the self-assessment, which is plain HTML and needs no build:

```bash
./preview.sh --quick    # serves docs/ as static files with Python
```

and open <http://localhost:8000/self-assessment/>. Markdown pages are **not** rendered in this mode.
Opening `index.html` by double-clicking does not work, because the browser blocks loading `keywords.tsv` from disk.

### Installing Ruby

**macOS** (with [Homebrew](https://brew.sh)):

```bash
xcode-select --install          # C compiler, if you do not have it yet
brew install ruby
echo 'export PATH="$(brew --prefix ruby)/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
ruby -v && bundle -v            # check: must not be the system Ruby in /usr/bin
```

**Ubuntu / Debian:**

```bash
sudo apt update
sudo apt install ruby-full ruby-bundler build-essential zlib1g-dev
ruby -v && bundle -v
```

Then run `./preview.sh`. Python 3, needed for the quick mode, comes preinstalled on both systems.

### Troubleshooting

- **`Address already in use`**: another preview is still running. Stop it with `Ctrl+C` in its terminal,
  or find it with `lsof -i :4000`.
- **Gem build errors** (e.g. `eventmachine`, `ffi`): the C compiler is missing. Run `xcode-select --install` on macOS,
  or `sudo apt install build-essential` on Ubuntu.
- **Strange errors after upgrading Ruby:** delete the local gems and reinstall them with
  `rm -rf vendor/bundle preview/Gemfile.lock && ./preview.sh`.
- The preview reproduces GitHub Pages closely, but not exactly. After `git push`, check the build status in the
  **Actions** tab of the repository.
