import {cars,half,pitch,centreCar,sideKey,railZ as Z,deckY,first,last,width,midZ,landing,steps} from './link-route.js'
const white=[1,1,1],light=[1.11,1.11,1.11],steel=[.56,.62,.68],coal=[.19,.215,.25],teal=[.20,.39,.51]
const {abs,cos,sin,PI,max,min}=Math
const bodyY=9.115, H=2.88, top=bodyY+H, end=pitch/2-.155
const round=h=>1.393-.113*max(0,(h-1.67)/1.21)**2-.067*max(0,(.66-h)/.66)**2
// A moulded cab at either end. The front follows the same tapered section
// as the adjacent side panels at every height, including the windscreen.
const rake=h=>.07+.50*max(0,(h-1.21)/1.67)+.19*max(0,(.59-h)/1.15)**2
const chamfer=u=>.59*Math.pow(abs(u),5)
const tip=(s,u,h)=>[s*(half-rake(h)-chamfer(u)),bodyY+h,Z-s*u*round(h)]
const profile=[0,.29,.7,1.04,1.37,1.82,2.34,2.58,2.76,H]
const bright=[1.069,1.073,1.08]
export function buildLink(E){
 const {box,quad,tube,names,targets,setZone,iron,grey,black}=E
 for(const s of [-1,1]){
   const key=sideKey(s)
   names[key]='Thameslink · '+(s===1?'Works side':'Sidings side')
   targets[key]=[half,1.34]
 }
 function nose(s){
   const key=s===-1?'tlWest':'tlEast'
   names[key]='Thameslink · '+(s<0?'Bedford':'Brighton')+' cab'
   targets[key]=[1.39,1.09]
   const heights=[-.44,...profile],m=s<0?147:148
   for(let i=0;i<24;i++)for(let k=1;k<heights.length;k++){
     const u=i/12-1,v=(i+1)/12-1,h=heights[k-1],t=heights[k]
     const surface=(h>=1.37&&h<2.76&&abs(u+.042)<.785)?18:17
     quad(tip(s,u,h),tip(s,v,h),tip(s,v,t),tip(s,u,t),m,bright,surface,key,[i/24,(h+.44)/(H+.44),(i+1)/24,(t+.44)/(H+.44)],[(1+u)*1.39,h,(1+v)*1.39,t])
   }
   // Rounded roof cap above the rake and a low valance around the coupler.
   for(let j=0;j<24;j++){
     const u=j/12-1,v=(j+1)/12-1
     const join=a=>[s*(half-1.87),top+.255*cos(a*PI/2),Z-s*a*round(H)]
     quad(tip(s,u,H),tip(s,v,H),join(v),join(u),3,[.94,.97,1.04],21)
     const edge=a=>[s*(half-1.75),bodyY-.48,Z-s*a*round(-.44)]
     quad(tip(s,v,-.44),tip(s,u,-.44),edge(u),edge(v),3,iron)
   }
   for(let k of [-1,1]){
     const f=(a,h)=>[s*(half-a),bodyY+h,Z+k*(round(h)-.016)]
     quad(f(1.91,-.44),tip(s,-k*s,-.44),tip(s,-k*s,0),f(1.91,0),1,[1.23,1.25,1.28])
     const lamp=tip(s,.80*k,.794)
     lamp[0]+=.012*s
     const hood=[lamp[0]-.05*s,lamp[1],lamp[2]]
     tube(hood,lamp,.077,1,steel,14,true)
     const p=[lamp[0]+.011*s,lamp[1],lamp[2]]
     tube(lamp,p,.059,1,s<0?[1.2,1.15,.92]:[1.6,.07,.04],12,true)
     quad([p[0],p[1]-.04,p[2]-.04],[p[0],p[1]-.04,p[2]+.04],[p[0],p[1]+.04,p[2]+.04],[p[0],p[1]+.04,p[2]-.04],1,s<0?[1,.98,.84]:[1,.08,.04],4)
   }
   box(s*(half-.27),8.99,Z,.92,.27,.37,3,black)
   box(s*(half+.17),8.995,Z,.13,.32,.57,3,iron)
   box(s*(half+.252),8.985,Z,.07,.22,.41,3,black)
   tube([s*(half+.19),9.02,Z],[s*(half+.36),9.02,Z],.092,1,iron,9,true)
 }
 function runningGear(x){
   box(x,bodyY-.088,Z,2*end-.95,.208,2.33,3,coal)
   for(let i=-2;i<=2;i++){
     const cx=x+2.13*i
     box(cx,8.785,Z,2.08,.43,2.32,3,i%2?iron:steel)
     for(let s of [-1,1]){
       box(cx,8.79,Z+s*1.169,1.94,.362,.038,3,iron)
       if(i%2)for(let k=0;k<4;k++)box(cx,8.67+k*.079,Z+s*1.19,1.71,.039,.038,3,coal)
       else for(let k of [-1,1])box(cx+.73*k,8.91,Z+s*1.2,.08,.035,.037,1,grey)
     }
   }
   for(let dir of [-1,1]){
     const cx=x+dir*6.884
     for(let s of [-1,1]){
       for(let k of [-1,1]){
         const v=cx+k*1.055
         tube([v,8.84,Z+.648*s],[v,8.84,Z+.838*s],.386,3,black,14,true)
         tube([v,8.84,Z+.839*s],[v,8.84,Z+.886*s],.31,1,iron,10,true)
         box(v,8.831,Z+s*1.035,.45,.39,.27,3,coal)
         tube([v,8.84,Z+1.166*s],[v,8.84,Z+1.234*s],.126,1,steel,9,true)
       }
       box(cx,8.777,Z+s*1.02,2.65,.198,.23,3,black)
       for(let j=0;j<4;j++)box(cx,8.72+j*.081,Z+s*1.086,.49,.048,.25,3,j%2?iron:steel)
     }
   }
 }
 function roof(x,i,lo,hi){
   for(let k=0;k<16;k++){
     const p=(dx,j)=>[x+dx,top+.255*sin(PI*j/16),Z+round(H)*(j/8-1)]
     quad(p(lo,k),p(lo,k+1),p(hi,k+1),p(hi,k),3,[.79,.82,.86],21)
   }
   for(let s of [-1,1]){
     box(x+(hi+lo)*.5,top+.116,Z+s*1.042,hi-lo,.092,.11,3,steel)
     box(x+s*3.39,top+.341,Z,3.91,.246,1.85,3,[.94,.97,1.04])
     for(let k of [-1,1]){
       const v=x+s*3.39+k*.89
       box(v,top+.47,Z,1.15,.033,1.46,3,iron)
       for(let j=-3;j<=3;j++)box(v+j*.157,top+.508,Z,.078,.04,1.47,1,steel)
     }
     box(x,top+.234,Z+.75*s,2.77,.15,.13,1,steel)
   }
   if(i===1||i===8){
     const d=i===1?-1:1,cx=x+d*7.13
     box(cx,top+.36,Z,3.88,.34,1.79,3,coal)
     for(let k of [-1,1]){
       const f=(dx,y,z)=>[cx+d*dx,y,Z+k*z]
       for(let a of [-1,1])tube(f(a,12.51,.48),f(a,12.74,.48),.104,3,[.77,.38,.29],8)
       tube(f(-1.15,12.68,.43),f(.72,13.32,.4),.062,3,iron,7)
       tube(f(.72,13.32,.4),f(-.94,14.39,.27),.042,3,iron,7)
       tube(f(.49,13.28,.4),f(-1.14,14.39,.27),.029,3,iron,7)
       box(cx-d*.99+k*.13,14.405,Z,.06,.06,1.74,3,black)
     }
   }
 }
 for(let i=0;i<cars;i++){
   const x=centreCar(i),cab=i===0?-1:i===cars-1?1:0
   setZone('link'+i)
   for(const s of [-1,1]){
     const key=sideKey(s),dir=cab*s
     const doors=dir<0?[1068,2395]:dir>0?[677,2004]:[677,2395]
     const bounds=[[0,0],[3072,0]]
     for(const c of doors)bounds.push([c-135,0],[c-128,-.035],[c+128,-.035],[c+135,0])
     if(dir)for(const n of [280,470])bounds.push([dir<0?n:3072-n,0])
     bounds.sort((a,b)=>a[0]-b[0])
     const edge=(r,h)=>x+s*(r===0&&dir<0?-pitch/2+rake(h)+chamfer(1):r===3072&&dir>0?pitch/2-rake(h)-chamfer(1):(r/1536-1)*end)
     const pt=(r,o,h)=>[edge(r,h),bodyY+h,Z+s*(round(h)+o)]
     const mat=dir<0?(s>0?144:150):dir>0?(s>0?145:151):i===4||i===5?146:143
     for(let j=1;j<bounds.length;j++){
       const [a,d]=bounds[j-1],[b,e]=bounds[j]
       for(let k=1;k<profile.length;k++){
         const l=profile[k-1],h=profile[k],u=r=>half+s*edge(r,l),v=r=>half+s*edge(r,h)
         const g=quad(pt(a,d,l),pt(b,e,l),pt(b,e,h),pt(a,d,h),mat,bright,17,key,[a/3072,l/H,b/3072,h/H],[u(a),l,u(b),h])
         g.plan[g.plan.length-4]=v(b);g.plan[g.plan.length-2]=v(a)
       }
     }
     const lo=cab<0?-pitch/2+1.87:-end,hi=cab>0?pitch/2-1.87:end
     box(x+(hi+lo)/2,bodyY-.042,Z+s*1.29,hi-lo,.105,.117,3,iron)
     if(s===1)roof(x,i,lo,hi)
   }
   runningGear(x)
   if(cab)nose(cab)
   for(let s of [-1,1])if(s!==cab){
     const r=x+s*end
     box(r-.055*s,10.59,Z,.097,2.93,2.56,3,steel)
     for(let j=0;j<3;j++)box(r+s*(.018+j*.057),10.48,Z,.053,2.88,j===1?2.34:2.53,3,j===1?coal:black)
     box(r,8.958,Z,.44,.186,.44,3,iron)
   }
 }
 // The line is continuous, with clear walks each side and a crossover
 // between each coupling and the end rail.
 setZone('linkDeck')
 for(let x=-99.9;x<100;x+=.78)box(x,8.21,Z,.235,.136,2.59,1,[.55,.53,.48])
 for(const s of [-1,1]){
   box(0,deckY+.009,Z+1.92*s,200,.016,.074,1,[1.26,1.15,.66])
   box(0,deckY+.009,Z+4.68*s,200,.013,.06,1,grey)
   for(let y of [8.47,8.86,9.27])box(99.96*s,y,Z,.057,.06,10)
   for(let j of [-2.5,0,2.5])box(99.96*s,8.692,Z+j,.075,1.22,.075)
   buildStair(E,s)
 }
}

// Both flights are drawn and walked from the same rise and run.
function buildStair(E,s){
 const {box,block,tube,quad,gold,grey,iron}=E,lo=first-width,hi=last+width
 const h=deckY/2,run=midZ/steps,rise=h/steps,paint=[.38,.52,.61]
 const rail=(x,y,z,X,Y,Z,n)=>{
   const start=[x*s,y,z],end=[X*s,Y,Z]
   for(let d of [.53,1.02])tube([x*s,y+d,z],[X*s,Y+d,Z],d===1.02?.042:.023,3,d===1.02?gold:steel,7)
   for(let i=0;i<=n;i++){
     let k=i/n
     box(start[0]*(1-k)+end[0]*k,y+(Y-y)*k+.49,z+(Z-z)*k,.067,1.12,.067,3,paint)
   }
 }
 for(let [c,y,dir] of [[first,0,1],[last,deckY,-1]]){
   for(let i=0;i<steps;i++){
     let f=y+(dir>0?i+1:-i)*rise,z=(i+.5)*run
     box(s*c,f-rise*.57,z,width*2,rise*1.14,run,1,grey)
     box(s*c,f-.011,z-dir*(run-.046)/2,2*width-.07,.031,.052,1,gold)
   }
   for(let j of [-1,1]){
     let x=c+j*width
     tube([x*s,y-.076,0],[x*s,h-.076,midZ],.138,3,paint,6,true)
     rail(x,y,0,x,h,midZ,6)
   }
 }
 box((lo+hi)*s/2,h-.121,(landing+midZ)/2,hi-lo+.15,.242,landing-midZ+.04,1,grey)
 box(s*last,deckY-.125,-1,2*width+.1,.25,2.03,1,grey)
 for(let j of [-1,1]){
   let x=last+j*width
   rail(x,deckY,0,x,deckY,-2,2)
   box(x*s,deckY-.26,-1,.18,.36,2,3,paint)
   box(x*s,deckY/2,0,.19,deckY,.19,3,paint)
 }
 for(let x of [lo,hi]){
   rail(x,h,midZ,x,h,landing,2)
   box(x*s,h-.27,(landing+midZ)/2,.17,.26,landing-midZ+.21,3,paint)
   for(let z of [midZ,landing]){
     box(x*s,h/2,z,.18,h,.18,3,paint)
     box(x*s,.16,z,.32,.32,.32,1,grey)
   }
   tube([x*s,.17,midZ],[x*s,h-.18,landing],.062,3,steel,6)
   tube([x*s,.17,landing],[x*s,h-.18,midZ],.062,3,steel,6)
 }
 rail(lo,h,landing,hi,h,landing,5)
 // A double-sided wayfinding sign at street level.
 const sign=(x,z,y)=>[x*s,y,z]
 for(let z of [1.53,4.06])box((lo-.1)*s,1,z,.085,2,.085,3,iron)
 box((lo-.1)*s,1.66,2.8,.094,.76,3.3,3,coal)
 for(let j of [-1,1]){
   const q=(z,y)=>sign(lo-.1-.051*j,2.8+j*s*z,y)
   quad(q(-1.59,1.32),q(1.59,1.32),q(1.59,2),q(-1.59,2),149,light,17,'',[0,0,1,1])
 }
 for(let [x,z,X,Z] of [[lo,0,lo,landing],[lo,landing,hi,landing],[hi,landing,hi,-2],[first+width,-2,first+width,landing],[first+width,0,hi,0]]){
   block([s*x,z],[s*X,Z])
 }
}
