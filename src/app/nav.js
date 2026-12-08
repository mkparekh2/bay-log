/* ---------- navigation: five destinations, one config ---------- */
// Page ids (the URL hash) are unchanged from the old flat tabs, so #strike, #compare, #rounds and go("…") keep working.
const NAV_ICONS={
 home:'<path d="M4 11.2 12 4.5l8 6.7V19.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
 analyze:'<path d="M4 4v16h16"/><circle cx="9" cy="14.5" r="1.6"/><circle cx="12.5" cy="9.5" r="1.6"/><circle cx="16" cy="13" r="1.6"/><circle cx="18.5" cy="7" r="1.6"/>',
 game:'<path d="M7 20.5V3.5"/><path d="M7 4h10l-2.6 3.4L17 11H7"/><ellipse cx="9.5" cy="20.5" rx="5" ry="1.2"/>',
 progress:'<path d="M3.5 17 9 11.5l4 4 7.5-7.5"/><path d="M15 8h5.5v5.5"/>',
 practice:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.3"/>'};
const NAV=[
 {k:"home",l:"Home",pages:[{id:"home",l:"Home"}]},
 {k:"analyze",l:"Analyze",pages:[{id:"session",l:"Session"},{id:"strike",l:"Strike"},{id:"shape",l:"Shape"},{id:"numbers",l:"Numbers"}]},
 {k:"game",l:"My Game",slug:"my-game",pages:[{id:"course",l:"Course"},{id:"rounds",l:"Rounds"},{id:"sim",l:"Sim Rounds"}]},
 {k:"progress",l:"Progress",pages:[{id:"progress",l:"Trends"},{id:"compare",l:"Compare"},{id:"history",l:"History"}]},
 {k:"practice",l:"Practice",pages:[{id:"practice",l:"Practice"}]}];
const UTIL_PAGES={add:"#hImport",settings:"#hSettings"};
const TABS=NAV.flatMap(p=>p.pages.map(x=>x.id)).concat(Object.keys(UTIL_PAGES));
const FILTER_TABS=["session","strike","shape","numbers"];
const NO_DATA_OK=["home","add","settings","history","rounds","sim"];
const primaryOf=t=>NAV.find(p=>p.pages.some(x=>x.id===t))||null;
// Remember the last page opened in each section for this browsing session.
let lastSub={};try{lastSub=JSON.parse(sessionStorage.getItem("eagleeye.nav")||"{}")||{}}catch(_){lastSub={}}
const subFor=p=>{const v=lastSub[p.k];return p.pages.some(x=>x.id===v)?v:p.pages[0].id};
// Accepts page ids plus section names (#analyze, #my-game, #trends, #import) and falls back to Home.
function resolveRoute(h){h=String(h||"").replace(/^#/,"").toLowerCase();if(!h)return"home";if(TABS.includes(h))return h;
  const alias={trends:"progress",import:"add","sim-rounds":"sim",simrounds:"sim",mygame:"my-game",game:"my-game"};if(alias[h]&&TABS.includes(alias[h]))return alias[h];
  const p=NAV.find(p=>p.k===h||(p.slug&&(p.slug===h||p.slug===alias[h])));return p?subFor(p):"home"}

function buildNav(){
  const pn=$("#pnav"),bn=$("#bnav");pn.textContent="";bn.textContent="";
  NAV.forEach(p=>{
    const a=document.createElement("a");a.className="pn";a.dataset.primary=p.k;a.textContent=p.l;a.href="#"+subFor(p);pn.appendChild(a);
    const b=document.createElement("a");b.className="bn";b.dataset.primary=p.k;b.href="#"+subFor(p);
    b.innerHTML=`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${NAV_ICONS[p.k]}</g></svg><span></span>`;b.querySelector("span").textContent=p.l;bn.appendChild(b);
    [a,b].forEach(x=>x.addEventListener("click",e=>{e.preventDefault();const t=subFor(p);if(t===tab&&p.pages.length===1){window.scrollTo({top:0,behavior:"smooth"});return}go(t)}))});
}
function syncNav(t){
  const p=primaryOf(t);
  document.querySelectorAll("[data-primary]").forEach(a=>{const on=!!p&&a.dataset.primary===p.k;on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current");const P=NAV.find(x=>x.k===a.dataset.primary);a.href="#"+(P.k===(p&&p.k)?t:subFor(P))});
  const sn=$("#snav");sn.textContent="";sn.hidden=!p||p.pages.length<2;
  if(p&&p.pages.length>1){sn.setAttribute("aria-label",p.l+" pages");p.pages.forEach(x=>{const a=document.createElement("a");a.className="sn";a.dataset.tab=x.id;a.href="#"+x.id;a.textContent=x.l;if(x.id===t)a.setAttribute("aria-current","page");
    a.addEventListener("click",e=>{e.preventDefault();go(x.id)});sn.appendChild(a)})}
  Object.entries(UTIL_PAGES).forEach(([id,sel])=>{const b=$(sel);if(b)b.setAttribute("aria-pressed",String(t===id))});
  document.body.dataset.page=t;document.body.dataset.section=p?p.k:"util";
}
// Import and Settings need edit access; a deep link to them waits until access is known, then opens.
let pendingUtil=null;
function show(t){t=resolveRoute(t);if(!canWrite&&(t==="add"||t==="settings")){pendingUtil=t;t="home"}else if(pendingUtil&&canWrite&&t==="home"&&tab==="home"){t=pendingUtil;pendingUtil=null}tab=t;
  const p=primaryOf(t);if(p){lastSub[p.k]=t;try{sessionStorage.setItem("eagleeye.nav",JSON.stringify(lastSub))}catch(_){}}
  syncNav(t);
  document.querySelectorAll("[data-view]").forEach(s=>s.hidden=s.dataset.view!==t||(!sessions.length&&!NO_DATA_OK.includes(t)));
  $("#filterbar").hidden=!FILTER_TABS.includes(t)||!sessions.length;
  $("#emptyAll").hidden=!!sessions.length||NO_DATA_OK.includes(t);
  renderTab();}
// go(): switch page now, add a history entry so back/forward work, and start at the top.
function go(t){pendingUtil=null;const want=resolveRoute(t);show(want);const h="#"+tab;if(location.hash!==h){try{history.pushState(null,"",h)}catch(_){try{location.hash=h}catch(__){}}}window.scrollTo({top:0})}
function onRoute(){const t=resolveRoute(location.hash);if(t===tab)return;show(t);window.scrollTo({top:0})}
window.addEventListener("popstate",onRoute);window.addEventListener("hashchange",onRoute);
buildNav();
$("#hImport").addEventListener("click",()=>go("add"));
$("#hSettings").addEventListener("click",()=>go("settings"));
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
function renderTab(){if(!sessions.length&&!NO_DATA_OK.includes(tab))return;
  ({home:renderHome,session:renderSession,strike:renderStrike,shape:renderShape,course:renderCourse,compare:renderCompare,rounds:renderRounds,sim:renderSim,numbers:renderNumbers,progress:renderProgress,practice:renderPractice,history:renderHistory,settings:renderSettings,add:()=>{}})[tab]()}

document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#logoHome").addEventListener("click",e=>{e.preventDefault();go("home")});
