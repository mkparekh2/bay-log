# EagleEye

Trackman practice tracker for 5 Iron Golf sessions: ball-flight tracers, clubface strike maps, shot shape, dispersion, delivery numbers, progress over time, and drills matched to the data.

**Live site:** https://mkparekh2.github.io/bay-log/

## How it works

One self-contained `index.html` with no build step, no backend and no folders. The page finds every `session-*.json` file in the repo and draws the dashboard from them.

```
index.html             the site
session-<date>.json    one file per session (every shot, plus club averages)
raw-<date>.csv         the original SwingSync export, kept for reference
manifest.json          list of session files (backup if the GitHub API is unavailable)
settings.json          handicap, goal, handedness
add-session.js         turns a CSV export into a session file
```

Sessions are only ever added. No session file is overwritten, so the full history stays in the repo.

## Adding a session

1. In SwingSync, open the session → Shot Table → **Export Session** (CSV).
2. Send the CSV to Claude for the new `session-<date>.json`, or run:

   ```
   node add-session.js ~/Downloads/export.csv --focus "driver strike"
   ```

3. Upload `session-<date>.json` (and optionally `raw-<date>.csv`) with **Add file → Upload files**. GitHub Pages redeploys in about a minute and the page picks up the new file on its own.

## On-course rounds (TheGrint)

`rounds.json` holds every round from TheGrint: score, differential, putts, fairways and greens, plus hole-by-hole par, score, putts, tee-shot result and penalties where TheGrint has them. It powers the Rounds tab and the "On the course" cards on the Practice tab.

TheGrint has no export, so rounds are synced through the Claude browser: sign in to thegrint.com there, ask Claude to "sync my Grint rounds", and it runs `grint-sync.js` on the score page. The script only reads, only uses the My Scores list, and keeps hole detail only for scorecards whose User field is you.

## Deploying

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)`.

`robots.txt` and a `noindex` tag keep search engines from listing the site, but on a free GitHub plan the repo and page are public: anyone with the link can see the numbers.
