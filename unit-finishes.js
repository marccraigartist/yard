// The wall finishes, shutters and HST coachwork are the substrate for
// the studio's usual per-surface artwork, never baked into a user's layers.
export function unitFinishes(canvas,brick){
 let seed=155183
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const out=[]
 function sheet(w,h,bg,draw,noise=0){
   const c=canvas(w,h),g=c.getContext('2d')
   g.fillStyle=bg;g.fillRect(0,0,w,h)
   draw(g,w,h)
   if(noise){
     const im=g.getImageData(0,0,w,h)
     for(let i=0;i<im.data.length;i+=4){
       const k=(rand()+rand()-1)*noise
       for(let j=0;j<3;j++)im.data[i+j]+=k
     }
     g.putImageData(im,0,0)
   }
   out.push(c)
 }
 function rub(g,w,h,strength){
   g.save();g.globalAlpha=strength;g.globalCompositeOperation='multiply'
   for(let j=0;j<3;j++)for(let i=0;i<4;i++)g.drawImage(brick,i*w/4,j*h/3,w/4,h/3)
   g.restore()
 }
 function chips(g,w,h,n,edge){
   for(let i=0;i<n;i++){
     const x=w*rand(),y=edge?(rand()<.7?h-h*.14*rand()**3:h*.064*rand()**4):rand()*h
     const size=rand()**4*(edge?21:12)+.8
     g.fillStyle=i%3?'#3e291e38':'#fffbe760'
     for(let j=0;j<10;j++)g.fillRect(x+size*rand(),y+size*rand(),.57+rand()*size*.46,1+rand()*size*.26)
     if(i%13===0)g.fillRect(x,y,1,rand()*h*.14)
   }
 }
 // Patchy limewash, with brick and grout breaking through at slab level.
 sheet(1024,768,'#fffcf8',(g,w,h)=>{
   rub(g,w,h,.054)
   for(let i=0;i<135;i++){
     const x=w*rand(),y=h*rand(),r=rand()*122+29
     const shade=g.createRadialGradient(x,y,0,x,y,r)
     shade.addColorStop(0,i%4?'#877c6a0c':'#fffef83b');shade.addColorStop(1,'#ffffff00')
     g.fillStyle=shade;g.fillRect(x-r,y-r,2*r,2*r)
   }
   g.save();g.beginPath();g.moveTo(0,h)
   for(let i=0;i<=w;i+=3)g.lineTo(i,h-6-rand()*12-(1+Math.sin(i*.042))**5*rand()*2.6)
   g.lineTo(w,h);g.clip();rub(g,w,h,.69);g.restore()
   chips(g,w,h,1240,true)
 },12)
 // Two original, text-free painted loading bays.
 for(const side of [0,1])sheet(1024,768,'#192129',(g,w,h)=>{
   const cl=side?['#eee6c9','#ff5524','#00b0aa','#10141b','#ffd24b']:['#1ccec1','#ffcc27','#eeeee6','#13131c','#ff4c25']
   const line=(c,s,...p)=>{
     g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(...p[0])
     for(const q of p.slice(1))q.length===2?g.lineTo(...q):g.bezierCurveTo(...q)
     g.stroke()
   }
   g.save()
   if(side){g.translate(w,0);g.scale(-1,1)}
   g.fillStyle=cl[0];g.fillRect(80,0,326,740)
   for(let i=0;i<1700;i++){
     const x=65+rand()*850,y=180+rand()*410,r=rand()**8*79+2
     g.fillStyle=cl[i%5];g.globalAlpha=.25+rand()*.67
     g.beginPath();g.arc(x,y,r,0,6.29);g.fill()
     if(i%6===0)g.fillRect(x,y,rand()*4,rand()*187)
   }
   g.globalAlpha=1
   g.fillStyle=cl[4];g.beginPath();g.arc(600,300,285,0,6.29);g.fill()
   for(let i=0;i<9;i++)line(cl[3],8,[0,570+i*25],[1015,95+i*25])
   for(let j=0;j<3;j++)line(cl[1],36,[440+j*73,800],[873+j*73,-75])
   const loop=[[36,670],[800,-120,1020,460,731,510],[115,603,292,-206,510,185],[660,550,105,806,95,491],[83,203,809,215,1095,504]]
   for(const [c,r] of [[cl[3],104],[cl[2],87],[cl[3],63],[cl[0],34]])line(c,r,...loop)
   for(let i=0;i<6;i++)line(cl[2],5,[670,752+i*13],[1060,523+i*13])
   g.restore()
   for(let j=0;j<h;j+=17){g.fillStyle='#0b0b0c66';g.fillRect(0,j,w,3);g.fillStyle='#ffffff30';g.fillRect(0,j+3,w,2)}
   chips(g,w,h,2350,false)
 },25)
 // One atlas per flank keeps the lettering upright on either side. The
 // canvas also contains the flush grilles so paint crosses the vents.
 for(const left of [true,false])sheet(3072,544,'#32353b',(g,w,h)=>{
   const C=(a,b,t,v,c)=>{g.fillStyle=c;g.fillRect(a,b,t,v)}
   const text=(s,x,y,font,c)=>{g.font=font;g.fillStyle=c;g.fillText(s,x,y)}
   g.save()
   if(!left){g.translate(w,0);g.scale(-1,1)}
   C(0,0,w,6,'#e37932');C(0,346,w,198,'#d7d6c9')
   C(0,346,w,17,'#fffff6');C(0,363,w,37,'#cb2026')
   C(0,529,w,15,'#979992')
   C(2648,0,424,h,'#f6b923')
   function vent(x,y,v,t,n){
     C(x,y,v,t,'#0d1013')
     for(let i=0;i<n;i++)C(x+4,y+4+(t-5)*i/n,v-8,3,'#4b5053')
     for(let i=1;i<v/64;i++)C(x+i*64,y,5,t,'#262932')
   }
   vent(243,36,573,251,29);vent(881,44,443,102,15)
   vent(1896,25,276,94,14);vent(291,429,478,72,11)
   for(let x of [6,219,836,1360,2210,2503,2651]){
     C(x,4,4,535,'#17191b9a');C(x+5,5,2,525,'#eeeeef4a')
     for(let y=21;y<527;y+=36)C(x+11,y,4,4,'#d9d9d49c')
   }
   for(let x of [36,2248]){
     C(x,31,152,483,'#14181b');C(x+5,36,142,473,'#515256')
     C(x+17,72,118,130,'#151719');C(x+22,77,108,120,'#293c42')
     C(x+19,248,23,10,'#c2bdad');C(x+17,346,123,54,'#c82225')
     C(x+17,346,123,14,'#eee6d4');C(x+17,400,123,110,'#d6d7cf')
   }
   C(2673,26,368,208,'#15191a');C(2683,37,349,185,'#374954')
   C(2825,31,12,196,'#0d151b');C(2683,44,349,14,'#778487')
   for(let x of [2458,2542])C(x,303,9,124,'#b9b6af')
   g.restore()
   const x=left?1150:w-2130
   text('INTERCITY',x,298,'italic bold 132px Georgia,serif','#f9fbf8')
   text('43  125',left?2734:82,466,'bold 51px Arial,sans-serif','#171819')
   const bird=x+875
   g.fillStyle='#fff';g.beginPath();g.moveTo(bird-62,301)
   for(const [u,v] of [[-9,237],[-56,143],[13,200],[89,176],[45,213],[88,218],[29,236],[-18,313],[1,258]])g.lineTo(bird+u,v)
   g.closePath();g.fill()
   const grad=g.createLinearGradient(0,0,0,h)
   for(const [k,c] of [[0,'#ffffff25'],[.42,'#ffffff02'],[.8,'#18161701'],[1,'#241f1b45']])grad.addColorStop(k,c)
   C(0,0,w,h,grad)
   for(let i=0;i<3500;i++)C(rand()*w,rand()*h,rand()*2,rand()*22,'#211b1b10')
 },8)
 return out
}
