import {tools,ink,snow,brass,ivory,tau} from './sculpt.js'
import {atrium} from './tower-atrium.js'
import {it,towers,links,point,W,deck} from './sky-route.js'
const {sin,cos,PI}=Math
const jet=[.054,.062,.078],steel=[.52,.62,.68],frost=[1,1.09,1.14],gold=[1.44,.83,.32],pearl=[1.16,1.08,.98]
const rose=[.72,.19,.23],wine=[.29,.068,.136],glow=[1.7,1.77,1.8]
export const morse=['..','-','...-','---','..','-..','...']
export function buildSky(E){
 const {rect,wall,sign,sweep}=tools(E),{quad,block,names,targets,tube}=E
 const beam=(a,b,r,c,n=6)=>tube(a,b,r,59,c,n)
 const light=(x,y,z,w,h,d,color=glow)=>rect(x,y,z,w,h,d,color,4)
 function tower(T){
   const {l,r,n,s,x,z,levels,id,doors}=T,is=T===it,trim=is?ink:brass,top=levels.at(-1)+4.29
   const white=is?[1.035,1.055,1.07]:[1.055,1.02,.985]
   atrium(E,T,top)
   // The openings in the inner leaf, outer skin and sculpted cladding are
   // driven by one bay schedule. Solid piers retain the hanging surfaces.
   const bays=(side,len)=>{
     if(is){
       if(side==='E')return [[1.35,6.65],[9.48,12.92],[18.71,28.68]]
       if(side==='S')return [[1.12,4.58],[14.3,len-1.12]]
       return [[1.19,len*.322],[len*.678,len-1.19]]
     }
     const span=side==='N'||side==='S'?len/12:len/16
     return [[span,span*4],[len-span*4,len-span]]
   }
   const faces=[['N',l,n,1,0,r-l],['E',r,n,0,1,s-n],['S',r,s,-1,0,r-l],['W',l,s,0,-1,s-n]]
   for(const [j,y] of levels.entries()){
     const end=levels[j+1]??top,H=end-y
     for(const [side,a,b,dx,dz,len] of faces){
       const p=(u,d=0)=>[a+dx*u+dz*d,b+dz*u-dx*d],door=doors.find(([k,d])=>j===k&&side===d)
       const mid=door?Math.abs(door[2]-(dx?a:b)):0
       const key=id+'Wall'+j+side
       names[key]=T.name+' · '+(j?'Level '+(j+1):'Ground')+' · '+({N:'North',S:'South',E:'East',W:'West'})[side]
       const tone=is?jet:wine
       const on=(u,d,h)=>{const [x,z]=p(u,d);return [x,y+h,z]}
       const low=.55,high=H-.65
       const windows=bays(side,len).filter(([u,v])=>!door||u>=mid+1.6||v<=mid-1.6)
       const cuts=windows.map(([u,v])=>[u,v,low,high])
       if(door)cuts.push([mid-1.5,mid+1.5,0,3.17])
       cuts.sort((a,b)=>a[0]-b[0])
       let widest=0
       function panel(u,v,h=0,t=H){
         if(v<=u||t<=h)return
         const lim=Math.min(t,H-.19)
         wall(p(u),p(v),y+h,y+lim,white,24,80,key,[u/4.6,h/(H-.19),v/4.6,lim/(H-.19)],[u,h,v,lim])
         wall(p(v,.13),p(u,.13),y+h,y+t,tone,20,59)
         if(!h){
           wall(p(u,-.011),p(v,-.011),y+.012,y+.079,trim)
           if(t===H&&v-u>widest){widest=v-u;targets[key]=[(v+u)/2,1.72]}
         }
       }
       let prev=0
       for(const [u,v,bottom,up] of cuts){
         panel(prev,u);panel(u,v,0,bottom);panel(u,v,up)
         prev=v
         for(const m of [u,v]){
           wall(p(m,-.036),p(m,.2),y+bottom,y+up,trim)
           wall(p(m-.042,-.03),p(m+.042,-.03),y+bottom,y+up,trim)
           wall(p(m-.045,.191),p(m+.045,.191),y+bottom,y+up,bottom?trim:is?frost:gold,bottom?17:4)
         }
         for(const h of bottom?[bottom,up]:[up]){
           quad(on(u,-.111,h),on(v,-.111,h),on(v,.21,h),on(u,.21,h),59,trim,17)
           wall(p(u,-.111),p(v,-.111),y+h-.044,y+h+.013,trim)
           wall(p(u,.21),p(v,.21),y+h-.044,y+h+.013,trim)
         }
         if(!bottom){
           sign(p(mid-1.85,-.026),p(mid+1.85,-.026),y+3.23,.4,j===0?169:T===it||j===7?170:171)
           continue
         }
         // Transparent panes with slim mullions and a deep reveal.
         wall(p(u,.055),p(v,.055),y+bottom,y+up,snow,47,62)
         const count=Math.max(2,Math.round((v-u)/2.2))
         for(let f=1;f<count;f++){
           const m=u+(v-u)*f/count
           wall(p(m-.028,.024),p(m+.028,.024),y+bottom,y+up,trim,17)
           wall(p(m,.028),p(m,.14),y+bottom,y+up,trim,17)
         }
       }
       panel(prev,len)
       if(!j){
         if(!door)block(p(0),p(len))
         else{block(p(0),p(mid-1.5));block(p(mid+1.5),p(len))}
       }
       if(is)for(let u=1.12;u<len;u+=1.13)
         if(!cuts.some(([a,b])=>u>a-.03&&u<b+.03))wall(p(u+.018,.139),p(u,.139),y,end,[.128,.148,.164])
     }
     for(const v of [n+1.64,s-1.64]){
       rect(x,end-.32,v,r-l-.53,.12,.25,trim)
       light(x,end-.39,v,r-l-.87,.034,.113,is?frost:ivory)
       for(let i=-2;i<=2;i++)rect(x+i*2.35,end-.46,v,.15,.25,.21,trim)
     }
     for(const m of [l+1.14,r-1.14]){
       rect(m,end-.32,(n+s)/2,.117,.11,s-n-3.22,trim)
       light(m,end-.39,(n+s)/2,.058,.034,s-n-3.45)
     }
     if(is){
       for(const v of [s-2.31,s-2.61,n+2.24]){
         beam([l,end-.474,v],[r,end-.474,v],.121,[.43,.51,.56],10)
         for(let k=-8;k<=8;k+=2)rect(x+k,end-.402,v,.056,.397,.296,ink)
       }
       for(let X of [l+2.44,r-2.44])for(let Z of [z-3.4,z+3.4])light(X,end-.275,Z,.095,.04,5.89,frost)
       for(let v of [n+3.35,s-3.35]){
         rect(x,y+.017,v,r-l,.007,.037,steel)
         for(let i=-8;i<=8;i++)rect(x+i,y+.022,v,.028,.006,.134,ink)
       }
     }else{
       for(let u of [l+2.92,r-2.92])for(const v of [n+3.67,s-3.67]){
         const f=t=>[u+cos(t*tau)*1.21,end-.43,v+sin(t*tau)*1.21]
         sweep(f,.045,brass,28,17,1,5)
         sweep(t=>{const p=f(t);p[1]-=.05;return p},.023,ivory,28,4,1,5)
       }
     }
   }
   for(let a of [l,r])for(let b of [n,s])rect(a,top/2,b,.27,top,.27,is?jet:gold)
   if(is){
     // ITVOIDS, in International Morse. One unit per dot, three per dash,
     // one between elements and three between successive letters.
     const unit=.49
     let cursor=top-2.22
     for(const letter of morse){
       for(const symbol of letter){
         const dot=symbol==='.',h=unit*(dot?1:3),y=cursor-h*.5
         if(dot){
           tube([r+.15,y,16.8],[r+.211,y,16.8],unit/2,59,frost,24,true)
           tube([-82.1,y,s+.15],[-82.1,y,s+.211],unit/2,59,frost,24,true)
         }else{
           light(r+.189,y,16.8,.062,h,unit)
           light(-82.1,y,s+.189,unit,h,.062)
         }
         cursor-=h+unit
       }
       cursor-=2*unit
     }
     rect(r+1.12,3.32,24.5,2.3,.19,7.65,ink)
     light(r+1.12,3.2,24.5,.098,.043,7.14)
     sign([r+.15,27.84],[r+.15,21.16],3.72,1.21,166)
     sign([x-3.7,s+.15],[x+3.7,s+.15],3.27,1.12,166)
   }else{
     // Overlapping nacre and gold leaves peel out of the elevation.
     // On the north face the pair frames the doorway, opening like wings.
     for(const [side,a,b,dx,dz,len] of faces){
       const count=dx?12:16
       for(let i=0;i<count;i++){
         const t=(i+.5)/count,along=t*len,dir=Math.sign(.5-t),f=Math.abs(2*t-1)
         const gap=bays(side,len).some(([u,v])=>along>u&&along<v)
         const east=side==='E'&&Math.abs(91.6-(n+along))<2.72
         const north=side==='N'&&Math.abs(-59.65-(l+along))<2.9
         const from=side==='N'&&f<.32?4.56:0
         const crown=top+.42+3.65*(.5+.5*cos(t*tau))
         const P=(y,v)=>{
           const k=y/crown,phase=sin(PI*k),flare=.27+.62*phase+.74*Math.pow(k,6)
           const u=along+(v-.5)*(len/count)*1.17+dir*.44*sin(2*PI*k)*phase
           const d=.26+flare*(.12+.88*sin(PI*v*.82))+.24*cos(k*3*PI+t*4)
           return [a+dx*u+dz*d,y,b+dz*u-dx*d]
         }
         // Let the petals arch over each group of windows. Cut right
         // through the petals at bridge level, including the angled approach.
         const bands=[]
         let start=from
         for(const [j,y] of levels.entries()){
           const end=levels[j+1]??top
           const bridge=(north&&j===7)||(east&&j===4)
           if(!bridge&&!gap)continue
           const bottom=y+(bridge?-.24:.48),upper=bridge?y+3.26:end-.59
           if(bottom>start)bands.push([start,bottom])
           start=Math.max(start,upper)
         }
         if(start<crown)bands.push([start,crown])
         for(const [low,high] of bands){
           const N=Math.ceil((high-low)/1.95)
           for(let j=0;j<N;j++){
             const y=low+(high-low)*j/N,Y=low+(high-low)*(j+1)/N
             for(let k=0;k<3;k++){
               const v=k/3,w=v+1/3
               const col=k===0?rose:k===1?pearl:[1.13,.58,.43]
               quad(P(y,v),P(y,w),P(Y,w),P(Y,v),59,col,17)
             }
             beam(P(y,.66),P(Y,.66),.038,gold,4)
           }
         }
       }
     }
     for(let r of [4.84,5.09])sweep(t=>[x+r*cos(t*tau),top+1.53+r*sin(t*tau),n+2],.092,gold,72,17)
     for(let i=0;i<=24;i++){
       const f=t=>[x+t*cos(i*PI/24),top+1.53+t*sin(i*PI/24),n+2]
       beam(f(5.13),f(i%2?5.49:6.14),.054,gold)
     }
     rect(x,3.89,n-1.4,12.95,1.18,.21,wine)
     sign([x+6.38,n-1.53],[x-6.38,n-1.53],3.35,1.08,167)
     light(x,3.265,n-1.39,12.65,.046,.054,ivory)
   }
 }
 towers.forEach(tower)
 for(const [i,{path}] of links.entries()){
   const frame=i===0?ink:i===1||i===2?brass:steel
   for(let k=0;k<path.length;k++){
     const q=path[k],P=(s,h)=>point(q,s*q.w,h)
     if(k%2===0||i===0){
       for(const s of [-1,1])beam(P(s,-.125),P(s,2.94),.038,frame)
       beam(P(-1,2.93),P(1,2.93),.046,frame);beam(P(-1,-.117),P(1,-.117),.064,frame)
     }
     if(!k)continue
     const b=path[k-1],B=(s,h)=>point(b,s*b.w,h)
     for(let s of [-1,1]){
       quad(B(s,0),P(s,0),P(s,2.94),B(s,2.94),62,snow,47)
       for(const h of [-.086,.97,2.93])beam(B(s,h),P(s,h),h<0?.114:.047,frame)
       quad(B(s*.83,.01),P(s*.83,.01),P(s*.87,.01),B(s*.87,.01),59,frost,4)
     }
     for(const h of [0,2.94])quad(B(-1,h),B(1,h),P(1,h),P(-1,h),62,snow,h?45:46)
   }
 }
 // The view and film occupy opposite sides. The complete centre aisle
 // remains clear all the way out through the articulated collar.
 function plane(u,v,a,b,y,t,c=ink,m=59,k=20){
   quad(W(u,v,y),W(a,b,y),W(a,b,t),W(u,v,t),m,c,k,'',[0,0,1,1])
 }
 function slab(u,v,w,d,y,c,k=20){
   quad(W(u,v,y),W(w,v,y),W(w,d,y),W(u,d,y),59,c,k)
 }
 slab(-8,-2.82,7.83,2.82,deck,[.24,.246,.287])
 slab(-8,-2.83,7.83,2.83,20.29,ink)
 plane(7.83,2.72,-8,2.72,deck,20.32,jet)
 plane(-8,-2.72,7.83,-2.72,deck,20.32,snow,62,47)
 for(const y of [deck+.07,deck+.84,20.23])beam(W(-8,-2.715,y),W(7.83,-2.715,y),.058,steel)
 for(let u of [-7.89,-4.46,4.46,7.68])beam(W(u,-2.704,deck),W(u,-2.704,20.29),.065,steel)
 for(const u of [-8,7.83]){
   for(const s of [-1,1])plane(u,s*1.1,u,s*2.77,deck,20.29,ink)
   plane(u,-1.1,u,1.1,deck+(u>0?2.97:2.88),20.29,ink)
   for(const v of [-1.094,1.094])beam(W(u,v),W(u,v,19.29),.032,gold)
 }
 for(const v of [-2.39,2.39]){
   beam(W(-7.97,v,20.205),W(7.83,v,20.205),.041,ivory)
 }
 for(const u of [-6.4,-4.1,-1.8,.5,2.8,5.1,7.4])beam(W(u,-2.72,20.235),W(u,2.72,20.235),.046,steel)
 plane(3.42,2.676,-3.42,2.676,deck+.052,20.241,ink)
 plane(3.26,2.633,-3.26,2.633,deck+.107,deck+3.7745,snow,165,15)
 plane(-3.85,2.68,-7.71,2.68,17.72,18.41,snow,172,15)
 plane(7.6,2.68,3.83,2.68,17.72,18.41,snow,173,15)
 for(let i=0;i<2;i++){
   const a=[7.4,9.65,14.05][i],b=[9.65,14.05][i],h=i?16.85:deck
   quad(W(a,-1.17,h),W(b,-1.17,16.85),W(b,1.17,16.85),W(a,1.17,h),59,steel,20)
   for(const s of [-1,1])beam(W(a,s*1.04,h+.06),W(b,s*1.04,16.91),.027,ivory)
 }
}
