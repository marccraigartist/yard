// Small parametric construction kit. Ellipses, tapered sweeps and curved
// panels are batched by the same renderer as the rest of the yard.
const {sin,cos,PI}=Math
export const tau=PI*2,ink=[.081,.09,.11],snow=[1.12,1.1,1.055],ivory=[1.16,1.065,.87],brass=[1.23,.77,.3],deep=[.047,.178,.192]
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function tools(E){
 const {quad,box,tube}=E
 const rect=(x,y,z,w,h,d,c=ink,k=20)=>box(x,y,z,w,h,d,59,c,k)
 const rod=(a,b,r,c=ink,n=8)=>tube(a,b,r,59,c,n,true)
 const wall=(a,b,y,t,c=ink,k=20,m=59,id='',uv=[0,0,1,1],plan=uv)=>quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],t,b[1]],[a[0],t,a[1]],m,c,k,id,uv,plan)
 const sign=(a,b,y,h,m)=>wall(a,b,y,y+h,[1,1,1],15,m)
 const skin=(f,n,l,c,k=20,m=59)=>{
   for(let i=0;i<n;i++)for(let j=0;j<l;j++)quad(f(i/n,j/l),f((i+1)/n,j/l),f((i+1)/n,(j+1)/l),f(i/n,(j+1)/l),m,c,k)
 }
 const orb=([x,y,z],w,h,d,c,k=17,n=14)=>skin((a,b)=>[x+w*sin(a*tau)*sin(b*PI),y-h*cos(b*PI),z+d*cos(a*tau)*sin(b*PI)],n,Math.ceil(n*.55),c,k)
 // Follow a space curve with a fixed binormal chosen for its principal plane.
 function sweep(f,r,c,n=24,k=20,axis=2,N=8){
   const rings=[]
   for(let i=0;i<=n;i++){
     const t=i/n,p=f(t),a=f(Math.max(0,t-.001)),b=f(Math.min(1,t+.001))
     const delta=b.map((x,j)=>x-a[j]),u=(axis+1)%3,v=(axis+2)%3,l=Math.hypot(delta[u],delta[v])||1
     const R=typeof r==='number'?r:r(t),h=Array.isArray(R)?R:[R,R]
     const ring=[]
     for(let s=0;s<N;s++){
       const pt=p.slice(),w=h[0]*cos(tau*s/N)
       pt[axis]+=h[1]*sin(tau*s/N);pt[u]-=delta[v]*w/l;pt[v]+=delta[u]*w/l
       ring.push(pt)
     }
     rings.push(ring)
     if(i)for(let s=0;s<N;s++){
       const A=rings[i-1],j=(s+1)%N
       quad(A[s],ring[s],ring[j],A[j],59,c,k)
     }
   }
 }
 const curve=(a,b,c,d)=>t=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t)
 const edge=(f,n,r,c=ink)=>{for(let i=0;i<n;i++)tube(f(i/n),f((i+1)/n),r,59,c,6)}
 return {rect,rod,wall,sign,skin,orb,sweep,curve,edge}
}
export function newMaterials(canvas){
 function title(s,c='#fff1cb',bg='#073539'){
   const o=canvas(1536,160),g=o.getContext('2d')
   g.fillStyle=bg;g.fillRect(0,0,1536,160);g.textAlign='center';g.fillStyle=c
   g.font='900 112px "Barlow Condensed",Arial,sans-serif'
   g.fillText(s,768,119,1430)
   return o
 }
 const o=canvas(512,512),g=o.getContext('2d')
 const cols=['#111130','#2fd5df','#fc458a','#ffc327','#f1ece1','#7438b5']
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    g.save();g.translate(i*128,j*128)
    g.fillStyle=cols[(i*2+j*3)%6];g.fillRect(0,0,128,128)
    g.fillStyle=cols[(i*2+j*3+2)%6]
    if((i+j)%2===0){g.beginPath();g.arc(64,64,47,0,tau);g.fill()}
    else if(i%2)for(let x=0;x<4;x++)for(let y=0;y<4;y++){if((x+y)%2)g.fillRect(x*32,y*32,32,32)}
    else {g.beginPath();g.moveTo(0,128);g.lineTo(128,0);g.lineTo(128,128);g.fill()}
    g.restore()
 }
 return [title('THE ARK OF EXTINCTION'),title('PASTERS PARADISE','#171116','#ff6512'),o,
 title('THAMESLINK   →   10','#fce1a3'),title('SCRATCH   →   12','#fce1a3'),title('THE ARK OF EXTINCTION'),
 title('THE ROLLER    →','#ffdb42','#16141b'),title('EXIT    ↓    YARD','#16141b','#ffcf10'),
 ...['01     /     LAND','02     /     SKY','03     /     OCEAN'].map(s=>title(s)),title('ROLLER GALLERY','#1b1420','#ffd019'),title('←    GALLERY','#1b1420','#ffd019')]
}
