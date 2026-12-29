// 《U T I》：第一道门落下时 左手两列靠过来，第二次右手三列靠过来，五列贴成一排。
// 九击鼓花就在这一排上打完；从 10720 起四击，一边打一边松开，10747 回到默认位置。
// These are 18S IDs already. Only shots authored before 18S need remapping.
const events=require('../data/events.json');
const at=n=>events[n-1].downUs*60/1e6,ease=t=>t<=0?0:t>=1?1:1-(1-t)**4,sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const HOME=[32,85,146,199,252],NEAR=[48,97,146,195,244];
module.exports=f=>{
  const back=1-sm((f-at(1043))/(10747-at(1043))),l=ease((f-at(1027)+1)/7)*back,r=ease((f-at(1033)+1)/7)*back;
  return {x:HOME.map((v,i)=>v+(NEAR[i]-v)*(i<2?l:r)),panel:[32,805],top:494,rate:.000462,idle:0};
};
