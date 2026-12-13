// The Earth Rites — Valdivia. The plan, deck and visitor all use the same
// unwrapped angle. Heights are measured at the walking surface, in metres.
import * as valdivia from './valdivia.js'
import * as anchorage from './anchorage.js'
const PI=Math.PI,T=2*PI,cos=Math.cos,sin=Math.sin,hypot=Math.hypot
export const south=-40.5,north=-82,deck=20.035
export const ritesCam=[-39.4,38,-41.95,Math.atan2(40.6,-1.45),-.551]
// Each drum retains its own paint map. Both decks finish level on the
// axis of the crossing. Only the final half-turn in Chile changes grade.
function rotunda(alaska,{xyz,faces,cavity}){
 const tag=alaska?'dg':'er',title=alaska?'DIGITOPOLIS · Anchorage':'DIGITOPOLIS · Valdivia'
 const X=-80,Z=alaska?north:south,inner=6.6,outer=11.35,base=12.45,step=T/96,start=16*step
const pitch=alaska?4:3.75,top=(alaska?5:5.5)*T,finish=top+12*step,eye=1.67,slab=.265
const minmax=(x,l,h)=>Math.max(l,Math.min(h,x))
const pos=(r,t,h)=>[X+r*cos(t),h,Z+r*sin(t)]
const rise=t=>minmax(t,0,5*T)*pitch/T+(alaska?0:minmax(t-5*T,0,PI)*1.25/PI)
const radius=(x,z)=>hypot(x-X,z-Z)
const angle=(x,z)=>((Math.atan2(z-Z,x-X)-start)%T+T)%T
const insideRites=(x,z,y)=>radius(x,z)<base&&y<23
function atRites(x,z,y){
 return radius(x,z)<18.6&&y<24
}
const underShell=([x,z,,,zoom,y])=>radius(x,z)<17.5&&y<34
function spiralView(t,dir=1){
 const a=t+start,[x,y,z]=pos(8.12,a,rise(t)+eye)
 // At the end of a single ascent, turn towards the glass crossing.
 const t0=dir>0?minmax(1-(endAngle-t)/.69,0,1):0,w=t0*t0*(3-2*t0)
 return [x,z,dir>0?.124-.114*w:-.089,dir>0?PI-a-.54+(PI/2+.54)*w:.54-a,.8-.075*w,y]
}
const endAngle=top+8*step
function ritesView(id){
 if(id==='crown')return [X+12,Z-2,-1.315,Math.atan2(12,-2),.79,59]
 if(id==='door')return [alaska?-60.8:-58.5,Z,.178,PI/2,.81,1.88]
 if(id==='seal')return [X,Z,-1.56,PI/2,.74,5.34]
 if(id==='heart')return [X-1.35,Z-5.52,.462,-2.965,.68,eye]
 if(id==='light')return [X+.62,Z,1.54,PI/2,.74,eye]
 if(id==='summit'){
   const a=start+top+.225,[x,y,z]=pos(6.603,a,rise(top)+eye)
   return [x,z,-1.203,PI/2-a,.697,y]
 }
 if(+id===6)return spiralView(endAngle)
 if(id==='outside')return null
 return spiralView((Number(id)-1)*T+.068)
}
function turnNear(x,z,y){
 const a=angle(x,z)
 // Unwrap each bearing to the nearest occupied turn.
 const t=a+T*Math.round((y-eye)/pitch-a/T)
 return t
}
function spiralAngle(x,y,z){
 return radius(x,z)>inner&&radius(x,z)<outer+.01?minmax(turnNear(x,z,y),0,endAngle):0
}
function ritesLabel(x,y,z){
 if(radius(x,z)<.05&&Math.abs(y-5.34)<.05)return 'Floor seal'
 if(y>48)return alaska?'Crown':'Rosebud'
 if(y>24)return 'Spiral views'
 if(radius(x,z)>base)return x<X+23&&Math.abs(z-Z)<4?'Entrance':'Spiral views'
 const t=spiralAngle(x,y,z)
 return t>0||y>2.04?'Level '+minmax(Math.floor(t/T+.014)+1,1,6):'Rotunda'
}
function ritesWalk(p,x,z){
 const r=radius(x,z),prev=radius(p.x,p.z),a=angle(x,z)
 const bound=(d,y=eye,b=a)=>{const [u,h,v]=pos(d,b+start,y);return [u,v,h]}
 if(p.y>20.8&&Math.abs(x-X)<1.8&&
    (alaska?z-Z:Z-z)>10.3&&(alaska?p.z-Z:Z-p.z)>9.8)return [x,z,eye+20]
 if(Math.min(r,prev)>base+.55)return [x,z,p.y]
 // The eastern bay passes under the first turn. All other exterior
 // bays are solid, with a continuous ring of paintable concrete.
 const entry=x>X&&Math.abs(z-Z)<2.10
 if(prev>=base){
   if(!entry&&r<base+.39)return bound(base+.39)
   return [x,z,eye]
 }
 if(r>outer-.34&&entry&&p.y<2.1)return [x,z,eye]
 const up=turnNear(x,z,p.y),old=turnNear(p.x,p.z,p.y)
 const walk=prev>inner&&old>=-.001&&old<=finish+.001&&Math.abs(p.y-eye-rise(old))<.33
 if(walk){
   if(up<0)return bound(minmax(r,inner+.22,outer-.36))
   const t=Math.min(up,finish-.047)
   return bound(minmax(r,inner+.39,outer-.36),eye+rise(t),t)
 }
 if(r<inner-.36)return [x,z,eye]
 // Flat apron leading to the foot of the ramp. The return path passes
 // under the upper part of the first turn, clear of the entrance lintel.
 if(a>T-1.55&&a<T-.001)return bound(Math.min(r,outer-.36))
 if(prev>inner-.36&&old<0&&up>=-.001&&up<.08&&r>=inner+.37){
   return bound(Math.min(r,outer-.36),eye+rise(up))
 }
 if(prev>inner-.36&&old<0){
    return bound(Math.min(r,outer-.36),eye,minmax(up,-1.55,-.04))
 }
 return bound(inner-.36)
}

// Rotate the relief axis to +Y. Retain the imported triangulation including
// the re-entrant petals. The cut at the drum is a plane, never a latitude.
const unit=v=>v.map(k=>k/hypot(...v))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const axis=unit(alaska?[-.335,.84,-.426]:[-.764,-.604,.225]),east=unit(cross([0,0,1],axis)),side=cross(east,axis)
// Present Anchorage's most folded face to the yard.
const tilt=alaska?220*PI/180:0,ca=cos(tilt),sa=sin(tilt)
const verts=Array.from(cavity,(_,i)=>{
 const p=Array.from(xyz.subarray(3*i,3*i+3),n=>n*.001565)
 const u=dot(east,p),w=dot(side,p)
 return [X+u*ca-w*sa,14.05+dot(axis,p),Z+u*sa+w*ca]
})
function shell({quad,targets,names,loop}){
 const scale=15.65,span=T*scale,cut=3.96
 names[tag+'Skin']=alaska?'Anchorage · glacial steel':'Valdivia · folded steel'
 names[tag+'Bud']=alaska?'Anchorage · crown':'Valdivia · rosebud'
 targets[tag+'Skin']=[span/2,10.4];targets[tag+'Bud']=[0,0];loop[tag+'Skin']=span
 // Subtract the bridge volume with half-space clipping, retaining the
 // sculptor's actual triangles everywhere except along the cut edge.
 const planes=[p=>(alaska?1:-1)*(p[2]-Z)-10,p=>p[0]-X+2.04,p=>X+2.04-p[0],p=>p[1]-19.91,p=>23.12-p[1]]
 function panel(a,b,c,tint,bud){
   if(planes.some(f=>f(a)<=0&&f(b)<=0&&f(c)<=0))return sheet(a,b,c,tint,bud)
   let poly=[a,b,c]
   for(const f of planes){
     const keep=[],next=[]
     for(let j=0;j<poly.length;j++){
       const m=poly[j],n=poly[(j+1)%poly.length],a=f(m),b=f(n)
       ;(a>0?next:keep).push(m)
       if((a>0)!==(b>0)){
         const p=m.map((v,k)=>v+(n[k]-v)*a/(a-b));next.push(p);keep.push(p)
       }
     }
     for(let j=2;j<keep.length;j++)sheet(keep[0],keep[j-1],keep[j],tint,bud)
     poly=next
     if(poly.length<3)break
   }
 }
 function sheet(a,b,c,tint,bud){
   const coords=[a,b,c].map(([x,y,z])=>{
     const t=Math.atan2(z-Z,x-X),q=Math.atan2(y-14.05,radius(x,z))
     const r=scale*(PI/2-q)
     return bud?[-r*sin(t),-r*cos(t)]:[(PI-t)*scale,q*scale+11.3]
   })
   const u=coords.map(v=>v[0]),v=coords.map(v=>v[1])
   if(!bud&&Math.max(...u)-Math.min(...u)>span/2)for(let i=0;i<3;i++)if(u[i]<span/2)u[i]+=span
   const g=quad(a,b,c,c,102,tint,29,bud?tag+'Bud':tag+'Skin',[0,0,1,1],[Math.min(...u),Math.min(...v),Math.max(...u),Math.max(...v)])
   const i=g.plan.length-8
   for(let j=0;j<4;j++){
     g.plan[i+2*j]=u[Math.min(j,2)];g.plan[i+2*j+1]=v[Math.min(j,2)]
   }
   g.uv[i+4]=g.uv[i+6]=0
 }
 for(let i=0;i<faces.length;i+=3){
   const j=faces[i],k=faces[i+1],l=faces[i+2],a=verts[j],b=verts[k],c=verts[l]
   if(Math.max(a[1],b[1],c[1])<cut)continue
   const x=(a[0]+b[0]+c[0])/3-X,y=(a[1]+b[1]+c[1])/3-14.05,z=(a[2]+b[2]+c[2])/3-Z
   const r=hypot(x,y,z)/scale,lat=y/(scale*r)
   const shade=(cavity[j]+cavity[k]+cavity[l])/720
   const exposed=minmax((r-.977)*4.5,0,1)
   // Deep blue-black mill scale gives way to oxidised copper across each ridge.
   const oxide=minmax((r-1.064)*7.7+lat*.27,0,1)
   const gain=(.878+.16*((j*6571+l*3)%71)/70)*shade*(.61+.31*exposed+.15*lat)
   const col=(alaska?[.32+oxide*.58,.64+oxide*.435,.803+oxide*.35]
                     :[.505+oxide*.585,.60-oxide*.055,.66-oxide*.374]).map(v=>gain*v)
   if(Math.min(a[1],b[1],c[1])>=cut){panel(a,b,c,col,lat>.7);continue}
   let ring=[]
   for(let [m,n] of [[a,b],[b,c],[c,a]]){
     if(m[1]>=cut)ring.push(m)
     if((m[1]>=cut)!==(n[1]>=cut)){
       const f=(cut-m[1])/(n[1]-m[1]);ring.push(m.map((v,d)=>v+(n[d]-v)*f))
     }
   }
   for(let t=2;t<ring.length;t++)panel(ring[0],ring[t-1],ring[t],col,false)
 }
}

function buildRites(E){
 const {quad,targets,names,box,tube}=E
 const W=[1,1,1],iron=[.115,.13,.14],steel=[.29,.31,.32],copper=alaska?[.098,.555,.673]:[.63,.29,.149],lit=alaska?[.42,1.05,1.23]:[1.23,.897,.525]
 const scale=(v,s)=>v.map(n=>n*s)
 const plane=(a,b,c,d,m=80,col=W,k=27,key='',uv=[0,0,1,1],plan)=>quad(a,b,c,d,m,col,k,key,uv,plan)
 function ring(r,s,a,b,y,h,col,m=80,k=27){
   plane(pos(r,a,y),pos(r,b,h),pos(s,b,h),pos(s,a,y),m,col,k)
 }
 function skin(r,a,b,y,h,height,col,m=80,k=27,key='',uv,plan){
   plane(pos(r,a,y),pos(r,b,h),pos(r,b,h+height),pos(r,a,y+height),m,col,k,key,uv,plan)
 }
 shell(E)
 const floor=(r,s,a,b,y,h,key='',uu=0,vv=0)=>{
   let u=(b-a)*(r+s)/2
   plane(pos(r,a,y),pos(r,b,h),pos(s,b,h),pos(s,a,y),103,W,31,key,[uu/3,0,(uu+u)/3,(s-r)/3],[uu,vv,uu+u,vv+s-r])
 }
 const baseKey=tag+'Base'
 names[baseKey]=title+' · plinth';targets[baseKey]=[base*PI-2.5,1.6]
 names[tag+'Apron']=title+' · rotunda floor';targets[tag+'Apron']=[0,0]
 names[tag+'Parapet']=title+' · inner ribbon';targets[tag+'Parapet']=[4,.55]
 const pavement=([x,y,z])=>[x-X,Z-z]
 for(let i=0;i<96;i++){
   const a=i*step,b=a+step
   // Clinker concrete drum, metal collar and ribs surrounding an open gate.
   const gate=i<3||i>=93
   if(!gate){
     const u=base*(T-a-3*step),v=base*(T-b-3*step)
     skin(base,b,a,0,0,3.88,W,104,28,baseKey,[v/3,0,u/3,1.15],[v,0,u,3.88])
     skin(base+.025,a,b,0,0,.145,iron)
     if(i%4===0&&i>4&&i<92)tube(pos(base,a,.04),pos(base,a,3.82),.079,3,[.37,.38,.38],6)
   }
   skin(12.57,a,b,3.73,3.73,.42,iron,80,28)
   skin(12.59,a,b,4.07,4.07,.095,copper,80,28)
   skin(12.58,a,b,3.78,3.78,.032,lit)
   ring(11.2,12.62,a,b,4.03,4.03,iron)
   ring(11.33,12.59,a,b,3.73,3.73,steel)
   // An inner drum closes the underside of the rising concrete slab.
   if(i>=16&&i<88){
     const v=(i-16)*step*inner
     if(i===16){names[tag+'Core']=title+' · curved wall';targets[tag+'Core']=[7,1]}
     const r=inner+.046,hi=rise(b-start)+.03,lo=rise(a-start)+.03
     const wall=plane(pos(r,a,.015),pos(r,b,.015),pos(r,b,.015+hi),pos(r,a,.015+lo),104,[.75,.73,.7],32,tag+'Core',[v/3,0,(v+step*inner)/3,hi/2.95],[v,0,v+step*inner,hi])
     wall.plan[wall.plan.length-1]=lo;wall.uv[wall.uv.length-1]=lo/2.95
   }
   const r=i>=16&&i<88?inner+.06:outer+.005
   const pts=[pos(0,a,.034),pos(r,a,.034),pos(r,b,.034),pos(r,b,.034)]
   const xy=pts.map(pavement),xs=xy.map(v=>v[0]),zs=xy.map(v=>v[1])
   const face=plane(...pts,103,[.93,.93,.93],31,tag+'Apron',[0,0,1,1],[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)])
   for(let j=0;j<4;j++)for(let n=0;n<2;n++){
     const idx=face.plan.length-8+j*2+n
     face.plan[idx]=xy[j][n];face.uv[idx]=xy[j][n]/3.5
   }
   if(i>=88||i<16){
     if(!gate){
       const j=(i+8)%96,u=j*outer*step
       skin(outer,a,b,.025,.025,3.725,W,80,30,tag+'Lobby',[0,0,1,1],[u,0,u+step*outer,3.725])
     }else{
       skin(outer,a,b,2.53,2.53,alaska?1.41:1.18,iron)
       ring(outer-.03,base+.58,a,b,2.53,2.53,steel)
     }
   }
   // Last wrap meets the top light. The level steel ring carries curved ribs
   // which sweep into an open eye, revealing the underside of the actual folds.
   skin(outer-.045,a,b,23.16,23.16,.17,iron)
   skin(outer-.062,a,b,23.18,23.18,.042,lit)
   const R=[11.33,9.98,7.65,5.1,3.32],Y=[23.27,24.13,25.06,25.81,26.12]
   for(let k=0;k<4;k++){
     const pt=(t,j,h=0)=>pos(R[j],t+j*.103,Y[j]+h)
     const colour=[.76,.895,1.05,1.18][k]
     plane(pt(a,k),pt(b,k),pt(b,k+1),pt(a,k+1),105,scale(alaska?[.797,.956,1.07]:[1,.94,.819],colour*(i%4==0?.935:1)))
     if(i%4===0){
       const d=.058/R[k],e=.061/R[k+1]
       plane(pt(a-d,k,-.124),pt(a+d,k,-.124),pt(a+e,k+1,-.124),pt(a-e,k+1,-.124),80,steel)
       for(let f of [-1,1])plane(pt(a+f*d,k,-.124),pt(a+f*e,k+1,-.124),pt(a+f*e,k+1,.05),pt(a+f*d,k,.05),80,iron)
     }
     if(k>0)skin(R[k],a,b,Y[k]-.062,Y[k]-.062,.106,[.31,.29,.26])
   }
   skin(3.32,a,b,25.91,25.91,.39,copper)
   ring(3.28,3.44,a,b,25.91,25.91,iron)
   ring(3.18,3.29,a,b,25.94,25.94,lit)
   // Brass inlay carries the contour of the earthquake out into the floor.
   for(let r of [2.54,2.61,2.94,5.92])ring(r,r+.023,a,b,.043,.043,copper)
   const medallion=plane(pos(0,a,.044),pos(2.52,a,.044),pos(2.52,b,.044),pos(2.52,b,.044),alaska?128:107)
   const u=medallion.uv
   u.splice(u.length-8,8,.5,.5,.5-.5*sin(a),.5-.5*cos(a),.5-.5*sin(b),.5-.5*cos(b),.5-.5*sin(b),.5-.5*cos(b))
 }
 names[tag+'Lobby']=title+' · entrance wall';targets[tag+'Lobby']=[14.4,1.55]
 plane(pos(inner,-8*step,.015),pos(outer,-8*step,.015),pos(outer,-8*step,rise(T-24*step)),pos(inner,-8*step,rise(T-24*step)),104,[.54,.49,.46],27,tag+'Under',[0,0,1.65,1],[0,0,outer-inner,rise(T-24*step)])
 names[tag+'Under']=title+' · undercroft';targets[tag+'Under']=[2.4,1.26]
 // Plane facing an observer on the +X side of the yard.
 const placard=(x,z,y,w,h,m,col=W)=>plane([x,y,z+w/2],[x,y,z-w/2],[x,y+h,z-w/2],[x,y+h,z+w/2],m,col)
 const door=X+13.22
 box(door-1.1,3.25,Z,2.28,1.47,6.3,80,iron,27)
 placard(door+.052,Z,2.565,6.14,1.35,alaska?127:106)
 for(let d of [1,-1]){
   const z=Z+d*2.57
   box(door-1.08,1.285,z,2.21,2.57,.39,80,iron,27)
   box(door+.036,1.22,z,.058,2.435,.23,80,copper,27)
   box(door+.07,1.29,z-d*.144,.03,2.41,.03,80,lit,27)
   box(door-1,1.21,z-d*.22,.075,2.42,.056,80,lit,27)
 }
 box(door-1.24,2.51,Z,1.54,.04,4.72,80,[.33,.34,.35],27)
 box(door-1.1,2.48,Z,.115,.026,4.65,80,lit,27)
 box(door-.96,.016,Z,2.16,.055,4.75,103,W,27)
 box(door+.127,.045,Z,.105,.019,4.69,80,copper,27)
 // Brass arrows at the foot of the helix, pointing up the grade.
 for(let i=0;i<3;i++){
   const a=start-.29+.087*i
   for(const side of [-1,1])plane(pos(8.76,a+.039,.046),pos(8.76+side*.57,a-.012,.046),
     pos(8.76+side*.57,a+.008,.046),pos(8.76,a+.059,.046),80,copper)
 }
 // Continuous inclined deck, rolled parapet, bronze cap and concealed strip.
 const count=Math.round(finish/step)
 for(let i=0;i<count;i++){
   const a=start+i*step,b=a+step,y=.035+rise(i*step),h=.035+rise((i+1)*step)
   const j=i%24,section=Math.floor(i/24)
   const key=tag+'Bay'+section,walk=tag+'Walk'+section
   const u=j*outer*step,v=u+outer*step
   if(!j){
     const label=(alaska?'Anchorage ':'Spiral ')+(Math.floor(i/96)+1)+' · '+('ABCD'[section%4])
     names[key]=label+' wall';names[walk]=label+' floor'
     targets[key]=[(i===count-12?2:12)*step*outer,1.6]
     targets[walk]=[(i===count-12?2:12)*step*(outer+inner)/2,2.3]
   }
   floor(inner,outer+.01,a,b,y,h,walk,j*step*(outer+inner)/2)
   ring(inner,outer,a,b,y-slab,h-slab,[.743,.741,.718],80,34)
   // The ceiling of the preceding wrap meets the flat landing exactly.
   const cap=t=>t+96<count+1?(rise((t+96)*step)-rise(t*step)):23.255-rise(t*step)
   const low=i===count-96?23.255-rise(i*step):cap(i),high=cap(i+1)
   if(i>=count-7&&i<count-1){
     skin(outer,a,b,23.09,23.09,.20,iron)
   }else{
     const wall=plane(pos(outer,a,y),pos(outer,b,h),pos(outer,b,h+high),pos(outer,a,y+low),80,W,30,key,[u/3,0,v/3,pitch/3],[u,0,v,Math.max(low,high)])
     wall.plan[wall.plan.length-1]=low;wall.plan[wall.plan.length-3]=high
     skin(outer-.013,a,b,y,h,.078,steel)
   }
   // Each turn is a continuous band in the central court.
   skin(inner,a,b,y-slab,h-slab,1.265,W,80,33,tag+'Parapet',[0,0,1,1],[i*inner*step,0,(i+1)*inner*step,1.265])
   skin(inner+.162,a,b,y,h,1.002,[.81,.798,.765],80,33)
   ring(inner-.026,inner+.18,a,b,y+1.006,h+1.006,iron)
   skin(inner-.025,a,b,y+.957,h+.957,.052,iron)
   skin(inner+.173,a,b,y+.957,h+.957,.052,copper)
   skin(inner-.003,a,b,y-.232,h-.232,.07,iron)
   skin(inner-.006,a,b,y-.209,h-.209,.027,lit)
   ring(inner-.01,inner+.235,a,b,y-slab-.008,h-slab-.008,iron)
   ring(inner+.231,inner+.296,a,b,y-slab-.01,h-slab-.01,lit)
   ring(outer-.78,outer-.55,a,b,y-slab-.011,h-slab-.011,iron)
   ring(outer-.73,outer-.58,a,b,y-slab-.017,h-slab-.017,alaska?[.83,1.095,1.2]:[1.2,1.12,.938])
   // Tabs fitted to the inner rail, readable from the court.
   if(i%96===3){
     const p=(s,y0)=>pos(inner-.045,a+s,y+y0)
     plane(p(-.077,.018),p(.077,.018),p(.077,.848),p(-.077,.848),(alaska?129:108)+Math.floor(i/96))
   }
 }
 const e=start+finish,h=rise(finish)+.035
 plane(pos(inner,e,h-slab),pos(outer,e,h-slab),pos(outer,e,h+1.01),pos(inner,e,h+1.01),80,[.8,.79,.75])
 plane(pos(inner,e,h+1.018),pos(outer,e,h+1.018),pos(outer,e-.018,h+1.018),pos(inner,e-.018,h+1.018),80,iron)
}



 return {X,Z,verts,faces,atRites,insideRites,ritesView,spiralView,spiralAngle,ritesWalk,ritesLabel,endAngle,underShell,buildRites}
}
export const chile=rotunda(false,valdivia),alaska=rotunda(true,anchorage)
export const {atRites,insideRites,ritesView,spiralView,spiralAngle,ritesWalk,ritesLabel,endAngle,underShell,buildRites}=chile

export function ritesMaterials(canvas,cold=false){
 const {X,Z,verts,faces}=cold?alaska:chile

 let seed=22051960
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tiles=[]
 function make(w,h,bg,grain,draw){
   const c=canvas(w,h),g=c.getContext('2d')
   g.fillStyle=bg;g.fillRect(0,0,w,h)
   draw(g,w,h)
   if(grain){
     const d=g.getImageData(0,0,w,h)
     for(let i=0;i<d.data.length;i+=4){
       const v=(rand()+rand()-1)*grain
       for(let j=0;j<3;j++)d.data[i+j]+=v
     }
     g.putImageData(d,0,0)
   }
   tiles.push(c)
 }
 const text=(g,t,x,y,w,size,colour,font='800 '+size+'px Barlow')=>{
   g.save();g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=colour
   g.translate(x,y);g.scale(w/g.measureText(t).width,1);g.fillText(t,0,0);g.restore()
 }
 const patina=(g,n,w,h)=>{
   for(let i=0;i<n;i++){
     const x=rand()*w,y=rand()*h,r=rand()*w*.25
     const gradient=g.createRadialGradient(x,y,0,x,y,r)
     gradient.addColorStop(0,rand()<.5?'#26191013':'#fff8de0e');gradient.addColorStop(1,'#44444000')
     g.fillStyle=gradient;g.fillRect(x-r,y-r,2*r,2*r)
   }
 }
 if(!cold){
 make(256,256,'#c5c4bf',25,(g,w,h)=>{
   patina(g,222,w,h)
   for(let i=0;i<660;i++){
     g.fillStyle=rand()<.5?'#26272712':'#ffffee16';g.fillRect(rand()*w,rand()*h,1,rand()*78)
   }
   // Seams, a folded edge and three punched fixings, mapped once per face.
   for(const [line,colour] of [[10,'#f1ead6'],[7,'#414342'],[4.2,'#1c2023']]){
     g.strokeStyle=colour;g.lineWidth=line;g.beginPath();g.moveTo(0,h);g.lineTo(w,h);g.lineTo(0,0);g.closePath();g.stroke()
   }
   for(const [x,y] of [[11,28],[11,h-11],[w-28,h-11]]){
     g.fillStyle='#464945';g.beginPath();g.arc(x,y,3.7,0,T);g.fill();g.fillStyle='#eee5d5';g.fillRect(x-2,y-3,4,2)
   }
 })
 make(512,512,'#c3bbaa',11,(g,w,h)=>{
   patina(g,460,w,h)
   for(let i=0;i<13000;i++){
     g.fillStyle=rand()<.5?'#3938312f':'#f9f7f258'
     g.fillRect(w*rand(),h*rand(),rand()*1.9,rand()*1.6)
   }
   g.strokeStyle='#2d251e78';g.lineWidth=1.35;g.strokeRect(0,0,w,h)
 })
 make(512,512,'#99968c',20,(g,w,h)=>{
   patina(g,480,w,h)
   for(let i=0;i<960;i++){g.fillStyle='#40362d0e';g.fillRect(rand()*w,rand()*h,1+rand()*7,rand()*h)}
   g.strokeStyle='#45433f';g.lineWidth=2;g.strokeRect(0,0,w,h)
   for(let x of [32,480])for(let y of [40,258,474]){
     g.fillStyle='#48423f';g.beginPath();g.arc(x,y,4,0,T);g.fill()
   }
 })
 make(128,128,'#fffffb',4,g=>{g.fillStyle='#a69e8f';g.fillRect(0,0,1,128)})
 }
 make(1536,336,'#161d21',7,(g,w,h)=>{
   text(g,'DIGITOPOLIS',w/2,130,1370,196,cold?'#e8fcff':'#f9ebcf')
   g.fillStyle=cold?'#6edfee':'#dd7f48';g.fillRect(80,228,1376,5)
   text(g,cold?'ANCHORAGE, ALASKA    /    M9.2     +     27 MAR 1964                     MARC CRAIG':'VALDIVIA, CHILE    /    M9.5     +     22 MAY 1960                           MARC CRAIG',w/2,275,1362,37,cold?'#6edfee':'#eab686','600 36px Inter')
 })
 // A plan projection of the folded crown cast into the centre of the court.
 make(1024,1024,'#1c2529',14,g=>{
   g.translate(512,512)
   g.strokeStyle=cold?'#6edfee':'#cb935e'
   for(let r of [488,403,391]){
     g.beginPath();g.arc(0,0,r,0,T);g.lineWidth=2;g.stroke()
   }
   g.save();g.beginPath();g.arc(0,0,385,0,T);g.clip()
   const layers=[]
   for(let i=0;i<faces.length;i+=3){
     const f=[verts[faces[i]],verts[faces[i+1]],verts[faces[i+2]]]
     const y=(f[0][1]+f[1][1]+f[2][1])/3
     if(y>17)layers.push({y,f})
   }
   for(let {y,f} of layers.sort((a,b)=>a.y-b.y)){
     g.beginPath()
     for(let [x,,z] of f)g.lineTo(-(z-Z)*25,(x-X)*25)
     g.closePath()
     g.fillStyle='rgb('+(27+(y-18)*2)+',35,36)';g.fill()
     g.lineWidth=.95;g.strokeStyle=cold?'#6edfee':'#d59b5e';g.stroke()
   }
   g.restore()
   const line=cold?'DIGITAPOLIS    /    ANCHORAGE, ALASKA    /    M9.2    /    27 MARCH 1964    /    MARC CRAIG    /    ':'THE EARTH RITES    /    VALDIVIA, CHILE    /    M9.5    /    22 MAY 1960    /    MARC CRAIG    /    '
   g.fillStyle=cold?'#6edfee':'#f8cc98';g.font='bold 39px monospace';g.textAlign='center';g.textBaseline='middle'
   g.rotate(-7*T/line.length)
   for(const ch of line){g.fillText(ch,0,-444);g.rotate(T/line.length)}
 })
 for(let i=1;i<=6;i++)make(256,208,'#20262a',4,g=>{
   text(g,'0'+i,128,94,139,163,cold?'#e8fcff':'#fff1db');g.fillStyle=cold?'#6edfee':'#cd7e45';g.fillRect(0,192,256,16)
 })
 return tiles
}

