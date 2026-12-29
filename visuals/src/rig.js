import {sign} from './seal';
// 机位、轨道和按键。判定时刻与角度只读原数据，格长不变。
import {pose,events,path,clamp,mix,track,smooth,out,expo,lay,hitFrame,LEAD,line,dot,ring,tail,type,rgba} from './engine';
import hud from '../KeyRain/sample.cjs';
export const range=[9862,10968];
export const road=lay(915,1120,()=>1);
export const E=(f,a,b)=>smooth((f-a)/(b-a));
export const hits=events.map(e=>e.downUs*.00006);
// 某个键在 f 这一刻按得多深：先蓄一下，落下，松开后弹回
const byKey={};events.forEach(e=>(byKey[e.key]??=[]).push([e.downUs*.00006,e.upUs*.00006]));
export function press(f,key,rel=13){
 let v=0;for(const [a,b] of byKey[key]){if(a>f+4)break;if(b<f-40)continue;
  let u=f<a?-.16*Math.sin(Math.PI*clamp((f-a+4)/4))+expo((f-a+2)/3)*(f>a-2):f<b+4?1:Math.exp(-(f-b-4)/rel)*(1+.0*f);v=Math.abs(u)>Math.abs(v)?u:v}
 return v}
// 真实的按与松：按住为 1，松开后 fade 帧内散尽
export function grip(f,key,fade=6){let v=0;for(const [a,b] of byKey[key]){if(a>f+1)break;v=Math.max(v,f<a?.5:f<b?1:1-smooth((f-b)/fade))}return v}
export const since=f=>{let k=0;for(let i=0;i<hits.length&&hits[i]<=f+.5;i++)k=i;return f-hits[k]};
// 轨道自己的镜头：主画面在上，轨道待在下三分之一。开头接上一镜的放大机位，结尾还给默认机位
const Z=[[9862,92],[9888,76],[9972,72],[10028,80],[10083,80],[10100,68],[10249,72],[10305,70],[10388,70],[10410,74],[10526,78],[10552,66],[10637,58],[10672,58],[10680,72],[10706,72],[10747,60]];
// 离开躺平位置的小摆动，跟着每一镜的动作走
const TH=[[9862,0],[9924,.04],[9972,.02],[10028,.03],[10083,.03],[10097,-.16],[10114,.03],[10194,-.04],[10206,.02],[10249,0],[10305,.03],[10388,.05],[10410,0],[10526,0],[10552,-.05],[10582,.02],[10637,0],[10747,0]];
const CX=[[9862,900],[9900,880],[10526,900],[10747,880]];
const CY=[[9862,680],[9890,690],[9930,722],[10249,726],[10526,730],[10570,722],[10632,722],[10644,732],[10679,732],[10700,728],[10747,690]];
export function rig(f){
 const t=f/60-LEAD,q=road.balls(t),i=q.i,p=pose[Math.min(pose.length-1,Math.floor(f))];
 const z0=Math.hypot(p[2],p[3]),a0=Math.atan2(p[3],p[2]),back=E(f,10716,10747),born=1-E(f,9862,9888);
 const z=mix(track(Z,f),z0,back),th=mix(track(TH,f)+a0*E(f,9890,9926),a0,back),cx=track(CX,f),cy=track(CY,f);
 const eye=road.follow(t,.16,.46),c=Math.cos(th)*z,s=Math.sin(th)*z;
 const pr=([x,y])=>[cx+c*(x-eye[0])+s*(y-eye[1]),cy+s*(x-eye[0])-c*(y-eye[1])];
 const a=pr(q.red),b=pr(road.at(941)),fix=[(p[4]-a[0])*back+(918-b[0])*born,(p[5]-a[1])*back+(688-b[1])*born];
 const to=w=>{const v=pr(w);return [v[0]+fix[0],v[1]+fix[1]]};
 return {f,t,q,i,z,theta:th,to,A:to(q.red),B:to(q.blue),P:to(q.pivot),h:f-hitFrame(i)}
}
// 轨道：印刷体的实带，深边白芯，下一格填色。主题跟着每一镜换
export function rail(c,s,k){
 const {i,t,q,z,to,A,B,P,h}=s,w=clamp(z*.24,11,27),br=clamp(z*.2,10,19);
 const K=hud.preview(s.f),free=p=>{let v=clamp((839-p[1])/55);for(const x of K.x)v=Math.min(v,1-clamp((62-Math.abs(p[0]-x-24))/22)*clamp((p[1]-K.top+34)/30));return v},pt=j=>to(road.at(j)),vis=j=>{const d=path[j].time-t,p=pt(j);return clamp((1.92-d)/.44)*clamp((d+1.10)/.55)*free(p)};
 c.lineCap='round';c.lineJoin='round';
 for(let l=0;l<3;l++)for(let j=i-9;j<=i+17;j++){
  const v=vis(j);if(v<.01)continue;const e=path[j],a=pt(j-1-e.order),b=pt(j),old=j<=i;c.globalAlpha=v*(old?.5:1);
  if(l===0)line(c,a,b,k.edge,w+9);
  if(l===1)line(c,a,b,old?k.old:e.count>1?(e.count===3?'#a8f6ff':'#ffe3a2'):j===i+1?k.next:k.fill,w);
  if(l===2){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/d,(b[1]-a[1])/d];line(c,[a[0]+u[0]*w*.5,a[1]+u[1]*w*.5],[b[0]-u[0]*w*.5,b[1]-u[1]*w*.5],j===i+1?k.edge:k.core,j===i+1?2.4:1.8)}
 }
 for(let j=i-9;j<=i+17;j++){const v=vis(j);if(v<.01)continue;const e=path[j],p=pt(j);c.globalAlpha=v*(j<=i?.5:1);
  dot(c,p,w*.36,k.edge);dot(c,p,w*.22,j<=i?k.old:e.twirl?k.accent:k.fill);
  if(e.twirl&&j>i){c.beginPath();const r=w*.66;for(let n=0;n<2;n++){c.moveTo(p[0]+r*Math.cos(n*Math.PI),p[1]+r*Math.sin(n*Math.PI));c.arc(...p,r,n*Math.PI,n*Math.PI+2.1*1)}c.strokeStyle=k.edge;c.lineWidth=7;c.stroke();c.strokeStyle=k.accent;c.lineWidth=3.4;c.stroke()}
  if(e.speed&&j>i){c.beginPath();for(const n of [-5,3]){c.moveTo(p[0]+n,p[1]-7);c.lineTo(p[0]+n+6,p[1]);c.lineTo(p[0]+n,p[1]+7)}c.strokeStyle=k.accent;c.lineWidth=3;c.stroke()}
  if(e.badge&&j>i){const o=to([road.at(j)[0]+(e.badge[0]-e.x)*.98,road.at(j)[1]+(e.badge[1]-e.y)*.98]);sign(c,e.count,p,o)}
 }
 c.globalAlpha=1;
 // 剩余转角
 const U=q.redPivot?B:A,ang=Math.atan2(U[1]-P[1],U[0]-P[0]),n=path[i+1],col=q.redPivot?k.blue:k.red;
 c.beginPath();c.arc(...P,z*q.r,ang,ang+n.spin*(1-q.u)*n.angle*Math.PI/180,n.spin<0);c.strokeStyle=k.edge;c.lineWidth=5;c.globalAlpha=.55;c.stroke();c.strokeStyle=k.arc;c.lineWidth=2;c.globalAlpha=.95;c.stroke();c.globalAlpha=1;
 const goal=pt(i+1);ring(c,goal,w*.72,k.edge,6);ring(c,goal,w*.72,k.arc,2.6);
 for(const [key,col2] of [['red',k.red],['blue',k.blue]])tail(c,d=>to(road.balls(t-d)[key]),br*1.7,col2,.95,30,.0034);
 const e=Math.exp(-Math.max(h,0)/6);ring(c,pt(i),br+6+46*(1-e),rgba(k.arc,e),1+4*e);
 for(const [o,col2] of [[A,k.red],[B,k.blue]]){
  dot(c,o,br+5,k.edge);dot(c,o,br+2.4,k.halo);dot(c,o,br,col2);
  c.save();c.beginPath();c.arc(...o,br,0,7);c.clip();dot(c,[o[0]-br*.32,o[1]+br*.45],br*1.0,'rgba(0,0,0,.16)');dot(c,[o[0]-br*.14,o[1]-br*.16],br*.92,col2);c.restore();
  c.beginPath();c.ellipse(o[0]-br*.34,o[1]-br*.42,br*.30,br*.19,-.7,0,7);c.fillStyle='#fff';c.fill()}
}
