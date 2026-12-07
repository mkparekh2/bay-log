/* ---------- state ---------- */
let sessions=[];let simRounds=[];let settings={handicap:"",goal:"",hand:"R"};
let db=null,canWrite=false,mode="loading",sampleFn=null;
let curId=null,club="all",tab="home",shotSort={k:"n",dir:1},animateNext=true;
const $=s=>document.querySelector(s);
const num=v=>(v===""||v==null||isNaN(+v))?null:+v;
function toast(t){const el=$("#toast");el.textContent=t;el.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>el.hidden=true,2600)}
function enrich(c){const o={...c};if(o.smash==null&&o.ballSpeed&&o.clubSpeed)o.smash=+(o.ballSpeed/o.clubSpeed).toFixed(2);if(o.ftp==null&&o.face!=null&&o.path!=null)o.ftp=+(o.face-o.path).toFixed(1);return o}
function sorted(){return sessions.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.createdAt||0)-(b.createdAt||0))}
function realSorted(){const s=sorted();const r=s.filter(x=>!x.example);return r.length?r:s}
function pd(d){const [y,m,dd]=String(d).split("-").map(Number);return new Date(y,m-1,dd)}
function fmtDate(d){return pd(d).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function fmtShort(d){return pd(d).toLocaleDateString(undefined,{month:"short",day:"numeric"})}
function f(v,d=0){return v==null||!isFinite(v)?"–":(+v).toFixed(d)}
const R=()=>settings.hand!=="L";
function lr(v,unit){if(v==null||!isFinite(v))return"–";const a=Math.abs(v);if(a<0.05)return"0"+(unit||"");return a.toFixed(1)+(unit||"")+" "+(v<0?"L":"R")}
function heelToe(v){if(v==null||!isFinite(v))return"–";const a=Math.abs(v);return a<1?"center":a.toFixed(0)+" mm "+(v<0?"heel":"toe")}
function hiLo(v){if(v==null||!isFinite(v))return"–";const a=Math.abs(v);return a<1?"center":a.toFixed(0)+" mm "+(v<0?"low":"high")}
function cur(){return sessions.find(s=>s.id===curId)||realSorted().slice(-1)[0]||null}
function sessShots(s){if(!s)return[];if(Array.isArray(s.shots)&&s.shots.length)return s.shots;
  return (s.clubs||[]).filter(c=>c.carry!=null).map((c,i)=>({n:i+1,club:c.club,carry:c.carry,total:c.total,off:c.offline,offC:c.offline,hla:c.face!=null?c.face:0,peak:c.height,smash:c.smash,ftt:c.face,path:c.path,ftp:c.face!=null&&c.path!=null?c.face-c.path:null,aoa:c.aoa,spin:c.spin,vla:c.launch,bs:c.ballSpeed,cs:c.clubSpeed,_avg:true}))}
function hasShots(s){return !!(s&&Array.isArray(s.shots)&&s.shots.length)}
function clubsOf(s){return [...new Set(sessShots(s).map(x=>x.club))].sort((a,b)=>idx(a)-idx(b))}
function clubColor(c,clubs){const i=clubs.indexOf(c);return `var(${KCOL[(i<0?0:i)%KCOL.length]})`}
function inView(s){const all=sessShots(s);return club==="all"?all:all.filter(x=>x.club===club)}

