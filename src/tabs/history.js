/* ---------- history ---------- */
function renderHistory(){
  const h=$("#histList");h.textContent="";const S=sorted().reverse();
  if(!S.length){h.innerHTML='<div class="panel empty"><b>No sessions yet</b>Import a CSV after your next bay time.</div>';return}
  S.forEach(se=>{const d=document.createElement("details");d.className="sess";const clubs=(se.clubs||[]).map(enrich).sort((a,b)=>idx(a.club)-idx(b.club));
    d.innerHTML=`<summary><div><div class="date"></div><div class="ev sm"></div></div><div class="ev cl"></div></summary><div class="tbl" style="padding:0 14px 12px"><table style="min-width:640px"><thead><tr><th>Club</th><th>Shots</th><th>Carry</th><th>Total</th><th>Ball</th><th>Club</th><th>Smash</th><th>Launch</th><th>Spin</th><th>Attack</th><th>Path</th><th>Face</th><th>F-P</th><th>Offline</th><th>Strike</th></tr></thead><tbody></tbody></table></div><div style="padding:0 14px 14px;display:grid;gap:8px"><div class="notes" style="font-size:14px"></div><div class="row" style="justify-content:flex-end"></div></div>`;
    d.querySelector(".date").textContent=fmtDate(se.date)+(se.example?" · example":"");
    d.querySelector(".sm").textContent=[se.bay,se.focus&&("Focus: "+se.focus),hasShots(se)&&`${se.shots.length} shots`].filter(Boolean).join(" · ");
    d.querySelector(".cl").textContent=clubs.length+" club"+(clubs.length===1?"":"s");
    const tb=d.querySelector("tbody");clubs.forEach(c=>{const tr=document.createElement("tr");[c.club,f(c.shots),f(c.carry),f(c.total),f(c.ballSpeed,1),f(c.clubSpeed,1),f(c.smash,2),f(c.launch,1),f(c.spin),f(c.aoa,1),f(c.path,1),f(c.face,1),f(c.ftp,1),lr(c.offline),heelToe(c.ix)].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.appendChild(td)});tb.appendChild(tr)});
    d.querySelector(".notes").textContent=se.notes||"";const row=d.querySelector(".row");
    const o=document.createElement("button");o.className="btn";o.textContent="Open session";o.addEventListener("click",()=>{curId=se.id;club="all";animateNext=true;renderFilter();go("session")});row.appendChild(o);
    if(canWrite){const b=document.createElement("button");b.className="btn danger";b.textContent="Delete";b.addEventListener("click",async()=>{if(!b.dataset.arm){b.dataset.arm=1;b.textContent="Tap again to delete";setTimeout(()=>{b.dataset.arm="";b.textContent="Delete"},3000);return}await removeSession(se.id);toast("Session deleted")});row.appendChild(b)}
    h.appendChild(d)});
}

