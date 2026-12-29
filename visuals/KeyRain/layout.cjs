// Absolute 60 Hz frames including the pre-roll. All motion is visual only.
const HOME=[32,85,146,199,252];
const fixed=(top=494)=>({x:HOME.slice(),panel:[32,805],top,rate:.000462,idle:0});
const sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const puppet=require('./reversal.cjs').motion;
const moves=[
 // Give the nutrition table headroom without breaking the five-finger staircase.
 {from:4545,to:5430,pose:f=>fixed(494+102*sm((f-4600)/40)*(1-sm((f-4820)/34)))},
 {from:5431,to:6316,pose:f=>f>=5910&&f<=6019?puppet(f):fixed()},
 {from:6317,to:6759,pose:()=>fixed()},
 // 6760..7202 inherits the six LEFT steps from poses08.
 {from:7203,to:7645,pose:()=>fixed()},
 {from:7646,to:8088,pose:f=>{
               // Keep the five physical columns intact, seat them as a bank under the type bars.
               const t=sm((f-7814)/29)*(1-sm((f-8055)/33));
               return {x:[32,85,146,199,252].map(v=>v+30*t),panel:[32+30*t,805],top:494,rate:.000462,idle:0}
             }},
             {from:8089,to:8975,pose:f=>fixed(494+80*sm((f-8542)/40)*(1-sm((f-8805)/40)))}, {from:8976,to:9639,pose:require('./obscura.cjs')},
             {from:9862,to:10968,pose:require('./uti.cjs')},
             {from:11191,to:11633,pose:()=>fixed(470)}];
module.exports={moves};
