/* Original Animal Olympics. Shared deterministic event plans, independent team state. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OlympicsCore=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=800,H=500,clamp=(x,min,max)=>Math.max(min,Math.min(max,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const rnd=seed=>{let s=seed>>>0;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}};
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COLORS=[{en:'red',ko:'빨간색',hex:'#e96c67'},{en:'blue',ko:'파란색',hex:'#5aace1'},{en:'green',ko:'초록색',hex:'#65be82'},{en:'yellow',ko:'노란색',hex:'#f4ca57'},{en:'purple',ko:'보라색',hex:'#ac8bdd'}];
const DIRECTIONS=[{en:'left',ko:'왼쪽',x:-1,y:0},{en:'right',ko:'오른쪽',x:1,y:0},{en:'up',ko:'위',x:0,y:-1},{en:'down',ko:'아래',x:0,y:1}];
const EVENTS=[
 ['penguin','Penguin Lookout','펭귄 전망대','Penguin','펭귄','Turn your head','고개를 돌려요','Swipe from the penguin’s head in the requested direction.','펭귄의 머리에서 지시된 방향으로 밀어요.','ice'],
 ['giraffe','Treetop Challenge','나무 꼭대기 도전','Giraffe','기린','Bend your neck','목을 굽혀요','Drag from the giraffe’s head to the requested fruit or leaf.','기린의 머리에서 알맞은 과일이나 잎으로 끌어요.','orchard'],
 ['buffalo','Shoulder Lift','어깨 들기','Buffalo','물소','Raise your shoulders','어깨를 들어요','Hold the weight to lift it. Release at the requested height.','추를 길게 눌러 높이고 지시된 높이에서 놓아요.','weights'],
 ['monkey','Jungle Catch','정글 열매 잡기','Monkey','원숭이','Wave your arms','팔을 흔들어요','Drag the monkey left or right to catch only the requested fruit.','원숭이를 좌우로 끌어 지시된 과일만 잡아요.','jungle'],
 ['seal','Seal Symphony','물개 교향곡','Seal','물개','Clap your hands','손뼉을 쳐요','Tap the flippers the requested number of times, then stop.','지시된 횟수만큼 지느러미를 누르고 멈춰요.','coast'],
 ['gorilla','Gorilla Power','고릴라 힘 대결','Gorilla','고릴라','Beat your chest','가슴을 두드려요','Tap the chest quickly to ring the bell.','가슴을 빠르게 눌러 종을 울려요.','gym'],
 ['cat','Cat Stretch','고양이 스트레칭','Cat','고양이','Arch your back','등을 둥글게 구부려요','Trace the requested arch from its start to the end without lifting.','손을 떼지 않고 지시된 곡선을 끝까지 따라 그려요.','garden'],
 ['crocodile','Crocodile Slalom','악어 물길 경주','Crocodile','악어','Wiggle your hips','엉덩이를 흔들어요','Drag the crocodile through the gates named in the instruction.','악어를 끌어 지시된 문을 차례로 통과해요.','river'],
 ['camel','Camel Hurdles','낙타 장애물 경주','Camel','낙타','Bend your knees','무릎을 굽혀요','Hold the camel to crouch under bars. Release to leap over hurdles.','낙타를 눌러 막대 아래로 가고, 손을 떼어 장애물을 뛰어넘어요.','desert'],
 ['donkey','Donkey Kick','당나귀 공차기','Donkey','당나귀','Kick your legs','다리를 차요','Drag from the ball toward the named target, then release to kick.','공에서 지시된 표적 쪽으로 끌고 손을 떼어 차요.','football'],
 ['elephant','Elephant Stomp','코끼리 발구르기','Elephant','코끼리','Stomp your feet','발을 굴러요','Tap only the requested pads before they disappear.','발판이 사라지기 전에 지시된 색만 눌러요.','savanna'],
 ['parrot','Toe Tap','앵무새 발가락 연주','Parrot','앵무새','Move your toes','발가락을 움직여요','Play the coloured keys in the order shown in English.','영어 지시 순서대로 색 건반을 눌러요.','music']
].map(([id,name,ko,animal,animalKo,action,actionKo,how,howKo,venue])=>({id,name,ko,animal,animalKo,action,actionKo,how,howKo,venue}));
const BY_ID=Object.fromEntries(EVENTS.map(e=>[e.id,e]));
const LEVELS={easy:{n:5,time:22,threshold:62,gesture:36,colors:3},medium:{n:6,time:24,threshold:49,gesture:46,colors:4},hard:{n:7,time:26,threshold:38,gesture:58,colors:5}};
const FRUITS=[{en:'apple',plural:'apples',ko:'사과',color:0},{en:'banana',plural:'bananas',ko:'바나나',color:3},{en:'leaf',plural:'leaves',ko:'잎',color:2},{en:'berry',plural:'berries',ko:'베리',color:4}];
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function schedule(count,seed){const r=rnd(seed),out=[];while(out.length<count){let bag=shuffle(EVENTS.map(e=>e.id),r);if(out.at(-1)===bag[0])[bag[0],bag[1]]=[bag[1],bag[0]];out.push(...bag)}return out.slice(0,count)}
function makePlan(id,level='easy',seed=1){
 if(!BY_ID[id]||!LEVELS[level])throw Error('Unknown event');
 const r=rnd(seed),d=LEVELS[level],n=['seal','buffalo','gorilla'].includes(id)?d.n-1:d.n,steps=[],colors=COLORS.slice(0,d.colors),colorIds=colors.map((_,i)=>i);
 let time=d.time,goal=n,stream=null;
 for(let i=0;i<n;i++){
  switch(id){
   case 'penguin':{let dirs=level==='easy'?[0,1,2]:[0,1,2,3];let a=pick(dirs,r);if(i&&a===steps[i-1].dirs.at(-1))a=dirs[(dirs.indexOf(a)+1)%dirs.length];steps.push({dirs:(level==='hard'||level==='medium'&&i%2===1)?[a,pick(dirs.filter(x=>x!==a),r)]:[a]});break}
   case 'giraffe':{let types=level==='easy'?[0,1,2]:[0,1,2,3],order=shuffle(types,r);steps.push({items:order,fruit:pick(order,r),count:level==='hard'?2:1,high:level==='medium'||level==='hard'?r()<.5:null});break}
   case 'buffalo':steps.push({height:Math.floor(r()*3)});break;
   case 'seal':steps.push({count:2+Math.floor(r()*(level==='easy'?3:level==='medium'?4:5)),pace:level==='easy'?'any':r()<.5?'slow':'quick'});break;
   case 'gorilla':steps.push({count:(level==='easy'?11:level==='medium'?15:19)+Math.floor(r()*5)});break;
   case 'cat':steps.push({high:r()<.5,reverse:level==='easy'?false:r()<.5});break;
   case 'crocodile':steps.push({lane:i===0?Math.floor(r()*2):1-steps[i-1].lane,col:pick(colorIds,r),other:pick(colorIds,r)});if(steps[i].other===steps[i].col)steps[i].other=(steps[i].other+1)%colors.length;break;
   case 'camel':steps.push({crouch:i===0?true:r()<.5});break;
   case 'donkey':steps.push({order:shuffle(colorIds,r),target:pick(colorIds,r)});break;
   case 'parrot':{const len=level==='easy'?3:level==='medium'?4:5;steps.push({seq:Array.from({length:len},()=>pick(colorIds,r))});break}
  }
 }
 if(id==='seal')time=level==='easy'?24:level==='medium'?27:32;
 if(id==='gorilla')time=level==='easy'?22:level==='medium'?25:28;
 if(id==='monkey'){
  time=level==='easy'?19:level==='medium'?22:24;
  const target=level==='easy'?0:pick([0,1,3],r),spacing=level==='easy'?1.19:level==='medium'?.98:.79,fall=level==='easy'?2.45:level==='medium'?2.05:1.7,total=Math.ceil(time/spacing)+3;
  stream={target,items:Array.from({length:total},(_,i)=>({i,start:.45+i*spacing,fall,lane:Math.floor(r()*3),fruit:i%3===1?pick([0,1,3].filter(x=>x!==target),r):target}))};goal=level==='easy'?6:level==='medium'?8:10;
 }
 if(id==='elephant'){
  time=level==='easy'?18:level==='medium'?20:22;
  const target=pick(colorIds,r),total=50,window=level==='easy'?2.15:level==='medium'?1.62:1.22;
  stream={target,window,items:Array.from({length:total},(_,i)=>{const cells=shuffle(Array.from({length:8},(_,j)=>j),r).slice(0,level==='easy'?4:level==='medium'?5:6);return {i,pads:cells.map((cell,j)=>({cell,col:j===0?target:pick(colorIds.filter(c=>c!==target),r)}))}})};goal=level==='easy'?8:level==='medium'?10:12;
 }
 if(id==='camel'){
  time=level==='easy'?24:level==='medium'?25:27;goal=level==='easy'?6:level==='medium'?8:10;
  const spacing=level==='easy'?2.35:level==='medium'?1.86:1.62;
  stream={speed:level==='easy'?205:level==='medium'?242:278,window:level==='easy'?.84:level==='medium'?.66:.52,cross:Array.from({length:35},(_,i)=>({i,t:2.65+i*spacing,crouch:i===0||r()<.48}))};
 }
 return {id,level,seed,time,goal,steps,stream,d};
}
function makeStation(plan){
 const id=plan.id;
 const s={plan,id,elapsed:0,score:0,errors:0,index:0,sub:0,done:false,finishedAt:null,nextAt:0,advancePending:false,
  feedback:null,pressed:null,tapCount:0,taps:[],sealDue:0,charge:0,lean:0,lane:1,pos:{x:400,y:420},seen:new Set(),hitPads:new Set(),path:[],pathIndex:0,ball:null,gesture:null,stomp:null,actionUntil:0,animalX:400,lastX:400,releasedAt:-99,course:0,slowUntil:0,camelHit:null,wave:0,waveAt:.35,waveNext:0,pose:0,poseTarget:0};
 if(id==='crocodile')s.pos={x:400,y:421};
 return s;
}
function feedback(s,ok,x=400,y=210,label){s.feedback={ok,x,y,label:label||(ok?'Great!':'Try again!'),until:s.elapsed+.46};s.actionUntil=s.elapsed+.26}
function finish(s){if(s.done)return;s.done=true;s.finishedAt=s.completedAt??s.elapsed;s.pressed=null;s.gesture=null}
function advance(s){s.index++;s.sub=0;s.tapCount=0;s.taps=[];s.sealDue=0;s.charge=0;s.path=[];s.pathIndex=0;s.pressed=null;s.gesture=null;s.advancePending=false;s.nextAt=0;if(s.index>=s.plan.steps.length)finish(s)}
function mark(s,ok,x,y,{progress=true,delay=.26,label}={}){
 if(s.done)return false;
 if(ok)s.score++;else s.errors++;
 feedback(s,ok,x,y,label);
 if(ok&&s.score>=s.plan.goal){s.completedAt=s.elapsed;finish(s);return true}
 if(progress&&ok){s.advancePending=true;s.nextAt=s.elapsed+delay}
 else if(progress){s.nextAt=s.elapsed+.23}
 return ok;
}
function stage(s){return s.plan.steps[Math.min(s.index,s.plan.steps.length-1)]}
function fruitPositions(step){
 // Two rows of spatially different fruit. Both rows include the requested type.
 const result=[];for(let row=0;row<2;row++)step.items.forEach((fruit,i)=>result.push({fruit,row,x:335+i*135+(step.items.length===3?45:0),y:row===0?115:276,key:row+'-'+i}));return result
}
function archPoints(high,reverse){let pts=Array.from({length:19},(_,i)=>{let t=i/18;return{x:75+345*t,y:360-(high?218:113)*Math.sin(Math.PI*t)}});return reverse?pts.reverse():pts}
const targetPositions=order=>order.map((col,i)=>({col,x:145+(order.length===3?255:order.length===4?170:128)*i,y:108+(i%2)*92}));
const padPos=cell=>({x:150+(cell%4)*166,y:240+Math.floor(cell/4)*136});
const colorName=c=>COLORS[c].en, cKo=c=>COLORS[c].ko;
const fmt=(en,ko)=>({en,ko});
function prompt(s){
 if(s.done)return fmt('Event complete!','경기 완료!');
 const p=s.plan,t=stage(s),n=s.sub;
 switch(s.id){
  case 'penguin':return fmt('Turn your head '+t.dirs.map(i=>DIRECTIONS[i].en).join(', then ')+'.','고개를 '+t.dirs.map(i=>DIRECTIONS[i].ko).join(', 그다음 ')+'로 돌려요.');
  case 'giraffe':{let fruit=FRUITS[t.fruit];if(t.count===2)return fmt('Pick the '+(t.high?'high':'low')+' '+fruit.en+', then the '+(t.high?'low':'high')+' one.',(t.high?'높은 곳':'낮은 곳')+'의 '+fruit.ko+', 그다음 '+(t.high?'낮은 곳':'높은 곳')+'의 것을 잡아요.');return fmt('Reach for the '+(t.high===null?'':t.high?'high ':'low ')+fruit.en+'.',(t.high===null?'':t.high?'높은 곳의 ':'낮은 곳의 ')+fruit.ko+'를 잡아요.')}
  case 'buffalo':return fmt('Raise your shoulders to '+['low','middle','high'][t.height]+'.','어깨를 '+['낮게','중간까지','높게'][t.height]+' 들어요.');
  case 'monkey':return fmt('Catch the '+FRUITS[p.stream.target].plural+'.',''+FRUITS[p.stream.target].ko+'만 잡아요.');
  case 'seal':return fmt('Clap '+t.count+' times'+(t.pace==='any'?'':t.pace==='slow'?' slowly':' quickly')+'.','손뼉을 '+t.count+'번 '+(t.pace==='any'?'':t.pace==='slow'?'천천히 ':'빠르게 ')+'쳐요.');
  case 'gorilla':return fmt('Beat your chest '+t.count+' times!','가슴을 '+t.count+'번 두드려요!');
  case 'cat':return fmt('Arch '+(t.high?'high':'low')+(t.reverse?', right to left':', left to right')+'.',(t.high?'높은':'낮은')+' 곡선을 '+(t.reverse?'오른쪽에서 왼쪽':'왼쪽에서 오른쪽')+'으로 그려요.');
  case 'crocodile':return fmt('Wiggle '+(t.lane?'right':'left')+' through the '+colorName(t.col)+' gate.',(t.lane?'오른쪽':'왼쪽')+'의 '+cKo(t.col)+' 문을 지나가요.');
  case 'camel':{const f=p.stream.cross.find(o=>!s.seen.has(o.i));return f?f.crouch?fmt('Bend your knees — hold under the bar!','무릎을 굽혀 막대 아래로 지나가요!'):fmt('Hold, then release to jump!','눌렀다가 손을 떼어 뛰어요!'):fmt('Finish line!','결승선!')}
  case 'donkey':return fmt('Kick the ball at the '+colorName(t.target)+' target.','공을 '+cKo(t.target)+' 표적으로 차요.');
  case 'elephant':return fmt('Stomp on the '+colorName(p.stream.target)+' pads only!',''+cKo(p.stream.target)+' 발판만 밟아요!');
  case 'parrot':return fmt('Tap '+t.seq.map(colorName).join(' → ')+'.',t.seq.map(cKo).join(' → ')+' 순서대로 눌러요.');
 }
}
function getFruit(s){return s.plan.stream.items.filter(o=>s.elapsed>=o.start&&s.elapsed<=o.start+o.fall+0.1&&!s.seen.has(o.i)).map(o=>({...o,x:170+230*o.lane,y:70+340*clamp((s.elapsed-o.start)/o.fall,0,1)}))}
function getPads(s){const o=s.plan.stream.items[s.wave];return o&&s.elapsed>=s.waveAt&&!s.waveNext?{...o,start:s.waveAt,end:s.waveAt+s.plan.stream.window,pads:o.pads.map(p=>({...p,...padPos(p.cell),key:o.i+'-'+p.cell}))}:null}
function nextWave(s){s.wave++;s.waveAt=s.elapsed+.16;s.waveNext=0}
function liftRate(p){return p.level==='hard'?.67:p.level==='medium'?.58:.51}
function liftTolerance(p){return p.level==='easy'?.105:p.level==='medium'?.082:.063}
function sealWait(t){return t.pace==='slow'?.88:.60}
function step(s,dt){
 if(s.done)return;s.elapsed=Math.min(s.plan.time,s.elapsed+Math.max(0,dt));
 const p=s.plan;
 if(s.advancePending&&s.elapsed>=s.nextAt){advance(s);if(s.done)return}
 const t=stage(s);
 if(s.id==='buffalo'&&s.pressed&&!s.advancePending)s.charge=Math.min(1.08,s.charge+dt*liftRate(p));
 if(s.id==='seal'&&s.sealDue&&s.elapsed>=s.sealDue&&!s.advancePending){
  const gaps=s.taps.slice(1).map((v,i)=>v-s.taps[i]),avg=gaps.length?gaps.reduce((a,b)=>a+b,0)/gaps.length:0;
  const pace=t.pace==='any'||t.pace==='slow'&&avg>=.38||t.pace==='quick'&&avg<=.34;
  const ok=s.tapCount===t.count&&pace;s.sealDue=0;mark(s,ok,400,245,{label:ok?'Great rhythm!':s.tapCount!==t.count?'Count again!':'Try the rhythm!'});if(!ok){s.tapCount=0;s.taps=[]}
 }
 if(s.id==='monkey'){
  for(const o of p.stream.items){
   if(s.seen.has(o.i)||s.elapsed<o.start+o.fall*.63)continue;
   const caught=s.lane===o.lane&&s.elapsed<=o.start+o.fall+.025;
   if(caught){s.seen.add(o.i);mark(s,o.fruit===p.stream.target,170+230*o.lane,390,{progress:false,label:o.fruit===p.stream.target?'Caught!':'Wrong fruit!'});if(s.done)return}
   else if(s.elapsed>o.start+o.fall){s.seen.add(o.i);if(o.fruit===p.stream.target)mark(s,false,170+230*o.lane,400,{progress:false,label:'Missed!'})}
  }
 }
 if(s.id==='camel'){
  s.course+=dt*(s.elapsed<s.slowUntil?.46:1);
  for(const o of p.stream.cross){
   if(s.seen.has(o.i)||s.course<o.t)continue;
   s.seen.add(o.i);
   const since=s.elapsed-s.releasedAt,ok=o.crouch?!!s.pressed:!s.pressed&&since>=0&&since<=p.stream.window;
   s.camelHit={ok,until:s.elapsed+.38};if(!ok)s.slowUntil=s.elapsed+.85;
   mark(s,ok,230,320,{progress:false,label:ok?'Clear!':'Oops!'});if(s.done)return;
  }
 }
 if(s.id==='cat'){const target=s.pressed?Math.sin(Math.PI*s.pathIndex/18)*(t.high?1:.43):s.actionUntil>s.elapsed?(t.high?.85:.38):0;s.pose+=(target-s.pose)*Math.min(1,dt*15)}
 if(s.id==='donkey'&&s.ball&&s.elapsed>=s.ball.end){
  let b=s.ball;s.ball=null;mark(s,b.hit,b.x,b.y,{label:b.hit?'Goal!':'Miss!'});
 }
 if(s.id==='elephant'){
  if(s.waveNext&&s.elapsed>=s.waveNext)nextWave(s);
  else if(!s.waveNext&&s.elapsed>=s.waveAt+p.stream.window){mark(s,false,400,360,{progress:false,label:'Missed!'});nextWave(s)}
 }
 if(s.elapsed>=p.time)finish(s)
}
const inRect=(x,y,a,b,w,h)=>x>=a&&x<=a+w&&y>=b&&y<=b+h;
const circle=(x,y,c,r)=>Math.hypot(x-c.x,y-c.y)<=r;
function startInput(s,x,y,id=0){
 if(s.done||s.advancePending||s.elapsed<s.nextAt||s.pressed)return false;
 const p=s.plan,t=stage(s),pt={x,y,id},e=s.elapsed;
 switch(s.id){
  case 'penguin':if(!inRect(x,y,245,115,310,315))return false;s.pressed=pt;return true;
  case 'giraffe':if(!inRect(x,y,25,85,245,350))return false;s.pressed=pt;s.gesture=pt;return true;
  case 'buffalo':if(!inRect(x,y,90,155,445,325))return false;s.pressed=pt;s.charge=0;return true;
  case 'monkey':s.pressed=pt;s.lane=clamp(Math.round((x-170)/230),0,2);return true;
  case 'seal':if(!inRect(x,y,135,180,530,285))return false;s.tapCount++;s.taps.push(e);s.sealDue=e+sealWait(t);s.actionUntil=e+.22;return true;
  case 'gorilla':if(!inRect(x,y,160,180,480,265)){mark(s,false,x,y,{progress:false,label:'Tap the chest!'});return false}s.tapCount++;s.actionUntil=e+.14;if(s.tapCount>=t.count)mark(s,true,400,180,{label:'Ding!'});return true;
  case 'cat':{let a=archPoints(t.high,t.reverse);if(!circle(x,y,a[0],45)){mark(s,false,x,y,{progress:false,label:'Start at the arrow!'});return false}s.pressed=pt;s.path=[pt];s.pathIndex=0;s.traceBroken=false;return true}
  case 'crocodile':if(!circle(x,y,s.pos,100))return false;s.pressed=pt;s.gesture=pt;return true;
  case 'camel':if(!inRect(x,y,25,130,740,345))return false;s.pressed=pt;return true;
  case 'donkey':if(s.ball||!circle(x,y,{x:400,y:415},80))return false;s.pressed=pt;s.gesture=pt;return true;
  case 'elephant':{let o=getPads(s);if(!o)return false;let pad=o.pads.find(p=>circle(x,y,p,68));if(!pad||s.hitPads.has(pad.key))return false;s.hitPads.add(pad.key);s.stomp={x:pad.x,y:pad.y,until:e+.4};mark(s,pad.col===p.stream.target,pad.x,pad.y,{progress:false,label:pad.col===p.stream.target?'Stomp!':'Wrong colour!'});if(pad.col===p.stream.target&&!s.done)s.waveNext=e+.19;return true}
  case 'parrot':{const keys=parrotKeys(p),i=keys.findIndex(k=>inRect(x,y,k.x,k.y,k.w,k.h));if(i<0)return false;s.lean=i;s.actionUntil=e+.22;if(i===t.seq[s.sub]){s.sub++;feedback(s,true,x,y,'Nice!');if(s.sub===t.seq.length)mark(s,true,x,y,{label:'Perfect pattern!'});}else{mark(s,false,x,y,{progress:false});s.nextAt=e+.25}return true}
 }
 return false;
}
function moveInput(s,x,y,id=0){
 if(!s.pressed||s.pressed.id!==id||s.done||s.advancePending)return;
 const t=stage(s);s.gesture={x,y};if(s.id==='monkey')s.lane=clamp(Math.round((x-170)/230),0,2);
 if(s.id==='cat'){
  const pts=archPoints(t.high,t.reverse),old=s.path.at(-1)||s.pressed,dx=x-old.x,dy=y-old.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/12));
  for(let i=1;i<=n;i++){
   const point={x:old.x+dx*i/n,y:old.y+dy*i/n},tol=s.plan.d.threshold*.78;
   const next=pts.slice(Math.max(0,s.pathIndex-1),Math.min(pts.length,s.pathIndex+4));
   if(next.every(o=>dist(point,o)>tol)){s.traceBroken=true;break}
   while(s.pathIndex<pts.length-1&&dist(point,pts[s.pathIndex+1])<tol)s.pathIndex++;
  }
  s.path.push({x,y});if(s.path.length>220)s.path.shift();
 }
 if(s.id==='crocodile'){
  s.pos={x:clamp(x,65,735),y:clamp(y,95,435)};
  const centers=[{x:190,y:170},{x:610,y:170}];if(s.pos.y<215){
   let i=centers.findIndex(c=>circle(x,y,c,115));if(i>=0){let ok=i===t.lane;s.pos={x:400,y:421};s.pressed=null;s.gesture=null;mark(s,ok,x,y,{label:ok?'Gate cleared!':'Other gate!'})}
  }
 }
}
function endInput(s,x,y,id=0,cancel=false){
 if(!s.pressed||s.pressed.id!==id)return;
 const a=s.pressed,t=stage(s);s.pressed=null;
 if(cancel){s.gesture=null;if(s.id==='buffalo')s.charge=0;if(s.id==='cat'){s.path=[];s.pathIndex=0}return}
 if(s.done||s.advancePending)return;
 switch(s.id){
  case 'penguin':{let dx=x-a.x,dy=y-a.y;if(Math.hypot(dx,dy)<s.plan.d.gesture){mark(s,false,x,y,{progress:false,label:'Swipe!'});break}let dir=Math.abs(dx)>Math.abs(dy)?dx<0?0:1:dy<0?2:3;s.lean=dir+1;const ok=dir===t.dirs[s.sub];if(ok){s.sub++;feedback(s,true,x,y,'Nice!');if(s.sub===t.dirs.length)mark(s,true,x,y)}else mark(s,false,x,y,{progress:false});break}
  case 'giraffe':{let obj=fruitPositions(t).find(o=>circle(x,y,o,62));let key=s.index+':'+obj?.key;if(!obj||s.seen.has(key)){mark(s,false,x,y,{progress:false,label:'Try another!'})}else{let ok=obj.fruit===t.fruit&&(t.high===null||!t.high&&obj.row===1||t.high&&obj.row===0);
   // The second hard-mode object is in the other row; its instruction names both rows.
   if(t.count===2&&s.sub===1)ok=obj.fruit===t.fruit&&(t.high?obj.row===1:obj.row===0);
   if(ok){s.seen.add(key);s.sub++;feedback(s,true,x,y,'Picked!');if(s.sub>=t.count)mark(s,true,x,y)}else mark(s,false,x,y,{progress:false})}break}
  case 'buffalo':{let value=s.charge,center=[.22,.53,.84][t.height],tol=liftTolerance(s.plan);mark(s,Math.abs(value-center)<=tol,610,340-value*240,{label:Math.abs(value-center)<=tol?'Balanced!':'Try the height!'}) ;s.charge=0;break}
  case 'cat':{let pts=archPoints(t.high,t.reverse);let ok=!s.traceBroken&&s.pathIndex>=pts.length-2&&dist({x,y},pts.at(-1))<45;mark(s,ok,x,y,{label:ok?'Lovely stretch!':'Follow the curve!'});if(!ok){s.path=[];s.pathIndex=0}break}
  case 'crocodile':s.pos={x:400,y:421};break;
  case 'camel':s.releasedAt=s.elapsed;s.actionUntil=s.elapsed+s.plan.stream.window;break;
  case 'donkey':{let dx=x-400,dy=y-415,mag=Math.hypot(dx,dy);if(mag<42||dy>-20){mark(s,false,400,410,{progress:false,label:'Aim up!'}) ;break}
   let opts=targetPositions(t.order), candidates=opts.map(o=>({...o,error:Math.abs((o.x-400)*dy-(o.y-415)*dx)/mag,forward:(o.x-400)*dx+(o.y-415)*dy})).filter(o=>o.forward>0).sort((a,b)=>a.error-b.error);
   let best=candidates[0],tol=s.plan.level==='easy'?80:s.plan.level==='medium'?64:52,found=best&&best.error<tol;let dest=found?best:{x:clamp(400+dx/mag*360,30,770),y:clamp(415+dy/mag*360,30,390)};s.ball={x:dest.x,y:dest.y,start:s.elapsed,end:s.elapsed+.32,hit:!!found&&best.col===t.target};s.actionUntil=s.elapsed+.35;break}
 }
 s.gesture=null;
}
function parrotKeys(p){const n=p.d.colors,w=Math.min(145,660/n-12),width=n*(w+12)-12;return Array.from({length:n},(_,i)=>({x:(800-width)/2+i*(w+12),y:320,w,h:142,col:i}))}
function compare(a,b){
 const af=a.score>=a.plan.goal,bf=b.score>=b.plan.goal;
 if(af!==bf)return af?0:1;
 if(af&&bf){const at=a.finishedAt??a.elapsed,bt=b.finishedAt??b.elapsed;if(Math.abs(at-bt)>.00001)return at<bt?0:1;return null}
 if(a.score!==b.score)return a.score>b.score?0:1;
 if(a.errors!==b.errors)return a.errors<b.errors?0:1;
 return null;
}
function raceResult(stations){
 const a=stations[0],b=stations[1];
 if(a.score>=a.plan.goal||b.score>=b.plan.goal||a.done&&b.done)return {winner:compare(a,b),completed:a.score>=a.plan.goal||b.score>=b.plan.goal};
 return null
}
return {W,H,clamp,rnd,shuffle,COLORS,DIRECTIONS,FRUITS,EVENTS,BY_ID,LEVELS,schedule,makePlan,makeStation,prompt,step,startInput,moveInput,endInput,compare,raceResult,liftRate,liftTolerance,sealWait,stage,fruitPositions,archPoints,targetPositions,getFruit,getPads,parrotKeys,padPos};
});
