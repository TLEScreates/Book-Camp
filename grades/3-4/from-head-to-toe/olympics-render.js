/* Canvas presentation. All active touch zones use the same logical coordinates as the rules. */
window.OlympicsArt=(()=>{
'use strict';
const C=OlympicsCore,A='../../../assets/kawaii/animal-olympics/',W=C.W,H=C.H;
const images={},INK='#523925',CREAM='#fff4d9',GOLD='#f7cc68',TEAL='#347f78',BLUE='#417da8';
const propNames=['apple','banana','leaf','berry','medal','trophy','bell','barbell','ball','hurdle','note','target'];
const ready=Promise.all([...C.EVENTS.map(e=>e.id),...C.EVENTS.map(e=>'venue-'+e.venue),'stadium','cat-stretch-neutral','cat-stretch-low','cat-stretch-high',...propNames].map(id=>new Promise(resolve=>{const im=new Image();im.onload=resolve;im.onerror=()=>resolve();im.src=A+id+'.webp';images[id]=im})));
function loaded(id){const a=images[id];return a?.complete&&a.naturalWidth?a:null}
function rr(ctx,x,y,w,h,r,fill,stroke=INK,lw=3){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function ellipse(ctx,x,y,rx,ry,fill,stroke=null,lw=3){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}}
function line(ctx,points,color,width=4,dash=[]){if(points.length<2)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(const p of points.slice(1))ctx.lineTo(p.x,p.y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
function txt(c,v,x,y,size=28,color=INK,align='center',outline=false){c.font='900 '+size+'px "Olympic Nunito","Arial Rounded MT Bold",Nunito,Arial,sans-serif';c.textAlign=align;c.textBaseline='middle';if(outline){c.lineJoin='round';c.lineWidth=7;c.strokeStyle=CREAM;c.strokeText(v,x,y)}c.fillStyle=color;c.fillText(v,x,y)}
function sign(c,label,x,y,w,h=44,color=CREAM,ink=INK){rr(c,x-w/2,y-h/2+4,w,h,12,'#50372044',null);rr(c,x-w/2,y-h/2,w,h,12,color,'#6c5340',2.4);txt(c,label,x,y,Math.min(26,w/(String(label).length*.60)),ink)}
function sprite(c,id,x,y,w,h,opts={}){const im=loaded(id);if(!im)return;let scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
 c.save();c.translate(x,y);if(opts.rotate)c.rotate(opts.rotate);if(opts.flip)c.scale(-1,1);if(opts.squash)c.scale(1/Math.sqrt(opts.squash),opts.squash);if(opts.alpha!==undefined)c.globalAlpha=opts.alpha;
 if(opts.shadow){c.shadowColor='#4c382b50';c.shadowBlur=8;c.shadowOffsetY=7}
 c.drawImage(im,-dw/2,opts.anchor==='bottom'?-dh:-dh/2,dw,dh);c.restore();
}
function fruit(c,i,x,y,size=80){let id=propNames[i];if(loaded(id))sprite(c,id,x,y,size,size,{shadow:true});else{const a=C.FRUITS[i];ellipse(c,x,y,size*.42,size*.42,C.COLORS[a.color].hex,INK);txt(c,a.en[0].toUpperCase(),x,y,size*.45)}}
function trophy(c,x,y,w=140){if(loaded('trophy'))sprite(c,'trophy',x,y,w,w,{shadow:true});else{ellipse(c,x,y,w*.31,w*.27,GOLD,INK);rr(c,x-w*.15,y,w*.3,w*.35,6,GOLD);txt(c,'★',x,y,w*.32,'#98632e')}}
function arrow(c,x,y,dir,color=CREAM,scale=1){const d=C.DIRECTIONS[dir];let angle=Math.atan2(d.y,d.x);c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.beginPath();c.moveTo(-32,-11);c.lineTo(5,-11);c.lineTo(5,-28);c.lineTo(32,0);c.lineTo(5,28);c.lineTo(5,11);c.lineTo(-32,11);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();c.restore()}
function ring(c,x,y,r,active=false){ellipse(c,x,y,r,r,active?'#fff6b8bc':'#fffae5b8',active?'#d88c31':'#665240',active?6:3)}
function base(c,id){const im=loaded('venue-'+C.BY_ID[id].venue);if(im){let scale=Math.max(W/im.naturalWidth,H/im.naturalHeight);let w=im.naturalWidth*scale,h=im.naturalHeight*scale;c.drawImage(im,(W-w)/2,(H-h)/2,w,h)}else{c.fillStyle='#d1ebc0';c.fillRect(0,0,W,H)};c.fillStyle='#ffffff0b';c.fillRect(0,0,W,H)}
function floorShadow(c,x,y,w){ellipse(c,x,y,w*.46,12,'#40382c38')}
function glow(c,x,y,r,fill='#fff1aa50'){ellipse(c,x,y,r,r,fill,'#fff9d8b0',3)}
function progress(c,current,total,x=400,y=38){const n=Math.max(1,total),gap=15,r=Math.min(13,200/n),width=n*2*r+(n-1)*gap;for(let i=0;i<n;i++)ellipse(c,x-width/2+r+i*(r*2+gap),y,r,r,i<current?'#6bcf8a':'#fff8e1',i<current?'#39764a':'#9b784e',3)}
function check(c,x,y,ok){ellipse(c,x,y,31,31,ok?'#5bc57a':'#dc6663',CREAM,5);if(ok)line(c,[{x:x-14,y:y},{x:x-4,y:y+11},{x:x+17,y:y-13}],'white',7);else{line(c,[{x:x-12,y:y-12},{x:x+12,y:y+12}],'white',7);line(c,[{x:x+12,y:y-12},{x:x-12,y:y+12}],'white',7)}}
function star(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,v=i%2?r*.46:r;const xx=x+Math.cos(a)*v,yy=y+Math.sin(a)*v;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.closePath();c.fillStyle=GOLD;c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke()}
function stagePanel(c,x,y,w,h){rr(c,x,y,w,h,30,'#fffbdec7','#8b795477',3)}
function penguin(c,s,t){
 const u=s.actionUntil>s.elapsed,lean=u?[-.2,.2,0,-.08][Math.max(0,s.lean-1)]||0:0;
 floorShadow(c,400,429,275);sprite(c,'penguin',400,436,315,330,{anchor:'bottom',rotate:lean,shadow:true});
 [[145,245,0],[655,245,1],[400,58,2],[400,450,3]].forEach(([x,y,i])=>{if(s.plan.level==='easy'&&i===3)return;ring(c,x,y,44);arrow(c,x,y,i,'#8fd6e3',.85)});
 const hx=400,hy=175;
 c.globalAlpha=.9;ellipse(c,hx,hy,41,41,'#fff5d155','#fff5d1',4);c.globalAlpha=1;
 if(s.pressed&&s.gesture){line(c,[s.pressed,s.gesture],'#fffaf0',12);line(c,[s.pressed,s.gesture],TEAL,7)}
 if(t.dirs.length>1)progress(c,s.sub,t.dirs.length,575,62);
}
function giraffe(c,s,t){
 const im=loaded('giraffe'),x=27,y=130,w=248,h=325;
 floorShadow(c,150,457,220);
 // Warp horizontal strips so the upper neck/head follows the finger, while the feet stay planted.
 if(im&&s.gesture&&s.pressed){
  const head={x:x+w*.73,y:y+42},dx=C.clamp(s.gesture.x-head.x,-50,570),dy=C.clamp(s.gesture.y-head.y,-75,120);
  const slices=90,sh=im.naturalHeight/slices;
  for(let i=slices-1;i>=0;i--){let f=i/slices,g=(i+1)/slices,fac=Math.pow(1-f,2.05),fac2=Math.pow(1-g,2.05);
   let yy=y+f*h+dy*fac,yy2=y+g*h+dy*fac2,xx=x+dx*fac;
   c.drawImage(im,0,Math.max(0,i*sh-.1),im.naturalWidth,Math.min(sh+.5,im.naturalHeight-i*sh),xx,yy,w,Math.max(1,yy2-yy+.8));
  }
 }else sprite(c,'giraffe',150,456,250,345,{anchor:'bottom',shadow:true});
 const objs=C.fruitPositions(t);
 for(const o of objs){if(s.seen.has(s.index+':'+o.key))continue;ring(c,o.x,o.y,51);fruit(c,o.fruit,o.x,o.y,88)}
 if(t.high!==null){sign(c,'HIGH',710,31,106,37);sign(c,'LOW',710,194,106,37)}
 if(t.count>1)progress(c,s.sub,t.count,510,428);
 if(!s.pressed)ellipse(c,200,174,34,34,'#fff4d53d','#fffbe8',4);
}
function buffalo(c,s,t){
 const lift=Math.min(s.charge,1);floorShadow(c,310,447,375);
 let bx=310,by=309-lift*120;
 sprite(c,'buffalo',310,445-lift*20,380,345,{anchor:'bottom',squash:1+lift*.065,shadow:true});
 if(loaded('barbell'))sprite(c,'barbell',bx,by,470,132,{shadow:true});else{line(c,[{x:135,y:by},{x:475,y:by}],INK,18);rr(c,135,by-40,55,80,12,BLUE);rr(c,445,by-40,55,80,12,BLUE)}
 rr(c,577,78,178,360,24,'#fff5dc','#715742',5);
 const tol=C.liftTolerance(s.plan);
 for(let i=0;i<3;i++){let h=[.22,.53,.84][i],yy=400-h*292;rr(c,596,yy-tol*292,140,2*tol*292,10,['#f4d38f','#bfe7b5','#add9f2'][i],'#795d42',2);txt(c,['LOW','MIDDLE','HIGH'][i],666,yy,24)}
 let yy=400-lift*292;line(c,[{x:566,y:yy},{x:749,y:yy}],TEAL,8);ellipse(c,565,yy,12,12,GOLD,INK,3);
 sign(c,'HOLD & RELEASE',305,481,280,36);
}
function monkey(c,s){
 const xs=[170,400,630];for(let i=0;i<3;i++){ellipse(c,xs[i],420,83,21,'#e7cc94b3','#88663a',3);if(i===s.lane)ellipse(c,xs[i],420,82,20,'#ffffb35c','#fff0ad',4)}
 for(let f of C.getFruit(s)){line(c,[{x:f.x,y:f.y-45},{x:f.x,y:f.y-14}],'#fff8d0b8',4);fruit(c,f.fruit,f.x,f.y,78)}
 s.animalX+=(xs[s.lane]-s.animalX)*.24;floorShadow(c,s.animalX,467,211);sprite(c,'monkey',s.animalX,466,215,205,{anchor:'bottom',rotate:Math.sin(s.elapsed*8)*.035,shadow:true});
 // Neutral direction cues, never reveal the requested fruit.
 arrow(c,70,466,0,CREAM,.65);arrow(c,730,466,1,CREAM,.65);
}
function seal(c,s,t){
 const clapping=s.actionUntil>s.elapsed,sec=s.sealDue?Math.max(0,s.sealDue-s.elapsed):0;
 floorShadow(c,400,439,450);sprite(c,'seal',400,447,560,270,{anchor:'bottom',squash:clapping?.94:1,rotate:clapping?.035:0,shadow:true});
 if(clapping){for(let i=0;i<3;i++){let ang=-1.8+i*.5;line(c,[{x:400+140*Math.cos(ang),y:305+140*Math.sin(ang)},{x:400+172*Math.cos(ang),y:305+172*Math.sin(ang)}],GOLD,7)}}
 stagePanel(c,230,28,340,134);txt(c,String(s.tapCount),400,86,76,TEAL);txt(c,'CLAPS',400,140,22);
 if(s.sealDue){rr(c,240,172,320,16,9,'#fff5db',INK,2);rr(c,243,175,314*C.clamp(sec/C.sealWait(t),.01,1),10,5,TEAL,null)}
 ellipse(c,400,385,74,52,'#fff5cc38','#fff5d1',4);
}
function gorilla(c,s,t){
 let frac=Math.min(1,s.tapCount/t.count),thump=s.actionUntil>s.elapsed;
 floorShadow(c,400,442,365);sprite(c,'gorilla',400,456,430,365,{anchor:'bottom',squash:thump?.93:1,shadow:true});ellipse(c,400,310,95,78,thump?'#ffd65f50':'#fff1ae22',thump?'#ffe28b':'#fff7d0',4);
 rr(c,75,65,65,355,26,'#fff5d9',INK,4);rr(c,84,74+(1-frac)*337,47,Math.max(1,337*frac),19,frac===1?'#64c77e':'#efb759',null);for(let i=0;i<5;i++)line(c,[{x:75,y:80+i*80},{x:88,y:80+i*80}],INK,2);
 if(loaded('bell'))sprite(c,'bell',110,43,78,70,{rotate:frac>=1?Math.sin(s.elapsed*30)*.23:0,shadow:true});else txt(c,'★',110,43,53,GOLD,'center',true);
 sign(c,s.tapCount+' / '+t.count,664,95,200,68);
}
function cat(c,s,t){
 const pose=C.clamp(s.pose||0,0,1),baseY=456;
 stagePanel(c,20,36,448,407);
 const a=C.archPoints(true,t.reverse),b=C.archPoints(false,t.reverse);
 line(c,a,'#a280be',10,[12,10]);line(c,b,'#6aa68c',10,[12,10]);txt(c,'HIGH',248,115,24,'#724d9b','center',true);txt(c,'LOW',248,216,24,'#3f8768','center',true);
 const pts=C.archPoints(t.high,t.reverse),start=pts[0],end=pts.at(-1);
 ring(c,start.x,start.y,29);arrow(c,start.x,start.y,t.reverse?0:1,BLUE,.66);ring(c,end.x,end.y,29);star(c,end.x,end.y,19);
 if(s.path.length>1){line(c,s.path,'#fff8e9',15);line(c,s.path,s.traceBroken?'#e4776c':'#f5a95d',9)}
 floorShadow(c,630,466,295);
 if(loaded('cat-stretch-high')&&loaded('cat-stretch-low')){
  const id=pose>.57?'cat-stretch-high':pose>.12?'cat-stretch-low':'cat-stretch-neutral';
  sprite(c,id,630,baseY,300,337,{anchor:'bottom',shadow:true,rotate:pose*.025});
 }else{
  // Keep a graceful fallback if optional pose artwork fails to load.
  const im=loaded('cat');
  if(im){const w=272*(1-.07*pose),h=w*im.naturalHeight/im.naturalWidth,left=630-w/2,cols=100,sw=im.naturalWidth/cols;
   for(let i=0;i<cols;i++){const f=i/cols,lift=Math.pow(Math.sin(Math.PI*f),2)*pose*51;c.drawImage(im,i*sw,0,Math.min(sw+.65,im.naturalWidth-i*sw),im.naturalHeight,left+f*w,baseY-h-lift,w/cols+.65,h)}
  }
 }
 if(pose>.2){for(let i=0;i<3;i++){let x=582+i*46,y=baseY-256-pose*25;line(c,[{x,y:y-7},{x:x-6,y:y-23}],GOLD,5)}}
}
function crocodile(c,s,t){
 let gates=[{x:190,col:t.lane===0?t.col:t.other},{x:610,col:t.lane===1?t.col:t.other}];
 for(let g of gates){let col=C.COLORS[g.col];rr(c,g.x-116,114,232,112,20,'#cdf5f36b',null);line(c,[{x:g.x-95,y:228},{x:g.x-95,y:118},{x:g.x+95,y:118},{x:g.x+95,y:228}],INK,24);line(c,[{x:g.x-95,y:228},{x:g.x-95,y:118},{x:g.x+95,y:118},{x:g.x+95,y:228}],col.hex,17);ellipse(c,g.x-95,236,25,10,'#f5ebd3',INK,2);ellipse(c,g.x+95,236,25,10,'#f5ebd3',INK,2);sign(c,col.en.toUpperCase(),g.x,88,155,42)}
 const pos=s.pos;
 if(s.pressed&&s.gesture){line(c,[{x:400,y:421},pos],'#e2fbff8c',20,[11,16])}
 ellipse(c,pos.x,pos.y+27,115,25,'#d3fbff7d',null);sprite(c,'crocodile',pos.x,pos.y,230,132,{rotate:s.pressed?Math.sin(s.elapsed*14)*.1:0,flip:pos.x<310,shadow:true});
 if(!s.pressed){arrow(c,325,475,0,CREAM,.6);arrow(c,475,475,1,CREAM,.6)}
}
function camel(c,s){
 const baseY=418,camelX=225,p=s.plan.stream;
 rr(c,0,344,800,122,0,'#d7a069b8',null);line(c,[{x:0,y:345},{x:800,y:345}],'#b78250',4);
 const offset=(s.course*p.speed)%100;
 for(let x=-offset;x<800;x+=100){line(c,[{x,y:456},{x:x+56,y:456}],'#fff3d0',5);ellipse(c,x+25,432,10,3,'#a9764f66')}
 const active=!!s.pressed,age=s.elapsed-s.releasedAt,leap=!active&&age>=0&&age<p.window?Math.sin(Math.PI*C.clamp(age/p.window,0,1))*82:0;
 // Multiple barriers scroll towards and past the camel on the same track.
 for(const o of p.cross){
  const x=camelX+(o.t-s.course)*p.speed;if(x< -95||x>895)continue;
  const visited=s.seen.has(o.i);c.save();if(visited)c.globalAlpha=.68;
  if(o.crouch){
   line(c,[{x:x-42,y:421},{x:x-42,y:236},{x:x+42,y:236},{x:x+42,y:421}],INK,18);line(c,[{x:x-42,y:421},{x:x-42,y:236},{x:x+42,y:236},{x:x+42,y:421}],'#b78455',11);rr(c,x-55,232,110,24,6,'#eaa15d',INK,3);
   if(x>camelX+95&&x<735)sign(c,'HOLD',x,188,108,34);
  }else{
   if(loaded('hurdle'))sprite(c,'hurdle',x,421,110,96,{anchor:'bottom',shadow:true});else{rr(c,x-50,348,100,15,5,'#eab36a');line(c,[{x:x-48,y:348},{x:x-48,y:421}],INK,8);line(c,[{x:x+48,y:348},{x:x+48,y:421}],INK,8)}
   if(x>camelX+95&&x<735)sign(c,'JUMP',x,315,104,34);
  }c.restore();
 }
 line(c,[{x:camelX,y:344},{x:camelX,y:467}],'#fff5bb',6,[12,10]);
 const bounce=active?0:Math.sin(s.course*26)*4;
 floorShadow(c,camelX,430,210);
 sprite(c,'camel',camelX,baseY-leap+bounce,250,269,{anchor:'bottom',squash:active?.65:1,rotate:(s.camelHit&&!s.camelHit.ok&&s.camelHit.until>s.elapsed?.13:Math.sin(s.course*16)*.035),shadow:true});
 if(s.score>=s.plan.goal-1)sign(c,'FINISH AHEAD',641,57,230,41);
 sign(c,active?'CROUCHING':leap>10?'JUMPING':'RUNNING',225,475,205,37);
}
function donkey(c,s,t){
 const targets=C.targetPositions(t.order);
 for(let a of targets){const col=C.COLORS[a.col];ellipse(c,a.x,a.y,57,57,CREAM,INK,5);ellipse(c,a.x,a.y,46,46,col.hex,INK,2);ellipse(c,a.x,a.y,29,29,CREAM,INK,2);ellipse(c,a.x,a.y,14,14,col.hex,INK,2);sign(c,col.en.toUpperCase(),a.x,a.y+70,118,32)}
 floorShadow(c,135,455,190);sprite(c,'donkey',135,460,200,170,{anchor:'bottom',flip:true,rotate:s.actionUntil>s.elapsed?-.1:0,shadow:true});
 let bx=400,by=415;
 if(s.ball){let f=C.clamp((s.elapsed-s.ball.start)/(s.ball.end-s.ball.start),0,1);bx+= (s.ball.x-bx)*f;by+=(s.ball.y-by)*f}
 else if(s.gesture){line(c,[{x:400,y:415},s.gesture],'#fff9d1',12);line(c,[{x:400,y:415},s.gesture],TEAL,6,[13,9])}
 if(loaded('ball'))sprite(c,'ball',bx,by,82,82,{rotate:s.ball?s.elapsed*8:0,shadow:true});else ellipse(c,bx,by,34,34,'white',INK,4);if(!s.ball&&!s.gesture)ellipse(c,400,415,48,48,'#fff4d51f','#fff9e8',4);
}
function elephant(c,s){
 const pads=C.getPads(s),e=s.stomp&&s.stomp.until>s.elapsed;
 sprite(c,'elephant',e?s.stomp.x:400,e?s.stomp.y+25:195,e?245:250,e?180:178,{anchor:'bottom',squash:e?.84:1,shadow:true});
 for(let j=0;j<8;j++){let p=C.padPos(j);ellipse(c,p.x,p.y+12,66,28,'#51472d38');ellipse(c,p.x,p.y,65,49,'#f8efc5bf','#a58b60',3)}
 if(pads)for(let p of pads.pads){let hit=s.hitPads.has(p.key),col=C.COLORS[p.col];ellipse(c,p.x,p.y,65,49,hit?'#d9ebc2':col.hex,INK,4);ellipse(c,p.x,p.y-9,52,26,hit?'#d0e7b8':'#ffffff29',null);if(hit)check(c,p.x,p.y,p.col===s.plan.stream.target);}
 if(e){ellipse(c,s.stomp.x,s.stomp.y,76,56,null,'#fff9d9',6)}
 if(pads){rr(c,254,460,292,17,8,'#fff4dc',INK,2);rr(c,257,463,286*C.clamp((pads.end-s.elapsed)/s.plan.stream.window,0,1),11,5,'#7bc17e',null)}
}
function parrot(c,s,t){
 floorShadow(c,400,319,270);sprite(c,'parrot',400,323,315,267,{anchor:'bottom',rotate:s.actionUntil>s.elapsed?Math.sin(s.elapsed*30)*.06:0,shadow:true});
 progress(c,s.sub,t.seq.length,400,34);
 for(let k of C.parrotKeys(s.plan)){let active=s.actionUntil>s.elapsed&&s.lean===k.col,col=C.COLORS[k.col],y=k.y+(active?10:0);rr(c,k.x,k.y+15,k.w,k.h,17,'#6e554a',INK,4);rr(c,k.x,y,k.w,k.h-12,16,col.hex,INK,4);rr(c,k.x+8,y+8,k.w-16,31,12,'#ffffff44',null);txt(c,col.en.toUpperCase(),k.x+k.w/2,y+77,Math.min(22,k.w/3.4),INK);if(active){sprite(c,'note',k.x+k.w/2,y-27,51,51)}}
}
const renderers={penguin,giraffe,buffalo,monkey,seal,gorilla,cat,crocodile,camel,donkey,elephant,parrot};
function draw(canvas,s,{intro=false}={}){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const dpr=Math.min(1.5,window.devicePixelRatio||1),width=Math.round(rect.width*dpr),height=Math.round(rect.height*dpr);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 const c=canvas.getContext('2d'),k=Math.min(width/W,height/H),offX=(width-W*k)/2,offY=(height-H*k)/2;
 c.resetTransform();const im=loaded('venue-'+C.BY_ID[s.id].venue);if(im){const sc=Math.max(width/im.naturalWidth,height/im.naturalHeight);c.drawImage(im,(width-im.naturalWidth*sc)/2,(height-im.naturalHeight*sc)/2,im.naturalWidth*sc,im.naturalHeight*sc)}else{c.fillStyle='#d8e9cc';c.fillRect(0,0,width,height)}
 c.save();c.translate(offX,offY);c.scale(k,k);c.beginPath();c.rect(0,0,W,H);c.clip();renderers[s.id](c,s,C.stage(s));
 if(!intro&&s.feedback&&s.feedback.until>s.elapsed){const f=s.feedback;let alpha=C.clamp((f.until-s.elapsed)*5,0,1);c.save();c.globalAlpha=alpha;let x=C.clamp(f.x,115,685),y=C.clamp(f.y-65,80,420);check(c,x,y,f.ok);sign(c,f.label,x,y-53,Math.min(240,Math.max(128,f.label.length*15)),38,f.ok?'#dcf5cf':'#ffe0d5',f.ok?'#32734b':'#a33e3b');c.restore()}
 if(!intro&&s.done&&s.score>=s.plan.goal){c.fillStyle='#fff7d93c';c.fillRect(0,0,W,H);rr(c,245,184,310,130,22,'#fff7def4','#7b6947',4);trophy(c,400,174,94);txt(c,'FINISHED!',400,249,37,TEAL);txt(c,s.score+' / '+s.plan.goal,400,289,29)}
 c.restore();canvas._olympicTransform={k:k/dpr,x:offX/dpr,y:offY/dpr};
}
function point(canvas,e){const r=canvas.getBoundingClientRect(),m=canvas._olympicTransform||{k:Math.min(r.width/W,r.height/H),x:(r.width-W*Math.min(r.width/W,r.height/H))/2,y:(r.height-H*Math.min(r.width/W,r.height/H))/2};return {x:(e.clientX-r.left-m.x)/m.k,y:(e.clientY-r.top-m.y)/m.k}}
return {ready,draw,point,loaded,art:A,sprite};
})();
