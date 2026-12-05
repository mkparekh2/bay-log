/* ---------- manual log ---------- */
function clubRow(pref){
  const card=document.createElement("div");card.className="clubcard";const sel=document.createElement("select");sel.setAttribute("aria-label","Club");CLUBS.forEach(c=>{const o=document.createElement("option");o.value=o.textContent=c;sel.appendChild(o)});sel.value=pref||"7i";
  const head=document.createElement("div");head.className="ch";head.appendChild(sel);const calc=document.createElement("span");calc.className="calc";head.appendChild(calc);
  const rm=document.createElement("button");rm.type="button";rm.className="btn ghost";rm.textContent="Remove";rm.addEventListener("click",()=>card.remove());head.appendChild(rm);
  const m=document.createElement("div");m.className="metrics";
  INPUTS.forEach(([k,l])=>{const lab=document.createElement("label");lab.className="f";lab.textContent=l;const i=document.createElement("input");i.inputMode=k==="shots"?"numeric":"decimal";i.dataset.k=k;i.addEventListener("input",upd);lab.appendChild(i);m.appendChild(lab)});
  function upd(){const g=k=>num(m.querySelector(`[data-k="${k}"]`).value);const parts=[];const bs=g("ballSpeed"),cs=g("clubSpeed");if(bs&&cs)parts.push("smash "+(bs/cs).toFixed(2));const fa=g("face"),pa=g("path");if(fa!=null&&pa!=null)parts.push("face-to-path "+(fa-pa).toFixed(1)+"°");calc.textContent=parts.join(" · ")}
  card.append(head,m);return card;
}
function today(){const t=new Date();return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`}
function resetForm(){$("#fDate").value=today();$("#fFocus").value="";$("#fNotes").value="";const r=$("#clubRows");r.textContent="";["Driver","7i","PW"].forEach(c=>r.appendChild(clubRow(c)))}
$("#addClub").addEventListener("click",()=>{const r=$("#clubRows");const used=[...r.querySelectorAll("select")].map(s=>s.value);r.appendChild(clubRow(CLUBS.find(c=>!used.includes(c))))});
$("#resetForm").addEventListener("click",resetForm);
$("#logForm").addEventListener("submit",async e=>{e.preventDefault();
  const clubs=[...document.querySelectorAll("#clubRows .clubcard")].map(card=>{const o={club:card.querySelector("select").value};card.querySelectorAll("input").forEach(i=>{const v=num(i.value);if(v!=null)o[i.dataset.k]=v});return o}).filter(c=>Object.keys(c).length>1);
  if(!clubs.length){toast("Add at least one club with numbers");return}
  const sess={date:$("#fDate").value,bay:$("#fBay").value.trim(),focus:$("#fFocus").value.trim(),notes:$("#fNotes").value.trim(),clubs,createdAt:Date.now()};
  const btn=$("#saveBtn");btn.disabled=true;try{await addSession(sess);toast("Session saved");try{localStorage.setItem("baylog.bay",sess.bay)}catch(_){}resetForm();curId=null;go("session")}catch(err){toast("Couldn't save: "+(err&&err.message||"try again"))}finally{btn.disabled=false}});

