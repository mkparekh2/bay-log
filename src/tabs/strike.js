/* =========================================================
   STRIKE
   ========================================================= */
function noShotsNote(box){box.innerHTML='<div class="empty" style="padding:24px 8px">This session was logged as averages, so per-shot views aren\'t available. Import a CSV to see every shot.</div>'}
function faceSvg(c,ss,size,rd,ghost){
  const drv=kind(c)==="driver"||kind(c)==="wood";const fw=drv?120:80,fh=drv?60:50;
  const W=size,H=Math.round(size*(drv?0.6:0.7));const sc=(W-28)/fw;const cx=W/2,cy=H/2;
  const s=svg(W,H,size);const X=v=>cx+v*sc,Y=v=>cy-v*sc;
  const defs=el("defs",{},s);const gid="fg"+Math.random().toString(36).slice(2,7);const g=el("linearGradient",{id:gid,x1:0,y1:0,x2:0,y2:1},defs);el("stop",{offset:"0","stop-color":"#2A3B33"},g);el("stop",{offset:"1","stop-color":"#16231D"},g);
  if(drv){el("rect",{x:X(-fw/2),y:Y(fh/2),width:fw*sc,height:fh*sc,rx:fh*sc*0.45,fill:`url(#${gid})`,stroke:"#3E5A4B","stroke-width":1.5},s);
    for(let gx=-40;gx<=40;gx+=20)el("line",{x1:X(gx),x2:X(gx),y1:Y(fh/2-8),y2:Y(-fh/2+8),stroke:"rgba(238,245,239,.05)"},s)}
  else{const p=[[-fw/2,-fh/2+2],[fw/2,-fh/2],[fw/2-4,fh/2],[-fw/2+10,fh/2-14]];el("path",{d:"M"+p.map(q=>X(q[0])+" "+Y(q[1])).join(" L")+" Z",fill:`url(#${gid})`,stroke:"#3E5A4B","stroke-width":1.5,"stroke-linejoin":"round"},s);
    for(let gr=-fh/2+6;gr<fh/2-8;gr+=5)el("line",{x1:X(-fw/2+12),x2:X(fw/2-8),y1:Y(gr),y2:Y(gr),stroke:"rgba(238,245,239,.07)","stroke-width":.8},s)}
  el("circle",{cx:X(0),cy:Y(0),r:Math.max(5,7*sc),fill:"rgba(111,211,154,.08)",stroke:"var(--turf-lit)","stroke-width":1.2,"stroke-dasharray":"2 2"},s);
  el("text",{x:6,y:H-6,style:"font-size:10px"},s,"HEEL");el("text",{x:W-6,y:H-6,"text-anchor":"end",style:"font-size:10px"},s,"TOE");
  const gp=(ghost||[]).filter(x=>x.ix!=null&&x.iy!=null);
  gp.forEach(x=>{const g=el("circle",{cx:Math.max(5,Math.min(W-5,X(x.ix))),cy:Math.max(5,Math.min(H-5,Y(x.iy))),r:size>320?6.5:5.5,fill:"none",stroke:"var(--muted)","stroke-width":1.5},s);if(rd)bindRead(g,rd,"Before · "+shotLine(x))});
  const pts=ss.filter(x=>x.ix!=null&&x.iy!=null);
  pts.forEach(x=>{const col=sevColor(strikeSev(x.club,x.smash));const px=Math.max(5,Math.min(W-5,X(x.ix))),py=Math.max(5,Math.min(H-5,Y(x.iy)));
    const c2=el("circle",{cx:px,cy:py,r:size>320?7:6,fill:col,"fill-opacity":.9,stroke:"#08110D","stroke-width":1.2},s);if(rd)bindRead(c2,rd,shotLine(x));
    if(!ghost)el("text",{x:px+8,y:py-6,style:"fill:var(--ink);font-size:10px;pointer-events:none"},s,x.n)});
  let ga=null;if(gp.length){ga=[X(mean(vals(gp,"ix"))),Y(mean(vals(gp,"iy")))];el("path",{d:`M${ga[0]-8} ${ga[1]}H${ga[0]+8}M${ga[0]} ${ga[1]-8}V${ga[1]+8}`,stroke:"var(--muted)","stroke-width":2,"stroke-dasharray":"2 2"},s)}
  if(pts.length){const a=X(mean(vals(pts,"ix"))),b=Y(mean(vals(pts,"iy")));if(ga)el("line",{x1:ga[0],y1:ga[1],x2:a,y2:b,stroke:"var(--accent)","stroke-width":2},s);el("path",{d:`M${a-8} ${b}H${a+8}M${a} ${b-8}V${b+8}`,stroke:"var(--ink)","stroke-width":2.2},s)}
  return s;
}
function renderStrike(){
  const s=cur();const box=$("#faces");box.textContent="";const rd=$("#faceRead");rd.textContent="";
  if(!hasShots(s)){noShotsNote(box);emptyBox($("#strikeCarry"),"");$("#strikeCarry").textContent="";noShotsNote($("#lpChart"));return}
  const clubs=clubsOf(s);const shots=inView(s);const cl=club==="all"?clubs:[club];const big=cl.length===1;box.style.gridTemplateColumns=big?"minmax(0,1fr)":"";
  cl.forEach(c=>{const ss=shots.filter(x=>x.club===c);if(!ss.length)return;const fig=document.createElement("figure");
    const cap=document.createElement("figcaption");const b=document.createElement("b");b.textContent=c;cap.appendChild(b);
    fig.appendChild(cap);fig.appendChild(faceSvg(c,ss,big?520:300,rd));
    const info=document.createElement("figcaption");const mx=mean(vals(ss,"ix")),my=mean(vals(ss,"iy"));const miss=ss.filter(x=>x.ix==null||x.iy==null).map(x=>"#"+x.n);
    info.textContent=`avg ${heelToe(mx)}, ${hiLo(my)} · smash ${f(mean(vals(ss,"smash")),2)}`+(miss.length?` · not measured: ${miss.join(", ")}`:"");fig.appendChild(info);box.appendChild(fig)});
  rd.textContent=big?"Tap a dot for that shot.":"Tap a dot for that shot, or a club above for a bigger face.";
  drawStrikeCarry(shots,clubs);drawLowPoint(s,clubs);
}
function drawStrikeCarry(shots,clubs){
  const box=$("#strikeCarry");box.textContent="";const rd=$("#scRead");rd.textContent="";
  const cl=club==="all"?clubs:[club];const sh=shots.filter(x=>x.ix!=null&&x.carry!=null);if(!sh.length)return emptyBox(box,"No strike data.");
  // carry as % of that club's best carry, so clubs share one axis
  const best={};cl.forEach(c=>{best[c]=Math.max(...vals(shots.filter(x=>x.club===c),"carry"))});
  const single=cl.length===1;const yv=x=>single?x.carry:x.carry/best[x.club]*100;
  const W=460,H=300,pL=46,pR=30,pT=12,pB=34;const xs=vals(sh,"ix");const xl=Math.max(15,...xs.map(Math.abs))*1.08;const xt=niceTicks(-xl,xl,4);const xm=Math.max(Math.abs(xt[0]),xt[xt.length-1]);
  const ys=sh.map(yv);const yt=niceTicks(Math.min(...ys)-(single?5:3),Math.max(...ys)+(single?3:1),4);
  const X=v=>pL+(v+xm)/(2*xm)*(W-pL-pR),Y=v=>H-pB-(v-yt[0])/(yt[yt.length-1]-yt[0])*(H-pT-pB);const s=svg(W,H,620);
  el("rect",{x:X(-6),y:pT,width:X(6)-X(-6),height:H-pT-pB,fill:"rgba(111,211,154,.08)"},s);
  xt.forEach((v,i)=>{el("line",{x1:X(v),x2:X(v),y1:pT,y2:H-pB,stroke:"var(--line)"},s);el("text",{x:X(v),y:H-pB+14,"text-anchor":i===0?"start":i===xt.length-1?"end":"middle"},s,v===0?"0":Math.abs(v)+(v<0?" heel":" toe"))});
  yt.forEach(v=>{el("line",{x1:pL,x2:W-pR,y1:Y(v),y2:Y(v),stroke:"var(--line)"},s);el("text",{x:pL-6,y:Y(v)+4,"text-anchor":"end"},s,single?v:v+"%")});
  el("text",{x:(W+pL)/2,y:H-4,"text-anchor":"middle"},s,"Strike position (mm)");
  sh.forEach(x=>{const c=el("circle",{cx:X(x.ix),cy:Y(yv(x)),r:5.5,fill:clubColor(x.club,clubs),"fill-opacity":.9,stroke:"#08110D","stroke-width":1.2},s);bindRead(c,rd,shotLine(x))});
  box.appendChild(s);rd.textContent=single?"Carry in yards. Tap a dot for that shot.":"Carry shown as % of each club's longest shot, so all clubs fit one scale. Tap a dot.";
}
function drawLowPoint(sess,clubs){
  const box=$("#lpChart");box.textContent="";const cl=(club==="all"?clubs:[club]).filter(c=>sess.shots.some(s=>s.club===c&&(s.lpd!=null||s.dloft!=null)));
  if(!cl.length)return emptyBox(box,"No low point or loft data.");
  const W=460,rh=32,lab=54,top=26,H=top+cl.length*rh+30,mid=lab+(W-lab-150)/2,half=(W-lab-150)/2-6;const s=svg(W,H,620);
  const X=v=>mid+Math.max(-5,Math.min(5,v))/5*half;
  el("text",{x:mid,y:12,"text-anchor":"middle",style:"fill:var(--ink);font-weight:500"},s,"Low point (in)");el("text",{x:W-72,y:12,"text-anchor":"middle",style:"fill:var(--ink);font-weight:500"},s,"Delivered loft");
  el("rect",{x:X(0),y:top-4,width:X(4)-X(0),height:H-top-24,fill:"rgba(111,211,154,.07)"},s);
  el("line",{x1:mid,x2:mid,y1:top-4,y2:H-24,stroke:"var(--ink)","stroke-width":2},s);el("circle",{cx:mid,cy:H-20,r:4,fill:"var(--ink)"},s);
  el("text",{x:X(-5),y:H-6},s,"behind ball");el("text",{x:X(5),y:H-6,"text-anchor":"end"},s,"ahead");
  cl.forEach((c,r)=>{const ss=sess.shots.filter(x=>x.club===c);const y=top+r*rh+rh/2;el("text",{x:lab-6,y:y+4,"text-anchor":"end",style:"fill:var(--ink);font-weight:500"},s,c);
    const lv=vals(ss,"lpd");lv.forEach(v=>el("circle",{cx:X(v),cy:y,r:3.2,fill:clubColor(c,clubs),"fill-opacity":.5},s));
    if(lv.length)el("circle",{cx:X(mean(lv)),cy:y,r:6.5,fill:clubColor(c,clubs),stroke:"#08110D","stroke-width":1.5},s);
    const dl=mean(vals(ss,"dloft")),aoa=mean(vals(ss,"aoa"));el("text",{x:W-72,y:y+4,"text-anchor":"middle",style:"fill:var(--ink)"},s,dl==null?"–":`${dl.toFixed(1)}°${aoa!=null?` · spin loft ${(dl-aoa).toFixed(0)}°`:""}`)});
  box.appendChild(s);
}

