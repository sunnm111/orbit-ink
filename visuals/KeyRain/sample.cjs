// Shared by the preview renderer and the mod builder. No input events in this module.
const {moves} = require('./layout.cjs');
const legacy = new Map(require('./poses08.json').map(row=>[row[0],row]));
const clips = new Map();
for(const clip of moves){
  const {from,to,pose} = clip;
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>to||to>=12810||typeof pose!=='function')
    throw Error('Bad cue '+from+'..'+to);
  for(let f=from;f<=to;f++){
    if(clips.has(f)) throw Error('Two overrides at frame '+f);
    clips.set(f,clip);
  }
}
function original(f){
  const r=legacy.get(f);
  return r ? {x:r.slice(1,6),panel:r.slice(6,8),top:r[8],rate:r[9]/1e6,idle:r[10]} :
    {x:[32,85,146,199,252],panel:[32,805],top:494,rate:.000462,idle:0};
}
function layout(f){
  const p=original(f), m=clips.get(f);
  if(!m) return p;
  const change=m.pose(f,p,(f-m.from)/Math.max(1,m.to-m.from));
  if(!change||typeof change!=='object') throw Error('No layout at frame '+f);
  for(const k in change) if(!Object.hasOwn(p,k)) throw Error('Unsupported HUD field '+k+' at '+f);
  return {...p,...change};
}
// Spread last in drawKeys. Leave appearance to the shot. LEFT's idle is a left-hand opacity cue.
function preview(f){
  const {idle,...p}=layout(f);
  if(idle>0)p.alpha=[1-.55*idle,1-.55*idle,1,1,1];
  return p;
}
module.exports={layout,original,preview,active:f=>legacy.has(f)||clips.has(f)};
