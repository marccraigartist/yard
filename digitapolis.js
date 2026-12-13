// The Earth Rites / DIGITAPOLIS. One physical deck between two independent
// helical coordinates. Distances in this module are in yard metres.
import {chile,alaska,north,south,deck} from './rites.js'
const X=-80,mid=(north+south)*.5,half=1.98
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const pairCam=[-34,30,mid,PI/2,-.29]
export const onBridge=(x,y,z)=>abs(x-X)<2.08&&z>=north+10.6&&z<=south-10.6&&y>20.95&&y<23.15
export const inAlaska=(x,y,z)=>alaska.atRites(x,z,y)||x< -57&&x> -99&&z< -70&&y<24
export const bridgeViews={
 crossing:[X,south-8.28,.01,0,.73,21.67],
 sky:[X,mid,-.076,0,.69,21.67],
 skyline:[X-.82,mid,-.2,-PI/2+.39,.68,21.67],
 paired:[-58.2,mid,.57,PI/2,.69,2.65],
 reverse:[X,north+8.28,.01,PI,.73,21.67],
 anchorage:[-47.35,-54.5,-.298,Math.atan2(32.65,27.5),.78,28.1]
}
export function pairedWalk(p,x,z){
 // A crossing can only begin from the uppermost flat landing. The yard
 // directly underneath the span remains walkable at ground level.
 if(onBridge(p.x,p.y,p.z))return [clamp(x,X-1.60,X+1.60),z,21.67,0]
 const g=p.z<mid?alaska:chile
 const [u,v,h]=g.ritesWalk(p,x,z)
 const a=g.spiralAngle(p.x,p.y,p.z),b=g.spiralAngle(u,h,v)
 const delta=a>0&&b>0&&abs(b-a)<.05?b-a:0
 return [u,v,h,delta]
}

// Guided traversal uses the same positions as walking. Two quarter turns
// blend the tangents into a northbound straight, easing the view around
// each corner. Position and heading are continuous through both portals.
const R=8.12,B=1.82,arc=B*PI/2,turn=Math.asin(B/R)
const A=(chile.endAngle-turn)*R,H=R*cos(turn)
const L=south-north-2*(H+B),C=A+2*arc+L
export const routeLength=C+(alaska.endAngle-turn)*R
export const crossStart=A-4.8,crossEnd=C+6
function routePoint(d){
 if(d<=A)return chile.spiralView(Math.max(0,d/R))
 if(d>=C)return alaska.spiralView(Math.max(0,(routeLength-d)/R),-1)
 const a=clamp((d-A)/B,0,PI/2),b=clamp((d-A-arc-L)/B,0,PI/2)
 return [X+B*(sin(a)-cos(b)),south-H-B*(1-cos(a))-clamp(d-A-arc,0,L)-B*sin(b),0,0,.8,21.67]
}
export function routeView(d,dir=1){
 const v=routePoint(d)
 const p=routePoint(Math.max(0,d-1.08)),q=routePoint(Math.min(routeLength,d+1.08))
 const t=clamp(Math.max(A-d,d-C)/6,0,1)
 // Keep the open rotunda in frame, look straight ahead through the glass.
 const w=t*t*(3-2*t),side=d<A?1:-1
 v[3]=Math.atan2(dir*(p[0]-q[0]),dir*(p[1]-q[1]))-side*dir*w*.47
 v[2]=(.088*side*dir+.035)*w-(1-w)*(.08+.052*Math.cos((d-A-arc-L/2)*PI/(L+arc*2)))
 v[4]=.714+.067*w
 return v
}
export function bridgeMaterials(canvas){
 const tiles=[]
 function sign(text,caption,tone,width=1536,height=260){
   const t=canvas(width,height),c=t.getContext('2d');tiles.push(t)
   c.fillStyle='#101f29';c.fillRect(0,0,width,height)
   const type=(label,y,size,span,col)=>{
     c.save();c.textAlign='center';c.textBaseline='middle'
     c.font='800 '+size+'px Barlow';c.fillStyle=col
     c.translate(width/2,y);c.scale(span/c.measureText(label).width,1)
     c.fillText(label,0,0);c.restore()
   }
   type(text,caption?height*.36:height*.47,height*(caption?.72:.94),width*.895,'#f5ffff')
   if(caption)type(caption,height*.822,height*.207,width*.89,tone)
   c.fillStyle=tone;c.fillRect(0,height-8,width,8)
 }
 sign('DIGITOPOLIS','','#70ebff',2048,235)
 sign('DIGITOPOLIS','ANCHORAGE    /    M9.2     +     DESCEND','#86efff')
 sign('DIGITOPOLIS','VALDIVIA    /    M9.5     +     DESCEND','#ffae72')
 sign('DIGITOPOLIS','GLASS CROSSING    /    ANCHORAGE    M9.2','#86efff')
 sign('DIGITOPOLIS','GLASS CROSSING    /    VALDIVIA    M9.5','#ffae72')
 for(const colour of ['#ffae72','#86efff']){
   const t=canvas(1024,240),c=t.getContext('2d');tiles.push(t)
   c.fillStyle='#101f29';c.fillRect(0,0,1024,240)
   c.textBaseline='middle';c.fillStyle='white';c.font='800 107px Barlow'
   c.fillText('SPIRAL DOWN',40,115,637)
   c.strokeStyle=colour;c.lineWidth=24
   for(let x=735;x<935;x+=86){
     c.beginPath();c.moveTo(x,61);c.lineTo(x+58,120);c.lineTo(x,179);c.stroke()
   }
 }
 return tiles
}

export function buildCrossing(E){
 const {quad,box,tube,names,targets}=E
 const near=south-11.08,far=north+11.08,len=near-far,n=12,pitch=len/n
 const ink=[.079,.137,.176],metal=[.26,.37,.415],steel=[.48,.59,.64],pale=[.91,.955,.97],white=[1,1,1]
 const lit=[.78,1.04,1.13],hot=[1.2,.56,.236],ice=[.22,.954,1.2]
 const blend=t=>hot.map((k,i)=>k+(ice[i]-k)*t)
 const node=(x,y,z)=>[X+x,deck+y,z]
 const bar=(x,y,z,w,h,d,col=ink)=>box(...node(x,y,z),w,h,d,80,col,27)
 const panel=(points,mat,col=white,type=27,key='',plan)=>quad(...points,mat,col,type,key,[0,0,1,1],plan)
 const front=(z,side,w,y,h,mat)=>panel([node(-w*side,y,z),node(w*side,y,z),node(w*side,y+h,z),node(-w*side,y+h,z)],mat)
 for(const s of [1,-1]){
   const z=s>0?near:far
   // Cut a lined reveal through the folds. Flush returns overlap the
   // curved reveal slightly to eliminate a slit at the spherical jamb.
   const key=s===1?'erLink':'dgLink'
   names[key]=s===1?'Chile · bridge portal':'Anchorage · bridge portal'
   targets[key]=[1.03,1.5]
   bar(0,-.143,z-s*.89,4.36,.268,2.19,metal)
   bar(0,2.985,z-s*.86,4.36,.28,2.24,ink)
   bar(0,2.72,z-s*.02,4.35,.624,.6,ink)
   front(z+s*.30,s,1.81,2.445,.54,s===1?138:139)
   bar(0,2.72,z-s*1.913,3.93,.624,.145,ink)
   front(z-s*2,-s,1.81,2.445,.54,s===1?137:136)
   for(const k of [-1,1]){
     const left=k*2.07
     bar(left,1.42,z-s*.89,.26,2.92,2.13,metal)
     bar(k*1.93,1.33,z,.128,2.68,.24,ink)
     bar(k*1.858,1.25,z,.039,2.5,.15,s===1?ice:hot)
     const a=z-s*(k*s>0?.14:1.915),b=z-s*(k*s>0?1.915:.14)
     panel([node(k*1.934,0,a),node(k*1.934,0,b),node(k*1.934,2.8,b),node(k*1.934,2.8,a)],80,pale,27,key,[k>0?0:1.775,0,k>0?1.775:3.55,2.8])
   }
   // External fascia, readable from the sidings and from the west wall.
   bar(s*2.092,-.454,mid,.125,.976,9.12,ink)
   const xx=s*2.16
   panel([node(xx,-.902,mid+s*4.44),node(xx,-.902,mid-s*4.44),node(xx,-.018,mid-s*4.44),node(xx,-.018,mid+s*4.44)],135)
 }
 // Continuous support trusses, raised cap rails and cool linear lights.
 for(const s of [-1,1]){
   bar(s*half,1.01,mid,.099,.088,len,ink)
   bar(s*1.88,1.043,mid,.105,.047,len,steel)
   bar(s*1.94,.116,mid,.142,.215,len,ink)
   bar(s*1.97,2.98,mid,.178,.151,len,ink)
   bar(s*1.83,2.941,mid,.059,.046,len,lit)
   bar(s*1.932,-.812,mid,.19,.166,len,metal)
   bar(s*1.95,-.047,mid,.225,.18,len,ink)
   bar(s*.73,-.025,mid,.095,.112,len,metal)
 }
 for(let j=0;j<=n;j++){
   const a=near-pitch*j,b=a-pitch,z=(a+b)/2
   const major=j%3===0,w=major?.136:.064
   bar(0,-.11,a,4.1,.205,w,metal)
   bar(0,2.998,a,4.11,.101,w,metal)
   for(const s of [-1,1]){
     bar(s*half,1.51,a,w,3.013,w,major?ink:metal)
     if(major)bar(s*1.904,2.55,a,.043,.66,.053,lit)
     if(j===n)continue
     tube(node(s*1.934,j%2?-.084:-.802,a),node(s*1.934,j%2?-.802:-.084,b),.061,3,metal,6)
     panel([node(s*1.99,.16,a),node(s*1.99,.16,b),node(s*1.99,3,b),node(s*1.99,3,a)],62,white,42)
     bar(s*1.34,-.105,z,1.225,.21,pitch-.013,pale)
     bar(s*1.76,.018,z,.069,.028,pitch-.018,blend(j/(n-1)))
     bar(s*.796,.006,z,.016,.01,pitch-.014,lit)
   }
   if(j===n)continue
   panel([node(-2,3,a),node(2,3,a),node(2,3,b),node(-2,3,b)],62,white,42)
   if(j<3||j>=n-3)bar(0,-.09,z,1.46,.20,pitch-.015,steel)
   else panel([node(-.74,.003,a),node(.74,.003,a),node(.74,.003,b),node(-.74,.003,b)],62,white,43)
 }
 // Wayfinding inlays on both landings, and towards each descending spiral.
 for(const s of [-1,1]){
   const base=s>0?south:north
   // Follow the rail's curve. The downhill tangent is on the right
   // when arriving from the bridge in either direction.
   const plaque=(u,y)=>node(-s*6.791*sin((u-.5)*.38),y,base-s*6.791*cos((u-.5)*.38))
   for(let j=0;j<8;j++){
     const a=j/8,b=(j+1)/8
     quad(plaque(a,.235),plaque(b,.235),plaque(b,.825),plaque(a,.825),s>0?140:141,white,27,'',[a,0,b,1])
   }
   for(let j=0;j<3;j++)for(const k of [-1,1]){
     const z=base-s*(9.53+.396*j),t=s>0?ice:hot
     panel([node(0,.015,z-s*.18),node(.49*k,.015,z+s*.069),node(.49*k,.015,z+s*.165),node(0,.015,z-s*.084)],80,t)
   }
 }
}
