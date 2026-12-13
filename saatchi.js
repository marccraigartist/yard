// Looking in from the portico, local U runs to the right, D to the rear.
// Room order from the venue's events plans (entrance at the top), rotated
// to face into the building. Openings follow AHMM's three exhibition plans.
export const centre=63.9,front=66.6,entry=[centre,2.2,37,Math.PI,.153]
export const yardView=[centre,22,-.303,Math.PI,.8,19.4]
export const floors=['Ground floor','First floor','Second floor'],base=[0,4.7,9.1]
export const rooms=[]
const X=u=>centre-u,Z=d=>front+d,P=(u,y,d)=>[X(u),y,Z(d)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const startD=2.55,endD=8.95,flights=[[-2.46,startD,endD],[2.46,endD,startD]],half=.93
const outer=30.4,hallBack=9.16,split=8.74,wall=.24,landing=14.72,rear=landing+wall,balcony=4.25
const plans=[[5,4,2,1],[7,6,9,8],[12,11,14,13]],heights=[4.3,4,3.2]
for(const [i,ids] of plans.entries()){
 for(const [j,id] of ids.entries()){
   const back=j===1||j===2,inner=outer-(back?21:[7,12,13].includes(id)?24:23.9)
   const [l,r]=j<2?[-outer,-inner]:[inner,outer],n=back?split+wall:.44
   rooms.push({i,id,l,r,n,s:n+8.3,h:id===14?4:heights[i],back,side:j<2?-1:1})
 }
}
// The south wall of the yard fixes the end of the extension. Give the
// rear landing the full width of the stair hall, shortening room 3 only.
rooms.push({i:0,id:3,l:-5.85,r:5.85,n:rear,s:28.78,h:4.4},{i:1,id:10,l:-5.85,r:5.85,n:rear,s:rear+13.8,h:7.2})
export const title=id=>'Gallery '+id
export const inSaatchi=(x,z)=>z>=front&&((Math.abs(centre-x)<34.3&&z<Z(19.94))||(Math.abs(centre-x)<6.36&&z<Z(29.26)))
function storey(u,d,y){
 if(y<base[1])return 0
 return y<base[2]||Math.abs(u)<5.85&&d>=rear?1:2
}
export function location([x,z,p,yaw,zoom,y]){
 const u=centre-x,d=z-front
 if(!inSaatchi(x,z))return null
 const i=storey(u,d,y)
 const room=rooms.find(a=>a.i===i&&a.l<=u&&a.r>=u&&a.n<=d&&a.s>=d)
 return {i,room:room?.id,label:room?title(room.id):i===2&&d>landing-2&&Math.abs(u)<balcony?'Overlook':floors[i]}
}
export const stops=['street','hall0',1,2,3,4,5,'hall1',6,7,8,9,10,'hall2',11,12,13,14,'overlook']
export function saatchiView(id){
 const look=(u,d,r,s,height,i=0,pitch=.055,zoom=.91)=>[X(u),Z(d),pitch,Math.atan2(r-u,d-s),zoom,base[i]+height]
 if(id==='yard')return [...yardView]
 if(id==='street')return [centre,37,.153,Math.PI,.79,2.2]
 if(id==='overlook')return look(-1.15,landing-.88,.35,24,1.67,2,-.259,.95)
 if(String(id).startsWith('hall'))return look(0,1.12,0,12,1.67,+id[4],.062,.81)
 const a=rooms.find(r=>r.id===+id)
 if(!a)return saatchiView('street')
 const {l,r,n,s,i,side,back}=a
 if(id===10)return look(-3.1,s-1.85,3.36,n,1.67,i,.12,.84)
 if(id===3)return look(-2.8,n+1.82,1,s,1.67,i,.047,.91)
 return look(side*(back?11.4:8.7),back?s-1.9:n+1.9,side*24.6,back?n:s,1.67,i,i===2?.005:.047,.87)
}

// A portal has one centre and width shared by the two rooms, the
// floor threshold, the room label and the walking/paint hit tests.
const wingAxis=19.4
function opening(room,tag){
 const {i,l,r,n,s,back,side}=room
 if(room.id===14&&tag==='R')return {at:s-13.79,width:2.86,top:3.09}
 if(!side)return tag==='F'?{at:r,width:4.5,top:heights[i]}:null
 if(tag===(back?'F':'B')){
   const axis=side*wingAxis,adjacent=rooms.find(a=>a.i===i&&a.side===side&&a.back!==back)
   return {at:back?r-axis:axis-l,width:2.8,top:heights[i],reveal:back,label:adjacent.id}
 }
 if(tag!==(side>0?'L':'R'))return null
 const cross=back?11.91:4.58
 return {at:side>0?cross-n:s-cross,width:back?3.36:2.88,top:heights[i],cross}
}

// Plan linework comes straight from the visible walls, without the
// clearance margin used for walking. +D is up, as seen on the way in.
const planLines=[[],[],[]]
export function galleryPlan(i,view){
 const here=location(view),[x,z,,yaw]=view
 const text=(u,d,label,size=2.65)=>'<text x="'+u+'" y="'+(-d)+'" font-size="'+size+'" text-anchor="middle" dominant-baseline="central" fill="currentColor">'+label+'</text>'
 const pad=(id,label,l,n,r,s,mark,active=false)=>'<g data-sa="'+id+'" role="button" tabindex="0" aria-label="Visit '+label+'" class="planRoom'+(active?' current':'')+'"><rect x="'+l+'" y="'+(-s)+'" width="'+(r-l)+'" height="'+(s-n)+'"/>'+mark+'</g>'
 let html='<svg class="roomPlan" viewBox="-32 -30.6 64 35" aria-label="'+floors[i]+' plan">'
 html+=pad('hall'+i,floors[i]+' landing',-hallBack,.44,hallBack,landing,'',here?.i===i&&!here.room&&here.label!=='Overlook')
 for(const a of rooms.filter(a=>a.i===i)){
   const {l,r,n,s,id}=a
   html+=pad(id,title(id),l,n,r,s,text((l+r)/2,(n+s)/2,id),here?.room===id)
 }
 if(i===2){
   html+=text(20,20.8,'AT-AT Cinema →',1.94)+text(-20,20.8,'← The Ark',1.94)
   html+=pad('overlook','Overlook',-5.85,landing,5.85,28.76,text(0,22.8,'Overlook',2.15)+text(0,19.9,'10 below',1.72),here?.label==='Overlook')
   html+='<path stroke="#bbb" stroke-dasharray=".6 .6" stroke-width=".22" d="M-5.85 -14.72V-28.76H5.85V-14.72"/>'
 }
 html+='<path pointer-events="none" stroke="#f8f5ed" stroke-width=".38" d="'+planLines[i].join('')+'"/>'
 for(const [j,[a]] of flights.entries())if(j===i||j+1===i){
   let path=''
   for(let k=0;k<=10;k++)path+='M'+(a-half)+' '+(-startD-(endD-startD)*k/10)+'h'+half*2
   html+='<path pointer-events="none" stroke="#c4c4c4" stroke-width=".19" d="'+path+'"/>'
 }
 if(!i)html+=text(0,-2.17,'↑ Entrance',1.85)
 if(here?.i===i)html+='<g transform="translate('+(centre-x)+' '+(front-z)+') rotate('+(180-yaw*180/Math.PI)+')" pointer-events="none"><path d="M0 -2.2L1.3 .95 0 .49 -1.3 .95Z" fill="#ffda3b" stroke="#161619" stroke-width=".3"/></g>'
 return html+'</svg>'
}


// Upgrade v10 once. The previous drawing was read with the entrance at
// the bottom of the page. Keep each work in its numbered room, on the
// corresponding inside/outside wall. Never mirror an image or a stroke.
export function upgradeGallery(data){
 const state=data.state
 if(state.scratchLayoutV)return
 state.scratchLayoutV=1
 if(!state.saatchiV)return
 function move(v){
   if(!Array.isArray(v)||v.length!==6||!v.every(Number.isFinite)||!inSaatchi(v[0],v[1])||v[5]>=13.7)return v
   const [x,z,pitch,yaw,zoom,y]=v,u=centre-x,d=z-front,a=Math.abs(u)
   const i=y<base[1]?0:y<base[2]||a<5.85&&d>11.17?1:2
   const pose=(q,t,turn=yaw,eye=y)=>[X(q),Z(t),pitch,turn,zoom,eye]
   if(d>11.17&&a<5.85)return pose(u,rear+Math.max(.34,(d-11.18)*(i?1:13.82/17.6)))
   // Transfer a walker at the same fraction of a flight.
   for(const [j,[q,start,end]] of flights.entries()){
     const t=(d-(j?8.2:1.8))/(j?-6.4:6.4)
     if(Math.abs(u-q)<half&&t>0&&t<1&&Math.abs(y-1.67-base[j]-(base[j+1]-base[j])*t)<.45)
       return pose(u,start+t*(end-start))
   }
   if(a<4.7&&d<11.18){
     if(d<.44)return v
     return pose(u,d<=8.2?d+.75:9+(d-8.2)*1.8)
   }
   if((d>=8.74&&d<=11.18&&a<9)||(a<7.7&&d>11.18))
     return pose(clamp(u,-8.5,8.5),11.91,yaw,base[i]+1.67)
   const back=d>=9.96,side=u>0?-1:1
   const room=rooms.find(r=>r.side===side&&r.i===i&&r.back===back)
   const q=clamp(side*(a+1.7),room.l+.35,room.r-.35)
   const t=clamp(back?d-2.2:d,room.n+.35,room.s-.35)
   return pose(q,t,-yaw)
 }
 data.pose=move(data.pose)
 for(const k of ['yardPoint','galleryPoint','parkPoint','mazePoint','showPoint','saatchiPoint']){
   if(data[k]?.view)data[k].view=move(data[k].view)
 }
 const remap=k=>k.replace(/^sa(1[1-4]|[124-9])([LR])$/,(_,n,s)=>'sa'+n+(s==='L'?'R':'L'))
 for(const key of ['surfaces','wear'])if(state[key])
   state[key]=Object.fromEntries(Object.entries(state[key]).map(([k,v])=>[remap(k),v]))
 for(const a of state.layers){
   if(a.view)a.view=move(a.view)
   a.key=remap(a.key)
   const match=/^sa(\d+)([FLRB])$/.exec(a.key)
   if(!match)continue
   const room=rooms.find(r=>r.id===+match[1]),tag=match[2]
   if(!room)continue
   const {l,r,n,s}=room,along=tag==='L'||tag==='R',len=along?s-n:r-l
   if(a.fill){if(a.pts?.[1])a.pts[1][0]=len;continue}
   const mid=a.pts?a.pts[Math.floor(a.pts.length/2)][0]:a.u
   let next=mid
   if(room.id===3&&along)next=mid*len/17.6
   // If a piece would be centred in a new opening, slide it clear as a unit.
   const door=opening(room,tag)
   if(door&&Math.abs(next-door.at)<door.width/2+.07){
     const pad=Math.min(a.pts?a.size:a.width/2,1.1)+.13
     next=clamp(door.at+(next<door.at?-1:1)*(door.width/2+pad),.24,len-.24)
   }
   if(next!==mid){
     if(a.pts)for(const p of a.pts)p[0]+=next-mid
     else a.u=next
   }
   const v=a.view
   if(!Array.isArray(v)||!inSaatchi(v[0],v[1]))continue
   const wallU=along?(tag==='L'?l:r):(tag==='B'?l+next:r-next)
   const wallD=along?(tag==='L'?n+next:s-next):(tag==='B'?s:n)
   const u=centre-v[0],d=v[1]-front
   if(location(v)?.room!==room.id||Math.hypot(u-wallU,d-wallD)<.75){
     // Restore from just inside this room when the old spot was removed.
     v[0]=X(clamp(wallU,l+2.4,r-2.4))
     v[1]=Z(clamp(wallD,n+2.4,s-2.4))
     v[5]=base[room.i]+1.67
   }
   const du=wallU-(centre-v[0]),dd=v[1]-Z(wallD)
   v[3]=Math.atan2(du,dd)
   const level=a.pts?a.pts[Math.floor(a.pts.length/2)][1]:a.v
   v[2]=Math.atan2(base[room.i]+level-v[5],Math.hypot(du,dd))
 }
}

// The same openings generate the cut-outs, paint coordinates and colliders.
const stopsByLevel=[[],[],[]]
export function saatchiWalk(p,x,z){
 let u=centre-x,d=z-front,y=p.y,old=centre-p.x,od=p.z-front
 if(Math.abs(u)>35||d< -3.4||d>30)return [x,z,y]
 const inside=inSaatchi(p.x,p.z)
 // Enter via the front portico from any normal or aerial camera.
 if(!inside&&Math.abs(u)<3.1&&d>=-3)y=1.67
 let i=inside?storey(old,od,y):0,walking=-1
 for(let j=0;j<2;j++){
   const [a,start,end]=flights[j],t=(od-start)/(end-start)
   if(Math.abs(old-a)<half&&t>0&&t<1&&Math.abs(y-1.67-base[j]-(base[j+1]-base[j])*t)<.45){
     walking=j;i=j;break
   }
 }
 if(walking>=0){
   const [a,start,end]=flights[walking]
   u=clamp(u,a-half+.24,a+half-.24)
   const t=clamp((d-start)/(end-start),0,1)
   y=1.67+base[i]+(base[i+1]-base[i])*t
 }else{
   for(let j=0;j<2;j++){
     const [a,start,end]=flights[j]
     if(i!==j&&i!==j+1)continue
     const lower=j===i,open=lower?start:end,closed=lower?end:start,dir=Math.sign(closed-open)
     if(Math.abs(u-a)>half+.26||(d-open)*dir<-.25||(d-closed)*dir>.26)continue
     if((od-closed)*dir>=0)d=closed+dir*.26
     else if(Math.abs(old-a)>half-.18)u=a+Math.sign(old-a)*(half+.26)
     else if((d-open)*dir>0){
       u=clamp(u,a-half+.24,a+half-.24)
       y=base[j]+1.67+(base[j+1]-base[j])*(d-start)/(end-start);walking=j
     }
   }
   if(walking<0&&inside)y=base[i]+1.67
   for(let pass=0;pass<2;pass++)for(const [l,n,r,s] of stopsByLevel[i]){
     if(u<=l||u>=r||d<=n||d>=s)continue
     const m=Math.min(u-l,r-u,d-n,s-d)
     if(m===u-l)u=l
     else if(m===r-u)u=r
     else if(m===d-n)d=n
     else d=s
   }
 }
 return [X(u),Z(d),y]
}
export function buildSaatchi(E){
 const {quad,box,names,targets}=E,W=[1,1,1],black=[.115,.12,.134],stone=[1.2,1.18,1.12],trim=[.91,.91,.88],iron=[.25,.25,.26]
 const rect=(u,y,d,w,h,b,c=trim,k=27,m=80)=>box(...P(u,y,d),w,h,b,m,c,k)
 const panel=(u,y,d,v,t,e,m,k=27,c=W,key='',uv=[0,0,1,1],plan=uv)=>quad(P(u,y,d),P(v,y,e),P(v,t,e),P(u,t,d),m,c,k,key,uv,plan)
 const flat=(l,n,r,s,y,m,k,c=W,uv=[0,0,1,1],plan=uv)=>quad(P(l,y,n),P(r,y,n),P(r,y,s),P(l,y,s),m,c,k,'',uv,plan)
 const bar=(a,b,r=.024,c=iron)=>E.tube(P(...a),P(...b),r,80,c,8,true)
 for(const list of [...planLines,...stopsByLevel])list.length=0
 function guard(i,l,n,r,s,p=.29){stopsByLevel[i].push([l-p,n-p,r+p,s+p])}
 // A and B run left to right as seen from the occupied side. Only one
 // side owns the reveal. The same cut controls render, collision and ink.
 function face(i,A,B,h,key='',door=null,name=''){
   const [a,b]=A,L=Math.hypot(B[0]-a,B[1]-b),du=(B[0]-a)/L,dd=(B[1]-b)/L,y=base[i]
   const point=(t,v=0)=>[a+du*t+dd*v,b+dd*t-du*v]
   let longest=0
   if(key)names[key]=name
   const piece=(l,r,bottom=0)=>{
     if(r-l<.001||bottom>=h-.001)return
     const [u,d]=point(l),[v,e]=point(r)
     panel(u,y+bottom,d,v,y+h,e,80,24,W,key,[0,bottom/h,(r-l)/4,1],[l,bottom,r,h])
     if(bottom)return
     planLines[i].push('M'+u+' '+(-d)+'L'+v+' '+(-e))
     guard(i,Math.min(u,v),Math.min(d,e),Math.max(u,v),Math.max(d,e))
     if(key&&r-l>longest){longest=r-l;targets[key]=[(l+r)*.5,Math.min(1.72,h/2)]}
     const [a,f]=point(l,.009),[c,g]=point(r,.009)
     panel(a,y+.014,f,c,y+.039,g,80,27,[.48,.47,.46])
   }
   if(!door){piece(0,L);return}
   const {at,width,top=h,label,reveal=false}=door,l=at-width/2,r=at+width/2
   piece(0,l);piece(l,r,top);piece(r,L)
   if(reveal){
     for(const t of [l,r]){
       const [u,d]=point(t),[v,e]=point(t,-wall)
       panel(u,y,d,v,y+top,e,80,27,[.83,.825,.81])
     }
     const [u,d]=point(l),[v,e]=point(r,-wall)
     flat(u,d,v,e,y+top,80,26)
   }
   if(label){
     // The tag sits entirely on solid plaster, including when seen obliquely.
     const start=L-r>=1.06?r+.29:l-1.04
     const [u,d]=point(start,.016),[v,e]=point(start+.75,.016)
     panel(u,y+1.19,d,v,y+1.94,e,86+label)
   }
 }
 // Landing plaster can take paste and paint independently of the room beyond.
 const hall=(i,A,B,tag,label,door)=>face(i,A,B,heights[i],'sa'+i+'Hall'+tag,door,
   'SCRATCH MY GALLERY · '+floors[i]+' · '+label)
 const cap=(l,n,r,s,y)=>flat(l,n,r,s,y,80,26,[.94,.937,.93])
 const wood=(l,n,r,s,y)=>flat(l,n,r,s,y+.014,79,25,W,[l/8,n/4.05,r/8,s/4.05],[l,n,r,s])
 for(const room of rooms){
   const {l,r,n,s,i,id,h,back,side}=room
   const y=base[i]
   const roomFace=(tag,A,B,door)=>face(i,A,B,id===10&&tag==='F'?4:h,'sa'+id+tag,door,'SCRATCH MY GALLERY · '+title(id)+' · '+({L:'Left',R:'Right',F:'Front',B:'Back'})[tag])
   if(side){
     // Front and rear galleries share just one partition, with a straight
     // floor-to-ceiling cut at the centre of the long wall in each wing.
     const axis=side*wingAxis,through=opening(room,back?'F':'B')
     const door=opening(room,side>0?'L':'R'),{cross}=door
     roomFace('F',[r,n],[l,n],back?through:id===12?{at:r+21.68,width:3.24,top:2.95,reveal:true}:null)
     if(id===12){
       wood(-23.3,0,-20.06,.44,y)
       for(const u of [-23.3,-20.06])panel(u,y,0,u,y+2.95,.21,80,27,trim)
       flat(-23.3,0,-20.06,.44,y+2.95,80,26)
     }
     roomFace('B',[l,s],[r,s],back?null:through)
     roomFace('L',[l,n],[l,s],side>0?door:null)
     roomFace('R',[r,s],[r,n],side<0?door:opening(room,'R'))
     if(id===14){
       wood(30.4,12.36,34.3,15.22,y)
       for(const d of [12.36,15.22])panel(30.4,y,d,34.3,y+3.09,d,80,27,trim)
       flat(30.4,12.36,34.3,15.22,y+3.09,80,26)
       panel(30.385,y+1.29,12.15,30.385,y+1.72,9.54,172)
     }
     const q=(side>0?l:r)-side*wall,end=back?landing:split+wall
     const from=side>0?end:n,to=side>0?n:end
     hall(i,[q,from],[q,to],id,'Outside '+title(id),{...door,at:Math.abs(cross-from),reveal:true,label:id})
     if(back)wood(axis-through.width/2,split,axis+through.width/2,n,y)
     const a=side>0?l:r
     flat(q,cross-door.width/2,a,cross+door.width/2,y+.014,101,25,W,
          [q/3.6,(cross-door.width/2)/3.6,a/3.6,(cross+door.width/2)/3.6],[q,cross-door.width/2,a,cross+door.width/2])
   }else{
     const entry=opening(room,'F')
     roomFace('F',[r,n],[l,n],entry)
     roomFace('B',[l,s],[r,s])
     roomFace('L',[l,n],[l,s]);roomFace('R',[r,s],[r,n])
     hall(i,[-hallBack,landing],[hallBack,landing],id,'Outside '+title(id),{...entry,at:hallBack,reveal:true,label:id})
   }
   wood(l,n,r,s,y)
   cap(l,n,r,s,y+h)
   // Recessed diffusers, wide perimeter of plaster and a thin reveal.
   const nx=side?4:2,nd=side?2:3
   for(let j=0;j<nx;j++)for(let k=0;k<nd;k++){
     const w=(r-l-2.6)/nx,b=(s-n-2.6)/nd,u=l+1.3+j*w,d=n+1.3+k*b
     flat(u,d,u+w-.08,d+b-.08,y+h-.032,80,27,[.77,.765,.75])
     flat(u+.045,d+.045,u+w-.125,d+b-.125,y+h-.042,80,27,[1.28,1.28,1.28])
   }
 }

 // The broad stone landing links both rear rooms and the extension. On
 // level two its centre opens onto the tall gallery below.
 for(let i=0;i<3;i++){
   const y=base[i],h=heights[i],cy=y+h
   const [L,,,R]=plans[i].map(id=>rooms.find(a=>a.id===id))
   const left=L.r+wall,right=R.l-wall
   hall(i,[right,.44],[left,.44],'Front','Front',i?null:{at:right,width:5.2,top:3.57,reveal:true})
   hall(i,[left,split+wall],[-hallBack,split+wall],'West','Left return')
   hall(i,[hallBack,split+wall],[right,split+wall],'East','Right return')
   if(i===2){
     const b=balcony
     // Each pier is a single surface. Never draw a box over the same wall.
     hall(i,[-hallBack,landing],[-b,landing],'ViewL','Overlook left')
     hall(i,[b,landing],[hallBack,landing],'ViewR','Overlook right')
     guard(i,-b,landing,b,rear)
     for(const a of [-1,1]){
       panel(a*b,y,landing,a*b,cy,rear,80,27,trim)
       panel(a*b,y,rear,a*5.85,cy,rear,80,24)
     }
     flat(-b,landing,b,rear,cy,80,26)
     panel(-5.85,y-.41,rear,5.85,y,rear,80,27,trim)
     panel(-b,base[1]+7.2,rear,b,cy,rear,80,27,trim)
     for(let j=-24;j<=24;j++)rect(j*b/25,y+.54,landing+.035,.019,1.08,.026,iron)
     rect(0,y+1.08,landing+.035,2*b,.063,.085,black)
     rect(0,y+.074,landing+.035,2*b,.056,.045,iron)
   }
   // Stone slabs and soffits stop at the exact edge of the stairwell.
   const stoneFloor=(l,n,r,s)=>flat(l,n,r,s,y+.014,101,25,W,[l/3.6,n/3.6,r/3.6,s/3.6],[l,n,r,s])
   const bands=(draw,cut)=>{
     draw(left,.44,right,startD)
     if(cut){
       const a=cut[0]
       draw(left,startD,a-half,endD);draw(a+half,startD,right,endD)
     }else draw(left,startD,right,endD)
     draw(left,endD,right,split+wall)
     draw(-hallBack,split+wall,hallBack,landing)
   }
   bands(stoneFloor,flights[i-1])
   bands((l,n,r,s)=>cap(l,n,r,s,cy),flights[i])
   const reach=i===2?balcony:2.25
   stoneFloor(-reach,landing,reach,rear)
   if(!i)stoneFloor(-2.6,-.04,2.6,.44)
   if(i){
     const [a,end]=flights[i-1],mid=(startD+endD)/2,len=endD-startD
     for(const dir of [-1,1]){
       const q=a+half*dir
       rect(q,y-.188,mid,.05,.418,len,trim)
       rect(q,y+.53,mid,.045,1.06,len,W)
       rect(q,y+1.07,mid,.07,.04,len,black)
     }
     rect(a,y+.53,end,half*2,1.06,.04,W)
     rect(a,y+1.07,end,half*2,.045,.07,black)
     for(const d of [startD,endD])rect(a,y-.19,d,half*2,.4,.035,trim)
     panel(1.12,y+.81,.47,-1.12,y+2.47,.47,86)
   }
   for(const a of [-.92,.92,-4.85,4.85])flat(a-.062,.94,a+.062,8.68,cy-.038,80,27,[1.28,1.28,1.27])
   for(const d of [10.3,13.52])flat(-8.44,d-.075,8.44,d+.075,cy-.038,80,27,[1.27,1.27,1.26])
 }
 for(let j=0;j<2;j++){
   const [u,n,s]=flights[j],dir=Math.sign(s-n),y=base[j],rise=base[j+1]-y,N=26
   for(let k=0;k<N;k++){
     const top=y+rise*(k+1)/N,d=n+(s-n)*(k+.5)/N
     rect(u,top-.145,d,half*2-.024,.29,6.4/N+.003,[1.14,1.14,1.14])
     rect(u,top+.006,d-dir*.092,half*2-.022,.014,.037,[.42,.415,.4])
   }
   for(const a of [u-half+.07,u+half-.07]){
     for(let k=0;k<=8;k++){
       const top=y+rise*k/8,d=n+(s-n)*k/8
       rect(a,top+.48,d,.038,1.06,.038,iron)
     }
     bar([a,y+1,n],[a,y+rise+1,s],.041,black)
     bar([a,y+.57,n],[a,y+rise+.57,s],.019,iron)
   }
   // Close the triangular space beneath each flight.
   for(const a of [u-half,u+half]){
     const c=[.9,.898,.89]
     quad(P(a,y,n),P(a,y,s),P(a,y+rise,s),P(a,y,n),80,c,27)
     quad(P(a,y,n),P(a,y+rise,s),P(a,y+rise+.09,s),P(a,y+.09,n),80,trim,27)
   }
   rect(u,y+rise*.5,s,half*2-.022,rise,.06,W)
   const side=dir>0?1:-1
   panel(u+.59*side,y+1.09,s+side*.035,u-.59*side,y+1.98,s+side*.035,86)
 }
 // External masonry, rusticated base and parapet.
 const outside=(a,b,c,d,l=0,h=13.72,key='')=>{
   const len=Math.hypot(c-a,d-b)
   panel(a,l,b,c,h,d,78,28,W,key,[0,l/2.88,len/4.32,h/2.88],[0,l,len,h])
   if(key){names[key]='SCRATCH MY GALLERY · '+({saEast:'East elevation',saWest:'West elevation',saRearL:'Rear east wing',saRearR:'Rear west wing',saGarden:'Garden wall',saPortL:'Entrance east',saPortR:'Entrance west'})[key];targets[key]=[len*.52,1.76]}
 }
 for(const a of [-1,1]){
   const left=a<0,sg=left?1:-1
   const [l,r]=left?[-34.3,-2.6]:[2.6,34.3]
   if(left){
     for(const [u,v,b,t] of [[l,-23.3,0,13.72],[-23.3,-20.06,0,9.1],[-23.3,-20.06,12.05,13.72],[-20.06,r,0,13.72]])
       panel(u,b,0,v,t,0,78,28,W,'saPortL',[(u-l)/4.32,b/2.88,(v-l)/4.32,t/2.88],[u-l,b,v-l,t])
     names.saPortL='SCRATCH MY GALLERY · Entrance east';targets.saPortL=[16.48,1.76]
   }else outside(l,0,r,0,0,13.72,'saPortR')
   if(left)outside(-34.3,19.94,-34.3,0,0,13.72,'saEast')
   else{
     for(const [d,e,b,t] of [[0,12.36,0,13.72],[12.36,15.22,0,9.1],[12.36,15.22,12.19,13.72],[15.22,19.94,0,13.72]])
       panel(34.3,b,d,34.3,t,e,78,28,W,'saWest',[d/4.32,b/2.88,e/4.32,t/2.88],[d,b,e,t])
     names.saWest='SCRATCH MY GALLERY · West elevation';targets.saWest=[10.36,1.76]
   }
   outside(left?-6.36:34.3,19.94,left?-34.3:6.36,19.94,0,13.72,left?'saRearL':'saRearR')
   outside(a*6.36,left?29.26:19.94,a*6.36,left?19.94:29.26)
   guard(0,l,0,r,.44);guard(0,34*a,0,34*a,19.94,.59)
   guard(0,left?-34.3:6.36,19.48,left?-6.36:34.3,19.94)
   guard(0,6.1*a,19.48,6.1*a,29.26,.55)
   for(const [y,b,depth] of [[.19,.38,.21],[4.53,.23,.21],[12.94,.16,.23],[13.21,.28,.4],[13.74,.15,.46]]){
     const co=y<1?[.94,.91,.84]:stone
     rect((l+r)/2,y,-.036,r-l,b,depth,co,28)
     rect(a*34.31,y,9.97,depth,b,19.99,co,28)
     rect(a*20.33,y,19.98,27.94,b,depth,co,28)
     rect(a*6.36,y,24.6,depth,b,9.35,co,28)
   }
   // Crisp projecting stone sills with deep, dark, divided sashes.
   for(let j=0;j<8;j++){
     const u=a*(7.72+3.49*j)
     for(const [y,b] of [[.81,2.74],[5.21,2.94],[9.55,2.36]]){
       if(left&&j===4&&y>9)continue
       panel(u-.91,y,-.058,u+.91,y+b,-.058,y<1?82:81,28,[1.06,1.03,1])
       rect(u,y-.07,-.12,2,.147,.31,stone,28)
       if(y>1)rect(u,y+b+.048,-.045,1.99,.1,.17,trim,28)
     }
   }
   for(let j=0;j<5;j++){
     const d=2.39+j*3.8
     for(const [y,b] of [[5.22,2.92],[9.57,2.34]])if(left||j!==3||y<9)panel(34.32*a,y,d+.88*sg,34.32*a,y+b,d-.88*sg,81,28)
   }
   for(let j=0;j<7;j++){
     const u=(8.64+3.8*j)*a
     for(const [y,b] of [[5.22,2.92],[9.57,2.34]])panel(u+.88,y,19.972,u-.88,y+b,19.972,81,28)
   }
   rect(a*2.63,1.8,.2,.12,3.6,.59,black,28)
   panel(2.424*a,0,-.11,2.424*a,3.12,.424,80,27,iron)
   rect(a*2.404,1.23,.17,.056,.88,.061,stone,28)
   rect(a*3.6,1.76,-.183,1.78,3.52,.27,black,28)
   panel(3.61*a-.756,.28,-.34,3.61*a+.756,3.37,-.34,81,28,[.64,.63,.6])
   for(let j=0;j<3;j++){
     if(j===0&&a<0)continue
     const u=j*1.99*a
     for(const y of [5.27,9.51])panel(u-.78,y,-.06,u+.78,y+2.66,-.06,81,28)
   }
 }
 outside(2.6,0,-2.6,0,3.57)
 outside(6.36,29.26,-6.36,29.26,0,13.72,'saGarden')
 guard(0,-6.36,28.78,6.36,29.26)
 rect(0,13.54,9.97,68.58,.22,19.92,[.29,.29,.27],28)
 rect(0,13.54,24.59,12.71,.22,9.4,[.29,.29,.27],28)
 rect(0,13.75,29.26,12.81,.15,.39,stone,28)
 // Zinc roof with low glazed roof lanterns over the upper galleries.
 const zinc=[.31,.328,.343]
 for(const a of [-1,1]){
   const u=17.4*a
   flat(u-16.65,.21,u+16.65,19.7,13.662,80,28,zinc)
   for(let t=-16;t<=16;t++)rect(u+t,13.687,9.97,.039,.042,19.43,iron,28)
   for(const d of [5.15,14.8]){
     rect(u,13.88,d,20.3,.42,4.1,zinc,28)
     for(let j=0;j<10;j++){
       const l=u-9.92+j*1.994
       flat(l,d-1.88,l+1.91,d+1.88,14.104,80,28,[.585,.653,.674])
     }
     rect(u,14.11,d,20,.046,.068,iron,28)
   }
 }
 // Portico. Six tapered shafts, moulded bases, capitals and tympanum.
 const limestone=[1.04,1.015,.96]
 rect(0,.023,-1.83,13.6,.046,3.73,[.83,.8,.74],28)
 rect(0,3.755,-.2,5.38,.39,.67,black,28)
 rect(0,3.89,-1.22,5.48,.18,2.46,[.38,.38,.36],28)
 flat(-2.38,-2.18,2.38,-2.08,3.78,80,27,[1.23,1.2,1.12])
 panel(-2.55,3.12,-.24,2.55,3.58,-.24,83,27)
 for(const a of [-5.75,-3.75,-1.75,1.75,3.75,5.75]){
   const d=-2.6
   rect(a,.34,d,1.1,.62,1.1,stone,28)
   guard(0,a-.515,d-.515,a+.515,d+.515)
   const rings=[[.64,.54],[.8,.54],[.85,.45],[1,.445],[1.08,.399],[11.62,.322],[11.7,.373],[11.83,.375],[12.08,.5],[12.19,.5]]
   for(let k=0;k+1<rings.length;k++){
     const [y,r]=rings[k],[h,w]=rings[k+1]
     const Q=(i,y,r)=>P(a+r*Math.cos(i*Math.PI/10),y,d+r*Math.sin(i*Math.PI/10))
     for(let t=0;t<20;t++){
       const c=.95+.13*Math.sin((t+.5)*Math.PI/10)+(k===4?.035*(t%2):-.05)
       quad(Q(t,y,r),Q(t+1,y,r),Q(t+1,h,w),Q(t,h,w),80,limestone.map(v=>v*c),28,'',[0,0,1,1])
     }
   }
   rect(a,12.27,d,1.12,.19,1.12,stone,28)
 }
 for(const s of [-1,1]){
   rect(7.65*s,11.95,-.53,2.55,.095,.095,iron,28)
   rect(7.65*s,3.06,-.53,2.55,.075,.09,iron,28)
   panel(7.65*s-1.19,3.075,-.543,7.65*s+1.19,11.9,-.543,84,28)
   rect(7.65*s,7.5,-.51,2.39,8.88,.035,stone,28)
 }
 rect(0,12.76,-1.58,12.94,.86,3.24,stone,28)
 rect(0,13.31,-1.62,13.36,.26,3.45,stone,28)
 rect(0,12.39,-1.61,13.12,.17,3.33,stone,28)
 for(let j=-25;j<=25;j++)rect(j*.25,13.12,-3.254,.136,.145,.147,stone,28)
 for(let s of [-1,1]){
   const q=6.71*s
   quad(P(q,13.4,-3.3),P(0,13.4,-3.3),P(0,15.79,-3.3),P(q,13.4,-3.3),85,W,28,'',[s<0?0:1,0,.5,1])
   quad(P(q,13.4,-3.3),P(0,15.79,-3.3),P(0,15.79,.36),P(q,13.4,.36),80,[.58,.57,.55],28,'',[0,0,1,1])
   quad(P(q,13.4,.36),P(0,13.4,.36),P(0,15.79,.36),P(q,13.4,.36),80,stone,28)
   for(const [h,r] of [[13.36,.135],[13.64,.073]])bar([q,h,-3.39],[0,h+2.39,-3.39],r,stone)
 }
 panel(-4.95,12.44,-3.207,4.95,13.061,-3.207,83,28)
}


// Baked details stay legible on tablet and in the software renderer.
export function saatchiMaterials(canvas){
 let seed=32839
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const out=[]
 function tile(w,h,bg,draw,grain=0){
   const c=canvas(w,h),g=c.getContext('2d')
   g.fillStyle=bg;g.fillRect(0,0,w,h)
   draw?.(g,w,h)
   if(grain){
     const t=g.getImageData(0,0,w,h)
     for(let i=0;i<t.data.length;i+=4){
       const a=((random()+random())-1)*grain
       for(let j=0;j<3;j++)t.data[i+j]+=a
     }
     g.putImageData(t,0,0)
   }
   out.push(c)
 }
 function type(g,label,x,y,w,px,col='#202023',weight=600){
   g.save();g.fillStyle=col;g.font=weight+' '+px+'px Arial, sans-serif'
   g.textAlign='center';g.textBaseline='middle';g.translate(x,y)
   g.scale(w/g.measureText(label).width,1);g.fillText(label,0,0);g.restore()
 }
 tile(1152,768,'#baa389',g=>{
   for(let j=0;j<36;j++)for(let i=-1;i<18;i++){
     const x=(i+.5*(j%2))*64,y=j*768/36,v=110+random()*48
     g.fillStyle='#605348';g.fillRect(x,y,63,21)
     g.fillStyle='rgb('+(v+20)+','+v+','+(v-24)+')';g.fillRect(x+.6,y+1.9,62,19.5)
     for(let t=0;t<30;t++){
       g.fillStyle=random()<.5?'#3b251620':'#ffe4991f'
       g.fillRect(x+random()*54+2,y+2+random()*16,random()*10,random()*3)
     }
   }
 },24)
 const timberSeed=seed
 tile(1024,768,'#b49672',g=>{
   for(let j=0;j<9;j++){
     let x=random()*-540
     while(x<1024){
       const w=460+random()*380,y=j*768/9,t=random()*15-7
       g.fillStyle='rgb('+(218+t)+','+(191+t)+','+(158+t)+')';g.fillRect(x,y,w-.57,768/9-.63)
       for(let a=0;a<130;a++){
         g.lineWidth=random()*1.3+.25;g.strokeStyle=a%2?'#88541e13':'#fff2cc3d'
         const y0=y+random()*83
         g.beginPath();g.moveTo(x,y0);g.quadraticCurveTo(x+w*.45,y0+random()*8-4,x+w,y0+random()*3-1);g.stroke()
       }
       x+=w
     }
   }
 },9)
 seed=timberSeed
 tile(128,128,'#f6f5f2',null,4)
 for(let arch of [false,true])tile(256,416,'#433c34',g=>{
   g.fillStyle=arch?'#8b755a':'#ded4bf';g.fillRect(3,5,250,411)
   if(arch){
     g.strokeStyle='#c1af92';g.lineWidth=15;g.beginPath();g.arc(128,123,112,Math.PI,2*Math.PI);g.stroke()
     g.lineTo(240,416);g.lineTo(16,416);g.clip()
   }
   g.fillStyle='#222426';g.fillRect(13,arch?0:19,230,390+(arch?25:0))
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
     const x=25+i*53,y=29+j*61.5+(j>=3?4:0)
     const grad=g.createLinearGradient(x,y,x+42,y+55),q=(5-j)*7+random()*12
     grad.addColorStop(0,'rgb('+(26+q)+','+(35+q)+','+(44+q)+')');grad.addColorStop(1,'rgb('+(17+q)+','+(21+q)+','+(26+q)+')')
     g.fillStyle=grad;g.fillRect(x,y,48,57);g.fillStyle='#e9e4d580';g.fillRect(x,y+56,48,2);g.fillRect(x,y,1,57)
   }
   g.fillStyle='#d2c8b3';g.fillRect(15,213,226,5);g.fillRect(15,401,226,8)
 },6)
 tile(1792,144,'#16171a',(g,w,h)=>type(g,'S C R A T C H   M Y   G A L L E R Y',w/2,h*.52,w*.865,h*.72,'#fffdf8'))
 tile(448,1536,'#f7f4eb',g=>{
   g.save();g.translate(228,768);g.rotate(-Math.PI/2)
   type(g,'SCRATCH MY GALLERY',0,8,1404,169,'#14151a',700);g.restore()
   const shade=g.createLinearGradient(0,0,448,0)
   for(let i=0;i<=12;i++)shade.addColorStop(i/12,i%2?'#00000013':'#ffffff0a')
   g.fillStyle=shade;g.fillRect(0,0,448,1536)
 },5)
 tile(1280,256,'#d4cbb8',g=>{
   // Shallow cast relief with a central garland, scrolls and a shield.
   for(let [dx,dy,c] of [[-2,7,'#736656'],[2,-2,'#faf3e2'],[0,0,'#b7ad9c']]){
     g.save();g.translate(640+dx,dy);g.fillStyle=c;g.strokeStyle=c;g.lineWidth=9
     for(const side of [-1,1]){
       g.save();g.scale(side,1)
       for(let j=0;j<32;j++){
         const x=60+j*13,y=188+20*Math.sin(x*.033)+x*.076
         g.beginPath();g.ellipse(x,y,38-j*.79,11-j*.22,(j%2?1:-1)*.6,0,Math.PI*2);g.fill()
       }
       g.beginPath();g.arc(113,143,39,0,Math.PI*2);g.stroke()
       g.restore()
     }
     g.beginPath();g.moveTo(-69,94);g.lineTo(69,94);g.quadraticCurveTo(72,202,0,225);g.quadraticCurveTo(-72,202,-69,94);g.fill()
     g.fillRect(-53,72,106,14);g.restore()
   }
 },9)
 tile(640,480,'#202021',g=>{
   type(g,'SCRATCH MY GALLERY',320,74,504,52,'white')
   for(const [i,v] of ['02    Galleries 11 – 14','01    Galleries 6 – 10','G     Galleries 1 – 5'].entries()){
     g.fillStyle='#ffffff70';g.fillRect(66,144+101*i,508,2)
     g.font='36px Arial';g.fillStyle='white';g.fillText(v,68,200+i*101,504)
   }
 })
 for(let i=1;i<=14;i++)tile(256,256,'#f6f5f2',g=>{
   type(g,'GALLERY',128,43,154,29)
   type(g,String(i),128,155,i>=10?190:106,178,'#18191c',500)
 })
 tile(512,512,'#a8a6a0',g=>{
   for(let row=0;row<6;row++)for(let col=0;col<3;col++){
      const v=189+random()*9
      g.fillStyle='rgb('+(v+3)+','+(v+1)+','+(v-5)+')'
      g.fillRect(col*512/3,row*512/6,512/3-1.1,512/6-.96)
   }
 },13)
 return out
}
