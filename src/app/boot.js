/* ---------- boot ---------- */
resetForm();try{const b=localStorage.getItem("baylog.bay");if(b)$("#fBay").value=b}catch(_){}
tab=(location.hash.slice(1))||"home";
(async()=>{
  const C=window.claude;
  if(C&&C.use){
    C.use("sample").then(s=>{sampleFn=s;if(tab==="practice")renderPractice()}).catch(()=>{});
    const user=await C.use("user").catch(()=>null);db=await C.use("db").catch(()=>null);
    if(db){mode="db";canWrite=true;if(user){try{canWrite=(await user.canEdit())!==false}catch(_){}}
      const timer=setTimeout(()=>{if(!sessions.length)toast("Still loading your sessions…")},10000);
      db.collection("sessions").onSnapshot(snap=>{clearTimeout(timer);sessions=snap.docs.map(d=>({id:d.id,...d.data()}));renderAll()},()=>{clearTimeout(timer);toast("Couldn't load sessions")});
      db.doc("settings/main").onSnapshot(d=>{if(d.exists){settings={...settings,...d.data()};renderAll()}},()=>{});
      db.collection("simrounds").onSnapshot(snap=>{simRounds=snap.docs.map(d=>({id:d.id,...d.data()}));renderAll()},()=>{});
      db.doc("rounds/all").onSnapshot(d=>{if(d.exists){roundsDoc=d.data();renderAll()}},()=>{});
      return}
    mode="local";canWrite=true;loadLocal();renderAll();return}
  mode="static";canWrite=false;sessions=await loadStatic();
  if(!sessions.length&&new URLSearchParams(location.search).has("local")){mode="local";canWrite=true;loadLocal()}
  renderAll();
})();
renderAll();
