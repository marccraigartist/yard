import {createGuide} from './exhibition.js?v=mtm2'
import {works} from './catalogue.js?v=mtm2'
import {cityIndex} from './plan.js'
import {cityView,cityEntry,inUnit,atCity,cityLabel,floorNames,sideView,railHall,loft} from './city.js'
import {cars,carView,cabView,stairView,crossView,onDeck,climbing,inStairs,trackLabel,passView,passDuration} from './link-route.js'
import {inSeven,room7,streetView,diskView,thresholdView,shadowView,peakView,names7,landmarks,ride7,duration7} from './max7-walk.js'
import {inAlaska,onBridge,bridgeViews,routeView,routeLength,crossStart,crossEnd} from './digitapolis.js'
import {byMap,mapViews,mapLanding,frames,mapFloor,sheet,levelName} from './mind.js?v=mtm2'
import {atRites,underShell,ritesView,alaska,chile} from './rites.js'
import {location as saLocation,saatchiView,stops,floors as saFloors,rooms} from './saatchi.js'
import {map} from './atlas.js'
import {exhibits,onShowground,exhibitView} from './showground.js'
import {insideMaze,mazeView} from './maze.js'
import {gallery,paradise,onPlaza,levelLabel,levels,landing} from './gallery.js'
import {views,nearPark} from './skate.js'
import {inArk,bone,arkEntry,arkAerial,trackEnd,scratchEnd,bucketEntry,toRoller,rollerView,exitView,boneTour,pasteTour} from './crossings.js'
import {arkIndex,galleryIndex,skateIndex,paradiseIndex,mazeIndex,showIndex,saatchiIndex,ritesIndex,mindIndex,digiIndex,sevenIndex,linkIndex} from './plan.js'
import icons from './icons.js'
import {engine as E,venues,clamp} from './engine.js?v=mtm2'
import {itIndex,gdIndex,cinemaIndex} from './plan.js'
import {spot as skySpot,it,goddess,towers,links,closest,movie,windowView,guided,durationSky,roomView,bridgeView} from './sky-route.js'
import {spiralRide} from './tower-spiral.js'
import {toggleFilm,filmPaused} from './sky-film.js'
const $=id=>document.getElementById(id),Q=(q,r=document)=>Array.from(r.querySelectorAll(q))
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(icons[name]||icons.Box)+'</svg>'
Q('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
const on=(id,f)=>$(id).onclick=f
const touch=matchMedia('(pointer: coarse)').matches
const pad=n=>String(n).padStart(2,'0')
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
const names={17:'The Ark of Extinction',20:'Chopperchunky Gallery',22:'Pasters Paradise',25:'Scratch My Gallery',27:'Mind the Map',29:'SFVFS Gallery'}
const title=i=>names[i]||venues[i].name
const tags={0:'ground level street entrance start walking on foot',3:'tunnel viaduct',11:'intercity train locomotive atrium',17:'bones whale leake street animals',18:'tower spiral',19:'morse tower spiral',20:'chopper',22:'paint bucket roller',24:exhibits.map(e=>e.name).join(' '),25:'saatchi gallery 12 14',26:'chile earthquake spiral earth rites',28:'alaska earthquake spiral earth rites',29:'glass helix shadow liminus',30:'train platform raised track',31:'film video walker panorama atat'}
const num=i=>pad(order.indexOf(i)+1)
const aerial=()=>[14,15].includes(E.venue)&&E.position.y>17
function identify(){
 const p=E.position,v=E.venue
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
 const name=building||title(i)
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
function dismiss(){if(panel.open)panel.close()}
function visit(i,pose=null,remember=true){
 if(!order.includes(i))return
 dismiss()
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
function menu(name,sections,detail=''){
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
 menu('Guided walks',[['',[
 ['The glass bridges',()=>skyWalkTour(),'ITVOIDS to Scratch My Gallery'],
 ['The bone bridges',()=>newWalk('forward'),'Thameslink through The Ark of Extinction'],
 ['Two spirals',()=>pairedTour(),'DIGITOPOLIS · Valdivia to Anchorage'],
 ['The SFVFS helix',sevenTour,'Climb the three glass circles'],
 ['Bucket to roller',()=>newWalk('paste'),'Through Pasters Paradise'],
 ['Along Thameslink',()=>trainTour(),'Follow the full length of the train']
 ]]],'Pause anywhere or start walking to explore on your own.')
}
function goTo(){
 const filters=['All',...Object.keys(groups)]
 const buttons=filters.map((g,j)=>'<button data-group="'+j+'" aria-pressed="'+!j+'">'+g+'</button>').join('')
 const lists=Object.entries(groups).map(([g,list])=>'<section data-area="'+g+'"><h3>'+g+'</h3>'+list.map(i=>'<button data-spot="'+i+'"><span class="badge">'+num(i)+'</span><span>'+title(i)+(i===0?'<small>Ground level</small>':'')+'</span>'+(here===i?icon('MapPin'):icon('ChevronRight'))+'</button>').join('')+'</section>').join('')
 openPanel('Go to','<div class="finder"><div class="search">'+icon('Search')+'<input type="search" id="query" placeholder="Find a place" aria-label="Find a place" autocomplete="off" spellcheck="false"></div><button id="switch">'+icon('Map')+'Map</button></div><div class="tabs">'+buttons+'</div><div class="browser"><div id="list">'+lists+'<div id="empty" hidden>No places found. Try another name.</div></div><div id="plan">'+map(E)+'<div id="key"></div></div></div>','directory')
 const spots=Q('[data-spot]',panel), pins=Q('.pin',panel)
 const glint=i=>{
   for(const p of pins)p.classList.toggle('hover',Number(p.dataset.to)===i)
   for(const b of spots)b.classList.toggle('hover',Number(b.dataset.spot)===i)
   $('key').innerHTML=icon(i===here?'MapPin':'Compass')+'<span>'+(i===here?'Here · ':'')+title(i)+'</span>'
 }
 let group=0
 function filter(){
   const area=filters[group], q=$('query').value.trim().toLowerCase().split(/\s+/)
   const visible=i=>(!group||groups[area].includes(i))&&q.every(term=>(title(i)+' '+num(i)+' '+(tags[i]||'')).toLowerCase().includes(term))
   for(const b of spots)b.hidden=!visible(+b.dataset.spot)
   Q('[data-area]').forEach(s=>s.hidden=!s.querySelector('button:not([hidden])'))
   for(const p of pins){const on=visible(+p.dataset.to);p.classList.toggle('dim',!on);p.setAttribute('tabindex',on?'0':'-1')}
   $('list').scrollTop=0
   const first=spots.find(b=>!b.hidden)
   $('empty').hidden=!!first
   glint(!first||visible(here)?here:+first.dataset.spot)
   if(!first)$('key').textContent='No places found'
 }
 for(const b of spots){
   const i=+b.dataset.spot
   b.onclick=()=>i===mindIndex?enterMap():visit(i)
   b.onpointerenter=b.onfocus=()=>glint(i)
 }
 for(const p of pins){
   const i=+p.dataset.to
   p.querySelector('text').textContent=num(i)
   p.setAttribute('role','button');p.setAttribute('aria-label','Map · '+title(i))
   p.onclick=()=>{if(!p.classList.contains('dim'))i===mindIndex?enterMap():visit(i)}
   p.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();p.onclick()}}
   p.onpointerenter=p.onfocus=()=>glint(i)
 }
 Q('[data-group]').forEach((b,j)=>b.onclick=()=>{
   group=j
   Q('[data-group]').forEach((a,k)=>a.setAttribute('aria-pressed',k===group))
   filter()
 })
 $('query').oninput=filter
 $('query').onkeydown=e=>{if(e.key==='Enter')spots.find(b=>!b.hidden)?.click()}
 on('switch',()=>{
   const show=panel.classList.toggle('showmap')
   $('switch').innerHTML=show?icon('List')+'List':icon('Map')+'Map'
 })
 filter()
 if(!touch)$('query').focus({preventScroll:true})
}


function guide(){
 const i=here, p=E.position, sections=[]
 const add=(label,...items)=>sections.push([label,items])
 const jump=(label,pose,id=i)=>[label,()=>visit(id,pose)]
 const stops=(label,rows)=>add(label,...rows.map(row=>jump(...row)))
 const span=(j,back=false)=>jump(links[j].label,bridgeView(j,back),[itIndex,gdIndex,cinemaIndex,cinemaIndex][j])
 switch(i){
 case cityIndex:
   add('Atrium',jump('Entrance',cityEntry),jump('InterCity',railHall),jump('West side',sideView(-1)),jump('East side',sideView(1)),jump('Above the train',loft))
   for(const side of [-1,1])add(side<0?'West wing':'East wing',...floorNames.map((f,k)=>jump(f,cityView(k,side))))
   break
 case arkIndex:
   add('The Ark',jump('Street entrance',arkEntry),jump('Beneath the ribs',[70.8,32.75,.48,-1.84,.79,1.67]),jump('01 · Land',[78.15,34.5,.032,-1.99,.79,1.67]),jump('02 · Sky',[86.72,45.5,.06,.02,.79,6.22]),jump('03 · Ocean',[85.58,15,.23,3.09,.79,10.77]),jump('Blue whale ceiling',whaleView),jump('Leake Street detail',[85.58,44.5,1.56,-Math.PI/2,.79,10.77]))
   add('Bone bridges',jump('Both bridges',arkAerial),jump('Towards the train',[85.58,12.62,.02,0,.79,10.73]),jump('To Gallery 12',[85.58,54.92,.02,Math.PI,.79,10.77]),jump('Thameslink',trackEnd,linkIndex),jump('Gallery 12',scratchEnd,saatchiIndex))
   add('Guided walks',['From the train',()=>newWalk('forward')],['From Gallery 12',()=>newWalk('reverse')])
   break
 case itIndex:case gdIndex:{
   const T=i===itIndex?it:goddess,inside=skySpot(p)===T.id
   const ride=d=>{const r=spiralRide(T,p,closest(T,p.y),d);begin('Spiral '+(d>0?'up':'down'),i,r.to,r.view)}
   if(inside)add('Spiral ramp',p.y<1.65+T.levels.at(-1)&&['Up one level',()=>ride(1)],p.y>1.69&&['Down one level',()=>ride(-1)])
   add('Gallery',jump('Street entrance',T.entry),...T.levels.map((y,k)=>jump('Level '+(k+1),roomView(T,k))))
   add('Glass bridges',...(i===itIndex?[span(0,true)]:[span(1,true),span(2)]),['Guided walk',()=>skyWalkTour()])
   break
 }
 case cinemaIndex:
   add('Inside the AT-AT',jump('Face the screen',movie),jump('Yard panorama',windowView),[filmPaused()?'Play film':'Pause film',toggleFilm])
   add('Glass bridges',span(2,true),span(3))
   break
 case saatchiIndex:
   add('Floors',...saFloors.map((f,k)=>jump(f,saatchiView('hall'+k))),jump('Overlook',saatchiView('overlook')))
   add('Rooms',...Array.from({length:14},(_,k)=>jump('Gallery '+(k+1),saatchiView(k+1))))
   add('Connections',jump('From the yard',saatchiView('yard')),span(3,true),jump('To the Ark',[85.58,65.6,.055,0,.79,10.77],arkIndex),['Sky walk to ITVOIDS',()=>skyWalkTour(true)])
   break
 case mindIndex:
   add('Exhibition',['Enter gallery',enterMap],['Browse '+works.length+' artworks',()=>mapGuide.browse()])
   add('Floors',jump('Entrance',mapViews.door),...sheet.map((s,k)=>jump(levelName(k)+' · '+s,mapLanding(k))),jump('Roof',mapViews.summit))
   break
 case digiIndex:case ritesIndex:{
   const g=i===digiIndex?alaska:chile
   add('Rotunda',...['door','heart','seal','light','summit','crown'].map((id,k)=>jump(['Entrance','Atrium','Earthquake seal','Skylight','Summit','From above'][k],g.ritesView(id))))
   add('Spiral',...Array.from({length:6},(_,k)=>jump('Level '+(k+1),g.ritesView(String(k+1)))))
   add('Glass corridor',jump('Bridge',bridgeViews.sky),jump('Skyline',bridgeViews.skyline),['Walk across',()=>pairedTour(crossStart,crossEnd)],['Both spirals',()=>pairedTour()])
   break
 }
 case sevenIndex:
   stops('Viewpoints',landmarks.slice(1))
   add('Circles',...names7.map((s,k)=>jump(s,diskView(k))),['Walk the helix',sevenTour])
   add('Bridges',...names7.map((s,k)=>jump('Circle '+(k+1),thresholdView(k))),span(0),span(1))
   break
 case galleryIndex:case paradiseIndex:
   add('Floors',...levels.map((s,k)=>jump(s,landing(k,i===paradiseIndex))))
   if(i===paradiseIndex)add('Roller',jump('Bucket entrance',bucketEntry),jump('Glass handle',toRoller),jump('Roller gallery',rollerView),jump('Exit',exitView),['Walk through',()=>newWalk('paste')])
   break
 case showIndex:
   add('Vehicles',...exhibits.map(e=>jump(e.name,exhibitView(e.id))),jump('Inside the cinema',movie,cinemaIndex))
   break
 case skateIndex:stops('Park',views.slice(1).map(([name,id,pose])=>[name,pose]));break
 case mazeIndex:
   add('Maze',...['west','east','above','both','random'].map((id,k)=>jump(['West entrance','East entrance','From above','Both galleries','Surprise me'][k],mazeView(E.maze,id,E.position))))
   break
 case linkIndex:
   add('High line',jump('West steps',stairView(-1)),jump('East steps',stairView(1)),jump('West cab',cabView(-1)),jump('East cab',cabView(1)),jump('Whole train',crossView),jump('Bone bridge',trackEnd))
   add('Coaches',...Array.from({length:cars},(_,k)=>jump('Coach '+pad(k+1),carView(k,1))))
   add('Guided walks',['West to east',()=>trainTour(1)],['East to west',()=>trainTour(-1)])
   break
 case 6:case 13:
   add('Mill floors',...Array.from({length:4},(_,k)=>jump('Level '+(k+1),[13,17,.01,-2.83,.83,1.67+4.1*k],13)))
   break
 default:return goTo()
 }
 add('',jump('Overview',null),['All places',goTo])
 menu(title(i),sections)
}
function help(){
 openPanel('How to walk','<div class="scroll help">'+[
   ['Ground level','Choose Go to ground level in either aerial view to start in the goods yard. You can also search for ground level in Go to.'],
   ['Move','Drag the round pad or use W, A, S and D. Hold Shift to walk faster.'],
   ['Look around','Drag anywhere on the view or use the arrow keys. Pinch or scroll to zoom.'],
   ['Find a place','Use Go to for the map and directory. Tap the floor button in a gallery for rooms and bridges.'],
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
 on('ground',groundLevel)
 on('home',()=>visit(here));on('brand',()=>visit(15));on('goto',goTo);on('tours',walks)
 on('location',guide);on('level',guide);on('previous',back);on('help',help)
 on('light',()=>menu('Lighting',[['',['Daylight','Sunset','Night'].map((label,j)=>[(j===E.light?'✓  ':'')+label,()=>{E.light=j;$('light').innerHTML=icon(['Sun','Sunset','Moon'][j])}])]]))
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
   if(k==='escape'){if(trip)leave();else if(document.body.classList.contains('wide'))fullscreen();return}
   if(!e.repeat&&k==='m'){e.preventDefault();goTo();return}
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
 if(location.hash==='#go-to')goTo()
 else if(location.hash==='#walks')walks()
 else openLocation()
}
async function boot(){
 try{
  await E.start()
  setup()
  visit(15,null,false)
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
