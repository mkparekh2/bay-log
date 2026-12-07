/* =========================================================
   HOME: one-page summary of the whole game (bay + course)
   ========================================================= */
// Typical per-round stats for a 15 handicap (the default goal).
// GIR and doubles: Arccos via Golf Monthly. Fairways and 3-putts: Shot Scope via Golf Monthly
// (8.5 fairways a round of ~14 driving holes; a 3-putt every 9.7 holes).
const HOME_BENCH=[
 {k:"firPct",area:"Off the tee",l:"Fairways hit",bench:0.60,better:"up",pct:true,go:"rounds"},
 {k:"girPer",area:"Approach",l:"Greens in regulation",u:"per round",bench:4.9,better:"up",go:"strike"},
 {k:"p3Per",area:"Putting",l:"3-putts",u:"per round",bench:1.9,better:"down",go:"rounds"},
 {k:"dblPer",area:"Damage control",l:"Doubles or worse",u:"per round",bench:4.5,better:"down",go:"rounds"}];
const homeFmt=(m,v)=>v==null?"–":m.pct?Math.round(v*100)+"%":v.toFixed(1);

function homeIndex(){const all=allRounds();
  if(roundsDoc&&roundsDoc.handicapIndex!=null)return {v:+roundsDoc.handicapIndex,src:"TheGrint"};
  const w=whsIndex(all);if(w!=null)return {v:w,src:"estimated from your rounds"};
  const s=num(settings.handicap);return s!=null?{v:s,src:"from Settings"}:null}

function renderHome(){
  const rounds=allRounds(),S=realSorted().filter(s=>!s.example),last=S[S.length-1]||null;
  const haveR=rounds.length>0,haveS=S.length>0;
  $("#homeEmpty").hidden=haveR||haveS;$("#homeBody").hidden=!(haveR||haveS);if(!haveR&&!haveS)return;
  const full=rounds.filter(rIsFull);
  const lastDate=[rounds.length?rounds[rounds.length-1].date:"",last?last.date:""].sort().pop();
  $("#homeAsOf").textContent="Your game · as of "+fmtDate(lastDate);

  // Handicap headline
  const hi=homeIndex(),goal=num(settings.goal);
  $("#homeHcp").textContent=hi?hi.v.toFixed(1):"–";
  const sub=$("#homeHcpSub");sub.textContent="";
  if(hi){const a=document.createElement("div");a.textContent="Handicap index · "+hi.src;sub.appendChild(a)}
  const bar=$("#homeGoal");bar.textContent="";
  if(hi&&goal!=null){const gap=hi.v-goal;const t=document.createElement("div");t.className="hg-t";
    t.innerHTML='<span></span><b></b>';t.querySelector("span").textContent="Goal "+goal;t.querySelector("b").textContent=gap>0?gap.toFixed(1)+" strokes to go":"Goal reached";bar.appendChild(t);
    // progress from where the index stood 12 months ago toward the goal
    const ix=rounds.filter(r=>r.diff!=null).map((r,i,a)=>({t:pd(r.date).getTime(),v:whsIndex(a.slice(0,i+1))})).filter(p=>p.v!=null);
    const cut=Date.now()-365*864e5;const then=(ix.filter(p=>p.t<cut).pop()||ix[0]||{v:hi.v}).v;
    const p=then>goal?Math.max(0,Math.min(1,(then-hi.v)/(then-goal))):1;
    const tr=document.createElement("div");tr.className="hg-bar";const i=document.createElement("i");i.style.width=Math.max(3,p*100)+"%";tr.appendChild(i);bar.appendChild(tr);
    const n=document.createElement("div");n.className="hg-n";const moved=then-hi.v;n.textContent=`${then.toFixed(1)} a year ago → ${hi.v.toFixed(1)} now`+(moved>0.05?` · ${Math.round(p*100)}% of the way to ${goal}`:"");bar.appendChild(n)}

  // Headline stats
  const st=$("#homeStats");st.textContent="";
  const tile=(l,v,u,d,cls)=>{const x=document.createElement("div");x.className="stat";x.innerHTML='<div class="l"></div><div class="v"></div><div class="d"></div>';x.querySelector(".l").textContent=l;x.querySelector(".v").textContent=v;if(u){const sm=document.createElement("small");sm.textContent=" "+u;x.querySelector(".v").appendChild(sm)}
    if(d){const dd=x.querySelector(".d");if(cls){const sp=document.createElement("span");sp.className="dl "+cls;sp.textContent=d;dd.appendChild(sp)}else dd.textContent=d}st.appendChild(x)};
  const l10=full.slice(-10),p10=full.slice(-20,-10),avg=a=>a.length?mean(a.map(r=>r.score)):null;
  if(l10.length){const g=avg(p10)!=null?avg(l10)-avg(p10):null;tile("Avg 18, last 10",avg(l10).toFixed(1),"",g==null?`${l10.length} rounds`:(g<0?"▼ ":"▲ ")+Math.abs(g).toFixed(1)+" vs 10 before",g==null?"":Math.abs(g)<0.5?"flat":g<0?"good":"bad")}
  else tile("Avg 18, last 10","–","","No 18-hole rounds yet");
  const best=full.slice().sort((a,b)=>a.score-b.score)[0];tile("Best 18",best?best.score:"–","",best?fmtShort(best.date)+" · "+best.course.split("|")[0].trim():"");
  const yr=String(new Date().getFullYear());const ry=rounds.filter(r=>r.date.startsWith(yr)).length;
  tile("Rounds logged",rounds.length,"",`${ry} in ${yr}`);
  const shots=S.reduce((a,s)=>a+(hasShots(s)?s.shots.length:0),0);
  tile("Bay sessions",S.length,"",S.length?`${shots} shots · last ${fmtShort(last.date)}`:"None yet");

  drawHomeTrend(rounds,S);
  drawHomeCard(full);
  drawHomePriorities(last,full);
  drawHomeBag(S);
  drawHomeStrike(S);
  drawHomeFeed(rounds,S);
}

function drawHomeTrend(rounds,S){
  const box=$("#homeTrend"),rd=$("#homeTrendRead");box.textContent="";rd.textContent="";
  const pts=rounds.filter(r=>r.diff!=null).map((r,i,a)=>({r,t:pd(r.date).getTime(),idx:whsIndex(a.slice(0,i+1))}));
  if(!pts.length&&!S.length){emptyBox(box,"Rounds and sessions will chart here.");return}
  const end=Math.max(Date.now(),...pts.map(p=>p.t),...S.map(s=>pd(s.date).getTime()));const start=end-365*864e5;
  const win=pts.filter(p=>p.t>=start&&p.idx!=null);const before=pts.filter(p=>p.t<start&&p.idx!=null).pop();
  const line=(before?[{...before,t:start}]:[]).concat(win);
  const W=Math.round(Math.max(320,Math.min(600,box.clientWidth||560))),H=W<440?210:230,pL=30,pR=12,pT=16,pB=44;const s=svg(W,H,760);
  const vals=line.map(p=>p.idx);const goal=num(settings.goal);if(goal!=null)vals.push(goal);
  const yt=vals.length?niceTicks(Math.min(...vals)-1,Math.max(...vals)+1,4):[0,10,20];
  const X=t=>pL+(t-start)/(end-start)*(W-pL-pR),Y=v=>pT+(v-yt[0])/(yt[yt.length-1]-yt[0])*(H-pT-pB);
  yt.forEach(v=>{el("line",{x1:pL,x2:W-pR,y1:Y(v),y2:Y(v),stroke:"var(--line)"},s);el("text",{x:pL-6,y:Y(v)+4,"text-anchor":"end"},s,v)});
  for(let m=0;m<=12;m+=W<440?4:3){const d=new Date(end);d.setDate(1);d.setMonth(d.getMonth()-m);const x=X(d.getTime());if(x<pL+10)continue;el("text",{x,y:H-pB+15,"text-anchor":x>W-pR-24?"end":"middle"},s,d.toLocaleDateString(undefined,{month:"short",year:"2-digit"}))}
  if(goal!=null){el("line",{x1:pL,x2:W-pR,y1:Y(goal),y2:Y(goal),stroke:"var(--good)","stroke-dasharray":"5 5","stroke-width":1.5},s);el("text",{x:W-pR,y:Y(goal)-6,"text-anchor":"end",style:"fill:var(--good)"},s,"goal "+goal)}
  if(line.length>1)el("path",{d:"M"+line.map(p=>X(p.t)+" "+Y(p.idx)).join("L"),fill:"none",stroke:"var(--accent)","stroke-width":2.5,"stroke-linejoin":"round"},s);
  win.forEach(p=>{const c=el("circle",{cx:X(p.t),cy:Y(p.idx),r:3.5,fill:"var(--accent)"},s);bindRead(c,rd,`${fmtDate(p.r.date)} · ${p.r.course.split("|")[0].trim()} · shot ${p.r.score}${p.r.nine?" (9)":""} · index ${p.idx.toFixed(1)} after this round`)});
  // practice strip
  const sy=H-pB+26;el("text",{x:pL-6,y:sy+4,"text-anchor":"end"},s,"Bay");el("line",{x1:pL,x2:W-pR,y1:sy,y2:sy,stroke:"var(--line)"},s);
  S.filter(x=>pd(x.date).getTime()>=start).forEach(x=>{const n=hasShots(x)?x.shots.length:0;const c=el("rect",{x:X(pd(x.date).getTime())-3,y:sy-7,width:6,height:14,rx:2,fill:"var(--turf-lit)"},s);bindRead(c,rd,`${fmtDate(x.date)} · 5 Iron session${n?` · ${n} shots`:""}`)});
  box.appendChild(s);rd.textContent="Gold line: handicap index after each round over the last 12 months. Sage marks: Trackman sessions. Tap any point.";
}

function drawHomeCard(full){
  const box=$("#homeCard"),sub=$("#homeCardSub");box.textContent="";
  const det=full.filter(rDet).slice(-10);if(det.length<3){box.innerHTML='<div class="empty">Need a few 18-hole rounds with hole-by-hole stats.</div>';sub.textContent="";return}
  const a=rAgg(det);const goal=num(settings.goal);
  sub.textContent=`Your last ${det.length} full rounds against a typical 15 handicap${goal!=null&&goal!==15?` (your goal is ${goal})`:""}. Tap a row for detail.`;
  HOME_BENCH.forEach(m=>{const v=a[m.k];if(v==null)return;
    const ratio=m.better==="up"?v/m.bench:m.bench/Math.max(v,0.01);const sev=ratio>=1?"good":ratio>=0.85?"warn":"bad";
    const row=document.createElement("button");row.type="button";row.className="sc-row";row.title="Open the "+m.go+" tab";
    row.innerHTML='<div class="sc-a"><span class="sc-area"></span><span class="sc-l"></span></div><div class="sc-track"><i class="sc-fill"></i><i class="sc-goal"></i></div><div class="sc-v"><b></b><span></span></div><span class="chip"></span>';
    row.querySelector(".sc-area").textContent=m.area;row.querySelector(".sc-l").textContent=m.l+(m.u?" "+m.u:"");
    const max=m.pct?1:Math.max(v,m.bench)*1.35;row.querySelector(".sc-fill").style.width=Math.min(100,v/max*100)+"%";row.querySelector(".sc-fill").style.background=`var(--${sev==="good"?"good":sev==="warn"?"warn":"bad"})`;
    row.querySelector(".sc-goal").style.left=Math.min(100,m.bench/max*100)+"%";
    row.querySelector(".sc-v b").textContent=homeFmt(m,v);row.querySelector(".sc-v span").textContent="vs "+homeFmt(m,m.bench);
    const ch=row.querySelector(".chip");ch.classList.add(sev);ch.textContent=sev==="good"?"At goal":sev==="warn"?"Close":"Gap";
    row.addEventListener("click",()=>go(m.go));box.appendChild(row)});
  const nb=document.createElement("p");nb.className="hint";nb.style.margin="10px 0 0";nb.textContent="Marker = typical 15 handicap. Fairways and 3-putts: Shot Scope data; greens and doubles: Arccos data.";box.appendChild(nb);
}

function drawHomePriorities(last,full){
  const box=$("#homePri");box.textContent="";const items=[];
  const det=full.filter(rDet);const a=det.length?rAgg(det.slice(-10)):null;const drv=bayDriverRead();
  // Course + bay agree on the driver miss
  if(a&&a.rightPct!=null&&a.leftPct!=null&&a.rightPct>a.leftPct*1.4&&drv&&drv.ix!=null&&drv.ix<-8)
    items.push({sev:"bad",t:"Tee shots leak right, and the bay shows why",ev:`${Math.round(a.rightPct*100)}% of tee shots miss right vs ${Math.round(a.leftPct*100)}% left on the course · driver strike ${heelToe(drv.ix)} on ${fmtShort(drv.date)}`,why:"Heel strikes add fade spin and cost speed. Centering the driver strike is the most direct fix for the right miss.",go:"practice",gl:"Driver drills"});
  roundsPracticeCards().forEach(c=>{if(items.some(x=>x.t.includes("leak right"))&&/right miss/i.test(c.t))return;items.push({...c,go:"rounds",gl:"See rounds"})});
  const bay=last?analyzeSession(last).filter(i=>i.sev==="bad"||i.sev==="warn"):[];
  const seen=new Set();bay.forEach(i=>{const key=i.id+"|"+kind(i.club);if(seen.has(key))return;seen.add(key);if(drv&&i.id==="heel"&&i.club==="Driver"&&items[0]&&items[0].t.includes("leak right"))return;items.push({...i,t:"At the bay · "+i.t,go:"practice",gl:"Drills"})});
  // interleave course and bay so both show up
  const course=items.filter(i=>i.go!=="practice"||i.t.includes("leak right")),bayI=items.filter(i=>!course.includes(i));const out=[];
  while(out.length<3&&(course.length||bayI.length)){if(course.length)out.push(course.shift());if(out.length<3&&bayI.length)out.push(bayI.shift())}
  if(!out.length){box.innerHTML='<div class="empty">Nothing urgent. Keep logging sessions and rounds.</div>';return}
  out.forEach((i,n)=>{const c=document.createElement("div");c.className="card pri "+i.sev;
    c.innerHTML='<div class="pri-n"></div><div style="min-width:0;display:grid;gap:5px"><div class="h"><span class="chip"></span><b></b></div><div class="ev"></div><div class="w"></div><div><button type="button" class="btn small"></button></div></div>';
    c.querySelector(".pri-n").textContent=n+1;const ch=c.querySelector(".chip");ch.classList.add(i.sev);ch.textContent={bad:"Fix first",warn:"Work on",info:"Note"}[i.sev]||"Note";
    c.querySelector("b").textContent=i.t;c.querySelector(".ev").textContent=i.ev;c.querySelector(".w").textContent=i.why||"";
    const b=c.querySelector("button");b.textContent=i.gl+" →";b.addEventListener("click",()=>go(i.go));box.appendChild(c)});
}

function drawHomeBag(S){
  const box=$("#homeBag");box.textContent="";const shots=S.filter(hasShots).flatMap(s=>s.shots);
  const clubs=[...new Set(shots.map(x=>x.club))].sort((a,b)=>idx(a)-idx(b)).map(c=>clubStats(c,shots)).filter(c=>c.n>=3&&c.stock!=null);
  if(!clubs.length){box.innerHTML='<div class="empty">Import a Trackman session to see your distances.</div>';return}
  const lo=Math.floor((Math.min(...clubs.map(c=>c.p20??c.stock))-10)/25)*25,hi=Math.ceil((Math.max(...clubs.map(c=>c.p80??c.stock))+5)/25)*25;const P=v=>(v-lo)/(hi-lo)*100;
  clubs.forEach(c=>{const g=grade(c.score);const row=document.createElement("div");row.className="bag-row";
    row.innerHTML='<b class="bag-c"></b><div class="bag-t"><i class="bag-r"></i><i class="bag-s"></i></div><span class="bag-y"></span><span class="bag-g"></span>';
    row.querySelector(".bag-c").textContent=c.club;const r=row.querySelector(".bag-r");r.style.left=P(c.p20??c.stock)+"%";r.style.width=Math.max(1,P(c.p80??c.stock)-P(c.p20??c.stock))+"%";
    row.querySelector(".bag-s").style.left=P(c.stock)+"%";row.querySelector(".bag-y").textContent=Math.round(c.stock);
    const gg=row.querySelector(".bag-g");gg.textContent=g;gg.style.color=gradeColor(g);gg.title=`Reliability ${c.score??"–"} / 100 over ${c.n} shots`;box.appendChild(row)});
  const ax=document.createElement("div");ax.className="bag-ax";for(let v=lo;v<=hi;v+=25){const t=document.createElement("span");t.style.left=P(v)+"%";t.textContent=v;ax.appendChild(t)}box.appendChild(ax);
}

function drawHomeStrike(S){
  const box=$("#homeStrike"),sub=$("#homeStrikeSub");box.textContent="";const H=S.filter(hasShots);const last=H[H.length-1],prev=H[H.length-2];
  if(!last){box.innerHTML='<div class="empty">Import a Trackman session to see strike quality.</div>';sub.textContent="";return}
  sub.textContent=`${fmtDate(last.date)} · ${last.shots.length} shots`+(prev?` · change vs ${fmtShort(prev.date)}`:"");
  const A=overallStats(last),B=prev?overallStats(prev):{};
  CMP_OV.filter(m=>m.k!=="score").forEach(m=>{const v=A[m.k];if(v==null)return;const k=document.createElement("div");k.className="kpi";k.innerHTML='<div class="l"></div><div class="v"></div><div class="d"></div>';
    k.querySelector(".l").textContent=m.l;k.querySelector(".v").textContent=m.f(v);const p=B[m.k];
    if(p!=null){const d=v-p;const good=m.b==="up"?d>m.e:d<-m.e,bad=m.b==="up"?d<-m.e:d>m.e;const sp=document.createElement("span");sp.className="dl "+(good?"good":bad?"bad":"flat");
      sp.textContent=(Math.abs(d)<1e-9?"= ":d>0?"▲ ":"▼ ")+(m.k==="strike"?Math.abs(d).toFixed(0)+" mm":Math.round(Math.abs(d)*100)+" pts");k.querySelector(".d").appendChild(sp)}
    box.appendChild(k)});
}

function drawHomeFeed(rounds,S){
  const box=$("#homeFeed");box.textContent="";
  const ev=rounds.map(r=>({d:r.date,k:"round",r})).concat(S.map(s=>({d:s.date,k:"sess",s}))).concat(simRounds.map(x=>({d:x.date,k:"sim",x}))).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).slice(0,6);
  ev.forEach(e=>{const b=document.createElement("button");b.type="button";b.className="feed-row";b.innerHTML='<span class="feed-d"></span><span class="feed-k"></span><span class="feed-t"></span><b class="feed-v"></b>';
    b.querySelector(".feed-d").textContent=fmtShort(e.d);const k=b.querySelector(".feed-k");
    if(e.k==="round"){const r=e.r;k.textContent=r.nine?"9 holes":"Round";k.classList.add("rd");b.querySelector(".feed-t").textContent=r.course.split("|")[0].trim()+(r.tee?" · "+r.tee:"");b.querySelector(".feed-v").textContent=r.score;
      b.addEventListener("click",()=>{if(rDet(r))rSel=r.id;go("rounds")})}
    else if(e.k==="sim"){const x=e.x;k.textContent="Sim";k.classList.add("sm");b.querySelector(".feed-t").textContent=x.course+(x.tee?" · "+x.tee:"");b.querySelector(".feed-v").textContent=x.score;
      b.addEventListener("click",()=>{simSel=x.id;go("sim")})}
    else{const s=e.s;k.textContent="Bay";k.classList.add("by");const cl=clubsOf(s);b.querySelector(".feed-t").textContent=(s.bay||"5 Iron")+" · "+cl.slice(0,4).join(", ")+(cl.length>4?` +${cl.length-4}`:"");b.querySelector(".feed-v").textContent=hasShots(s)?s.shots.length+" shots":"";
      b.addEventListener("click",()=>{curId=s.id;club="all";animateNext=true;renderFilter();go("session")})}
    box.appendChild(b)});
}
