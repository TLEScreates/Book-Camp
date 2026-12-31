/* Four shared, scene-based activities. Model is independent of the DOM. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.PaperStageGames=api;})(globalThis,root=>{
'use strict';
const TYPES=['vines','library','ceiling','giant'],has=id=>TYPES.includes(id),W=1440,H=760,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pick=(a,r)=>a[Math.floor(r()*a.length)],shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const colors={red:'#b74c44',blue:'#528bb9',yellow:'#d3ab43',purple:'#9270af',green:'#6e9957'};
const libraryBooks=[
 ['Fish','fish','A creature that swims in water.'],['Bird','bird','A small animal that sings in the morning.'],['Owl','owl','A bird that comes out at night.'],['Rabbit','rabbit','A little animal with long ears.'],['Deer','deer','A forest animal with antlers.'],['Frog','frog','A green animal that jumps near a pond.'],['Tree','tree','It has a trunk and many leaves.'],['Moon','moon','It shines in the sky at night.'],['Sun','sun','It gives us light in the daytime.'],['Key','key','It opens a locked door.'],['Crown','crown','A king or queen wears this.'],['Hammer','hammer','Use this tool to hit a nail.']
];
const landmarks=[
 ['bag','the paper bag','Go to the paper bag.'],['dress','the dress','Go to the dress.'],['dragon','the dragon','Go to the dragon.'],['fire','the fire','Go to the fire.'],['castle','the castle','Go to the castle.'],['crown','the crown','Go to the crown.']
];
const vineWords=[
 ['bag','PAPER BAG','What did Elizabeth wear after the fire?'],['dragon','DRAGON','Who took Ronald away?'],['fire','FIRE','What did the dragon breathe?'],['castle','CASTLE','Where did Elizabeth live before the fire?'],['dress','DRESS','What did Elizabeth wear before the fire?'],['crown','CROWN','What might a prince wear on his head?'],['brave','BRAVE','Elizabeth faced the dragon. She was ___.'],['clever','CLEVER','Elizabeth used her mind. She was ___.']
];
const seals=['sun','moon','crown'];
function create(trial,rng=Math.random){
 const type=trial.id;if(!has(type))throw Error('Unknown shared activity');
 const easy=trial.lanes.some(l=>l.easy),heroes=trial.lanes.map(l=>l.hero),s={type,trial,easy,heroes,elapsed:0,total:0,correct:0,errors:0,done:false,feedback:null,round:0,phase:'play',intro:0};
 if(type==='vines'){
  const pairs=shuffle(Object.keys(colors).flatMap(color=>[1,2,3].map(n=>({color,n}))),rng).slice(0,easy?5:7);
  const words=shuffle(vineWords,rng);s.vines=pairs.map((v,i)=>({...v,id:i,cut:false,word:words[i][1],clue:words[i][2]}));s.order=shuffle(s.vines.map(v=>v.id),rng);s.total=s.order.length;s.duration=easy?60:Math.max(47,trial.duration||50);s.perfectTime=s.duration*.82;
 }else if(type==='library'){
  s.books=shuffle(libraryBooks.map(([name,art,clue],id)=>({name,art,clue,id,color:pick(Object.keys(colors),rng)})),rng);
  const levels=[
   s.books.map(b=>[b.id,'Find the book about '+b.name.toLowerCase()+'.']),
   [[0,'Find the animal that swims using fins.'],[1,'Find the animal that sings in the morning.'],[6,'Find something with many leaves.'],[9,'Find something that opens a door.'],[11,'Find a tool that hits a nail.']],
   [[3,'Find a small animal with long ears.'],[5,'Find a green animal that jumps.'],[4,'Find an animal with antlers.'],[10,'Find something a king wears.'],[7,'Find the round object that shines in the night sky.']],
   [[2,'Find a bird that flies at night, not in the day.'],[4,'Find a large woodland animal with four legs and antlers.'],[5,'Find an animal that jumps and lives near a pond.'],[10,'Find something made of gold that a king might wear.'],[8,'Find something bright that makes the day warm.']],
   [[2,'I have wings and big eyes. I fly at night and sleep in the daytime. What am I?'],[3,'I have four legs and long ears. I cannot fly, but I can hop. What am I?'],[0,'I live in water. I have no legs, and I use fins to swim. What am I?'],[7,'I am in the sky at night. I am not a star, and my shape seems to change. What am I?'],[9,'I am small and often made of metal. You use me when a door is locked. What am I?']]
  ];const used=new Set();s.requests=levels.slice().reverse().map(level=>{const a=pick(level.filter(x=>!used.has(x[0])),rng);used.add(a[0]);return{id:a[0],clue:a[1]};}).reverse();s.total=5;s.phase='page';s.selected=null;s.delivered=null;s.collected=[];s.deliveryAt=0;s.wrongBook=null;s.perfectTime=easy?130:110;
 }else if(type==='ceiling'){
  s.roles=[heroes[0],heroes[1],heroes[2]||heroes[1]];s.latchAssist=heroes.length===2;s.total=easy?3:4;s.duration=easy?62:Math.max(48,trial.duration||50);s.perfectTime=s.duration*.86;s.rounds=Array.from({length:s.total},()=>({beam:pick(['left','right'],rng),dial:pick(['open','lift','lock'],rng),lever:pick(['red','blue','yellow'],rng)}));
  s.holding=null;s.holdSince=0;s.latchUntil=0;s.dial=null;s.lever=null;s.justRaised=0;s.roundStart=0;s.ceilingFx=null;s.liftAt=0;
 }else{
  s.total=5;s.startRow=1;s.route=[];s.chosen=[];s.cells=[];s.walkIndex=-1;s.walkFrom=1;s.noise=0;s.stepAt=0;s.phase='plan';s.perfectTime=easy?115:95;
  let row=s.startRow;for(let col=0;col<s.total;col++){
   const available=[0,1,2].filter(r=>Math.abs(r-row)<=1),next=pick(available,rng);
   const objects=shuffle(landmarks,rng).slice(0,3).map(([art,label,clue],i)=>({art,label,clue,id:i,unsafe:false}));
   const answer=objects[next];for(let i=0;i<3;i++)if(i!==next&&rng()<.55)objects[i].unsafe=true;
   const direction=next<row?'one step up':next>row?'one step down':'straight';
   // Every column has distinct landmarks. Spatial instructions depend on
   // the previous *intended* safe step; the landmark anchors the clue.
   s.cells.push(objects);s.route.push({row:next,object:answer.art,clue:col===0?answer.clue:'Go '+direction+' to '+answer.label+'.'});row=next;
  }
 }
 return s;
}
function notice(s,en,ko,good=false){s.feedback={en,ko,good,until:s.elapsed+1.45};}
function mistake(s,en,ko){s.errors++;notice(s,en,ko);return false;}
function completed(s,en,ko){s.correct++;notice(s,en,ko,true);if(s.correct===s.total){s.done=true;s.phase='finished';}return true;}
function supportReady(s){const q=s.rounds[s.round];return !!q&&(s.holding===q.beam&&s.elapsed-s.holdSince>=.32||s.latchAssist&&s.latchUntil>s.elapsed);}
function action(s,a){if(s.done)return false;
 if(s.type==='vines'&&a.type==='cut'){
  const v=s.vines.find(x=>x.id===a.id);if(!v||v.cut)return false;
  if(s.order[s.correct]!==v.id)return mistake(s,'Wrong vine — read the clue again.','다른 덩굴이에요. 단서를 다시 읽어요.');
  v.cut=true;v.cutAt=s.elapsed;completed(s,'Snip! The vine falls away.','싹둑! 덩굴이 떨어져요.');return true;
 }
 if(s.type==='library'){
  const req=s.requests[s.round];
  if(a.type==='page'&&s.phase==='page'){s.phase='search';s.selected=null;return true;}
  if(a.type==='select'&&s.phase==='search'&&s.books.some(b=>b.id===a.id)){s.selected=a.id;return true;}
  if(a.type==='deliver'&&s.phase==='search'){
   if(!s.books.some(b=>b.id===a.id))return false;s.selected=null;
   if(a.id!==req.id){s.wrongBook={id:a.id,at:s.elapsed};return mistake(s,'That book does not match the request.','단서와 다른 책이에요.');}
   s.collected.push(a.id);s.delivered=a.id;s.deliveryAt=s.elapsed;s.phase='delivery';s.correct++;notice(s,'Book delivered!','책을 전달했어요!',true);return true;
  }

 }
 if(s.type==='ceiling'){
  const req=s.rounds[s.round];if(s.phase==='ceiling-lift'&&a.type!=='release')return false;
  if(a.type==='hold'){
   if(s.holding!==null)return false;
   if(a.id!==req.beam){s.ceilingFx={kind:'beam',id:a.id,at:s.elapsed};return mistake(s,'Read which beam to support.','어떤 기둥을 잡을지 읽어요.');}
   s.holding=a.id;s.holdSince=s.elapsed;return true;
  }
  if(a.type==='release'){if(s.holding===a.id||a.id==null){s.holding=null;return true;}return false;}
  if(a.type==='dial'){
   if(!['open','lift','lock'].includes(a.id))return false;
   if(s.dial===a.id)return false;s.dial=a.id;
   if(a.id!==req.dial){s.ceilingFx={kind:'dial',id:a.id,at:s.elapsed};return mistake(s,'Set the wheel to the word on the scroll.','두루마리의 단어에 맞춰요.');}
   notice(s,'Wheel aligned!','다이얼 맞춤!',true);return true;
  }
  if(a.type==='pull'){
   if(!supportReady(s)||s.dial!==req.dial){notice(s,'Hold the correct beam and set the wheel first.','기둥을 잡고 다이얼을 먼저 맞춰요.');return false;}
   if(a.id!==req.lever){s.ceilingFx={kind:'lever',id:a.id,at:s.elapsed};return mistake(s,'Wrong lever! Read the colour.','레버가 달라요! 색을 읽어요.');}
   s.justRaised=s.elapsed;s.liftAt=s.elapsed;s.lever=a.id;s.phase='ceiling-lift';s.correct++;notice(s,'The ceiling lifts!','천장이 올라가요!',true);return true;
  }
 }
 if(s.type==='giant'){
  if(a.type==='plan'&&s.phase==='plan'){
   const col=a.col,row=a.row;if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||col>=s.total||row<0||row>2)return false;
   // Tap an earlier step to rewind/alter it. Every next point must touch
   // the preceding column, so the path is physically continuous.
   if(col>s.chosen.length)return false;const prev=col===0?s.startRow:s.chosen[col-1];if(Math.abs(row-prev)>1){notice(s,'Use a neighbouring path.','이어진 길을 골라요.');return false;}
   s.chosen.splice(col,Infinity,row);return true;
  }
  if(a.type==='undo'&&s.phase==='plan'){s.chosen.pop();return true;}
  if(a.type==='go'&&s.phase==='plan'&&s.chosen.length===s.total){s.phase='walk';s.stepAt=s.elapsed;s.walkIndex=-1;return true;}
 }
 return false;
}
function tick(s,dt){if(s.done)return;s.elapsed+=Math.max(0,dt);
 if(s.type==='library'&&s.phase==='delivery'&&s.elapsed-s.deliveryAt>=1.35){
  s.round++;s.delivered=null;s.wrongBook=null;s.phase=s.correct===s.total?'finished':'page';s.done=s.correct===s.total;
 }
 if(s.type==='ceiling'&&s.phase==='ceiling-lift'&&s.elapsed-s.liftAt>=1.35){
  s.round++;s.holding=null;s.latchUntil=0;s.dial=null;s.lever=null;s.roundStart=s.elapsed;s.ceilingFx=null;s.phase=s.correct===s.total?'finished':'play';s.done=s.correct===s.total;
 }
 if(s.done)return;
 if(s.type==='ceiling'&&s.latchAssist&&s.holding&&s.elapsed-s.holdSince>=.65)s.latchUntil=s.elapsed+9;
 if(s.type==='giant'&&s.phase==='walk'&&s.elapsed-s.stepAt>=.85){
  s.stepAt=s.elapsed;s.walkIndex++;
  if(s.walkIndex>=s.total){s.done=true;s.phase='finished';return;}
  const good=s.chosen[s.walkIndex]===s.route[s.walkIndex].row;
  if(good){s.correct++;notice(s,'Quiet step.','조용히 이동!',true);}else{s.errors++;s.noise++;notice(s,'Crunch! The giant heard you.','바스락! 거인이 들었어요.');}
  // All attempted steps count, even if the giant stirs. No route softlock.
 }
 if(s.duration&&s.elapsed>=s.duration){s.elapsed=s.duration;s.done=true;s.phase='finished';}
}
function result(s,force=false){
 const full=s.correct===s.total;const D=root.ExploreActivities||(typeof require==='function'?require('./exploration-activities-data.js'):null);
 const stars=D.rate(s.correct,s.total,s.errors,s.elapsed,s.perfectTime,full&&!force);
 return {stars,damage:(5-stars)*5,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,lanes:s.heroes.map(h=>({owner:h.owner,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,stars}))};
}
const A='../../../assets/dragon-dungeon/',stage=A+'explore/stage-games/',props=A+'explore/activities/';
const metadata={
 vines:{en:'Read the story clue, then swipe across the matching vine’s knot.',ko:'책 속 단서에 맞는 덩굴의 매듭을 가로질러 밀어요.',mode:'Solo · 개인'},
 library:{en:'Reader: open the request. Librarian: find and deliver the book.',ko:'독자는 요청서를 열고 사서는 책을 찾아 전달해요.',mode:'Duo · 2인'},
 ceiling:{en:'Hold the beam · Set the wheel · Pull the lever. Work together!',ko:'기둥 잡기 · 다이얼 맞추기 · 레버 당기기. 함께 협력해요!',mode:'Trio · 3인'},
 giant:{en:'Discuss the route. Tap connected stones, then tiptoe together.',ko:'함께 길을 정하고 이어진 발판을 눌러 조용히 지나가요.',mode:'Party · 전체'}
};
const cache=new Map();
function load(url){if(cache.has(url))return cache.get(url);const p=new Promise(resolve=>{const img=new Image();let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);resolve(v);};const timer=setTimeout(()=>finish(null),6000);img.onload=()=>{if(img.decode)img.decode().catch(()=>{}).then(()=>finish(img));else finish(img);};img.onerror=()=>finish(null);img.src=url;});cache.set(url,p);return p;}
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function start(container,trial,onFinish,playEffect=()=>{}){
 const s=create(trial),m=metadata[s.type],images={},pointers=new Map();let holdPointer=null,stopped=false,paused=false,raf=0,last=0,clockText='',progressText='',ready=false,finishAt=null,dirty=true,lastDraw=0,rect=null,hit=[],dragBook=null,cutTrail=null,ceilingPull=null;
 container.innerHTML='<div class="stage-game theme-'+s.type+'"><header class="sg-header"><div><span class="sg-format">'+m.mode+'</span><h2>'+esc(trial.def.name)+' <small>'+esc(trial.def.ko)+'</small></h2></div><div class="sg-status"><span data-sg-progress></span><span data-sg-clock></span></div></header><div class="sg-theatre"><canvas class="sg-canvas" tabindex="0" aria-label="'+esc(trial.def.name+' — '+m.en)+'"></canvas><div class="sg-loading"><span>Preparing the paper theatre…</span><small>종이 극장 준비 중…</small></div></div><footer class="sg-footer"><div>'+m.en+'<small>'+m.ko+'</small></div><button data-sg-teacher>Teacher <small>선생님</small></button><button data-sg-finish>Finish <small>종료</small></button></footer><div class="sg-pause" hidden><section><h2>Activity paused <small>활동 일시 정지</small></h2><button data-sg-resume>Resume <small>계속</small></button><button data-sg-skip>Skip — no HP lost <small>건너뛰기 · 피해 없음</small></button></section></div></div>';
 const el=container.querySelector('.sg-theatre'),canvas=container.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),loading=container.querySelector('.sg-loading'),pause=container.querySelector('.sg-pause'),clock=container.querySelector('[data-sg-clock]'),progress=container.querySelector('[data-sg-progress]');
 const source={bg:stage+s.type+'-background.webp',book:stage+'book.webp',shelf:stage+'shelf.webp',openbook:stage+'openbook.webp',slab:stage+'slab.webp',brace:stage+'brace.webp',wheel:stage+'wheel.webp',lever:stage+'lever.webp',twigs:stage+'twigs.webp',sign:stage+(s.type==='library'||s.type==='ceiling'?'castle-clue':'sign-forest')+'.webp?v=20261230-11',star:stage+'castle-star.webp?v=20261230-11',giant:props+'forest-5.webp?v=20261230-10'};
 const tokens=['leaf','moon','sun','crown','rabbit','bird','deer','fish','frog','owl','tree','key','hammer','mushroom','stone','rose','fern','berry','wood'];
 for(const n of tokens)source[n]=props+'token-'+n+'.webp';if(s.type==='giant')for(const n of landmarks.map(x=>x[0]))source[n]=stage+'forest-'+n+'.webp?v=20261230-12';
 for(const h of s.heroes)source['hero'+h.owner]=A+'paper/'+h.id+'.webp';
 // Only decode the art that this game actually draws.
 const needed={vines:['bg','leaf'],library:['bg','book','shelf','openbook',...libraryBooks.map(x=>x[1]),...seals],ceiling:['bg','slab','brace','wheel','lever'],giant:['bg','giant','twigs',...landmarks.map(x=>x[0])]}[s.type].concat(['sign'],s.heroes.map(h=>'hero'+h.owner));
 if(s.type==='library'||s.type==='ceiling')needed.push('star');const assets=[...new Set(needed)];Promise.all([...assets.map(async k=>{images[k]=await load(source[k]);}),...(typeof document!=='undefined'&&document.fonts?.load?[document.fonts.load('30px "Bree Serif"').catch(()=>{}),document.fonts.load('20px "Quest Korean"').catch(()=>{})]:[])]).then(()=>{if(stopped)return;ready=true;loading.hidden=true;resize();last=performance.now();raf=requestAnimationFrame(frame);});
 function resize(){if(stopped)return;const b=el.getBoundingClientRect();const scale=Math.min(b.width/W,b.height/H);rect={scale,x:(b.width-W*scale)/2,y:(b.height-H*scale)/2,w:W*scale,h:H*scale};canvas.style.width=rect.w+'px';canvas.style.height=rect.h+'px';const dpr=Math.min(1.25,root.devicePixelRatio||1),w=Math.max(1,Math.min(1800,Math.round(rect.w*dpr))),h=Math.max(1,Math.round(w*H/W));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}dirty=true;if(ready)draw();}
 const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(el);root.addEventListener('resize',resize);
 function point(e){const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};}
 function target(p){return [...hit].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);}
 function region(id,x,y,w,h,action){hit.push({id,x,y,w,h,action});}
 function text(t,x,y,size=30,color='#fff0ca',align='center',weight=800,max){ctx.font=size+'px "Bree Serif", "Quest Korean", sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;if(max)ctx.fillText(t,x,y,max);else ctx.fillText(t,x,y);}
 function paper(x,y,w,h,color='#e9d3a4',line='#644b38',r=8){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fillStyle=color;ctx.fill();if(line){ctx.strokeStyle=line;ctx.lineWidth=3;ctx.stroke();}}
 function polygon(pts,color,line){ctx.beginPath();for(let i=0;i<pts.length;i++){const [x,y]=pts[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fillStyle=color;ctx.fill();if(line){ctx.strokeStyle=line;ctx.lineWidth=3;ctx.stroke();}}
 function line(pts,color,width=6){ctx.beginPath();for(let i=0;i<pts.length;i++){const [x,y]=pts[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}
 function circle(x,y,r,c,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}}
 function img(k,x,y,w,h,angle=0,alpha=1){const a=images[k];if(!a)return false;const ratio=Math.min(w/a.width,h/a.height),dw=a.width*ratio,dh=a.height*ratio;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);ctx.drawImage(a,-dw/2,-dh/2,dw,dh);ctx.restore();return true;}
 function cover(k){const a=images[k];if(!a)return;const r=Math.max(W/a.width,H/a.height),dw=a.width*r,dh=a.height*r;ctx.drawImage(a,(W-dw)/2,(H-dh)/2,dw,dh);}
 function drop(fn,x=4,y=6){ctx.save();ctx.shadowColor='#120d0b99';ctx.shadowOffsetX=x;ctx.shadowOffsetY=y;ctx.shadowBlur=5;fn();ctx.restore();}
 function wrap(t,x,y,width,size=30,ink='#3c2a1c',lineH=size*1.24){const ws=t.split(' ');let row='',yy=y;ctx.font=size+'px "Bree Serif", "Quest Korean", sans-serif';for(const word of ws){const tryRow=row?row+' '+word:word;if(ctx.measureText(tryRow).width>width&&row){text(row,x,yy,size,ink,'left');yy+=lineH;row=word;}else row=tryRow;}if(row)text(row,x,yy,size,ink,'left');return yy;}
 function fit(t,x,y,width,start=32,min=17,color='#432e22'){let size=start;ctx.font=size+'px "Bree Serif", "Quest Korean", sans-serif';while(size>min&&ctx.measureText(t).width>width){size--;ctx.font=size+'px "Bree Serif", "Quest Korean", sans-serif';}text(t,x,y,size,color,'center',400,width);}
 function castBurst(x,y,r=52){
  circle(x,y,r*.78,'#edc65b38');for(let i=0;i<8;i++){const a=i*Math.PI/4;line([[x+Math.cos(a)*r*.77,y+Math.sin(a)*r*.77],[x+Math.cos(a)*r,y+Math.sin(a)*r]],'#ffdfa1',4);}if(!img('star',x-r*.6,y-r*.6,r*1.2,r*1.2))text('✓',x,y,r,'#cbe8ac');
 }
 function castleRibbon(en,ko,x,y,w,h){
  const art=images.sign,flash=s.type==='ceiling'&&s.phase==='play'&&s.elapsed-s.roundStart>=10;
  if(flash){ctx.save();ctx.shadowColor='#ffdfa1';ctx.shadowBlur=10+9*(.5+.5*Math.sin(s.elapsed*3));}
  if(art){const e=Math.round(art.width*.18),dw=Math.min(115,Math.round(e/art.height*h));ctx.drawImage(art,0,0,e,art.height,x,y,dw,h);ctx.drawImage(art,e,0,art.width-2*e,art.height,x+dw,y,w-2*dw,h);ctx.drawImage(art,art.width-e,0,e,art.height,x+w-dw,y,dw,h);}else drop(()=>paper(x,y,w,h,'#efd6a6','#a57b42',8));
  if(flash)ctx.restore();fit(en,x+w/2,y+h*.38,w-108,35,23);fit(flash?'↑ Read the clue! · 위 단서를 읽어요!':ko,x+w/2,y+h*.73,w-108,18,15,'#745239');
 }
 function ribbon(en,ko,x=230,y=16,w=980,h=82){if(s.type==='ceiling'||s.type==='library'){castleRibbon(en,ko,x,y,w,h);return;}const art=images.sign,wood=s.type==='vines'||s.type==='giant',flash=s.type==='ceiling'&&s.elapsed-s.roundStart>=10;if(flash){ctx.save();ctx.shadowColor='#fae2a6';ctx.shadowBlur=7+9*(.5+.5*Math.sin(s.elapsed*3));}if(art){const e=Math.round(art.width*.2),dw=Math.min(115,art.width/art.height*h*.2);ctx.drawImage(art,0,0,e,art.height,x,y,dw,h);ctx.drawImage(art,e,0,art.width-2*e,art.height,x+dw,y,w-2*dw,h);ctx.drawImage(art,art.width-e,0,e,art.height,x+w-dw,y,dw,h);}else drop(()=>polygon([[x+15,y],[x+w-14,y+3],[x+w,y+h-11],[x+w-15,y+h],[x+9,y+h-4],[x,y+10]],'#e6c995','#86613a'));if(flash)ctx.restore();text(en,x+w/2,y+30,32,wood?'#fff5ce':'#3e2c20','center',900,w-35);text(flash?'↑ Read the clue! · 위 단서를 읽어요!':ko,x+w/2,y+60,18,wood?'#ffe3ae':'#70533d','center',600,w-40);}

 function role(hero,x,y,label,ko){if(hero){img('hero'+hero.owner,x,y-15,62,86);text('P'+hero.owner+' · '+label,x+72,y+7,25,'#fff1cf','left',850);text(ko,x+72,y+35,16,'#dfcaa6','left',650);}}
 function label(t,x,y,w=160){paper(x-w/2,y-21,w,42,'#292b24ef','#c7a879',5);text(t,x,y,23,'#fff1cc','center',850,w-12);}
 function feedback(){if(!s.feedback||s.feedback.until<s.elapsed)return;const f=s.feedback;const width=Math.min(s.type==='giant'?710:1150,Math.max(410,f.en.length*15)),y=s.type==='giant'?650:695;drop(()=>paper((W-width)/2,y,width,53,f.good?'#375a43f5':'#7e413af5',f.good?'#a8cb87':'#e3a68c',9));text(f.en,W/2,y+17,25,'#fff4d7','center',800,width-22);text(f.ko,W/2,y+40,15,'#fff1d8','center',600,width-22);}
 function vineLayout(i){const n=s.vines.length,x=220+i*(1000/(n-1)),y=290+(i%2)*95;return {x,y,top:110,bottom:622};}
 function drawVines(){
  role(s.heroes[0],30,24,'Cutter','덩굴 자르기');
  const next=s.vines[s.order[Math.min(s.correct,s.total-1)]];
  ribbon(s.correct===s.total?'The puppet is free!':next.clue,s.correct===s.total?'인형을 구했어요!':'책 속 단어가 적힌 덩굴의 매듭을 잘라요.',320,15,1040,85);
  const hero=s.heroes[0];drop(()=>img('hero'+hero.owner,542,170,356,520,Math.sin(s.elapsed*3)*.025));
  for(const v of s.vines){const g=vineLayout(v.id);if(v.cut&&s.elapsed-v.cutAt>.75)continue;const off=v.cut?Math.pow((s.elapsed-v.cutAt+(s.done?Math.min(.95,(performance.now()-finishAt)/1000||0):0))/.75,2)*410:0;
   ctx.save();ctx.translate(0,off);const wave=(Math.sin(s.elapsed*1.8+v.id)*9);const x=g.x,y=g.y;const pts=[[x-70,110],[x-50,165],[x+wave+12,225],[x,y],[x-28,y+83],[x+37,y+155],[x+23,608]];
   drop(()=>line(pts,'#253f2c',29),3,6);line(pts,'#658647',21);line(pts.map(([a,b])=>[a-5,b]),'#89a55c',4);
   // Distinct paper leaves, grouped immediately beside the cutting knot.
   for(let j=0;j<v.n;j++){const lx=x-66+j*48,ly=y-88-(j%2)*16;ctx.save();ctx.translate(lx+22,ly+32);ctx.rotate((j%2?1:-1)*.55);polygon([[-6,25],[-24,5],[-18,-17],[3,-34],[24,-10],[17,11]],colors[v.color],'#293e29');line([[-5,23],[4,-25]],'#f7edbd77',3);ctx.restore();}
   circle(x,y,28,'#ad9363','#513c2c');circle(x,y,19,'#6b864e','#e3ce97');line([[x-14,y-7],[x+15,y+7]],'#e9d2a2',4);line([[x-12,y+7],[x+14,y-7]],'#e9d2a2',4);
   if(!v.cut){label(v.word,x,y+46,Math.min(136,1000/(s.vines.length-1)-9));region('vine'+v.id,x-57,y-44,114,112,{type:'cut',id:v.id});}
   ctx.restore();
  }
  if(cutTrail&&cutTrail.points.length>1)line(cutTrail.points.map(p=>[p.x,p.y]),'#ffe9ad',8);
  paper(28,646,250,38,'#26382bea','#9ead76',6);text('Vines cut: '+s.correct+'/'+s.total,153,665,24);
 }
 function bookRect(i){return {x:630+(i%4)*177,y:175+Math.floor(i/4)*155,w:145,h:128};}
 function bookArt(b,x,y,w,h){drop(()=>{paper(x,y,w,h,colors[b.color]||'#865950','#e0b17b',6);ctx.save();ctx.filter='hue-rotate('+({red:0,blue:190,yellow:45,purple:300,green:100}[b.color]||0)+'deg)';img('book',x+3,y+2,w-6,h-4);ctx.restore();img(b.art,x+15,y+9,w-30,h*.60);text(b.name,x+w/2,y+h-22,24,'#fff3d0','center',900,w-15);line([[x+9,y+5],[x+9,y+h-5]],'#391e226f',4);},4,5);}
 function drawLibrary(){
  const reader=s.heroes[0],finder=s.heroes[1],req=s.requests[Math.min(s.round,s.requests.length-1)],b=s.books.find(x=>x.id===req.id);
  role(reader,22,24,'Reader','독자');role(finder,600,24,'Librarian','사서');
  // Real shelf and reading table, sharing one playfield.
  drop(()=>{paper(591,108,788,547,'#402b27','#aa7e4e',7);img('shelf',590,108,395,547);img('shelf',982,108,395,547);for(let i=0;i<3;i++){paper(613,292+i*155,744,13,'#805537','#bc9861',3);}});
  for(let i=0;i<s.books.length;i++){const book=s.books[i],brect=bookRect(i);if(dragBook?.id===book.id||s.collected.includes(book.id))continue;bookArt(book,brect.x,brect.y,brect.w,brect.h);
   if(s.selected===book.id){ctx.strokeStyle='#ffe295';ctx.lineWidth=6;ctx.strokeRect(brect.x-4,brect.y-4,brect.w+8,brect.h+8);}
   if(s.wrongBook?.id===book.id&&s.elapsed-s.wrongBook.at<1.1){ctx.strokeStyle='#e58770';ctx.lineWidth=7;ctx.strokeRect(brect.x-4,brect.y-4,brect.w+8,brect.h+8);circle(brect.x+brect.w-6,brect.y+8,24,'#9b4c3e','#ffc0a2');text('×',brect.x+brect.w-6,brect.y+8,38,'#fff0d0');}
   if(s.phase==='search')region('book'+book.id,brect.x,brect.y,brect.w,brect.h,{type:'book',id:book.id});}
  polygon([[15,562],[510,562],[566,625],[0,625]],'#9a6c44','#503720');paper(18,625,528,64,'#5b3b2d','#c09767',4);
  if(!img('openbook',23,115,530,420))paper(35,139,515,360,'#efdbb2','#8b6541');drop(()=>polygon([[73,165],[507,166],[499,420],[80,418]],'#efdbb2','#b19162'),2,4);
  // The clue lives on a real open book, not a full-screen worksheet.
  const clueX=80;
  if(s.phase==='page'){
   text('Request '+(s.round+1)+' / '+s.total,290,208,35,'#583e2a');
   paper(149,324,281,65,'#684b35','#c59955',8);text('Open request →',289,345,25);text('요청 열기',289,373,17);region('page',149,324,281,65,{type:'page'});
  }else if(s.phase==='delivery'){
   text('Request '+(s.round+1)+' / '+s.total,290,182,24,'#5b3e2b');
  }else if(s.phase!=='finished'){
   text('Request '+(s.round+1),290,182,24,'#5b3e2b');
   wrap(req.clue,clueX,226,420,29,'#432d21',34);
   text('영어 단서를 읽고 책을 찾아요.',290,402,17,'#78563c','center',700,435);
  }else{text('Library complete!',290,280,39,'#4c5432');}
  const dock={x:131,y:455,w:318,h:124};
  if(s.phase==='search'||s.phase==='delivery'){paper(dock.x,dock.y,dock.w,dock.h,'#5b442ec9','#dbbd79',8);text(s.phase==='delivery'?'Book received!':'Deliver book here',290,500,28);text(s.phase==='delivery'?'책을 받았어요!':'책을 여기 놓아요',290,538,18);if(s.phase==='search')region('dock',dock.x,dock.y,dock.w,dock.h,{type:'dock'});}

  for(let i=0;i<s.collected.length;i++){const b=s.books.find(q=>q.id===s.collected[i]);if(s.phase==='delivery'&&b.id===s.delivered)continue;bookArt(b,35+i*98,613,90,68);}
  if(s.phase==='delivery'){
   const delivered=s.books.find(q=>q.id===s.delivered),age=s.elapsed-s.deliveryAt,m=clamp(age/.65,0,1);
   const src=bookRect(s.books.findIndex(x=>x.id===s.delivered));const destX=35+(s.collected.length-1)*98;
   const startX=290-65,startY=508-57;const bX=startX+(destX-startX)*m,bY=startY+(613-startY)*m;
   bookArt(delivered,bX,bY,130-40*m,114-46*m);
   castBurst(290,301,59);fit('Delivered!',290,378,370,33,20,'#527542');
  }else if(s.wrongBook&&s.elapsed-s.wrongBook.at<1.1){fit('Try another book.',290,438,420,29,21,'#ffc299');}
  if(dragBook){const b=s.books.find(q=>q.id===dragBook.id);bookArt(b,dragBook.x-65,dragBook.y-57,130,114);}
 }
 const beamRegions=[{id:'left',x:65,y:385,w:190,h:205},{id:'right',x:268,y:385,w:190,h:205}];
 const wheelPoints=[{id:'open',x:720,y:292},{id:'lift',x:605,y:490},{id:'lock',x:835,y:490}];
 const leverPoints=[{id:'red',x:1035},{id:'blue',x:1180},{id:'yellow',x:1320}];
 function drawCeiling(){
  const q=s.rounds[Math.min(s.round,s.total-1)],lifting=s.phase==='ceiling-lift',supported=lifting||supportReady(s),aligned=lifting||s.dial===q.dial,age=lifting?s.elapsed-s.liftAt:0,raise=lifting?clamp(age/.65,0,1):0;
  const wrong=(kind,id)=>s.ceilingFx?.kind===kind&&s.ceilingFx.id===id&&s.elapsed-s.ceilingFx.at<1.1;
  const depth=clamp((s.elapsed/(s.duration||60))*145-s.correct*24,0,138),slabY=Math.max(106,132+depth-raise*56);

  // Heavy paper slab and chain physically respond to the team's progress.
  line([[165,93],[165,slabY+55]],'#bda26b',10);line([[1260,93],[1260,slabY+55]],'#bda26b',10);
  drop(()=>{for(let i=0;i<4;i++)img('slab',i*370-56,slabY-8,450,172);});
  img('hero'+s.roles[0].owner,180,282,116,104);img('hero'+s.roles[1].owner,665,270,110,112);img('hero'+s.roles[2].owner,1125,275,112,110);

  for(const br of beamRegions){const pressed=lifting&&q.beam===br.id||s.holding===br.id||s.latchAssist&&supported&&q.beam===br.id,dx=br.x,dy=br.y+(pressed?-18:0);
   if(pressed){line([[dx+95,dy+38],[dx+95,slabY+142]],'#d0b775',28);line([[dx+85,dy+38],[dx+85,slabY+142]],'#f0d99f',6);}
   if(!img('brace',dx,dy,br.w,150))paper(dx+38,dy,110,146,'#9c7144','#d2b58a');
   paper(dx+8,dy+137,br.w-16,60,wrong('beam',br.id)?'#aa5041':pressed?'#4e754a':'#775237','#d1af77',7);text(br.id.toUpperCase(),dx+br.w/2,dy+168,30);
   region('hold'+br.id,br.x,br.y,br.w,br.h,{type:'hold',id:br.id});
  }
  if(supported){label('BEAM HELD',253,632,240);}else label(s.latchAssist?'HOLD TO LATCH':'HOLD ONE BEAM',253,632,255);
  const cx=720,cy=466;drop(()=>{circle(cx,cy,140,'#5d4533','#e3b978');img('wheel',cx-140,cy-140,280,280, s.dial==='open'?-.4:s.dial==='lift'?1.65:s.dial==='lock'?-1.65:0);});
  for(const p of wheelPoints){const y=p.y===292?373:p.y+60;paper(p.x-57,y-26,114,52,wrong('dial',p.id)?'#b65c4a':s.dial===p.id?(aligned?'#4d784c':'#9a5c41'):'#ccb17d','#6b5035',6);text(p.id.toUpperCase(),p.x,y,23,s.dial===p.id?'#fff4d7':'#392b1d');region('dial'+p.id,p.x-63,y-32,126,64,{type:'dial',id:p.id});}
  label(aligned?'WHEEL ALIGNED':'SET THE WHEEL',720,632,260);
  for(const p of leverPoints){const y=390+(lifting&&s.lever===p.id?42:ceilingPull?.id===p.id?clamp(ceilingPull.dy,0,90):0);drop(()=>img('lever',p.x-65,y,130,160));circle(p.x,y+53,21,colors[p.id],'#e3c69a');paper(p.x-61,570,122,53,colors[p.id],wrong('lever',p.id)?'#ff9883':'#e2c89f',5);if(wrong('lever',p.id))text('×',p.x,y-19,45,'#ffab92');text(p.id.toUpperCase(),p.x,597,23);region('pull'+p.id,p.x-63,380,126,246,{type:'pull',id:p.id});}
  label(lifting?'LIFTED!':supported&&aligned?'PULL NOW':'WAIT FOR TEAM',1178,657,290);
  if(lifting){castBurst(720,211,50);castBurst(1178,338,48);}
  ribbon(lifting?'The ceiling is lifting!':'Support '+q.beam.toUpperCase()+'  ·  Set '+q.dial.toUpperCase()+'  ·  Pull '+q.lever.toUpperCase(),lifting?'천장이 올라가요!':'기둥 · 다이얼 · 레버의 영어 단서를 함께 읽어요.',140,7,1160,98);
 }
 function pad(col,row){return {x:230+col*218,y:260+row*172};}
 function drawGiant(){
  role(s.heroes[0],20,16,'Navigator','길 안내');
  // The whole route is visible at once, so classmates can plan before moving.
  const bannerX=300,bannerY=12;line([[315,18],[1410,18]],'#b89660',5);
  for(let i=0;i<s.route.length;i++){const x=bannerX+13+i*219,y=bannerY+15+(i%2)*5;
   line([[x+35,18],[x+35,y+8],[x+176,y+8],[x+176,18]],'#cfb37c',3);
   drop(()=>polygon([[x+5,y+8],[x+204,y+2],[x+207,y+112],[x+11,y+117],[x,y+13]],s.chosen.length>i?'#c1cb9d':'#e8d4a5','#ab8b63'),3,5);
   text(String(i+1),x+19,y+22,22,'#62482d','left');wrap(s.route[i].clue,x+13,y+46,183,21,'#422e21',23);
  }

  const giantX=1190,giantY=157;img('giant',giantX,giantY,245,245,Math.sin(s.elapsed*1.15)*.025,s.noise>=3?.92:1);text(s.noise>=3?'!':'Z z z',1315,170,36,s.noise>=3?'#ef8c6d':'#e5d7a1');if(s.phase==='walk'&&s.feedback&&s.elapsed-s.stepAt<.68){const good=s.feedback.good;circle(1315,213,28,good?'#597d48':'#ad5142','#e8d6aa');if(good)line([[1300,211],[1310,221],[1330,202]],'#e1edba',6);else{line([[1304,202],[1326,224]],'#ffe1bc',6);line([[1326,202],[1304,224]],'#ffe1bc',6);}}
  // Thin paper paths connect neighbouring stepping pads; selected route is a
  // piece of golden string laid out by the party.
  for(let col=0;col<s.total;col++)for(let row=0;row<3;row++){
   const pt=pad(col,row);
   if(col===0){if(Math.abs(row-s.startRow)<=1)line([[85,pad(0,s.startRow).y],[pt.x,pt.y]],'#9f9e6c80',7);}
   else for(let r=0;r<3;r++)if(Math.abs(r-row)<=1){const p=pad(col-1,r);line([[p.x,p.y],[pt.x,pt.y]],'#9b956866',5);}
  }
  const routePoints=[[85,pad(0,s.startRow).y],...s.chosen.map((r,i)=>{const p=pad(i,r);return[p.x,p.y];})];if(routePoints.length>1){drop(()=>line(routePoints,'#e9c678',12));line(routePoints,'#fbdf9b',4);}
  for(let col=0;col<s.total;col++)for(let row=0;row<3;row++){
   const p=pad(col,row),c=s.cells[col][row],selected=s.chosen[col]===row,walked=s.phase!=='plan'&&s.walkIndex>=col&&selected,ok=walked&&s.route[col].row===row;
   drop(()=>polygon([[p.x-75,p.y-13],[p.x-53,p.y-39],[p.x+55,p.y-40],[p.x+82,p.y-10],[p.x+62,p.y+40],[p.x-61,p.y+38]],walked?(ok?'#a9bd77':'#aa644e'):selected?'#c0a56a':'#667653',selected?'#ffe19c':'#354b36'));
   if(c.unsafe)img('twigs',p.x+23,p.y+8,62,55,0,.92);
   img(c.art,p.x-40,p.y-79,80,88);if(selected)circle(p.x-60,p.y+25,13,'#edc36d','#6f5634');
   region('pad'+col+row,p.x-90,p.y-82,180,126,{type:'plan',col,row});
  }
  let heroPt={x:79,y:pad(0,s.startRow).y};if(s.phase!=='plan'){
   const idx=Math.min(s.total-1,Math.max(0,s.walkIndex+1)),from=s.walkIndex<0?heroPt:pad(Math.min(s.walkIndex,s.total-1),s.chosen[Math.min(s.walkIndex,s.total-1)]),to=pad(idx,s.chosen[idx]),t=clamp((s.elapsed-s.stepAt)/.85,0,1);heroPt={x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t};}
  img('hero'+s.heroes[0].owner,heroPt.x-47,heroPt.y-105,94,108,s.phase==='walk'?Math.sin(s.elapsed*12)*.07:0);
  paper(22,689,150,48,'#594332','#cbb07b');text('Undo',97,714,23);region('undo',22,689,150,48,{type:'undo'});
  paper(1136,683,270,58,s.chosen.length===s.total&&s.phase==='plan'?'#547e4d':'#625545','#e7c789');text(s.phase==='walk'?'Tiptoeing…':'TIPTOE →',1271,713,27);region('go',1136,683,270,58,{type:'go'});
  text('Noise',195,711,22,'#f2ddb8','left');for(let i=0;i<5;i++)circle(290+i*30,711,10,i<s.noise?'#d86d4a':'#455247','#c6ab76');
 }
 function draw(){if(stopped||!ready||!ctx)return;ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.fillStyle=s.type==='library'||s.type==='ceiling'?'#3e3028':'#243d30';ctx.fillRect(0,0,W,H);cover('bg');ctx.fillStyle='#171b172a';ctx.fillRect(0,0,W,H);hit=[];
  ({vines:drawVines,library:drawLibrary,ceiling:drawCeiling,giant:drawGiant})[s.type]();
  if(s.type==='vines'||s.type==='giant')feedback();
  else if(s.type==='ceiling'&&s.feedback&&!s.feedback.good&&s.feedback.until>=s.elapsed){drop(()=>paper(397,695,646,51,'#743e38f5','#d9957f',7));fit(s.feedback.en,720,710,610,23,17,'#fff1d0');fit(s.feedback.ko,720,733,610,16,13,'#ffe2bd');}
  dirty=false;
 }
 function segmentDistance(a,b,p){const dx=b.x-a.x,dy=b.y-a.y,k=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-k*dx,p.y-a.y-k*dy);}
 function stageAction(a){const errors=s.errors,correct=s.correct,old=s.phase,ok=action(s,a);if(['library','ceiling','giant','vines'].includes(s.type)){if(s.errors>errors)playEffect('ambush');else if(s.correct>correct)playEffect(s.type==='ceiling'?'door':'key');else if(ok&&(a.type==='page'||a.type==='dial'))playEffect('note');}return ok;}
 function down(e){if(stopped||paused||!ready||s.done)return;e.preventDefault();const p=point(e),h=target(p);try{canvas.setPointerCapture(e.pointerId);}catch{}const info={id:e.pointerId,p,last:p,h,action:h?.action,moved:false};pointers.set(e.pointerId,info);
  if(s.type==='vines'&&!cutTrail){cutTrail={id:e.pointerId,points:[p]};info.kind='cut';}
  if(s.type==='library'&&h?.action.type==='book'&&!dragBook){dragBook={pointer:e.pointerId,id:h.action.id,x:p.x,y:p.y};info.kind='book';}
  if(s.type==='ceiling'&&h?.action.type==='hold'){if(stageAction(h.action)){info.kind='hold';holdPointer=e.pointerId;}}
  if(s.type==='ceiling'&&h?.action.type==='pull'&&!ceilingPull){ceilingPull={pointer:e.pointerId,id:h.action.id,dy:0};info.kind='pull';}
  dirty=true;
 }
 function move(e){const i=pointers.get(e.pointerId);if(!i||paused||stopped)return;const p=point(e);if(Math.hypot(p.x-i.p.x,p.y-i.p.y)>12)i.moved=true;i.last=p;if(i.kind==='cut'&&cutTrail?.id===e.pointerId){if(cutTrail.points.length<100)cutTrail.points.push(p);else cutTrail.points[99]=p;}
  if(i.kind==='book'&&dragBook?.pointer===e.pointerId){dragBook.x=p.x;dragBook.y=p.y;}
  if(i.kind==='pull'&&ceilingPull?.pointer===e.pointerId)ceilingPull.dy=p.y-i.p.y;dirty=true;
 }
 function up(e,cancel=false){const i=pointers.get(e.pointerId);if(!i)return;pointers.delete(e.pointerId);const p=point(e);if(i.kind==='hold'){if(holdPointer===e.pointerId){stageAction({type:'release',id:i.action.id});holdPointer=null;}}
  else if(i.kind==='cut'&&cutTrail?.id===e.pointerId){if(!cancel){const pts=cutTrail.points.concat(p),candidate=s.vines.filter(v=>!v.cut).map(v=>{const g=vineLayout(v.id);let d=Math.hypot(g.x-p.x,g.y-p.y);for(let j=1;j<pts.length;j++)d=Math.min(d,segmentDistance(pts[j-1],pts[j],g));return {v,d};}).sort((a,b)=>a.d-b.d)[0];if(candidate&&candidate.d<46)stageAction({type:'cut',id:candidate.v.id});}cutTrail=null;}
  else if(i.kind==='book'&&dragBook?.pointer===e.pointerId){if(!cancel){const dest=target(p);if(dest?.action.type==='dock')stageAction({type:'deliver',id:dragBook.id});else if(!i.moved)stageAction({type:'select',id:dragBook.id});}dragBook=null;}
  else if(i.kind==='pull'&&ceilingPull?.pointer===e.pointerId){if(!cancel&&p.y-i.p.y>30){if(stageAction({type:'pull',id:ceilingPull.id}))holdPointer=null;}else if(!cancel)notice(s,'Drag the lever down.','레버를 아래로 당겨요.');ceilingPull=null;}
  else if(!cancel&&!paused&&i.action){if(i.action.type==='dock'&&s.selected!=null)stageAction({type:'deliver',id:s.selected});else stageAction(i.action);}
  dirty=true;
 }
 const release=e=>up(e),cancel=e=>up(e,true);
 function clearPointers(){holdPointer=null;pointers.clear();dragBook=null;cutTrail=null;ceilingPull=null;if(s.type==='ceiling'){s.holding=null;s.latchUntil=0;}}
 function teacher(){if(stopped||paused)return;paused=true;clearPointers();pause.hidden=false;dirty=true;}
 function finish(finished=false,skip=false){if(stopped)return;const r=result(s,!finished);destroy();onFinish(r,skip);}
 function click(e){const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-sg-teacher'))teacher();else if(b.hasAttribute('data-sg-finish'))finish(false,false);else if(b.hasAttribute('data-sg-resume')){paused=false;pause.hidden=true;last=performance.now();dirty=true;}else if(b.hasAttribute('data-sg-skip'))finish(false,true);}
 function frame(now){if(stopped)return;raf=requestAnimationFrame(frame);if(paused||document.hidden){last=now;return;}const dt=clamp((now-last)/1000,0,.25);last=now;const phase=s.phase;if(!s.done)tick(s,dt);if(phase!==s.phase)dirty=true;
  const n=s.duration?Math.max(0,Math.ceil(s.duration-s.elapsed)):Math.floor(s.elapsed),t=s.duration?n+'s left · 초':n+'s · 초';if(t!==clockText){clockText=t;clock.textContent=t;}
  const p=s.type==='giant'&&s.phase==='plan'?s.chosen.length+' / '+s.total+' planned · 계획':s.correct+' / '+s.total+' · 완료';if(p!==progressText){progressText=p;progress.textContent=p;}
  // Static library scene only redraws when a piece or message changes; other
  // stages animate at capped 30fps, avoiding redundant large canvas draws.
  const animated=s.type!=='library'||s.phase==='delivery'||s.wrongBook&&s.elapsed-s.wrongBook.at<1.2;if(s.feedback&&s.feedback.until<s.elapsed){s.feedback=null;dirty=true;}
  if(s.done&&finishAt==null)finishAt=now;if(dirty||(animated&&now-lastDraw>=32)){draw();lastDraw=now;}
  if(s.done){if(finishAt==null)finishAt=now;if(now-finishAt>=((s.type==='library'||s.type==='ceiling')?1300:950))finish(true,false);}
 }
 function destroy(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);observer?.disconnect();root.removeEventListener('resize',resize);clearPointers();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',release);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('lostpointercapture',cancel);container.removeEventListener('click',click);}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);container.addEventListener('click',click);
 resize();return {destroy,teacher,finish,timed:!!s.duration,extend(seconds){if(s.duration)s.duration+=seconds;}};
}
return {has,create,action,tick,result,supportReady,start,TYPES};
});
