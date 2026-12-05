/* =========================================================
   PERSONALIZED TARGETS
   ========================================================= */
function lerpTable(tab,x){if(x<=tab[0][0])return[tab[0][1],tab[0][2]];const L=tab[tab.length-1];if(x>=L[0])return[L[1],L[2]];
  for(let i=1;i<tab.length;i++){if(x<=tab[i][0]){const a=tab[i-1],b=tab[i];const r=(x-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*r,a[2]+(b[2]-a[2])*r]}}}
const DRV_LAUNCH=[[80,15,18],[90,13.5,16.5],[100,12,15],[110,10.5,13.5]];
const DRV_SPIN=[[80,2700,3100],[90,2500,2900],[100,2300,2700],[110,2100,2500]];
const IRON_LAUNCH={"3i":[11,14],"4i":[12,15],"5i":[13,16],"6i":[14.5,17.5],"7i":[16,19],"8i":[17.5,21],"9i":[19.5,23.5],PW:[23,27],GW:[25,30],SW:[28,33],LW:[30,36]};
function wedgeKey(c){return /GW|50|52/.test(c)?"GW":/SW|54|56/.test(c)?"SW":"LW"}
function targetsFor(c,cs){const k=kind(c);const sm=smashTarget(c);const t={smash:[sm-0.03,Infinity],face:[-1.5,1.5],ftp:[-2,2],ix:[-heelLimit(c),heelLimit(c)]};
  if(k==="driver"){const v=cs||95;t.launch=lerpTable(DRV_LAUNCH,v).map(x=>Math.round(x*2)/2);t.spin=lerpTable(DRV_SPIN,v).map(x=>Math.round(x/50)*50);t.aoa=[1,5];t.land=[32,40];t.peak=[80,110];t.path=[-1,4];t.potential=Math.round(v*1.48*1.72)}
  else if(k==="wood"){t.launch=[10,14];t.spin=[3200,4200];t.aoa=[-2,1];t.land=[38,46];t.peak=[75,105];t.path=[-2,3]}
  else if(k==="hybrid"){t.launch=[11,15];t.spin=[3800,4800];t.aoa=[-3,-1];t.land=[42,50];t.peak=[75,105];t.path=[-2,3]}
  else{t.launch=IRON_LAUNCH[c]||IRON_LAUNCH[k==="pw"?"PW":wedgeKey(c)];const n=k==="iron"?ironNum(c):k==="pw"?10:({GW:11,SW:12,LW:13})[wedgeKey(c)];
    t.spin=[600*n+1000,1000*n+1500];t.aoa=k==="iron"?[-5,-2.5]:[-6,-3];t.land=[45,Infinity];t.peak=k==="iron"?[70,105]:[55,95];t.path=[-2,3]}
  return t}
const TGT_COLS=[["smash","Smash",2,"smash"],["launch","Launch °",1,"launch"],["spin","Spin rpm",0,"spin"],["aoa","Attack °",1,"aoa"],["land","Land °",0,"land"],["height","Peak ft",0,"peak"],["face","Face °",1,"face"],["ftp","Face→path °",1,"ftp"],["ix","Strike mm",0,"ix"]];
function rangeSev(v,r){if(v==null||!r)return"none";if(v>=r[0]&&v<=r[1])return"good";let w=r[1]-r[0];if(!isFinite(w))w=Math.max(Math.abs(r[0])*0.08,0.05);w=Math.max(w,0.0001);const d=v<r[0]?r[0]-v:v-r[1];return d<=w*0.35?"warn":"bad"}
function fmtRange(r,d){const n=v=>(v<0?"−":"")+Math.abs(v).toFixed(d);if(!isFinite(r[1]))return"≥ "+n(r[0]);return r[0]<0||r[1]<0?n(r[0])+" to "+n(r[1]):n(r[0])+"–"+n(r[1])}
function drawTargets(s,clubs){
  const box=$("#targetsTable");box.textContent="";const note=$("#targetsNote");note.textContent="";
  const ag=(hasShots(s)?BayParse.aggregate(s.shots):(s.clubs||[]).map(enrich)).sort((a,b)=>idx(a.club)-idx(b.club)).filter(c=>club==="all"||c.club===club);
  if(!ag.length)return emptyBox(box,"No club data.");
  const t=document.createElement("table");const hr=document.createElement("tr");["Club",...TGT_COLS.map(c=>c[1])].forEach(h=>{const th=document.createElement("th");th.textContent=h;hr.appendChild(th)});const thd=document.createElement("thead");thd.appendChild(hr);t.appendChild(thd);
  const tb=document.createElement("tbody");let inR=0,tot=0;
  ag.forEach(c=>{const tg=targetsFor(c.club,c.clubSpeed);const tr=document.createElement("tr");const td0=document.createElement("td");td0.innerHTML='<span class="sw"></span>';td0.firstChild.style.background=clubColor(c.club,clubs);td0.appendChild(document.createTextNode(c.club));
    if(c.clubSpeed){const sp=document.createElement("div");sp.className="sd";sp.textContent=c.clubSpeed.toFixed(0)+" mph";td0.appendChild(sp)}tr.appendChild(td0);
    TGT_COLS.forEach(([k,,d,tk])=>{const td=document.createElement("td");const v=c[k];const r=tg[tk];const sev=rangeSev(v,r);
      const val=document.createElement("div");val.textContent=k==="ix"?heelToe(v):f(v,d);if(sev!=="none"){val.style.color=sevColor(sev);tot++;if(sev==="good")inR++}
      td.appendChild(val);if(r){const sd=document.createElement("div");sd.className="sd";sd.textContent=k==="ix"?`±${r[1]} mm`:fmtRange(r,d);td.appendChild(sd)}tr.appendChild(td)});tb.appendChild(tr)});
  t.appendChild(tb);box.appendChild(t);
  const d=ag.find(c=>c.club==="Driver");const parts=[`${inR} of ${tot} numbers are inside your target range.`];
  if(d&&d.clubSpeed){const tg=targetsFor("Driver",d.clubSpeed);parts.push(`Driver targets are set for your ${d.clubSpeed.toFixed(0)} mph club speed: launch ${fmtRange(tg.launch,0)}°, spin ${fmtRange(tg.spin,0)} rpm, attack +1° to +5°. At that speed a centered strike with ideal launch carries about ${tg.potential} yds; you averaged ${f(d.carry)}.`)}
  note.textContent=parts.join(" ");
}

