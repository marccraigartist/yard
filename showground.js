// The south hardstanding, looking across the service road. All dimensions in metres.
// Local +X points towards the nose. Leave the existing two-tone saloon in its bay.
export const exhibits=[
 ['walker','AT-AT',-10.4,90.3,.216,24,10,22.5,'#bbbcb7'],
 ['bus','Route 19',-37.45,78.9,.155,11.35,2.55,4.4,'#e22826'],
 ['monster','Monster truck',-26.3,78.6,2.67,5.75,3.55,3.44,'#2e353c'],
 ['bat','Batmobile',-18.1,78.3,.38,5.78,2.18,1.44,'#1e242a'],
 ['ecto','Ecto-1',-9.95,78.38,2.81,6.54,2.18,2.68,'#f1ede5'],
 ['checker','New York taxi',-1.68,78.7,.56,5.26,1.97,1.68,'#ffc22b'],
 ['london','London taxi',5.56,78.65,.63,4.58,1.87,1.84,'#202225'],
 ['red','Red three-wheeler',12.37,78.8,.63,3.36,1.49,1.44,'#f03728'],
 ['plane','Spitfire',-27.25,91.2,.94,9.4,11.23,3.53,'#83937b'],
 ['heli','Helicopter',12.64,89.55,2.91,16.35,14.5,4.76,'#818578']
].map(([id,name,x,z,a,length,width,height,color])=>({id,name,x,z,a,length,width,height,color,c:Math.cos(a),s:Math.sin(a)}))
export const toYard=(e,x,z)=>[e.x+x*e.c+z*e.s,e.z-x*e.s+z*e.c]
export const onShowground=(x,z)=>x>-46.4&&x<22.58&&z>=66&&z<100
export const overview=[-11.43,19.9,50.91,Math.PI-.062,-.29]
export const overviewZoom=.724
const aim=(x,z,y,a,b,h,zoom=1)=>[x,z,Math.atan2(h-y,Math.hypot(x-a,z-b)),Math.atan2(x-a,z-b),zoom,y]
export function exhibitView(id){
 const e=exhibits.find(v=>v.id===id)
 if(id==='wide')return [overview[0],overview[2],overview[4],overview[3],overviewZoom,overview[1]]
 if(id==='plates')return aim(-8.6,81.24,18.46,-10.4,90.3,18.1,.87)
 if(id==='feet')return aim(-11.25,85.7,1.67,-5.9,86.2,.81,.86)
 if(id==='walker')return aim(8.55,62.1,4.3,-7.13,90.3,12.06,.88)
 const [dx,dz,y,tx,ty,zoom]=({
   bus:[8.6,-8.7,2.36,.8,1.97,.865],monster:[4.34,5.05,1.64,.32,2.245,.865],
   bat:[4.05,-4.05,1.46,.44,.418,.882],ecto:[4.05,4.9,1.93,.46,.735,.86],
   checker:[3.46,-4.64,1.41,.43,.6,.92],london:[3.37,-3.7,1.32,.38,.648,.944],
   red:[3.16,-2.97,.837,.25,.5,1],plane:[6.6,-7.43,5.09,1.07,1.64,.864],
   heli:[7.43,8.54,4.48,.012,1.29,.812]
 })[id]
 const [x,z]=toYard(e,dx,dz),[a,b]=toYard(e,tx,0)
 return aim(x,z,y,a,b,ty,zoom)
}
export const showSite='the vehicle collection'
export function atExhibitPose(x,z){
 for(const id of ['wide','plates','feet',...exhibits.map(e=>e.id)]){
   const [u,v]=exhibitView(id)
   if(Math.hypot(x-u,z-v)<.6)return id
 }
}

