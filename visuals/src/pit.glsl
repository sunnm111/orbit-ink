// 井底：两层地面之间的夹缝。T 形的光照在两个人身上，两扇门各关掉一半
uniform float gap,bar,shaft,topY,botY,warm,k0,zoomk,dim;uniform vec2 cen;
uniform float t;
uniform sampler2D glyphs,duet,gilt,cels,ink;
out vec4 frag;
const vec3 cream=vec3(.968,.945,.89),brass=vec3(.93,.70,.36),cy=vec3(.31,.85,1.),coral=vec3(1.,.40,.34);
struct Fig{float m,h,pen,glow;vec3 nn;};
vec2 fl2(vec2 u){if(u.y>.9)u.y=1.-.1*exp((.9-u.y)/.1*.6);return clamp(u,.001,.999);}
Fig fig(vec2 d,float s,float who){Fig g;g.m=0.;g.h=0.;g.pen=0.;g.glow=0.;g.nn=vec3(0,0,1);d.x=-d.x;vec2 u=d/(vec2(3.2,1.8)*s)+vec2(who<.5?.28:.72,.43);
 if(u.y<0.||u.y>1.25||u.x<0.||u.x>1.||(who<.5?u.x>.5:u.x<.5))return g;
 vec4 c=textureLod(duet,fl2(u),0.);g.m=who<.5?c.z:c.w;g.h=who<.5?c.x:c.y;vec2 e=vec2(1.5,0.)/1000.;
 vec4 dx=textureLod(duet,fl2(u+e.xy),0.)-textureLod(duet,fl2(u-e.xy),0.),dy=textureLod(duet,fl2(u+e.yx),0.)-textureLod(duet,fl2(u-e.yx),0.);
 g.nn=normalize(vec3((who<.5?dx.x:dx.y)*14.,(who<.5?dy.x:dy.y)*14.,1.));
 vec2 a=textureLod(gilt,fl2(u),0.).rg,b=textureLod(gilt,fl2(u),3.2).rg;g.pen=who<.5?a.r:a.g;g.glow=who<.5?b.r:b.g;if(who<.5)g.m*=ss(.0,.09,u.x);else g.m*=ss(1.,.93,u.x);float ef=who<.5?ss(.0,.11,u.x):ss(1.,.91,u.x);g.pen*=ef;g.glow*=ef;return g;}
float bx(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.);}
vec3 shot(vec2 px){
 vec2 q=(px-cen)/300./zoomk;  // y 向下
 // 光：上横、竖杆，边缘随高度散开
 float fan=1.+.10*(q.y+1.2);
 float dbar=bx(vec2(q.x/fan,q.y),vec2(0.,-1.02),vec2(2.15,.36)),dst=bx(vec2(q.x/fan,q.y),vec2(0.,.6),vec2(.46,1.7));
 float lb=ss(.06,-.04,dbar)*bar,ls=ss(.05,-.03,dst)*shaft;float L=max(lb,ls);
 vec3 bg=mix(vec3(.055,.030,.10),vec3(.10,.035,.12),ss(-1.5,1.5,q.x));
 vec3 hot=mix(vec3(.90,.38,.22),vec3(1.,.80,.46),exp(-dot(q*vec2(1.5,.55)-vec2(0.,-.35),q*vec2(1.5,.55)-vec2(0.,-.35))*1.5));bg=mix(bg,hot,L*.92);
 float seam=ss(.012,.004,min(abs(dbar)+(1.-bar)*9.,abs(dst)+(1.-shaft)*9.));bg+=vec3(1.,.82,.5)*seam*.55;
 vec3 c=bg;
 for(int i=0;i<2;i++){float who=float(1-i);float sg=i==0?-1.:1.;   // 他在左，她在右
  Fig g=fig(q-vec2(sg*(.86+gap),.10),1.42,who);
  vec3 hi=i==0?vec3(.46,.86,.90):vec3(1.,.55,.50),lo=i==0?vec3(.05,.20,.32):vec3(.34,.06,.18);
  // 暗处只剩线
  float key=dot(g.nn,normalize(vec3(-sg*.7,-.35,.6)));
  float touch=exp(-dot(q*vec2(1.,.8)-vec2(0.,-.10),q*vec2(1.,.8)-vec2(0.,-.10))*1.5)*warm;
  float lit=sat(max(L,touch*.9));
  vec3 k=mix(lo*mix(.42,1.,lit),hi,ss(.50,.60,key)*lit);
  c=mix(c,k,g.m*.97);
  c+=(i==0?mix(cy,cream,.45):mix(coral,cream,.45))*(g.pen*(.50+.75*lit)+g.glow*.20)*dim;
 }
 float gl=exp(-pow(length((q-vec2(0.,-.10))*vec2(1.3,.8)),1.2)*3.2)*warm;c+=vec3(1.,.72,.40)*gl*.42;
 return c;}
void main(){
 vec3 s=vec3(0);const vec2 J[4]=vec2[4](vec2(-.125,-.375),vec2(.375,-.125),vec2(-.375,.125),vec2(.125,.375));
 for(int k=0;k<4;k++)s+=min(shot(vec2(gl_FragCoord.x,900.-gl_FragCoord.y)+J[k]),1.3);
 s*=.25*k0;s+=(hash(gl_FragCoord.xy+fract(t*.37)*91.)-.5)*.018;frag=vec4(clamp(s,0.,1.),1.);
}
