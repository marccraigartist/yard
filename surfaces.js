import {exhibits} from './showground.js'
import {buildings,signTypes} from './plan.js'
export function lettering(canvas){
 let list=[],seed=983
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=17;i<=56;i++){
  let W=i>=37&&i<=47||i>=53?1024:384,H=i>=30&&i!==48?128:384,c=canvas(W,H),g=c.getContext('2d')
  const red='#ce1c25',white='#f3f0e5',blue='#00519c',black='#222324'
  const box=(col,x=0,y=0,w=W,h=H)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const ring=(col,r)=>{g.fillStyle=col;g.beginPath();g.arc(192,192,r,0,Math.PI*2);g.fill()}
  const line=(col,w,pts)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let p of pts)g.lineTo(...p);g.stroke()}
  const title=(s,size,y,col=white,font='Barlow',width=W*.89)=>{
    g.textAlign='center';g.fillStyle=col;g.font='800 '+size+'px '+font;g.fillText(s,W/2,y,width)
  }
  let t=signTypes[i-17]
  if(i<30){
   box(red)
   if(i<21){
     ring(white,149);title(t,190,259,black,'Arial',254)
   }else if(t==='noentry')box(white,39,157,306,70)
   else if(t==='giveway'||t==='warning'){
     g.save();if(t==='giveway'){g.translate(0,384);g.scale(1,-1)}
     g.fillStyle=white;g.beginPath();g.moveTo(192,88);g.lineTo(58,348);g.lineTo(326,348);g.fill();g.restore()
     if(t==='warning')title('!',213,317,black)
     else {title('GIVE',75,117,black);title('WAY',73,181,black)}
   }else if(t==='stop'){
     line(white,10,Array.from({length:9},(_,a)=>[192+194*Math.cos((a+.5)*Math.PI/4),192+194*Math.sin((a+.5)*Math.PI/4)]))
     title('STOP',151,245)
   }else if(t==='height'){
     box('#262525');for(let j=-5;j<7;j++)line('#f3c821',29,[[j*86,0],[j*86-384,384]])
     ring(red,187);ring(white,150);title('4.5 m',99,225,black)
     for(let y of [95,290])line(black,20,[[161,y],[192,y+(y>190?-28:28)],[223,y]])
   }else{
     box(white);box(blue,9,9,366,366)
     if(t==='parking')title('P',326,303,white,'Arial')
     else if(t==='deadend'){box(white,161,101,62,230);box(white,67,39,250,98);box(red,80,52,224,72)}
     else{ring(blue,192);g.translate(192,192);g.rotate(t==='left'?Math.PI*.75:Math.PI*.25);line(white,45,[[-124,0],[126,0]]);line(white,45,[[24,-103],[127,0],[24,103]]);g.resetTransform()}
   }
  }else if(i<37||i>=49&&i<=52){
    box(white);box(black,6,6,W-12,H-12);title('ARCH   '+String(i<37?i-29:i-41).padStart(2,'0'),88,97)
  }else if(i!==48){
    box('#c5b89c');box(['#223330','#51312a','#23313a'][i%3],6,6,W-12,H-12)
    const label=['MILL  No. 4    •    SPINNING','IRON   FOUNDRY','BOND   STORE   03','','PATTERNS   &   JOINERY','BOILER   HOUSE','PRINT   WORKS','VEHICLE   REPAIRS'][i-37]||(buildings[i<48?i-37:i-42]||['',''])[1].toUpperCase()
    title(label,105,99,'#ddcdb0')
  }else{box(blue);title('WC',206,266)}
  for(let n=0;n< (i>36?9800:980);n++){
   box(n%4?'#24180c32':'#bcada859',rand()*W,rand()*H,rand()*(i>36?7:4),rand()*4)
  }
  list.push(c)
 }
 return list
}

// Orthographic height buffer built once from the static geometry for the sun.
export function sunlight(groups){
 const N=2048,data=new Uint8Array(N*N),X=[],Y=[],Z=[],k=N/240
 for(let g of groups.values()){
  if(g.floor||g.k.includes('grass')||g.mat===4||g.mat===62)continue
  const p=g.position
  for(let o=0;o<p.length;o+=12){
   if(p[o]>110)continue
   let lo=N,hi=0
   for(let j=0;j<4;j++){
     const i=o+j*3,h=p[i+1]
     X[j]=(p[i]+120-.79*h)*k;Y[j]=(p[i+2]+120-.62*h)*k;Z[j]=h*8
     lo=Math.min(lo,Y[j]);hi=Math.max(hi,Y[j])
   }
   for(let row=Math.max(0,Math.ceil(lo-.5));row<Math.min(N,hi-.5);row++){
     const v=row+.5
     let left=N,right=-N,z0=0,z1=0
     for(let j=0;j<4;j++){
       const l=(j+1)%4
       if((Y[j]>v)===(Y[l]>v))continue
       let s=(v-Y[j])/(Y[l]-Y[j]),x=X[j]+s*(X[l]-X[j]),z=Z[j]+s*(Z[l]-Z[j])
       if(x<left){left=x;z0=z}if(x>right){right=x;z1=z}
     }
     const dz=(z1-z0)/(right-left)
     for(let x=Math.max(0,Math.ceil(left-.5));x<Math.min(N,right-.5);x++){
       const idx=row*N+x,h=z0+(x+.5-left)*dz
       if(h>data[idx])data[idx]=Math.min(255,h)
     }
   }
  }
 }
 return {data,N}
}

// Distance-softened contact shadows for pillars, wheels, wall bases and railway beds.
export function contacts(canvas,groups,walls){
 const N=1536,c=canvas(N,N),g=c.getContext('2d'),S=N/208
 g.fillStyle='#fff';g.fillRect(0,0,N,N);g.translate(N/2,N/2);g.scale(S,S)
 g.strokeStyle='#656565';g.lineWidth=.23;g.lineCap='round'
 g.beginPath()
 for(let [[a,b],[x,z]] of walls)if(a<150){g.moveTo(a,b);g.lineTo(x,z)}
 g.stroke()
 // Contact under the Saatchi wings and colonnade, clear at the entrance.
 g.fillStyle='#424242'
 g.fillRect(-52.65,-96,27.3,19.2)
 g.beginPath();g.arc(-80,-40.5,12.68,0,Math.PI*2);g.fill()
 g.beginPath();g.arc(-80,-82,12.68,0,Math.PI*2);g.fill()
 g.fillRect(29.5,66.4,31.8,20.24)
 g.fillRect(66.5,66.4,31.8,20.24)
 g.fillRect(57.45,86.4,12.9,9.6)
 for(const u of [-5.75,-3.75,-1.75,1.75,3.75,5.75])g.fillRect(63.9-u-.58,63.42,1.16,1.16)
 // Broad contact beneath parked bodies and individual pools under the feet.
 for(const e of exhibits){
   g.save();g.translate(e.x,e.z);g.rotate(-e.a)
   g.fillStyle=e.id==='monster'?'#626262':'#262626'
   if(e.id==='walker'){
     for(let x of [-5.06,5.06])for(let z of [-3.04,3.04]){
       g.beginPath();g.arc(x,z,2.24,0,Math.PI*2);g.fill()
     }
   }else if(e.id==='heli'||e.id==='plane'){
     g.fillStyle='#8c8c8c'
     g.beginPath();g.ellipse(.4,0,e.length*.43,e.id==='plane'?.93:1.29,0,0,Math.PI*2);g.fill()
   }else g.fillRect(-e.length*.493,-e.width*.535,e.length*.986,e.width*1.07)
   g.restore()
 }
 for(let o of groups.values()){
   const k=o.key
   if(!k||(!/^motor\d+$/.test(k)&&!/^car\d+$/.test(k)&&k!=='loo'))continue
   let minX=1000,maxX=-1000,minZ=1000,maxZ=-1000
   if(o.position[1]>5)continue
   for(let j=0;j<o.position.length;j+=3){
    const x=o.position[j],z=o.position[j+2]
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
   }
   g.fillStyle=k.startsWith('car')?'#555':'#282828'
   g.fillRect(minX-.06,minZ-.06,maxX-minX+.12,maxZ-minZ+.12)
 }
 const rgba=g.getImageData(0,0,N,N).data,data=new Uint8Array(N*N),tmp=new Uint8Array(N*N)
 for(let i=0;i<data.length;i++)data[i]=rgba[i*4]
 for(let n of [3,2,2]){
   for(let y=0;y<N;y++){
     let s=0,i=N*y
     for(let x=0;x<n*2;x++)s+=data[i+x]
     for(let x=n;x<N-n;x++){
       s+=data[i+x+n];tmp[i+x]=s/(n*2+1);s-=data[i+x-n]
     }
   }
   for(let x=0;x<N;x++){
     let s=0
     for(let y=0;y<n*2;y++)s+=tmp[x+N*y]
     for(let y=n;y<N-n;y++){
       s+=tmp[x+N*(y+n)];data[x+N*y]=s/(n*2+1);s-=tmp[x+N*(y-n)]
     }
   }
 }
 return {data,N}
}
