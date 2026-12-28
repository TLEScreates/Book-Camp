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
 {id:'government',title:'Capital Hill',short:'Capital Hill',ko:'의사당',subtitle:'Work for fair rights for every animal.',items:['blanket','ballot','placard','microphone','medal'],places:['Town hall','Vote booth','Meeting area','Stage'],landmarks:['Town hall','Vote booth'],sort:['Vote table','Cart'],sortGroups:[['ballot'],['blanket','placard','microphone','medal']],collection:'Big table',switches:[{name:'Town hall door',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Microphone',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'},{name:'Vote booth',on:'Open',off:'Closed',onVerb:'Open',offVerb:'Close',icon:'gate'},{name:'Public lights',on:'On',off:'Off',onVerb:'Turn on',offVerb:'Turn off',icon:'switch'}],receive:'Share supplies and give everyone a voice.',advance:'Fair treatment for all!'}
];

const koNames={cow:'소',pig:'돼지',sheep:'양',duck:'오리',apple:'사과',hay:'건초',corn:'옥수수',watering:'물뿌리개',carrot:'당근',book:'책',pencil:'연필',notebook:'공책',backpack:'가방',ruler:'자',envelope:'봉투',folder:'파일',briefcase:'가방',coffee:'커피',papers:'종이',blanket:'담요',ballot:'투표 카드',placard:'표지판',microphone:'마이크',medal:'메달'};
const koPlaces={'Barn':'헛간','Pond':'연못','Pen':'우리','Shed':'창고','Food basket':'음식 바구니','Tool shed':'도구 창고','Cart':'수레','Reading corner':'독서 공간','Art corner':'미술 공간','Play area':'놀이 공간','Classroom':'교실','Shelf':'선반','Pencil case':'필통','Teacher’s desk':'선생님 책상','Meeting room':'회의실','Front desk':'안내 데스크','Break room':'휴게실','Boss’s desk':'사장님 책상','Mail box':'우편함','Cupboard':'수납장','Town hall':'시청','Vote booth':'투표소','Meeting area':'모임 장소','Stage':'무대','Vote table':'투표대','Big table':'큰 탁자','Farm gate':'농장 문','Barn door':'헛간 문','Water tap':'수도꼭지','Barn light':'헛간 조명','Classroom door':'교실 문','Classroom light':'교실 조명','Fan':'선풍기','Office door':'사무실 문','Computer':'컴퓨터','Printer':'프린터','Meeting room light':'회의실 조명','Town hall door':'시청 문','Microphone':'마이크','Public lights':'공용 조명'};
const koPlace=s=>koPlaces[s]||s;
const koItem=k=>koNames[k]||names[k];
const koCount=(k,n)=>koItem(k)+(n===1?' 하나': ' '+n+'개');
const objectParticle=s=>s+((s.charCodeAt(s.length-1)-0xac00)%28?'을':'를');
const koAnimalCount=(k,n)=>koItem(k)+' '+n+'마리';

// A task contains independent instruction lines, each linked to its own actions.
// The same score always selects the same family/complexity, with different nouns
// and permutations per team. A fresh heat replaces unfinished tasks, not scores.
const LEVELS=5, MODES={1:2,2:4,3:6}, SCHEDULE=['move','touch','give','switch','collect','count','position','sort','sequence','match','queue','mixed'];
function rng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function shuffled(list,r){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const rotate=(a,n)=>a.map((_,i)=>a[(i+n)%a.length]);
const levelOf=score=>Math.min(5,1+Math.floor(score/5));
const stageOf=level=>Math.min(3,level-1);
const amount=(k,n)=>n===1?(k==='hay'?'some hay':k==='papers'?'a piece of paper':(/^[aeiou]/.test(names[k])?'an ':'a ')+names[k]):(['','one','two','three','four'][n]||n)+' '+plural[k];
const the=k=>'the '+names[k];
const preposition=label=>/desk|table|shelf|stage/i.test(label)?'on':'in';
const hint=(...words)=>[...new Set(words.filter(Boolean))].join(' · ');
function buildTask(level,score,seed,team=0,variant=0,forcedKind=null){
 level=Math.max(1,Math.min(5,level));const stageIndex=stageOf(level),stage=STAGES[stageIndex];
 const pool=level===1?['move','touch','give','switch','collect','sort']:level===2?['count','position','queue','match','move','touch','give','switch','collect','sort']:SCHEDULE;
 const kind=forcedKind||pool[(score+(seed>>>0)%pool.length)%pool.length];
 const common=rng((seed>>>0)^Math.imul(score+1,0x9e3779b1)^Math.imul(variant+1,0x85ebca6b));
 const r=rng((seed>>>0)^Math.imul(score+1,0x85ebca6b)^Math.imul(variant+1,0x9e3779b1)^Math.imul(team+1,0xc2b2ae35));
 const animals=rotate(shuffled(ANIMALS,common),team%4);
 const items=rotate(shuffled(stage.items,common),team%5);
 const places=rotate(shuffled(stage.places,common),team%4);
 const n=[0,1,2,2,3,4][level],pieces=[],targets=[],switches=[],steps=[];
 const addPiece=(key,count=1)=>{for(let j=0;j<count;j++)pieces.push({id:'p'+pieces.length,key,used:false});};
 const zone=(id,label,extra={})=>{if(!targets.some(z=>z.id===id))targets.push({id,label,...extra});return id;};
 const action=(kind,key,to=null,left=1)=>({kind,key,to,left,total:left});
 const say=(text,ko,actions)=>steps.push({id:'st'+steps.length,text:text+'.',hint:ko,actions});
 const actors=()=>animals.forEach(a=>zone('a-'+a,names[a],{actor:a}));
 const destinations=()=>places.forEach((p,i)=>zone('z'+i,p));
 const addSwitch=(s,i,required)=>{const initial=(i+score+team+variant)%2===0,id='s'+i,verb=initial?s.offVerb:s.onVerb;
 switches.push({...s,id,value:initial,initial,required,done:false});return {id,verb};};
 const deliver=(k,a)=>{addPiece(k);say('Give '+amount(k,1)+' to '+the(a),hint(koItem(k),koItem(a),'give: 주기'),[action('drop',k,'a-'+a)]);};
 let sequence=false;
 if(kind==='touch'){
  animals.forEach(a=>addPiece(a));items.slice(0,2).forEach(k=>addPiece(k));
  for(let i=0;i<n;i++){const k=animals[i];say('Touch '+the(k),hint(koItem(k),'touch: 누르기'),[action('tap',k)]);}
 }else if(kind==='move'){
  destinations();animals.forEach(a=>addPiece(a));
  for(let i=0;i<n;i++)say('Move '+the(animals[i])+' to the '+places[i].toLowerCase(),hint(koItem(animals[i]),koPlace(places[i]),'move: 옮기기'),[action('drop',animals[i],'z'+i)]);
 }else if(kind==='give'||kind==='match'){
  actors();
  // Semantic farm matching; other scenes use the supplied items.
  const foods={cow:'hay',pig:'carrot',sheep:'hay',duck:'corn'};
  const keys=kind==='match'&&stageIndex===0?animals.map(a=>foods[a]):items;
  for(let i=0;i<n;i++)deliver(keys[i],animals[i]);
  const decoy=items.find(k=>!keys.slice(0,n).includes(k));if(decoy)addPiece(decoy);
 }else if(kind==='switch'){
  const order=rotate(stage.switches,team%4);
  order.forEach((s,i)=>{const {id,verb}=addSwitch(s,i,i<n);
   if(i<n)say(verb+' the '+s.name.toLowerCase(),hint(koPlace(s.name),({'Open':'open: 열기','Close':'close: 닫기','Turn on':'turn on: 켜기','Turn off':'turn off: 끄기'})[verb]),[action('switch',id)]);
  });
 }else if(kind==='collect'||kind==='count'){
  const count=level>=3?3:2;
  const collection=kind==='collect'?stage.collection:places[0];
  zone('z0',collection);zone('z1',kind==='collect'?stage.sort[0]:places[1]);
  const keys=kind==='collect'?items:animals;
  // Counts are equal across teams, with manageable sprite counts.
  addPiece(keys[0],count);
  say((kind==='count'?'Move ':'Put ')+amount(keys[0],count)+(kind==='count'?' to the ':' '+preposition(collection)+' the ')+collection.toLowerCase(),hint(koItem(keys[0]),koPlace(collection)),[action('drop',keys[0],'z0',count)]);
  for(let i=1;i<n;i++){addPiece(keys[i]);say((kind==='count'?'Move ':'Put ')+the(keys[i])+(kind==='count'?' to the ':' '+preposition(collection)+' the ')+collection.toLowerCase(),hint(koItem(keys[i]),koPlace(collection)),[action('drop',keys[i],'z0')]);}
  if(n<keys.length)addPiece(keys[n]);
 }else if(kind==='position'){
  // Fixed visible reference animals flanking three slots.
  const a=animals[0],b=animals[1];
  zone('left','Left of '+a,{relation:true,ref:a,side:'left'});
  zone('middle','Between',{relation:true,ref:a,ref2:b,side:'middle'});
  zone('right','Right of '+b,{relation:true,ref:b,side:'right'});
  const choices=[{id:'left',txt:'to the left of '+the(a),ko:'left: 왼쪽'},{id:'middle',txt:'between '+the(a)+' and '+the(b),ko:'between: 사이'},{id:'right',txt:'to the right of '+the(b),ko:'right: 오른쪽'}];
  const order=rotate(choices,team%3),keys=animals.slice(2).concat(items.slice(0,2));
  for(let i=0;i<n;i++){const k=keys[i],c=order[i%3];addPiece(k);say('Put '+the(k)+' '+c.txt,hint(koItem(k),c.ko,koItem(a),koItem(b)),[action('drop',k,c.id)]);}
 }else if(kind==='sort'){
  stage.sort.forEach((label,i)=>zone('z'+i,label));
  const keys=[...rotate(stage.sortGroups[0],team%stage.sortGroups[0].length).slice(0,1),...rotate(stage.sortGroups[1],team%stage.sortGroups[1].length).slice(0,1)];
  keys.push(...items.filter(k=>!keys.includes(k)));
  for(let i=0;i<n;i++){const k=keys[i],z=stage.sortGroups[0].includes(k)?0:1;addPiece(k);say('Put '+the(k)+' '+preposition(stage.sort[z])+' the '+stage.sort[z].toLowerCase(),hint(koItem(k),koPlace(stage.sort[z])),[action('drop',k,'z'+z)]);}
  if(n<keys.length)addPiece(keys[n]);
 }else if(kind==='queue'){
  const ord=['1st','2nd','3rd','4th'];ord.forEach((label,i)=>zone('z'+i,label,{number:i+1}));
  const order=rotate([0,1,2,3],(team+score)%4);animals.forEach(a=>addPiece(a));
  for(let i=0;i<n;i++)say('Put '+the(animals[i])+' in '+ord[order[i]]+' place',hint(koItem(animals[i]),(order[i]+1)+'번째'),[action('drop',animals[i],'z'+order[i])]);
 }else if(kind==='sequence'){
  sequence=true;zone('z0',stage.collection);zone('z1',stage.sort[0]);items.forEach(k=>addPiece(k));
  for(let i=0;i<n;i++){const lead=i===0?'First':i===n-1?'Finally':'Then';say(lead+', put '+the(items[i])+' '+preposition(stage.collection)+' the '+stage.collection.toLowerCase(),hint(koItem(items[i]),koPlace(stage.collection),lead==='First'?'먼저':lead==='Finally'?'마지막으로':'그다음'),[action('drop',items[i],'z0')]);}
 }else if(kind==='mixed'){
  sequence=true;if(n>1){places.slice(0,Math.max(2,n-1)).forEach((p,i)=>zone('z'+i,p));animals.forEach(a=>addPiece(a));}
  const s=stage.switches[team%stage.switches.length];
  const id='s0';switches.push({...s,id,initial:false,value:false,required:true,done:false});
  say(s.onVerb+' the '+s.name.toLowerCase(),hint(koPlace(s.name),s.icon==='gate'?'open: 열기':'turn on: 켜기'),[action('switch',id)]);
  for(let i=1;i<n;i++)say('Then move '+the(animals[i-1])+' to the '+places[i-1].toLowerCase(),hint(koItem(animals[i-1]),koPlace(places[i-1])),[action('drop',animals[i-1],'z'+(i-1))]);
 }
 return {stage:stageIndex,level,kind,steps,pieces:shuffled(pieces,r),targets,switches,sequence,placed:[],solved:false};
}
const pending=t=>t.steps.filter(s=>s.actions.some(a=>a.left>0));
const totalActions=t=>t.steps.reduce((n,s)=>n+s.actions.reduce((x,a)=>x+a.total,0),0);
const completedActions=t=>totalActions(t)-t.steps.reduce((n,s)=>n+s.actions.reduce((x,a)=>x+a.left,0),0);
function apply(t,kind,id,target=null){
 if(t.solved)return {status:'ignored'};
 const p=kind!=='switch'?t.pieces.find(x=>x.id===id):null,s=kind==='switch'?t.switches.find(x=>x.id===id):null;
 if(kind==='switch'?(!s||s.done):(!p||p.used))return {status:'ignored'};
 if(kind==='drop'&&!t.targets.some(z=>z.id===target))return {status:'ignored'};
 const lines=pending(t),allowed=t.sequence?lines.slice(0,1):lines;
 const a=allowed.flatMap(l=>l.actions).find(a=>a.left>0&&a.kind===kind&&a.key===(s?s.id:p.key)&&(kind!=='drop'||a.to===target));
 if(!a)return {status:'wrong'};
 a.left--;
 if(s){s.value=!s.value;s.done=true;}else{p.used=true;if(kind==='drop')t.placed.push({id:p.id,key:p.key,target});}
 t.solved=pending(t).length===0;
 return {status:'ok',complete:t.solved};
}
const drop=(t,p,z)=>apply(t,'drop',p,z),tap=(t,p)=>apply(t,'tap',p),toggle=(t,s)=>apply(t,'switch',s);
const WIN_SCORE=25,MAX_PLAYERS=30;
const countOf=n=>Math.max(1,Math.min(MAX_PLAYERS,Math.floor(Number(n)||1)));
const player=n=>({number:n,turns:0,last:null});
const metrics=()=>({correct:0,wrong:0,work:0,tasks:0});
const rating=m=>m?m.work*(m.correct/Math.max(1,m.correct+m.wrong)):0;
function recordAction(t,result){
 if(t.state!=='playing'||!t.performance)return;
 const m=t.performance;
 if(result.status==='ok'){m.correct++;m.work+=1+.15*(t.level-1);if(result.complete)m.tasks++;}
 else if(result.status==='wrong')m.wrong++;
}
const eligible=t=>t.players.filter(p=>p.turns===Math.min(...t.players.map(p=>p.turns)));
const calibrated=ts=>ts.every(t=>t.players.every(p=>p.turns>0&&p.last!==null));
function bestPair(a,b,matched){
 let best=null;
 for(const x of eligible(a))for(const y of eligible(b)){
  const gap=matched?Math.abs(x.last-y.last):0,mean=matched?(x.last+y.last)/2:0;
  if(!best||gap<best.gap-1e-9||(Math.abs(gap-best.gap)<1e-9&&mean>best.mean+1e-9))
   best={ids:[a.id,b.id],players:[x.number,y.number],gap,mean};
 }
 return best;
}
function planCycle(g,ts){
 const matchIndividuals=g.mode!==3&&calibrated(ts);
 if(g.mode===3){
  const order=ts.every(t=>t.turns>0)?ts.slice().sort((a,b)=>(b.last??0)-(a.last??0)||a.id-b.id):ts.slice();
  return [order.slice(0,3),order.slice(3)].map(group=>{
   const sorted=group.sort((a,b)=>a.id-b.id);return {ids:sorted.map(t=>t.id),players:sorted.map(t=>eligible(t)[0].number)};
  });
 }
 if(g.mode===1)return [bestPair(ts[0],ts[1],matchIndividuals)];
 const plans=(matchIndividuals?[[0,1,2,3],[0,2,1,3],[0,3,1,2]]:[[0,1,2,3]]).map(([a,b,c,d])=>{
  const pairs=[bestPair(ts[a],ts[b],matchIndividuals),bestPair(ts[c],ts[d],matchIndividuals)];
  return {pairs,gap:pairs[0].gap+pairs[1].gap};
 });
 const best=plans.reduce((a,b)=>b.gap<a.gap-1e-9?b:a);
 return best.pairs.sort((a,b)=>b.mean-a.mean||a.ids[0]-b.ids[0]);
}
function newTask(g,t){t.task=buildTask(t.level,t.score,g.seed,t.slot??t.id,t.variant);return t.task;}
function setHeats(g){const plan=planCycle(g,g.teams);g.heats=plan.map(h=>h.ids);g.heatPlayers=plan.map(h=>h.players);}
const active=g=>g.heats[g.heat].map(id=>g.teams[id]);
function prepareCurrent(g){
 active(g).forEach((t,slot)=>{t.slot=slot;t.player=g.heatPlayers[g.heat][slot];t.remaining=g.duration*1000;t.state='waiting';t.ready=false;t.performance=null;newTask(g,t);});
}
function game(options={}){
 const mode=[1,2,3].includes(+options.mode)?+options.mode:1,duration=+options.duration===60?60:30;
 const seed=options.seed===undefined?Math.floor(Math.random()*4294967296):options.seed>>>0;
 const g={mode,num:MODES[mode],duration,seed,cycle:1,heat:0,ended:false,winner:null,teams:[],heats:[],heatPlayers:[]};
 for(let i=0;i<g.num;i++)g.teams.push({id:i,score:0,level:1,stage:0,variant:0,task:null,remaining:duration*1000,state:'idle',ready:false,player:1,turns:0,last:null,performance:null,players:Array.from({length:countOf(options.playerCounts?.[i]??4)},(_,j)=>player(j+1))});
 setHeats(g);prepareCurrent(g);return g;
}
function ready(g,t){if(g.ended||!active(g).includes(t)||t.state!=='waiting')return false;t.ready=true;return true;}
const allReady=g=>!g.ended&&active(g).every(t=>t.state==='waiting'&&t.ready);
function startHeat(g){
 if(!allReady(g))return false;
 for(const t of active(g)){t.remaining=g.duration*1000;t.state='playing';t.ready=false;t.performance=metrics();}
 return true;
}
function complete(g,t){
 if(g.ended||t.state!=='playing'||!t.task.solved)return null;
 const before=t.level;t.score++;t.level=levelOf(t.score);t.stage=stageOf(t.level);t.variant=0;
 if(t.score>=WIN_SCORE){g.ended=true;g.winner=t.id;for(const a of active(g)){if(a.state==='playing')lock(a);a.state='finished';}return {advanced:before!==t.level,level:t.level,score:t.score,won:true};}
 newTask(g,t);return {advanced:before!==t.level,level:t.level,score:t.score,won:false};
}
function recordTurn(t){
 const r=rating(t.performance),p=t.players.find(p=>p.number===t.player);if(p){p.turns++;p.last=r;}t.turns++;t.last=r;
}
function lock(t){if(t.state!=='playing')return false;recordTurn(t);t.remaining=0;t.state='sleeping';t.ready=false;t.variant++;return true;}
function tick(t,elapsed){if(t.state!=='playing')return false;t.remaining=Math.max(0,t.remaining-Math.max(0,elapsed));return t.remaining===0?lock(t):false;}
const penalty=t=>tick(t,2000);
function upcomingAssignments(g){
 if(g.ended)return [];
 if(g.heat+1<g.heats.length)return g.heats[g.heat+1].map((id,i)=>({id,player:g.heatPlayers[g.heat+1][i]}));
 // Project the current heat's completed turns without modifying its live state.
 const ts=g.teams.map(t=>({...t,players:t.players.map(p=>({...p}))}));
 for(const t of ts)if(active(g).some(a=>a.id===t.id)&&['waiting','playing'].includes(t.state)){
  // Keep the previous rating until a new turn actually has evidence.
  const p=t.players.find(p=>p.number===t.player),hasEvidence=t.state==='playing'&&t.performance&&(t.performance.correct+t.performance.wrong>0),r=hasEvidence?rating(t.performance):(t.last??0);
  p.turns++;p.last=hasEvidence?r:(p.last??r);t.turns++;t.last=r;
 }
 const h=planCycle(g,ts)[0];return h.ids.map((id,i)=>({id,player:h.players[i]}));
}
const upcoming=g=>upcomingAssignments(g).map(a=>a.id);
const allSleeping=g=>!g.ended&&active(g).every(t=>t.state==='sleeping');
function next(g){
 if(!allSleeping(g))return false;
 for(const t of active(g)){t.state='idle';t.ready=false;}
 if(++g.heat>=g.heats.length){g.heat=0;g.cycle++;setHeats(g);}
 prepareCurrent(g);return true;
}
function resizeRoster(g,t,n){
 if(g.ended||!g.teams.includes(t)||!active(g).every(a=>a.state==='waiting'))return false;
 n=countOf(n);if(n===t.players.length)return false;
 while(t.players.length<n)t.players.push(player(t.players.length+1));
 if(t.players.length>n)t.players.length=n;
 // Preserve the displayed team matchups; recalculate eligible player pairs.
 const matched=g.mode!==3&&calibrated(g.teams);
 for(let i=g.heat;i<g.heats.length;i++){
  const ts=g.heats[i].map(id=>g.teams[id]);
  g.heatPlayers[i]=g.mode===3?ts.map(a=>eligible(a)[0].number):bestPair(ts[0],ts[1],matched).players;
 }
 prepareCurrent(g);return true;
}
const ranking=g=>g.teams.slice().sort((a,b)=>b.score-a.score||a.id-b.id);
return {ANIMALS,STAGES,LEVELS,MODES,SCHEDULE,WIN_SCORE,MAX_PLAYERS,countOf,names,plural,buildTask,pending,totalActions,completedActions,drop,tap,toggle,game,active,startHeat,complete,recordAction,lock,tick,penalty,ready,allReady,allSleeping,upcoming,upcomingAssignments,next,resizeRoster,ranking,levelOf,stageOf};
});
