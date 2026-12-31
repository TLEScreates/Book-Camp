/* Forest puppet theatre. Shared physical interfaces, seven independent games.
   All lesson prompts are original, based on the book's plot/vocabulary. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.PaperForestGames=api;})(globalThis,root=>{
'use strict';
const W=1440,H=760,A='../../../assets/dragon-dungeon/',S=A+'explore/stage-games/',V='20261230-12';
const spec={
 trees:['Talking Trees','Touch a word leaf and feed it to the tree.','단어 잎을 나무에게 끌어 주세요.'],
 mushrooms:['Mushroom Melody','Watch the glowing words, then play them back in order.','빛나는 단어를 기억하고 순서대로 눌러요.'],
 creatures:['Lost Woodland Creatures','Reader: touch the letter and hold the gate open. Guide: drag the animal to the right home.','편지를 읽고 문을 잡아요. 친구는 동물을 알맞은 집으로 옮겨요.'],
 post:['Fairy Post Office','Touch the envelope. Read its clue, then drag the letter to its mailbox.','편지를 눌러 단서를 읽고 우체통에 넣어요.'],
 potion:['Magic Potion','Reader: send the bottle named in the recipe. Brewer: drag it over the pot and pour.','제조법을 읽고 물약을 보내요. 친구는 솥에 부어요.'],
 river:['River Crossing','Steer the ferry to the story marker named by the clue. Avoid the rocks.','단서에 맞는 표지로 배를 움직이고 바위를 피해요.'],
 pollen:['Poisonous Pollen','Fan keeper: sweep the fan left and right. Collector: brush pollen off the right flower.','부채를 좌우로 흔들어요. 친구는 알맞은 꽃의 꽃가루를 모아요.']
};
const TYPES=Object.keys(spec),has=id=>!!spec[id],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pick=(a,r)=>a[Math.floor(r()*a.length)],shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const BANK=[
 ['bag','Paper bag','What did Elizabeth wear after the fire?'],
 ['dress','Dress','What did Elizabeth wear before the fire?'],
 ['dragon','Dragon','Who took Prince Ronald away?'],
 ['fire','Fire','What could the dragon breathe?'],
 ['castle','Castle','Where did Elizabeth live before the fire?'],
 ['crown','Crown','What might a prince wear on his head?'],
 ['princess','Princess','Elizabeth is a clever ___.'],
 ['prince','Prince','Ronald is a ___.'],
 ['fly','Fly','The dragon has wings. It can ___.'],
 ['sleep','Sleep','The tired dragon fell asleep. It needed to ___.'],
 ['brave','Brave','Elizabeth faced the dragon. She was ___.'],
 ['clever','Clever','Elizabeth used her mind. She was ___.'],
 ['save','Save','Elizabeth went to help Ronald. She wanted to ___ him.'],
 ['marry','Marry','Elizabeth decided not to ___ Ronald.'],
 ['tired','Tired','The dragon used all its energy. It felt ___.'],
 ['burn','Burn','The dragon breathed fire to ___ the castle.']
];
const STORY=Object.fromEntries(BANK.map(([id,label,clue])=>[id,{id,label,clue}]));
const PICS=['bag','dress','dragon','fire','castle','crown'];
const COLORS=['red','blue','green','yellow','purple'];
const palette={red:'#d6534e',blue:'#428ac0',green:'#68a55a',yellow:'#f2cd45',purple:'#9b70bc'};
const names={elizabeth:'Elizabeth',ronald:'Ronald',dragon:'Dragon',castle:'Castle'};
const POST=[
 ['elizabeth','To the brave princess who saved Ronald.'],['ronald','To the prince who was taken by the dragon.'],['dragon','To the creature that could fly and breathe fire.'],['castle','To the royal home that burned.']
];
const RECIPES=[['A potion to cool the dragon’s fire.',['blue','yellow','green']],['A potion for the brave princess.',['red','green','purple']],['A potion for the tired dragon.',['purple','blue','yellow']],['A potion to help Elizabeth save Ronald.',['yellow','red','blue']]];
const colorsFor=(r)=>shuffle(COLORS,r);
function create(trial,r=Math.random){
 const id=trial.id,easy=trial.lanes.some(l=>l.easy),heroes=trial.lanes.map(l=>l.hero);let rounds=[];
 const choices=(answer,pool,count)=>shuffle([answer,...shuffle(pool.filter(x=>x!==answer),r).slice(0,count-1)],r);
 if(id==='trees')rounds=shuffle(BANK.slice(0,easy?10:BANK.length),r).slice(0,5).map(([key,label,clue])=>({answer:key,clue,options:choices(key,BANK.map(x=>x[0]),easy?3:4)}));
 if(id==='mushrooms'){const keys=shuffle(PICS,r).slice(0,5);rounds=Array.from({length:3},(_,i)=>({options:keys,sequence:Array.from({length:3+i},()=>pick(keys,r))}));}
 if(id==='creatures'){const homes=shuffle(['bag','castle','crown','fire'],r).slice(0,3);rounds=shuffle(homes.map((key,i)=>({answer:key,clue:STORY[key].clue,options:homes,animal:['rabbit','bird','frog'][i]})),r);}
 if(id==='post'){const boxes=shuffle(Object.keys(names),r);rounds=shuffle(POST,r).map(([key,clue])=>({answer:key,clue,options:boxes}));}
 if(id==='potion')rounds=shuffle(RECIPES,r).slice(0,2).map(([clue,seq])=>({clue,sequence:seq,options:colorsFor(r)}));
 if(id==='river')rounds=shuffle(PICS,r).slice(0,5).map(key=>({answer:key,clue:STORY[key].clue,options:choices(key,PICS,3)}));
 if(id==='pollen')rounds=shuffle(BANK.slice(0,10),r).slice(0,4).map(([key,label,clue])=>({answer:key,clue,options:choices(key,BANK.slice(0,10).map(x=>x[0]),4)}));
 const total=rounds.reduce((n,q)=>n+(q.sequence?.length||1),0),duration=id==='river'?(easy?100:85):id==='pollen'?(easy?100:85):null;
 return {trial,id,easy,heroes,rounds,total,duration,perfectTime:duration?duration*.95:id==='potion'?145:id==='creatures'?110:id==='mushrooms'?100:95,elapsed:0,round:0,part:0,correct:0,errors:0,phase:id==='mushrooms'?'ready':'play',done:false,fx:null,at:0,open:false,holding:false,holdSince:0,fanUntil:0,fanSweeps:0,ingredient:null,bridgeX:125,bridgeY:440,selected:null,previewAt:0};
}
const current=s=>s.rounds[Math.min(s.round,s.rounds.length-1)],expected=s=>current(s).sequence?.[s.part]||current(s).answer;
const liveFan=s=>s.fanSweeps>=2&&s.fanUntil>s.elapsed;
const gateOpen=s=>s.holding&&s.elapsed-s.holdSince>=.25;
function effect(s,good,id,en,ko,settle=false){s.fx={good,id,en,ko,at:s.elapsed};if(good)s.correct++;else s.errors++;if(settle){s.phase='settle';s.at=s.elapsed;}return good;}
function next(s){s.round++;s.part=0;s.open=false;s.holding=false;s.fanSweeps=0;s.fanUntil=0;s.ingredient=null;s.selected=null;s.fx=null;if(s.round>=s.rounds.length){s.done=true;s.phase='finished';}else{s.phase=s.id==='mushrooms'?'ready':'play';}}
function action(s,a){
 if(s.done)return false;const q=current(s),id=s.id,ans=expected(s);
 if(a.type==='release'){s.holding=false;return true;}
 if(s.phase==='settle'||s.phase==='step'||s.phase==='miss')return false;
 if(id==='mushrooms'){
  if(a.type==='begin'&&s.phase==='ready'){s.phase='preview';s.previewAt=s.elapsed;s.fx=null;return true;}
  if(s.phase!=='play'||a.type!=='choose'||!q.options.includes(a.id))return false;
  if(a.id!==ans){effect(s,false,a.id,'Listen and try again.','다시 듣고 해 봐요.');s.phase='miss';s.at=s.elapsed;return false;}
  effect(s,true,a.id,'Well played!','잘했어요!');s.part++;s.phase=s.part===q.sequence.length?'settle':'step';s.at=s.elapsed;return true;
 }
 if(s.phase!=='play')return false;
 if(['creatures','post','potion'].includes(id)&&a.type==='open'){s.open=true;return true;}
 if(id==='creatures'){
  if(a.type==='hold'&&s.open&&!s.holding){s.holding=true;s.holdSince=s.elapsed;return true;}
  if(a.type!=='deliver'||!s.open||!gateOpen(s)||!q.options.includes(a.id))return false;
  return a.id===ans?effect(s,true,a.id,'Home safely!','안전하게 도착했어요!',true):(effect(s,false,a.id,'Try the other home.','다른 집을 찾아요.'),false);
 }
 if(id==='post'){if(a.type!=='deliver'||!s.open||!q.options.includes(a.id))return false;return a.id===ans?effect(s,true,a.id,'Letter delivered!','편지가 도착했어요!',true):effect(s,false,a.id,'Read the letter again.','편지를 다시 읽어요.');}
 if(id==='potion'){
  if(!s.open)return false;
  if(a.type==='send'&&!s.ingredient&&q.options.includes(a.id)){
   if(a.id!==ans)return effect(s,false,a.id,'Read the next ingredient.','다음 재료를 읽어요.');
   s.ingredient=a.id;s.fx=null;return true;
  }
  if(a.type==='pour'&&s.ingredient===ans){effect(s,true,ans,'Potion mixed!','물약을 섞었어요!');s.part++;s.phase=s.part===q.sequence.length?'settle':'step';s.at=s.elapsed;return true;}return false;
 }
 if(id==='pollen'){
  if(a.type==='wave'){s.fanSweeps=Math.min(8,s.fanSweeps+1);s.fanUntil=s.elapsed+1.7;return true;}
  if(a.type!=='collect'||!liveFan(s)||!q.options.includes(a.id))return false;
  return a.id===ans?effect(s,true,a.id,'Pollen cleared!','꽃가루를 없앴어요!',true):effect(s,false,a.id,'Not that flower!','다른 꽃을 찾아요!');
 }
 if(id==='river'){
  if(a.type==='rock'){s.phase='miss';s.at=s.elapsed;return effect(s,false,'rock','Watch out for the rocks!','바위를 조심해요!');}
  if(a.type!=='dock'||!q.options.includes(a.id))return false;
  if(a.id!==ans){s.phase='miss';s.at=s.elapsed;return effect(s,false,a.id,'Wrong landing!','다른 표지로 가요.');}
  s.bridgeX=115;s.bridgeY=440;return effect(s,true,a.id,'Safe landing!','안전하게 건넜어요!',true);
 }
 if(id==='trees'&&a.type==='feed'&&q.options.includes(a.id))return a.id===ans?effect(s,true,a.id,'The tree is happy!','나무가 기뻐해요!',true):effect(s,false,a.id,'That leaf does not fit.','다른 잎을 찾아요.');
 return false;
}
function tick(s,dt){if(s.done)return;s.elapsed+=Math.max(0,dt);
 if(s.id==='mushrooms'&&s.phase==='preview'&&s.elapsed-s.previewAt>=.75+current(s).sequence.length*1.2+.55){s.phase='play';s.fx=null;}
 if(s.phase==='settle'&&s.elapsed-s.at>=1.55)next(s);
 else if(s.phase==='step'&&s.elapsed-s.at>=.72){s.phase='play';s.ingredient=null;s.fx=null;}
 else if(s.phase==='miss'&&s.elapsed-s.at>=1.3){s.phase='play';s.fx=null;}
 if(!s.done&&s.duration&&s.elapsed>=s.duration&&s.phase!=='settle'){s.done=true;s.phase='finished';}
}
function result(s,forced=false){const D=root.ExploreActivities||(typeof require==='function'?require('./exploration-activities-data.js'):null),stars=D.rate(s.correct,s.total,s.errors,s.elapsed,s.perfectTime,s.done&&s.correct===s.total&&!forced);return {stars,damage:(5-stars)*5,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,lanes:s.heroes.map(h=>({owner:h.owner,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,stars}))};}
const cache=new Map(),load=url=>{if(cache.has(url))return cache.get(url);const p=new Promise(resolve=>{const im=new Image();let done=false;const end=v=>{if(done)return;done=true;clearTimeout(t);resolve(v);},t=setTimeout(()=>end(null),5000);im.onload=()=>end(im);im.onerror=()=>end(null);im.src=url;});cache.set(url,p);return p;};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function start(container,trial,onFinish,sound=()=>{}){
 const s=create(trial),id=s.id,m=spec[id],images={},ptr=new Map();let hit=[],drag=null,fanPointer=null,fanX=0,fanDir=0,fanTravel=0,fanLastWave=0,selected=null,ready=false,paused=false,ended=false,raf=0,last=0,drawAt=0,dirty=true,finishAt=null,lastSound='',oldStatus='',oldClock='',boat={x:115,y:440},riverHit=false,riverStart=null,notes=null;
 container.innerHTML='<div class="stage-game quest-game theme-forest"><header class="sg-header"><div><h2>'+esc(trial.def.name)+' <small>'+esc(trial.def.ko)+'</small></h2></div><div class="sg-status"><span data-progress></span><span data-clock></span></div></header><div class="sg-theatre"><canvas class="sg-canvas" aria-label="'+esc(m[1])+'"></canvas><div class="sg-loading">Preparing the forest…<small>숲 준비 중…</small></div></div><footer class="sg-footer"><div>'+m[1]+'<small>'+m[2]+'</small></div><button data-teacher>Teacher <small>선생님</small></button><button data-finish>Finish <small>종료</small></button></footer><div class="sg-pause" hidden><section><h2>Paused <small>일시 정지</small></h2><button data-resume>Resume <small>계속</small></button><button data-skip>Skip — no HP lost <small>건너뛰기 · 피해 없음</small></button></section></div></div>';
 const el=container.querySelector('.sg-theatre'),canvas=container.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),loading=container.querySelector('.sg-loading'),progress=container.querySelector('[data-progress]'),clock=container.querySelector('[data-clock]'),pause=container.querySelector('.sg-pause');
 const keys={trees:['tree','leaf'],mushrooms:COLORS.map(x=>'mushroom-'+x),creatures:['gate','gate-bar','envelope','burrow','nest','pond','rabbit','bird','frog'],post:['envelope',...COLORS.map(x=>'mailbox-'+x)],potion:['envelope','cauldron',...COLORS.map(x=>'bottle-'+x)],river:['boat'],pollen:['fan',...COLORS.map(x=>'flower-'+x)]}[id];
 const src=Object.fromEntries([...keys,...PICS,'clue'].map(k=>[k,S+'forest-'+k+'.webp?v='+V]));src.bg=S+'forest-'+(['river','post','potion','mushrooms'].includes(id)?id:'clearing')+'-background.webp?v='+V;src.star=S+'castle-star.webp';src.rock=S+'forest-rock.webp?v='+V;s.heroes.forEach(h=>src['hero'+h.owner]=A+'paper/'+h.id+'.webp');
 Promise.all([...Object.entries(src).map(async([k,v])=>images[k]=await load(v)),...(document.fonts?.load?[document.fonts.load('32px "Bree Serif"').catch(()=>{}),document.fonts.load('20px "Quest Korean"').catch(()=>{})]:[])]).then(()=>{if(ended)return;ready=true;loading.hidden=true;resize();last=performance.now();raf=requestAnimationFrame(frame);});
 function resize(){if(ended)return;const b=el.getBoundingClientRect(),scale=Math.min(b.width/W,b.height/H),w=Math.max(1,Math.min(1800,Math.round(scale*W*Math.min(1.25,root.devicePixelRatio||1))));canvas.style.width=W*scale+'px';canvas.style.height=H*scale+'px';if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*H/W);}dirty=true;if(ready)render();}
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(el);root.addEventListener('resize',resize);
 const font='"Bree Serif","Quest Korean",sans-serif';
 function txt(t,x,y,size=32,c='#fff1c9',max=1200){ctx.font=size+'px '+font;while(size>16&&ctx.measureText(String(t)).width>max){ctx.font=(--size)+'px '+font;}ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(String(t),x,y,max);}
 function line(p,c,w=6){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
 function circ(x,y,r,c,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}}
 function rect(x,y,w,h,c,stroke,r=8){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.stroke();}}
 function poly(points,c,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}}
 function img(k,x,y,w,h,angle=0,alpha=1){const a=images[k];if(!a)return false;const r=Math.min(w/a.width,h/a.height);ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);ctx.globalAlpha=alpha;ctx.drawImage(a,-a.width*r/2,-a.height*r/2,a.width*r,a.height*r);ctx.restore();return true;}
 function shadow(fn){ctx.save();ctx.shadowColor='#130f18aa';ctx.shadowBlur=6;ctx.shadowOffsetY=6;fn();ctx.restore();}
 function tag(t,x,y,w=180,c='#2e4938'){shadow(()=>poly([[x-w/2,y-22],[x+w/2-5,y-22],[x+w/2,y+19],[x-w/2+7,y+22]],c,'#c6b483'));txt(t,x,y,27,'#fff1cc',w-18);}
 function sign(en,ko,x=190,y=10,w=1060,h=112){const a=images.clue;if(a){const e=Math.round(a.width*.17),dw=Math.min(112,Math.round(e/a.height*h));ctx.drawImage(a,0,0,e,a.height,x,y,dw,h);ctx.drawImage(a,e,0,a.width-e*2,a.height,x+dw,y,w-dw*2,h);ctx.drawImage(a,a.width-e,0,e,a.height,x+w-dw,y,dw,h);}else shadow(()=>rect(x,y,w,h,'#e6d4ab','#947e55'));txt(en,x+w/2,y+40,39,'#403223',w-85);txt(ko,x+w/2,y+79,21,'#5c4734',w-80);}
 function region(x,y,w,h,data){hit.push({x,y,w,h,...data});}
 function mark(x,y,good,r=30){circ(x,y,r+6,good?'#567b48e8':'#a3453fe8','#e9d5a2');if(good)line([[x-r*.6,y],[x-r*.15,y+r*.45],[x+r*.6,y-r*.5]],'#e8f3c2',8);else{line([[x-r*.5,y-r*.5],[x+r*.5,y+r*.5]],'#ffe1c6',8);line([[x-r*.5,y+r*.5],[x+r*.5,y-r*.5]],'#ffe1c6',8);}}
 function burst(x,y){const age=s.fx?s.elapsed-s.fx.at:0;for(let i=0;i<8;i++){const a=i*Math.PI/4,r=45+Math.min(1,age)*55;line([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+13),y+Math.sin(a)*(r+13)]],'#ffdf92',5);}img('star',x-29,y-29,58,58);}
 function role(i,x,y,word,ko){const h=s.heroes[i];if(!h)return;img('hero'+h.owner,x-85,y-42,80,84);txt('P'+h.owner+' · '+word,x+110,y-12,28,'#ffefcb',280);txt(ko,x+110,y+21,18,'#f1d9ac',250);}
 function pic(key,x,y,w,h){if(PICS.includes(key))img(key,x,y,w,h);else{img('leaf',x,y,w,h);txt(STORY[key]?.label||key,x+w/2,y+h/2,28,'#2c3826',w-15);}}
 function dots(){for(let i=0;i<s.total;i++){if(s.total>15)break;const gap=31;circ(720+(i-(s.total-1)/2)*gap,729,10,i<s.correct?'#c6db88':'#384c39','#d2c69a');}}
 function flash(key,x,y){if(s.fx?.id===key&&s.elapsed-s.fx.at<1.2){if(s.fx.good)burst(x,y);else mark(x,y,false,25);}}
 function message(en,ko,x=720,y=654){const good=s.fx?.good;shadow(()=>rect(x-300,y-28,600,70,good?'#3a6539ed':'#713e37ed','#d5b77d',10));txt(en,x,y-4,32,'#fff5d9',556);txt(ko,x,y+26,18,'#ffeac0',556);}
 function envelope(x,y,w=225){img('envelope',x,y,w,w*.66);if(!s.open){region(x,y,w,w*.66,{kind:'press',a:{type:'open'}});tag('Touch envelope',x+w/2,y+w*.66+25,230);}}
 function leaf(key,x,y,w=230,h=130){shadow(()=>img('leaf',x,y,w,h));txt(STORY[key]?.label||key,x+w/2,y+h*.48,37,'#2b3023',w-30);if(selected===key){ctx.strokeStyle='#ffdfa0';ctx.lineWidth=4;ctx.strokeRect(x+4,y+4,w-8,h-8);}flash(key,x+w*.85,y+h*.18);}
 function interactiveDrag(key,x,y,w,h,art,action){region(x,y,w,h,{kind:'drag',key,art,action});}
 function target(x,y,w,h,key,action){region(x,y,w,h,{kind:'target',key,action});}
 function drawTrees(q){sign(q.clue,'책 속 단어를 나무에게 주세요.');
  const good=s.phase==='settle',angle=s.fx&&!s.fx.good&&s.elapsed-s.fx.at<.45?Math.sin((s.elapsed-s.fx.at)*40)*.025:good?Math.sin((s.elapsed-s.at)*9)*.025:0;
  img('tree',505,131,430,425,angle);if(good){burst(720,270);pic(q.answer,640,370,160,150);}
  else{target(505,135,430,420,'tree','feed');txt('Feed my answer!',720,550,35,'#f9e6b8');}
  q.options.forEach((k,i)=>{const w=250,x=(W-q.options.length*w)/2+i*w+6,y=576;if(drag?.key!==k){leaf(k,x,y,w-12,132);if(s.phase==='play')interactiveDrag(k,x,y,w-12,132,'leaf','feed');}});
  if(good)txt('A happy tree!',720,560,35,'#e1f3ac');if(s.fx&&!s.fx.good&&s.elapsed-s.fx.at<1.1)txt(s.fx.en,720,557,28,'#ffc8b1');
 }
 function mushroomCenters(){return Array.from({length:5},(_,i)=>[160+i*280,430+(i%2?32:-24)]);}
 function drawMushrooms(q){const preview=s.phase==='preview',i=preview?Math.floor((s.elapsed-s.previewAt-.75)/1.2):-1,k=preview&&i>=0&&i<q.sequence.length?q.sequence[i]:null,lit=preview&&(s.elapsed-s.previewAt-.75)%1.2<.78;sign(s.phase==='ready'?'Ready to remember?':preview?'Watch the mushrooms.':s.phase==='settle'?'Lovely melody!':'Play the words in order.',s.phase==='ready'?'준비를 누르면 시작해요.':preview?'빛나는 버섯을 기억해요.':'기억한 순서대로 눌러요.');
  const pts=mushroomCenters();for(let j=0;j<5;j++){const [x,y]=pts[j],word=q.options[j],active=word===k&&lit||s.fx?.id===word&&s.elapsed-s.fx.at<.65,yy=y-(active?20:0);if(active){circ(x,yy-70,86,s.fx&&!s.fx.good?'#e58b5733':'#f7e99940');for(let a=0;a<5;a++)circ(x+Math.cos(a*1.26)*98,yy-70+Math.sin(a*1.26)*82,5,'#f8de8c');}
   img('mushroom-'+COLORS[j],x-116,yy-195,232,260,active?-.035:0);tag(STORY[word].label,x,yy+72,220);if(s.phase==='play')region(x-125,y-195,250,300,{kind:'press',a:{type:'choose',id:word}});if(!preview)flash(word,x+79,yy-140);
  }
  const total=q.sequence.length;for(let j=0;j<total;j++)circ(720+(j-(total-1)/2)*52,619,15,j<s.part?'#c5dc8c':preview&&j===i?'#f7d180':'#35553f','#e2cc92');
  if(s.phase==='ready'){shadow(()=>rect(536,654,368,58,'#52784a','#d3bd85'));txt('Ready · 준비',720,684,30);region(536,650,368,64,{kind:'press',a:{type:'begin'}});}
  else if(s.fx&&s.elapsed-s.fx.at<1.05)txt(s.fx.en,720,681,32,s.fx.good?'#e2edb9':'#ffc7ad');
  if(preview&&k&&lit){const cue=s.round+':'+i;if(cue!==lastSound){lastSound=cue;try{const o=JSON.parse(localStorage.getItem('bookcamp-dungeon-papercraft-5-sound')||'{}');if(o.on){notes=notes||new (root.AudioContext||root.webkitAudioContext)();const osc=notes.createOscillator(),g=notes.createGain(),t=notes.currentTime;osc.frequency.value=[330,392,440,523,587][q.options.indexOf(k)];g.gain.setValueAtTime((o.effects??70)/100*.11,t);g.gain.exponentialRampToValueAtTime(.001,t+.44);osc.connect(g);g.connect(notes.destination);osc.start(t);osc.stop(t+.45);}}catch{}}}
 }
 function drawCreatures(q){sign(s.phase==='settle'?'Home safely!':s.open?q.clue:'Open the woodland letter.',s.phase==='settle'?'안전하게 도착했어요!':'편지를 읽고 친구와 함께 동물을 옮겨요.');role(0,120,168,'Gate keeper','문 지키기');role(1,810,168,'Guide','안내자');
  envelope(90,245,240);img('gate',290,228,310,365);const open=gateOpen(s)||s.phase==='settle';img('gate-bar',open?328:358,open?368:440,174,29,open?-.9:0);if(open){tag('GATE OPEN',440,610,225,'#527b43');}else{tag('HOLD GATE',440,610,225);}if(s.open&&s.phase==='play')region(290,270,310,375,{kind:'hold'});
  const sx=660,sy=480;if(drag?.key!==q.animal&&s.phase!=='settle'){img(q.animal,sx-90,sy-130,180,180);if(s.phase==='play'&&s.open)interactiveDrag(q.animal,sx-95,sy-138,195,200,q.animal,'deliver');}
  const homeArt=['burrow','nest','pond'];q.options.forEach((key,i)=>{const x=850+i*190,y=365+(i%2)*95;img(homeArt[i],x-90,y+35,180,150);pic(key,x-61,y-68,122,114);tag(STORY[key].label,x,y+182,175);target(x-88,y-62,178,260,key,'deliver');if(s.phase==='settle'&&key===q.answer){img(q.animal,x-65,y+20,130,140);burst(x,y-35);}else flash(key,x,y-38);});
  if(s.phase!=='settle'&&s.fx&&s.elapsed-s.fx.at<1.1)message(s.fx.en,s.fx.ko,480,695);
 }
 function drawPost(q){sign(s.phase==='settle'?'Letter delivered!':s.open?q.clue:'Touch the next letter.',s.phase==='settle'?'편지가 도착했어요!':'편지를 읽고 맞는 우체통에 배달해요.');const pts=[240,560,880,1200];q.options.forEach((k,i)=>{const x=pts[i],y=199;img('mailbox-'+COLORS[i],x-136,y,272,310);tag(names[k],x,y+286,250);target(x-140,y,280,315,k,'deliver');if(s.phase==='settle'&&k===q.answer){const a=clamp((s.elapsed-s.at)/.7,0,1);img('envelope',x-65*(1-a*.45),y+111+a*46,130*(1-a*.45),90*(1-a*.45),0,1-a*.8);burst(x,y+92);}else flash(k,x,y+25);});
  if(!s.open)envelope(604,552,232);else if(s.phase==='play'&&drag?.key!=='letter'){img('envelope',590,560,260,158);interactiveDrag('letter',585,555,270,160,'envelope','deliver');}
  if(s.phase!=='settle'&&s.fx&&s.elapsed-s.fx.at<1.1){txt(s.fx.en,720,565,28,'#ffd0b0');}
 }
 function drawPotion(q){sign(s.phase==='settle'?'Potion complete!':s.open?q.clue:'Touch the recipe envelope.',s.phase==='settle'?'물약 완성!':'제조법을 보고 물약을 함께 만들어요.');role(0,110,164,'Reader','제조법 읽기');role(1,900,164,'Brewer','물약 섞기');
  if(!s.open)envelope(250,310,280);else{const sequence=q.sequence.map((k,i)=>((i<s.part?'Done: ':i===s.part?'Next: ':'')+k.toUpperCase())).join('  ·  ');sign(sequence,'다음 색을 읽고 물약을 보내요.',45,215,715,105);
   q.options.forEach((k,i)=>{const x=95+i*130,y=350;if(s.ingredient===k)return;img('bottle-'+k,x,y,118,200);tag(k,x+59,566,120);if(!s.ingredient&&s.phase==='play')region(x-5,y,128,232,{kind:'press',a:{type:'send',id:k}});flash(k,x+87,y+30);});
  }
  img('cauldron',955,310,390,390);const blended=q.sequence[Math.max(0,s.part-1)];if(s.part){ctx.save();ctx.globalAlpha=.86;ctx.beginPath();ctx.ellipse(1152,406,114,34,0,0,Math.PI*2);ctx.fillStyle=palette[blended];ctx.fill();ctx.restore();}
  if(s.ingredient&&s.phase==='play'){const x=790,y=390;if(drag?.key!==s.ingredient){img('bottle-'+s.ingredient,x-62,y-95,124,190);interactiveDrag(s.ingredient,x-70,y-100,140,205,'bottle-'+s.ingredient,'pour');}target(940,285,420,270,'pot','pour');tag('Pour here',1150,293,190);}
  if(s.phase==='step'||s.phase==='settle'){const age=Math.min(1,(s.elapsed-s.at)/.65);img('bottle-'+blended,1010,205,140,180,-.9);line([[1090,350],[1115,377],[1140,408]],palette[blended],15);for(let i=0;i<5;i++)circ(1152+Math.sin(i*2)*65,400-age*95-i*12,9+i*2,palette[blended]);burst(1155,370);}
  if(s.fx&&!s.fx.good&&s.elapsed-s.fx.at<1.1)txt(s.fx.en,390,633,31,'#ffc5a4',680);
 }
 function rocks(){return [[414,283+(s.round%2)*170,46],[610,505-(s.round%2)*220,46],[820,365+((s.round%3)-1)*80,45]];}
 function landings(q){return q.options.map((k,i)=>({k,x:1225,y:245+i*170}));}
 function drawRiver(q){sign(s.phase==='settle'?'Safe landing!':s.phase==='miss'?s.fx.en:q.clue,s.phase==='settle'?'안전하게 건넜어요!':s.phase==='miss'?s.fx.ko:'단서에 맞는 곳으로 배를 움직여요.');for(const [x,y,r] of rocks())img('rock',x-r,y-r,2*r,2*r);
  for(const {k,x,y} of landings(q)){circ(x,y,65,'#203e3e99','#e2c88b');pic(k,x-47,y-47,94,94);tag(STORY[k].label,x,y+76,200);if(s.phase==='settle'&&k===q.answer)burst(x,y);}
  const p=s.phase==='settle'?landings(q).find(o=>o.k===q.answer):boat;img('boat',p.x-95,p.y-67,190,134,Math.sin(s.elapsed*3)*.035);img('hero'+s.heroes[0].owner,p.x-48,p.y-103,96,122);if(s.phase==='play')region(boat.x-100,boat.y-90,200,180,{kind:'boat'});if(s.phase==='miss')mark(p.x,p.y-72,false);
  txt('Drag the ferry',200,668,28,'#fff0cb');
 }
 function drawPollen(q){sign(s.phase==='settle'?'Pollen cleared!':q.clue,s.phase==='settle'?'꽃가루를 없앴어요!':'부채를 흔들며 맞는 꽃가루를 모아요.');role(0,120,167,'Fan keeper','부채 담당');role(1,815,167,'Collector','꽃가루 담당');
  const active=liveFan(s),fx=fanPointer!==null?clamp(fanX-300,-120,120):0;img('fan',125+fx,245,360,370,fx*.0026+Math.sin(s.elapsed*8)*(active?.09:0));line([[105,630],[475,630]],'#d8c091',8);poly([[105,630],[139,613],[139,647]],'#d8c091');poly([[475,630],[441,613],[441,647]],'#d8c091');tag(active?'BREEZE!':'SWEEP LEFT & RIGHT',300,678,320,active?'#507e48':'#46563d');if(s.phase==='play')region(40,225,515,425,{kind:'fan'});
  for(let i=0;i<q.options.length;i++){const key=q.options[i],x=680+(i%2)*350,y=260+Math.floor(i/2)*235,clean=s.phase==='settle'&&key===q.answer;img('flower-'+COLORS[i],x-78,y-15,156,190);tag(STORY[key].label,x,y+169,275);
   if(!clean)for(let j=0;j<11;j++){const a=j*2.4,rad=24+(j%3)*21,shift=active?Math.sin(s.elapsed*7+j)*17:Math.sin(s.elapsed*2+j)*6;circ(x+Math.cos(a)*rad+shift,y+50+Math.sin(a)*rad,5+j%3,'#f2d767','#bd8e3d');}
   if(!active&&!clean){ctx.save();ctx.globalAlpha=.15;circ(x,y+50,88,'#e3d471');ctx.restore();}if(clean)burst(x,y+40);else flash(key,x+70,y+16);if(s.phase==='play')region(x-125,y-15,250,180,{kind:'pollen',key});}
  if(s.phase!=='settle'&&s.fx&&s.elapsed-s.fx.at<1.25)txt(s.fx.en,1020,702,27,'#ffd1b8',630);
 }
 function render(){if(!ready||ended)return;ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.fillStyle='#284636';ctx.fillRect(0,0,W,H);const a=images.bg;if(a){const r=Math.max(W/a.width,H/a.height);ctx.drawImage(a,(W-a.width*r)/2,(H-a.height*r)/2,a.width*r,a.height*r);}hit=[];const q=current(s);
  ({trees:drawTrees,mushrooms:drawMushrooms,creatures:drawCreatures,post:drawPost,potion:drawPotion,river:drawRiver,pollen:drawPollen})[id](q);
  if(drag){if(drag.art==='leaf')leaf(drag.key,drag.x-115,drag.y-55,230,110);else img(drag.art,drag.x-83,drag.y-83,166,166,drag.action==='pour'?-.22:0);}
  if(s.done){ctx.fillStyle='#183528aa';ctx.fillRect(0,0,W,H);sign(s.correct===s.total?'Forest challenge complete!':'Challenge ended.','도전 종료',210,285,1020,145);burst(720,495);}
  dots();dirty=false;
 }
 const point=e=>{const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};};
 const at=p=>[...hit].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);
 function act(a){const old=s.errors,score=s.correct,ok=action(s,a);if(s.errors>old)sound('ambush');else if(s.correct>score)sound('key');else if(ok&&['open','send'].includes(a.type))sound('note');dirty=true;return ok;}
 function drop(h,k){if(h.action==='feed')act({type:'feed',id:k});else if(h.action==='deliver'){if(id==='creatures'&&!gateOpen(s)){s.fx={good:false,id:'wait',en:'Hold the gate open first!',ko:'먼저 문을 잡아 주세요!',at:s.elapsed};dirty=true;}else act({type:'deliver',id:h.key});}else if(h.action==='pour')act({type:'pour'});}
 function down(e){if(!ready||paused||ended||s.done)return;e.preventDefault();const p=point(e),h=at(p);if(!h)return;try{canvas.setPointerCapture(e.pointerId);}catch{}const info={h,p,last:p,round:s.round,moved:false};ptr.set(e.pointerId,info);
  if(h.kind==='hold'&&act({type:'hold'}))info.gate=true;
  if(h.kind==='drag'&&!drag){drag={pointer:e.pointerId,key:h.key,art:h.art,action:h.action,x:p.x,y:p.y};info.drag=true;}
  if(h.kind==='fan'&&fanPointer===null){fanPointer=e.pointerId;fanX=p.x;fanDir=0;fanTravel=0;fanLastWave=0;info.fan=true;}
  if(h.kind==='pollen')info.pollen=true;
  if(h.kind==='boat'&&!riverStart){riverStart={pointer:e.pointerId,x:boat.x,y:boat.y};info.boat=true;riverHit=false;}
  dirty=true;
 }
 function segment(a,b,x,y){const dx=b.x-a.x,dy=b.y-a.y,k=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-dx*k,y-a.y-dy*k);}
 function move(e){const i=ptr.get(e.pointerId);if(!i||ended||paused)return;const p=point(e);if(Math.hypot(p.x-i.p.x,p.y-i.p.y)>12)i.moved=true;
  if(i.drag&&drag?.pointer===e.pointerId){drag.x=p.x;drag.y=p.y;}
  if(i.fan&&fanPointer===e.pointerId&&s.phase==='play'){const dx=p.x-i.last.x,dir=Math.sign(dx);if(dir&&Math.abs(dx)>2){if(fanDir&&dir!==fanDir)fanTravel=0;fanDir=dir;fanTravel+=Math.abs(dx);if(fanTravel>=100&&dir!==fanLastWave){act({type:'wave'});fanLastWave=dir;fanTravel=0;}}fanX=p.x;}
  if(i.pollen&&s.phase==='play'&&liveFan(s)&&Math.hypot(p.x-i.p.x,p.y-i.p.y)>25&&!i.collected){i.collected=true;act({type:'collect',id:i.h.key});}
  if(i.boat&&riverStart?.pointer===e.pointerId&&s.phase==='play'){const q=current(s),next={x:clamp(p.x,90,1320),y:clamp(p.y,194,652)};if(rocks().some(([x,y,r])=>segment(boat,next,x,y)<r+24)){riverHit=true;act({type:'rock'});}else{boat=next;const landing=landings(q).find(l=>segment(i.last,next,l.x,l.y)<55&&next.x>1070);if(landing){act({type:'dock',id:landing.k});riverHit=true;}}}
  i.last=p;dirty=true;
 }
 function up(e,cancel=false){const i=ptr.get(e.pointerId);if(!i)return;ptr.delete(e.pointerId);const p=point(e);
  if(i.gate)act({type:'release'});if(i.fan&&fanPointer===e.pointerId){fanPointer=null;}if(i.boat&&riverStart?.pointer===e.pointerId){riverStart=null;if(cancel||riverHit||s.phase!=='play')boat={x:115,y:440};}
  if(i.drag&&drag?.pointer===e.pointerId){const d=drag;drag=null;if(!cancel&&i.round===s.round&&s.phase==='play'){const h=at(p);if(h?.kind==='target'){drop(h,d.key);selected=null;}else if(!i.moved)selected=d.key;}}
  else if(!cancel&&i.round===s.round&&!i.gate&&!i.fan&&!i.boat){
   if(i.h.kind==='press'&&!i.moved)act(i.h.a);else if(i.h.kind==='target'&&selected){drop(i.h,selected);selected=null;}
   else if(i.pollen&&!i.collected&&liveFan(s))act({type:'collect',id:i.h.key});
  }dirty=true;
 }
 function frame(now){if(ended)return;raf=requestAnimationFrame(frame);if(paused||document.hidden){last=now;return;}const dt=clamp((now-last)/1000,0,.25);last=now;const phase=s.phase,r=s.round,oldFx=s.fx;tick(s,dt);if(oldFx&&s.elapsed-oldFx.at>=1.6&&s.phase==='play'){s.fx=null;dirty=true;}if(s.round!==r||s.phase!==phase){dirty=true;selected=null;drag=null;if(id==='river'){boat={x:115,y:440};riverStart=null;}if(s.round!==r){ptr.clear();fanPointer=null;}}
  const t=s.duration?Math.max(0,Math.ceil(s.duration-s.elapsed))+'s left · 초':Math.floor(s.elapsed)+'s · 초';if(t!==oldClock){clock.textContent=t;oldClock=t;}const st=s.correct+' / '+s.total;if(st!==oldStatus){progress.textContent=st;oldStatus=st;}
  const animated=!s.done&&(id==='pollen'||id==='river'||id==='mushrooms'&&s.phase==='preview'||s.phase==='settle'||s.phase==='step'||s.phase==='miss'||s.fx&&s.elapsed-s.fx.at<1.6||s.holding||drag);
  if(dirty||animated&&now-drawAt>=32){render();drawAt=now;}if(s.done){if(finishAt==null)finishAt=now;if(now-finishAt>=1300)finish(true);}
 }
 function clear(){ptr.clear();drag=null;fanPointer=null;riverStart=null;s.holding=false;s.fanUntil=0;s.fanSweeps=0;selected=null;}
 function teacher(){if(paused||ended)return;paused=true;clear();pause.hidden=false;}
 function destroy(){if(ended)return;ended=true;cancelAnimationFrame(raf);ro?.disconnect();root.removeEventListener('resize',resize);clear();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',release);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('lostpointercapture',cancel);container.removeEventListener('click',click);try{notes?.close()}catch{}}
 function finish(full=false,skip=false){if(ended)return;const r=result(s,!full);destroy();onFinish(r,skip);}
 function click(e){const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-teacher'))teacher();if(b.hasAttribute('data-finish'))finish(false);if(b.hasAttribute('data-resume')){paused=false;pause.hidden=true;last=performance.now();dirty=true;}if(b.hasAttribute('data-skip'))finish(false,true);}
 const release=e=>up(e),cancel=e=>up(e,true);canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);container.addEventListener('click',click);resize();return {teacher,destroy,finish,timed:!!s.duration,extend(seconds){if(s.duration)s.duration+=seconds;}};
}
return {has,TYPES,spec,create,current,expected,action,tick,result,gateOpen,liveFan,start};
});
