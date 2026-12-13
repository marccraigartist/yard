// Original vector livery painted at texture resolution. All lettering reads
// towards the viewer, including both versions of the driving car.
const ink='#101923',silver='#c4cbd1',white='#fafafa',blue='#8296b1',yellow='#ffcb11'
function tools(canvas,w,h){
 const c=canvas(w,h),g=c.getContext('2d')
 const rect=(x,y,w,h,p,r=0)=>{g.fillStyle=p;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 const line=(p,w,...pts)=>{g.beginPath();g.strokeStyle=p;g.lineWidth=w;for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()}
 const dot=(x,y,r,p)=>{g.beginPath();g.fillStyle=p;g.arc(x,y,r,0,2*Math.PI);g.fill()}
 const grad=(x,y,u,v,...p)=>{let f=g.createLinearGradient(x,y,u,v);p.forEach((k,i)=>f.addColorStop(i/(p.length-1),k));return f}
 const poly=(p,...pts)=>{g.beginPath();g.fillStyle=p;for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()}
 const word=(str,x,y,size,p=ink,weight=600)=>{g.fillStyle=p;g.font=weight+' '+size+'px Arial,sans-serif';g.textAlign='center';g.fillText(str,x,y)}
 function led(str,x,y,w,h){
   rect(x,y,w,h,'#252630',h*.11);rect(x+2,y+2,w-4,h-4,'#0d1113',h*.1)
   word(str,x+w/2,y+h*.77,h*.74,'#ffb452',600)
   for(let j=3;j<h-2;j+=3)rect(x+2,y+j,w-4,.9,'#08080be0')
   for(let j=3;j<w-2;j+=3)rect(x+j,y+2,.9,h-4,'#08080b80')
 }
 return {c,g,rect,line,dot,grad,poly,word,led}
}
function car(canvas,cab,accessible,flipRoute=false){
 const {c,g,rect,line,dot,grad,poly,word,led}=tools(canvas,3072,448)
 const W=c.width,H=c.height
 rect(0,0,W,H,grad(0,0,0,H,'#a7adb5','#dbe2e7','#e7eaec','#d9dee2','#c6ccd1','#a2abb3'))
 function flip(){g.translate(W,0);g.scale(-1,1)}
 for(let s of [-1,1]){
   g.save();if(s===1)flip()
   const lead=s===cab
   poly(white,0,0,lead?611:310,0,lead?423:85,H,0,H)
   poly('#ffffff59',lead?655:368,0,lead?710:410,0,lead?525:185,H,lead?470:139,H)
   if(lead){
     rect(0,0,982,33,'#f8c62a')
     poly('#111822',0,34,300,34,315,194,0,247)
     poly(grad(0,35,32,229,'#132335','#557180','#142431'),0,49,284,49,300,180,0,227)
     line('#8f9cab',3,3,70,271,52,290,181)
     rect(323,40,133,394,'#89949c',12)
     rect(326,43,127,388,white,10);rect(340,66,97,158,ink,12);rect(346,71,85,147,'#324653',8)
     rect(363,253,39,7,'#273033',3);rect(329,302,8,37,silver,3)
     line('#596870',2,467,0,467,H)
     rect(289,247,20,52,'#ad311f',3)
     dot(298,258,6,'#ffe8cc');dot(298,285,6,'#ffad6d')
   }else{
     rect(0,0,11,H,'#8a969f');rect(13,0,3,H,'#eff4f9')
     rect(39,57,10,170,'#83919f',3);rect(48,58,6,170,white,2)
     rect(80,331,45,69,'#90999e',3)
     for(let k=0;k<8;k++)rect(84,336+k*8,36,3,'#505960')
   }
   g.restore()
 }
 rect(0,6,W,5,'#ed642c');rect(0,14,W,2,'#ffffffde')
 rect(0,426,W,22,grad(0,426,0,H,'#b2b9bf','#747f87','#424953'))
 function pane(x,w,y=91,h=149){
   rect(x-2,y-2,w+4,h+5,'#fbfdff',16)
   rect(x,y,w,h,'#0c1013',14)
   rect(x+4,y+4,w-8,h-8,'#414651',12)
   rect(x+7,y+7,w-14,h-14,grad(x,y,x+18,y+h,'#121924','#35454f','#18232a','#222f3c'),9)
   for(let u=17;u<w-26;u+=58){
     rect(x+u,y+h*.63,34,h*.29,'#0c1724aa',7)
     rect(x+u+3,y+h*.635,27,4,'#40576c99',2)
   }
   rect(x+14,y+15,w-28,3,'#fff6d05a',1)
   rect(x+11,y+10,3,h-27,'#aabece66',1)
   poly('#ffffff09',x+w*.33,y+7,x+w*.68,y+7,x+w*.38,y+h-7,x+w*.10,y+h-7)
 }
 const a=cab<0?1068:677,b=cab>0?W-1068:W-677
 for(let s of [-1,1]){
   const lead=s===cab,mid=s<0?a:b
   const u=s<0?(lead?499:97):mid+165,t=s<0?mid-165:W-(lead?499:97)
   pane(u,t-u)
   if(lead){
     word('First Class',(t+u)/2,292,28,'#313c4a')
     rect(u+12,108,36,39,'#f5ca29',4);word('1',u+30,139,30)
   }else word(accessible?'415107':'412107',s<0?252:W-249,392,19,'#475059')
   let x=mid-129
   if(accessible){
     poly('#166aa1',x-201,429,x-5,22,x+445,22,x+253,429)
     g.save();g.translate(s<0?x-55:x+314,s<0?338:125)
     dot(0,-35,10,white)
     line(white,9,-2,-22,4,10,29,10,42,37)
     line(white,8,0,-4,22,-4);g.beginPath();g.arc(0,21,22,.1,4.25);g.strokeStyle=white;g.lineWidth=7;g.stroke();g.restore()
   }
   rect(x-5,39,268,397,'#626e7a',9);rect(x-2,41,262,391,ink,8)
   for(let j=0;j<2;j++){
     const dx=x+130*j
     rect(dx+1,46,126,382,grad(0,40,0,440,blue,'#9badc0','#889bb1','#6d809a'),5)
     pane(dx+19,89,93,153)
     rect(dx+6,419,114,6,'#bfd0dd')
     rect(dx+37,270,52,4,'#bbc9d8')
     dot(dx+64,86,3,'#4b555c')
   }
   rect(x,431,258,8,'#fbe36b')
   for(let j of [-1,1]){
     let k=mid+j*145
     rect(k-10,252,20,41,'#2b3840',7);dot(k,266,8,'#8dda73');dot(k,266,5,'#25443f')
     rect(k-7,65,14,22,'#484f54',2);dot(k,72,4,'#f39336')
   }
 }
 const num=cab?3:4,w=(b-a-368-(num-1)*13)/num
 for(let i=0;i<num;i++)pane(a+184+i*(w+13),w)
 const x=(a+b)/2
 // The blue to violet dotted Thameslink wordmark.
 for(let i=0;i<27;i++)for(let k=0;k<2;k++){
   let u=i/26
   dot(x-218+436*u,297+5*k+Math.sin(u*9.42+k*.33)*7,3.6,'hsl('+(194+106*u)+',67%,43%)')
 }
 word('Thameslink',x,362,59,'#202837',600)
 led((cab<0)!==flipRoute?'BEDFORD':'BRIGHTON',x-101,29,202,37)
 for(let i=0;i<28;i++)dot(i*113+12,422,1.35,'#46525f')
 return c
}
function nose(canvas,west){
 const {c,g,rect,line,dot,grad,poly,word,led}=tools(canvas,768,960)
 rect(0,0,768,960,grad(0,0,740,0,'#a7aeb8','#f5f8fa','#f4f6f7','#fff','#a7afb3'))
 rect(40,-36,688,549,'#1b2026',120)
 rect(69,57,630,413,'#0a121b',79)
 rect(85,70,598,379,grad(0,76,75,459,'#101521','#455669','#233844','#122335'),65)
 poly('#d5e6ff12',152,72,420,72,249,434,95,392,95,231)
 led(west?'BEDFORD':'BRIGHTON',214,73,340,62)
 for(let x of [141,438]){
   line('#080c10',12,x+150,444,x+1,303);line('#969da5',2,x+150,444,x,303)
   line('#090e13',8,x+29,412,x-17,179);dot(x+150,444,11,'#222b30')
 }
 rect(0,465,768,525,grad(0,464,0,951,'#ffec54',yellow,'#faca08','#efae00','#cb9100'),70)
 rect(350,493,68,19,'#181c21',4)
 word('700 107',523,567,39,'#212127',700)
 for(let i of [0,1]){
   g.save();if(i){g.translate(768,0);g.scale(-1,1)}
   poly('#454b4e',0,528,210,604,237,686,18,648)
   poly('#1b2126',0,544,202,609,221,677,23,640)
   for(let [x,y,r] of [[76,603,31],[157,631,20]]){
     dot(x,y,r+7,'#78848b');dot(x,y,r+4,'#070b0e')
     dot(x,y,r,x===76?(west?'#e7f6ff':'#692424'):(west?'#bcbdb7':'#ff3121'))
     dot(x-3,y-6,r*.53,x===76&&west?'white':'#f1efeeaa')
   }
   dot(89,740,17,'#b58413');dot(87,739,13,'#ffdf55')
   g.restore()
 }
 rect(225,719,318,278,'#664d1a',34);rect(234,729,300,276,'#101519',31)
 for(let k of [0,1,2])rect(299,625+15*k,170,6,'#1f2326',3)
 return c
}
function sign(canvas){
 const {c,rect,word,dot}=tools(canvas,1024,220)
 rect(0,0,1024,220,'#17293b')
 rect(0,198,1024,22,'#64b7ea')
 word('Thameslink',408,147,126,'#f8fbff',600)
 for(let i=0;i<4;i++)rect(790+i*39,149-i*33,39,27,'#ffffff')
 return c
}
export function trainMaterials(canvas){
 return [car(canvas,0,false),car(canvas,-1,false),car(canvas,1,false),car(canvas,0,true),nose(canvas,true),nose(canvas,false),sign(canvas),car(canvas,-1,false,true),car(canvas,1,false,true)]
}
