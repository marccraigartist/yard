// A single locally generated material sheet for the displays. Names and markings
// remain under the paint layer, including across door seams and panel joins.
export const rects={
 enamel:[0,0,512,512],armour:[512,0,1024,768],rubber:[0,512,512,256],
 wheel:[0,768,512,512],hub:[512,768,512,512],roundel:[1024,768,512,512],
 target:[1536,0,512,512],ghost:[1536,512,512,512],bat:[1536,1024,512,256],
 grille:[0,1280,512,256],check:[512,1280,1024,64],cab:[512,1344,256,192],
 route:[768,1344,768,192],plate:[1536,1280,512,128],ny:[1536,1408,512,128],
 ad:[0,1536,1024,192],taxi:[1024,1536,512,192],reg:[1536,1536,512,128],
 tread:[1536,1664,512,128],cabplate:[0,1728,512,128],navy:[0,1856,512,128],round:[512,1728,256,256],
 digits:[768,1728,512,256],rt:[1280,1728,256,256],license:[1536,1792,512,128],
 headlights:[1536,1920,512,128],glass:[0,1984,1536,64]
}
export function livery(canvas){
 const c=canvas(2048,2048),g=c.getContext('2d')
 let seed=1945
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const box=(col,x=0,y=0,w=2048,h=2048)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const dot=(col,x,y,r)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const label=(s,x,y,size,w,col='#fff',font='Barlow')=>{
   g.font='800 '+size+'px '+font;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)
 }
 const panel=(k,col,draw)=>{
   const [x,y,w,h]=rects[k];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();box(col,0,0,w,h);draw(w,h);g.restore()
 }
 const white='#f4f1df',blk='#101214',red='#df151e',blue='#0b1a30'
 box('#fff')
 for(const [k,base] of [['enamel',242],['armour',215],['rubber',188]]){
   panel(k,'white',(w,h)=>{
     const im=g.createImageData(w,h)
     for(let i=0;i<w*h;i++){
       const n=base+(rnd()-.5)*(k==='armour'?27:k==='rubber'?27:8)
       im.data.set([n,n,n,255],4*i)
     }
     g.putImageData(im,...rects[k].slice(0,2))
     if(k==='enamel'){
       const shade=g.createLinearGradient(0,0,0,h)
       for(const [a,c] of [[0,'#ffffff01'],[.23,'#fffefa6a'],[.49,'#ffffff01'],[.93,'#0b0b0b0d'],[1,'#05040a1d']])shade.addColorStop(a,c)
       box(shade,0,0,w,h)
     }
     if(k!=='armour')return
     for(let j=0;j<38;j++){
       const x=rnd()*w,y=rnd()*h,r=90+rnd()*264
       const stain=g.createRadialGradient(x,y,0,x,y,r)
       stain.addColorStop(0,rnd()>.38?'#53474030':'#fffcdd33');stain.addColorStop(1,'#413b3300')
       box(stain,x-r,y-r,r*2,r*2)
     }
     for(const a of [0,1,2,3]){
       g.save()
       g.translate(a===1||a===2?w:0,a>=2?h:0);g.rotate(a*Math.PI/2)
       const sh=g.createLinearGradient(0,0,0,92)
       sh.addColorStop(0,'#18181862');sh.addColorStop(.15,'#18181827');sh.addColorStop(1,'#18181800')
       box(sh,0,0,w,92);g.restore()
     }
     for(let i=0;i<930;i++){
       const x=rnd()*w,y=rnd()*h,s=10+rnd()*176
       const grad=g.createLinearGradient(x,y,x,y+s)
       grad.addColorStop(0,rnd()<.5?'#36240f20':'#fff9e631');grad.addColorStop(1,'#31201500')
       box(grad,x,y,1+rnd()*18,s)
     }
     for(let x of [0,502,1020]){box('#666762',x,0,3,h);box('#faf9f3',x+3,0,3,h)}
     for(let y of [0,766,604]){box('#494847',0,y-3,w,3);box('#faf9f1',0,y,w,2)}
     for(let x of [21,484,523,1000])for(let y=24;y<h;y+=90){
       dot('#fff',x,y+2,4.7);dot('#51504e',x,y,4);dot('#9a9b9a',x,y,2)
     }
     for(let y of [25,64,90,552,620])for(let x of [34,545]){
       if(rnd()>.25)box('#494b4c42',x,y,rnd()*117,6+rnd()*11)
     }
   })
 }
 for(const k of ['wheel','hub']){
   panel(k,'#18181a',()=>{
     const grad=g.createLinearGradient(0,0,0,512)
     for(const [i,col] of ['#606364','#fbffff','#888986','#343735','#d5d6cf','#5d605f','#fff'].entries())grad.addColorStop(i/6,col)
     dot(grad,256,256,254);dot('#333536',256,256,230);dot(grad,256,256,219)
     for(let i=0;i<16;i++){
       let t=i*Math.PI/8
       dot('#212324',256+Math.sin(t)*176,256+Math.cos(t)*176,26)
       dot('#0c1013',256+Math.sin(t)*176,252+Math.cos(t)*176,21)
     }
     dot('#25282d',256,256,138);dot(grad,256,256,130)
     if(k==='hub')dot(grad,256,256,166)
     else for(let i=0;i<6;i++){
       let t=i*Math.PI/3
       dot('#202123',256+Math.sin(t)*92,256+Math.cos(t)*92,21)
       dot('#dbdcd6',256+Math.sin(t)*92,252+Math.cos(t)*92,14)
     }
     dot('#313435',256,256,49);dot(grad,256,256,42)
   })
 }
 panel('roundel',blue,()=>{dot('#f1bd35',256,256,255);dot(blue,256,256,225);dot(white,256,256,156);dot(red,256,256,67)})
 panel('target',blue,()=>dot('#ad3028',256,256,118))
 panel('round',red,()=>{dot(white,128,128,125);dot(red,128,128,94);box(white,0,109,256,37);label('LONDON',128,130,29,207,red)})
 panel('ghost','#e9eae5',()=>{
   dot(red,256,256,248);dot(blk,256,256,185)
   dot(white,240,175,92);dot(white,272,262,111);dot(white,110,212,43);dot(white,400,199,48)
   box(white,102,212,312,41);dot(blk,192,153,9);dot(blk,248,152,10);dot(blk,218,189,18)
   g.translate(256,256);g.rotate(-.71);box(red,-233,-32,466,65)
 })
 panel('bat',blk,()=>{g.fillStyle='#fa3221';g.beginPath()
   for(let [x,y] of [[0,4],[147,67],[203,71],[224,11],[237,44],[275,44],[288,11],[309,71],[365,67],[512,4],[482,219],[391,174],[323,187],[256,253],[188,187],[121,174],[30,219]])g.lineTo(x,y)
   g.fill()
 })
 panel('grille','#131518',()=>{for(let i=0;i<508;i+=24){box('#ccc',i,2,7,252);box('#585859',i+7,2,4,252)}for(let j=0;j<256;j+=36)box('#aaaaaa6a',0,j,512,3)})
 panel('check',white,()=>{for(let j=0;j<4;j++)for(let i=j%2;i<64;i+=2)box(blk,i*16,j*16,16,16)})
 panel('cab','#ffb516',()=>{dot(blue,128,96,92);label('TAXI',128,100,77,165,white)})
 panel('route','#101414',()=>{label('Finsbury Park',293,99,82,508,white,'Arial');label('19',654,106,139,181,white,'Arial')})
 panel('ad','#123c87',()=>{label('Park the car.',292,96,95,535,white);label('Take the 19',789,101,70,389,'#ffd558')})
 panel('taxi','#ffb021',()=>label('TAXI',256,102,178,448,blk))
 for(const [k,s] of [['cabplate','NYC  749'],['ny','ECTO-1'],['license','V470 DHN'],['plate','LP12 ZTH'],['reg','LT  19']])panel(k,k==='ny'||k==='cabplate'?'#ffc329':white,()=>label(s,256,70,114,474,blk))
 panel('digits','#3d473f',()=>label('QV',256,135,245,477,'#adbbb9'))
 panel('rt','#303d34',()=>{box(blue,164,0,92,256);box(white,89,0,76,256);box('#a13434',3,0,86,256)})
 panel('tread','#393839',()=>{for(let x=0;x<512;x+=32){box('#1e1d20',x,0,5,128);box('#18191a',x,62,32,8)}})
 panel('headlights','#b5d7ed',()=>{for(let x=0;x<512;x+=8)box('#eeeeef',x,0,3,128);box('#e4dfc2',0,62,512,31)})
 panel('glass','#3b4953',()=>{for(let i=0;i<1536;i+=148){box('#485b6a',i,0,83,43);box('#708590',i+62,0,21,48)}})
 return c
}
