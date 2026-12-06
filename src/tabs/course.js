/* =========================================================
   COURSE: playing distances, reliability, virtual targets
   ========================================================= */
let courseScope="all";
const FAIRWAY_W=30,GREEN_D=28,GREEN_W=24;
function quant(arr,p){const a=arr.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);if(!a.length)return null;const i=(a.length-1)*p;const lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo)}
const isWoodish=c=>{const k=kind(c);return k==="driver"||k==="wood"};
function poolShots(){if(courseScope==="all")return realSorted().filter(hasShots).flatMap(s=>s.shots);const s=sessions.find(x=>x.id===courseScope);return hasShots(s)?s.shots:[]}
function inPlay(x,stockTotal){if(x.off==null)return null;if(isWoodish(x.club))return Math.abs(x.off)<=FAIRWAY_W/2;const y=(x.total??x.carry);if(y==null||stockTotal==null)return null;const dx=x.off/(GREEN_W/2),dy=(y-stockTotal)/(GREEN_D/2);return dx*dx+dy*dy<=1}
function clubStats(c,shots){
  const ss=shots.filter(x=>x.club===c&&x.carry!=null);const carry=vals(ss,"carry");const tot=ss.map(x=>x.total??x.carry);
  const stock=quant(carry,.5),stockT=quant(tot,.5);const m=mean(carry),s=sd(carry);const cv=m&&s!=null?s/m:null;
  const ip=ss.map(x=>inPlay(x,stockT)).filter(v=>v!=null);const ipPct=ip.length?ip.filter(Boolean).length/ip.length:null;
  const sm=ss.filter(x=>x.smash!=null);const solid=sm.length?sm.filter(x=>strikeSev(x.club,x.smash)==="good").length/sm.length:null;
  const dist=cv==null?null:Math.max(0,Math.min(1,1-(cv-0.025)/0.075));
  const parts=[[dist,.35],[ipPct,.4],[solid,.25]].filter(p=>p[0]!=null);const wsum=parts.reduce((a,p)=>a+p[1],0);
  const score=wsum?Math.round(parts.reduce((a,p)=>a+p[0]*p[1],0)/wsum*100):null;
  return {club:c,n:ss.length,stock,p20:quant(carry,.2),p10:quant(carry,.1),p80:quant(carry,.8),p90:quant(carry,.9),stockT,sdCarry:s,cv,sdOff:sd(vals(ss,"off")),meanOff:mean(vals(ss,"off")),ipPct,solid,dist,score,shots:ss}}
function grade(sc){return sc==null?"–":sc>=85?"A":sc>=75?"B":sc>=65?"C":sc>=50?"D":"F"}
function gradeColor(g){return g==="A"?"var(--good)":g==="B"?"var(--grade-b)":g==="C"?"var(--warn)":g==="D"?"var(--grade-d)":"var(--bad)"}
function renderCourse(){
  const sel=$("#courseScope");const cv=courseScope;sel.textContent="";const o0=document.createElement("option");o0.value="all";o0.textContent="All sessions";sel.appendChild(o0);
  realSorted().filter(hasShots).slice().reverse().forEach(s=>{const o=document.createElement("option");o.value=s.id;o.textContent=fmtDate(s.date)+` · ${s.shots.length} shots`;sel.appendChild(o)});
  sel.value=[...sel.options].some(o=>o.value===cv)?cv:"all";courseScope=sel.value;
  const shots=poolShots();const nS=courseScope==="all"?realSorted().filter(hasShots).length:1;
  $("#courseScopeNote").textContent=shots.length?`${shots.length} shots from ${nS} session${nS===1?"":"s"}. Numbers get more trustworthy with every session you add.`:"";
  const box=$("#courseBody");if(!shots.length){box.hidden=true;$("#courseEmpty").hidden=false;return}box.hidden=false;$("#courseEmpty").hidden=true;
  const clubs=[...new Set(shots.map(x=>x.club))].sort((a,b)=>idx(a)-idx(b));const stats=clubs.map(c=>clubStats(c,shots)).filter(x=>x.n);
  drawYardBook(stats,clubs);drawYardTable(stats,clubs);drawWedges(shots,clubs);drawReliability(stats,clubs);drawVirtual(stats,clubs);
}
$("#courseScope").addEventListener("change",e=>{courseScope=e.target.value;renderCourse()});
function drawYardBook(stats,clubs){
  const box=$("#yardBook");box.textContent="";const W=640,rh=38,lab=56,pr=150,top=10,H=top+stats.length*rh+26;
  const maxV=Math.max(...stats.map(s=>s.p90||s.stock));const lo=Math.max(0,Math.min(...stats.map(s=>s.p10||s.stock))-15);const t=niceTicks(lo,maxV,8);
  const X=v=>lab+(v-t[0])/(t[t.length-1]-t[0])*(W-lab-pr);const s=svg(W,H,820);
  t.forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:top,y2:H-22,stroke:"var(--line)"},s);el("text",{x:X(v),y:H-6,"text-anchor":"middle"},s,v)});
  stats.forEach((c,i)=>{const y=top+i*rh+rh/2;const col=clubColor(c.club,clubs);
    el("text",{x:lab-8,y:y+4,"text-anchor":"end",style:"fill:var(--ink);font-weight:500"},s,c.club);
    if(c.p10!=null&&c.p90!=null)el("line",{x1:X(c.p10),x2:X(c.p90),y1:y,y2:y,stroke:col,"stroke-opacity":.45,"stroke-width":2},s);
    if(c.p20!=null&&c.p80!=null)el("rect",{x:X(c.p20),y:y-8,width:Math.max(3,X(c.p80)-X(c.p20)),height:16,rx:5,fill:col,"fill-opacity":.35,stroke:col,"stroke-opacity":.7},s);
    el("line",{x1:X(c.stock),x2:X(c.stock),y1:y-12,y2:y+12,stroke:"var(--ink)","stroke-width":3,"stroke-linecap":"round"},s);
    el("text",{x:W-pr+12,y:y-1,style:"fill:var(--ink);font-family:var(--display);font-size:20px;font-weight:700"},s,Math.round(c.stock));
    el("text",{x:W-pr+60,y:y-1,style:"font-size:10.5px"},s,"stock");
    el("text",{x:W-pr+12,y:y+13,style:"font-size:10.5px"},s,c.p20!=null?`${Math.round(c.p20)} at 80% · n=${c.n}`:`n=${c.n}`)});
  box.appendChild(s);
}
function drawYardTable(stats,clubs){
  const box=$("#yardTable");box.textContent="";const t=document.createElement("table");
  t.innerHTML="<thead><tr><th>Club</th><th>Stock carry</th><th>80% carry</th><th>Stock total</th><th>Carry spread</th><th>Avg miss</th><th>Shots</th></tr></thead>";
  const tb=document.createElement("tbody");stats.forEach(c=>{const tr=document.createElement("tr");
    const td0=document.createElement("td");td0.innerHTML='<span class="sw"></span>';td0.firstChild.style.background=clubColor(c.club,clubs);td0.appendChild(document.createTextNode(c.club));tr.appendChild(td0);
    [f(c.stock),f(c.p20),f(c.stockT),c.sdCarry!=null?"±"+c.sdCarry.toFixed(0):"–",lr(c.meanOff),c.n].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.appendChild(td)});tb.appendChild(tr)});
  t.appendChild(tb);box.appendChild(t);
}
function meter(label,v,txt){const d=document.createElement("div");d.className="meter";d.innerHTML='<div class="mh"><span></span><b></b></div><div class="mt"><i></i></div>';d.querySelector("span").textContent=label;d.querySelector("b").textContent=txt;
  const p=v==null?0:Math.round(v*100);const i=d.querySelector("i");i.style.width=p+"%";i.style.background=v==null?"var(--line2)":v>=.75?"var(--good)":v>=.5?"var(--warn)":"var(--bad)";return d}
function drawReliability(stats,clubs){
  const box=$("#relCards");box.textContent="";
  stats.slice().sort((a,b)=>(b.score??-1)-(a.score??-1)).forEach(c=>{const g=grade(c.score);const card=document.createElement("div");card.className="rel";
    card.innerHTML='<div class="rh"><div><div class="rc"></div><div class="rn"></div></div><div class="rg"></div></div><div class="rm"></div><div class="rnote"></div>';
    card.querySelector(".rc").textContent=c.club;card.querySelector(".rn").textContent=c.score!=null?`${c.score} / 100`:"not enough data";
    const rg=card.querySelector(".rg");rg.textContent=g;rg.style.color=gradeColor(g);rg.style.borderColor=gradeColor(g);
    const rm=card.querySelector(".rm");
    rm.appendChild(meter("Distance control",c.dist,c.sdCarry!=null?`±${c.sdCarry.toFixed(0)} yds`:"–"));
    rm.appendChild(meter(isWoodish(c.club)?"Fairways hit":"Greens hit",c.ipPct,c.ipPct!=null?Math.round(c.ipPct*100)+"%":"–"));
    rm.appendChild(meter("Solid strikes",c.solid,c.solid!=null?Math.round(c.solid*100)+"%":"–"));
    card.querySelector(".rnote").textContent=c.n<5?`Only ${c.n} shots, so treat this grade as a rough read.`:`${c.n} shots`;
    box.appendChild(card)});
  const best=stats.filter(c=>c.n>=5&&c.score!=null).sort((a,b)=>b.score-a.score);
  $("#relNote").textContent=best.length>1?`Most reliable: ${best[0].club} (${grade(best[0].score)}). Least reliable: ${best[best.length-1].club} (${grade(best[best.length-1].score)}). On the course, lean on the higher-graded club when two can reach.`:"";
}
function drawVirtual(stats,clubs){
  const box=$("#virtual");box.textContent="";
  const woods=stats.filter(c=>isWoodish(c.club)),irons=stats.filter(c=>!isWoodish(c.club));
  const agg=list=>{let h=0,n=0;list.forEach(c=>c.shots.forEach(x=>{const r=inPlay(x,c.stockT);if(r!=null){n++;if(r)h++}}));return n?{h,n}:null};
  const fw=agg(woods),gr=agg(irons);const sum=$("#virtualSum");sum.textContent="";
  [[fw,"Fairways hit","Driver and woods: 30-yard-wide fairway"],[gr,"Greens hit","Irons and wedges: 28 × 24 yard green, pin at your stock distance"]].forEach(([a,l,d])=>{if(!a)return;sum.appendChild(kpi(l,Math.round(a.h/a.n*100),"%",`${a.h} of ${a.n} · ${d}`))});
  const spanOf=c=>Math.max(...c.shots.map(x=>Math.max(Math.abs(x.off||0),isWoodish(c.club)?0:Math.abs((x.total??x.carry)-c.stockT))));
  const woodSpan=Math.max(35,...woods.map(c=>spanOf(c)+5)),ironSpan=Math.min(45,Math.max(22,...irons.map(c=>spanOf(c)+4)));
  stats.forEach(c=>{const fig=document.createElement("figure");fig.className="vt";const W=230,H=250;const s=svg(W,H,300);const wood=isWoodish(c.club);
    const span=wood?woodSpan:ironSpan;
    const k=(W-20)/(2*span);const cx=W/2,cy=wood?H*0.42:H*0.5;const X=v=>cx+v*k,Y=v=>cy-(v-c.stockT)*k;
    el("rect",{x:0,y:0,width:W,height:H,rx:12,fill:"var(--rough)"},s);
    if(wood){el("rect",{x:X(-FAIRWAY_W/2),y:0,width:FAIRWAY_W*k,height:H,fill:"var(--fairway)"},s);for(let i=0;i<H;i+=18)el("rect",{x:X(-FAIRWAY_W/2),y:i,width:FAIRWAY_W*k,height:9,fill:"var(--stripe)"},s);
      [-1,1].forEach(sg=>el("line",{x1:X(sg*FAIRWAY_W/2),x2:X(sg*FAIRWAY_W/2),y1:0,y2:H,stroke:"var(--hair2)"},s))}
    else{el("ellipse",{cx:X(0),cy:cy,rx:(GREEN_W/2+3)*k,ry:(GREEN_D/2+3)*k,fill:"var(--fringe)"},s);el("ellipse",{cx:X(0),cy:cy,rx:(GREEN_W/2)*k,ry:(GREEN_D/2)*k,fill:"var(--green)"},s);
      el("line",{x1:X(0),x2:X(0),y1:cy,y2:cy-22,stroke:"var(--ink)","stroke-width":1.5},s);el("path",{d:`M${X(0)} ${cy-22} l10 4 l-10 4z`,fill:"var(--accent)"},s)}
    const rd=$("#virtualRead");
    c.shots.forEach(x=>{if(x.off==null)return;const y=(x.total??x.carry);const r=inPlay(x,c.stockT);const px=Math.max(5,Math.min(W-5,X(x.off))),py=Math.max(5,Math.min(H-5,Y(y)));
      const d=el("circle",{cx:px,cy:py,r:5,fill:r?"var(--ink)":"var(--bad)",stroke:"var(--bg)","stroke-width":1.2},s);bindRead(d,rd,shotLine(x))});
    const hdr=document.createElement("figcaption");const b=document.createElement("b");b.textContent=c.club;hdr.appendChild(b);
    const pct=c.ipPct!=null?Math.round(c.ipPct*100):null;const sp=document.createElement("span");sp.className="vp";sp.textContent=pct==null?"–":pct+"%";sp.style.color=pct==null?"var(--muted)":pct>=60?"var(--good)":pct>=35?"var(--warn)":"var(--bad)";hdr.appendChild(sp);
    fig.appendChild(hdr);fig.appendChild(s);const cap=document.createElement("figcaption");cap.className="vc";cap.textContent=wood?`fairway · stock total ${f(c.stockT)} yds`:`green · pin at ${f(c.stockT)} yds`;fig.appendChild(cap);box.appendChild(fig)});
}

