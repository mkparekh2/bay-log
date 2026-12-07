/* =========================================================
   SIM ROUNDS: Trackman simulator rounds (club labels ignored)
   ========================================================= */
// Shots are grouped by situation (tee shot, approach distance, short game), never by the sim's club label.
let simSel=null,simDelArm=false;
const SIM_GROUPS=[
 {k:"tee",l:"Tee shots",d:"par 4s and 5s"},
 {k:"long",l:"Long approaches",d:"150+ yds"},
 {k:"mid",l:"Mid approaches",d:"100–150 yds"},
 {k:"wedge",l:"Wedge shots",d:"50–100 yds"},
 {k:"short",l:"Short game",d:"under 50 yds"}];
const SIM_CAT={OTT:"Off the tee",APP:"Approach",ARG:"Around the green",PUTT:"Putting"};
// Range clubs mapped to the same situations, for the range-vs-play comparison.
function rangeGroup(c){const k=kind(c);if(k==="driver"||k==="wood")return"tee";if(k==="hybrid")return"long";if(k==="iron"){const n=ironNum(c);return n<=7?"long":"mid"}if(k==="pw")return"mid";return"wedge"}
function simRounds_(){return simRounds.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.createdAt||0)-(b.createdAt||0))}
const simMissT=s=>Math.max(4,(s.carry||0)*0.05);
function simStats(shots){const f=k=>BayParse.vals(shots,k);const m=k=>{const v=f(k);return v.length?BayParse.mean(v):null};
  const withOff=shots.filter(s=>s.off!=null&&s.carry!=null);const L=withOff.filter(s=>s.off<-simMissT(s)).length,R=withOff.filter(s=>s.off>simMissT(s)).length;
  return {n:shots.length,ftt:m("ftt"),ftp:m("ftp"),path:m("path"),ix:m("ix"),nIx:f("ix").length,L:withOff.length?L/withOff.length:null,R:withOff.length?R/withOff.length:null,nOff:withOff.length,
    sg:shots.some(s=>s.sg!=null)?shots.reduce((a,s)=>a+(s.sg||0),0):null}}
function simRangeShots(r){const t=pd(r.date).getTime();const S=realSorted().filter(hasShots);
  let near=S.filter(s=>Math.abs(pd(s.date).getTime()-t)<=10*864e5);const label=near.length?`range sessions within 10 days (${near.map(s=>fmtShort(s.date)).join(", ")})`:"all range sessions";if(!near.length)near=S;
  const by={};near.forEach(s=>s.shots.forEach(x=>{const g=rangeGroup(x.club);(by[g]=by[g]||[]).push(x)}));return {by,label}}
const sgn=(v,d=1)=>{if(v==null)return"–";const x=+v.toFixed(d);return (x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(d)};
const lieTxt=v=>v?String(v).replace(/_/g," "):"?";
const simInfo=r=>{const full=r.shots.filter(s=>!s.putt);const H=r.holes||[];return {full,putts:r.shots.filter(s=>s.putt),measured:r.shots.some(s=>s.putt),auto:H.some(h=>h.auto)||r.shots.some(s=>s.res==="auto_putt"),gim:H.reduce((a,h)=>a+(h.gimme||0),0),pen:H.reduce((a,h)=>a+(h.pen||0),0),noSG:full.filter(s=>s.sg==null).length}};
const degTxt=v=>v==null?"–":Math.abs(v)<0.25?"square":`${Math.abs(v).toFixed(1)}° ${v<0?"closed":"open"}`;

function renderSim(){
  const all=simRounds_();const have=all.length>0;$("#simEmpty").hidden=have;$("#simBody").hidden=!have;if(!have)return;
  let r=all.find(x=>x.id===simSel);if(!r){r=all[all.length-1];simSel=r.id}
  const sel=$("#simSel");sel.textContent="";all.slice().reverse().forEach(x=>{const o=document.createElement("option");o.value=x.id;o.textContent=`${fmtShort(x.date)} · ${x.course} · ${x.score}`;sel.appendChild(o)});sel.value=r.id;
  const tp=r.score-r.par;$("#simTitle").textContent=r.course;
  const I=simInfo(r);
  $("#simSub").textContent=`${fmtDate(r.date)} · ${r.tee} tees · par ${r.par} · ${I.full.length} full shots${I.measured?` and ${I.putts.length} putts`:""} tracked.`+(I.auto?" Putting is auto-putt in the sim, so it's left out.":I.gim?` The sim conceded ${I.gim} short putts, which flatters the putting and short-game numbers.`:"")+(I.noSG?` ${I.noSG} shots into or out of scrub have no strokes gained from Trackman.`:"");
  $("#simSGHint").textContent="Trackman's strokes gained for every shot, by category."+(I.auto?" Putting isn't measured because the sim auto-putts.":I.gim?` Putting and around-the-green are flattered by ${I.gim} conceded putts.`:"")+(I.noSG?` ${I.noSG} shots with no strokes gained (scrub) aren't counted, so trouble shots are understated.`:"");
  $("#simCardHint").textContent=I.auto?"Scores include the sim's auto-putts. The SG row adds up each hole's full shots, without putting.":`Scores include ${I.gim} conceded putts${I.pen?` and ${I.pen} penalty stroke${I.pen===1?"":"s"} (red dot)`:""}. The SG row adds up each hole's shots that have strokes gained.`;
  simDelArm=false;$("#simDel").textContent="Remove this round";
  drawSimKpis(r,tp);drawSimSG(r);drawSimTee(r);drawSimCompare(r);drawSimCard(r);drawSimWorst(r);drawSimAll(r);drawSimHist(all,r);
}
function drawSimKpis(r,tp){const box=$("#simKpis");box.textContent="";
  const I=simInfo(r);const tee=r.shots.filter(s=>s.grp==="tee");const fw=tee.filter(s=>s.fin==="fairway").length;
  let gir=0;r.holes.forEach(h=>{const on=r.shots.filter(s=>s.h===h.h&&(s.fin==="green"||s.fin==="hole")).map(s=>s.sn);if(on.length&&h.par&&Math.min(...on)<=h.par-2)gir++});
  const big=tee.filter(s=>s.off!=null&&Math.abs(s.off)>=30).length;const sg=r.shots.reduce((a,s)=>a+(s.sg||0),0);
  box.appendChild(kpi("Score",r.score,"",(tp>=0?"+":"")+tp+" vs par"));
  box.appendChild(kpi("Strokes gained",sgn(sg,2),"",I.auto||!I.measured?"excludes putting":I.gim?`incl. putting · inflated by ${I.gim} gimmes`:"incl. putting"));
  box.appendChild(kpi("Fairways",`${fw}/${tee.length}`,"",tee.length?Math.round(fw/tee.length*100)+"%":""));
  box.appendChild(kpi("Greens in reg",`${gir}/${r.holes.length}`,"",""));
  if(I.measured)box.appendChild(kpi("Putts",r.holes.reduce((a,h)=>a+(h.putts||0)+(h.gimme||0),0),"",I.gim?`${I.gim} conceded`:""));
  box.appendChild(kpi("Big tee misses",big,"","30+ yds offline"));
  if(I.pen)box.appendChild(kpi("Penalty strokes",I.pen,"",""));}

function drawSimSG(r){const box=$("#simSG"),rd=$("#simSGRead");box.textContent="";rd.textContent="";
  const cats=["OTT","APP","ARG","PUTT"].map(c=>{const g=r.shots.filter(s=>s.cat===c);return {c,v:g.reduce((a,s)=>a+(s.sg||0),0),n:g.length}}).filter(x=>x.n);
  if(!cats.length){emptyBox(box,"This round has no strokes-gained data.");return}
  const W=Math.round(Math.max(300,Math.min(560,box.clientWidth||540))),rowH=46,pL=W<420?142:162,pR=50,pT=10,H=pT+cats.length*rowH+30;const s=svg(W,H,640);
  const mx=Math.max(1,...cats.map(x=>Math.abs(x.v)));const lim=Math.ceil(mx);const X=v=>pL+(v+lim)/(2*lim)*(W-pL-pR);
  [-lim,0,lim].forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:pT,y2:H-24,stroke:v===0?"var(--line2)":"var(--hair)"},s);el("text",{x:X(v),y:H-8,"text-anchor":"middle"},s,sgn(v,0).replace("+0","0"))});
  cats.forEach((x,i)=>{const y=pT+i*rowH+rowH/2;el("text",{x:pL-12,y:y+4,"text-anchor":"end",style:"fill:var(--ink);font-size:12px"},s,SIM_CAT[x.c]);
    const b=el("rect",{x:Math.min(X(0),X(x.v)),y:y-11,width:Math.max(2,Math.abs(X(x.v)-X(0))),height:22,rx:4,fill:x.v>=0?"var(--good)":"var(--bad)",opacity:.85},s);
    el("text",{x:x.v>=0?X(x.v)+8:X(x.v)-8,y:y+4,"text-anchor":x.v>=0?"start":"end",style:"fill:var(--ink);font-family:var(--mono);font-size:12px"},s,sgn(x.v,2));
    bindRead(b,rd,`${SIM_CAT[x.c]}: ${sgn(x.v,2)} strokes over ${x.n} shots (${sgn(x.v/x.n,2)} per shot)`)});
  box.appendChild(s);const worst=cats.slice().sort((a,b)=>a.v-b.v)[0];
  rd.textContent=(worst.v<0?`${SIM_CAT[worst.c]} cost the most strokes this round.`:`Every category gained strokes against the sim's baseline.`)+" Tap a bar for detail.";}

function drawSimTee(r){const box=$("#simTee"),rd=$("#simTeeRead");box.textContent="";rd.textContent="";
  const T=r.shots.filter(s=>s.grp==="tee"&&s.off!=null&&s.carry!=null);if(!T.length){emptyBox(box,"No tee shots on par 4s or 5s.");return}
  const W=Math.round(Math.max(320,Math.min(560,box.clientWidth||520))),H=W<440?300:330,pL=36,pR=12,pT=14,pB=34;const s=svg(W,H,620);
  const lim=Math.max(30,Math.ceil(Math.max(...T.map(x=>Math.abs(x.off)))/10)*10);const ymax=Math.ceil(Math.max(...T.map(x=>x.carry))/25)*25+10,ymin=Math.max(0,Math.floor(Math.min(...T.map(x=>x.carry))/25)*25-25);
  const X=v=>pL+(v+lim)/(2*lim)*(W-pL-pR),Y=v=>pT+(1-(v-ymin)/(ymax-ymin))*(H-pT-pB);
  el("rect",{x:X(-15),y:pT,width:X(15)-X(-15),height:H-pT-pB,fill:"var(--zone)",rx:6},s);
  niceTicks(ymin,ymax,4).forEach(v=>{if(v<ymin||v>ymax)return;el("line",{x1:pL,x2:W-pR,y1:Y(v),y2:Y(v),stroke:"var(--hair)"},s);el("text",{x:pL-6,y:Y(v)+4,"text-anchor":"end"},s,v)});
  el("line",{x1:X(0),x2:X(0),y1:pT,y2:H-pB,stroke:"var(--accent)","stroke-opacity":.6,"stroke-dasharray":"4 5"},s);
  [-lim,-lim/2,lim/2,lim].forEach(v=>el("text",{x:X(v),y:H-pB+16,"text-anchor":"middle"},s,Math.abs(v)+(v<0?" L":" R")));
  el("text",{x:X(0),y:H-pB+16,"text-anchor":"middle"},s,"0");
  const col={fairway:"var(--good)",rough:"var(--warn)",light_rough:"var(--warn)",heavy_rough:"var(--warn)",bunker:"var(--sand)",green:"var(--good)",hole:"var(--good)"};
  T.forEach(x=>{const c=el("circle",{cx:X(Math.max(-lim,Math.min(lim,x.off))),cy:Y(x.carry),r:6,fill:col[x.fin]||"var(--bad)",stroke:"var(--bg)","stroke-width":1.5},s);
    bindRead(c,rd,`Hole ${x.h} · ${Math.round(x.carry)} carry · ${Math.abs(x.off).toFixed(0)} yds ${x.off<0?"left":"right"} · ${x.cls||""} · finished in ${lieTxt(x.fin)} · face ${degTxt(x.ftt)} to target · SG ${sgn(x.sg,2)}`)});
  box.appendChild(s);const L=T.filter(x=>x.off<-15).length,R=T.filter(x=>x.off>15).length;
  rd.textContent=`Shaded band: within 15 yds of center. ${L} missed left and ${R} missed right by more than that. Sage: fairway, amber: rough, terracotta: scrub or out of bounds. Tap a dot.`;}

function drawSimCompare(r){const {by,label}=simRangeShots(r);const cards=$("#simCmpCards"),box=$("#simCmpChart"),rd=$("#simCmpRead"),tb=$("#simCmpTbl");
  [cards,box,tb].forEach(b=>b.textContent="");rd.textContent="";
  $("#simCmpSub").textContent=`This round's full swings against your ${label}, grouped by situation. Positive face numbers are open (start right), negative are closed (start left).`;
  const rows=SIM_GROUPS.map(g=>{const P=simStats(r.shots.filter(s=>s.grp===g.k));const Rg=g.k==="short"?null:simStats(by[g.k]||[]);return {g,P,R:Rg}});
  // insight cards
  const side=x=>x.L==null?null:x.L-x.R>=0.15?"left":x.R-x.L>=0.15?"right":"both";
  const items=[];rows.forEach(({g,P,R})=>{if(!R||P.n<3||R.n<3||P.ftt==null||R.ftt==null)return;const sp=side(P),sr=side(R);const dF=P.ftt-R.ftt;
    const pct=v=>Math.round(v*100)+"%";
    if(sp&&sr&&sp!=="both"&&sr!=="both"&&sp!==sr)items.push({sev:"bad",t:`${g.l}: the miss flips sides on the course`,ev:`Range: ${pct(R.L)} left, ${pct(R.R)} right · this round: ${pct(P.L)} left, ${pct(P.R)} right · face ${degTxt(R.ftt)} at the range vs ${degTxt(P.ftt)} in play`,why:"Range drills aimed at your range miss won't fix this. Practice these shots with a full routine and a new target every ball."});
    else if(Math.abs(dF)>=1.5)items.push({sev:"warn",t:`${g.l}: face ${dF>0?"more open":"more closed"} in play`,ev:`Face to target averaged ${degTxt(R.ftt)} at the range and ${degTxt(P.ftt)} this round (${P.n} shots)`,why:dF>0?"An open face in play usually means guarding against the left miss. Commit to the start line you practise.":"A more closed face in play often comes from trying to hit it harder. Keep range tempo."});
    else items.push({sev:"good",t:`${g.l}: your range pattern carried over`,ev:`Face to target ${degTxt(R.ftt)} at the range, ${degTxt(P.ftt)} this round`,why:"What you work on at the range for these shots should show up directly on the course."})});
  const order={bad:0,warn:1,good:2};items.sort((a,b)=>order[a.sev]-order[b.sev]).forEach(i=>{const c=document.createElement("div");c.className="card "+i.sev;c.innerHTML='<div class="h"><span class="chip"></span><b></b></div><div class="ev"></div><div class="w"></div>';
    const ch=c.querySelector(".chip");ch.classList.add(i.sev);ch.textContent={bad:"Gap",warn:"Shift",good:"Matches"}[i.sev];c.querySelector("b").textContent=i.t;c.querySelector(".ev").textContent=i.ev;c.querySelector(".w").textContent=i.why;cards.appendChild(c)});
  if(!items.length){const p=document.createElement("p");p.className="hint";p.textContent="Need at least 3 shots of a kind in both the round and your range sessions to compare.";cards.appendChild(p)}
  // dumbbell charts: range (hollow) vs play (filled)
  const grid=document.createElement("div");grid.className="simdb";box.appendChild(grid);
  [["ftt","Face to target","start line"],["ftp","Face to path","curve"]].forEach(([k,title,sub])=>{
    const R2=rows.filter(x=>x.P[k]!=null||(x.R&&x.R[k]!=null));const cw=box.clientWidth||700,cols=cw>=820?2:1;const W=Math.round(Math.max(300,Math.min(460,(cw-16*(cols-1))/cols-8))),rowH=34,pL=W<380?112:124,pR=14,pT=30,H=pT+R2.length*rowH+26;const s=svg(W,H,460);
    const vals=R2.flatMap(x=>[x.P[k],x.R&&x.R[k]]).filter(v=>v!=null);const lim=Math.max(4,Math.ceil(Math.max(...vals.map(Math.abs))));const X=v=>pL+(v+lim)/(2*lim)*(W-pL-pR);
    el("text",{x:pL,y:14,style:"fill:var(--ink);font-weight:600"},s,title);el("text",{x:W-pR,y:14,"text-anchor":"end"},s,sub);
    el("line",{x1:X(0),x2:X(0),y1:pT-6,y2:H-22,stroke:"var(--line2)"},s);
    el("text",{x:X(-lim),y:H-6,"text-anchor":"start"},s,"← closed");el("text",{x:X(lim),y:H-6,"text-anchor":"end"},s,"open →");
    R2.forEach((x,i)=>{const y=pT+i*rowH+rowH/2;el("text",{x:pL-10,y:y+4,"text-anchor":"end",style:"fill:var(--ink)"},s,x.g.l);
      el("line",{x1:pL,x2:W-pR,y1:y,y2:y,stroke:"var(--hair)"},s);const pv=x.P[k],rv=x.R&&x.R[k];
      if(pv!=null&&rv!=null)el("line",{x1:X(rv),x2:X(pv),y1:y,y2:y,stroke:"var(--accent)","stroke-opacity":.5,"stroke-width":3},s);
      if(rv!=null){const c=el("circle",{cx:X(rv),cy:y,r:6,fill:"var(--bg2)",stroke:"var(--muted)","stroke-width":2},s);bindRead(c,rd,`${x.g.l} · range: ${title.toLowerCase()} ${degTxt(rv)} over ${x.R.n} shots`)}
      if(pv!=null){const c=el("circle",{cx:X(pv),cy:y,r:6,fill:"var(--accent)",stroke:"var(--bg)","stroke-width":1.5},s);bindRead(c,rd,`${x.g.l} · this round: ${title.toLowerCase()} ${degTxt(pv)} over ${x.P.n} shots`)}});
    grid.appendChild(s)});
  rd.textContent="Hollow: range. Gold: this round. Short game has no range equivalent. Tap a dot.";
  // table
  const t=document.createElement("table");t.innerHTML='<thead><tr><th style="text-align:left">Situation</th><th>Shots<br>range · play</th><th>Face to target<br>range · play</th><th>Face to path<br>range · play</th><th>Misses L / R<br>range</th><th>Misses L / R<br>play</th><th>SG<br>play</th></tr></thead>';
  const body=document.createElement("tbody");const f1=v=>v==null?"–":sgn(v,1)+"°";const lr=x=>x&&x.L!=null&&x.nOff?`${Math.round(x.L*100)}% / ${Math.round(x.R*100)}%`:"–";
  rows.forEach(({g,P,R})=>{if(!P.n&&!(R&&R.n))return;const tr=document.createElement("tr");
    [`${g.l}`,`${R?R.n:"–"} · ${P.n}`,`${f1(R&&R.ftt)} · ${f1(P.ftt)}`,`${f1(R&&R.ftp)} · ${f1(P.ftp)}`,lr(R),lr(P),sgn(P.sg,2)].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===0){td.style.textAlign="left";const sm=document.createElement("div");sm.className="sd";sm.textContent=g.d;td.appendChild(sm)}if(i===6&&P.sg!=null)td.style.color=P.sg>=0?"var(--good)":"var(--bad)";tr.appendChild(td)});body.appendChild(tr)});
  t.appendChild(body);tb.appendChild(t);
  const n=document.createElement("p");n.className="hint";n.style.marginTop="8px";n.textContent="A miss is a shot finishing more than 5% of its carry (at least 4 yds) off line. Range shots are grouped by club: driver and woods = tee, 7-iron and longer = long, 8-iron to PW = mid, gap to lob wedge = wedge.";tb.appendChild(n);}

function drawSimCard(r){const box=$("#simCard");box.textContent="";const t=document.createElement("table");t.className="sct";
  const sgH={};r.shots.forEach(s=>{sgH[s.h]=(sgH[s.h]||0)+(s.sg||0)});
  const rowsDef=["Hole","Par","Score","SG"];const trs=rowsDef.map(l=>{const tr=document.createElement("tr");const th=document.createElement("th");th.textContent=l;tr.appendChild(th);return tr});
  const H=r.holes;const halves=H.length>9?[[0,9],[9,H.length]]:[[0,H.length]];
  halves.forEach(([a,b],hi)=>{for(let i=a;i<b;i++){const h=H[i];const tp=h.score-h.par;
      trs[0].appendChild(Object.assign(document.createElement("td"),{textContent:h.h}));trs[1].appendChild(Object.assign(document.createElement("td"),{textContent:h.par}));
      const td=document.createElement("td");const sp=document.createElement("span");sp.className="scv "+(tp<=-2?"eg":tp===-1?"bi":tp===0?"pa":tp===1?"bo":tp===2?"db":"tr");sp.textContent=h.score;td.appendChild(sp);if(h.pen){const p=document.createElement("i");p.className="pen";p.title=h.pen+" penalty stroke"+(h.pen>1?"s":"");td.appendChild(p)}trs[2].appendChild(td);
      const g=sgH[h.h];const tg=document.createElement("td");tg.textContent=g==null?"":sgn(g,1);tg.style.fontFamily="var(--mono)";tg.style.fontSize="11.5px";tg.style.color=g==null?"":g>=0.25?"var(--good)":g<=-0.25?"var(--bad)":"var(--muted)";trs[3].appendChild(tg)}
    const seg=H.slice(a,b);const tot=[halves.length>1?(hi?"IN":"OUT"):"TOT",seg.reduce((x,h)=>x+h.par,0),seg.reduce((x,h)=>x+h.score,0),sgn(seg.reduce((x,h)=>x+(sgH[h.h]||0),0),1)];
    tot.forEach((v,ri)=>{const td=document.createElement("td");td.className="tot";td.textContent=v;trs[ri].appendChild(td)})});
  trs.forEach(tr=>t.appendChild(tr));box.appendChild(t);}

const simShotTxt=s=>`${lieTxt(s.lie)} ${s.start!=null?Math.round(s.start):"?"} → ${lieTxt(s.fin)} ${s.pin!=null?(s.pin<2&&s.pin>0?s.pin.toFixed(1):Math.round(s.pin)):"?"}`;
function drawSimWorst(r){const box=$("#simWorst");box.textContent="";
  r.shots.filter(s=>s.sg!=null&&s.sg<0).sort((a,b)=>a.sg-b.sg).slice(0,5).forEach(s=>{const c=document.createElement("div");c.className="card "+(s.sg<=-0.6?"bad":"warn");
    c.innerHTML='<div class="h"><span class="chip"></span><b></b></div><div class="ev"></div>';const ch=c.querySelector(".chip");ch.classList.add(s.sg<=-0.6?"bad":"warn");ch.textContent=sgn(s.sg,2);
    c.querySelector("b").textContent=`Hole ${s.h} (par ${s.par}), shot ${s.sn}: ${s.putt?"putt":s.cls||"shot"}`;
    if(s.putt){c.querySelector(".ev").textContent=`${simShotTxt(s)} yds to pin`;box.appendChild(c);return}
    c.querySelector(".ev").textContent=`${simShotTxt(s)} yds to pin · ${s.carry!=null?Math.round(s.carry)+" carry · ":""}${s.off!=null?Math.abs(s.off).toFixed(0)+" yds "+(s.off<0?"left":"right")+" · ":""}face ${degTxt(s.ftt)} to target, ${degTxt(s.ftp)} to path`;box.appendChild(c)});}

function drawSimAll(r){const box=$("#simAll");box.textContent="";$("#simAllN").textContent=`(${r.shots.length})`;const t=document.createElement("table");
  t.innerHTML='<thead><tr><th>Hole</th><th>Shot</th><th style="text-align:left">From → to (yds to pin)</th><th style="text-align:left">Shape</th><th>Carry</th><th>Offline</th><th>Face</th><th>Path</th><th>SG</th></tr></thead>';
  const b=document.createElement("tbody");const f1=v=>v==null?"–":sgn(v,1);
  r.shots.forEach(s=>{const tr=document.createElement("tr");[s.h,s.sn,simShotTxt(s),s.putt?"Putt":s.cls||"",s.carry!=null?Math.round(s.carry):"–",s.off!=null?Math.abs(s.off).toFixed(0)+(s.off<0?" L":" R"):"–",f1(s.ftt),f1(s.path),sgn(s.sg,2)].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===2||i===3)td.style.textAlign="left";if(i===8&&s.sg!=null)td.style.color=s.sg>=0?"var(--good)":"var(--bad)";tr.appendChild(td)});b.appendChild(tr)});
  t.appendChild(b);box.appendChild(t);}

function drawSimHist(all,cur){const box=$("#simHist");box.textContent="";const t=document.createElement("table");
  t.innerHTML='<thead><tr><th style="text-align:left">Date</th><th style="text-align:left">Course</th><th>Score</th><th>Off the tee</th><th>Approach</th><th>Around green</th><th>Putting</th><th>Total SG</th></tr></thead>';const b=document.createElement("tbody");
  all.slice().reverse().forEach(r=>{const c=k=>r.shots.filter(s=>s.cat===k).reduce((a,s)=>a+(s.sg||0),0);const tp=r.score-r.par;const tr=document.createElement("tr");tr.tabIndex=0;tr.style.cursor="pointer";if(r.id===cur.id)tr.style.background="var(--accent-soft)";
    const pm=r.shots.some(s=>s.putt);const cells=[fmtShort(r.date),`${r.course} · ${r.tee}`,`${r.score} (${tp>=0?"+":""}${tp})`,sgn(c("OTT"),2),sgn(c("APP"),2),sgn(c("ARG"),2),pm?sgn(c("PUTT"),2):"–",sgn(c("OTT")+c("APP")+c("ARG")+(pm?c("PUTT"):0),2)];
    cells.forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i<2)td.style.textAlign="left";if(i>=3){const n=parseFloat(String(v).replace("−","-"));td.style.color=n>0?"var(--good)":n<0?"var(--bad)":""}tr.appendChild(td)});
    const open=()=>{simSel=r.id;renderSim();window.scrollTo({top:0,behavior:"smooth"})};tr.addEventListener("click",open);tr.addEventListener("keydown",e=>{if(e.key==="Enter")open()});b.appendChild(tr)});
  t.appendChild(b);box.appendChild(t);}

$("#simSel").addEventListener("change",e=>{simSel=e.target.value;renderSim()});
$("#simDel").addEventListener("click",async()=>{if(!simSel)return;if(!simDelArm){simDelArm=true;$("#simDel").textContent="Tap again to remove";return}
  try{await removeSimRound(simSel);simSel=null;toast("Round removed")}catch(e){toast("Couldn't remove: "+(e&&e.message||"try again"))}});
