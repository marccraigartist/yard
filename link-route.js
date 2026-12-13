// The high line has its own walking plane. The vaults beneath stay at grade.
// Car spacing, mural rectangles, camera positions and collision all use metres.
export const deckY=8.135, eyeY=1.67, railZ=-7, railEye=deckY+eyeY
export const half=97.46, cars=10, pitch=half*2/cars, width=1.188
export const first=92.36, last=95.02, midZ=5.28, landing=7.54, steps=24
export const trainKey=k=>k==='tlWorks'||k==='tlSidings'
const {abs,PI,min,max,atan2,hypot}=Math,cl=(a,b,c)=>min(c,max(b,a))
export const centreCar=i=>-half+(i+.5)*pitch
export const slot=x=>cl(Math.floor((x+half)/pitch),0,cars-1)
export const tlCam=[-99.59,12.87,.77,-.86,-.188]
export const sideKey=s=>s===1?'tlWorks':'tlSidings'
export const carView=(i,s)=>[centreCar(i),railZ+s*4.58,.195,s>0?0:PI,.68,railEye]
export const cabView=s=>[s*99.55,-5.08,.15,s*atan2(2.63,1.92),.626,railEye]
export const stairView=s=>[first*s,-1.28,.39,PI,.77,eyeY]
export const along=(s,side=1)=>[s*98.87,railZ+side*3.72,.108,s*atan2(11,side*2.46),.85,railEye]
export const crossView=[1.4,-70.5,-.253,PI,.427,26.55]
export const coachNo=x=>String(slot(x)+1).padStart(2,'0')
export const onDeck=({x,y,z})=>y>=deckY+.49&&y<deckY+4.7&&z>=-12&&z<=-2&&abs(x)<100
export const inStairs=(x,z)=>abs(x)>first-width-.33&&abs(x)<last+width+.33&&z>=-2&&z<landing+.32
export function height(x,z){
 const a=abs(x)
 if(z<=-2)return deckY
 if(z>=midZ)return deckY/2
 const f=cl(z/midZ,0,1)
 return deckY*(abs(a-first)<abs(a-last)?f:2-f)*.5
}
export const climbing=p=>inStairs(p.x,p.z)&&p.z> -2&&p.z<=landing&&
 (p.z>=midZ||abs(abs(p.x)-first)<width&&p.z>=0||abs(abs(p.x)-last)<width)&&abs(p.y-height(p.x,p.z)-eyeY)<.16
export function trackLabel(p){
 if(inStairs(p.x,p.z)&&!onDeck(p))return (p.x<0?'West':'East')+' stairs'
 if(!onDeck(p))return 'Train views'
 if(abs(p.x)>half)return (p.x<0?'West':'East')+' cab'
 return 'Coach '+coachNo(p.x)+(p.z>railZ?' · Works':' · Sidings')
}
export function trackWalk(p,x,z){
 const s=p.x<0?-1:1,b=abs(p.x),a=abs(x),pad=.26,w=width-pad
 const leg=(c,z)=>[s*cl(a,c-w,c+w),z,eyeY+height(c,z)]
 if(onDeck(p)){
   if(z> -2&&abs(a-last)<=w)return leg(last,z)
   const a1=cl(x,-99.6,99.6),outside=abs(p.x)>=half+.53
   z=cl(z,-11.62,abs(a-last)<=w||abs(x-85.58)<1.31?-2:-2.31)
   // Slide along the coach sides, allowing a path round either cab.
   if(abs(a1)<half+.53&&abs(z-railZ)<1.74){
     if(outside&&abs(p.z-railZ)<1.74)return [s*(half+.53),z,p.y]
     z=railZ+Math.sign(p.z-railZ)*1.74
   }
   return [a1,z,p.y]
 }
 if(climbing(p)){
   if(p.z>=midZ+.25){
     if(z<midZ+.25){
       if(abs(a-first)<=w)return leg(first,z)
       if(abs(a-last)<=w)return leg(last,z)
       z=midZ+.25
     }
     return [s*cl(a,first-w,last+w),min(z,landing-pad),eyeY+deckY/2]
   }
   if(abs(b-first)<width&&z<0)return [s*cl(a,first-w,first+w),z,eyeY]
   return leg(abs(b-first)<width?first:last,z)
 }
 if(inStairs(x,z)&&abs(a-first)<w&&p.z<=0&&z>=0&&p.z>=-1.98&&p.y<3.1)return leg(first,z)
 return null
}
// An optional trip along a side, at standing height. Tap to take over at any time.
export const passDuration=48
export function passView(t,s=1){
 const a=cl(t/passDuration,0,1),u=a-Math.sin(2*PI*a)*.057
 return [s*(-96.7+193.4*u),railZ+s*4.46,.195,(s>0?0:PI)-.29*Math.sin(2*PI*a),.67,railEye]
}
