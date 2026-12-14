// The walkthrough and studio load this same directory, map and camera logic.
// Extra studio actions are supplied by the studio host.
import {venues,arkIndex,cityIndex,galleryIndex,paradiseIndex,mazeIndex,skateIndex,showIndex,saatchiIndex,mindIndex,digiIndex,ritesIndex,sevenIndex,linkIndex,itIndex,gdIndex,cinemaIndex} from './plan.js'
import {map} from './atlas.js?v=link1'
import {exhibits} from './showground.js'
import {cityEntry,inUnit} from './city.js'
import {arkEntry,inArk,bone,bucketEntry} from './crossings.js'
import {mapLanding} from './mind.js?v=link1'
import {landing} from './gallery.js?v=link1'
import {onGangway} from './gangway.js?v=link1'
import {mazeView} from './maze.js'
import {views} from './skate.js'
import {streetView,inSeven} from './max7-walk.js'
import {alaska,chile} from './rites.js'
import {it,goddess,spot} from './sky-route.js'
import {stairView,climbing,onDeck} from './link-route.js'
import {saatchiView,location as room,base,rooms} from './saatchi.js'

export const groups={
 Galleries:[mindIndex,galleryIndex,saatchiIndex,arkIndex,paradiseIndex,sevenIndex,ritesIndex,digiIndex,itIndex,gdIndex,cityIndex],
 Yard:[0,3,mazeIndex,skateIndex,showIndex,1,6,13,12,7,4],
 Rail:[linkIndex,2,8,9,10,16],
 Views:[15,14,cinemaIndex]
}
export const order=Object.values(groups).flat()
const number=i=>String(order.indexOf(i)+1).padStart(2,'0')
const name=i=>({17:'The Ark of Extinction',20:'Chopperchunky Gallery',22:'Pasters Paradise',25:'Scratch My Gallery',27:'Mind the Map',29:'SFVFS Gallery'})[i]||venues[i]?.name||'Yard'
const keywords={0:'ground level street entrance start walking on foot',3:'tunnel viaduct',11:'intercity train locomotive atrium',17:'bones whale leake street animals',18:'tower spiral',19:'tower spiral',20:'glass gangway chopper',22:'bucket roller',24:exhibits.map(e=>e.name).join(' '),25:'saatchi gallery 12 14',26:'chile earthquake spiral earth rites',27:'artworks exhibition woodland water footpath contours summit glass gangway',28:'alaska earthquake spiral earth rites',29:'glass helix shadow liminus',30:'train platform raised track',31:'film video walker panorama atat'}
const eye=1.67
const level=pose=>{const a=pose.slice();a[2]=0;return a}

// Only the two explicitly named aerial views start in mid-air. Elevated
// venues such as the cinema have a walkable deck of their own.
export function entrance(i,E){
 switch(i){
   case mindIndex:return mapLanding(0)
   case galleryIndex:return landing(0)
   case arkIndex:return arkEntry
   case paradiseIndex:return bucketEntry
   case cityIndex:return cityEntry
   case itIndex:return it.entry
   case gdIndex:return goddess.entry
   case sevenIndex:return streetView
   case saatchiIndex:return saatchiView('hall0')
   case digiIndex:case ritesIndex:{
     const a=(i===digiIndex?alaska:chile).ritesView('door')
     a[5]=eye
     return a
   }
   case linkIndex:return stairView(-1)
   case showIndex:return [-11.43,65.3,.085,Math.PI,.87,eye]
   case mazeIndex:return mazeView(E.maze,'east')
   case skateIndex:return views[1][2]
   default:return null
 }
}
export function walkingView(E){
 const p=E.position,i=E.venue,cam=venues[i]?.cam
 const view=level(E.pose())
 const atOverview=cam&&cam[1]>2&&Math.hypot(p.x-cam[0],p.z-cam[2])<.1
 const atEntry=id=>[id,level(entrance(id,E)||[p.x,p.z,0,view[3],1,eye])]
 if((i===14||i===15)&&p.y>17)return [0,[-1.6,22,0,-.045,1,eye]]
 if(atOverview&&i!==cinemaIndex)return atEntry(i)
 if(i===mazeIndex&&p.y>17)return atEntry(i)
 if(i===mindIndex&&p.y>21)return atEntry(i)
 if(i===arkIndex&&p.y>16)return atEntry(i)
 if(i===linkIndex&&p.y>12.8)return atEntry(i)
 if(i===sevenIndex&&p.y>38.5)return atEntry(i)
 if((i===digiIndex||i===ritesIndex)&&p.y>24)return atEntry(i)
 if(i===saatchiIndex&&!E.saatchi&&p.y>2)return atEntry(i)
 // Preserve stairs, upper storeys, ramps, train platforms and glass walks.
 // Keeping the current yaw also lets a visitor level a tilted view in place.
 if(E.mind||onGangway(p)||E.gallery||E.mill||inUnit(p)||spot(p)!==null||
   inArk(p.x,p.z)||bone(p)||climbing(p)||onDeck(p)||inSeven(p.x,p.z,p.y))return [i,view]
 if(E.saatchi){
   const a=room(E.pose())
   if(a?.room)view[5]=base[a.i]+eye
   return [i,view]
 }
 if(E.rites){
   if(Math.abs(p.y-5.34)<.01&&Math.abs(p.x+80)<.1)view[5]=eye
   return [i,view]
 }
 if(p.y>3&&[mindIndex,digiIndex,ritesIndex,sevenIndex,paradiseIndex,galleryIndex,itIndex,gdIndex].includes(i))return atEntry(i)
 view[5]=eye+E.parkHeight
 return [i,view]
}

export function createNavigation({E,icon,visit,stop,update,showMenu,closePop,levelGuide,hasGuide,here,bridge,tours,extras}){
 const by=id=>document.getElementById(id)
 const dialog=document.createElement('dialog')
 dialog.id='yardDirectory'
 dialog.setAttribute('aria-labelledby','yardDirectoryTitle')
 document.body.append(dialog)
 const done=()=>{if(dialog.open)dialog.close();closePop()}
 const go=i=>{done();visit(i,entrance(i,E))}
 const walk=()=>{
   done();stop()
   const [i,pose]=walkingView(E)
   if(i===E.venue){E.restore(pose);update()}
   else visit(i,pose)
 }
 const walkLabels=[
   ['The glass bridges','ITVOIDS to Scratch My Gallery'],
   ['The bone bridges','Thameslink through the Ark'],
   ['Two spirals','Valdivia to Anchorage'],
   ['The SFVFS helix','Climb the glass circles'],
   ['Bucket to roller','Through Pasters Paradise'],
   ['Along Thameslink','Walk the length of the train']
 ]
 function open(initial='All'){
   stop();closePop()
   if(dialog.open){dialog.close();return}
   const locationId=here()
   const current=order.includes(locationId)?locationId:null
   const tabs=['All',...Object.keys(groups),'Walks']
   const headings=tabs.map(key=>'<button data-section="'+key+'" aria-pressed="false">'+key+'</button>').join('')
   const lists=Object.entries(groups).map(([group,ids])=>'<section data-area="'+group+'"><h3>'+group+'</h3>'+ids.map(i=>
     '<button data-spot="'+i+'" '+(current===i?'aria-current="location"':'')+'><b>'+number(i)+'</b><span>'+name(i)+'</span>'+icon(current===i?'MapPin':'ChevronRight')+'</button>').join('')+'</section>').join('')
   const trips=walkLabels.map(([title,detail],i)=>'<button data-ride="'+i+'">'+icon('Footprints')+'<span>'+title+'<small>'+detail+'</small></span>'+icon('ChevronRight')+'</button>').join('')
   dialog.innerHTML=`
    <div class="ydTop"><h2 id="yardDirectoryTitle">Go to</h2><label>${icon('Search')}<input type="search" aria-label="Find a place" placeholder="Find a place" id="findVenue" autocomplete="off" spellcheck="false"></label><button id="togglePlan">${icon('Map')}Map</button><button id="closeDir" aria-label="Close menu">${icon('X')}</button></div>
    <div class="ydTabs">${headings}</div>
    <div class="ydBody">
      <div class="ydList">${lists}<section data-area="Walks"><h3>Guided walks</h3>${trips}</section><p id="noVenue" hidden>No matches. Try another name.</p></div>
      <div class="ydPlan">${map(E,extras?.bookmark(),{plots:extras?.plots()||[]})}<div id="pinLabel"></div></div>
    </div>
    <div class="ydShortcuts"><button id="yardGround">${icon('Footprints')}Ground level</button><button id="yardLink">${icon('ArrowLeft')}Glass gangway</button>${extras?.tools()||''}</div>`
   const all=q=>Array.from(dialog.querySelectorAll(q))
   const rows=all('[data-spot]'),pins=all('.pin[data-to]'),rides=all('[data-ride]')
   const query=by('findVenue'),list=dialog.querySelector('.ydList')
   let group=initial
   const select=i=>{
     for(const b of rows)b.classList.toggle('ydFocus',+b.dataset.spot===i)
     for(const p of pins)p.classList.toggle('ydFocus',+p.dataset.to===i)
     by('pinLabel').textContent=i==null?'Tap a number to visit':number(i)+'   '+name(i)+(i===current?'   ·   Here':'')
   }
   function filter(){
     const terms=query.value.trim().toLowerCase().split(/\s+/)
     const match=title=>terms.every(t=>title.toLowerCase().includes(t))
     const visible=i=>(group==='All'||groups[group]?.includes(i))&&match(name(i)+' '+number(i)+' '+(keywords[i]||''))
     for(const b of rows)b.hidden=!visible(+b.dataset.spot)
     for(const r of rides)r.hidden=!(group==='Walks'||group==='All'&&terms[0])||!match(walkLabels[+r.dataset.ride].join(' ')+' guided walk')
     for(const s of all('[data-area]'))s.hidden=!s.querySelector('button:not([hidden])')
     for(const p of pins){
       const active=group==='Walks'||visible(+p.dataset.to)
       p.classList.toggle('ydDim',!active)
       p.setAttribute('tabindex',active?'0':'-1')
       p.setAttribute('aria-disabled',String(!active))
     }
     for(const b of all('[data-section]'))b.setAttribute('aria-pressed',String(b.dataset.section===group))
     list.scrollTop=0
     const first=rows.find(b=>!b.hidden)
     by('noVenue').hidden=!!first||rides.some(b=>!b.hidden)
     select(current!==null&&visible(current)?current:first?+first.dataset.spot:null)
   }
   const mobilePlan=show=>{
     dialog.classList.toggle('ydMapOpen',show)
     by('togglePlan').innerHTML=show?icon('List')+'List':icon('Map')+'Map'
   }
   for(const b of rows){
     const i=+b.dataset.spot
     b.onclick=()=>go(i)
     b.onpointerenter=b.onfocus=()=>select(i)
   }
   for(const p of pins){
     const i=+p.dataset.to
     p.querySelector('text').textContent=number(i)
     p.setAttribute('role','button')
     p.setAttribute('aria-label','Map · '+name(i))
     p.onclick=()=>{if(!p.classList.contains('ydDim'))go(i)}
     p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();p.onclick()}}
     p.onpointerenter=p.onfocus=()=>select(i)
   }
   for(const b of all('[data-section]'))b.onclick=()=>{
     group=b.dataset.section
     query.value=''
     mobilePlan(false);filter()
   }
   for(const b of rides)b.onclick=()=>{done();tours[+b.dataset.ride]()}
   query.oninput=()=>{group='All';mobilePlan(false);filter()}
   query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();list.querySelector('button:not([hidden])')?.click()}}
   by('togglePlan').onclick=()=>mobilePlan(!dialog.classList.contains('ydMapOpen'))
   by('closeDir').onclick=done
   by('yardGround').onclick=()=>go(0)
   by('yardLink').onclick=()=>{done();bridge()}
   extras?.bind(dialog,done)
   filter();mobilePlan(false)
   const focusTarget=matchMedia('(pointer: coarse)').matches?by('closeDir'):query
   focusTarget.autofocus=true
   dialog.showModal()
 }
 dialog.onclick=e=>{
   if(e.target!==dialog)return
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)done()
 }
 dialog.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();done()}
   e.stopPropagation()
 }
 function height(){
   stop()
   const info=E.saatchi&&room(E.pose())
   const b=E.building,foot=info?base[info.i]:E.parkHeight,p=E.position
   const h=info?.room?rooms.find(a=>a.id===info.room).h-.22:extras?.ceiling()??(b?(b[6]===1?3.6:b[6]*4.1)-.42:p.z<=-2&&p.z>=-12?2.32:(E.venue===showIndex?26:20)-foot)
   const guide=hasGuide()
   const overhead=(E.venue===14||E.venue===15)&&p.y>17
   const slider=!E.mill&&!overhead&&(!guide||info?.room||E.venue===showIndex||E.venue===skateIndex)&&p.y-foot<=h+.001
   let html='<div class="ydHeight">'
   if(slider)html+='<label for="viewHeight">Eye height <output id="eyeValue">'+(p.y-foot).toFixed(2)+' m</output></label><input id="viewHeight" aria-label="Eye height" type="range" min=".55" max="'+h+'" step=".01" value="'+(p.y-foot)+'">'
   html+='<button class="accent" id="normalView">'+icon('Eye')+'Walk height</button>'
   if(guide)html+='<button class="outline" id="chooseFloor">'+icon('Layers')+'Floors &amp; views</button>'
   if(E.mill)for(let n=0;n<4;n++)html+='<button class="outline" data-mill-level="'+n+'">'+(n?'Level '+(n+1):'Ground floor')+'</button>'
   html+='<button id="toGround">'+icon('Footprints')+'Ground level</button></div>'
   showMenu('heights','Height and floors',html,'right ydLift')
   by('normalView').onclick=walk
   by('toGround').onclick=()=>go(0)
   if(guide)by('chooseFloor').onclick=()=>{closePop();levelGuide()}
   for(const b of document.querySelectorAll('[data-mill-level]'))b.onclick=()=>{E.raise(eye+4.1*Number(b.dataset.millLevel));closePop();update()}
   if(slider)by('viewHeight').oninput=e=>{
     E.raise(+e.target.value+foot)
     by('eyeValue').textContent=(E.position.y-foot).toFixed(2)+' m'
     update(true)
   }
 }
 return {open,go,walk,height,get active(){return dialog.open}}
}
