import {works,exhibition} from './catalogue.js?v=link1'
import {serial,sheet,levelName} from './mind.js?v=link1'

export function createGuide(engine,enter,focus,stop){
 const tab=document.createElement('button')
 tab.id='mapTab';tab.hidden=true;tab.type='button'
 document.getElementById('hud').append(tab)
 const dialog=document.createElement('dialog')
 dialog.id='exhibition';dialog.setAttribute('aria-label','Mind the Map')
 dialog.innerHTML=`
   <div class="mtHead">
     <button class="mtAll" type="button">All works</button>
     <strong>MIND THE MAP</strong>
     <button class="mtClose" aria-label="Close exhibition guide">×</button>
   </div>
   <div class="mtIndex">
     <div class="mtFind">
       <input type="search" placeholder="Artist, title or wall number" aria-label="Search artworks" autocomplete="off">
       <select aria-label="Floor"><option value="">All floors</option></select>
     </div>
     <div class="mtGrid"></div>
   </div>
   <div class="mtWork">
     <div class="mtImage"></div>
     <div class="mtText">
       <small></small>
       <h2></h2>
       <p></p>
       <div class="mtShop">
         <a target="_blank" rel="noopener noreferrer">View original</a>
         <a target="_blank" rel="noopener noreferrer">View print</a>
       </div>
       <div class="mtSteps">
         <button aria-label="Previous artwork">‹</button>
         <button class="mtWall">See on wall</button>
         <button aria-label="Next artwork">›</button>
       </div>
     </div>
   </div>`
 document.body.append(dialog)
 const get=s=>dialog.querySelector(s),grid=get('.mtGrid'),search=get('input'),floor=get('select')
 const small=(tag,t)=>{const node=document.createElement(tag);node.textContent=t;return node}
 sheet.forEach((s,i)=>floor.add(new Option(levelName(i)+' · '+s,i)))
 let selection=works,current,offset=0
 function show(){
   if(dialog.open)return
   stop()
   dialog.showModal()
 }
 function photograph(work,size){
   const img=new Image()
   if(size===150)img.loading='lazy'
   img.alt=work.title+' · '+work.artist+' × Marc Craig'
   img.referrerPolicy='no-referrer'
   img.onerror=()=>{
     if(size===800){size=150;img.src=work.image(size)}
     else img.replaceWith(small('span','Image unavailable'))
   }
   img.src=work.image(size)
   return img
 }
 function filter(){
   const q=search.value.toLowerCase().trim().split(/\s+/)
   selection=works.filter(w=>(!floor.value||w.floor===+floor.value)&&q.every(t=>
     (w.title+' '+w.artist+' Marc Craig '+serial(w.slot)).toLowerCase().includes(t)))
   grid.replaceChildren()
   if(!selection.length)grid.append(small('p','No matches. Try another title, artist or floor.'))
   for(const w of selection){
     const button=document.createElement('button')
     button.append(photograph(w,150),small('strong',w.title),small('span',serial(w.slot)+'  ·  '+w.artist))
     button.onclick=()=>{offset=grid.scrollTop;detail(w)}
     grid.append(button)
   }
   grid.scrollTop=0
 }
 function browse(reset=true){
   get('.mtWork').hidden=get('.mtAll').hidden=true
   get('.mtIndex').hidden=false
   if(reset){search.value=floor.value='';offset=0;filter()}
   show()
   grid.scrollTop=offset
   if(!reset)grid.querySelectorAll('button')[selection.indexOf(current)]?.focus({preventScroll:true})
 }
 function detail(w,fromWall=false){
   if(fromWall){selection=works;offset=0;grid.replaceChildren()}
   current=w
   get('.mtWork').hidden=get('.mtAll').hidden=false
   get('.mtIndex').hidden=true
   get('.mtImage').replaceChildren(photograph(w,800))
   get('.mtText small').textContent=levelName(w.floor)+' · '+sheet[w.floor]+'   /   Wall '+serial(w.slot)
   get('.mtText h2').textContent=w.title
   get('.mtText p').textContent=w.artist+' × Marc Craig'
   get('a:first-child').href=w.original
   get('a:last-child').href=w.print
   get('.mtWall').hidden=!engine.hanging.showing(w.slot)
   for(const el of dialog.querySelectorAll('.mtSteps button:not(.mtWall)'))el.disabled=selection.length<2
   show()
   get('.mtWork').scrollTop=0
 }
 function step(n){
   const list=selection
   if(list.length>1)detail(list[(list.indexOf(current)+n+list.length)%list.length])
 }
 search.oninput=floor.onchange=filter
 get('.mtAll').onclick=()=>browse(!grid.childElementCount)
 get('.mtClose').onclick=()=>dialog.close()
 get('.mtWall').onclick=()=>{dialog.close();focus(current.slot)}
 get('.mtSteps button:first-child').onclick=()=>step(-1)
 get('.mtSteps button:last-child').onclick=()=>step(1)
 dialog.onclose=()=>{grid.replaceChildren();get('.mtImage').replaceChildren()}
 dialog.onkeydown=e=>{
   if(!get('.mtWork').hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
   }
 }
 dialog.onclick=e=>{
   if(e.target!==dialog)return
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }
 tab.onclick=()=>engine.mind?browse():enter()
 function hud(near){
   tab.hidden=!near||!exhibition.enabled
   if(tab.hidden)return
   const label=engine.mind?'Browse '+works.length+' artworks':'Enter exhibition'
   if(tab.textContent!==label)tab.textContent=label
 }
 function tap(e){
   if(!engine.mind)return false
   const work=engine.hanging.pick(e.clientX,e.clientY,engine.camera,engine.canvas)
   if(work)detail(work,true)
   return !!work
 }
 return {browse,hud,tap,get open(){return dialog.open}}
}
