// 食指的剪影：两块平色，一圈金属线。g0 法线深度，g1 遮罩，g2 位置
uniform sampler2D g0,g1,g2;uniform vec3 hi,lo,pen;uniform float ringy;
out vec4 frag;
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(g0,p,0),b=texelFetch(g1,p,0),c=texelFetch(g2,p,0);
 float m=0.,edge=0.,cre=0.;
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 q=clamp(p+ivec2(x,y),ivec2(0),ivec2(1023));float k=step(0.,texelFetch(g1,q,0).z);m+=k;
  if(b.z>=0.&&k>.5){vec4 v=texelFetch(g0,q,0);cre=max(cre,ss(.05,.12,abs(v.w-a.w)));cre=max(cre,ss(.35,.8,1.-dot(v.xyz,a.xyz))*.7);}}
 m/=25.;edge=m*(1.-m)*4.;
 if(m<=0.){frag=vec4(0);return;}
 float l=dot(a.xyz,normalize(vec3(-.45,.35,.8)));
 vec3 col=mix(lo,hi,ss(.42,.50,l))*(.72+.28*b.x);col=mix(col,hi*1.12,.6*ss(.90,.94,l));
 if(b.w>.4)col=mix(col,vec3(1.,.93,.80),.35*ss(.4,.8,b.w));
 // 戒指：她三道细的，他一道
 float r=ss(.030,.022,abs(c.y-ringy));col=mix(col,vec3(1.,.82,.48)*(.6+.6*ss(.3,.9,l)),r*step(0.,b.z)*step(-90.,ringy));
 col=mix(col,pen,max(sat(edge*1.6),cre*.85));
 frag=vec4(col*sat(m*2.),sat(m*2.));
}
