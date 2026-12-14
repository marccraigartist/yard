import {onGangway,fromMap,fromChopper} from './gangway.js?v=link1'
import {createGuide} from './exhibition.js?v=link1'
import {works} from './catalogue.js?v=link1'
import {cityIndex} from './plan.js'
import {unitStop,cityView,cityEntry,inUnit,atCity,cityLabel,floorNames,sideView,railHall,loft} from './city.js'
import {cars,carView,cabView,stairView,crossView,onDeck,climbing,inStairs,trackLabel,passView,passDuration} from './link-route.js'
import {inSeven,room7,streetView,diskView,thresholdView,shadowView,peakView,names7,landmarks,ride7,duration7} from './max7-walk.js'
import {inAlaska,onBridge,bridgeViews,routeView,routeLength,crossStart,crossEnd} from './digitapolis.js'
import {mtmTitle,mapStair,guidePlan,byMap,mapViews,mapLanding,frames,mapFloor,sheet,levelName} from './mind.js?v=link1'
import {atRites,underShell,ritesView,alaska,chile} from './rites.js'
import {galleryPlan,title as saTitle,location as saLocation,saatchiView,stops,floors as saFloors,rooms} from './saatchi.js'
import {map} from './atlas.js?v=link1'
import {atExhibitPose,exhibits,onShowground,exhibitView} from './showground.js'
import {insideMaze,mazeView} from './maze.js'
import {floorOf,gallery,paradise,onPlaza,levelLabel,levels,landing} from './gallery.js?v=link1'
import {views,nearPark} from './skate.js'
import {inArk,bone,arkEntry,arkAerial,trackEnd,scratchEnd,bucketEntry,toRoller,rollerView,exitView,boneTour,pasteTour} from './crossings.js'
import {arkIndex,galleryIndex,skateIndex,paradiseIndex,mazeIndex,showIndex,saatchiIndex,ritesIndex,mindIndex,digiIndex,sevenIndex,linkIndex} from './plan.js'
import icons from './icons.js'
import {engine as E,venues,clamp} from './engine.js?v=link1'
import {itIndex,gdIndex,cinemaIndex} from './plan.js'
import {spot as skySpot,it,goddess,towers,links,closest,movie,windowView,guided,durationSky,roomView,bridgeView} from './sky-route.js'
import {spiralRide} from './tower-spiral.js'
import {toggleFilm,filmPaused} from './sky-film.js'
const $=id=>document.getElementById(id),Q=(q,r=document)=>Array.from(r.querySelectorAll(q))
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(icons[name]||icons.Box)+'</svg>'
Q('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
const on=(id,f)=>$(id).onclick=f
const touch=matchMedia('(pointer: coarse)').matches
const loc=()=>({view:E.pose(),spot:E.venue})
function atPark(){
 const {x,z}=E.position
 if(E.gallery||atMaze()||secondGallery())return false
 return nearPark(x,z)||E.venue===skateIndex&&x>=50&&z>=-84&&z< -13.1
}
function atMaze(){
 const {x,z}=E.position
 if(E.gallery)return false
 if(insideMaze(E.maze,x,z,.46))return true
 if(E.venue!==mazeIndex)return false
 return x>=gallery.x-6&&x<paradise.x-.5&&(z<=-66||E.position.y>17&&z< -15)
}
function secondGallery(){
 const {x,z}=E.position
 return E.paradise||onPlaza(x,z)||E.venue===paradiseIndex&&x>57&&(z< -81||E.position.y>9&&z< -55)||E.position.y>2.1&&Math.hypot(x-66.65,z+89.6)<8.38
}
function atShow(){
 const {x,z}=E.position
 return (onShowground(x,z)||E.venue===showIndex&&z>49&&x>-46.4&&x<22)
}
function atSaatchi(){
 const {x,z}=E.position
 return E.saatchi||!E.building&&(Math.abs(x-63.9)<8.2&&z>57&&z<66.6||
      E.venue===saatchiIndex&&z>19&&z<66.6&&x>51&&x<76)
}
function atDigi(){
 const {x,y,z}=E.position
 if(onBridge(x,y,z)||inAlaska(x,y,z))return true
 if(alaska.underShell(E.pose()))return true
 return E.venue===digiIndex&&!atRites(x,z,y)&&!E.building&&x< -22&&z< -26
}
function pairLabel(x,y,z){
 if(onBridge(x,y,z))return 'Glass corridor'
 if(atDigi()&&y<47&&!alaska.atRites(x,z,y))return 'Two spirals'
 return (atDigi()?alaska:chile).ritesLabel(x,y,z)
}
function atEarth(){
 const {x,y,z}=E.position
 return atDigi()||atRites(x,z,y)||E.venue===ritesIndex&&!E.building&&x< -34&&z< -14&&z> -66
}
function atLink(){
 const p=E.position
 return onDeck(p)||climbing(p)||inStairs(p.x,p.z)&&p.y<2.25||E.venue===linkIndex&&p.y>12.84
}
function atSeven(){
 const {x,y,z}=E.position
 return inSeven(x,z,y)||E.venue===sevenIndex&&z>46&&(x< -14&&y>20||x< -56&&!E.building)
}
function atMap(){
 if(onGangway(E.position))return false
 const {x,z}=E.position
 return E.mind||!E.building&&!E.gallery&&(byMap(x,z)||E.venue===mindIndex&&x> -59&&x< -20&&z< -39)
}
const currentSheet=()=>E.mind?mapFloor(E.position.y):0
function focusMount(i){
 const view=frames[(i+150)%150].view.slice()
 const {clientWidth:w,clientHeight:h}=E.canvas
 // Allow space for the floor selector, the hand and the lower controls.
 // The full surround is 1.97m wide and the whole display is 2.48m high.
 const margin=innerHeight<=530?69:w<=600?162:89
 const half=Math.min(Math.tan(47*Math.PI/180),Math.max(.495,.74*h/w))
 view[4]=clamp(Math.min(half*(1-2*margin/h)/.49,half*w/h*2.08),.42,1.25)
 visit(mindIndex,view)
}
const enterMap=()=>visit(mindIndex,mapLanding(0))
const mapGuide=createGuide(E,enterMap,focusMount,clearInput)
function atSky(){
 const p=E.position,s=skySpot(p)
 if(s!==null)return s
 const T=towers.find(T=>Math.abs(p.x-T.cam[0])<.02&&Math.abs(p.z-T.cam[2])<.02&&p.y>9||Math.hypot(p.x-T.entry[0],p.z-T.entry[1])<5.4&&p.y<3)
 return T?.id??null
}
function skyLabel(s){
 if(typeof s==='number')return links[s].label
 if(s==='film')return 'Screening room'
 const T=s==='gd'?goddess:it
 if(skySpot(E.position)===null)return 'Gallery guide'
 const j=closest(T,E.position.y),h=E.position.y-1.67
 if(Math.abs(T.levels[j]-h)>.06){
   const k=T.levels.findIndex(y=>y>h)
   if(k>0)return 'Spiral · '+k+' / '+(k+1)
 }
 return 'Level '+(j+1)+' of '+T.levels.length
}
function atArk(){
 const p=E.position
 return inArk(p.x,p.z)||bone(p)||E.venue===arkIndex&&(p.x>55&&p.x<99&&p.z>8&&p.z<60||p.y>16&&p.x>=38&&p.z<34)
}
function arkLabel(){
 const {x,y,z}=E.position
 if(bone(E.position))return z<13.2?'Rail bridge':'Gallery 12 bridge'
 return inArk(x,z)?['Land · 01','Sky · 02','Ocean · 03'][clamp(Math.round((y-1.67)/4.55),0,2)]:'Gallery guide'
}
const whaleView=[85.58,34.5,Math.PI/2,-Math.PI/2,1,10.77]
function resetJoy(){joystick={s:0,f:0,id:null};$('thumb').style.transform=''}
function joystickMove(e){
 if(e.pointerId!==joystick.id)return
 let r=$('joystick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 let m=Math.max(r.width*.333,Math.hypot(x,y));joystick.s=x/m;joystick.f=-y/m
 $('thumb').style.transform='translate('+joystick.s*r.width*.235+'px,'+-joystick.f*r.width*.235+'px)'
}

let joystick={s:0,f:0,id:null}, keys=new Set(),press=new Map(),last=0,fastUntil=0,trip=null,here=15
const stack=[],panel=$('panel')
const groups={
 Galleries:[20,28,26,18,19,27,22,25,29,17,11],
 Yard:[3,4,1,0,13,7,23,12,21,6,24],
 Rail:[2,10,9,16,30,8],
 Views:[15,31,14]
}
const order=Object.values(groups).flat()
const aerial=()=>[14,15].includes(E.venue)&&E.position.y>17
function identify(){
 const p=E.position,v=E.venue
 if(onGangway(p))return [galleryIndex,'Choose direction','Glass gangway']
 if(aerial())return [v]
 const s=atSky()
 if(v===mazeIndex&&atMaze()&&p.x<=58.5)return [mazeIndex,'Maze views']
 if(atCity(p))return [cityIndex,cityLabel(p)]
 if(s!==null)return [s==='film'||s===3?cinemaIndex:s==='gd'||s===1||s===2?gdIndex:itIndex,skyLabel(s)]
 if(atArk())return [arkIndex,arkLabel()]
 if(atLink())return [linkIndex,trackLabel(p)]
 if(atSeven())return [sevenIndex,room7(E.pose())]
 if(atMap())return [mindIndex,E.mind?levelName(currentSheet())+' · '+sheet[currentSheet()]:'Gallery guide']
 if(atEarth())return [atDigi()?digiIndex:ritesIndex,pairLabel(p.x,p.y,p.z)]
 if(atSaatchi())return [saatchiIndex,saLocation(E.pose())?.label||'Gallery rooms']
 if(secondGallery())return [paradiseIndex,p.x>81.4&&p.z< -81?(p.y<2?'Roller exit':'Roller gallery'):p.x>73.48&&p.z< -86?'Glass handle':E.gallery?levelLabel(p.y):'Gallery guide']
 if(E.gallery||Math.abs(p.x-gallery.x)<10&&p.z>=gallery.z&&p.z< -48&&(v===galleryIndex||p.z< -58))return [galleryIndex,E.gallery?levelLabel(p.y):'Gallery guide']
 if(atShow())return [showIndex,'Vehicle views']
 if(atMaze())return [mazeIndex,'Maze views']
 if(atPark())return [skateIndex,'Park views']
 if(E.mill)return [13,'Level '+(1+Math.round((p.y-1.67)/4.1))+' of 4']
 const cam=venues[v].cam
 if(Math.hypot(cam[0]-p.x,cam[2]-p.z)<.5)return [v,groups.Galleries.includes(v)?'Gallery guide':v===6?'Mill floors':null]
 const near=order.filter(i=>venues[i].cam[1]<2.1&&![13,11,31].includes(i))
 const distance=i=>Math.hypot(venues[i].cam[0]-p.x,venues[i].cam[2]-p.z)
 const closestPlace=near.sort((a,b)=>distance(a)-distance(b))[0]
 return [distance(closestPlace)<10?closestPlace:0,null,E.building?.[1]]
}
function hud(){
 const [i,label,building]=identify()
 here=i
 const name=building||venues[i].name
 if($('place').textContent!==name)$('place').textContent=name
 mapGuide.hud(i===mindIndex&&!trip)
 $('level').hidden=!label||!!trip
 if(label&&$('floor').textContent!==label)$('floor').textContent=label
 $('previous').hidden=!stack.length||!!trip
 $('player').hidden=!trip
 $('walkPrompt').hidden=!!trip
 $('ground').hidden=!aerial()
}
function clearInput(){keys.clear();press.clear();resetJoy()}
function dismiss(){closePop();if(panel.open)panel.close()}
function visit(i,pose=null,remember=true){
 if(!order.includes(i))return
 dismiss()
 if(remember&&E.venue!==i){
   const origin=loc()
   if(i===mindIndex)mindPoint=origin
   if(i===galleryIndex||i===paradiseIndex)galleryPoint=origin
   if(i===showIndex)showPoint=origin
   if(i===mazeIndex)mazePoint=origin
   if(i===skateIndex)parkPoint=origin
   if(i===sevenIndex)sevenPoint=origin
   if(i===saatchiIndex)saatchiPoint=origin
   if(venues[i].rites&&!venues[E.venue].rites)ritesPoint=origin
 }
 if(remember){stack.push(loc());if(stack.length>30)stack.shift()}
 trip=null
 E.visit(i,pose)
 hud()
}
function groundLevel(){visit(0)}
function back(){const prev=stack.pop();if(prev)visit(prev.spot,prev.view,false)}
function leave(){if(trip){trip=null;hud()}}
function player(){
 $('tourname').textContent=trip.name
 $('play').setAttribute('aria-label',trip.paused?'Resume walk':'Pause walk')
 $('play').innerHTML=icon(trip.paused?'Play':'Pause')
 $('seek').value=Math.round(1000*trip.t/trip.duration)
}
function begin(name,i,duration,view){
 visit(i,view(0))
 trip={name,duration,view,t:0,paused:false}
 player();hud()
}
function skyWalkTour(reverse=false){begin('The glass bridges',reverse?saatchiIndex:itIndex,durationSky,t=>guided(t,reverse))}
function pairedTour(from=0,to=routeLength){
 const dir=Math.sign(to-from)
 const duration=Math.abs(to-from)/(Math.abs(to-from)<=crossEnd-crossStart?2.3:4.2)
 begin(from===crossStart?'Glass corridor':'Two spirals',digiIndex,duration,t=>routeView(from+(to-from)*t/duration,dir))
}
function sevenTour(){begin('The SFVFS helix',sevenIndex,duration7,ride7)}
function trainTour(s=1){begin('Along Thameslink',linkIndex,passDuration,t=>passView(t,s))}
function newWalk(which){
 if(which==='paste')begin('Bucket to roller',paradiseIndex,49,pasteTour)
 else begin('The bone bridges',arkIndex,31,t=>boneTour(t/31,which==='reverse'))
}
function openPanel(name,html,type=''){
 closePop()
 clearInput()
 panel.className=type
 panel.innerHTML='<div class="caption"><h2 id="heading">'+name+'</h2><button id="close" aria-label="Close">'+icon('X')+'</button></div>'+html
 on('close',dismiss)
 if(!panel.open)panel.showModal()
 else $('close').focus()
}
panel.onclick=e=>{if(e.target===panel){
 const r=panel.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
}}
panel.addEventListener('close',clearInput)
function dialogMenu(name,sections,detail=''){
 const actions=[]
 let html='<div class="scroll">'+(detail?'<p>'+detail+'</p>':'')
 for(const [label,items] of sections){
   const active=items.filter(Boolean)
   if(!active.length)continue
   if(label)html+='<h3>'+label+'</h3>'
   html+='<div class="options">'+active.map(([text,run,sub])=>{
     actions.push(run)
     return '<button data-act="'+(actions.length-1)+'">'+(sub?icon('Footprints'):'')+'<span>'+text+(sub?'<small>'+sub+'</small>':'')+'</span>'+icon('ChevronRight')+'</button>'
   }).join('')+'</div>'
 }
 openPanel(name,html+'</div>',detail?'detail':'')
 Q('[data-act]',panel).forEach(b=>b.onclick=()=>{dismiss();actions[b.dataset.act]()})
}
function walks(){
 dialogMenu('Guided walks',[['',[
 ['The glass bridges',()=>skyWalkTour(),'ITVOIDS to Scratch My Gallery'],
 ['The bone bridges',()=>newWalk('forward'),'Thameslink through The Ark of Extinction'],
 ['Two spirals',()=>pairedTour(),'DIGITOPOLIS · Valdivia to Anchorage'],
 ['The SFVFS helix',sevenTour,'Climb the three glass circles'],
 ['Bucket to roller',()=>newWalk('paste'),'Through Pasters Paradise'],
 ['Along Thameslink',()=>trainTour(),'Follow the full length of the train']
 ]]],'Pause anywhere or start walking to explore on your own.')
}
const button=(id,i,label,cl='outline')=>'<button class="'+cl+'" id="'+id+'">'+icon(i)+label+'</button>'
const closeTitle=t=>'<div class="title"><h2>'+t+'</h2><button class="close" aria-label="Close">'+icon('X')+'</button></div>'
const pop=$('pop')
let menu='',galleryPoint,showPoint,mindPoint,mazePoint,parkPoint,sevenPoint,saatchiPoint,ritesPoint
function closePop(){pop.hidden=true;menu=''}
function showMenu(m,title,body,cl=''){
 clearInput()
 pop.innerHTML=closeTitle(title)+body;pop.hidden=false;pop.className='glass '+cl;pop.scrollTop=0;menu=m
 pop.querySelector('.close').onclick=closePop
}
// Widen the arrival shot on landscape screens, leaving the overhead
// sign clear of the floor selector and both adjacent frames in view.
function passageView(pose){
 const {clientWidth:w,clientHeight:h}=E.canvas
 const t=clamp((w/h-.76)/.48,0,1)
 const view=pose.slice()
 view[0]+=t*(pose===fromMap?-2.38:1.72)
 view[2]+=(pose===fromMap?.048:.035)*t
 return view
}
function passageMenu(){
 if(menu==='passage')return closePop()
 showMenu('passage','Glass gangway','<div class="menu">'+button('towardMap','Footprints','MIND THE MAP · Woodland')+button('towardCC','Footprints','CHOPPERCHUNKY · Floor 2')+'</div>','galleryPanel')
 const [x,z,,,,y]=E.pose()
 on('towardMap',()=>visit(mindIndex,[x,z,-.08,Math.PI/2,.86,y]))
 on('towardCC',()=>visit(galleryIndex,[x,z,-.08,-Math.PI/2,.86,y]))
}
function routeTools(){
 return '<div class="routeTools"><input id="findVenue" type="search" placeholder="Find a place" aria-label="Find a place" autocomplete="off" spellcheck="false">'+
   button('yardGround','Footprints','Ground level','outline')+button('yardLink','Footprints','Glass gangway','outline')+'</div><p id="noVenue" hidden>No matching places</p>'
}
function routeEvents(){
 on('yardGround',()=>visit(0))
 on('yardLink',()=>visit(mindIndex,passageView(fromMap)))
 const input=$('findVenue')
 const entries=Q('button[data-to],#mapSkyWalk,#yardGround,#yardLink',pop)
 const keywords={0:'street entrance start walking on foot',3:'tunnel viaduct',11:'intercity train locomotive atrium',17:'bones whale leake street animals',18:'tower spiral',19:'morse tower spiral',20:'chopper',22:'paint bucket roller',24:exhibits.map(e=>e.name).join(' '),25:'saatchi gallery 12 14',26:'chile earthquake spiral earth rites',28:'alaska earthquake spiral earth rites',29:'glass helix shadow liminus',30:'train platform raised track',31:'film video walker panorama atat'}
 input.oninput=()=>{
   const q=input.value.toLowerCase().trim().split(/\s+/)
   let count=0
   for(const b of entries){
     const name=b.textContent+' '+(keywords[b.dataset.to]||'')+(b.id==='yardLink'?' bridge woodland mind the map chopperchunky':'')
     b.hidden=!q.every(part=>name.toLowerCase().includes(part))
     if(!b.hidden)count++
   }
   $('noVenue').hidden=count!==0
   pop.classList.toggle('filtering',!!q[0])
 }
 input.onkeydown=e=>{
   if(e.key==='Enter'){
     const found=Array.from(entries).filter(b=>!b.hidden)
     const q=input.value.trim().toLowerCase()
     const exact=found.find(b=>(venues[b.dataset.to]?.name||b.textContent).toLowerCase().includes(q))
     if(q)(exact||found[0])?.click()
   }
   if(e.key==='Escape')closePop()
   e.stopPropagation()
 }
}
function places(){
 if(menu==='places')return closePop()
 const legend='<b class="dot">●</b> You are here &nbsp; · &nbsp; '
 const featured=[cityIndex,gdIndex,itIndex,cinemaIndex,arkIndex,paradiseIndex,showIndex,galleryIndex,linkIndex,saatchiIndex,mazeIndex,skateIndex,ritesIndex,digiIndex,mindIndex,sevenIndex].map(i=>
    '<button class="outline wide galleryLink" data-to="'+i+'"><span class="num">'+(i+1)+'</span>'+venues[i].name+'</button>').join('')
 showMenu('places','Yard map',routeTools()+'<div class="atlas"><div><div class="featured">'+button('mapSkyWalk','Footprints','Walk the four bridges','wide pairTrip')+featured+'</div>'+map(E)+'<p>'+legend+'200 × 200 m</p><div class="outerNav">'+venues.map((v,i)=>v.outer?'<button class="outline '+(i===E.venue?'chosen':'')+'" data-to="'+i+'"><span class="num">'+(i+1)+'</span>'+v.name+'</button>':'').join('')+'</div></div><div class="menu">'+venues.map((v,i)=>i===5||v.city||v.sky||v.ark||v.outer||v.gallery||v.skate||v.maze||v.show||v.saatchi||v.rites||v.mind||v.seven||v.thames?'':'<button data-to="'+i+'" class="'+(i===E.venue?'chosen':'')+'"><span class="num">'+String(i+1).padStart(2,'0')+'</span>'+v.name+'</button>').join('')+'</div></div>','atlasPanel')
 routeEvents()
 on('mapSkyWalk',()=>skyWalkTour())
 Q('[data-to]',pop).forEach(b=>b.onclick=()=>visit(+b.dataset.to))
}
function mapMenu(f=currentSheet(),redraw=false){
 if(menu==='mind'&&!redraw)return closePop()
 let html='<div class="row">'+button('seeWorks','Image','Browse artworks','outline grow')+'</div>'+
   guidePlan(f,[],E.pose())+
   button('sheetLink','Footprints','Glass gangway to CHOPPERCHUNKY','outline wide linkRoute')+
  '<div class="row">'+button('sheetOutside','Building2','Outside','outline grow')+button('sheetDoor','MapPin','Entrance','outline grow')+button('sheetRoof','Move3D','Roof','outline grow')+'</div>'+
   (mindPoint?button('leaveMind','ArrowLeft','Back to my spot','outline wide'):'')
 showMenu('mind',mtmTitle,html,'galleryPanel mapPanel')
 on('seeWorks',()=>{closePop();mapGuide.browse()})
 Q('[data-sheet]',pop).forEach(b=>b.onclick=()=>mapMenu(+b.dataset.sheet,true))
 Q('[data-mount]',pop).forEach(b=>b.onclick=()=>focusMount(+b.dataset.mount))
 on('enterSheet',()=>visit(mindIndex,mapLanding(f)))
 on('sheetSteps',()=>visit(mindIndex,mapStair(f)))
 on('sheetOutside',()=>visit(mindIndex))
 on('sheetRoof',()=>visit(mindIndex,mapViews.summit))
 on('sheetLink',()=>visit(mindIndex,passageView(fromMap)))
 on('sheetDoor',()=>visit(mindIndex,mapViews.door))
 if(mindPoint)on('leaveMind',()=>visit(mindPoint.spot,mindPoint.view))
}
function skyMenu(redraw=false){
 if(menu==='sky'&&!redraw)return closePop()
 const s=atSky(),film=s==='film',G=s==='gd'||s===1||s===2,T=film?null:G?goddess:it,idx=G?gdIndex:itIndex
 const options=[]
 const jump=(txt,i,p,cls='')=>{
   const k=options.push([i,p])-1
   return '<button class="'+cls+'" data-sky="'+k+'">'+txt+'</button>'
 }
 const heading=text=>'<div class="erDivider wide">'+text+'</div>'
 const spiral=T&&typeof s!=='number',inside=spiral&&skySpot(E.position)===s
 const floor=inside?closest(T,E.position.y):0,feet=inside?E.position.y-1.67:0
 const up=spiral&&feet<T.levels.at(-1)-.01,down=spiral&&feet>.01
 const ride=dir=>{
   const trip=spiralRide(T,E.position,floor,dir)
   begin('Spiral '+(dir>0?'up':'down'),idx,trip.to,trip.view)
 }
 let h='<div class="menu galleryRooms">'
 if(up)h+=button('spiralUp','Footprints','Spiral up',down?'pairTrip':'wide pairTrip')
 if(down)h+=button('spiralDown','Footprints','Spiral down',up?'pairTrip':'wide pairTrip')
 if(film)h+=jump('Face the screen',cinemaIndex,movie)+jump('Yard panorama',cinemaIndex,windowView)+
    button('pauseFilm',filmPaused()?'Play':'Pause',filmPaused()?'Play':'Pause','wide')
 h+=button('skyTour','Footprints','Walk ITVOIDS to SCRATCH','wide erWalk')+button('skyReverse','Footprints','Walk back to ITVOIDS','wide erWalk')
 if(T&&typeof s!=='number'){
   h+=heading(T===it?'ITVOIDS  /  36 M':'THE GODDESS GALLERY  /  30 M')+jump('Exterior',idx,null)+jump('Street entrance',idx,T.entry)
   for(let j=T.levels.length-1;j>=0;j--){
     const name=T===it&&j===8?'09 · SFVFS summit':G&&j===7?'08 · Third circle':G&&j===4?'05 · Cinema':j?'Level 0'+(j+1):'01 · Ground'
     h+=jump(name,idx,roomView(T,j),skySpot(E.position)===s&&closest(T,E.position.y)===j?'chosen':'')
   }
 }
 h+=heading('GLASS BRIDGES')+jump('To ITVOIDS',itIndex,bridgeView(0))+jump('To Goddess',gdIndex,bridgeView(1))+
 jump('To the cinema',cinemaIndex,bridgeView(2))+jump('To Gallery 14',cinemaIndex,bridgeView(3))+
 heading('ALONG THE ROUTE')+jump('ITVOIDS',itIndex,null)+jump('SFVFS',sevenIndex,null)+jump('The Goddess Gallery',gdIndex,null)+jump('AT-AT Cinema',cinemaIndex,movie)+jump('SCRATCH MY GALLERY',saatchiIndex,[38,80.39,0,-Math.PI/2,.8,10.77],'wide')
 h+='</div><p>'+(spiral?'Ride the spiral one floor at a time or hold forward to follow the curve. Step out at the numbered landing.':'Tap the scene to pause a walk.')+'</p>'
 showMenu('sky',film?'AT-AT Cinema':typeof s==='number'?links[s].label:T.name,h,'galleryPanel saPanel ritesPanel digiPanel')
 Q('[data-sky]',pop).forEach(b=>b.onclick=()=>visit(...options[+b.dataset.sky]))
 on('skyTour',()=>skyWalkTour());on('skyReverse',()=>skyWalkTour(true))
 if(up)on('spiralUp',()=>ride(1))
 if(down)on('spiralDown',()=>ride(-1))
 if(!film)return
 on('pauseFilm',()=>{toggleFilm();skyMenu(true)})
}
function cityMenu(){
 if(menu==='city')return closePop()
 const stops=[['Outside',null],['Entrance',cityEntry],['InterCity 125',railHall],['High bridge',loft],
   ['West flank',sideView(-1)],['East flank',sideView(1)],
   ...floorNames.flatMap((name,i)=>[[-1,'West'],[1,'East']].map(([s,n])=>[n+' · '+name,cityView(i,s)]))]
 const here=unitStop(E.position)
 const html='<div class="menu galleryRooms">'+stops.map(([s],i)=>
   '<button data-city="'+i+'" class="'+(i===here?'chosen':'')+'">'+icon(i===0?'Building2':i<6?'Footprints':'Layers')+s+'</button>').join('')+
   '</div><p>Take the stairs at the back of either wing. Bridges cross the glass hall at both ends.</p>'
 showMenu('city','Unit 12',html,'galleryPanel saPanel ritesPanel digiPanel')
 Q('[data-city]',pop).forEach(b=>b.onclick=()=>visit(cityIndex,stops[+b.dataset.city][1]))
}
function parkViews(){
 if(menu==='skate')return closePop()
 const buttons=views.map(([title,id,pose],i)=>{
   const here=Math.hypot(E.position.x-pose[0],E.position.z-pose[1])<.3
   return '<button data-ramp="'+i+'" class="'+(here?'chosen':'')+'">'+icon(i?'Footprints':'Aperture')+title+'</button>'
 }).join('')
 const back=parkPoint?button('parkReturn','ArrowLeft','Back to my spot','outline wide'):''
 showMenu('skate','Skatepark','<div class="menu">'+buttons+back+'</div><p>Walk onto a ramp or choose a spot.</p>','galleryPanel')
 Q('[data-ramp]',pop).forEach(el=>el.onclick=()=>visit(skateIndex,views[+el.dataset.ramp][2]))
 if(parkPoint)on('parkReturn',()=>visit(parkPoint.spot,parkPoint.view))
}
function arkMenu(){
 if(menu==='ark')return closePop()
 const places=[
   ['Outside',null],['Both bridges',arkAerial],['Street entrance',arkEntry],['Beneath the ribs',[70.8,32.75,.48,-1.84,.79,1.67]],
   ['Land · 01',[78.15,34.5,.032,-1.99,.79,1.67]],['Sky · 02',[86.72,45.5,.06,.02,.79,6.22]],
   ['Ocean · 03',[85.58,15,.23,3.09,.79,10.77]],['Blue whale ceiling',whaleView],['Leake Street · detail',[85.58,44.5,1.56,-Math.PI/2,.79,10.77]],
   ['Rail bridge',[85.58,12.62,.02,0,.79,10.73]],['Gallery 12 bridge',[85.58,54.92,.02,Math.PI,.79,10.77]],
   ['Thameslink',trackEnd,linkIndex],['Gallery 12',scratchEnd,saatchiIndex]
 ]
 const html='<div class="menu galleryRooms">'+button('arkForward','Footprints','Walk from the train to Gallery 12','wide pairTrip')+
   button('arkBack','Footprints','Walk from Gallery 12 to the train','wide erWalk')+
   places.map(([label],i)=>'<button data-ark="'+i+'">'+label+'</button>').join('')+
   '</div><p>Both bridges meet on the Ocean floor. Tap the scene during a walk to pause.</p>'
 showMenu('ark','The Ark of Extinction',html,'galleryPanel saPanel ritesPanel digiPanel')
 on('arkForward',()=>newWalk('forward'));on('arkBack',()=>newWalk('reverse'))
 Q('[data-ark]',pop).forEach(b=>b.onclick=()=>{const [,pose,i]=places[+b.dataset.ark];visit(i??arkIndex,pose)})
}
function pasteMenu(){
 const poses=[['Outside',null],['Bucket entrance',bucketEntry],...levels.map((s,i)=>[s,landing(i,true)]),
   ['Glass handle',toRoller],['Roller gallery',rollerView],['Roller exit',exitView],['From the yard',[95.68,-82.3,.18,0,.79,1.67]]]
 const html='<div class="menu galleryRooms">'+button('pasteRide','Footprints','Walk the bucket to the roller','wide pairTrip')+
   poses.map(([label],i)=>'<button data-paste="'+i+'">'+label+'</button>').join('')+
   button('pasteMaze','Footprints','Enter the paste maze','outline wide')+
   (galleryPoint?button('galleryReturn','ArrowLeft','Back to my spot','outline wide'):'')+
   '</div><p>Enter the bucket and turn right on the spiral. Leave it on floor 3 and follow the glass handle. The stairs inside the roller lead out to the skatepark.</p>'
 showMenu('gallery','Pasters Paradise',html,'galleryPanel saPanel ritesPanel digiPanel')
 on('pasteRide',()=>newWalk('paste'));on('pasteMaze',()=>visit(mazeIndex))
 if(galleryPoint)on('galleryReturn',()=>visit(galleryPoint.spot,galleryPoint.view))
 Q('[data-paste]',pop).forEach(b=>b.onclick=()=>visit(paradiseIndex,poses[+b.dataset.paste][1]))
}
function linkMenu(side=E.position.z< -7?-1:1){
 if(menu==='train'&&arguments.length===0)return closePop()
 const views=[],here=trackLabel(E.position)
 let html='<p class="erCredit">CLASS 700 &nbsp; / &nbsp; 10 coaches &nbsp; / &nbsp; 195 m</p><div class="menu galleryRooms">'
 const add=(label,view,active=false)=>{
   const i=views.push(view)-1
   html+='<button data-link="'+i+'" class="'+(active?'chosen':'')+'">'+label+'</button>'
 }
 add('West cab · Bedford',cabView(-1),here==='West cab')
 add('East cab · Brighton',cabView(1),here==='East cab')
 add('West stairs',stairView(-1),here==='West stairs')
 add('East stairs',stairView(1),here==='East stairs')
 add('Full length',crossView)
 add('Above the cab',null)
 html+=button('fromTrain','Footprints','Bone bridge to the Ark','wide erWalk')
 html+='<div class="erDivider wide">CHOOSE A SIDE</div>'
 for(const s of [1,-1])html+='<button data-side="'+s+'" class="'+(s===side?'chosen':'')+'">'+(s===1?'Works':'Sidings')+'</button>'
 html+=button('trainWalk','Footprints','Walk the '+(side>0?'Works':'Sidings')+' side','wide pairTrip')
 for(let i=0;i<cars;i++){
   const pose=carView(i,side)
   add('Coach '+String(i+1).padStart(2,'0'),pose,here===trackLabel({x:pose[0],z:pose[1],y:pose[5]}))
 }
 html+='</div><p>Tap the scene to stop the walk.</p>'
 showMenu('train','Thameslink',html,'galleryPanel saPanel ritesPanel digiPanel')
 Q('[data-link]',pop).forEach(b=>b.onclick=()=>visit(linkIndex,views[+b.dataset.link]))
 Q('[data-side]',pop).forEach(b=>b.onclick=()=>linkMenu(+b.dataset.side))
 on('fromTrain',()=>visit(arkIndex,[85.58,-.44,.077,Math.PI,.79,9.904]))
 on('trainWalk',()=>trainTour(side))
}
function sevenMenu(){
 if(menu==='seven')return closePop()
 const here=room7(E.pose()),views=[]
 let html='<p class="erCredit">LIMINUS MAX7 &nbsp; / &nbsp; Marc Craig</p><div class="menu galleryRooms">'
 const add=(title,view)=>{
   const i=views.push(view)-1
   html+='<button data-seven="'+i+'" class="'+(title===here?'chosen':'')+'">'+title+'</button>'
 }
 html+=button('sevenWalk','Footprints','Walk the glass helix','wide pairTrip')
 html+=button('skyAtTop','Footprints','Summit to ITVOIDS')+button('skyAtThird','Footprints','Third circle to Goddess')
 for(const [title,pose] of landmarks)add(title,pose)
 html+='<div class="erDivider wide">GLASS GALLERIES</div>'
 for(let i=0;i<3;i++){
   add(names7[i],diskView(i))
   add('Bridge '+(i+1),thresholdView(i))
 }
 if(sevenPoint)html+=button('sevenBack','Footprints','Back to my spot','wide outline')
 html+='</div><p>Tap the scene to pause. Walk straight ahead to follow the helix, or turn inwards at a bridge to step onto the glass. The last bend looks up into the Shadow.</p>'
 showMenu('seven',venues[sevenIndex].name,html,'galleryPanel saPanel ritesPanel digiPanel')
 Q('[data-seven]',pop).forEach(b=>b.onclick=()=>visit(sevenIndex,views[+b.dataset.seven]))
 on('sevenWalk',()=>sevenTour())
 on('skyAtTop',()=>visit(itIndex,bridgeView(0)));on('skyAtThird',()=>visit(gdIndex,bridgeView(1)))
 if(sevenPoint)on('sevenBack',()=>visit(sevenPoint.spot,sevenPoint.view))
}
function ritesMenu(){
 if(menu==='rites')return closePop()
 const {x,y,z}=E.position,cold=atDigi(),g=cold?alaska:chile
 const here=pairLabel(x,y,z),angle=g.spiralAngle(x,y,z),venue=cold?digiIndex:ritesIndex
 const views=[['outside',cold?'Both museums':'From the yard'],['crown',cold?'Crown':'Rosebud'],['door','Entrance'],['heart','Rotunda'],['seal','Floor seal'],['light','Look up'],['summit','Look down']]
 const credit=cold?'Anchorage, Alaska &nbsp; / &nbsp; M9.2 &nbsp; / &nbsp; 27 March 1964':'Valdivia, Chile &nbsp; / &nbsp; M9.5 &nbsp; / &nbsp; 22 May 1960'
 let html='<p class="erCredit">'+credit+'<br>Original folds by Marc Craig</p><div class="menu galleryRooms">'
 html+=button('bothSpirals','Footprints','Up Chile, across, down Anchorage','wide pairTrip')
 html+=button('crossOver','Footprints','Cross to Alaska','erWalk')+button('crossBack','Footprints','Cross to Chile','erWalk')
 html+='<button data-link="sky">Glass corridor</button><button data-link="skyline">Skyline view</button>'
 html+='<button data-link="paired">Under the bridge</button><button data-link="anchorage">Anchorage folds</button>'
 html+='<div class="erDivider wide">'+(cold?'ANCHORAGE':'VALDIVIA')+' &nbsp; / &nbsp; SIX LEVELS</div>'
 for(const [id,title] of views)html+='<button data-er="'+id+'" class="'+(here===title?'chosen':'')+'">'+title+'</button>'
 for(let n=1;n<=6;n++)html+='<button data-er="'+n+'" class="'+(here==='Level '+n?'chosen':'')+'">Level '+n+'</button>'
 html+=button('erAscend','Footprints',angle>0&&angle<g.endAngle-.05?'Continue up':'Walk up','erWalk')+button('erDescend','Footprints','Walk down','erWalk')
 html+='<button class="wide" id="otherMuseum">'+(cold?'DIGITOPOLIS · Valdivia':'DIGITOPOLIS · Anchorage')+'</button>'
 if(ritesPoint)html+=button('erBack','ArrowLeft','Back to my spot','wide outline')
 html+='</div><p>Tap to stop anywhere. Drag to look around or use the pad to walk.</p>'
 showMenu('rites',venues[venue].name,html,'galleryPanel saPanel ritesPanel'+(cold?' digiPanel':''))
 Q('[data-er]',pop).forEach(b=>b.onclick=()=>visit(venue,g.ritesView(b.dataset.er)))
 Q('[data-link]',pop).forEach(b=>b.onclick=()=>visit(digiIndex,bridgeViews[b.dataset.link]))
 if(ritesPoint)on('erBack',()=>visit(ritesPoint.spot,ritesPoint.view))
 on('bothSpirals',()=>pairedTour())
 on('crossOver',()=>pairedTour(crossStart,crossEnd))
 on('crossBack',()=>pairedTour(crossEnd,crossStart))
 on('otherMuseum',()=>visit(cold?ritesIndex:digiIndex))
 const follow=dir=>{
   const t=dir>0?(angle<g.endAngle-.05?angle:0):(angle>.05?angle:g.endAngle)
   const duration=(dir>0?g.endAngle-t:t)/.32
   begin('Spiral '+(dir>0?'up':'down'),venue,duration,n=>g.spiralView(t+dir*n*.32,dir))
 }
 on('erAscend',()=>follow(1));on('erDescend',()=>follow(-1))
}
function saatchiMenu(){
 if(menu==='saatchi')return closePop()
 const here=saLocation(E.pose())
 const pick=(id,label,selected=false,cls='')=>'<button class="'+cls+(selected?' chosen':'')+'" data-sa="'+id+'">'+label+'</button>'
 const above=!here&&E.position.y>12
 function render(level=null){
   const plan=level!==null
   let html='<div class="saVistas">'+pick('street',icon('Building2')+'Street view',!here&&!above)+pick('yard',icon('Aperture')+'Yard view',above)+button('saMap',plan?'Layers':'MapPin',plan?'Room list':'Floor plan')+'</div>'
   if(plan){
     html+=saFloors.map((floor,i)=>'<button data-storey="'+i+'" aria-pressed="'+(level===i)+'" class="'+(level===i?'chosen':'')+'">'+floor+'</button>').join('')
     html+='<div class="wide">'+galleryPlan(level,E.pose())+'</div>'
   }else for(let i=0;i<3;i++){
     html+=pick('hall'+i,saFloors[i]+icon('ChevronRight'),here?.i===i&&!here.room&&here.label!=='Overlook','wide floorHead')
     for(const id of stops.filter(v=>rooms.some(a=>a.id===v&&a.i===i))){
       html+=pick(id,saTitle(id),here?.room===id)
     }
     if(i===2)html+=pick('overlook','Overlook',here?.label==='Overlook')
   }
   html+=button('toFilm','Footprints','Gallery 14 · Glass bridge to cinema','wide erWalk')
   html+=button('toArk','Footprints','Gallery 12 · Bone bridge to the Ark','wide erWalk')
   if(saatchiPoint)html+=button('saReturn','ArrowLeft','Back to my spot','wide outline')
   const note=plan?'Tap a room or landing to go there. The entrance is at the bottom of the ground floor plan.':'Take the left stairs up, then the right stairs to the top. Or tap a room to jump in.'
   showMenu('saatchi','SCRATCH MY GALLERY','<div class="menu galleryRooms">'+html+'</div><p>'+note+'</p>','galleryPanel saPanel')
   on('toFilm',()=>visit(cinemaIndex,bridgeView(3,true)))
   on('toArk',()=>visit(arkIndex,[85.58,65.6,.055,0,.79,10.77]))
   on('saMap',()=>render(plan?null:here?.i??0))
   Q('[data-storey]',pop).forEach(b=>b.onclick=()=>render(+b.dataset.storey))
   Q('[data-sa]',pop).forEach(b=>{
     b.onclick=()=>{
       const id=b.dataset.sa
       visit(saatchiIndex,id==='street'?null:saatchiView(Number(id)||id))
     }
     if(b.matches('.planRoom'))b.onkeydown=e=>{
       if(e.key==='Enter'||e.key===' '){e.preventDefault();b.onclick()}
     }
   })
   if(saatchiPoint)on('saReturn',()=>visit(saatchiPoint.spot,saatchiPoint.view))
 }
 render()
}
function showViews(){
 if(menu==='exhibits')return closePop()
 const id=atExhibitPose(E.position.x,E.position.z)
 const item=(k,t,wide=false)=>'<button data-exhibit="'+k+'" class="'+(wide?'wide ':'')+(k===id?'chosen':'')+'">'+t+'</button>'
 const buttons=item('wide',icon('Aperture')+'All ten vehicles',true)+
   button('viewFilm','Aperture','AT-AT Cinema','wide')+item('walker','AT-AT <small>22.5 m</small>',true)+item('feet','Between the legs')+item('plates','Upper hull')+
   exhibits.slice(1).map(e=>item(e.id,'<i style="background:'+e.color+'"></i>'+e.name)).join('')+
   (showPoint?button('showReturn','ArrowLeft','Back to my spot','outline wide'):'')
 showMenu('exhibits','Vehicle park','<div class="menu vehicles">'+buttons+'</div><p>Walk around a vehicle or choose a viewpoint.</p>','galleryPanel showPanel')
 on('viewFilm',()=>visit(cinemaIndex,movie))
 Q('[data-exhibit]',pop).forEach(b=>b.onclick=()=>visit(showIndex,exhibitView(b.dataset.exhibit)))
 if(showPoint)on('showReturn',()=>visit(showPoint.spot,showPoint.view))
}
function mazeMenu(){
 if(menu==='maze')return closePop()
 const options=[['east','Pasters Paradise entrance'],['random','Get lost'],['above','Above the maze'],['west','Chopperchunky exit'],['both','Both galleries']]
 const buttons=options.map(([id,label])=>'<button data-maze="'+id+'">'+icon(id==='above'||id==='both'?'Aperture':id==='random'?'LocateFixed':'Footprints')+label+'</button>').join('')
 const back=mazePoint?button('mazeReturn','ArrowLeft','Back to my spot','outline wide'):''
 showMenu('maze','Paste maze','<div class="menu">'+buttons+back+'</div><p>Choose Get lost to start in a random blind alley.</p>','galleryPanel')
 Q('[data-maze]',pop).forEach(b=>b.onclick=()=>visit(mazeIndex,mazeView(E.maze,b.dataset.maze,E.position)))
 if(mazePoint)on('mazeReturn',()=>visit(mazePoint.spot,mazePoint.view))
}
function galleryLevels(){
 if(menu==='gallery')return closePop()
 if(secondGallery())return pasteMenu()
 const index=galleryIndex
 const level=E.gallery?floorOf(E.position.y):-1
 const floors=levels.map((label,i)=>'<button data-gallery="'+i+'" class="'+(level===i?'chosen':'')+'">'+icon('Layers')+label+'</button>').join('')
 showMenu('gallery','Chopperchunky','<div class="menu"><button id="frontView">'+icon('Building2')+'Outside</button>'+button('teeth','Footprints','At the door','outline')+floors+button('ccLink','Footprints','Glass gangway to MIND THE MAP','outline wide linkRoute')+button('mazeFromGallery','Footprints','Maze at Chopperchunky','outline wide')+(galleryPoint?button('galleryReturn','ArrowLeft','Back to my spot','outline wide'):'')+'</div><p>Walk straight up or down the steps, or choose a floor here.</p>','galleryPanel')
 if(galleryPoint)on('galleryReturn',()=>visit(galleryPoint.spot,galleryPoint.view))
 on('frontView',()=>visit(index))
 on('teeth',()=>visit(index,[gallery.x,-69,.19,0,.79,1.67]))
 on('ccLink',()=>visit(galleryIndex,passageView(fromChopper)))
 on('mazeFromGallery',()=>visit(mazeIndex,[E.maze.l-1.26,E.maze.west,.04,-Math.PI/2,1,1.67]))
 Q('[data-gallery]',pop).forEach(b=>b.onclick=()=>visit(index,landing(+b.dataset.gallery)))
}

function guide(){
 if(onGangway(E.position))return passageMenu()
 if(atCity(E.position)||here===cityIndex)return cityMenu()
 if(atSky()!==null)return skyMenu()
 if(here===arkIndex)return arkMenu()
 if(here===linkIndex)return linkMenu()
 if(here===sevenIndex)return sevenMenu()
 if(here===mindIndex)return mapMenu()
 if(here===ritesIndex||here===digiIndex)return ritesMenu()
 if(here===saatchiIndex)return saatchiMenu()
 if(here===galleryIndex||here===paradiseIndex)return galleryLevels()
 if(here===showIndex)return showViews()
 if(here===mazeIndex)return mazeMenu()
 if(here===skateIndex)return parkViews()
 if(here===6||here===13){
   showMenu('mill','Mill floors','<div class="menu">'+levels.map((v,i)=>button('mill'+i,'Layers',v)).join('')+'</div>','galleryPanel')
   levels.forEach((_,i)=>on('mill'+i,()=>visit(13,[13,17,.01,-2.83,.83,1.67+4.1*i])))
   return
 }
 places()
}
function help(){
 openPanel('How to walk','<div class="scroll help">'+[
   ['Ground level','You start in the goods yard. Tap Ground level in the Yard map to get back here, or use Go to ground level in either aerial view.'],
   ['Move','Drag the round pad or use W, A, S and D. Hold Shift to walk faster.'],
   ['Look around','Drag anywhere on the view or use the arrow keys. Pinch or scroll to zoom.'],
   ['Find a place','Use Go to for the map and directory. Tap the floor button in a gallery for rooms and bridges.'],
   ['Glass gangway','Choose Glass gangway on the Yard map. Walk forward from Woodland to Floor 2 of Chopperchunky.'],
   ['Follow a route','Choose Guided walks. Pause to look around, or start walking to leave the route.'],
   ['Get your bearings','Tap YARD for the view above the rails. Back returns you to the last place you chose.']
 ].map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('')+'</div>')
}
const fullScreen=()=>document.fullscreenElement||document.webkitFullscreenElement
function fullIcon(){
 const active=!!fullScreen()||document.body.classList.contains('wide')
 $('full').innerHTML=icon(active?'Minimize':'Maximize')
 $('full').title=active?'Exit full screen':'Full screen'
 $('full').setAttribute('aria-label',$('full').title)
}
async function fullscreen(){
 const d=document.documentElement
 try{
   if(fullScreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else if(document.body.classList.contains('wide'))document.body.classList.remove('wide')
   else await (d.requestFullscreen||d.webkitRequestFullscreen).call(d)
 }catch{document.body.classList.toggle('wide')}
 fullIcon()
}
function setup(){
 document.addEventListener('pointerdown',e=>{
   if(menu&&!pop.contains(e.target)&&!e.target.closest('#location,#goto,#level'))closePop()
 },true)

 on('ground',groundLevel)
 on('home',()=>visit(here));on('brand',()=>visit(15));on('goto',places);on('tours',walks)
 on('location',places);on('level',guide);on('previous',back);on('help',help)
 on('light',()=>dialogMenu('Lighting',[['',['Daylight','Sunset','Night'].map((label,j)=>[(j===E.light?'✓  ':'')+label,()=>{E.light=j;$('light').innerHTML=icon(['Sun','Sunset','Moon'][j])}])]]))
 on('full',fullscreen)
 for(const evt of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(evt,fullIcon)
 on('play',()=>{if(trip){trip.paused=!trip.paused;player()}})
 on('leave',leave)
 $('seek').oninput=()=>{if(!trip)return;trip.t=trip.duration*Number($('seek').value)/1000;E.restore(trip.view(trip.t));hud()}
 $('hints').innerHTML=touch?'Drag the pad to walk <b>·</b> Drag to look <b>·</b> Pinch to zoom':'WASD to walk <b>·</b> Drag to look <b>·</b> Scroll to zoom'
 const joy=$('joystick'),c=E.canvas
 joy.onpointerdown=e=>{if(joystick.id!==null)return;leave();joy.setPointerCapture(e.pointerId);joystick.id=e.pointerId;joystickMove(e)}
 joy.onpointermove=joystickMove
 joy.onlostpointercapture=joy.onpointerup=joy.onpointercancel=e=>{if(e.pointerId===joystick.id)resetJoy()}
 const pause=()=>{if(trip&&!trip.paused){trip.paused=true;player()}}
 const pinch=()=>{const [a,b]=press.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 let tap=null
 c.onpointerdown=e=>{
   if(e.button!==0||press.size>=2)return
   tap=E.mind&&!press.size?[e.clientX,e.clientY]:null
   c.setPointerCapture(e.pointerId);press.set(e.pointerId,[e.clientX,e.clientY])
 }
 c.onpointermove=e=>{
   let prev=press.get(e.pointerId)
   if(!prev)return
   if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>7)tap=null
   const before=press.size>1?pinch():0
   press.set(e.pointerId,[e.clientX,e.clientY])
   pause()
   if(before>3)E.zoom(pinch()/before)
   else{
     const f=2.08/Math.max(480,Math.min(innerHeight,innerWidth))/E.camera.zoom
     E.look((e.clientX-prev[0])*f,(e.clientY-prev[1])*f)
   }
   fastUntil=performance.now()+140
 }
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{
   if(tap&&press.has(e.pointerId)&&e.type==='pointerup')mapGuide.tap(e)
   tap=null;press.delete(e.pointerId)
 }
 c.onwheel=e=>{e.preventDefault();pause();E.zoom(Math.exp(-e.deltaY*.0012));fastUntil=performance.now()+110}
 for(const ev of ['dragover','drop','contextmenu'])window.addEventListener(ev,e=>e.preventDefault())
 window.addEventListener('blur',clearInput)
 document.addEventListener('visibilitychange',clearInput)
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 window.addEventListener('keydown',e=>{
   if(panel.open||mapGuide.open||e.ctrlKey||e.metaKey||e.altKey)return
   const k=e.key.toLowerCase()
   if(k==='escape'&&menu){closePop();return}
   if(k==='escape'){if(trip)leave();else if(document.body.classList.contains('wide'))fullscreen();return}
   if(!e.repeat&&k==='m'){e.preventDefault();places();return}
   if(menu)return
   if(!e.repeat&&k==='?'){help();return}
   if(k.startsWith('arrow')&&e.target===$('seek'))return
   if(!['w','a','s','d','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return
   e.preventDefault()
   if(k.startsWith('arrow'))pause()
   else if(k!=='shift')leave()
   keys.add(k)
 })
}
function tick(now){
 requestAnimationFrame(tick)
 const dt=Math.min(.15,(now-last)*.001);last=now
 if(panel.open||mapGuide.open||document.hidden)return
 if(menu){E.render();return}
 const held=k=>keys.has(k)?1:0
 const s=held('d')-held('a')+joystick.s,f=held('w')-held('s')+joystick.f
 if(trip&&!trip.paused){
   trip.t=Math.min(trip.duration,trip.t+dt)
   E.restore(trip.view(trip.t))
   $('seek').value=Math.round(1000*trip.t/trip.duration)
   if(trip.t>=trip.duration)leave()
   hud();fastUntil=now+130
 }
 if(s||f){
   if(aerial())groundLevel()
   if(E.venue===mazeIndex&&E.position.y>17)E.restore(mazeView(E.maze,'west'))
   const speed=held('shift')?9.8:inUnit(E.position)||climbing(E.position)?2.65:atSky()!==null||atArk()||atSeven()||E.mind||E.rites||E.saatchi||E.gallery||atMaze()?3.65:5.35
   const step=speed*dt/Math.max(1,Math.hypot(s,f))
   const pieces=Math.ceil(step/.14)
   for(let j=0;j<pieces;j++)E.walk(s*step/pieces,f*step/pieces)
   hud();fastUntil=now+130
 }
 const ry=held('arrowright')-held('arrowleft'),rx=held('arrowdown')-held('arrowup')
 if(rx||ry){E.look(ry*dt*1.45,rx*dt*1.25);fastUntil=now+110}
 E.render(false,now<fastUntil)
}

   const openLocation=()=>{
     const object=exhibits.find(e=>location.hash==='#'+(e.id==='walker'?'at-at':e.id))
     if(object){visit(showIndex,exhibitView(object.id))}
     else if(location.hash==='#ground')groundLevel()
     else if(location.hash==='#unit-12')visit(cityIndex)
     else if(location.hash==='#unit-12-door')visit(cityIndex,cityEntry)
     else if(location.hash==='#intercity')visit(cityIndex,railHall)
     else if(location.hash==='#blue-whale')visit(arkIndex,whaleView)
     else if(/^#unit-12-[0-2]$/.test(location.hash))visit(cityIndex,cityView(+location.hash.at(-1)))
     else if(location.hash==='#itvoids')visit(itIndex)
     else if(location.hash==='#itvoids-inside')visit(itIndex,roomView(it,8))
     else if(location.hash==='#itvoids-spiral')visit(itIndex,roomView(it,4))
     else if(location.hash==='#goddess')visit(gdIndex)
     else if(location.hash==='#goddess-inside')visit(gdIndex,roomView(goddess,4))
     else if(location.hash==='#cinema')visit(cinemaIndex,movie)
     else if(location.hash==='#panorama')visit(cinemaIndex,windowView)
     else if(location.hash==='#skywalk')skyWalkTour()
     else if(location.hash==='#skywalk-back')skyWalkTour(true)
     else if(/^#sky-bridge-[1-4]$/.test(location.hash))visit(itIndex,bridgeView(+location.hash.at(-1)-1))
     else if(location.hash==='#ark'||location.hash==='#ark-of-extinction')visit(arkIndex)
     else if(location.hash==='#ark-overview')visit(arkIndex,arkAerial)
     else if(location.hash==='#bone-bridges')newWalk('forward')
     else if(location.hash==='#bucket-walk')newWalk('paste')
     else if(location.hash==='#roller')visit(paradiseIndex,rollerView)
     else if(location.hash==='#thameslink')visit(linkIndex)
     else if(location.hash==='#whole-train')visit(linkIndex,crossView)
     else if(location.hash==='#train-walk')trainTour()
     else if(/^#(west|east)-stairs$/.test(location.hash))visit(linkIndex,stairView(location.hash.startsWith('#west')?-1:1))
     else if(/^#(west|east)-cab$/.test(location.hash))visit(linkIndex,cabView(location.hash.startsWith('#west')?-1:1))
     else if(location.hash==='#sfvfs')visit(sevenIndex)
     else if(location.hash==='#sfvfs-walk')sevenTour()
     else if(location.hash==='#sfvfs-shadow')visit(sevenIndex,shadowView)
     else if(location.hash==='#sfvfs-lookout')visit(sevenIndex,peakView)
     else if(location.hash==='#sfvfs-helix')visit(sevenIndex,streetView)
     else if(/^#sfvfs-[1-3]$/.test(location.hash))visit(sevenIndex,diskView(Number(location.hash.slice(-1))-1))
     else if(['#sfvfs-memory','#sfvfs-hold','#sfvfs-crossing','#sfvfs-light'].includes(location.hash))visit(sevenIndex,diskView(location.hash.endsWith('light')?2:0))
     else if(location.hash==='#digitopolis'||location.hash==='#digitapolis')visit(digiIndex)
     else if(location.hash==='#anchorage')visit(digiIndex,bridgeViews.anchorage)
     else if(location.hash==='#digitopolis-inside'||location.hash==='#digitapolis-inside')visit(digiIndex,alaska.ritesView('heart'))
     else if(location.hash==='#glass-bridge')visit(digiIndex,bridgeViews.crossing)
     else if(location.hash==='#crossing')pairedTour(crossStart,crossEnd)
     else if(location.hash==='#two-spirals')pairedTour()
     else if(location.hash==='#map-bridge')visit(mindIndex,passageView(fromMap))
     else if(location.hash==='#chopper-bridge')visit(galleryIndex,passageView(fromChopper))
     else if(location.hash==='#mind-the-map')visit(mindIndex)
     else if(location.hash==='#mind-inside')enterMap()
     else if(/^#mind-art-\d{1,3}$/.test(location.hash)){
       const work=works.find(w=>w.index===Number(location.hash.slice(10))-1)
       if(work)focusMount(work.slot)
       else enterMap()
     }
     else if(location.hash==='#mind-roof')visit(mindIndex,mapViews.summit)
     else if(/^#mind-\d{3}$/.test(location.hash)&&+location.hash.slice(-3)>0&&+location.hash.slice(-3)<=150){
       const start=+location.hash.slice(-3)-1
       focusMount((works.find(w=>w.slot>=start)||works[0]).slot)
     }
     else if(location.hash==='#earth-rites'||location.hash==='#valdivia')visit(ritesIndex)
     else if(location.hash==='#rosebud')visit(ritesIndex,ritesView('crown'))
     else if(location.hash==='#valdivia-seal')visit(ritesIndex,chile.ritesView('seal'))
     else if(location.hash==='#anchorage-seal')visit(digiIndex,alaska.ritesView('seal'))
     else if(location.hash==='#rotunda')visit(ritesIndex,ritesView('heart'))
     else if(location.hash==='#spiral')visit(ritesIndex,ritesView('1'))
     else if(location.hash==='#scratch-my-gallery-yard'||location.hash==='#saatchi-yard')visit(saatchiIndex,saatchiView('yard'))
     else if(location.hash==='#scratch-my-gallery'||location.hash==='#saatchi'||location.hash==='#saatchi-gallery')visit(saatchiIndex)
     else if(/^#gallery(1[0-4]|[1-9])$/.test(location.hash))visit(saatchiIndex,saatchiView(+location.hash.slice(8)))
     else if(location.hash==='#vehicles')visit(showIndex)
     else if(location.hash==='#pastersparadise'||location.hash==='#pasters-paradise')visit(paradiseIndex)
     else if(location.hash==='#maze')visit(mazeIndex)
     else if(location.hash==='#galleries')visit(mazeIndex,mazeView(E.maze,'both'))
     else if(location.hash==='#skatepark')visit(skateIndex)
     else if(location.hash==='#chopperchunky')visit(galleryIndex)
     else return false
     try{window.history.replaceState(null,'',location.pathname+location.search)}catch{}
     return true
   }
function openLink(){
 if(location.hash==='#go-to')places()
 else if(location.hash==='#walks')walks()
 else openLocation()
}
async function boot(){
 try{
  await E.start()
  setup()
  visit(0,null,false)
  openLink()
  window.addEventListener('hashchange',openLink)
  $('wait').remove()
  document.body.classList.add('ready')
  requestAnimationFrame(tick)
 }catch(e){
  console.error(e)
  $('wait').innerHTML='<strong>Couldn’t open YARD</strong><button class="accent" id="retry">Try again</button>'
  on('retry',()=>location.reload())
 }
}
boot()
