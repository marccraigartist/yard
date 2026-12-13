import {pi,tau,sin,cos,both,black,steel,chrome,colour} from './bodywork.js'
import {toYard} from './showground.js'
// Freestanding exhibition model. Its four feet, not an enclosing rectangle,
// are the obstacles. The shadow and all of the paint share the actual mesh.
export function walker(E,{q,tube,path,box,disc,label,ground,orb,side,key,e,detail}){
 const dark=0x46484a,light=0xc4c6c5,mid=0x9fa1a2,shadow=0x636669
 function hull(rings){
   function section([x,y,w,h]){
     const half=h*.5
     return [[-.81,-1],[.81,-1],[1,-.65],[.97,.52],[.72,1],[-.72,1],[-.97,.52],[-1,-.65]].map(([a,b])=>[x,y+b*half,w*a])
   }
   const rows=rings.map(section)
   for(let j=1;j<rows.length;j++)for(let i=0;i<8;i++){
     if(rows.length>5&&i===6)continue
     const a=rows[j-1],b=rows[j],n=(i+1)%8
     const k=i===0?'D':i===4?'H':i<4?'R':'L'
     const col=[dark,mid,light,0xb6b9bc,mid,0xb6b9bc,light,mid][i]
     q(a[i],b[i],b[n],a[n],col,k,21,'armour')
   }
   // Keep the original cheek facets around the openings at each end.
   for(const [row,k] of [[rows[0],'B'],[rows.at(-1),'F']]){
     const u=row[0][0],bottom=u<0?16.4:u<8?16.486:16.85,top=u<8?19.36:19.32
     const rim=[[-1.13,bottom],[1.13,bottom],[1.13,bottom+.31],[1.13,top-.28],[1.13,top],[-1.13,top],[-1.13,top-.28],[-1.13,bottom+.31]].map(([v,y])=>[u,y,v])
     if(u===9.65)continue
     for(let i=0;i<8;i++){
       const j=(i+1)%8
       q(row[i],row[j],rim[j],rim[i],mid,k,21,'armour')
     }
   }
 }
 // Sloped cheek plates, inset central casting and raised roof panels.
 hull([[-8,18.23,2.82,5.1],[-7.15,18.64,3.7,6.85],[-3.22,18.76,3.88,7.28],[-2.92,18.61,3.48,6.94],[2.84,18.61,3.48,6.94],[3.16,18.76,3.88,7.28],[7.15,18.64,3.7,6.85],[7.83,18.37,2.97,5.48]])
 for(const x of [-5.01,4.98])box(x,22.33,0,3.13,.34,4.2,mid,'H',21,'armour')
 box(0,15.20,0,12.7,1.32,5.05,shadow,'*',21,'armour')
 box(0,14.35,0,6.8,.63,3.4,dark,'*',21)
 for(const s of both){
   if(s<0)continue
   const k=side(s)
   for(const x of [-5.13,0,5.13]){
     const center=x===0,w=center?2.84:2.07,z=center?3.49:3.824
     // Raised inspection doors, seams and recessed louvres.
     const pt=(a,b,f=.031)=>[x+a,b,s*(z+f-(b-16.38)*.023)]
     for(const [j,b,t] of [[0,16.52,18.28],[1,18.4,20.31]]){
        q(pt(-w+.15,b),pt(w-.15,b),pt(w-.15,t),pt(-w+.15,t),center?0xb3b7ba:light,k,21,'armour')
        path([pt(-w+.15,b,.072),pt(w-.15,b,.072),pt(w-.15,t,.072),pt(-w+.15,t,.072),pt(-w+.15,b,.072)],.032,dark,20,4,k)
        for(let u of both)for(let y of [b+.21,t-.21])tube(pt(u*(w-.36),y,.055),pt(u*(w-.36),y,.105),.055,shadow,7,21,true,.055,k)
     }
     for(let j=0;j<4;j++)box(...pt(center?-1.49:.28,19.9-j*.122,.075),center?1.86:1.35,.063,.031,dark,k,21)
     if(center){
       for(let t of both)box(2.69*t,18.3,s*3.619,.19,4.2,.21,0x74787a,k,21,'armour')
       box(0,16.92,s*3.577,3.24,.12,.12,shadow,k,21)
     }
     for(let u of [-1,0,1])box(x+u*1.11,16.28,s*(z+.108),.38,.18,.16,steel,k,21)
   }
   for(let i=0;i<9;i++)box(-2.41+i*.6,15.04,s*2.54,.27,.59,.21,0x373c3f,k,21)
   for(const x of [-3.14,3.14])tube([x,16.32,s*3.92],[x,20.66,s*3.8],.103,0x858787,8,21,true,.103,k)
 }
 // Recessed belly castings and cab sill.
 for(let t of both){
   tube([t*4.43,13.84,-2.55],[t*4.43,13.84,2.55],1.47,dark,24,21)
   for(let z of [-1.46,-1.27,0,1.27,1.46])tube([t*4.43,13.84,z-.064],[t*4.43,13.84,z+.064],1.58,0x777978,22,21,false)
   for(let i=0;i<8;i++)box(-2.3+i*.67,14.15,t*1.84,.52,.32,.27,steel,'D',21)
 }
 // Ribbed flexible collar and faceted viewing cabin.
 tube([7.83,18.16,0],[10.05,18.16,0],1.82,dark,24,20,false)
 for(let i=0;i<10;i++)tube([7.85+i*.2,18.16,0],[7.96+i*.2,18.16,0],1.884,i%3?0x686869:mid,24,21,false)
 hull([[9.65,18.18,1.86,3.35],[10.47,18.19,2.41,3.45],[12.85,18.16,2.29,3.23],[14.05,18.13,1.82,3.16]])
 box(14.09,19.46,0,.124,.258,3.1,black,'F',20)
 box(14.163,19.46,0,.026,.083,2.78,0x722523,'F',22)
 for(let i=-2;i<=2;i++)box(12.1,19.835,i*.478,1.32,.126,.361,steel,'H',21)
 for(const s of both){
   const k=side(s)
   box(11.73,17.58,s*2.237,2.9,.97,.55,mid,k,21,'armour')
   for(const [r,z,c] of [[.955,2.31,dark],[.85,2.44,light],[.70,2.51,mid],[.58,2.59,0xbdc1c2]]){
     tube([11.63,18.24,s*(z-.24)],[11.63,18.24,s*z],r,c,24,21,true,r*.96,k)
   }
   path([[13.93,18.53,s*1.83],[12.85,18.72,s*2.27],[12.16,18.72,s*2.39]],.103,shadow,21,6,k)
   for(let j=0;j<7;j++)box(10.448+j*.193,17.08,s*2.449,.127,.19,.097,dark,k,21)
   for(let j=0;j<5;j++)box(12.88+j*.148,17.33,s*(2.535-j*.12),.064,.46,.066,shadow,k,21)
 }
 // The articulated legs have four separate paint maps, including both sides
 // of each broad knee plate. Each flared foot has a continuous curved rim.
 for(const t of both)for(const s of both){
   let x=t*5.06,z=s*3.04
   const tag=(t===1?'Front':'Back')+(s===1?'R':'L'),leg=tag+'Leg'
   const ankle=[x,2.72,z],knee=[x-.55*t,7.49,z-.18*s],hip=[x-.63*t,13.84,z-.81*s]
   const panel=(A,B,rx,rz,tx,tz,c)=>{
     const ring=([x,y,z],w,d)=>[[-.74,-1],[.74,-1],[1,-.71],[1,.71],[.74,1],[-.74,1],[-1,.71],[-1,-.71]].map(([a,b])=>[x+w*a,y,z+d*b])
     const a=ring(A,rx,rz),b=ring(B,tx,tz)
     for(let i=0;i<8;i++){
       const j=(i+1)%8,n=i===2?'F':i===6?'B':i>=3&&i<6?'R':'L'
       const pts=[a[i],a[j],b[j],b[i]]
       const coords=pts.map(([u,v,w])=>[n==='F'?z-w:n==='B'?w-z:n==='R'?u-x:x-u,v])
       q(...pts,i%2?colour(c,.84):c,leg+n,21,'armour',coords)
       E.names[key+leg+n]=e.name+' · '+(t>0?'front':'rear')+' '+(s>0?'right':'left')+' leg '+n
     }
   }
   const offset=([x,y,z],dy)=>[x,y+dy,z]
   panel(ankle,knee,.75,.64,.53,.48,light)
   panel(offset(ankle,-.78),offset(ankle,.89),1.02,.78,.7,.65,mid)
   panel(knee,hip,.51,.5,.93,.74,mid)
   panel(offset(knee,-1.12),offset(knee,1.01),.728,.61,.81,.59,light)
   panel(offset(hip,-3.24),hip,.81,.68,1.56,.94,light)
   // Joint covers use the same local coordinates as the surrounding leg.
   for(const [p,r,d] of [[hip,1.66,1.08],[knee,.86,.706],[ankle,.93,.78]]){
     const [u,y,v]=p
     tube([u,y,v-d],[u,y,v+d],r,dark,24,21,false)
     for(const b of both){
       const k=leg+side(b)
       for(let [rx,z0,z1,c] of [[r,d,d+.125,shadow],[r*.93,d+.12,d+.28,light],[r*.78,d+.28,d+.34,0x8f9293],[r*.74,d+.34,d+.42,0xb4b7b7],[r*.34,d+.42,d+.49,0xa4a9aa]]){
         const Z=v+b*z1
         tube([u,y,v+b*z0],[u,y,Z],rx,c,20,21,false,rx*.96)
         for(let j=0;j<20;j++){
            const pt=i=>[u+rx*.96*cos(i*tau/20),y+rx*.96*sin(i*tau/20),Z]
            const pts=[[u,y,Z],pt(j),pt(j+1),pt(j+1)]
            q(...pts,c,k,21,'enamel',pts.map(([a,h])=>[(a-x)*b,h]))
         }
       }
     }
   }
   for(let sign of both){
     const face=leg+side(sign)
     // Small fasteners around the flanges. These pick up leg paint too.
     for(const [[cx,cy,cz],r,d] of [[hip,1.66,1.08],[knee,.86,.706],[ankle,.93,.78]]){
       const bolt=(tx,ty,w,h,Z,c)=>{
          const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[tx+w*i,ty+h*j,cz+sign*(d+Z)])
          q(...pts,c,face,21,'enamel',pts.map(([a,h])=>[(a-x)*sign,h]))
       }
       for(let j=0;j<12;j++){
          const a=tau*j/12,tx=cx+.824*r*cos(a),ty=cy+.824*r*sin(a)
          bolt(tx,ty,.029*r,.032*r,.285,dark);bolt(tx,ty+.009*r,.017*r,.017*r,.289,mid)
       }
       for(let b of both){
          bolt(cx+.448*r*b,cy-.13*r,.057*r,.087*r,.432,shadow)
          bolt(cx-.072*r,cy+.164*r*b,.18*r,.014*r,.497,shadow)
       }
       bolt(cx,cy,.252*r,.124*r,.495,0x979a9b)
     }
   }
   for(let b of both){
     const P=([x,y,z],f,d)=>[x+f,y,z+b*d]
     for(const [A,B,w,d] of [[ankle,knee,.43,.65],[knee,hip,.32,.54]]){
       tube(P(A,-w,d),P(B,-w,d),.115,dark,8,21)
       tube(P(A,w,d),P(B,w,d),.1,steel,8,19)
     }
   }
   tube([hip[0],hip[1],0],hip,1.36,shadow,20,21)
   const rings=[[.02,2.01],[.16,2.08],[.29,1.92],[.42,1.62],[1.24,1.56],[1.51,1.28],[1.58,1.06],[1.88,.8]]
   const N=28,F=tag+'Foot'
   for(let i=0;i<N;i++){
     const foot=(j,k)=>[x+rings[j][1]*sin(tau*k/N),rings[j][0],z+rings[j][1]*cos(tau*k/N)]
     for(let j=1;j<rings.length;j++){
       const uv=(j,k)=>[10*k/N,rings[j][0]]
       q(foot(j-1,i),foot(j-1,i+1),foot(j,i+1),foot(j,i),[0,dark,shadow,mid,light,mid,dark,steel][j],F,21,'armour',[uv(j-1,i),uv(j-1,i+1),uv(j,i+1),uv(j,i)])
     }
     const pos=a=>toYard(e,x+2.035*sin(a),z+2.035*cos(a))
     E.block(pos(tau*i/N),pos(tau*(i+1)/N))
   }
   E.loop[key+F]=10;E.names[key+F]=e.name+' · '+(t>0?'front':'rear')+' '+(s>0?'right':'left')+' foot'
   E.targets[key+F]=[5,.82]
   for(let j=0;j<14;j++){
     const a=(j+.5)*tau/14
     const lug=(off,h,r)=>[x+r*sin(a+off),h,z+r*cos(a+off)]
     for(const [w,r,col,y] of [[.064,1.639,shadow,.42],[.04,1.657,steel,.54]]){
       const pts=[lug(-w,y,r),lug(w,y,r),lug(w,1.16,r-.046),lug(-w,1.16,r-.046)]
       const u=10*(j+.5)/14,d=10*w/tau
       q(...pts,col,F,21,'enamel',[[u-d,y],[u+d,y],[u+d,1.16],[u-d,1.16]])
     }
   }
   for(let b of both){
     box(x+b*1.83,.27,z,.78,.28,.84,shadow,'',21,'armour')
     for(let f of both)tube([x+b*1.23,1.22,z+.53*f],[x+b*.54,3.73,z+.53*f],.147,mid,8,21)
   }
 }
}
