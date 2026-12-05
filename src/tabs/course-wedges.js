/* =========================================================
   WEDGE MATRIX (Course tab)
   ========================================================= */
const SWINGS=[["half","Half","9 o'clock",0.63,"½"],["tq","Three-quarter","10:30",0.83,"¾"],["full","Full","full swing",1,"full"]];
let lastWM=null;
function swingOf(x,refC,refB){const rc=x.cs!=null&&refC?x.cs/refC:null,rb=x.bs!=null&&refB?x.bs/refB:null;
  // A partial swing lowers both speeds; a mishit lowers only ball speed and an estimated reading can lower only club speed, so trust the higher ratio.
  const r=Math.max(rc??0,rb??0);if(!r)return"full";return r>=0.92?"full":r>=0.78?"tq":r>=0.6?"half":"chip"}
function wedgeMatrix(shots){
  const wc=[...new Set(shots.filter(x=>["pw","wedge"].includes(kind(x.club))).map(x=>x.club))].sort((a,b)=>idx(a)-idx(b));
  return wc.map(c=>{const ss=shots.filter(x=>x.club===c&&x.carry!=null);const refC=quant(vals(ss,"cs"),.9),refB=quant(vals(ss,"bs"),.9);
    const buck={half:[],tq:[],full:[],chip:[]};ss.forEach(x=>buck[swingOf(x,refC,refB)].push(x));
    const full=buck.full.length?quant(vals(buck.full,"carry"),.5):null;const out={club:c,cells:{},chip:buck.chip.length};
    SWINGS.forEach(([k,,,ratio])=>{const a=buck[k];if(a.length)out.cells[k]={carry:quant(vals(a,"carry"),.5),total:quant(a.map(x=>x.total??x.carry),.5),sd:sd(vals(a,"carry")),n:a.length,est:false,shots:a};
      else if(full!=null)out.cells[k]={carry:full*ratio,est:true,n:0}});
    return out})}
function drawWedges(shots,clubs){
  const M=wedgeMatrix(shots);lastWM=M;const box=$("#wMatrix");box.textContent="";
  $("#wPanel").hidden=!M.length;if(!M.length)return;
  const add=(cls,txt)=>{const d=document.createElement("div");d.className=cls;if(txt!=null)d.textContent=txt;box.appendChild(d);return d};
  add("wh","");SWINGS.forEach(([,lab,clock])=>{const h=add("wh");const b=document.createElement("b");b.textContent=lab;h.append(b,document.createTextNode(clock))});
  M.forEach(r=>{const rl=add("wl");const i=document.createElement("i");i.style.background=clubColor(r.club,clubs);rl.append(i,document.createTextNode(r.club));
    SWINGS.forEach(([k])=>{const c=r.cells[k];const cell=add("wc"+(c&&c.est?" est":""));if(!c){cell.textContent="–";return}
      const b=document.createElement("b");b.textContent=Math.round(c.carry);const sm=document.createElement("small");
      sm.textContent=c.est?"estimate":`±${f(c.sd,0)} · ${c.n} shot${c.n===1?"":"s"}`;cell.append(b,sm);
      if(!c.est){const rd=$("#wRead");cell.tabIndex=0;cell.setAttribute("role","button");const t=`${r.club} ${SWINGS.find(s=>s[0]===k)[1].toLowerCase()}: carry ${Math.round(c.carry)}, total ${Math.round(c.total)}, shots ${c.shots.map(x=>Math.round(x.carry)).join(", ")}`;
        const fn=()=>{rd.textContent=t};cell.addEventListener("click",fn);cell.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn()}})}})});
  const measured=M.reduce((a,r)=>a+SWINGS.filter(([k])=>r.cells[k]&&!r.cells[k].est).length,0),total=M.length*3;const chips=M.reduce((a,r)=>a+r.chip,0);
  $("#wRead").textContent=`${measured} of ${total} cells measured.${measured<total?" Dashed cells are estimates until you hit those swings.":""}${chips?` ${chips} very short swing${chips===1?"":"s"} left out.`:""} Tap a measured cell for its shots.`;
  drawWedgeLadder(M,clubs);wedgeLookup();
}
function drawWedgeLadder(M,clubs){
  const box=$("#wLadder");box.textContent="";const pts=[];
  M.forEach(r=>SWINGS.forEach(([k,,,,short])=>{const c=r.cells[k];if(c)pts.push({club:r.club,short,carry:c.carry,est:c.est})}));
  if(!pts.length)return;pts.sort((a,b)=>a.carry-b.carry);
  const W=820,pL=24,pR=24,TIER=22;const lo=Math.floor((pts[0].carry-6)/10)*10,hi=Math.ceil((pts[pts.length-1].carry+6)/10)*10;
  const X=v=>pL+(v-lo)/(hi-lo)*(W-pL-pR);
  // place labels in the lowest row where they don't touch the previous label
  const ends=[];pts.forEach(p=>{p.text=`${p.club} ${p.short} ${Math.round(p.carry)}`;const w=p.text.length*6.7;const x=Math.max(pL+w/2,Math.min(W-pR-w/2,X(p.carry)));p.lx=x;
    let t=0;while(ends[t]!=null&&ends[t]>x-w/2-8)t++;ends[t]=x+w/2;p.tier=t});
  const tiers=ends.length;const y0=24+tiers*TIER+12,H=y0+50;const s=svg(W,H,980);
  el("line",{x1:pL,x2:W-pR,y1:y0,y2:y0,stroke:"var(--line2)","stroke-width":2},s);
  for(let v=lo;v<=hi;v+=10){el("line",{x1:X(v),x2:X(v),y1:y0-4,y2:y0+4,stroke:"var(--faint)"},s);el("text",{x:X(v),y:y0+20,"text-anchor":"middle"},s,v)}
  let gaps=0;for(let i=1;i<pts.length;i++){const g=pts[i].carry-pts[i-1].carry;if(g>8){gaps++;const a=X(pts[i-1].carry),b=X(pts[i].carry);
    el("rect",{x:a+7,y:y0-7,width:Math.max(0,b-a-14),height:14,rx:4,fill:"var(--bad)","fill-opacity":.22},s);el("text",{x:(a+b)/2,y:y0+40,"text-anchor":"middle",style:"fill:var(--bad);font-weight:500"},s,`${Math.round(g)} yd gap`)}}
  pts.forEach(p=>{const x=X(p.carry);const ty=y0-20-p.tier*TIER;const col=clubColor(p.club,clubs);
    el("line",{x1:x,x2:x,y1:ty+5,y2:y0-7,stroke:col,"stroke-opacity":.55},s);
    el("circle",{cx:x,cy:y0,r:6.5,fill:p.est?"var(--bg)":col,stroke:col,"stroke-width":2,"stroke-dasharray":p.est?"2 2":"none"},s);
    el("text",{x:p.lx,y:ty,"text-anchor":"middle",style:`fill:${p.est?"var(--muted)":"var(--ink)"};font-weight:500`},s,p.text)});
  box.appendChild(s);
  $("#wLadderNote").textContent=gaps?`Red bands are gaps over 8 yds where you have no stock shot. A partial swing with the club on either side, or a grip-down, can cover them.`:"No gaps over 8 yds between your wedge distances.";
}
function wedgeLookup(){
  const out=$("#wRes");out.textContent="";const v=+$("#wTarget").value;if(!v||!lastWM||!lastWM.length)return;
  const opts=[];lastWM.forEach(r=>SWINGS.forEach(([k,lab,clock])=>{const c=r.cells[k];if(!c)return;opts.push({club:r.club,lab,clock,c,cost:Math.abs(c.carry-v)+(c.est?3:0)+(c.sd!=null?c.sd:4)*0.25})}));
  opts.sort((a,b)=>a.cost-b.cost).slice(0,2).forEach((o,i)=>{const d=o.c.carry-v;const div=document.createElement("div");div.className="card "+(i?"info":"good");
    div.innerHTML='<div class="h"><span class="chip"></span><b></b></div><div class="ev"></div>';const ch=div.querySelector(".chip");ch.className="chip "+(i?"info":"good");ch.textContent=i?"Or":"Best";
    div.querySelector("b").textContent=`${o.club} · ${o.lab.toLowerCase()} (${o.clock})`;
    div.querySelector(".ev").textContent=`${Math.round(o.c.carry)} yds carry${o.c.est?" · estimate":` · ±${f(o.c.sd,0)} · ${o.c.n} shot${o.c.n===1?"":"s"}`} · ${Math.abs(d)<1.5?"right on the number":Math.abs(d).toFixed(0)+" yds "+(d>0?"long":"short")}`;out.appendChild(div)});
}
$("#wTarget").addEventListener("input",wedgeLookup);

