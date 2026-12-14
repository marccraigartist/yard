import {buildGangway} from './gangway.js?v=link1'
import {buildCity} from './city.js'
import {buildBucket} from './paste.js'
import {buildSky} from './sky.js'
import {buildArk} from './ark.js'
import {buildChunk} from './chunk.js?v=link1'
import {buildSeven} from './max7.js'
import {buildCrossing} from './digitapolis.js'
import {alaska} from './rites.js'
import {buildMap} from './mind.js?v=link1'
import {buildRites} from './rites.js'
import {buildSaatchi} from './saatchi.js'
import {exhibits} from './showground.js'
import {body} from './bodywork.js'
import {walker} from './walker.js'
import {car} from './cars.js'
import {bus} from './bus.js'
import {aircraft} from './aircraft.js'
import {mazePlan,buildMaze} from './maze.js'
import {buildGallery} from './gallery.js?v=link1'
import {buildSkatepark} from './skate.js'
import {zones} from './skate.js'
import {buildLink} from './link-train.js'
import {last as gate,width as opening,trainKey} from './link-route.js'
import {buildings,arches,fleet,signs,signTypes,edge,sidings} from './plan.js'
import {decorate,makeTrain} from './rolling.js'
import * as T from './three.module.min.js'
const V=(a)=>new T.Vector3(...a)
export const names={hall:'Warehouse interior',shell:'Warehouse exterior',wagon:'Freight wagon',vault:'North vault',vault2:'South vault',retaining:'Yard wall',facade:'Photo façade',room:'Photo interior',portal:'Tunnel entrance'}
export function generate(){
 const groups=new Map(),walls=[],targets={},limits={},loop={}
 let zone='world';let seed=7382624
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const iron=[.39,.39,.36],black=[.22,.23,.24],grey=[.84,.83,.78],rust=[1.26,.57,.31],cream=[1.2,1.17,1.11],gold=[2.0,1.24,.21],white=[1,1,1]
 function quad(a,b,c,d,mat=3,col=white,kind=2,key='',uv=null,plan=null){
   let k=key?(key==='facade'?key:key+'_'+mat):'m'+mat+'_'+(kind===1?'floor':zone)
   if(trainKey(key))k+='_'+zone
   if(key&&!names[key])names[key]=key
   if(!groups.has(k))groups.set(k,{k,key,mat,floor:kind===1,position:[],normal:[],uv:[],tint:[],kind:[],plan:[],index:[]})
   const g=groups.get(k),o=g.position.length/3
   const U=V(b).sub(V(a)),W=V(d).sub(V(a)),n=U.clone().cross(W).normalize().toArray()
   if(n[0]===0&&n[1]===0&&n[2]===0){
     const alt=V(c).sub(V(a)).cross(W).normalize().toArray()
     n.splice(0,3,...(alt.some(Boolean)?alt:[0,1,0]))
   }
   const size=[1.55,3.6,5.8,2.9,1,1,1,1,1,1,1,1.95][mat]||1
   uv=uv||[0,0,U.length()/size,W.length()/size]
   const [x,y,r,t]=uv
   const p=plan||uv,[l,m,h,j]=p
   if(key){
     const bb=limits[key]||[Infinity,Infinity,-Infinity,-Infinity]
     limits[key]=[Math.min(bb[0],l,h),Math.min(bb[1],m,j),Math.max(bb[2],l,h),Math.max(bb[3],m,j)]
   }
   g.position.push(...a,...b,...c,...d)
   g.uv.push(x,y,r,y,r,t,x,t)
   g.plan.push(l,m,h,m,h,j,l,j)
   for(let i=0;i<4;i++){g.normal.push(...n);g.tint.push(...col);g.kind.push(kind)}
   g.index.push(o,o+1,o+2,o,o+2,o+3);return g
 }
 function box(x,y,z,w,h,d,mat=3,col=iron,kind=2){
   let a=x-w*.5,b=x+w*.5,c=z-d*.5,e=z+d*.5,f=y-h*.5,t=y+h*.5
   let pts=[[a,e],[b,e],[b,c],[a,c],[a,e]]
   for(let i=0;i<4;i++){
     const [u,v]=pts[i],[r,s]=pts[i+1],shade=[1,.83,.75,.63][i]
     quad([u,f,v],[r,f,s],[r,t,s],[u,t,v],mat,col.map(n=>n*shade),kind)
   }
   quad([a,t,e],[b,t,e],[b,t,c],[a,t,c],mat,col.map(n=>n*1.2),kind)
   quad([a,f,c],[b,f,c],[b,f,e],[a,f,e],mat,col.map(n=>n*.62),kind)
 }
 function tube(A,B,r,mat=3,col=iron,steps=10,caps=false){
   const a=V(A),b=V(B),axis=b.clone().sub(a).normalize(),u=axis.clone().cross(Math.abs(axis.y)>.8?V([0,0,1]):V([0,1,0])).normalize(),v=axis.clone().cross(u),P=(q,i)=>q.clone().addScaledVector(u,r*Math.cos(i)).addScaledVector(v,r*Math.sin(i)).toArray()
   for(let i=0;i<steps;i++){
     const p=Math.PI*2*i/steps,q=Math.PI*2*(i+1)/steps
     const tint=col.map(f=>f*(.67+.46*Math.cos(p-.45)))
     quad(P(a,p),P(a,q),P(b,q),P(b,p),mat,tint)
     if(caps){quad(A,P(a,p),P(a,q),A,mat,col);quad(B,P(b,q),P(b,p),B,mat,col)}
   }
 }
 function block(a,b){walls.push([a,b])}
 function poly(key,pts,y0,y1,mat=0,kind=0,tint=white,closed=false,offset=0){
   let u=offset,sz=[1.52,3.8,4.4,2.85,1,1,1,1,1,1,1,1.95][mat]
   for(let i=0;i<pts.length-1;i++){
     const [a,b]=pts[i],[x,z,skip]=pts[i+1],w=Math.hypot(x-a,z-b)
     if(!skip){
       quad([a,y0,b],[x,y0,z],[x,y1,z],[a,y1,b],mat,tint,kind,key,[u/sz,y0/sz,(u+w)/sz,y1/sz],[u,y0,u+w,y1])
       if(y0<1.67&&y1>1.55)block([a,b],[x,z])
     }
     u+=w
   }
   if(closed)loop[key]=u
   return u
 }
 function sign(x,y,z,w,h,mat,col=white){
    quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],mat,col,2,'',[0,0,1,1])
 }
 function sky(cx){
   const q=cx?44:134,h=cx?29:86
   const pts=[[cx-q,-q],[cx+q,-q],[cx+q,q],[cx-q,q],[cx-q,-q]]
   for(let i=0;i<4;i++){
    const [x,z]=pts[i],[a,b]=pts[i+1]
    const y=cx?-.5:5.4
    if(!cx){
      // Foliage falls away from the coping. There is no extra apron behind the wall.
      const f=edge/q
      quad([x*f,-.08,z*f],[a*f,-.08,b*f],[a,y,b],[x,y,z],4,white,9,'',[i%2,0,1-i%2,.154])
    }
    quad([x,y,z],[a,y,b],[a,h,b],[x,h,z],4,white,9,'',[i%2,cx?.015:.154,1-i%2,1.24])
   }
   quad([cx-q,h,-q],[cx+q,h,-q],[cx+q,h,q],[cx-q,h,q],4,white,9,'',[.1,1.5,.9,1.75])
   const d=cx?q:edge
   if(cx)quad([cx-d,0,d],[cx+d,0,d],[cx+d,0,-d],[cx-d,0,-d],2,white,1)
   else{
     const tile=(l,r,t,b)=>quad([l,0,b],[r,0,b],[r,0,t],[l,0,t],2,white,1,'',[(l+d)/5.8,(d-b)/5.8,(r+d)/5.8,(d-t)/5.8])
     tile(-d,d,-d,d)
   }
 }
 // EXPAND
 const E={quad,box,tube,poly,block,sign,rand,names,targets,loop,grey,iron,black,gold,cream,white,rust}
 sky(0)
 // The outside boundary is exactly 10 imperial feet, inclusive of the brick coping.
 const outline=[[-edge,-edge],[edge,-edge],[edge,edge],[-edge,edge],[-edge,-edge]]
 for(let i=0;i<4;i++){
   let [x,z]=outline[i],[r,s]=outline[i+1],dx=Math.sign(r-x),dz=Math.sign(s-z),w=Math.hypot(r-x,s-z)
   let key=['north','east','south','west'][i]
   names[key]=key[0].toUpperCase()+key.slice(1)+' boundary'
   // Keep the pier spacing and unrolled coordinates for all existing artwork.
   const start=[40,34,40,36][i],pts=[[x,z]]
   let before=start
   for(let t=start+5-8*Math.floor((start+4)/8);t<w-1;t+=8){
     if(t<start)before+=.34
     let a=x+dx*t,b=z+dz*t
     pts.push([a,b],[a-dz*.17,b+dx*.17],[a-dz*.17+dx*.36,b+dx*.17+dz*.36],[a+dx*.36,b+dz*.36])
   }
   pts.push([r,s]);poly(key,pts,0,2.945,11,0,white,false,-before)
   targets[key]=[i%2?65:60,1.47]
   box((r+x)*.5,.5*(3.048+2.945),(s+z)*.5,dx?w:.45,.103,dz?w:.45,0,[.84,.74,.72])
 }
 // Viaduct. Both elevations use continuous plan coordinates and real arch openings.
 zone='bridge'
 const Z=-2,Q=-12,R=4.5,spring=2.45,deck=8.08
 names.bridge='Viaduct · works side';names.back='Viaduct · rail side'
 targets.bridge=[67,3.1];targets.back=[67,3.1]
 for(let face of [1,-1]){
    const z=face===1?Z:Q,k=face===1?'bridge':'back'
    function upright(a,b,low=0){
      if(b<=a)return
      const l=face===1?a:b,r=face===1?b:a
      quad([l,low,z],[r,low,z],[r,deck,z],[l,deck,z],11,grey,0,k,[(l+60)/1.94,0,(r+60)/1.94,deck/1.94],[60+face*l,low,60+face*r,deck])
      block([l,z],[r,z])
    }
    let left=-edge
    for(let [index,c] of [...arches.entries()].sort((a,b)=>a[1]-b[1])){
      upright(left,c-R);left=c+R
      for(let i=0;i<36;i++){
        let angle=j=>j*Math.PI/36
        let pt=(j,r,off=0)=>[c-face*r*Math.cos(angle(j)),spring+r*Math.sin(angle(j)),z+off*face]
        let a=pt(i,R),b=pt(i+1,R),u=60+a[0]*face,v=60+b[0]*face
        quad(a,b,[b[0],deck,z],[a[0],deck,z],11,grey,0,k,[u/1.94,a[1]/1.94,v/1.94,deck/1.94],[u,a[1],v,deck])
        // Match both corners of the curved lower edge to the wall coordinates.
        let g=groups.get(k+'_11')
        g.plan[g.plan.length-5]=b[1];g.uv[g.uv.length-5]=b[1]/1.94
        const h=i===17||i===18?.69:.44
        const shade=.81+rand()*.36
        quad(pt(i+.028,R,.012),pt(i+.972,R,.012),pt(i+.972,R+h,.021),pt(i+.028,R+h,.021),1,i===17||i===18?grey:[shade*.96,shade*.55,shade*.36],2,'',[.14,.24,.25,.36])
        quad(pt(i,R+h,.021),pt(i+1,R+h,.021),pt(i+1,R+h+.078,.025),pt(i,R+h+.078,.025),1,grey)
      }
      let w=c+face*6.38
      if(index===6||index===0||index===3||Math.abs(c)===70)signAt(w,3.5,z+.04*face,1.2,1.2,29,face,'clear'+face+index,'Height restriction')
      signAt(c,7.63,z+.14*face,1.0,.39,index<7?30+index:50+index-7,face,'plate'+face+index,'Arch number')
      for(let d of [-1,1]){
        const a=c+d*(R+.1)
        box(a,1,z+.045*face,.18,2,.112,3,cream,5)
        box(a,.16,z+.045*face,.30,.32,.23,3,iron)
      }
    }
    upright(left,edge)
    const edges=face===1?[[-edge,-gate-opening],[-gate+opening,83.96],[87.2,gate-opening],[gate+opening,edge]]:[[-edge,edge]]
    for(const [a,b] of edges){
      box((a+b)/2,deck,z+.04*face,b-a,.26,.4,1,grey)
      for(let y of [8.47,8.86,9.27])box((a+b)/2,y,z,b-a,.055,.061)
    }
    box(0,deck-.23,z+.04*face,2*edge,.16,.29,0,grey)
    for(let i=-edge;i<=edge;i+=2.5)if(face===-1||Math.abs(Math.abs(i)-gate)>opening&&Math.abs(i-85.58)>1.62)box(i,8.68,z,.063,1.22,.073)

 }
 box(0,deck,-7,2*edge,.11,10,1,grey)
 for(let [i,c] of arches.entries()){
   zone='vault'+i
   for(let side of [-1,1]){
     const k='t'+i+(side<0?'w':'e')
     names[k]='Arch '+(i+1)+(side<0?' · left':' · right')
     let a=side<0?Z:Q,b=side<0?Q:Z
     let arc=[[c+side*R,0],[c+side*R,spring]]
     for(let j=1;j<=18;j++)arc.push([c+side*R*Math.cos(j*Math.PI/36),spring+R*Math.sin(j*Math.PI/36)])
     let v=0
     for(let j=1;j<arc.length;j++){
       let [x,y]=arc[j-1],[r,h]=arc[j],vv=v+Math.hypot(r-x,h-y)
       quad([x,y,a],[x,y,b],[r,h,b],[r,h,a],i%3===1?1:0,[.9,.9,.94],0,k,[0,v/1.8,10/1.8,vv/1.8],[0,v,10,vv])
       v=vv
     }
     block([c+side*R,Z],[c+side*R,Q]);targets[k]=[5,1.8]
     for(let z of [-4.5,-9.5]){
       box(c+side*4.25,3.58,z,.25,.18,1.88)
       box(c+side*4.13,3.545,z,.054,.097,1.69,1,[1.35,1.14,.84],4)
     }
     for(let d of [0,.15])tube([c+side*(4.16-d*.4),3.95+d,Q],[c+side*(4.16-d*.4),3.95+d,Z],.057,3,iron,7)
   }
 }
 // Road furniture. Triangular and circular plates are built in strips to give them a real outline and continuous ink UV.
 function signAt(x,y,z,w,h,m,face,key,title){
   names[key]=title;targets[key]=[w*.5,h*.5]
   quad([x-w/2*face,y-h/2,z],[x+w/2*face,y-h/2,z],[x+w/2*face,y+h/2,z],[x-w/2*face,y+h/2,z],m,white,2,key,[0,0,1,1],[0,0,w,h])
 }
 for(let [i,[x,z,j,ang]] of signs.entries()){
    zone='roads';let r=j===5||j===8?.56:.445,h=1.98,k='road'+i,s=signTypes[j]
    names[k]=['10 mph','20 mph','30 mph','5 mph','No entry','Give way','Stop','Parking','Warning','No through road','Keep left','Keep right','Height limit'][j]+' sign'
    targets[k]=[r,r];targets[k+'B']=[r,r];names[k+'B']=names[k]+' back'
    const pt=(u,v,d=0)=>[x+Math.cos(ang)*u+Math.sin(ang)*d,h+v,z-Math.sin(ang)*u+Math.cos(ang)*d]
    tube([x,.015,z],[x,h+.15,z],.041,1,cream,7)
    block([x-.05,z],[x+.05,z])
    let slices=(j===5||j===8||j===7||j===9)?1:j===6?3:20
    let radius=(y)=>[5,8].includes(j)?(j===5?1+y:1-y)*.5:[7,9].includes(j)?1:j===6?Math.min(1,1.414-Math.abs(y)):Math.sqrt(Math.max(.00002,1-y*y))
    for(let n=0;n<slices;n++){
      const p=a=>slices===3?[-1,-.414,.414,1][a]:slices===20?-Math.cos(Math.PI*a/20):2*a-1
      let l=p(n),t=p(n+1),a=radius(l),b=radius(t)
      for(let side of [1,-1]){
        let m=side===1?17+j:1,kk=side===1?k:k+'B'
        quad(pt(-a*r,l*r,.043*side),pt(a*r,l*r,.043*side),pt(b*r,t*r,.043*side),pt(-b*r,t*r,.043*side),m,side===1?white:grey,2,kk,[.5-a*.5,(1+l)*.5,.5+a*.5,(1+t)*.5],[(1-a)*r,(1+l)*r,(1+a)*r,(1+t)*r])
        let g=groups.get(kk?kk+'_'+m:'m1_roads')
        g.uv[g.uv.length-4]=.5+b*.5;g.uv[g.uv.length-2]=.5-b*.5
        g.plan[g.plan.length-4]=(1+b)*r;g.plan[g.plan.length-2]=(1-b)*r
        if(side===-1)for(let j=g.plan.length-8;j<g.plan.length;j+=2)g.plan[j]=2*r-g.plan[j]
      }
    }
 }
 // Works buildings. A through doorway is cut in each of the two long faces on the larger sheds.
 for(let [bi,[id,title,x0,x1,z0,z1,floors,style,doorSide]] of buildings.entries()){
    zone=id
    if(id==='city'){
      // Keep the later factory window tints stable.
      for(let n=0;n<8;n++)rand()
      buildCity(E);continue
    }
    let H=floors===1?(style===2?3.7:5.0):floors*4.1
    let dw=style===2?2.15:4.16,dh=style===2?2.68:3.72,wall=style===2?1:style===0?11:0
    let corners=[[x0,z1],[x1,z1],[x1,z0],[x0,z0],[x0,z1]]
    const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2
    const tint=style===1?[1.06,1.045,.97]:[1,1,1]
    names[id]=title;names[id+'In']=title+' interior'
    let U=0
    for(let s=0;s<4;s++){
      let [x,z]=corners[s],[x2,z2]=corners[s+1],len=Math.hypot(x2-x,z2-z),dx=(x2-x)/len,dz=(z2-z)/len
      function pt(t,y,b=0){return [x+t*dx-dz*b,y,z+t*dz+dx*b]}
      function slab(t,y,b,W,Y,D,m=3,col=iron,kind=2){
        box(...pt(t,y,b),dx?W:D,Y,dx?D:W,m,col,kind)
      }
      let gap=s===doorSide||(s===(doorSide+2)%4&&floors>=2&&style!==2)
      let L=len*.5-dw*.5,B=len*.5+dw*.5
      let key=id
      const baseH=floors>1?4.1:H
      function strip(a,b,i,j,m,inside=false,off=0,scale=0,col=tint,kind=0){
         const start=inside?b:a,end=inside?a:b
         let l=inside?-U-b:U+a,r=inside?-U-a:U+b
         const units=m===11?1.96:m===1?3.2:1.63
         let uv=scale?[0,0,scale,1]:[(U+start)/units,i/units,(U+end)/units,j/units]
         quad(pt(start,i,off),pt(end,i,off),pt(end,j,off),pt(start,j,off),m,col,kind,inside?id+'In':key,uv,[l,i,r,j])
      }
      function wallPart(a,b,i,j,base){
         strip(a,b,i,j,wall);strip(a,b,i,j,style===1?1:0,true,-.24,0,style===1?cream:grey,7)
         if(base){for(let side of [0,-.24]){let A=pt(a,0,side),B=pt(b,0,side);block([A[0],A[2]],[B[0],B[2]])}}
      }
      if(gap){
         wallPart(0,L,0,baseH,true);wallPart(B,len,0,baseH,true);wallPart(L,B,dh,baseH,false)
         for(let t of [L,B]){
           slab(t,dh*.5,-.117,.148,dh,.36)
           slab(t,.63,.09,.15,1.26,.12,3,white,5)
         }
         slab(len/2,dh+.04,-.09,dw+.37,.22,.55,3,grey)
         if(style!==2){
           slab(len/2,dh-.255,-.15,dw,.5,.07,3,grey,6)
           slab(len/2,dh-.5,-.15,dw+.12,.083,.12)
         }
         slab(len/2,dh+.3,.08,1.16,.11,.18,3,black)
         slab(len/2,dh+.29,.186,1.02,.07,.035,1,[1.5,1.24,.96],4)
         if(style!==2)for(let a of [L-.55,B+.55]){
           let [px,,pz]=pt(a,0,.86)
           tube([px,.03,pz],[px,1,pz],.09,3,gold,9,true)
           for(let y of [.46,.73])tube([px,y,pz],[px,y+.13,pz],.097,3,black,9)
           block([px-.07,pz],[px+.07,pz])
         }
      }else wallPart(0,len,0,baseH,true)
      if(s===doorSide){targets[id]=[U+L*.55,1.75];targets[id+'In']=[-U-L*.55,1.85]}
      // Steel shutters with deep projecting rails and solid masonry returns.
      if((id==='mill'||id==='works'||id==='print'||id==='store'||id==='timber')&&len>18){
         for(let t of [len*.205,len*.795]){
           if(s===1&&id==='works'&&t>len/2)continue
           let k=id+'Sh'+s+'_'+Math.round(t)
           names[k]=title+' shutter';targets[k]=[2.1,1.6]
           quad(pt(t-2.1,0,.07),pt(t+2.1,0,.07),pt(t+2.1,3.32,.07),pt(t-2.1,3.32,.07),10,white,2,k,[0,0,1,1],[0,0,4.2,3.32])
           for(let u of [t-2.15,t+2.15])slab(u,1.7,.08,.14,3.4,.18)
           slab(t,3.39,.13,4.54,.22,.4)
         }
      }
      for(let row=1;row<floors;row++){
         let i=row*4.1,j=i+4.1,count=Math.max(1,Math.round(len/6.8))
         for(let n=0;n<count;n++){
           let a=n*len/count,b=(n+1)*len/count
           const faceMat=style===0?8:9
           let light=.86+rand()*.23
           strip(a,b,i,j,faceMat,false,0,1,[light,light,light],2)
           strip(a,b,i,j,faceMat,true,-.24,1,cream,7)
           slab(a+.105,(i+j)/2,.06,.23,j-i,.19,wall,grey)
           slab(a+.1,(i+j)/2,-.32,.25,j-i,.24,wall,grey)
           slab((a+b)/2,i+.34,.11,b-a-.22,.091,.23,1,grey)
         }
         slab(len/2,i,.02,len,.18,.26,wall,grey)
      }
      if(style===2&&floors===1&&!gap&&s!==doorSide){
         strip(len*.22,len*.78,1.3,2.88,9,false,.02,1,white,2)
         slab(len/2,1.285,.1,len*.61,.08,.26,1,grey)
      }
      for(let t of [0,len]){
         slab(t,H/2,0,.4,H,.44,wall,grey)
      }
      let pipe=pt(.58,0,.2);tube(pipe,pt(.58,H,.2),.072,3,iron,8)
      for(let y=.52;y<H;y+=2.88)slab(.58,y,.14,.22,.056,.32,3,iron)
      slab(len/2,H,.015,len+.43,.25,.55,1,grey)
      if(style!==2){
         slab(len/2,3.89,-.5,len-.48,.085,.084)
         slab(len/2,H-.28,-.4,len-.3,.2,.16)
         if(len>12)for(let t=1;t<len;t+=6.36){
           if(Math.abs(t-len*.5)<dw*.5+1)continue
           slab(t,H*.5,-.44,.38,H,.47,wall,grey)
           const p=pt(t,0,-.48);block([p[0]-.16,p[2]],[p[0]+.16,p[2]])
         }
      }
      if(s===doorSide&&style!==2){
        let W=Math.min(len*.50,8),y=floors>1?4.17:H-.56
        quad(pt((len-W)/2,y-.36,.29),pt((len+W)/2,y-.36,.29),pt((len+W)/2,y+.36,.29),pt((len-W)/2,y+.36,.29),bi<11?37+bi:43+bi,white,2,id+'Label',[0,0,1,1],[0,0,W,.72])
        names[id+'Label']=title+' fascia';targets[id+'Label']=[W/2,.36]
      }
      U+=len
    }
    loop[id]=U
    const rise=style===2?.61:Math.min(3.92,w*.155)
    box(cx,H+rise+.052,cz,.21,.115,d+.55,3,iron)
    for(let sx of [-1,1]){
       const edge=cx+sx*(w/2+.24)
       quad([edge,H,z0-.24],[edge,H,z1+.24],[cx,H+rise,z1+.24],[cx,H+rise,z0-.24],3,[.47,.47,.45],2)
       // Roof lights sit either side of the ridge, in a continuous cast-iron frame.
       const roofPoint=(a,z,off)=>[cx+(edge-cx)*a,H+rise*(1-a)+off,z]
       const glazed=['works','join','print','repair','timber'].includes(id)
       if(glazed){
         for(let z=z0+1,j=0;z<z1-1.6;z+=1.51,j++){
           for(let side of [-1,1]){
             const off=.042*side,v=side<0?1.17:1
             quad(roofPoint(.027,z,off),roofPoint(.18,z,off),roofPoint(.18,z+1.45,off),roofPoint(.027,z+1.45,off),1,[v*.85,v*.95,v*.98],3,'',[.21,.24,.47,.52])
           }
         }
       }
       for(let z=z0;z<z1;z+=2.27)tube(roofPoint(0,z,.02),roofPoint(1,z,.02),.025,3,[.61,.62,.64],4)
       box(edge,H-.04,cz,.16,.17,d+.58,3,iron)
       for(let z of [z0,z1]){
         quad([cx,H,z],[edge,H,z],[edge,H,z],[cx,H+rise,z],wall,grey,0,'',[0,0,w/3.7,rise/1.8])
         tube([edge,H,z],[cx,H+rise,z],.13,3,iron,5)
       }
    }
    for(let z=z0+.63;z<z1;z+=Math.min(5,d/2)){
       tube([x0+.24,H-.8,z],[x1-.24,H-.8,z],.122,3,iron,5)
       for(let dx of [-1,1]){
         tube([cx,H+rise-.08,z],[cx+dx*(w*.5-.22),H-.78,z],.12,3,iron,5)
         tube([cx,H+rise-.09,z],[cx+dx*(w*.24),H-.76,z],.074,3,iron,5)
       }
       if(style!==2){
         tube([cx,H-.83,z],[cx,H-1.6,z],.021,3,iron,5)
         box(cx,H-1.66,z,2.53,.13,.39,3,iron)
         box(cx,H-1.74,z,2.4,.04,.3,1,[1.4,1.34,1.18],4)
       }
    }
    if(id==='mill'){
      // Four distinct usable levels, linked by the floor selector inside.
      for(let h of [4.1,8.2,12.3]){
        box(cx,h-.1,cz,w-.42,.2,d-.42,1,grey)
        for(let dz of [-6,0,6]){
          box(cx,h-1.1,cz+dz,3.2,.08,.4,1,[1.24,1.25,1.34],4)
          box(cx,h-.3,cz+dz,w-.58,.34,.29,3,iron)
        }
      }
    }
    if(floors>=2)for(let x of [x0+w*.29,x1-w*.29])for(let z of [z0+d*.29,z1-d*.29]){
      box(x,.21,z,.75,.42,.75,1,grey);box(x,H*.5,z,.31,H,.32,3,iron)
      for(let j of [-1,1])box(x,H*.5,z+j*.173,.52,H,.05,3,grey)
      block([x-.21,z],[x+.21,z])
    }
 }
 // Chimney stacks and flue bands
 zone='stacks'
 for(let [x,z,h,r] of [[-35,16,27,1.47],[34.1,29,21,1.26],[-6.99,52,25,1.28]]){
   tube([x,0,z],[x,h,z],r,0,[.96,.76,.61],22,true)
   for(let y=2;y<h;y+=4.6)tube([x,y,z],[x,y+.135,z],r+.04,3,iron,18)
   tube([x,h-.87,z],[x,h,z],r+.13,0,grey,20)
   for(let t of [-r*.7,0,r*.7])block([x-r*.78,z+t],[x+r*.78,z+t])
 }
 zone='track'
 for(let [a,b,z] of [...sidings,[-edge,edge,-7]]){
   let y=z===-7?8.18:0
   const len=b-a+(y?0:1),mid=(a+b)/2
   for(let j of [-.74,.74]){
      box(mid,y+.173,z+j,len,.141,.082,3,iron)
      box(mid,y+.252,z+j,len,.042,.103,1,cream)
   }
   if(!y){
     quad([a-1,.006,z+2],[b+1,.006,z+2],[b+1,.006,z-2],[a-1,.006,z-2],2,[.81,.8,.76],2,'',[0,0,56,2])
     for(let x=a;x<b+1;x+=.745)box(x,.075,z,.23,.128,2.68,1,[.46,.329,.25])
     for(let x of [a,b]){
       box(x,.98,z,.35,.35,2.36,3,rust)
       for(let off of [-.74,.74])box(x,.59,z+off,.23,1,.18,3,iron)
       block([x,z-1.25],[x,z+1.25])
     }
   }
 }
 for(let [i,[x,z,t,len]] of fleet.entries()){zone='car'+i;makeTrain(E,i,x,z,t,len,0)}
 buildLink({...E,setZone:k=>zone=k})
 zone='wire'
 for(let x=-95;x<=95;x+=19){
   box(x,12,-11.92,.116,7.84,.117);box(x,14.68,-9.2,.14,.15,5.6)
   tube([x,13.9,-11.92],[x,14.65,-6.5],.041,3,iron,5)
 }
 for(let y of [14.45,15.32])box(0,y,-7,edge*2,.025,.025)
 zone='vehicles';decorate(E,zoneName=>zone=zoneName)

 zone='gallery';buildGallery(E);buildChunk(E)
 zone='gangway';buildGangway(E)
 zone='paradise';buildBucket(E)
 const maze=mazePlan()
 zone='maze';buildMaze(E,maze)
 const park=zones.slice()
 zone='skate';buildSkatepark(E,park)
 for(const item of exhibits){
   const b=body(E,item,z=>zone=z)
   if(item.id==='walker')walker(E,b)
   else if(item.id==='bus')bus(b)
   else if(item.id==='plane'||item.id==='heli')aircraft(b)
   else car(b)
 }
 for(const [k,[l,b,r,t]] of Object.entries(limits)){
   if(!k.startsWith('show'))continue
   targets[k]=[(l+r)/2,(b+t)/2]
 }
 zone='saatchi';buildSaatchi(E)
 zone='ark';buildArk(E)
 zone='sky';buildSky(E)
 zone='rites';buildRites(E)
 zone='anchorage';alaska.buildRites(E)
 zone='crossing';buildCrossing(E)
 zone='seven';buildSeven({...E,setZone:k=>zone=k})
 zone='mind';buildMap({...E,setZone:k=>zone=k})
 return {groups,walls,targets,limits,loop,park,maze}
}
