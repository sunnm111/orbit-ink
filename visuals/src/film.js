import {corona} from './corona';let finish;
import {engine} from './gl';
import {world,pit,pitFront,fingers,arc,CUT} from './scene';
import {rig,rail} from './rig';
import {drawKeys} from './keys';
import {smooth} from './engine';
import hud from '../KeyRain/sample.cjs';

const plane=(w=1600,h=900)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const main=plane(),g=main.getContext('2d',{alpha:false}),ink=plane(4096,2048),ic=ink.getContext('2d');ic.scale(2,2);
let G,his,her;
const image=async u=>{const a=new Image();a.src=u;await a.decode();return a};
const tipOf=c=>{const d=c.getContext('2d').getImageData(0,0,1024,1024).data;for(let y=1023;y>=0;y--){let a=0,n=0;for(let x=0;x<1024;x++)if(d[(y*1024+x)*4+3]>128){a+=x;n++}if(n>4)return [a/n,y]}return [512,1000]};
export async function init(url){
 const [relief,lines,cells]=await Promise.all([fetch(url('duet.f16')).then(r=>r.arrayBuffer()).then(b=>new Uint16Array(b)),image(url('lines.png')),image(url('cells.png'))]);
 finish=corona();
 G=engine({relief,lines,cells});
 const mk=o=>{const s=G.finger(o);return {c:s.c,tip:tipOf(s.c)}};
 his=mk({turn:[0,Math.PI+.55,Math.PI],hi:[.40,.80,.86],lo:[.05,.25,.36],pen:[.98,.86,.58],ring:2.08});
 her=mk({turn:[0,Math.PI-.55,Math.PI],left:true,hi:[1,.50,.46],lo:[.42,.08,.20],pen:[1,.86,.60],ring:.36});
}
const theme=(edge,fill,old,next,core,accent,arc)=>({edge,fill,old,next,core,accent,red:'#ff5a48',blue:'#3fd4ff',arc,halo:'#fff'});
const TH=[[9862,theme('#0a0b16','#f7f1e3','#8c8a94','#ffcf7a','#0a0b1666','#ff6f5e','#f7f1e3')],[9972,theme('#041820','#f7f1e3','#7fa6a6','#ffcf7a','#04182066','#ff6f5e','#f7f1e3')],[10083,theme('#22061a','#f7f1e3','#b58498','#ffcf7a','#22061a66','#3fc8e8','#f7f1e3')],[10305,theme('#0d0918','#f7f1e3','#8d829c','#ffcf7a','#0d091866','#ff6f5e','#f7f1e3')]];
const bank=f=>({ink:['#ff947d','#ff947d','#78e0fc','#78e0fc','#78e0fc'],plate:'#0b101c'});
export function draw(f,{fx=true,track=true,rain=true}={}){
 if(!Number.isInteger(f)||f<9862||f>10747)throw Error('frame outside 9862–10747');
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 let stage=null;
 if(f>=CUT[6]&&f<CUT[7]){G.draw('pit',pit(f),g);pitFront(g,f)}
 else{const s=stage=world(f,ic);if(s.deco)G.ink(ink);G.draw('world',s.u,g);fingers(g,f,s.cam,his,her);if(f>=CUT[7])arc(g,f,s.cam);}

 if(fx)finish(g,f,stage);
 if(!track&&!rain)return main;
 // 轨道下面垫一条暗带，球和落点始终看得清
 g.save();const q=g.createLinearGradient(0,540,0,900);q.addColorStop(0,'rgba(6,5,14,0)');q.addColorStop(.35,'rgba(6,5,14,.40)');q.addColorStop(1,'rgba(6,5,14,.62)');g.globalAlpha=smooth((f-9862)/20)*(f>=CUT[6]&&f<CUT[7]?1-.75*smooth((f-10636)/8):1);g.fillStyle=q;g.fillRect(0,540,1600,360);g.restore();
 let k=TH[0][1];for(const [a,t] of TH)if(f>=a)k=t;
 if(track){g.save();rail(g,rig(f),k);g.restore()}
 if(!rain)return main;
 g.save();const p=hud.preview(f);g.fillStyle='rgba(8,8,18,.80)';g.globalAlpha=Math.min(1,(10969-f)/20);g.beginPath();g.roundRect(p.x[0]-12,p.top-6,p.x[4]-p.x[0]+72,850-p.top,9);g.fill();g.globalAlpha=1;
 drawKeys(g,f,{...bank(f),...p});g.restore();
 return main;
}
