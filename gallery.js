import {inBucket,bucketFloor} from './crossings.js'
// CHOPPERCHUNKY GALLERY. Local X runs left to right on the drawings.
// D is distance into the gallery measured from the street elevation.
export const gallery={x:-13,z:-75.4,w:16,depth:22,name:'CHOPPERCHUNKY GALLERY'}
// The maze opens into the forecourt west of the bucket.
export const paradise={x:71.5,z:-89.6,w:16,depth:22,name:'PASTERS PARADISE'}
const W=gallery.w,D=gallery.depth,A=W/2,T=.32,front=gallery.z
export const rise=4.1,eye=1.67
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export const levels=['Ground floor','Floor 2','Floor 3','Floor 4']
export const flights=[
 {x:0,from:8,to:15.2,w:2.56},
 {x:2.79,from:15.2,to:8,w:2.56},
 {x:-6.25,from:7,to:14.2,w:2.55}
].map((s,i)=>({...s,i,dir:Math.sign(s.to-s.from),length:Math.abs(s.to-s.from),half:s.w/2}))
export const atParadise=inBucket
const atOriginal=(x,z)=>Math.abs(x-gallery.x)<A&&z<=front&&z>=front-D
export const atGallery=(x,z)=>atOriginal(x,z)||atParadise(x,z)
export const onPlaza=(x,z)=>x>=56.8&&x<=paradise.x+.2&&Math.abs(z-paradise.z)<11.5
export const floorOf=y=>clamp(Math.round((y-eye)/rise),0,3)
export function levelLabel(y){
 const h=clamp((y-eye)/rise,0,3)
 if(Math.abs(h-Math.round(h))<.005)return levels[floorOf(y)]
 return ['Ground – 2','Floors 2 – 3','Floors 3 – 4'][Math.floor(h)]
}
export function landing(n,second=false){
 // Arrive at each level with a clear view of the next flight.
 const [x,d,yaw,pitch]=[[0,1.3,0,.045],[2.79,20.67,Math.PI,.045],[-4.1,1.6,.365,.045],[2.7,18.6,Math.PI-.42,-.04]][n]
 if(second)return bucketFloor(n)
 return [gallery.x+x,front-d,pitch,yaw,1,eye+n*rise]
}
const progress=(s,d)=>(d-s.from)*s.dir
export function galleryWalk(prev,X,Z){
 return walkLocal(prev,X,Z)
}
function walkLocal(prev,X,Z){
 if(!atOriginal(prev.x,prev.z)&&!atOriginal(X,Z))return [X,Z,prev.y]
 const ox=prev.x-gallery.x,od=front-prev.z,pad=.26
 let x=X-gallery.x,d=front-Z
 let height=atOriginal(prev.x,prev.z)?(prev.y-eye)/rise:0
 let n=clamp(Math.round(height),0,3)
 const result=h=>[gallery.x+x,front-d,eye+rise*h]
 if(n>0){
   // Even above the entrance or in a panoramic bay the exterior is solid.
   x=clamp(x,-A+T+pad,A-T-pad)
   d=clamp(d,T+pad,D-T-pad)
 }
 for(const s of flights){
   const t=progress(s,od),v=progress(s,d)
   if(t>0&&t<s.length&&Math.abs(ox-s.x)<s.half&&Math.abs(height-s.i-t/s.length)<.001){
     x=clamp(x,s.x-s.half+.15,s.x+s.half-.15)
     return result(s.i+clamp(v/s.length,0,1))
   }
 }
 for(const s of flights){
   if(n!==s.i&&n!==s.i+1)continue
   const lower=n===s.i,open=lower?s.from:s.to,dir=lower?s.dir:-s.dir
   const u=(d-open)*dir,old=(od-open)*dir
   if(u<=-pad||u>=s.length+pad||Math.abs(x-s.x)>=s.half+pad)continue
   // A landing is open full width at just one end. Keep the two adjoining
   // flights separate even if approaching the common landing diagonally.
   if(old<=0&&Math.abs(x-s.x)<=s.half+.05){
     if(u>0){
       x=clamp(x,s.x-s.half+.15,s.x+s.half-.15)
       return result(n+(lower?1:-1)*u/s.length)
     }
     continue
   }
   if(old<=0&&Math.abs(ox-s.x)<s.half+pad)d=open+dir*Math.min(0,u)
   else if(old>=s.length)d=open+dir*(s.length+pad)
   else x=s.x+Math.sign(ox-s.x||1)*(s.half+pad)
 }
 return result(n)
}

// Each pair corresponds to one opening. Front/rear distances are from the
// drawing's left edge, both side walls are measured from the front.
export const bays=[
 [ [[1.65,3.45],[10.8,13.25]], [[3.9,6.4],[14.05,16.7]], [], [[3.9,6.4],[14.05,16.7]] ],
 [ [[1.65,3.45],[10.8,13.25]], [[3.9,6.4],[14.05,16.7]], [[4.7,11.65]], [] ],
 [ [[2.3,13.85]], [], [[2.65,13.95]], [] ],
 [ [], [[2.95,4.45],[10.35,12.45],[17.4,18.8]], [], [[1.2,5.85],[14.7,21]] ]
]
// Materials follow the existing 58 entries in the yard's texture table.
const plaster=59,concrete=60,wordmark=61,clear=62
export function galleryMaterials(canvas,source,cement){
 const tile=(image,transform)=>{
   const c=canvas(image.width,image.height),ctx=c.getContext('2d')
   ctx.drawImage(image,0,0)
   const map=ctx.getImageData(0,0,c.width,c.height),p=map.data
   for(let i=0;i<p.length;i+=4){
     let v=transform(p[i],p[i+1],p[i+2])
     p[i]=v;p[i+1]=v;p[i+2]=v
   }
   ctx.putImageData(map,0,0);return c
 }
 const wall=tile(source,(r,g,b)=>Math.min(102,10+.38*g+.23*(g-r)+.075*b))
 const paint=tile(cement,(r,g,b)=>241+g*.055)
 const floor=tile(cement,(r,g,b)=>192+g*.275)
 const sign=canvas(2048,192),ctx=sign.getContext('2d')
 ctx.fillStyle='#161719';ctx.fillRect(0,0,2048,192)
 ctx.fillStyle='#fffef7';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='800 152px Barlow';ctx.letterSpacing='10px'
 ctx.save();ctx.translate(1024,94)
 ctx.scale(1888/ctx.measureText(gallery.name).width,1)
 ctx.fillText(gallery.name,0,0);ctx.restore()
 const glass=canvas(2,2)
 return [wall,paint,floor,sign,glass,...bays.map((_,n)=>floorLight(canvas,floor,n))]
}

// Keep the shared stair openings, lighting and wall divisions in local
// coordinates. Rotate the whole assembly, including the collision segments.
export function buildGallery(E){
 const {white,names,targets,box,block,quad}=E
 const prefix='cc',title='Gallery',faceSign=wordmark
 const cx=gallery.x
 const P=(x,y,d)=>[cx+x,y,front-d]
 const tint=v=>[v,v,v]
 const solid=(x,y,d,w,h,l,c=1,kind=14)=>box(...P(x,y,d),w,h,l,plaster,tint(c),kind)
 const thick=.23,top=4*rise,ground=.026
 // Two independent skins keep each white hanging wall's paint coordinates
 // separate from its outer brickwork and from neighbouring storeys.
 for(let face=0;face<4;face++){
   const side=face%2,L=side?D:W
   const pt=(a,y,inset=0)=>[P(a-A,y,inset),P(A-inset,y,a),P(a-A,y,D-inset),P(-A+inset,y,a)][face]
   const line=(a,b,offset)=>block(...[a,b].map(i=>{const [x,,z]=pt(i,0,offset);return [x,z]}))
   for(let j of [0,T]){
     if(face===0){line(0,A-1.68,j);line(A+1.68,W,j)}
     else line(0,L,j)
   }
   const trim=(a,b,y,h,offset,depth,c,kind=14)=>{
     box(...pt((a+b)/2,y,offset),side?depth:b-a,h,side?b-a:depth,plaster,tint(c),kind)
   }
   const label=['front','right','rear','left'][face],out=prefix+'Outer'+face
   names[out]=title+' exterior · '+label
   const pane=(a,b,y,h,isDoor=false)=>{
     const y1=y+h,r=.105
     // White splayed reveals, deep steel channels, stone sills and factory lights.
     for(const edge of [a,b])trim(edge-.015,edge+.015,y+h/2,h,T/2,T,.88)
     trim(a,b,y1,.04,T/2,T,.86)
     if(isDoor){
       for(let k of [a,b]){
         trim(k-.083,k+.083,h/2,h,-.093,.22,.115,10)
         trim(k-.038,k+.038,h/2,h,.24,.185,.72)
       }
       trim(a-.14,b+.14,y1,.15,-.085,.22,.112,10)
       trim(a,b,.024,.04,.20,.9,.75)
       return
     }
     trim(a-.08,b+.08,y-.032,.085,.14,.57,.36,10)
     trim(a,b,y+.018,.045,.266,.26,.95)
     trim(a-.12,b+.12,y1+.056,.13,-.022,.08,.14,10)
     const cols=Math.max(2,Math.round((b-a)/.68))
     for(let j=0;j<=cols;j++){
       const u=a+(b-a)*j/cols,w=j===0||j===cols?.082:j%3===0?.061:.031
       trim(u-w/2,u+w/2,y+h/2,h,r,.092,.145)
     }
     for(let j=0;j<=4;j++){
       const w=j===0||j===4?.083:j===3?.055:.032
       trim(a,b,y+h*j/4,w,r,.09,.153)
     }
     quad(pt(a,y,r),pt(b,y,r),pt(b,y1,r),pt(a,y1,r),clear,white,16,'',[0,0,1,1])
   }
   for(let n=0;n<4;n++){
     const key=prefix+'Wall'+n+'_'+face,Y=n*rise
     names[key]=title+' · '+levels[n]+' · '+label
     let max=0
     const piece=(a,b,lo,hi)=>{
       if(a>=b||lo>=hi)return
       for(let inside of [false,true]){
         const r=inside?T:0,reverse=inside!==(face>=2)
         const l=inside?Math.max(a,T):a,h=inside?Math.min(b,L-T):b
         if(h<=l)continue
         const start=reverse?h:l,end=reverse?l:h
         const [u,v]=reverse?[L-h,L-l]:[l,h]
         const top=inside?Math.min(hi,rise-thick):hi
         if(top<=lo)continue
         const scale=inside?2.9:1.7
         const bottom=inside?lo:Y+lo
         const ceil=inside?top:Y+top
         const id=inside?key:out
         quad(pt(start,Y+lo,r),pt(end,Y+lo,r),pt(end,Y+top,r),pt(start,Y+top,r),
           inside?plaster:154,white,inside?11:20,id,inside?[u/scale,(Y+lo)/scale,v/scale,(Y+top)/scale]:[u/5.5,(Y+lo)/5.5,v/5.5,(Y+top)/5.5],[u,bottom,v,ceil])
         if(lo===0&&hi===rise){
           if(inside&&h-l>max){targets[key]=[(u+v)/2,1.64];max=h-l}
           if(!inside&&n===0&&(!targets[id]||h-l>max))targets[id]=[(u+v)/2,1.66]
         }
       }
       if(lo===0){
         trim(a,b,Y+.069,.086,T+.012,.026,.8)
         trim(a,b,Y+.128,.012,T+.007,.016,.58)
       }
     }
     const holes=[...bays[n][face]]
     if(face===3&&n===1)holes.push([6.01,8.49,'gangway'])
     if(!face&&!n)holes.splice(1,0,[A-1.68,A+1.68,true])
     let cursor=0
     for(const [a,b,door] of holes){
       const sill=door?0:n===2?.68:.81,head=door?3.11:3.34
       piece(cursor,a,0,rise)
       piece(a,b,0,sill);piece(a,b,head,rise)
       if(door==='gangway'){
         for(const u of [a,b])trim(u-.05,u+.05,Y+head/2,head,T/2,T+.075,.155)
         trim(a,b,Y+head,.07,T/2,T+.07,.155)
       }else pane(a,b,Y+sill,head-sill,door)
       cursor=b
     }
     piece(cursor,L,0,rise)
   }
   if(face===0){
     trim(0,A-1.68,.14,.26,-.021,.058,.165,10)
     trim(A+1.68,L,.14,.26,-.021,.058,.165,10)
   }else trim(0,L,.14,.26,-.021,.058,.165,10)
   trim(-.07,L+.07,top+.047,.14,T/2,.46,.145,10)
   trim(0,L,top-.19,.068,-.055,.12,.18,10)
   if(!side)for(const u of [.39,W-.39]){
     trim(u-.058,u+.058,top*.5,top,-.119,.124,.141,10)
     for(let i=0;i<9;i++)trim(u-.078,u+.078,i*1.96+.3,.062,-.107,.18,.265,10)
   }
 }
 // Enamel fascia and a thin folded entrance hood with a recessed strip.
 solid(0,4.08,-.86,11.25,1.02,1.72,.098,10)
 const L=5.55
 quad(P(-L,3.59,-1.735),P(L,3.59,-1.735),P(L,4.57,-1.735),P(-L,4.57,-1.735),faceSign,white,15,'',[0,0,1,1])
 solid(0,3.23,-.65,4.17,.128,1.38,.13,10)
 solid(0,3.15,-.88,3.75,.035,.081,1,4)
 solid(0,3.11,-.07,3.33,.062,.14,.14)
 // The only hole in a floor is over its arriving flight. Four pieces of
 // deck meet flush around it without covering the top step.
 const left=-A+T,right=A-T
 function deck(n){
   const y=n*rise+ground,s=flights[n-1]
   function part(x,r,a,b){
     if(r<=x||b<=a)return
     const finish=n===4?10:12
     quad(P(x,y,a),P(r,y,a),P(r,y,b),P(x,y,b),n===4?concrete:63+n,tint(n===4?.26:1),finish,'',
       [(x+A)/W,a/D,(r+A)/W,b/D],[x,a,r,b])
     if(!n)return
     const h=y-thick-ground
     quad(P(x,h,b),P(r,h,b),P(r,h,a),P(x,h,a),plaster,white,13,'',[x/4,b/4,r/4,a/4],[x,b,r,a])
   }
   if(!n){part(left,right,T,D-T);return}
   if(!s){part(-A,A,0,D);return}
   const a=Math.min(s.from,s.to),b=Math.max(s.from,s.to),l=s.x-s.half,r=s.x+s.half
   part(left,l,T,D-T);part(r,right,T,D-T)
   part(l,r,T,a);part(l,r,b,D-T)
   for(const x of [l,r])solid(x,y-.13,(a+b)/2,.041,.26,b-a,.90)
   for(const d of [a,b])solid(s.x,y-.13,d,s.w,.26,.04,.96)
 }
 for(let n=0;n<=4;n++)deck(n)


 // Thin powder-coated posts with one continuous handrail and two knee rails.
 function rail(x,d,y,r,b,h){
    const count=Math.ceil(Math.hypot(x-r,b-d)/.92)
    for(let i=0;i<=count;i++){
      const t=i/count
      solid(x+(r-x)*t,y+(h-y)*t+.51,d+(b-d)*t,.042,1.03,.042,.82)
    }
    const xw=d===b?.022:0,dw=x===r?.022:0
    for(let v of [.34,.67,1.04]){
      const w=v>1?1.3:.68
      const edges=[[-xw*w,-dw*w],[dw*w,-xw*w],[xw*w,dw*w],[-dw*w,xw*w]]
      for(let i=0;i<4;i++){
        const [a,c]=edges[i],[e,g]=edges[(i+1)%4]
        const corner=(start,p,k)=>P((start?x:r)+(x===r?p:0),(start?y:h)+v+k,(start?d:b)+(x===r?0:p))
        quad(corner(true,a,c),corner(false,a,c),corner(false,e,g),corner(true,e,g),plaster,tint([.61,.82,1,.76][i]),14)
      }
    }
 }
 for(const s of flights){
   const y=ground+s.i*rise,l=s.x-s.half,r=s.x+s.half,step=rise/24,going=(s.to-s.from)/24
   for(let j=0;j<24;j++){
      const d=s.from+j*going,up=y+step*(j+1)
      solid(s.x,up-step*.5-.015,d+going*.5,s.w-.03,step+.03,Math.abs(going),.84)
      solid(s.x,up-.018,d+going*.44,s.w,.036,Math.abs(going)+.035,.93)
      solid(s.x,up-.056,d-going*.109,s.w-.04,.038,.012,.59)
   }
   for(let q of [-1,1]){
     const x=s.x+q*s.half
     for(let u of [-.028,.028]){
       quad(P(x+u,y-.145,s.from),P(x+u,y+rise-.145,s.to),P(x+u,y+rise+.12,s.to),P(x+u,y+.12,s.from),plaster,tint(.84),14)
     }
     rail(x,s.from,y+.09,x,s.to,y+rise+.09)
     rail(x,s.from,y+rise,x,s.to,y+rise)
   }
   // White stair cheek walls close the space beneath the flight. Leave a
   // shadow gap beneath the stringer and a clean edge at the landing.
   const heel=s.from+.24*s.dir
   for(const x of [l+.037,r-.037]){
     quad(P(x,y,heel),P(x,y,s.to),P(x,y+rise-.12,s.to),P(x,y+.018,heel),plaster,tint(.856),14)
   }
   solid(s.x,y+rise/2-.06,s.to-.042*s.dir,s.w-.075,rise-.12,.084,.82)
   rail(l,s.from,y+rise,r,s.from,y+rise)
 }
 // Painted crossbeams and parallel tracks run around, never through, each void.
 for(let n=0;n<4;n++){
   const h=(n+1)*rise-thick
   for(let d of [1.9,6.05,16.08,20.1]){
     solid(0,h-.111,d,W-T*2,.222,.17,.97)
     solid(0,h-.221,d,W-T*2,.03,.28,.92)
   }
   for(let x of [-5.89,5.89]){
     for(let [start,end] of n===2&&x<0?[[1.5,6.52],[15,20.5]]:[[1.5,20.5]]){
       solid(x,h-.255,(start+end)*.5,.071,.048,end-start,.69)
       for(let d=start+.45;d<end;d+=2.6){
         const s=Math.sign(x)
         solid(x,h-.348,d,.051,.159,.051,.7)
         solid(x+s*.053,h-.442,d,.208,.157,.165,.82)
         solid(x+s*.16,h-.442,d,.018,.125,.131,1.14,4)
       }
     }
   }
   for(let d of [2.23,19.75]){
     solid(0,h-.255,d,11.8,.048,.071,.69)
     for(let x of [-5.2,-2.6,0,2.6,5.2]){
       solid(x,h-.344,d,.046,.16,.046,.7)
       solid(x,h-.43,d,.15,.155,.196,.82)
       solid(x,h-.43,d+Math.sign(d-11)*.1,.124,.123,.016,1.12,4)
     }
   }
 }
}

// Bake the glazing pattern once per storey, with soft contact shading.
// Local metres keep it independent of an older project's building positions.
function floorLight(canvas,source,n){
 const width=640,height=880,c=canvas(width,height),ctx=c.getContext('2d')
 ctx.drawImage(source,0,0,width,height)
 const pixels=ctx.getImageData(0,0,width,height),p=pixels.data
 const fade=d=>1/(1+d*d)
 const windows=bays[n]
 function light(a,h,side){
   const low=n===2?.68:.81,high=3.34
   if(h<low-.05||h>high+.05)return 0
   for(const [l,r] of windows[side]){
     if(a<=l||a>=r)continue
     const cols=Math.max(2,Math.round((r-l)/.68)),u=(a-l)*cols/(r-l),v=4*(h-low)/(high-low)
     const bar=Math.min(Math.abs(u-Math.round(u)),Math.abs(v-Math.round(v)))
     return clamp(16*(bar-.016),0,1)*clamp(Math.min(a-l,r-a,h-low,high-h)*17,0,1)
   }
   return !n&&!side&&Math.abs(a-A)<1.55&&h<2.15?.9:0
 }
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const a=i/40,d=(height-j)/40,x=a-A
   const index=4*(i+width*j)
   const wall=Math.min(a-T,W-a-T,d-T,D-d-T)
   let ao=.21*fade(wall*4)+.08*fade(wall*.72)
   for(const s of [flights[n-1],flights[n]]){
     if(!s)continue
     const u=Math.max(0,Math.abs(x-s.x)-s.half),v=Math.max(0,Math.abs(d-(s.from+s.to)/2)-s.length/2)
     ao+=(s.i===n?.31:.135)*fade(2.9*(u+v))+.075*fade(.63*(u+v))
   }
   const sun=Math.max(light(a+.79*d/.62,d/.62,0),light(d-.62*(W-a)/.79,(W-a)/.79,1))
   const seam=(i%80===0||j%80===0)?.068:0
   const base=p[index]*(.93-ao-seam+.026*Math.sin(.43*x+.29*d))
   p[index]=base;p[index+1]=base+1;p[index+2]=base+1;p[index+3]=255-136*sun
 }
 ctx.putImageData(pixels,0,0)
 return c
}
