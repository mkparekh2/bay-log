/* ---------- club model ---------- */
const CLUBS=["Driver","3W","5W","7W","3H","4H","5H","3i","4i","5i","6i","7i","8i","9i","PW","GW","SW","LW","50°","52°","54°","56°","58°","60°"];
const IDX={Driver:0,"3W":1,"5W":2,"7W":3,"3H":4,"4H":5,"5H":6,"3i":4,"4i":5,"5i":6,"6i":7,"7i":8,"8i":9,"9i":10,PW:11,GW:12,"50°":12,"52°":12,SW:13,"54°":13,"56°":13,LW:14,"58°":14,"60°":14};
const idx=c=>IDX[c]??20;
function kind(c){if(c==="Driver")return"driver";if(c==="PW")return"pw";if(/^(GW|SW|LW|\d+°)$/.test(c))return"wedge";if(/^\d+W$/.test(c))return"wood";if(/H$/.test(c))return"hybrid";if(/i$/.test(c))return"iron";return"wedge"}
function ironNum(c){return parseInt(c,10)}
const METRICS=[["carry","Carry","yds"],["total","Total","yds"],["ballSpeed","Ball speed","mph"],["clubSpeed","Club speed","mph"],["smash","Smash factor",""],["launch","Launch angle","°"],["spin","Spin rate","rpm"],["aoa","Attack angle","°"],["path","Club path","°"],["face","Face angle","°"],["ftp","Face to path","°"],["offline","Offline","yds"],["height","Peak height","ft"],["ix","Strike heel(−)/toe(+)","mm"],["iy","Strike low(−)/high(+)","mm"]];
const INPUTS=[["shots","Shots"],["carry","Carry yds"],["total","Total yds"],["ballSpeed","Ball spd"],["clubSpeed","Club spd"],["launch","Launch °"],["spin","Spin rpm"],["aoa","Attack °"],["path","Path °"],["face","Face °"],["offline","Offline yds"],["height","Height ft"]];
const KCOL=["--k1","--k2","--k3","--k4","--k5","--k6","--k7","--k8"];

