/* Farmyard Frenzy — deterministic task generation and independent team state. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FarmFrenzy=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const ANIMALS=['cow','pig','sheep','duck'];
const plural={cow:'cows',pig:'pigs',sheep:'sheep',duck:'ducks',apple:'apples',hay:'hay',corn:'corn',watering:'watering cans',carrot:'carrots',book:'books',pencil:'pencils',notebook:'notebooks',backpack:'backpacks',ruler:'rulers',envelope:'envelopes',folder:'folders',briefcase:'bags',coffee:'cups of coffee',papers:'pieces of paper',blanket:'blankets',ballot:'vote cards',placard:'signs',microphone:'microphones',medal:'medals'};
const names={cow:'cow',pig:'pig',sheep:'sheep',duck:'duck',apple:'apple',hay:'hay',corn:'corn',watering:'watering can',carrot:'carrot',book:'book',pencil:'pencil',notebook:'notebook',backpack:'backpack',ruler:'ruler',envelope:'envelope',folder:'folder',briefcase:'bag',coffee:'cup of coffee',papers:'paper',blanket:'blanket',ballot:'vote card',placard:'sign',microphone:'microphone',medal:'medal'};
const STAGES=[
 {id:'farm',title:'The Farm',short:'Farm',ko:'농장',subtitle:'Keep the farm running together.',items:['apple','hay','corn','watering','carrot'],places:['Barn','Pond','Pen','Shed'],landmarks:['Barn','Pond'],sort:['Food basket','Tool shed'],sortGroups:[['apple','hay','corn','carrot'],['watering']],collection:'Cart',switches:[{name:'Farm gate',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Barn door',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Water tap',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'},{name:'Barn light',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'}],receive:'Feed and help the animals.',advance:'The animals are ready for school!'},
 {id:'school',title:'Animal School',short:'School',ko:'학교',subtitle:'Learn together and share the supplies.',items:['book','pencil','notebook','backpack','ruler'],places:['Reading corner','Art corner','Play area','Classroom'],landmarks:['Reading corner','Art corner'],sort:['Shelf','Pencil case'],sortGroups:[['book','notebook','backpack'],['pencil','ruler']],collection:'Teacher’s desk',switches:[{name:'Classroom door',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Classroom light',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'},{name:'Fan',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'},{name:'Cupboard',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'}],receive:'Share school supplies.',advance:'School is finished. Time for work!'},
 {id:'office',title:'Animal Office',short:'Office',ko:'사무실',subtitle:'Work together and deliver the paperwork.',items:['envelope','folder','briefcase','coffee','papers'],places:['Meeting room','Front desk','Break room','Boss’s desk'],landmarks:['Front desk','Meeting room'],sort:['Mail box','Cupboard'],sortGroups:[['envelope','papers'],['folder','briefcase','coffee']],collection:'Front desk',switches:[{name:'Office door',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Computer',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'},{name:'Printer',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'},{name:'Meeting room light',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'}],receive:'Deliver the office supplies.',advance:'Together, the animals can ask for fair treatment!'},
 {id:'government',title:'Government Hill',short:'Government',ko:'시청',subtitle:'Work for fair rights for every animal.',items:['blanket','ballot','placard','microphone','medal'],places:['Town hall','Vote booth','Meeting area','Stage'],landmarks:['Town hall','Vote booth'],sort:['Vote table','Cart'],sortGroups:[['ballot'],['blanket','placard','microphone','medal']],collection:'Big table',switches:[{name:'Town hall door',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Microphone',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'},{name:'Vote booth',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Public lights',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'}],receive:'Share supplies and give everyone a voice.',advance:'Fair treatment for all!'}
];

const koNames={cow:'소',pig:'돼지',sheep:'양',duck:'오리',apple:'사과',hay:'건초',corn:'옥수수',watering:'물뿌리개',carrot:'당근',book:'책',pencil:'연필',notebook:'공책',backpack:'가방',ruler:'자',envelope:'봉투',folder:'파일',briefcase:'가방',coffee:'커피',papers:'종이',blanket:'담요',ballot:'투표 카드',placard:'표지판',microphone:'마이크',medal:'메달'};
const koPlaces={'Barn':'헛간','Pond':'연못','Pen':'우리','Shed':'창고','Food basket':'음식 바구니','Tool shed':'도구 창고','Cart':'수레','Reading corner':'독서 공간','Art corner':'미술 공간','Play area':'놀이 공간','Classroom':'교실','Shelf':'선반','Pencil case':'필통','Teacher’s desk':'선생님 책상','Meeting room':'회의실','Front desk':'안내 데스크','Break room':'휴게실','Boss’s desk':'사장님 책상','Mail box':'우편함','Cupboard':'수납장','Town hall':'시청','Vote booth':'투표소','Meeting area':'모임 장소','Stage':'무대','Vote table':'투표대','Big table':'큰 탁자','Farm gate':'농장 문','Barn door':'헛간 문','Water tap':'수도꼭지','Barn light':'헛간 조명','Classroom door':'교실 문','Classroom light':'교실 조명','Fan':'선풍기','Office door':'사무실 문','Computer':'컴퓨터','Printer':'프린터','Meeting room light':'회의실 조명','Town hall door':'시청 문','Microphone':'마이크','Public lights':'공용 조명'};
const koPlace=s=>koPlaces[s]||s;
const koItem=k=>koNames[k]||names[k];
const koCount=(k,n)=>koItem(k)+(n===1?' 하나': ' '+n+'개');
const objectParticle=s=>s+((s.charCodeAt(s.length-1)-0xac00)%28?'을':'를');
const koAnimalCount=(k,n)=>koItem(k)+' '+n+'마리';

const LEVELS={easy:1,medium:2,hard:3};
const SCHEDULE=['move','deliver','switch','sort','queue','sequence','count','share'];
function rng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function shuffled(list,r){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function join(a){return a.length===0?'':a.length===1?a[0]:a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a[a.length-1];}
function sentence(s){return s.charAt(0).toUpperCase()+s.slice(1)+'.';}
function amount(key,n){if(n===1&&key==='hay')return 'some hay';if(n===1&&key==='papers')return 'a piece of paper';return n===1?('a'+(/^[aeiou]/.test(names[key])?'n':'')+' '+names[key]):(['','one','two','three','four','five','six'][n]||n)+' '+plural[key];}
function place(s){return 'the '+s.toLowerCase();}
function putPrep(label){return /basket|shed|case|cabinet|tray|cart|box|cupboard/i.test(label)?' in ':' on ';}
function buildTask(stageIndex,difficulty,attempt,seed,team=0,forcedKind=null){
 const stage=STAGES[stageIndex],level=Math.min(3,(LEVELS[difficulty]||2));
 // Same objective family and number of actions at the same index for every team,
 // but independent, deterministic shuffles of the animals, objects and locations.
 const kind=forcedKind||SCHEDULE[(attempt+(seed>>>0)%SCHEDULE.length)%SCHEDULE.length];
 const r=rng((seed>>>0) ^ Math.imul(attempt+1,0x9e3779b1) ^ Math.imul(stageIndex+1,0x85ebca6b) ^ Math.imul(team+1,0xc2b2ae35));
 const animals=shuffled(ANIMALS,r),items=shuffled(stage.items,r),places=shuffled(stage.places,r);
 if(stageIndex===0&&(kind==='deliver'||kind==='share')){const k=items.indexOf('watering');items.push(...items.splice(k,1));}
 let pieces=[],targets=[],needs=[],switches=[],landmarks=[],instructions=[],instructionsKo=[],sequence=false;
 let count=0;
 const say=(en,ko)=>{instructions.push(sentence(en));instructionsKo.push(ko);};
 const verb=attempt%2?'Put':'Move';
 const piece=(key,n=1)=>{for(let k=0;k<n;k++)pieces.push({id:'p'+count++,key});};
 const target=(id,label,actor=null)=>targets.push({id,label,actor});
 const need=(key,to,n=1)=>needs.push({key,to,count:n});
 const actorTargets=()=>{shuffled(ANIMALS,r).forEach(a=>target('a-'+a,names[a],a));};
 if(kind==='move'){
  places.slice(0,3).forEach((p,i)=>target('z'+i,p));
  animals.forEach(a=>piece(a));
  for(let i=0;i<level;i++){need(animals[i],'z'+i);say(verb+' the '+animals[i]+' '+(verb==='Put'?'in ':'to ')+place(places[i]),objectParticle(koItem(animals[i]))+' '+koPlace(places[i])+'에 옮기세요.');}
 }else if(kind==='deliver'){
  actorTargets();
  for(let i=0;i<level;i++){piece(items[i]);need(items[i],'a-'+animals[i]);say(attempt%2?'Give '+amount(items[i],1)+' to the '+animals[i]:'Give the '+animals[i]+' '+amount(items[i],1),koItem(animals[i])+'에게 '+koItem(items[i])+' 하나를 주세요.');}
  items.slice(level,Math.min(5,level+2)).forEach(k=>piece(k));
 }else if(kind==='switch'){
  const order=shuffled(stage.switches,r);
  order.forEach((s,i)=>{const initial=r()<.5,required=i<level+1;switches.push({...s,id:'s'+i,initial,value:initial,required});if(required){const v=initial?s.offVerb:s.onVerb;say(v+' the '+s.name.toLowerCase(),objectParticle(koPlace(s.name))+' '+({'Open':'여세요.','Close':'닫으세요.','Turn on':'켜세요.','Turn off':'끄세요.'}[v]));}});
  switches=shuffled(switches,r);
 }else if(kind==='sort'){
  stage.sort.forEach((name,i)=>target('z'+i,name));
  const selected=stage.sortGroups.map(g=>shuffled(g,r));
  // One from each group plus a second/third object from the larger group.
  const keys=[selected[0][0],selected[1][0]];
  const rest=items.filter(k=>!keys.includes(k));
  keys.push(...rest.slice(0,level-1));
  keys.forEach(k=>{piece(k);const g=stage.sortGroups[0].includes(k)?0:1;need(k,'z'+g);});
  for(let i=0;i<2;i++){const group=keys.filter(k=>stage.sortGroups[i].includes(k));say('Put '+join(group.map(k=>'the '+names[k]))+putPrep(stage.sort[i])+place(stage.sort[i]),objectParticle(group.map(koItem).join(', '))+' '+koPlace(stage.sort[i])+'에 넣으세요.');}
  items.filter(k=>!keys.includes(k)).slice(0,1).forEach(k=>piece(k));
 }else if(kind==='queue'){
  const ordinals=['1st','2nd','3rd','4th'];
  ['1st','2nd','3rd','4th'].forEach((label,i)=>target('z'+i,label));
  const order=shuffled([0,1,2,3],r);
  animals.forEach(a=>piece(a));
  for(let i=0;i<level;i++){
    need(animals[i],'z'+order[i]);
    say(attempt%2?'The '+animals[i]+' goes in '+ordinals[order[i]]+' place':'Put the '+animals[i]+' in '+ordinals[order[i]]+' place',objectParticle(koItem(animals[i]))+' '+(order[i]+1)+'번째 자리에 놓으세요.');
  }
 }else if(kind==='sequence'){
  const n=level+1;target('z0',stage.collection);target('z1',stage.sort[0]);
  items.forEach(k=>piece(k));
  sequence=true;
  const labels=[];
  for(let i=0;i<n;i++){need(items[i],'z0');labels.push((i===0?'First':i===n-1?'Finally':'Then')+' put the '+names[items[i]]+putPrep(stage.collection)+place(stage.collection));instructionsKo.push((i===0?'먼저 ':i===n-1?'마지막으로 ':'다음으로 ')+objectParticle(koItem(items[i]))+' '+koPlace(stage.collection)+'에 놓으세요.');}
  instructions=labels.map(sentence);
 }else if(kind==='count'){
  places.slice(0,3).forEach((p,i)=>target('z'+i,p));
  let n=level===3?3:2;piece(animals[0],n);need(animals[0],'z0',n);
  say((attempt%2?'Take ':'Move ')+amount(animals[0],n)+' to '+place(places[0]),koAnimalCount(animals[0],n)+'를 '+koPlace(places[0])+'에 옮기세요.');
  if(level>1){piece(animals[1],2);need(animals[1],'z1',2);say('Move '+amount(animals[1],2)+' to '+place(places[1]),koAnimalCount(animals[1],2)+'를 '+koPlace(places[1])+'에 옮기세요.');}
  piece(animals[2]);piece(animals[3]);
 }else if(kind==='share'){
  actorTargets();
  const n=level===1?2:level===2?3:4;
  const recipients=level===3?animals:animals.slice(0,n);
  const key=stage.id==='government'?(['blanket','ballot'][(team+attempt+seed)%2]):items[0];
  piece(key,n);recipients.forEach(a=>need(key,'a-'+a));
  if(n===4)say('Give each animal '+amount(key,1),'모든 동물에게 '+koItem(key)+' 하나씩 주세요.');
  else recipients.forEach(a=>say('Give the '+a+' '+amount(key,1),koItem(a)+'에게 '+koItem(key)+' 하나 주세요.'));
  piece(items.find(k=>k!==key));
 }
 pieces=shuffled(pieces,r);
 return {stage:stageIndex,kind,instructions,instructionsKo,pieces,targets,switches,landmarks,needs,sequence,placed:[],solved:false};
}
function remaining(task,need){return need.count-task.placed.filter(p=>p.key===need.key&&p.target===need.to).length;}
function totalActions(task){return task.kind==='switch'?task.switches.filter(s=>s.required).length:task.needs.reduce((a,n)=>a+n.count,0);}
function completedActions(task){return task.kind==='switch'?task.switches.filter(s=>s.required&&s.value!==s.initial).length:task.placed.length;}
function drop(task,pieceId,targetId){
 if(task.solved)return {status:'ignored'};
 const p=task.pieces.find(x=>x.id===pieceId);
 if(!p||task.placed.some(x=>x.id===pieceId)||!task.targets.some(t=>t.id===targetId))return {status:'ignored'};
 let need=task.sequence?task.needs.find(n=>remaining(task,n)>0):task.needs.find(n=>n.key===p.key&&n.to===targetId&&remaining(task,n)>0);
 if(!need||need.key!==p.key||need.to!==targetId)return {status:'wrong'};
 task.placed.push({id:p.id,key:p.key,target:targetId});
 task.solved=completedActions(task)===totalActions(task);
 return {status:'ok',complete:task.solved};
}
function toggle(task,id){
 if(task.solved||task.kind!=='switch')return {status:'ignored'};
 const s=task.switches.find(x=>x.id===id);
 if(!s)return {status:'ignored'};
 if(!s.required)return {status:'wrong'};
 if(s.value!==s.initial)return {status:'ignored'};
 s.value=!s.value;task.solved=completedActions(task)===totalActions(task);
 return {status:'ok',complete:task.solved};
}
function game(options={}){
 const num=[1,2,3,4,5,6].includes(+options.teams)?+options.teams:2;
 const duration=[30,60,90,120].includes(+options.duration)?+options.duration:60;
 const rounds=[1,3,5].includes(+options.rounds)?+options.rounds:3;
 const difficulty=LEVELS[options.difficulty]?options.difficulty:'medium';
 const seed=options.seed===undefined?Math.floor(Math.random()*4294967296):options.seed>>>0;
 const g={num,duration,rounds,difficulty,seed,round:1,active:0,ended:false,teams:[]};
 for(let i=0;i<num;i++){g.teams.push({id:i,stage:0,score:0,attempts:[0,0,0,0],task:buildTask(0,difficulty,0,seed,i)});}
 return g;
}
function active(g){return g.teams[g.active];}
function newTask(g,t){t.task=buildTask(t.stage,g.difficulty,t.attempts[t.stage],g.seed,t.id);return t.task;}
function complete(g){
 const t=active(g);if(g.ended||!t.task.solved)return null;
 t.score++;t.attempts[t.stage]++;
 const advanced=t.stage<3&&t.score>=(t.stage+1)*5;
 if(advanced)t.stage++;
 newTask(g,t);
 return {advanced,stage:t.stage,score:t.score};
}
function skip(g){const t=active(g);if(g.ended)return;t.attempts[t.stage]++;newTask(g,t);}
function next(g){if(g.ended)return false;g.active++;if(g.active>=g.num){g.active=0;g.round++;}if(g.round>g.rounds){g.ended=true;g.round=g.rounds;return false;}return true;}
function ranking(g){return g.teams.slice().sort((a,b)=>b.score-a.score||a.id-b.id);}
// Board geometry in percentage units. The centre lane (35%–65%) is
// reserved for the typewriter and paper; only held objects may cross it.
function flankLayout(n,kind){
 const rects=[];
 const counts=[Math.ceil(n/2),Math.floor(n/2)];
 for(let side=0;side<2;side++){
  const count=counts[side],start=side===0?2:67,span=31;
  if(!count)continue;
  if(kind==='piece'&&n>4){
   const rows=Math.ceil(count/2);
   for(let row=0;row<rows;row++){
    const cols=Math.min(2,count-row*2);
    const y=rows===1?74:63.5+row*23;
    for(let i=0;i<cols;i++){
     const x=start+span*(i+.5)/cols;
     rects.push([x,y,Math.min(14,span/cols-1.8),21]);
    }
   }
  }else{
   const w=Math.min(kind==='zone'&&count===1?22:14,span/count-1.8);
   const y=kind==='zone'?26:kind==='switch'?52:75;
   const h=kind==='zone'?43:kind==='switch'?68:35;
   for(let i=0;i<count;i++)rects.push([start+span*(i+.5)/count,y,w,h]);
  }
 }
 return rects;
}
return {ANIMALS,STAGES,LEVELS,SCHEDULE,names,plural,buildTask,flankLayout,remaining,totalActions,completedActions,drop,toggle,game,active,complete,skip,next,ranking};
});
