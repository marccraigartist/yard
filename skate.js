// East skatepark. Sections are sampled once for both the rendering mesh and
// the walking surface. U goes along the coping. V follows the actual arc.
const PI=Math.PI,TAU=2*PI,base=.074
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
const mix=(a,b,t)=>a+(b-a)*t
const arc=t=>1-Math.sqrt(1-.953*t*t)
const quarter=t=>arc(t)/arc(1)
const roll=t=>.5-.5*Math.cos(t*PI)
const smooth=t=>t-.145*Math.sin(t*TAU)
export const parkBounds=[75.55,-80.35,97.85,-14.8]
export const parkView=[57.24,19.96,-77.25,-2.27,-.448]
export const nearPark=(x,z)=>x>72.5&&x<99.95&&z> -82.6&&z< -13
const stops=(rows)=>{
 const a=[]
 let length=0
 for(let i=0;i<rows.length;i++){
   let [v,h,curve,count=curve?26:1]=rows[i]
   if(!i){a.push({v,h,t:0});continue}
   const [start,low]=rows[i-1]
   for(let j=1;j<=count;j++){
     const q=j/count,y=mix(low,h,curve?curve(q):q),s=mix(start,v,q)
     length+=Math.hypot(s-a.at(-1).v,y-a.at(-1).h)
     a.push({v:s,h:y,t:length})
   }
 }
 for(let [i,o] of a.entries()){
    const l=a[Math.max(0,i-1)],r=a[Math.min(a.length-1,i+1)]
    // Preserve the crease between a deck and its curved transition.
    o.slope=(r.h-l.h)/(r.v-l.v)
 }
 return a
}
const reverse=fn=>t=>1-fn(1-t)
function ramp(id,title,x,z,w,rows,lips=[],guards=false){
 const path=stops(rows)
 return {id:'sk'+id,title,x,z,w,path,lips,guards,box:[x-w/2,z-path.at(-1).v,x+w/2,z-path[0].v]}
}
const bowl={id:'skBowl',title:'Bowl',x:86.75,z:-44.9,sx:1.158,sz:1,
 box:[76.86,-53.45,96.64,-36.35],
 path:stops([[2.3,0],[5.26,2.48,quarter],[6.19,2.48],[8.48,0,reverse(quarter)]])}
const parts=[
 ramp('Half','Half-pipe',91.15,-66.85,10.9,[
  [-11,2.85],[-8.86,2.85],[-4.58,0,reverse(quarter),36],[3.81,0],[8.53,3.65,quarter,38],[11.03,3.65]
 ],[-8.86,8.53],true),
 ramp('Kick','Small quarter',80.4,-75.4,6.6,[[-2.65,0],[1.2,1.35,quarter],[2.65,1.35]],[1.2]),
 ramp('Spine','Spine',80.4,-66.5,6.6,[[-2.78,0],[-.13,1.72,quarter],[.13,1.72],[2.78,0,reverse(quarter)]],[-.13,.13]),
 ramp('Roll','Speed bump',80.4,-58.25,5.85,[[-2.32,0],[0,.72,roll],[2.32,0,roll]]),
 bowl,
 ramp('Wave','Double wave',91.63,-29.76,9.52,[[-4.95,0],[-2.31,1.27,roll],[.32,.13,roll],[2.62,.8,roll],[4.95,0,roll]]),
 ramp('Quarter','Viaduct quarter',91.63,-19.49,9.52,[[-3.08,3.12],[-1.19,3.12],[3.08,0,reverse(quarter),36]],[-1.19],true),
 ramp('Table','Funbox',80.92,-29.63,6.1,[[-4.65,0],[-1.77,1.12,smooth], [1.77,1.12],[4.65,0,reverse(smooth)]],[-1.77,1.77]),
 ramp('Mini','Mini ramp',80.38,-18.88,5.95,[[-2.24,1.01],[-1.15,1.01],[2.24,0,reverse(quarter)]],[-1.15]),
 {id:'skGrind',title:'Grind rail',box:[84.89,-32.65,85.48,-26.65]},
 {id:'skLedge',title:'Ledge',box:[82.85,-24.1,85.88,-23.08]}
]
export const zones=parts
// Every view is also a playable position. Keep cameras just clear of deck edges.
export const views=[
 ['Park overview','', [parkView[0],parkView[2],parkView[4],parkView[3],.8,parkView[1]]],
 ['Half-pipe','skHalf',[90.28,-64.35,.002,-.11,1,1.67+base]],
 ['Spine & kickers','skSpine',[80.65,-62.32,-.212,.031,1,1.67+base]],
 ['Inside the bowl','skBowl',[86.55,-44.4,-.125,-1.22,1,1.67+base]],
 ['Double wave','skWave',[90.4,-23.49,-.208,-.19,1,1.67+base]],
 ['Viaduct quarter','skQuarter',[91.63,-24.08,-.077,PI,1,1.67+base]],
 ['Funbox','skTable',[80.44,-23.8,-.188,-.117,1,1.67+base]]
]
const within=(r,x,z,p=0)=>x>=r[0]-p&&x<=r[2]+p&&z>=r[1]-p&&z<=r[3]+p
const radius=(b,x,z)=>Math.hypot((x-b.x)/b.sx,(z-b.z)/b.sz)
function section(path,v){
  let l=0,h=path.length-1
  while(h-l>1){
    const k=(h+l)>>1
    if(v>path[k].v)l=k
    else h=k
  }
  const a=path[l],b=path[h]
  return mix(a.h,b.h,clamp((v-a.v)/(b.v-a.v),0,1))
}
export function groundAt(active,x,z){
  if(!within(parkBounds,x,z))return 0
  for(let r of active)if(r.path&&within(r.box,x,z)){
    const v=r.sx?radius(r,x,z):r.z-z
    return base+section(r.path,v)
  }
  return base
}
// Handle the vertical ends separately from the transitions. On a ramp it
// is possible to walk to the coping and turn round without falling through.
export function skateWalk(active,p,x,z){
 const old=groundAt(active,p.x,p.z)
 if(!nearPark(p.x,p.z)&&!nearPark(x,z))return [x,z,p.y]
 // Preserve the height slider when walking the overview.
 const offset=p.y-old
 if(offset>4)return [x,z,p.y]
 const pad=.21
 for(const r of active){
   if(!r.path||r.sx||!within(r.box,x,z,pad+.17))continue
   const [l,a,h,b]=r.box
   if(within(r.box,p.x,p.z)){
     if(r.path[0].h>.16)z=Math.min(b-pad,z)
     if(r.path.at(-1).h>.16)z=Math.max(a+pad,z)
     if(Math.max(old-base,section(r.path,r.z-z))>.19)x=clamp(x,l+pad,h-pad)
   }else if(within(r.box,x,z,pad)&&section(r.path,r.z-z)>.19){
     if(p.x<=l)x=Math.min(x,l-pad)
     else if(p.x>=h)x=Math.max(x,h+pad)
     else if(p.z<=a)z=Math.min(z,a-pad)
     else z=Math.max(z,b+pad)
   }
 }
 return [x,z,groundAt(active,x,z)+clamp(offset,.55,4)]
}


// Weathered concrete, painted shuttering, paving and the stencil are made
// from the yard's existing aggregate, with reproducible roll and grind marks.
const stone=67,panel=68,slab=69,stencil=70,metal=71
export function skateMaterials(canvas,image){
 let seed=392
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const weather=(type)=>{
   const c=canvas(768,768),g=c.getContext('2d')
   g.drawImage(image,0,0,c.width,c.height)
   const m=g.getImageData(0,0,c.width,c.height),d=m.data
   for(let i=0;i<d.length;i+=4){
     const k=d[i]*.29+d[i+1]*.6+d[i+2]*.11
     const v=k*(type===1?.37:type===0?.46:.6)+(random()-.5)*10
     if(type===1){d[i]=v*.65;d[i+1]=v+33;d[i+2]=v+41}
     else{const b=v+(type===0?91:45);d[i]=b+4;d[i+1]=b+2;d[i+2]=b-4}
   }
   g.putImageData(m,0,0)
   if(type===0){
     for(let i=0;i<100;i++){
       const x=random()*768,y=random()*768
       g.strokeStyle=i%3?'#221b180d':'#fffcf41c'
       g.lineWidth=.5+random()*2.8
       g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y+48,x+random()*19-9,y+random()*176);g.stroke()
     }
   }
   if(type===1){
     for(let x of [0,384,767]){
       g.fillStyle='#18171178';g.fillRect(x,0,2,768)
       g.fillStyle='#b7d0ce55';g.fillRect(x+2,0,2,768)
     }
     for(let x of [20,364,404,748])for(let y of [33,257,511,735]){
       g.fillStyle='#242624';g.beginPath();g.arc(x,y,4.7,0,TAU);g.fill()
       g.fillStyle='#bdbeb2';g.beginPath();g.arc(x-1,y,2.9,0,TAU);g.fill()
     }
   }
   if(type===2){
     for(let x of [0,384,767]){
       g.fillStyle='#26242090';g.fillRect(x,0,2,768);g.fillRect(0,x,768,2)
       g.fillStyle='#fffbe044';g.fillRect(x+2,0,1,768);g.fillRect(0,x+2,768,1)
     }
     for(let j=0;j<25;j++){
       g.beginPath();g.arc(random()*768,random()*768,90+random()*570,0,random()*1.6)
       g.strokeStyle='#322d2316';g.lineWidth=2*random()+1;g.stroke()
     }
   }
   return c
 }
 const c=canvas(1536,192),g=c.getContext('2d')
 g.fillStyle='#263133';g.fillRect(0,0,1536,192)
 g.fillStyle='#ffd43e'
 for(let x of [58,112,166]){
    g.beginPath();g.moveTo(x,153);g.lineTo(x+41,36);g.lineTo(x+76,36);g.lineTo(x+35,153);g.fill()
 }
 g.font='800 157px Barlow';g.fillStyle='#f2eee2';g.textBaseline='middle'
 g.save();g.translate(290,94);g.scale(1190/g.measureText('YARD   SKATEPARK').width,1)
 g.fillText('YARD   SKATEPARK',0,0);g.restore()
 for(let i=0;i<7200;i++){
    g.fillStyle=i%2?'#1925253c':'#bfbbae2e';g.fillRect(random()*1536,random()*192,random()*3,random()*3)
 }
 const steel=canvas(64,64),a=steel.getContext('2d')
 for(let i=0;i<64;i++){a.fillStyle='hsl(37 4% '+(65+random()*11)+'%)';a.fillRect(0,i,64,1)}
 return [weather(0),weather(1),weather(2),c,steel]
}
const yellow=[1.43,1.08,.20],silver=[1.1,1.15,1.17],rail=[.28,.33,.35],white=[1,1,1]
const grey=k=>[k,k,k]
const vUp=[0,1,0]
function slope(a,b,other){
 const f=(b.h-a.h)/(b.v-a.v)
 return !other||Math.abs(f-other.slope)>.76?f:other.slope
}
function onSurface(r,v){
 return base+section(r.path,v)
}
function normal(x,y,z){
 const k=1/Math.hypot(x,y,z)
 return [x*k,y*k,z*k]
}
export function buildSkatepark(E,active){
 const {quad,box,tube,names,targets,loop,block}=E
 const [L,N,R,S]=parkBounds
 const label=(key,name,u,v)=>{names[key]=name;targets[key]=[u,v]}
 const steel=(a,b,r=.04,c=silver,steps=7)=>tube(a,b,r,metal,c,steps)
 function surface(a,b,c,d,key,plan,mat=stone,shade=white,normals=null,uv=null){
    const scale=mat===panel?3.12:4.1
    const g=quad(a,b,c,d,mat,shade,8,key,uv||plan.map(k=>k/scale),plan)
    if(normals)g.normal.splice(g.normal.length-12,12,...normals.flat())
    return g
 }
 // Smooth concrete apron, with a narrow drainage strip on the road edge.
 const pad=base-.025
 quad([L,pad,S],[R,pad,S],[R,pad,N],[L,pad,N],slab,white,8,'',[0,0,4,12])
 for(let x of [L,R])box(x,.021,(S+N)/2,.15,.064,S-N,metal,rail)
 for(let z of [N,S])box((L+R)/2,.021,z,R-L,.064,.14,metal,rail)
 for(let x of [L+.26,R-.24]){
    box(x,pad+.002,(S+N)/2,.076,.006,S-N-.5,metal,yellow,8)
 }
 for(let z of [N+.24,S-.24]){
    box((L+R)*.5,pad+.003,z,R-L-.53,.006,.074,metal,yellow,8)
 }
 for(let z of [-77.4,-57.1,-35.3,-18.4]){
    box(L+.68,pad+.004,z,.33,.012,1.08,metal,rail,8)
    for(let n=0;n<13;n++)box(L+.68,pad+.013,z-.47+n*.079,.28,.012,.031,metal,[.65,.68,.69],8)
 }
 // Bold road-facing inlay on the concrete, away from the riding surfaces.
 const signX=L+.665,signZ=-64.7
 quad([signX-.39,.063,signZ-3.08],[signX-.39,.063,signZ+3.08],
      [signX+.39,.063,signZ+3.08],[signX+.39,.063,signZ-3.08],stencil,white,8,'',[0,0,1,1])
 function hurdle(x,y,z,x1,z1,h){
    const count=Math.ceil(Math.hypot(x1-x,z1-z)/1.65)
    for(let j=0;j<=count;j++){
       const xx=mix(x,x1,j/count),zz=mix(z,z1,j/count)
       box(xx,y+.025,zz,.17,.05,.17,metal,rail)
       steel([xx,y,zz],[xx,y+h,zz],.036,rail)
    }
    for(const v of [.46,h])steel([x,y+v,z],[x1,y+v,z1],.035,rail)
 }
 function line(r){
   const {x,z,w,path,id,title}=r
   const a=x-w*.5,b=x+w*.5
   const P=(u,o)=>[u,o.h+base,z-o.v]
   label(id,title+' · concrete',w*.5,path.at(-1).t*.5)
   const peak=path.reduce((l,k)=>k.h>l.h?k:l)

   for(let side of [-1,1]){
     const aim=path.filter(p=>p.h>peak.h*.49).sort((a,b)=>Math.abs(a.v-peak.v)-Math.abs(b.v-peak.v))
     const mark=aim[Math.floor(aim.length*.32)]||peak
     label(id+(side<0?'W':'E'),title+(side<0?' · road side':' · wall side'),
       side<0?path.at(-1).v-mark.v:mark.v-path[0].v,mark.h*.46)
   }
   for(let j=1;j<path.length;j++){
     const l=path[j-1],h=path[j]
     const n=normal(0,1,slope(l,h,l)),m=normal(0,1,slope(l,h,h))
     surface(P(a,l),P(b,l),P(b,h),P(a,h),id,[0,l.t,w,h.t],stone,white,[n,n,m,m])
     if(Math.max(l.h,h.h)<.001)continue
     // Cut the end panels to the real profile. Replace the four plan
     // coordinates on each trapezoid so a pasted image remains rectangular.
     for(let side of [-1,1]){
       const u=side<0?a:b,start=side<0?h:l,end=side<0?l:h
       const i=side<0?path.at(-1).v-h.v:l.v-path[0].v,k=i+h.v-l.v
       const g=surface([u,pad,z-start.v],[u,pad,z-end.v],P(u,end),P(u,start),
         id+(side<0?'W':'E'),[i,0,k,Math.max(l.h,h.h)+base-pad],panel)
       const coords=[i,0,k,0,k,end.h+base-pad,i,start.h+base-pad]
       g.plan.splice(g.plan.length-8,8,...coords)
       g.uv.splice(g.uv.length-8,8,...coords.map(x=>x/3.12))
     }
   }
   for(const lip of r.lips){
     const y=onSurface(r,lip),Z=z-lip
     steel([a-.015,y+.014,Z],[b+.015,y+.014,Z],.049,silver,9)
     // Flush, painted line on the deck. The face down the transition stays clear.
     if(id!=='skSpine'){
       const away=lip+Math.sign(lip)*(id==='skTable'?-.19:.19)
       box(x,y+.004,z-away,w,.009,.083,metal,yellow,8)
     }
   }
   for(const dir of [-1,1]){
     const edge=dir===1?path[0]:path.at(-1),Z=z-edge.v,y=base+edge.h
     if(edge.h<.05)continue
     const u=dir===1?a:b,v=dir===1?b:a,back=id+(dir===1?'S':'N')
     label(back,title+' · back',w*.5,y*.52)
     surface([u,pad,Z],[v,pad,Z],[v,y,Z],[u,y,Z],back,[0,0,w,y-pad],panel)
     steel([u,y,Z],[v,y,Z],.035,rail)
     if(r.guards){
       hurdle(a+.13,y,Z-dir*.18,b-.13,Z-dir*.18,1.06)
       for(const X of [a+.13,b-.13])hurdle(X,y,Z-dir*.18,X,Z-dir*1.43,1.06)
       // A short band of reflective yellow paint on the corner posts.
       for(const X of [a+.13,b-.13])steel([X,y+.81,Z-dir*.18],[X,y+.98,Z-dir*.18],.04,yellow)
     }
   }
 }


 function pool(r){
   const {id,path,x,z,sx,sz}=r
   const segments=88,lip=5.26,deck=6.19
   const point=(q,v,h)=>[x+sx*v*Math.cos(q),h,z+sz*v*Math.sin(q)]
   const up=(q,s)=>normal(-Math.cos(q)*s/sx,1,-Math.sin(q)*s/sz)
   const inner=id,outer=id+'Bank',floor=id+'Floor',rim=id+'Rim'
   const arcWidth=(sx+sz)*PI
   for(let [key,rad,name,v] of [[inner,4.21,'Bowl · transition',2.32],[outer,7.56,'Bowl · outer bank',1.43],[rim,5.73,'Bowl · deck',.44]]){
     loop[key]=rad*arcWidth
     label(key,name,loop[key]*.5,v)
   }
   const radius=path[0].v
   label(floor,'Bowl · base',radius*sx,radius*sz)
   const deckStart=path.find(p=>p.v===lip).t
   for(let j=0;j<segments;j++){
     const q=TAU*j/segments,k=TAU*(j+1)/segments
     const a=point(q,radius,base),b=point(k,radius,base),c=[x,base,z]
     const o=surface(c,b,a,c,floor,[0,0,2*radius*sx,2*radius*sz],stone,white,[vUp,vUp,vUp,vUp])
     const coords=[c,b,a,c].flatMap(([u,,v])=>[u-x+radius*sx,z-v+radius*sz])
     o.plan.splice(o.plan.length-8,8,...coords);o.uv.splice(o.uv.length-8,8,...coords.map(u=>u/4.1))
     for(let i=1;i<path.length;i++){
       const l=path[i-1],h=path[i]
       const outside=l.v>=deck,top=l.v>=lip&&!outside
       const start=outside?h:l,end=outside?l:h
       const key=outside?outer:top?rim:inner
       const first=outside?k:q,last=outside?q:k
       const u=loop[key]*(outside?segments-j-1:j)/segments
       const v=outside?path.at(-1).t-start.t:top?start.t-deckStart:start.t
       const n=slope(l,h,start),m=slope(l,h,end)
       const p=(a,o)=>point(a,o.v,o.h+base)
       const shade=top?grey(j%2?.95:1):outside?[.845,.89,.91]:white
       surface(p(first,start),p(last,start),p(last,end),p(first,end),key,
        [u,v,u+loop[key]/segments,v+h.t-l.t],stone,shade,
        [up(first,n),up(last,n),up(last,m),up(first,m)])
     }
     // A pool-style band of glazed blue tiles and a segmented bullnose.
     const y=base+2.48
     const strip=(r0,r1,height,color)=>quad(point(q,r0,height),point(k,r0,height),point(k,r1,height),point(q,r1,height),metal,color,8)
     strip(lip,lip+.22,y+.01,j%11===0?yellow:[.22,.56,.59])
     strip(lip+.26,lip+.29,y+.008,rail)
     strip(deck-.10,deck-.035,y+.009,yellow)
     steel(point(q,lip,y+.01),point(k,lip,y+.01),.057,silver,6)
   }
 }
 for(let r of active){
    if(r.sx)pool(r)
    else if(r.path)line(r)
    else if(r.id==='skGrind'){
      const x=85.18,y=base+.62
      for(let z of [-32.41,-29.65,-26.91]){
        box(x,y/2,z,.091,y,.091,metal,rail)
        box(x,.09,z,.28,.056,.24,metal,rail)
        box(x,y-.13,z,.098,.14,.098,metal,yellow)
      }
      steel([x,y,-32.65],[x,y,-26.65],.054,silver,9)
      block([x,-32.65],[x,-26.65])
    }else{
      const [a,n,b,s]=r.box,h=.64
      const corner=[[a,s],[b,s],[b,n],[a,n],[a,s]]
      let u=0
      for(let i=0;i<4;i++){
        const [x,z]=corner[i],[X,Z]=corner[i+1],w=Math.hypot(x-X,z-Z)
        surface([x,pad,z],[X,pad,Z],[X,h,Z],[x,h,z],r.id,[u,0,u+w,h-pad])
        block([x,z],[X,Z]);u+=w
      }
      loop[r.id]=u;label(r.id,'Grind ledge',1.5,.33)
      surface([a,h,s],[b,h,s],[b,h,n],[a,h,n],r.id+'Top',[0,0,b-a,s-n])
      label(r.id+'Top','Grind ledge · top',1.5,.51)
      for(let z of [n,s])box((a+b)/2,h,z,b-a,.065,.069,metal,rail)
    }
 }
}

