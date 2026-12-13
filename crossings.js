// Shared dimensions for floors, stairs, artwork and the free-walk camera.
import {deckY} from './link-route.js'
const {PI,abs,sin,cos,hypot,atan2,round,min,max}=Math,T=PI*2
const clamp=(x,a,b)=>max(a,min(x,b))
export const eye=1.67,ax=85.58,an=13.2,as=55.8,aw=ax-9.16,ae=ax+9.16,step=4.55
export const arkStairs=[[89.32,28,40],[92.52,40,28]]
export const bridgeY=z=>deckY+(step*2-deckY)*clamp((z+2)/(an+2),0,1)
export const inArk=(x,z)=>x>=aw&&x<=ae&&z>=an&&z<=as
export const bone=({x,y,z})=>abs(x-ax)<1.63&&z> -2&&z<67.04&&!inArk(x,z)&&abs(y-eye-bridgeY(z))<.32
export const arkAerial=[38,32.4,-.55,-1.605,.79,38]
export const arkEntry=[69.9,34.5,.18,-PI/2,.8,eye]
export const trackEnd=[ax,-3.96,.076,PI,.8,deckY+eye],scratchEnd=[ax,72,.05,0,.83,9.1+eye]
export function arkWalk(p,x,z){
 if(p.x<aw-.6||p.x>ae+.6||p.z< -2.8||p.z>68)return
 const inside=inArk(p.x,p.z),mid=abs(x-ax)<1.31
 if(!inside){
   // The two spans exist only at deck height. Both streets pass below.
   if(bone(p)||mid&&((p.z<=-2&&z> -2&&abs(p.y-eye-deckY)<.18)||
     (p.z>=67.04&&z<67.35&&abs(p.y-eye-step*2)<.18))){
     return [clamp(x,ax-1.29,ax+1.29),z,eye+bridgeY(z)]
   }
   if(!(abs(z-34.5)<1.73&&x>=aw&&p.x<aw))return
 }
 let n=inside?clamp(round((p.y-eye)/step),0,2):0
 if(n===2&&mid&&(z<an+.35||z>as-.35))return [x,z,eye+bridgeY(z)]
 if(n===0&&abs(z-34.5)<1.73&&x<aw+.35)return [x,z,eye]
 // Let the user slide around the benches without walking through them.
 for(const centre of [20.3,48.7]){
   const offset=ax-4.52
   if(abs(x-offset)<.76&&abs(z-centre)<2.58){
     if(abs(p.x-offset)>.759)x=offset+.76*Math.sign(p.x-offset)
     else z=centre+2.58*Math.sign(p.z-centre||1)
   }
 }
 x=clamp(x,aw+.32,ae-.32);z=clamp(z,an+.32,as-.32)
 for(const [j,[a,b,c]] of arkStairs.entries()){
   const t=(p.z-b)/(c-b),u=(z-b)/(c-b),d=abs(p.x-a)
   if(d<1.19&&t>0&&t<1&&abs(p.y-eye-(j+t)*step)<.1)
     return [clamp(x,a-.96,a+.96),z,eye+step*(j+clamp(u,0,1))]
   if((n!==j&&n!==j+1)||abs(x-a)>1.4||z<27.76||z>40.24)continue
   const start=n===j?b:c,end=n===j?c:b,dir=Math.sign(end-start)
   if((p.z-start)*dir<=0&&abs(x-a)<=1.05){
     if((z-start)*dir>0)return [clamp(x,a-.96,a+.96),z,eye+step*(j+clamp(u,0,1))]
   }else if((p.z-end)*dir>=0)z=end+dir*.24
   else if((p.z-start)*dir<=0)z=start-dir*.24
   else x=a+Math.sign(p.x-a||1)*1.4
 }
 return [x,z,eye+n*step]
}

export const bx=66.65,bz=-89.6,rise=4.1,roll=81.4,end=97,turn=.46
export const radius=h=>6.48+.112*h
export const radial=(a,r,h)=>[bx+r*sin(a),h,bz+r*cos(a)]
export const hRamp=t=>rise*(Math.floor(t/T)+clamp((t-T*Math.floor(t/T)-turn)/(T-2*turn),0,1))
export const handle=x=>rise*(2-clamp((x-75)/5,0,1))
export const stair=x=>rise*clamp((94.6-x)/7.2,0,1)
export const bucketEntry=[bx,-79.2,.29,0,.79,eye]
export const bucketFloor=i=>[bx,bz+5.86,.065,-1.13,.79,eye+i*rise]
export const toRoller=[bx+5.34,bz,-.08,-PI/2,.85,eye+rise*2]
export const rollerView=[82.8,bz-.58,.083,-1.8,.81,eye+rise]
export const exitView=[95.65,bz,.22,PI/2,.87,eye]
export const inBucket=(x,z)=>hypot(x-bx,z-bz)<6.55||x>bx&&x<roll&&abs(z-bz)<1.45||x>=roll&&x<end&&abs(z-bz)<4.44
export function bucketWalk(p,x,z){
 if(p.x<bx-9||p.x>98||p.z> -81.5)return
 const h=p.y-eye,r=hypot(p.x-bx,p.z-bz),a=atan2(p.x-bx,p.z-bz)
 const n=clamp(round(h/rise),0,3)
 // The enclosed stair under the roll opens towards the skate park.
 if(p.x>=roll&&h<rise+.2){
   const onSteps=p.x>=87.4&&p.x<=94.6&&abs(p.z-bz)<1.19&&abs(h-stair(p.x))<.18
   const below=h<.1&&!onSteps
   if(below&&!(p.x>94.59&&p.x<end&&p.z>bz-1.18&&p.z<bz+5.05))return
   if(onSteps||below&&x<94.6&&abs(z-bz)<.96||!below&&p.x<=87.41&&x>87.14&&abs(z-bz)<.96){
     return [x,clamp(z,bz-.95,bz+.95),eye+stair(x)]
   }
   if(below)return [clamp(x,94.61,96.72),max(bz-1,z),eye]
   if(abs(z-bz)<1.08&&x<roll+.3)return [x,z,eye+handle(x)]
   if(x>87.19&&x<94.81&&abs(z-bz)<1.36){
      if(p.x<=87.21)x=87.18
      else if(p.x>=94.79)x=94.82
      else z=bz+Math.sign(p.z-bz||1)*1.36
   }
   return [clamp(x,roll+.27,end-.28),clamp(z,bz-3.53,bz+3.53),eye+rise]
 }
 if(p.x>=bx+6.75&&p.x<roll&&abs(p.z-bz)<1.5&&abs(h-handle(p.x))<.22)
    return [x,clamp(z,bz-1.03,bz+1.03),eye+handle(x)]
 if(r>radius(n*rise)+.04){
   if(abs(x-bx)<1.3&&z>bz+5.9&&z<bz+6.91&&r<7.25)return [x,z,eye]
   return
 }
 const q=atan2(x-bx,z-bz),d=hypot(x-bx,z-bz)
 if(n===0&&abs(x-bx)<1.31&&z>bz+5.75)return [x,z,eye]
 if(n===2&&x>bx+6.68&&abs(z-bz)<1.03)return [x,z,eye+rise*2]
 // Unwrap the azimuth against the preceding eye height so the ramp is
 // continuous at north. The outer balustrade opens on every flat landing.
 const arc=r<4
 const t=a+T*round((h/rise)-a/T),delta=atan2(sin(q-a),cos(q-a))
 if(arc||d<4&&abs(q)<turn-.055){
   const v=clamp(t+delta,-turn,3*T+turn)
   const open=abs(atan2(sin(v),cos(v)))<turn-.055
   const [X,Y,Z]=radial(v,clamp(d,2.1,open?4.5:3.78),hRamp(v))
   return [X,Z,eye+Y,v-t]
 }
 const [X,,Z]=radial(q,clamp(d,abs(q)<turn-.045?3.9:4.23,radius(n*rise)-.42),0)
 return [X,Z,eye+rise*n]
}

// The guided walks follow the same decks and pitch as a free visitor.
// A stop on any frame leaves the visitor at a normal, walkable eye height.
export function boneTour(t,reverse=false){
 const z=-3.95+(reverse?1-t:t)*75.94
 const y=eye+bridgeY(z),sky=.22*Math.exp(-((z-(reverse?46:16))**2)/48)
 return [ax,z,.029+sky,reverse?0:PI,.79,y]
}
export function pasteTour(t){
 const lerp=(l,r,k)=>l+clamp(k,0,1)*(r-l),q=-PI/2
 if(t<4)return [bx,lerp(-79.55,bz+3,t/4),.087,q*clamp((t-2.4)/1.6,0,1),.79,eye]
 if(t<24){
   const a=(t-4)*T/10,[x,y,z]=radial(a,3,hRamp(a))
   return [x,z,.112,a+q+.24,.79,eye+y]
 }
 if(t<26)return [bx,lerp(bz+3,bz+5.35,(t-24)/2),.018,lerp(q+.24,-PI,(t-24)/1.45),.79,eye+rise*2]
 if(t<31){
   const a=(t-26)*PI/10,[x,,z]=radial(a,5.35,0)
   return [x,z,.023,lerp(-PI,q,clamp(t-26,0,1))+a*clamp((31-t)/1.8,0,1),.79,eye+rise*2]
 }
 if(t<44){
   const x=lerp(bx+5.35,95.68,(t-31)/13)
   return [x,bz,-.29*(Math.exp(-((x-76.8)**2)/10)+Math.exp(-((x-90)**2)/22)),q-.21*Math.exp(-((x-83)**2)/5),.79,eye+(x<roll?handle(x):stair(x))]
 }
 return [95.68,lerp(bz,bz+6.68,(t-45)/4),.015,lerp(q,-PI,t-44),.79,eye]
}
