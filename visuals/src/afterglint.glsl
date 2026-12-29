// The flywheels are in a plane behind the type. Their teeth mesh at T.
// They disappear on the backwards dolly. No screen-space transform or holdout.
float clockLife(){return ss(10135.,10147.,fogk)*ss(10198.,10186.,fogk);}
float contact24(){return max(exp(-abs(fogk-10139.7)*.16),exp(-abs(fogk-10167.4)*.16));}
float wire24(float d,float w){return ss(w+.005,max(.0,w-.004),abs(d));}
float leads24(){return .012*(fogk-10139.)+.16*ss(10138.,10146.,fogk)+.17*ss(10165.,10173.,fogk);}
vec3 pinion24(vec3 c,vec2 q,float j,float alpha){
 float r=length(q);
 if(r>1.38||alpha<.001)return c;
 float turn=j*leads24()+(j<0.?0.:PI/48.);
 float a=atan(q.y,q.x+.00001)+turn;
 vec3 k=j<0.?vec3(.12,.72,1.):vec3(1.,.25,.17);
 vec3 plate=mix(vec3(.022,.034,.083),k,.10+.13*ss(.83,.2,r));
 float shine=.5+.5*sin(5.*a+.37*turn);
 vec3 gold=mix(vec3(.50,.20,.09),vec3(1.,.86,.48),.12+.88*shine);
 float tooth=ss(-.27,.27,cos(48.*a));
 float edge=1.+.056*tooth;
 float ridges=wire24(r-edge,.009)+wire24(r-.963,.012)+.75*wire24(r-.917,.004);
 float notch=ss(.93,1.,cos(144.*a))*ss(.897,.879,r)*ss(.793,.809,r);
 float index=ss(.955,.98,cos(48.*a))*ss(.928,.906,r)*ss(.756,.775,r);
 float spindle=ss(.995,1.,cos(12.*a))*ss(.86,.76,r)*ss(.13,.22,r);
 float inlay=wire24(r-.79,.006)+.32*wire24(r-.752,.004);
 float spin=sin(a*12.-turn);
 float lace=wire24(r-.57+.097*spin,.006)+wire24(r-.57-.097*spin,.006);
 lace+=.55*wire24(r-.685-.047*sin(12.*a),.006);
 float seat=wire24(r-.19,.011)+wire24(r-.148,.005);
 float pupil=ss(.12,.09,r);
 float pulse=contact24(),ac=clamp(pulse*.82+.34,0.,1.);
 vec3 core=plate+.085*k*(.5+.5*sin(r*122.+3.*spin));
 core+=gold*(.47*spindle+seat+inlay*.67+index*.90+notch*.61);
 core+=k*(.54*lace+seat*.27+1.18*pupil);
 c=mix(c,core,ss(edge+.007,edge-.007,r)*alpha*.92);
 float scratches=wire24(r-1.128,.004)+wire24(r-1.085,.005)+.47*wire24(r-1.27,.003)*ss(.83,.95,cos(96.*a));
 c+=alpha*(gold*(ridges+.53*scratches)+k*(.45*exp(-abs(r-.86)*6.)+.26*exp(-r*2.)));
 vec2 star=abs(rot(.47)*q);
 c+=alpha*(vec3(1.,.95,.76)*exp(-r*14.)+ac*(.44*k+.48*cream)*(exp(-star.x*85.-star.y*3.)+exp(-star.y*85.-star.x*3.)));
 return c;
}
vec3 press24(vec3 c,vec3 ro,vec3 rd){
 float m=clockLife();
 if(m<.001||rd.z<.012||ro.y>=0.)return c;
 // Put the same pair of 48-tooth clocks from the count-in in the open gap
 // above U and I. Left and right have opposite angular velocity.
 vec3 h=ro+rd*((.12-ro.z)/rd.z);
 vec2 v=vec2(h.x-tcx-.90,-h.y-2.23);
 float j=v.x<0.?-1.:1.;
 float r=1.225;
 vec2 q=vec2(v.x-j*r*1.028,v.y)/r;
 // The right half acquires colour on the second chord
 m*=j<0.?.91:mix(.39,.99,ss(10163.,10169.,fogk));
 vec3 k=j<0.?cy:coral;
 c+=k*.17*m*exp(-dot(q,q)*.58);
 c=pinion24(c,q,j,m);
 float bands=wire24(abs(v.y)-.08,.009)+wire24(v.y,.014);
 c+=m*bands*ss(2.9,1.32,abs(v.x))*(.42*brass+.18*cream);
 return c;
}
vec3 intaglio24(vec3 c,vec3 q,vec3 p,vec3 rd,vec3 nn,float i,float bevel,bool face){
 if(fogk<10089.||fogk>=10233.)return c;
 float x=p.x-tcx;
 vec3 k=x<0.?cy:coral;
 float roll=fogk-10139.;
 float eco=clockLife(),pressure=contact24();
 float limit=ss(7.4,1.25,abs(x));
 float zone=ss(10089.,10110.,fogk)*ss(10231.,10202.,fogk);
 float ink=limit*zone;
 float sweep=ss(10096.,10131.,fogk)*10.-5.;
 float returnSweep=5.-10.*ss(10162.,10208.,fogk);
 float gliss=exp(-abs(x-(roll<10.?sweep:returnSweep)-.37*(q.y-.8)+.20*q.z)*1.94);
 float moving=.72*gliss+.45*eco;
 float a=dot(reflect(rd,nn),vec3(.55,.87,.46));
 // A ruled rosette is cut in object space. Only the reflected light moves.
 vec2 u=vec2(face?q.x:(q.z+.6),q.y);
 float wave=.10*sin(5.*u.x+2.*u.y);
 float lathe=sin((u.y+.125*u.x+wave)*67.);
 float b=ss(.83,.998,lathe);
 float hatch=ss(.78,.99,sin((u.y-.15*u.x-wave)*62.));
 float len=length(vec2(u.x-(face?.72:0.),u.y-.76));
 float rosette=wire24(abs(len-.493)-.055*sin(12.*atan(u.y-.76,u.x-(face?.72:0.))),.008);
 float etch=(.46*b+.31*hatch+.73*rosette);
 float exposure=(face?bevel:ss(.54,.44,abs(q.z+.6)))*ink;
 float spec=.18+.82*ss(-.74,.63,cos(a*11.+x*.24));
 c+=exposure*(.42*brass+.46*k)*etch*(.15+.86*moving)*spec;
 c+=ink*(k*.36+.54*cream)*gliss*(.29+.49*spec);
 if(i==tid){
   // The face of T keeps its polished brass edge. On the reverse spine the
   // grooves now advance when the key physically moves.
   float facet=ss(.74,.91,abs(nn.x));
   vec2 s=vec2((q.z+.6)*1.78,q.y-.75);
   float z=ss(.565,.46,abs(q.z+.6));
   float life=eco*facet*z;
   if(life>.001){
     vec3 dye=vec3(.042,.065,.125)+brass*.043*lathe;
     // The inlay on the rising piston repeats the enamel pendant.
     vec2 t=vec2(s.x*1.38,q.y+.77);
     vec2 ab=abs(t);
     float loz=ab.x+ab.y;
     float stone=ss(.57,.51,loz);
     float star=ss(.76,.63,sqrt(ab.x)+sqrt(ab.y));
     dye+=brass*(.19*b+.56*wire24(abs(s.x)-.78,.018)+.22*wire24(abs(s.x)-.65,.023));
     dye+=stone*mix(coral,cy,step(.0,t.x))*(.4+.43*ss(.5,0.,ab.y));
     dye+=brass*(wire24(loz-.585,.028)+.64*wire24(loz-.69,.014));
     dye+=cream*.94*star+brass*.57*exp(-length(t)*5.)*(.65+pressure);
     dye+=brass*ss(.25,.0,abs(t.x))*.59*ss(-.5,1.1,q.y);
     c=mix(c,dye,.85*life);
     c+=life*vec3(1.,.87,.57)*exp(-3.*length(t))*.72*pressure;
   }
   c+=(brass+.29*cream)*ink*(.13+pressure*.44)*ss(.12,.0,abs(q.y-.02));
 }
 return c;
}
vec3 reflection24(vec3 c,vec2 d,float haze){
 if(fogk<10083.||fogk>=10230.)return c;
 float life=ss(10086.,10101.,fogk)*ss(10229.,10194.,fogk);
 float r=length(d),a=atan(d.y,d.x+.001),pulse=contact24();
 float radius=1.17+2.38*ss(10090.,10126.,fogk);
 float z=r-radius;
 float ruled=ss(.034,.002,abs(abs(z)-.16))+.41*ss(.02,.001,abs(z-.39));
 ruled+=.78*ss(.27,.16,abs(z))*ss(.20,.029,abs(sin(72.*a)));
 ruled+=.36*ss(.04,.001,abs(z+.69+.22*sin(12.*a-leads24()*2.)));
 c+=life*(.31+.55*haze)*(.51*brass+.36*(d.x<0.?cy:coral))*ruled;
 c+=life*exp(-.25*r)*pulse*vec3(.57,.29,.11);
 return c;
}
