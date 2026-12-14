import * as T from './three.module.min.js'
import {frames,mountNo,sameSpace} from './mind.js?v=mtm1'
import {bySlot,exhibition} from './catalogue.js'

// Keep the catalogue on the backing board, separate from editable ink.
// Only one storey needs decoded photographs at a time.
export function createHanging(meshes,invalidate,refresh,studio){
 const boards=new Map(),spares=[],active=new Map(),ray=new T.Raycaster()
 const gallery=meshes.filter(m=>{
   const {key,k}=m.userData,i=mountNo(key)
   if(i>=0)boards.set(i,{mesh:m,base:m.material.uniforms.tile.value})
   const extra=k.match(/_spare(\d+)_mind$/)
   if(extra)spares.push([m,+extra[1]])
   return i>=0||!!extra||k.endsWith('_mind')||key?.startsWith('map')
 })
 const custom=i=>{
   const m=boards.get(i)?.mesh
   return !!(m?.changed||m?.material.uniforms.hasInk?.value)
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
     const {mesh,base}=boards.get(i),slot=mesh.material.uniforms.tile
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
     const board=document.createElement('canvas'),size=640
     board.width=board.height=size
     const g=board.getContext('2d')
     g.fillStyle='#fdfdfc';g.fillRect(0,0,size,size)
     if(image){
       const k=(size-42)/Math.max(image.naturalWidth,image.naturalHeight)
       const w=image.naturalWidth*k,h=image.naturalHeight*k
       g.imageSmoothingQuality='high'
       g.drawImage(image,(size-w)/2,(size-h)/2,w,h)
     }else{
       g.fillStyle='#111';g.textAlign='center'
       g.font='800 33px Inter,sans-serif';g.fillText(work.title,320,292,590)
       g.font='24px Inter,sans-serif';g.fillText(work.artist+' × Marc Craig',320,340,580)
       g.font='20px Inter,sans-serif';g.fillText('Tap for details',320,420)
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
   for(const [i,{mesh}] of boards){
     if(!bySlot.has(i)){
       mesh.unhung=exhibition.enabled&&!custom(i)&&!(studio&&level===frames[i].f&&sameSpace(pose,frames[i]))
     }else if(frames[i].f===level&&showing(i)){
       if(!active.has(i))request(i)
       const t=active.get(i).texture
       if(t)mesh.material.uniforms.tile.value=t
     }
   }
   for(const [m,i] of spares)m.unhung=boards.get(i).mesh.unhung
 }
 // Test the frontmost surface, including the stair core and gallery walls.
 // A plaque immediately below a frame is also a touch target.
 function pick(x,y,camera,canvas){
   if(!exhibition.enabled)return
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(x-r.left)/r.width-1,y:1-2*(y-r.top)/r.height},camera)
   const hit=ray.intersectObjects(gallery.filter(m=>m.visible&&ray.ray.intersectsBox(m.geometry.boundingBox)),false)[0]
   if(!hit)return
   const p=hit.point
   for(const [i,{mesh}] of boards){
     if(!mesh.visible||!showing(i))continue
     const {x,z,n,m,f}=frames[i],dx=p.x+39-x,dz=p.z+86.4-z,h=p.y-4.2*f
     if(Math.abs(dx*n+dz*m)>.15)continue
     const across=Math.abs(dx*m-dz*n)
     if((h>.72&&h<2.68&&across<.97)||(h>.39&&h<=.72&&across<.47))return bySlot.get(i)
   }
 }
 return {update,pick,showing,dispose(){for(const i of active.keys())release(i)}}
}
