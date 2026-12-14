import {tools,ink,snow,tau} from './sculpt.js'
import {gallery} from './gallery.js?v=link1'
// A four-storey party monster with a crown of salvaged neon pipes.
// The colourful ceramic facing sits beneath every existing paint layer.
export function buildChunk(E){
 const {orb,sweep,rect,rod,curve}=tools(E),{x:X,z:Z}=gallery
 const cyan=[.06,1.15,1.36],pink=[1.34,.058,.44],lime=[.68,1.26,.067],gold=[1.38,.93,.048],violet=[.54,.14,1.29],ice=[1.29,1.27,1.18]
 const c=[cyan,pink,lime,gold,violet],p=(x,y,d)=>[X+x,y,Z+d]
 const gum=(a,b,d,e,r,col)=>sweep(curve(p(...a),p(...b),p(...d),p(...e)),r,col,24,17,2,10)
 const dot=(x,y,z,r,col)=>orb(p(x,y,z),r,r,r,col,17,12)
 for(let [i,y] of [4.82,8.23,12.04,16.44].entries()){
    const shift=i%2?.43:-.43
    // Leave a clear gap in the western neon belt at the upper doorway.
    const belt=(h,z,w,t,d,col,k=20)=>{
      const piece=(a,b,l,r)=>rect(...p((a+b)/2,h,(l+r)/2),b-a,t,r-l,col,k)
      const l=shift-w/2,r=shift+w/2
      // Follow the brick skins so the band never crosses a gallery floor.
      const near=z+d/2,far=z-d/2
      piece(l,r,-.115,near)
      piece(l,r,far,-21.89)
      piece(7.89,r,-21.89,-.115)
      if(i)piece(l,-7.89,-21.89,-.115)
      else{
        piece(l,-7.89,-21.89,-8.54)
        piece(l,-7.89,-5.96,-.115)
      }
    }
    belt(y,-10.36,17.07,.54,23.44,ink)
    belt(y+.079,-10.31,17.17,.29,23.48,c[i],17)
    for(let j=0;j<13;j++)dot(-7.5+1.25*j+shift,y+.1,1.47,.112,c[(j+3)%5])
 }
 for(let s of [-1,1]){
   // A mouth around the real doorway. All teeth are clear of the threshold.
   gum([s*1.76,.07,.56],[s*4,1.51,.85],[s*3.17,3.09,.81],[s*.04,3.03,.74],.47,pink)
   gum([s*1.87,.04,.51],[s*4.49,1.62,.75],[s*3.3,3.39,.56],[s*.1,3.29,.56],.51,ink)
   sweep(curve(p(s*1.92,3.09,1.17),p(s*2.1,2.32,1.32),p(s*1.89,2,1.24),p(s*1.81,1.77,1.28)),t=>.368*(1-t)+.022,s>0?gold:ice,12)
   dot(s*6.67,5.83,.51,.89,s<0?lime:gold)
   const x=s<0?-3.64:2.84,y=s<0?14.27:14.9,r=s<0?2.31:2.92
   orb(p(x,y,.47),r+.32,r+.32,1.13,ink,17,22)
   orb(p(x,y,.83),r,r,1.34,ice,17,24)
   const u=x+.64*s,v=y-.26*s
   orb(p(u,v,2.01),r*.63,r*.63,.39,s<0?cyan:pink,17,22)
   orb(p(u,v,2.265),r*.44,r*.44,.32,ink,17,20)
   dot(u-.36,v+.32,2.55,.329,ice)
   dot(u+.25,v-.32,2.57,.12,ice)
   for(let i=0;i<4;i++){
     const a=(i-1.5)*.39
     rod(p(x+Math.sin(a)*r,y+Math.cos(a)*r,.6),p(x+Math.sin(a)*(r+1.03),y+Math.cos(a)*(r+1.03),.71),.131,ink)
   }
   // Hose loops and offset rooftop pom-poms
   gum([s*5.3,16.5,-3],[s*10.8,22.4,-2.48],[s*4.44,23.6,-1.45],[s*4.96,20.24,-1],.62,s<0?pink:cyan)
   dot(s*4.96,20.24,-1,.89,s<0?gold:lime)
   for(let i=0;i<6;i++){
     const a=i*3.3
     dot(s*(6.64+.61*Math.cos(i)),17.1+(i%3)*1.36,-3.4-a,1.06,c[(i+(s+1))%5])
   }
 }
 // Tilted coronet with hand-cut points and a striped brim.
 const head=(t,h,r)=>p(-.7+Math.sin(t)*r+.27*h,16.37+h-.23*Math.sin(t)*r,-3.5+Math.cos(t)*r)
 for(let j=0;j<12;j++){
   const t=j*tau/12,b=t+tau/12
   for(let i=0;i<2;i++){
     const a=t+i*tau/24,v=i?b:t+tau/24
     for(const [lo,hi,r,c] of [[0,2,3,ink],[.3,1.43,3.1,pink],[1.75,2.04,3.15,gold],[2.04,5.36,3.16,gold]]){
       const high=x=>head(x,hi===5.36&&(x===t||x===b)?2.06:hi,r+(hi>3?1.16:0))
       E.quad(head(a,lo,r),head(v,lo,r),high(v),high(a),59,c,17)
     }
   }
   orb(head(t+tau/24,5.33,4.31),.33,.33,.33,c[j%5])
   orb(head(t,.87,3.18),.39,.39,.39,cyan)
 }
 for(let j=0;j<9;j++){
   const x=-7.28+j*1.78,r=.135+.11*(1+Math.sin(j*2.4)),l=.47+.39*Math.cos(j)
   rod(p(x,8.3,1.35),p(x,8.11-l,1.35),r,c[j%5]);dot(x,8.11-l,1.35,r,c[j%5])
 }
}
