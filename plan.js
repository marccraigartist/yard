import {cityBox,cityCam} from './city.js'
import {maxCam} from './max7-walk.js'
import {pairCam} from './digitapolis.js'
import {mapCam,mtmTitle} from './mind.js'
import {ritesCam} from './rites.js'
import {entry} from './saatchi.js'
// Dimensions in metres. North is -Z. All locations except the photo study share a continuous ground plane.
import {overview} from './showground.js'
import {parkView} from './skate.js'
import {mazeName,mazeApproach} from './maze.js'
import {gallery,paradise} from './gallery.js'
export const edge=100,road=70
export const oldWallShift={north:[0,-34],east:[40,0],south:[0,36],west:[-40,0]}
export const sidings=[...[-26,-36,-46,-56].map(z=>[-56,56,z]),[2,62,-62]]
import {it,goddess,movie} from './sky-route.js'
export const buildings=[
 ['mill','Spinning mill',10,31,9,36,4,0,3],
 ['works','Foundry',-31,-10,6,36,2,1,1],
 ['store','Bonded store',-55,-38,5,27,3,0,1],
 ['city','Unit 12',...cityBox,3,2,0],
 ['join','Joinery',-31,-12,44,58,1,1,2],
 ['boiler','Boiler house',-5,13,45,58,2,0,2],
 ['print','Print works',24,50,44,58,2,1,2],
 ['repair','Repair shed',39,55,16,34,1,1,3],
 ['box','Signal hut',42,50,-21,-15,1,2,3],
 ['office','Weighbridge hut',-51,-43,-21,-16,1,2,1],
 ['cabin','Stores hut',35,42,3,9,1,2,0],

]
export const arches=[-42,-28,-14,0,14,28,42,-84,-70,70,84]
export const fleet=[
 // centre X, Z, type, length
 [-44,-26,0,14],[-28,-26,5,13],[-11.9,-26,1,15],[5.4,-26,0,16],[23,-26,1,16],[40,-26,5,14],
 [-41,-36,3,17],[-22.4,-36,3,17],[3,-36,2,18],[22.4,-36,2,18],[41.8,-36,2,18],
 [-43,-46,4,19],[-22.4,-46,4,19],[1,-46,5,13],[16,-46,0,15],[36,-46,1,16],
 [-38,-56,1,16],[-20.4,-56,0,16],[6,-56,3,17],[24.6,-56,3,17],[43.2,-56,3,17],
 [11,-62,1,15],[27,-62,0,15],[42,-62,5,13],[55,-62,0,11]
]
export const venues=[
 {name:'Goods yard',icon:'MapPin',surface:'bridge',cam:[-1.6,1.67,22,-.045,.105]},
 {name:'Foundry',icon:'Warehouse',surface:'worksIn',cam:[-15.8,1.67,30,.405,.164]},
 {name:'Box wagons',icon:'TrainFront',surface:'car3',cam:[1.1,1.67,-16.4,-.42,.075]},
 {name:'The arches',icon:'PanelTopOpen',surface:'t3w',cam:[2,1.67,1.1,.545,.13]},
 {name:'Boundary wall',icon:'BrickWall',surface:'east',cam:[93,1.67,11,-1.17,.01]},
 {name:'Reserved',icon:'FileImage',surface:'facade',cam:[260,1.65,9,0,.06]},
 {name:'Spinning mill',icon:'Building2',surface:'mill',cam:[1,1.66,35,-.68,.29]},
 {name:'Motor pool',icon:'Box',surface:'motor4',cam:[-26,1.66,43,-.47,.008]},
 {name:'Tube stock',icon:'TrainFront',surface:'car8',cam:[-1,1.67,-28.2,-.49,.06]},
 {name:'Commuter line',icon:'TrainFront',surface:'car12',cam:[-27.2,1.67,-38.1,-.53,.06]},
 {name:'Carriage road',icon:'TrainFront',surface:'car18',cam:[1.5,1.67,-48.4,-.48,.07]},
 {name:'Unit 12',icon:'Warehouse',surface:'cwFront',cam:cityCam,city:true},
 {name:'Print works',icon:'Warehouse',surface:'print',cam:[33,1.67,36,-2.74,.20]},
 {name:'Mill interior',icon:'Building2',surface:'millIn',cam:[13,1.67,17,-2.83,.01]},
 {name:'Works overview',icon:'Aperture',surface:'works',cam:[-38,19.8,60,-.58,-.395]},
 {name:'Above the rails',icon:'Aperture',surface:'car18',cam:[53,19.8,-59.45,2.42,-.37]},
 {name:'North sidings',surface:'car22',cam:[21,1.67,-71.5,-2.60,.055],outer:true},
 {name:'THE ARK OF EXTINCTION',surface:'arkHull0',cam:[49.3,18.5,19.3,-1.911,-.205],ark:true},
 {name:goddess.name,surface:'gdWall0S',cam:goddess.cam,sky:'gd'},
 {name:it.name,surface:'itWall0N',cam:it.cam,sky:'it'}
]
export const cityIndex=venues.findIndex(v=>v.city)
export const arkIndex=venues.findIndex(v=>v.ark)
export const galleryIndex=venues.length
venues.push({name:gallery.name,gallery:true,surface:'ccOuter0',get cam(){return [gallery.x+7.84,10.2,-52,.313,.02]}})
export const skateIndex=venues.length
venues.push({name:'Skatepark',skate:true,surface:'skBowl',cam:parkView})
export const paradiseIndex=venues.length
venues.push({name:paradise.name,gallery:true,paradise:true,surface:'ppOuter0',cam:[76.07,10.8,-59.4,-.087,-.047]})
export const mazeIndex=venues.length
venues.push({name:mazeName,maze:true,surface:'mazeH0_0B',cam:mazeApproach()})
export const showIndex=venues.length
venues.push({name:'Vehicle park',show:true,surface:'showwalkerL',cam:overview})
export const saatchiIndex=venues.length
venues.push({name:'SCRATCH MY GALLERY',saatchi:true,surface:'saPortL',cam:entry})
export const ritesIndex=venues.length
venues.push({name:'DIGITOPOLIS · Valdivia',rites:true,surface:'erSkin',cam:ritesCam})
export const mindIndex=venues.length
venues.push({name:mtmTitle,mind:true,surface:'mapGlass',cam:mapCam})
export const digiIndex=venues.length
venues.push({name:'DIGITOPOLIS · Anchorage',rites:true,digi:true,surface:'dgSkin',cam:pairCam})
import {tlCam} from './link-route.js'
export const sevenIndex=venues.length
venues.push({name:'SFVFS GALLERY',seven:true,surface:'sfShell0',cam:maxCam})
export const linkIndex=venues.length
venues.push({name:'Thameslink',thames:true,surface:'tlWorks',cam:tlCam})
export const itIndex=venues.findIndex(v=>v.sky==='it'),gdIndex=venues.findIndex(v=>v.sky==='gd'),cinemaIndex=venues.length
venues.push({name:'AT-AT Cinema',surface:'showwalkerR',sky:'film',cam:[movie[0],movie[5],movie[1],movie[3],movie[2]]})
export const signTypes=['10','20','30','5','noentry','giveway','stop','parking','warning','deadend','left','right','height']
export const signs=[
 [-5.2,13,1,0],[5.8,8.83,5,-.30],[9.4,27,0,-1.57],[-9.35,18,4,1.57],
 [-6,37,6,Math.PI],[17,39,7,-.5],[-32,39,3,1.46],[34,9,2,0],[-35,9,9,0],
 [-20,0,0,0],[20,0,0,0],[-45,1.14,8,.28],[47,1,11,-.5],[-4.99,-14,3,Math.PI],
 [17,-15,8,Math.PI],[34,-31,4,Math.PI],[-33,-31,10,0],[-52,-44,1,1.57],[52,-49,7,-1.5],[0,-61,6,0],[52,35,9,-1.7],[-54.76,52,11,0],
 [74,-17,0,Math.PI],[-74,-17,3,Math.PI],[66,3,0,0],[-66,3,1,0],
 [65.8,-65.5,5,0],[-65.8,-65.5,5,0],[56,48,6,Math.PI],[-52,65.5,6,Math.PI],
 [28,-74,7,0],[-60,-74,8,0],[52,58,3,Math.PI],[-43,75,7,Math.PI]
]
