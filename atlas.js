import {links,towers} from './sky-route.js'
import {parkBounds} from './skate.js'
import {exhibits} from './showground.js'
import {gallery,paradise} from './gallery.js?v=link1'
import {buildings,venues,fleet,arches,sidings,edge} from './plan.js'
export const fullPlan=[-edge-2,-edge-2,edge*2+4,edge*2+4].join(' ')
export function map(E){
 const [x,z,,yaw]=E.pose()
 const current='<g pointer-events="none" transform="translate('+x+' '+z+') rotate('+(-yaw*180/Math.PI)+')"><path d="M0 0 L-10 -16 L10 -16Z" fill="#ffda3b64"/><circle r="6.15" fill="#ffda3b" stroke="#111" stroke-width=".65"/></g>'
 const block=(x,z,w,h,c,opts='')=>'<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" rx=".3" fill="'+c+'" '+opts+'/>'
 const text=(x,z,s,size=4.5)=>'<text x="'+x+'" y="'+z+'" font-size="'+size+'" text-anchor="middle" fill="#e5e1d8">'+s+'</text>'
 const mz=E.maze
 const maze=block(mz.l,mz.n,mz.r-mz.l,mz.s-mz.n,'#444744')+
   '<path d="'+mz.walls.map(({A,B})=>'M'+A.join(' ')+'L'+B.join(' ')).join('')+'" stroke="#babbb1" stroke-width=".59" fill="none"/>'+
   '<circle cx="66.65" cy="-89.6" r="8.3" stroke="#fff5e1" stroke-width=".73" fill="#fa5b19"/>'+
   block(73.8,-90.95,8,2.7,'#202227')+block(81.4,-94.2,15.6,9.2,'#ffd438')+
   block(83.9,-2,3.36,69,'#ffecce')+block(76.42,13.2,18.32,42.6,'#165358','stroke="#ffecce" stroke-width=".75"')+
   '<path d="M77 20h17M77 25h17M77 30h17M77 35h17M77 40h17M77 45h17M77 50h17" stroke="#ffecce" stroke-width=".56"/>'
 const [l,n,r,s]=parkBounds
 const park=block(l,n,r-l,s-n,'#61635f','stroke="#d3bb80" stroke-width=".45"')+
   E.park.map(({box:[a,b,c,d],sx,x,z})=>sx?
    '<ellipse cx="'+x+'" cy="'+z+'" rx="9.6" ry="8.3" fill="#303e40" stroke="#e1dcca" stroke-width="1"/><ellipse cx="'+x+'" cy="'+z+'" rx="5.8" ry="5" fill="#808784"/>':
    block(a,b,c-a,d-b,'#344448','stroke="#ccc7bb" stroke-width=".35"')).join('')
 return '<svg id="map" viewBox="'+fullPlan+'" aria-label="Map of the goods yard">'+
 block(-edge,-edge,2*edge,2*edge,'#242829','stroke="#dec39e" stroke-width="1"')+
 '<path d="M-62 -70 H70 V0 C70 8 60.6 16 60.6 24 V49.9 A12.7 12.7 0 0 1 47.9 62.6 H21 C14.333 62.6 7.667 70 1 70 H-57.85V35C-57.85 27 -70 20 -70 12V-16.5C-70 -22.5 -62 -22.5 -62 -28.5V-70Z" fill="#262627" stroke="#48494a" stroke-width="6.8" />'+
 '<path d="M-62 -70 H70 V0 C70 8 60.6 16 60.6 24 V49.9 A12.7 12.7 0 0 1 47.9 62.6 H21 C14.333 62.6 7.667 70 1 70 H-57.85V35C-57.85 27 -70 20 -70 12V-16.5C-70 -22.5 -62 -22.5 -62 -28.5V-70Z" fill="none" stroke="#9a9989" stroke-width=".48" stroke-dasharray="2.6 2.4"/>'+
 [...sidings,[-edge,edge,-7]].map(([a,b,z])=>[-.76,.76].map(j=>block(a,z+j,b-a,.54,'#969897')).join('')).join('')+
 fleet.map(([x,z,t,l])=>block(x-l/2,z-1.5,l,3,['#b3715a','#daac58','#ce5b4a','#547d70','#bfc9cd','#9b948b'][t])).join('')+
 block(-edge,-12,2*edge,10,'#966148')+arches.map(x=>block(x-4.5,-12,9,10,'#393b3c')+block(x-4,-7.45,8,.9,'#ad9f86')).join('')+
 Array.from({length:10},(_,i)=>block(-97.45+i*19.49,-8.55,19.15,3.1,'#deedf8')).join('')+
 [-1,1].map(s=>block(93.7*s-2.55,-2,5.1,9.5,'#88a7c8')).join('')+
 buildings.map(([k,name,x,r,z,t,h])=>block(x,z,r-x,t-z,h===1?'#6b5d51':'#845e49','stroke="#c49777" stroke-width=".45"')+(k==='city'?block(x+5.94,z,8.9,t-z,'#395459')+block(x+9.02,z+3.09,2.74,17.79,'#d8d8cd')+block(x+9.02,z+18.9,2.74,1.98,'#ffb929')+block(x+7.74,t-.62,5.3,1.1,'#ffda3b'):block(x+(r-x)*.5,z,.24,t-z,'#ae8c72'))).join('')+
 park+maze+
 '<g transform="translate(-78 70)" fill="none" stroke="#aeeffe" stroke-width=".64"><circle r="12" fill="#284b5a"/><circle r="9.2"/><circle r="6" fill="#4d8892"/><path d="M-9.2 0H-12M6 -1.4H9.2M6 1.4H9.2"/></g>'+
 '<g transform="translate(-39 -86.4)" stroke="#ff8d46" stroke-width=".62"><rect x="-15.8" y="-11" width="31.6" height="22" fill="#154056" rx="5"/><path d="M-14 5Q-12-12 0-8T14-3Q14 9 1 7T-14 5Z" fill="none"/><path d="M0-7L7 5H-7Z" fill="#15549b" stroke="#b7d6f4"/></g>'+
 
 '<g transform="translate(-80 -40.5)"><circle r="16.7" fill="#563929" stroke="#d69864" stroke-width=".65"/>'+Array.from({length:9},(_,i)=>'<path transform="rotate('+40*i+')" d="M0 -16.7Q19 -9 0 0" fill="none" stroke="#dd9263" stroke-width=".48"/>').join('')+'</g>'+
 '<g transform="translate(-80 -82)"><circle r="16.8" fill="#183440" stroke="#79dbfa" stroke-width=".65"/>'+Array.from({length:11},(_,i)=>'<path transform="rotate('+(360*i/11)+')" d="M0 -16.8Q-18 -9 0 0" fill="none" stroke="#74c3de" stroke-width=".48"/>').join('')+'</g>'+
 block(-82,-70.65,4,18.8,'#649bb2','stroke="#b8ebff" stroke-width=".56"')+
 
 
 '<path d="M29.6 66.6H57.2V63.2H70.6V66.6H98.2V86.54H70.26V95.86H57.54V86.54H29.6Z" fill="#bc9b73" stroke="#fff2ce" stroke-width=".56"/>'+
 block(61.5,63,4.8,1.5,'#ffda3b')+
 exhibits.map(e=>'<g transform="translate('+e.x+' '+e.z+') rotate('+(-e.a*180/Math.PI)+')">'+block(-e.length/2,-e.width/2,e.length,e.width,e.color,'stroke="#090c10" stroke-width=".22"')+'</g>').join('')+
 block(gallery.x-gallery.w/2,gallery.z-gallery.depth,gallery.w,gallery.depth,'#e03894','stroke="#f6f4e7" stroke-width=".57"')+
 block(-26.6,-83.85,5.92,2.4,'#82d9ea','stroke="#edfaff" stroke-width=".48"')+
 block(gallery.x-1.7,gallery.z-.6,3.4,1.1,'#ffda3b')+
 
 
 towers.map(t=>block(t.l,t.n,t.r-t.l,t.s-t.n,t.id==='it'?'#080911':'#993b62',t.id==='it'?'stroke="#e4ebfe" stroke-width=".6"':'stroke="#f4cb93" stroke-width="1"')).join('')+
 links.map(b=>'<polyline points="'+b.path.map(q=>q.x+','+q.z).join(' ')+'" stroke="#a8e8fa" fill="none" stroke-width="1.6"/>').join('')+
 
 current+
 venues.map((v,i)=>i===5?'':'<g class="pin" data-to="'+i+'" transform="translate('+(v.city?-43.65:v.sky==='gd'?-54.125:v.sky==='it'?-86.8:v.sky==='film'?-10.4:v.ark?85.58:v.gallery&&!v.paradise?gallery.x:v.thames?26:v.seven?-78:v.mind?-39:v.rites?-80:v.show?-11.6:v.skate?86.75:v.paradise?82:v.maze?(mz.l+mz.r)/2:v.cam[0])+' '+(v.city?44.85:v.sky==='gd'?85.8:v.sky==='it'?24:v.sky==='film'?91:v.ark?34.5:v.paradise?-89.6:v.thames?-7:v.seven?70:v.mind?-86.4:v.digi?-82:v.rites?-40.5:v.saatchi?77:v.show?77:v.skate?-44.9:v.maze?-86.48:v.gallery&&!v.paradise?gallery.z-11:v.cam[2])+')"><circle r="5.1" fill="#131416" stroke="#ffffffaa" stroke-width=".32"/>'+text(0,1.72,String(i+1),4.85)+'</g>').join('')+'</svg>'
}
