/* ---------- CSV import ---------- */
let pending=null;
async function handleFile(file){if(!file)return;try{const text=await file.text();const shots=BayParse.parse(text,settings.hand);pending=BayParse.toSession(shots,{});
  const dupe=sessions.find(s=>s.importKey&&s.importKey===pending.importKey);const clubs=[...new Set(shots.map(s=>s.club))].sort((a,b)=>idx(a)-idx(b));
  $("#impSummary").textContent=`${shots.length} shots · ${clubs.join(", ")}${dupe?" · already in EagleEye":""}`;$("#impDate").value=pending.date;$("#importPreview").hidden=false;$("#impSave").disabled=!!dupe}
  catch(e){pending=null;$("#importPreview").hidden=true;toast(e.message||"Couldn't read that file")}}
$("#csvFile").addEventListener("change",e=>handleFile(e.target.files[0]));
const drop=$("#drop");["dragenter","dragover"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add("over")}));["dragleave","drop"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove("over")}));
drop.addEventListener("drop",e=>handleFile(e.dataTransfer.files[0]));
$("#impCancel").addEventListener("click",()=>{pending=null;$("#importPreview").hidden=true;$("#csvFile").value=""});
$("#impSave").addEventListener("click",async()=>{if(!pending)return;pending.date=$("#impDate").value||pending.date;pending.focus=$("#impFocus").value.trim();try{pending.bay=localStorage.getItem("baylog.bay")||""}catch(_){}
  const b=$("#impSave");b.disabled=true;try{await addSession(pending);toast("Imported "+pending.shots.length+" shots");pending=null;$("#importPreview").hidden=true;$("#csvFile").value="";curId=null;club="all";animateNext=true;go("session")}catch(e){toast("Couldn't save: "+(e&&e.message||"try again"))}finally{b.disabled=false}});

