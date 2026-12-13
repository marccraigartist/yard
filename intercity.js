// Static diesel power car in the glass hall. Coordinates are in metres,
// with the rails running along local Z and the cab facing the entrance.
export const rear=3.09,nose=rear+17.79
export function intercity(K){
 const {face,wall,quad,beam,targets,names}=K
 const steel=[.245,.25,.268],rubber=[.073,.078,.089],chrome=[.735,.763,.765],coal=[.131,.145,.174],lemon=[1.025,.755,.118],white=[1.06,1.04,.965]
 const tag=(id,name,p)=>{names[id]='InterCity 125 · '+name;targets[id]=p}
 const start=rear+.16,cab=18.29,dx=1.37,low=.91,high=3.46
 // The rails sit flush with the polished concrete.
 face(0,.025,12.06,1.83,.012,21.86,steel,26)
 for(let j=0;j<34;j++)face(0,.035,1.33+j*.647,1.95,.016,.186,[.285,.238,.216],26)
 for(const s of [-1,1]){
   face(.747*s,.072,12.05,.075,.096,21.9,chrome,19)
   face(1.93*s,.03,11.98,.059,.013,21.3,lemon,26)
   for(let j=0;j<33;j++)face(1.78*s,.031,1.58+j*.65,.136,.014,.081,lemon,26)
 }
 face(0,.815,11.635,2.61,.292,16.94,coal,26)
 face(0,.581,10.91,2.36,.667,6.92,[.172,.193,.219],26)
 for(const s of [-1,1]){
   for(let j=0;j<8;j++){
     face(1.18*s,.535,7.96+j*.83,.105,.551,.79,steel,26)
     face(1.24*s,.679,7.96+j*.83,.026,.044,.16,chrome,26)
   }
   for(const z of [5.79,16.33]){
     for(const a of [z-1.06,z+1.06]){
       beam([s*.639,.554,a],[s*.847,.554,a],.442,rubber,18)
       beam([s*.85,.554,a],[s*.894,.554,a],.351,steel,16)
       beam([s*.89,.554,a],[s*1.17,.554,a],.165,rubber,10)
       beam([s*1.17,.554,a],[s*1.24,.554,a],.127,chrome,10)
     }
     face(s*1.075,.712,z,.166,.22,3.05,steel,26)
     face(s*1.107,.456,z,.117,.16,1.515,rubber,26)
     for(let u of [-.58,.58])for(let i=0;i<5;i++)
       face(s*1.11,.54+i*.047,z+u,.255,.023,.23,chrome,26)
     face(s*1.12,.56,z,.13,.353,.633,coal,26)
   }
   const id=s<0?'icLeft':'icRight'
   tag(id,s<0?'West side':'East side',[(cab-start)/2,2.08])
   const a=s<0?start:cab,b=s<0?cab:start
   wall([dx*s,a],[dx*s,b],low,high,white,27,s<0?194:195,id,[0,0,1,1],[0,low,cab-start,high])
   for(const u of [start+.55,start+11.37]){
     for(const h of [.34,.555,.786])face(1.279*s,h,u,.207,.051,.627,chrome,26)
     for(let k of [-1,1])beam([s*1.405,1.1,u+.42*k],[s*1.405,2.13,u+.42*k],.022,chrome)
   }
   face(1.361*s,.914,10.77,.039,.055,cab-start,steel,26)
   for(let n=0;n<7;n++){
     const arc=i=>[s*(.908+.462*Math.cos(i*Math.PI/14)),high+.475*Math.sin(i*Math.PI/14)]
     const [x,y]=arc(n),[u,v]=arc(n+1)
     quad([x,y,start],[x,y,cab],[u,v,cab],[u,v,start],59,coal,20)
   }
 }
 face(0,3.903,10.77,1.836,.065,15.04,coal)
 for(let j=0;j<8;j++)face(0,3.95,4.27+j*1.695,1.65,.036,1.628,steel)
 for(let z of [5.5,7.26,12.65]){
   beam([0,3.97,z],[0,4.012,z],.721,rubber,24)
   for(let j=-7;j<=7;j++)face(j*.09,4.024,z,.024,.02,2*Math.sqrt(.488-j*j*.0081),steel)
 }
 wall([dx,start],[-dx,start],low,high,coal,26,59,'icRear',[0,0,1,1],[0,low,2*dx,high])
 tag('icRear','Rear',[dx,1.72])
 face(0,3.65,start,2.38,.565,.04,coal)
 face(0,2.011,rear+.091,1.041,2.208,.133,rubber,26)
 face(0,2.02,rear,.861,1.87,.039,steel,26)
 // Rings of the streamlined nose. The windscreen is pitched back above
 // the yellow bonnet, with a pair of independent wipers and a lamp recess.
 const profile=[
   [.385,.916,20.46],[.52,1.113,20.65],[.91,1.238,20.821],[1.15,1.27,nose],[1.67,1.29,nose-.09],
   [1.893,1.288,20.62],[2.22,1.25,20.196],[2.354,1.239,20.05],[2.433,1.214,19.96],
   [3.381,1.115,19.112],[3.498,1.075,18.996],[3.72,1.006,18.82],[3.929,.905,18.33]
 ]
 const shade=[.6,.76,.84,.93,.965,1.025,1.055,1,1,1,1.02,1.07,1.12]
 const pt=(r,t,off=0)=>{
   const [y,w,z]=profile[r]
   return [w*t,y,z+off-(.139*t*t+.271*t**8)*Math.min(1,(z-cab)*1.085)]
 }
 tag('icCab','Cab front',[1.275,1.98])
 for(let j=0;j<profile.length-1;j++){
   const screen=j===8,trim=j===7||j===9,col=screen?[.089,.154,.218]:trim?rubber:j===0?coal:lemon
   for(let i=-7;i<7;i++){
     const a=i/7,b=(i+1)/7
     const panel=quad(pt(j,a),pt(j,b),pt(j+1,b),pt(j+1,a),59,col,screen?18:27,'icCab',[0,0,1,1],
        [(1+a)*1.275,profile[j][0],(1+b)*1.275,profile[j+1][0]])
     let n=panel.tint.length-12
     for(const [k,t] of [[j,a],[j,b],[j+1,b],[j+1,a]]){
       const factor=(screen?1:shade[k])*(1-.13*t**4)
       for(const ch of col)panel.tint[n++]=ch*factor
     }
   }
   for(const s of [-1,1]){
     const back=k=>[s*(k>10?profile[k][1]:dx),profile[k][0],cab]
     const key=s<0?'icCabLeft':'icCabRight'
     if(!j)tag(key,s<0?'Cab west':'Cab east',[.82,1.52])
     const u=t=>s<0?t:2.24-t
     const panel=quad(back(j),pt(j,s),pt(j+1,s),back(j+1),59,screen?coal:lemon.map(v=>v*(j<2?.62:j===2?.83:.965)),26,
       key,[0,0,1,1],[u(0),profile[j][0],u(pt(j,s)[2]-cab),profile[j+1][0]])
     panel.plan[panel.plan.length-4]=u(pt(j+1,s)[2]-cab)
   }
 }
 // Conceal the join between the curved roof and the cab fairing.
 face(0,3.918,18.304,1.817,.022,.068,coal)
 face(0,.384,19.412,1.823,.024,2.068,coal)
 for(let t of [-1,0,1])beam(pt(8,t,.02),pt(9,t,.02),t===0?.025:.067,rubber)
 for(const s of [-1,1]){
   beam(pt(8,s*.75,.04),pt(9,s*.291,.047),.014,rubber)
   beam(pt(8,s*.318,.051),pt(9,s*.291,.051),.022,rubber)
   const x=.839*s
   face(x,1.45,20.739,.566,.312,.244,rubber,26)
   face(x,1.45,20.862,.523,.266,.012,[.19,.195,.207],26)
   for(const [i,h] of [[-.129,.1],[.126,.074]]){
     beam([x+s*i,1.45,20.87],[x+s*i,1.45,20.89],h,chrome,12)
     beam([x+s*i,1.45,20.895],[x+s*i,1.45,20.92],h*.82,i<0?white:[.9,.116,.052],12)
   }
   for(let k=0;k<4;k++){
     const z=20.565+.032*k
     face(.799*s,.744+k*.075,z,.436,.031,.36,coal,26)
   }
 }
 face(0,1.48,20.852,.7,.17,.054,coal,26)
 face(0,1.486,20.882,.593,.036,.012,chrome,26)
 for(let k=0;k<6;k++)face(0,.944+k*.046,20.795+.009*k,1.104,.023,.128,rubber,26)
 face(0,.513,20.624,.647,.282,.085,[.168,.178,.185],26)
}
