import {both,black,chrome,glass,red,white,steel,pi,cos,sin} from './bodywork.js'
export function bus({e,q,box,tube,orb,wheel,path,side,label,disc,ground,detail}){
 const C=0xd8191b,L=5.62,W=1.266,window=0x202931
 const xs=[-5.62,-5.55,-5.39,-5.18,-3.72,3.61,5.15,5.4,5.55,5.62]
 const section=x=>1.273-.335*(Math.max(0,Math.abs(x)-5.1)/.52)**2
 const ys=[.258,.906,1.19,1.93,2.29,2.58,3.13,3.97,4.159,4.277,4.33,4.37,4.4]
 const offsets=[.039,.006,0,0,.005,.006,.01,.022,.056,.122,.247,.512,1]
 for(const s of both){
   const k=side(s)
   const point=(x,j)=>[x,ys[j],s*section(x)*(1-offsets[j])]
   for(let i=1;i<xs.length;i++){
     let a=xs[i-1],b=xs[i]
     for(let j=0;j<ys.length-1;j++){
       const v=[point(a,j),point(b,j),point(b,j+1),point(a,j+1)]
       q(...(s===1?v:v.reverse()),C,j>=9?'H':k)
     }
   }
   for(let j=0;j<ys.length-1;j++){
     const a=point(L*s,j),b=point(L*s,j+1)
     q(a,[a[0],a[1],-a[2]],[b[0],b[1],-b[2]],b,C,s>0?'F':'B')
   }
   // Continuous dark glazing ribbons and diagonal red staircase.
   const p=(x,y,d=.02)=>[x,y,s*(W+d)]
   for(let [x1,x2,y,h,n] of [[-4.85,1.623,1.205,1.121,5],[-5.1,2.698,3.07,1.044,6],[2.785,5.103,3.07,1.045,2],[2.172,5.112,1.261,1.219,3]]){
     box((x1+x2)/2,y+h/2,s*(W+.002),x2-x1,h,.033,black,k)
     for(let i=0;i<n;i++){
       const a=x1+i*(x2-x1)/n+.042,b=x1+(i+1)*(x2-x1)/n-.042
       q(p(a,y+.053),p(b,y+.053),p(b,y+h-.053),p(a,y+h-.053),window,k,18,'glass')
       box((a+b)/2,y+h*.72,s*(W+.027),b-a,.021,.012,black,k,20)
     }
   }
   q(p(.779,1.179,.037),p(1.906,1.179,.037),p(3.557,4.131,.037),p(2.574,4.131,.037),C,k)
   q(p(1.416,1.205,.044),p(1.867,1.205,.044),p(3.46,4.062,.044),p(3.108,4.062,.044),glass,k,18)
   for(const x of [-3.7,3.675]){
     tube([x,.589,s*1.117],[x,.589,s*1.296],.561,black,24,20)
     wheel(x,.526,s*1.217,.522,.282,'wheel')
     path(Array.from({length:21},(_,i)=>[x+.623*cos(pi*i/20),.529+.623*sin(pi*i/20),s*1.304]),.037,C,17,6,k)
   }
   if(s<0){
     for(const x of [-.545,4.973]){
       for(const a of [x-.32,x+.32]){
         box(a,1.362,s*1.317,.64,2.252,.052,black,k)
         box(a,1.41,s*1.347,.51,1.955,.026,glass,k,18)
         box(a,.398,s*1.376,.54,.057,.023,0xe9c934,k)
       }
     }
   }
   for(let i=0;i<20;i++)box(-4.934,.476+i*.069,s*1.286,.45,.026,.024,0x68161d,k,20)
   path([p(-4.81,1.131),p(4.96,1.131)],.016,0xe05343,17,5,k)
   label(p(-1.669,2.7,.046),5.727,.627,k,'ad')
   disc(p(-.211,.722,.031),.199,.199,k,'round')
   label(p(4.022,2.79,.06),.754,.232,k,'route')
   path([[5.47,2.7,.933*s],[5.853,2.705,s*1.48],[5.879,2.254,s*1.522]],.028,black,20,6)
   box(5.847,2.218,s*1.505,.111,.298,.137,0xe7ad2c)
   for(const [y,z,r] of [[.594,.851,.154],[.497,.592,.054]]){
     tube([L-.055,y,s*z],[L+.074,y,s*z],r+.037,chrome,18,19)
     tube([L+.074,y,s*z],[L+.093,y,s*z],r,0xdebba2,18,22)
   }
   for(let y of [.55,.69,.83])tube([-L-.043,y,s*.809],[-L+.018,y,s*.809],.052,y>.8?0xff9a16:red,10,22)
 }
 box(0,.257,0,10.91,.187,2.31,black,'',20)
 for(let [y,t] of [[1.082,2.589],[3.063,4.141]]){
   for(let i=0;i<8;i++){
     const p=(i,h)=>{const u=i/4-1;return [L+.102-.182*u*u,h,1.182*u]}
     q(p(i,y),p(i+1,y),p(i+1,t),p(i,t),glass,'F',18,'glass')
     if(i===4||i===0||i===7)tube(p(i,y),p(i,t),.022,black,6,20)
   }
   for(const s of both)q([5.538,y,s*1.182],[5.07,y,s*1.29],[5.07,t,s*1.283],[5.538,t,s*1.182],window,side(s),18,'glass')
 }
 for(const s of both)path([[5.701,1.161,s*.404],[5.74,1.471,s*.124],[5.743,2.295,s*.074]],.018,black,20)
 label([L+.044,2.812,0],1.863,.471,'F','route','F',22)
 label([L+.045,.452,0],.535,.131,'F','reg')
 box(-L-.012,2.881,0,.035,1.203,1.83,glass,'B',18)
 label([-L-.035,1.41,0],1.633,.581,'B','grille')
 ground(0,0,L*2,W*2)
}
