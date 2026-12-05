/* =========================================================
   PRACTICE (averages-based engine)
   ========================================================= */
function analyzeSession(last){
  const out=[];if(!last)return out;const L=R()?1:-1;const S=realSorted();const i=S.indexOf(last);const prev=i>0?S[i-1]:null;
  const clubs=(last.clubs||[]).map(enrich);
  clubs.forEach(c=>{const k=kind(c.club);const cl=c.club;
    if(c.smash!=null){const tg=smashTarget(cl);
      if(c.smash<tg-0.06)out.push({sev:"bad",id:"strike",club:cl,t:`${cl}: strike is costing distance`,ev:`Smash ${c.smash.toFixed(2)} vs ~${tg.toFixed(2)} for solid contact`,why:"Low smash means off-center contact. Fixing strike is the cheapest distance you can find."});
      else if(c.smash<tg-0.03)out.push({sev:"warn",id:"strike",club:cl,t:`${cl}: contact slightly off center`,ev:`Smash ${c.smash.toFixed(2)} vs ~${tg.toFixed(2)} target`,why:"A few points of smash is 3–8 yards."});
      else out.push({sev:"good",id:null,club:cl,t:`${cl}: solid strike`,ev:`Smash ${c.smash.toFixed(2)} (target ~${tg.toFixed(2)})`});}
    if(c.ix!=null){const lim=heelLimit(cl);if(c.ix<-lim)out.push({sev:k==="driver"&&c.ix<-20?"bad":"warn",id:"heel",club:cl,t:`${cl}: striking toward the heel`,ev:`Average impact ${heelToe(c.ix)}, ${hiLo(c.iy)}`,why:k==="driver"?"Heel strikes lose ball speed and add fade spin through gear effect.":"Heel contact twists the face closed and costs ball speed: pulls."});
      if(c.ix>lim)out.push({sev:"warn",id:"toe",club:cl,t:`${cl}: striking toward the toe`,ev:`Average impact ${heelToe(c.ix)}`,why:"Toe strikes lose ball speed and twist the face open."});}
    if(c.aoa!=null){if(k==="driver"&&c.aoa<-2)out.push({sev:"warn",id:"drvAoa",club:cl,t:"Driver: hitting down",ev:`Attack ${c.aoa.toFixed(1)}° (aim for 0° to +4°)`,why:"Hitting down adds spin and lowers launch."});
      else if(k==="driver"&&c.aoa<1.5)out.push({sev:"info",id:"drvAoa",club:cl,t:"Driver: room to hit up more",ev:`Attack ${c.aoa.toFixed(1)}° (+2° to +4° is the long-drive window)`,why:"More upward strike raises launch and drops spin for free carry."});
      if((k==="iron"||k==="pw"||k==="wedge")&&c.aoa>-1)out.push({sev:"warn",id:"ironAoa",club:cl,t:`${cl}: not compressing the ball`,ev:`Attack ${c.aoa.toFixed(1)}° (want −2° to −5°)`,why:"Low point behind the ball: thin and fat shots."});
      else if(k==="iron"&&c.aoa>-2.2)out.push({sev:"info",id:"ironAoa",club:cl,t:`${cl}: shallow attack angle`,ev:`Attack ${c.aoa.toFixed(1)}° (−3° to −5° typical)`,why:"More forward shaft lean adds spin and a more penetrating flight."});}
    if(c.spin!=null){if(k==="driver"&&c.spin>3100)out.push({sev:"warn",id:"drvSpin",club:cl,t:"Driver spin is high",ev:`${Math.round(c.spin)} rpm (2,200–2,800 is the sweet spot)`,why:"Extra spin balloons the ball and kills roll."});
      if(k==="driver"&&c.spin<1800)out.push({sev:"warn",id:"drvLowSpin",club:cl,t:"Driver spin is very low",ev:`${Math.round(c.spin)} rpm`,why:"Too little spin makes the ball fall out of the sky."});
      if(k==="iron"){const n=ironNum(cl),mn=600*n+1000;if(c.spin<mn)out.push({sev:"warn",id:"ironSpin",club:cl,t:`${cl}: low spin`,ev:`${Math.round(c.spin)} rpm (aim for ${mn.toLocaleString()}+)`,why:"Low iron spin won't hold greens."});}}
    if(c.path!=null){const p=c.path*L;if(p<-4)out.push({sev:"warn",id:"overTop",club:cl,t:`${cl}: swinging out-to-in`,ev:`Path ${c.path.toFixed(1)}°`,why:"Over the top: slices with an open face, pulls with a closed one."});if(p>6)out.push({sev:"info",id:"inOut",club:cl,t:`${cl}: very in-to-out`,ev:`Path ${c.path.toFixed(1)}°`,why:"Brings blocks and hooks."})}
    if(c.face!=null&&k!=="driver"){const fv=c.face*L;if(fv<-2)out.push({sev:"warn",id:"closedFace",club:cl,t:`${cl}: face closed to target`,ev:`Face ${c.face.toFixed(1)}° (start line left)`,why:"Face angle decides about 75% of the start line."})}
    if(c.ftp!=null){const v=c.ftp*L;const ge=k==="driver"&&c.ix!=null&&c.ix<-15;
      if(v>5)out.push({sev:"bad",id:"slice",club:cl,t:`${cl}: face open to path`,ev:`Face to path +${Math.abs(c.ftp).toFixed(1)}°`,why:"Above about +4° a fade becomes a slice."});
      else if(v>2.5)out.push({sev:"warn",id:"slice",club:cl,t:`${cl}: fading a lot`,ev:`Face to path +${Math.abs(c.ftp).toFixed(1)}°`,why:"Tightening it narrows dispersion."});
      else if(v<-5&&!ge)out.push({sev:"bad",id:"hook",club:cl,t:`${cl}: face closed to path`,ev:`Face to path −${Math.abs(c.ftp).toFixed(1)}°`,why:"Strong draw spin turns into a hook."});
      else if(v<-2.5&&!ge)out.push({sev:"warn",id:"hook",club:cl,t:`${cl}: drawing a lot`,ev:`Face to path −${Math.abs(c.ftp).toFixed(1)}°`,why:"Getting hard to aim."});}
    if(c.offline!=null&&c.carry){const r=Math.abs(c.offline)/c.carry;if(r>0.05)out.push({sev:r>0.1?"bad":"warn",id:"direction",club:cl,t:`${cl}: missing ${c.offline*L>0?"right":"left"}`,ev:`${Math.abs(c.offline).toFixed(0)} yds offline on ${Math.round(c.carry)} carry${c.sd&&c.sd.offline?` (±${c.sd.offline.toFixed(0)})`:""}`,why:"Fix the start line first, then the curve."})}
  });
  const byIdx=clubs.filter(c=>c.carry!=null).sort((a,b)=>idx(a.club)-idx(b.club));
  for(let j=1;j<byIdx.length;j++){const a=byIdx[j-1],b=byIdx[j];const g=(a.carry-b.carry)/Math.max(1,idx(b.club)-idx(a.club));
    if(g<6)out.push({sev:"warn",id:"gap",club:a.club,t:`${a.club} and ${b.club} overlap`,ev:`${Math.round(a.carry)} vs ${Math.round(b.carry)} yds carry`,why:"Usually a strike issue on the longer club."});
    if(g>18&&kind(a.club)!=="driver")out.push({sev:"info",id:"gap",club:a.club,t:`Hole between ${a.club} and ${b.club}`,ev:`${Math.round(a.carry-b.carry)} yds apart`,why:"Learn a 3/4 swing on the longer club."});}
  if(prev)clubs.forEach(c=>{const p=(prev.clubs||[]).map(enrich).find(x=>x.club===c.club);if(!p||c.carry==null||p.carry==null)return;const d=c.carry-p.carry;if(Math.abs(d)>=4)out.push({sev:d>0?"good":"info",id:null,club:c.club,t:`${c.club} carry ${d>0?"up":"down"} ${Math.abs(d).toFixed(0)} yds`,ev:`${Math.round(p.carry)} → ${Math.round(c.carry)} since ${fmtShort(prev.date)}`})});
  const rank={bad:0,warn:1,info:2,good:3};return out.sort((a,b)=>rank[a.sev]-rank[b.sev]);
}
const DRILLS={
 strike:{n:"Foot-spray strike map",reps:"3 sets of 5 balls",steps:["Spray the clubface with foot powder spray (or use face tape).","Hit one ball, check the mark, wipe, repeat.","Heel marks: stand a touch farther away. Toe marks: a touch closer.","Finish with 5 balls trying to stack marks in the center."]},
 heel:{n:"Toe-side setup and heel gate",reps:"3 sets of 6, start at 70% speed",steps:["Address the ball off the toe-center of the face, about half a ball toward the toe.","Set a tee or headcover just inside the heel, a ball-width away.","Swing without clipping it. Check Face Impact on the screen after each ball.","When 5 in a row land within 5 mm of center, go to full speed."]},
 heelDrv:{n:"Driver centered-strike ladder",reps:"15 balls",steps:["Spray the face. Address the ball slightly toward the toe of the driver.","Hit 5 at 70%, 5 at 85%, 5 at full. Only speed up if marks are within a dime of center.","Keep your chest over the ball through impact; standing up pulls the club toward the heel.","Watch smash: 1.45+ means you found the middle."]},
 drvAoa:{n:"Tee-high, hit-up drill",reps:"15 balls",steps:["Tee it so half the ball sits above the crown; ball off your lead heel.","Tilt your spine slightly away from the target, trail shoulder lower.","Place a second tee a club-length in front of the ball on the target line.","Swing so the club passes over it after impact. Watch Attack Angle climb toward +2° to +4°."]},
 ironAoa:{n:"Towel behind the ball",reps:"3 sets of 6 with a mid iron",steps:["Lay a rolled towel 4–6 inches behind the ball.","Feel 60% of your weight on the lead foot at impact, hands slightly ahead.","Strike the ball without touching the towel.","Watch Attack Angle: −3° to −5° on mid irons."]},
 drvSpin:{n:"Upward strike + high-center contact",reps:"15 balls",steps:["Use the tee-high setup from the hit-up drill.","Spray the face; aim for marks just above center, slightly toward the toe.","Track Spin Rate: 2,200–2,800 rpm is the target."]},
 drvLowSpin:{n:"Lower tee, center strike",reps:"10 balls",steps:["Tee it a half inch lower.","Aim for dead-center contact.","If spin stays under 1,800, talk to a fitter."]},
 ironSpin:{n:"Ball-first divot check",reps:"10 balls per club",steps:["Use the edge of the hitting strip as a line.","Ball on the line; strike should start on or just after it.","Keep hands ahead at impact; watch Spin Rate rise."]},
 overTop:{n:"Headcover outside the ball",reps:"20 balls, 9-iron",steps:["Place a headcover 3–4 inches outside and slightly behind the ball.","Swing without hitting it; the downswing has to come from the inside.","Watch Club Path move toward 0° to +3°."]},
 slice:{n:"Split-hand release",reps:"15 balls",steps:["Grip with hands 2–3 inches apart.","Half swings, lead forearm rotating so the toe points up at waist height after impact.","Return to a normal grip and keep the feel."]},
 hook:{n:"Hold-off finish",reps:"15 balls",steps:["3/4 swings holding the face pointing at the sky longer after impact.","Keep the chest turning; don't let the arms pass the body.","Face-to-path back inside ±2°."]},
 closedFace:{n:"Start-line gate with face check",reps:"3 rounds of 9 balls",steps:["Grip check: rotate both hands slightly toward the target until you see 2 knuckles on the lead hand.","Set two alignment sticks 2 yards apart, 10 feet ahead, centered on target.","Hit 9; count how many start through the gate. Face Angle target: inside ±1.5°.","Feel the lead wrist flat, not bowed, through impact."]},
 inOut:{n:"Alignment-stick path gate",reps:"15 balls",steps:["Lay sticks inside and outside the ball forming a lane along the target line.","Swing down the lane."]},
 direction:{n:"Start-line gate",reps:"9-ball sets",steps:["Pick a target on screen.","Picture a 2-yard gate 10 feet ahead.","Count how many of 9 start through it; beat it next time."]},
 gap:{n:"Clock-face wedges",reps:"5 balls per length",steps:["Hit 5 balls each at 9 o'clock, 10:30 and full.","Note the average carry for each.","Use in-between lengths to cover gaps."]},
};
const DRILLFOR={strike:["strike"],toe:["strike"],drvAoa:["drvAoa"],ironAoa:["ironAoa"],drvSpin:["drvSpin"],drvLowSpin:["drvLowSpin"],ironSpin:["ironSpin"],overTop:["overTop"],slice:["slice"],hook:["hook"],closedFace:["closedFace"],inOut:["inOut"],direction:["closedFace","direction"],gap:["gap"]};
function drillsFor(i){if(i.id==="heel")return kind(i.club)==="driver"?["heelDrv"]:["heel"];return DRILLFOR[i.id]||[]}
function renderPractice(){
  const list=$("#insList"),dl=$("#drillList"),plan=$("#plan");list.textContent="";dl.textContent="";plan.textContent="";
  const last=realSorted().slice(-1)[0];if(!last)return;$("#insHint").textContent="Latest session · "+fmtDate(last.date);
  let ins=analyzeSession(last);const seen={};ins=ins.filter(i=>{const k=i.id||("g"+i.t);seen[k]=(seen[k]||0)+1;return i.sev==="good"?seen[k]<=4:seen[k]<=3});
  const rc=roundsPracticeCards();renderCards(list,rc.concat(ins));
  const issues=[];ins.forEach(i=>{if(i.id&&!issues.find(x=>x.id===i.id))issues.push(i)});
  const ids=[];issues.forEach(i=>drillsFor(i).forEach(d=>{if(!ids.includes(d))ids.push(d)}));
  ids.slice(0,5).forEach(id=>{const d=DRILLS[id];const iss=issues.find(i=>drillsFor(i).includes(id));const box=document.createElement("div");box.className="drill";
    box.innerHTML="<div class='meta'></div><h3></h3><ol></ol>";box.querySelector("h3").textContent=d.n;box.querySelector(".meta").textContent=`${iss.t} · ${d.reps}`;
    d.steps.forEach(s=>{const li=document.createElement("li");li.textContent=s;box.querySelector("ol").appendChild(li)});dl.appendChild(box)});
  if(!ids.length)dl.innerHTML='<div class="empty"><b>Nothing urgent</b>Keep logging.</div>';
  const top=issues.slice(0,2);const steps=[["0–10","Warm up: wedges to mid irons, half swings, no targets."]];
  top.forEach((iss,j)=>{const d=DRILLS[drillsFor(iss)[0]];steps.push([j?"30–45":"10–30",`${d.n} (${iss.club}): ${d.reps}.`])});
  if(top.length<2)steps.push(["30–45","Gapping check: 5 full swings with each club."]);
  steps.push(["45–55","Play a virtual 9 on the sim with your full routine."]);steps.push(["55–60","Export the session from SwingSync and send it over."]);
  steps.forEach(([t,s])=>{const li=document.createElement("li");li.innerHTML='<span class="t"></span><span></span>';li.children[0].textContent=t+" min";li.children[1].textContent=s;plan.appendChild(li)});
  $("#coachPanel").hidden=!sampleFn;
}

