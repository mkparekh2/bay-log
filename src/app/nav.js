/* ---------- tabs & filter ---------- */
const TABS=["home","session","strike","shape","course","numbers","progress","compare","rounds","sim","practice","add","history","settings"];
const FILTER_TABS=["session","strike","shape","numbers"];
function show(t){if(!TABS.includes(t)||(!canWrite&&(t==="add"||t==="settings")))t="home";tab=t;
  document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===t));
  document.querySelectorAll("[data-view]").forEach(s=>s.hidden=s.dataset.view!==t||(!sessions.length&&!["home","add","settings","history","rounds","sim"].includes(t)));
  $("#filterbar").hidden=!FILTER_TABS.includes(t)||!sessions.length;
  $("#emptyAll").hidden=!!sessions.length||["home","add","settings","rounds","sim"].includes(t);
  renderTab();}
function go(t){show(t);try{history.replaceState(null,"","#"+t)}catch(_){};window.scrollTo({top:0})}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
window.addEventListener("hashchange",()=>show(location.hash.slice(1)));
$("#sessSel").addEventListener("change",e=>{curId=e.target.value;club="all";animateNext=true;renderFilter();renderTab()});

function renderFilter(){
  const sel=$("#sessSel");sel.textContent="";
  realSorted().slice().reverse().concat(sorted().filter(s=>s.example&&realSorted().indexOf(s)<0)).forEach(s=>{const o=document.createElement("option");o.value=s.id;o.textContent=fmtDate(s.date)+(hasShots(s)?` · ${s.shots.length} shots`:" · averages")+(s.example?" · example":"");sel.appendChild(o)});
  const c=cur();if(!c)return;curId=c.id;sel.value=c.id;
  const clubs=clubsOf(c);if(club!=="all"&&!clubs.includes(club))club="all";
  const chips=$("#chips");chips.textContent="";const all=sessShots(c);
  [["all","All clubs"],...clubs.map(x=>[x,x])].forEach(([v,l])=>{const b=document.createElement("button");b.className="chip-btn";b.type="button";b.setAttribute("aria-pressed",club===v);
    if(v!=="all"){const i=document.createElement("i");i.style.background=clubColor(v,clubs);b.appendChild(i)}
    b.appendChild(document.createTextNode(l));if(v!=="all"&&hasShots(c)){const ct=document.createElement("span");ct.className="ct";ct.textContent=all.filter(s=>s.club===v).length;b.appendChild(ct)}
    b.addEventListener("click",()=>{club=v;animateNext=true;renderFilter();renderTab()});chips.appendChild(b)});
}
function renderTab(){if(!sessions.length&&!["home","add","settings","history","rounds","sim"].includes(tab))return;
  ({home:renderHome,session:renderSession,strike:renderStrike,shape:renderShape,course:renderCourse,compare:renderCompare,rounds:renderRounds,sim:renderSim,numbers:renderNumbers,progress:renderProgress,practice:renderPractice,history:renderHistory,settings:renderSettings,add:()=>{}})[tab]()}

document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#logoHome").addEventListener("click",e=>{e.preventDefault();go("home")});
