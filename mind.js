import {bySlot,exhibition} from './catalogue.js?v=link1'
// MIND THE MAP. North is -Z, lengths are in metres. The hanging plan is
// also the source of the wall labels, inspection cameras and touch guide.
const X=-39,Z=-86.4,W=12.4,D=8.35,H=4.2,L=4.1,B=2.18,F=9.5,S=13.55,EYE=1.67
const {sin,cos,abs,min,max,PI,hypot}=Math,tau=2*PI
const cl=(x,a,b)=>max(a,min(b,x))
export const mtmTitle='MIND THE MAP'
export const sheet=['Water','Woodland','Footpath','Contours','Summit']
export const hues=['#0078b5','#148064','#b13477','#ce5523','#274798']
const colors=[[.018,.43,.70],[.04,.44,.32],[.71,.19,.44],[.86,.30,.08],[.1,.23,.54]]
export const serial=i=>String(i+1).padStart(3,'0')
export const mountID=i=>'mtm'+serial(i)
export const mountNo=k=>/^mtm\d{3}$/.test(k)&&+k.slice(3)<=150?+k.slice(3)-1:-1
export const mapFloor=y=>cl(Math.round((y-EYE)/H),0,4)
export const inMap=(x,z)=>abs(x-X)<S&&abs(z-Z)<F
export const byMap=(x,z)=>abs(x-X)<16.8&&z<=-73.5
export const mapCam=[X+12,19.6,Z+41,Math.atan2(12,31.55),-.24]
export const mapViews={
 door:[X,-66,.15,0,.78,EYE],
 summit:[X+4,Z+7,-1.365,Math.atan2(4,7),.78,52],
 yard:[X-18,Z+35,-.405,Math.atan2(-18,35),.78,27]
}
export const mapLanding=i=>innerWidth<innerHeight*.76
 ?[X+(i%2?7.2:-7.2),Z+2.66,.01,i%2?-1.10:1.10,.89,EYE+i*H]
 :[X+(i%2?5.85:-5.85),Z+6.4,.025,i%2?-1.06:1.06,.89,EYE+i*H]
export const mapStair=i=>[X+(i%2?6.7:-6.7),Z+(i===4?-1.09:i%2?-1.09:1.09),i===4?-.39:.34,i%2?PI/2:-PI/2,.795,EYE+i*H]
// Full-size square for studio work. Catalogue pieces draw inwards from
// the edges of this opening, keeping the moulding and mat a constant width.
export const opening=1.818,centreY=1.815,tabDrop=1.286,tabHeight=.406,tabWidth=.812
export const frames=Array.from({length:150},(_,i)=>{
 const f=Math.floor(i/30),j=i%30
 const [x,z,n,m]=i===54?[0,D,0,-1]:j<4?[-3.6-2.4*j,D,0,-1]:j<10?[-W,6.25-2.5*(j-4),1,0]:
    j<20?[-10.8+2.4*(j-10),-D,0,1]:j<26?[W,-6.25+2.5*(j-20),-1,0]:[10.8-(j-26)*2.4,D,0,-1]
 return {i,f,x,z,n,m,key:mountID(i),view:[X+x+n*2.68,Z+z+m*2.68,-.031,Math.atan2(n,m),.78,EYE+f*H]}
})
// Openings are shared between the inner wall, the deep reveals and the
// outer glazing. Position 055 moves to the south wall to keep it usable.
const apertures=frames.filter(a=>!bySlot.has(a.i)&&a.i!==54)
 .map(a=>({...a,half:.89,lo:.54,hi:3.03}))
apertures.push({x:W,z:3.75,n:-1,m:0,f:1,door:true,half:1.24,lo:0,hi:3.11})
apertures.sort((a,b)=>a.f-b.f)
export const localMap=(x,z)=>[x-X,z-Z]
export function sameSpace([x,z,,,,y],slot){
 const [u,v,,,,w]=slot.view
 return hypot(x-u,z-v,y-w)<.37
}
// The inner stair is a switchback of four full storey flights. The
// flight number comes from the side and height, including on descent.
function flight(x,z,y){
 const f=cl(Math.round(((y-EYE)/H-(z>0?(x+L):(L-x))/(2*L)-(z>0?0:1))/2),0,1)*2+(z>0?0:1)
 const h=EYE+H*(f+(1+(f%2?-x:x)/L)/2)
 return {f,h}
}
export function mapWalk(p,u,v){
 let [x,z]=localMap(u,v),[a,b]=localMap(p.x,p.z),y=p.y
 if(abs(a)>S+.5||abs(b)>F+.5){
   if(y<2.5&&b>11.3&&b<13.7){
     const dx=x-Math.sign(x)*5.39,dz=z-12.46,d=hypot(dx,dz)
     if(d<.88&&d>.001)return [u+dx*(.88/d-1),v+dz*(.88/d-1),y]
   }
   return [u,v,y]
 }
 const out=(x,z,y=EYE)=>[x+X,z+Z,y]
 const atDoor=b>0&&abs(x)<1.93&&y<2.45
 if(abs(a)>S||abs(b)>F){
   if(abs(x)>S+.31||abs(z)>F+.31)return [u,v,y]
   if(b>=F&&abs(x)<1.93&&y<21)return out(x,z)

   if(abs(a)-S>abs(b)-F)return out(Math.sign(a)*(S+.31),z,y)
   return out(x,Math.sign(b)*(F+.31),y)
 }
 let f=mapFloor(y),Y=EYE+H*f
 if(b>D-.33&&abs(a)<1.94&&f===0){
    if(z>D-.33)return out(cl(x,-1.92,1.92),z)
 }else if(z>D-.33&&atDoor&&f===0)return out(x,z)
 x=cl(x,.36-W,W-.36);z=cl(z,.36-D,D-.36)
 // Flat landings are part of the exhibition floor. Once in a flight,
 // the side walls contain the visitor until either end has been reached.
 if(abs(x)<2.57&&z< -B&&z> -3.21&&b< -B){
   if(abs(a)>=2.57)x=Math.sign(a)*2.57
   else z=-3.21
 }
 if(abs(a)<L&&abs(b)<B){
   const side=Math.sign(b)
   z=side*cl(z*side,.38,B-.4)
   const {f:k,h}=flight(cl(x,-L,L),z,y)
   return out(x,z,h)
 }
 if(abs(x)>=L+.34||abs(z)>=B+.34)return out(x,z,Y)
 if(abs(b)>=B+.34-1e-6&&abs(a)<L+.34){
   return out(x,Math.sign(b)*(B+.34),Y)
 }
 const end=Math.sign(a)
 const landing=end===(f%2?1:-1)
 const lane=z>0?f%2?f-1:f:f%2?f:f-1
 if(landing&&lane>=0&&lane<4&&abs(z)>.36&&abs(z)<B-.38){
   if(abs(x)<L)return out(x,z,flight(x,z,Y).h)
   return out(x,z,Y)
 }
 if(abs(a)<L+.34&&abs(b)<B-.37){
   return out(x,Math.sign(b)*cl(z*Math.sign(b),.385,B-.405),Y)
 }
 return out(end*(L+.34),z,Y)
}
const bg=[1,1,1],snow=[1.06,1.06,1.072],graphite=[.094,.127,.15],orange=[1.12,.33,.049]
const P=(x,y,z)=>[X+x,y,Z+z]
const uv=[0,0,1,1]
const TILE=114
export function buildMap(E){
 const {quad,names,targets}=E
 const box=(x,y,z,w,h,d,col=bg,k=27)=>E.box(X+x,y,Z+z,w,h,d,80,col,k)
 const face=(x,y,z,n,m,w,h,mat=80,col=bg,k=27,key='',coords=uv,plan=[0,0,w,h])=>{
   const u=w*m/2,v=-w*n/2
   return quad(P(x-u,y,z-v),P(x+u,y,z+v),P(x+u,y+h,z+v),P(x-u,y+h,z-v),mat,col,k,key,coords,plan)
 }
 const flat=(l,r,n,s,y,col=bg,k=27,mat=80,key='',coords=uv,plan=[l,-s,r,-n])=>
    quad(P(l,y,s),P(r,y,s),P(r,y,n),P(l,y,n),mat,col,k,key,coords,plan)
 E.setZone('mindOutside')
 exterior(E,face,box,flat)
 E.setZone('mind')
 for(let f=0;f<5;f++){
   const y=.045+H*f,c=colors[f],side=f%2?1:-1
   // Each deck has exactly the cut-outs required by its two neighbouring flights.
   const slab=(a,b,n,s)=>{
     const key='mapDeck'+f
     names[key]=mtmTitle+' · '+sheet[f]+' floor';targets[key]=[0,-5]
     flat(a,b,n,s,y,bg,36,TILE,key,[a/4,-s/4,b/4,-n/4])
     flat(a,b,n,s,y+H-.24,[.948,.95,.96],37)
   }
   slab(-W,W,-D,-B);slab(-W,W,B,D)
   slab(-W,-L,-B,B);slab(L,W,-B,B)
   if(!f)flat(-L,L,-B,B,y)
   if(f===4)flat(-L,L,-B,B,y+H-.24,[.94,.95,.96])
   const border=(x,z,n,m,w,tag)=>{
     const id='mapWall'+f+tag
     names[id]=sheet[f]+' · '+tag;targets[id]=[w/2,1.68]
     // Keep paint coordinates relative to the entire wall across every opening.
     const pier=(a,b,lo,hi)=>{
       if(b<=a||hi<=lo)return
       const t=(a+b-w)/2
       face(x+t*m,y+lo,z-t*n,n,m,b-a,hi-lo,80,snow,35,id,[a/w,lo/H,b/w,hi/H],[a,lo,b,hi])
       if(!lo)face(x+t*m+n*.01,y,z-t*n+m*.01,n,m,b-a,.064,80,[.66,.676,.69])
     }
     const cuts=apertures.filter(a=>a.f===f&&a.n===n&&a.m===m)
       .map(a=>({...a,t:w/2+(a.x-x)*m-(a.z-z)*n})).filter(a=>a.t>0&&a.t<w).sort((a,b)=>a.t-b.t)
     let start=0
     for(const {x:u,z:v,t,half,lo,hi,door,i} of cuts){
       pier(start,t-half,0,H);pier(t-half,t+half,0,lo);pier(t-half,t+half,hi,H)
       start=t+half
       const reveal=(offset,d,h,width,depth,height,col)=>
          box(u+offset*m-n*d,y+h,v-offset*n-m*d,m?width:depth,height,n?width:depth,col)
       for(const s of [-1,1]){
         reveal(s*(half+.042),.592,(lo+hi)/2,.088,1.217,hi-lo+.08,graphite)
         reveal(s*(half-.02),.024,(lo+hi)/2,.045,.089,hi-lo,[.48,.53,.55])
       }
       reveal(0,.593,hi+.027,2*half,1.22,.058,graphite)
       if(door)continue
       reveal(0,.53,lo-.042,2*half+.13,1.353,.094,graphite)
       reveal(0,.49,lo+.005,2*half+.14,1.30,.025,[.77,.81,.82])
       reveal(0,.14,hi-.441,half*2,.099,.037,graphite)
       face(u-n*.155,y+lo,v-m*.155,n,m,2*half,hi-lo,62,[.63,.81,.89],42)
     }
     pier(start,w,0,H)
     // Recessed linear lighting and a narrow shadow return.
     let a=x+n*1.38,b=z+m*1.38
     const strip=(r,wid,col,d)=>box(a,y+3.91-d,b,m?w:wid,r,n?w:wid,col)
     strip(.095,.10,[.77,.79,.81],0)
     strip(.016,.072,[1.3,1.28,1.24],.052)
   }
   border(0,-D,0,1,W*2,'North');border(-W,0,1,0,D*2,'West');border(W,0,-1,0,D*2,'East')
   if(f)border(0,D,0,-1,W*2,'South')
   else{
     for(let s of [-1,1])border(s*(W+2.23)/2,D,0,-1,W-2.23,s<0?'Exit L':'Exit R')
     face(0,y+3.13,D,0,-1,4.46,1.07,80,bg,37)
     face(0,y+3.23,D-.011,0,-1,1.16,.385,TILE+12)
   }
   for(const {i,x,z,n,m,key} of frames.slice(f*30,f*30+30)){
     if(!bySlot.has(i))continue
     // One geometry group each for the surround and the touch plaque.
     E.setZone('case'+i+'_mind')
     const mat=(d,w,low,h,col,tex=80,k=27,name='',rect=uv)=>face(x+n*d,y+low,z+m*d,n,m,w,h,tex,col,k,name,rect,[0,0,w,h])
     const mid=centreY-.045
     const rail=(d,w,tint)=>mat(d,w,mid-w/2,w,tint)
     rail(.006,2.018,[.78,.78,.78])
     rail(.011,1.992,[.53,.53,.53])
     box(x+n*.053,y+mid,z+m*.053,m?1.966:.088,1.966,n?1.966:.088,[.092,.092,.092])
     rail(.099,1.963,[.215,.215,.215])
     rail(.103,1.947,[.053,.053,.053])
     rail(.107,1.855,[.24,.24,.24])
     rail(.111,1.842,[.035,.035,.035])
     names[key]=mtmTitle+' · '+serial(i)+' · '+sheet[f]
     targets[key]=[opening/2,opening/2]
     mat(.115,opening,mid-opening/2,opening,bg,TILE+1,38,key)
     const row=Math.floor(i/10),u=(i%10)*.1,v=1-(row+1)/15
     mat(.024,tabWidth,mid-tabDrop-tabHeight/2,tabHeight,bg,TILE+2,27,'',[u,v,u+.1,v+1/15])
     E.setZone('mind')
     const q=x+n*1.39,r=z+m*1.39
     box(q,y+3.785,r,.097,.168,.097,[.51,.535,.55])
     box(q,y+3.69,r,.148,.13,.148,[.81,.83,.84])
     flat(q-.06,q+.06,r-.06,r+.06,y+3.622,[1.4,1.35,1.27])
   }
   E.setZone('mind')
   // The stair enclosure forms the two large map keys at the centre.
   for(let m of [-1,1]){
     box(0,y+H/2,m*(B-.071),2*L,H,.142,bg)
     const key='mapSpine'+f+(m>0?'A':'B')
     names[key]=sheet[f]+' · '+(m>0?'Directory':'Key');targets[key]=[L,1.6]
     face(0,y,m*(B+.003),0,m,2*L,H,80,snow,35,key)
     face(0,y+.39,m*(B+.021),0,m,7.92,3.19,TILE+4+f,bg,27)
     const arrow=side*m>0?.5:0
     face(-m*.61,y+.615,m*(B+.026),0,m,1.205,.45,TILE+11,bg,27,'',[arrow,0,arrow+.5,1])
     face(0,y+.035,m*(B+.023),0,m,L*2,.049,80,c)
     flat(-L-.32,L+.32,m*B-.29,m*B+.29,y+3.92,[1.18,1.18,1.16])
     box(0,y+3.902,m*4.31,9.25,.02,.151,[1.3,1.29,1.27])
     // Projecting bench with a recessed foot, clear of the route.
     if(m===-1){
       box(0,y+.19,-2.53,3.9,.38,.36,[.48,.49,.5])
       box(0,y+.405,-2.58,4.48,.128,.575,[.965,.965,.96])
     }
   }
   box(0,y+H/2,0,L*2,H,.118,[.955,.96,.97])
   const far=-side
   face(far*(L+.004),y,0,far,0,B*2,H,80,bg,35)
   face(far*(L+.018),y+.52,0,far,0,3.62,2.66,TILE+9,bg,27,'',[f*.2,0,(f+1)*.2,1])
   for(let m of [-1,1]){
     const lane=f%2?(m===1?f-1:f):(m===1?f:f-1)
     const id=lane<0||lane>3?-1:lane===f?1:0
     if(id<0){
       face(side*(L+.004),y,m*B/2,side,0,B,H,80,bg,35)
       face(side*(L+.013),y+.98,m*B/2,side,0,1.76,1.3,TILE+9,bg,27,'',[f*.2,0,(f+1)*.2,1])
       continue
     }
     face(side*(L+.004),y+3.025,m*B/2,side,0,B,1.174,80,bg,37)
     const next=id?f+1:f-1
     face(side*(L+.018),y+3.10,m*B/2,side,0,1.99,.615,TILE+10,bg,27,'',[next*.2,id/2,(next+1)*.2,(id+1)/2])
     flat(side*L-.025,side*L+.025,m*B/2-.91,m*B/2+.91,y+.013,colors[next])
   }
   for(const end of [-1,1])box(end*6.32,y+3.921,0,.19,.027,5.61,[1.25,1.24,1.21])
   if(f<4){
     const dir=-side,m=f%2?-1:1,steps=24,r=H/steps,w=2*L/steps
     const coord=t=>dir*(w*t-L)
     for(let i=0;i<steps;i++){
        const x=coord(i+.5),h=y+(i+1)*r
        box(x,h-.135,m*1.06,w+.0001,.27,2.04,[.92,.938,.95])
        flat(x-w/2,x+w/2,m*1.06-1.02,m*1.06+1.02,h+.002,[1,1,1])
        face(coord(i)-dir*.002,h-r,m*1.06,-dir,0,2.04,r,80,[.772,.793,.803])
        face(coord(i)-dir*.003,h-.022,m*1.06,-dir,0,2.04,.022,80,[.47,.51,.54])
        flat(coord(i+.085)-.018,coord(i+.085)+.018,m*1.06-.975,m*1.06+.975,h+.005,[.48,.51,.53])
     }
     for(const z of [.165,1.94]){
       const line=(u,v,h)=>quad(P(coord(0),y+u,m*z),P(coord(steps),y+H+u,m*z),P(coord(steps),y+H+v,m*(z+h)),P(coord(0),y+v,m*(z+h)),80,c,27)
       line(.93,1.019,0);line(1.019,1.019,.058)
       line(.19,.223,0)
       for(const i of [1,7,13,19,23])box(coord(i),y+i*r+.96,m*(z<1?.117:2),.056,.06,.145,c)
     }
     quad(P(coord(0),y+3.49,0),P(coord(steps),y+H+3.49,0),P(coord(steps),y+H+3.49,m*B),P(coord(0),y+3.49,m*B),80,snow,37)
     for(let i=0;i<4;i++)box(coord(i*6+3),y+3.44+(i*6+3)*r,m*1.06,.18,.03,1.61,[1.25,1.25,1.25])
   }
 }
}


function exterior({quad,targets,names},face,box,flat){
 // A surveyed contour is carried around the building as four folded
 // horizontal sunshades per storey. Their crests drift with elevation.
 const ring=[],rad=2.55,dx=S-rad,dz=F-rad
 const push=(x,z,a,b)=>ring.push({x,z,a,b,t:Math.atan2(x/S,z/F)})
 for(let i=-44;i<44;i++)push(dx*i/44,F,0,1)
 const corner=(x,z,s)=>{
   for(let i=0;i<16;i++){
     let t=(s+i/16)*PI/2
     push(x+rad*sin(t),z+rad*cos(t),sin(t),cos(t))
   }
 }
 corner(dx,dz,0)
 for(let i=0;i<56;i++)push(S,dz*(1-i/28),1,0)
 corner(dx,-dz,1)
 for(let i=0;i<88;i++)push(dx*(1-i/44),-F,0,-1)
 corner(-dx,-dz,2)
 for(let i=0;i<56;i++)push(-S,dz*(i/28-1),-1,0)
 corner(-dx,dz,3)
 const at=({x,z,a,b},y,e=0)=>P(x+a*e,y,z+b*e)
 const curve=({t,x,z},f)=>{
    const h=.95*sin(3*t+f*.59+.1)+.53*cos(5*t-f*.54)+.26*cos(t-f*.82)
    const lip=1.64+.72*cos(3*t+f*.67)+.32*sin(6*t-f*.52)+.2*sin(2*t+f*.18)
    return [h,lip]
 }
 const glass=[.05,.166,.205],rim=[.92,.946,.917],edge=[.51,.55,.556]
 let run=0
 const shell='mapGlass'
 names[shell]='MIND THE MAP · glazing';targets[shell]=[11,10]
 for(let i=0;i<ring.length;i++){
   const A=ring[i],B=ring[(i+1)%ring.length]
   const w=hypot(A.x-B.x,A.z-B.z)
   const gate=A.z===F&&abs((A.x+B.x)*.5)<2.22
   const h=gate?3.18:.025
   const midX=(A.x+B.x)/2,midZ=(A.z+B.z)/2
   const cuts=apertures.filter(({n,m,x,z,half})=>n?
     -midX*n>W&&abs(midZ-z)<half+.121:-midZ*m>D&&abs(midX-x)<half+.122)
   const strip=(a,b)=>{
     if(b<=a)return
     quad(at(A,a),at(B,a),at(B,b),at(A,b),80,glass,39,shell,[0,a/21.39,1,b/21.39],[run,a,run+w,b])
     if(i%4===0){
       const d=.17,L={...A,x:A.x-d*(B.x-A.x),z:A.z-d*(B.z-A.z)}
       quad(at(L,a,.041),at(A,a,.041),at(A,b,.041),at(L,b,.041),80,graphite,40)
       quad(at(A,a,.086),at(A,a),at(A,b),at(A,b,.086),80,edge,40)
     }
   }
   let bottom=h
   for(const {f,lo,hi} of cuts){
     strip(bottom,f*H+lo+.035)
     bottom=f*H+hi+.055
   }
   strip(bottom,21.39)
   run+=w
   if(!gate)quad(at(A,.02,.074),at(B,.02,.074),at(B,.325,.074),at(A,.325,.074),80,graphite,40)
   for(let f=0;f<5;f++){
     if(f<2&&cuts.some(c=>c.door))continue
     for(let j=0;j<4;j++){
       const level=f+j*.19
       const [h,e]=curve(A,level),[k,g]=curve(B,level)
       const y=3.48+f*H+j*.437
       const height=(point,a)=>y+(f===4?.48:.655)*a+
          (f===0&&point.z===F?.81*max(0,1-abs(point.x)/6):0)
       const ya=height(A,h),yb=height(B,k)
       const a=e*[.87,1,.93,.75][j],b=g*[.87,1,.93,.75][j]
       const th=[.319,.142,.128,.12][j]
       const u=(c,d,ea,eb)=>[at(A,ya+c,ea),at(B,yb+c,eb),at(B,yb+d,b),at(A,ya+d,a)]
       quad(...u(0,0,-.035,-.035),80,[.49,.518,.53],40)
       quad(...u(0,th,a,b),80,j===0?rim:[.995,.973,.913],40)
       quad(...u(th,th,-.035,-.035),80,[.70,.746,.742],40)
       if(j===0||j===3){
         const light=j===0
         quad(at(A,ya+.003,a+.009),at(B,yb+.003,b+.009),at(B,yb+(light?.101:.049),b+.009),at(A,ya+(light?.101:.049),a+.009),80,light?orange:[1.21,.87,.48],light?41:27)
       }
     }
   }
   // The topographic roof has a continuous dark perimeter behind the fins.
   quad(at(A,21.385,.01),at(B,21.385,.01),at(B,21.91,.01),at(A,21.91,.01),80,graphite,40)
   quad(P(0,21.9,0),at(A,21.9,.02),at(B,21.9,.02),at(B,21.9,.02),80,[.19,.238,.25],40)
 }
 // A relief map with a saddle cut between two crests. Each closed isoline
 // becomes a shallow white riser with a copper survey edge.
 const relief=(cx,cz,dx,dz,count,phase)=>{
   const point=(i,j,rise,offset=0)=>{
     const t=i*tau/144,r=1-j/(count+2.5)
     const k=r*(.935+.091*sin(3*t+phase)+.065*sin(2*t-phase)+.035*cos(5*t+phase))
     return P(cx+dx*((k+offset)*cos(t)+.131*(1-r)),21.915+j*.253+rise,cz+dz*((k+offset)*sin(t)-.183*(1-r)))
   }
   for(let j=0;j<count;j++)for(let i=0;i<144;i++){
      const p=(n,y,o)=>point(i+n,j,y,o)
      quad(p(0,0),p(1,0),p(1,.26),p(0,.26),80,j%3===0?orange:edge,40)
      const u=j===count-1?P(cx+.131*dx,21.915+j*.253+.26,cz-.183*dz):point(i,j+1,.007)
      const v=j===count-1?u:point(i+1,j+1,.007)
      quad(p(0,.26),p(1,.26),v,u,80,j%3===0?bg:[.864,.891,.88],40)
      quad(p(0,.263),p(1,.263),p(1,.263,-.013),p(0,.263,-.013),80,[.88,.39,.116],41)
   }
 }
 relief(-4.9,.15,7.85,8.21,10,.4);relief(7.46,-1.9,5.18,6.03,6,2.1)
 // The blue triangulation mark is built as a roof lantern.
 const roof=(i,r,y)=>P(-4+r*sin(i*tau/3),y,-1.12-r*cos(i*tau/3))
 for(let i=0;i<3;i++){
    const p=(k,r,y)=>roof(i+k,r,y)
    quad(p(0,2.57,23.82),p(1,2.57,23.82),p(1,2.57,24.72),p(0,2.57,24.72),80,[.012,.227,.49],40)
    quad(p(0,2.57,24.72),p(1,2.57,24.72),p(1,1.91,24.72),p(0,1.91,24.72),80,[.018,.35,.695],41)
    quad(p(0,1.91,24.72),p(1,1.91,24.72),p(1,0,25.75),p(1,0,25.75),80,glass,39)
 }
 // North pointer on the south-east roof terrace.
 for(const d of [-1,1])quad(P(8,21.94,4.4),P(8+d*1.22,21.94,8.22),P(8,21.94,7.59),P(8,21.94,7.59),80,d>0?orange:bg,41)
 flat(-2.33,2.33,D,12.88,.047,[.866,.883,.86],27,TILE, '',[0,0,1,1])
 flat(-2.21,2.21,D,12.52,3.148,graphite)
 for(let d of [-1,1]){
   face(d*2.225,.041,(D+F)/2,-d,0,F-D,3.17,80,graphite)
   box(d*2.25,1.62,F+.02,.137,3.24,.272,graphite)
   face(d*2.188,.085,F+.16,0,1,.04,3.04,80,[1.46,1.13,.8])
   flat(d*2.08-.048,d*2.08+.048,D+.1,12.89,.055,orange)
   // A blue-black structural triangle and orange reveals frame the open door.
   const pt=(t,w,z)=>P(d*(5.94*(1-t)+w),t*9.64,z)
   const blade=(a,b,z,q,col,k)=>quad(pt(0,a,z),pt(0,b,q),pt(1,b,q),pt(1,a,z),80,col,k)
   blade(-.19,.285,12.974,12.974,orange,41)
   blade(.29,.29,12.976,11.93,[.34,.29,.24],40)
   blade(-.192,-.192,12.975,11.93,[.245,.194,.125],40)
   blade(-.17,-.103,12.991,12.991,[1.28,.945,.59],27)
   box(d*3.1,1.54,10.02,.28,3.09,1.01,graphite)
 }
 box(0,3.755,11.23,11.15,1.48,3.65,[.066,.095,.117],27)
 face(0,2.98,13.075,0,1,11.25,1.56,TILE+3,bg,27)
 flat(-2.27,2.27,9.66,12.81,3.007,[1.36,1.25,1.12])
 for(let i=0;i<48;i++){
   const p=(u,r,z)=>P(r*sin(tau*u/48),6.49+r*cos(tau*u/48),z)
   quad(p(i,.69,13),p(i+1,.69,13),p(i+1,.69,10.51),p(i,.69,10.51),80,graphite,40)
   quad(p(i,.69,13),p(i+1,.69,13),p(i+1,.51,13),p(i,.51,13),80,orange,41)
   quad(p(i,.51,13),p(i+1,.51,13),p(i,0,13),p(i,0,13),80,[1.42,1.12,.8],27)
 }
}


// A small set of original survey symbols, shared between the guide and signs.
export const symbols=[
 'M3 8Q5 5 8 8T13 8T18 8T22 8M3 13Q5 10 8 13T13 13T18 13T22 13M3 18Q5 15 8 18T13 18T18 18T22 18',
 'M12 2L5 11H8L3 18H21L16 11H19ZM12 18V22',
 'M3 19L5 17M8 14L11 11M14 8L18 4M12 4H19V11',
 'M3 17C1 10 6 2 14 3C21 4 24 12 19 15C14 18 6 25 3 17ZM7 15C6 11 9 7 13 7C18 7 18 11 15 13C12 15 8 18 7 15Z',
 'M12 3L22 20H2ZM12 12V14'
]
export const levelName=f=>f?'0'+f:'G'
export const range=f=>serial(30*f)+'–'+serial(30*f+29)
export function mapMaterials(canvas){
 const images=[],ink='#132535',fire='#ff6b28'
 function tile(w,h,fill='#fff'){
   const t=canvas(w,h),g=t.getContext('2d')
   images.push(t);g.fillStyle=fill;g.fillRect(0,0,w,h)
   return g
 }
 function glyph(g,i,x,y,w,c=hues[i]){
   g.save();g.translate(x-w/2,y-w/2);g.scale(w/24,w/24)
   g.strokeStyle=c;g.lineWidth=1.9;g.lineJoin=g.lineCap='round'
   g.stroke(new Path2D(symbols[i]));g.restore()
 }
 function text(g,t,x,y,h,c=ink,align='left',weight=800,maxWidth=2000){
   g.fillStyle=c;g.font=weight+' '+h+'px Inter, Arial, sans-serif'
   g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y,maxWidth)
 }
 let g=tile(512,512,'#fafaf9'),seed=359
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 g.fillStyle='#1724330d'
 for(let j=0;j<12400;j++)g.fillRect(rnd()*512,rnd()*512,rnd()*1.74,rnd()*1.65)
 g.fillStyle='#24344125';g.fillRect(0,0,512,1);g.fillRect(0,0,1,512)
 g=tile(512,512,'#fdfdfd')
 for(let i=0;i<4;i++){
   g.fillStyle='#bfcbcd';g.fillRect(8,8,12,1.5);g.fillRect(8,8,1.5,12)
   g.translate(512,0);g.rotate(PI/2)
 }
 // Left half is a standalone number for editable mounts. On the right,
 // a raised index finger and tap marks identify a live exhibition link.
 g=tile(2000,1500,'#111')
 const hand=new Path2D('M36 56V32C36 23 48 23 48 32V48V43C49 36 60 37 60 44V50V46C61 40 72 41 72 48V54V51C73 45 84 46 84 54V65C84 73 81 78 77 83L76 90H42L41 84L20 62C14 54 22 47 29 52L36 58Z')
 for(let i=0;i<150;i++){
    const x=(i%10)*200,y=Math.floor(i/10)*100
    text(g,serial(i),x+50,y+52,40,'#fff','center',750,87)
    g.save()
    g.translate(x+100,y)
    g.fillStyle='#fff';g.fillRect(0,3,97,94)
    g.lineJoin=g.lineCap='round';g.strokeStyle='#101010';g.lineWidth=5
    g.stroke(hand)
    g.beginPath()
    for(const [x1,y1,x2,y2] of [[42,10,42,17],[20,17,26,23],[13,35,22,35],[64,17,58,23]]){
      g.moveTo(x1,y1);g.lineTo(x2,y2)
    }
    g.stroke();g.restore()
 }
 g=tile(1800,250,ink)
 g.fillStyle=fire;g.fillRect(0,0,1800,9)
 glyph(g,4,132,128,180,fire)
 text(g,mtmTitle,259,137,193,'#fff','left',900,1465)
 for(let i=0;i<5;i++){
    g=tile(1536,620)
    // Each floor has its own island and reference grid.
    g.save()
    g.beginPath();g.rect(849,0,687,620);g.clip()
    g.strokeStyle=hues[i];g.globalAlpha=.16;g.lineWidth=1.75
    for(let j=0;j<13;j++){
       g.beginPath();g.moveTo(870+j*62,0);g.lineTo(870+j*62,620)
       g.moveTo(850,j*62);g.lineTo(1536,j*62);g.stroke()
    }
    const cx=1180,cy=310
    for(let j=0;j<28;j++){
       g.beginPath()
       for(let a=0;a<=180;a++){
          const t=tau*a/180,r=171+14.5*j
          const v=r*(1+.093*sin(t*4+i+j*.026)+.135*cos(t*3+i*.85-j*.056)+.045*sin(5*t-j*.032))
          g.lineTo(cx+v*cos(t)+74*sin(.07*j),cy+v*sin(t))
       }
       g.closePath();g.globalAlpha=j%5?.6:1;g.lineWidth=j%5?2.5:5.8;g.stroke()
    }
    g.globalAlpha=1;g.fillStyle=hues[i];g.beginPath();g.arc(cx,cy,116,0,tau);g.fill()
    glyph(g,i,cx,cy,155,'white');g.restore()
    text(g,mtmTitle,53,102,85,ink,'left',900,736)
    g.fillStyle=ink;g.fillRect(58,188,730,4)
    text(g,levelName(i),48,340,200,hues[i],'left',800,257)
    text(g,sheet[i],349,293,82,ink,'left',800,440)
    text(g,range(i),353,388,63,hues[i],'left',640)
    g.fillStyle=ink;g.fillRect(58,479,730,3)
    text(g,'MARC CRAIG   /   YARD',58,545,36,ink,'left',700)

 }
 g=tile(2000,294)
 for(let i=0;i<5;i++){
    const x=i*400+200
    glyph(g,i,x,58,83)
    text(g,levelName(i)+'   '+sheet[i],x,153,52,ink,'center',800,360)
    text(g,range(i),x,234,52,hues[i],'center')
 }
 g=tile(2000,248)
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    const x=i*400,y=j*124
    g.fillStyle=hues[i];g.fillRect(x,y,400,124)
    text(g,(j?'↓  DOWN':'↑  UP')+'   '+levelName(i),x+200,y+64,55,'white','center',800,360)
 }
 g=tile(640,120)
 text(g,'←  STAIRS',160,61,51,ink,'center')
 text(g,'STAIRS  →',480,61,51,ink,'center')
 g=tile(420,140,ink)
 text(g,'EXIT    ↑',210,73,84,'#fff','center')
 return images
}

// Hidden works retain their mount. Batch hangs wrap once through the
// exhibition in catalogue order, skipping every reserved number.
export function hangOrder(layers,start=0){
 const used=new Set(layers.filter(l=>l.img).map(l=>l.key))
 for(const i of bySlot.keys())used.add(frames[i].key)
 return frames.slice(start).concat(frames.slice(0,start)).filter(s=>!used.has(s.key))
}
export function mounted(slot,spot,img,name,image,id){
 return {id,spot,view:slot.view,key:slot.key,img,name:serial(slot.i)+' · '+name,angle:0,
   width:1.74*min(1,image.width/image.height),u:.909,v:.909,opacity:100}
}
export function guidePlan(f,layers,pose){
 const free=hangOrder(layers,f*30),vacant=new Set(free)
 const symbol=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[i]+'"/></svg>'
 const tabs=sheet.map((name,i)=>{
    const n=30-free.filter(b=>b.f===i).length
    return '<button data-sheet="'+i+'" aria-label="'+levelName(i)+' '+name+', '+n+' of 30 hung" aria-pressed="'+(i===f)+'" style="--tone:'+hues[i]+'"><span>'+symbol(i)+levelName(i)+'</span>'+name+'<small>'+range(i)+'</small></button>'
 }).join('')
 const map=frames.slice(f*30,30+30*f).map(slot=>{
    const {x,z,i}=slot,side=slot.n!==0
    const col=side?(x>0?10:1):Math.round(x/2.4+5.5)
    const row=side?Math.round(z/2.5+4.5):z>0?8:1
    const empty=vacant.has(slot)
    if(empty)return ''
    return '<button data-mount="'+i+'" class="'+(empty?'':'hung ')+(sameSpace(pose,slot)?'here':'')+'" style="grid-area:'+row+' / '+col+'" aria-label="Artwork '+serial(i)+(empty?', empty':', hung')+'">'+serial(i)+'</button>'
 }).join('')
 const n=30-free.filter(b=>b.f===f).length
 return '<div class="sheetTabs">'+tabs+'</div>'+
    '<div class="sheetPlan" style="--tone:'+hues[f]+'">'+map+
    '<div class="sheetCentre"><span>'+symbol(f)+sheet[f]+'  ·  '+n+'/30</span>'+
    '<div class="row"><button class="accent" id="enterSheet">'+(f?'Visit floor '+levelName(f):'Enter gallery')+'</button><button class="outline" id="sheetSteps">Stairs</button></div>'+
    '<small>Tap a number to see the work</small></div><span class="planGate">'+(f?'↑':'↑ IN')+'</span></div>'+
    '<div class="sheetFoot"><span><i></i> Hung</span><b>'+(150-free.length)+' / 150</b></div>'
}
