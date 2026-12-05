/* =========================================================
   NUMBERS
   ========================================================= */
function renderNumbers(){
  const s=cur();const clubs=clubsOf(s);drawTargets(s,clubs);
  if(!hasShots(s)){["#deliveryChart","#lsChart","#seqChart"].forEach(q=>noShotsNote($(q)));$("#lsRead").textContent="";$("#seqRead").textContent="";drawAvgTableFrom((s.clubs||[]).map(enrich),clubs);$("#allShots").hidden=true;return}
  $("#allShots").hidden=false;const shots=inView(s);
  drawDelivery(s,clubs);drawLaunchSpin(shots,clubs);drawSeq(shots,clubs);
  drawAvgTableFrom(BayParse.aggregate(s.shots),clubs);drawShotTable(shots,clubs);
}
function drawDelivery(sess,clubs){
  const box=$("#deliveryChart");box.textContent="";
  const cl=club==="all"?clubs:[club];const mets=[["aoa","Attack"],["path","Path"],["ftt","Face"],["ftp","Face→path"]];
  const rowH=28,top=28,colW=120,lab=50,W=lab+colW*4+8,H=top+cl.length*rowH+8;const s=svg(W,H,620);
  const rng=10;const X=(i,v)=>lab+i*colW+6+(Math.max(-rng,Math.min(rng,v))+rng)/(2*rng)*(colW-12);
  mets.forEach(([k,l],i)=>{el("text",{x:lab+i*colW+colW/2,y:12,"text-anchor":"middle",style:"fill:var(--ink);font-weight:500"},s,l);
    el("line",{x1:X(i,0),x2:X(i,0),y1:top-6,y2:H-6,stroke:"var(--faint)","stroke-dasharray":"2 3"},s);
    el("text",{x:X(i,-rng),y:top-9,style:"font-size:9.5px"},s,"−10");el("text",{x:X(i,rng),y:top-9,"text-anchor":"end",style:"font-size:9.5px"},s,"+10")});
  cl.forEach((c,r)=>{const ss=sess.shots.filter(x=>x.club===c);const y=top+r*rowH+rowH/2;
    el("text",{x:lab-6,y:y+4,"text-anchor":"end",style:"fill:var(--ink);font-weight:500"},s,c);
    mets.forEach(([k],i)=>{const v=vals(ss,k);if(!v.length)return;const m=mean(v),d=sd(v)||0;
      const band=k==="aoa"?aoaBand(c):k==="path"?[-2,3]:[-2,2];el("rect",{x:X(i,band[0]),y:y-9,width:X(i,band[1])-X(i,band[0]),height:18,fill:"rgba(111,211,154,.12)",rx:4},s);
      el("line",{x1:X(i,m-d),x2:X(i,m+d),y1:y,y2:y,stroke:clubColor(c,clubs),"stroke-width":3.5,"stroke-linecap":"round","stroke-opacity":.5},s);
      const dot=el("circle",{cx:X(i,m),cy:y,r:5.5,fill:clubColor(c,clubs),stroke:"#08110D","stroke-width":1.5},s);el("title",{},dot,`${c}: ${m.toFixed(1)}° ±${d.toFixed(1)}`)})});
  box.appendChild(s);const note=document.createElement("div");note.className="readout";note.textContent="Negative = left / closed / out-to-in / hitting down. Positive = right / open / in-to-out / hitting up.";box.appendChild(note);
}
function drawLaunchSpin(shots,clubs){
  const box=$("#lsChart");box.textContent="";const rd=$("#lsRead");rd.textContent="";
  const sh=shots.filter(s=>s.vla!=null&&s.spin!=null);if(!sh.length)return emptyBox(box,"No launch and spin data.");
  const W=460,H=320,pL=50,pR=14,pT=12,pB=34;const xt=niceTicks(Math.min(...sh.map(s=>s.vla))-2,Math.max(...sh.map(s=>s.vla))+2,5),yt=niceTicks(Math.min(...sh.map(s=>s.spin))*0.9,Math.max(...sh.map(s=>s.spin))*1.05,5);
  const X=v=>pL+(v-xt[0])/(xt[xt.length-1]-xt[0])*(W-pL-pR),Y=v=>H-pB-(v-yt[0])/(yt[yt.length-1]-yt[0])*(H-pT-pB);const s=svg(W,H,620);
  xt.forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:pT,y2:H-pB,stroke:"var(--line)"},s);el("text",{x:X(v),y:H-pB+14,"text-anchor":"middle"},s,v+"°")});
  yt.forEach(v=>{el("line",{x1:pL,x2:W-pR,y1:Y(v),y2:Y(v),stroke:"var(--line)"},s);el("text",{x:pL-6,y:Y(v)+4,"text-anchor":"end"},s,v>=1000?(v/1000)+"k":v)});
  el("text",{x:(W+pL)/2,y:H-4,"text-anchor":"middle"},s,"Launch angle · spin rpm");
  sh.forEach(x=>{const c=el("circle",{cx:X(x.vla),cy:Y(x.spin),r:5.5,fill:clubColor(x.club,clubs),"fill-opacity":.9,stroke:"#08110D","stroke-width":1.2},s);bindRead(c,rd,`#${x.n} ${x.club} · launch ${f(x.vla,1)}° · spin ${f(x.spin)} rpm · delivered loft ${f(x.dloft,1)}° · attack ${f(x.aoa,1)}° · carry ${f(x.carry)}`)});
  box.appendChild(s);rd.textContent="Tap a dot for that shot.";
}
function drawSeq(shots,clubs){
  const box=$("#seqChart");box.textContent="";const rd=$("#seqRead");rd.textContent="";
  const sh=shots.filter(s=>s.carry!=null).slice().sort((a,b)=>a.n-b.n);if(!sh.length)return emptyBox(box,"No shots.");
  const W=Math.max(560,sh.length*20+80),H=300,pL=44,pR=12,top=14,cH=170,gap=16,oH=80;const s=svg(W,H,W);s.style.maxWidth="none";s.setAttribute("width",W);
  const ct=niceTicks(club==="all"?0:Math.min(...sh.map(x=>x.carry))-10,Math.max(...sh.map(x=>x.carry)),4);const om=Math.max(10,...sh.map(x=>Math.abs(x.off||0)));
  const step=(W-pL-pR-16)/Math.max(1,sh.length-1);const X=i=>pL+8+i*step;const Yc=v=>top+cH-(v-ct[0])/(ct[ct.length-1]-ct[0])*cH;const oy0=top+cH+gap+oH/2;const Yo=v=>oy0-v/om*(oH/2);
  ct.forEach(v=>{el("line",{x1:pL,x2:W-pR,y1:Yc(v),y2:Yc(v),stroke:"var(--line)"},s);el("text",{x:pL-6,y:Yc(v)+4,"text-anchor":"end"},s,v)});
  el("line",{x1:pL,x2:W-pR,y1:oy0,y2:oy0,stroke:"var(--faint)"},s);el("text",{x:pL-6,y:oy0-oH/2+10,"text-anchor":"end"},s,"R");el("text",{x:pL-6,y:oy0+oH/2,"text-anchor":"end"},s,"L");
  let prev=null;sh.forEach((x,i)=>{if(prev!==x.club&&i>0)el("line",{x1:X(i)-step/2,x2:X(i)-step/2,y1:top,y2:H-6,stroke:"var(--line2)","stroke-dasharray":"2 3"},s);
    if(prev!==x.club)el("text",{x:X(i),y:top+2,style:"fill:var(--ink);font-weight:500"},s,x.club);prev=x.club;const col=clubColor(x.club,clubs);
    if(x.off!=null){const y=Yo(x.off);el("rect",{x:X(i)-4,y:Math.min(y,oy0),width:8,height:Math.max(1,Math.abs(y-oy0)),fill:col,"fill-opacity":.7,rx:2},s)}
    const c=el("circle",{cx:X(i),cy:Yc(x.carry),r:5.5,fill:col,stroke:"#08110D","stroke-width":1.2},s);bindRead(c,rd,shotLine(x))});
  box.appendChild(s);rd.textContent="Scroll sideways on a phone. Tap a dot for that shot.";
}
const AVGCOLS=[["shots","n",0,false],["carry","Carry",0,true],["total","Total",0,true],["offline","Offline",1,true,"lr"],["ballSpeed","Ball",1,true],["clubSpeed","Club",1,true],["smash","Smash",2,true],["launch","Launch",1,true],["spin","Spin",0,true],["aoa","Attack",1,true],["path","Path",1,true],["face","Face",1,true],["ftp","F→P",1,true],["dloft","Dyn loft",1,true],["spinloft","Spin loft",1,false],["height","Peak ft",0,false],["land","Land°",0,false],["lpd","Low pt in",1,false],["ix","Strike X",0,true,"ht"],["iy","Strike Y",0,true,"hl"],["score","Score",0,false]];
function drawAvgTableFrom(ag,clubs){
  const box=$("#avgTable");box.textContent="";ag=ag.slice().sort((a,b)=>idx(a.club)-idx(b.club)).filter(c=>club==="all"||c.club===club);
  const t=document.createElement("table");const hr=document.createElement("tr");const h0=document.createElement("th");h0.textContent="Club";hr.appendChild(h0);AVGCOLS.forEach(c=>{const th=document.createElement("th");th.textContent=c[1];hr.appendChild(th)});const th=document.createElement("thead");th.appendChild(hr);t.appendChild(th);
  const tb=document.createElement("tbody");ag.forEach(c=>{c.spinloft=c.dloft!=null&&c.aoa!=null?c.dloft-c.aoa:null;const tr=document.createElement("tr");const td=document.createElement("td");td.innerHTML='<span class="sw"></span>';td.firstChild.style.background=clubColor(c.club,clubs);td.appendChild(document.createTextNode(c.club));tr.appendChild(td);
    AVGCOLS.forEach(([k,,d,hasSd,fmt])=>{const td=document.createElement("td");const v=c[k];td.textContent=fmt==="lr"?lr(v):fmt==="ht"?heelToe(v):fmt==="hl"?hiLo(v):f(v,d);const sv=c.sd&&c.sd[k];if(hasSd&&sv!=null){const sp=document.createElement("div");sp.className="sd";sp.textContent="±"+sv.toFixed(d);td.appendChild(sp)}
      if(k==="smash"&&v!=null)td.style.color=sevColor(strikeSev(c.club,v));tr.appendChild(td)});tb.appendChild(tr)});
  t.appendChild(tb);box.appendChild(t);
}
const SHOTCOLS=[["n","#",0],["club","Club"],["cls","Trackman"],["carry","Carry",0],["total","Total",0],["off","Offline",1,"lr"],["curve","Curve",1,"lr"],["bs","Ball",1],["cs","Club",1],["smash","Smash",2],["vla","Launch",1],["hla","Dir",1,"lr"],["spin","Spin",0],["aoa","Attack",1],["path","Path",1],["ftt","Face",1],["ftp","F→P",1],["dloft","Loft",1],["ix","Strike X",0,"ht"],["iy","Strike Y",0,"hl"],["lpd","Low pt",1],["peak","Peak ft",0],["land","Land",0],["hang","Hang",1],["score","Score",0]];
function drawShotTable(shots,clubs){
  const box=$("#shotTable");box.textContent="";const t=document.createElement("table");const hr=document.createElement("tr");
  SHOTCOLS.forEach(([k,l])=>{const th=document.createElement("th");const b=document.createElement("button");b.textContent=l+(shotSort.k===k?(shotSort.dir>0?" ↑":" ↓"):"");b.addEventListener("click",()=>{shotSort=shotSort.k===k?{k,dir:-shotSort.dir}:{k,dir:k==="n"||k==="club"||k==="cls"?1:-1};drawShotTable(shots,clubs)});th.appendChild(b);hr.appendChild(th)});
  const thd=document.createElement("thead");thd.appendChild(hr);t.appendChild(thd);
  const rows=shots.slice().sort((a,b)=>{const k=shotSort.k;let x=a[k],y=b[k];if(k==="club"){x=idx(x);y=idx(y)}if(x==null)return 1;if(y==null)return -1;return(x<y?-1:x>y?1:0)*shotSort.dir});
  const tb=document.createElement("tbody");rows.forEach(s=>{const tr=document.createElement("tr");SHOTCOLS.forEach(([k,,d,fmt])=>{const td=document.createElement("td");
    if(k==="club"){td.innerHTML='<span class="sw"></span>';td.firstChild.style.background=clubColor(s.club,clubs);td.appendChild(document.createTextNode(s.club))}
    else if(k==="cls")td.textContent=s.cls||"–";else td.textContent=fmt==="lr"?lr(s[k]):fmt==="ht"?heelToe(s[k]):fmt==="hl"?hiLo(s[k]):f(s[k],d);
    if(k==="smash"&&s.smash!=null)td.style.color=sevColor(strikeSev(s.club,s.smash));tr.appendChild(td)});tb.appendChild(tr)});
  t.appendChild(tb);box.appendChild(t);
}

