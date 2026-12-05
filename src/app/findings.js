/* ---------- findings (shot level) ---------- */
function findings(sess,shots,clubs){
  const out=[];if(!hasShots(sess))return out;
  const groups=(club==="all"?clubs:[club]).map(c=>[c,shots.filter(s=>s.club===c)]).filter(g=>g[1].length);
  const heelClubs=groups.filter(([c,ss])=>{const m=mean(vals(ss,"ix"));return m!=null&&m<-heelLimit(c)});
  if(heelClubs.length){const all=heelClubs.length===groups.length&&groups.length>1;
    out.push({sev:"bad",t:all?"Heel contact on every club":`Heel contact with ${heelClubs.map(g=>g[0]).join(", ")}`,ev:heelClubs.map(([c,ss])=>`${c} ${heelToe(mean(vals(ss,"ix")))}`).join(" · "),why:"The root pattern. Heel strikes twist the face closed through impact (pulls on irons) and cost ball speed. On driver, gear effect then spins the ball right."});}
  const toeClubs=groups.filter(([c,ss])=>{const m=mean(vals(ss,"ix"));return m!=null&&m>heelLimit(c)});
  if(toeClubs.length)out.push({sev:"warn",t:`Toe contact with ${toeClubs.map(g=>g[0]).join(", ")}`,ev:toeClubs.map(([c,ss])=>`${c} ${heelToe(mean(vals(ss,"ix")))}`).join(" · "),why:"Toe strikes lose ball speed and twist the face open; on driver they add draw spin."});
  const drv=shots.filter(s=>s.club==="Driver");
  if(drv.length){const ge=drv.filter(s=>s.ix!=null&&s.ix<-12&&s.ftp!=null&&(R()?s.ftp<0:s.ftp>0)&&s.curve!=null&&(R()?s.curve>2:s.curve<-2));
    if(ge.length)out.push({sev:"warn",t:"Driver: heel gear effect is curving it right",ev:`${ge.length} of ${drv.length} drives had the face closed to path but still curved right · avg strike ${heelToe(mean(vals(drv,"ix")))}`,why:"Face-to-path says draw, but heel contact adds fade spin. The swing isn't producing a slice; the strike location is. Center the strike and the curve follows."});
    const cen=drv.filter(s=>s.ix!=null&&s.ix>-20),far=drv.filter(s=>s.ix!=null&&s.ix<=-30);
    if(cen.length&&far.length){const d=mean(vals(cen,"carry"))-mean(vals(far,"carry"));if(d>5)out.push({sev:"info",t:`Driver: centered strikes carried ${d.toFixed(0)} yds farther`,ev:`Within 20 mm: ${mean(vals(cen,"carry")).toFixed(0)} yds, smash ${mean(vals(cen,"smash")).toFixed(2)} · 30+ mm heel: ${mean(vals(far,"carry")).toFixed(0)} yds, smash ${mean(vals(far,"smash")).toFixed(2)}`,why:"Distance available without swinging any faster."})}
    const a=mean(vals(drv,"aoa"));if(a!=null&&a<1.5)out.push({sev:"info",t:"Driver: room to hit up more",ev:`Attack ${a.toFixed(1)}° · spin ${f(mean(vals(drv,"spin")))} rpm · delivered loft ${f(mean(vals(drv,"dloft")),1)}°`,why:"+2° to +4° attack at your speed raises launch and trims spin for free carry."});}
  const irons=shots.filter(s=>["iron","pw","wedge"].includes(kind(s.club)));
  if(irons.length>=5){const pulls=irons.filter(s=>startDir(s)==="pull").length;const ft=mean(vals(irons,"ftt"));
    if(pulls/irons.length>0.3)out.push({sev:"warn",t:`Irons and wedges start left: ${Math.round(pulls/irons.length*100)}% pulls`,ev:`Avg face ${Math.abs(ft).toFixed(1)}° ${ft<0?"closed":"open"} to target · avg path ${mean(vals(irons,"path")).toFixed(1)}°`,why:"Path is close to neutral, so the start line comes from the face pointing left at impact. Heel strikes and a strong grip both close the face."});}
  const lp=irons.filter(s=>s.lpd!=null);if(lp.length>=5){const ahead=lp.filter(s=>s.lpd>0).length/lp.length;if(ahead>0.8)out.push({sev:"good",t:"Ball-first contact with irons and wedges",ev:`Low point ahead of the ball on ${Math.round(ahead*100)}% of shots (avg ${mean(vals(lp,"lpd")).toFixed(1)} in)`,why:"You're not hitting it fat. A strong base to build on."});}
  const midI=shots.filter(s=>kind(s.club)==="iron");if(midI.length>=3){const a=mean(vals(midI,"aoa"));if(a>-2.5)out.push({sev:"info",t:"Irons: shallow attack angle",ev:`Avg ${a.toFixed(1)}° on ${[...new Set(midI.map(s=>s.club))].join(", ")} (−3° to −5° typical)`,why:"A bit more forward shaft lean adds spin and flight control, especially from 8i up."})}
  groups.forEach(([c,ss])=>{const s=sd(vals(ss,"cs"));const cr=sd(vals(ss,"carry"));const m=mean(vals(ss,"carry"));if(ss.length>=5&&s!=null&&s<1.5&&cr!=null&&m&&cr/m>0.04)out.push({sev:"info",t:`${c}: speed is steady, carry isn't`,ev:`Club speed ±${s.toFixed(1)} mph, carry ±${cr.toFixed(0)} yds`,why:"With speed this consistent, distance gaps come from strike and delivered loft."})});
  const rank={bad:0,warn:1,info:2,good:3};return out.sort((a,b)=>rank[a.sev]-rank[b.sev]);
}
function renderCards(list,items){items.forEach(i=>{const c=document.createElement("div");c.className="card "+i.sev;
  c.innerHTML=`<div class="h"><span class="chip ${i.sev}"></span><b></b></div><div class="ev"></div>${i.why?'<div class="w"></div>':""}`;
  c.querySelector(".chip").textContent={bad:"Fix first",warn:"Work on",info:"Note",good:"Good"}[i.sev];c.querySelector("b").textContent=i.t;c.querySelector(".ev").textContent=i.ev;if(i.why)c.querySelector(".w").textContent=i.why;list.appendChild(c)})}

