(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./fly-data.js'):root.FlyData,typeof module==='object'&&module.exports?require('./fly-core.js'):root.FlyCore);if(typeof module==='object'&&module.exports)module.exports=api;else root.FlyArt=api;})(globalThis,function(D,C){
'use strict';
const {W,H}=C,path='../../../assets/kawaii/hi-fly-guy/',images={};
const assetNames=['fly','swatter','spider','vacuum','apple','star','banana','cheese','frog','dog','cat','parrot','hamster','rabbit','trophy','hoop','cup','table','plate','fan','pot','straw','bowl','ball','hurdle','podium','stars','rosette','flower',...D.arenas.map(a=>'bg-'+a.id)];
function preload(loader){return Promise.all(assetNames.map(n=>loader?loader(n).then(im=>{images[n]=im;}):new Promise(resolve=>{const im=new Image();im.onload=()=>{images[n]=im;resolve();};im.onerror=()=>{console.warn('Fly Guy asset missing:',n);resolve();};im.src=path+n+'.webp?v=20270102-1';})));}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function shape(c,x,y,w,h,r,fill,stroke,width=3){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}}
function circle(c,x,y,r,fill,stroke,w=3){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
function label(c,str,x,y,size=30,color='#304052',align='center',weight=900){c.font=weight+' '+size+'px Nunito, sans-serif';c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y);}
function line(c,x,y,xx,yy,color,w=5){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();}
function sprite(c,n,x,y,w,h=w,opts={}){const im=images[n];if(im){const k=Math.min(w/im.width,h/im.height);c.save();c.translate(x,y);if(opts.flip)c.scale(-1,1);if(opts.rotate)c.rotate(opts.rotate);c.globalAlpha=opts.alpha??1;c.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k);c.restore();return;}circle(c,x,y,Math.min(w,h)*.36,'#f8c75e','#524657');label(c,n.slice(0,2).toUpperCase(),x,y,Math.min(w,h)*.26);}
function background(c,id,distance=0){const im=images['bg-'+id],a=D.arenas.find(x=>x.id===id)||D.arenas[0];rect(c,0,0,W,H,a.color);
 if(im){const iw=Math.max(W,im.width*(H/im.height)),x=distance*.23;const i=Math.floor(x/iw),offset=x%iw;for(let j=0;j<3;j++){c.save();c.translate(j*iw-offset,0);if((i+j)%2===1){c.translate(iw,0);c.scale(-1,1);}c.drawImage(im,0,0,iw,H);c.restore();}}
 // Soft transparent veil keeps foreground objects and lettering distinguishable.
 const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#fffaf424');grad.addColorStop(.5,'#fffaf40b');grad.addColorStop(1,'#27364d18');rect(c,0,0,W,H,grad);
}
function stars(c,x,y,n=7,t=0,col='#fff1a3'){for(let i=0;i<n;i++){let a=i*2.399+t,d=15+i%3*16;const dx=x+Math.cos(a)*d,dy=y+Math.sin(a)*d;line(c,dx-5,dy,dx+5,dy,col,3);line(c,dx,dy-5,dx,dy+5,col,3);}}
function showFeedback(c,text,good,alpha=1,y=87){if(!text)return;c.save();c.globalAlpha=alpha;shape(c,W*.5-195,y-32,390,64,25,good?'#e7ffda':'#ffe0db',good?'#4b9455':'#cf6757',5);label(c,text,W*.5,y,34,good?'#286b48':'#9e4038');c.restore();}
function flySprite(c,x,y,t=0,flip=false,rotate=0){sprite(c,'fly',x,y+Math.sin(t*13)*4,114,100,{flip,rotate});}
function race(c,r,p,t=0){
 background(c,r.course.arena,p.distance);
 // Ambient cutout decor drifts past low down, never treated as a collision.
 const a=D.arenas.find(x=>x.id===r.course.arena);for(let i=0;i<5;i++){const x=((i*330-p.distance*.60)%1650+1650)%1650-200;if(x>-200&&x<W+200)sprite(c,a.props[i%a.props.length],x,642,180,140,{alpha:.7});}
 const g=C.nextGate(r,p);
 for(const e of r.course.events){if(p.passed.has(e.id))continue;const x=e.x-p.distance;if(x<-170||x>W+170)continue;
 if(e.type==='hazard'){
  const y=C.hazardY(e,r.elapsed);
  // White/red danger silhouette is smaller than actual artwork, contact is clear.
  circle(c,x,y,71,'#ffe3db82','#e76455',4);sprite(c,e.asset,x,y,134,130,{rotate:e.asset==='swatter'?.20*Math.sin(t*4):0});circle(c,x+53,y-53,20,'#f16c58','#fff3e5',3);label(c,'!',x+53,y-53,28,'#fff');
 }else{
  c.save();c.globalAlpha=.9;line(c,x,38,x,H-38,'#fff9dd',6);c.restore();
  for(let i=0;i<3;i++){
   const y=C.lanes[i],active=e.type==='choice'||i!==1;
   if(active){shape(c,x-83,y-73,166,146,28,'#eaf7efeb','#4e9fa5',5);circle(c,x+65,y-59,18,'#fff6da','#73a5a4',3);label(c,String(i+1),x+65,y-59,21,'#315b69');}
   if(e.type==='choice'){sprite(c,e.choices[i],x,y-(r.course.diff==='easy'?14:0),110,100);if(r.course.diff==='easy')label(c,D.items[e.choices[i]]?.en||e.choices[i],x,y+56,23,'#304758');}
   else if(i===1){circle(c,x,y,74,'#fff2e7c9','#d88e63',5);sprite(c,e.asset,x,y,136,120);}
   else{const d=i===0?-1:1;line(c,x,y-d*27,x,y+d*27,'#3f8d94',9);line(c,x,y+d*27,x-19,y+d*8,'#3f8d94',9);line(c,x,y+d*27,x+19,y+d*8,'#3f8d94',9);}
  }
 }
 }
 // Tiny star flecks and flight trail, independent of real hit radii.
 for(let i=0;i<9;i++){const x=p.x-40-i*13,y=p.y+Math.sin(t*7+i)*12;circle(c,x,y,Math.max(2,7-i*.55),p.boost>0?'#fff09bcc':'#ffffff80');}
 if(p.boost>0){ellipse(c,p.x,p.y,58,44,'#fff2a940');stars(c,p.x-12,p.y,8,t,'#fff2a2');}
 if(p.slow>0)circle(c,p.x,p.y,54,'#ff9b8d25','#e16562',3);
 flySprite(c,p.x,p.y,t,false,p.slow>0?Math.sin(t*19)*.14:0);
 if(p.statusTime>0)showFeedback(c,p.status,p.statusType==='good',Math.min(1,p.statusTime*3),55);
 if(!g){const x=r.course.length-p.distance;if(x<W+80){for(let i=0;i<20;i++)for(let j=0;j<2;j++)rect(c,x+j*28,40+i*30,28,30,(i+j)%2?'#43566d':'#fff9e8');line(c,x,40,x,640,'#fff',4);}}
}
function stage(c,g,t=0){
 background(c,'show',g.id==='dog'?g.dog.t*.55:0);
 rect(c,0,0,W,H,'#fffef023');
 // One common performance stage with bespoke stage equipment for each trick.
 shape(c,30,42,940,600,29,'#fffdf060','#fff2d4',5);
 if(g.id==='fly'){
  c.save();c.setLineDash([12,16]);c.strokeStyle='#58919b';c.lineWidth=4;c.beginPath();c.moveTo(100,350);g.hoops.forEach(h=>c.lineTo(h.x,h.y));c.stroke();c.restore();
  for(let i=0;i<g.hoops.length;i++){const h=g.hoops[i],done=i<g.hoopIndex,now=i===g.hoopIndex;circle(c,h.x,h.y,68,done?'#c9f4ba9a':'#e9f6fa8a',done?'#44996b':now?'#f5c64d':'#7caeba',now?12:7);circle(c,h.x,h.y-69,24,done?'#58a574':'#fff2cf','#557d84',3);if(done){line(c,h.x-9,h.y-69,h.x-2,h.y-60,'white',5);line(c,h.x-2,h.y-60,h.x+12,h.y-78,'white',5);}else label(c,i+1,h.x,h.y-69,27,'#325264');}flySprite(c,g.fly.x,g.fly.y,t);
 }else if(g.id==='dog'){
  const d=g.dog,base=540,y=base-(d.jump>0?Math.sin((1-d.jump/.78)*Math.PI)*168:0);
  shape(c,45,base+15,910,65,25,'#e9bc91','#bd8e6e',4);line(c,45,base+15,955,base+15,'#f8e9bf',5);
  shape(c,245,base-13,160,28,12,'#ffdf74','#bf9740',3);
  for(const h of d.obstacles){const x=h.x-d.t;if(x<-100||x>1100)continue; sprite(c,'hurdle',x,base-55,145,125);if(x>=245&&x<=410&&!h.hit){stars(c,x,base-115,5,t);}}
  ellipse(c,245,base+12,62,14,'#664c5655');sprite(c,'dog',245,y-70+(d.jump?0:Math.sin(t*18)*4),155,155);
  label(c,'JUMP',326,base+47,27,'#7d592f');
 }else if(g.id==='cat'){
  sprite(c,'cat',140,552,220,220);const b=C.catBall(g);if(b){ellipse(c,b.x,b.y+45,43,12,'#6b6c7944');circle(c,b.x,b.y,72,'#fffbddad','#f2bc66',5);sprite(c,'ball',b.x,b.y,128,128,{rotate:t*.55});c.beginPath();c.arc(b.x,b.y,77,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,1-g.cat.spawn/2.9));c.strokeStyle='#56a590';c.lineWidth=7;c.stroke();}if(g.cat.index>=5)sprite(c,'rosette',W*.5,H*.42,180);
 }else if(g.id==='parrot'){
  const p=g.parrot,colors=['#f08b87','#f3c65a','#6fc4a1','#9cb0e6'],pts=[[255,260],[745,260],[255,485],[745,485]],watch=p.watch<5.8;
  sprite(c,'parrot',500,349,210,210);
  const index=Math.floor((p.watch-.6)/1.0),flash=watch&&index>=0&&index<5&&(p.watch-.6)%1<.68?p.seq[index]:(!watch&&g.feedbackTime>.78?p.flash:-1);
  pts.forEach(([x,y],i)=>{const lit=flash===i;circle(c,x,y,90,lit?'#fffbe9':colors[i],lit?'#fff2a1':'#644f69',lit?12:5);if(lit){circle(c,x,y,75,colors[i]);stars(c,x,y,7,t);}c.fillStyle='#443f58';c.beginPath();if(i===0)c.arc(x,y,25,0,Math.PI*2);else if(i===1){c.moveTo(x,y-30);c.lineTo(x-30,y+25);c.lineTo(x+30,y+25);}else if(i===2)c.rect(x-25,y-25,50,50);else{c.moveTo(x,y-33);c.lineTo(x+33,y);c.lineTo(x,y+33);c.lineTo(x-33,y);}c.closePath();c.fill();});
  for(let i=0;i<5;i++)circle(c,424+i*38,104,12,watch?(i<index?'#b5c9c7':i===index?'#ebbc50':'#fff9e9'):(i<p.inputs?'#75bb8d':'#fff9e9'),'#8a9ca3',2);
  label(c,watch?'WATCH':'YOUR TURN',500,64,29,'#335564');
 }else if(g.id==='hamster'){
  const w=g.wheel,cx=500,cy=352;
  ellipse(c,cx,599,260,27,'#9d866c40');line(c,340,570,660,570,'#9b795d',20);line(c,500,350,500,570,'#9b795d',18);
  circle(c,cx,cy,227,'#f4d6a2','#936b4d',13);circle(c,cx,cy,193,'#e7f4dd','#cfab70',9);c.save();c.translate(cx,cy);c.rotate(w.angle);for(let i=0;i<12;i++){c.rotate(Math.PI/6);line(c,156,0,207,0,'#9e785b',6);}c.restore();
  sprite(c,'hamster',500,414,250,250,{rotate:Math.sin(t*12)*Math.min(.08,w.last!==null?.08:0)});
  circle(c,cx,cy,237,null,'#ffffff80',4);c.beginPath();c.arc(cx,cy,239,-Math.PI/2,-Math.PI/2+Math.PI*2*(w.energy%(Math.PI*2))/(Math.PI*2));c.strokeStyle='#54ad75';c.lineWidth=13;c.stroke();label(c,g.score+' / 5 laps',500,105,34,'#34545b');
 }else if(g.id==='rabbit'){
  const b=g.rabbit,base=430,jump=b.hop>0?Math.sin((1-b.hop/.72)*Math.PI):0;
  shape(c,90,base,820,80,25,'#c9dfad','#91b580',4);
  for(let i=0;i<5;i++){const xx=220+i*140;ellipse(c,xx,base+10,64,15,i<g.score?'#6eae72':'#d6e8bb');if(i<g.score)sprite(c,'star',xx,base-36,63);}
  const px=190+Math.min(5,g.score)*116+(b.holding?Math.sin(t*25)*2:0);ellipse(c,px,base,65,12,'#706d7444');sprite(c,'rabbit',px,base-88-155*jump,185,185);
  const x=170,y=545,ww=660;
  shape(c,x,y,ww,50,20,'#fff3dc','#947e75',4);const lo=Math.max(0,b.target-.115),hi=Math.min(1,b.target+.115);
  shape(c,x+lo*ww,y+3,(hi-lo)*ww,44,12,'#83cd91');if(b.holding)shape(c,x+3,y+7,Math.max(3,b.charge*(ww-6)),36,12,b.charge>=lo&&b.charge<=hi?'#ffce66':'#e5a76e');
  line(c,x+b.target*ww,y-5,x+b.target*ww,y+55,'#3a8054',4);label(c,'HOLD  •  RELEASE ON GREEN',500,615,27,'#47566a');
 }
 if(g.feedbackTime>.05)showFeedback(c,g.feedback,g.feedback==='Great!'||!['Miss!','Wrong note','Missed hurdle','Too slow','Off target'].includes(g.feedback),Math.min(1,g.feedbackTime*4),90);
}
return {images,path,assetNames,preload,race,stage,sprite,background,shape,label,circle};
});
