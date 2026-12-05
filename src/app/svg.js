/* ---------- svg ---------- */
const NS="http://www.w3.org/2000/svg";
function svg(w,h,max){const s=document.createElementNS(NS,"svg");s.setAttribute("viewBox",`0 0 ${w} ${h}`);s.setAttribute("width","100%");s.style.display="block";s.style.maxWidth=(max||w)+"px";s.style.margin="0 auto";return s}
function el(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;parent&&parent.appendChild(e);return e}
function niceTicks(min,max,n=4){const span=max-min||1;const step0=span/n;const mag=Math.pow(10,Math.floor(Math.log10(step0)));const step=[1,2,2.5,5,10].map(x=>x*mag).find(x=>x>=step0);const lo=Math.floor(min/step)*step,hi=Math.ceil(max/step)*step;const t=[];for(let v=lo;v<=hi+1e-9;v+=step)t.push(+v.toFixed(6));return t}
function emptyBox(box,msg){box.innerHTML='<div class="empty" style="padding:24px 8px"></div>';box.firstChild.textContent=msg}
function bindRead(node,readEl,text){node.classList.add("dot");node.setAttribute("tabindex","0");node.setAttribute("role","button");node.setAttribute("aria-label",text);const fn=()=>{readEl.textContent=text};node.addEventListener("click",fn);node.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn()}})}
function shotLine(s){if(s._avg)return `${s.club} average · carry ${f(s.carry)} · total ${f(s.total)} · offline ${lr(s.off)}`;return `#${s.n} ${s.club}${s.cls?" · "+s.cls:""} · carry ${f(s.carry)} · total ${f(s.total)} · offline ${lr(s.off)} · smash ${f(s.smash,2)} · face ${f(s.ftt,1)}° · path ${f(s.path,1)}° · face→path ${f(s.ftp,1)}° · strike ${heelToe(s.ix)}, ${hiLo(s.iy)}`}

