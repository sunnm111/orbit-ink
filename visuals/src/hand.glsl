// 几何通道：两只手加一面墙。输出法线、遮蔽、阴影、身份、位置，材质全部留到后面。
uniform vec4 pa[60],pb[60];uniform float pg[60];
uniform float n1,n2,wall,kw,lite;
uniform vec4 na[10],nn[10],nd[10];uniform float nk;
uniform vec3 lo1,hi1,lo2,hi2,sun;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){
 vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;
 vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
 if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;
 if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;
 return (sqrt(x2*a2*il2)+y*rr)*il2-r1;
}
float boxd(vec3 p,vec3 lo,vec3 hi){vec3 q=max(max(lo-p,p-hi),0.);return length(q);}
float handd(vec3 p,int a,int b,vec3 lo,vec3 hi){
 float e=boxd(p,lo,hi);if(e>.45)return e;
 float palm=9.,fing=9.,all=9.,g=0.;
 for(int i=a;i<b;i++){
  float d=cone(p,pa[i].xyz,pb[i].xyz,pa[i].w,pb[i].w);
  if(pg[i]<.5)palm=smin(palm,d,.13);
  else{ if(pg[i]!=g){all=min(all,fing);fing=9.;g=pg[i];} fing=smin(fing,d,.055); }
 }
 all=min(all,fing);
 return smin(palm,all,.075);
}
vec2 parts(vec3 p){return vec2(n1>.5?handd(p,0,int(n1),lo1,hi1):9.,n2>.5?handd(p,int(n1),int(n1+n2),lo2,hi2):9.);}
float map(vec3 p){
 vec2 h=parts(p);
 if(wall>1.5){float s=abs(p.z)-.012;return min(s,min(h.x,h.y));}
 if(wall>.5)return min(smin(p.z,h.x,kw),h.y);
 return min(h.x,h.y);
}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
void main(){
 vec2 uv=(gl_FragCoord.xy+cut-WH*.5)/450.;
 vec3 rd=normalize(uv.x*cR+uv.y*cU+fl*cF),ro=eye;
 float t=max(0.,min(length(ro)-3.6,30.)),d=0.;bool ok=false;
 if(n2==0.&&wall==0.){
  vec3 a=(lo1-.08-ro)/rd,b=(hi1+.08-ro)/rd,h=max(a,b),l=min(a,b);
  t=max(t,max(max(l.x,l.y),l.z));
  if(t>min(h.z,min(h.x,h.y))){o0=vec4(0);o1=vec4(1,1,-1,0);o2=vec4(0);return;}
 }
 for(int i=0;i<110;i++){d=map(ro+rd*t);if(d<.0009){ok=true;break;}t+=d*.94;if(t>24.)break;}
 if(!ok&&d<.006)ok=true;
 if(!ok){o0=vec4(0);o1=vec4(1,1,-1,0);o2=vec4(ro+rd*20.,0);return;}
 vec3 p=ro+rd*t,n=nor(p,.0016);
 float ao=0.,w=1.;for(int i=1;i<=5;i++){float h=.035*float(i*i)*.55;ao+=w*(h-map(p+n*h));w*=.62;}
 float sh=1.,s=.03;
 for(int i=0;i<34;i++){float h=map(p+n*.012+sun*s);sh=min(sh,9.*h/s);s+=clamp(h,.018,.20);if(sh<.004||s>3.2)break;}
 vec2 h=parts(p);float id=(h.x<h.y||(wall>.5&&wall<1.5&&h.y>.01))?1.:2.;float zone=0.;
 if(wall>1.5&&abs(abs(p.z)-.012)<.002&&min(h.x,h.y)>.004)id=0.;
 else if(wall>.5&&wall<1.5&&id<1.5){zone=sat(p.z/.16);id=0.;}
 // 指甲：法线压平一点，边上一道浅沟
 if(id>.5){for(int i=0;i<10;i++){if(float(i)>=nk)break;vec3 q=p-na[i].xyz;float r=na[i].w;if(dot(q,q)>r*r*6.)continue;
  float u=dot(q,nd[i].xyz)/r,v=dot(q,cross(nd[i].xyz,nn[i].xyz))/r;float f0=dot(n,nn[i].xyz);if(f0<.12)continue;
  float e=pow(abs(u)*.86,3.2)+pow(abs(v)*1.18,3.2);float m=smoothstep(1.,.84,e);zone=max(zone,m);
  n=normalize(mix(n,nn[i].xyz,m*.30)+(nd[i].xyz*u*-.35)*smoothstep(.45,.84,e)*smoothstep(1.15,.9,e));}}
 o0=vec4(n,t);o1=vec4(sat(1.-1.9*ao),sat(sh),id,zone);o2=vec4(p,h.x);
}
