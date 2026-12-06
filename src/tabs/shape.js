/* =========================================================
   SHAPE
   ========================================================= */
function renderShape(){
  const s=cur();const clubs=clubsOf(s);const shots=inView(s);
  if(!hasShots(s)){noShotsNote($("#shapeMatrix"));noShotsNote($("#ftpChart"));$("#ftpRead").textContent="";$("#clsChart").textContent=""}
  else{drawShape(shots);drawFtp(shots,clubs);drawCls(shots)}
  if(hasShots(s))drawMisses(s,shots,clubs);else noShotsNote($("#misses"));
  drawDispersion(shots,clubs);
}
function drawShape(shots){
  const m=$("#shapeMatrix");m.textContent="";const cnt={};let n=0;
  shots.forEach(s=>{const a=startDir(s),b=curveDir(s);if(a&&b){cnt[a+b]=(cnt[a+b]||0)+1;n++}});
  if(!n){m.innerHTML='<div class="empty" style="grid-column:1/-1">No launch direction data.</div>';return}
  const max=Math.max(...Object.values(cnt));const add=(cls,txt)=>{const d=document.createElement("div");d.className=cls;d.textContent=txt;m.appendChild(d)};
  add("hd","");["Curves left","No curve","Curves right"].forEach(t=>add("hd",t));
  const rows=R()?[["pull","Starts left"],["straight","On line"],["push","Starts right"]]:[["push","Starts left"],["straight","On line"],["pull","Starts right"]];
  const cols=R()?["draw","straight","fade"]:["fade","straight","draw"];
  rows.forEach(([r,lab])=>{add("rh",lab);cols.forEach(c=>{const v=cnt[r+c]||0;const d=document.createElement("div");d.className="cell"+(r==="straight"&&c==="straight"?" target":"");const a=v/max;
    d.style.background=v?`color-mix(in srgb, var(--turf-lit) ${Math.round(8+a*44)}%, var(--surface2))`:"var(--bg2)";if(a>0.55)d.style.color="var(--accent-ink)";
    d.innerHTML="<b></b><span></span>";d.querySelector("b").textContent=v;d.querySelector("span").textContent=SHAPE_NAME[r][c];m.appendChild(d)})});
}
function drawFtp(shots,clubs){
  const box=$("#ftpChart");box.textContent="";const rd=$("#ftpRead");rd.textContent="";
  const sh=shots.filter(s=>s.ftp!=null&&s.ftt!=null);if(!sh.length)return emptyBox(box,"No face and path data.");
  const W=420,H=340,pad=40;const lim=Math.max(6,...sh.map(s=>Math.max(Math.abs(s.ftp),Math.abs(s.ftt))))*1.1;const t=niceTicks(-lim,lim,4);const L=Math.max(Math.abs(t[0]),t[t.length-1]);
  const s=svg(W,H,520);const X=v=>pad+(v+L)/(2*L)*(W-pad-14);const Y=v=>(H-pad)-(v+L)/(2*L)*(H-pad-12);
  el("rect",{x:X(-2),y:Y(1.5),width:X(2)-X(-2),height:Y(-1.5)-Y(1.5),fill:"var(--zone)",stroke:"var(--accent)","stroke-opacity":.7,"stroke-dasharray":"3 3",rx:4},s);
  t.forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:12,y2:H-pad,stroke:"var(--line)"},s);el("line",{x1:pad,x2:W-14,y1:Y(v),y2:Y(v),stroke:"var(--line)"},s);el("text",{x:X(v),y:H-pad+14,"text-anchor":"middle"},s,v);el("text",{x:pad-6,y:Y(v)+4,"text-anchor":"end"},s,v)});
  el("line",{x1:X(0),x2:X(0),y1:12,y2:H-pad,stroke:"var(--faint)"},s);el("line",{x1:pad,x2:W-14,y1:Y(0),y2:Y(0),stroke:"var(--faint)"},s);
  el("text",{x:(W+pad)/2,y:H-6,"text-anchor":"middle"},s,R()?"← draw spin · face to path · fade spin →":"← fade spin · face to path · draw spin →");
  el("text",{x:11,y:(H-pad)/2,"text-anchor":"middle",transform:`rotate(-90 11 ${(H-pad)/2})`},s,"← left · face to target · right →");
  sh.forEach(x=>{const c=el("circle",{cx:X(x.ftp),cy:Y(x.ftt),r:5.5,fill:clubColor(x.club,clubs),"fill-opacity":.9,stroke:"var(--bg)","stroke-width":1.2},s);bindRead(c,rd,shotLine(x))});
  box.appendChild(s);const inBox=sh.filter(x=>Math.abs(x.ftp)<=2&&Math.abs(x.ftt)<=1.5).length;rd.textContent=`${inBox} of ${sh.length} shots inside the straight-shot window. Tap a dot for details.`;
}
function drawDispersion(shots,clubs){
  const box=$("#dispChart");box.textContent="";const rd=$("#dispRead");rd.textContent="Tap a dot for that shot.";
  const sh=shots.filter(s=>s.carry!=null&&s.off!=null);if(!sh.length)return emptyBox(box,"No carry and offline data.");
  const W=760,H=460,pL=44,pR=14,pT=12,pB=30;
  const maxC=Math.max(...sh.map(s=>s.carry));const minC=club==="all"?0:Math.max(0,Math.min(...sh.map(s=>s.carry))-25);
  const yT=niceTicks(minC,maxC*1.04,5);const y0=yT[0],y1=yT[yT.length-1];
  const xr=Math.max(15,...sh.map(s=>Math.abs(s.off)))*1.15;const xT=niceTicks(-xr,xr,4);const xm=Math.max(Math.abs(xT[0]),xT[xT.length-1]);
  const s=svg(W,H,900);const X=v=>pL+(v+xm)/(2*xm)*(W-pL-pR);const Y=v=>H-pB-(v-y0)/(y1-y0)*(H-pT-pB);
  el("rect",{x:X(-10),y:pT,width:X(10)-X(-10),height:H-pT-pB,fill:"var(--zone)"},s);
  yT.forEach(t=>{el("line",{x1:pL,x2:W-pR,y1:Y(t),y2:Y(t),stroke:"var(--line)"},s);el("text",{x:pL-6,y:Y(t)+4,"text-anchor":"end"},s,t)});
  xT.forEach(t=>el("text",{x:X(t),y:H-pB+16,"text-anchor":"middle"},s,t>0?"R"+t:t<0?"L"+(-t):"0"));
  el("line",{x1:X(0),x2:X(0),y1:pT,y2:H-pB,stroke:"var(--faint)","stroke-dasharray":"3 4"},s);el("text",{x:X(10)+4,y:pT+12},s,"±10 yd");
  const cl=[...new Set(sh.map(x=>x.club))];
  cl.forEach(c=>{const ss=sh.filter(x=>x.club===c);const mx=mean(vals(ss,"off")),my=mean(vals(ss,"carry"));const sx=sd(vals(ss,"off")),sy=sd(vals(ss,"carry"));const col=clubColor(c,clubs);
    if(sx&&sy)el("ellipse",{cx:X(mx),cy:Y(my),rx:Math.abs(X(mx+sx)-X(mx)),ry:Math.abs(Y(my+sy)-Y(my)),fill:col,"fill-opacity":.08,stroke:col,"stroke-opacity":.55,"stroke-dasharray":"4 3"},s)});
  sh.forEach(x=>{const c=el("circle",{cx:X(x.off),cy:Y(x.carry),r:5.5,fill:clubColor(x.club,clubs),"fill-opacity":.9,stroke:"var(--bg)","stroke-width":1.2},s);bindRead(c,rd,shotLine(x))});
  cl.forEach(c=>{const ss=sh.filter(x=>x.club===c);const mx=mean(vals(ss,"off")),my=mean(vals(ss,"carry"));el("circle",{cx:X(mx),cy:Y(my),r:9,fill:"none",stroke:"var(--ink)","stroke-width":2},s);el("text",{x:X(mx)+12,y:Y(my)-9,style:"fill:var(--ink);font-weight:500"},s,c)});
  box.appendChild(s);
  const lg=$("#dispLegend");lg.textContent="";cl.forEach(c=>{const ss=sh.filter(x=>x.club===c);const sp=document.createElement("span");sp.innerHTML="<i></i>";sp.firstChild.style.background=clubColor(c,clubs);const sc=sd(vals(ss,"carry")),so=sd(vals(ss,"off"));sp.appendChild(document.createTextNode(`${c}: ${mean(vals(ss,"carry")).toFixed(0)}${sc!=null?" ±"+sc.toFixed(0):""} carry, ${lr(mean(vals(ss,"off")))}${so!=null?" ±"+so.toFixed(0):""}`));lg.appendChild(sp)});
}
function drawCls(shots){
  const box=$("#clsChart");box.textContent="";const cnt={};shots.forEach(s=>{if(s.cls)cnt[s.cls]=(cnt[s.cls]||0)+1});
  const rows=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);if(!rows.length)return emptyBox(box,"No Trackman labels in this file.");
  const W=600,rh=26,lab=120,H=rows.length*rh+8;const max=rows[0][1];const s=svg(W,H,760);
  const tone=n=>/straight/i.test(n)&&!/pull|push/i.test(n)?"var(--good)":/huge|hook|slice/i.test(n)?"var(--bad)":/pull|push/i.test(n)?"var(--warn)":"var(--info)";
  rows.forEach(([n,v],i)=>{const y=4+i*rh;el("text",{x:lab-8,y:y+rh/2+4,"text-anchor":"end",style:"fill:var(--ink)"},s,n);el("rect",{x:lab,y:y+5,width:Math.max(3,(W-lab-40)*v/max),height:rh-10,rx:4,fill:tone(n)},s);el("text",{x:lab+(W-lab-40)*v/max+6,y:y+rh/2+4},s,v)});
  box.appendChild(s);
}

