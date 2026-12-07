/* ---------- storage ---------- */
async function addSession(s){if(mode==="db"){await db.collection("sessions").add(s)}else{s.id="l"+Date.now();sessions.push(s);saveLocal();renderAll()}}
async function addSimRound(r){if(mode==="db"){await db.collection("simrounds").add(r)}else{r.id="r"+Date.now();simRounds.push(r);saveLocal();renderAll()}}
async function removeSimRound(id){if(mode==="db"){await db.doc("simrounds/"+id).delete()}else{simRounds=simRounds.filter(r=>r.id!==id);saveLocal();renderAll()}}
async function removeSession(id){if(mode==="db"){await db.doc("sessions/"+id).delete()}else{sessions=sessions.filter(s=>s.id!==id);saveLocal();renderAll()}}
async function saveSettings(){if(mode==="db"){await db.doc("settings/main").set({...settings})}else saveLocal()}
function saveLocal(){if(mode!=="local")return;try{localStorage.setItem("baylog.local",JSON.stringify({sessions,settings,simRounds}))}catch(_){}}
function loadLocal(){try{const d=JSON.parse(localStorage.getItem("baylog.local")||"null");if(d){sessions=d.sessions||[];simRounds=d.simRounds||[];settings={...settings,...(d.settings||{})}}}catch(_){}}
function ghRepo(){const m=location.hostname.match(/^([^.]+)\.github\.io$/i);if(!m)return null;const seg=location.pathname.split("/").filter(Boolean)[0];return seg&&!/\.html?$/.test(seg)?`${m[1]}/${seg}`:`${m[1]}/${m[1]}.github.io`}
async function getJSON(p){const r=await fetch(p,{cache:"no-store"});if(!r.ok)throw new Error(r.status);return r.json()}
async function loadStatic(){
  // Flat layout: session-YYYY-MM-DD.json files at the repo root (data/sessions/ also accepted).
  let files=[],rfiles=[];const repo=ghRepo();const isSess=n=>/^session-.*\.json$/i.test(n),isSim=n=>/^simround-.*\.json$/i.test(n);
  if(repo){try{const j=await getJSON(`https://api.github.com/repos/${repo}/contents/`);if(Array.isArray(j)){files=j.filter(x=>x.type==="file"&&isSess(x.name)).map(x=>x.name);rfiles=j.filter(x=>x.type==="file"&&isSim(x.name)).map(x=>x.name)}}catch(_){}
    try{const j=await getJSON(`https://api.github.com/repos/${repo}/contents/data/sessions`);if(Array.isArray(j))files=files.concat(j.filter(x=>/\.json$/i.test(x.name)).map(x=>"data/sessions/"+x.name))}catch(_){}}
  if(!files.length){for(const p of ["manifest.json","data/manifest.json"]){try{const mf=await getJSON(p);files=mf.sessions||[];if(!rfiles.length)rfiles=mf.simrounds||[];if(files.length)break}catch(_){}}}
  for(const p of ["settings.json","data/settings.json"]){try{settings={...settings,...await getJSON(p)};break}catch(_){}}
  try{roundsDoc=await getJSON("rounds.json")}catch(_){}
  simRounds=(await Promise.all(rfiles.map(async p=>{try{const d=await getJSON(p);d.id=d.id||p.replace(/^simround-/i,"").replace(/\.json$/i,"");return d}catch(_){return null}}))).filter(Boolean);
  const out=[],seen=new Set();await Promise.all(files.map(async p=>{try{const d=await getJSON(p);const id=d.id||p.split("/").pop().replace(/^session-/i,"").replace(/\.json$/i,"");if(d.importKey&&seen.has(d.importKey))return;if(d.importKey)seen.add(d.importKey);d.id=id;out.push(d)}catch(_){}}));
  return out;
}
function renderAll(){renderGoal();
  document.querySelectorAll("[data-edit]").forEach(b=>b.hidden=!canWrite);
  $("#emptyMsg").textContent=mode==="loading"?"Loading sessions…":canWrite?"Import a SwingSync CSV from the Add session tab.":"Sessions show up here once a session file is added to the repo.";
  renderFilter();show(tab);
  const S=realSorted();$("#foot").textContent=S.length?`${S.length} session${S.length===1?"":"s"} · ${S.reduce((a,s)=>a+(hasShots(s)?s.shots.length:0),0)} shots · last ${fmtDate(S[S.length-1].date)}`:"";}

