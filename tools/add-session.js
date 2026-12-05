#!/usr/bin/env node
// Add a SwingSync / Trackman CSV export to the site.
//
//   node tools/add-session.js path/to/export.csv [--date 2026-12-08] [--focus "driver strike"] [--bay "5 Iron Baltimore"]
//
// Writes session-<date>.json at the repo root (never overwrites; adds -2, -3
// for a second session the same day), saves a copy of the CSV as
// raw-<date>.csv, and refreshes manifest.json. Uses the same parser as the page
// (src/parse.js), so the site and this script always agree.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const args = process.argv.slice(2);
const csvPath = args.find(a => !a.startsWith("--") && !args[args.indexOf(a) - 1]?.startsWith("--"));
if (!csvPath) { console.error("Usage: node tools/add-session.js export.csv [--date YYYY-MM-DD] [--focus text] [--bay text]"); process.exit(1); }
const opt = k => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : undefined; };

const parser = fs.readFileSync(path.join(root, "src", "parse.js"), "utf8");
const block = parser.match(/\/\*PARSE-START\*\/([\s\S]*?)\/\*PARSE-END\*\//);
if (!block) { console.error("Parser block not found in src/parse.js"); process.exit(1); }
const BayParse = new Function(block[1] + "; return BayParse;")();

let settings = { hand: "R" };
try { settings = { ...settings, ...JSON.parse(fs.readFileSync(path.join(root, "settings.json"), "utf8")) }; } catch (_) {}

const shots = BayParse.parse(fs.readFileSync(csvPath, "utf8"), settings.hand);
const sess = BayParse.toSession(shots, { date: opt("date"), focus: opt("focus"), bay: opt("bay") || "5 Iron Baltimore" });

const existing = fs.readdirSync(root).filter(f => /^session-.*\.json$/.test(f));
for (const f of existing) {
  try { const d = JSON.parse(fs.readFileSync(path.join(root, f), "utf8")); if (d.importKey && d.importKey === sess.importKey) { console.error(`Already imported as ${f}`); process.exit(2); } } catch (_) {}
}
let id = sess.date, n = 2;
while (fs.existsSync(path.join(root, `session-${id}.json`))) id = `${sess.date}-${n++}`;
sess.id = id;
fs.writeFileSync(path.join(root, `session-${id}.json`), JSON.stringify(sess, null, 1));
fs.copyFileSync(csvPath, path.join(root, `raw-${id}.csv`));

const files = fs.readdirSync(root).filter(f => /^session-.*\.json$/.test(f)).sort();
fs.writeFileSync(path.join(root, "manifest.json"), JSON.stringify({ updated: new Date().toISOString(), sessions: files }, null, 2) + "\n");

console.log(`Added session-${id}.json: ${shots.length} shots (${[...new Set(shots.map(s => s.club))].join(", ")})`);
