uniform float f,look,hit,beat,u0,u1,u2,u3;uniform vec2 cut;
uniform vec2 pv,tipA,tipB;
uniform vec3 eye,cR,cU,cF;
uniform float fl;
uniform sampler2D g0,g1,g2,back,soft,duet,railT,railS,base,mask,gilt;
const float PI=3.14159265,TAU=6.2831853;
const vec2 WH=vec2(1600,900);
float sat(float x){return clamp(x,0.,1.);}
float ss(float a,float b,float t){return smoothstep(0.,1.,(t-a)/(b-a));}
float hash(vec2 x){vec3 p=fract(vec3(x.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec2 hash2(vec2 x){return vec2(hash(x),hash(x+71.7));}
float noise(vec2 p){vec2 b=floor(p),v=fract(p);v=v*v*(3.-2.*v);return mix(mix(hash(b),hash(b+vec2(1,0)),v.x),mix(hash(b+vec2(0,1)),hash(b+1.),v.x),v.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float fb(vec2 p){float x=0.,a=.5;for(int i=0;i<5;i++){x+=a*noise(p);p=rot(.92)*p*2.016+vec2(9,17);a*=.52;}return x;}
float luma(vec3 c){return dot(c,vec3(.3,.59,.11));}
