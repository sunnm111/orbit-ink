import code from './corona.glsl';
import {events,hitFrame,clamp,mix,smooth} from './engine';
import {M,TX,UX,IX,tee,leap} from './scene';
const plane=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const seed=j=>{const a=Math.sin(j*127.1+311.7)*43758.5453;return a-Math.floor(a)};
const C=['#47ddff','#ff585b','#ffcc73','#fff3cb'],pi=Math.PI,TAU=2*pi;
const E=(f,a,b)=>smooth(clamp((f-a)/(b-a)));
const B=(f,a,b,d=8)=>E(f,a,a+d)*(1-E(f,b-d,b));
const hits=events.filter(e=>e.part===1&&e.n>=942&&e.n<1071).map(e=>({...e,f:hitFrame(e.n)}));
const glint=(c,x,y,r,k,a=1)=>{
 c.globalAlpha=a;c.fillStyle=k;c.beginPath();
 c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.84,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.84,y);c.quadraticCurveTo(x,y,x,y-r);c.fill()
};
const pulse=(f,d=5)=>hits.reduce((m,e)=>{const t=f-e.f;return t<-.49?m:Math.max(m,(e.size===3?1:e.size===2?.72:.4)*Math.exp(-Math.max(0,t)/d))},0);
function focus(f,stage){
 if(f>=10748)return [800,383];
 if(!stage)return [800,346];
 const c=stage.cam,[x,y]=c.project(f<10028?[0,.86,-.35]:f<10305?[TX,.73-tee(f),0]:f<10552?[TX,.78,-.6]:[leap(f).x,leap(f).y+.5,0]);
 const a=(f<10526?.57:.35);
 return [mix(800,clamp(x,240,1360),a),mix(365,clamp(y,150,575),a)]
}
// Each struck type slug ejects its own swarf. Gravity reverses beneath the mirror.
function strike(c,f,stage,bright){
 if(!stage||f>=10748)return;
 const {cam}=stage;
 const last=f>=10679,above=cam.eye[1]>=0?1:-1;
 for(const e of hits){
  const u=f-e.f;if(u<-.48||u>49||last&&e.f<10678)continue;
  const life=E(u,0,2)*(1-E(u,17,48));
  const forte=e.size===3||e.n>=963&&e.n<967||e.n>=989&&e.n<=994||e.n>=1016&&e.n<=1019;
  const ids=e.size===3?[0,2,4,5,6,8]:e.n<963?[[6],[4],[0,2],[1,3]][e.n%4]:e.n>=984&&e.n<=987?[e.n%4,8-e.n%2]:forte?[5]:[e.n%9];
  for(const index of ids){
   const x0=last?leap(e.f).x:M.X[index]+M.W[index]*.50;
   for(let j=0;j<(forte?47:22);j++){
    const z=e.n*1482+index*64+j,q=seed(z),r=seed(z+53.1),k=seed(z+6.1),t=Math.max(.01,u-q*2);
    const dy=.064+.25*r,dx=(q-.5)*.34,dz=(k-.5)*.28;
    const mirror=j%5===0?-1:1;
    const pos=t=>cam.project([x0+(r-.5)*.85+t*dx,mirror*(.03+Math.abs(dy*t-.0055*t*t)),(f>10380&&!last?-.61:0)+dz*t]);
    const [x,y,w]=pos(t);if(w<0||x<0||y<0||x>1600||y>776)continue;
    const [xx,yy]=pos(Math.max(0,t-.85-k*.73));
    const color=j%4<2?C[j%4===0?2:3]:C[index>4?1:0];
    const a=life*(.32+.65*k)*(mirror===above?1:.5)*(1-E(y,494,789))*(bright?1:.75);
    c.globalAlpha=a;c.strokeStyle=color;c.lineWidth=clamp(w*.014,.73,2.55);
    c.beginPath();c.moveTo(xx,yy);c.lineTo(x,y);c.stroke();
    if(j%11===0)glint(c,x,y,2+6*k,color,a)
   }
  }
 }
}
// Diffracting rings, etched in several mutually inclined planes. The helix tightens into the well.
function etch(c,f,focus,spin,hit,scale){
 const ff=f-9862,well=E(f,10470,10546)*(1-E(f,10636,10688));
 c.save();c.translate(...focus);c.rotate(-spin*.47+ff*.001);
 for(let l=0;l<3;l++){
  c.save();c.rotate(.09*l-.14+.41*Math.sin(.009*ff+l*3.7)+well*l*.93);
  const accent=C[l],a0=ff*(l===1?-.009:.005)+l*1.81;
  const rr=450+115*l+(33+11*l)*Math.sin(ff*.023+l)+31*hit;
  c.strokeStyle=accent;c.fillStyle=accent;
  const yy=.36+.22*l+.16*Math.sin(.016*ff+1.4*l);
  const xy=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r*yy];
  for(let j=0;j<5;j++){
   const r=rr+j*7, h=a0+(l===1?1.13:.4)*j;
   c.globalAlpha=scale*(j===0?.42:j===1?.28:.15);c.lineWidth=j===1?1.45:.87;c.beginPath();c.ellipse(0,0,r,r*yy,0,h,h+3.1+j*.34);c.stroke()
  }
  c.lineWidth=1.24;c.globalAlpha=scale*.54;c.beginPath();
  for(let j=0;j<235;j++){
   const a=a0+TAU*j/235;if(j%41>=34)continue;
   const l=j%11===0?19:j%4===0?9:3;
   c.moveTo(...xy(a,rr-3));c.lineTo(...xy(a,rr-3-l));
  }c.stroke();
  for(let j=0;j<8;j++){
   const [x,y]=xy(a0+j*pi/4,rr+7);glint(c,x,y,(j%2?6:11)+6*hit,accent,.88*scale)
  }
  c.restore()
 }
 c.restore()
}
function scatter(c,f,focus,hit,spin,level){
 const t=f-9862,travel=t*.006+E(f,10468,10553)*1.45+E(f,10724,10772)*1.35;
 const whirl=E(f,10424,10472)*TAU+E(f,10510,10641)*1.2;
 c.save();c.translate(...focus);
 for(let j=0;j<1610;j++){
  const a=seed(463+j*11),k=seed(57+j*7),p=seed(4818+j*.32),cl=C[j%4];
  const u=(a+travel*(.35+.64*p))%1,q=1.10-u,z=1/q,theta=k*TAU+.13*t*.013+whirl*(1-.31*p)+spin*.045;
  const r=(20+590*p)*z,cy=Math.cos(theta),sy=Math.sin(theta);
  const x=r*cy,y=r*sy*.77;
  if(x+focus[0]<-120||x+focus[0]>1720||y+focus[1]<-70||y+focus[1]>825)continue;
  const L=clamp((1.24+.27*(1-E(f,9990,10028)))*level*E(u,0,.26)*(1-E(y+focus[1],490,793))*(.24+.69*p)*(.58+.42*Math.sin(j+t*.056)**2));
  if(j%17===0){
   c.save();c.translate(x,y);c.rotate(theta+t*.011*(j%2?1:-1));
   const w=clamp((3+13*k)*z,3,48),h=w*(.15+.39*Math.abs(Math.sin(theta+t*.028)));
   c.fillStyle=cl;c.strokeStyle=cl;c.globalAlpha=L*.36;c.lineWidth=1.2;
   c.beginPath();c.moveTo(-w,-h);c.lineTo(.95*w,0);c.lineTo(.72*w,h*1.25);c.closePath();c.fill();c.globalAlpha=L;c.stroke();
   c.strokeStyle='#fff4ca';c.beginPath();c.moveTo(-w,-h);c.lineTo(.72*w,h*1.25);c.stroke();c.restore()
  }else{
   const w=clamp(z*k*1.23,.94,4.15);
   c.globalAlpha=L;c.fillStyle=cl;c.fillRect(x,y,w,w);
   if(j%3===0||hit>.5){
    c.strokeStyle=cl;c.lineWidth=.8*w;c.beginPath();c.moveTo(x,y);c.lineTo(x-x*(.012+.074*hit)+spin*.12*y,y-y*(.012+.074*hit)-spin*.12*x);c.stroke()
   }
   if(j%53===3)glint(c,x,y,3*w+4*hit,cl,L)
  }
 }
 c.restore()
}
export function corona(){
 const view=plane(1600,900),gl=view.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 const prog=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}'],[gl.FRAGMENT_SHADER,code]]){
  const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(prog,sh)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.bindVertexArray(gl.createVertexArray());
 const src=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,src);
 gl.texStorage2D(gl.TEXTURE_2D,8,gl.RGBA8,1600,900);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 const loc=k=>gl.getUniformLocation(prog,k);
 return (c,f,stage)=>{
  const hit=pulse(f),supp=B(f,10550,10678,18),spin=B(f,10428,10470,16),portal=B(f,10503,10594,28);
  const fa=E(f,9861,9870)*(1-E(f,10824,10966)),lev=fa*(1-.38*supp)*(1-.35*B(f,10195,10267,26));
  const mod=hits.filter(e=>e.f<=f+.49).at(-1)||hits[0],dt=f-mod.f;
  const burst=mod.size===3?1:mod.size===2?.54:.16;
  const glitch=clamp(burst*(1-E(dt,1,6))+.34*spin+.35*portal+.27*B(f,10678,10720,12));
  const ctr=focus(f,stage);
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  etch(c,f,ctr,spin,hit,lev*(.63+.35*hit+.26*spin));
  scatter(c,f,ctr,hit,spin,lev);
  strike(c,f,stage,f<10535);c.restore();
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas);gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform4f(loc('score'),f,lev,hit,glitch);
  gl.uniform4f(loc('optics'),1.03+.75*glitch,.39+.57*hit+.41*spin,spin*.93+.32*portal,supp);
  gl.uniform2f(loc('center'),ctr[0],ctr[1]);
  gl.drawArrays(gl.TRIANGLES,0,3);if(gl.getError())throw Error('postprocess failed');c.drawImage(view,0,0)
 }
}
