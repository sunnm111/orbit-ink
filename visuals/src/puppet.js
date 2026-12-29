import {hand,blend,POSE} from './hand';
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},dt=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
export function camera(eye,at,fl=3.73,roll=0){
 const F=nz(sub(at,eye));let R=nz(cross(F,[0,1,0])),U=cross(R,F);const c=Math.cos(roll),s=Math.sin(roll);
 [R,U]=[R.map((x,i)=>x*c+U[i]*s),U.map((x,i)=>x*c-R[i]*s)];
 const project=p=>{const d=sub(p,eye),z=dt(d,F);return [800+450*fl*dt(d,R)/z,450-450*fl*dt(d,U)/z]};
 return {eye,cR:R,cU:U,cF:F,fl,project}}
const orbit=(at,yaw,pitch,dist,fl,roll)=>camera([at[0]+dist*Math.sin(yaw)*Math.cos(pitch),at[1]+dist*Math.sin(pitch),at[2]+dist*Math.cos(yaw)*Math.cos(pitch)],at,fl,roll);
const box=p=>{const lo=[9,9,9],hi=[-9,-9,-9];for(const q of p)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]-q[3],q[4+i]-q[7]);hi[i]=Math.max(hi[i],q[i]+q[3],q[4+i]+q[7])}return [lo,hi]};
export function pack(h1,h2,o={}){
 const a=h1?h1.prim:[],b=h2?h2.prim:[],all=[...a,...b],P=new Array(240).fill(0),Q=new Array(240).fill(0),g=new Array(60).fill(0);
 all.forEach((q,i)=>{for(let j=0;j<4;j++){P[i*4+j]=q[j];Q[i*4+j]=q[4+j]}g[i]=q[8]});
 const [l1,u1]=a.length?box(a):[[0,0,0],[0,0,0]],[l2,u2]=b.length?box(b):[[0,0,0],[0,0,0]];
 const nl=[...(h1?h1.nail:[]),...(h2?h2.nail:[])],na=new Array(40).fill(0),nn=new Array(40).fill(0),nd=new Array(40).fill(0);nl.forEach((q,i)=>{for(let j=0;j<4;j++){na[i*4+j]=q[j];nn[i*4+j]=q[4+j];nd[i*4+j]=q[8+j]}});
 return {prims:true,na,nn,nd,nk:nl.length,pa:P,pb:Q,pg:g,n1:a.length,n2:b.length,lo1:l1,hi1:u1,lo2:l2,hi2:u2,wall:o.wall??0,kw:o.kw??.2,sun:nz(o.sun??[-.5,.8,.7])}
}
