/* =========================================================
   COMPARE: session to session
   ========================================================= */
let cmpA=null,cmpB=null,cmpClub="all";
const CMP_METRICS=[
 {k:"carry",l:"Carry",d:0,b:"up",e:2,u:" yds"},
 {k:"carrySd",l:"Carry spread",d:0,b:"down",e:1,f:v=>"±"+v.toFixed(0)},
 {k:"offline",l:"Avg miss",d:1,b:"abs",e:1.5,f:v=>lr(v)},
 {k:"smash",l:"Smash",d:2,b:"up",e:0.01},
 {k:"ix",l:"Strike",d:0,b:"abs",e:2,f:v=>heelToe(v)},
 {k:"face",l:"Face °",d:1,b:"abs",e:0.4},
 {k:"ftp",l:"Face→path °",d:1,b:"abs",e:0.4},
 {k:"aoa",l:"Attack °",d:1,b:"band",e:0.4},
 {k:"inplay",l:"In play",d:0,b:"up",e:0.05,f:v=>Math.round(v*100)+"%"},
 {k:"score",l:"Grade",d:0,b:"up",e:3,f:v=>grade(v)+" · "+Math.round(v)}];
const CMP_SCALE={carry:8,carrySd:5,offline:5,smash:0.04,ix:8,face:2,ftp:2,aoa:2,inplay:0.25,score:15};
function sessAgg(s){return hasShots(s)?BayParse.aggregate(s.shots):(s.clubs||[]).map(enrich)}
function cmpRows(s){const out={};sessAgg(s).forEach(a=>{const r=enrich(a);r.carrySd=a.sd&&a.sd.carry!=null?a.sd.carry:null;
  if(hasShots(s)){const st=clubStats(a.club,s.shots);r.inplay=st.ipPct;r.score=st.score;r.n=st.n}else r.n=a.shots;out[a.club]=r});return out}
function cmpBetter(m,c,a,b){if(a==null||b==null||!isFinite(a)||!isFinite(b))return null;let d;
  if(m.b==="up")d=b-a;else if(m.b==="down")d=a-b;else if(m.b==="abs")d=Math.abs(a)-Math.abs(b);
  else{const t=targetsFor(c).aoa;const dist=v=>v<t[0]?t[0]-v:v>t[1]?v-t[1]:0;d=dist(a)-dist(b)}
  return Math.abs(d)<m.e?0:d}
function fmtM(m,v){if(v==null||!isFinite(v))return"–";return m.f?m.f(v):v.toFixed(m.d)+(m.u||"")}
function deltaEl(m,c,a,b){const sp=document.createElement("div");sp.className="dl";const g=cmpBetter(m,c,a,b);
  if(g==null){sp.textContent=a==null&&b!=null?"new":"";return sp}
  sp.classList.add(g>0?"good":g<0?"bad":"flat");sp.textContent=(g>0?"▲ ":g<0?"▼ ":"= ")+"was "+fmtM(m,a);return sp}
function overallStats(s){const sh=hasShots(s)?s.shots:[];const o={};if(!sh.length)return o;
  const sm=sh.filter(x=>x.smash!=null);o.solid=sm.length?sm.filter(x=>strikeSev(x.club,x.smash)==="good").length/sm.length:null;
  const ix=sh.filter(x=>x.ix!=null);o.strike=ix.length?mean(ix.map(x=>Math.abs(x.ix))):null;
  const nd=sh.filter(x=>!isWoodish(x.club)&&startDir(x));o.pulls=nd.length?nd.filter(x=>startDir(x)==="pull").length/nd.length:null;
  const fw=[0,0],gr=[0,0];[...new Set(sh.map(x=>x.club))].forEach(c=>{const st=clubStats(c,sh);st.shots.forEach(x=>{const r=inPlay(x,st.stockT);if(r==null)return;const t=isWoodish(c)?fw:gr;t[1]++;if(r)t[0]++})});
  o.fair=fw[1]?fw[0]/fw[1]:null;o.green=gr[1]?gr[0]/gr[1]:null;o.score=mean(vals(sh,"score"));return o}
const CMP_OV=[{k:"solid",l:"Solid strikes",b:"up",e:0.03,f:v=>Math.round(v*100)+"%"},{k:"strike",l:"Strike off center",b:"down",e:1,f:v=>v.toFixed(0)+" mm"},{k:"pulls",l:"Iron & wedge pulls",b:"down",e:0.03,f:v=>Math.round(v*100)+"%"},{k:"fair",l:"Fairways",b:"up",e:0.05,f:v=>Math.round(v*100)+"%"},{k:"green",l:"Greens",b:"up",e:0.05,f:v=>Math.round(v*100)+"%"},{k:"score",l:"Trackman score",b:"up",e:1,f:v=>v.toFixed(0)}];

function renderCompare(){
  const S=realSorted();const ok=S.length>=2;$("#cmpEmpty").hidden=ok;$("#cmpBody").hidden=!ok;
  if(!S.find(s=>s.id===cmpB))cmpB=S[S.length-1]?.id;if(!S.find(s=>s.id===cmpA))cmpA=(S[S.length-2]||S[0])?.id;
  const fill=(sel,v)=>{sel.textContent="";S.slice().reverse().forEach(s=>{const o=document.createElement("option");o.value=s.id;o.textContent=fmtDate(s.date)+(hasShots(s)?` · ${s.shots.length} shots`:" · averages");sel.appendChild(o)});if(v)sel.value=v};
  fill($("#cmpA"),cmpA);fill($("#cmpB"),cmpB);if(!ok)return;
  const A=S.find(s=>s.id===cmpA),B=S.find(s=>s.id===cmpB);
  $("#cmpSub").textContent=cmpA===cmpB?"Pick two different sessions.":`${fmtDate(A.date)} → ${fmtDate(B.date)}. ▲ means the number moved the right way, ▼ the wrong way.`;
  // overall
  const oa=overallStats(A),ob=overallStats(B);const kp=$("#cmpKpis");kp.textContent="";
  CMP_OV.forEach(m=>{if(oa[m.k]==null&&ob[m.k]==null)return;const t=kpi(m.l,fmtM(m,ob[m.k]),"","");const d=t.querySelector(".d");d.textContent="";d.appendChild(deltaEl(m,null,oa[m.k],ob[m.k]));kp.appendChild(t)});
  kp.hidden=!kp.children.length;
  // rows
  const RA=cmpRows(A),RB=cmpRows(B);
  // gains and slips
  const ch=[];Object.keys(RB).forEach(c=>{if(!RA[c])return;const w=Math.min(1,Math.sqrt(Math.min(RA[c].n||5,RB[c].n||5)/5));
    CMP_METRICS.forEach(m=>{const a=RA[c][m.k],b=RB[c][m.k];const g=cmpBetter(m,c,a,b);if(!g)return;ch.push({c,m,a,b,z:g/CMP_SCALE[m.k]*w})})});
  const pick=(list)=>{const per={};return list.filter(x=>{per[x.c]=(per[x.c]||0)+1;return per[x.c]<=2}).slice(0,4)};
  const ups=pick(ch.filter(x=>x.z>=0.5).sort((a,b)=>b.z-a.z)),downs=pick(ch.filter(x=>x.z<=-0.5).sort((a,b)=>a.z-b.z));
  const card=x=>({sev:x.z>0?"good":"warn",t:`${x.c} ${x.m.l.replace(" °","").toLowerCase()}: ${fmtM(x.m,x.a)} → ${fmtM(x.m,x.b)}`,ev:`${RA[x.c].n||"–"} shots before, ${RB[x.c].n||"–"} after`});
  const up=$("#cmpUp"),dn=$("#cmpDown");up.textContent="";dn.textContent="";
  if(ups.length)renderCards(up,ups.map(card));else up.innerHTML='<div class="empty">No clear gains yet.</div>';
  if(downs.length)renderCards(dn,downs.map(card));else dn.innerHTML='<div class="empty">Nothing slipped.</div>';
  // table
  const box=$("#cmpTable");box.textContent="";const clubsB=Object.keys(RB).sort((a,b)=>idx(a)-idx(b));const allClubs=[...new Set([...Object.keys(RA),...clubsB])].sort((a,b)=>idx(a)-idx(b));
  const t=document.createElement("table");const hr=document.createElement("tr");["Club",...CMP_METRICS.map(m=>m.l)].forEach(h=>{const th=document.createElement("th");th.textContent=h;hr.appendChild(th)});const thd=document.createElement("thead");thd.appendChild(hr);t.appendChild(thd);
  const tb=document.createElement("tbody");clubsB.forEach(c=>{const tr=document.createElement("tr");const td0=document.createElement("td");td0.innerHTML='<span class="sw"></span>';td0.firstChild.style.background=clubColor(c,allClubs);td0.appendChild(document.createTextNode(c));tr.appendChild(td0);
    CMP_METRICS.forEach(m=>{const td=document.createElement("td");const v=document.createElement("div");v.textContent=fmtM(m,RB[c][m.k]);td.appendChild(v);td.appendChild(deltaEl(m,c,RA[c]?RA[c][m.k]:null,RB[c][m.k]));tr.appendChild(td)});tb.appendChild(tr)});
  t.appendChild(tb);box.appendChild(t);
  const gone=Object.keys(RA).filter(c=>!RB[c]);$("#cmpTableNote").textContent=gone.length?`Not hit in the later session: ${gone.join(", ")}.`:"";
  // overlays
  const ovOk=hasShots(A)&&hasShots(B);$("#cmpOverlay").hidden=!ovOk;if(!ovOk)return;
  const both=allClubs.filter(c=>A.shots.some(x=>x.club===c)&&B.shots.some(x=>x.club===c));if(cmpClub!=="all"&&!both.includes(cmpClub))cmpClub="all";
  const chips=$("#cmpChips");chips.textContent="";[["all","All clubs"],...both.map(c=>[c,c])].forEach(([v,l])=>{const b=document.createElement("button");b.type="button";b.className="chip-btn";b.setAttribute("aria-pressed",cmpClub===v);
    if(v!=="all"){const i=document.createElement("i");i.style.background=clubColor(v,allClubs);b.appendChild(i)}b.appendChild(document.createTextNode(l));b.addEventListener("click",()=>{cmpClub=v;renderCompare()});chips.appendChild(b)});
  drawCmpDisp(A,B,allClubs,both);drawCmpFaces(A,B,allClubs,both);
}
$("#cmpA").addEventListener("change",e=>{cmpA=e.target.value;renderCompare()});
$("#cmpB").addEventListener("change",e=>{cmpB=e.target.value;renderCompare()});
function drawCmpDisp(A,B,clubs,both){
  const box=$("#cmpDisp");box.textContent="";const rd=$("#cmpRead");const sel=c=>cmpClub==="all"?both.includes(c):c===cmpClub;
  const sa=A.shots.filter(x=>sel(x.club)&&x.carry!=null&&x.off!=null),sb=B.shots.filter(x=>sel(x.club)&&x.carry!=null&&x.off!=null);const all=sa.concat(sb);
  if(!all.length)return emptyBox(box,"No shots to compare.");
  const W=480,H=440,pL=42,pR=12,pT=12,pB=30;const maxC=Math.max(...all.map(s=>s.carry));const minC=cmpClub==="all"?0:Math.max(0,Math.min(...all.map(s=>s.carry))-20);
  const yT=niceTicks(minC,maxC*1.04,5);const y0=yT[0],y1=yT[yT.length-1];const xr=Math.max(15,...all.map(s=>Math.abs(s.off)))*1.12;const xT=niceTicks(-xr,xr,4);const xm=Math.max(Math.abs(xT[0]),xT[xT.length-1]);
  const s=svg(W,H,620);const X=v=>pL+(v+xm)/(2*xm)*(W-pL-pR);const Y=v=>H-pB-(v-y0)/(y1-y0)*(H-pT-pB);
  el("rect",{x:X(-10),y:pT,width:X(10)-X(-10),height:H-pT-pB,fill:"rgba(111,211,154,.08)"},s);
  yT.forEach(t=>{el("line",{x1:pL,x2:W-pR,y1:Y(t),y2:Y(t),stroke:"var(--line)"},s);el("text",{x:pL-6,y:Y(t)+4,"text-anchor":"end"},s,t)});
  xT.forEach(t=>el("text",{x:X(t),y:H-pB+16,"text-anchor":"middle"},s,t>0?"R"+t:t<0?"L"+(-t):"0"));
  el("line",{x1:X(0),x2:X(0),y1:pT,y2:H-pB,stroke:"var(--faint)","stroke-dasharray":"3 4"},s);
  sa.forEach(x=>{const c=el("circle",{cx:X(x.off),cy:Y(x.carry),r:5,fill:"none",stroke:clubColor(x.club,clubs),"stroke-width":1.6,"stroke-opacity":.75},s);bindRead(c,rd,"Before · "+shotLine(x))});
  sb.forEach(x=>{const c=el("circle",{cx:X(x.off),cy:Y(x.carry),r:5.5,fill:clubColor(x.club,clubs),"fill-opacity":.95,stroke:"#08110D","stroke-width":1.2},s);bindRead(c,rd,"After · "+shotLine(x))});
  [...new Set(sb.map(x=>x.club))].forEach(c=>{const pa=sa.filter(x=>x.club===c),pb=sb.filter(x=>x.club===c);if(!pa.length||!pb.length)return;
    const a=[X(mean(vals(pa,"off"))),Y(mean(vals(pa,"carry")))],b=[X(mean(vals(pb,"off"))),Y(mean(vals(pb,"carry")))];
    el("circle",{cx:a[0],cy:a[1],r:8,fill:"none",stroke:"var(--muted)","stroke-width":1.6,"stroke-dasharray":"3 2"},s);
    el("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:"var(--ink)","stroke-width":1.6},s);
    el("circle",{cx:b[0],cy:b[1],r:9,fill:"none",stroke:"var(--ink)","stroke-width":2},s);
    el("text",{x:b[0]+12,y:b[1]-8,style:"fill:var(--ink);font-weight:500"},s,c)});
  box.appendChild(s);
}
function drawCmpFaces(A,B,clubs,both){
  const box=$("#cmpFaces");box.textContent="";const rd=$("#cmpRead");const cl=cmpClub==="all"?both:[cmpClub];
  box.style.gridTemplateColumns=cl.length===1?"minmax(0,1fr)":"repeat(auto-fill,minmax(200px,1fr))";
  cl.forEach(c=>{const pa=A.shots.filter(x=>x.club===c),pb=B.shots.filter(x=>x.club===c);if(!pa.some(x=>x.ix!=null)&&!pb.some(x=>x.ix!=null))return;
    const fig=document.createElement("figure");const cap=document.createElement("figcaption");const b=document.createElement("b");b.textContent=c;cap.appendChild(b);fig.appendChild(cap);
    fig.appendChild(faceSvg(c,pb,cl.length===1?440:240,rd,pa));
    const info=document.createElement("figcaption");info.textContent=`${heelToe(mean(vals(pa,"ix")))} → ${heelToe(mean(vals(pb,"ix")))}`;fig.appendChild(info);box.appendChild(fig)});
  if(!box.children.length)box.innerHTML='<div class="empty">No strike data for these clubs.</div>';
}

