// 手的骨架。单位：掌长约 1。局部坐标 y 朝指尖，掌心朝 +z，右手拇指在 +x。
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const rx=(v,t)=>[v[0],v[1]*Math.cos(t)-v[2]*Math.sin(t),v[1]*Math.sin(t)+v[2]*Math.cos(t)];
const ry=(v,t)=>[v[0]*Math.cos(t)+v[2]*Math.sin(t),v[1],-v[0]*Math.sin(t)+v[2]*Math.cos(t)];
const rz=(v,t)=>[v[0]*Math.cos(t)-v[1]*Math.sin(t),v[0]*Math.sin(t)+v[1]*Math.cos(t),v[2]];
export const rot=(v,[a,b,c])=>rz(ry(rx(v,a),b),c);
const D=Math.PI/180;
// 食指、中指、无名指、小指：根部位置，三节长度，根部外展角，半径
const F=[
 {p:[.315,1.00,.0],l:[.455,.275,.205],s:-5,r:[.108,.094,.083,.066]},
 {p:[.105,1.055,-.012],l:[.505,.315,.215],s:-1,r:[.110,.096,.085,.068]},
 {p:[-.105,1.01,-.006],l:[.465,.295,.215],s:3.5,r:[.104,.090,.080,.064]},
 {p:[-.295,.885,.012],l:[.355,.215,.185],s:9,r:[.092,.079,.071,.057]}];
export const REST={flex:[[8,14,8],[6,14,9],[9,17,10],[13,20,10]],spread:1,thumb:[28,12,14],open:38,tz:.30};
/* pose: flex[i]=[根,中,末] 角度；spread 张开倍数；open 拇指外展；thumb 三节弯曲
   place: at 腕的位置，turn [x,y,z] 弧度，size，left 是否左手 */
export function hand(pose,place){
 const o={...REST,...pose},{at=[0,0,0],turn=[0,0,0],size=1,left=false,flip=false}=place,m=left?-1:1,y=flip?-1:1;
 const prim=[],bone=[],nail=[];
 const put=v=>add(at,rot([v[0]*m*y*size,v[1]*size,v[2]*y*size],turn));
 const dir=v=>rot([v[0]*m*y,v[1],v[2]*y],turn);
 const P=(g,a,b,r0,r1)=>prim.push([...put(a),r0*size,...put(b),r1*size,g]);
 const B=(a,b,r0,r1)=>bone.push([...put(a),r0*size,...put(b),r1*size]);
 // 掌：四根掌骨加两块肌肉，厚薄不匀才像手
 const wr=[[.150,.10,0],[.055,.08,-.01],[-.045,.08,-.01],[-.135,.10,0]];
 F.forEach((f,i)=>{P(0,wr[i],add(f.p,[0,-.03,-.005]),[.150,.150,.146,.135][i],[.122,.123,.118,.104][i]);
  B(add(wr[i],[0,.10,-.03]),add(f.p,[0,-.05,-.025]),.045,.050)});
 P(0,[.205,.26,.055],[.265,.56,.055],.165,.115);
 P(0,[-.195,.24,.045],[-.235,.60,.035],.145,.105);
 P(0,[0,.06,-.005],[0,-.55,-.01],.185,.175);
 P(0,[.06,-.35,-.01],[.05,-2.2,-.02],.190,.285);P(0,[-.06,-.35,-.01],[-.05,-2.2,-.02],.185,.280);
 B([.075,-.10,-.01],[.12,-2.2,-.02],.085,.075);B([-.105,-.10,-.01],[-.11,-2.2,-.02],.062,.080);
 for(let i=0;i<7;i++)B([.15-.1*(i%4),.0+.085*Math.floor(i/4),-.02],[.155-.1*(i%4),.03+.085*Math.floor(i/4),-.02],.05,.052);
 const chain=(g,p,l,r,bend,yaw,base)=>{
  let a=p,t=0;
  l.forEach((len,k)=>{
   t+=bend[k]*D;let v=base?base(t):rz([0,Math.cos(t),Math.sin(t)],yaw*D);
   let b=add(a,v,len);P(g,a,b,r[k],r[k+1]);
   B(add(a,v,len*.10),add(a,v,len*(k===2?.80:.90)),r[k]*.47,r[k+1]*(k===2?.36:.47));
   if(k===2){const n=base?base(t-Math.PI/2):rz([0,Math.sin(t),-Math.cos(t)],yaw*D);
     nail.push([...put(add(add(a,v,len*.80),n,r[3]*.72)),r[3]*size,...dir(n),0,...dir(v),0])}
   a=b;
  });return a};
 const tips=F.map((f,i)=>chain(i+1,f.p,f.l,f.r,o.flex[i],f.s*o.spread*1));
 // 拇指沿自己的平面弯
 const op=o.open*D,tb=t=>{let u=op-t*.62;const x=Math.sin(u),y=Math.cos(u);const z=o.tz+.55*Math.sin(t);const q=Math.hypot(x,y,z);return [x/q,y/q,z/q]};
 const tt=chain(5,[.195,.20,.045],[.43,.335,.265],[.150,.118,.104,.078],[0,o.thumb[1],o.thumb[2]],0,tb);
 return {prim,bone,nail,tips:[...tips,tt].map(put),palm:put([0,.55,.12]),put};
}
export const blend=(a,b,u)=>({flex:a.flex.map((r,i)=>r.map((x,j)=>x+(b.flex[i][j]-x)*u)),spread:a.spread+(b.spread-a.spread)*u,thumb:a.thumb.map((x,j)=>x+(b.thumb[j]-x)*u),open:a.open+(b.open-a.open)*u,tz:(a.tz??.3)+((b.tz??.3)-(a.tz??.3))*u});
export const POSE={
 flat:{flex:[[3,5,3],[2,5,3],[3,6,4],[5,8,4]],spread:2.1,thumb:[0,4,6],open:47},
 rest:{flex:[[14,24,14],[18,28,16],[24,32,18],[28,34,18]],spread:1,thumb:[0,12,14],open:34},
 point:{flex:[[-6,9,5],[34,48,26],[50,58,30],[58,62,30]],spread:1,thumb:[0,26,30],open:30},
 limp:{flex:[[12,20,12],[28,34,20],[38,42,24],[44,46,26]],spread:1,thumb:[0,16,18],open:26},
 lock:{flex:[[58,54,20],[60,56,22],[60,56,22],[58,52,20]],spread:1.3,thumb:[0,10,14],open:34,tz:-.12},
 claw:{flex:[[10,36,26],[8,38,28],[11,38,28],[16,40,28]],spread:2.4,thumb:[0,22,26],open:50}
};
