/* =========================================================
   PROGRESS
   ========================================================= */
function kpi(l,v,u,d){const k=document.createElement("div");k.className="kpi";k.innerHTML='<div class="l"></div><div class="v"></div><div class="d"></div>';k.querySelector(".l").textContent=l;k.querySelector(".v").textContent=v;if(u){const sm=document.createElement("small");sm.textContent=" "+u;k.querySelector(".v").appendChild(sm)}k.querySelector(".d").textContent=d||"";return k}
function renderProgress(){
  const S=realSorted();const last=S[S.length-1];const kp=$("#kpis");kp.textContent="";
  const shots=S.reduce((a,s)=>a+(hasShots(s)?s.shots.length:(s.clubs||[]).reduce((b,c)=>b+(+c.shots||0),0)),0);
  const first=S[0];const drv=s=>(s.clubs||[]).map(enrich).find(c=>c.club==="Driver");
  const dl=last&&drv(last),df=first&&drv(first);
  kp.appendChild(kpi("Sessions",S.length,"",last?`Last: ${fmtShort(last.date)}`:""));
  kp.appendChild(kpi("Shots tracked",shots.toLocaleString(),"",""));
  kp.appendChild(kpi("Driver carry",dl&&dl.carry!=null?dl.carry.toFixed(0):"–",dl?"yds":"",dl&&df&&S.length>1&&df.carry!=null?`${dl.carry-df.carry>=0?"+":""}${(dl.carry-df.carry).toFixed(0)} since first`:"latest session"));
  kp.appendChild(kpi("Driver smash",dl&&dl.smash!=null?dl.smash.toFixed(2):"–","",dl&&dl.ix!=null?`strike ${heelToe(dl.ix)}`:""));
  drawGap($("#gapChart"),last);drawRange($("#rangeChart"),last);
  const used=[...new Set(S.flatMap(s=>(s.clubs||[]).map(c=>c.club)))].sort((a,b)=>idx(a)-idx(b));
  const tc=$("#trendClub"),cv=tc.value;tc.textContent="";used.forEach(c=>{const o=document.createElement("option");o.value=o.textContent=c;tc.appendChild(o)});
  if(used.includes(cv))tc.value=cv;else tc.value=["Driver","7i","8i","9i","PW"].find(c=>used.includes(c))||used[0]||"";
  const tm=$("#trendMetric");if(!tm.options.length){METRICS.forEach(([k,l,u])=>{const o=document.createElement("option");o.value=k;o.textContent=l+(u?` (${u})`:"");tm.appendChild(o)});tm.value="carry"}
  drawTrend($("#trendChart"),tc.value,tm.value);
}
$("#trendClub").addEventListener("change",()=>drawTrend($("#trendChart"),$("#trendClub").value,$("#trendMetric").value));
$("#trendMetric").addEventListener("change",()=>drawTrend($("#trendChart"),$("#trendClub").value,$("#trendMetric").value));
function clubCurve(c){if(c.ftp==null)return"none";const v=R()?c.ftp:-c.ftp;if(v>2)return"fade";if(v<-2)return"draw";return"straight"}
const curveColor={straight:"var(--turf-lit)",fade:"var(--warn)",draw:"var(--k6)",none:"var(--muted)"};
function drawRange(box,sess){
  box.textContent="";const clubs=(sess?.clubs||[]).map(enrich).filter(c=>c.carry!=null);if(!clubs.length)return emptyBox(box,"No carry numbers yet.");
  const W=460,H=380,padL=40,padR=16,padT=14,padB=30;const maxC=Math.max(...clubs.map(c=>c.carry));const yT=niceTicks(0,maxC*1.05,5);const yMax=yT[yT.length-1];
  const xMaxRaw=Math.max(20,...clubs.map(c=>Math.abs(c.offline||0)))*1.25;const xT=niceTicks(-xMaxRaw,xMaxRaw,4);const xMax=Math.max(Math.abs(xT[0]),xT[xT.length-1]);
  const s=svg(W,H,560);const X=v=>padL+(v+xMax)/(2*xMax)*(W-padL-padR);const Y=v=>H-padB-(v/yMax)*(H-padT-padB);
  el("rect",{x:X(-15),y:padT,width:X(15)-X(-15),height:H-padT-padB,fill:"rgba(111,211,154,.08)"},s);
  yT.forEach(t=>{el("line",{x1:padL,x2:W-padR,y1:Y(t),y2:Y(t),stroke:"var(--line)"},s);el("text",{x:padL-6,y:Y(t)+4,"text-anchor":"end"},s,t)});
  xT.forEach(t=>el("text",{x:X(t),y:H-padB+16,"text-anchor":"middle"},s,t>0?"R"+t:t<0?"L"+(-t):"0"));
  el("line",{x1:X(0),x2:X(0),y1:padT,y2:H-padB,stroke:"var(--faint)","stroke-dasharray":"3 4"},s);
  clubs.sort((a,b)=>a.carry-b.carry).forEach(c=>{const x=X(c.offline||0),y=Y(c.carry);el("circle",{cx:x,cy:y,r:7,fill:curveColor[clubCurve(c)],stroke:"#08110D","stroke-width":2},s);el("text",{x:x+11,y:y+4,style:"fill:var(--ink);font-weight:500"},s,c.club+" "+Math.round(c.carry))});
  box.appendChild(s);
}
function drawGap(box,sess){
  box.textContent="";const clubs=(sess?.clubs||[]).map(enrich).filter(c=>c.carry!=null).sort((a,b)=>idx(a.club)-idx(b.club)||b.carry-a.carry);if(!clubs.length)return emptyBox(box,"No carry numbers yet.");
  const row=32,W=460,padL=56,padR=62,padT=8,H=padT+clubs.length*row+26;const maxV=Math.max(...clubs.map(c=>c.total??c.carry));const t=niceTicks(0,maxV,4);const xMax=t[t.length-1];
  const s=svg(W,H,560);const X=v=>padL+v/xMax*(W-padL-padR);
  t.forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:padT,y2:H-22,stroke:"var(--line)"},s);el("text",{x:X(v),y:H-6,"text-anchor":"middle"},s,v)});
  clubs.forEach((c,i)=>{const y=padT+i*row;if(c.total!=null)el("rect",{x:X(0),y:y+6,width:X(c.total)-X(0),height:row-12,rx:4,fill:"rgba(111,211,154,.18)"},s);
    el("rect",{x:X(0),y:y+6,width:X(c.carry)-X(0),height:row-12,rx:4,fill:"var(--turf)"},s);
    el("text",{x:padL-8,y:y+row/2+4,"text-anchor":"end",style:"fill:var(--ink);font-weight:500"},s,c.club);
    el("text",{x:X(Math.max(c.carry,c.total||0))+6,y:y+row/2+4},s,Math.round(c.carry)+(c.total!=null?" / "+Math.round(c.total):""));
    if(i>0){const p=clubs[i-1];const steps=Math.max(1,idx(c.club)-idx(p.club));const g=(p.carry-c.carry)/steps;if(g<6||(g>18&&kind(p.club)!=="driver"))el("text",{x:W-4,y:y+4,"text-anchor":"end",style:`fill:${g<6?"var(--bad)":"var(--warn)"};font-weight:500`},s,(g<6?"▲ ":"▼ ")+Math.round(p.carry-c.carry)+"y")}});
  box.appendChild(s);
}
function drawTrend(box,c,metric){
  box.textContent="";const pts=realSorted().map(se=>{const x=(se.clubs||[]).map(enrich).find(y=>y.club===c);return x&&x[metric]!=null?{d:se.date,v:x[metric]}:null}).filter(Boolean);
  if(!pts.length)return emptyBox(box,"No data for this club and number yet.");
  const W=900,H=250,padL=50,padR=24,padT=18,padB=30;let lo=Math.min(...pts.map(p=>p.v)),hi=Math.max(...pts.map(p=>p.v));if(lo===hi){lo-=1;hi+=1}const pad=(hi-lo)*.25;const t=niceTicks(lo-pad,hi+pad,4);const yMin=t[0],yMax=t[t.length-1];
  const s=svg(W,H,1100);const X=i=>pts.length===1?(W+padL-padR)/2:padL+10+i/(pts.length-1)*(W-padL-padR-20);const Y=v=>H-padB-(v-yMin)/(yMax-yMin)*(H-padT-padB);
  t.forEach(v=>{el("line",{x1:padL,x2:W-padR,y1:Y(v),y2:Y(v),stroke:"var(--line)"},s);el("text",{x:padL-8,y:Y(v)+4,"text-anchor":"end"},s,+v.toFixed(2))});
  if(yMin<0&&yMax>0)el("line",{x1:padL,x2:W-padR,y1:Y(0),y2:Y(0),stroke:"var(--faint)","stroke-dasharray":"3 4"},s);
  const d=pts.map((p,i)=>(i?"L":"M")+X(i)+" "+Y(p.v)).join(" ");
  if(pts.length>1){el("path",{d:d+` L${X(pts.length-1)} ${H-padB} L${X(0)} ${H-padB} Z`,fill:"var(--accent)",opacity:.12},s);el("path",{d,fill:"none",stroke:"var(--accent)","stroke-width":2.5,"stroke-linejoin":"round"},s)}
  pts.forEach((p,i)=>{const last=i===pts.length-1;el("circle",{cx:X(i),cy:Y(p.v),r:last?7:4.5,fill:last?"var(--accent)":"var(--bg)",stroke:"var(--accent)","stroke-width":2},s);el("text",{x:X(i),y:H-8,"text-anchor":"middle"},s,fmtShort(p.d));
    if(last)el("text",{x:X(i),y:Y(p.v)-13,"text-anchor":"middle",style:"fill:var(--ink);font-weight:500"},s,+p.v.toFixed(metric==="smash"?2:1))});
  box.appendChild(s);if(pts.length===1){const n=document.createElement("div");n.className="readout";n.textContent="One session so far. The line fills in as you add more.";box.appendChild(n)}
}

