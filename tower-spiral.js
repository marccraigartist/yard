// The landing faces the street door. Each complete turn rises one storey.
// Plan angles increase towards +Z. Angles in the walking camera run the other way.
import {eye,clamp} from './max7-walk.js'
const {PI,atan2,sin,cos,hypot,abs,floor}=Math
export const turn=PI*2,segments=64,sector=turn/segments,landing=5*sector
export const core=1.72,rim=4.85,track=(core+rim)/2
const wrap=t=>atan2(sin(t),cos(t))
export function radial(T,t,r,y){
 const a=T.front+t
 return [T.x+r*cos(a),y,T.z+r*sin(a)]
}
export function elevation(T,t){
 const i=clamp(floor(t/turn),0,T.levels.length-2)
 const u=clamp((t-i*turn-landing)/(turn-2*landing),0,1)
 return T.levels[i]+(T.levels[i+1]-T.levels[i])*u
}
export const helix=(T,t,r=track)=>radial(T,t,r,elevation(T,t))
// Match an angular position to the nearest ramp vertically, including when
// adjacent storeys have different heights. A flat landing straddles angle 0.
function turnAt(T,angle,h,j){
 let best,err=Infinity
 for(let i=j-1;i<=j+1;i++){
   const t=clamp(i*turn+angle,-landing,(T.levels.length-1)*turn+landing)
   const e=abs(elevation(T,t)-h)+abs(wrap(t-angle))
   if(e<err){best=t;err=e}
 }
 return best
}
export function spiralStep(T,p,x,z,j){
 const a=p.x-T.x,b=p.z-T.z,u=x-T.x,v=z-T.z,r0=hypot(a,b),r=hypot(u,v)
 if(r>rim+.26&&r0>rim)return
 const q=wrap(atan2(v,u)-T.front),open=abs(q)<landing-.055
 const stop=(t,d,y,delta=0)=>{
   const [X,Y,Z]=radial(T,t,d,y)
   return [X,Z,Y+eye,delta]
 }
 if(r0>rim){
   // A full-width level threshold. The rest of the gallery has a continuous rail.
   if(open)return [x,z,T.levels[j]+eye]
   const a0=wrap(atan2(b,a)-T.front)
   if(r0<rim+.25&&abs(a0)<landing-.055)return stop(Math.sign(q)*(landing-.0551),r,T.levels[j])
   return stop(q,Math.max(r,rim+.26),T.levels[j])
 }
 const angle=wrap(atan2(b,a)-T.front),t=turnAt(T,angle,p.y-eye,j)
 const delta=atan2(a*v-b*u,a*u+b*v)
 const next=clamp(t+delta,-landing+.084,(T.levels.length-1)*turn+landing-.084)
 const exit=abs(wrap(next))<landing-.055
 // Avoid numerical drift when holding forward along the tangent. Follow
 // the curve without taking control of anyone walking out into the room.
 const radialStep=((u-a)*a+(v-b)*b)/(r0||1)
 const tangent=(a*v-b*u)/(r0||1)
 const follow=abs(tangent)>abs(radialStep)*1.08
 const width=follow&&abs(radialStep)<.15*abs(tangent)?r0:r
 const outside=exit?rim+.29:rim-.35
 return stop(next,clamp(width,core+.29,outside),elevation(T,next),follow?next-t:0)
}
// A one-level ride can be stopped anywhere and continued by hand.
export function spiralRide(T,p,j,dir){
 const u=p.x-T.x,v=p.z-T.z,angle=wrap(atan2(v,u)-T.front)
 const on=hypot(u,v)<=rim
 const start=on?turnAt(T,angle,p.y-eye,j):turn*j
 const dest=clamp(dir>0?floor((start+landing)/turn)+1:Math.ceil((start-landing)/turn)-1,0,T.levels.length-1)
 const dist=dest*turn-start,duration=abs(dist)*1.15+1.1
 const view=seconds=>{
   const k=clamp(seconds/duration,0,1)
   const f=(k<.12?k*k/.24:k>.88?.88-(1-k)**2/.24:k-.06)/.88
   const t=start+dist*f,[x,y,z]=helix(T,t)
   // Look slightly into the bend, then face the open exit at the next stop.
   const pivot=clamp((seconds-duration)/1.36,0,1)
   const out=pivot*pivot*(3-2*pivot)
   const yaw=-T.front-t-(dir>0?PI:0)+dir*(PI*.5*out-.14*sin(PI*f))
   return [x,z,(dir>0?.055:-.253)*(1-out)-.08*out,yaw,.78,y+eye]
 }
 return {view,t:0,to:duration+1.36,spiral:true}
}
