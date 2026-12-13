import {rects} from './livery.js'
import {toYard} from './showground.js'
export const pi=Math.PI,tau=pi*2, sin=Math.sin,cos=Math.cos
export const both=[-1,1],black=0x17191b,steel=0x96999b,chrome=0xb7b9bb,white=0xe8e8e2,glass=0x293542,red=0xd81715,tyre=0x353437
const names={L:'left side',R:'right side',H:'upper panels',F:'front',B:'rear',D:'underside'}
const tones=new Map()
function tone(c){
 if(!tones.has(c))tones.set(c,[(c>>16)/242,((c>>8)&255)/242,(c&255)/242])
 return tones.get(c)
}
const mid=(a,b)=>a.map((x,i)=>(x+b[i])*.5)
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const side=s=>s>0?'R':'L'
const ink=(k,[x,y,z])=>k==='L'?[-x,y]:k==='R'?[x,y]:k==='F'?[-z,y]:k==='B'?[z,y]:k==='D'?[x,z]:[x,-z]
export const colour=(c,f)=>[16,8,0].reduce((v,b)=>v*256+Math.min(255,Math.round((c>>b&255)*f)),0)
export function body(E,e,zone){
 const key='show'+e.id
 const point=([x,y,z])=>[e.x+e.c*x+e.s*z,y,e.z-e.s*x+e.c*z]
 const localEnds={}
 function q(A,B,C,D,col=white,k='',type=17,tile='enamel',coords){
   const verts=[A,B,C,D],p=verts.map(point)
   const plan=k?(coords||verts.map(v=>ink(k,v))).flat():[0,0,1,0,1,1,0,1]
   const u=[plan[0],plan[2],plan[4],plan[6]],v=[plan[1],plan[3],plan[5],plan[7]]
   const rect=[Math.min(...u),Math.min(...v),Math.max(...u),Math.max(...v)]
   const [x,y,w,h]=rects[tile]
   const uv=[(x+2)/2048,1-(y+h-2)/2048,(x+w-2)/2048,1-(y+2)/2048]
   const id=k?key+k:''
   const g=E.quad(...p,77,tone(col),type,id,uv,rect)
   if(k){
     g.plan.splice(g.plan.length-8,8,...plan)
     if(!localEnds[k]){
       E.names[id]=e.name+' · '+(names[k]||k)
       localEnds[k]=true
       E.targets[id]=[(rect[0]+rect[2])/2,(rect[1]+rect[3])/2]
     }
   }
   return g
 }
 function box(x,y,z,w,h,d,col=black,k='',type=17,tile='enamel'){
   const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,u=y-h/2,v=y+h/2
   const K=n=>k==='*'?n:k
   q([l,u,b],[r,u,b],[r,v,b],[l,v,b],col,K('R'),type,tile)
   q([r,u,a],[l,u,a],[l,v,a],[r,v,a],col,K('L'),type,tile)
   q([r,u,b],[r,u,a],[r,v,a],[r,v,b],col,K('F'),type,tile)
   q([l,u,a],[l,u,b],[l,v,b],[l,v,a],col,K('B'),type,tile)
   q([l,v,b],[r,v,b],[r,v,a],[l,v,a],col,K('H'),type,tile)
   q([l,u,a],[r,u,a],[r,u,b],[l,u,b],col,K('D'),type,tile)
 }
 function tube(A,B,r,col=steel,n=8,type=17,cap=true,tip=r,k='',tile='enamel'){
   const axis=unit(B.map((x,i)=>x-A[i])),u=unit(cross(axis,Math.abs(axis[1])>.95?[1,0,0]:[0,1,0])),v=cross(axis,u)
   const at=(a,t,r)=>a.map((x,j)=>x+r*(cos(t)*u[j]+sin(t)*v[j]))
   let a=at(A,0,r),b=at(B,0,tip)
   for(let i=1;i<=n;i++){
     const t=tau*i/n,c=at(A,t,r),d=at(B,t,tip)
     const K=k==='*'?side((a[2]+c[2])*.5-A[2]):k
     q(a,c,d,b,col,K,type,tile)
     if(cap){q(A,c,a,a,col,K,type);q(B,b,d,d,col,K,type)}
     a=c;b=d
   }
 }
 function path(points,r,col=steel,type=19,n=6,k=''){
   for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,col,n,type,false,r,k)
 }
 function orb(x,y,z,rx,ry,rz,col,type=17,n=12,m=7,k='',lo=-pi/2,hi=pi/2){
   const P=(i,j)=>{let a=tau*i/n,t=lo+j*(hi-lo)/m;return [x+rx*cos(t)*cos(a),y+ry*sin(t),z+rz*cos(t)*sin(a)]}
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const a=P(i,j),b=P(i,j+1),c=P(i+1,j+1),d=P(i+1,j)
     q(a,b,c,d,col,k==='*'?side(sin((i+.5)*tau/n)):k,type)
   }
 }
 // Planar transfer on the skin. Triangulated fans carry independent texture
 // coordinates at the centre so circular crests don't have a square backing.
 function disc(centre,r,h,face,tile,col=0xf2f2f2,k=face,type=17,n=24){
   const [x,y,z]=centre
   const pt=(u,v)=>face==='H'?[x+u*r,y,z-v*h]:face==='F'||face==='B'?[x,y+v*h,z+(face==='F'?-1:1)*r*u]:[x+(face==='L'?-1:1)*r*u,y+v*h,z]
   const [a,b,w,l]=rects[tile]
   const uv=(s,t)=>[(a+w/2+s*(w/2-2))/2048,1-(b+l/2-t*(l/2-2))/2048]
   for(let i=0;i<n;i++){
     const t=tau*i/n,j=tau*(i+1)/n
     const A=pt(cos(t),sin(t)),B=pt(cos(j),sin(j))
     const group=q(centre,A,B,B,col,k,type,tile)
     group.uv.splice(group.uv.length-8,8,...uv(0,0),...uv(cos(t),sin(t)),...uv(cos(j),sin(j)),...uv(cos(j),sin(j)))
   }
 }
 function label([x,y,z],w,h,face,tile,k=face,type=17,col=0xf2f2f2){
   const P=(i,j)=>face==='F'||face==='B'?[x,y+j*h/2,z+i*w/2*(face==='F'?-1:1)]:face==='H'?[x+i*w/2,y,z-j*h/2]:[x+i*w/2*(face==='L'?-1:1),y+j*h/2,z]
   q(P(-1,-1),P(1,-1),P(1,1),P(-1,1),col,k,type,tile)
 }
 function ground(x,z,w,d){
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>toYard(e,x+a*w/2,z+b*d/2))
   for(let i=0;i<4;i++)E.block(corners[i],corners[(i+1)%4])
 }
 function wheel(x,y,z,r,w,style='hub'){
   let sign=Math.sign(z)||1,N=style==='monster'?36:20
   const tyreCol=style==='monster'?0x333336:tyre
   const section=[[-.5,.74],[-.48,.9],[-.34,1],[.34,1],[.48,.90],[.5,.71],[.485,.57],[.37,.51]]
   const pt=([a,f],i)=>[x+r*f*cos(i),y+r*f*sin(i),z+sign*w*a]
   for(let i=0;i<N;i++){
     const a=i*tau/N,b=(i+1)*tau/N
     for(let j=0;j<section.length-1;j++){
       const lo=section[j],hi=section[j+1]
       const rim=j===6
       q(pt(lo,a),pt(lo,b),pt(hi,b),pt(hi,a),rim?chrome:tyreCol,'',rim?19:20,rim?'enamel':'rubber')
     }
   }
   for(let s of z===0?both:[sign]){
     const K=side(s),Z=z+s*w*.405
     disc([x,y,Z],r*.57,r*.57,K,style==='hub'?'hub':'wheel',0xeeeeee,'',22,N)
     tube([x,y,Z],[x,y,Z+s*w*.16],r*(style==='hub'?.302:.12),chrome,14,19,true,r*(style==='hub'?.27:.1))
   }
   if(z) tube([x,y,z-sign*w*.47],[x,y,z-sign*w*.46],r*.79,black,12,20)
   if(style==='monster'){
     for(let j=0;j<22;j++)for(const s of both){
       const a=tau*j/22+s*.018
       const p=(i,d,f)=>[x+r*f*cos(i),y+r*f*sin(i),z+d*w]
       const pts=[[a-.075,0],[a+.06,0],[a+.18,.41*s],[a+.045,.41*s]]
       const A=pts.map(t=>p(...t,1.075)),B=pts.map(t=>p(...t,.91))
       q(...A,0x333337,'',20,'rubber')
       for(let i=0;i<4;i++)q(A[i],A[(i+1)%4],B[(i+1)%4],B[i],tyre,'',20,'rubber')
     }
   }
 }
 function detail(yes){zone((yes?'detail':'display')+e.id)}
 detail(false)
 return {q,box,tube,path,orb,disc,label,ground,wheel,detail,side,key,e}
}
