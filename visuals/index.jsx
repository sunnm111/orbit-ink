import React,{useRef,useLayoutEffect} from 'react';
import {Composition,registerRoot,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender} from 'remotion';
import {init,draw} from './compiled.js';

let ready;
function Shot({fx,track,rain}){
  const ref=useRef(null),frame=useCurrentFrame();
  useLayoutEffect(()=>{
    const handle=delayRender('Orbit Ink frame '+frame);
    let active=true;
    const done=()=>{if(active){active=false;continueRender(handle)}};
    ready??=init(name=>staticFile(name));
    ready.then(()=>{
      if(!active)return;
      ref.current.getContext('2d').drawImage(draw(frame+9862,{fx,track,rain}),0,0);
      done();
    }).catch(err=>{if(active)cancelRender(err)});
    return done;
  },[frame,fx,track,rain]);
  return <canvas width={1600} height={900} ref={ref}/>;
}
registerRoot(()=> <Composition id="OrbitInk" component={Shot} durationInFrames={886}
  width={1600} height={900} fps={60} defaultProps={{fx:true,track:true,rain:true}} />);
