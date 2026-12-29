'use strict';
const $=s=>document.querySelector(s), rate=48000;
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const clicks=new Float32Array(bytes(impacts).buffer);
const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
let input,offset,mixed,ctx,voice,link;
function status(msg,p=0,bad=false){
  $('#status').textContent=msg; $('#status').classList.toggle('bad',bad);
  $('progress').value=p;
}
function busy(on){
  $('#file').disabled=on;
  for(const el of document.querySelectorAll('#save,#shift,.listen'))el.disabled=on||!input;
}
function stop(){
  if(voice)voice.stop();
  voice=null; $('#stop').disabled=true;
}
function reset(){
  stop(); mixed=null;
  if(link)URL.revokeObjectURL(link);
  link=null; $('#download').hidden=true; $('#download').removeAttribute('href');
  $('#save').hidden=false;
}
// Search against three short, quantized log-energy contours. Positive shift trims the input.
function locate(buffer,[sec,ref]){
  const a=buffer.getChannelData(0), b=buffer.getChannelData(1);
  const limit=2*rate, start=sec*rate-limit;
  const sum=new Float64Array(limit*2+ref.length*240+1);
  for(let i=0;i<sum.length-1;i++)sum[i+1]=sum[i]+((a[start+i]+b[start+i])*.5)**2;
  const mean=ref.reduce((x,y)=>x+y,0)/ref.length;
  const r=ref.map(x=>x-mean), power=r.reduce((x,y)=>x+y*y,0);
  let score=-1, pos=0;
  function test(k){
    let x=0,xx=0,xy=0;
    for(let i=0,j=k+limit;i<r.length;i++,j+=240){
      const v=Math.log((sum[j+240]-sum[j])/240+1e-7);
      x+=v;xx+=v*v;xy+=r[i]*v;
    }
    const corr=xy/Math.sqrt(Math.max(1e-10,xx-x*x/r.length)*power);
    if(corr>score){score=corr;pos=k}
  }
  for(let k=-limit;k<=limit;k+=120)test(k);
  const center=pos;
  for(let k=Math.max(-limit,center-120);k<=Math.min(limit,center+120);k+=3)test(k);
  return {pos,score};
}
function mix(){
  if(mixed)return mixed;
  const shift=offset+48*$('#shift').valueAsNumber;
  const buf=new AudioBuffer({length:trackData.length,sampleRate:rate,numberOfChannels:2});
  let peak=.99;
  for(let c=0;c<2;c++){
    const src=input.getChannelData(c), out=buf.getChannelData(c);
    const end=Math.min(src.length-shift,out.length);
    for(let i=Math.max(-shift,0);i<end;i++)out[i]=src[i+shift]*.5092947882413864;
    for(const [at,kind] of trackData.hits){
      for(let j=0;j<1728&&at+j<out.length;j++)out[at+j]+=clicks[(1728*kind+j)*2+c];
    }
    for(let i=0;i<out.length;i++)peak=Math.max(peak,Math.abs(out[i]));
  }
  if(peak>.99)for(let c=0;c<2;c++){
    const x=buf.getChannelData(c);
    for(let i=0;i<x.length;i++)x[i]*=.99/peak;
  }
  return mixed=buf;
}
async function encode(audio){
  const {instance}=await WebAssembly.instantiate(bytes(vorbisWasm),{
    env:{emscripten_notify_memory_growth(){}},
    wasi_snapshot_preview1:{proc_exit:n=>{throw Error('Vorbis '+n)}}
  });
  const m=instance.exports;
  m._initialize();
  const ptr=m.malloc(16);
  new Int32Array(m.memory.buffer,ptr,4).set([2,rate,0,27123]);
  new Float32Array(m.memory.buffer,ptr+8,1)[0]=9;
  const ref=m.enc_init(ptr);
  m.free(ptr);
  if(!ref)throw Error('无法启动编码器');
  const parts=[];
  function collect(n){
    if(n<0)throw Error('编码失败');
    if(n)parts.push(new Uint8Array(m.memory.buffer,m.enc_get_out_buf(ref),n).slice());
  }
  try{
    for(let i=0;i<audio.length;i+=4096){
      if(i%131072===0){
        const p=Math.floor(100*i/audio.length);
        status('本地编码中 · '+p+'%',p); await pause();
      }
      const n=Math.min(4096,audio.length-i), pp=m.enc_get_pcm(ref,n);
      const channels=new Uint32Array(m.memory.buffer,pp,2);
      for(let c=0;c<2;c++)new Float32Array(m.memory.buffer,channels[c],n).set(audio.getChannelData(c).subarray(i,i+n));
      collect(m.enc_encode(ref,n));
    }
    collect(m.enc_flush(ref));
  }finally{m.enc_free(ref)}
  return new Blob(parts,{type:'audio/ogg'});
}
$('#file').onchange=async e=>{
  const f=e.target.files[0]; if(!f)return;
  e.target.value=''; reset(); input=null; busy(true);
  $('#name').textContent=f.name; $('#shift').value=0;
  status('正在本地解码…',12);
  try{
    if(f.size>250*1024*1024)throw Error('请选择单曲文件（250 MB 以内）。');
    const buf=await new OfflineAudioContext(2,1,rate).decodeAudioData(await f.arrayBuffer());
    if(buf.numberOfChannels!==2||Math.abs(buf.length-trackData.length)>rate*3)
      throw Error('请使用约 3 分 32 秒的原版立体声录音。');
    status('正在检查开头、中段与尾段…',63);await pause();
    const result=trackData.marks.map(mark=>locate(buf,mark)).sort((x,y)=>x.pos-y.pos);
    const low=Math.min(...result.map(x=>x.score));
    if(low<.75||result[2].pos-result[0].pos>240)
      throw Error('三段校准未通过。请使用未剪辑、未变速的原版音源。');
    offset=Math.abs(result[1].pos)<12?0:result[1].pos;
    input=buf;
    status('三段校准通过 · 自动修正 '+(offset/48).toFixed(2)+' ms · 最低相关度 '+low.toFixed(3),100);
  }catch(err){status(err.name==='EncodingError'?'无法解码，请换用 FLAC 或 WAV。':err.message,0,true)}
  finally{busy(false)}
};
$('#shift').required=true;
$('#shift').oninput=()=>{
  reset();const ok=$('#shift').checkValidity();
  for(const el of document.querySelectorAll('#save,.listen'))el.disabled=!ok;
  status(ok?'总修正 '+(offset/48+$('#shift').valueAsNumber).toFixed(2)+' ms，请再次试听。':'请输入 ±2000 以内的整数。',0,!ok);
};
$('#stop').onclick=stop;
for(const el of document.querySelectorAll('.listen'))el.onclick=()=>{
  stop(); ctx??=new AudioContext(); ctx.resume();
  const v=voice=ctx.createBufferSource();v.buffer=mix();v.connect(ctx.destination);
  v.onended=()=>{if(voice===v){voice=null;$('#stop').disabled=true}};
  v.start(0,Number(el.dataset.time),7);$('#stop').disabled=false;
};
$('#save').onclick=async()=>{
  stop();busy(true);
  try{
    link=URL.createObjectURL(await encode(mix()));
    $('#download').href=link;$('#download').hidden=false;$('#save').hidden=true;
    status('已完成 · 下载到谱面目录后即可游玩。',100);
  }catch(err){status('无法生成音轨。请用新版 Chrome 或 Edge 解压后重试。'+err.message,0,true)}
  finally{busy(false)}
};
