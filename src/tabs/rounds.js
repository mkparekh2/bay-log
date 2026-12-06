/* =========================================================
   ROUNDS (TheGrint)
   ========================================================= */
let roundsDoc=null,rScope="full",rSel=null;
function allRounds(){return (roundsDoc&&roundsDoc.rounds||[]).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(+a.id)-(+b.id))}
const rIsFull=r=>!r.nine&&!r.shortCourse&&r.holes>=18;
const rDet=r=>Array.isArray(r.sc);
function rPool(){return allRounds().filter(r=>rScope==="all"||rIsFull(r))}
function whsIndex(list){const d=list.slice(-20).map(r=>r.diff).filter(v=>v!=null);if(d.length<3)return null;
  const n=d.length>=20?8:d.length>=19?7:d.length>=17?6:d.length>=15?5:d.length>=12?4:d.length>=9?3:d.length>=6?2:1;
  return mean(d.slice().sort((a,b)=>a-b).slice(0,n))}
function rStats(r){if(!rDet(r))return null;const o={n:0,fh:0,fn:0,L:0,R:0,M:0,gir:0,gn:0,p:0,pn:0,p3:0,pen:0,dbl:0,pob:0,toPar:{3:[],4:[],5:[]},cats:{}};
  for(let i=0;i<18;i++){const s=r.sc[i];if(!s)continue;const par=r.par[i];const tp=s-par;o.n++;(o.toPar[par]||(o.toPar[par]=[])).push(tp);
    const c=tp<=-2?"Eagle":tp===-1?"Birdie":tp===0?"Par":tp===1?"Bogey":tp===2?"Double":"Triple+";o.cats[c]=(o.cats[c]||0)+1;
    if(tp>=2)o.dbl++;if(tp<=0)o.pob++;
    if(par>3&&r.te&&r.te[i]!=="-"){o.fn++;const t=r.te[i];if(t==="H")o.fh++;else if(t==="L")o.L++;else if(t==="R")o.R++;else o.M++}
    const pt=r.pt?r.pt[i]:null;if(pt!=null){o.pn++;o.p+=pt;if(pt>=3)o.p3++;o.gn++;if(s-pt<=par-2)o.gir++}
    if(r.pe&&r.pe[i])o.pen++}
  return o}
function rAgg(list){const a={rounds:0,n:0,fh:0,fn:0,L:0,R:0,M:0,gir:0,gn:0,p:0,pn:0,p3:0,pen:0,dbl:0,pob:0,toPar:{3:[],4:[],5:[]},cats:{}};
  list.forEach(r=>{const s=rStats(r);if(!s)return;a.rounds++;["n","fh","fn","L","R","M","gir","gn","p","pn","p3","pen","dbl","pob"].forEach(k=>a[k]+=s[k]);[3,4,5].forEach(p=>a.toPar[p].push(...(s.toPar[p]||[])));Object.entries(s.cats).forEach(([k,v])=>a.cats[k]=(a.cats[k]||0)+v)});
  const per=(x,den)=>den?x/den*18:null;
  a.firPct=a.fn?a.fh/a.fn:null;a.girPer=per(a.gir,a.gn);a.puttsPer=per(a.p,a.pn);a.p3Per=per(a.p3,a.pn);a.penPer=per(a.pen,a.n);a.dblPer=per(a.dbl,a.n);a.rightPct=a.fn?a.R/a.fn:null;a.leftPct=a.fn?a.L/a.fn:null;a.otherPct=a.fn?a.M/a.fn:null;
  return a}
const R_METRICS=[
 {k:"dblPer",l:"Doubles or worse",u:"per round",d:1,better:"down"},
 {k:"girPer",l:"Greens in regulation",u:"per round",d:1,better:"up"},
 {k:"p3Per",l:"3-putts",u:"per round",d:1,better:"down"},
 {k:"puttsPer",l:"Putts",u:"per round",d:1,better:"down"},
 {k:"firPct",l:"Fairways hit",u:"",d:0,better:"up",pct:true},
 {k:"rightPct",l:"Tee shots missed right",u:"",d:0,better:"down",pct:true},
 {k:"penPer",l:"Holes with a penalty",u:"per round",d:1,better:"down"}];
const rFmt=(m,v)=>v==null?"–":m.pct?Math.round(v*100)+"%":v.toFixed(m.d);
function rLeaks(){
  const det=allRounds().filter(r=>rIsFull(r)&&rDet(r)&&r.diff!=null);if(det.length<8)return null;
  const s=det.slice().sort((a,b)=>a.diff-b.diff);const q=Math.max(2,Math.floor(s.length/4));
  const best=rAgg(s.slice(0,q)),worst=rAgg(s.slice(-q)),all=rAgg(det);
  const gaps=R_METRICS.map(m=>{const b=best[m.k],w=worst[m.k],a=all[m.k];if(b==null||w==null||!a)return null;const rel=Math.abs(w-b)/Math.abs(a);return {m,b,w,a,rel}}).filter(Boolean).sort((x,y)=>y.rel-x.rel);
  return {best,worst,all,gaps,q,n:det.length,bestDiff:mean(s.slice(0,q).map(r=>r.diff)),worstDiff:mean(s.slice(-q).map(r=>r.diff))}}
function bayDriverRead(){const S=realSorted().filter(hasShots);for(let i=S.length-1;i>=0;i--){const d=S[i].shots.filter(x=>x.club==="Driver"&&x.off!=null);if(d.length>=3){const st=clubStats("Driver",S[i].shots);return {date:S[i].date,ip:st.ipPct,off:mean(vals(d,"off")),ix:mean(vals(d,"ix")),n:d.length}}}return null}
function roundsPracticeCards(){const L=rLeaks();if(!L)return[];const out=[];const top=L.gaps.slice(0,2);
  top.forEach(g=>{const map={dblPer:["Avoid big numbers","Pick the safe target on trouble holes and take one less risk after a bad shot."],girPer:["Hit more greens","Approach play: strike quality with irons (Strike tab) and full-swing wedge distances."],p3Per:["Lag putting","Practice 30–50 ft lag putts to a 3-ft circle; 3-putts drop fastest from distance control."],puttsPer:["Putting","Start-line and lag drills on the practice green."],firPct:["Fairways","Tee-shot start line; work the driver strike and face drills."],rightPct:["Right miss off the tee","The bay showed heel strikes curving the driver right; keep centering the strike."],penPer:["Penalties","Club down on tight holes; the 80% carry on the Course tab is the number to clear trouble."]}[g.m.k]||[g.m.l,""];
    out.push({sev:"warn",t:`On the course: ${map[0].toLowerCase()}`,ev:`${g.m.l}: ${rFmt(g.m,L.best[g.m.k])} in your best rounds vs ${rFmt(g.m,L.worst[g.m.k])} in your worst`,why:map[1]})});
  return out}

function renderRounds(){
  const have=!!(roundsDoc&&roundsDoc.rounds&&roundsDoc.rounds.length);$("#rEmpty").hidden=have;$("#rBody").hidden=!have;
  $("#rEmptyMsg").textContent=canWrite?"Ask Claude to sync your TheGrint rounds.":"Rounds show up here once they're synced from TheGrint.";
  if(!have)return;
  document.querySelectorAll("#rScope button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===rScope));
  const all=allRounds(),pool=rPool();
  $("#rSub").textContent=`${all.length} rounds from TheGrint, ${fmtDate(all[0].date)} to ${fmtDate(all[all.length-1].date)}${roundsDoc.synced?` · synced ${fmtDate(roundsDoc.synced)}`:""}. Only your own scorecards are included.`;
  // KPIs
  const kp=$("#rKpis");kp.textContent="";const full=all.filter(rIsFull);const idxNow=whsIndex(all),idxThen=whsIndex(all.slice(0,-5));
  const t=kpi("Handicap index",idxNow!=null?idxNow.toFixed(1):"–","",idxThen!=null?"":"");const dd=t.querySelector(".d");if(idxNow!=null&&idxThen!=null){const g=idxNow-idxThen;const sp=document.createElement("span");sp.className="dl "+(Math.abs(g)<0.2?"flat":g<0?"good":"bad");sp.textContent=(Math.abs(g)<0.2?"= ":g<0?"▼ ":"▲ ")+Math.abs(g).toFixed(1)+" over last 5 rounds";dd.appendChild(sp)}
  if(roundsDoc.handicapIndex){const x=document.createElement("div");x.textContent=`TheGrint shows ${roundsDoc.handicapIndex}`;dd.appendChild(x)}kp.appendChild(t);
  const l10=full.slice(-10),p10=full.slice(-20,-10);const avg=a=>a.length?mean(a.map(r=>r.score)):null;
  const t2=kpi("Avg score, last 10",avg(l10)!=null?avg(l10).toFixed(1):"–","","");if(avg(p10)!=null){const g=avg(l10)-avg(p10);const sp=document.createElement("span");sp.className="dl "+(Math.abs(g)<0.5?"flat":g<0?"good":"bad");sp.textContent=(g<0?"▼ ":"▲ ")+Math.abs(g).toFixed(1)+" vs the 10 before";t2.querySelector(".d").appendChild(sp)}kp.appendChild(t2);
  const best=full.slice().sort((a,b)=>a.score-b.score)[0];kp.appendChild(kpi("Best 18",best?best.score:"–","",best?`${best.course.split("|")[0].trim()} · ${fmtShort(best.date)}`:""));
  const ag=rAgg(pool.filter(rDet));kp.appendChild(kpi("Score mix",ag.n?Math.round((ag.cats.Bogey||0)/ag.n*100+((ag.cats.Par||0)+(ag.cats.Birdie||0)+(ag.cats.Eagle||0))/ag.n*100):"–",ag.n?"%":"","holes at bogey or better"));
  drawRTrend(all);drawRStats(pool);drawRLeaks();drawRTee(pool);drawRPar(pool);drawRTable(pool);drawRCard();
}
document.querySelectorAll("#rScope button").forEach(b=>b.addEventListener("click",()=>{rScope=b.dataset.v;renderRounds()}));

function drawRTrend(all){
  const box=$("#rTrend");box.textContent="";const rd=$("#rTrendRead");rd.textContent="";const pts=all.filter(r=>r.diff!=null);if(!pts.length)return;
  const W=Math.round(Math.max(340,Math.min(980,box.clientWidth||980))),H=W<600?250:300,pL=W<600?34:44,pR=W<600?10:16,pT=14,pB=34;const mStep=W<600?6:3;const idx=pts.map((r,i)=>whsIndex(pts.slice(0,i+1)));
  const ys=pts.map(r=>r.diff).concat(idx.filter(v=>v!=null));const yt=niceTicks(Math.min(...ys)-2,Math.max(...ys)+2,5);
  const X=i=>pL+8+i*(W-pL-pR-16)/Math.max(1,pts.length-1),Y=v=>pT+(v-yt[0])/(yt[yt.length-1]-yt[0])*(H-pT-pB);const s=svg(W,H,1200);
  yt.forEach(v=>{el("line",{x1:pL,x2:W-pR,y1:Y(v),y2:Y(v),stroke:"var(--line)"},s);el("text",{x:pL-6,y:Y(v)+4,"text-anchor":"end"},s,v)});
  el("text",{x:pL,y:H-4},s,"Lower is better ↑");
  let lastM="",lastX=-99;pts.forEach((r,i)=>{const m=r.date.slice(0,7);if(m!==lastM&&X(i)-lastX>54&&(i===0||+r.date.slice(5,7)%mStep===1||r.date.slice(5,7)==="01")){lastX=X(i);el("text",{x:X(i),y:H-pB+16,"text-anchor":"middle"},s,pd(r.date).toLocaleDateString(undefined,{month:"short",year:"2-digit"}))}lastM=m});
  const line=idx.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean);if(line.length>1)el("path",{d:"M"+line.map(p=>p.join(" ")).join("L"),fill:"none",stroke:"var(--accent)","stroke-width":2.5,"stroke-linejoin":"round"},s);
  pts.forEach((r,i)=>{const full=rIsFull(r);const c=el("circle",{cx:X(i),cy:Y(r.diff),r:full?4.5:3.5,fill:full?"var(--k3)":"none",stroke:"var(--k3)","stroke-width":1.5,"fill-opacity":.85},s);
    const t=`${fmtDate(r.date)} · ${r.course}${r.nine?" (9)":""} · ${r.score} · differential ${r.diff}`;bindRead(c,rd,t);c.addEventListener("click",()=>{if(rDet(r)){rSel=r.id;drawRCard();$("#rCardPanel").scrollIntoView({behavior:"smooth",block:"start"})}})});
  const last=line[line.length-1];if(last){el("circle",{cx:last[0],cy:last[1],r:6,fill:"var(--accent)"},s);el("text",{x:last[0]-8,y:last[1]-10,"text-anchor":"end",style:"fill:var(--ink);font-weight:500"},s,"index "+idx[idx.length-1].toFixed(1))}
  box.appendChild(s);rd.textContent="Dots are each round's score differential (hollow: 9-hole or par-3 course). The gold line is your handicap index after each round. Tap a dot.";
}
function drawRStats(pool){
  const box=$("#rStats");box.textContent="";const det=pool.filter(r=>rDet(r)&&rIsFull(r));if(det.length<3){box.innerHTML='<div class="empty">Need a few full rounds with stats.</div>';return}
  const W=260,H=90;const roll=(k)=>det.map((r,i)=>{const a=rAgg(det.slice(Math.max(0,i-4),i+1));return a[k]});
  R_METRICS.filter(m=>["girPer","firPct","puttsPer","dblPer"].includes(m.k)).forEach(m=>{const v=roll(m.k);const card=document.createElement("div");card.className="spark";
    const first=v.find(x=>x!=null),last=v[v.length-1];const g=m.better==="up"?last-first:first-last;const good=Math.abs(g)<(m.pct?0.02:0.3)?"flat":g>0?"good":"bad";
    card.innerHTML='<div class="l"></div><div class="v"></div><div class="dl"></div>';card.querySelector(".l").textContent=m.l+(m.u?` (${m.u})`:"");card.querySelector(".v").textContent=rFmt(m,last);
    const dl=card.querySelector(".dl");dl.classList.add(good);dl.textContent=(good==="flat"?"= ":good==="good"?"▲ ":"▼ ")+"from "+rFmt(m,first)+" (5-round avg)";
    const s=svg(W,H,W);const ys=v.filter(x=>x!=null);const lo=Math.min(...ys),hi=Math.max(...ys);const X=i=>4+i*(W-8)/Math.max(1,v.length-1),Y=y=>H-6-(y-lo)/((hi-lo)||1)*(H-14);
    const d=v.map((y,i)=>y==null?null:[X(i),Y(y)]).filter(Boolean);el("path",{d:"M"+d.map(p=>p.join(" ")).join("L")+`L${d[d.length-1][0]} ${H}L${d[0][0]} ${H}Z`,fill:"var(--k3)",opacity:.1},s);el("path",{d:"M"+d.map(p=>p.join(" ")).join("L"),fill:"none",stroke:"var(--k3)","stroke-width":2},s);el("circle",{cx:d[d.length-1][0],cy:d[d.length-1][1],r:4,fill:"var(--k3)"},s);
    card.appendChild(s);box.appendChild(card)});
}
function drawRLeaks(){
  const box=$("#rLeaks");box.textContent="";const L=rLeaks();const call=$("#rLeakCall");call.textContent="";
  if(!L){box.innerHTML='<div class="empty">Need at least 8 full rounds with hole-by-hole stats.</div>';return}
  $("#rLeakSub").textContent=`Your best ${L.q} rounds (avg differential ${L.bestDiff.toFixed(1)}) against your worst ${L.q} (avg ${L.worstDiff.toFixed(1)}), from ${L.n} full rounds with hole-by-hole stats. Sorted by how much each stat separates them.`;
  const t=document.createElement("table");t.innerHTML="<thead><tr><th>Stat</th><th>Best rounds</th><th>Typical</th><th>Worst rounds</th><th style='min-width:160px'></th></tr></thead>";const tb=document.createElement("tbody");
  const maxRel=Math.max(...L.gaps.map(g=>g.rel));
  L.gaps.forEach(g=>{const tr=document.createElement("tr");const td0=document.createElement("td");td0.textContent=g.m.l+(g.m.u?` (${g.m.u})`:"");tr.appendChild(td0);
    [g.b,g.a,g.w].forEach((v,i)=>{const td=document.createElement("td");td.textContent=rFmt(g.m,v);if(i===0)td.style.color="var(--good)";if(i===2)td.style.color="var(--bad)";tr.appendChild(td)});
    const tdb=document.createElement("td");const bar=document.createElement("div");bar.className="sepbar";const i=document.createElement("i");i.style.width=Math.round(g.rel/maxRel*100)+"%";bar.appendChild(i);tdb.appendChild(bar);tr.appendChild(tdb);tb.appendChild(tr)});
  t.appendChild(tb);box.appendChild(t);
  const top=L.gaps[0];const cards=[{sev:"warn",t:`Biggest separator: ${top.m.l.toLowerCase()}`,ev:`${rFmt(top.m,top.b)} in your best rounds, ${rFmt(top.m,top.w)} in your worst`,why:{dblPer:"Your good and bad rounds aren't separated by how often you make par, but by how often a hole gets away. Turning a third of those doubles into bogeys is worth 2–3 strokes a round.",girPer:"Your best rounds come from hitting more greens. Approach play is the lever.",p3Per:"3-putts swing your rounds. Lag putting is the quickest fix.",firPct:"Fairways separate your rounds most. Tee shot accuracy is the lever.",rightPct:"Your bad rounds come with more right misses off the tee.",penPer:"Penalties separate your rounds most.",puttsPer:"Putting separates your rounds most."}[top.m.k]||""}];
  const second=L.gaps[1];if(second)cards.push({sev:"info",t:`Next: ${second.m.l.toLowerCase()}`,ev:`${rFmt(second.m,second.b)} best vs ${rFmt(second.m,second.w)} worst`});
  const small=L.gaps.filter(g=>g.rel<0.15).map(g=>g.m.l.toLowerCase());if(small.length)cards.push({sev:"good",t:`Not what's costing you: ${small.join(", ")}`,ev:"These barely change between your good and bad rounds."});
  renderCards(call,cards);
}
function drawRTee(pool){
  const box=$("#rTee");box.textContent="";const a=rAgg(pool.filter(rDet));const note=$("#rTeeNote");note.textContent="";
  if(!a.fn){box.innerHTML='<div class="empty">No tee-shot data.</div>';return}
  const seg=[["Left",a.L,"var(--k5)"],["Fairway",a.fh,"var(--good)"],["Right",a.R,"var(--k8)"],["Other miss",a.M,"var(--faint)"]];
  const bar=document.createElement("div");bar.className="mixbar";seg.forEach(([l,v,c])=>{if(!v)return;const s=document.createElement("div");s.style.flex=v;s.style.background=c;s.title=`${l}: ${v}`;s.textContent=Math.round(v/a.fn*100)>=6?Math.round(v/a.fn*100)+"%":"";bar.appendChild(s)});box.appendChild(bar);
  const lg=document.createElement("div");lg.className="legend";seg.forEach(([l,v,c])=>{const sp=document.createElement("span");sp.innerHTML="<i></i>";sp.firstChild.style.background=c;sp.firstChild.style.borderRadius="3px";sp.appendChild(document.createTextNode(`${l} ${Math.round(v/a.fn*100)}% (${v})`));lg.appendChild(sp)});box.appendChild(lg);
  const recent=rAgg(pool.filter(r=>rDet(r)&&rIsFull(r)).slice(-10));const bay=bayDriverRead();const cards=[];
  const ratio=a.L?a.R/a.L:null;
  cards.push({sev:a.R>a.L*1.4?"warn":"info",t:a.R>a.L*1.4?`Your tee miss is right, ${ratio.toFixed(1)} to 1`:a.L>a.R*1.4?"Your tee miss is left":"No strong left/right tee miss",ev:`${a.fn} tee shots on par 4s and 5s · last 10 rounds: ${recent.fn?Math.round(recent.fh/recent.fn*100):"–"}% fairways, ${recent.fn?Math.round(recent.R/recent.fn*100):"–"}% right, ${recent.fn?Math.round(recent.L/recent.fn*100):"–"}% left`});
  if(bay)cards.push({sev:"info",t:"In the bay",ev:`${fmtShort(bay.date)} driver: ${bay.ip!=null?Math.round(bay.ip*100)+"% virtual fairways":"–"}, average miss ${lr(bay.off)} yds, strike ${heelToe(bay.ix)}`,why:a.R>a.L*1.4?(bay.off<0?"The bay miss has moved left since you centered the strike. If course right misses drop over the next few rounds, the heel-strike fix is carrying over.":"The bay and the course agree: the ball is going right. Heel strikes add fade spin, so the strike fix is the place to start."):""});
  renderCards(note,cards);
}
function drawRPar(pool){
  const box=$("#rPar");box.textContent="";const a=rAgg(pool.filter(rDet));if(!a.n){box.innerHTML='<div class="empty">No hole data.</div>';return}
  const W=440,H=170,pL=60,pR=110;const rows=[3,4,5].filter(p=>a.toPar[p].length);const max=Math.max(1.5,...rows.map(p=>mean(a.toPar[p])))*1.1;const s=svg(W,rows.length*42+20,520);
  rows.forEach((p,i)=>{const v=mean(a.toPar[p]);const y=10+i*42;el("text",{x:pL-10,y:y+20,"text-anchor":"end",style:"fill:var(--ink);font-weight:500"},s,`Par ${p}s`);
    el("rect",{x:pL,y:y+6,width:(W-pL-pR),height:22,rx:5,fill:"var(--bg2)"},s);el("rect",{x:pL,y:y+6,width:Math.max(2,v/max*(W-pL-pR)),height:22,rx:5,fill:v>=1.35?"var(--bad)":v>=1.15?"var(--warn)":"var(--turf-lit)"},s);
    el("text",{x:pL+v/max*(W-pL-pR)+8,y:y+21,style:"fill:var(--ink)"},s,`+${v.toFixed(2)}`);el("text",{x:W-4,y:y+21,"text-anchor":"end"},s,`${a.toPar[p].length} holes`)});
  box.appendChild(s);
  const mix=$("#rMix");mix.textContent="";const order=[["Eagle","var(--accent)"],["Birdie","var(--good)"],["Par","var(--turf)"],["Bogey","var(--info)"],["Double","var(--warn)"],["Triple+","var(--bad)"]];
  const bar=document.createElement("div");bar.className="mixbar";order.forEach(([k,c])=>{const v=a.cats[k]||0;if(!v)return;const d=document.createElement("div");d.style.flex=v;d.style.background=c;if(k==="Par")d.style.color="var(--ink)";d.textContent=v/a.n>=0.06?Math.round(v/a.n*100)+"%":"";d.title=`${k}: ${v}`;bar.appendChild(d)});mix.appendChild(bar);
  const lg=document.createElement("div");lg.className="legend";order.forEach(([k,c])=>{const v=a.cats[k]||0;if(!v)return;const sp=document.createElement("span");sp.innerHTML="<i></i>";sp.firstChild.style.background=c;sp.firstChild.style.borderRadius="3px";sp.appendChild(document.createTextNode(`${k} ${Math.round(v/a.n*100)}%`));lg.appendChild(sp)});mix.appendChild(lg);
}
function drawRTable(pool){
  const box=$("#rTable");box.textContent="";const t=document.createElement("table");t.innerHTML="<thead><tr><th>Date</th><th>Course</th><th>Tee</th><th>Score</th><th>Diff</th><th>Putts</th><th>Fairways</th><th>Greens</th><th></th></tr></thead>";
  const tb=document.createElement("tbody");pool.slice().reverse().forEach(r=>{const tr=document.createElement("tr");if(rDet(r)){tr.style.cursor="pointer";tr.tabIndex=0;const open=()=>{rSel=r.id;drawRCard();$("#rCardPanel").scrollIntoView({behavior:"smooth",block:"start"})};tr.addEventListener("click",open);tr.addEventListener("keydown",e=>{if(e.key==="Enter")open()})}
    if(r.id===rSel)tr.style.background="var(--surface2)";
    [fmtShort(r.date)+" "+r.date.slice(2,4),(r.course.split("|")[0].trim())+(r.nine?" (9)":""),r.tee,r.score,r.diff!=null?r.diff.toFixed(1):"–",r.putts??"–",r.firPct!=null?r.firPct+"%":"–",r.girPct!=null?r.girPct+"%":"–",rDet(r)?"Scorecard ›":""].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===1){td.style.textAlign="left";td.style.maxWidth="240px";td.style.overflow="hidden";td.style.textOverflow="ellipsis"}if(i===8)td.style.color="var(--accent)";tr.appendChild(td)});tb.appendChild(tr)});
  t.appendChild(tb);box.appendChild(t);
}
function drawRCard(){
  const all=allRounds();const det=all.filter(rDet);if(!det.length){$("#rCardPanel").hidden=true;return}$("#rCardPanel").hidden=false;
  let r=det.find(x=>x.id===rSel);if(!r){r=det[det.length-1];rSel=r.id}
  $("#rCardTitle").textContent=`${r.course.split("|")[0].trim()} · ${fmtDate(r.date)}`;
  const s=rStats(r);$("#rCardSub").textContent=`${r.tee} tees (${r.rating}/${r.slope}) · ${r.score} (${r.score-r.par.reduce((a,b,i)=>a+(r.sc[i]?b:0),0)>=0?"+":""}${r.score-r.par.reduce((a,b,i)=>a+(r.sc[i]?b:0),0)}) · differential ${r.diff} · ${s.p} putts · ${s.fn?Math.round(s.fh/s.fn*100):"–"}% fairways · ${s.gn?s.gir:"–"} greens`;
  const box=$("#rCard");box.textContent="";const t=document.createElement("table");t.className="sct";
  const halves=[[0,9],[9,18]];const head=document.createElement("tr");const rowsDef=[["Hole"],["Par"],["Score"],["Putts"],["Tee"]];
  const trs=rowsDef.map(([l])=>{const tr=document.createElement("tr");const th=document.createElement("th");th.textContent=l;tr.appendChild(th);return tr});
  const teeSym={H:"●",L:"←",R:"→",M:"×",G:"↑"};const teeCol={H:"var(--good)",L:"var(--k5)",R:"var(--k8)",M:"var(--faint)",G:"var(--faint)"};
  halves.forEach(([a,b],hi)=>{for(let i=a;i<b;i++){const played=r.sc[i]>0;const tp=r.sc[i]-r.par[i];
      const c=[i+1,r.par[i],null,played&&r.pt&&r.pt[i]!=null?r.pt[i]:"",null];
      c.forEach((v,ri)=>{const td=document.createElement("td");if(ri===2){if(played){const sp=document.createElement("span");sp.className="scv "+(tp<=-2?"eg":tp===-1?"bi":tp===0?"pa":tp===1?"bo":tp===2?"db":"tr");sp.textContent=r.sc[i];td.appendChild(sp);if(r.pe&&r.pe[i]){const p=document.createElement("i");p.className="pen";p.title="Penalty";td.appendChild(p)}}else td.textContent="–"}
        else if(ri===4){const tv=r.te&&r.par[i]>3?r.te[i]:"-";td.textContent=tv!=="-"?teeSym[tv]:"";td.style.color=teeCol[tv]||"";td.title={H:"Fairway",L:"Missed left",R:"Missed right",M:"Missed",G:"Long"}[tv]||""}
        else td.textContent=v;if(ri===3&&v>=3)td.style.color="var(--bad)";trs[ri].appendChild(td)});}
    const tot=[hi?"IN":"OUT",r.par.slice(a,b).reduce((x,y)=>x+y,0),r.sc.slice(a,b).reduce((x,y)=>x+y,0),r.pt?r.pt.slice(a,b).reduce((x,y)=>x+(y||0),0):"",""];tot.forEach((v,ri)=>{const td=document.createElement("td");td.className="tot";td.textContent=v;trs[ri].appendChild(td)})});
  trs.forEach(tr=>t.appendChild(tr));box.appendChild(t);
}

