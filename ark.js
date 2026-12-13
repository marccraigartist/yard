import {tools,tau,ink,ivory,brass,snow,deep,mix} from './sculpt.js'
import {ax as X,an as N,as as S,aw as L,ae as R,arkStairs,step as H,bridgeY} from './crossings.js'
const {sin,cos,PI,abs}=Math,M=34.5,sea=[.055,.39,.405],night=[.035,.115,.146]
export function buildArk(E){
 const {rect,rod,wall,skin,orb,sweep,curve,sign}=tools(E),{quad,block,names,targets}=E
 const floor=(a,b,c,d,y)=>{
   quad([a,y+.019,b],[c,y+.019,b],[c,y+.019,d],[a,y+.019,d],79,snow,25,'',[a/8,b/4,c/8,d/4])
   if(y)rect((a+c)/2,y-.115,(b+d)/2,c-a,.238,d-b,snow,26)
 }
 for(let n=0;n<3;n++){
   const y=n*H,h=y+H
   if(!n)floor(L,N,R,S,0)
   else{
     const x=arkStairs[n-1][0]
     floor(L,N,R,28,y);floor(L,40,R,S,y)
     floor(L,28,x-1.2,40,y);floor(x+1.2,28,R,40,y)
   }
   // A continuous hanging field below a band of clerestory glazing.
   for(const [face,a,b,label] of [[0,[L,N],[L,S],'West'],[1,[L,S],[R,S],'South'],[2,[R,S],[R,N],'East'],[3,[R,N],[L,N],'North']]){
     const len=Math.hypot(b[0]-a[0],b[1]-a[1]),p=(u,v=0)=>[a[0]+((b[0]-a[0])*u-(b[1]-a[1])*v)/len,a[1]+((b[1]-a[1])*u+(b[0]-a[0])*v)/len]
     const gap=!face&&!n?2:n===2&&face%2?1.62:0
     const key='ark'+n+label,shell='arkHull'+face
     names[key]='Ark · '+['Land','Sky','Ocean'][n]+' · '+label;targets[key]=[len*.24,1.63]
     names[shell]='Ark · '+label+' hull';targets[shell]=[len*.25,1.84]
     for(const [u,v] of gap?[[0,len/2-gap],[len/2+gap,len]]:[[0,len]]){
       if(!n)block(p(u),p(v))
       wall(p(v),p(u),y,y+3.23,snow,24,80,key,[0,0,(v-u)/5,1],[len-v,0,len-u,3.23])
       wall(p(u,.17),p(v,.17),y,y+3.23,sea,17,59,shell,[0,0,1,1],[u,y,v,y+3.23])
       wall(p(v,-.012),p(u,-.012),y+.02,y+.078,deep)
       if(gap)for(const i of [u,v])wall(p(i),p(i,.18),y,y+3.23,brass)
     }
     wall(p(0),p(len),y+3.23,h-.18,snow,47,62)
     for(let j=0;j<=Math.round(len/1.65);j++){
       const [x,z]=p(len*j/Math.round(len/1.65),.03)
       rect(x,y+3.8,z,.075,1.17,.075,night)
     }
     for(const [v,t,c] of [[3.22,3.31,brass],[4.29,4.54,night],[4.48,4.55,brass]])wall(p(0,.2),p(len,.2),y+v,y+t,c,17)
   }
   for(let x of [L+1.35,X-2.1,R-1.35])for(let z of [20,34.5,49]){
     if(n===2||x>90&&z===34.5)continue
     rect(x,h-.274,z,.15,.06,11.8,night,27);rect(x,h-.31,z,.103,.02,11.73,snow,15)
   }
   sign([R-.035,31.8],[R-.035,37.2],y+1.77,.62,160+n)
   for(let z of [20.3,48.7]){
     rect(X-4.52,y+.251,z,1,.46,4.6,deep,27);rect(X-4.52,y+.5,z,1.13,.08,4.7,brass,27)
   }
 }
 for(const [j,[x,b,c]] of arkStairs.entries()){
   const y=j*H,f=t=>b+(c-b)*t
   for(let i=1;i<=32;i++){
     rect(x,y+i*H/32-.116,f((i-.5)/32),2.4,.26,.378,snow,14)
     rect(x,y+i*H/32+.018,f((i-.94)/32),2.36,.02,.042,night)
   }
   for(let u of [x-1.155,x+1.155]){
     for(let i=0;i<=12;i++){
       rect(u,y+.57+i*H/12,f(i/12),.049,1.13,.049,deep)
       rect(u,y+H+.54,f(i/12),.04,1.08,.04,deep)
     }
     rod([u,y+1.12,b],[u,y+H+1.12,c],.058,brass)
     rod([u,y+H+1.12,b],[u,y+H+1.12,c],.058,brass)
   }
   rect(x,y+H+.56,b,2.37,1.11,.063,deep)
 }
 // A long arched carapace. The caudal fin rises above the rail end.
 rect(X,13.65,M,18.7,.39,43,night)
 for(const side of [-1,1]){
   const z=side===1?S:N
   skin((u,v)=>[X+9.3*(u*2-1),13.83+v*3.56*(1-(u*2-1)**2),z],16,1,night)
   // Nautilus-like end tracery and bronze mullions below the keel.
   for(let i=-8;i<=8;i++){
     const x=X+i*1.075
     rect(x,13.84+1.77*(1-(i/8.65)**2),z+.065*side,.085,.04+3.53*(1-(i/8.65)**2),.085,brass)
   }
   for(let j=0;j<3;j++){
     const y=j*H
     for(let s of [-1,1])for(let i=0;i<4;i++){
       const x=X+s*(2.52+1.85*i)
       orb([x,y+1.81,z+side*.19],.51,.51,.083,brass,17,12)
       orb([x,y+1.81,z+side*.23],.413,.413,.106,night,18,12)
     }
   }
 }
 for(let i=0;i<=16;i++){
   const z=N+42.6*i/16,t=i/16,lift=2.55+1.28*cos(t*tau),height=13.85+lift
   for(let s of [-1,1]){
     const x=X+s*9.5
     const rib=curve([x,0,z],[X+s*13.86,11.6,z-.74],[X+s*12.42,height+1.23,z+.2],[X,height,z])
     if(abs(i-8)>1||s!==-1){
       sweep(rib,u=>[.14+.34*sin(u*PI)**2,.18+.16*sin(u*PI)],ivory,22)
       orb([x,.32,z],.43,.45,.42,brass,20,8)
     }else sweep(u=>rib(.17+.83*u),.3,ivory,20)
     if(i<16){
       skin((a,b)=>[X+s*a*9.3,13.86+(2.25+1.28*cos((i+b)*tau/16))*(1-a*a),z+b*42.6/16],6,1,sea,18)
     }
   }
   orb([X,height,z],.73,.54,.85,ivory,20,9)
   if(i)rod([X,13.85+2.55+1.28*cos((i-1)*tau/16),z-42.6/16],[X,height,z],.26,brass)
 }
 // Sign and canopy
 rect(74.91,4.12,M,3.7,.27,12.5,night)
 rect(73.08,4.62,M,.21,1.34,12.41,night)
 sign([72.96,28.32],[72.96,40.68],3.99,1.26,152)
 rect(74.71,3.94,M,.19,.07,9.6,ivory,15)
 for(let s of [-1,1])rect(L-.15,1.62,M+2.1*s,.45,3.24,.21,brass)
 tail()
 for(const a of [-1,1])bridge(a)
 // Leake Street. A single downward-facing print in the permanent fabric
 // of the Ocean floor. The long edge runs the length of the room.
 const w=20*596/1536,Y=13.416
 quad([X+w,Y,M-20],[X+w,Y,M+20],[X-w,Y,M+20],[X-w,Y,M-20],196,[1,1,1],15,'',[0,0,1,1])
 for(const s of [-1,1]){
   rect(X+s*(w+.08),Y,M,.155,.062,40.3,brass,27)
   rect(X,Y,M+s*20.08,w*2,.062,.155,brass,27)
   rect(X+s*8.44,Y-.038,M,.27,.115,40,night,27)
   rect(X+s*8.44,Y-.106,M,.13,.033,39.9,snow,15)
 }
 function tail(){
   const p=t=>[X,16+5.5*t,19-4*t-1.4*sin(PI*t)]
   sweep(p,t=>[1.19-.55*t,1.6-.5*sin(t*PI)],sea,18,17,0,16)
   for(let s of [-1,1])sweep(t=>{const [x,y,z]=p(t);return [x+s*(1.6-.49*sin(t*PI)),y,z]},.087,brass,16,20,0)
   for(let s of [-1,1]){
     const f=(u,v)=>{
       const spread=s*(u*9.6+.06*(1-u)),depth=sin(PI*u)*(1.2+1.95*v)+v*(1-u)*1.22
       return [X+spread*.18+depth-.62,21.12+u*3.64+sin(PI*u)*(.93-3.43*v)-v*(1-u)*1.43,15+spread*.984-depth*.18]
     }
     skin(f,20,6,sea,17)
     for(let j=0;j<=5;j++)sweep(u=>f(u,j/5),t=>.11*(1-t)+.034,j===0||j===5?ivory:brass,16)
   }
 }
 function bridge(s){
   const a=s<0?-2:S,b=s<0?N:66.6,count=s<0?10:7,at=t=>a+(b-a)*t
   const v=(x,y,z)=>[X+x,bridgeY(z)+y,z]
   for(let i=0;i<count;i++){
     const l=at(i/count),r=at((i+1)/count)
     quad(v(-1.65,.015,l),v(1.65,.015,l),v(1.65,.015,r),v(-1.65,.015,r),79,snow,25,'',[0,0,.47,.42])
     quad(v(-1.65,-.25,l),v(1.65,-.25,l),v(1.65,-.25,r),v(-1.65,-.25,r),59,deep,20)
     for(let d of [-1,1]){
       for(let [y,k,c,m] of [[-.26,20,deep,59],[.02,47,snow,62]])quad(v(d*1.62,y,l),v(d*1.62,y,r),v(d*1.62,y<0?.02:1.05,r),v(d*1.62,y<0?.02:1.05,l),m,c,k)
       rod(v(d*1.33,.031,l),v(d*1.33,.031,r),.027,brass)
       sweep(t=>v(d*1.61,1.03,l+t*(r-l)),t=>.062+.089*cos(t*PI)**6,ivory,8,20,0)
     }
   }
   for(let i=0;i<=count;i++){
     const z=at(i/count),h=2.84+.65*sin(i*PI/count)
     for(let d of [-1,1]){
       sweep(curve(v(1.68*d,-.23,z),v(2.09*d,1.9,z-.48),v(1.96*d,h,z-.21),v(0,h,z)),
        t=>.07+.116*cos(PI*t)**4,ivory,13)
       orb(v(1.68*d,.07,z),.215,.27,.24,ivory,20,8)
       orb(v(1.49*d,.23,z),.067,.079,.067,brass,15,6)
     }
     orb(v(0,h,z),.31,.24,.33,ivory,20,8)
     if(i)rod(v(0,h,z),v(0,2.84+.65*sin((i-1)*PI/count),at((i-1)/count)),.115,brass)
   }
   const w=s<0?N:S
   sign([X+s*1.52,w-.04*s],[X-s*1.52,w-.04*s],11.89,.41,s<0?155:156)
   sign([X-s*1.52,w+.21*s],[X+s*1.52,w+.21*s],11.89,.41,157)
 }
}
