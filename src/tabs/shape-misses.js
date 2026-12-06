/* =========================================================
   MISS TENDENCIES (Shape tab, selected session)
   ========================================================= */
function missCause(c,ss){
  const ft=mean(vals(ss,"ftt")),pa=mean(vals(ss,"path")),fp=mean(vals(ss,"ftp")),ix=mean(vals(ss,"ix"));const L=R()?1:-1;
  if(kind(c)==="driver"&&ix!=null&&ix<-15&&fp!=null&&fp*L<0&&mean(vals(ss,"curve"))*L>0)return"Heel strikes add fade spin (gear effect) even though the face is closed to the path.";
  if(ix!=null&&ix<-heelLimit(c)&&ft!=null&&ft*L<-1)return`Heel contact (${heelToe(ix)}) twisting the face closed, about ${Math.abs(ft).toFixed(1)}° at impact.`;
  if(ft!=null&&ft*L<-1.5&&pa!=null&&Math.abs(pa)<2.5)return`Face pointing ${R()?"left":"right"} at impact (${Math.abs(ft).toFixed(1)}° closed) with a near-neutral path.`;
  if(ft!=null&&ft*L>1.5)return`Face open to the target at impact (${ft.toFixed(1)}°).`;
  if(pa!=null&&pa*L<-3)return`Out-to-in path (${pa.toFixed(1)}°).`;
  if(fp!=null&&Math.abs(fp)>3)return`Face ${fp*L<0?"closed":"open"} to path by ${Math.abs(fp).toFixed(1)}°, so the ball curves ${fp*L<0?(R()?"left":"right"):(R()?"right":"left")}.`;
  if(ix!=null&&Math.abs(ix)>heelLimit(c))return`Off-center strike (${heelToe(ix)}).`;
  return"No single cause stands out; spread is mostly random.";}
function drawMisses(sess,shots,clubs){
  const box=$("#misses");box.textContent="";const cl=club==="all"?clubs:[club];
  cl.forEach(c=>{const ss=shots.filter(x=>x.club===c&&x.carry!=null&&x.off!=null);if(ss.length<3)return;
    const stock=quant(vals(ss,"carry"),.5);const dT=Math.max(3,stock*0.04),lT=Math.max(4,stock*0.04);
    const grid={};ss.forEach(x=>{const r=x.carry>stock+dT?"long":x.carry<stock-dT?"short":"pin";const col=x.off<-lT?"left":x.off>lT?"right":"line";grid[r+col]=(grid[r+col]||0)+1});
    const left=ss.filter(x=>x.off<-lT).length,right=ss.filter(x=>x.off>lT).length,short=ss.filter(x=>x.carry<stock-dT).length,long=ss.filter(x=>x.carry>stock+dT).length;
    const shapes={};ss.forEach(x=>{const a=startDir(x),b=curveDir(x);if(a&&b){const n=SHAPE_NAME[a][b];shapes[n]=(shapes[n]||0)+1}});const topShape=Object.entries(shapes).sort((a,b)=>b[1]-a[1])[0];
    const dirMiss=left>=right?["left",left]:["right",right];const n=ss.length;
    const card=document.createElement("div");card.className="miss";
    const head=document.createElement("div");head.className="mh2";const nm=document.createElement("b");nm.textContent=c;const sw=document.createElement("i");sw.style.background=clubColor(c,clubs);head.append(sw,nm);
    const hl=document.createElement("div");hl.className="mhl";hl.textContent=dirMiss[1]/n>=0.4?`Misses ${dirMiss[0]} ${Math.round(dirMiss[1]/n*100)}% of the time`:short/n>=0.4?`Comes up short ${Math.round(short/n*100)}% of the time`:"No strong miss";
    const g=document.createElement("div");g.className="mgrid";const max=Math.max(...Object.values(grid));
    ["","Left","On line","Right"].forEach(t=>{const d=document.createElement("div");d.className="mgh";d.textContent=t;g.appendChild(d)});
    [["long","Long"],["pin","Pin high"],["short","Short"]].forEach(([r,lab])=>{const d=document.createElement("div");d.className="mgr";d.textContent=lab;g.appendChild(d);
      ["left","line","right"].forEach(col=>{const v=grid[r+col]||0;const cell=document.createElement("div");cell.className="mgc"+(r==="pin"&&col==="line"?" tgt":"");cell.textContent=v||"";cell.style.background=v?`color-mix(in srgb, var(--turf-lit) ${Math.round(10+v/max*42)}%, var(--surface2))`:"var(--bg2)";if(v/max>0.55)cell.style.color="var(--accent-ink)";g.appendChild(cell)})});
    const facts=document.createElement("ul");facts.className="mf";
    const add=(k,v)=>{const li=document.createElement("li");const b=document.createElement("b");b.textContent=k;li.append(b,document.createTextNode(" "+v));facts.appendChild(li)};
    add("Shape:",topShape?`${topShape[0].toLowerCase()} most often (${topShape[1]} of ${n})`:"–");
    add("Likely cause:",missCause(c,ss));
    const mo=mean(vals(ss,"off"));add("Aim:",Math.abs(mo)>=3?`start ${Math.abs(mo).toFixed(0)} yds ${mo<0?"right":"left"} of the target until the pattern changes.`:"straight at the target; your average is on line.");
    const mx=Math.max(...vals(ss,"carry"));add("Distance:",`play ${stock.toFixed(0)} yds, not your best (${mx.toFixed(0)}). Short ${short}, long ${long} of ${n}.`);
    card.append(head,hl,g,facts);box.appendChild(card)});
  if(!box.children.length)box.innerHTML='<div class="empty">Need at least 3 shots per club.</div>';
}

