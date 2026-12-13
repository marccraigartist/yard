// All dimensions in metres. Bridge centre lines, the drawings on the map,
// floor mesh, tour and pedestrian solver all share these surveyed thresholds.
import {helix,turn,segments,sector,spiralStep} from './tower-spiral.js'
import {exhibits,toYard} from './showground.js'
import {eye,clamp,end,rampHeight,floors} from './max7-walk.js'
const {PI,hypot,abs,atan2,min,max,cos,sin}=Math
export const summit=rampHeight(end),circle=floors[2],deck=16.4
export const it={id:'it',name:'ITVOIDS',l:-97,r:-76.6,n:9,s:39,x:-86.8,z:24.5,front:0,
 levels:Array.from({length:9},(_,i)=>i*summit/8),doors:[[0,'E',24.5],[8,'S',-88.6]],
 cam:[-35,21.5,59,atan2(51.8,35),-.026],entry:[-70.6,24.5,.04,PI/2,.86,eye]}
export const goddess={id:'gd',name:'The Goddess Gallery',l:-62.75,r:-45.5,n:74.6,s:97,x:-54.125,z:85.8,front:-PI/2,
 levels:[0,4.1,8.2,12.3,deck,20.95,25.5,circle],doors:[[0,'N',-54.125],[4,'E',91.6],[7,'N',-59.65]],
 cam:[-19,20.7,35.6,atan2(35.125,-50.2),-.022],entry:[-54.125,69.5,.055,PI,.86,eye]}
export const towers=[it,goddess],walker=exhibits[0]
export const W=(u,v=0,h=deck)=>{const [x,z]=toYard(walker,u,v);return [x,h,z]}
export const local=(x,z)=>[(x-walker.x)*walker.c-(z-walker.z)*walker.s,(x-walker.x)*walker.s+(z-walker.z)*walker.c]
const inside=(T,x,z,p=0)=>x>=T.l-p&&x<=T.r+p&&z>=T.n-p&&z<=T.s+p
export const closest=(T,y)=>T.levels.reduce((a,b,i)=>abs(y-b-eye)<abs(y-T.levels[a]-eye)?i:a,0)
function curve(label,A,B,C,D,w=1.42,n=24){
 const path=[]
 for(let i=0;i<=n;i++){
   const t=i/n,f=1-t
   const [x,y,z]=A.map((a,j)=>a*f**3+3*B[j]*t*f*f+3*C[j]*t*t*f+D[j]*t**3)
   const dir=A.map((a,j)=>(B[j]-a)*f*f+2*(C[j]-B[j])*t*f+(D[j]-C[j])*t*t)
   const len=hypot(dir[0],dir[2])
   path.push({x,y,z,dx:dir[0]/len,dz:dir[2]/len,w:typeof w==='function'?w(t):w})
 }
 return {label,path}
}
export const links=[
 curve('Summit bridge',[-88.6,summit,70],[-88.6,summit,60],[-88.6,summit,49],[-88.6,summit,it.s],1.48,18),
 curve('Third circle bridge',[-65.99,circle,70],[-62.6,circle,70],[-59.65,circle,71.65],[-59.65,circle,goddess.n],1.37,28),
 curve('Cinema bridge',[-45.5,deck,91.6],[-36,deck,91.6],W(-16),W(-8),t=>1.39-.32*t),
 curve('Gallery 14 bridge',W(14.05,0,16.85),W(22,0,16.85),[20,9.1,80.39],[29.6,9.1,80.39],t=>1.02+.36*t,36)
]
export const point=(q,w=0,h=0)=>[q.x-q.dz*w,q.y+h,q.z+q.dx*w]
const eyePt=([x,y,z])=>[x,z,y+eye]
function onLink(b,x,z){
 const {path}=links[b]
 let best=Infinity,hit
 for(let i=1;i<path.length;i++){
   const a=path[i-1],c=path[i],dx=c.x-a.x,dz=c.z-a.z
   const t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),s=clamp(t,0,1)
   const u=x-a.x-dx*s,v=z-a.z-dz*s,d=u*u+v*v
   if(d>=best)continue
   best=d
   const K=(k)=>a[k]+s*(c[k]-a[k])
   const q={x:K('x'),y:K('y'),z:K('z'),dx:K('dx'),dz:K('dz'),w:K('w')}
   hit={q,r:q.dx*v-q.dz*u,before:i===1&&t<0,after:i===path.length-1&&t>1,dist:Math.sqrt(d)}
 }
 return hit
}
function bridgeAt({x,z,y}){
 if(y<10.3||z<it.s-.02||x>29.62||x< -90.2)return -1
 for(let i=0;i<4;i++){
   const a=links[i].path[0],c=links[i].path.at(-1)
   if(y<a.y+eye-.35&&y<c.y+eye-.35||y>a.y+eye+.35||x<min(a.x,c.x)-1.6||x>max(a.x,c.x)+1.6)continue
   const {q,dist,before,after}=onLink(i,x,z)
   if(!before&&!after&&dist<q.w+.04&&abs(q.y+eye-y)<.39)return i
 }
 return -1
}
const cabinHeight=u=>deck+.45*clamp((u-7.4)/2.25,0,1)
function inCab(p){
 if(p.y<17.95||p.y>18.68)return false
 const [u,v]=local(p.x,p.z)
 return u>=-8.001&&u<=14.051&&abs(v)<(u<7.55?2.87:1.16)
}
const passage=({x,z,y})=>x>=29.599&&x<=33.56&&abs(z-80.39)<1.42&&abs(y-10.77)<.16
export function spot(p){
 const T=towers.find(T=>inside(T,p.x,p.z))
 if(T)return T.id
 if(inCab(p))return 'film'
 if(passage(p))return 3
 const i=bridgeAt(p)
 return i<0?null:i
}
export function skyWalk(p,x,z){
 if(p.x< -98||p.x>34.3||p.z<8||p.z>98||p.x> -74&&p.z<63)return
 const h=p.y-eye,[u,v]=local(x,z),[a,b]=local(p.x,p.z)
 // Enter a bridge only from its own landing. Retain freedom underneath.
 const run=i=>{
   const {q,r}=onLink(i,x,z),d=q.w-.21
   return eyePt(point(q,clamp(r,-d,d)))
 }
 const i=bridgeAt(p)
 if(i>=0){
   const {before,after}=onLink(i,x,z)
   if(!before&&!after)return run(i)
   if(before&&i===0)return [x,z,eye+summit-12*atan2(z-70,-78-x)/(2*PI)]
   if(before&&i===1)return [x,z,eye+circle+12*atan2(z-70,x+78)/(2*PI)]
   return [x,z,(before?links[i].path[0]:links[i].path.at(-1)).y+eye]
 }
 if(abs(h-summit)<.18&&abs(x+88.6)<1.32&&p.z<70.7&&p.z>=70&&z<70.29){
   if(z<=70)return run(0)
   return [x,z,eye+summit-12*atan2(z-70,-78-x)/(2*PI)]
 }
 if(abs(h-circle)<.36&&abs(z-70)<1.16&&p.x> -66.55&&p.x< -65.96&&x> -66.41){
   if(x>=-65.99)return run(1)
   return [x,z,eye+circle+12*atan2(z-70,x+78)/(2*PI)]
 }
 if(inCab(p)){
   if(u< -8&&abs(v)<.88)return run(2)
   if(u>14.05&&abs(v)<.88)return run(3)
   const end=min(14.05,max(-8,u)),w=end< -7.7?.86:end<7.45?2.37:.82
   const k=abs(v)>w&&abs(b)>w&&a<7.45&&a>=-7.7?clamp(end,-7.69,7.44):end
   return eyePt(W(k,clamp(v,k!==end?-2.37:-w,k!==end?2.37:w),cabinHeight(k)))
 }
 if(passage(p)||abs(h-9.1)<.13&&p.x>=33.54&&p.x<34.3&&x<=33.56&&abs(z-80.39)<1.16){
   if(x<=29.6)return run(3)
   return [x,clamp(z,79.25,81.53),10.77]
 }
 for(const T of towers){
   if(!inside(T,p.x,p.z,.005))continue
   const j=closest(T,p.y),H=T.levels[j]
   const ramp=spiralStep(T,p,x,z,j)
   if(ramp)return ramp
   const [l,n,r,s]=[T.l,T.n,T.r,T.s]
   for(const [floor,dir,c] of T.doors){
     if(j!==floor)continue
     const side='EW'.includes(dir),flex=side?z:x
     if(abs(flex-c)>1.16)continue
     const d=({E:x-r,W:l-x,N:n-z,S:z-s})[dir]
     if(d<-.31)continue
     if(d>0&&floor>0)return run(T===it?0:j===4?2:1)
     return [x,z,eye+H]
   }
   return [clamp(x,l+.31,r-.31),clamp(z,n+.31,s-.31),eye+H]
 }
}
export const look=([x,y,z],[a,h,b],zoom=.86)=>[x,z,atan2(h-y,hypot(x-a,z-b)),atan2(x-a,z-b),zoom,y+eye]
export const movie=look(W(0,-2.07),W(0,2.58,.14+deck),.77)
export const windowView=look(W(-.2,1.2),W(-.2,-10,deck-2.06),.74)
export const roomView=(T,j)=>look([T.r-2.2,T.levels[j],T.n+1.9],[T.x-1.25,T.levels[j]+.34,T.z+1.3],.78)
export const bridgeView=(i,reverse=false)=>{
 const path=links[i].path,L=path.length
 return look(point(path[reverse?L-2:1]),point(path[reverse?max(L-8,0):min(7,L-1)]))
}
const seat=W(0,-2.07)
const pts=[[-86.8,summit,31.8],[-88.6,summit,36.2],...links[0].path.slice().reverse().map(q=>point(q))]
for(let k=1;k<=72;k++){
 const t=end-PI*k/72
 pts.push([-78-10.6*cos(t),rampHeight(t),70-10.6*sin(t)])
}
// Take the curved bridge through the north face, then walk down three turns.
// Route samples use the same angular subdivision as the physical ramp.
const gx=goddess.x
pts.push(...links[1].path.map(q=>point(q)),[-59.65,circle,75.65],[-59.39,circle,76.48],[-58.6,circle,77.1],[gx-1.4,circle,77.3],[gx-.54,circle,77.62],[gx,circle,78.38],[gx,circle,80.7])
for(let k=7*segments;k>=4*segments;k--)pts.push(helix(goddess,k*sector))
pts.push([gx,deck,80.7],[gx+.32,deck,79.74],[gx+1.25,deck,79.26],[gx+4.9,deck,79.26],[gx+5.84,deck,79.58],[gx+6.4,deck,80.48],[gx+6.4,deck,90.51],[gx+6.72,deck,91.19],[gx+7.36,deck,91.6],...links[2].path.map(q=>point(q)),W(-5),seat,W(6.8),W(7.4),W(9.65,0,16.85),...links[3].path.map(q=>point(q)),[33.5,9.1,80.39],[39.7,9.1,80.39],[44,9.1,79.2])
const distances=[0]
for(let i=1;i<pts.length;i++)distances.push(distances[i-1]+hypot(...pts[i].map((x,j)=>x-pts[i-1][j])))
const length=distances.at(-1)
function sample(d){
 const i=max(1,distances.findIndex(v=>v>=clamp(d,0,length))),t=(clamp(d,0,length)-distances[i-1])/(distances[i]-distances[i-1])
 return pts[i].map((x,j)=>pts[i-1][j]*(1-t)+x*t)
}
export const journey=(t,reverse=false)=>{
 const d=length*(reverse?1-t:t),s=reverse?-1:1
 const a=sample(d),b=sample(d+2*s),c=sample(d-.7*s)
 const [, ,pitch,yaw]=look(c,b)
 return [a[0],a[2],pitch*.8,yaw,.8,a[1]+eye]
}
// Slow down at the screening room. Look at the projection, then across
// the Yard, and turn back into the aisle before continuing the walk.
const stopAt=distances[pts.indexOf(seat)]/length,travel=length/3.15
export const durationSky=travel+12
export function guided(seconds,reverse=false){
 const t=reverse?1-stopAt:stopAt,s=seconds-travel*t
 if(s<0||s>12)return journey((seconds-(s>12?12:0))/travel,reverse)
 const rest=journey(t,reverse),pan=[...windowView]
 const mix=(a,b,t)=>{
   const k=clamp(t,0,1),smooth=k*k*(3-2*k)
   return a.map((x,i)=>{
     const d=b[i]-x
     return x+smooth*(i===3?atan2(sin(d),cos(d)):d)
   })
 }
 if(s<4.7)return mix(rest,movie,s/1.25)
 if(s<10)return mix(movie,pan,(s-4.7)/2.8)
 return mix(pan,rest,(s-10)/2)
}
