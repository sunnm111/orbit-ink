// Five physical keys play all rolls at their usual pitch and location.
// Only the right-hand phrase under the strings and the P solo can leave the bank.
// Motion cues keep the locked shot numbers, which map to 18S downbeats.
const map=require('../data/keymap.json'),notes=require('../data/events.json');
const events=map.slice(1).map(n=>notes[n-1]);
const h=i=>events[i-1].downUs*.00006, lerp=(a,b,t)=>a+(b-a)*t;
function transition(f,a,b){const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)}
const bank=[32,85,146,199,252], pulled=[32,85,1010,1063,1116];
const stops=[
 [5431,bank,494],
 // Wait until the entire last R has cleared the rain ceiling (238 px at 7.7 px/frame).
 [5910,bank,494],[5916,bank,658],[h(511)-3,pulled,652],[h(512)+5,pulled,636],
 [h(513),[32,85,548,601,654],674],[h(515),[32,85,424,477,530],636],
 [6009,bank,494],[6019,bank,494],
 // The last [ and P arrive together. Let their two trails finish before uncoupling P.
 [6107,bank,494],[6121,bank,664],[h(528),[52,105,776,1386,1439],701],[h(534)+3,[52,105,776,1386,1439],701],
 [6293,bank,707],[6316,bank,494]
];
function motion(f){
 let i=1;while(i<stops.length-1&&stops[i][0]<f)i++;
 const [a,l,y]=stops[i-1],[b,r,z]=stops[i],u=transition(f,a,b);
 const x=l.map((p,j)=>lerp(p,r[j],u));
 const close=transition(f,6108,6145)*(1-transition(f,6266,6296));
 const back=1-transition(f,6270,6304);
 const panel=f>=6145?[32+back*(634-594*close),805+26*back]:[32+40*close,805+26*close];
 return {x,top:lerp(y,z,u),idle:close*.8,panel};
}
module.exports={motion};
