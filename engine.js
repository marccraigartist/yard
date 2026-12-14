import {onGangway,gangwayWalk,gangwaySigns} from './gangway.js?v=link1'
import {createHanging} from './hanging.js?v=link1'
import {cityWalk,cityEntry,cityMaterials} from './city.js'
import {towers,skyWalk,spot as skySpot} from './sky-route.js'
import {skyMaterials,refreshFilm} from './sky-film.js'
import {newMaterials} from './sculpt.js'
import {arkWalk,bucketWalk,bucketEntry,arkEntry,arkAerial} from './crossings.js'
import {trainMaterials} from './link-paint.js'
import {along,climbing,onDeck,trackWalk,trainKey,half,inStairs,stairView} from './link-route.js'
import {sevenMaterials} from './max7.js'
import {nearSeven,inSeven,sevenWalk,streetView,maxCam,centre} from './max7-walk.js'
import {bridgeMaterials,pairedWalk,onBridge} from './digitapolis.js'
import {mapMaterials,mapCam,mapViews,mapWalk,mapFloor,inMap,mountNo} from './mind.js?v=link1'
import {ritesMaterials,insideRites,ritesView,alaska} from './rites.js'
import {saatchiMaterials,inSaatchi,saatchiWalk,yardView} from './saatchi.js'
import {livery} from './livery.js'
import {onShowground,exhibits,overviewZoom} from './showground.js'
import {skateWalk,skateMaterials,groundAt,nearPark} from './skate.js'
import {mazeMaterials} from './maze.js'
import {gallery,paradise,atParadise,galleryWalk,atGallery,galleryMaterials} from './gallery.js?v=link1'
import * as T from './three.module.min.js'
import {vertexShader,fragmentShader} from './shader.js'
import {generate} from './architecture.js?v=link1'
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
// A very wide, straight-up view for the complete ceiling print.
const ceilingPose=(p,angle)=>Math.abs(p.x-85.58)<.02&&Math.abs(p.z-34.5)<.02&&Math.abs(p.y-10.77)<.02&&angle>1.569
export function load(src){return new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Image could not be opened'));img.src=src})}
const labels=(s)=>{
 let c=canvas(512,256),ctx=c.getContext('2d')
 ctx.fillStyle=['#525047','#e6b949','#243133'][s];ctx.fillRect(0,0,512,256)
 ctx.strokeStyle=ctx.fillStyle=['#e3dbc6','#241e15','#d6d4c5'][s];ctx.textAlign='center'
 ctx.lineWidth=7;ctx.strokeRect(12,12,488,232)
 ctx.font='800 '+[171,100,84][s]+'px Barlow';ctx.fillText(['BAY 04','CAUTION','LMS 2064'][s],256,[189,134,119][s])
 if(s){ctx.font='800 52px Barlow';ctx.fillText(s===1?'HIGH VOLTAGE':'LOAD  25 T',256,207)}
 for(let i=0;i<7000;i++){ctx.fillStyle=i%4?'#23180140':'#c1c0ac55';ctx.fillRect(Math.random()*512,Math.random()*256,Math.random()*5,Math.random()*5)}
 return c
}
import {venues,buildings,edge,showIndex,mindIndex,galleryIndex} from './plan.js'
export {venues}
import {sunlight,lettering,contacts} from './surfaces.js'
let shadow,contact
const frustum=new T.Frustum(),vp=new T.Matrix4()
function materialMap(image,repeat=true){
 let t=new T.Texture(image)
 if(repeat)t.wrapS=t.wrapT=T.MirroredRepeatWrapping
 t.anisotropy=4;t.needsUpdate=true
 return t
}
let scene,renderer,software,mirror,mirrorCam,cam,root,tiles,all,dirty=true,detail=true,oldW,oldH
let layout,mode=0,ready=false
let clockMode=1,approach=false
export const engine={
 async start(){
   root=document.getElementById('world')
   await document.fonts.load('800 22px Barlow')
   let base=await Promise.all(['m0','m1','m2','m3','city','b0','b1','b2','b3','t0','t1','t2','t3','t4','road'].map(n=>load('media/'+n+'.webp')))
   base.splice(5,0,labels(0),labels(1),labels(2))
   const signs=lettering(canvas)
   base.splice(17,0,...signs.slice(0,32))
   base.push(...signs.slice(32))
   base.push(...galleryMaterials(canvas,base[0],base[1]))
   base.push(...skateMaterials(canvas,base[1]))
   base.push(...mazeMaterials(canvas,base[1]))
   base.push(livery(canvas),...saatchiMaterials(canvas),...ritesMaterials(canvas),...mapMaterials(canvas),...ritesMaterials(canvas,true),...bridgeMaterials(canvas),...sevenMaterials(canvas),...trainMaterials(canvas),...newMaterials(canvas),...skyMaterials(canvas),...cityMaterials(canvas,base[11]),await load('media/leake-street.webp'))
   base.push(gangwaySigns(canvas,base.length))
   tiles=base.map((t,i)=>materialMap(t,i<4||i===11||i>=58&&i<=60||i>=67&&i<=71&&i!==70||i===73||i>=78&&i<=80||i===154||i===101||i===103||i===104||i===114||i===191))
   let c=canvas(2,2)
   const gl=c.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
   if(gl){
      renderer=new T.WebGLRenderer({canvas:c,context:gl,antialias:true,preserveDrawingBuffer:true})
      renderer.setClearColor(0x9bbed6);renderer.autoClear=true
      mirror=new T.WebGLRenderTarget(400,240,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
   }else{
      const {Software}=await import('./software.js?v=link1')
      software=new Software(c);software.env=software.pixels(base[4],true)[1]
   }
   root.prepend(c);this.canvas=c;cam=new T.PerspectiveCamera(54,1,.055,355)
   mirrorCam=cam.clone()
   this.buildWorld()
   ready=true
   this.visit(0)
   window.addEventListener('resize',()=>{dirty=true;this.render()})
 },
 buildWorld(){
   scene=new T.Scene;all=[]
   layout=generate()
   {
     const {data,N}=sunlight(layout.groups)
     shadow=new T.DataTexture(data,N,N,T.RedFormat)
     shadow.minFilter=shadow.magFilter=T.NearestFilter;shadow.needsUpdate=true
     const map=contacts(canvas,layout.groups,layout.walls)
     contact=new T.DataTexture(map.data,map.N,map.N,T.RedFormat)
     contact.minFilter=contact.magFilter=T.LinearFilter;contact.needsUpdate=true
     if(software){software.sun=data;software.contact=map.data}
   }
   for(let g of layout.groups.values()){
     const geom=new T.BufferGeometry()
     for(let n of ['position','normal','tint','plan','uv','kind'])geom.setAttribute(n,new T.Float32BufferAttribute(g[n],n==='kind'?1:['uv','plan'].includes(n)?2:3))
     geom.setIndex(g.index);geom.computeBoundingBox();geom.computeBoundingSphere()
     const meta={k:g.k,key:g.key,floor:g.floor,mat:g.mat}
     for(let n of ['position','normal','tint','plan','uv','kind','index'])delete g[n]
     let mat=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{
       scenery:{value:tiles[4]},floorAO:{value:contact},sunDepth:{value:shadow},tile:{value:tiles[g.mat]},clockMode:{value:clockMode},reflection:{value:g.floor?1:0},resolution:{value:new T.Vector2(1,1)},mirrorTex:{value:null}
     }})
     if(g.mat===62){mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true}
     const mesh=new T.Mesh(geom,mat)
     mesh.userData=meta;all.push(mesh);scene.add(mesh)
     if(g.floor)this.floor=mesh
   }
   this.hanging?.dispose()
   this.hanging=createHanging(all,image=>software?.invalidate(image),()=>{dirty=true},false)
 },
 get maze(){return layout.maze},
 get park(){return layout.park},
 get parkHeight(){return groundAt(layout.park,cam.position.x,cam.position.z)},
 span(key){return layout.loop[key]},
 get camera(){return cam},
 get building(){const {x,z}=cam.position;return buildings.find(b=>x>b[2]&&x<b[3]&&z>b[4]&&z<b[5])},
 get mind(){return !onGangway(cam.position)&&inMap(cam.position.x,cam.position.z)&&cam.position.y<21},
 get rites(){const {x,y,z}=cam.position;return insideRites(x,z,y)||alaska.insideRites(x,z,y)||onBridge(x,y,z)},
 get saatchi(){return inSaatchi(cam.position.x,cam.position.z)},
 get gallery(){return this.paradise||atGallery(cam.position.x,cam.position.z)},
 get paradise(){const {x,y,z}=cam.position;return atParadise(x,z)||y>2&&y<15&&Math.hypot(x-66.65,z+89.6)<8.2},
 get mill(){return this.building?.[0]==='mill'},
 raise(y){
    const point={x:cam.position.x,y,z:cam.position.z}
    if((mode===14||mode===15)&&y>17){cam.position.y=y;dirty=true;return}
    if(venues[mode]?.sky||skySpot(point)!==null){cam.position.y=clamp(y,.55,72);dirty=true;return}
    if(venues[mode]?.ark&&y>16&&(Math.abs(point.x-venues[mode].cam[0])<.01||Math.abs(point.x-arkAerial[0])<.01)){cam.position.y=y;dirty=true;return}
    if(onDeck(point)||climbing(point)||venues[mode]?.thames&&y>12.84){cam.position.y=y;dirty=true;return}
    if(nearSeven(cam.position.x,cam.position.z)&&y<=38.5||venues[mode]?.seven&&y>=38.5){
       cam.position.y=clamp(y,.55,72);dirty=true;return
    }
    let b=this.building
    if(this.mill)y=1.67+4.1*clamp(Math.round((y-1.67)/4.1),0,3)
    else if(b)y=Math.min(y,(b[6]===1?3.6:b[6]*4.1)-.42)
    else if(cam.position.z<=-2&&cam.position.z>=-12)y=Math.min(2.32,y)
    const foot=this.parkHeight
    if(y<foot+.55)y=foot+1.67
    cam.position.y=clamp(y,.55,venues[mode]?.rites?62:this.rites?22.5:venues[mode]?.seven?72:venues[mode]?.mind?55:(mode===showIndex||onShowground(cam.position.x,cam.position.z))?26:20);dirty=true
 },
 pose(){return [cam.position.x,cam.position.z,cam.rotation.x,cam.rotation.y,cam.zoom,cam.position.y]},
 restore(v){
    if(!Array.isArray(v)||v.length!==6||!v.every(Number.isFinite))return
    let [x,z,pitch,yaw,zoom,y]=v
    if((Math.max(Math.abs(x),Math.abs(z))>edge-.28))return
    approach=false;cam.position.x=x;cam.position.z=z;this.raise(y)
    cam.rotation.set(clamp(pitch,-1.56,1.56),yaw,0,'YXZ');cam.zoom=clamp(zoom,(venues[mode]?.thames||venues[mode]?.mind)?.42:mode===showIndex||venues[mode]?.seven||venues[mode]?.rites||this.rites?.68:.78,2.8);dirty=true
    if(ceilingPose(cam.position,pitch)){
       cam.rotation.x=Math.PI/2
       cam.zoom=clamp(zoom,.85,10)
    }
 },
 get isCPU(){return !!software},
 get position(){return cam.position},
 get venue(){return mode},
 get limits(){return layout.limits},
 get light(){return clockMode},
 set light(v){clockMode=v;for(let o of all)o.material.uniforms.clockMode.value=v;dirty=true},
 visit(index,pose=null){
   if(index===5||!venues[index])return
   mode=index;this.sevenTime=0
   let [x,y,z,ry,rx]=venues[index].cam
   cam.position.set(x,y,z);cam.rotation.set(rx,ry,0,'YXZ')
   approach=!!venues[index].seven||!!venues[index].mind||!!venues[index].rites||!!venues[index].saatchi
   cam.zoom=index===15?.8:venues[index].city?.80:venues[index].sky==='film'?.77:venues[index].sky?.78:(venues[index].ark||venues[index].gallery)?.79:venues[index].thames?.815:approach?.79:venues[index].show?overviewZoom:venues[index].skate?.8:1
   if(pose){
     this.restore(pose)
     if(venues[index].saatchi&&yardView.every((q,j)=>Math.abs(q-pose[j])<.00001))approach='yard'
     if((venues[index].seven||venues[index].mind||venues[index].rites||venues[index].saatchi)&&Math.abs(cam.position.z-z)<.001&&Math.abs(cam.position.x-x)<.001&&cam.zoom===.79&&cam.rotation.x===rx)approach=true
   }
   dirty=true;this.render()
 },
 look(dx,dy){
    if(ceilingPose(cam.position,cam.rotation.x))cam.zoom=.79
    approach=false;cam.rotation.y-=dx;cam.rotation.x=clamp(cam.rotation.x-dy,-1.56,1.56);dirty=true
 },
 zoom(delta){
    approach=false
    if(ceilingPose(cam.position,cam.rotation.x))cam.zoom=clamp(cam.zoom*delta,.85,10)
    else cam.zoom=clamp(cam.zoom*delta,(venues[mode]?.thames||venues[mode]?.mind)?.42:mode===showIndex||venues[mode]?.seven||venues[mode]?.rites?.68:.78,2.8)
    dirty=true
 },
 walk(s,f){
    if(ceilingPose(cam.position,cam.rotation.x)){cam.rotation.x=.32;cam.zoom=.79}
    let p=cam.position,t=cam.rotation.y
    let x=p.x+Math.cos(t)*s-Math.sin(t)*f,z=p.z-Math.sin(t)*s-Math.cos(t)*f
    const v=venues[mode]
    if(v?.city&&Math.abs(p.x-v.cam[0])<.01&&Math.abs(p.z-v.cam[2])<.01&&Math.abs(p.y-v.cam[1])<.01){
       this.restore(cityEntry);return
    }
    const T=towers.find(T=>v?.sky===T.id)
    if(T&&Math.abs(p.x-v.cam[0])<.001&&Math.abs(p.z-v.cam[2])<.001&&Math.abs(p.y-v.cam[1])<.001){this.restore(T.entry);return}
    const link=gangwayWalk(p,x,z)
    if(link){
      p.set(link[0],link[2],link[1])
      if(!onGangway(p))mode=this.gallery?galleryIndex:mindIndex
      dirty=true;approach=false;return
    }
    const sky=skyWalk(p,x,z)
    if(sky){
      p.set(sky[0],sky[2],sky[1])
      if(sky[3]&&Math.abs(f)>Math.abs(s))cam.rotation.y-=sky[3]
      dirty=true;return
    }
    if(v?.ark&&p.y>25){this.restore(arkEntry);return}
    if((v?.gallery||v?.ark)&&Math.abs(p.x-v.cam[0])<.001&&Math.abs(p.z-v.cam[2])<.001&&Math.abs(p.y-v.cam[1])<.001){
      this.restore(v.ark?arkEntry:v.paradise?bucketEntry:[gallery.x,-69,.2,0,.79,1.67]);return
    }
    const crossing=arkWalk(p,x,z)||bucketWalk(p,x,z)
    if(crossing){
      p.set(crossing[0],crossing[2],crossing[1])
      if(crossing[3]&&Math.abs(f)>Math.abs(s))cam.rotation.y+=crossing[3]
      dirty=true;return
    }
    if(venues[mode]?.thames&&p.y>12.84){
      this.restore(along(p.x>0?1:-1,p.z< -7?-1:1));return
    }
    const track=trackWalk(p,x,z)
    if(track){p.set(track[0],track[2],track[1]);dirty=true;return}
    // On the first advance the aerial view sweeps round to the start
    // of the walk. Height is maintained until the camera clears the helix.
    if(approach&&venues[mode]?.seven){
      if(Math.abs(s)>.25*Math.abs(f))approach=false
      else{
        const t=clamp((this.sevenTime||0)+f/22,0,1),u=t*t*(3-2*t)
        this.sevenTime=t
        const a=Math.atan2(maxCam[2]-centre[1],maxCam[0]-centre[0]),b=Math.atan2(streetView[1]-centre[1],streetView[0]-centre[0])
        const theta=a+(b-2*Math.PI-a)*u,r0=Math.hypot(maxCam[0]-centre[0],maxCam[2]-centre[1]),r1=Math.hypot(streetView[0]-centre[0],streetView[1]-centre[1])
        const radius=r1+(r0-r1)*(1-u)**2
        p.set(centre[0]+radius*Math.cos(theta),maxCam[1]+(streetView[5]-maxCam[1])*u,centre[1]+radius*Math.sin(theta))
        cam.rotation.set(maxCam[4]+(streetView[2]-maxCam[4])*u,maxCam[3]+(Math.PI*2-maxCam[3])*u,0,'YXZ')
        approach=t<1;dirty=true;return
      }
    }
    const pad=.32
    const overRails=venues[mode]?.digi&&p.y>5&&x> -58.6&&x< -20&&z> -88&&z< -36||venues[mode]?.mind&&p.y>6&&x< -20&&x> -58&&z> -62&&z< -40
    if(!overRails)for(let j=0;j<2;j++)for(let [[ax,az],[bx,bz]] of layout.walls){
      if(x<Math.min(ax,bx)-pad||x>Math.max(ax,bx)+pad||z<Math.min(az,bz)-pad||z>Math.max(az,bz)+pad)continue
      let dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1)
      let ux=x-ax-dx*t,uz=z-az-dz*t,d=Math.hypot(ux,uz)
      if(d<pad&&d>.00001){x+=ux*(pad/d-1);z+=uz*(pad/d-1)}
    }
    const millStep=cityWalk(p,x,z)
    if(millStep){p.set(...millStep);dirty=true;return}
    if(this.mill&&p.y>3.1){x=clamp(x,10.62,30.38);z=clamp(z,9.62,35.38)}
    const last=this.building
    if(venues[mode]?.seven&&p.y>2.35&&p.x< -14&&p.z>52&&!inSeven(p.x,p.z,p.y)&&!last){this.restore(streetView);return}
    if(venues[mode]?.mind&&p.y>40){this.restore(mapViews.door);return}
    if(venues[mode]?.rites&&p.y>47){
       this.restore((p.z< -61.25?alaska.ritesView:ritesView)('door'));return
    }
    if(venues[mode]?.mind&&(approach||p.y>1.67&&p.z> -75&&p.z< -39&&x> -58&&x< -22)){
       const a=clamp((z+71)/25.6,0,1),k=a*a*(3-2*a)
       const ramp=1.67+(mapCam[1]-1.67)*k
       p.y=approach?ramp:Math.min(p.y,ramp)
       if(approach)cam.rotation.x=.06+(mapCam[4]-.06)*k
       if(!a)approach=false
    }else if(approach&&venues[mode]?.digi){
       const a=clamp((x+58.2)/24.2,0,1),k=a*a*(3-2*a)
       p.y=1.67+28.33*k;cam.rotation.x=.38-.67*k
       if(!a)approach=false
    }else if(approach&&venues[mode]?.rites){
       const d=Math.hypot(x+80,z+40.5),a=clamp((d-18.4)/22.226,0,1),k=a*a*(3-2*a)
       p.y=1.67+36.33*k;cam.rotation.x=.099-.65*k
       if(!a)approach=false
    }else if(approach&&venues[mode]?.saatchi){
       const high=approach==='yard'
       const k=clamp((61-z)/(high?39:24),0,1),t=k*k*(3-2*k)
       cam.rotation.x=.028+(high?-.331:.125)*t;cam.zoom=1-(high?.2:.21)*t;p.y=1.67+(high?17.73:.53)*t
       if(!k||Math.abs(63.9-x)>5.3)approach=false
    }
    if(nearPark(x,z)||nearPark(p.x,p.z)){
       const [u,v,h]=skateWalk(layout.park,p,x,z)
       x=u;z=v;p.y=h
    }
    if(!atParadise(x,z)&&!this.paradise&&(this.gallery||atGallery(x,z))){
       const [u,v,h]=galleryWalk(p,x,z)
       x=u;z=v;p.y=h
    }
    if(x< -59&&z< -20){
       if(p.y>2.15&&Math.hypot(p.x+80,p.z+82)>17.6&&Math.hypot(x+80,z+82)<=17.6&&!onBridge(p.x,p.y,p.z))p.y=1.67
       if(p.y>2.15&&Math.hypot(p.x+80,p.z+40.5)>17.6&&Math.hypot(x+80,z+40.5)<=17.6&&!onBridge(p.x,p.y,p.z))p.y=1.67
       const [u,v,h,delta]=pairedWalk(p,x,z)
       // Walking follows the curve. Looking and strafing remain independent.
       if(Math.abs(f)>Math.abs(s))cam.rotation.y-=delta
       x=u;z=v;p.y=h
    }
    if(x>28&&z>63){
       const [u,v,h]=saatchiWalk(p,x,z)
       x=u;z=v;p.y=h
    }
    if(x< -23&&x> -55&&z< -75){
       const [u,v,h]=mapWalk(p,x,z);x=u;z=v;p.y=h
    }
    if(nearSeven(x,z)){
       const [u,v,h,delta]=sevenWalk(p,x,z);x=u;z=v;p.y=h
       if(Math.abs(f)>Math.abs(s))cam.rotation.y-=delta
    }
    p.x=clamp(x,.34-edge,edge-.34)
    p.z=clamp(z,.34-edge,edge-.34)
    if(p.y>2.35&&((last!==(this.building))||(p.z<=-1.8&&p.z>=-12.2)))this.raise(1.67)
    dirty=true
 },
 render(force=false,fast=false){
   if(!ready)return
   let w=root.clientWidth,h=root.clientHeight
   if(!w||!h)return
   if(refreshFilm(cam.position,software?10:25)){tiles[165].needsUpdate=true;software?.invalidate(tiles[165].image);dirty=true}
   if(!force&&!dirty&&oldW===w&&oldH===h&&detail===!fast)return
   detail=!fast;dirty=false;oldW=w;oldH=h
   const ratio=software?(fast?.46:1):Math.min(window.devicePixelRatio||1,fast?1:1.65,Math.sqrt((fast?1250000:3500000)/(w*h)))
   const W=Math.round(w*ratio),H=Math.round(h*ratio)
   cam.aspect=w/h;cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.495,.74/cam.aspect)));cam.fov=Math.min(94,cam.fov)
   // Fit the full width and height on both the iPad and portrait phones.
   const zoom=cam.zoom
   if(ceilingPose(cam.position,cam.rotation.x)){
     const k=Math.tan(cam.fov*Math.PI/360)*2.646
     cam.zoom=zoom*Math.min(k*cam.aspect/23.1,k/11.8)
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.zoom=zoom
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   const level=mapFloor(cam.position.y)
   const inside=this.mind||onGangway(cam.position)||(level===1&&this.gallery&&!this.paradise)
   const showEntry=!inside&&cam.position.z> -78.2&&cam.position.y<5&&cam.position.z< -71&&Math.abs(cam.position.x+39)<4
   this.hanging.update(inside?level:showEntry?0:-1,this.pose())
   for(let m of all){
     m.visible=true
     if(m.unhung||m.mountFloor!==undefined&&inside&&Math.abs(m.mountFloor-level)>1){m.visible=false;continue}
     if(m.userData.key?.startsWith('mtm')){
       const floor=Math.floor(mountNo(m.userData.key)/30)
       const stair=inside&&Math.abs(cam.position.x+39)<4.4&&Math.abs(cam.position.z+86.4)<2.24
       m.visible=m.visible&&(inside?Math.abs(level-floor)<=(stair?1:0):!floor&&cam.position.z> -78.2&&cam.position.y<10&&cam.position.z< -45&&Math.abs(cam.position.x+39)<36)
     }
     if(!m.visible||m.userData.key)continue
     let k=m.userData.k
     if(k.endsWith('grass')&&fast)m.visible=false
     if(fast&&/^m[0-9]+_(car|high)[0-9]/.test(k)&&m.geometry.boundingBox.distanceToPoint(cam.position)>37)m.visible=false
   }
   if(software){
     let visible=all.filter(m=>m.visible&&(m.position.y!==0||frustum.intersectsBox(m.geometry.boundingBox)))
     software.render(cam,visible,W,H,clockMode,fast);return
   }
   if(this.canvas.width!==W||this.canvas.height!==H)renderer.setSize(W,H,false)
   if(!this.floor.visible){
     renderer.setRenderTarget(null);renderer.render(scene,cam);return
   }
   // Render the reflection from the same eye distance below the paving.
   mirrorCam.copy(cam);mirrorCam.position.y*=-1
   mirrorCam.rotation.set(-cam.rotation.x,cam.rotation.y,0,'YXZ')
   mirror.setSize(Math.round(W*.34),Math.round(H*.34))
   this.floor.visible=false
   for(let m of all)m.material.uniforms.resolution.value.set(mirror.width,mirror.height)
   renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam)
   this.floor.visible=true
   for(let m of all)m.material.uniforms.resolution.value.set(W,H)
   this.floor.material.uniforms.mirrorTex.value=mirror.texture
   renderer.setRenderTarget(null);renderer.render(scene,cam)
 }
}
