// Woodland and Chopperchunky Floor 2 share a crossing just above the yard.
// Use the finished levels of each room, including their different floor finishes.
export const linkZ=-82.65
const west=-26.6,east=-20.68,radius=1.19,limit=.94
const lo=west-.55,hi=east+.48
const fraction=x=>Math.max(0,Math.min(1,(x-west)/(east-west)))
const deck=x=>4.245-.119*fraction(x)
export const fromMap=[-29.5,linkZ,-.083,-Math.PI/2,.86,5.87]
export const fromChopper=[-17.76,linkZ,-.06,Math.PI/2,.86,5.77]
export function onGangway(p){
 return p.x>=lo&&p.x<=hi&&Math.abs(p.z-linkZ)<=limit+.0001&&Math.abs(p.y-5.82)<.11
}
export function gangwayWalk(p,x,z){
 if(Math.abs(p.y-5.82)>.11)return
 if(!onGangway(p)){
   if(Math.abs(z-linkZ)>limit||!(p.x<lo&&x>=lo||p.x>hi&&x<=hi))return
 }
 const h=5.87-.1*fraction(x)
 return [x,Math.min(linkZ+limit,Math.max(linkZ-limit,z)),h]
}
let sign
export function gangwaySigns(canvas,index){
 sign=index
 const c=canvas(1024,256),g=c.getContext('2d')
 g.fillStyle='#13212a';g.fillRect(0,0,c.width,c.height)
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fcfdfa'
 g.font='bold 72px Arial, sans-serif'
 g.fillText('↑   CHOPPERCHUNKY',512,64)
 g.fillText('↑   MIND THE MAP',512,192)
 return c
}
export function buildGangway({quad,box}){
 const steel=[.085,.153,.187],alloy=[.58,.68,.72],ice=[1.19,1.3,1.35],glass=[.56,.84,.93]
 const pt=(x,y,z)=>[x,deck(x)+y,linkZ+z]
 const pane=(...points)=>quad(...points,62,glass,42)
 const span=(a,b,y,z,h,d,col,k=27)=>{
   const face=(i,j,l,m)=>quad(pt(a,i,j),pt(b,i,j),pt(b,l,m),pt(a,l,m),80,col,k)
   face(y,z,y+h,z);face(y+h,z,y+h,z+d);face(y+h,z+d,y,z+d);face(y,z+d,y,z)
 }
 // Paired stringers, luminous guidance lines and a continuous handrail.
 for(const s of [-1,1]){
   const z=s*radius
   span(west,east,-.235,z-.097,.26,.194,steel)
   span(west,east,-.069,z-.113,.034,.226,alloy)
   span(west,east,.002,s*1.047-.025,.008,.05,ice,41)
   span(west,east,2.952,z-.089,.143,.178,steel)
   span(west,east,2.934,z-.058,.018,.116,ice,41)
   span(west,east,1.02,s*1.127-.045,.077,.09,steel)
   span(west,east,1.097,s*1.127-.045,.014,.09,alloy)
 }
 for(let j=0;j<=5;j++){
   const a=west+j*(east-west)/5,b=west+(j+1)*(east-west)/5
   const beam=(y,z,w,h,d,col)=>box(...pt(a,y,z),w,h,d,80,col,27)
   for(const s of [-1,1])beam(1.51,s*radius,.069,3.02,.1,steel)
   beam(3.024,0,.074,.118,2.48,steel)
   beam(-.103,0,.075,.188,2.48,steel)
   beam(-.002,0,.036,.012,2.28,alloy)
   if(j===5)break
   for(const z of [-radius,radius])pane(pt(a,0,z),pt(b,0,z),pt(b,3,z),pt(a,3,z))
   pane(pt(a,3,-radius),pt(b,3,-radius),pt(b,3,radius),pt(a,3,radius))
   quad(pt(a,0,radius),pt(b,0,radius),pt(b,0,-radius),pt(a,0,-radius),62,glass,43)
 }
 for(const [x,s,v] of [[west,-1,.5],[east,1,0]]){
   const corner=(h,z)=>pt(x+s*.097,h,s*z)
   box(...pt(x,2.893,0),.177,.386,2.44,80,steel,27)
   quad(corner(2.74,1.16),corner(2.74,-1.16),corner(3.03,-1.16),corner(3.03,1.16),sign,[1,1,1],27,'',[0,v,1,v+.5])
 }
}
