import {pi,tau,cos,sin,both,black,glass,chrome,tyre,red,white,steel,colour} from './bodywork.js'
// Body and glasshouse profiles. Lengthwise sections include the arch crowns,
// sill return, curved shoulders and a crown on the bonnet.
const spec={
 // half-length, half-width, lower edge, waist, tyre radius, axle centres, paint, cab ends & top
 checker:[2.57,.975,.288,1.072,.36,-1.55,1.74,0xffaa12,[-1.86,-1.24,.74,1.27,1.66],[-.38,.49]],
 london:[2.26,.92,.234,1.09,.344,-1.4,1.46,0x15191e,[-2.07,-1.71,.47,.86,1.815],[-1.16,-.37]],
 red:[1.66,.737,.21,.834,.261,-1.065,1.16,0xd72828,[-1.625,-1.39,.13,.63,1.398],[-.63]],
 monster:[2.8,1.041,1.658,2.52,.914,-1.77,1.79,0x191b1e,[-.52,-.49,.72,1.15,3.224],[-.18]],
 bat:[2.856,1.065,.255,.824,.387,-1.784,1.816,0x141920,null,[]],
 ecto:[3.2,1.047,.322,1.088,.372,-1.945,2.094,0xe8e9e4,[-2.72,-2.44,.868,1.526,1.832],[-1.73,-.73,.29]]
}
export function car({e,q,box,tube,orb,wheel,path,side,label,disc,ground,detail}){
 const [L,W,low,H,R,back,front,C,cab,seams]=spec[e.id]
 const is=s=>e.id===s,monster=is('monster'),bat=is('bat'),ecto=is('ecto'),redcar=is('red'),ny=is('checker'),cabby=is('london')
 const shine=monster||bat?black:chrome
 const wheels=redcar?[back]:[back,front],arc=R+(monster?.06:.044)
 const edge=x=>W-Math.pow(Math.abs(x)/L,14)*(bat?.192:.108)
 const top=x=>H+(bat?.145:.031)*Math.exp(-(((x-front)/.76)**2))-(redcar?.161:bat?.143:.066)*Math.pow(Math.max(0,x/L),4)
 const bottom=x=>Math.max(low,...wheels.map(u=>Math.abs(x-u)<arc?R+Math.sqrt(Math.max(0,arc*arc-(x-u)**2)):low))
 let knots=[-L,-L+.048,-L+.172,-L+.408,0,L-.428,L-.18,L-.055,L]
 for(let x of wheels)for(let i=0;i<=14;i++)knots.push(x+arc*cos(i*pi/14))
 knots=Array.from(new Set(knots)).sort((a,b)=>a-b)
 const section=(x,s)=>{
   const w=edge(x),h=top(x),b=bottom(x)+(redcar?.095*Math.max(0,x/L):0),l=Math.min(h-.08,b+.065)
   return [[b,w-.058],[l,w-.013],[l+(h-l)*.53,w+.004],[h-.076,w],[h-.023,w-.043],[h,w-.126],[h+.014,0]].map(([y,z])=>[x,y,z*s])
 }
 for(let s of both){
   const k=side(s)
   for(let i=1;i<knots.length;i++){
     const a=section(knots[i-1],s),b=section(knots[i],s)
     for(let j=0;j<6;j++){
       const vs=[a[j],b[j],b[j+1],a[j+1]]
       q(...(s>0?vs:vs.reverse()),j===0?colour(C,.73):C,j<4?k:'H')
     }
   }
   const end=section(L*s,1),other=section(L*s,-1)
   for(let j=0;j<6;j++)q(end[j],other[j],other[j+1],end[j+1],C,s>0?'F':'B')
   for(const x of wheels){
     const w=monster?.87:redcar?.162:.243
     const z=s*(monster?1.31:W-w*.402)
     wheel(x,monster?.97:R,z,R,w,monster?'monster':cabby||ecto?'hub':'wheel')
     const arch=Array.from({length:17},(_,j)=>[x+arc*cos(j*pi/16),R+arc*sin(j*pi/16),s*(W+.009)])
     path(arch,monster?.033:.019,bat?0xfb3225:redcar?0xa31e22:monster?0x302f2e:chrome,bat||redcar?17:monster?20:19,5,k)
     if(ecto)path(arch.map(([u,v,z])=>[u,v-.026,z+.012*s]),.021,white,17)
     if(monster){
       tube([x,.97,0],[x,.97,z],.141,black,12,20)
       tube([x,.94,s*.77],[x+.24,1.84,s*.77],.09,chrome,10,19)
       for(let i=0;i<7;i++)tube([x+.03*i,1.05+i*.095,s*.77],[x+.03*i,1.082+i*.095,s*.77],.155,steel,10,19)
     }
   }
   let x0=back+arc+.08,x1=front-arc-.06
   box((x0+x1)/2,low+.074,s*W,x1-x0,.036,.034,bat?0xfe301c:shine,k,bat?17:19)
 }
 if(redcar)wheel(front+.139,R,0,R,.21,'wheel')
 box(redcar?-.38:0,low+.031,0,redcar?2.17:L*1.91,.114,W*1.48,black,'',20)
 if(!monster)ground(0,0,L*2,W*2)
 else{
   for(let x of wheels)for(let s of both)ground(x,s*1.31,1.87,.91)
   ground(0,0,4.64,1.78)
 }
 if(cab){
   const [b,B,F,f,h]=cab
   const z0=W-.081,z1=W-(redcar?.175:.204)
   for(let s of both){
     const k=side(s),v=(x,y)=>[x,y,s*(z0+(z1-z0)*(y-H)/(h-H))]
     let bases=[b,...seams,f],tops=[B,...seams,F]
     const a=v(b,H),d=v(f,H),j=v(B,h-.054),l=v(F,h-.054)
     q(a,d,l,j,black,k)
     for(let i=0;i<bases.length-1;i++){
       const g0=v(bases[i]+.046,H+.059),g1=v(bases[i+1]-.046,H+.059)
       const g2=v(tops[i+1]-.058,h-.108),g3=v(tops[i]+.058,h-.108)
       const pts=[g0,g1,g2,g3].map(([x,y,z])=>[x,y,z+s*.015])
       q(...pts,is('london')?0x213043:glass,k,18,'glass')
       path([...pts,pts[0]],.015,redcar?black:chrome,redcar?20:19,5,k)
     }
     for(let i=0;i<bases.length;i++){
       const x=bases[i],m=tops[i]
       path([v(x,H),v(m,h-.059)],i===0||i===bases.length-1?.047:.033,C,17,7,k)
       if(i===bases.length-1||i===0&&!monster)continue
       const handle=monster?x+.16:x+.14
       if(x>back+arc&&x<front-arc)path([[x,low+.118,s*(W-.005)],[x,H-.117,s*(W+.015)],[x,H-.016,s*(W-.042)]],.009,0x151416,20,4,k)
       if(i>0||monster)box(handle,H-.131,s*(W+.022),.164,.037,.034,chrome,k,19)
     }
     const rim=[[b,H+.025,s*z0],[f,H+.025,s*z0]]
     path(rim,.028,shine,19)
     const w=z1+.032
     path([[B-.02,h-.049,s*w],[F+.04,h-.049,s*w]],.044,C,17)
     for(let n of [0,1]){
       const x=n?f:b,u=n?F:B,face=n?'F':'B'
       const r=[x,H+.009,0],t=[u,h-.047,0]
       const v0=v(x,H+.009),v1=v(u,h-.047)
       q(r,v0,v1,t,glass,face,18,'glass')
       if(n){
         path([[x-.026,H+.036,s*z0*.24],[x-.078,H+.084,s*z0*.75]],.014,black,20,5)
         tube([f-.135,H+.117,s*z0],[f-.204,H+.169,s*(W+.12)],.019,black,7)
         orb(f-.188,H+.162,s*(W+.124),.065,.064,.116,monster?chrome:black,monster?19:17,9,4)
       }
     }
     const pts=[[B-.037,h-.055,s*(z1+.041)],[F+.025,h-.055,s*(z1+.041)],[F-.016,h,s*(z1-.067)],[B+.024,h,s*(z1-.067)]]
     q(...pts,C,k)
     q(pts[3],pts[2],[F-.034,h+.037,0],[B+.05,h+.037,0],C,'H')
   }
   box((B+F)/2,h-.043,0,F-B,.077,z1*2,C,'H')
 }
 const bumper=monster?.205:.138
 for(let s of both){
   const k=side(s)
   const z=s*(W-.211)
   box(s*(L+.03),low+.112,0,.17,bumper,1.96*W,bat||redcar?C:chrome,s>0?'F':'B',bat||redcar?17:19)
   box(-L-.028,H-.204,z,.075,.204,.122,0xaa1d16,'B',22)
   if(!bat&&!redcar){
     for(let j=0;j<(ecto?2:1);j++){
       const y=H-(cabby?.23:.24),zz=z-s*.219*j
       const r=ecto?.1:monster?.135:.123
       tube([L-.05,y,zz],[L+.056,y,zz],r+.035,shine,16,19)
       tube([L+.058,y,zz],[L+.07,y,zz],r,0xd5dee2,16,22)
       orb(L+.071,y,zz,.032,r*.83,r*.83,0xdbe4ea,19,10,5)
     }
     box(L+.025,H-.441,z,.042,.06,.125,0xe48620,'F',22)
   }
   if(redcar){
     label([L+.005,H-.211,z],.248,.142,'F','headlights')
     box(front-.44,H-.166,s*W,.088,.036,.02,0xff890b,k,22)
   }
 }
 if(!bat){
   const gw=monster?1.423:cabby?.683:ny?1.115:redcar?.58:.953
   const gh=monster?.453:cabby?.641:ny?.316:redcar?.128:.282
   const gy=H-(monster?.37:cabby?.353:ny?.261:redcar?.21:.277)
   box(L+.029,gy,0,.067,gh+.047,gw+.05,shine,'F',19)
   label([L+.065,gy,0],gw,gh,'F','grille','F',20,redcar?0x666566:0xf5f5f5)
   if(!monster)label([L+.124,low+.105,0],.442,.106,'F',ecto?'ny':ny?'cabplate':redcar?'license':'plate')
 }
 if(cabby||ny){
   box(-.014,cab[4]+.084,0,.266,.142,.52,black)
   label([.122,cab[4]+.089,0],.419,.112,'F','taxi','',22)
   for(const s of both){
     const k=side(s)
     if(ny){
       for(let i=0;i<3;i++)label([-1.576+i*1.576,H-.086,s*(W+.014)],1.578,.098,k,'check')
       disc([-.894,.697,s*(W+.019)],.193,.193,k,'cab')
     }else{
       box(-.12,.63,s*(W+.007),2.83,.022,.017,chrome,k,19)
       orb(1.48,.916,s*.752,.615,.176,.162,C,17,16,7,k)
     }
   }
 }
 if(ecto){
   for(const s of both){
     const k=side(s)
     box(-.677,H-.071,s*(W+.022),4.324,.077,.022,red,k)
     disc([.312,.706,s*(W+.025)],.24,.24,k,'ghost')
     const a=[-3.17,1,s*.962],b=[-3.14,1.533,s*.948],c=[-1.18,1.02,s*(W+.032)]
     q(a,c,b,b,red,k)
     tube([-3.29,1.105,s*.922],[-2.15,1.09,s*.98],.092,chrome,11,19,true,.05,k)
     tube([-2.18,1.29,s*.94],[-2.18,1.84,s*.78],.043,chrome,8,19)
     for(let y of [1.98,2.096])tube([-2.24,y,s*.648],[.58,y,s*.648],.036,black,8,20)
     for(let x of [-2.022,-.7,.448])tube([x,1.81,s*.61],[x,2.12,s*.641],.034,black,6,20)
     for(let x of [.485,-1.84]){
       box(x,2.136,s*.496,.417,.118,.308,black)
       tube([x,2.157,s*.476],[x,2.347,s*.476],.137,0x166faa,12,22)
     }
     for(let j=0;j<3;j++){
       tube([-1.17+j*.273,2.17,s*.381],[-1.17+j*.273,2.17,s*.678],.087,0xe7ac28,10)
     }
     for(let u of [-1.785,-1.41])tube([u,.652,s*1.106],[u,2.167,s*.71],.026,black,6)
     for(let j=0;j<=7;j++)tube([-1.79,.691+j*.195,s*(1.106-j*.051)],[-1.41,.691+j*.195,s*(1.106-j*.051)],.019,steel,6,19)
     for(let u of [-2.15,-2.034])path([[u,.623,s*1.11],[u,1.61,s*1.063],[u,2.205,s*.65],[u+.26,2.205,s*.45]],.052,0x146eae,17)
   }
   box(-.842,2.056,0,2.61,.189,1.035,0x313639,'*')
   box(-1.07,2.262,0,.686,.324,.419,white,'*')
   tube([-.223,2.32,-.66],[-.223,2.32,.66],.074,red,12,22)
   tube([-1.147,2.4,0],[-1.147,2.73,0],.064,chrome,10,19)
   orb(-1.147,2.64,0,.109,.109,.109,white,17)
   for(let u of [.84,-2.36])tube([u,1.805,0],[u-.127,2.649,0],.014,chrome,6,19)
 }
 if(monster){
   box(-1.636,H+.016,0,2.22,.04,1.723,black,'H',20)
   for(let s of both){
     path([[-1.772,H,s*.75],[-.723,3.226,s*.75],[-.439,3.226,s*.75]],.058,chrome,19,10)
     tube([-1.59,1.191,s*.702],[1.58,1.243,s*.702],.094,black,10)
     box(-.25,1.501,s*.664,3.9,.247,.183,black)
   }
   for(let i=-2;i<=2;i++)tube([-.795,3.304,i*.267],[-.534,3.304,i*.267],.126,chrome,12,19)
   box(1.811,2.623,0,.62,.349,.688,chrome,'*',19)
   for(let i=-1;i<=1;i++)tube([1.52,2.823,i*.241],[2.218,2.823,i*.241],.113,chrome,14,19)
   for(let i=0;i<7;i++)box(1.51+i*.092,2.652,0,.032,.231,.771,steel,'',19)
   box(L+.074,H-.357,0,.044,.083,.257,0xe6b049,'F')
 }
 if(bat){
   for(let s of both){
     const k=side(s)
     const rim=0xf93424
     const a=[-2.814,.754,s*.99],b=[-2.887,1.432,s*.971],c=[.223,.867,s*1.052]
     for(let d of [0,-.057]){
       const pts=[a,c,b,b].map(([x,y,z])=>[x,y,z+s*d])
       q(...pts,C,k)
     }
     path([a,b,c,[1.963,.934,s*1.064],[2.679,.811,s*.961],[2.834,.596,s*.907]],.033,rim,17,6,k)
     box(.032,.831,s*.468,1.92,.085,.841,black,'H')
     orb(.055,.863,s*.456,.714,.454,.424,glass,18,20,7,k,0,pi/2)
     const trim=Array.from({length:17},(_,i)=>[.055,.856+.454*sin(i*pi/16),s*.456+.427*cos(pi*i/16)])
     path(trim,.019,chrome,19)
     label([-.041,.547,s*(W+.014)],.377,.188,k,'bat')
     path([[L+.131,.272,s*.09],[L+.131,.484,s*.222],[L+.131,.524,s*.83],[L+.131,.356,s*.96],[L+.131,.268,s*.146]],.024,rim,17,7)
     tube([-L-.19,.561,s*.773],[-L,.561,s*.773],.132,chrome,11,19)
   }
   for(let i=-1;i<=1;i++)tube([-1.241,.839,i*.249],[-1.477,1.394,i*.249],.065,chrome,12,19)
   tube([.01,.858,0],[.01,1.354,0],.047,chrome,9,19)
   tube([.01,1.352,0],[.01,1.49,0],.094,red,12,22)
   tube([-3.051,.583,0],[-2.828,.583,0],.295,chrome,20,19)
 }
}
