export const vertexShader=`
attribute vec2 plan;
attribute vec3 tint;
attribute float kind;
varying vec3 pos, norm, clr;
varying vec2 surf,baseUV;
varying float type;
void main(){
 pos=position;norm=normal;clr=tint;type=kind;surf=plan;baseUV=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
export const fragmentShader=`
uniform sampler2D tile,scenery,mirrorTex,sunDepth,floorAO;
uniform float clockMode,reflection;
uniform vec2 resolution;
varying vec3 pos,norm,clr;
varying vec2 surf,baseUV;
varying float type;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){vec3 f=fract(p.xyx*.1031);f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);}
float band(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
float gap(float x,float period){return abs(mod(x+period*.5,period)-period*.5);}
float halo(vec2 d){return 1./(1.+dot(d,d));}
void main(){
 vec3 p=pos;vec3 n=normalize(norm);vec3 eye=normalize(cameraPosition-p);
 float d=length(p-cameraPosition);
 float warm=float(clockMode==1.);
 float dark=float(clockMode==2.);
 vec3 day=mix(vec3(1.,1.,1.),vec3(1.08,.84,.63),warm);
 day=mix(day,vec3(.21,.32,.51),dark);
 // The two faces of a lens pick up the sky, tree line and lit paving.
 // Ribbons use a continuous normal around their elliptical section.
 if(type>43.5){
   vec3 N=dot(n,eye)<0.?-n:n;
   vec3 r=reflect(-eye,N);
   float mu=sat(dot(eye,N)),f=pow(1.-mu,3.);
   vec2 tc=vec2(.5+.31831*atan(r.x,r.z),.325+.67*r.y);
   vec3 sky=texture2D(scenery,vec2(tc.x,clamp(tc.y,.03,.98))).rgb;
   sky=mix(vec3(.12,.19,.24),sky,smoothstep(-.21,.09,r.y));
   sky=mix(sky,vec3(.33,.59,.85),smoothstep(.38,.99,r.y));
   float glint=pow(sat(dot(r,normalize(vec3(.79,1.,.62)))),145.);
   float strip=.074*halo(vec2(17.*(r.y+.22),0.))+.22*halo(vec2(38.*(r.y-.26),0.));
   vec3 silver=mix(day,vec3(.57,.88,1.),.48);
   vec3 ice=vec3(.39,.78,.87);
   vec3 env=sky*day+silver*(strip+glint);
   float alpha=.1;
   vec3 c=ice;
   if(type<44.5||type>47.5&&type<48.5){
     bool smoke=type>47.5;
     vec3 inner=smoke?vec3(.044,.113,.175):vec3(.055,.285,.355);
     float lip=pow(abs(sin(6.283185*baseUV.y)),2.);
     float bevel=pow(sat(1.-abs(mu-.49)),19.);
     float spark=pow(sat(1.-abs(mu-.86)),36.);
     c=mix(inner*(day+.11),env,.46+.33*mu);
     c+=ice*(.145+.23*f+.11*lip)+silver*(.35*bevel+.18*spark+glint);
     c=mix(c,inner,.65*smoothstep(.68,.93,f));
     c+=vec3(.63,.91,1.)*(.22+bevel*.4+f*.35)*dark;
     alpha=(smoke?.56:.35)+.47*f+.24*bevel+.3*glint;
   }else if(type<45.5){
     alpha=.066+.48*f+.33*glint;
     c=env*.82+ice*.18+dark*ice*.32;
   }else if(type<46.5){
     float grate=1.-smoothstep(.004,.018,min(gap(p.x,1.5),gap(p.z,1.5)));
     c=env*.56+ice*(.36+.22*dark)+.13*grate;
     alpha=.32+.44*f+.10*grate;
   }else if(type<47.5){
     alpha=.108+.35*f+glint*.15;
     c=env*.78+ice*.32;
   }else{
     c=ice*(.54+dark*.38)+env*.62;
     alpha=.56+.37*f;
   }
   gl_FragColor=vec4(c,sat(alpha));
   return;
 }
 if(type>41.5){
   vec3 r=reflect(-eye,n);
   vec2 st=vec2(.5+atan(r.x,r.z)/3.14159265,.325+r.y*.67);
   vec3 scene=texture2D(scenery,vec2(1.-abs(mod(st.x,2.)-1.),clamp(st.y,.04,.97))).rgb;
   float grazing=pow(1.-sat(abs(dot(n,eye))),3.);
   float film=.055*halo(vec2((r.y-.2)*12.,0.))+.14*grazing;
   vec3 light=mix(scene,vec3(.45,.84,.99),.53)*day+vec3(.03,.08,.085);
   gl_FragColor=vec4(light,(type>42.5?.33:.145)+film+.19*grazing);
   return;
 }
 if(type>15.5&&type<16.5){
   float edge=pow(1.-abs(dot(n,eye)),3.);
   vec3 sheen=mix(vec3(.21,.32,.42),day*vec3(.73,.82,.91),smoothstep(-.35,.1,-eye.y));
   gl_FragColor=vec4(sheen,.115+.43*edge);return;
 }
 if(type>8.5&&type<9.5){
   vec3 sky=texture2D(tile,baseUV).rgb;
   sky=mix(sky,vec3(.50,.65,.8),smoothstep(.69,1.04,baseUV.y));
   gl_FragColor=vec4(sky*day*(1.04+.14*warm)+vec3(.025,.035,.04),1.);return;
 }
 vec2 uv=baseUV;
 vec3 tex=texture2D(tile,uv).rgb;
 float lum=dot(tex,vec3(.28,.58,.14));
 float grain=hash(floor(p.xz*178.+vec2(p.y*53.,p.y*174.)))-.5;
 float noise=hash(gl_FragCoord.xy)-.5;
 vec3 color=tex*clr;
 bool floorMat=type>.5&&type<1.5;
 bool glass=type>2.5&&type<3.5;
 bool glow=type>3.5&&type<4.5;
 float grit=texture2D(tile,uv*.37+vec2(.211,.517)).g;
 if(type<10.5&&!floorMat&&!glow&&!glass){
  color*=.93+.15*grit;
  if(type<.5)color=mix(color,vec3(lum*.97),.15);
 }
 if(type>4.5&&type<5.5){
   float stripe=step(.5,fract((p.y+p.x*.85+p.z*.85)*3.2));
   color=mix(vec3(.084,.075,.06),vec3(.95,.66,.085),stripe)*(.57+tex.r*.9);
 }
 if(type>5.5&&type<6.5){
   color*=.8+.2*smoothstep(.0,.025,gap(p.y,.09));
 }
 vec3 direct=normalize(vec3(.79,1.,.62));
 vec2 sunUV=(p.xz-vec2(.79,.62)*p.y+120.)/240.;
 float shadow=0.;
 bool concrete=type>7.5&&type<8.5;
 vec2 subPixel=fract(sunUV*2048.)-.5;
 if(p.x<150.){
   for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
     float h=texture2D(sunDepth,sunUV+vec2(float(j),float(k))/2048.).r*31.875;
     if(concrete){
       vec2 w=max(vec2(0.),1.5-abs(vec2(float(j),float(k))-subPixel));
       vec2 centre=max(vec2(0.),w-1.);
       w=.5*w*w-1.5*centre*centre;
       shadow+=w.x*w.y*smoothstep(.15,.47,h-p.y);
     }else shadow+=step(p.y+.26,h)/9.;
   }
 }
 // Lofted vehicle panels have two visible faces. Light the one that's seen.
 if(type>16.5&&dot(n,eye)<0.)n=-n;
 float diffuse=max(0.,dot(n,direct))*(1.-shadow);
 vec3 light=day*(vec3(.73,.79,.9)+vec3(.76,.65,.47)*diffuse);
 light+=dark*vec3(.33,.3,.27);
 float ao=floorMat?1.:.54+.46*smoothstep(.0,.58,p.y);
 if(concrete){
   // The slab sits just above paving level. Keep horizontal concrete bright.
   ao=mix(.65+.35*smoothstep(0.,.56,p.y),1.,smoothstep(.22,.84,n.y));
 }
 float mist=.004;
 bool inside=type>6.5&&type<7.5;
 bool tunnel=p.z< -2.001&&p.z> -11.999&&p.y<7.&&p.x<150.;
 if(tunnel){
   float lit=halo(vec2(gap(p.z+4.5,5.)*.81,(p.y-3.46)*.67));
   float edge=pow(abs((p.z+7.)*.2),2.);
   light=vec3(.33,.39,.45)+day*.50*edge+vec3(1.,.74,.41)*lit*.94;
   if(floorMat)ao*=.42+.58*smoothstep(0.,.73,4.5-gap(p.x,14.));
 }else if(inside){
   float pool=halo(vec2(gap(p.z+p.x,6.)*.42,(p.y-2.9)*.26));
   light=light*.87+vec3(.33,.29,.21)*pool+vec3(.069,.06,.052);
 }else if(p.x>150.&&p.z<-.04&&abs(p.x-260.)<12.){
   light=.71*day+.27;
 }
 if(floorMat){
   float joint=min(gap(p.x,3.75),gap(p.z,3.1));
   color*=.93+.33*(grit-.45);
   color=mix(color,vec3(.06,.056,.047),.68*(1.-smoothstep(.003,.015,joint)));
   if(p.x<150.){
     vec2 ring=abs(p.xz);
     float kerb=abs(max(ring.x,ring.y)-70.);
     float along=ring.x>ring.y?p.z:p.x;
     if(p.x< -54.&&p.z< -16.5&&p.z> -67.){
       kerb=abs(p.x+70.-8.*(1.-smoothstep(12.,24.,p.z+40.5)));along=p.z;
     }
     if(p.x< -59.&&p.z<= -67.){kerb=abs(max(-p.x-62.,-p.z-70.));along=p.x;}
     if(p.x< -45.&&p.z>12.){
       float turn=-p.x-70.+12.15*smoothstep(12.,35.,p.z);
       kerb=abs(max(turn,p.z-70.));along=turn>p.z-70.?p.z:p.x;
     }
     if(p.x>0.&&p.z>0.){
       if(p.x>47.9&&p.z>49.9){
         vec2 bend=p.xz-vec2(47.9,49.9);
         kerb=abs(length(bend)-12.7);along=atan(bend.y,bend.x)*12.7;
       }else if(p.z>p.x){
         kerb=abs(p.z-70.+7.4*smoothstep(1.,21.,p.x));along=p.x;
       }else{
         kerb=abs(p.x-70.+9.4*smoothstep(0.,24.,p.z));along=p.z;
       }
     }
     float rough=grit*.39+lum*.61;
     float road=1.-smoothstep(3.3,3.42,kerb+grain*.09);
     color*=1.-road*(.26+.21*(.54-rough));
     float lane=(1.-smoothstep(.047,.095,kerb))*step(gap(along,5.),1.19)*step(abs(along),66.);
     float line=1.-smoothstep(.034,.077,abs(kerb-3.04));
     color=mix(color,vec3(.92,.83,.64),max(lane,line)*smoothstep(.19,.55,rough+grain*.23)*.83);
     ao*=.5+.5*smoothstep(.01,.83,100.-max(abs(p.x),abs(p.z)));
     if(p.z< -23.&&p.z> -59.&&abs(p.x)<52.)ao*=.42+.58*smoothstep(1.2,2.08,gap(p.z+26.,10.));
   }
 }
 if(abs(p.x)<104.&&p.y<.15&&abs(p.z)<104.)ao*=.22+.78*texture2D(floorAO,(p.xz+104.)/208.).r;
 if(type<.5)ao*=.65+.35*smoothstep(.02,.4+grit*.46,p.y+grain*.17);
 if(type>10.5&&type<16.5){
   ao=1.;
   if(type<11.5){
     float y=surf.y,u=surf.x-.32,len=((abs(n.z)>.5)!=(p.x>70.&&p.z< -81.))?15.36:21.36;
     float nearest=min(u,len-u);
     float spacing=gap(u-len*.5,2.6);
     float pool=halo(vec2(spacing*1.08,(y-2.35)*.78));
     float v=.875+.143*pool-.125*halo(vec2(nearest*2.,0.))
       -.114*halo(vec2((3.87-y)*5.,0.))-.117*halo(vec2(y*4.4,0.));
     light=vec3(v+.012*pool,v+.004,v+.011-.017*pool);
   }else if(type<12.5){
     float spot=(1.-texture2D(tile,uv).a)*1.875*(1.-dark);
     light=vec3(1.-.06*dark)+mix(vec3(.177,.15,.125),vec3(.28,.14,.05),warm)*spot;
   }else if(type<13.5){
     float q=min(7.68-abs(surf.x),10.68-abs(surf.y-11.));
     light=vec3(.856-.13*halo(vec2(2.3*q,0.))+.06*diffuse);
   }else if(type<14.5){
     light=vec3(.96+.024*diffuse);
   }else light=vec3(1.);
 }
 if(type>23.5&&type<27.5){
    ao=1.;
    float lumens=1.;
    if(type<24.5){
      float pool=cos(surf.x*1.64)*.5+.5;
      lumens=.875+.074*abs(n.z)+.058*pool*smoothstep(.4,2.8,surf.y)
            -.175*exp(-surf.y*3.1)-.095*smoothstep(.83,1.,baseUV.y);
    }else if(type<25.5){
      float edge=min(abs(abs(surf.x)-30.4),min(abs(surf.y-.44),abs(surf.y-17.28)));
      if(abs(surf.x)<5.85&&surf.y>14.96)edge=min(5.85-abs(surf.x),abs(surf.y-28.77));
      if(abs(surf.x)>9.4&&abs(abs(surf.x)-19.4)>1.4)edge=min(edge,abs(surf.y-8.86));
      lumens=.94+.048*cos(surf.x*1.22)-.21*exp(-edge*2.1)+.065*pow(1.-abs(n.y*eye.y),4.);
    }else if(type<26.5)lumens=.92;
    light=vec3(lumens);
 }
 if(type>27.5&&type<28.5)light*=vec3(1.13,1.085,.984);
 if(type>28.5&&type<29.5){
   // The same triangular panels are the lantern seen from beneath.
   float lift=smoothstep(-.72,.94,n.y);
   float rim=pow(1.-sat(dot(n,eye)),3.);
   float sheen=pow(max(0.,dot(n,normalize(eye+direct))),14.);
   light=(vec3(.52,.61,.73)+lift*.33+vec3(.86,.69,.5)*diffuse)*day
     +dark*vec3(.56,.27,.105)*(.64+lift)+vec3(.41,.36,.28)*sheen+vec3(.24,.285,.34)*rim;
   if(p.z< -61.25){
     light+=vec3(.19,.226,.245)*(1.+dark*1.6)+vec3(.26,.39,.485)*sheen;
     if(length(cameraPosition.xz-vec2(-80.,-82.))<11.38&&cameraPosition.y<23.2)light=vec3(.94,1.39,1.69)*(.93+.41*abs(n.y));
   }else if(length(cameraPosition.xz-vec2(-80.,-40.5))<11.38&&cameraPosition.y<23.2){
     light=vec3(1.95,1.25,.66)*(.93+.41*abs(n.y));
   }
 }
 if(type>29.5&&type<34.5){
   ao=1.;
   float m=length(p.xz-vec2(-80.,p.z< -61.25?-82.:-40.5));
   float l=1.;
   if(type<30.5){
     float pool=halo(vec2(gap(surf.x,3.56571)*.94,(surf.y-2.48)*.64));
     l=.81+.227*pool-.21*exp(-surf.y*5.)-.13*smoothstep(3.16,3.52,surf.y);
   }else if(type<31.5){
     l=.928+.086*pow(1.-abs(eye.y),3.)-.236*exp(-3.7*abs(m-6.64))-.235*exp(-3.*abs(m-11.35));
   }else if(type<32.5)l=.91-.21*exp(-4.*p.y);
   else if(type>33.5)l=.68+.28*halo(vec2((m-10.63)*1.6,0.))+.26*exp(-abs(m-6.86)*2.);
   else l=.849+.093*n.z+.072*n.x+.096*smoothstep(.1,.94,uv.y)-.15*exp(-uv.y*6.);
   light=(p.z< -61.25?vec3(.972,1.013,1.04):vec3(1.028,1.,.963))*l;
 }
 if(type>34.5){
   ao=1.;
   vec2 q=p.xz+vec2(39.,86.4);
   float l=1.;
   if(type<35.5){
     float offset=abs(n.x)>.5?gap(q.y-1.25,2.5):gap(q.x-1.2,2.4);
     l=.846+.128*halo(vec2(offset*1.1,(surf.y-2.35)*.66))-.185*exp(-surf.y*4.)-.088*smoothstep(3.3,4.,surf.y);
   }else if(type<36.5){
     float edge=min(12.4-abs(q.x),8.35-abs(q.y));
     edge=max(.0,min(edge,max(abs(q.x)-4.1,abs(q.y)-2.18)));
     l=.914+.051*pow(1.-abs(eye.y),3.)-.204*exp(-edge*2.45)+.021*cos(q.x*1.44);
   }else if(type<37.5)l=.955-.125*abs(n.y);
   else if(type<38.5)l=.985;
   else if(type<39.5)l=.89+.2*smoothstep(.1,3.,p.y);
   else if(type<40.5)l=.804+.116*n.x+.116*n.z+.134*n.y;
   else l=1.04;
   light=vec3(l);
   if(type>38.5&&type<40.5)light*=day*.79+vec3(.21);
 }
 color*=light*ao;
 // Vehicle finishes reflect the same tree line and sky as the yard. Pasted
 // paper and paint are matte, so neither turns into chrome over a window.
 if((type>16.5&&type<23.5)||(type>38.5&&type<39.5)){
   vec3 N=n;
   float silhouette=sat(dot(N,eye));
   float sheen=smoothstep(-.25,.64,N.y);
   float sideLight=.89+.126*sheen+.085*N.x+.049*N.z;
   if(type>20.5&&type<21.5){
     float dirt=.83+.12*smoothstep(.03,2.35,p.y)+.05*smoothstep(15.,21.,p.y);
     sideLight*=dirt*(.94+.086*smoothstep(.15,.94,silhouette));
   }
   if(type<17.5)sideLight*=.79+.22*smoothstep(.12,1.2,p.y)+.11*sheen;
   color*=sideLight;
   vec3 ray=reflect(-eye,N);
   float rim=pow(1.-sat(dot(N,eye)),3.);
   float spec=pow(max(0.,dot(ray,direct)),95.)*(1.-shadow);
   vec2 tc=vec2(.5+.31831*atan(ray.x,ray.z),.325+.67*ray.y);
   vec3 env=texture2D(scenery,tc).rgb;
   env=mix(vec3(.235,.215,.188),env,smoothstep(-.26,-.02,ray.y));
   env=mix(env,vec3(.64,.745,.88),smoothstep(.27,.64,ray.y))*day;
   float gloss=type<17.5?.14+.34*rim:type<18.5?.41+.37*rim:type<19.5?.79:type<20.5?.033:type<21.5?.029+.08*rim:type<22.5?.079:.039;
   if(type>38.5){gloss=.39+.37*rim;env*=vec3(.65,.81,.92);}

   if(type<17.5){
     env+=vec3(.49,.49,.47)*halo(vec2((ray.y-.175)*16.,0.));
     env*=.56+.48*smoothstep(.15,1.01,p.y);
   }
   if(type>17.5&&type<18.5)env*=vec3(.68,.8,.94);
   if(type>19.5&&type<21.5)spec*=.035;
   if(type>18.5&&type<19.5)env+=.24*vec3(.92,.94,.99)*smoothstep(-.23,-.13,ray.y);
   color=mix(color,env,gloss)+day*spec*.86;
   if(type>21.5&&type<22.5)color+=dark*tex*clr*.45;
 }
 if(glass){
  color=vec3(1.04,1.08,1.06)*day*(.76+.35*tex.r)*clr+vec3(.08,.085,.09);
  if(dark>.1)color*=.59;
 }
 if(glow)color=clr*(.83+tex.r*.4);
 if(floorMat&&reflection>.5){
    vec2 st=gl_FragCoord.xy/resolution;
    st.y=1.-st.y;
    st.y+=(grit-.45)*.045+(lum-.36)*.08+grain*.018;
    st.x+=grain*.003+(lum-.34)*.012;
    vec3 gloss=texture2D(mirrorTex,st).rgb;
    float wet=(.075+.215*pow(1.-sat(eye.y),2.))*(.30+smoothstep(.24,.58,grit)*.77);
    color=mix(color,gloss*.88,wet*ao);
 }
 float haze=1.-exp(-(.0029+mist*.021)*max(0.,d-3.));
 color=mix(color,day*vec3(.81,.84,.86),min(haze,.86));
 color=(color-.42)*1.06+.412;
 vec2 v=gl_FragCoord.xy/resolution-.5;
 color*=1.-.42*dot(v,v);
 gl_FragColor=vec4(color+noise*.014,1.);
}`
