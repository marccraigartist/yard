// The two sheds and the open rail hall use one coordinate system.
// X=0 is the track centre. Local z increases towards the main entrance.
import {tools} from './sculpt.js'
import {intercity,nose,rear} from './intercity.js'
export {unitFinishes as cityMaterials} from './unit-finishes.js'
const X=-43.65,Z=32.15,R=10.39,D=25.4,A=4.45,B=R-.32,H=13.46
const J=7.08,mid=(J+B)/2,foot=6.05,turn=2.06
const {abs,min,max,hypot,atan2,PI}=Math
export const cityBox=[X-R,X+R,Z,Z+D],cityCam=[-38.8,6.4,74.45,atan2(4.85,19),.013]
export const levels=[0,4.96,9.21],floorNames=['Ground floor','First floor','Second floor']
export const inUnit=({x,z},pad=0)=>abs(x-X)<R+pad&&z>Z-pad&&z<Z+D+pad
export const cityEntry=[X,Z+D+4.25,.083,0,.825,1.67]
export const cityView=(i,s=-1)=>[X+s*6.22,Z+22.6,-.04,-s*.174,.79,levels[i]+1.67]
export const railHall=[X-3.69,Z+24.19,.095,-.758,.78,1.67]
export const sideView=s=>[X+s*4.06,Z+11.22,.145,s*PI/2,.79,1.67]
export const loft=[X+2.27,Z+21.84,-.618,.206,.8,10.88]
export const atCity=p=>inUnit(p,.26)&&p.y<H+1.3||hypot(p.x-cityCam[0],p.z-cityCam[2])<.2&&p.y>5||
  p.y<4&&p.z>=Z+D&&p.z<Z+D+5&&abs(p.x-X)<R+.19
export const cityLevel=y=>levels.reduce((a,v,i)=>abs(y-1.67-v)<abs(y-1.67-levels[a])?i:a,0)
export const cityLabel=p=>!inUnit(p)?'Gallery guide':abs(levels[cityLevel(p.y)]+1.67-p.y)>.08?'Stairs':
  abs(p.x-X)<A?(p.y<4?'Glass hall':'Bridge · 0'+cityLevel(p.y)):(p.x>X?'East':'West')+' · 0'+cityLevel(p.y)
export function unitStop(p){
 if(!inUnit(p))return -1
 if(abs(p.x-X)>=A)return 6+cityLevel(p.y)*2+Number(p.x>X)
 if(p.y>4)return 3
 return abs(p.z-Z-11.22)<.04?(p.x<X?4:5):2
}
export function unitSurface(p){
 if(!inUnit(p))return 'cwFront'
 if(abs(p.x-X)<A&&p.y<4)return p.z>Z+nose?'icCab':p.z<Z+rear?'icRear':p.x<X?'icLeft':'icRight'
 return 'cw'+cityLevel(p.y)+(p.x>X?'East':'West')
}
// Both wings have a stair and two bridges, so either one can be walked
// as a continuous circuit. Keep the open air above the train inaccessible.
const spans=[[.65,3.43],[21.48,24.45]]
export function cityWalk(p,x,z){
 if(p.y>H+1.44||!inUnit(p)&&!inUnit({x,z}))return
 if(!inUnit(p))return [x,1.67,z]
 const a=abs(x-X),b=z-Z,h=p.y-1.67,u=abs(p.x-X),v=p.z-Z
 if(a>J&&b<foot){
   const t=b<=turn?.5:(foot-b)/((foot-turn)*2)
   const f=b<=turn?t:a<mid?t:1-t
   for(let i=0;i<2;i++){
     const next=levels[i]+(levels[i+1]-levels[i])*f
     if(abs(next-h)<.155)return [x,1.67+next,z]
   }
   return [x,p.y,max(p.z,Z+foot)]
 }
 const i=cityLevel(p.y)
 if(!i){
   // Slide round the static train at ground level only.
   if(a<1.72&&b>rear-.33&&b<nose+.37){
     if(u>=1.719)x=X+Math.sign(p.x-X)*1.72
     else z=Z+(v<rear?rear-.33:nose+.37)
   }
 }else if(a<A+.21){
   const free=spans.some(([l,r])=>b>=l+.23&&b<=r-.23)
   if(!free){
     if(u>=A+.209)x=X+Math.sign(p.x-X)*(A+.21)
     else{
       const [l,r]=spans[v<10?0:1]
       z=Z+min(r-.23,max(l+.23,b))
     }
   }
 }
 return [x,levels[i]+1.67,z]
}

export function buildCity(E){
 const p=([x,y,z])=>[x+X,y,z+Z],pt=([x,z])=>[x+X,z+Z]
 const quad=(a,b,c,d,...v)=>E.quad(p(a),p(b),p(c),p(d),...v)
 const box=(x,y,z,...v)=>E.box(X+x,y,Z+z,...v)
 const {wall,rect:face}=tools({box,quad})
 const stop=(a,b)=>E.block(pt(a),pt(b))
 const {names,targets}=E
 const iron=[.12,.14,.161],steel=[.228,.248,.26],orange=[1.18,.339,.111],ivory=[1.05,1.024,.97],white=[1,1,1]
 const concrete=[.765,.74,.686],cream=[.888,.869,.796],warm=[1.2,1.128,.946],coal=[.201,.204,.191]
 const beam=(a,b,r,c=iron,n=6)=>E.tube(p(a),p(b),r,59,c,n,n>=10)
 const glass=(a,b,y,t,k=47)=>wall(a,b,y,t,white,k,62)
 function label(id,l,w,h){names[id]='Unit 12 · '+l;targets[id]=[w,h]}
 // Slabs have metre-matched joints, edge contact darkening and a
 // pale concrete soffit, including at both stair cut-outs.
 function slab(x,x2,a,b,y,bridge=false){
   const l=min(x,x2),r=max(x,x2)
   if(y)face((l+r)/2,y-.125,(a+b)/2,r-l,.258,b-a,bridge?steel:cream,26)
   const rows=[a,a+.19,b-.19,b]
   const cols=[l,l+.26,r-.26,r]
   for(let i=1;i<4;i++)for(let j=1;j<4;j++){
     const l=cols[i-1],r=cols[i],c=rows[j-1],d=rows[j]
     const k=bridge?.79:.94
     const g=quad([l,y+.019,d],[r,y+.019,d],[r,y+.019,c],[l,y+.019,c],1,[k,k,k*.986],26,'',[l/5,-d/5,r/5,-c/5])
     let q=g.tint.length-12
     for(const [u,v] of [[l,d],[r,d],[r,c],[l,c]]){
       const shade=abs(u)>B-.02||v<.35||v>D-.36?.77:1
       for(let j=0;j<3;j++)g.tint[q++]*=shade
     }
   }
 }
 const paint=(a,b,y,h,key,title,off=0,mat=191,c=white,k=24)=>{
   const len=hypot(a[0]-b[0],a[1]-b[1])
   const scale=mat===191?5.28:mat===11?1.96:3.75
   wall(a,b,y,y+h,c,k,mat,key,[off/scale,0,(off+len)/scale,mat===191?1:h/scale],[off,0,off+len,h])
   label(key,title,off+len*.47,1.59)
 }
 const frame=(x,y,z,w,h,n,side=false)=>{
   const bar=(a,b,u,v,d,col)=>face(x+(side?0:a),y+b,z+(side?a:0),side?d:u,v,side?u:d,col)
   for(let j=0;j<=n;j++)bar(w*(j/n-.5),h/2,j%3?.039:.081,h,.109,iron)
   for(let j=0;j<=4;j++)bar(0,h*j/4,w,j%2?.039:.074,.121,iron)
   const A=side?[x,z-w/2]:[x-w/2,z],B=side?[x,z+w/2]:[x+w/2,z]
   glass(A,B,y,y+h)
 }
 const flare=(x,y,z,w,d)=>face(x,y,z,w,.038,d,warm,15)
 const front=D-.47
 // Full-height glazed entrance, with a genuinely open central threshold.
 for(const z of [front,.11]){
   const open=z===front
   const entry=2.65
   for(const s of [-1,1]){
     if(open){
       glass([s*A,z],[s*entry,z],0,3.93)
       face(entry*s,2,z,.148,4,.248,orange)
       stop([s*A,z],[s*entry,z])
     }
   }
   if(!open)stop([-A,z],[A,z])
   glass([-A,z],[A,z],open?3.93:0,H+.24)
   for(let j=-5;j<=5;j++){
     const top=H+.24+1.22*(1-abs(j)/5),low=open&&abs(j)<=2?3.93:0
     face(j*A/5,(top+low)/2,z,j%3?.046:.082,top-low,.139,iron)
   }
   for(const y of [3.93,5.03,7.13,9.29,11.41,H+.21])face(0,y,z,A*2,.084,.162,iron)
   if(open){
     face(0,3.985,z+.71,5.57,.175,1.86,iron)
     face(0,3.978,z+1.648,5.58,.092,.049,orange)
     flare(0,3.89,z+.9,4.6,.046)
     for(const s of [-1,1])beam([s*2.59,4,z+1.45],[s*2.59,5.05,z],.03)
   }
   for(const s of [-1,1])quad([0,H+.21,z],[s*A,H+.21,z],[0,H+1.49,z],[0,H+.21,z],62,white,47)
 }
 for(let s of [-1,1]){
   quad([0,H+1.49,.03],[s*A,H+.22,.03],[s*A,H+.22,front],[0,H+1.49,front],62,white,47)
   for(let i=0;i<=5;i++)face(A*i/5*s,H+1.49-1.27*i/5,front/2,.077,.087,front,steel)
 }
 for(let j=0;j<=7;j++){
   const z=.11+(front-.11)*j/7
   face(0,H-.49,z,A*2,.118,.15,steel)
   for(const s of [-1,1]){
     beam([0,H+1.49,z],[s*A,H+.22,z],.093,steel)
     beam([0,H-.49,z],[s*A*.55,H+.76,z],.056,steel)
     beam([s*A*.55,H+.76,z],[s*A,H-.49,z],.057,steel)
     face(s*(A-.11),H-.07,z,.31,.92,.23,orange)
     if(j%2){
       beam([s*2.86,H-.49,z],[s*2.86,H-1.73,z],.015)
       beam([s*2.86,H-1.73,z],[s*2.86,H-2.04,z],.235,iron,12)
       flare(s*2.86,H-2.05,z,.338,.334)
     }
   }
   face(0,H+.45,z,.062,1.94,.076,steel)
 }
 slab(-A,A,0,D+.02,0)
 for(const s of [-1,1]){
   const centre=s*(R+A)/2,w=R-A,n=s===-1?'West':'East',g=s<0?'W':'E'
   const brick=s<0?[1.035,.92,.869]:[1.12,1.039,.97]
   const tint=s<0?iron:steel
   // Gable fronts, original brick piers and saw-cut metal flashings.
   for(const z of [0,D]){
     const back=!z,dir=back?-1:1,l=centre-w*.5,r=centre+w*.5
     stop([l,z],[r,z]);stop([l,z-dir*.32],[r,z-dir*.32])
     const key=(back?'cwBack':'cwFront')+(s>0?'E':'')
     const end=(lo,hi,y,h)=>{
       if(hi<=lo)return
       const a=back?hi:lo,b=back?lo:hi
       const off=back?r-hi:lo-l
       wall([a,z],[b,z],y,y+h,brick,2,11,key,[off/1.96,y/1.96,(off+hi-lo)/1.96,(y+h)/1.96],[off,y,off+hi-lo,y+h])
       label(key,n+(back?' rear':' frontage'),w/2,back?1:4.15)
     }
     const win=4.38
     for(const [i,y] of levels.entries()){
       const top=levels[i+1]??H,h=top-y,split=i||back
       const k='cw'+i+(back?'Back':'Front')+(s>0?'E':'')
       const inside=(u,v,a,b)=>{
         const off=back?u-l:r-v
         wall([back?u:v,z-dir*.32],[back?v:u,z-dir*.32],y+a,y+b,white,24,191,k,
           [off/w,a/h,(off+v-u)/w,b/h],[off,a,off+v-u,b])
         label(k,n+' · '+floorNames[i]+(back?' rear':' front'),w/2,1.31)
       }
       if(!split){
         end(l,r,0,h);inside(l,r,0,h)
         const p='cwBay'+g
         wall([centre-2.27,z+.065],[centre+2.27,z+.065],.12,3.56,white,27,s<0?192:193,p,[0,0,1,1],[0,.12,4.54,3.56])
         label(p,n+' shutter',2.27,1.81)
         for(let d of [-1,1])face(centre+2.31*d,1.831,z+.084,.124,3.59,.185,iron)
         face(centre,3.665,z+.146,4.95,.25,.32,steel)
         flare(centre,3.519,z+.22,3.94,.078)
       }else{
         const a=centre-win/2,b=centre+win/2,low=1.06,high=h-.632
         for(const [u,v,c,d] of [[l,a,0,h],[b,r,0,h],[a,b,0,low],[a,b,high,h]]){
           end(u,v,y+c,d-c);inside(u,v,c,d)
         }
         frame(centre,y+low,z-.13*dir,win,high-low,9)
         for(let x of [a,b])face(x,y+(low+high)/2,z-.154*dir,.07,high-low,.341,steel)
         for(let j of [low,high])face(centre,y+j,z-.06*dir,win+.27,.133,.59,concrete)
       }
       face(centre,top-.167,z+dir*.043,w,.172,.162,tint)
     }
     for(const a of [l+.185,r-.185]){
       box(a,H/2,z+dir*.039,.438,H,.302,11,brick,2)
       for(let y of [4.87,9.09,13.319])face(a,y,z+dir*.118,.516,.239,.263,concrete)
     }
     for(const j of [-1,1]){
       const a=centre+j*w/2
       quad([a,H-.04,z],[centre,H-.04,z],[centre,H+1.66,z],[a,H-.04,z],11,brick,2,'',[0,0,1.53,.86])
       beam([a+.12*j,H,z+.134*dir],[centre,H+1.72,z+.134*dir],.105,iron)
     }
     for(let k=0;k<6;k++)face(centre,H+.132+k*.105,z+.046*dir,1.392-k*.072,.081,.102,steel)
   }
   for(const j of [-1,1]){
     const u=centre+j*(w/2+.16)
     quad([u,H,-.1],[u,H,D+.12],[centre,H+1.731,D+.12],[centre,H+1.731,-.1],3,[.54,.555,.581],2)
     for(let k=0;k<19;k++)beam([u,H+.03,k*1.415],[centre,H+1.754,k*1.415],.026)
   }
   beam([centre,H+1.734,-.11],[centre,H+1.734,D+.1],.101,steel)
   const street='cw'+n
   paint([s*R,s<0?0:D],[s*R,s<0?D:0],0,H,street,n+' brickwork',0,11,brick,2)
   for(let i=0;i<=6;i++){
     const z=.25+(D-.5)*i/6
     box(s*(R+.065),H/2,z,.25,H,.353,11,brick,2)
     if(i===1||i===5)beam([s*(R+.243),0,z],[s*(R+.243),H,z],.082)
   }
   stop([s*R,0],[s*R,D]);stop([s*B,0],[s*B,D])
   // Return stair. The outer run comes up into the next studio.
   stop([s*J,.32],[s*J,foot]);stop([s*mid,turn+.07],[s*mid,foot-.031])
   for(const [i,y] of levels.entries()){
     const h=(levels[i+1]??H)-y,ceiling=y+h-.261
     if(!i)slab(s*A,s*B,.32,D-.32,y)
     else{slab(s*A,s*J,.32,foot,y);slab(s*A,s*B,foot,D-.32,y)}
     if(i===2)face(centre,H-.116,D/2,w,.216,D,cream,26)
     const id='cw'+i+n,title=n+' · '+floorNames[i]
     paint([s*B,s<0?D-.32:.32],[s*B,s<0?.32:D-.32],y,h-.225,id,title+' · long wall')
     targets[id]=[s<0?8:16,1.57]
     face(s*(B-.02),y+.104,D/2,.046,.162,D-.64,coal,26)
     for(const [a,b] of [[.33,.65],[3.43,10.55],[15.76,21.48],[24.45,D-.32]]){
       if(!i)stop([s*A,a],[s*A,b])
       const length=b-a
       face(s*A,y+h/2,(a+b)/2,.22,h,length,steel,26)
       const pos=s*(A+.119),neg=s*(A-.119)
       const bay=a===3.43?'Stair':a===15.76?'Return':'End'
       if(length>1){
         const ik='cw'+i+bay+(s>0?'E':'')
         paint([pos,s<0?a:b],[pos,s<0?b:a],y,h-.24,ik,title+' · inner '+(a<11?'north':'south'))
         paint([neg,s<0?b:a],[neg,s<0?a:b],y,h-.28,ik+'Hall',title+' · hall',0,11,brick,26)
       }
     }
     for(const z of [.62,3.5,10.5,15.81,21.416,24.532]){
       face(s*(A-.095),y+h/2,z,.264,h,.175,tint,26)
       face(s*(A-.1),y+.2,z,.323,.39,.263,orange,26)
       face(s*(A-.1),ceiling-.18,z,.377,.37,.39,steel,26)
     }
     face(s*A,ceiling,D/2,.405,.333,D,steel,26)
     face(s*(A-.218),ceiling-.046,D/2,.049,.086,D,orange,26)
     if(i)rail([s*A,10.55],[s*A,15.76],y)
     for(let z of [6.54,10.57,15.75,21.2]){
       face(centre,ceiling-.15,z,w,.266,.12,steel,26)
       face(centre,ceiling-.293,z,w,.057,.283,iron,26)
     }
     for(let u of [5.84,8.68]){
       face(s*u,ceiling-.434,15.4,.06,.052,18.41,iron,26)
       for(let k=0;k<6;k++){
         const z=7.06+k*3.15
         face(s*u,ceiling-.516,z,.148,.16,.134,steel,26)
         flare(s*u,ceiling-.612,z,.12,.112)
       }
     }
     for(let v of [.39,.58])beam([s*(B-v),ceiling-.28,1],[s*(B-v),ceiling-.28,D-.37],v>.5?.047:.064,v>.5?steel:orange)
     face(s*J,y+h/2,(.32+foot)/2,.21,h,foot-.32,cream,26)
     if(i===2||!i)rail([s*(i?J:mid),foot-.05],[s*(i?mid:B),foot-.05],y)
     if(i===2)continue
     const half=h/2,N=14,step=(foot-turn)/N
     face(s*mid,y+half-.095,(turn+.32)/2,B-J,.19,turn-.32,concrete,26)
     for(let j=0;j<2;j++){
       const c=mid+(j?.747:-.704),base=y+j*half,z=j?turn:foot,d=j?1:-1
       for(let l=1;l<=N;l++){
         const v=z+d*(l-.5)*step,t=base+l*half/N
         face(s*c,t-.042,v,1.385,.087,step+.009,concrete,26)
         face(s*c,t+.005,v-d*(step/2-.03),1.383,.012,.049,iron,26)
         face(s*c,t-half/N/2,v-d*(step/2-.039),1.381,half/N,.038,steel,26)
       }
       const u=s*(mid+(j?.057:-.057))
       for(let k=0;k<=N;k+=2)face(u,base+half*k/N+.455,z+d*step*k,.036,.98,.044,iron,26)
       for(const lift of [.414,.96])beam([u,base+lift,z],[u,base+half+lift,z+d*(foot-turn)],.035,lift>.8?orange:iron)
       for(const offset of [-.58,.58])beam([s*(c+offset),base-.115,z],[s*(c+offset),base+half-.115,z+d*(foot-turn)],.079,steel)
     }
   }
 }
 function rail(a,b,y){
   const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/1.52)
   glass(a,b,y+.085,y+1.069)
   for(let j=0;j<=n;j++)face(a[0]+(b[0]-a[0])*j/n,y+.563,a[1]+(b[1]-a[1])*j/n,.044,1.099,.044,steel,26)
   for(const h of [.095,1.097])beam([a[0],y+h,a[1]],[b[0],y+h,b[1]],.038,iron)
 }
 for(const [a,b] of spans)for(const y of levels.slice(1)){
   slab(-A,A,a,b,y,true)
   for(const z of [a,b]){
     rail([-A,z],[A,z],y)
     face(0,y-.158,z,A*2,.303,.11,iron,26)
     face(0,y-.291,z,A*2,.063,.148,orange,26)
     flare(0,y-.338,z,A*1.88,.075)
   }
 }
 intercity({face,wall,quad,beam,targets,names})
}
