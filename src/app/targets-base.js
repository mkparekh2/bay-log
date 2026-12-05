/* ---------- targets ---------- */
function smashTarget(c){const k=kind(c);if(k==="driver")return 1.45;if(k==="wood")return 1.42;if(k==="hybrid")return 1.38;if(k==="iron"){const n=ironNum(c);return n<=5?1.36:n<=7?1.33:1.30}if(k==="pw")return 1.24;if(/GW|50|52/.test(c))return 1.18;if(/SW|54|56/.test(c))return 1.10;return 1.02}
function strikeSev(c,sm){if(sm==null)return"none";const t=smashTarget(c);return sm>=t-0.03?"good":sm>=t-0.06?"warn":"bad"}
const sevColor=s=>s==="good"?"var(--good)":s==="warn"?"var(--warn)":s==="bad"?"var(--bad)":"var(--muted)";
function aoaBand(c){return targetsFor(c).aoa}
function heelLimit(c){return kind(c)==="driver"||kind(c)==="wood"?10:6}
function startDir(s){const h=s.hla!=null?s.hla:s.ftt;if(h==null)return null;const v=R()?h:-h;return v<-1.5?"pull":v>1.5?"push":"straight"}
function curveDir(s){let c=s.curve;if(c==null&&s.ftp!=null)c=s.ftp;if(c==null)return null;const v=R()?c:-c;const thr=s.curve!=null?Math.max(3,(s.carry||100)*0.025):2;return v<-thr?"draw":v>thr?"fade":"straight"}
const SHAPE_NAME={pull:{draw:"Pull draw",straight:"Pull",fade:"Pull fade"},straight:{draw:"Draw",straight:"Straight",fade:"Fade"},push:{draw:"Push draw",straight:"Push",fade:"Push fade"}};

