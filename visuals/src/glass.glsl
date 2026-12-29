// Glass negative. px is in the recording plane, (0,0) at the top left.
uniform sampler2D duet,gilt;
uniform float t,pulse,nearby,gap,magnify,openK,errX;
out vec4 frag;
const vec3 A=vec3(1.,.235,.255),B=vec3(.125,.745,1.),Au=vec3(1.,.714,.404);
float fine(float d,float r){return 1.-ss(.0,max(1.12,r),abs(d));}
float trace(float u,float r){return fine((fract(u+.5)-.5)/max(.0001,fwidth(u)),r);}
float light(float u,float r){return exp(-abs(u)/r);}
float dotMesh(vec2 p,float scale) {
 vec2 g=(fract(p/scale+.5)-.5)*scale;
 return 1.-smoothstep(.36,1.32,length(g));
}
vec3 surface(vec2 q,vec3 back,float who){
 // The same pair of portrait reliefs as the two sides of T. Register to each nose.
 float s=2.*who-1.;vec3 dye=mix(A,B,who);
 vec2 uv=(q-vec2(s*gap,0.))/(vec2(1600.,900.)*magnify)+vec2(mix(.388,.646,who),.56);
 float disp=ss(.005,.075,uv.x)*ss(.995,.925,uv.x);
 float scan=abs(q.x)-mix(65.,1140.,openK);
 float wipe=(.034*sin(t*.15)+.13)*light(scan,72.);
 uv.x+=s*wipe*.065*floor(hash(vec2(floor(q.y/6.),floor(t/2.)))*5.);
 vec4 h=textureLod(duet,uv,0.);
 float z=mix(h.x,h.y,who),m=mix(h.z,h.w,who)*disp;
 vec2 c0=mix(vec2(1.,0.),vec2(0.,1.),who);
 vec2 off=vec2(.0011,0.);
 vec2 slope=vec2(dot(textureLod(duet,uv+off,0.).rg-textureLod(duet,uv-off,0.).rg,c0),
                dot(textureLod(duet,uv+off.yx,0.).rg-textureLod(duet,uv-off.yx,0.).rg,c0));
 vec3 n=normalize(vec3(slope*vec2(16.,27.),1.));
 float key=clamp(dot(n,normalize(vec3(-s*.94,-.36,.35))),0.,1.);
 float rim=pow(1.-n.z,2.);
 float pen=dot(textureLod(gilt,uv,.1).rg,c0)*disp;
 float haze=dot(textureLod(gilt,uv,3.65).rg,c0)*disp;
 // Cut successive topographic sections out of the actual height field.
 float land=trace(z*13.-t*.015+uv.y*1.4,1.20);
 float rib=trace(q.y*.106+z*5.+t*.007,1.18);
 float band=light(q.y+z*98.+440.-mod(t*12.,1060.),74.);
 float typ=dotMesh(q+vec2(0.,z*47.),5.4);
 float arc=length(q-vec2(s*gap,0.));
 float echo=light(arc-mod(t+8.,27.7)*26.,25.);
 vec3 ch=vec3(.016,.013,.044)+dye*(.023+.055*key+.19*rim+.05*typ
        +.26*land*(.13+.87*key)+rib*(.055+.085*key)+.13*band+.06*echo);
 ch+=mix(dye,Au,.42)*pow(key,7.)*(.16+.22*band);
 vec3 k=mix(back,ch,m);
 k+=dye*haze*(.42+.3*band+.26*pulse);
 k+=mix(dye,vec3(1.,.96,.86),.62+key*.22)*pen*(.90+.36*echo+.5*band);
 k+=Au*(land*.5+.18)*m*light(scan,28.);
 float draw=ss(115.,-20.,scan+32.*noise(q*.04));
 return mix(back,k,draw)+light(scan,7.)*(.03+.50*m)*dye;
}
vec3 plate(vec2 p){
 vec2 q0=p-vec2(800,365);
 float side=step(0.,q0.x),s=2.*side-1.;
 vec3 dye=mix(A,B,side);
 float hitch=(hash(vec2(floor(p.y/12.),floor(t*.7)))-.5)*errX;
 vec2 q=q0+vec2(hitch,0.);
 vec2 v=q*.001;
 vec3 col=mix(vec3(.017,.012,.044),vec3(.022,.043,.082),1.-smoothstep(.0,1.,length(v)));
 float ink=fb(v*5.+vec2(0.,t*.006));
 float d=length(q);
 float mesh=trace(q.y/80.,1.2)+trace(q.x/80.,1.2);
 col+=vec3(.36,.64,.88)*(.079*dotMesh(q,16.)+.029*mesh+.012*trace((q.x+q.y)/8.,1.));
 col+=dye*(.08+.12*ink)*light(length(q-vec2(s*510.,-15.)),283.);
 float depth=(.35+ink*.95)*exp(-abs(d-358.)/204.);
 col+=mix(dye,Au,.41)*(.084*depth+.08*depth*trace((d+t*1.12)/38.,1.12));
 for(int i=0;i<3;i++){
  float l=float(i);vec2 k=(q+vec2(0.,t*(.6+l*.32)))/(20.+l*25.);
  vec2 rnd=hash2(floor(k));
  float r=length(fract(k)-rnd);
  col+=mix(Au,dye,rnd.x)*ss(.045+.037*rnd.y,.0,r)*step(.82,rnd.y)*(.22+.25*sin(t*.046+rnd.x*7.));
 }
 if(t>=52.&&t<181.){
  vec3 portrait=surface(q,col,side);
  col=mix(col,portrait,ss(52.,56.,t)*ss(181.,165.,t));
  float glass=abs(q.x)-mix(33.,1.5,nearby);
  float l=light(glass,35.);
  // The wafer of glass as seen on edge. The ghost image inside it has reversed parallax.
  vec3 reflection=surface(vec2(q.x-2.*glass*s,q.y+8.),col,1.-side);
  col=mix(col,mix(col*.4,reflection,.25),ss(1.,-1.,glass));
  vec3 shard=dye*light(glass,15.)*.104;
  shard+=(dye*.5+Au*.32)*fine(glass,2.2)*(.6+.36*sin(q.y*.01+t*.038));
  shard+=vec3(.78,.94,1.)*fine(glass+4.,1.36)*light(q.y-200.*sin(t*.11),100.);
  shard+=mix(Au,dye,.70)*light(q.x,48.)*light(q.y,175.)*(.32*pulse+nearby*.24);
  col+=shard*ss(181.,165.,t);
 }
 if(t>=166.){
  float r=length(q*vec2(.9,1.16)),ang=atan(q.y,q.x);
  float blades=pow(abs(sin(ang*45.+1.2*sin(ang*13.+t*.03)+r*.002)),6.);
  float e=ss(166.,179.,t);
  col+=e*(dye*.56+Au*.20)*(.28*depth*(.30+.70*blades)+.12*pulse*light(r-244.,82.));
  col+=dye*light(r-1.4*mod(t*12.,680.),22.)*e*.09;
 }
 col*=1.-.43*smoothstep(.5,1.10,length(v*vec2(1.,1.42)));
 col+=.015*vec3(ink);
 return col;
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,900.-gl_FragCoord.y);
 vec3 rgb=plate(p);
 rgb*=.972+.028*cos(p.y*2.095);
 rgb+=(hash(p+fract(t*.431)*71.)-.5)*.024;
 frag=vec4(clamp(rgb,0.,1.),1.);
}
