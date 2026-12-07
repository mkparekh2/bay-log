#!/usr/bin/env node
// Builds index.html from src/.
//
//   node build.js                 writes index.html (what GitHub Pages serves)
//   node build.js --page out.html also writes the bare page (no <html>/<head> wrapper),
//                                 which is what Claude publishes as the EagleEye artifact
//
// The app modules share one scope, so MODULES runs in order: shared pieces first,
// then each tab, then storage and boot. To add a tab, add its file here.
const fs = require("fs");
const path = require("path");
const src = p => fs.readFileSync(path.join(__dirname, "src", p), "utf8");

const MODULES = [
  "app/clubs.js",          // club list, ordering, club kinds, metric labels
  "app/state.js",          // app state and shared helpers
  "app/svg.js",            // SVG drawing helpers
  "app/targets-base.js",   // tour/handicap reference ranges
  "app/nav.js",            // tab switching and session filter
  "tabs/session.js",       // Session: hero, tracers, takeaways
  "app/findings.js",       // shot-level findings used by several tabs
  "tabs/strike.js",        // Strike: face impact maps
  "tabs/shape.js",         // Shape: face-to-path, curve, dispersion
  "tabs/numbers.js",       // Numbers: club table
  "tabs/progress.js",      // Progress: trends over time
  "tabs/practice.js",      // Practice: drills engine
  "app/targets.js",        // personalized target ranges (Numbers tab)
  "tabs/course.js",        // Course: playing distances, reliability, virtual targets
  "tabs/shape-misses.js",  // Shape: miss tendencies
  "tabs/compare.js",       // Compare: session to session
  "tabs/course-wedges.js", // Course: wedge matrix
  "tabs/rounds.js",        // Rounds: TheGrint
  "tabs/home.js",          // Home: whole-game dashboard
  "tabs/sim.js",           // Sim rounds: Trackman simulator rounds
  "tabs/history.js",       // History
  "tabs/log.js",           // Add session: manual entry
  "tabs/import.js",        // Add session: CSV import
  "tabs/settings.js",      // Settings
  "app/coach.js",          // Ask Claude coach
  "app/storage.js",        // load/save: Claude database, GitHub files, local
  "app/boot.js",           // start-up
];

const app = '(function(){\n"use strict";\nconst {mean,sd,vals}=BayParse;\n' + MODULES.map(src).join("") + "})();\n";
const layout = src("layout.html").replace("/*@include styles.css*/\n", src("styles.css"));
const page = layout + "\n<script>\n" + src("parse.js") + "\n</script>\n<script>\n" + app + "\n</script>\n";

const shell = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<style>:root{color-scheme:dark;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>\n</head>\n<body>\n';
fs.writeFileSync(path.join(__dirname, "index.html"), shell + page + "</body>\n</html>\n");
const i = process.argv.indexOf("--page");
if (i > 0) fs.writeFileSync(process.argv[i + 1], page);
console.log(`Built index.html from ${MODULES.length} modules`);
