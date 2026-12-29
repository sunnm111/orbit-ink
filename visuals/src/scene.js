// 《U T I》分镜。所有时刻都写成击号或唱词帧，读 18S 的原始微秒。
import {events,track,mix,clamp,smooth,expo,out,inn,type,line,dot,ring,glow,rgba,hitFrame as H} from './engine';
import {metrics} from './gl';
import {press,hits} from './rig';
const PI=Math.PI,DEP=1.2;
export const M=metrics();const {X,W}=M;
export const TX=X[5]+W[5]/2,IX=X[6]+W[6]/2,UX=X[4]+W[4]/2;
const GI={E:0,X:1,C:2,U:3,T:4,I:5,O:6,N:7,LID:8},WORD=[...'EXECUTION'];
const CREAM='#f7f1e3',CY='#5fdcff',CO='#ff6f5e',GO='#ffcf7a';
const kick=(f,n,d=6)=>{const h=f-H(n);return h>=-.5?Math.exp(-Math.max(0,h)/d):0};
const kicks=(f,ns,d)=>ns.reduce((v,n)=>Math.max(v,kick(f,n,d)),0);
const at=(f,n,len=7)=>expo((f-H(n)+1)/len);
const E=(f,a,b)=>smooth((f-a)/(b-a));
export const CUT=[9862,10028,10083,10249,10305,10526,10551,10679,10748];

// ---- T 的位移：正数往下面的世界沉
const FULL=1.56;
// 翻到她那边以后，P 每一下还在把 T 顶高一点
const TAP=events.map((e,i)=>[i+1,e.key]).filter(([n,k])=>n>=970&&n<=988&&k==='P').map(x=>x[0]);
const seq=(f,k,len=6)=>{let v=k[0][1];for(const [n,to,l=len] of k.slice(1))v+=(to-v)*expo((f-H(n)+1)/l);return v};
export function tee(f){
 if(f<10249)return seq(f,[[0,0],[963,.40],[964,.80],[965,1.19],[966,FULL]])+(f>10096?.17*kicks(f,TAP,5):0);
 if(f<10304.3)return seq(f,[[0,FULL],[989,FULL+.16],[990,.52,5],[991,.92],[992,1.24],[993,FULL,5],[994,0,5]]);
 if(f<10470)return 0;
 return seq(f,[[0,0],[1016,.55],[1017,1.15],[1018,1.9],[1019,16,26]]);
}
// ---- 机位
// [帧, tx,ty,tz, 偏航, 俯仰, 距离, 焦距, 上移, 缓动]
const lin=x=>x,spin=u=>{u=clamp(u);return u<.62?.5*(u/.62)**2.2*1.1:mix(.55,1,1-(1-(u-.62)/.38)**2.0)},hit=u=>expo(u*1.0),whip=u=>{u=clamp(u);return u<.5?4*u*u*u:1-(-2*u+2)**3/2};
const up=p=>(450-p)/450;
const C1=[[9862,0,.78,0,0,0,54,12,up(236)],[9888,.5,.9,-.4,-.42,.20,12.6,2.6,.34,out],[9916,.7,.9,-.4,-.30,.17,12.0,2.6,.34,lin],
 [9925,TX+.75,.75,-.6,.92,.16,6.6,2.4,.30,hit],[9971,TX+.5,.75,-.6,1.12,.12,5.8,2.4,.30,lin],
 [9982,-.4,1.9,-1,.30,.10,12.6,2.2,.10,hit],[10016,-.2,1.9,-1,.10,.11,12.0,2.2,.10,lin],[10027,0,1.3,-.6,0,.14,11.2,2.2,.22,smooth]];
const C2=[[10027.3,TX,.5,-.5,-.10,.16,10.0,2.4,.36],[10041,TX,.5,-.5,-.12,.17,9.5,2.4,.36,lin],[10044,TX,.45,-.5,.20,.19,7.0,2.4,.34,hit],[10055,TX,.45,-.5,.22,.19,6.7,2.4,.34,lin],
 [10058,TX,.4,-.5,-.24,.22,5.2,2.4,.32,hit],[10069,TX,.4,-.5,-.26,.22,5.0,2.4,.32,lin],[10072,TX,.35,-.5,0,.27,4.7,2.4,.30,hit],[10082.7,TX,.35,-.5,0,.30,4.5,2.4,.30,lin],
 // 三押：从地面前沿翻下去，到她那边再站正
 [10110,TX,-1.1,-.6,.16,-PI+.13,10.4,2.4,.28,whip],[10138,TX,-1.1,-.6,.02,-PI+.11,9.8,2.4,.28,lin],
 [10147,TX+.5,-1.45,-.6,.62,-PI+.16,6.8,2.3,.26,hit],[10192,TX+.4,-1.5,-.6,.80,-PI+.12,6.3,2.3,.26,lin],
 [10203,.2,-2.2,-.6,-.24,-PI+.08,12.4,2.2,.13,hit],[10249,.2,-2.2,-.6,-.06,-PI+.09,11.8,2.2,.13,lin]];
const Y4=up(326);
const C4=[[10248,.0,0,-.6,0,0,10.2,2.2,Y4],[10255,.0,0,-.6,0,0,10.0,2.2,Y4,lin],[10304,.35,0,-.6,0,0,9.3,2.2,Y4,lin]];
const TOP=[-DEP-.78];
const C5=[[10304.3,.5,.9,-.6,-.36,.20,11.4,2.4,.32],[10331,.4,.9,-.6,-.26,.18,11.0,2.4,.32,lin],[10341,TX,.8,-.6,.66,.22,7.6,2.4,.30,hit],[10359,TX,.8,-.6,.74,.20,7.2,2.4,.30,lin],
 [10369,.2,.9,-.8,.18,.42,12.2,2.5,.34,hit],[10386,.1,.95,-1.0,.08,.60,12.0,2.5,.36,lin],[10408,0,DEP,TOP[0],0,PI/2,11.7,2.6,up(236),out],[10428,0,DEP,TOP[0],0,PI/2,11.6,2.6,up(236),lin],
 // 翻转时，整页以这个词为轴转满一圈，在第三次 EXECUTION 上停正
 [10470,0,DEP,TOP[0],2*PI,PI/2,11.4,2.6,up(236),spin],[10470.01,0,DEP,TOP[0],0,PI/2,11.4,2.6,up(236)],
 [10474,0,DEP,TOP[0],0,PI/2,11.7,2.6,up(236),hit],[10484,0,DEP,TOP[0],0,PI/2,11.55,2.6,up(236),lin],[10489,TX*.45,DEP,TOP[0],0,PI/2,9.6,2.6,up(250),hit],[10498,TX*.45,DEP,TOP[0],0,PI/2,9.4,2.6,up(250),lin],
 [10503,TX*.8,DEP,TOP[0],0,PI/2,7.7,2.6,up(268),hit],[10512,TX*.8,DEP,TOP[0],0,PI/2,7.5,2.6,up(268),lin],[10517,TX,DEP,TOP[0],0,PI/2,5.9,2.6,up(290),hit],[10525.7,TX,DEP,TOP[0],0,PI/2,5.6,2.6,up(290),lin],
 [10552,TX,DEP,TOP[0]-.02,0,PI/2,.62,2.6,up(350),inn]];
const C9=[[10678,-.9,1.55,-.6,.16,.07,8.9,2.3,.09],[10706,-.9,1.55,-.6,.02,.07,8.3,2.3,.09,lin],[10719.5,-.95,1.40,-.6,-.05,.06,7.7,2.3,.06,smooth],[10727,-1.0,1.75,-.6,-.03,.05,9.0,2.3,.10,out],[10748,-1.15,1.75,-.6,.04,.05,8.6,2.3,.10,lin]];
function cam(f){
 const K=f<10027.3?C1:f<10249-.4?C2:f<10304.3?C4:f<10560?C5:C9;
 const v=i=>track(K.map(r=>[r[0],r[i],r[9]]),f);
 const t=[v(1),v(2),v(3)],yaw=v(4),p=v(5),D=v(6),fl=v(7),sy=v(8),cp=Math.cos(p),sp=Math.sin(p),sY=Math.sin(yaw),cY=Math.cos(yaw);
 const e=[sY*cp,sp,cY*cp],U=[-sY*sp,cp,-cY*sp],F=e.map(x=>-x),R=[F[1]*U[2]-F[2]*U[1],F[2]*U[0]-F[0]*U[2],F[0]*U[1]-F[1]*U[0]];
 const eye=t.map((x,i)=>x+D*e[i]);
 // 落锤那一下，整机往下坐一点
 const sx=0,dy=sy-.020*kicks(f,[963,964,965,966,989,991,992,993,1016,1017,1018,1019],3)+.028*kicks(f,[990,994],3);
 return {eye,R,U,F,fl,sx,sy:dy,project:w=>{const d=w.map((x,i)=>x-eye[i]),z=d[0]*F[0]+d[1]*F[1]+d[2]*F[2];const k=450*fl/z;return [800+450*sx+k*(d[0]*R[0]+d[1]*R[1]+d[2]*R[2]),450-450*dy-k*(d[0]*U[0]+d[1]*U[1]+d[2]*U[2]),k]}}
}
const hop=(f,ns,h=.16)=>{let v=0;for(const n of ns){const u=(f-H(n))/11;if(u>0&&u<1)v=Math.max(v,h*4*u*(1-u))}return v};
// ---- 最后九击
export const U9={x:-4.55,s:1.55},I9={x:1.55,s:1.06};
const UC=U9.x+W[4]/2*U9.s+.10,IC=I9.x+W[6]/2*I9.s,UTOP=1.56*U9.s;
export function leap(f){ // I 的底边中点与倾角
 const a=H(1043),u=clamp((f-a)/(10748-a));if(f<a)return {x:IC,y:-.42*E(f,H(1042)+3,H(1043)-1),r:0,u:0};
 // 每一击都再托它一把；最后停在杯口上方，还在往下走
 const h=[1043,1044,1045,1046].map(H),push=h.reduce((s,t,i)=>s+[.40,.25,.20,.15][i]*out((f-t+.6)/9),0);
 const x=mix(IC,UC,push*.93),y=-.42+3.35*Math.sin(PI*.672*push);
 if(f>=10748){
  const d=clamp((f-10747)/8),settle=clamp((f-10755)/7);
  return {x:mix(x,UC+.082,out(d)),y:mix(y,.72,d*d)+.085*Math.sin(settle*PI),r:.10*(1-out(d)),u:1}
 }
 return {x,y,r:.42*Math.sin(PI*push)*1.0+.10*push,u:push}}
const landing=[UC,UTOP*.30];
function bodies(f){
 const A=[],B=[],C=[];
 const put=(g,x,y,o={})=>{A.push(x,y,o.tilt??0,o.roll??0);B.push(GI[g],o.col??0,o.glow??0,o.s??1);C.push(o.z??0,o.cx??0,o.cy??0,0)};
 if(f>=10560){
  put('U',U9.x,0,{col:1,glow:1,s:U9.s});const l=leap(f);
  put('I',l.x-W[6]/2*I9.s,l.y,{col:2,glow:E(f,10700,10722),s:I9.s,roll:l.r,cx:W[6]/2,cy:.78});
  // 盖子：左一下右一下，越跳越高，第五下飞走
  const K=[1038,1039,1040,1041];let y=0,r=0;K.forEach((n,i)=>{const u=(f-H(n))/6.9;if(u>0&&u<1){const h=[.10,.17,.27,.40][i];y+=h*4*u*(1-u);r+=(i%2?1:-1)*[.05,.09,.15,.22][i]*Math.sin(PI*u)}});
  const g=f-H(1042);if(g>0){y+=.62*g-.006*g*g;r+=-.17*g}
  if(y<9)put('LID',IC-W[5]/2*I9.s+(g>0?.10*g:0),y-.02,{col:3,glow:1,s:I9.s,roll:r,cx:W[5]/2,cy:1.3});
  return {A,B,C,n:B.length/4,tid:-9}}
 const cu=f<10028?E(f,9945,9960):1,ci=f<10028?E(f,9889,9900):1;
 WORD.forEach((g,i)=>{
  let y=0,tilt=0;const left=i<5?0:1;
  // 她的手敲 E、R：E 和它的邻居跳一下；右手的双押轮着推动其余的字
  if(f<10028){if(i===6)y=hop(f,[944,948,951,954],.32);if(i===4)y=hop(f,[946,949,952,955],.26);if(i===0||i===2)y=hop(f,[957,961],.34);if(i===1||i===3)y=hop(f,[958,962],.26);if(i>6)y=hop(f,[959,960],.24)}
  if(f>=10111&&f<10249){// 其余的字一对一对沉进地里
   const s=[[7,984],[8,984],[0,986],[2,986],[1,987],[3,987]].find(q=>q[0]===i);if(s)y=-1.75*at(f,s[1],9);
   if(i===6)y=hop(f,[971,974,977,980],.32)}
  if(f>=10249&&f<10305)y=0;
  if(f>=10305&&f<10388){if(i!==5)y=hop(f,[[998],[999],[1000],[1001],[1002,995],[],[996,1001],[1003],[1004]][i],.36);
   tilt=.10*E(f,10360,10372)+.13*E(f,10374,10386)}
  if(f>=10387){const d=[5,3.5,2.2,1,0,2.5,0,1.5,3][i],u=clamp((f-H(1005)-d)/11),b=u<.62?(u/.62)**2:1-.10*Math.sin(PI*(u-.62)/.38);tilt=mix(.23,PI/2,b);
   // 收成页面上的嵌字，EXECUTION 唱到再弹起来
   if(i!==5)y=-(DEP-.05)*E(f,10417+i*1.5,10441+i*1.5)*(1-at(f,1016,5))}
  put(g,X[i],y,{tilt,col:i===4?1:i===5?3:i===6?2:0,glow:i===5?(f<9925?E(f,9903,9925):1):i===4?cu:i===6?ci:0})});
 return {A,B,C,n:9,tid:5}}
const INK='#0a0b16',hex=h=>[0,2,4].map(k=>parseInt(h.slice(1+k,3+k),16)/255);
// ---- 地面贴字
function deco(c,f,word){
 const w=(s,a,x,y,z,col=CREAM,b=1e9)=>{if(f<a-1||f>=b)return;const u=expo((f-a+1)/7);c.save();c.font=`700 ${z}px Georgia`;c.textBaseline='alphabetic';c.globalAlpha=clamp(u*1.4);c.fillStyle=col;c.fillText(s,x+(1-u)*-90,y);c.restore()};
 if(f<9917){w('01',9862,330,520,430);w('/',9889,830,520,430,CO);w('03',9903,1080,520,430);return [-7.9,5.4,16,6.4]}
 return null}
// ---- 幕布上的字：四条幕布，一条一个词。[词,帧,第几条,颜色]
const FLAT=[[9972,10040,1,[['OR',9972,0,GO],['B',9986,1],['I',10000,2,GO],['T',10014,3]]],
 [10083,10139,-1,[['I',10083,1],['N',10111,2,CO],['K',10125,3]]],
 [10194,10248,-1,[['0',10194,0],['2',10208,1,CY],['7',10222,2,GO]]]];
function wall(c,f){const r=FLAT.find(r=>f>=r[0]&&f<r[1]);if(!r)return 0;
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='700 168px Georgia';
 for(const [s,a,k,col=CREAM] of r[3]){if(f<a-1)continue;const u=expo((f-a+1)/8);c.globalAlpha=clamp(u*1.5);c.save();c.translate((k+.5)*512+(r[2]>0&&a>9970&&a<10020?[60,16,128,-96][k]:r[0]===10083&&k===2?85:k===0?120:k===3?-120:0),1024-(r[0]===10083?3.62:6.35)*78.77+(1-u)*70);c.scale(1,1.262);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
 c.restore();return r[2]}
export function world(f,ink){
 const shutter=1-.87*E(f,10430,10444)*(1-E(f,10461,10469));
 const cams=[0,1,2,3].map(k=>f+k*.15*shutter),S=cams.map(cam),c0=S[0];
 const lay=(k)=>S.flatMap(s=>s[k]);const st=cams.map(tee),b=bodies(f),A=[...b.A,...Array(36-b.A.length).fill(0)],B=[...b.B,...Array(36-b.B.length).fill(0)],C=[...b.C,...Array(36-b.C.length).fill(0)];
 const last=f>=10560,five=f>=10305&&!last;
 ink.clearRect(0,0,2048,1024);const d=last?null:deco(ink,f),wl=last||d?0:wall(ink,f);
 const flats=f<9972?[0,0,0,0]:f<10028?[9972,9986,10000,10014].map((t,i)=>[.66,.90,.74,1.05][i]*expo((f-t+1)/9)):[1.1,1.1,1.1,1.1];
 const L=f<10083?[1.1,1.1,1.1,1.1]:f<10249?[.9,.66,.80,1.1]:[1.1,1.1,1.1,1.1];
 const pg=five?E(f,10378,10396):0;
 const duo=f>=10249&&f<10305,his=[duo?-3.9:-4.1,duo?-4.05:-3.75,duo?1.9:1.85,f<9972?0:f<10083?E(f,9987,9999)*(1-E(f,10041,10047)):f<10249?0:f<10305?1:0],her=[duo?5.4:4.3,duo?-4.2:-3.65,duo?1.9:1.85,f<10111?0:f<10194?0:f<10249?E(f,10196,10212):f<10305?1:0];
 // 上下两个世界的颜色
 let U=['#0b3e4e','#1d7f86'],Lw=['#4d1238','#a83752'];
 if(last){U=['#0d5560','#9a2a44'];Lw=['#0a2c3a','#4a1430']}
 if(f<9972&&f>=9862){U=['#0a0b16','#0a0b16']}
 if(f>=10305&&f<10400){U=['#1b1636','#43305f']}
 const fgap=f<10371?.30:0,faces=E(f,10392,10416);
 const u={eye:lay('eye'),cR:lay('R'),cU:lay('U'),cF:lay('F'),foc:S.flatMap((s,k)=>[s.fl,s.sx,s.sy,b.tid<0?0:st[k]]),A,B,C,n:b.n,tid:b.tid,tcx:TX,stem:.205,
  page:pg,dive:0,hole:f>=H(1019)?1:0,wellGlow:f<H(1019)?1:1+.6*kick(f,1019,8),flash:0,fogk:f,split:last?1:0,flU:last?[1046,1045,1044,1043].map(n=>1.1*(1-smooth((f-H(n)+1)/9))):flats,flL:L,
  skU:hex(U[0]),skU2:hex(U[1]),skL:hex(Lw[0]),skL2:hex(Lw[1]),glassT:f<9972?[.03,.03,.07]:last?[.07,.04,.11]:five?[.06,.045,.12]:f>=10083&&f<10249?[.12,.03,.09]:[.02,.09,.13],inkc:last?[.074,.043,.125]:hex(INK),
  his,her,hisP:[TX-2.55,-.60,2.05,five?faces:0],herP:[TX+2.55,-.60,2.05,five?E(f,10402,10428):0],
  deco:d??[0,0,1,1],decoOn:d?1:0,wallOn:wl,spill:E(f,9861,9880),sun:norm(last?[-.35,.8,.5]:five?[-.4,.85,.32]:[-.55,.62,.56])};
 // 正面的字刚从平面里长出来时，不能有光影的突变
 const knocks=[963,964,965,966,990,991,992,993,994,1016,1017,1018,1019,1038,1039,1040,1041,1042];
 const fired=knocks.filter(n=>H(n)<=f+.35).reverse();
 u.echo=[0,1,2].map(i=>fired[i]?Math.max(0,f-H(fired[i])):99);
 u.pin=last?IC:TX;u.down=fired.length&&events[fired[0]-1].key==='R'?-1:1;
 return {u,cam:c0,deco:!!d||wl!==0}}
const norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};

// ---- 手指。tip：指尖落点；k：每单位像素
export function fingers(c,f,cm,his,her){
 const touch=(x,y,ns,col)=>{
  const t=ns.map(n=>f-H(n)).filter(d=>d>=-.45&&d<13).at(-1);
  if(t===undefined)return;
  const a=Math.exp(-Math.max(t,0)/4.6);
  c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.globalAlpha=a;
  glow(c,[0,0],119,col,.54);glow(c,[0,0],34,'#ffd98d',.9);
  c.save();c.scale(1,.038);glow(c,[0,0],226,'#fff1bf',.94);c.restore();
  c.scale(.12,1);glow(c,[0,0],61,'#fff1bf',.9);c.restore();
 };
 const draw=(s,p,size,o={})=>{const k=size/1024;c.save();c.translate(...p);c.rotate(o.rot??0);c.scale(k*(o.fx??1),k*(o.fy??1));c.shadowColor='rgba(8,4,16,.45)';c.shadowBlur=26;c.shadowOffsetX=10;c.shadowOffsetY=12;c.drawImage(s.c,-s.tip[0],-s.tip[1]);c.restore()};
 const P=press(f,'P',7),R=press(f,'R',7);
 if(f>=10014&&f<10092){const [x,y,k]=cm.project([TX,1.56-tee(f),-.55]);const come=E(f,10012,10026),go=E(f,10076,10090);
  draw(his,[x+8,y-(1-P)*44-(1-come)*520-go*620],Math.max(620,Math.min(1250,k*5.6)),{rot:-.04});touch(x+8,y,[963,964,965,966],CY)}
 if(f>=10249-1&&f<10305){const [x,y,k]=cm.project([TX,1.56-tee(f),-.55]);const [a,b]=cm.project([TX,-1.56-tee(f),-.55]);
  const rq=[990,994].reduce((v,n)=>Math.max(v,f<H(n)-7?0:f<H(n)?expo((f-H(n)+7)/7):Math.exp(-Math.max(0,f-H(n)-9)/7)),0);
  const top=y-(1-P)*46-160*E(f,10298,10303);draw(his,[x+6,top],560,{rot:-.03});
  // 她只敲两下，每一下都赶在他前面
  draw(her,[a-6,b+(1-rq)*330],560,{fy:-1,rot:.03});touch(x+6,y,[989,991,992,993],CY);touch(a-6,b,[990,994],CO)}
 if(f>=10468&&f<10526){// 正上方看下去，手从画面上方伸进来
  const s=tee(f),[x,y,k]=cm.project([TX,DEP-Math.min(s,1.9),-DEP-.92]);const go=E(f,H(1019)+3,H(1019)+12),come=E(f,10460,10470);
  c.save();draw(his,[x,y-(1-P)*40-(1-come)*400-go*700],Math.min(1000,k*4.6),{rot:-.02});c.restore();touch(x,y,[1016,1017,1018,1019],GO)}
 if(f>=10672&&f<10716){const [xl,yl]=cm.project([IC-W[5]*.36*I9.s,1.56*I9.s,-.5]),[xr,yr]=cm.project([IC+W[5]*.36*I9.s,1.56*I9.s,-.5]);
  const go=E(f,10707,10715),come=E(f,10668,10678);
  draw(his,[xl,yl-(1-P)*70-(1-come)*420-go*560],660,{rot:-.16});draw(her,[xr,yr-(1-R)*70-(1-come)*420-go*560],660,{rot:.16});touch(xl,yl,[1038,1040,1042],CY);touch(xr,yr,[1039,1041],CO)}
}
// ---- 最后那条还没走完的线
export function arc(c,f,cm){
 if(f>=10754)return;
 if(f<H(1043)-1)return;const pt=g=>{const l=leap(g);return cm.project([l.x+Math.sin(-l.r)*0,l.y+.78*I9.s,.02])};
 c.save();c.lineCap='round';
 const fade=1-E(f,10747,10754);
 c.beginPath();for(let g=H(1043);g<=f;g+=.5)c.lineTo(...pt(g).slice(0,2));c.strokeStyle=CO;c.lineWidth=2.6;c.globalAlpha=.9*fade;c.stroke();
 for(const n of [1043,1044,1045,1046])if(f>=H(n)-.5){const p=pt(H(n)),e=Math.exp(-Math.max(0,f-H(n))/7);c.globalAlpha=fade;ring(c,p,7+34*(1-e),rgba(n%2?'#5fdcff':'#ff6f5e',.25+.75*e),1.6+3*e);dot(c,p,4.4,CREAM)}
 // 还没走的部分：虚线进杯口，杯底有一个空着的落点
 const now=pt(f),end=cm.project([landing[0],landing[1]+.78*I9.s,.02]);const u=E(f,H(1045),H(1045)+7);
 if(u>0){c.setLineDash([3,11]);c.lineDashOffset=-f*1.2;c.globalAlpha=.85*u*fade;c.strokeStyle=CREAM;c.lineWidth=2.6;c.beginPath();c.moveTo(now[0],now[1]);c.quadraticCurveTo(mix(now[0],end[0],.92),now[1]-6,end[0],mix(now[1],end[1],u));c.stroke();c.setLineDash([]);
  ring(c,end,10,CREAM,2)}
 c.restore()}

// ---- 井底
export function pit(f){
 const land=expo((f-10551)/16),t1=at(f,1027,6),t2=at(f,1033,6),ah=E(f,10660,10676);
 return {t:f,zoomk:mix(3.4,1,land)*(1+.05*t1+.07*t2+.0004*(f-10551)),cen:[800,mix(330,300,land)+6*kicks(f,[1027,1033],3)*Math.sin(f*2.3)],
  bar:1-t1,shaft:1-.93*t2-.07*ah,gap:mix(.34,.20,land)-.12*t1+(-.12+.0)*t2-.004*Math.max(0,f-10639)*.2,warm:.10+.18*t1+.72*t2,k0:mix(1.25,1,land)*(1-.35*E(f,10668,10678)),dim:.75+.35*t2,topY:0,botY:0}}
const slab=(c,y0,y1,col,edge,ey)=>{c.fillStyle=col;c.fillRect(0,y0,1600,y1-y0);const g=c.createLinearGradient(0,0,1600,0);g.addColorStop(0,'#7b5227');g.addColorStop(.3,'#ffdf9d');g.addColorStop(.5,'#b98643');g.addColorStop(.72,'#fff0c4');g.addColorStop(1,'#7b5227');c.fillStyle=g;c.fillRect(0,ey-3,1600,6)};
export function pitFront(c,f){
 const word=(s,x,y,z,col,o={})=>type(c,s,x,y,z,{weight:700,fill:col,align:'left',track:-z*.012,...o});
 // 上面的门
 const a=f-H(1027),b=f-H(1033);
 const ty=a<-7?-20:a<0?mix(-20,-6,smooth((a+7)/7)):mix(-6,132,expo((a+1)/5))+7*Math.sin(a*1.7)*Math.exp(-a/4);
 // 第二道门跟着每一次击键往上顶一格，最后一下合死
 let sill=920;for(let n=1028;n<=1032;n++)sill+=([866,826,790,758,730][n-1028]-sill)*expo((f-H(n)+1)/6);
 const by=b<0?sill:mix(sill,568,expo((b+1)/5))-7*Math.sin(b*1.7)*Math.exp(-b/4);
 if(ty>-19){slab(c,-20,ty,'#0d3a48','',ty);if(a>=0){c.save();c.beginPath();c.rect(0,0,1600,ty-4);c.clip();word('LOCKED',800,ty-72,122,CREAM,{align:'center'});c.restore()}}
 if(by<919){slab(c,by,920,'#5b1738','',by);if(b>=0){c.save();c.beginPath();c.rect(0,by+4,1600,900);c.clip();word('LOCKED',800,by+66,132,CREAM,{align:'center',alpha:1});c.restore()}}
 }
