import {pi,tau,sin,cos,both,steel,black,chrome,glass,tyre,colour} from './bodywork.js'
// Cross sections [station, centre height, lateral radius, vertical radius].
function fuselage({q,side},sections,C,n=16,type=21){
 const pt=([x,h,w,r],i)=>[x,h+sin(tau*i/n)*r,cos(tau*i/n)*w]
 for(let i=1;i<sections.length;i++){
   const a=sections[i-1],b=sections[i]
   for(let j=0;j<n;j++){
     const theta=tau*(j+.5)/n
     const k=sin(theta)>.892?'H':sin(theta)<-.884?'D':side(cos(theta))
     const col=typeof C==='function'?C((a[0]+b[0])/2,theta):C
     q(pt(a,j),pt(b,j),pt(b,j+1),pt(a,j+1),col,k,type,type===21?'armour':'enamel')
   }
 }
}
export function aircraft(b){
 const {q,tube,path,box,orb,wheel,disc,label,ground,side,e}=b
 if(e.id==='plane'){
   const olive=0x485244,sand=0x96826c,blue=0x8c999b
   const sections=[[-4.633,.88,.034,.09],[-4.079,.91,.18,.428],[-3.412,.988,.244,.478],[-2.26,1.143,.383,.563],[-1.5,1.244,.458,.623],[-.66,1.39,.492,.631],[.21,1.545,.517,.694],[1.138,1.737,.522,.695],[1.83,1.86,.531,.654],[2.41,1.969,.532,.648],[2.78,2.033,.48,.587],[3.122,2.125,.412,.484],[3.584,2.222,.371,.378],[3.741,2.231,.322,.336]]
   fuselage(b,sections,(x,t)=>sin(t)<-.64?blue:sin(1.86*x+sin(t)*2.31)>.39?sand:olive,20,23)
   // Elliptical planform with dihedral, tapered chord and cambered skin.
   for(const s of both){
     const K=s>0?'WingR':'WingL'
     const wing=(f,t,bottom=false,off=0)=>{
       const z=5.615*f,chord=1.381*Math.sqrt(Math.max(.0001,1-f*f))
       const x=1.038-.178*f+t*chord
       const y=1.101+.181*(x-1)+.097*z+(bottom?-.064:.148)*Math.sqrt(1-t*t)*(1-f*.67)+off
       return [x,y,s*z]
     }
     for(let i=0;i<23;i++)for(let j=0;j<9;j++){
       const a=sin(i*pi/46),c=sin((i+1)*pi/46),t=j*2/9-1,u=(j+1)*2/9-1
       for(const down of [false,true]){
         const verts=[wing(a,t,down),wing(a,u,down),wing(c,u,down),wing(c,t,down)]
         if((s>0)!==down)verts.reverse()
         q(...verts,down?blue:sin(13*a+t*1.639+s*1.11)>.08?sand:olive,down?K+'Under':K,23)
       }
     }
     // Follow the lean of the upper skin with inset roundels.
     const z=4.017*s,x=.96
     const v=wing(Math.abs(z)/5.615,0)[1]
     const p=(a,t)=>[x+a,v+.032+.181*a+.097*t,z+s*t]
     for(let i=0;i<42;i++)for(let [r,c] of [[.584,0x14294b],[.211,0xae2720]]){
       const f=j=>p(cos(j*tau/42)*r,sin(j*tau/42)*r)
       const a=f(i),d=f(i+1),o=p(0,0)
       if(r<.3)for(const t of [o,a,d])t[1]+=.006
       q(o,a,d,d,c,K,23)
     }
     for(const j of [.337,.67,.849])path([wing(j,-.86,false,.004),wing(j,0,false,.004),wing(j,.928,false,.004)],.009,0x4d4b42,20,4,K)
     path(Array.from({length:14},(_,i)=>wing(.29+i*.05,-.664,false,.009)),.009,black,20,4,K)
     // Tail surfaces and canopy.
     orb(-3.824,.924,.773*s,.711,.055,1.104,olive,17,16,5,K)
     disc([-1.81,1.19,s*.447],.479,.479,side(s),'roundel')
     label([-.695,1.399,s*.521],.944,.54,side(s),'digits')
     for(let j=0;j<6;j++)tube([2.32+j*.156,2.137+j*.026,s*.425],[2.266+j*.156,2.146+j*.026,s*.569],.05,0x6b5140,7,21)
     tube([.916,1.263,.61*s],[1.276,.391,1.356*s],.059,chrome,9,19)
     path([[.69,1.241,s*.648],[1.14,.401,1.357*s]],.12,blue,17,7)
     wheel(1.284,.336,s*1.415,.336,.189,'wheel')
     ground(1.266,1.385*s,.63,.352)
   }
   const fin=[[-4.585,.767],[-4.79,1.641],[-4.689,1.93],[-4.368,2.081],[-4.03,2.026],[-3.788,1.721],[-3.363,1.094]]
   for(let s of both){
     const f=fin.map(([x,y])=>[x,y,s*.065])
     for(let i=1;i<f.length-1;i++)q(f[0],f[i],f[i+1],f[i+1],i===1?sand:olive,side(s),23)
     label([-4.324,1.551,s*.08],.371,.539,side(s),'rt')
   }
   tube([-4.076,.695,0],[-4.162,.148,0],.057,black,7);wheel(-4.158,.139,0,.139,.125)
   ground(-4.146,0,.41,.19)
   orb(.238,1.977,0,.939,.575,.393,glass,18,17,7,'*',0,pi/2)
   for(const x of [-.31,.39,.762])path(Array.from({length:15},(_,i)=>{
     const r=Math.sqrt(1-((x-.238)/.939)**2)
     return [x,1.956+r*.603*sin(i*pi/14),r*.413*cos(i*pi/14)]
   }),.018,olive,17)
   tube([-.786,1.835,0],[-.929,2.873,0],.027,black,7)
   tube([-.929,2.873,0],[-4.568,2.049,0],.006,black,4)
   for(let i=0;i<3;i++){
     const a=tau*i/3+.53
     const P=(r,w)=>[3.843-.12*r,2.242+r*cos(a)-w*sin(a),r*sin(a)+w*cos(a)]
     q(P(.165,-.056),P(1.523,-.132),P(1.539,.073),P(.165,.082),black,'F',20)
     q(P(1.523,-.132),P(1.695,-.085),P(1.685,.061),P(1.539,.073),0xd7b34b,'F')
   }
   tube([3.615,2.24,0],[3.91,2.302,0],.37,black,22,17,false,.29,'F')
   tube([3.91,2.302,0],[4.299,2.39,0],.29,black,22,17,true,.046,'F')
   ground(.313,0,4.567,1.206)
   ground(1,0,1.83,10.4);ground(-3.2,0,2.3,.65);ground(-3.8,0,.9,3.22);ground(3.16,0,1.26,.81)
   return
 }
 // Inert air-show shell with a stepped two-seat canopy and parked rotors.
 const C=0x545e58,shade=0x3b443e,mid=0x777b72
 fuselage(b,[[-8.431,2.277,.152,.184],[-7.6,2.21,.27,.239],[-3.236,1.923,.588,.529],[-1.804,1.895,.832,.887],[.55,1.83,.938,1.074],[2.274,1.752,.824,.923],[3.646,1.698,.762,.751],[4.836,1.632,.643,.519],[5.433,1.576,.483,.384],[5.69,1.58,.082,.103]],C,12)
 for(let s of both){
   const k=side(s)
   tube([-2.587,2.439,s*.847],[.945,2.439,s*.847],.473,shade,14,21,false,.531,k)
   tube([.945,2.439,s*.847],[1.107,2.439,s*.847],.546,mid,15,21,true,.49,k)
   tube([1.109,2.439,s*.847],[1.119,2.439,s*.847],.41,black,15,20)
   for(let j=0;j<5;j++)box(-1.532+.151*j,2.481,s*1.336,.087,.341,.024,black,k,20)
   box(.39,1.679,s*.95,3.71,.631,.317,C,k,21,'armour')
   for(const [a,h,t,u,v,w] of [[.687,2.036,.848,2.952,2.446,2.022],[2.469,1.898,2.711,2.713,4.386,1.879]]){
     const pts=[[a,h,s*.841],[t,u,s*.622],[v-.765,u-.082,s*.56],[v,w,s*.764]]
     q(...pts,glass,k,18,'glass');path([...pts,pts[0]],.053,mid,17,7,k)
     q(pts[2],pts[3],[v,w,0],[v-.765,u-.082,0],glass,'F',18,'glass')
     q(pts[1],pts[2],[v-.765,u-.082,0],[t,u,0],C,'H',21)
   }
   path([[1.594,1.428,s*.705],[1.846,.417,s*1.26]],.083,steel,19)
   tube([.992,1.265,s*.787],[1.846,.432,s*1.26],.064,C,10,17)
   wheel(1.846,.423,s*1.323,.425,.257,'wheel')
   ground(1.83,1.3*s,.861,.34)
   q([-7.955,2.29,.12*s],[-7.318,2.26,1.813*s],[-6.938,2.26,1.824*s],[-7.09,2.29,.12*s],C,'H',21)
   q([-8.557,2.212,.177*s],[-7.413,2.211,.177*s],[-8.386,4.681,.177*s],[-9.126,4.681,.177*s],C,k,21,'armour')
 }
 tube([-8.434,2.31,0],[-9.09,4.669,0],.169,shade,10)
 tube([-7.326,2.244,0],[-8.395,4.649,0],.104,mid,10)
 tube([-8.256,2.312,0],[-8.031,.267,0],.073,mid,7)
 tube([-7.393,2.148,0],[-8.031,.267,0],.051,steel,7)
 wheel(-8.029,.265,0,.265,.184);ground(-8,0,.46,.207)
 ground(.75,0,8.643,2.148)
 ground(-5.58,0,4.36,.67);ground(5.23,0,.87,.95)
 tube([0,2.473,0],[0,4.16,0],.136,steel,14,19)
 for(let y of [3.078,3.538,3.798])tube([0,y,0],[0,y+.085,0],.398,mid,14,19)
 orb(0,4.369,0,.697,.27,.627,mid,21,16,6,'*')
 for(let i=0;i<4;i++){
   const a=i*pi/2+.507
   const p=(r,w,h=0)=>[r*cos(a)+w*sin(a),3.777-.294*(r/7.25)**2+h,r*sin(a)-w*cos(a)]
   tube(p(0,0),p(1.364,0),.086,steel,8,19)
   const pts=[p(.897,-.161),p(7.256,-.203),p(7.22,.241),p(.913,.211)]
   q(...pts,shade,'H',20)
   path([pts[0],pts[1]],.022,steel,19,4)
   tube(p(.199,0,-.505),p(.813,0),.034,chrome,6,19)
   const r=(d,w)=>[-8.332+d*cos(a)+w*sin(a),4.021+d*sin(a)-w*cos(a),-.273]
   q(r(.06,-.079),r(1.24,-.08),r(1.223,.071),r(.06,.086),black,'L',20)
 }
 tube([-8.332,4.021,-.436],[-8.332,4.021,.327],.124,steel,9)
}
