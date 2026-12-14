import * as T from './three.module.min.js'
import {frames,mountNo,sameSpace,opening,centreY,tabWidth,tabHeight,tabDrop} from './mind.js?v=link1'
import {bySlot,exhibition} from './catalogue.js?v=link1'

// Work in world coordinates so both the GPU and portable renderer see
// the same edges, depth, bounds and touch targets. The original vertices
// and studio paint coordinates remain available for local work.
function part(mesh){
 const {position,uv}=mesh.geometry.attributes
 return {mesh,points:position.array.slice(),tex:uv.array.slice()}
}
function fit(mount,live,width=opening,height=opening){
 if(mount.live===live&&mount.width===width&&mount.height===height)return
 Object.assign(mount,{live,width,height})
 const {x,z,n,f,i}=mount.frame,axis=n?2:0,c=n?z-86.4:x-39,mid=f*4.2+centreY
 const insetX=(opening-width)/2,insetY=(opening-height)/2
 mount.tabY=mid-tabDrop+insetY
 for(const piece of [mount.board,mount.trim,mount.tab]){
   const {mesh,points,tex}=piece
   const g=mesh.geometry,{position,uv}=g.attributes,p=position.array
   for(let j=0;j<p.length;j+=3){
     if(piece===mount.tab){
       // A local image has no shop action. Use only the numbered half.
       p[j+axis]=c+(points[j+axis]-c)*(live?1:.32)
       p[j+1]=mount.tabY+(points[j+1]-mid+tabDrop)*(live?1:.64)
     }else{
       p[j+axis]=points[j+axis]-Math.sign(points[j+axis]-c)*insetX
       p[j+1]=points[j+1]-Math.sign(points[j+1]-mid)*insetY
     }
   }
   if(piece===mount.tab){
     for(let j=0;j<tex.length;j+=2)uv.array[j]=live?tex[j]:i%10*.05+tex[j]*.5
     uv.needsUpdate=true
   }
   position.needsUpdate=true
   g.computeBoundingBox();g.computeBoundingSphere()
 }
}

export function createHanging(meshes,invalidate,refresh,studio){
 const boards=new Map(),spares=[],active=new Map(),ray=new T.Raycaster()
 const gallery=meshes.filter(m=>{
   const {key,k,mat}=m.userData,frame=mountNo(key)
   const trim=k.match(/_case(\d+)_mind$/),extra=k.match(/_spare(\d+)_mind$/)
   const i=trim?+trim[1]:frame
   if(i>=0){
     if(!boards.has(i))boards.set(i,{frame:frames[i]})
     const mount=boards.get(i)
     if(frame>=0){
       mount.board=part(m)
       mount.base=m.material.uniforms.tile.value
     }else{
       mount[mat===80?'trim':'tab']=part(m)
       m.mountFloor=frames[i].f
     }
   }
   if(extra)spares.push([m,+extra[1]])
   return i>=0||!!extra||k.endsWith('_mind')||key?.startsWith('map')
 })
 function custom(i){
   const m=boards.get(i).board.mesh
   return !!(m.changed||m.material.uniforms.hasInk?.value)
 }
 function showing(i){return exhibition.enabled&&bySlot.has(i)&&!custom(i)}
 function release(i){
   const entry=active.get(i)
   if(!entry)return
   active.delete(i)
   if(entry.loading){
     entry.loading.onload=entry.loading.onerror=null
     entry.loading.removeAttribute('src')
   }
   if(entry.texture){
     const {board,base}=boards.get(i),slot=board.mesh.material.uniforms.tile
     if(slot.value===entry.texture)slot.value=base
     invalidate(entry.texture.image)
     entry.texture.dispose()
   }
 }
 function request(i){
   const work=bySlot.get(i),photo=new Image(),entry={loading:photo}
   active.set(i,entry)
   photo.crossOrigin='anonymous'
   photo.decoding='async'
   photo.referrerPolicy='no-referrer'
   function finish(image){
     if(active.get(i)!==entry)return
     entry.loading=null
     const board=document.createElement('canvas'),size=720,pad=32
     // Fit the entire photograph inside the same-width mat on all sides.
     const scale=image?(size-2*pad)/Math.max(image.naturalWidth,image.naturalHeight):1
     const w=image?Math.round(image.naturalWidth*scale):size-2*pad
     const h=image?Math.round(image.naturalHeight*scale):size-2*pad
     board.width=w+2*pad;board.height=h+2*pad
     entry.width=opening*board.width/size;entry.height=opening*board.height/size
     const g=board.getContext('2d')
     g.fillStyle='#fffefa';g.fillRect(0,0,board.width,board.height)
     if(image){
       g.imageSmoothingQuality='high'
       g.fillStyle='#b9b8b3';g.fillRect(pad-2,pad-2,w+4,h+4)
       g.fillStyle='#807f7b';g.fillRect(pad-1,pad-2,w+2,2)
       g.drawImage(image,pad,pad,w,h)
       const shade=g.createLinearGradient(0,0,0,11)
       shade.addColorStop(0,'#0004');shade.addColorStop(1,'#0000')
       g.fillStyle=shade;g.fillRect(0,0,board.width,12)
     }else{
       g.fillStyle='#111';g.textAlign='center'
       g.font='800 33px Inter,sans-serif';g.fillText(work.title,360,332,640)
       g.font='24px Inter,sans-serif';g.fillText(work.artist+' × Marc Craig',360,380,640)
       g.font='20px Inter,sans-serif';g.fillText('Tap the hand for details',360,460)
     }
     entry.texture=new T.CanvasTexture(board)
     entry.texture.anisotropy=4
     refresh()
   }
   photo.onload=()=>finish(photo)
   photo.onerror=()=>{photo.onerror=()=>finish(null);photo.src=work.image(150)}
   photo.src=work.image(800)
 }
 let lastLevel=null,lastEnabled=true
 function update(level,pose){
   if(lastLevel===-1&&level===-1&&lastEnabled===exhibition.enabled)return
   lastEnabled=exhibition.enabled;lastLevel=level
   for(const i of active.keys())if(frames[i].f!==level||!showing(i))release(i)
   for(const [i,mount] of boards){
     const {frame,board,trim,tab}=mount,live=showing(i)
     const empty=exhibition.enabled&&!bySlot.has(i)&&!custom(i)&&
       !(studio&&level===frame.f&&sameSpace(pose,frame))
     board.mesh.unhung=trim.mesh.unhung=tab.mesh.unhung=empty
     if(frame.f===level&&live){
       if(!active.has(i))request(i)
       const entry=active.get(i)
       if(entry.texture)board.mesh.material.uniforms.tile.value=entry.texture
     }
     const photo=active.get(i)
     if(!live||mount.live!==live||photo?.texture)fit(mount,live,photo?.width,photo?.height)
   }
   for(const [m,i] of spares)m.unhung=boards.get(i).board.mesh.unhung
 }
 // The first visible surface blocks taps through walls or stairs. Give
 // the sign extra touch area as the viewer steps back from the wall.
 function pick(x,y,camera,canvas){
   if(!exhibition.enabled)return
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(x-r.left)/r.width-1,y:1-2*(y-r.top)/r.height},camera)
   const hit=ray.intersectObjects(gallery.filter(m=>m.visible&&ray.ray.intersectsBox(m.geometry.boundingBox)),false)[0]
   if(!hit)return
   const p=hit.point
   const touch=Math.min(.40,44*hit.distance/(r.height*camera.projectionMatrix.elements[5]))
   for(const [i,mount] of boards){
     if(!mount.board.mesh.visible||!mount.live)continue
     const {x,z,n,m,f}=mount.frame,dx=p.x+39-x,dz=p.z+86.4-z
     if(Math.abs(dx*n+dz*m)>.16)continue
     const across=Math.abs(dx*m-dz*n)
     const onFrame=Math.abs(p.y-f*4.2-centreY)<mount.height/2+.09&&across<mount.width/2+.09
     const onHand=Math.abs(p.y-mount.tabY)<Math.max(touch,tabHeight/2+.09)&&across<tabWidth/2+Math.max(.12,touch-.15)
     if(onHand||onFrame)return bySlot.get(i)
   }
 }
 return {update,pick,showing,dispose(){for(const i of active.keys())release(i)}}
}
