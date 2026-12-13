// The raised steel ribs and the sliding door are part of the wagon's unrolled skin.
export function makeTrain(E,i,x,z,t,L,y){
 const {quad,box,tube,block,names,targets,loop,grey,iron,black,cream,white,rust}=E
 let k='car'+i,a=x-L/2,b=x+L/2,r=t===2?1.29:1.48,freight=t<2||t===5,open=t===5
 let f=y+1.16,h=f+(open?2.07:freight?3.02:2.74)
 let color=[[1.42,.49,.34],[2.07,1.31,.21],[1.82,.32,.22],[.26,.59,.39],[1.83,1.67,1.52],[1.14,1.01,.96]][t]
 names[k]=['Oxide box van','Yellow box van','Underground','Heritage coach','Commuter','Aggregate hopper'][t]+' · '+(i+1)
 let U=0
 for(let side of [1,-1]){
   let p=[],end=side===1?b:a
   p.push([0,0])
   if(freight){
     let steps=open?[.055,.16,.26,.36,.46,.56,.66,.76,.86,.96]:[.02,.082,.147,.217,.287,.356,.64,.71,.78,.85,.922,.982]
     for(let q of steps){
       let dx=q*L,v=open?.078:.068
       p.push([dx-.087,0],[dx-.056,v],[dx+.054,v],[dx+.087,0])
     }
   }else{
     for(let [l,h] of t===3?[[.008,.075],[.925,.992]]:[[.136,.258],[.743,.863]]){
        p.push([l*L,0],[l*L+.04,-.065],[h*L-.04,-.065],[h*L,0])
     }
   }
   p.push([L,0])
   let u=U
   for(let j=0;j<p.length-1;j++){
      let [m,n]=p[j],[m1,n1]=p[j+1],x0=x+side*(m-L/2),x1=x+side*(m1-L/2),z0=z+side*(r+n),z1=z+side*(r+n1),dist=Math.hypot(x1-x0,z1-z0)
      quad([x0,f,z0],[x1,f,z1],[x1,h,z1],[x0,h,z0],open?3:12+t,open?color:white,2,k,open?[m/3,0,m1/3,.9]:[m/L,0,m1/L,1],[u,f,u+dist,h])
      u+=dist
   }
   if(side===1)targets[k]=[(U+u)/2,(f+h)/2]
   U=u
   quad([end,f,z+side*r],[end,f,z-side*r],[end,h,z-side*r],[end,h,z+side*r],3,color,2,k,[0,0,.96,1],[U,f,U+r*2,h]);U+=r*2
   box(x,h,z+side*r,L+.07,.085,.092,3,iron)
   box(x,f,z+side*r,L+.09,.121,.088,3,iron)
   box(x,f-.182,z+side*(r-.13),L+.09,.18,.23,3,black)
   if(!y)block([a,z+side*r],[b,z+side*r])
   if(!y)block([end,z+r],[end,z-r])
   if(freight){
     for(let q=0;q<6;q++)box(end+.036*side,f+.23+q*(h-f-.46)/5,z,.107,.076,r*1.88,3,color)
     for(let j of [.76,1.13])tube([end+.129*side,f-.4,z+j],[end+.129*side,h-.01,z+j],.026,3,grey,5)
     for(let j=.05;j<h-f;j+=.338)box(end+.128*side,f+j-.27,z+.944,.052,.05,.433,3,iron)
   }else{
      box(end+side*.024,f+1.39,z,.09,2.74,1.02,3,iron)
      for(let j of [-1,1]){
         box(end+side*.071,f+1.74,z+j*.87,.084,1.15,.633,3,[.17,.24,.27])
         box(end+side*.097,f+.5,z+j*.87,.093,.13,.22,3,[1.64,.15,.09])
      }
   }
   box(end+.192*side,f-.31,z,.44,.215,.22)
   for(let j of [-1,1]){
      box(end+.2*side,f-.132,z+j*.91,.47,.158,.17)
      box(end+.46*side,f-.132,z+j*.91,.072,.24,.32,3,black)
      let cx=x+j*(L/2-2.14)
      let depth=z+side*.82
      box(cx,y+.76,depth,3.26,.44,.48,3,black)
      box(cx,y+.56,depth+side*.162,2.68,.166,.33,3,iron)
      for(let v of [-.86,.86]){
        let ox=cx+v
        tube([ox,y+.645,depth-.107],[ox,y+.645,depth+.107],.38,3,black,10,true)
        tube([ox,y+.645,depth+side*.115],[ox,y+.645,depth+side*.26],.156,3,grey,7,true)
      }
   }
 }
 loop[k]=U
 box(x,f-.14,z,L,.23,r*2,3,iron)
 if(open){
    for(let j=-4;j<=4;j++){
      let zz=r*j/4,zz1=zz+r/4,H=v=>h-.78+.69*Math.cos(v)
      if(j<4)quad([a,H(zz),z+zz],[b,H(zz),z+zz],[b,H(zz1),z+zz1],[a,H(zz1),z+zz1],1,[1.21,1.06,.8])
    }
 }else{
    for(let j=0;j<12;j++){
      let p=j*Math.PI/12,q=p+Math.PI/12,c=m=>z+r*Math.cos(m),H=m=>h+(freight?.222:.391)*Math.sin(m)
      quad([a,H(p),c(p)],[b,H(p),c(p)],[b,H(q),c(q)],[a,H(q),c(q)],3,grey)
      for(let edge of [a,b])quad([edge,h,c(p)],[edge,h,c(q)],[edge,H(q),c(q)],[edge,H(p),c(p)],3,color)
    }
    if(!freight)for(let j of [-1,0,1])box(x+j*4.41,h+.38,z,1.64,.16,1.33,3,grey)
 }
}
export function decorate(E,set){
 const {quad,box,tube,block,poly,sign,rand,names,targets,loop,grey,iron,black,gold,cream,white,rust}=E
 const motors=[
   [-5.9,9.4,'van',[2.14,1.63,.75],0],[6.91,16,'lorry',[1.66,.33,.22],1],[4.56,6.6,'car',[.4,.94,1.18],0],
   [15,4,'van',[.66,1.45,1.24],0],[-20,39,'lorry',[.61,.91,.87],0],[-12,40,'car',[1.77,.69,.24],0],
   [48,38,'car',[1.24,.42,.35],1],[-49,30,'van',[1.87,1.72,1.42],0],[-51,1.5,'lorry',[2.02,1.21,.25],0],
   [-22,3,'car',[.48,.82,.61],0],[26,-17,'van',[1.69,.31,.23],0],[-9,-51,'car',[1.53,1.38,.87],1],
   [-58,-84,'lorry',[1.7,.55,.33],1],[69.5,25,'van',[1.74,1.66,1.45],1],[-77.8,35.9,'lorry',[.64,1.34,1.31],0],
   [-38,86,'car',[1.91,1.47,.58],0]
 ]
 for(let [i,[x,z,model,col,rot]] of motors.entries()){
    if(i===14)continue
    set('motor'+i)
    let k='motor'+i,car=model==='car',lorry=model==='lorry',l=lorry?4.2:car?2.12:2.43,r=lorry?1.18:car?.81:.94
    names[k]='1970s '+model+' · '+(i+1)
    const P=(a,h,b)=>rot?[x-b,h,z+a]:[x+a,h,z+b]
    const part=(a,h,b,L,Y,D,color=col,m=3)=>box(...P(a,h,b),rot?D:L,Y,rot?L:D,m,color)
    // Pixel contours of the three orthographic elevations. Each section has
    // genuine depth, inward taper above the waist, separate tyres and roof.
    const profile=car?[[45,627],[60,603],[113,592],[248,572],[350,484],[410,468],[609,460],[752,466],[791,493],[881,582],[1119,599],[1188,611],[1206,629]]:
      lorry?[[59,849],[940,849],[944,1118],[963,1118],[969,893],[992,878],[1139,880],[1150,891],[1177,1001],[1191,1018],[1194,1061]]:
      [[66,204],[83,166],[116,35],[141,19],[928,19],[971,28],[1058,158],[1164,188],[1191,219]]
    const low=car?764:lorry?1119:379,ground=car?832:lorry?1262:460
    const start=profile[0][0],end=profile.at(-1)[0],unit=2*l/(end-start)
    const X=q=>(q-start)*unit-l,Y=q=>(ground-q)*unit
    const glassY=car?582:lorry?1000:161
    const point=(q,v,side)=>P(X(q),Y(v),side*(r-Math.max(0,glassY-v)*.00106))
    let wallColor=i<3?[1.04,1.04,1.04]:[[.75,.98,1.18],[.82,.92,.9],[1.1,.79,.6],[.74,1.05,.91]][i%4]
    const edgeEnd=2*l+2*r
    for(let side of [1,-1]){
      let U=q=>side===1?X(q)+l:edgeEnd+l-X(q)
      for(let j=1;j<profile.length;j++){
        let [a,h]=profile[j-1],[b,t]=profile[j],bot=q=>lorry&&q>=963?1182:low
        let m=bot(a),n=bot(b)
        if(lorry&&a===944)continue
        let g=quad(point(a,m,side),point(b,n,side),point(b,t,side),point(a,h,side),49,wallColor,2,k,[a/1254,1-m/1254,b/1254,1-t/1254],[U(a),Y(m),U(b),Y(t)])
        g.uv[g.uv.length-1]=1-h/1254;g.plan[g.plan.length-1]=Y(h)
        if(side===1){
          const glass=(car&&[248,791].includes(a))||(lorry&&a===1150)||(!lorry&&!car&&a===971)
          const finish=glass?[.45,.59,.67]:col.map(v=>v*.81)
          quad(point(a,h,-1),point(a,h,1),point(b,t,1),point(b,t,-1),3,finish,2,'',[0,0,.7,.6])
          if(glass)for(let edge of [-1,1])tube(point(a,h,edge),point(b,t,edge),.021,1,iron,5)
        }
      }
      const q=side===1?end:start,h=side===1?profile.at(-1)[1]:profile[0][1],base=lorry&&side===1?1182:low,u=side===1?2*l:2*l+edgeEnd
      quad(point(q,base,side),point(q,base,-side),point(q,h,-side),point(q,h,side),3,col,2,k,[0,0,1,1],[u,Y(base),u+r*2,Y(h)])
      let a=P(-l,0,side*r),b=P(l,0,side*r),c=P(side*l,0,-r),d=P(side*l,0,r)
      block([a[0],a[2]],[b[0],b[2]]);block([c[0],c[2]],[d[0],d[2]])
      part(side*(l+.043),Y(low)+.108,0,.139,.116,2*r+.082,grey,1)
      part(-l-.03,Y(low)+.342,side*r*.82,.062,.195,.137,[2,.155,.09])
      part(l+.03,Y(low)+.422,side*r*.82,.06,.079,.151,[2.3,1.01,.12])
      tube(P(l+.031,Y(low)+.31,side*r*.72),P(l+.078,Y(low)+.31,side*r*.72),lorry?.122:.089,1,cream,15,true)
      let mx=X(car?844:lorry?1111:997)
      part(mx,Y(glassY),side*(r+.046),.077,.044,.17,black)
      part(mx,Y(glassY)+.07,side*(r+.124),.115,.13,.038,iron)
      for(let wheel of (car?[[308,748,82],[1027,747,82]]:lorry?[[320,1192,73],[1027,1191,74]]:[[283,374,84],[1018,374,84]])){
         const [cx,cy,radius]=wheel,ox=X(cx),R=radius*unit
         tube(P(ox,R,side*(r-.34)),P(ox,R,side*(r+.018)),R,3,[.15,.14,.14],20,true)
         for(let j=0;j<22;j++){
          let a=j*Math.PI/11,b=(j+1)*Math.PI/11
          let edge=(t,d)=>[cx+Math.cos(t)*radius*d,cy+Math.sin(t)*radius*d]
          let pts=[edge(a,.008),edge(b,.008),edge(b,.97),edge(a,.97)]
          let g=quad(...pts.map(([q,v])=>P(X(q),R+(cy-v)*unit,side*(r+.022))),49,white,2,'',[0,0,1,1])
          for(let [j,[q,v]] of pts.entries()){g.uv[g.uv.length-8+2*j]=q/1254;g.uv[g.uv.length-7+2*j]=1-v/1254}
         }
      }
    }
    loop[k]=edgeEnd*2
    part(0,Y(low)-.049,0,2*l-.05,.10,1.85*r,black)
    if(lorry){part(0,.674,0,2*l-.15,.31,r*1.65,iron);part(-.49,.57,.8,1.19,.29,.33,black);part(X(953),1.84,0,.138,2,1.88*r,iron)}
    part(l+.017,Y(low)+.303,0,.064,lorry?.464:.17,r*1.07,black)
    for(let m=0;m<4;m++)part(l+.058,Y(low)+.24+m*.042,0,.027,.014,r*1.1,grey,1)
    if(!car){
      let h=Y(profile[0][1])-Y(low)
      part(-l-.024,Y(low)+h*.55,0,.044,.90*h,.027,iron)
      for(let j of [-1,1]){
       part(-l-.048,Y(low)+h*.41,j*.107,.036,.046,.154,iron)
       if(lorry)part(-l-.049,Y(low)+h*.5,j*.59,.046,h*.95,.041,grey)
      }
    }
    part(-l-.052,Y(low)+.26,0,.059,.122,.53,gold)
    part(l+.075,Y(low)+.13,0,.03,.11,.48,cream,1)
    targets[k]=[l*.68,Y(low)+.32]
 }
 set('extras')
 let x=-7.4,z=30.4
 names.loo='Portable loo';targets.loo=[.592,1.18]
 poly('loo',[[x-.61,z+.6],[x+.61,z+.6],[x+.61,z-.6],[x-.61,z-.6],[x-.61,z+.6]],.135,2.174,3,2,[.26,1.49,1.53],true)
 box(x,.082,z,1.304,.16,1.297,3,black);box(x,2.235,z,1.338,.156,1.34,1,cream)
 for(let m of [-.49,.49])box(x+m,1.15,z+.613,.05,2,.079,3,iron)
 box(x-.34,1.19,z+.641,.078,.24,.075,3,black)
 for(let y of [1.86,1.94,2.02])box(x,y,z+.653,.63,.031,.027,3,black)
 sign(x,1.58,z+.658,.364,.259,48)
 for(let [x,z] of [[-8,32],[8,24],[-33,7],[32,6],[-29,-15],[28,-14],[-54.65,59.7],[55,13],[6,43],[47,-41],[-42,-43],
    [-72,-60],[-58,-31],[-74,16],[-64.4,58.3],[65.8,-69.3],[74,-29],[71,16],[76.1,63.5],
    [-43.7,73.4],[-3,74],[48.5,58.85],[-49.8,-74],[0,-74],[42,-74]]){
    tube([x,0,z],[x,7.41,z],.086,3,iron,7)
    tube([x,0,z],[x,.89,z],.141,3,iron,7)
    tube([x,7.32,z],[x-1.51,7.71,z],.043,3,iron,6)
    box(x-1.76,7.69,z,1.01,.174,.297);box(x-1.76,7.588,z,.91,.062,.285,1,[1.55,1.12,.69],4)
    block([x-.05,z],[x+.05,z])
 }
 for(let [x,z,n] of [[-12,11,3],[14,31,5],[-18,7.72,3],[14.6,2,4],[-54,1,3],[37,38,6],[-32,21,5],[8,31,3],[-23,-16,4],[-20,32,4],[30.6,-17,2],[-94.5,75.8,4],[69.3,51,5],[52,93,5],[-75,12,2]]){
   for(let h=0;h<n;h++){
     for(let j=-1;j<=1;j++)box(x+j*.65,h*.17+.059,z,.13,.127,1,1,[.53,.32,.161])
     for(let j=-3;j<=3;j++)box(x+rand()*.07,h*.17+.146,z+j*.15,1.61,.048,.116,1,[.83,.65,.38])
   }
   block([x-.65,z],[x+.65,z])
 }
 // White paint on the yard roads has almost worn away.
 for(let x of [-3.26,3.26])for(let z=0;z<38;z+=4.56)quad([x,.011,z],[x+.11,.011,z],[x+.11,.011,z+2.6],[x,.011,z+2.6],2,[2.61,2.2,1.55],2)
 for(let c=-42;c<=42;c+=14)for(let s of [-1,1]){
    x=c+s*4
    quad([x,.01,-13],[x+.11,.01,-13],[x+.11,.01,-1],[x,.01,-1],2,[2.43,1.84,.71],2)
 }
 // Grass breaking through the tracks and paving
 set('grass')
 for(let n=0;n<570;n++){
   let x,z
   if(n<180){x=rand()*116-58;z=-23.9-10*(n%4)+rand()*.77}
   else if(n<390){x=rand()*198-99;z=n%2?99.48:-99.74}
   else{x=(n%2?1:-1)*(n%3===0?99.42:9.36);z=n%3===0?rand()*198-99:rand()*24+8}
   const t=.07+rand()**2*.49
   for(let j=0;j<9;j++){
     let a=x+rand()*.64,b=z+rand()*.41,q=a+rand()*.37-.17,h=t*(.5+rand())
     let c=rand()*.59+.49
     quad([a,.02,b],[a+.063,.02,b+.032],[q+.002,h,b+.13],[q,h,b+.13],1,[c*.72,c*.88,c*.38],2)
   }
 }
}
