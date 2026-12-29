#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D plate;
uniform vec4 score; // frame, harmonic, attack, tearing
uniform vec4 optics; // dispersion, thickness, angular velocity, gates
uniform vec2 center;
out vec4 frag;
const vec2 size=vec2(1600.,900.);
const vec3 cyan=vec3(.12,.78,1.),ruby=vec3(1.,.15,.24),brass=vec3(1.,.65,.24);
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lum(vec3 col){return dot(col,vec3(.23,.63,.14));}
vec3 read(vec2 p){return textureLod(plate,p/size,0.).rgb;}
mat2 turn(float a){float co=cos(a),si=sin(a);return mat2(co,-si,si,co);}
float edge(vec2 p){
 vec2 e=vec2(1.8,0);
 vec3 u=abs(read(p-e)-read(p+e))+abs(read(p-e.yx)-read(p+e.yx));
 return smoothstep(.09,.74,lum(u));
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,900.-gl_FragCoord.y);
 float f=score.x,lift=score.y,hit=score.z,rip=score.w;
 vec2 d=p-center;float r=length(d);vec2 dir=d/max(r,1.);
 float ghost=optics.y, spin=optics.z, gate=optics.w;
 vec2 w=(p-.5*size)/900.;float sweep=fract((f-9862.)/55.385+.5);
 float edgeFade=smoothstep(.04,.69,length(w*vec2(.76,1.2)));
 float strip=floor(p.y/3.0);
 float clock=floor(f*.68);
 float band=hash(vec2(floor((p.y+f*.54)/21.),clock));
 float bits=hash(vec2(strip,clock));
 float tear=rip*step(.73,band)*(.15+.85*smoothstep(.62,.91,band));
 float row=sign(bits-.46)*smoothstep(.80,1.,bits)*(.15+.85*rip);
 vec2 px=p+vec2((band-.83)*tear*405.+row*9.,row*2.6);
 float swell=exp(-abs(r-950.*(1.-hit))*.014)*hit;
 px+=dir*(2.*swell+smoothstep(.7,1.,hit)*r*.010)+spin*.016*vec2(-d.y,d.x);
 vec2 fr=(.18+.79*edgeFade+tear*6.+1.6*hit)*optics.x*dir;
 fr.x+=.5*rip+row*1.65;
 vec3 raw=read(p),lit=vec3(read(px+fr).r,read(px).g,read(px-fr).b);
 // Thin-film interference on the two conjugate images of the actual type.
 float tint=sin((f*.032+p.x*.0034)+2.4*length(w));
 vec3 cold=mix(cyan,vec3(.62,.32,1.),.36+.33*tint),hot=mix(ruby,brass,.51-.39*tint);
 float mask=1.-smoothstep(.12,.57,lum(lit));
 float bend=.16+.84*edgeFade;
 vec2 z=turn(.004*spin)*d;
 float h=22.+21.*ghost+hit*56.;
 vec2 q1=center+turn(spin*.064)*z*(.975-.07*ghost)+vec2(h*.3,h);
 vec2 q2=center+turn(-spin*.081)*z*(.94-.055*ghost)-vec2(h*.35,h*.87);
 float grating=.68+.32*sin(p.y*1.69-f*.32);
 vec3 proof=edge(q1)*cold+edge(q2)*hot;
 vec3 trace=cold*edge(center+turn(spin*.141)*d*.76+vec2(0.,h*2.4))+hot*edge(center+turn(-spin*.163)*d*.80-vec2(0.,h*2.1));
 lit+=mask*ghost*(proof*.49*grating+trace*.17*grating);
 // Spectral fan, narrow hot speculars. Tapers the mirror under the moving rail.
 vec3 bloom=vec3(0),halo=vec3(0);
 for(int j=1;j<=8;j++){
  float a=float(j)*.125;vec2 v=turn(-spin*a*.13)*d*(1.-a*(.06+.29*hit+.04*gate));
  vec3 z0=read(center+v);
  vec3 z1=textureLod(plate,(p+vec2((a-.5)*203.,0.))/size,2.3).rgb;
  bloom+=max(z0-.24,0.)*(1.-.42*a);
  halo+=max(z1-.47,0.);
 }
 vec3 fog=textureLod(plate,p/size,5.2).rgb;
 vec3 sheen=textureLod(plate,p/size,2.4).rgb;
 lit+=.115*halo+(.08+.27*hit+.15*abs(spin))*bloom*(.23+.77*mask);
 lit+=max(vec3(0),fog-.09)*.36+max(vec3(0),sheen-.38)*.35;
 lit+=swell*vec3(.27,.18,.085);
 // A moving diffraction front, with a brief run of tiled scan errors.
 float h0=fract(p.y/735.-f*.009+p.x*.00017),v=abs(h0-.5);
 float wire=exp(-v*1050.)+.23*exp(-v*70.);
 lit+=wire*(.13+.41*ghost)*mix(hot,cold,smoothstep(.05,.5,p.x/1600.));
 lit+=tear*(.3*proof+.22*vec3(grating)) + .054*row*cold;
 lit*=1.+(.017+.03*ghost+.075*tear)*sin(2.38*p.y-.66*f);
 lit+=vec3(.016,.008,.034)*mask+.026*(hash(vec2(floor(p.x),floor(p.y))+mod(f,79.))-.5);
 float rail=1.-.64*smoothstep(515.,800.,p.y);
 lit=mix(lit,1.-exp(-1.33*lit),.19);
 frag=vec4(mix(raw,lit,lift*rail),1.);
}
