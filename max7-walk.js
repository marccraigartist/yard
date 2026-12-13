// One common spatial definition for the model, collisions and the guided walk.
// +X east, -Z north. One diameter of rise per turn, from release to release.
// At radius R the equator is a floor, not a projection of the spiral.
export const centre=[-78,70], R=6, rise=2*R, base=.052, eye=1.67
const {PI,cos,sin,atan2,hypot,abs,min,max,round}=Math
export const tau=2*PI, interval=tau/12, end=3*tau
export const track=10.6, inside=9.1, outside=12.1, opening=1.42
export const mod=(x,d)=>((x%d)+d)%d, clamp=(v,a,b)=>max(a,min(b,v))
export const world7=(u,y,v)=>[centre[0]+u,y,centre[1]+v]
export const local7=(x,z)=>[x-centre[0],z-centre[1]]
export const rampHeight=t=>base+rise*t/tau
export const path=(t,r=track)=>[-cos(t)*r,-sin(t)*r]
export const rampPoint=(t,r=track,h=0)=>world7(-cos(t)*r,rampHeight(t)+h,-sin(t)*r)
export const floors=[0,1,2].map(i=>rampHeight(tau*(i+.5)))
// Invisible control points. Use an integer number of subdivisions per sector.
export const constraints=floors.map((_,i)=>Array.from({length:12},(_,j)=>{
 const t=interval*(12*i+j)
 return {b:1+(8+j)%12,t,p:rampPoint(t)}
}))
export const names7=['First circle','Second circle','Third circle']
const edge=R-.82,inner=inside+.28,outer=outside-.28
export const bridgeAngle=Math.asin(opening/inside)
export function bridgeHeight(i,r,v){
 // The tangent of the helix transitions to the flat room across a splayed sill.
 return floors[i]+clamp((r-R)/(inside-R),0,1)*Math.asin(clamp(v/r,-1,1))*rise/tau
}
export const floorIndex=y=>clamp(round((y-eye-floors[0])/rise),0,2)
export const nearSeven=(x,z)=>hypot(...local7(x,z))<17.6
export const plot7=(x,z)=>hypot(...local7(x,z))<13.85
export const inSeven=(x,z,y)=>nearSeven(x,z)&&y<=base+3*rise+eye+.1
function theta(u,v,height){
 const start=atan2(-v,-u)
 return start+tau*round((height-base)/rise-start/tau)
}
export function room7([x,z,,,zoom,y]){
 const [u,v]=local7(x,z),r=hypot(u,v)
 if(y>60)return 'Looking down'
 if(y>39)return 'Shadow'
 if(!plot7(x,z))return 'Gallery guide'
 if(y<1.8)return u<0&&Math.abs(u+track)<1.6&&v>=-.3?'Ramp entrance':'Forecourt'
 if(r<inside-.01)return names7[floorIndex(y)]
 if(u>0&&abs(v)<opening&&r<outside+.1)return 'Bridge '+(floorIndex(y)+1)
 if(y>base+3*rise+eye-.26)return 'Shadow lookout'
 return 'Glass helix'
}
// Resolve the turn from the visitor's prior height, never from a wrapped
// angle alone. This also lets one walk underneath the ramp at ground level.
export function sevenWalk(p,x,z){
 const [a,b]=local7(p.x,p.z),[u,v]=local7(x,z),r=hypot(u,v),r0=hypot(a,b),h=p.y-eye
 const t0=theta(a,b,h),i=floorIndex(p.y)
 const ret=(x,z,h,d=0)=>[centre[0]+x,centre[1]+z,h+eye,d]
 const onDeck=r0<inside+.002&&abs(h-floors[i])<.45
 const onRibbon=r0>=inside-.002&&r0<=outside+.02&&t0>=-.001&&t0<=end+.001&&abs(h-rampHeight(t0))<.24
 const gate=opening-.27
 if(!onDeck&&!onRibbon){
   if(h>1.1)return [x,z,p.y,0]
   if(a<0&&u<0&&b>=0&&v<=0&&r>inside&&r<outside)return ret(...path(atan2(-v,-u),clamp(r,inner,outer)),rampHeight(atan2(-v,-u)))
   // Protect the first two metres of headroom and the foot of the sphere.
   if(r<4.73)return ret(u*4.73/(r||1),v*4.73/(r||1),0)
   if(v<0&&u<0&&atan2(-v,-u)<1.32&&r>inside-.24&&r<outside+.24){
     const k=r0<track?inside-.24:outside+.24
     return ret(u*k/r,v*k/r,0)
   }
   return ret(u,v,0)
 }
 if(onDeck){
   if(r<=edge)return ret(u,v,floors[i])
   if(u>0&&(abs(v)<gate||a>0&&abs(b)<=gate+.001&&r0>edge+.001)){
     const w=clamp(v,-gate,gate),d=hypot(u,w)
     return ret(u,w,bridgeHeight(i,d,w))
   }
   return ret(u*edge/r,v*edge/r,floors[i])
 }
 const delta=atan2(a*v-b*u,a*u+b*v),t=t0+delta
 if(t< -1e-7)return ret(u,v,0)
 if(t>end-.022)return ret(...path(end-.022,clamp(r,inner,outer)),rampHeight(end-.022),end-.022-t0)
 const throat=u>0&&abs(v)<gate
 if(throat&&r<inside)return ret(u,v,bridgeHeight(i,r,v))
 // Remove the small outward error of stepping along a tangent on
 // each frame. Deliberate lateral input still moves across the ribbon.
 const radial=((u-a)*a+(v-b)*b)/r0
 const d=clamp(abs(radial)<1e-7?r0:r,throat?inside:inner,outer)
 return ret(...path(t,d),rampHeight(t),abs(a*u+b*v)>0&&abs(a*v-b*u)>r0*abs(r-r0)?delta:0)
}
// Camera views use [x, z, pitch, yaw, zoom, eye height]. Venue cameras
// use the original YARD format [x, eye height, z, yaw, pitch].
export function view(u,v,h,yaw,pitch=.04,zoom=.79){
 return [centre[0]+u,centre[1]+v,pitch,yaw,zoom,h+eye]
}
export const maxCam=[-36,25,43,atan2(42,-27),-.07]
export const streetView=view(-track,4.4,0,0,.20)
export const planView=view(0,0,67,-PI/2,-1.56,.85)
export const shadowView=view(18.6,2.4,44.08,atan2(18.6,2.4),-.219,1.015)
export const peakView=view(...path(end-.11),rampHeight(end-.11),-PI/2+.11,.413,.68)
export const diskView=i=>view(4.74,.04,floors[i],PI/2,-.08,.73)
export const thresholdView=i=>view(track,0,floors[i],PI/2,-.073,.72)
export const footView=view(16,2,0,atan2(16,2),.46,.694)
export const rampView=t=>view(...path(t),rampHeight(t),-t-.18,.115,.76)
export const landmarks=[['From the yard',null],['At the foot',footView],['Ramp entrance',streetView],['Looking down',planView],['Shadow lookout',peakView],['Shadow',shadowView]]
// A continuous eye-level journey, including crossing the threshold of
// each disk. Every pause is also a valid place to start walking by hand.
const clips=[]
let time=0
function add(sec,fn){
 clips.push({start:time,stop:time+sec,fn});time+=sec
}
const ease=t=>t*t*(3-2*t)
const shot=(t,yaw,pitch)=>view(...path(t),rampHeight(t),yaw,pitch,.74)
add(1.4,t=>view(-track,4.4*(1-t),base*t,0,.2-.08*t,.74))
function follow(a,b){
 add((b-a)*track/3.65,s=>{
   const t=a+(b-a)*s,f=ease(s)
   const drift=.35*sin(PI*s)+.12*sin(2*PI*s)
   return shot(t,-t-drift,.12+.105*sin(2*PI*f))
 })
}
const halves=[]
for(let i=0;i<3;i++){
 const t=constraints[i][6].t,dir=-t-PI/2
 follow(t-PI,t)
 add(1.55,u=>shot(t,-t-PI/2*ease(u),.12-.095*ease(u)))
 halves.push(time)
 add(4,s=>view(track-(track-1.02)*s,0,floors[i],dir,.025+.22*ease(s)-.105*sin(PI*s),.74))
 add(3.75,s=>view(1.02,0,floors[i],dir-PI*ease(s),.245+.72*sin(PI*s)-.325*ease(s),.74))
 add(4,s=>view(1.02+(track-1.02)*s,0,floors[i],dir-PI,-.08-.16*sin(PI*s),.74))
 add(1.55,u=>shot(t,dir-PI-PI/2*ease(u),-.08+.20*ease(u)))
 follow(t,i===2?end-.11:t+PI)
}
add(2.6,s=>view(...path(end-.11),rampHeight(end-.11),-end+.11-PI/2*ease(s),.12+.293*ease(s),.74-.06*ease(s)))
export const duration7=time
export function ride7(t){
 const c=clips.find(c=>c.stop>=t)||clips.at(-1)
 return c.fn(clamp((t-c.start)/(c.stop-c.start),0,1))
}
