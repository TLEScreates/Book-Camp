(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./fly-data.js'):root.FlyData,typeof module==='object'&&module.exports?require('./fly-core.js'):root.FlyCore);if(typeof module==='object'&&module.exports)module.exports=api;else root.FlyArt=api;})(globalThis,function(D,C){
'use strict';
const {W,H}=C,path='../../../assets/kawaii/hi-fly-guy/',images={};
const assetNames=['fly','swatter','spider','vacuum','apple','star','banana','cheese','frog','dog','cat','parrot','hamster','rabbit','trophy','hoop','cup','table','plate','fan','pot','straw','bowl','ball','hurdle','podium','stars','rosette','flower',...D.arenas.map(a=>'bg-'+a.id)];
function preload(loader){return Promise.all(assetNames.map(n=>loader?loader(n).then(im=>{images[n]=im;}):new Promise(resolve=>{const im=new Image();im.onload=()=>{images[n]=im;resolve();};im.onerror=()=>{console.warn('Fly Guy asset missing:',n);resolve();};im.src=path+n+'.webp?v=20270102-2';})));}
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
 const {PW:SW,PH:SH}=C;
 const im=images['bg-show'];rect(c,0,0,SW,SH,'#b9ded3');
 if(im){const k=SH/im.height,iw=im.width*k,mid=(SW-iw)/2;c.drawImage(im,mid,0,iw,SH);c.save();c.translate(mid,0);c.scale(-1,1);c.drawImage(im,0,0,iw,SH);c.restore();c.save();c.translate(mid+iw,0);c.scale(-1,1);c.drawImage(im,-iw,0,iw,SH);c.restore();}
 // Curtains and audience remain visible above a translucent, high-contrast performance floor.
 const veil=c.createLinearGradient(0,0,0,SH);veil.addColorStop(0,'#274f6040');veil.addColorStop(.25,'#fff8e873');veil.addColorStop(1,'#fff8e8af');rect(c,0,0,SW,SH,veil);
 const accents={fly:'#5eacad',dog:'#d79755',cat:'#ce8a66',parrot:'#7c9bcf',hamster:'#b292cf',rabbit:'#83b777',slalom:'#47a8b5',fetch:'#db9569',flick:'#cf806e',spell:'#9687c4',maze:'#729f92',sort:'#78af7d'},accent=accents[g.id]||'#7bb1a5';
 shape(c,22,25,1556,630,32,'#fffdf03d',accent,7);
 function section(text,x,y=64){shape(c,x-195,y-27,390,54,21,'#fffcefec',accent,4);label(c,text,x,y,31,'#315564');}
 function count(n=g.complete){shape(c,1320,30,238,56,19,'#244e60ee',null);label(c,n+' / '+g.total,1439,58,31,'#fff9e3');}
 function tick(x,y,r=14){line(c,x-r*.7,y,x-r*.15,y+r*.55,'#fff',r*.3);line(c,x-r*.15,y+r*.55,x+r*.75,y-r*.65,'#fff',r*.3);}
 function arrow(x,y,angle,color='#416d79',len=76){c.save();c.translate(x,y);c.rotate(angle);line(c,-len/2,0,len/2,0,color,10);line(c,len/2,0,len/2-22,-20,color,10);line(c,len/2,0,len/2-22,20,color,10);c.restore();}
 function token(n,x,y,col,done=false){circle(c,x,y,26,col,'#fff8e7',4);if(done)tick(x,y);else label(c,n,x,y,27,'#fff');}
 if(g.id==='fly'){
  const pts=g.hoops.map(h=>C.hoopPos(g,h));
  c.save();c.setLineDash([14,17]);c.strokeStyle='#528d9d';c.lineWidth=5;c.beginPath();c.moveTo(110,340);pts.forEach(p=>c.lineTo(p.x,p.y));c.stroke();c.restore();
  pts.forEach((p,i)=>{const done=i<g.hoopIndex,now=i===g.hoopIndex,col=done?'#59a777':now?'#f1b93b':'#729ba8';
   circle(c,p.x,p.y,59,done?'#b9eccbaf':now?'#fff1c4ba':'#e1f4f69e',col,now?13:7);if(now)stars(c,p.x,p.y,8,t,'#efa83c');token(i+1,p.x,p.y-76,col,done);
  });sprite(c,'fly',g.fly.x,g.fly.y+Math.sin(t*13)*4,125,116,{rotate:.07*Math.sin(t*5)});count();
 }else if(g.id==='dog'){
  const d=g.dog,base=526,y=base-(d.jump>0?Math.sin((1-d.jump/.66)*Math.PI)*175:0);
  shape(c,36,base+12,1528,86,25,'#e7bc83','#b58155',5);line(c,38,base+16,1562,base+16,'#fff3cf',6);
  // Timing window reflects the exact active jump duration at the current approach speed.
  shape(c,265+37,base-13,148,29,10,'#fbd266','#b78b44',3);
  for(const h of d.obstacles){const x=h.x-d.t;if(x<-120||x>1720)continue;sprite(c,'hurdle',x,base-52,170,143);if(x>=302&&x<=450&&!h.hit)stars(c,x,base-108,7,t,'#e7a733');}
  ellipse(c,265,base+9,74,14,'#66565455');sprite(c,'dog',265,y-84+(d.jump?0:Math.sin(t*17)*5),192,192);
  label(c,'JUMP ZONE',376,base+52,29,'#7e522b');count();
 }else if(g.id==='cat'){
  sprite(c,'cat',133,550,220,215);const b=C.catBall(g);if(b){ellipse(c,b.x,b.y+43,47,12,'#6b6c7944');circle(c,b.x,b.y,64,'#fff8d8d9','#eab665',5);sprite(c,'ball',b.x,b.y,118,118,{rotate:t*2.3});c.beginPath();c.arc(b.x,b.y,74,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,1-g.cat.spawn/1.5));c.strokeStyle=g.cat.spawn>1.05?'#d66a55':'#409c85';c.lineWidth=9;c.stroke();}count(g.cat.index);
 }else if(g.id==='parrot'){
  const p=g.parrot,colors=['#ec817e','#f0c04f','#60b894','#8da4df'],pts=C.notePoints,watch=p.watch<6.7;
  sprite(c,'parrot',800,390,305,310,{rotate:.035*Math.sin(t*5)});const index=Math.floor((p.watch-.45)/.75),flash=watch&&index>=0&&index<8&&(p.watch-.45)% .75<.50?p.seq[index]:(!watch&&g.feedbackTime>.64?p.flash:-1);
  pts.forEach(([x,y],i)=>{const lit=flash===i;circle(c,x,y,105,lit?'#fffbe9':colors[i],lit?'#ffcf55':'#655677',lit?14:6);if(lit){circle(c,x,y,86,colors[i]);stars(c,x,y,8,t,'#fff6cf');}c.fillStyle='#423b56';c.beginPath();if(i===0)c.arc(x,y,35,0,Math.PI*2);else if(i===1){c.moveTo(x,y-37);c.lineTo(x-39,y+33);c.lineTo(x+39,y+33);}else if(i===2)c.rect(x-32,y-32,64,64);else{c.moveTo(x,y-45);c.lineTo(x+45,y);c.lineTo(x,y+45);c.lineTo(x-45,y);}c.closePath();c.fill();});
  section(watch?'WATCH & LISTEN':'YOUR TURN',800,63);
  for(let i=0;i<8;i++)circle(c,625+i*50,129,16,watch?(i<index?'#b7dad1':i===index?'#f2c750':'#fff9e9'):(i<p.inputs?'#75bb8d':'#fff9e9'),'#6c9a9c',3);
 }else if(g.id==='hamster'){
  const w=g.wheel,cx=800,cy=350;ellipse(c,cx,610,300,28,'#755b5142');line(c,550,584,1050,584,'#936b4d',28);line(c,800,350,800,584,'#936b4d',20);
  circle(c,cx,cy,238,'#f4d6a2','#936b4d',15);circle(c,cx,cy,199,'#e7f4dd','#cfab70',10);
  c.save();c.translate(cx,cy);c.rotate(w.angle);for(let i=0;i<14;i++){c.rotate(Math.PI/7);line(c,160,0,220,0,'#a67d58',7);}c.restore();
  sprite(c,'hamster',800,414,260,260,{rotate:Math.sin(t*15)*(w.last!==null?.10:0)});
  c.beginPath();c.arc(cx,cy,253,-Math.PI/2,-Math.PI/2+w.direction*w.energy,w.direction<0);c.strokeStyle='#54ad75';c.lineWidth=15;c.stroke();
  section(w.direction>0?'CLOCKWISE':'ANTICLOCKWISE',800,62);arrow(1160,350,w.direction>0?Math.PI/2:-Math.PI/2,'#277d79',100);arrow(440,350,w.direction>0?-Math.PI/2:Math.PI/2,'#277d79',100);
  sprite(c,'star',260,200,110);label(c,w.laps+' / 12 laps',260,290,34,'#315664');count(w.laps);
 }else if(g.id==='rabbit'){
  const b=g.rabbit,base=421,jump=b.hop>0?Math.sin((1-b.hop/.55)*Math.PI):0;
  shape(c,90,base,1420,90,25,'#d7e8bd','#89b177',5);
  for(let i=0;i<6;i++){const xx=270+i*210;ellipse(c,xx,base+15,77,19,i<b.attempts?'#8fc38d':'#eef3d8');if(i<g.complete)sprite(c,'star',xx,base-49,78);}
  const px=170+Math.min(6,b.attempts)*203;ellipse(c,px,base,83,15,'#6a655944');sprite(c,'rabbit',px,base-105-165*jump,226,226);
  const x=190,y=555,ww=1220,target=C.rabbitTarget(g),lo=target-.067,hi=target+.067;
  shape(c,x,y,ww,54,24,'#fff4d9','#907866',5);shape(c,x+lo*ww,y+3,(hi-lo)*ww,48,13,'#66c77d');
  if(b.holding)shape(c,x+4,y+8,Math.max(4,b.charge*(ww-8)),38,13,b.charge>=lo&&b.charge<=hi?'#f5cf58':'#e9a267');
  line(c,x+target*ww,y-5,x+target*ww,y+59,'#387d54',5);label(c,'HOLD  •  RELEASE ON GREEN',800,635,28,'#375569');count(b.attempts);
 }else if(g.id==='slalom'){
  const s=g.slalom;section('FLY THROUGH THE GAP',800,59);
  for(const gate of s.gates){const x=gate.x-s.travel;if(x<-150||x>1750)continue;const y=C.slalomY(g,gate),gap=106,wallW=86;
   shape(c,x-wallW/2,103,wallW,Math.max(1,y-gap-103),12,'#69aac3','#367a93',5);shape(c,x-wallW/2,y+gap,wallW,Math.max(1,626-y-gap),12,'#69aac3','#367a93',5);
   circle(c,x,y,74,'#e7fbe7a0','#5ba97a',5);if(!gate.hit)arrow(x,y,0,'#4f9970',65);
  }
  for(let i=0;i<8;i++)circle(c,192-i*17,s.y+Math.sin(t*9+i)*10,Math.max(3,9-i),'#fffbe4c9');sprite(c,'fly',245,s.y,155,124);count(s.gates.filter(h=>h.hit).length);
 }else if(g.id==='fetch'){
  const f=g.fetch;shape(c,55,543,1490,75,30,'#f3d099','#b77c50',5);line(c,70,555,1530,555,'#fff6e7',5);
  for(const b of f.balls){const p=C.fallingBall(g,b);if(!b.hit&&p.active&&p.y<660){for(let i=0;i<3;i++)circle(c,p.x,p.y-55-i*15,8-i*2,'#fff6d9ba');sprite(c,'ball',p.x,p.y,110,110,{rotate:t*2.8});}}
  ellipse(c,f.x,586,96,18,'#75584a40');sprite(c,'dog',f.x,508,196,196);sprite(c,'bowl',f.x,562,147,94);count(f.balls.filter(b=>b.hit).length);
 }else if(g.id==='flick'){
  const f=g.flick,tx=C.flickTarget(g);line(c,220,160,1380,160,'#d9b872',9);shape(c,tx-100,103,200,110,26,'#fff1c7ea','#b8884b',6);sprite(c,'hoop',tx,157,173,133);circle(c,tx,160,63,null,'#e0aa44',6);stars(c,tx,160,7,t,'#f1d166');
  sprite(c,'cat',240,539,242,236);ellipse(c,f.origin.x,613,113,22,'#8f70533f');if(!f.shot){sprite(c,'ball',f.origin.x,f.origin.y,142,142);if(f.drag){const x=f.drag.x,y=f.drag.y;line(c,f.origin.x,f.origin.y,x,y,'#377d8a',8);circle(c,x,y,14,'#ffdf78','#416e7b',3);const hit=C.flickImpact(f.origin,f.drag);if(hit){for(let i=1;i<=8;i++){const a=hit.time*i/8;circle(c,f.origin.x+hit.vx*a,f.origin.y+hit.vy*a+47.5*a*a,6,'#fff5ca','#387d8b',1);}circle(c,hit.x,160,18,null,'#387d8b',4);}}}else sprite(c,'ball',f.shot.x,f.shot.y,120,120,{rotate:t*9});label(c,'FLICK UPWARD',800,645,29,'#315665');count(f.attempts);
 }else if(g.id==='spell'){
  const s=g.spell,w=s.words[s.index];if(w){sprite(c,w[1],800,194,210,192);sprite(c,'parrot',145,550,210,210);
   const n=w[0].length,step=Math.min(125,1000/n);for(let i=0;i<n;i++){const x=800+(i-(n-1)/2)*step;shape(c,x-51,325,102,93,14,i<s.answer.length?'#d6edca':'#fffdf0','#8bacab',4);label(c,s.answer[i]||'_',x,373,51,'#365765');}
   C.spellTiles(g).forEach(tile=>{shape(c,tile.x-61,tile.y-61,122,122,19,s.used.includes(tile.i)?'#bad5ca':'#f8d98c','#b58a51',4);if(!s.used.includes(tile.i))label(c,tile.char,tile.x,tile.y,58,'#624c39');});
  }count(s.index); 
 }else if(g.id==='maze'){
  const m=g.maze,ps=m.points;
  c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(ps[0].x,ps[0].y);ps.slice(1).forEach(p=>c.lineTo(p.x,p.y));c.strokeStyle='#607e6b';c.lineWidth=134;c.stroke();c.strokeStyle='#e5f3c8';c.lineWidth=110;c.stroke();c.restore();
  ps.slice(1,-1).forEach((p,i)=>{if(i+1>=m.next){sprite(c,'star',p.x,p.y,75);if(i+1===m.next)circle(c,p.x,p.y,36,null,'#f4c660',5);}else{circle(c,p.x,p.y,20,'#71b781');tick(p.x,p.y);}});
  sprite(c,'trophy',ps.at(-1).x,ps.at(-1).y,90);sprite(c,'hamster',m.x,m.y,107,107);count();
 }else if(g.id==='sort'){
  const s=g.sort;shape(c,90,302,370,287,35,'#ccead7','#5ca780',7);shape(c,1140,302,370,287,35,'#e3d7f3','#9b7ab3',7);
  const item=s.items[s.index];sprite(c,'bowl',275,464,260,175);sprite(c,'bowl',1325,464,260,175);if(item){label(c,item.left,275,337,37,'#356d56');label(c,item.right,1325,337,37,'#694a8e');}
  sprite(c,'rabbit',800,163,208,208);if(s.items[s.index]){circle(c,s.x,s.y,99,'#fffde3de','#d9b756',5);sprite(c,s.items[s.index].asset,s.x,s.y,165,165);}
  count(s.index);
 }
 if(g.feedbackTime>.05){
  const good=g.feedbackGood,alpha=Math.min(1,g.feedbackTime*5);
  c.save();c.globalAlpha=alpha;shape(c,SW/2-220,14,440,73,22,good?'#e3f9c9':'#ffddd4',good?'#529e64':'#ca6c56',5);label(c,g.feedback,SW/2,51,36,good?'#286b48':'#9c4436');if(good){stars(c,SW/2-240,47,9,t,'#ffdd72');stars(c,SW/2+240,47,9,t,'#ffdd72');}c.restore();
 }
}
return {images,path,assetNames,preload,race,stage,sprite,background,shape,label,circle};
});
