/* Crystal Caverns: physical paper-theatre challenges. Model is independent of canvas. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.PaperCavernGames=api;})(globalThis,root=>{
'use strict';
const W=1440,H=760,A='../../../assets/dragon-dungeon/',S=A+'explore/stage-games/',V='20261231-13';
const spec={
 constellation:['Trace a continuous line through the named crystals. Do not cross your line or touch other crystals.','수정을 순서대로 이어 그려요. 선이 교차하거나 다른 수정에 닿으면 안 돼요.'],
 inscription:['Rub the stone to uncover a carving. Your partner slides the matching word into the tablet.','돌을 문질러 그림을 찾고, 친구는 맞는 단어를 비문에 넣어요.'],
 echo:['Watch the crystal echoes. Wait, then repeat the flashes in order.','수정의 빛을 기억한 후 순서대로 눌러요.'],
 workshop:['Catch the requested materials. Your partner shapes them with the correct gesture.','필요한 재료를 잡아요. 친구는 알맞은 동작으로 가공해요.'],
 guardians:['Balance the shield, trace the rune continuously, and turn the towers to match the instructions.','방패의 힘을 맞추고 룬을 계속 따라 그리며 탑의 방향을 맞춰요.'],
 oracle:['One student at a time. Read the vision and offer a word crystal. Keep your answer secret.','한 명씩 글을 읽고 알맞은 단어 수정을 바쳐요. 답은 비밀이에요.'],
 cavein:['Complete the word. Smash the falling rock with the missing letter.','빠진 글자를 찾아 떨어지는 바위를 깨요.'],
 lake:['Read the direction and number of spaces. Drag the boat to the next buoy.','방향과 칸 수를 읽고 배를 다음 부표로 끌어요.'],
 overload:['Match the crystal colour and hidden shape while your partner turns the wheel in the correct direction.','수정의 색과 모양을 찾고 친구는 바퀴를 올바른 방향으로 돌려요.'],
 stones:['Choose the correctly spelled stone. Watch your puppet jump to safety.','철자가 맞는 돌을 골라 인형이 건너가게 해요.'],
 gas:['Keep both pumps in the green band while your partner turns the valve to the right colour.','두 펌프를 초록 범위에 두고 친구는 밸브를 맞는 색으로 돌려요.'],
 curse:['Knock away all shadow pieces. Your partner restores the crystal to the named colour.','어둠 조각을 모두 부수고 친구는 수정의 알맞은 색을 찾아요.']
};
const TYPES=Object.keys(spec),has=id=>!!spec[id],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pick=(a,r)=>a[Math.floor(r()*a.length)],shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const COLORS=['red','blue','green','yellow','purple'],PAL={red:'#d65b65',blue:'#4bbadd',green:'#82c66b',yellow:'#f0d05a',purple:'#bc89ec',white:'#f1e9d9'},CAP=s=>s[0].toUpperCase()+s.slice(1);
const PICS=['bag','dress','dragon','fire','castle','crown','wood','stone','gem','boat','shield','key'];
const SPELL=[['castle','castel','casle'],['dragon','dragan','drgon'],['princess','princes','prinsess'],['paper','papor','papre'],['brave','braiv','brav'],['clever','clevar','clevr'],['prince','prinse','prnce'],['forest','forist','frest'],['bridge','brige','bridg'],['treasure','tresure','treasur'],['rescue','resku','resce'],['shield','sheild','shild'],['sleep','sleap','slep'],['flame','flam','flmae'],['stone','stnoe','ston'],['crown','corwn','cron']];
const ORACLE=[
 ['A dragon is too strong. Elizabeth makes it tired instead. She is ___.','clever','sleepy','afraid'],
 ['A prince is locked in a tower. The princess wants to ___ him.','rescue','hide','burn'],
 ['The dragon flies over the mountains. It is ___ the trees.','above','under','inside'],
 ['Ronald has a crown, but no helmet. What is on his head?','crown','helmet','bag'],
 ['The fire is gone. The stones are no longer hot. They are ___.','cool','loud','quick'],
 ['A hero runs towards danger to help a friend. The hero is ___.','brave','lazy','rude'],
 ['A key is inside a chest. Open the chest and ___ the key.','take','wear','eat'],
 ['The dragon uses its wings to fly. The bird can ___ too.','fly','swim','dig'],
 ['The princess speaks kindly. Ronald is rude. Which word means the opposite of rude?','kind','tall','slow'],
 ['The mountain path is narrow. Walk ___ the rocks.','between','above','inside'],
 ['We found one key yesterday and two today. How many keys?','three','four','two'],
 ['A shield protects a knight. A sword is used to ___.','attack','sleep','read'],
 ['The dragon is tired after flying all day. It needs to ___.','rest','run','jump'],
 ['The door is closed. Use a key to ___ it.','open','push','paint'],
 ['The treasure chest is empty. There is ___ gold inside.','no','much','some']
];
const SHAPES=['circle','star','triangle','square','diamond','heart','moon','cross'];
const MATERIALS=['wood','stone','gem','dirt'],GEST={wood:'slash',stone:'smash',gem:'carve',dirt:'shake'};
const DIRECTIONS=['UP','RIGHT','DOWN','LEFT'],DELTA=[[0,-1],[1,0],[0,1],[-1,0]];
const COLOUR_CLUES=[['red','Red like a dragon’s flame.'],['blue','Blue like deep water.'],['green','Green like forest leaves.'],['yellow','Yellow like a golden crown.'],['purple','Purple like an amethyst.']];
const constellationPoints=Array.from({length:6},(_,i)=>({x:720+455*Math.cos((i-1)*Math.PI/3),y:420+218*Math.sin((i-1)*Math.PI/3)}));
const runePoints=[[720,265],[840,360],[785,485],[655,485],[600,360]]; // clockwise continuous pentagonal star-shaped ritual
const current=s=>s.rounds[Math.min(s.round,s.rounds.length-1)];
function create(trial,r=Math.random){
 const id=trial.id,easy=trial.lanes.some(l=>l.easy),heroes=trial.lanes.map(l=>l.hero),hard=trial.duration===36&&!easy;let rounds=[];
 const options=(a,pool,n=3)=>shuffle([a,...shuffle(pool.filter(x=>x!==a),r).slice(0,n-1)],r);
 if(id==='constellation')rounds=Array.from({length:3},(_,i)=>{const keys=shuffle([...COLORS,'white'],r);const count=(easy?3:4)+(i===2?1:0),offset=Math.floor(r()*6),dir=r()<.5?-1:1;let seq=Array.from({length:count},(_,j)=>(offset+dir*j+12)%6);if(i>0&&count<5)seq[count-1]=(offset+dir*count+12)%6;return{keys,seq,clue:'Trace '+seq.map(k=>CAP(keys[k])).join(' → ')+'.'};});
 if(id==='inscription')rounds=shuffle(PICS,r).slice(0,5).map(answer=>({answer,options:options(answer,PICS,easy?3:4)}));
 if(id==='echo')rounds=Array.from({length:3},(_,i)=>({seq:Array.from({length:3+i+(hard?1:0)},()=>Math.floor(r()*5)),keys:shuffle(COLORS,r)}));
 if(id==='workshop')rounds=Array.from({length:3},(_,i)=>{const seq=shuffle(MATERIALS,r).slice(0,i===0?2:3);const req=Object.fromEntries(seq.map((k,j)=>[k,i===0||easy?1:1+(j===0?1:0)]));return{req,clue:'Collect '+Object.entries(req).map(([k,n])=>n+' '+({wood:n===1?'log':'logs',stone:n===1?'stone':'stones',gem:n===1?'gem':'gems',dirt:n===1?'pile of dirt':'piles of dirt'}[k])).join(' · ')};});
 if(id==='guardians')rounds=Array.from({length:3},()=>({target:Array.from({length:3},()=>Math.floor(r()*4))}));
 if(id==='oracle')rounds=shuffle(ORACLE,r).slice(0,heroes.length).map(([clue,answer,...bad])=>({clue,answer,options:shuffle([answer,...bad],r)}));
 if(id==='cavein')rounds=shuffle(SPELL,r).slice(0,5).map(([word])=>{let n=1+Math.floor(r()*(word.length-2));const answer=word[n],distr=shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter(x=>x!==answer),r).slice(0,easy?2:3);return{word,answer,clue:word.slice(0,n)+' _ '+word.slice(n+1),options:shuffle([answer,...distr],r)};});
 if(id==='lake'){let x=0,y=1;const moves=shuffle(['R','R','R','V','V'],r).concat('R');if(!easy&&r()<.6){const i=moves.indexOf('R');moves[i]='RR';const j=moves.indexOf('R',i+1);moves[j]='V';}
  for(const m of moves){let d=m==='R'||m==='RR'?1:y===0?2:y===2?0:r()<.5?0:2,n=m==='RR'?2:1;const [dx,dy]=DELTA[d],to={x:x+dx*n,y:y+dy*n};rounds.push({from:{x,y},to,dir:d,n,clue:'Row '+DIRECTIONS[d]+' '+n+' '+(n===1?'space':'spaces')+'.'});x=to.x;y=to.y;}}

 if(id==='overload')rounds=Array.from({length:3},()=>({color:pick(COLORS,r),shape:pick(SHAPES,r),dir:r()<.5?1:-1,seed:Math.floor(r()*1e6)}));
 if(id==='stones')rounds=shuffle(SPELL,r).slice(0,5).map(([answer,...bad])=>({answer,options:shuffle([answer,...bad],r)}));
 if(id==='gas')rounds=Array.from({length:3},()=>({target:Math.floor(r()*5)}));
 if(id==='curse')rounds=shuffle(COLOUR_CLUES,r).map(([answer,clue],i)=>({answer,clue,count:easy?4+(i%2):5+(i%2)}));
 const total=id==='echo'?rounds.reduce((n,q)=>n+q.seq.length,0):id==='workshop'?rounds.reduce((n,q)=>n+Object.values(q.req).reduce((a,b)=>a+b,0),0):rounds.length;
 const duration={cavein:easy?95:80,lake:easy?120:100,overload:easy?145:125,stones:easy?100:85,gas:easy?140:115,curse:easy?105:85,workshop:easy?155:135}[id]||null;
 const s={trial,id,easy,hard,heroes,rounds,total,duration,perfectTime:duration?duration*.94:id==='oracle'?heroes.length*30:id==='guardians'?145:id==='constellation'?100:120,elapsed:0,correct:0,errors:0,round:0,part:0,phase:id==='echo'?'ready':id==='oracle'?'handoff':'play',done:false,at:0,roundAt:0,fx:null,scores:heroes.map(h=>({owner:h.owner,correct:0,total:1,miss:0,elapsed:0}))};reset(s);return s;
}
function reset(s){Object.assign(s,{rubbing:0,trace:[],previewAt:0,charge:.4,shieldHeld:false,runeIndex:0,runeUntil:0,runeActive:false,towers:[0,1,2],lastDrift:s.elapsed,pumps:[.36,.39],pumpHeld:[false,false],valve:0,stable:0,queue:[],caught:{},processed:{},gesture:0,shards:[],colorOK:false,shapeOK:false,wheelUntil:0,wheelAngle:0,wheelTravel:0,epoch:0,cycleAt:s.elapsed,secretAt:s.elapsed,part:0});}
function tell(s,good,en,ko,key=null){s.fx={good,en,ko,key,at:s.elapsed};}
function miss(s,en='Try again!',ko='다시 해 봐요!',key=null){s.errors++;tell(s,false,en,ko,key);return false;}
function pointScore(s,en='Well done!',ko='잘했어요!',key=null,complete=true){s.correct++;tell(s,true,en,ko,key);s.phase=complete?'settle':'step';s.at=s.elapsed;return true;}
function next(s){s.round++;if(s.round>=s.rounds.length){s.done=true;s.phase='finished';return;}s.phase=s.id==='echo'?'ready':s.id==='oracle'?'handoff':'play';s.roundAt=s.elapsed;s.fx=null;reset(s);}
const shieldGood=s=>s.charge>=.46&&s.charge<=.79, runeGood=s=>s.runeActive&&s.runeUntil>s.elapsed&&s.runeIndex>=2;
const pressureGood=s=>s.pumps.every(v=>v>=.43&&v<=.80);
const workshopDone=s=>Object.entries(current(s).req).every(([k,n])=>(s.processed[k]||0)>=n);
const liveWheel=s=>s.wheelUntil>s.elapsed;
const activeColor=s=>COLORS[(COLORS.indexOf(current(s).color)+s.epoch)%5];
const activeShape=s=>SHAPES[(SHAPES.indexOf(current(s).shape)+s.epoch)%8];
function action(s,a){
 if(s.done)return false;const id=s.id,q=current(s);
 if(a.type==='release'){if(a.which==='shield')s.shieldHeld=false;if(a.which==='rune'){s.runeActive=false;s.runeUntil=0;}if(a.which==='pump')s.pumpHeld[a.index]=false;return true;}
 if(s.phase==='handoff'&&a.type==='begin'){s.phase='play';s.secretAt=s.elapsed;return true;}
 if(id==='echo'&&s.phase==='ready'&&a.type==='begin'){s.phase='preview';s.previewAt=s.elapsed;return true;}
 if(s.phase!=='play')return false;
 if(id==='constellation'){
  if(a.type==='reset'){s.trace=[];return true;}
  if(a.type==='cross'){s.trace=[];return miss(s,'Do not cross the line!','선이 교차하면 안 돼요!');}
  if(a.type==='connect'){if(a.index!==q.seq[s.trace.length]){s.trace=[];return miss(s,'Follow the crystal order.','수정을 순서대로 이어요.',a.index);}s.trace.push(a.index);if(s.trace.length===q.seq.length)return pointScore(s,'Constellation complete!','별자리 완성!');return true;}
 }
 if(id==='inscription'){if(a.type==='rub'){s.rubbing=clamp(s.rubbing+a.amount,0,1);return true;}if(a.type==='offer'&&s.rubbing>=1&&q.options.includes(a.id))return a.id===q.answer?pointScore(s,'The carving is complete!','비문 완성!',a.id):miss(s,'Match the revealed carving.','드러난 그림과 맞춰요.',a.id);}
 if(id==='echo'&&a.type==='echo'){if(a.index!==q.seq[s.part]){s.phase='miss';s.at=s.elapsed;return miss(s,'Watch the echoes again.','메아리를 다시 기억해요.',a.index);}s.part++;return pointScore(s,'Echo matched!','메아리를 맞췄어요!',a.index,s.part===q.seq.length);}
 if(id==='workshop'){
  if(a.type==='catch'&&MATERIALS.includes(a.id)){if(s.queue.length>=2)return false;if(!q.req[a.id]||(s.caught[a.id]||0)>=q.req[a.id])return miss(s,'Check the material order.','필요한 재료를 확인해요.',a.id);s.caught[a.id]=(s.caught[a.id]||0)+1;s.queue.push(a.id);return true;}
  if(a.type==='work'&&s.queue.length&&a.gesture===GEST[s.queue[0]]){s.gesture+=a.amount||1;if(s.gesture<1)return true;const k=s.queue.shift();s.processed[k]=(s.processed[k]||0)+1;s.gesture=0;return pointScore(s,CAP(k)+' fitted!','재료를 장착했어요!',k,workshopDone(s));}
 }
 if(id==='guardians'){
  if(a.type==='shield'){s.shieldHeld=true;return true;}
  if(a.type==='runeStart'){s.runeActive=true;s.runeIndex=0;s.runeUntil=s.elapsed+.9;return true;}
  if(a.type==='rune'&&s.runeActive){if(a.index!==s.runeIndex%runePoints.length)return false;s.runeIndex++;s.runeUntil=s.elapsed+1.15;return true;}
  if(a.type==='runeBreak'){s.runeActive=false;s.runeIndex=0;s.runeUntil=0;return true;}
  if(a.type==='turn'&&Number.isInteger(a.index)&&a.index>=0&&a.index<3){s.towers[a.index]=(s.towers[a.index]+1)%4;s.lastDrift=s.elapsed;return true;}
 }
 if(id==='oracle'&&a.type==='offer'&&q.options.includes(a.id)){const good=a.id===q.answer,sc=s.scores[s.round];sc.elapsed=s.elapsed-s.secretAt;if(good){s.correct++;sc.correct=1;}else{s.errors++;sc.miss=1;}s.phase='settle';s.at=s.elapsed;return true;}
 if(id==='cavein'&&a.type==='smash'&&q.options.includes(a.id)){if(a.id===q.answer)return pointScore(s,'Rock shattered!','바위를 부쉈어요!',a.id);s.phase='miss';s.at=s.elapsed;return miss(s,'Wrong letter!','틀린 글자예요!',a.id);}
 if(id==='lake'&&a.type==='dock'){if(a.x===q.to.x&&a.y===q.to.y)return pointScore(s,'Buoy reached!','부표에 도착했어요!');s.phase='miss';s.at=s.elapsed;return miss(s,'Read the direction and number.','방향과 칸 수를 읽어요.');}
 if(id==='overload'){
  if(a.type==='color'){s.colorOK=a.id===activeColor(s);return s.colorOK||miss(s,'Check the colour.','색을 확인해요.',a.id);}
  if(a.type==='shape'){s.shapeOK=a.id===activeShape(s);return s.shapeOK||miss(s,'Check the shape.','모양을 확인해요.',a.id);}
  if(a.type==='spin'){if(a.dir===q.dir){s.wheelAngle+=a.dir*(a.amount||.4);s.wheelTravel+=Math.abs(a.amount||.4);s.wheelUntil=s.elapsed+1.05;return true;}s.wheelUntil=0;s.wheelTravel=0;return false;}
 }
 if(id==='stones'&&a.type==='jump'&&q.options.includes(a.id)){if(a.id===q.answer)return pointScore(s,'Safe step!','안전하게 건넜어요!',a.id);s.phase='miss';s.at=s.elapsed;return miss(s,'That stone cracked!','돌이 갈라졌어요!',a.id);}
 if(id==='gas'){
  if(a.type==='pump'&&[0,1].includes(a.index)){s.pumps[a.index]=clamp(s.pumps[a.index]+.12,0,1);s.pumpHeld[a.index]=true;return true;}
  if(a.type==='valve'){s.valve=(s.valve+1)%5;return true;}
 }
 if(id==='curse'){
  if(a.type==='clear'&&Number.isInteger(a.index)&&a.index>=0&&a.index<q.count&&!s.shards.includes(a.index)){s.shards.push(a.index);if(s.shards.length===q.count)s.transferAt=s.elapsed;return true;}
  if(a.type==='heal'&&s.shards.length===q.count&&s.elapsed-s.transferAt>=.55&&COLORS.includes(a.id))return a.id===q.answer?pointScore(s,'Crystal restored!','수정을 정화했어요!',a.id):miss(s,'Read the colour clue.','색 단서를 읽어요.',a.id);
 }
 return false;
}
function tick(s,dt){if(s.done)return;dt=Math.max(0,dt);s.elapsed+=dt;const q=current(s);
 if(s.phase==='preview'&&s.elapsed-s.previewAt>=1+q.seq.length*1.2+.5){s.phase='play';s.fx=null;}
 if(s.phase==='settle'&&s.elapsed-s.at>=1.5){next(s);return;}
 if(s.phase==='step'&&s.elapsed-s.at>=.65){s.phase='play';s.fx=null;}
 if(s.phase==='miss'&&s.elapsed-s.at>=1.25){s.phase=s.id==='echo'?'preview':'play';if(s.id==='echo')s.previewAt=s.elapsed;s.fx=null;}
 if(s.phase==='play'){
  if(s.id==='guardians'){s.charge=clamp(s.charge+dt*(s.shieldHeld?.25:-.12),0,1);if(s.elapsed-s.lastDrift> (s.easy?18:13)){const i=Math.floor((s.elapsed-s.roundAt)/13)%3;s.towers[i]=(s.towers[i]+3)%4;s.lastDrift=s.elapsed;}const all=shieldGood(s)&&runeGood(s)&&s.towers.every((x,i)=>x===q.target[i]);s.stable=all?s.stable+dt:0;if(s.stable>=.7)pointScore(s,'The guardians awaken!','수호자가 깨어났어요!');}
  if(s.id==='overload'){if(s.elapsed-s.cycleAt>=5){s.epoch++;s.cycleAt=s.elapsed;s.colorOK=false;s.shapeOK=false;s.stable=0;}if(!liveWheel(s))s.wheelTravel=0;const all=s.colorOK&&s.shapeOK&&liveWheel(s)&&s.wheelTravel>=2.4;s.stable=all?s.stable+dt:0;if(s.stable>=.6)pointScore(s,'Overload contained!','과부하를 막았어요!');}
  if(s.id==='gas'){for(let i=0;i<2;i++)s.pumps[i]=clamp(s.pumps[i]+dt*(s.pumpHeld[i]?.25:-.085),0,1);const all=pressureGood(s)&&s.valve===q.target;s.stable=all?s.stable+dt:0;if(s.stable>=.85)pointScore(s,'Gas sealed!','가스를 막았어요!');}
 }
 if(s.duration&&s.elapsed>=s.duration&&s.phase!=='settle'){s.done=true;s.phase='finished';}
 if(s.fx&&s.elapsed-s.fx.at>1.65&&s.phase==='play')s.fx=null;
}
function result(s,forced=false){const D=root.ExploreActivities||(typeof require==='function'?require('./exploration-activities-data.js'):null);const stars=D.rate(s.correct,s.total,s.errors,s.elapsed,s.perfectTime,s.done&&s.correct===s.total&&!forced);return{stars,damage:(5-stars)*5,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,lanes:s.id==='oracle'?s.scores.map(l=>({...l,stars:D.rate(l.correct,1,l.miss,l.elapsed,30,l.correct===1)})):s.heroes.map(h=>({owner:h.owner,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,stars}))};}
const cache=new Map(),load=url=>{if(cache.has(url))return cache.get(url);const p=new Promise(resolve=>{const im=new Image();let done=false;const end=v=>{if(done)return;done=true;clearTimeout(t);resolve(v);},t=setTimeout(()=>end(null),6000);im.onload=()=>end(im);im.onerror=()=>end(null);im.src=url;});cache.set(url,p);return p;};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segdist(a,b,p){const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);return Math.hypot(p.x-a.x-x*t,p.y-a.y-y*t);}
function intersects(a,b,c,d){const cross=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);return cross(a,b,c)*cross(a,b,d)<-1&&cross(c,d,a)*cross(c,d,b)<-1;}
function start(container,trial,onFinish,sound=()=>{}){
 const s=create(trial),id=s.id,m=spec[id],images={},ptr=new Map(),bg={workshop:'workshop',lake:'lake',stones:'chasm',guardians:'altar',oracle:'altar',inscription:'altar',gas:'workshop',curse:'altar',overload:'altar'}[id]||'chamber';
 let hits=[],drag=null,trail=[],ready=false,ended=false,paused=false,raf=0,last=0,lastDraw=0,dirty=true,finishAt=null,oldRound=0,oldPhase='',oldStatus='',oldClock='',lastEcho='',notes=null,boat=null,catchIDs=new Set(),shapes=[],shapeEpoch=-1,colors=[],colorEpoch=-1,gestureTrail=[],gestureFX=null;
 container.innerHTML='<div class="stage-game quest-game theme-cavern"><header class="sg-header"><div><h2>'+esc(trial.def.name)+' <small>'+esc(trial.def.ko)+'</small></h2></div><div class="sg-status"><span data-progress></span><span data-clock></span></div></header><div class="sg-theatre"><canvas class="sg-canvas" aria-label="'+esc(m[0])+'"></canvas><div class="sg-loading">Preparing the caverns…<small>동굴 준비 중…</small></div></div><footer class="sg-footer"><div>'+m[0]+'<small>'+m[1]+'</small></div><button data-teacher>Teacher <small>선생님</small></button><button data-finish>Finish <small>종료</small></button></footer><div class="sg-pause" hidden><section><h2>Paused <small>일시 정지</small></h2><button data-resume>Resume <small>계속</small></button><button data-skip>Skip — no HP lost <small>건너뛰기 · 피해 없음</small></button></section></div></div>';
 const el=container.querySelector('.sg-theatre'),canvas=container.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),loading=container.querySelector('.sg-loading'),progress=container.querySelector('[data-progress]'),clock=container.querySelector('[data-clock]'),pause=container.querySelector('.sg-pause');
 const keys={constellation:[...COLORS.map(k=>'crystal-'+k),'crystal-white'],inscription:['tablet',...PICS],echo:COLORS.map(k=>'crystal-'+k),workshop:[...MATERIALS,'machine','bench'],guardians:['shield','tower'],oracle:['oracle','crystal-purple','crystal-blue','crystal-green'],cavein:['boulder'],lake:['boat'],overload:[...COLORS.map(k=>'crystal-'+k),'wheel'],stones:['step-stone'],gas:['pump','wheel'],curse:['crystal-white',...COLORS.map(k=>'curse-'+k),'shadow']}[id];
 const src=Object.fromEntries(keys.map(k=>[k,S+'cavern-'+k+'.webp?v='+V]));src.bg=S+'cavern-'+bg+'-background.webp?v='+V;src.sign=S+'castle-clue.webp';src.star=S+'castle-star.webp';
 for(const k of ['bag','dress','dragon','fire','castle','crown'])if(src[k])src[k]=S+'forest-'+k+'.webp?v=20261230-12';if(src.key)src.key=A+'explore/key.webp';
 s.heroes.forEach(h=>src['hero'+h.owner]=A+'paper/'+h.id+'.webp');
 Promise.all([...Object.entries(src).map(async([k,v])=>images[k]=await load(v)),...(document.fonts?.load?[document.fonts.load('32px "Bree Serif"').catch(()=>{}),document.fonts.load('20px "Quest Korean"').catch(()=>{})]:[])]).then(()=>{if(ended)return;ready=true;loading.hidden=true;resize();last=performance.now();raf=requestAnimationFrame(frame);});
 function resize(){if(ended)return;const b=el.getBoundingClientRect(),scale=Math.min(b.width/W,b.height/H),w=Math.max(1,Math.min(1800,Math.round(scale*W*Math.min(1.25,root.devicePixelRatio||1))));canvas.style.width=W*scale+'px';canvas.style.height=H*scale+'px';if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*H/W);}dirty=true;if(ready)render();}
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(el);root.addEventListener('resize',resize);
 const FONT='"Bree Serif","Quest Korean",sans-serif';
 function txt(t,x,y,size=32,c='#fff1d5',max=1200){ctx.font=size+'px '+FONT;while(size>15&&ctx.measureText(String(t)).width>max)ctx.font=(--size)+'px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(String(t),x,y,max);}
 function line(p,c,w=6){if(p.length<2)return;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
 function circ(x,y,r,c,stroke,width=3){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
 function rect(x,y,w,h,c,stroke,r=8){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.stroke();}}
 function poly(points,c,stroke,w=3){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke();}}
 function img(k,x,y,w,h,angle=0,alpha=1){const a=images[k];if(!a)return false;const r=Math.min(w/a.width,h/a.height);ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);ctx.globalAlpha=alpha;ctx.drawImage(a,-a.width*r/2,-a.height*r/2,a.width*r,a.height*r);ctx.restore();return true;}
 const shadow=fn=>{ctx.save();ctx.shadowColor='#100d17a0';ctx.shadowBlur=7;ctx.shadowOffsetY=6;fn();ctx.restore();};
 function label(t,x,y,w=180,c='#3c334d',size=28){shadow(()=>poly([[x-w/2+4,y-23],[x+w/2-3,y-22],[x+w/2,y+22],[x-w/2,y+20]],c,'#bda67f'));txt(t,x,y,size,'#fff0d0',w-18);}
 function sign(en,ko,x=130,y=11,w=1180,h=110,size=38){const a=images.sign;shadow(()=>{if(a){const e=Math.round(a.width*.17),dw=Math.min(90,Math.round(e/a.height*h));ctx.drawImage(a,0,0,e,a.height,x,y,dw,h);ctx.drawImage(a,e,0,a.width-e*2,a.height,x+dw,y,w-dw*2,h);ctx.drawImage(a,a.width-e,0,e,a.height,x+w-dw,y,dw,h);}else rect(x,y,w,h,'#d7c5a1','#ac9166');});txt(en,x+w/2,y+h*.34,size,'#352b35',w-70);txt(ko,x+w/2,y+h*.72,20,'#493d45',w-65);}
 function role(i,x,y,title,ko,w=360){const h=s.heroes[i]||s.heroes[0];if(!h)return;img('hero'+h.owner,x-w/2,y-40,82,84);txt('P'+h.owner+' · '+title,x+35,y-12,28,'#ffebcd',w-90);txt(ko,x+35,y+18,18,'#e3cbb6',w-90);}
 function region(x,y,w,h,data){hits.push({x,y,w,h,...data});}
 function mark(x,y,good,r=28){circ(x,y,r+6,good?'#4a8059':'#a54951','#f8d8a3',4);if(good)line([[x-r*.6,y],[x-r*.15,y+r*.45],[x+r*.6,y-r*.5]],'#e7f2bc',8);else{line([[x-r*.5,y-r*.5],[x+r*.5,y+r*.5]],'#ffe1c6',8);line([[x-r*.5,y+r*.5],[x+r*.5,y-r*.5]],'#ffe1c6',8);}}
 function burst(x,y){const age=Math.min(1.3,s.elapsed-s.at);for(let i=0;i<10;i++){const a=i*Math.PI/5,r=35+age*65;poly([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a+.08)*(r+14),y+Math.sin(a+.08)*(r+14)],[x+Math.cos(a-.08)*(r+18),y+Math.sin(a-.08)*(r+18)]],'#ecd08e');}img('star',x-32,y-32,64,64);}
 function fxSign(en,ko,x=130,y=11,w=1180,h=110){const f=s.fx&&s.elapsed-s.fx.at<1.45;sign(f?s.fx.en:en,f?s.fx.ko:ko,x,y,w,h);}
 function flash(key,x,y){if(s.fx?.key===key&&s.elapsed-s.fx.at<1.25){if(s.fx.good)burst(x,y);else mark(x,y,false);}}
 function dots(){if(s.id==='oracle'||s.total>20)return;const gap=32;for(let i=0;i<s.total;i++)circ(720+(i-(s.total-1)/2)*gap,735,10,i<s.correct?'#d8eaac':'#2d263a','#d5c29a');}
 function button(t,x,y,w,action){shadow(()=>rect(x-w/2,y-32,w,64,'#604975','#d0b985'));txt(t,x,y,32,'#fff2da',w-18);region(x-w/2,y-32,w,64,{kind:'tap',action});}
 function meter(x,y,w,h,v,low=.43,high=.8){rect(x,y,w,h,'#30283d','#bca57c',5);rect(x+3,y+h*(1-high),w-6,h*(high-low),'#6e9e61',null,0);ctx.save();ctx.globalAlpha=.88;rect(x+5,y+h*(1-v),w-10,Math.max(1,h*v-4),'#d9b26c',null,2);ctx.restore();line([[x-5,y+h*(1-high)],[x+w+5,y+h*(1-high)]],'#a6d293',4);line([[x-5,y+h*(1-low)],[x+w+5,y+h*(1-low)]],'#a6d293',4);line([[x-6,y+h*(1-v)],[x+w+6,y+h*(1-v)]],'#ffedc4',6);}
 function shape(k,x,y,r,c='#f6deb1',outline='#855a91'){const p=[];if(k==='circle'){circ(x,y,r,c,outline,4);return;}if(k==='heart'){ctx.beginPath();ctx.moveTo(x,y+r*.91);ctx.bezierCurveTo(x-r*1.4,y-r*.02,x-r*.9,y-r*1.2,x,y-r*.38);ctx.bezierCurveTo(x+r*.9,y-r*1.2,x+r*1.4,y-r*.02,x,y+r*.91);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=outline;ctx.lineWidth=4;ctx.stroke();return;}if(k==='moon'){circ(x,y,r,c,outline,3);circ(x+r*.41,y-r*.3,r*.75,'#362b46');return;}if(k==='cross'){poly([[x-r*.3,y-r],[x+r*.3,y-r],[x+r*.3,y-r*.3],[x+r,y-r*.3],[x+r,y+r*.3],[x+r*.3,y+r*.3],[x+r*.3,y+r],[x-r*.3,y+r],[x-r*.3,y+r*.3],[x-r,y+r*.3],[x-r,y-r*.3],[x-r*.3,y-r*.3]],c,outline);return;}const n=k==='star'?10:k==='triangle'?3:4;for(let i=0;i<n;i++){let a=-Math.PI/2+i*2*Math.PI/n+(k==='square'?Math.PI/4:0),rr=k==='star'&&i%2?r*.42:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}poly(p,c,outline,4);}
 function drawConstellation(q){
  fxSign(q.clue,'손가락으로 선을 그려 수정을 이어요.');
  if(trail.length>1){line(trail.map(a=>[a.x,a.y]),'#6b4a95',17);line(trail.map(a=>[a.x,a.y]),'#f4eaba',6);}
  constellationPoints.forEach((p,i)=>{const done=s.trace.includes(i),target=q.keys[i];if(done)circ(p.x,p.y,80,'#e7d5aa24','#e9d7a7',5);img('crystal-'+target,p.x-75,p.y-92,150,155);label(CAP(target),p.x,p.y+76,155);if(done)mark(p.x+53,p.y-54,true,19);region(p.x-70,p.y-75,140,145,{kind:'trace',index:i});});
  if(s.phase==='settle')burst(720,420);else label('Start on '+CAP(q.keys[q.seq[0]]),720,420,310,'#413356',28);
 }
 function drawInscription(q){fxSign('Reveal the ancient carving.','돌을 문질러 비문을 읽어요.');role(0,350,167,'Carver','비문 발견하기');role(1,1090,167,'Reader','단어 고르기');
  img('tablet',90,220,540,425);const rev=s.rubbing;img(q.answer,215,305,290,200,0,Math.max(.04,rev));if(rev<1){for(let i=0;i<13;i++){let x=220+(i%4)*73,y=315+Math.floor(i/4)*45;ctx.save();ctx.globalAlpha=(1-rev)*.94;poly([[x-38,y-28],[x+43,y-22],[x+30,y+28],[x-38,y+28]],'#837b90');ctx.restore();}label('RUB THE STONE',360,632,330);rect(125,669,470,18,'#312b3e','#bfa680');rect(130,673,460*rev,10,'#dec68c');region(110,230,510,389,{kind:'rub'});}else{mark(565,260,true);label('Carving revealed!',360,648,320,'#4a6d57');}
  img('tablet',900,210,365,270);label('Place word here',1080,422,310);region(900,230,365,230,{kind:'target',target:'word'});
  q.options.forEach((k,i)=>{const x=845+(i%2)*245,y=523+Math.floor(i/2)*98;label(CAP(k),x,y,210,selectedWord===k?'#7a9361':'#5b466d',34);if(rev>=1&&s.phase==='play')region(x-105,y-30,210,60,{kind:'word',key:k});flash(k,x+80,y-15);});
  if(s.phase==='settle'){label(CAP(q.answer),1080,347,230,'#4a735b',40);burst(1080,280);}
 }
 function echoPoint(i){return{x:160+i*280,y:470+(i%2?18:-18)};}
 function playEcho(i,key){const cue=s.round+':'+s.previewAt+':'+key;if(lastEcho===cue)return;lastEcho=cue;try{const opt=JSON.parse(localStorage.getItem('bookcamp-dungeon-papercraft-5-sound')||'{}');if(!opt.on)return;notes=notes||new (root.AudioContext||root.webkitAudioContext)();const osc=notes.createOscillator(),g=notes.createGain(),t=notes.currentTime;osc.type='sine';osc.frequency.value=[261.6,329.6,392,493.9,587.3][i];g.gain.setValueAtTime((opt.effects??70)/100*.13,t);g.gain.exponentialRampToValueAtTime(.001,t+.68);osc.connect(g);g.connect(notes.destination);osc.start(t);osc.stop(t+.7);}catch{}}
 function drawEcho(q){const age=s.elapsed-s.previewAt-1,j=Math.floor(age/1.2),lit=s.phase==='preview'&&age>=0&&j<q.seq.length&&age%1.2<.85,active=lit?q.seq[j]:s.fx&&s.elapsed-s.fx.at<.7?s.fx.key:-1;
  sign(s.phase==='ready'?'Get ready to watch the echoes.':s.phase==='preview'?'Watch the waves.':s.phase==='settle'?'Melody complete!':s.phase==='miss'?'Watch the echoes again.':'Repeat the echoes in order.',s.phase==='ready'?'준비를 누르면 시작해요.':s.phase==='preview'?'수정의 빛을 기억해요.':'같은 순서대로 수정을 눌러요.');
  for(let i=0;i<5;i++){const p=echoPoint(i);if(active===i){for(let k=0;k<3;k++){const r=36+((s.phase==='preview'?age%1.2:s.elapsed-s.fx.at)*160+50*k)%170;ctx.save();ctx.globalAlpha=.85-r/220;ctx.beginPath();ctx.ellipse(p.x,p.y+36,r,r*.35,0,0,Math.PI*2);ctx.strokeStyle=PAL[q.keys[i]];ctx.lineWidth=8;ctx.stroke();ctx.restore();}if(lit)playEcho(i,j);}
   img('crystal-'+q.keys[i],p.x-100,p.y-170,200,225,active===i?-.025:0);if(s.phase==='play')region(p.x-110,p.y-165,220,230,{kind:'tap',action:{type:'echo',index:i}});}
  for(let i=0;i<q.seq.length;i++)circ(720+(i-(q.seq.length-1)/2)*54,625,16,i<s.part?'#b7e7bd':lit&&i===j?'#ffefb8':'#403552','#ceb68a');
  if(s.phase==='ready')button('Ready · 준비',720,689,320,{type:'begin'});else if(s.phase==='miss')mark(echoPoint(s.fx.key).x,echoPoint(s.fx.key).y-115,false);else if(s.phase==='step'||s.phase==='settle')burst(echoPoint(s.fx.key).x,echoPoint(s.fx.key).y-115);
 }
 const materialArt=k=>k;
 function falling(){const age=Math.max(0,s.elapsed-s.roundAt),period=3.8,cycle=Math.floor(age/period),p=age%period;return MATERIALS.map((k,i)=>{const t=(p+i*.85)%period,newcycle=cycle+(p+i*.85>=period?1:0),y=590-292*Math.sin(t/period*Math.PI);return{k,x:128+i*148+17*Math.sin(t*1.5),y,id:k+':'+newcycle,t};});}
 function drawWorkshop(q){fxSign(q.clue,'재료를 잡아 친구에게 보내요.');role(0,340,158,'Collector','재료 잡기');role(1,1060,158,'Craftsman','재료 가공하기');
  line([[720,215],[720,675]],'#8776a0',4);
  Object.entries(q.req).forEach(([k,n],i)=>{const count=s.processed[k]||0,c=s.caught[k]||0,x=105+i*198;img(materialArt(k),x-40,214,80,65);txt(count+' / '+n,x,294,29,count>=n?'#bee6bd':'#f5dda9');if(c>=n)mark(x+45,244,true,14);});
  for(const p of falling()){if(catchIDs.has(p.id))continue;img(materialArt(p.k),p.x-56,p.y-55,112,105,Math.sin(p.t*1.5)*.22);region(p.x-65,p.y-60,130,120,{kind:'catch',key:p.k,oid:p.id});}
  label('Tap the flying materials',345,655,490);img('bench',750,439,395,238);img('machine',1135,284,275,390);
  if(s.queue.length){const k=s.queue[0];img(materialArt(k),850,346,220,175);const g=GEST[k],hint={wood:'Swipe across the wood',stone:'Tap stone 4 times',gem:'Trace a circle',dirt:'Rub left and right'}[k];label(hint,955,301,440,'#654a76',30);rect(770,323,363,14,'#392b47','#c3a77c');rect(774,327,355*clamp(s.gesture,0,1),6,'#c8e6a0',null,2);region(770,342,360,220,{kind:'work',key:k});if(k==='gem')circ(955,435,91,'#00000000','#c3bcf0',4);if(k==='wood')line([[841,475],[1060,398]],'#f2ddaa',5);if(k==='dirt')line([[835,500],[1070,500]],'#f2ddaa',6);
  }else label('Waiting for materials…',946,430,414);
  if(gestureFX&&s.elapsed-gestureFX.at<.5){line(gestureFX.points.map(p=>[p.x,p.y]),'#ffe8b9',9);if(gestureFX.hit)burst(960,435);}
  const waiting=s.queue.slice(1);waiting.forEach((k,i)=>img(k,760+i*75,598,68,68));if(s.phase==='step'||s.phase==='settle')burst(1270,325);
 }
 function arrow(x,y,a,size=32,c='#ffdf9e'){ctx.save();ctx.translate(x,y);ctx.rotate(a);poly([[0,-size],[-size*.62,size*.30],[-size*.22,size*.15],[-size*.22,size*.8],[size*.22,size*.8],[size*.22,size*.15],[size*.62,size*.3]],c,'#6c475d',2);ctx.restore();}
 function drawGuardians(q){
  role(0,225,103,'Shield keeper','방패 담당',440);role(1,720,103,'Rune keeper','룬 담당',420);role(2,1205,103,'Tower keeper','탑 담당',440);
  line([[480,180],[480,695]],'#77658e',3);line([[960,180],[960,695]],'#77658e',3);
  const x=235,y=415,r=164;circ(x,y,r,'#1f1c2bdb','#b69bc4',5);circ(x,y,r*.79,'#4b775c40','#8cbb84',6);circ(x,y,r*.46,'#2b243e','#9e83b6',4);circ(x,y,s.charge*r,'#69b6da85',shieldGood(s)?'#b5edaa':'#e6a3b7',7);img('shield',x-105,y-119,210,238,0,.93);label(shieldGood(s)?'GOOD CHARGE':'SHIELD CHARGE',x,627,350,shieldGood(s)?'#49755b':'#4d3d68');region(55,220,360,388,{kind:'shield'});
  const pts=runePoints;circ(720,385,165,'#3224408c','#8873aa',5);circ(720,385,150,'#00000000','#675183',3);line([...pts,pts[0]].map(p=>[p[0],p[1]]),'#88769e',27);line([...pts,pts[0]].map(p=>[p[0],p[1]]),'#d4c5e3',5);pts.forEach(([xx,yy],i)=>{const active=i===s.runeIndex%pts.length;circ(xx,yy,21,active?'#f8d69d':'#56456f','#d3bddb',4);if(active)txt('◆',xx,yy,22,'#724861');});if(gestureTrail.length>1)line(gestureTrail.map(p=>[p.x,p.y]),'#b0eced',10);label(runeGood(s)?'RUNE ACTIVE':'RUNE POWER',720,627,350,runeGood(s)?'#49755b':'#4d3d68');region(540,212,360,330,{kind:'rune'});
  sign(q.target.map((k,i)=>(i+1)+': '+DIRECTIONS[k]).join(' · '),'탑을 눌러 방향을 맞춰요.',982,165,435,98,26);
  q.target.forEach((d,i)=>{const xx=1045+i*159,yy=440,good=d===s.towers[i];img('tower',xx-70,yy-140,140,220);circ(xx,yy+70,48,'#31243d','#ceb27d');arrow(xx,yy+70,s.towers[i]*Math.PI/2,32,good?'#c3e6a1':'#f1ce8b');label('Tower '+(i+1),xx,597,142,'#4d3b5c',24);if(good)mark(xx+40,yy-110,true,18);region(xx-76,yy-150,152,280,{kind:'tap',action:{type:'turn',index:i}});});
  if(s.phase==='settle'){sign('The guardians awaken!','수호자가 깨어났어요!',210,12,1020);burst(235,240);burst(720,240);burst(1205,280);}
 }
 function drawOracle(q){const i=Math.min(s.round,s.heroes.length-1),h=s.heroes[i];if(s.done){sign('The oracle has heard you all.','신탁 시험을 마쳤어요.');img('oracle',550,215,340,380);return;}if(s.phase==='handoff'){sign('Player '+h.owner+' — your secret vision.','다른 친구들은 뒤돌아 있어요.');img('hero'+h.owner,610,238,220,290);button('Ready · 준비',720,640,340,{type:'begin'});return;}
  if(s.phase==='settle'){sign('Your vision has been sealed.','답을 비밀로 해요. 다음 학생을 불러요.');img('oracle',550,200,340,400);burst(720,290);return;}
  sign('Player '+h.owner+' · Read the oracle’s vision','문장을 읽고 알맞은 단어를 골라요.');img('oracle',565,247,310,270);
  const words=q.clue.split(' ');let a='',b='';for(const word of words){if(a.length<48&&!b)a+=(a?' ':'')+word;else b+=(b?' ':'')+word;}
  const box=images.sign;if(box){const e=Math.round(box.width*.17),dw=100;shadow(()=>{ctx.drawImage(box,0,0,e,box.height,150,127,dw,130);ctx.drawImage(box,e,0,box.width-e*2,box.height,250,127,940,130);ctx.drawImage(box,box.width-e,0,e,box.height,1190,127,dw,130);});}else rect(150,127,1140,130,'#e5d4b0','#997a5d');
  txt(a,720,b?169:191,36,'#352b35',1010);if(b)txt(b,720,211,36,'#352b35',1010);
  q.options.forEach((k,j)=>{const x=[280,720,1160][j],y=575;img('crystal-'+['purple','blue','green'][j],x-85,y-70,170,130);label(CAP(k),x,y+85,250,selectedWord===k?'#7a9361':'#624a7b',32);region(x-125,y-75,250,190,{kind:'oracleword',key:k});});
  region(565,270,310,223,{kind:'target',target:'oracle'});label('Offer a crystal here',720,455,290,'#4d3a68',29);

 }
 function drawCavein(q){fxSign('Complete: '+q.clue.toUpperCase(),'빠진 글자가 적힌 바위를 깨요.');const t=s.elapsed-s.roundAt,dy=Math.min(t/5.8,1)*185;
  q.options.forEach((k,i)=>{const x=160+(i+.5)*(1120/q.options.length),y=250+dy,broken=s.phase==='settle'&&k===q.answer;if(broken){for(let j=0;j<7;j++){const a=j*.9,r=70+(s.elapsed-s.at)*100;img('boulder',x+Math.cos(a)*r-26,y+Math.sin(a)*r-26,52,52,a,Math.max(0,1-(s.elapsed-s.at)*.5));}burst(x,y);}else{img('boulder',x-123,y-80,246,235);txt(k.toUpperCase(),x,y+36,68,'#fff3d2');region(x-125,y-75,250,240,{kind:'tap',action:{type:'smash',id:k}});flash(k,x+90,y-15);}});
  img('hero'+s.heroes[0].owner,635,590,170,135);if(s.phase==='miss')txt('Watch the letters!',720,585,34,'#ffd3b9');
 }
 const buoy=(x,y)=>({x:180+x*270,y:242+y*194});
 function drawLake(q){fxSign(q.clue,'배를 올바른 부표로 끌어요.');const p=q.from;for(let y=0;y<3;y++)for(let x=0;x<5;x++){const b=buoy(x,y);circ(b.x,b.y+7,47,'#153d5c55','#70c6d2',3);circ(b.x,b.y,17,'#ddc486','#6b7d9a');line([[b.x-30,b.y+22],[b.x+30,b.y+22]],'#7dcad3',4);region(b.x-78,b.y-74,156,148,{kind:'dock',xg:x,yg:y});}
  const start=buoy(p.x,p.y),target=buoy(q.to.x,q.to.y),b=s.phase==='settle'?target:boat||start;img('boat',b.x-90,b.y-55,180,125,Math.sin(s.elapsed*3)*.032);img('hero'+s.heroes[0].owner,b.x-42,b.y-100,84,116);if(s.phase==='play')region(b.x-95,b.y-87,190,156,{kind:'boat'});if(s.phase==='settle')burst(b.x,b.y-80);if(s.phase==='miss')mark(b.x,b.y-85,false);
  arrow(95,669,0,26);txt('N / UP',95,714,21);txt('Drag the boat',720,678,29,'#e7eee5');
 }
 function deterministic(n){let a=n>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;};}
 function drawOverload(q){role(0,238,94,'Crystal keeper','색 수정 담당',450);role(1,720,94,'Wheel keeper','바퀴 담당',430);role(2,1200,94,'Shape keeper','모양 담당',450);line([[480,160],[480,695]],'#716487',4);line([[960,160],[960,695]],'#716487',4);
  const want=activeColor(s),wantShape=activeShape(s);sign('Find '+CAP(want),'알맞은 색을 찾아요.',25,165,430,102,32);sign(q.dir===1?'Turn RIGHT ↻':'Turn LEFT ↺','바퀴를 계속 돌려요.',505,165,430,102,32);sign('Find '+CAP(wantShape),'알맞은 모양을 찾아요.',985,165,430,102,32);
  const epoch=s.round*1000+s.epoch;if(colorEpoch!==epoch){colorEpoch=epoch;colors=shuffle(COLORS,deterministic(q.seed+epoch+13));}if(shapeEpoch!==epoch){shapeEpoch=epoch;const choices=[wantShape,...Array.from({length:15},(_,i)=>SHAPES.filter(k=>k!==wantShape)[(i*5+epoch)%7])];shapes=shuffle(choices,deterministic(q.seed+epoch+99));}
  colors.forEach((k,i)=>{const xx=110+(i%2)*242,yy=337+Math.floor(i/2)*130;img('crystal-'+k,xx-72,yy-43,144,122);if(s.colorOK&&k===want)mark(xx+45,yy-22,true,19);region(xx-88,yy-48,176,127,{kind:'tap',action:{type:'color',id:k}});flash(k,xx+55,yy-30);});
  img('wheel',555,306,330,330,s.wheelAngle);circ(720,471,173,'#00000000',liveWheel(s)?'#b7eba6':'#ad91c5',6);arrow(720,290,q.dir===1?Math.PI/2:-Math.PI/2,28);region(530,282,380,365,{kind:'spin'});ctx.beginPath();ctx.arc(720,471,180,-Math.PI/2,-Math.PI/2+Math.min(1,s.wheelTravel/2.4)*Math.PI*2);ctx.strokeStyle='#c9e6a5';ctx.lineWidth=7;ctx.stroke();
  shapes.forEach((k,i)=>{const xx=1045+(i%4)*108,yy=328+Math.floor(i/4)*100;shape(k,xx,yy,35,['#d8a0ba','#c5d6ec','#edd39e','#b6d6b0'][i%4]);if(s.shapeOK&&k===wantShape)mark(xx+20,yy-24,true,18);region(xx-49,yy-45,98,91,{kind:'tap',action:{type:'shape',id:k}});});
  // five-second moving pattern is visible as a paper fuse.
  const rem=clamp(1-(s.elapsed-s.cycleAt)/5,0,1);rect(520,685,400,22,'#31283d','#c8a77c');rect(524,689,392*rem,14,'#e3bc72');txt('Pattern changes soon',720,656,27);if(s.phase==='settle'){sign('Overload contained!','과부하를 막았어요!',230,12,980);burst(720,300);}
 }
 const stonePts=[{x:515,y:490},{x:850,y:365},{x:1150,y:490}];
 function drawStones(q){fxSign('Jump to the word spelled correctly.','철자가 맞는 돌로 건너요.');const jump=s.phase==='settle'||s.phase==='miss',selected=jump?q.options.indexOf(s.fx?.key):-1;
  q.options.forEach((k,i)=>{const p=stonePts[i],wrong=s.phase==='miss'&&selected===i;img('step-stone',p.x-155,p.y-90,310,205,wrong?Math.sin((s.elapsed-s.at)*30)*.09:0,wrong?.55:1);label(k.toUpperCase(),p.x,p.y+76,260,'#3b3548',35);region(p.x-155,p.y-100,310,254,{kind:'tap',action:{type:'jump',id:k}});if(wrong){line([[p.x-45,p.y-35],[p.x,p.y],[p.x-22,p.y+37],[p.x+40,p.y+62]],'#2c2337',9);mark(p.x+110,p.y-72,false);}});
  const base={x:160,y:520},dest=stonePts[Math.max(0,selected)],t=jump?clamp((s.elapsed-s.at)/.68,0,1):0,back=s.phase==='miss';const u=back?1-Math.abs(2*t-1):t;const px=base.x+(dest.x-base.x)*u,py=base.y+(dest.y-base.y)*u-Math.sin(u*Math.PI)*170;
  img('hero'+s.heroes[0].owner,px-77,py-180,154,186,Math.sin(u*Math.PI)*.12);if(s.phase==='settle'&&t>=.95)burst(dest.x,dest.y-130);
 }
 function drawGas(q){role(0,355,98,'Pump keeper','펌프 담당',620);role(1,1060,98,'Valve keeper','밸브 담당',620);line([[720,165],[720,686]],'#816d9f',4);sign('Keep both needles in GREEN.','두 펌프의 힘을 초록 범위에 맞춰요.',35,160,650,100,34);sign('Seal the '+CAP(COLORS[q.target])+' valve.','알맞은 색으로 밸브를 돌려요.',755,160,650,100,34);
  for(let i=0;i<2;i++){const x=175+i*320,y=470;img('pump',x-112,y-160+(s.pumpHeld[i]?18:0),224,300);meter(x+116,y-147,43,245,s.pumps[i]);label('Pump '+(i+1),x,y+150,210);region(x-120,y-174,300,315,{kind:'pump',index:i});if(s.pumps[i]>=.43&&s.pumps[i]<=.8)mark(x+70,y-100,true,18);}
  const cx=1060,cy=470;for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;circ(cx+Math.cos(a)*192,cy+Math.sin(a)*192,38,PAL[COLORS[i]],'#d1af81',5);txt(CAP(COLORS[i]),cx+Math.cos(a)*205,cy+Math.sin(a)*205+56,23,'#f7e9cf',112);}img('wheel',cx-150,cy-150,300,300,s.valve*Math.PI*2/5);arrow(cx,cy,s.valve*Math.PI*2/5,80,'#f5e5b7');region(cx-160,cy-160,320,320,{kind:'valve'});
  if(s.phase==='settle'){sign('Gas sealed!','가스를 막았어요!',210,9,1020);burst(1060,470);}else{const strength=1-(s.pumps[0]+s.pumps[1])/2;for(let i=0;i<6;i++){const x=690+Math.sin(i*1.8+s.elapsed*.7)*60,y=310+i*56;circ(x,y,22+i*3,'#b2c67e'+Math.round(clamp(strength*.30,0,.25)*255).toString(16).padStart(2,'0'));}}
 }
 function shardPt(i,n){const a=i*Math.PI*2/n-.7;return{x:360+Math.cos(a)*134,y:442+Math.sin(a)*122};}
 function drawCurse(q){fxSign('Cleanse the crystal. '+q.clue,'조각을 없앤 후 색을 선택해요.');role(0,345,158,'Cleanser','어둠 정화하기');role(1,1090,158,'Restorer','색 복원하기');line([[720,210],[720,688]],'#88739e',3);
  const complete=s.shards.length===q.count,age=complete?s.elapsed-s.transferAt:0,xx=complete?360+clamp(age/.55,0,1)*720:360;img(s.phase==='settle'?'curse-'+q.answer:'crystal-white',xx-180,240,360,400);
  for(let i=0;i<q.count;i++){const p=shardPt(i,q.count);if(s.shards.includes(i))continue;img('shadow',p.x-65,p.y-65,130,130,Math.sin(i)*.5);region(p.x-61,p.y-61,122,122,{kind:'tap',action:{type:'clear',index:i}});}
  label(complete?'Purified!':(q.count-s.shards.length)+' shadow pieces left',360,670,420,complete?'#4f765b':'#4d3a69');if(!complete)label('Waiting for the crystal…',1080,445,490);
  if(complete&&age>=.55&&s.phase==='play'){COLORS.forEach((k,i)=>{const x=831+i*123,y=656;circ(x,y,43,PAL[k],'#d9c49a',5);region(x-53,y-55,106,110,{kind:'tap',action:{type:'heal',id:k}});flash(k,x,y-34);});}
  if(gestureFX&&s.elapsed-gestureFX.at<.45){const p=gestureFX.points[1];for(let i=0;i<7;i++){let a=i*.9,age=s.elapsed-gestureFX.at;img('shadow',p.x+Math.cos(a)*age*160-15,p.y+Math.sin(a)*age*160-15,30,30,a,1-age*2);}}if(s.phase==='settle')burst(1080,350);
 }
 function render(){if(!ready||ended)return;ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.fillStyle='#30263c';ctx.fillRect(0,0,W,H);const a=images.bg;if(a){const r=Math.max(W/a.width,H/a.height);ctx.drawImage(a,(W-a.width*r)/2,(H-a.height*r)/2,a.width*r,a.height*r);}hits=[];const q=current(s);
  ({constellation:drawConstellation,inscription:drawInscription,echo:drawEcho,workshop:drawWorkshop,guardians:drawGuardians,oracle:drawOracle,cavein:drawCavein,lake:drawLake,overload:drawOverload,stones:drawStones,gas:drawGas,curse:drawCurse})[id](q);
  if(drag){if(id==='oracle')img('crystal-purple',drag.x-50,drag.y-65,100,120);label(CAP(drag.key),drag.x,drag.y+35,222,'#79628b',32);}
  if(s.done){ctx.fillStyle='#1c152cbd';ctx.fillRect(0,0,W,H);sign(s.correct===s.total?'Cavern challenge complete!':'Challenge ended.','도전 종료',215,275,1010,145,44);burst(720,505);}
  dots();dirty=false;
 }
 const point=e=>{const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};};
 const at=p=>[...hits].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);
 function act(a){const old=s.errors,score=s.correct,ok=action(s,a);if(s.errors>old)sound('ambush');else if(s.correct>score)sound('key');else if(ok&&['catch','clear','offer','color','shape','connect','turn','valve'].includes(a.type))sound('note');dirty=true;return ok;}
 function traceStart(p,h){if(s.trace.length){act({type:'reset'});trail=[];}const ok=act({type:'connect',index:h.index});trail=ok?[constellationPoints[h.index],p]:[];return ok;}
 function traceMove(i,p){if(i.traceFailed||s.phase!=='play')return;const a=trail.at(-1);if(!a||dist(a,p)<5)return;
  for(let k=0;k<trail.length-4;k++){if(intersects(a,p,trail[k],trail[k+1])){act({type:'cross'});trail=[];i.traceFailed=true;return;}}
  const last=s.trace.at(-1);let contacts=constellationPoints.map((c,k)=>({k,c,d:segdist(a,p,c)})).filter(o=>o.d<46&&o.k!==last).sort((a1,b1)=>dist(a,a1.c)-dist(a,b1.c));
  for(const o of contacts){if(s.trace.includes(o.k)||!act({type:'connect',index:o.k})){if(s.trace.includes(o.k))act({type:'cross'});trail=[];i.traceFailed=true;return;}if(s.phase!=='play')break;}
  trail.push(p);
 }
 function gestureAngle(p,x,y){return Math.atan2(p.y-y,p.x-x);}
 function angleDelta(a,b){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d< -Math.PI)d+=Math.PI*2;return d;}
 function down(e){if(!ready||paused||ended||s.done)return;e.preventDefault();const p=point(e),h=at(p);if(!h)return;try{canvas.setPointerCapture(e.pointerId);}catch{}
  const i={h,p,last:p,round:s.round,phase:s.phase,moved:false,dist:0,travel:0,lastDir:0,sweeps:0,angle:0,angleSum:0,traceFailed:false};ptr.set(e.pointerId,i);
  if(h.kind==='trace'&&s.phase==='play'&&!Array.from(ptr.values()).some(x=>x!==i&&x.trace)){i.trace=traceStart(p,h);}
  if(h.kind==='rub'&&s.phase==='play')i.rub=true;
  if(['word','oracleword'].includes(h.kind)&&!drag){drag={pointer:e.pointerId,key:h.key,x:p.x,y:p.y};i.drag=true;}
  if(h.kind==='catch'&&s.phase==='play'&&!catchIDs.has(h.oid)){if(act({type:'catch',id:h.key})){catchIDs.add(h.oid);gestureFX={at:s.elapsed,points:[p,{x:720,y:380}]};}i.used=true;}
  if(h.kind==='work'&&s.phase==='play'){i.work=true;i.angle=gestureAngle(p,955,435);gestureTrail=[p];if(h.key==='stone'){act({type:'work',gesture:'smash',amount:.25});gestureFX={at:s.elapsed,points:[{x:p.x-28,y:p.y-28},p,{x:p.x+26,y:p.y-31}],hit:false};i.used=true;}}
  if(h.kind==='shield'&&s.phase==='play'&&!s.shieldHeld){i.shield=act({type:'shield'});}
  if(h.kind==='rune'&&s.phase==='play'&&!s.runeActive&&dist(p,{x:runePoints[0][0],y:runePoints[0][1]})<75){i.rune=act({type:'runeStart'});act({type:'rune',index:0});gestureTrail=[p];}
  if(h.kind==='boat'&&s.phase==='play'&&!Array.from(ptr.values()).some(x=>x!==i&&x.boat)){i.boat=true;boat=buoy(current(s).from.x,current(s).from.y);}
  if(h.kind==='valve'&&s.phase==='play'){i.valve=true;i.angle=gestureAngle(p,1060,470);i.angleSum=0;}
  if(h.kind==='spin'&&s.phase==='play'){i.spin=true;i.angle=gestureAngle(p,720,471);i.angleSum=0;}
  if(h.kind==='pump'&&s.phase==='play'&&!s.pumpHeld[h.index]){i.pump=act({type:'pump',index:h.index});}
  dirty=true;
 }
 function move(e){const i=ptr.get(e.pointerId);if(!i||paused||ended||s.done||i.round!==s.round)return;const p=point(e);const d=dist(p,i.last);if(dist(p,i.p)>10)i.moved=true;i.dist+=d;
  if(i.trace)traceMove(i,p);
  if(i.rub&&s.phase==='play'&&d>2&&p.x>=120&&p.x<=620&&p.y>=230&&p.y<=630)act({type:'rub',amount:d/(s.easy?660:900)});
  if(i.drag&&drag?.pointer===e.pointerId){drag.x=p.x;drag.y=p.y;}
  if(i.boat&&s.phase==='play')boat={x:clamp(p.x,90,1350),y:clamp(p.y,185,660)};
  if(i.work&&s.phase==='play'&&s.queue[0]===i.h.key&&!i.used){const k=i.h.key;
   if(k==='wood'){if(Math.abs(p.x-i.p.x)>135&&i.dist>140){act({type:'work',gesture:'slash',amount:1});i.used=true;gestureFX={at:s.elapsed,points:[i.p,p],hit:true};}}
   else if(k==='gem'){const a=gestureAngle(p,955,435),delta=angleDelta(i.angle,a),r=Math.hypot(p.x-955,p.y-435);if(r>40&&r<160&&Math.abs(delta)<1.4){i.angleSum+=delta;gestureTrail.push(p);if(gestureTrail.length>80)gestureTrail.shift();const target=s.easy?4.7:5.6;s.gesture=clamp(Math.abs(i.angleSum)/target,0,.98);if(Math.abs(i.angleSum)>=target){s.gesture=.98;act({type:'work',gesture:'carve',amount:.1});i.used=true;gestureFX={at:s.elapsed,points:gestureTrail.slice(),hit:true};}}i.angle=a;}
   else if(k==='dirt'){const dx=p.x-i.last.x,dir=Math.sign(dx);if(Math.abs(dx)>2){if(i.lastDir&&dir!==i.lastDir)i.travel=0;i.travel+=Math.abs(dx);i.lastDir=dir;if(i.travel>90&&dir!==i.waveDir){i.waveDir=dir;i.travel=0;i.sweeps++;act({type:'work',gesture:'shake',amount:.25});if(i.sweeps>=4){i.used=true;gestureFX={at:s.elapsed,points:[i.p,p],hit:true};}}}}
  }
  if(i.rune&&s.phase==='play'&&s.runeActive){
   let route=runePoints.map(([x,y])=>({x,y})),idx=s.runeIndex%route.length,prev=(idx+route.length-1)%route.length;
   if(segdist(route[prev],route[idx],p)>72&&dist(p,route[idx])>78){act({type:'runeBreak'});i.rune=false;gestureTrail=[];}
   else{gestureTrail.push(p);if(gestureTrail.length>100)gestureTrail.shift();if(segdist(i.last,p,route[idx])<37&&dist(i.last,route[idx])>10)act({type:'rune',index:idx});}
  }
  if(i.valve&&s.phase==='play'){const a=gestureAngle(p,1060,470),delta=angleDelta(i.angle,a);if(Math.abs(delta)<1.4&&Math.hypot(p.x-1060,p.y-470)>45){i.angleSum+=delta;if(Math.abs(i.angleSum)>=.64){if(i.angleSum>0)act({type:'valve'});else for(let j=0;j<4;j++)act({type:'valve'});i.angleSum=0;}}i.angle=a;}
  if(i.spin&&s.phase==='play'){const a=gestureAngle(p,720,471),delta=angleDelta(i.angle,a),r=Math.hypot(p.x-720,p.y-471);if(r>58&&r<200&&Math.abs(delta)<1.5){i.angleSum+=delta;if(Math.abs(i.angleSum)>=.18){act({type:'spin',dir:Math.sign(i.angleSum),amount:Math.abs(i.angleSum)});i.angleSum=0;}}i.angle=a;}
  i.last=p;dirty=true;
 }
 let selectedWord=null;
 function up(e,cancel=false){const i=ptr.get(e.pointerId);if(!i)return;ptr.delete(e.pointerId);const p=point(e),same=i.round===s.round;
  if(i.shield)act({type:'release',which:'shield'});if(i.rune){act({type:'release',which:'rune'});gestureTrail=[];}if(i.pump)act({type:'release',which:'pump',index:i.h.index});
  if(i.trace&&s.phase==='play'){act({type:'reset'});trail=[];}
  if(i.boat){if(!cancel&&same&&s.phase==='play'){const b=Array.from({length:15},(_,k)=>({x:k%5,y:Math.floor(k/5)})).find(g=>dist(p,buoy(g.x,g.y))<90);if(b&&(b.x!==current(s).from.x||b.y!==current(s).from.y))act({type:'dock',x:b.x,y:b.y});}boat=null;}
  if(i.valve&&!cancel&&same&&!i.moved)act({type:'valve'});
  if(i.drag&&drag?.pointer===e.pointerId){const k=drag.key;drag=null;if(!cancel&&same&&s.phase==='play'){const h=at(p);if(h?.kind==='target'){act({type:'offer',id:k});selectedWord=null;}else if(!i.moved){selectedWord=k;}}}
  else if(!cancel&&same&&!i.used&&!i.rune&&!i.shield&&!i.trace&&!i.work&&!i.rub&&!i.boat&&!i.pump&&!i.spin&&!i.valve){if(i.h.kind==='tap'&&!i.moved){act(i.h.action);if(i.h.action.type==='clear'){gestureFX={at:s.elapsed,points:[{x:p.x-30,y:p.y-26},p,{x:p.x+30,y:p.y-32}],hit:true};}}
   else if(i.h.kind==='target'&&selectedWord){act({type:'offer',id:selectedWord});selectedWord=null;}}
  dirty=true;
 }
 function frame(now){if(ended)return;raf=requestAnimationFrame(frame);if(paused||document.hidden){last=now;return;}const dt=clamp((now-last)/1000,0,.25);last=now;const phase=s.phase,r=s.round,old=s.fx,score=s.correct;tick(s,dt);if(s.correct>score)sound('key');
  if(s.round!==r){ptr.clear();drag=null;trail=[];gestureTrail=[];catchIDs.clear();boat=null;selectedWord=null;s.shieldHeld=false;s.runeActive=false;s.pumpHeld=[false,false];dirty=true;}
  if(s.phase!==phase||old!==s.fx)dirty=true;
  const t=s.duration?Math.max(0,Math.ceil(s.duration-s.elapsed))+'s left · 초':Math.floor(s.elapsed)+'s · 초',st=s.id==='oracle'?Math.min(s.round+1,s.rounds.length)+' / '+s.rounds.length:s.correct+' / '+s.total;
  if(t!==oldClock){clock.textContent=t;oldClock=t;}if(st!==oldStatus){progress.textContent=st;oldStatus=st;}
  const animated=['workshop','guardians','overload','gas','curse','lake','cavein'].includes(id)||s.phase==='preview'||s.phase==='settle'||s.phase==='step'||s.phase==='miss'||drag||s.fx||ptr.size;
  if(dirty||animated&&now-lastDraw>=33){render();lastDraw=now;}if(s.done){if(finishAt===null)finishAt=now;if(now-finishAt>=1300)finish(true);}
 }
 function clear(){ptr.clear();drag=null;trail=[];boat=null;selectedWord=null;gestureTrail=[];s.trace=[];s.shieldHeld=false;s.runeActive=false;s.runeUntil=0;s.pumpHeld=[false,false];s.wheelUntil=0;s.wheelTravel=0;}
 function teacher(){if(paused||ended)return;paused=true;clear();pause.hidden=false;}
 function destroy(){if(ended)return;ended=true;cancelAnimationFrame(raf);ro?.disconnect();root.removeEventListener('resize',resize);clear();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',release);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('lostpointercapture',cancel);container.removeEventListener('click',click);try{notes?.close()}catch{}}
 function finish(full=false,skip=false){if(ended)return;const r=result(s,!full);destroy();onFinish(r,skip);}
 function click(e){const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-teacher'))teacher();if(b.hasAttribute('data-finish'))finish(false);if(b.hasAttribute('data-resume')){paused=false;pause.hidden=true;last=performance.now();dirty=true;}if(b.hasAttribute('data-skip'))finish(false,true);}
 const release=e=>up(e),cancel=e=>up(e,true);canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);container.addEventListener('click',click);resize();return {teacher,destroy,finish,timed:!!s.duration,extend(seconds){if(s.duration)s.duration+=seconds;}};
}
return{has,TYPES,spec,create,current,action,tick,result,shieldGood,runeGood,pressureGood,liveWheel,activeColor,activeShape,constellationPoints,runePoints,start};
});
