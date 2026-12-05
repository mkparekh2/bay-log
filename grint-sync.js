// TheGrint → EagleEye round sync (read-only).
//
// How it's used: Claude opens https://thegrint.com/score in the Claude browser
// (signed in as the player), scrolls the list until every round has loaded, then
// runs this in the page. It only reads; it never edits or submits a scorecard.
//
// Privacy: it reads only the "My Scores" list, and keeps a scorecard's hole
// detail only when the scorecard's User field reads "Me (...)". Friends' rounds
// from the activity feed are never touched. Rounds whose scorecard won't open
// (older 9-hole rounds) are kept as list summaries.
//
// Output: window.__bl = {out: [...rounds], par: {"Course|Tee": "4,4,3,..."}}.
// Claude then normalizes it into rounds.json (see README).
(async () => {
  const B = (window.__bl = { phase: "list", done: 0, total: 0, out: [], skipped: [], errors: [], par: {}, finished: false });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let n = -1, stable = 0;
  while (stable < 3) { window.scrollTo(0, document.body.scrollHeight); await sleep(1500); const m = document.querySelectorAll("table tbody tr").length; stable = m === n ? stable + 1 : 0; n = m; }
  const P = new DOMParser(), TC = { 1: "L", 2: "R", 3: "H", 4: "M", 5: "M", 6: "G" };
  const list = [...document.querySelectorAll("table tbody tr")].map(r => {
    const a = r.querySelector('a[href*="edit_score/"]'); const td = [...r.children].map(c => c.innerText.trim());
    const lines = (td[1] || "").split("\n").map(s => s.trim()).filter(Boolean);
    return a ? { g: a.getAttribute("href").match(/edit_score\/(\d+)/)[1], ld: td[0], c: lines[0], tl: lines[1] || "", s: +td[2], hp: +td[3], p: td[4] === "" ? null : +td[4], gir: td[5] || null, fir: td[6] || null, df: td[7] && !isNaN(+td[7]) ? +td[7] : null } : null;
  }).filter(Boolean);
  const uniq = [...new Map(list.map(r => [r.g, r])).values()]; B.total = uniq.length; B.phase = "scorecards";
  async function one(r) {
    try {
      const h = await (await fetch(`/score/edit_score/${r.g}?handicap_company_id=3`, { credentials: "same-origin" })).text();
      const d = P.parseFromString(h, "text/html"); const v = n => d.querySelector(`[name="${n}"]`)?.getAttribute("value");
      const rec = { g: r.g, ld: r.ld, c: r.c, t: r.tl.replace(/\s*\d+\.\d+.*$/, ""), cr: +(r.tl.match(/(\d+\.\d+)/) || [])[1] || null, sl: +(r.tl.match(/\|\s*(\d+)/) || [])[1] || null, s: r.s, hp: r.hp, p: r.p, gir: r.gir, fir: r.fir, df: r.df };
      const who = d.getElementById("search_frnd")?.getAttribute("value") || "";
      if (/^Me \(/.test(who) && v("scH1") != null) {
        const sc = [], pt = [], te = [], pe = [];
        for (let i = 1; i <= 18; i++) { sc.push(v("scH" + i) ?? ""); pt.push(v("ptH" + i) ?? ""); const f = v("fH" + i); te.push(f && TC[f] ? TC[f] : "-"); pe.push(v("pH" + i) ? 1 : 0); }
        Object.assign(rec, { sc: sc.join(","), pt: pt.join(","), te: te.join(""), pe: pe.join(""), k: (v("cname") || r.c) + "|" + rec.t });
      } else if (who && !/^Me \(/.test(who)) { B.skipped.push(r.g); return; }
      B.out.push(rec);
    } catch (e) { B.errors.push(r.g + ":" + e.message); } finally { B.done++; }
  }
  for (let i = 0; i < uniq.length; i += 4) await Promise.all(uniq.slice(i, i + 4).map(one));
  // Pars are filled in by TheGrint's own script after load, so read them from a hidden copy of one scorecard per course and tee.
  B.phase = "pars"; const reps = {}; B.out.filter(x => x.k).forEach(x => { if (!reps[x.k]) reps[x.k] = x.g; });
  for (const k of Object.keys(reps)) {
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:-5000px;top:0;width:1200px;height:900px";
    f.src = `/score/edit_score/${reps[k]}?handicap_company_id=3`; document.body.appendChild(f);
    for (let w = 0; w < 40 && !B.par[k]; w++) {
      await sleep(400);
      try {
        const tr = [...f.contentDocument.querySelectorAll("tr")].find(t => t.children[0]?.textContent.trim().toUpperCase() === "PAR");
        const cells = tr ? [...tr.children].slice(1).map(c => c.textContent.trim()) : [];
        if (cells.filter(x => /^\d$/.test(x)).length >= 18) { if (+cells[9] > 9) cells.splice(9, 1); B.par[k] = cells.slice(0, 18).join(","); }
      } catch (_) {}
    }
    f.remove();
  }
  B.phase = "done"; B.finished = true;
})();
