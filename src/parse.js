/*PARSE-START*/
var BayParse=(function(){
  const CLUBMAP={"driver":"Driver","pitching wedge":"PW","gap wedge":"GW","approach wedge":"GW","attack wedge":"GW","sand wedge":"SW","lob wedge":"LW"};
  function mapClub(t){const s=String(t||"").trim();const k=s.toLowerCase();if(CLUBMAP[k])return CLUBMAP[k];let m=k.match(/^(\d+)\s*iron/);if(m)return m[1]+"i";m=k.match(/^(\d+)\s*wood/);if(m)return m[1]+"W";m=k.match(/^(\d+)\s*hybrid/);if(m)return m[1]+"H";m=k.match(/^(\d{2})\s*(°|deg)?/);if(m)return m[1]+"°";if(/^pw$/.test(k))return"PW";return s||"Unknown"}
  function rowsOf(text){const rows=[];let row=[],cur="",q=false;for(let i=0;i<text.length;i++){const ch=text[i];if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===','){row.push(cur);cur=""}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=""}else cur+=ch}if(cur!==""||row.length){row.push(cur);rows.push(row)}return rows.filter(r=>r.some(c=>c.trim()!==""))}
  function pv(v,hand){if(v==null)return null;v=String(v).trim();if(!v)return null;if(/^neutral$/i.test(v))return 0;const m=v.match(/-?\d+(\.\d+)?/);if(!m)return null;let x=parseFloat(m[0]);const sfx=v.slice(m.index+m[0].length).toLowerCase().replace(/^\s*(°|mm|yds?|rpm|mph|in(?=\s|$))?\s*/,"").trim();const a=Math.abs(x),R=hand!=="L";
    if(sfx==="l")return -a;if(sfx==="r")return a;if(sfx==="closed")return R?-a:a;if(sfx==="open")return R?a:-a;if(sfx==="in-to-out")return R?a:-a;if(sfx==="out-to-in")return R?-a:a;if(sfx==="heel")return -a;if(sfx==="toe")return a;if(sfx==="high")return a;if(sfx==="low")return -a;if(sfx==="before")return a;if(sfx==="after")return -a;return x}
  const COLS={n:["shot number","shot"],t:["date","time","timestamp"],cls:["classification","shot type"],clubType:["club type","club"],clubName:["club name"],carry:["carry","carry flat - length","carry distance"],total:["total","total distance","est. total flat - length"],off:["offline","side","carry flat - side"],offC:["offline carry"],shotAng:["angle of shot"],peak:["peak height","height","max height - height"],hang:["hang time"],cs:["club speed"],bs:["ball speed"],smash:["smash factor"],hla:["horizontal launch angle","launch direction"],vla:["vertical launch angle","launch angle"],land:["landing angle"],spin:["backspin","spin rate"],side:["sidespin"],curve:["curve"],cf:["curve factor"],aoa:["angle of attack","attack angle"],ftt:["face to target","face angle"],path:["club path"],ftp:["face to path"],ix:["face impact x","impact offset"],iy:["face impact y","impact height"],cr:["closure rate"],lpd:["low point distance"],dplane:["d-plane tilt"],dloft:["dynamic loft"],score:["total score"],clubScore:["club score"],launchScore:["launch score"],dirScore:["direction score"],shapeScore:["shape score"],targetScore:["target score"]};
  function parse(text,hand,keepRow){
    const rows=rowsOf(text.replace(/^﻿/,""));if(rows.length<2)throw new Error("That file looks empty.");
    const head=rows[0].map(h=>h.trim().toLowerCase());let units=null,start=1;
    if(rows[1]&&rows[1][0].trim()===""&&rows[1].some(c=>/\[.*\]/.test(c))){units=rows[1].map(u=>u.trim().toLowerCase());start=2}
    const ix={};for(const k in COLS){const i=COLS[k].map(n=>head.indexOf(n)).find(i=>i>=0);if(i!=null&&i>=0)ix[k]=i}
    if(ix.clubType==null||ix.carry==null)throw new Error("Couldn't find Club type and Carry columns. Export from SwingSync's Shot Table or Trackman as CSV.");
    const unit=k=>units&&ix[k]!=null?units[ix[k]]||"":"";
    const dist=k=>{const u=unit(k);return u.includes("[m]")?1.0936:1};
    const speed=k=>{const u=unit(k);return u.includes("km/h")?0.6214:u.includes("m/s")?2.2369:1};
    const peakF=(()=>{const u=unit("peak");return u.includes("[m]")?3.2808:u.includes("[ft]")?1:3})();
    const shots=[];
    for(let r=start;r<rows.length;r++){const row=rows[r];const g=k=>ix[k]!=null?row[ix[k]]:"";const P=k=>pv(g(k),hand);
      const club=mapClub(g("clubType"));if(!g("clubType").trim())continue;
      const s={n:+g("n")||shots.length+1,t:g("t").trim()||null,cls:g("cls").trim()||null,club,
        carry:P("carry"),total:P("total"),off:P("off"),offC:P("offC"),peak:P("peak"),hang:P("hang"),cs:P("cs"),bs:P("bs"),smash:P("smash"),hla:P("hla"),vla:P("vla"),land:P("land"),spin:P("spin"),side:P("side"),curve:P("curve"),aoa:P("aoa"),ftt:P("ftt"),path:P("path"),ftp:P("ftp"),ix:P("ix"),iy:P("iy"),cr:P("cr"),lpd:P("lpd"),dplane:P("dplane"),dloft:P("dloft"),score:P("score"),clubScore:P("clubScore"),launchScore:P("launchScore"),dirScore:P("dirScore"),shapeScore:P("shapeScore"),targetScore:P("targetScore")};
      ["carry","total","off","offC","curve"].forEach(k=>{if(s[k]!=null)s[k]=+(s[k]*dist(k)).toFixed(1)});
      ["cs","bs"].forEach(k=>{if(s[k]!=null)s[k]=+(s[k]*speed(k)).toFixed(1)});
      if(s.peak!=null)s.peak=+(s.peak*peakF).toFixed(1);
      if(s.smash==null&&s.bs&&s.cs)s.smash=+(s.bs/s.cs).toFixed(3);
      if(s.ftp==null&&s.ftt!=null&&s.path!=null)s.ftp=+(s.ftt-s.path).toFixed(2);
      if(s.ix===0&&s.iy==null)s.ix=null;
      if(s.carry==null)continue;
      Object.keys(s).forEach(k=>{if(s[k]==null)delete s[k]});
      if(keepRow)s._row=r;
      shots.push(s);}
    if(!shots.length)throw new Error("No shots with carry numbers found.");
    // SwingSync can restart shot numbers mid-session: order by time and renumber when numbers repeat.
    if(!keepRow&&new Set(shots.map(s=>s.n)).size<shots.length&&shots.every(s=>s.t)){shots.sort((a,b)=>Date.parse(a.t)-Date.parse(b.t));shots.forEach((s,i)=>s.n=i+1)}
    return shots;}
  function mean(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
  function sd(a){if(a.length<2)return null;const m=mean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)*(y-m),0)/(a.length-1))}
  function vals(ss,k){return ss.map(s=>s[k]).filter(v=>v!=null&&isFinite(v))}
  function aggregate(shots){const g={};shots.forEach(s=>(g[s.club]=g[s.club]||[]).push(s));
    return Object.keys(g).map(club=>{const ss=g[club];const M=k=>{const v=mean(vals(ss,k));return v==null?undefined:+v.toFixed(2)};const S=k=>{const v=sd(vals(ss,k));return v==null?undefined:+v.toFixed(2)};
      const o={club,shots:ss.length,carry:M("carry"),total:M("total"),ballSpeed:M("bs"),clubSpeed:M("cs"),smash:M("smash"),launch:M("vla"),spin:M("spin"),aoa:M("aoa"),path:M("path"),face:M("ftt"),ftp:M("ftp"),offline:M("off"),height:M("peak"),dloft:M("dloft"),ix:M("ix"),iy:M("iy"),lpd:M("lpd"),land:M("land"),curve:M("curve"),score:M("score"),hla:M("hla")};
      const sdv={carry:S("carry"),offline:S("off"),smash:S("smash"),ftp:S("ftp"),face:S("ftt"),path:S("path"),aoa:S("aoa"),spin:S("spin"),ballSpeed:S("bs"),clubSpeed:S("cs"),ix:S("ix"),iy:S("iy"),launch:S("vla"),dloft:S("dloft"),total:S("total")};
      Object.keys(sdv).forEach(k=>sdv[k]===undefined&&delete sdv[k]);o.sd=sdv;Object.keys(o).forEach(k=>o[k]===undefined&&delete o[k]);return o})}
  function localDate(t){const d=t?new Date(t):new Date();if(isNaN(d))return null;return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
  function toSession(shots,opts){opts=opts||{};const first=shots.find(s=>s.t);return {date:opts.date||localDate(first&&first.t)||localDate(),bay:opts.bay||"",focus:opts.focus||"",notes:opts.notes||"",source:opts.source||"csv",importKey:first&&first.t?String(first.t):("n"+shots.length+"-"+shots[0].carry),createdAt:Date.now(),clubs:aggregate(shots),shots}}
  // Trackman / SwingSync round export: one row per shot with Hole, Par, Hole score, lies and strokes gained.
  // Club labels in sim rounds aren't reliable, so they're dropped; shots are grouped by situation instead.
  function isRound(text){const h=(rowsOf(String(text).replace(/^﻿/,"").split(/\r?\n/)[0]+"\n")[0]||[]).map(x=>x.trim().toLowerCase());return h.includes("hole")&&h.includes("hole score")}
  function groupOf(lie,par,start){if(lie==="tee"&&par>3)return"tee";if(start==null)return"short";return start>=150?"long":start>=100?"mid":start>=50?"wedge":"short"}
  function parseRound(text,hand){
    const rows=rowsOf(String(text).replace(/^﻿/,""));const head=rows[0].map(h=>h.trim().toLowerCase());const col=n=>head.indexOf(n);
    const C={course:col("course"),tee:col("tee"),date:col("date"),hole:col("hole"),par:col("par"),hs:col("hole score"),sn:col("shot number"),res:col("result"),lie:col("launch lie"),fin:col("final lie"),sg:col("strokes gained"),cat:col("strokes gained category"),start:col("starting distance"),pin:col("distance to pin"),counts:col("counts toward score"),ctype:col("club type")};
    if(C.hole<0||C.hs<0)throw new Error("That doesn't look like a round export (no Hole column).");
    const first=rows.find((r,i)=>i>0&&r[C.hole]&&r[C.hole].trim()&&/\d/.test(r[C.hole]));if(!first)throw new Error("No holes found in that round.");
    const holes={};rows.forEach((r,i)=>{if(i===0)return;const h=parseInt(r[C.hole]);if(!h)return;holes[h]={h,par:parseInt(r[C.par])||null,score:parseInt(r[C.hs])||null}});
    const num=(r,i)=>{if(i<0)return null;const v=parseFloat(r[i]);return isFinite(v)?v:null};
    const shots=parse(text,hand,true).map(s=>{const r=rows[s._row];const srcRow=s._row;const h=parseInt(r[C.hole]);const par=holes[h]?holes[h].par:null;const start=num(r,C.start);
      const o={...s,h,sn:parseInt(r[C.sn])||null,par,lie:(r[C.lie]||"").trim().toLowerCase()||null,fin:(r[C.fin]||"").trim().toLowerCase()||null,res:(r[C.res]||"").trim().toLowerCase()||null,
        sg:num(r,C.sg),cat:(r[C.cat]||"").trim().toUpperCase()||null,start,pin:num(r,C.pin),counts:C.counts<0||!/^no$/i.test((r[C.counts]||"").trim())};
      o.grp=groupOf(o.lie,par,start);["_row","club","n","t"].forEach(k=>delete o[k]);Object.keys(o).forEach(k=>{if(o[k]==null)delete o[k]});o._srcRow=srcRow;return o});
    // Putts have no carry, so parse() skips them; keep them here when the sim recorded real putts (not auto-putt).
    const used=new Set(shots.map(x=>x._srcRow));
    rows.forEach((r,i)=>{if(i===0||used.has(i))return;const h=parseInt(r[C.hole]);if(!h)return;const cat=(r[C.cat]||"").trim().toUpperCase();const ct=(r[C.ctype]||"").trim().toLowerCase();
      if(cat!=="PUTT"&&!/putter/.test(ct))return;const o={putt:true,grp:"putt",h,sn:parseInt(r[C.sn])||null,par:holes[h]?holes[h].par:null,lie:(r[C.lie]||"").trim().toLowerCase()||null,fin:(r[C.fin]||"").trim().toLowerCase()||null,res:(r[C.res]||"").trim().toLowerCase()||null,sg:num(r,C.sg),cat:"PUTT",start:num(r,C.start),pin:num(r,C.pin)};
      Object.keys(o).forEach(k=>{if(o[k]==null)delete o[k]});shots.push(o)});
    shots.forEach(x=>delete x._srcRow);
    shots.sort((a,b)=>a.h-b.h||a.sn-b.sn);
    // Per hole: a last shot that "finishes in the hole" but still has distance to the pin is a conceded putt (gimme).
    Object.values(holes).forEach(H=>{const hs=shots.filter(x=>x.h===H.h);const last=hs[hs.length-1];H.rows=hs.length;H.putts=hs.filter(x=>x.putt).length;
      H.gimme=last&&last.fin==="hole"&&(last.pin||0)>0.05&&last.res!=="hole_out"?1:0;H.auto=hs.some(x=>x.res==="auto_putt");
      H.pen=H.score!=null&&!H.auto?Math.max(0,H.score-H.rows-H.gimme):0});
    const hl=Object.values(holes).sort((a,b)=>a.h-b.h);const t=(first[C.date]||"").trim();
    return {kind:"simround",date:localDate(t)||localDate(),course:(first[C.course]||"").trim(),tee:(first[C.tee]||"").trim(),
      par:hl.reduce((a,x)=>a+(x.par||0),0),score:hl.reduce((a,x)=>a+(x.score||0),0),holes:hl,shots,
      importKey:"R"+t+"|"+(first[C.course]||"").trim(),source:"csv",createdAt:Date.now()}}
  return {parse,aggregate,toSession,mapClub,mean,sd,vals,isRound,parseRound,groupOf};
})();
/*PARSE-END*/