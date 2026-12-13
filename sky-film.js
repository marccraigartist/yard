import {local,deck} from './sky-route.js'
// The permanent moving light study in the screening room.
let screen,last=-1,frame=0,still=false,started=false,force=true
export function skyMaterials(canvas){
 screen=canvas(768,432)
 draw(0)
 function plate(title,bg,fg,w=1024,h=152,face='800 102px "Barlow Condensed",sans-serif'){
   const c=canvas(w,h),g=c.getContext('2d')
   g.fillStyle=bg;g.fillRect(0,0,w,h)
   g.fillStyle=fg;g.font=face;g.textAlign='center';g.textBaseline='middle';g.fillText(title,w/2,h*.53,w*.923)
   return c
 }
 const sign=s=>plate(s,'#101419','#f1fbff')
 const floor=(n,g)=>plate((g?'GODDESS':'ITVOIDS')+'    /    '+('0'+(n+1)).slice(-2),g?'#612038':'#101419',g?'#ffdda3':'#b9faff',744,180)
 return [screen,plate('I T V O I D S','#07090d','#edfaff',844,152),
 plate('T H E   G O D D E S S   G A L L E R Y','#501631','#ffe6b5',1536,138,'600 76px Georgia,serif'),
 sign('SPIRAL'),
 sign('THE YARD   /   EXIT'),sign('SFVFS    /    GLASS BRIDGE'),sign('AT-AT    /    CINEMA'),
 sign('AT-AT   /   CINEMA'),sign('SCRATCH   /   14'),
 ...Array.from({length:9},(_,i)=>floor(i,false)),...Array.from({length:8},(_,i)=>floor(i,true))]
}
// Original silent 18-second moving light study.
function draw(t){
 const g=screen.getContext('2d'),tau=2*Math.PI
 const {cos,sin}=Math
 g.fillStyle='#07081c';g.fillRect(0,0,768,432)
 g.save();g.translate(384,216);g.scale(.92,.81)
 g.globalCompositeOperation='lighter'
 for(let i=0;i<104;i++){
   const a=i/104,b=t*tau+a*5.7
   const h=188+a*165+43*sin(t*tau)
   g.strokeStyle='hsla('+h+',93%,61%,.69)'
   g.lineWidth=1.44
   g.beginPath()
   for(let j=0;j<=96;j++){
     const u=j/96*tau,x=217*cos(u),y=105*sin(u),z=44*sin(u*3+b*2)
     const c=cos(b*.5),s=sin(b*.5)
     const m=sin(b+u)*.37+.65
     g.lineTo(x*c-y*s+107*sin(b),m*(x*s+y*c)+z*.79)
   }
   g.stroke()
 }
 g.restore()
}
export const filmPaused=()=>still
export function toggleFilm(){still=!still;last=-1;force=true}
export function refreshFilm(p,rate){
 const [u,v]=local(p.x,p.z)
 if(Math.abs(u)>8.1||Math.abs(v)>3.15||Math.abs(p.y-deck-1.67)>2.25){
    started=false;last=-1;return false
 }
 const now=performance.now()
 if(!force&&started&&(now-last<1000/rate||still))return false
 started=true;force=false
 if(!still&&last>=0)frame+=Math.min(140,now-last)
 last=now;draw(frame%18000/18000)
 return true
}
