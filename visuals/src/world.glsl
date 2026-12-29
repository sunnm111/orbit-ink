// 字、地面、两个世界。单位：1 = f9861 画面上的 100 像素。
uniform vec3 eye[4],cR[4],cU[4],cF[4];uniform vec4 foc[4];   // fl, 平移 x, 平移 y, T 的位移
uniform vec4 A[9],B[9],C[9];   // A: x0,y0,仰倒,平面内转角  B: 字形,颜色,亮度,缩放  C: z,前 0/后,0,0
uniform float n,tid,tcx,stem,page,dive,hole,wellGlow,flash,fogk;
uniform vec4 flU,flL;           // 四条幕布升起的高度
uniform vec3 skU,skU2,skL,skL2,glassT,inkc;
uniform vec4 his,her;           // 幕布上人物：x,y,比例,显影
uniform vec4 hisP,herP;         // 页面上人物
uniform vec4 deco;              // 地面贴字：x0,近端 z,宽,高
uniform float decoOn,spill,split,wallOn;
uniform vec3 sun;
uniform vec3 echo;
uniform float pin,down;
uniform sampler2D glyphs,duet,gilt,cels,ink;
out vec4 frag;
const float DEP=1.2,CELL=.565,ORX=.40,ORY=.62; // 每格 512px=2.8928u
const float GU=2.8928;
const vec3 cream=vec3(.968,.945,.89),brass=vec3(.93,.70,.36),cy=vec3(.31,.85,1.),coral=vec3(1.,.40,.34);

float glyph(int g,vec2 p){
 vec2 q=vec2(p.x+ORX,ORY+0.*p.y)/GU;q.y=(p.y+ORY)/GU;
 vec2 c=clamp(q,.008,.992);float o=length((q-c)*GU);
 vec2 cell=vec2(float(g%4),float(g/4));
 float d=textureLod(glyphs,vec2((cell.x+c.x)*.25,(cell.y+1.-c.y)/3.),0.).r;
 return o>.0001?max(d,.0)+o:d;}
vec3 local(int i,vec3 p,float ty){
 p.x-=A[i].x;p.y-=A[i].y+(float(i)==tid?ty:0.);p.z-=C[i].x;
 float s=B[i].w;p/=s;
 float a=A[i].w;if(a!=0.){vec2 h=vec2(C[i].y,C[i].z);p.xy=rot(-a)*(p.xy-h)+h;}
 float t=A[i].z;if(t!=0.){float z=p.z+DEP;float c=cos(t),sn=sin(t);p.yz=vec2(p.y*c-z*sn,p.y*sn+z*c-DEP);}
 return p;}
float ext(float d,float z){vec2 w=vec2(d,abs(z+DEP*.5)-DEP*.5)+.016;return min(max(w.x,w.y),0.)+length(max(w,0.))-.016;}
float body(int i,vec3 p,float ty,float side){
 vec3 q=local(i,p,ty);float s=B[i].w;
 vec3 b=abs(q-vec3(.95,.78,-DEP*.5))-vec3(1.10,.86,DEP*.5);float bx=length(max(b,0.));
 float d=9.;
 if(bx>.45)d=bx*.96;else d=ext(glyph(int(B[i].x),q.xy),q.z);
 // 往一个世界里沉多少，就在另一个世界里长多少：长出来的一截是杆
 if(float(i)==tid&&ty>0.&&A[i].z==0.){vec3 r=p-vec3(tcx,ty*.5,C[i].x-DEP*.5);vec3 e=abs(r)-vec3(stem,ty*.5+.05,DEP*.5-.02);d=min(d,length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.));}
 return d*s;}
float map(vec3 p,float ty,float side,out int id){
 float m=99.;id=-1;for(int i=0;i<9;i++){if(float(i)>=n)break;float d=body(i,p,ty,side);if(d<m){m=d;id=i;}}return m;}
float mapd(vec3 p,float ty,float side){int k;return map(p,ty,side,k);}
// 在一个世界里走：y 都折到正的一侧
bool trace(vec3 ro,vec3 rd,float t0,float t1,float ty,float side,out float t,out int id){
 t=t0;id=-1;
 vec3 lo=vec3(-8.6,0.,-4.6),hi=vec3(8.6,9.5,1.2);
 vec3 a=(lo-ro)/rd,b=(hi-ro)/rd,mn=min(a,b),mx=max(a,b);
 t=max(t,max(mn.x,max(mn.y,mn.z)));t1=min(t1,min(mx.x,min(mx.y,mx.z)));if(t>=t1)return false;
 for(int i=0;i<96;i++){float d=map(ro+rd*t,ty,side,id);if(d<.0016*(1.+t*.02))return true;t+=d*.96;if(t>t1)return false;}
 return false;}
float shade(vec3 p,vec3 l,float ty,float side){float s=.06,k=1.;for(int i=0;i<30;i++){vec3 q=p+l*s;if(q.y>5.||q.z>2.5)break;float d=mapd(q,ty,side);k=min(k,28.*d/s);if(k<.01)break;s+=clamp(d,.05,.5);if(s>9.)break;}return sat(k);}

struct Fig{float m,h,pen,glow;vec3 nn;};
vec2 uvOf(vec2 q,vec3 v,float who){return (q-v.xy)/(vec2(3.2,1.8)*v.z)+vec2(who<.5?.28:.72,.43);}
vec2 fl2(vec2 u){float a=.10;if(u.y>.9)u.y=1.-.1*exp((.9-u.y)/.1*.6);return clamp(u,.001,.999);}
// who=0 她，1 他。mir 之后他在左、她在右，额头相对
Fig fig(vec2 q,vec3 v,float who){
 Fig g;g.m=0.;g.h=0.;g.pen=0.;g.glow=0.;g.nn=vec3(0,0,1);vec2 d=q-v.xy;d.x=-d.x;vec2 u=uvOf(d+v.xy,v,who);
 if(u.y<0.||u.y>1.25||u.x<0.||u.x>1.||(who<.5?u.x>.5:u.x<.5))return g;
 vec4 c=textureLod(duet,fl2(u),0.);g.m=who<.5?c.z:c.w;g.h=who<.5?c.x:c.y;
 vec2 e=vec2(1.5,0.)/1000.;vec4 dx=textureLod(duet,fl2(u+e.xy),0.)-textureLod(duet,fl2(u-e.xy),0.),dy=textureLod(duet,fl2(u+e.yx),0.)-textureLod(duet,fl2(u-e.yx),0.);
 g.nn=normalize(vec3((who<.5?dx.x:dx.y)*14.,(who<.5?dy.x:dy.y)*14.,1.));
 vec2 a=textureLod(gilt,fl2(u),0.).rg,b=textureLod(gilt,fl2(u),3.2).rg;g.pen=who<.5?a.r:a.g;g.glow=who<.5?b.r:b.g;
 if(who<.5)g.m*=ss(.0,.09,u.x);else g.m*=ss(1.,.93,u.x);float ef=who<.5?ss(.0,.11,u.x):ss(1.,.91,u.x);g.pen*=ef;g.glow*=ef;float f=ss(1.24,1.0,u.y);g.m*=f;g.pen*=f;g.glow*=f;return g;}
// 平涂两调的人：亮面、暗面、金属线
vec3 paintFig(vec3 c,vec2 q,vec4 v,float who,vec3 hi,vec3 lo,vec3 pen){
 if(v.w<=0.)return c;Fig g=fig(q,v.xyz,who);
 float l=dot(g.nn,normalize(vec3(who<.5?-.5:.5,-.45,.62)));
 vec3 k=mix(lo,hi,ss(.52,.60,l));k=mix(k,hi*1.12,.5*ss(.80,.86,l));
 c=mix(c,k,g.m*v.w);c+=pen*(g.pen*1.05+g.glow*.28)*v.w;return c;}

/*press24*/
vec3 sky(vec3 ro,vec3 rd,float side,vec2 px){
 vec3 b=side>0.?skU:skL,b2=side>0.?skU2:skL2;vec4 fl4=side>0.?flU:flL;
 float dir=rd.z<0.?-1.:1.;
 if(abs(rd.z)<.02)return inkc;
 float t=((dir<0.?-7.5:6.3)-ro.z)/rd.z;if(t<0.)return inkc;
 vec3 p=ro+rd*t;p.y*=side;
 vec3 c=inkc;float x=p.x;
 // 四条幕布，像翻起来的舞台景片
 float w=8.2;float k=floor((x+16.4)/w),r=fract((x+16.4)/w);k=clamp(k,0.,3.);
 float h=k<.5?fl4.x:k<1.5?fl4.y:k<2.5?fl4.z:fl4.w;
 float up=ss(.03,-.03,p.y-h*13.);
 vec3 f=split>.5?(k<1.5?b*(1.+.25*k):b2*(1.+.25*(3.-k))):mix(b,b2,k/3.);f*=1.-.12*p.y/9.;
 float edge=ss(.05,.0,abs(p.y-h*13.))+ss(.05,.0,min(r,1.-r)*w)*.55;
 // Moiré silk, ruled with the same arcs as the observation dial in verse one.
 vec2 panel=vec2((r-.5)*w,p.y-2.);
 float len=length(panel),ang=atan(panel.y,panel.x);
 float velvet=.67+.18*cos(3.75*r+1.)+.095*sin(r*38.+.23*p.y)+.038*cos(r*132.+p.y*.25);
 float ribbon=ss(.021,.0,abs(fract(r+.5)-.47))+.5*ss(.0045,.0,abs(abs(r-.5)-.442));
 float dial=ss(.018,.0,abs(len-3.43))+.65*ss(.012,0.,abs(len-3.57));
 dial+=ss(.17,.02,abs(len-3.29))*ss(.13,.018,abs(sin(60.*ang)));
 float fold=ss(.024,0.,abs(fract((len+.11*cos(16.*ang))*1.5)-.5))*ss(4.,2.9,len);
 vec3 gauze=f*velvet+brass*(.13*ribbon+(.21*dial+.07*fold)*ss(1.9,3.,len));
 gauze+=mix(cy,coral,step(0.,-side))*.12*exp(-.045*dot(panel,panel));
 f=mix(f,gauze,spill*step(.09,luma(b)+luma(b2)));
 if(wallOn*side>.5&&dir*side<0.){vec4 w=texture(ink,vec2((p.x+16.4)/32.8,1.-p.y/13.));if(p.y<13.&&abs(p.x)<16.4)f=mix(f,w.rgb/max(w.a,.001)*.96,w.a);}
 c=mix(c,f,up);c+=brass*edge*up*.55*step(.02,h);
 vec2 q=vec2(p.x,-p.y);
 if(side>0.)c=paintFig(c,q,his*vec4(1,1,1,1),1.,mix(f,cream,.62),mix(f,vec3(.02,.12,.20),.62),vec3(.95,.86,.62));
 else c=paintFig(c,q,her,0.,mix(f,cream,.62),mix(f,vec3(.20,.01,.10),.62),vec3(1.,.86,.66));
 c=mix(press24(c,ro,rd),c,.96*ss(584.,433.,px.x)*ss(686.,754.,px.y));
 c*=mix(1.,.62,ss(3.4,0.,p.y));
 return c;}

vec3 metal(vec3 nn,vec3 rd,vec3 base){
 vec3 r=reflect(rd,nn);float t=r.y*4.7+r.x*2.2+.58;
 float s=mix(.35,1.16,ss(.17,.88,.5+.5*sin(t)));
 return base*s+vec3(1.,.93,.76)*pow(sat(dot(r,sun)),24.)*.8+
 vec3(.42,.33,.24)*pow(abs(sin(t*1.7)),16.)+vec3(.1,.15,.21)*ss(-.1,-.7,r.y);}
vec3 paint(vec3 p,vec3 rd,int i,float ty,float side,float t){
 vec2 e=vec2(.0022,-.0022);vec3 nn=normalize(e.xyy*mapd(p+e.xyy,ty,side)+e.yyx*mapd(p+e.yyx,ty,side)+e.yxy*mapd(p+e.yxy,ty,side)+e.xxx*mapd(p+e.xxx,ty,side));
 vec3 q=local(i,p,ty);float d=glyph(int(B[i].x),q.xy);
 bool face=q.z>-.02||q.z<-DEP+.02;
 float id=B[i].y;vec3 c;
 float sh=shade(p+nn*.02,sun,ty,side),df=sat(dot(nn,sun));
 vec3 L=vec3(.50)+.62*df*sh;
 vec3 fc=id<.5?cream:id<1.5?mix(cream,cy,B[i].z):id<2.5?mix(cream,coral,B[i].z):mix(cream,brass,B[i].z);
 if(face){c=id>2.5?mix(cream*L,metal(nn,rd,brass)*1.02,B[i].z):fc*mix(vec3(1.),L,.6);
  float bev=ss(-.052,-.040,d);vec3 m=metal(normalize(nn+vec3(.4,.5,0)),rd,brass*1.15);c=mix(c,m,bev*spill);
  float in1=ss(.010,.0,abs(d+.085));c=mix(c,c*.62,in1*.55*spill);}
 else{
  // 上一镜的红青错版，翻过来就是字的两侧墙面
  float lr=nn.x;vec3 red=vec3(.86,.18,.20),blu=vec3(.02,.42,.68),top=vec3(.80,.76,.70);
  if(id>2.5){red=mix(red,brass*.78,B[i].z);blu=mix(blu,brass*.42,B[i].z);top=mix(top,brass,B[i].z);}
  c=mix(mix(red,blu,ss(-.25,.25,lr)),top,ss(.45,.8,abs(nn.y)));c*=.62+.55*df*sh;
  float gr=ss(.03,.0,abs(fract((q.z+DEP)*2.5)-.5)*.4);c*=1.-.22*gr*spill;}
 // The incisions run in local type coordinates. Highlights travel with the viewpoint.
 vec2 v=q.xy-vec2(.74,.78);
 float view=dot(reflect(rd,nn),vec3(.65,.55,.2));
 float lean=.36*v.x+.85*v.y+.07*sin(7.*v.x)+.47*view;
 float flare=pow(abs(sin(lean*2.8+.5)),14.);
 float tooth=hash(floor((q.xy+q.z*vec2(.1,1.))*380.))-.5;
 float scour=noise(vec2((q.x+q.z)*7.,(q.y+.17*q.x+.12*q.z)*215.))-.5;
 float engraving=ss(.015,.002,abs(d+.094))+.65*ss(.009,0.,abs(d+.125));
 float fine=ss(.028,.001,abs(fract((.32*v.x+v.y+.034*sin(v.x*13.+v.y*7.))*12.)-.5));
 float etch=ss(.045,.0,abs(sin(20.*length(v)+.45*sin(15.*atan(v.y,v.x)))));
 float cut=ss(-.04,-.12,d);
 if(face){
   float hue=ss(.1,.9,B[i].z);
   vec3 glass=id<1.5?vec3(.006,.30,.48):id<2.5?vec3(.57,.032,.10):vec3(.69,.34,.085);
   vec3 core=mix(vec3(.95,.85,.69),glass,hue);
   vec3 tile=core*(.56+.44*L+.09*sin(10.*lean))*(.85+.14*ss(-.1,-.34,d));
   tile+=mix(vec3(.12,.064,.028),vec3(.30,.18,.105),hue)*flare;
   tile+=vec3(.18,.24,.29)*ss(.95,1.,cos(14.*lean+.6))*.45;
   tile+=vec3(.97,.75,.4)*(fine*.12+etch*.16)*cut;
   tile+=scour*.085+tooth*.043;
   tile=mix(tile,vec3(.24,.10,.05),.57*engraving);
   tile+=vec3(.65,.47,.25)*ss(.011,0.,abs(d+.080));
   tile=mix(tile,metal(nn,rd,brass)*(.88+.32*sin(d*132.+.5)),ss(-.067,-.049,d));
   tile+=vec3(.72,.59,.39)*(ss(.012,0.,abs(d+.022))+.55*ss(.008,.0,abs(d+.055)));
   float bevel=ss(-.032,.0,d);
   tile+=bevel*vec3(.54,.65,.74)*pow(sat(dot(reflect(rd,nn),normalize(vec3(.3,.6,.7)))),6.);
   c=mix(c,tile,spill*.83);
 }else{
   float band=abs(fract((q.z+DEP)*2.5)-.5);
   float trim=abs(abs(q.z+.6)-.485);
   vec3 enamel=c*vec3(.67,.74,.81)*(.8+.26*sin(lean*7.+q.z*5.));
   enamel+=vec3(.048,.089,.121)*ss(.63,.98,cos(q.z*19.+view*1.9))+.055*scour+.045*tooth;
   enamel+=brass*(.37*ss(.031,.0,band)+.09*ss(.10,.0,abs(sin(42.*(q.x+q.y)+4.*q.z))));
   enamel=mix(enamel,brass*(.89+.25*sin(lean*8.)),ss(.027,.01,trim));
   c=mix(c,enamel,.93*spill);
 }
 c+=vec3(.42,.32,.15)*exp(-echo.x*.21)*ss(.18,.0,abs(q.y-1.50))*step(2.6,id);
 c=intaglio24(c,q,p,rd,nn,float(i),cut,face);
 float ao=sat(.35+p.y*1.6);if(A[i].z<.5)c*=mix(1.,ao,.55*spill);
 return c;}

// 页面与井
vec3 well(vec3 p,vec3 rd,float ty,out float dpt){
 int ti=int(tid);float t=0.;dpt=0.;vec3 o=p;float plug=ty+DEP;   // 仰倒后 T 的正面高度
 for(int i=0;i<60;i++){vec3 x=o+rd*t;vec3 q=local(ti,vec3(x.x,DEP*.5,x.z),0.);float d=-glyph(int(B[ti].x),q.xy);if(d<.004||x.y<-14.)break;if(hole<.5&&x.y<plug){dpt=-x.y;vec3 m=metal(vec3(0,1,0),rd,brass);return m*mix(1.,.30,sat(dpt/3.));}t+=max(d*.9,.012)/max(.05,length(rd.xz));}
 vec3 x=o+rd*t;if(hole<.5&&x.y<plug)x.y=plug;dpt=-x.y;
 float rings=ss(.12,.0,abs(fract(dpt*.5)-.5));
 vec3 c=mix(vec3(.98,.80,.46),vec3(.52,.12,.16),sat(dpt/5.));c=mix(c,vec3(.07,.02,.09),sat(dpt/14.));c+=vec3(1.,.8,.5)*rings*.30;
 return c*mix(.35,1.15,hole*wellGlow);}
vec3 floorc(vec3 p,vec3 rd,float ty,float side,vec3 under,vec3 view){
 float sh=shade(vec3(p.x,.012,p.z),sun,ty,side);
 vec3 c=mix(under,glassT,.36);c*=mix(.42,1.,sh);
 // 玻璃上的细格，走近才看得见
 vec2 g=abs(fract(p.xz*.5)-.5)*2.;float gl=ss(.012,.0,min(g.x,g.y));c+=brass*gl*.068;
 vec2 delta=p.xz-vec2(pin,-.55);float d0=length(delta);
 float haze=ss(.03,.72,abs(rd.y));
 c*=mix(1.,.52+.25*haze+.11*exp(-d0*.4),spill*(1.-ss(.025,0.,abs(rd.y))));
 if(fogk>=10249.&&fogk<10305.)c=mix(c,under*1.13,.83);
 c+=mix(cy,coral,.5+.5*sin(.65*p.x))*haze*.041;
 float rings=0.;
 for(int h=0;h<3;h++){
    float life=echo[h],dist=abs(d0-.41-life*.185);
    rings+=exp(-life*.081)*(ss(.042,.0,dist)+.54*ss(.018,.0,abs(dist-.11))+.26*exp(-dist*5.));
 }
 c+=rings*mix(coral,cy,step(.0,down))*(.73*haze+.19);
 c+=brass*ss(.023,.0,abs(fract(d0/1.62)-.5))*haze*.085*spill;
 c=reflection24(c,delta,haze);
 if(page>0.){
  vec3 pc=mix(vec3(.075,.052,.13),vec3(.12,.07,.19),ss(-9.,4.,p.z));
  vec2 q=vec2(p.x,p.z);
  vec3 a=paintFig(pc,q,hisP,1.,vec3(.16,.62,.70),vec3(.05,.24,.36),vec3(1.,.86,.58)*.9);
  a=paintFig(a,q,herP,0.,vec3(.86,.27,.34),vec3(.42,.08,.20),vec3(1.,.86,.62)*.9);
  a*=mix(.45,1.,sh);
  // 每个字倒下以后都有一圈金属的槽
  for(int i=0;i<9;i++){if(float(i)>=n)break;if(A[i].z<1.)continue;vec3 w=local(i,vec3(p.x,DEP*.5,p.z),0.);if(abs(w.x-1.)>1.6||abs(w.y-.8)>1.6)continue;float d=glyph(int(B[i].x),w.xy);
   a=mix(a,a*.45,ss(.16,.0,d)*.7);a=mix(a,brass*1.05,ss(.030,.018,abs(d-.02)));
   if(float(i)==tid&&d<0.){float dp;a=well(p,rd,ty,dp);}}
  c=mix(c,a,page);}
 if(decoOn>0.){vec2 u=vec2((p.x-deco.x)/deco.z,1.-(deco.y-(side>0.?p.z:-(p.z+DEP)))/deco.w);
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 w=texture(ink,u);c=mix(c,w.rgb/max(w.a,.001)*mix(.55,1.,sh),w.a*decoOn);}}
 return c;}
vec3 scene(vec3 ro,vec3 rd,float ts,vec2 px){
 float side=ro.y>=0.?1.:-1.;
 vec3 o=vec3(ro.x,ro.y*side,ro.z),d=vec3(rd.x,rd.y*side,rd.z);
 float tf=d.y<0.?-o.y/d.y:1e5;float t;int id;
 float ty=-ts*side;  // ts>0：从上面的世界往下沉
 vec3 c;
 if(trace(o,d,.05,tf,ty,side,t,id)){c=paint(o+d*t,d,id,ty,side,t);}
 else if(tf<1e4){
  vec3 p=o+d*tf;vec3 under=vec3(0);
  float bd=((d.z<0.?-7.5:6.3)-o.z)/d.z;
  if(bd<tf&&page<.5){c=sky(ro,rd,side,px);}
  else{
   if(page<.98){vec3 q=vec3(p.x,0.,p.z),r=vec3(d.x,-d.y,d.z);float t2;int k;
    if(trace(q,r,.002,60.,-ty,-side,t2,k))under=paint(q+r*t2,r,k,-ty,-side,t2)*.82;
    else under=sky(vec3(p.x,0.,p.z),rd,-side,px);}
   c=floorc(p,d,ty,side,under,rd);
   c=mix(inkc,c,ss(9862.,9885.,fogk));}
 }else c=sky(ro,rd,side,px);
 // 剖面：地面侧过来，只剩一条金线
 float k=abs(d.y)*450.;if(abs(ro.y)<.3)c=mix(c,vec3(1.,.90,.66),ss(3.6,2.,abs(rd.y/ length(rd.xz))*foc[0].x*450.)*ss(.3,.02,abs(ro.y)));
 return c;}
void main(){
 vec3 s=vec3(0);const vec2 J[4]=vec2[4](vec2(-.125,-.375),vec2(.375,-.125),vec2(-.375,.125),vec2(.125,.375));
 for(int k=0;k<4;k++){vec2 uv=(gl_FragCoord.xy+J[k]-WH*.5)/450.-foc[k].yz;
  vec3 rd=normalize(uv.x*cR[k]+uv.y*cU[k]+foc[k].x*cF[k]);rd+=vec3(1e-5);
  s+=min(scene(eye[k],rd,foc[k].w,gl_FragCoord.xy),1.35);}
 s*=.25;vec2 v=gl_FragCoord.xy/WH-.5;s*=1.-.42*dot(v,v)*spill;
 s=mix(s,vec3(1.,.95,.84),flash);
 s+=(hash(gl_FragCoord.xy+fract(fogk*.37)*91.)-.5)*.016*spill;
 frag=vec4(clamp(s,0.,1.),1.);
}
