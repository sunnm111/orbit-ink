import common from './cellcommon.glsl';
import scene24 from './world.glsl';
import wheels from './afterglint.glsl';
const world=scene24.replace('/*press24*/',wheels);
import pit from './pit.glsl';
import glass from './glass.glsl';
import finger from './finger.glsl';
import handCode from './hand.glsl';
import handHead from './handcommon.glsl';
import {hand,POSE} from './hand';
import {pack,camera} from './puppet';
const head='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
const UNIT={duet:0,gilt:1,cels:2,g0:3,g1:4,g2:5,glyphs:6,ink:7};
export const GL='EXCUTION';           // 字形表，8 = T 的盖子
export const FONT='700 400px Georgia',K=400/226*100/1; // 每单位多少像素
export function metrics(){
 const c=document.createElement('canvas').getContext('2d');c.font='700 226px Georgia';
 const w=s=>c.measureText(s).width,all=w('EXECUTION'),x0=-all/2;c.textBaseline='middle';
 const base=c.measureText('E').actualBoundingBoxDescent;  // f9861 里字的基线：236+base
 const X=[...'EXECUTION'].map((_,i)=>(x0+w('EXECUTION'.slice(0,i)))/100);
 return {X,W:[...'EXECUTION'].map(s=>w(s)/100),base}}
// 距离场：先画 512 的黑白字，再做精确欧氏距离
function field(draw){
 const N=512,c=Object.assign(document.createElement('canvas'),{width:N,height:N}),g=c.getContext('2d',{willReadFrequently:true});draw(g);
 const a=g.getImageData(0,0,N,N).data,INF=1e12;
 const one=(f,n)=>{const d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1);let k=0;v[0]=0;z[0]=-INF;z[1]=INF;
  for(let q=1;q<n;q++){let s;do{s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=INF}
  k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])**2+f[v[k]]}return d};
 const edt=val=>{const F=new Float64Array(N*N);for(let i=0;i<N*N;i++)F[i]=val(a[i*4+3]/255);
  for(let x=0;x<N;x++){const r=new Float64Array(N);for(let y=0;y<N;y++)r[y]=F[y*N+x];const d=one(r,N);for(let y=0;y<N;y++)F[y*N+x]=d[y]}
  for(let y=0;y<N;y++){const d=one(F.slice(y*N,y*N+N),N);for(let x=0;x<N;x++)F[y*N+x]=d[x]}return F};
 const o=edt(v=>v>=1?0:v<=0?INF:Math.max(0,.5-v)**2),i=edt(v=>v<=0?0:v>=1?INF:Math.max(0,v-.5)**2);
 return Float32Array.from(o,(v,k)=>(Math.sqrt(v)-Math.sqrt(i[k]))/(400/2.26));
}
export function engine({relief,lines,cells}){
 const canvas=Object.assign(document.createElement('canvas'),{width:1600,height:1024});
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('需要浮点缓冲');
 gl.getExtension('OES_texture_float_linear');gl.bindVertexArray(gl.createVertexArray());
 const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const vert=sh(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 m=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(m*2.-1.,0.,1.);}');
 const make=src=>{const p=gl.createProgram();gl.attachShader(p,vert);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,src));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const uni=[];for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i);uni.push([a.name.replace('[0]',''),gl.getUniformLocation(p,a.name),a.type])}
  return x=>{gl.useProgram(p);for(const [n,l,ty] of uni){if(ty===gl.SAMPLER_2D){gl.uniform1i(l,UNIT[n]);continue}const v=x[n];if(v===undefined)throw Error('缺 '+n);
   if(ty===gl.FLOAT)Array.isArray(v)?gl.uniform1fv(l,v):gl.uniform1f(l,v);else if(ty===gl.FLOAT_VEC2)gl.uniform2fv(l,v);else if(ty===gl.FLOAT_VEC3)gl.uniform3fv(l,v);else gl.uniform4fv(l,v)}}};
 const P={hand:make(head+handHead+handCode),finger:make(head+common+finger),world:make(head+common+world),pit:make(head+common+pit),glass:make(head+common+glass)};
 const tex=(fmt,w,h,mip)=>{const o=gl.createTexture();gl.activeTexture(gl.TEXTURE0+9);gl.bindTexture(gl.TEXTURE_2D,o);gl.texStorage2D(gl.TEXTURE_2D,mip?10:1,fmt,w,h);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return o};
 const bind=(n,o)=>{gl.activeTexture(gl.TEXTURE0+UNIT[n]);gl.bindTexture(gl.TEXTURE_2D,o)};
 const load=(n,fmt,ty,src)=>{const o=tex(fmt,1920,1080,true);if(src instanceof Uint16Array)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1920,1080,gl.RGBA,ty,src);else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,ty,src);gl.generateMipmap(gl.TEXTURE_2D);bind(n,o)};
 load('duet',gl.RGBA16F,gl.HALF_FLOAT,relief);load('gilt',gl.RGBA8,gl.UNSIGNED_BYTE,lines);load('cels',gl.RGBA8,gl.UNSIGNED_BYTE,cells);
 // 字形
 const at=tex(gl.R32F,2048,1536,false),s=400/226*100,ox=.40*s,oy=512-.62*s;
 for(let i=0;i<9;i++){const d=field(g=>{g.font=FONT;g.textBaseline='alphabetic';if(i===8){g.beginPath();g.rect(0,0,512,oy-1.02*s);g.clip()}g.fillText(i===8?'T':GL[i],ox,oy)});
  gl.texSubImage2D(gl.TEXTURE_2D,0,i%4*512,Math.floor(i/4)*512,512,512,gl.RED,gl.FLOAT,d)}
 bind('glyphs',at);
 const inkT=tex(gl.RGBA8,4096,2048,true);bind('ink',inkT);
 const G=[0,1,2].map(()=>tex(gl.RGBA32F,1024,1024,false)),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 G.forEach((o,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,o,0));gl.drawBuffers(G.map((_,i)=>gl.COLOR_ATTACHMENT0+i));
 const tiled=(w,h)=>{gl.enable(gl.SCISSOR_TEST);for(let y=0;y<h;y+=256)for(let x=0;x<w;x+=400){gl.scissor(x,y,400,256);gl.drawArrays(gl.TRIANGLES,0,3);gl.flush()}gl.disable(gl.SCISSOR_TEST)};
 const err=k=>{const e=gl.getError();if(e)throw Error('GL '+e+' '+k)};
 return {
  // 指尖朝下的一只手，指尖正好在 (512, 1024-40)
  finger(o){
   const h=hand({...POSE.point,...o.pose},{turn:o.turn,size:1,left:o.left}),t=h.tips[0];
   const cam=camera([t[0],t[1]+1.42,t[2]+20],[t[0],t[1]+1.42,t[2]],6.6*2);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,1024,1024);for(let i=3;i<6;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,null)}
   P.hand({...pack(h,null,{sun:[-.45,.5,.8]}),...cam,cut:[288,-62],lite:0});tiled(1024,1024);gl.bindFramebuffer(gl.FRAMEBUFFER,null);G.forEach((q,i)=>bind('g'+i,q));
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);P.finger({hi:o.hi,lo:o.lo,pen:o.pen,ringy:t[1]+(o.ring??-99)});tiled(1024,1024);err('finger');
   const c=Object.assign(document.createElement('canvas'),{width:1024,height:1024});c.getContext('2d').drawImage(canvas,0,0,1024,1024,0,0,1024,1024);
   const tip=cam.project([t[0],t[1]-.066,t[2]]);return {c,tip:[tip[0]-288,1024-(900-tip[1]+(-62)*-1)+0]}},
  ink(c){gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,inkT);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D)},
  draw(k,x,c){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,1600,900);P[k](x);tiled(1600,900);err(k);c.drawImage(canvas,0,124,1600,900,0,0,1600,900)}
 };
}
