// SFVFS LIMINUS MAX7 — three occupied equators and one open Shadow.
import {centre,R,base,tau,rise,track,inside,outside,opening,bridgeAngle,interval,world7,floors,rampPoint,bridgeHeight,names7} from './max7-walk.js'
const {cos,sin,PI,hypot,abs}=Math
const steps=144, step=tau/steps
const white=[1,1,1],steel=[.53,.68,.73],deep=[.075,.188,.23],light=[.84,1,1],glass=62,plain=80
const angle=PI/4
export function sevenMaterials(canvas){
 const c=canvas(1536,352),g=c.getContext('2d')
 g.fillStyle='#112933';g.fillRect(0,0,c.width,c.height)
 g.textAlign='center';g.fillStyle='#edffff';g.font='bold 206px Georgia,serif'
 g.fillText('S F V F S',768,194)
 g.fillStyle='#92e5f2';g.font='bold 54px monospace'
 g.fillText('L I M I N U S    /    M A X 7',768,296)
 return [c]
}
export function buildSeven(E){
 const {quad,setZone,names,targets,box}=E
 const pt=world7
 const circle=(r,a,y)=>pt(r*cos(a),y,r*sin(a))
 function face(points,kind,shade=white,normals=null,key='',uv=[0,0,1,1],plan=uv){
   const g=quad(...points,kind>=44&&kind<=49?glass:plain,shade,kind,key,uv,plan)
   if(normals)g.normal.splice(g.normal.length-12,12,...normals.flat())
   return g
 }
 // Elliptic glass sections, with continuous analytic normals around each loop.
 // U,V span the circle. W is the direction of the glass ribbon's width.
 function ribbon(i,h,plane){
   const vertical=plane!==0,A=angle+(plane-1)*PI/2
   const U=vertical?[cos(A),0,sin(A)]:[1,0,0],V=vertical?[0,1,0]:[0,0,1]
   const W=vertical?[-sin(A),0,cos(A)]:[0,1,0]
   const rx=vertical?.255:.335,ry=vertical?.528:.32,shadow=i===3
   const slices=16,levels=[]
   for(let j=0;j<=steps;j++){
     const t=j*step,D=U.map((x,k)=>x*cos(t)+V[k]*sin(t))
     levels.push(Array.from({length:slices},(_,k)=>{
       const v=k*tau/slices,a=cos(v)/rx,b=sin(v)/ry,L=hypot(a,b)
       const p=D.map((x,l)=>x*(R+rx*cos(v))+W[l]*ry*sin(v))
       // The upper lip is flush through the entry. The lower half is continuous.
       if(!vertical&&!shadow&&p[0]>0&&abs(p[2])<1.8&&p[1]>0)p[1]*=Math.max(0,(abs(p[2])-1.48)/.32)
       return [pt(p[0],p[1]+h,p[2]),D.map((x,l)=>(x*a+W[l]*b)/L)]
     }))
   }
   for(let j=0;j<steps;j++){
     const a=levels[j],b=levels[j+1]
     for(let k=0;k<slices;k++){
       const next=(k+1)%slices,v=[a[k],b[k],b[next],a[next]]
       face(v.map(x=>x[0]),shadow?48:44,white,v.map(x=>x[1]),'',[j/steps,k/slices,(j+1)/steps,(k+1)/slices])
     }
   }
 }
 function disc(h,i){
   const key='sfDisc'+i
   names[key]=names7[i]+' · glass floor';targets[key]=[0,0]
   for(let j=0;j<steps;j++){
     const a=j*step,b=a+step
     const points=[pt(0,h,0),circle(R,a,h),circle(R,b,h),pt(0,h,0)]
     const g=face(points,46,white,null,key,[0,0,1,1],[-R,-R,R,R])
     g.plan.splice(g.plan.length-8,8,0,0,R*cos(a),-R*sin(a),R*cos(b),-R*sin(b),0,0)
     for(const [r,w] of [[.56,.026],[R-.56,.038],[R-.69,.015]]){
       face([circle(r,a,h+.004),circle(r+w,a,h+.004),circle(r+w,b,h+.004),circle(r,b,h+.004)],41,light)
     }
   }
 }
 // Optically thin glazing wraps the inhabited circles. Each pane has a
 // vertical opening clear of the approach and both great-circle ribs.
 function skin(h,i){
   const key='sfShell'+i,ring=R-.04,da=tau/96
   names[key]=names7[i]+' · curved glass';targets[key]=[PI*ring,1.5]
   const n=(a,b)=>[cos(a)*cos(b),sin(b),sin(a)*cos(b)]
   for(let j=0;j<96;j++){
     const a=da*j,b=a+da
     for(let k=-18;k<18;k++){
       if((j<4||j>=92)&&k>=0&&k<6)continue
       const l=k*PI/36,m=(k+1)*PI/36,N=[n(a,l),n(b,l),n(b,m),n(a,m)]
       const pts=N.map(([x,y,z])=>pt(ring*x,h+ring*y,ring*z))
       // Inside the gallery, a left-to-right stroke follows increasing angle.
       face(pts,45,white,N,key,[j/96,k/36+.5,(j+1)/96,(k+1)/36+.5],[a*ring,l*ring,b*ring,m*ring])
     }
   }
   E.loop[key]=tau*ring
 }
 // Thin continuous silver arrises and a luminous core, with no posts or
 // labels at the twelve construction positions.
 function strip(fn,a,b,kind,c=white){
   face([fn(a,0),fn(b,0),fn(b,1),fn(a,1)],kind,c)
 }
 function edging(p,a,b,rail=true){
   for(const [l,m,kind,col] of [[-.205,-.139,40,deep],[-.14,-.018,49,white],[-.018,.02,41,light],[.02,.06,40,steel]]){
     strip((s,k)=>p(s,k?m:l),a,b,kind,col)
   }
   if(rail){
     strip((s,k)=>p(s,k?1.12:.06),a,b,47)
     strip((s,k)=>p(s,k?1.145:1.104),a,b,40,steel)
     strip((s,k)=>p(s,k?1.11:1.087),a,b,41,light)
   }
 }
 function helix(){
   const subdivisions=12
   for(let i=0;i<3;i++){
     setZone('coil'+i+'_seven')
     const key='sfRamp'+i
     names[key]='Glass helix · turn '+(i+1);targets[key]=[PI*track,1.5]
     for(let j=0;j<12;j++)for(let k=0;k<subdivisions;k++){
       const a=tau*i+(j+k/subdivisions)*interval,b=a+step
       // Add exact end points where the inner balustrade turns onto the bridge.
       const edges=[a,...[tau*i+PI-bridgeAngle,tau*i+PI+bridgeAngle].filter(t=>t>a&&t<b),b]
       for(let q=1;q<edges.length;q++){
         const l=edges[q-1],r=edges[q],atDoor=abs((l+r)/2-tau*i-PI)<bridgeAngle
         face([rampPoint(l,inside),rampPoint(r,inside),rampPoint(r,outside),rampPoint(l,outside)],46,white,null,key,[0,0,1,1],[(l-tau*i)*track,0,(r-tau*i)*track,outside-inside])
         for(let radius of [inside,outside]){
           if(atDoor&&radius===inside||radius===outside&&i===2&&abs((l+r)/2-5*PI)<.13)continue
           const sign=radius===inside?1:-1
           edging((s,h)=>rampPoint(s,radius,h),l,r)
           strip((s,k)=>rampPoint(s,radius+sign*(.02+.127*k),.007),l,r,40,steel)
           strip((s,k)=>rampPoint(s,radius+sign*(.15+.029*k),.009),l,r,41,light)
           strip((s,k)=>rampPoint(s,radius+sign*(.1+.108*k),-.19),l,r,40,deep)
         }
       }
     }
   }
   // The open top landing flows directly onto the bridge to ITVOIDS.
 }
 // Each threshold follows the exact helical boundary even at the outer corners.
 function connect(i){
   const P=(r,v,y=0)=>pt(Math.sqrt(r*r-v*v),bridgeHeight(i,r,v)+y,v)
   for(let k=0;k<8;k++){
     const l=R+(inside-R)*k/8,r=R+(inside-R)*(k+1)/8
     for(let n=0;n<8;n++){
       const a=opening*(n/4-1),b=opening*((n+1)/4-1)
       face([P(l,a),P(r,a),P(r,b),P(l,b)],46)
     }
     for(let s of [-1,1]){
       edging((d,h)=>P(d,s*opening,h),l,r)
       strip((d,k)=>P(d,s*(opening-k*.089),.008),l,r,40,steel)
       strip((d,k)=>P(d,s*(opening-.09-k*.04),.009),l,r,41,light)
     }
   }
 }
 for(let i=0;i<4;i++){
   setZone('orb'+i+'_seven')
   const h=base+rise*(i+.5)
   if(i<3){skin(h,i);disc(h,i);connect(i)}
   for(let p=0;p<3;p++)ribbon(i,h,p)
 }
 helix()
 // The old basement has been filled. The new base is a fine ceramic disk
 // with a mercury-coloured inset beneath the low pole.
 setZone('foot_seven')
 for(let j=0;j<steps;j++){
   const a=j*step,b=a+step
   for(const [l,r,y,kind,c] of [[0,4.88,.11,39,deep],[4.88,5.02,.111,41,light],[5.02,12.88,.039,40,[.82,.88,.91]],[12.88,13.1,.031,40,deep],[13.1,13.14,.032,41,light]]){
     strip((s,k)=>circle(k?r:l,s,y),a,b,kind,c)
   }
   strip((s,k)=>circle(5.02,s,.035+k*.076),a,b,40,steel)
   if(j%6===0)strip((s,k)=>circle(k?12.86:5.03,s,.043),a,a+.0019,40,steel)
 }
 // A single inlay leads from the sign to the first millimetre of the
 // rising deck. It finishes tangent to the path with no marks on the coil.
 const start=.23
 function guide(a,k,width,h){
   const t=Math.min(1,(a-start)/1.17)
   const r=track+(12.85-track)*(1-t)*(1-t)+(k-.5)*width
   return circle(r,a,h)
 }
 for(let j=0;j<84;j++){
   const a=start+(PI-start)*j/84,b=start+(PI-start)*(j+1)/84
   strip((s,k)=>guide(s,k,.18,.047),a,b,40,deep)
   strip((s,k)=>guide(s,k,.077,.049),a,b,41,light)
 }
 // SFVFS fascia by the street, facing the viewer at the east approach.
 box(...pt(13.74,.685,0),.24,1.35,5.52,plain,deep,40)
 const sign=(z,h)=>pt(13.865,h,z)
 quad(sign(2.7,.11),sign(-2.7,.11),sign(-2.7,1.32),sign(2.7,1.32),142,white,38,'',[0,0,1,1])
 box(...pt(13.74,1.37,0),.25,.026,5.54,plain,light,41)
 E.block([centre[0]+13.74,centre[1]-2.8],[centre[0]+13.74,centre[1]+2.8])
}
