# EagleEye

Golf tracker for 5 Iron Golf Trackman sessions and TheGrint rounds. The Home tab summarizes your whole game; the other tabs cover ball-flight tracers, clubface strike maps, shot shape, dispersion, delivery numbers, progress over time, and drills matched to the data.

**Live site:** https://mkparekh2.github.io/bay-log/

## How it works

The site is one built `index.html` with no backend. It finds every `session-*.json` file in the repo and draws the dashboard from them. The code lives in `src/`, split by tab, and `node build.js` stitches it into `index.html`. GitHub Pages serves the built file, so there's nothing to build on GitHub's side.

```
index.html              the site (built from src/, don't edit by hand)
build.js                node build.js → rebuilds index.html
src/
  layout.html           page markup: header, tabs, each tab's panel
  styles.css            all styling (night-range theme)
  parse.js              SwingSync/Trackman CSV parser (shared with tools/add-session.js)
  app/                  shared pieces
    clubs.js            club list, ordering, metric labels
    state.js            app state and helpers
    svg.js              chart drawing helpers
    nav.js              tab switching and session filter
    findings.js         shot-level findings used across tabs
    targets-base.js     reference ranges
    targets.js          personalized target ranges
    coach.js            Ask Claude coach
    storage.js          loading/saving (Claude database, repo files, local)
    boot.js             start-up
  tabs/                 one file per tab (or tab section)
    home.js  sim.js  session.js  strike.js  shape.js  shape-misses.js  course.js  course-wedges.js
    numbers.js  progress.js  compare.js  rounds.js  practice.js
    history.js  log.js  import.js  settings.js
tools/
  add-session.js        turns a CSV export into a session file
  grint-sync.js         read-only TheGrint round sync (run in the Claude browser)
session-<date>.json     one file per session (every shot, plus club averages)
raw-<date>.csv          the original SwingSync export, kept for reference
rounds.json             on-course rounds from TheGrint
simround-<date>.json    Trackman simulator rounds (club labels dropped; shots grouped by situation)
raw-round-<date>.csv    the original round export
manifest.json           list of session files (backup if the GitHub API is unavailable)
settings.json           handicap, goal, handedness
```

The app files share one scope and load in the order listed in `build.js`, so a new tab means a new file in `src/tabs/` plus one line in `MODULES`.

Sessions are only ever added. No session file is overwritten, so the full history stays in the repo.

## Adding a session

1. In SwingSync, open the session → Shot Table → **Export Session** (CSV).
2. Send the CSV to Claude for the new `session-<date>.json`, or run:

   ```
   node tools/add-session.js ~/Downloads/export.csv --focus "driver strike"
   ```

3. Upload `session-<date>.json` (and optionally `raw-<date>.csv`) with **Add file → Upload files**. GitHub Pages redeploys in about a minute and the page picks up the new file on its own.

## On-course rounds (TheGrint)

`rounds.json` holds every round from TheGrint: score, differential, putts, fairways and greens, plus hole-by-hole par, score, putts, tee-shot result and penalties where TheGrint has them. It powers the Rounds tab and the "On the course" cards on the Practice tab.

TheGrint has no export, so rounds are synced through the Claude browser: sign in to thegrint.com there, ask Claude to "sync my Grint rounds", and it runs `tools/grint-sync.js` on the score page. The script only reads, only uses the My Scores list, and keeps hole detail only for scorecards whose User field is you.

## Deploying

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)`.

`robots.txt` and a `noindex` tag keep search engines from listing the site, but on a free GitHub plan the repo and page are public: anyone with the link can see the numbers.

## Navigation

Five destinations, set in one `NAV` config at the top of `src/app/nav.js`:

| Destination | Pages (URL hash) |
|---|---|
| Home | `#home` |
| Analyze | `#session` · `#strike` · `#shape` · `#numbers` |
| My Game | `#course` · `#rounds` · `#sim` |
| Progress | `#progress` (Trends) · `#compare` · `#history` |
| Practice | `#practice` |

Import (`#add`) and Settings (`#settings`) are header buttons and only appear when the page can save. Page hashes are unchanged from the old flat tabs, so existing links keep working; `#analyze`, `#my-game` and `#trends` also work. Each section reopens the sub-page last used in it, back/forward follow page changes, and on screens under 768px the five destinations move to a bottom bar.

## Sim rounds (Trackman simulator)

Round exports (CSV with Hole / Hole score columns) are stored as `simround-<date>.json`, either with `node tools/add-session.js round.csv` or by dropping the file on the Import page (the + Import button in the header). The sim's club selection isn't reliable, so club labels are dropped. Shots are grouped by situation instead: tee shots on par 4s and 5s, approaches from 150+, 100–150 and 50–100 yds, and short game under 50. The Sim rounds tab shows Trackman's strokes gained by category, tee-shot dispersion, a range-vs-play comparison against range sessions within 10 days, and a hole-by-hole card. When the sim auto-putts, putting is left out; when it records real putts they're kept, and conceded short putts (gimmes) and penalty strokes are counted per hole so the scorecard reconciles. Trackman leaves strokes gained blank for shots into or out of scrub, and the tab says so. Sim rounds never feed the handicap, the Rounds tab or any per-club numbers.
