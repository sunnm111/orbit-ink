// On the second double the entire keybed docks under the perforator.
const E=(a,b,f)=>{const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)};
module.exports=(f,p)=>{
 const lock=E(9197,9225,f)*(1-E(9377,9405,f));
 const dx=34*lock;
 return {x:p.x.map(x=>x+dx),panel:[32+dx,805],top:494-30*lock};
};
