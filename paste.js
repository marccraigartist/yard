import {tools,tau,ink,brass,snow} from './sculpt.js'
import {bx as X,bz as Z,rise as H,radial as P,radius,roll as A,end as B,turn,hRamp,handle,stair} from './crossings.js'
const {sin,cos,PI,abs,floor}=Math
const orange=[1.39,.289,.033],sun=[1.38,.92,.024],red=[.88,.145,.027],dark=[.089,.081,.093]
export function buildBucket(E){
 const {sign,rect,wall,rod,sweep,skin,orb}=tools(E),{quad,names,targets,block}=E
 const paint=(id,title,u,v)=>{names[id]='Pasters Paradise · '+title;targets[id]=[u,v]}
 function ring(a,b,r,R,y,c,k=14){
   quad(P(a,r,y),P(b,r,y),P(b,R,y),P(a,R,y),59,c,k)
 }
 const panels=80,da=tau/panels
 for(let j=0;j<panels;j++){
   const a=(j-10)*da,b=a+da,face=floor(j/20),w=face%2?22:16
   const u=(j%20)*w/20,v=u+w/20,front=face===0&&j>=7&&j<13
   const label=['Entrance','Handle','Rear','Maze'][face],out='ppOuter'+face
   paint(out,'Bucket · '+label,w*.22,1.68)
   if(!front){
     const pt=t=>[X+radius(0)*sin(t),Z+radius(0)*cos(t)]
     block(pt(a),pt(b))
   }
   for(let n=0;n<4;n++){
     const y=n*H,k='ppWall'+n+'_'+face,door=n===2&&j>=28&&j<32
     paint(k,'Bucket '+(n+1)+' · '+label,w*.23,1.61)
     const shell=(t,h,r=0)=>P(t,radius(h)+r,h)
     const inside=(t,h)=>P(t,radius(y)-.16,h)
     const cap=y+H,roof=cap-.21
     const start=door||front&&!n?y+3.12:front?roof:y
     if(start<roof){
       const q=j%2?.026:.0
       quad(shell(a,start,q),shell(b,start,q),shell(b,cap,q),shell(a,cap,q),59,j%2?orange:[1.34,.273,.032],17,out,[0,0,1,1],[u,start,v,cap])
       quad(inside(b,start),inside(a,start),inside(a,roof),inside(b,roof),80,snow,24,k,[0,0,.36,1],[w-v,start-y,w-u,H-.21])
     }
     if(front&&n){
       quad(shell(a,y),shell(b,y),shell(b,cap),shell(a,cap),62,snow,47)
       if(j%3===1)rod(shell(a,y),shell(a,cap),.046,dark)
       rod(shell(a,y),shell(b,y),.055,dark)
     }
     if(door||front)for(let t of [a,b]){
       if((door&&[18,22].includes(Math.round(t/da)))||(front&&abs(Math.round(t/da))===3)){
         quad(inside(t,y),shell(t,y),shell(t,roof),inside(t,roof),59,dark,20)
         rod(shell(t,y),shell(t,cap),.082,dark)
       }
     }
     ring(a,b,n?4:0,radius(y),y+.018,[.91,.887,.84])
     ring(a,b,n===3?1.83:4,radius(cap),roof,[.91,.916,.91],26)
     if(n)quad(P(a,4,y-.21),P(b,4,y-.21),P(b,4,y+.017),P(a,4,y+.017),59,snow,14)
     if(!front&&!door)rod(inside(a,y+.049),inside(b,y+.049),.036,ink)
     if(abs((a+b)/2)>turn){
       quad(P(a,4,y),P(b,4,y),P(b,4,y+.97),P(a,4,y+.97),62,snow,47)
       rod(P(a,4,y+.99),P(b,4,y+.99),.038,dark,6)
       if(j%4===1)rod(P(a,4,y),P(a,4,y+.99),.028,dark,6)
     }
     ring(a,b,5,5.075,roof-.017,snow,15)
   }
   if(!front&&!(j>=28&&j<=32))rod(P(a,radius(0)+.013,0),P(a,radius(16.4)+.013,16.4),.037,red,6)
   ring(a,b,1.82,radius(16.4),16.41,snow,20)
   quad(P(a,0,16.4),P(b,0,16.4),P(b,1.82,16.4),P(a,1.82,16.4),62,snow,47)
 }
 // Helical promenade. The horizontal portion at the front is continuous
 // with the circular balcony on every storey.
 const segments=240
 for(let j=0;j<segments+12;j++){
   const a=(j-6)*da,b=a+da,h=hRamp(a),t=hRamp(b)
   const ramp=(r,v=0)=>[P(a,r,h+v),P(b,r,t+v)]
   quad(...ramp(1.85,.018),...ramp(4,.018).reverse(),59,snow,14)
   quad(...ramp(1.85,-.16),...ramp(4,-.16).reverse(),59,[.85,.86,.86],26)
   quad(...ramp(1.85,-.16),...ramp(1.85,.18).reverse(),59,snow,14)
   quad(...ramp(1.85,.18),...ramp(1.85,1.04).reverse(),62,snow,47)
   rod(...ramp(1.85,1.04),.04,dark,6)
   if(j%4===0)rod(P(a,1.85,h+.18),P(a,1.85,h+1.04),.026,dark,6)
   if(abs(sin((a+b)/4))>sin(turn/2)){
     quad(...ramp(4,-.16),...ramp(4,.02).reverse(),59,snow,14)
     quad(...ramp(4,.02),...ramp(4,1).reverse(),62,snow,47)
     rod(...ramp(4,1.01),.036,dark,6)
   }
 }
 // Rolled enamel rim, pivot discs, bail and hand grip.
 sweep(t=>P(t*tau,8.19,16.44),.423,snow,80,17,1,12)
 sweep(t=>P(t*tau,8.08,16.03),.078,dark,80,20,1)
 const bow=t=>[X-8.58*cos(t*PI),15.07+7.14*sin(t*PI),Z+1.39*sin(t*PI)]
 sweep(bow,.117,dark,56)
 sweep(t=>bow(.408+.184*t),.235,dark,12)
 for(let s of [-1,1]){
   orb(bow(s===1?1:0),.4,.54,.54,dark)
   orb([X+s*8.89,15.07,Z],.104,.273,.273,brass)
   rect(X+s*1.62,1.55,Z+6.46,.18,3.1,.65,ink)
 }
 rect(X,3.52,Z+6.67,7.96,.94,.64,orange,17)
 sign([X-3.93,Z+7],[X+3.93,Z+7],3.092,.862,153)
 sign([X+6.76,Z-2.5],[X+6.76,Z+2.5],11.025,.49,158)
 // Glazed cranked roller handle, with two level thresholds.
 const handlePoint=(x,s,h)=>[x,handle(x)+h,Z+s*1.254]
 for(const [a,b] of [[X+7,A-6.4],[75,80],[80,A]]){
   const deck=(x,h)=>[handlePoint(x,-1,h),handlePoint(x,1,h)]
   quad(...deck(a,.013),...deck(b,.013).reverse(),59,[.81,.81,.8],14)
   quad(...deck(a,-.32),...deck(b,-.32).reverse(),59,dark,20)
   quad(...deck(a,2.88),...deck(b,2.88).reverse(),59,ink,20)
   for(let s of [-1,1]){
     const span=(t,h)=>[handlePoint(a,s,t),handlePoint(b,s,t),handlePoint(b,s,h),handlePoint(a,s,h)]
     quad(...span(.017,2.57),62,snow,47)
     for(let [l,r] of [[-.36,.24],[2.53,2.97],[1.01,1.08]])quad(...span(l,r),59,ink,20)
     for(let i=0;i<=Math.round(b-a);i++){
       let x=a+(b-a)*i/Math.round(b-a)
       rod(handlePoint(x,s,0),handlePoint(x,s,2.82),.057,ink)
     }
     rod(handlePoint(a,s*.97,.2),handlePoint(b,s*.97,.2),.04,brass)
   }
 }
 // The roller drum is open at the hub. The bottom is excised above the
 // exit stair so the route never passes through the cylindrical skin.
 const Y=5.64,R=4.64
 const at=(x,t,r=R)=>[x,Y+r*sin(t),Z+r*cos(t)]
 for(let j=-32;j<32;j++){
   const t=tau*j/64,u=t+tau/64,pane=j>=-3&&j<4
   for(let [x,b] of [[A,87.18],[87.18,94.52],[94.52,96.92],[96.92,B]]){
     if(j>=-20&&(x===87.18&&j< -12||x===94.52&&j< -5))continue
     const k='ppDrum'
     if(pane){
       quad(at(x,t),at(b,t),at(b,u),at(x,u),62,snow,47)
     }else{
       const lo=(j+32)*tau*R/64,hi=lo+tau*R/64
       quad(at(x,t),at(b,t),at(b,u),at(x,u),59,sun,17,k,[0,0,1,1],[x-A,lo,b-A,hi])
       rod(at(x,t),at(b,t),.045,[1.18,.723,.04],6)
     }
   }
   for(let s of [-1,1]){
     const x=s<0?A:B
     const band=(l,r,c)=>quad(at(x,t,l),at(x,u,l),at(x,u,r),at(x,t,r),59,c,20)
     band(R-.18,R,sun);band(3.5,R-.18,ink);band(2.19,3.5,snow)
     if(s===1)band(0,2.19,ink)
   }
 }
 paint('ppDrum','Roller shell',7.8,7.6)
 for(let x=A;x<=B+.01;x+=1.56)for(let j=-3;j<4;j++)rod(at(x,j*tau/64),at(x,(j+1)*tau/64),.041,dark,6)
 for(let a of [-3,4])rod(at(A,a*tau/64),at(B,a*tau/64),.091,dark)
 const flat=(a,b,c,d)=>rect((a+b)/2,H-.105,Z+(c+d)/2,b-a,.23,d-c,snow,14)
 flat(A,B,-4.04,-1.18);flat(A,B,1.18,4.04);flat(A,87.4,-1.18,1.18);flat(94.6,B,-1.18,1.18)
 rect((A+B)/2,7.44,Z,B-A,.12,7.24,snow,26)
 for(let d of [-2.66,2.66])rect((A+B)/2,7.36,Z+d,B-A,.05,.11,snow,15)
 const back='ppRoller',end='ppHub'
 wall([A,Z-3.76],[B,Z-3.76],H,7.42,snow,24,80,back,[0,0,4,1],[0,0,B-A,3.32])
 wall([B-.05,Z+3.72],[B-.05,Z-3.72],H,7.42,snow,24,80,end,[0,0,2,1],[0,0,7.44,3.32])
 paint(back,'Roller · long wall',7.8,1.7);paint(end,'Roller · end wall',3.72,1.64)
 for(let s of [-1,1]){
   rect(A+.055,5.71,Z+s*2.58,.105,3.27,2.66,snow,14)
   wall([87.4,Z+s*1.185],[94.6,Z+s*1.185],H,H+1.06,snow,47,62)
   rod([87.4,H+1.07,Z+s*1.18],[94.6,H+1.07,Z+s*1.18],.04,ink)
   rod([87.4,H+1,Z+s*1.12],[94.6,1,Z+s*1.12],.048,brass)
   for(let j=0;j<=6;j++)rect(87.4+j*1.2,H+.54,Z+s*1.18,.045,1.1,.045,ink)
 }
 rect(94.6,H+.53,Z,.09,1.11,2.39,ink)
 sign([94.54,Z-1.15],[94.54,Z+1.15],H+.44,.36,159)
 rect(83.6,.84,Z,2.14,1.7,5,ink)
 for(let i=0;i<24;i++)rect(87.55+.3*i,stair(87.4+i*.3)-.09,Z,.304,.19,2.38,snow,14)
 for(let s of [-1,1]){
   rect(90.97,1.97,Z+s*1.4,7.33,4.1,.22,dark)
   rect(90.97,1.57,Z+s*1.27,7.31,3.31,.035,snow,14)
 }
 rect(95.77,1.98,Z-1.41,2.37,4,.2,ink)
 rect(96.96,1.98,Z+1.6,.14,4,6.21,dark)
 rect(94.52,1.98,Z+3.04,.14,4,3.38,dark)
 rect(95.72,3.44,Z+3.02,2.52,1.28,3.4,ink)
 rect(95.72,2.79,Z+3.91,2.31,.045,.16,snow,15)
 rect(95.72,.024,Z+1.71,2.39,.04,5.98,[.81,.8,.752],14)
 for(let j=0;j<24;j++)rect(87.68+.3*j,stair(87.4+j*.3)+.011,Z,.035,.018,2.375,ink,27)
 sign([94.52,Z+4.73],[96.96,Z+4.73],2.93,.4,163)
 // Wayfinding on the return trip, down at the foot of the stairs.
 rect(95.73,1.38,Z-1.26,2.41,2.8,.085,[.95,.93,.86],14)
 sign([94.67,Z-1.19],[96.82,Z-1.19],1.34,.39,164)
 rect(96.82,1.36,Z+1.78,.09,2.75,5.98,[.93,.91,.88],14)
 rect(94.63,1.36,Z+3.1,.07,2.75,3.19,[.94,.93,.89],14)
 rect(95.72,2.758,Z+1.79,2.31,.059,5.91,[1,.99,.95],14)
 rect(95.72,2.722,Z+1.79,.195,.024,5.71,snow,15)
 // Both feet and the lower stair enclosure are solid at street level.
 for(let [a,b,c,d] of [[82.53,84.67,-2.5,2.5],[87.3,94.56,-1.52,1.52],[94.52,94.59,1.43,4.69],[96.9,97.04,-1.5,4.69],[94.5,97,-1.5,-1.31]]){
   const pts=[[a,Z+c],[b,Z+c],[b,Z+d],[a,Z+d]]
   pts.forEach((p,i)=>block(p,pts[(i+1)%4]))
 }
}
