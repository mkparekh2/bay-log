/* ---------- settings ---------- */
function renderSettings(){$("#sHcp").value=settings.handicap??"";$("#sGoal").value=settings.goal??"";$("#sHand").value=settings.hand||"R"}
function renderGoal(){const g=$("#goalBox");g.textContent="";const hv=roundsDoc&&roundsDoc.handicapIndex!=null?String(roundsDoc.handicapIndex):settings.handicap;if(hv!==""&&hv!=null){g.appendChild(document.createTextNode("HCP "));const b=document.createElement("b");b.textContent=hv;g.appendChild(b);if(settings.goal){g.appendChild(document.createTextNode(" → "));const b2=document.createElement("b");b2.textContent=settings.goal;g.appendChild(b2)}}}
$("#setForm").addEventListener("submit",async e=>{e.preventDefault();settings={handicap:$("#sHcp").value.trim(),goal:$("#sGoal").value.trim(),hand:$("#sHand").value};await saveSettings();renderAll();toast("Settings saved")});

