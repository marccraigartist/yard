// Portable fallback for devices without a WebGL2 context. Camera-space clipping,
// perspective-correct texture coordinates, depth buffers and deferred lighting.

const sat=t=>t<0?0:t>1?1:t
function smooth(a,b,x){let f=sat((x-a)/(b-a));return f*f*(3-2*f)}
const band=(x,a,b,f)=>smooth(a-f,a+f,x)*(1-smooth(b-f,b+f,x))
const gap=(v,s)=>Math.abs(v-s*Math.round(v/s))
function glow(x,y){return 1/(1+x*x+y*y)}
// Interpolate light visibility, rather than depth, along steep transitions.
function rampLight(sun,x,y,z){
 const sx=(120+x-.79*y)*2048/240-.5,sz=(120+z-.62*y)*2048/240-.5
 const i=floor(sx)+floor(sz)*2048,u=sx-floor(sx),v=sz-floor(sz)
 const low=y*8+1.22,high=low+2.55
 const a=smooth(low,high,sun[i]),b=smooth(low,high,sun[i+1])
 const c=smooth(low,high,sun[i+2048]),d=smooth(low,high,sun[i+2049])
 return 1-((1-v)*(a+u*(b-a))+v*(c+u*(d-c)))
}
function reflect(x){x=Math.abs(x)%2;return x>1?2-x:x}
const max=Math.max,min=Math.min,floor=Math.floor,abs=Math.abs
export class Software{
 constructor(c){this.c=c;this.ctx=c.getContext('2d',{alpha:false});this.cache=new WeakMap()}
 invalidate(c){this.cache.delete(c)}
 pixels(img,mips){
   if(this.cache.has(img))return this.cache.get(img)
   let result=[],c=document.createElement('canvas'),w=img.width,h=img.height
   do{
     c.width=w;c.height=h;let ctx=c.getContext('2d',{willReadFrequently:true})
     ctx.drawImage(img,0,0,w,h)
     let data=ctx.getImageData(0,0,w,h).data
     result.push({data,w,h})
     w=w>>1;h=h>>1
   }while(mips&&w>40&&h>40)
   this.cache.set(img,result);return result
 }
 render(cam,meshes,W,H,mode,fast){
   if(W!==this.c.width||H!==this.c.height){
     this.c.width=W;this.c.height=H;this.out=this.ctx.createImageData(W,H)
     this.depth=new Float32Array(W*H);this.face=new Int32Array(W*H)
     this.us=new Float32Array(W*H);this.vs=new Float32Array(W*H)
     this.ps=new Float32Array(W*H);this.ts=new Float32Array(W*H)
   }
   const depth=this.depth,face=this.face,us=this.us,vs=this.vs,ps=this.ps,ts=this.ts,buf=this.out.data
   depth.fill(0);face.fill(-1)
   const panes=[]
   let faces=[],mat=cam.matrixWorldInverse.elements,F=cam.projectionMatrix.elements[5]*H*.5
   let near=.052
   for(let m of meshes){
     if(m.userData.mat===62&&!m.userData.k.endsWith('_gangway')&&!m.userData.k.endsWith('_mind')&&!m.userData.k.endsWith('_city')&&!m.userData.k.endsWith('_sky')&&!m.userData.k.endsWith('_ark')&&!m.userData.k.endsWith('_paradise')&&!m.userData.k.endsWith('_crossing')&&!m.userData.k.endsWith('_seven')&&!m.userData.key.startsWith('sf'))continue
     const A=m.geometry.attributes,P=A.position.array,UV=A.uv.array,PL=A.plan.array,normal=A.normal.array,tints=A.tint.array,kinds=A.kind.array
     const un=m.material.uniforms,texture=this.pixels(un.tile.value.image,true)
     for(let o=0;o<P.length;o+=12){
       if((P[o]>160)!==(cam.position.x>160))continue
       // The ribbons have smooth analytic normals. In the still frame,
       // carry them through clipping in the unused UV and plan channels.
       const lens=!fast&&(kinds[o/3]===44||kinds[o/3]===48)
       let v=[],back=0,rr=0,ll=0,uu=0,bb=0
       for(let j=o;j<o+12;j+=3){
         let x=P[j],y=P[j+1]+m.position.y,z=P[j+2],u=j/3*2
         let a=(x*mat[0]+y*mat[4]+z*mat[8]+mat[12])*F
         let b=-(x*mat[1]+y*mat[5]+z*mat[9]+mat[13])*F
         let c=-(x*mat[2]+y*mat[6]+z*mat[10]+mat[14])
         if(c<near)back++
         if(a< -c*W*.5)ll++
         if(a> c*W*.5)rr++
         if(b< -c*H*.5)uu++
         if(b> c*H*.5)bb++
         v.push(lens?[a,b,c,normal[j],normal[j+1],normal[j+2],0]:[a,b,c,UV[u],UV[u+1],PL[u],PL[u+1]])
       }
       if(back===4||rr===4||ll===4||uu===4||bb===4)continue
       if(back){
         let clipped=[]
         for(let j=0;j<4;j++){
           let a=v[j],b=v[(j+1)%4]
           if(a[2]>=near)clipped.push(a)
           if((a[2]<near)!==(b[2]<near)){
             let t=(near-a[2])/(b[2]-a[2])
             clipped.push(a.map((f,i)=>f+(b[i]-f)*t))
           }
         }
         v=clipped
       }
       let ymin=H,ymax=0,xmin=W,xmax=0
       for(let p of v){
         let iz=1/p[2];p[0]=W*.5+p[0]*iz;p[1]=H*.5+p[1]*iz;p[2]=iz
         p[3]*=iz;p[4]*=iz;p[5]*=iz;p[6]*=iz
         ymin=min(ymin,p[1]);ymax=max(ymax,p[1]);xmin=min(xmin,p[0]);xmax=max(xmax,p[0])
       }
       if(ymax-ymin<.3||xmax-xmin<.3)continue
       const id=faces.length
       let type=kinds[o/3],shade=tints[o]
       let scale=m.userData.mat===196?.06:m.userData.mat===69?.19:m.userData.mat>=67?.53:m.userData.mat>11?.23:type===0?.82:type===1?.45:.62
       faces.push({texture,type,shade,gg:tints[o+1],blue:tints[o+2],nx:normal[o],ny:normal[o+1],nz:normal[o+2],scale})
       if(type>43){
         const f=faces[id],M=cam.matrixWorld.elements
         const vx=M[12]-P[o],vy=M[13]-P[o+1],vz=M[14]-P[o+2],inv=1/(Math.hypot(vx,vy,vz)||1)
         const dot=(vx*f.nx+vy*f.ny+vz*f.nz)*inv
         const mu=sat(abs(dot)),rim=(1-mu)**3
         const ax=2*dot*f.nx-vx*inv,ay=2*dot*f.ny-vy*inv,az=2*dot*f.nz-vz*inv
         const scene=this.env,j=4*(floor(reflect(.5+.31831*Math.atan2(ax,az))*(scene.w-1))+scene.w*floor(sat(.675-ay*.67)*(scene.h-1)))
         const ring=type===44||type===48
         const l=(1-abs(mu-.49))**18*104+glow((ay-.26)*35,0)*75+sat(.557*ax+.706*ay+.437*az)**114*250
         const factor=ring?.6*smooth(-.24,.09,ay):.34
         const dark=type===48?.39:1
         f.glass=[(ring?21:79)*dark+scene.data[j]*factor+l,(ring?79:142)*dark+scene.data[j+1]*factor+l,(ring?98:165)*dark+scene.data[j+2]*factor+l,min(1,(ring?(type===48?.6:.38):type===46?.34:type===49?.61:type===45?.07:.13)+rim*.53)]
       }
       for(let row=max(0,Math.ceil(ymin-.5)),stop=min(H,Math.ceil(ymax-.5));row<stop;row++){
          let y=row+.5,x0=Infinity,x1=-Infinity,l0,l1,r0,r1,s,t
          for(let j=0;j<v.length;j++){
            let a=v[j],b=v[(j+1)%v.length]
            if((a[1]>y)===(b[1]>y))continue
            let f=(y-a[1])/(b[1]-a[1]),x=a[0]+(b[0]-a[0])*f
            if(x<x0){x0=x;l0=a;l1=b;s=f}
            if(x>x1){x1=x;r0=a;r1=b;t=f}
          }
          let start=max(0,Math.ceil(x0-.5)),end=min(W,Math.ceil(x1-.5))
          if(end<=start)continue
          let z0=l0[2]+s*(l1[2]-l0[2]),u0=l0[3]+s*(l1[3]-l0[3]),v0=l0[4]+s*(l1[4]-l0[4]),p0=l0[5]+s*(l1[5]-l0[5]),t0=l0[6]+s*(l1[6]-l0[6])
          let k=1/(x1-x0),dz=(r0[2]+t*(r1[2]-r0[2])-z0)*k,du=(r0[3]+t*(r1[3]-r0[3])-u0)*k,dv=(r0[4]+t*(r1[4]-r0[4])-v0)*k,dp=(r0[5]+t*(r1[5]-r0[5])-p0)*k,dt=(r0[6]+t*(r1[6]-r0[6])-t0)*k
          let ii=row*W+start
          if(type>=42){
             const e=start+.5-x0
             panes.push([ii,end-start,z0+dz*e,dz,id,null,lens?[u0+du*e,du,v0+dv*e,dv,p0+dp*e,dp]:null])
             continue
          }
          for(let x=start;x<end;x++,ii++){
             let u=x+.5-x0,iz=z0+u*dz
             if(iz<=depth[ii]||iz<.00281)continue
             depth[ii]=iz;face[ii]=id;us[ii]=(u0+u*du)/iz;vs[ii]=(v0+u*dv)/iz
             if(type===35||type===30||type===11||type===13||type===24||type===25){ps[ii]=(p0+u*dp)/iz;ts[ii]=(t0+u*dt)/iz}
          }
       }
     }
   }
   const mm=cam.matrixWorld.elements
   const day=mode===0?[1,1,1]:mode===1?[1.08,.84,.63]:[.21,.32,.51]
   const dark=mode===2?1:0,D=day[0],G=day[1],B=day[2]
   const pitch=cam.rotation.x,horizon=H*.5+Math.tan(pitch)*F
   
   for(let i=0;i<face.length;i++){
     let offset=i*4;buf[offset+3]=255
     let f=faces[face[i]]
     if(!f){buf[offset]=155*D;buf[offset+1]=189*G;buf[offset+2]=210*B;continue}
     const zc=1/depth[i],col=i%W,row=(i/W)|0,rx=(col+.5-W*.5)/F,ry=(H*.5-row-.5)/F
     const x=mm[12]+zc*(rx*mm[0]+ry*mm[4]-mm[8])
     const y=mm[13]+zc*(ry*mm[5]-mm[9])
     const z=mm[14]+zc*(rx*mm[2]+ry*mm[6]-mm[10])
     let type=f.type,texture=f.texture
     let t=texture[0]
     if(type!==9&&type!==3){
        let m=zc*f.scale*270/F
        t=texture[min(texture.length-1,m>10?3:m>5?2:m>2.5?1:0)]
     }
     let u=us[i],v=vs[i]
     if(type===9){u=sat(u);v=sat(v)}else{u=reflect(u);v=reflect(v)}
     let tc=4*(floor(u*(t.w-1))+t.w*floor((1-v)*(t.h-1)))
     let R=t.data[tc],g=t.data[tc+1],b=t.data[tc+2]
     if(type===9){
       let ice=smooth(.69,1.04,vs[i])
       buf[offset]=(R*(1-ice)+129*ice)*D*1.045+6;buf[offset+1]=(g*(1-ice)+158*ice)*G*1.045+8;buf[offset+2]=(b*(1-ice)+202*ice)*B*1.045+10;continue
     }
     let lum=(.28*R+.58*g+.14*b)/255
     const grit=t.data[4*(floor((u*.37+.211)*(t.w-1))+t.w*floor((.48-v*.37)*(t.h-1)))+1]/255
     let noise=((Math.imul(i+3712,1597334677)^(i*31))&255)/255-.5
     R*=f.shade;g*=f.gg;b*=f.blue
     if(type===0){
       let grey=lum*37
       R=.85*R+grey;g=.85*g+grey;b=.85*b+grey
     }
     if(type===5){
       let a=(floor((y+x*.85+z*.85)*6.4)&1),k=.59+lum*.9
       R=k*(a?238:21);g=k*(a?169:19);b=k*(a?22:15)
     }
     let ao=type===1?1:.54+.46*smooth(0,.58,y),lr,lg,lb,flare=0,mist=.00293
     if(type===8)ao=1-.35*(1-smooth(0,.56,y))*(1-smooth(.22,.84,f.ny))
     let h=x>150?0:this.sun[floor((120+z-.62*y)*2048/240)*2048+floor((120+x-.79*y)*2048/240)]/8
     const facing=type>=17&&(mm[12]-x)*f.nx+(mm[13]-y)*f.ny+(mm[14]-z)*f.nz<0?-1:1
     let dt=(type===8?rampLight(this.sun,x,y,z):h>y+.235?0:1)*max(0,facing*(.557*f.nx+.706*f.ny+.437*f.nz))
     lr=(.73+.76*dt)*D+.33*dark;lg=(.79+.65*dt)*G+.30*dark;lb=(.9+.47*dt)*B+.27*dark
     if(z< -2.001&&z> -11.999&&y<7&&x<150){
       let lit=.94*glow(gap(z+4.5,5)*.81,(y-3.46)*.67),edge=.5*((z+7)*.2)**2
       lr=.33+D*edge+lit;lg=.39+G*edge+.74*lit;lb=.45+B*edge+.41*lit
       if(type===1)ao*=.42+.58*smooth(0,.73,4.5-gap(x,14))
     }else if(type===7){
       let pool=glow(gap(z+x,6)*.42,(y-2.9)*.26)
       lr=lr*.87+.33*pool+.069;lg=lg*.87+.29*pool+.06;lb=lb*.87+.21*pool+.052
     }else if(x>150&&z<-.04&&abs(x-260)<12){
       lr=.71*D+.27;lg=.71*G+.27;lb=.71*B+.27
     }
     if(type===1){
       let joint=min(gap(x,3.75),gap(z,3.1))
       ao*=(.93+.33*(grit-.45))*(.48+.52*smooth(.003,.016,joint))
       if(x<150){
         const far=max(abs(x),abs(z));let d=abs(far-70),along=abs(x)>abs(z)?z:x
         if(x< -54&&z< -16.5&&z> -67){
           d=abs(x+70-8*(1-smooth(12,24,z+40.5)));along=z
         }
         if(x< -59&&z<=-67){d=abs(max(-x-62,-z-70));along=x}
         if(x< -45&&z>12){
           const turn=-x-70+12.15*smooth(12,35,z)
           d=abs(max(turn,z-70));along=turn>z-70?z:x
         }
         if(x>0&&z>0){
           if(x>47.9&&z>49.9){d=abs(Math.hypot(x-47.9,z-49.9)-12.7);along=Math.atan2(z-49.9,x-47.9)*12.7}
           else if(z>x){d=abs(z-70+7.4*smooth(1,21,x));along=x}
           else{d=abs(x-70+9.4*smooth(0,24,z));along=z}
         }
         ao*=.5+.5*smooth(.01,.83,100-far)
         if(d<3.45){
           const rough=grit*.39+lum*.61
           const tint=1-(1-smooth(3.3,3.42,d+noise*.09))*(.26+.21*(.54-rough))
           const line=max(1-smooth(.034,.077,abs(d-3.04)),abs(along)<66&&gap(along,5)<1.19?1-smooth(.047,.095,d):0)*smooth(.19,.55,rough+noise*.23)*.83
           R=R*tint*(1-line)+235*line;g=g*tint*(1-line)+212*line;b=b*tint*(1-line)+163*line
         }
       }
     }else if(type===0)ao*=.65+.35*smooth(.02,.4+grit*.46,y+noise*.17)
     if(abs(x)<104&&y<.15&&abs(z)<104)ao*=.22+.78*this.contact[floor((z+104)*1536/208)*1536+floor((x+104)*1536/208)]/255
     if(type>10&&type<17){
       ao=1
       if(type===11){
         const v=ts[i],u=ps[i]-.32,len=(abs(f.nz)>.5)!==(x>70&&z< -81)?15.36:21.36
         const pool=glow(gap(u-len*.5,2.6)*1.08,(v-2.35)*.78)
         const l=.875+.143*pool-.125*glow(min(u,len-u)*2,0)-.114*glow((3.87-v)*5,0)-.117*glow(v*4.4,0)
         lr=l+.012*pool;lg=l+.004;lb=l+.011-.017*pool
       }else if(type===12){
         const spot=(255-t.data[tc+3])/136*(1-dark)
         lr=1-.06*dark+spot*(mode===1?.28:.177)
         lg=1-.06*dark+spot*.15
         lb=1-.06*dark+spot*(mode===1?.05:.125)
       }
       else if(type===13)lr=lg=lb=.856-.13*glow(2.3*min(7.68-abs(ps[i]),10.68-abs(ts[i]-11)),0)+.06*dt
       else if(type===14)lr=lg=lb=.96+.024*dt
       else lr=lg=lb=1
     }
     if(type>=24&&type<28){
       ao=1
       let L=1
       if(type===24)L=.875+.074*abs(f.nz)+.058*(Math.cos(ps[i]*1.64)*.5+.5)*smooth(.4,2.8,ts[i])-.175*Math.exp(-ts[i]*3.1)-.095*smooth(.83,1,vs[i])
       if(type===25){
         let edge=min(abs(abs(ps[i])-30.4),min(abs(ts[i]-.44),abs(ts[i]-17.28)))
         if(abs(ps[i])<5.85&&ts[i]>14.96)edge=min(5.85-abs(ps[i]),abs(ts[i]-28.77))
         if(abs(ps[i])>9.4&&abs(abs(ps[i])-19.4)>1.4)edge=min(edge,abs(ts[i]-8.86))
         L=.94+.048*Math.cos(ps[i]*1.22)-.21*Math.exp(-edge*2.1)+.065*(1-min(1,abs(y-mm[13])/zc))**4
       }
       if(type===26)L=.92
       lr=lg=lb=L
     }
     if(type===28){lr*=1.13;lg*=1.085;lb*=.984}
     if(type===29){
       let ex=mm[12]-x,ey=mm[13]-y,ez=mm[14]-z
       const r=1/Math.sqrt(ex*ex+ey*ey+ez*ez)
       ex*=r;ey*=r;ez*=r
       const lift=smooth(-.72,.94,f.ny*facing),rim=(1-sat(abs(ex*f.nx+ey*f.ny+ez*f.nz)))**3
       const a=ex+.557,c=ey+.706,e=ez+.437
       const shine=sat(facing*(f.nx*a+f.ny*c+f.nz*e)/Math.sqrt(a*a+c*c+e*e))**14
       lr=(.52+lift*.33+.86*dt)*D+dark*.56*(.64+lift)+.41*shine+.24*rim
       lg=(.61+lift*.33+.69*dt)*G+dark*.27*(.64+lift)+.36*shine+.285*rim
       lb=(.73+lift*.33+.5*dt)*B+dark*.105*(.64+lift)+.28*shine+.34*rim
       if(z< -61.25){
         lr+=.19*(1+dark*1.6)+.26*shine;lg+=.226*(1+dark*1.6)+.39*shine;lb+=.245*(1+dark*1.6)+.485*shine
         if((mm[12]+80)**2+(mm[14]+82)**2<129.5&&mm[13]<23.2){const l=.93+.41*abs(f.ny);lr=.94*l;lg=1.39*l;lb=1.69*l}
       }else if((mm[12]+80)**2+(mm[14]+40.5)**2<129.5&&mm[13]<23.2){
         const l=.93+.41*abs(f.ny);lr=1.95*l;lg=1.25*l;lb=.66*l
       }
     }
     if(type>=30&&type<=34){
       let l=1;ao=1
       if(type===30)l=.81+.227*glow(gap(ps[i],3.56571)*.94,(ts[i]-2.48)*.64)-.21*Math.exp(-ts[i]*5)-.13*smooth(3.16,3.52,ts[i])
       if(type===31){
         const m=Math.hypot(x+80,z+(z< -61.25?82:40.5))
         l=.928+.086*(1-min(1,abs(mm[13]-y)/zc))**3-.236*Math.exp(-3.7*abs(m-6.64))-.235*Math.exp(-3*abs(m-11.35))
       }
       if(type===32)l=.91-.21*Math.exp(-4*y)
       if(type===34){
         const m=Math.hypot(x+80,z+(z< -61.25?82:40.5))
         l=.68+.28*glow((m-10.63)*1.6,0)+.26*Math.exp(-abs(m-6.86)*2)
       }
       if(type===33)l=.849+(.093*f.nz+.072*f.nx)*facing+.096*smooth(.1,.94,v)-.15*Math.exp(-v*6)
       if(z< -61.25){lr=l*.972;lg=l*1.013;lb=l*1.04}else{lr=l*1.028;lg=l;lb=l*.963}
     }
     if(type>=35){
       ao=1
       const a=x+39,c=z+86.4
       let l=1
       if(type===35){
         const v=ts[i],s=abs(f.nx)>.5?gap(c-1.25,2.5):gap(a-1.2,2.4)
         l=.846+.128*glow(s*1.1,(v-2.35)*.66)-.185*Math.exp(-v*4)-.088*smooth(3.3,4,v)
       }
       if(type===36){
         let edge=max(0,min(12.4-abs(a),8.35-abs(c),max(abs(a)-4.1,abs(c)-2.18)))
         l=.914+.051*(1-min(1,abs(mm[13]-y)/zc))**3-.204*Math.exp(-edge*2.45)+.021*Math.cos(a*1.44)
       }
       if(type===37)l=.955-.125*abs(f.ny)
       if(type===38)l=.985
       if(type===39)l=.89+.2*smooth(.1,3,y)
       if(type===40)l=.804+facing*(.116*f.nx+.116*f.nz+.134*f.ny)
       if(type===41)l=1.04
       lr=lg=lb=l
       if(type===39||type===40){lr*=D*.79+.21;lg*=G*.79+.21;lb*=B*.79+.21}
       if(type===39)type=18
     }
     R*=lr*ao;g*=lg*ao;b*=lb*ao
     if(type>=17&&type<24){
       const vx=mm[12]-x,vy=mm[13]-y,vz=mm[14]-z,inv=1/Math.sqrt(vx*vx+vy*vy+vz*vz)
       const dot=(vx*f.nx+vy*f.ny+vz*f.nz)*inv
       const ax=2*dot*f.nx-vx*inv,ay=2*dot*f.ny-vy*inv,az=2*dot*f.nz-vz*inv
       const rim=(1-sat(abs(dot)))**3
       const sheen=smooth(-.25,.64,f.ny*facing)
       let side=.89+.126*sheen+facing*(.085*f.nx+.049*f.nz)
       if(type===21)side*=(.83+.12*smooth(.03,2.35,y)+.05*smooth(15,21,y))*(.94+.086*smooth(.15,.94,abs(dot)))
       if(type===17)side*=.79+.22*smooth(.12,1.2,y)+.11*sheen
       R*=side;g*=side;b*=side
       const gloss=(type===17?.14+.34*rim:type===18?.41+.37*rim:type===19?.79:type===20?.033:type===21?.029+.08*rim:type===22?.079:.039)
       const scene=this.env
       const j=4*(floor(reflect(.5+.31831*Math.atan2(ax,az))*(scene.w-1))+scene.w*floor(sat(.675-ay*.67)*(scene.h-1)))
       const sky=smooth(.27,.64,ay),trees=(1-sky)*smooth(-.26,-.02,ay),road=1-sky-trees
       const spec=(h<y+.235?max(0,ax*.557+ay*.706+az*.437)**95:0)*(type===21||type===20?7:218)
       const silver=type===19?56*smooth(-.23,-.13,ay):type===17?124*glow((ay-.175)*16,0):0
       const level=type===17?.56+.48*smooth(.15,1.01,y):1
       R=R*(1-gloss)+D*((scene.data[j]*trees+163*sky+60*road+silver)*gloss*level*(type===18?.68:1)+spec)
       g=g*(1-gloss)+G*((scene.data[j+1]*trees+190*sky+54*road+silver)*gloss*level*(type===18?.80:1)+spec)
       b=b*(1-gloss)+B*((scene.data[j+2]*trees+224*sky+47*road+silver)*gloss*level*(type===18?.94:1)+spec)
       if(type===22&&dark){R*=1.7;g*=1.7;b*=1.7}
     }
     if(type===3){
       let k=(.76+.35*lum)*(dark?.59:1)
       R=265*D*k*f.shade+20;g=275*G*k*f.gg+20;b=271*B*k*f.blue+21
     }
     if(type===4){R=255*f.shade;g=255*f.gg;b=255*f.blue}
     if(type===1&&!fast){
       let reflected=floor(2*horizon-row+H*(noise*.03+(lum-.37)*.052+(grit-.4)*.06))
       if(reflected>=0&&reflected<row){
         let ix=4*(reflected*W+clampCol(col+(noise*7|0),W))
         let wet=(.075+.16*(1-sat(1.68/zc))**2)*(.52+smooth(.21,.58,grit)*.9)*ao
         R=R*(1-wet)+buf[ix]*wet*.85;g=g*(1-wet)+buf[ix+1]*wet*.85;b=b*(1-wet)+buf[ix+2]*wet*.85
       }
     }
     let haze=min(.78,mist*max(0,zc-3)),vign=1-.42*((col/W-.5)**2+(row/H-.5)**2)
     let scale=(1-haze)*1.06*vign,sub=8+noise*3
     buf[offset]=R*scale+(207*haze+flare)*D-sub;buf[offset+1]=g*scale+(214*haze+flare)*G-sub;buf[offset+2]=b*scale+(219*haze+flare)*B-sub
   }
   // Composite bridge panes against the resolved depth buffer. Retain the
   // view through the sides, skylight and clear floor even without WebGL.
   if(!fast&&panes.length)panes.sort((a,b)=>a[2]-b[2])
   for(const [start,n,q,dq,id,coords,lens] of panes){
     const f=faces[id],c=f.glass
     let red=c?c[0]*(D+.13*dark):120*D,green=c?c[1]*(G+.21*dark):205*G,blue=c?c[2]*(B+.22*dark):239*B
     let a=c?c[3]:f.type===43?.34:.155
     const smoke=f.type===48
     const X=start%W+.5-W*.5,Y=H*.5-floor(start/W)-.5
     for(let j=0;j<n;j++){
       const i=start+j,z=q+j*dq
       if(z<=depth[i])continue
       const k=i*4
       if(lens){
         const x=X+j,inv=1/Math.sqrt(x*x+Y*Y+F*F)
         const vx=(mm[8]*F-mm[0]*x-mm[4]*Y)*inv,vy=(mm[9]*F-mm[1]*x-mm[5]*Y)*inv,vz=(mm[10]*F-mm[2]*x-mm[6]*Y)*inv
         let nx=lens[0]+j*lens[1],ny=lens[2]+j*lens[3],nz=lens[4]+j*lens[5]
         const norm=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
         nx*=norm;ny*=norm;nz*=norm
         const dot=nx*vx+ny*vy+nz*vz,mu=sat(abs(dot)),rim=(1-mu)**3
         const ax=2*dot*nx-vx,ay=2*dot*ny-vy,az=2*dot*nz-vz
         const scene=this.env,h=4*(floor(reflect(.5+.31831*Math.atan2(ax,az))*(scene.w-1))+scene.w*floor(sat(.675-ay*.67)*(scene.h-1)))
         const bevel=glow((mu-.49)*30,0),sun=sat(.557*ax+.706*ay+.437*az)**134
         const l=bevel*110+glow((mu-.86)*43,0)*66+glow((ay-.26)*35,0)*93+glow((ay+.22)*22,0)*48+sun*340
         const factor=(.51+.28*mu)*smooth(-.29,.12,ay), dim=smoke?.48:1
         red=(17*dim+scene.data[h]*factor+l)*(D+.16*dark)
         green=(65*dim+scene.data[h+1]*factor+l)*(G+.22*dark)
         blue=(86*dim+scene.data[h+2]*factor+l)*(B+.23*dark)
         a=min(1,(smoke?.50:.32)+rim*.62+.24*bevel+.31*sun)
       }
       buf[k]=buf[k]*(1-a)+red*a
       buf[k+1]=buf[k+1]*(1-a)+green*a
       buf[k+2]=buf[k+2]*(1-a)+blue*a
     }
   }
   this.ctx.putImageData(this.out,0,0)
 }
}

function clampCol(c,w){return max(0,min(w-1,c))}
