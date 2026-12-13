import {core,rim,segments,sector,radial,elevation} from './tower-spiral.js'
import {tools,ink,brass,snow,ivory} from './sculpt.js'

// A square floor cut around a circular well, with a ribbon rising through it.
// The return edge of each floor and the ramp both have independent glass guards.
export function atrium(E,T,top){
 const {levels,l,r,n,s,x,z}=T,tech=T.id==='it'
 const {quad}=E,{rect,rod,sign}=tools(E)
 const edge=tech?ink:brass,glow=tech?[.66,1.31,1.48]:ivory
 const base=tech?[1.025,1.052,1.086]:[1.089,1.013,.933]
 const white=tech?[1.03,1.061,1.08]:[1.068,1.033,.983]
 const fascia=tech?[.67,.735,.789]:[.925,.764,.635]
 const finish=tech?[.3,.38,.44]:[.6,.236,.206]
 const pt=(i,d,h)=>radial(T,i*sector,d,h+.013)
 const skin=(a,b,c,d,col,k=26)=>quad(a,b,c,d,k===47?62:59,col,k)
 const X=(i,y)=>pt(i,rim/Math.max(Math.abs(Math.cos(i*sector)),Math.abs(Math.sin(i*sector))),y)
 const band=(i,r,h,R,H,c,k)=>skin(pt(i,r,h),pt(i+1,r,h),pt(i+1,R,H),pt(i,R,H),c,k)
 const N=segments,lip=5
 for(const [j,y] of levels.entries()){
   const end=levels[j+1]??top
   function slab(a,b,f,g){
     const tile=(h,col)=>skin([a,h,g],[f,h,g],[f,h,b],[a,h,b],col)
     tile(y+.013,base);tile(end-.227,white)
   }
   slab(l,n,r,z-rim);slab(l,z+rim,r,s)
   slab(l,z-rim,x-rim,z+rim);slab(x+rim,z-rim,r,z+rim)
   for(let i=0;i<N;i++){
     for(const [h,c] of [[y,base],[end-.24,white]])
       skin(X(i,h),X(i+1,h),pt(i+1,rim,h),pt(i,rim,h),c)
     band(i,rim,y,rim,y-.24,fascia)
     if(i>=lip&&i<N-lip){
       band(i,rim+.025,y+.04,rim+.025,y+1.02,snow,47)
       band(i,rim+.025,y,rim+.025,y+.086,finish)
       band(i,rim+.025,y+1.02,rim+.025,y+1.071,edge,20)
       band(i,rim-.012,y+1.071,rim+.066,y+1.071,edge,17)
       if((i-lip)%3===0)rod(pt(i,rim+.025,y),pt(i,rim+.025,y+1.04),.021,edge,4)
     }
     band(i,rim+.19,y+.004,rim+.218,y+.004,finish)
     band(i,rim+.176,end-.244,rim+.257,end-.244,glow,4)
   }
   // Flush inlaid chevrons at the two ends of each flat landing.
   for(const d of [-1,1]){
     if(d<0&&!j||d>0&&j===levels.length-1)continue
     for(const m of [2.8,3.8]){
       const p=(i,v)=>pt(d*(i+m),v,y+.012)
       for(const side of [-1,1])skin(p(0,3.2+.44*side),p(.21,3.2+.44*side),p(.82,3.2),p(.55,3.2),finish)
     }
   }
   // The visitor reads the number head-on, above the well, when arriving.
   const plaque=(v,d)=>[x+d*Math.cos(T.front)-v*Math.sin(T.front),z+d*Math.sin(T.front)+v*Math.cos(T.front)]
   sign(plaque(.846,core+.045),plaque(-.846,core+.045),y+.51,.408,(tech?174:183)+j)
   for(const d of [-1,1]){
     const A=plaque(d*.806,core+.027)
     rod([A[0],y+.4,A[1]],[A[0],y+1.03,A[1]],.019,edge,4)
   }
 }
 // Only the two terminal landings close across the path.
 const last=N*(levels.length-1)+lip
 for(let i=-lip;i<last;i++){
   const a=elevation(T,i*sector),b=elevation(T,(i+1)*sector)
   const strip=(r,h,R,H,c,k)=>skin(pt(i,r,a+h),pt(i+1,r,b+h),pt(i+1,R,b+H),pt(i,R,a+H),c,k)
   const landing=Math.abs(i-N*Math.round((i+.5)/N)+.5)<lip
   const outside=landing?rim:rim-.11
   strip(core,0,outside,0,white)
   strip(core,-.23,outside,-.23,fascia)
   for(const d of [core,outside]){
     if(d===rim)continue
     const dir=d===core?1:-1
     strip(d,-.23,d,.11,white)
     strip(d+dir*.01,-.234,d+dir*.115,-.234,glow,4)
     strip(d,.11,d+dir*.087,.11,edge,17)
     strip(d+dir*.03,.11,d+dir*.03,1.018,snow,47)
     strip(d+dir*.03,1.018,d+dir*.03,1.076,edge,20)
     strip(d-dir*.008,1.076,d+dir*.071,1.076,edge,17)
     strip(d+dir*.09,.012,d+dir*.127,.012,finish)
     if(i%4===0)rod(pt(i,d+dir*.03,a+.08),pt(i,d+dir*.03,a+1.04),.019,edge,4)
   }
 }
 for(const i of [-lip,last]){
   const h=elevation(T,i*sector)
   const end=(a,b,c,k)=>skin(pt(i,core,h+a),pt(i,rim,h+a),pt(i,rim,h+b),pt(i,core,h+b),c,k)
   end(-.23,.08,fascia);end(.08,1.018,snow,47);end(1.018,1.076,edge,20)
 }
 // A glazed oculus, with a spoke structure in the Goddess and steel in ITVOIDS.
 for(let i=0;i<N;i++){
   // Finish the well down to ground level, including beneath the rising deck.
   band(i,core,-.003,rim,-.003,fascia)
   band(i,core+.4,.001,core+.44,.001,finish)
   band(i,rim-.29,.001,rim-.25,.001,finish)
   band(i,0,.015,core,.015,finish)
   band(i,core-.18,.02,core-.145,.02,glow,4)
   band(i,rim,top-.24,rim,top+.06,edge,20)
   band(i,rim,top+.06,rim+.14,top+.06,edge,17)
   band(i,rim,top,0,top+.46,snow,47)
   if(i%(tech?8:4)===0)rod(pt(i,rim,top),pt(i,0,top+.46),.05,edge,5)
 }
 for(const [a,b,c,d] of [[l,n,r,z-rim],[l,z+rim,r,s],[l,z-rim,x-rim,z+rim],[x+rim,z-rim,r,z+rim]])
   rect((a+c)/2,top-.083,(b+d)/2,c-a,.166,d-b,tech?ink:white)
 for(let i=0;i<N;i++)skin(X(i,top),X(i+1,top),pt(i+1,rim,top),pt(i,rim,top),tech?ink:white,20)
}
