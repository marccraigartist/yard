// The paste maze runs between the two gallery forecourts. Use a stable graph
// so every pasted sheet still has its own wall and position after a reload.
import {gallery,paradise} from './gallery.js'
export const mazeName='Paste maze'
const half=.135
const noise=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function mazePlan(seed=80){
 const n=-97.4,s=-75.56,r=56.6,l=gallery.x+10.45
 const w=Math.max(7,Math.round((r-l)/3.48)),h=7,dx=(r-l)/w,dz=(s-n)/h
 const pos=(i,j)=>[l+dx*i,n+dz*j],index=(i,j)=>i+j*w
 const centre=i=>pos(i%w+.5,Math.floor(i/w)+.5)
 const entry=index(w-1,2),exit=index(0,6)
 const open=Array.from({length:w*h},()=>new Set()),rand=noise(seed)
 const join=(i,j)=>{open[i].add(j);open[j].add(i)}
 const adj=i=>[i%w?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w].filter(j=>j>=0&&j<w*h)
 const stack=[entry]
 while(stack.length){
   const i=stack.at(-1),free=adj(i).filter(j=>!open[j].size)
   if(!free.length){stack.pop();continue}
   const j=free[Math.floor(rand()*free.length)]
   join(i,j);stack.push(j)
 }
 // Three wider meeting spaces, plus a handful of loops among the blind alleys.
 const courts=[]
 for(let [t,j] of [[.16,1],[.46,4],[.74,2]]){
    const i=Math.floor(w*t),a=index(i,j)
    join(a,a+1);join(a,a+w);join(a+1,a+w+1);join(a+w,a+w+1)
    courts.push(pos(i+1,j+1))
 }
 for(let i=0;i<Math.floor(w/3);i++){
   const a=Math.floor(rand()*open.length),ns=adj(a).filter(j=>!open[a].has(j))
   if(ns.length)join(a,ns[Math.floor(rand()*ns.length)])
 }
 const hor=(i,j)=>i>=0&&i<w&&j>=0&&j<=h&&(j===0||j===h||!open[index(i,j)].has(index(i,j-1)))
 const ver=(i,j)=>j>=0&&j<h&&i>=0&&i<=w&&(i===0?j!==6:i===w?j!==2:!open[index(i,j)].has(index(i-1,j)))
 // Merge collinear panels into large uninterrupted paste surfaces. End the
 // cross walls at the edge of a through wall to avoid coincident polygons.
 const walls=[]
 for(let axis of [0,1]){
   const along=axis?ver:hor,across=axis?hor:ver
   const xy=(i,j)=>axis?[j,i]:[i,j]
   const exists=(i,j)=>along(...xy(i,j))
   for(let j=0;j<=(axis?w:h);j++){
     for(let i=0;i<(axis?h:w);i++){
       if(!exists(i,j))continue
       let u=i
       while(exists(i+1,j))i++
       const term=k=>{
         const a=across(...xy(k,j-1)),b=across(...xy(k,j))
         return {extra:(a&&b||axis&&(a||b))?-half:half,end:!(a||b)}
       }
       const first=term(u),last=term(i+1)
       const A=pos(...xy(u,j)),B=pos(...xy(i+1,j))
       A[axis]-=first.extra;B[axis]+=last.extra
       walls.push({A,B,axis,first:first.end,last:last.end,id:'maze'+(axis?'V':'H')+j+'_'+u})
     }
   }
 }
 return {l,r,n,s,w,h,dx,dz,open,entry,exit,centre,courts,walls,east:centre(entry)[1],west:centre(exit)[1]}
}
export const insideMaze=(m,x,z,p=0)=>x>=m.l-p&&x<=m.r+p&&z>=m.n-p&&z<=m.s+p
export const mazeApproach=()=>[58.12,1.67,paradise.z,Math.PI/2,.05]
export function mazeView(m,which,from){
 if(which==='east')return [58.12,m.east,.05,Math.PI/2,1,1.67]
 if(which==='west')return [gallery.x+3.4,-68.55,.245,.46,.86,1.67]
 if(which==='both'){
   const x=(gallery.x+paradise.x+12)/2
   return [x,Math.min(-16,-16.65+(gallery.x+13)*.54),-.26,0,.78,19.97]
 }
 if(which==='above'){
   const x=(m.l+m.r)/2
   return [x,-50.52,-.462,0,.79,19.95]
 }
 const dead=m.open.flatMap((p,i)=>p.size===1&&i!==m.entry&&i!==m.exit?[i]:[])
 const others=from?dead.filter(i=>{
   const [x,z]=m.centre(i)
   return Math.hypot(x-from.x,z-from.z)>m.dx
 }):dead
 const spots=others.length?others:dead
 const i=spots[Math.floor(Math.random()*spots.length)]??Math.floor(m.w*m.h/2)
 const [x,z]=m.centre(i),[a,b]=m.centre([...m.open[i]][0])
 return [x,z,0,Math.atan2(a-x,b-z),1,1.67]
}

// The walls are textured and lit even before the first paste-up. The formwork
// joints repeat at 2.4 metres, with recessed steel tie marks and runoff.
export function mazeMaterials(canvas,cement){
 const rand=noise(93707)
 function sign(w,h,title,accent,ink,maze=false){
    const c=canvas(w,h),g=c.getContext('2d')
    g.fillStyle=accent;g.fillRect(0,0,w,h)
    g.fillStyle=ink;g.textBaseline='middle'
    const x=h*1.25
    if(maze){
       g.lineWidth=.066*h;g.strokeStyle=ink
       g.beginPath()
       for(let [i,j] of [[.14,.45],[.14,.16],[.87,.16],[.87,.84],[.14,.84],[.14,.62],[.43,.62],[.43,.39],[.64,.39],[.64,.63]]){
          g.lineTo(.06*h+i*h,j*h)
       }
       g.stroke()
    }else{
       // Offset sheets with a lifted corner.
       g.fillRect(.20*h,.22*h,.57*h,.64*h)
       g.fillStyle=accent;g.fillRect(.29*h,.10*h,.64*h,.66*h)
       g.fillStyle=ink
       g.beginPath();g.moveTo(.34*h,.13*h);g.lineTo(.92*h,.13*h);g.lineTo(.92*h,.51*h)
       g.lineTo(.71*h,.51*h);g.lineTo(.71*h,.73*h);g.lineTo(.34*h,.73*h);g.fill()
       g.beginPath();g.moveTo(.77*h,.72*h);g.lineTo(.77*h,.57*h);g.lineTo(.92*h,.57*h);g.fill()
    }
    g.fillRect(1.13*h,.12*h,.017*h,.76*h)
    g.save();g.font='800 '+(.84*h)+'px Barlow';g.letterSpacing=(h*.04)+'px'
    g.translate(x+.18*h,h*.486);g.scale((w-x-.44*h)/g.measureText(title).width,1)
    g.fillText(title,0,0);g.restore()
    for(let i=0;i<3500;i++){g.fillStyle=i%2?'#00000022':'#ffffff29';g.fillRect(rand()*w,rand()*h,rand()*3,rand()*3)}
    return c
 }
 const c=canvas(1024,768),g=c.getContext('2d')
 g.drawImage(cement,0,0,1024,768)
 const image=g.getImageData(0,0,1024,768),p=image.data
 for(let i=0;i<p.length;i+=4){
    const v=75+p[i+1]*.58+11*(rand()-.5)
    p[i]=v+4;p[i+1]=v+1;p[i+2]=v-5
 }
 g.putImageData(image,0,0)
 for(let j=0;j<2;j++){
    const x=j*512
    for(let i=0;i<420;i++){
       const a=x+rand()*512,y=rand()*768
       g.fillStyle=i%2?'#1f19100a':'#fffefa0c';g.fillRect(a,y,.3+rand()*3,rand()*264)
    }
    for(let y of [0,384]){
       g.fillStyle='#302e2628';g.fillRect(x,y,512,3)
       g.fillStyle='#faf7e958';g.fillRect(x,y+3,512,2)
       for(let a of [x+61,x+451])for(let b of [y+65,y+319]){
          for(let [offset,r,col] of [[1.9,6.3,'#fff9e6a0'],[0,6.1,'#615f58'],[-1,4.4,'#373631'],[.4,3.5,'#817c6e']]){
             g.fillStyle=col;g.beginPath();g.arc(a,b+offset,r,0,2*Math.PI);g.fill()
          }
          const fade=g.createLinearGradient(0,b,0,b+92)
          fade.addColorStop(0,'#3a2a1927');fade.addColorStop(1,'#3a2a1900')
          g.fillStyle=fade;g.fillRect(a-4,b+6,8,92)
       }
    }
    g.fillStyle='#241f1949';g.fillRect(x,0,2,768);g.fillStyle='#fff9e474';g.fillRect(x+2,0,1.5,768)
 }
 for(let i=0;i<6000;i++){
    const x=rand()*1024,y=rand()*768
    g.fillStyle=i%4?'#3b362d31':'#fff8e265'
    g.fillRect(x,y,rand()*3,rand()*3)
 }
 return [sign(2048,192,paradise.name,'#ee4c26','#fff6dd'),c,
   sign(1536,256,'PASTE MAZE','#1a2023','#ffd438',true),
   sign(1536,256,'CHOPPERCHUNKY','#1a2023','#fff7de',true),
   sign(1536,256,paradise.name,'#ed4b23','#fff6dd')]
}
const stone=73,iron=71,cap=[.40,.414,.404],black=[.15,.18,.19]
const amber=[1.42,1.1,.24],red=[1.38,.353,.14]
export function buildMaze(E,m){
 const {block,quad,box,names,targets,white}=E
 const h=3.31,t=half,accent=[amber,red,[.27,.92,.95]]
 const wallFace=(a,b,k,title,shade)=>{
   const [x,z]=a,[u,v]=b,length=Math.hypot(x-u,z-v)
   names[k]=title;targets[k]=[length/2,1.64]
   quad([x,0,z],[u,0,v],[u,h,v],[x,h,z],stone,[shade,shade,shade],0,k,
     [0,0,length/4.8,1],[0,0,length,h])
 }
 const side=(a,b,k,title,shade)=>{
    wallFace(a,b,k,title,shade)
    block(a,b)
 }
 for(let [i,{axis,A:[x,z],B:[u,v],id,first,last}] of m.walls.entries()){
    const name='Paste maze · Wall '+String(i+1).padStart(2,'0')
    const a=axis?[x+t,z]:[x,z+t],b=axis?[u+t,v]:[u,z+t]
    const c=axis?[u-t,v]:[u,z-t],d=axis?[x-t,z]:[x,z-t]
    const shade=1-.024*(i%4)
    // Clockwise from outside. The two sides never share ink or emulsion.
    if(axis){
       side(b,a,id+'A',name+' east',shade);side(d,c,id+'B',name+' west',shade)
    }else{
       side(a,b,id+'A',name+' south',shade);side(c,d,id+'B',name+' north',shade)
    }
    const end=(p,q)=>{
       block(p,q)
       const [[a,b],[c,d]]=[p,q]
       quad([a,0,b],[c,0,d],[c,h,d],[a,h,b],stone,[.81,.81,.81],0,'',[0,0,.064,1])
       for(let y of [2.90,3.055])box((a+c)/2,y,(b+d)/2,axis?.28:.014,.07,axis?.014:.28,iron,accent[i%3],8)
    }
    if(first)end(d,a);if(last)end(b,c)
    box((x+u)/2,h+.033,(z+v)/2,axis?.30:u-x,.066,axis?v-z:.30,stone,[.79,.79,.78])
    box((x+u)/2,h+.002,(z+v)/2,axis?.29:u-x,.025,axis?v-z:.29,iron,cap)
 }
 // Industrial lintels mark the two thresholds. There is no path
 // marking inside: individual pieces become landmarks.
 function gate(x,z,east){
    for(let sign of [-1,1]){
      const a=z+sign*(m.dz*.5+.03)
      box(x,2.06,a,.43,4.12,.21,iron,black)
      box(x,.19,a,.49,.38,.26,iron,cap)
      for(let y of [.51,.73,2.88,3.1])box(x,y,a,.444,.115,.22,iron,east?amber:red,8)
    }
    const w=5.58
    box(x,3.92,z,.44,1.04,w+.09,iron,black)
    for(let dir of [1,-1]){
       const a=x+dir*.228,p=z+dir*w*.5,q=z-dir*w*.5
       const tile=east?(dir>0?74:76):(dir>0?75:74)
       quad([a,3.46,p],[a,3.46,q],[a,4.39,q],[a,4.39,p],tile,white,15,'',[0,0,1,1])
    }
    box(x,3.365,z,.206,.052,2.65,iron,[1.33,1.24,.94],4)
    // Inlaid threshold bands cut into the hardstanding.
    for(let dx of [-.53,.53])box(x+dx,.015,z,.096,.021,2.87,iron,east?amber:red,8)
 }
 gate(m.r,m.east,true);gate(m.l,m.west,false)
 // Colour rings set flush into three larger courts. No murals are pre-applied.
 for(let [i,[x,z]] of m.courts.entries()){
    for(let j=0;j<52;j++){
       const p=(k,r)=>[x+Math.cos(k*Math.PI/26)*r,.013,z+Math.sin(k*Math.PI/26)*r]
       quad(p(j,1.45),p(j+1,1.45),p(j+1,1.56),p(j,1.56),iron,accent[i],8)
    }
 }
}
