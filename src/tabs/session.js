/* =========================================================
   SESSION: hero + tracers + takeaways
   ========================================================= */
function stat(l,v,u,d){const k=document.createElement("div");k.className="stat";k.innerHTML='<div class="l"></div><div class="v"></div><div class="d"></div>';k.querySelector(".l").textContent=l;k.querySelector(".v").textContent=v;if(u){const sm=document.createElement("small");sm.textContent=" "+u;k.querySelector(".v").appendChild(sm)}k.querySelector(".d").textContent=d||"";return k}
function bestShot(shots){const sc=shots.filter(s=>s.score!=null);if(sc.length)return sc.sort((a,b)=>b.score-a.score)[0];return shots.filter(s=>s.carry).sort((a,b)=>(Math.abs(a.off||0)/a.carry)-(Math.abs(b.off||0)/b.carry))[0]}
function renderSession(){
  const s=cur();if(!s)return;const clubs=clubsOf(s);const shots=inView(s);
  const d=pd(s.date);$("#heroEyebrow").textContent=(s.id===realSorted().slice(-1)[0]?.id?"Latest session":"Session")+(s.example?" · example":"");
  const hd=$("#heroDate");hd.textContent=d.toLocaleDateString(undefined,{month:"short",day:"numeric"});const sm=document.createElement("small");sm.textContent=[d.toLocaleDateString(undefined,{weekday:"long"})+", "+d.getFullYear(),s.bay,s.focus&&("Focus: "+s.focus)].filter(Boolean).join(" · ");hd.appendChild(sm);
  // stats
  const st=$("#heroStats");st.textContent="";
  const real=shots.filter(x=>!x._avg);
  const n=hasShots(s)?shots.length:(s.clubs||[]).reduce((a,c)=>a+(+c.shots||0),0);
  st.appendChild(stat("Shots",n||"–","",club==="all"?`${clubs.length} clubs`:club));
  const keyClub=club!=="all"?club:(clubs.includes("Driver")?"Driver":clubs[0]);const ks=shots.filter(x=>x.club===keyClub);
  const kc=mean(vals(ks,"carry"));const kmax=Math.max(...vals(ks,"carry"));
  st.appendChild(stat(keyClub+" carry",kc==null?"–":kc.toFixed(0),"yds",ks.length>1&&isFinite(kmax)?`longest ${kmax.toFixed(0)}`:""));
  const sv=real.filter(x=>x.smash!=null);const good=sv.filter(x=>strikeSev(x.club,x.smash)==="good").length;
  st.appendChild(stat("Solid strikes",sv.length?Math.round(good/sv.length*100):"–",sv.length?"%":"",sv.length?`avg smash ${mean(vals(sv,"smash")).toFixed(2)}`:""));
  const ixm=mean(vals(real,"ix"));
  if(ixm!=null)st.appendChild(stat("Avg strike",Math.abs(ixm)<1?"0":Math.abs(ixm).toFixed(0),Math.abs(ixm)<1?"mm":"mm "+(ixm<0?"heel":"toe"),hiLo(mean(vals(real,"iy")))));
  else{const off=mean(vals(shots,"off"));st.appendChild(stat("Avg offline",lr(off),off==null?"":"yds",""))}
  // callouts
  const co=$("#heroCallouts");co.textContent="";
  const b=bestShot(shots);if(b&&!b._avg){const c=document.createElement("div");c.className="callout best";c.innerHTML='<div class="k">Best shot</div><b></b><div class="ev"></div>';c.querySelector("b").textContent=`#${b.n} ${b.club}${b.cls?" · "+b.cls:""}`;c.querySelector(".ev").textContent=`${f(b.carry)} carry · ${lr(b.off)} offline · strike ${heelToe(b.ix)} · smash ${f(b.smash,2)}`;co.appendChild(c)}
  const fx=findings(s,shots,clubs).find(x=>x.sev==="bad"||x.sev==="warn")||analyzeSession(s).find(x=>x.sev==="bad"||x.sev==="warn");
  if(fx){const c=document.createElement("div");c.className="callout fix";c.innerHTML='<div class="k">Work on next</div><b></b><div class="ev"></div>';c.querySelector("b").textContent=fx.t;c.querySelector(".ev").textContent=fx.ev;co.appendChild(c)}
  const lg=document.createElement("div");lg.className="legend";lg.style.marginTop="16px";(club==="all"?clubs:[club]).forEach(c=>{const ss=shots.filter(x=>x.club===c);const m2=mean(vals(ss,"carry"));if(m2==null)return;const sp=document.createElement("span");sp.innerHTML="<i></i>";sp.firstChild.style.background=clubColor(c,clubs);sp.appendChild(document.createTextNode(`${c} ${m2.toFixed(0)} yds`));lg.appendChild(sp)});co.appendChild(lg);
  drawTracers(shots,clubs,animateNext);animateNext=false;
  const tk=$("#takeaways");tk.textContent="";const fs=findings(s,shots,clubs);
  if(!hasShots(s)){renderCards(tk,analyzeSession(s).slice(0,8))}
  else if(!fs.length)tk.innerHTML='<div class="empty">Nothing unusual in these shots.</div>';else renderCards(tk,fs);
}
$("#replay").addEventListener("click",()=>{const s=cur();drawTracers(inView(s),clubsOf(s),true)});

function drawTracers(shots,clubs,animate){
  const top=$("#tracerTop"),side=$("#tracerSide"),rd=$("#tracerRead");top.textContent="";side.textContent="";rd.textContent=shots.length?"Width is stretched ×1.8 so start direction and curve are easy to see. Tap a landing spot for that shot.":"";
  const sh=shots.filter(s=>s.carry!=null);if(!sh.length){emptyBox(top,"No shots to draw.");return}
  /* top-down, equal scale */
  const W=380,H=430,base=H-22;const maxY=Math.max(120,...sh.map(s=>Math.max(s.total||0,s.carry)))*1.07;const k=(base-14)/maxY;
  const XS=1.8;const X=x=>W/2+x*k*XS,Y=y=>base-y*k;const s=svg(W,H,560);if(animate)s.classList.add("animate");
  const defs=el("defs",{},s);const g=el("linearGradient",{id:"rangeGrad",x1:0,y1:0,x2:0,y2:1},defs);el("stop",{offset:"0","stop-color":"#0A1712"},g);el("stop",{offset:"1","stop-color":"#173826"},g);
  const glow=el("radialGradient",{id:"teeGlow",cx:.5,cy:1,r:.6},defs);el("stop",{offset:"0","stop-color":"rgba(255,214,140,.22)"},glow);el("stop",{offset:"1","stop-color":"rgba(255,214,140,0)"},glow);
  el("rect",{x:0,y:0,width:W,height:H,rx:10,fill:"url(#rangeGrad)"},s);
  const band=25;for(let y=0;y<maxY;y+=band){if((y/band)%2===0)el("rect",{x:0,y:Y(Math.min(maxY,y+band)),width:W,height:band*k,fill:"rgba(111,211,154,.045)"},s)}
  el("rect",{x:0,y:H*0.45,width:W,height:H*0.55,fill:"url(#teeGlow)"},s);
  el("line",{x1:X(0),x2:X(0),y1:Y(maxY),y2:base,stroke:"rgba(238,245,239,.14)","stroke-dasharray":"2 6"},s);
  for(let y=50;y<maxY;y+=50){el("line",{x1:8,x2:W-8,y1:Y(y),y2:Y(y),stroke:"rgba(238,245,239,.08)"},s);el("text",{x:10,y:Y(y)-4,style:"fill:rgba(238,245,239,.45);font-size:10px"},s,y);
    el("line",{x1:X(0),x2:X(0),y1:Y(y),y2:Y(y)-12,stroke:"rgba(238,245,239,.5)","stroke-width":1},s);el("path",{d:`M${X(0)} ${Y(y)-12} l7 3 l-7 3z`,fill:y%100===0?"#FFB547":"rgba(238,245,239,.6)"},s)}
  el("rect",{x:X(0)-14,y:base,width:28,height:8,rx:2,fill:"rgba(111,211,154,.35)"},s);
  const lim=(W/2-8)/(k*XS);[-20,20].forEach(v=>{if(Math.abs(v)<lim)el("text",{x:X(v),y:base+14,"text-anchor":"middle",style:"fill:rgba(238,245,239,.45);font-size:9.5px"},s,(v<0?"L":"R")+Math.abs(v))});const cx=v=>Math.max(-lim,Math.min(lim,v));
  const order=sh.slice().sort((a,b)=>(a.n||0)-(b.n||0));const dur=Math.min(1.8,0.06*order.length+0.6);
  order.forEach((x,i)=>{const col=clubColor(x.club,clubs);const a=(x.hla||0)*Math.PI/180;const land=cx(x.offC!=null?x.offC:(x.off||0));const dd=x.carry*0.5;
    const delay=(i/Math.max(1,order.length))*dur;
    const p=el("path",{d:`M${X(0)} ${base} Q${X(cx(dd*Math.sin(a)))} ${Y(dd*Math.cos(a))} ${X(land)} ${Y(x.carry)}`,fill:"none",stroke:col,"stroke-width":1.7,"stroke-opacity":.85,"stroke-linecap":"round",pathLength:1,class:"trace"},s);p.style.animationDelay=delay+"s";
    if(x.total!=null&&x.total>x.carry+1){const r=el("path",{d:`M${X(land)} ${Y(x.carry)} L${X(cx(x.off!=null?x.off:land))} ${Y(x.total)}`,fill:"none",stroke:col,"stroke-width":1.2,"stroke-opacity":.5,"stroke-dasharray":"2 3",class:"land"},s);r.style.animationDelay=(delay+0.85)+"s"}
    const dot=el("circle",{cx:X(land),cy:Y(x.carry),r:4,fill:col,stroke:"#08110D","stroke-width":1.5,class:"land"},s);dot.style.animationDelay=(delay+0.8)+"s";bindRead(dot,rd,shotLine(x))});
  top.appendChild(s);
  /* side view */
  const SW=380,SH=150,pl=42,pb=20;const maxX=Math.max(...sh.map(x=>Math.max(x.total||0,x.carry)))*1.04;const pk=sh.map(x=>x.peak).filter(v=>v!=null);const maxH=Math.max(30,...pk)*1.2;
  const sx=v=>pl+v/maxX*(SW-pl-8),sy=v=>SH-pb-v/maxH*(SH-pb-10);const s2=svg(SW,SH,560);if(animate)s2.classList.add("animate");
  el("rect",{x:0,y:0,width:SW,height:SH,rx:10,fill:"#0A1611"},s2);
  niceTicks(0,maxH,3).forEach(t=>{if(t>maxH)return;el("line",{x1:pl,x2:SW-8,y1:sy(t),y2:sy(t),stroke:"rgba(238,245,239,.07)"},s2);el("text",{x:pl-4,y:sy(t)+3,"text-anchor":"end",style:"font-size:9.5px"},s2,t?t+"ft":"")});
  niceTicks(0,maxX,4).forEach(t=>{if(t>maxX)return;el("text",{x:sx(t),y:SH-5,"text-anchor":"middle",style:"font-size:9.5px"},s2,t)});
  el("line",{x1:pl,x2:SW-8,y1:sy(0),y2:sy(0),stroke:"rgba(111,211,154,.5)","stroke-width":1.5},s2);
  order.forEach((x,i)=>{if(x.peak==null)return;const c=x.carry,h=x.peak,t0=0.58;let d="";for(let j=0;j<=28;j++){const t=j/28;const y=t<t0?h*(1-Math.pow((t0-t)/t0,2)):h*(1-Math.pow((t-t0)/(1-t0),1.7));d+=(j?"L":"M")+sx(t*c).toFixed(1)+" "+sy(y).toFixed(1)}
    const p=el("path",{d,fill:"none",stroke:clubColor(x.club,clubs),"stroke-width":1.4,"stroke-opacity":.8,pathLength:1,class:"trace"},s2);p.style.animationDelay=((i/Math.max(1,order.length))*dur)+"s"});
  side.appendChild(s2);
}

