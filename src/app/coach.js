/* ---------- coach ---------- */
$("#askCoach").addEventListener("click",async()=>{
  const out=$("#coachOut");out.hidden=false;if(!sampleFn){out.textContent="Coaching only works inside Claude.";return}
  const S=realSorted().slice(-5);if(!S.length){out.textContent="Add a session first.";return}
  const data=S.map(s=>{const o={date:s.date,focus:s.focus,notes:s.notes,clubs:(s.clubs||[]).map(enrich)};if(hasShots(s)){const cls={};s.shots.forEach(x=>{if(x.cls)cls[x.club+": "+x.cls]=(cls[x.club+": "+x.cls]||0)+1});o.trackmanLabels=cls;o.driverShots=s.shots.filter(x=>x.club==="Driver").map(x=>({carry:x.carry,off:x.off,curve:x.curve,smash:x.smash,ftt:x.ftt,path:x.path,ftp:x.ftp,ix:x.ix,iy:x.iy,aoa:x.aoa,spin:x.spin,dloft:x.dloft}))}return o});
  const q=$("#coachQ").value.trim();
  const prompt=`You are a PGA-level golf coach who reads Trackman launch monitor data. Player: ${R()?"right":"left"}-handed amateur${settings.handicap?`, handicap index ${settings.handicap}`:""}${settings.goal?`, goal ${settings.goal}`:""}. Practicing in a simulator bay.
Sign conventions: offline/curve/hla negative = left; path positive = in-to-out; face (ftt) and ftp negative = closed; ix negative = heel, positive = toe (mm); iy negative = low, positive = high (mm); aoa negative = hitting down; lpd = low point inches, positive = ahead of the ball. Club averages include sd. Gear effect: heel strikes on woods add fade spin; toe strikes add draw spin.
Sessions (oldest to newest, JSON):
${JSON.stringify(data)}
${q?`The player asks: ${q}\n`:""}
Write a concise coaching read in plain text (no markdown symbols). Sections with a short CAPS label on its own line: WHAT'S WORKING (1-2 lines); BIGGEST LEAK (with the numbers); WHY IT'S HAPPENING (connect strike, face, path, curve); DRILLS (2-3: setup, reps, Trackman number and target); CHECKPOINT FOR NEXT SESSION (numeric targets). Under 320 words. Base everything on the numbers.`;
  const btn=$("#askCoach");btn.disabled=true;out.textContent="Reading your numbers…";
  try{await sampleFn(prompt,{onText:({text})=>{out.textContent=text},cache:false})}
  catch(e){out.textContent=e&&e.code==="not_granted"?"Coaching needs permission; allow it from the artifact's permissions menu.":e&&e.code==="rate_limited"?"Too many requests right now. Try again in a minute.":"Couldn't get a coaching read. Try again."}
  finally{btn.disabled=false}});

