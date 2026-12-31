/* Dragon's Dungeon — pure combat engine; usable from the future campaign.
   No DOM, sounds, elapsed time or external dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DungeonCore=api;})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
// Player-facing role colours: one palette for hero cards and action prompts.
const ROLE_COLORS=Object.freeze({attack:'#b83b43',defend:'#2869ad',interrupt:'#b45d16',precision:'#7544a6',support:'#28784e'});
const CLASSES=[
 {id:'knight',name:'Knight',ko:'기사',race:'Dwarf',raceKo:'드워프',role:'defend',color:ROLE_COLORS.defend,ability:'Block',abilityKo:'방어',desc:'Block attacks.',descKo:'공격을 막아요.',study:'Following instructions'},
 {id:'barbarian',name:'Barbarian',ko:'전사',race:'Orc',raceKo:'오크',role:'damage',color:ROLE_COLORS.attack,ability:'Heavy hit',abilityKo:'강한 공격',desc:'Hit very hard.',descKo:'강하게 공격해요.',study:'Word matching',power:16},
 {id:'archer',name:'Archer',ko:'궁수',race:'Wood Elf',raceKo:'숲 엘프',role:'damage',color:ROLE_COLORS.precision,ability:'Arrow shot',abilityKo:'화살 공격',desc:'Hit a dodging monster.',descKo:'피하는 몬스터도 맞혀요.',study:'Observation',power:13},
 {id:'wizard',name:'Wizard',ko:'마법사',race:'Gnome',raceKo:'노움',role:'damage',color:ROLE_COLORS.precision,ability:'Magic blast',abilityKo:'마법 공격',desc:'Magic hits through armor and dodges.',descKo:'마법은 갑옷과 회피를 무시해요.',study:'Reading comprehension',power:14},
 {id:'rogue',name:'Rogue',ko:'도적',race:'Goblin',raceKo:'고블린',role:'interrupt',color:ROLE_COLORS.interrupt,ability:'Interrupt',abilityKo:'방해',desc:'Stop the monster’s move.',descKo:'몬스터의 행동을 막아요.',study:'Spelling'},
 {id:'cleric',name:'Cleric',ko:'성직자',race:'Human',raceKo:'인간',role:'heal',color:ROLE_COLORS.support,ability:'Heal',abilityKo:'회복',desc:'Heal the party and remove poison.',descKo:'파티를 회복하고 독을 없애요.',study:'Sentence completion'},
 {id:'paladin',name:'Paladin',ko:'성기사',race:'Dragonborn',raceKo:'용족',role:'shield',color:ROLE_COLORS.defend,ability:'Shield',abilityKo:'보호막',desc:'Give the party a shield.',descKo:'파티에 보호막을 만들어요.',study:'Vocabulary'},
 {id:'druid',name:'Druid',ko:'드루이드',race:'Treant',raceKo:'나무 정령',role:'weaken',color:ROLE_COLORS.support,ability:'Weaken',abilityKo:'약화',desc:'Make the next 3 attacks weaker.',descKo:'다음 공격 3번을 약하게 해요.',study:'Memory'},
 {id:'bard',name:'Bard',ko:'음유시인',race:'Catfolk',raceKo:'고양이족',role:'boost',color:ROLE_COLORS.support,ability:'Inspire',abilityKo:'강화',desc:'Make allies hit harder.',descKo:'아군 공격을 강하게 해요.',study:'Listening'},
 {id:'alchemist',name:'Alchemist',ko:'연금술사',race:'Ratfolk',raceKo:'쥐족',role:'damage',color:ROLE_COLORS.attack,ability:'Poison brew',abilityKo:'독 물약',desc:'Poison the monster for 3 turns.',descKo:'몬스터에게 3턴 동안 독 피해를 줘요.',study:'Patterns',power:15}
];
const byClass=Object.fromEntries(CLASSES.map(x=>[x.id,x]));
// Names describe the monster for the DM; intent, icon and colour describe
// the player's recommended response. These are display metadata, not rules.
const ACTIONS={
 attack:{name:'Strike',ko:'공격',icon:'shield',color:ROLE_COLORS.defend,intent:'DEFEND',intentKo:'방어',desc:'The monster will attack.',descKo:'몬스터가 공격해요.',advice:'Block, shield or stop the hit.',adviceKo:'공격을 막거나 보호막을 만들어요.',heroes:['knight','paladin','rogue','druid']},
 heavy:{name:'Big hit',ko:'강한 공격',icon:'shield',color:ROLE_COLORS.defend,intent:'DEFEND',intentKo:'방어',desc:'The monster will hit hard!',descKo:'몬스터가 강하게 공격해요!',advice:'Block, shield or interrupt the big hit.',adviceKo:'강한 공격을 막거나 방해해요.',heroes:['knight','paladin','rogue','druid'],warning:true},
 weak:{name:'Open target',ko:'약점',icon:'sword',color:ROLE_COLORS.attack,intent:'ATTACK',intentKo:'공격',desc:'The monster is vulnerable.',descKo:'몬스터가 약해졌어요.',advice:'Attack for 35% extra damage.',adviceKo:'공격 피해가 35% 증가해요.',heroes:['barbarian','alchemist','wizard','archer']},
 heal:{name:'Healing',ko:'회복',icon:'stop',color:ROLE_COLORS.interrupt,intent:'INTERRUPT',intentKo:'방해',desc:'The monster will heal.',descKo:'몬스터가 체력을 회복해요.',advice:'Interrupt its healing.',adviceKo:'몬스터의 회복을 막아요.',heroes:['rogue'],requires:'rogue'},
 armour:{name:'Armour',ko:'갑옷',icon:'magic',color:ROLE_COLORS.precision,intent:'MAGIC',intentKo:'마법',desc:'The monster has armour.',descKo:'몬스터가 갑옷을 입었어요.',advice:'Magic goes through armour.',adviceKo:'마법은 갑옷을 무시해요.',heroes:['wizard'],requires:'wizard'},
 poison:{name:'Poison',ko:'독',icon:'support',color:ROLE_COLORS.support,intent:'SUPPORT',intentKo:'지원',desc:'The monster will use poison.',descKo:'몬스터가 독 공격을 해요.',advice:'Heal the poison or prevent the hit.',adviceKo:'독을 치료하거나 공격을 막아요.',heroes:['cleric','knight','rogue'],requires:'cleric'},
 enrage:{name:'Angry',ko:'분노',icon:'support',color:ROLE_COLORS.support,intent:'SUPPORT',intentKo:'지원',desc:'The monster will get angry.',descKo:'몬스터가 화를 내요.',advice:'Weaken its attacks or stop the move.',adviceKo:'공격을 약하게 하거나 행동을 막아요.',heroes:['druid','rogue'],requires:'druid'},
 charge:{name:'Charging',ko:'충전',icon:'stop',color:ROLE_COLORS.interrupt,intent:'INTERRUPT',intentKo:'방해',desc:'The monster will power up.',descKo:'몬스터가 힘을 모아요.',advice:'Stop its power-up.',adviceKo:'힘을 모으지 못하게 막아요.',heroes:['rogue'],requires:'rogue'},
 dodge:{name:'Dodging',ko:'회피',icon:'magic',color:ROLE_COLORS.precision,intent:'PRECISION',intentKo:'정밀 공격',desc:'The monster will dodge.',descKo:'몬스터가 공격을 피하려 해요.',advice:'Arrows, magic or poison can hit.',adviceKo:'화살, 마법, 독은 맞힐 수 있어요.',heroes:['archer','wizard','alchemist'],requiresAny:['archer','wizard']},
 rest:{name:'Resting',ko:'휴식',icon:'sword',color:ROLE_COLORS.attack,intent:'ATTACK',intentKo:'공격',desc:'The monster is resting.',descKo:'몬스터가 쉬고 있어요.',advice:'A safe chance to hit. No monster action.',adviceKo:'몬스터가 행동하지 않아요. 공격할 기회예요.',heroes:['barbarian','alchemist','wizard','archer']}
};
const MONSTERS=[
 {id:'zombie',name:'Zombie',ko:'좀비',title:'The Forgotten Guard',zone:'catacombs',deck:['attack','attack','weak','weak','rest','attack','poison'],hp:1.08,weight:.78},
 {id:'skeleton',name:'Skeleton',ko:'해골 병사',title:'The Bone Watch',zone:'catacombs',deck:['attack','attack','weak','attack','weak','armour','rest'],hp:1.19,weight:.82},
 {id:'spider',name:'Giant Spider',ko:'거대 거미',title:'The Webbed Hall',zone:'cavern',deck:['attack','weak','dodge','weak','poison','rest','attack'],hp:1.30,weight:.88},
 {id:'troll',name:'Cave Troll',ko:'동굴 트롤',title:'The Troll’s Bridge',zone:'cavern',deck:['heavy','attack','weak','weak','heal','rest','enrage'],hp:1.43,weight:.94,elite:true},
 {id:'ghost',name:'Ghost',ko:'유령',title:'The Quiet Hall',zone:'catacombs',deck:['dodge','weak','attack','dodge','rest','charge','attack','heavy'],hp:1.58,weight:1,elite:true},
 {id:'golem',name:'Stone Golem',ko:'돌 골렘',title:'The Stone Gate',zone:'castle',deck:['armour','heavy','weak','rest','weak','attack','charge'],hp:1.74,weight:1.06,elite:true},
 {id:'sorcerer',name:'Dark Sorcerer',ko:'어둠의 마법사',title:'The Arcane Tower',zone:'castle',deck:['charge','attack','weak','heal','rest','enrage','weak','heavy'],hp:1.89,weight:1.12,elite:true},
 {id:'dragon',name:'Dragon',ko:'드래곤',title:'The Final Trial',zone:'dragon',deck:['heavy','attack','weak','weak','charge','heal','armour','enrage','poison','dodge','rest'],hp:2.44,weight:1.18,boss:true}
];
const byMonster=Object.fromEntries(MONSTERS.map(x=>[x.id,x]));
const difficultyLevels=['easy','medium','hard'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pick=(xs,r)=>xs[Math.min(xs.length-1,Math.floor(r()*xs.length))],sum=xs=>xs.reduce((a,b)=>a+b,0),isAttack=t=>['attack','heavy','poison'].includes(t),isDamage=id=>byClass[id]?.role==='damage',round=n=>Math.round(n*10)/10;
const shuffle=(xs,r=Math.random)=>{let a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function partyBounds(players){players=clamp(Math.trunc(players)||2,2,10);const choices=players===2?[4,6]:players===3?[3,6,9]:[players];return {min:choices[0],max:choices.at(-1),def:players<4?6:players,choices};}
function owners(players,party){const b=partyBounds(players);if(!Number.isInteger(players)||players<2||players>10||!Number.isInteger(party)||!b.choices.includes(party))throw Error('Invalid party size');return Array.from({length:players},(_,i)=>Math.floor(party/players)+(i<party%players?1:0)).flatMap((n,i)=>Array(n).fill(i+1));}
function heroesFrom(ids,players){const os=owners(players,ids.length);if(new Set(ids).size!==ids.length||ids.some(x=>!byClass[x]))throw Error('Choose different classes.');if(!ids.some(isDamage))throw Error('Choose at least one damage dealer.');return ids.map((id,i)=>({id,owner:os[i],seat:i}));}
function availableDeck(enemy,heroes){const ids=new Set(heroes.map(h=>h.id));return enemy.deck.flatMap(a=>{
 const spec=ACTIONS[a];
 if(spec.requires&&!ids.has(spec.requires)||spec.requiresAny&&!spec.requiresAny.some(x=>ids.has(x))){return [a==='heal'?'rest':['charge','enrage','poison'].includes(a)?'attack':'weak'];}
 // Keep some attacks for any party but favour shorter windows for fragile parties.
 if(a==='heavy'&&!ids.has('paladin')&&!ids.has('knight'))return ['attack'];
 return [a];
});}
function damageBudget(enemy,heroes){
 const damage=heroes.filter(h=>isDamage(h.id)).map(h=>byClass[h.id].power).sort((a,b)=>b-a);
 const base=sum(damage)*1.35;
 // Bard can buff at most two attackers in a normal turn, or one in a dragon trial.
 const bonus=heroes.some(h=>h.id==='bard')?.5*sum(damage.slice(0,enemy.boss?1:2))*1.35:0;
 return base+bonus;
}
function hpFor(enemy,heroes,difficulty,miniBoss=false){
 const peak=damageBudget(enemy,heroes);
 const scale=[.90,1,1.12][difficultyLevels.indexOf(difficulty)]||1;
 // Every normal monster survives even a theoretical perfect opening round.
 // This gives every class at least one opportunity to use its move.
 const size=heroes.length,damageCount=heroes.filter(h=>isDamage(h.id)).length;
 const rounds=miniBoss?Math.max(2.05,enemy.hp*1.22):Math.max(1.30,enemy.hp);
 const support=Math.max(0,size-damageCount)*Math.min(3,peak*.045);
 return Math.max(enemy.boss?44:24,Math.ceil((peak*rounds+support)*scale),Math.ceil(peak*(miniBoss?1.80:1.08)));
}
function fastRoundLimit(enemy,difficulty){
 const scale=[.90,1,1.12][difficultyLevels.indexOf(difficulty)]||1;
 return Math.max(2,Math.ceil(enemy.hp*scale+.12));
}
function validateConfig(config){
 const players=Number(config.players),party=Number(config.party);owners(players,party);
 return {players,party,theme:'paper',difficulty:difficultyLevels.includes(config.difficulty)?config.difficulty:'medium',planSeconds:0,adaptive:config.adaptive!==false,guidance:config.guidance!==false,korean:config.korean!==false,length:['short','normal','long'].includes(config.length)?config.length:'short',encounter:byMonster[config.encounter]?config.encounter:config.encounter==='gauntlet'?'gauntlet':'zombie'};
}
function start(config,ids,enemyId=config.encounter,rng=Math.random,prior=null){
 const c=validateConfig(config),heroes=heroesFrom(ids,c.players);if(heroes.length!==c.party)throw Error('Finish choosing all characters.');
 const e=byMonster[enemyId];if(!e)throw Error('Unknown enemy');
 const m={version:5,config:c,heroes,enemyId,enemyMax:hpFor(e,heroes,c.difficulty),enemyHP:0,partyHP:prior?Math.min(100,Math.max(1,prior.partyHP)+20):100,partyMax:100,shield:0,enemyPoison:{amount:0,left:0},partyPoison:{amount:0,left:0},weaken:{factor:0,left:0},enrage:{factor:0,left:0},charge:0,bardBoost:0,round:0,turn:0,phase:'plan',slots:[],assign:{},acted:[],roundActed:[],allActed:false,mortal:false,adaptive:prior?.adaptive?{...prior.adaptive}:Object.fromEntries(heroes.map(h=>[h.owner,{level:difficultyLevels.indexOf(c.difficulty),streak:0}])),last:null,totalTurns:0,log:[],ratings:[],miniDecks:prior?.miniDecks?JSON.parse(JSON.stringify(prior.miniDecks)):{},rewards:prior?.rewards?prior.rewards.slice():[],reward:null};
 m.enemyHP=m.enemyMax;newRound(m,rng);m.fastRounds=fastRoundLimit(e,c.difficulty);m.fastTurns=m.slots.length*m.fastRounds;return m;
}
function stage(m){return m.enemyId!=='dragon'?0:m.enemyHP/m.enemyMax>2/3?0:m.enemyHP/m.enemyMax>1/3?1:2;}
function allSlots(m){return m.slots.flat();}
function assignedHeroes(m){return Object.values(m.assign);}
function fromSlot(m,id){return allSlots(m).find(s=>s.id===id);}
function affinity(hero,slot,m){
 const r=byClass[hero.id].role,t=slot.type;
 if(r==='damage'){if(t==='weak')return 12;if(t==='armour')return hero.id==='wizard'?10:1;if(t==='dodge')return ['wizard','archer'].includes(hero.id)?10:1;if(t==='rest')return 7;return 4;}
 if(r==='defend')return isAttack(t)?12:0;
 if(r==='interrupt')return ['heal','charge','enrage'].includes(t)?15:isAttack(t)?8:['weak','rest','dodge','armour'].includes(t)?0:4;
 if(r==='shield'||r==='weaken')return isAttack(t)?9:5;
 if(r==='heal')return 5+slot.turn+(t==='poison'?8:0)+(m.partyHP<80?2:0);
 if(r==='boost')return 5+slot.turn*.1;
 return 1;
}
function newRound(m,rng=Math.random){
 if(m.partyHP<=0||m.enemyHP<=0)return false;
 m.round++;m.turn=0;m.roundActed=[];m.phase='plan';m.assign={};m.last=null;
 const enemy=byMonster[m.enemyId],n=m.heroes.length,p=m.config.players,boss=enemy.boss;
 const maxPerOwner=Math.max(...Object.values(m.heroes.reduce((o,h)=>(o[h.owner]=(o[h.owner]||0)+1,o),{})));
 const minTurns=Math.max(3,Math.ceil(n/Math.min(3,p)),maxPerOwner);
 let turns=boss?n:Math.min(7,minTurns+(enemy.elite&&n<9&&rng()<.38?1:0));
 let counts=Array.from({length:turns},()=>boss?1:(rng()<.30?2:3));
 // Occasionally make a one-action turn; repair capacity until all heroes fit.
 if(!boss&&turns>3&&rng()<.35)counts[Math.floor(rng()*turns)]=1;
 while(sum(counts.map(v=>Math.min(v,p)))<n){
  const i=counts.findIndex(v=>v<Math.min(3,p));if(i>=0)counts[i]++;else{if(counts.length>=7)throw Error('Insufficient turns');counts.push(1);}
 }
 const deck=availableDeck(enemy,m.heroes);const active=new Set(m.heroes.map(h=>h.id));const used={};
 let flat=counts.flatMap((count,t)=>Array.from({length:count},(_,i)=>{
   let options=deck.filter(x=>!['heal','enrage','charge','poison'].includes(x)||!used[x]);
   // More dragon aggression as its HP falls, still at least one meaningful action per defender.
   if(boss&&stage(m)>0)options=options.concat(stage(m)===2?['attack','heavy','attack']:['attack']);
   let type=pick(options.length?options:['attack','weak','rest'],rng);
   if(type==='heavy'&&!active.has('knight')&&!active.has('paladin'))type='attack';
   used[type]=(used[type]||0)+1;
   return {id:t+'-'+i,turn:t,index:i,type,power:0};
 }));
 // At least one attack and enough windows for the damage-dealers. Preserve variety.
 const minWindows=Math.min(flat.length-1,Math.max(1,boss?1:m.heroes.filter(h=>isDamage(h.id)).length-1));
 let windows=flat.filter(s=>['weak','rest','armour','dodge'].includes(s.type)).length;
 for(const s of shuffle(flat,rng)){if(windows>=minWindows)break;if(isAttack(s.type)&&flat.filter(x=>isAttack(x.type)).length<=1)continue;if(!['weak','rest','armour','dodge'].includes(s.type)){s.type='weak';windows++;}}
 if(!flat.some(s=>isAttack(s.type)))flat[0].type='attack';
 if(boss&&flat.every(s=>isAttack(s.type)))flat[flat.length-1].type='weak';
 // Cap unopposed raw damage in each round; hazards are scaled, not unlimited.
 const dif=difficultyLevels.indexOf(m.config.difficulty);
 const aggression=(enemy.boss?30:24)+dif*5+stage(m)*4;
 const defenders=m.heroes.filter(h=>['knight','paladin','druid','rogue'].includes(h.id)).length;
 const sustain=m.heroes.some(h=>h.id==='cleric');const budget=aggression*(defenders?1:.72)*(sustain?1:.88)*enemy.weight;
 const weights=sum(flat.filter(s=>isAttack(s.type)).map(s=>s.type==='heavy'?1.55:s.type==='poison'?.8:1));
 const base=clamp(budget/Math.max(weights,3),4,enemy.boss?14:12);
 flat.forEach(s=>{s.power=isAttack(s.type)?Math.max(3,Math.round(base*(s.type==='heavy'?1.55:s.type==='poison'?.8:1))):s.type==='heal'?Math.max(2,Math.round(Math.min(m.enemyMax*.065,damageBudget(enemy,m.heroes)*.16))):0;});
 m.slots=counts.map((_,t)=>flat.filter(s=>s.turn===t));
 if(!fillPlan(m,{},false))throw Error('No valid schedule');
 return true;
}
function validAssignment(m,assign){
 const seen=new Set(),ownerTurns=new Set();
 for(const [slot,id] of Object.entries(assign||{})){
  const s=fromSlot(m,slot),h=m.heroes.find(h=>h.id===id);if(!s||!h||seen.has(id)||ownerTurns.has(s.turn+':'+h.owner))return false;
  seen.add(id);ownerTurns.add(s.turn+':'+h.owner);
 }
 return true;
}
function fillPlan(m,initial=m.assign,prefer=true){
 if(!validAssignment(m,initial))return null;
 const a={...initial};const occupied=new Set(Object.keys(a));const ids=new Set(Object.values(a));const turns=new Set(Object.entries(a).map(([k,id])=>fromSlot(m,k).turn+':'+m.heroes.find(h=>h.id===id).owner));
 const slots=allSlots(m);const remain=m.heroes.filter(h=>!ids.has(h.id));let nodes=0;
 function solve(rest){
  if(!rest.length)return true;if(++nodes>50000)return false;
  let best=null,candidates=null;
  for(const h of rest){const cs=slots.filter(s=>!occupied.has(s.id)&&!turns.has(s.turn+':'+h.owner));if(!cs.length)return false;if(!best||cs.length<candidates.length){best=h;candidates=cs;}}
  if(prefer)candidates.sort((a,b)=>affinity(best,b,m)-affinity(best,a,m)||a.turn-b.turn||a.index-b.index);
  for(const s of candidates){
   const k=s.turn+':'+best.owner;a[s.id]=best.id;occupied.add(s.id);turns.add(k);
   if(solve(rest.filter(h=>h!==best)))return true;
   turns.delete(k);occupied.delete(s.id);delete a[s.id];
  }return false;
 }
 return solve(remain)?a:null;
}
function place(m,heroId,slotId){
 if(m.phase!=='plan'||!m.heroes.some(h=>h.id===heroId))return {ok:false,reason:'Choose a character.'};
 const a={...m.assign};let old=Object.keys(a).find(k=>a[k]===heroId);if(old)delete a[old];
 if(slotId===null){m.assign=a;return {ok:true};}
 const s=fromSlot(m,slotId);if(!s)return {ok:false,reason:'Choose a valid slot.'};
 const displaced=a[slotId];delete a[slotId];a[slotId]=heroId;
 // Swapping occupied slots is convenient; unassign displaced hero if no original slot.
 if(displaced&&old&&old!==slotId)a[old]=displaced;
 if(!validAssignment(m,a))return {ok:false,reason:'A student can only play one character per turn.'};
 if(!fillPlan(m,a,false))return {ok:false,reason:'Leave another turn open for the remaining characters.'};
 m.assign=a;return {ok:true};
}
function autofill(m){if(m.phase!=='plan')return false;const a=fillPlan(m);if(!a)return false;m.assign=a;return true;}
function begin(m){if(m.phase!=='plan'||!validAssignment(m,m.assign)||assignedHeroes(m).length!==m.heroes.length)return false;m.phase='ready';return true;}
function current(m){return (m.slots[m.turn]||[]).map(s=>({...s,hero:m.heroes.find(h=>h.id===m.assign[s.id])||null}));}
function trialScore(v){return clamp(Number(typeof v==='object'&&v!==null?v.score:v)||0,0,1);}
function playerStars(v){
 const n=trialScore(v),detail=typeof v==='object'&&v!==null?v:null;
 if(detail&&detail.complete&&detail.errors===0&&Number.isFinite(detail.elapsed)&&detail.elapsed<=detail.par&&detail.hits===detail.goal&&detail.goal>0)return 5;
 return n>=.90?4:n>=.75?3:n>=.50?2:n>0?1:0;
}
function performance(value){const score=trialScore(value),stars=playerStars(value);return {...(stars===0?{name:'No action',ko:'행동 없음',factor:0}:score>=.85?{name:'Excellent',ko:'훌륭해요',factor:1}:score>=.48?{name:'Good',ko:'좋아요',factor:.75}:{name:'Keep going',ko:'힘내요',factor:.25}),stars};}
function personalDifficulty(m,h){return difficultyLevels[m.adaptive[h.owner]?.level??difficultyLevels.indexOf(m.config.difficulty)]||'easy';}
function updateAdaptive(m,h,score){
 if(!m.config.adaptive)return;const a=m.adaptive[h.owner]||(m.adaptive[h.owner]={level:difficultyLevels.indexOf(m.config.difficulty),streak:0});
 if(score<.48){a.streak++;if(a.streak>=2&&a.level>0){a.level--;a.streak=0;}}else a.streak=0;
}
function resolve(m,scores={}){
 if(m.phase!=='ready')return null;
 const slots=current(m),fits=Object.fromEntries(current(m).filter(s=>s.hero).map(s=>[s.hero.id,roleFit(m,s.hero,s)])),events=[],before={party:m.partyHP,enemy:m.enemyHP,shield:m.shield};
 const boss=m.enemyId==='dragon',previousStage=stage(m);
 const credit=(owner,key,value)=>{if(!owner||value<=0)return;const v=(m.contributions??={})[owner]??=((m.contributions)[owner]={damage:0,prevented:0,healed:0});v[key]=round(v[key]+value);};
 const shieldSources=m.shieldSources??=[];
 const add=(kind,amount,hero,slot,extra={})=>events.push({kind,amount:round(amount||0),hero:hero?.id||null,owner:hero?.owner||null,slot:slot?.id||null,...extra,party:m.partyHP,enemy:m.enemyHP,shield:m.shield});
 const hitEnemy=(n,h,s,kind='damage')=>{
  if(m.mortal)return 0;
  const old=m.enemyHP;m.enemyHP=clamp(round(m.enemyHP-n),0,m.enemyMax);
  if((boss?(m.roundActed||[]).length:m.acted.length)<m.heroes.length&&m.enemyHP<=0){m.enemyHP=1;m.mortal=true;}
  add(kind,old-m.enemyHP,h,s);credit(h?.owner||(kind==='poison-tick'?m.poisonOwner:null),'damage',old-m.enemyHP);return old-m.enemyHP;
 };
 const hurtParty=(n,s,block=0,h=null,kind='enemy-hit')=>{
  n=Math.max(0,round(n-block));const absorbed=Math.min(n,m.shield);m.shield=round(m.shield-absorbed);if(absorbed){add('shield-hit',absorbed,h,s);let left=absorbed;while(left>0&&shieldSources.length){const src=shieldSources[0],n=Math.min(src.amount,left);credit(src.owner,'prevented',n);src.amount=round(src.amount-n);left=round(left-n);if(src.amount<=0)shieldSources.shift();}}
  const old=m.partyHP;m.partyHP=clamp(round(m.partyHP-(n-absorbed)),0,100);add(kind,old-m.partyHP,h,s,{action:s?.type||'poison'});return old-m.partyHP;
 };
 let boost=1;
 const bard=slots.find(s=>s.hero?.id==='bard');
 if(bard){const p=performance(scores.bard??0);if(p.factor>0){if(boss)m.bardBoost=.50*p.factor;else boost+=.50*p.factor;add('inspire',Math.round(.50*p.factor*100),bard.hero,bard,{quality:p.name});}}
 for(const s of slots){
   if(m.partyHP<=0&&!boss||m.enemyHP<=0)break;
   const h=s.hero,c=h?byClass[h.id]:null,score=h?trialScore(scores[h.id]):0,quality=h?performance(scores[h.id]):null,f=quality?.factor||0;
   if(h){if(!m.acted.includes(h.id))m.acted.push(h.id);if(!m.roundActed)m.roundActed=[];if(!m.roundActed.includes(h.id))m.roundActed.push(h.id);m.allActed=m.acted.length===m.heroes.length;updateAdaptive(m,h,score);add('hero',0,h,s,{quality:quality.name,score,ability:c.ability,failed:quality.stars===0});}
   // Successful defensive abilities are resolved before that enemy action.
   if(f>0&&c?.role==='shield'){const old=m.shield;m.shield=clamp(round(m.shield+18*f),0,35);add('shield',m.shield-old,h,s);if(m.shield>old)shieldSources.push({owner:h.owner,amount:m.shield-old});}
   if(f>0&&c?.role==='weaken'){m.weaken={factor:.45*f,left:3,owner:h.owner};add('weaken',Math.round(45*f),h,s);}
   let cancel=c?.role==='interrupt'&&!['weak','rest','armour','dodge'].includes(s.type)?f:0;
   if(cancel)add('interrupt',Math.round(cancel*100),h,s);
   if(isAttack(s.type)){
     let power=s.power;
     if(m.charge){power*=1+m.charge;m.charge=0;}
     if(m.enrage.left){power*=1+m.enrage.factor;if(!--m.enrage.left)m.enrage.factor=0;}
     if(m.weaken.left){credit(m.weaken.owner,'prevented',power*m.weaken.factor);power*=1-m.weaken.factor;if(!--m.weaken.left)m.weaken.factor=0;}
     credit(h?.owner,'prevented',power*cancel);power=round(power*(1-cancel));const block=c?.role==='defend'?power*f:0;
     if(block){add('block',block,h,s);credit(h?.owner,'prevented',block);}
     // Rogue's cancellation or Knight's full block prevents poison; shield absorbs damage but not poison.
     if(!m.mortal&&m.partyHP>0){const damage=hurtParty(power,s,block,h);
      if(s.type==='poison'&&power-block>.5&&cancel<1){m.partyPoison={amount:Math.max(1,round(3*(1-cancel))),left:2};add('poisoned',m.partyPoison.amount,h,s);}
     }
   }else if(s.type==='heal'&&!m.mortal){const old=m.enemyHP;m.enemyHP=clamp(round(m.enemyHP+s.power*(1-cancel)),0,m.enemyMax);add('enemy-heal',m.enemyHP-old,h,s);}
   else if(s.type==='charge'&&!m.mortal){m.charge=.55*(1-cancel);add('charge',Math.round(m.charge*100),h,s);}
   else if(s.type==='enrage'&&!m.mortal&&cancel<1){m.enrage={factor:.35*(1-cancel),left:2};add('enrage',Math.round(m.enrage.factor*100),h,s);}
   else if(!isAttack(s.type)){add('window',0,h,s,{action:s.type});}
   // Offensive and restorative effects happen after the action in their slot.
   if(f>0&&c?.role==='heal'){
    const old=m.partyHP;m.partyHP=clamp(round(m.partyHP+18*f),0,100);add('heal',m.partyHP-old,h,s);credit(h.owner,'healed',m.partyHP-old);
    if(m.partyPoison.left){if(f>=.75)m.partyPoison={amount:0,left:0};else m.partyPoison.left=Math.max(0,m.partyPoison.left-1);add('cure',0,h,s);}
   }
   if(f>0&&c?.role==='damage'&&!m.mortal){
    const multiplier=s.type==='weak'?1.35:s.type==='armour'&&h.id!=='wizard'?.48:s.type==='dodge'&&!['wizard','archer','alchemist'].includes(h.id)?.40:1;
    const amount=c.power*f*multiplier*boost*(boss?1+(m.bardBoost||0):1);if(boss)m.bardBoost=0;
    if(h.id==='alchemist'){const tick=round(amount/3);m.poisonOwner=h.owner;m.enemyPoison={amount:round(m.enemyPoison.amount+tick),left:Math.max(m.enemyPoison.left,3)};add('enemy-poison',tick,h,s);}
    else hitEnemy(amount,h,s,h.id==='wizard'?'magic':h.id==='archer'?'arrow':'damage');
   }
   // An otherwise lethal enemy action is allowed to be rescued by a Cleric in that slot.
   if(m.partyHP<=0&&!m.mortal)break;
 }
 if(m.enemyPoison.left&&m.partyHP>0&&!m.mortal&&m.enemyHP>0){hitEnemy(m.enemyPoison.amount,null,null,'poison-tick');if(!--m.enemyPoison.left)m.enemyPoison.amount=0;}
 if(m.partyPoison.left&&m.partyHP>0&&m.enemyHP>0&&!m.mortal){hurtParty(m.partyPoison.amount,null,0,null,'poison-tick-party');if(!--m.partyPoison.left)m.partyPoison.amount=0;}
 if(m.mortal&&(boss?(m.roundActed||[]).length:m.acted.length)===m.heroes.length)m.enemyHP=0;
 // All heroes get the dragon spotlight, even if a strong party reaches lethal early.
 if(boss&&m.partyHP<=0&&!m.allActed){
  // Retain loss possibility at the last hero, but finish the trial without eliminating a student.
  m.partyHP=1;add('last-stand',0,null,null);
 }
 const final=m.enemyHP<=0?'win':m.partyHP<=0?'loss':m.turn>=m.slots.length-1?'round-end':'next';
 m.totalTurns++;
 for(const s of slots.filter(x=>x.hero)){
  const h=s.hero,score=trialScore(scores[h.id]),q=performance(scores[h.id]),attempted=events.some(e=>e.kind==='hero'&&e.hero===h.id),failed=attempted&&q.stars===0,executed=attempted&&!failed;
  const fit=fits[h.id];
  (m.ratings||(m.ratings=[])).push({round:m.round,turn:m.turn,hero:h.id,owner:h.owner,score,stars:q.stars,trial:typeof scores[h.id]==='object'?{...scores[h.id]}:null,fit,attempted,value:!attempted||q.stars===0?0:.7*score+.2*fit+.1*(q.stars/5),executed,failed,outcomes:events.filter(e=>e.hero===h.id&&!['hero','window','enemy-hit','shield-hit','enemy-heal','charge','enrage','poisoned'].includes(e.kind)).map(e=>({kind:e.kind,amount:e.amount}))});
 }
 if(boss&&stage(m)>previousStage&&m.enemyHP>0)add('phase',stage(m)+1,null,null);
 m.phase='result';m.last={events,before,final,turn:m.turn,round:m.round};
 m.log.push({round:m.round,turn:m.turn,outcome:final,party:m.partyHP,enemy:m.enemyHP});return m.last;
}
function advance(m,rng=Math.random){if(m.phase!=='result'||!m.last)return false;const f=m.last.final;
 if(f==='win'||f==='loss'){m.phase=f;if(f==='win'&&!m.reward){m.reward=rewardFor(m.enemyId);m.rewards.push(m.reward);}return f;}
 if(f==='round-end'){newRound(m,rng);return 'plan';}
 m.turn++;m.phase='ready';return 'ready';
}
function roleFit(m,h,s){
 const id=h.id,r=byClass[id].role,t=s.type;
 if(t==='poison'&&id==='cleric')return 1;
 if(r==='defend')return isAttack(t)?1:.2;
 if(r==='interrupt')return ['heal','charge','enrage'].includes(t)?1:isAttack(t)?.85:.2;
 if(r==='shield')return isAttack(t)?1:.7;
 if(r==='weaken')return t==='enrage'||isAttack(t)?1:.7;
 if(r==='heal')return t==='poison'||m.partyHP<85||m.partyPoison.left?1:.7;
 if(r==='boost')return m.enemyId==='dragon'||m.slots[s.turn].some(x=>isDamage(m.assign[x.id]))?1:.55;
 if(r==='damage')return t==='weak'||id==='wizard'&&t==='armour'||['wizard','archer','alchemist'].includes(id)&&t==='dodge'?1:t==='rest'?.9:t==='armour'||t==='dodge'?.2:.65;
 return .6;
}
function recommendations(m,s){return m.heroes.filter(h=>roleFit(m,h,s)>=.85).sort((a,b)=>roleFit(m,b,s)-roleFit(m,a,s));}
function nextMini(m,id,boss=false,rng=Math.random){const key=(boss?'boss:':'normal:')+id,deck=m.miniDecks[key]||(m.miniDecks[key]={queue:[],last:-1});if(!deck.queue.length){deck.queue=shuffle([0,1,2],rng);if(deck.queue[0]===deck.last)[deck.queue[0],deck.queue[1]]=[deck.queue[1],deck.queue[0]];}deck.last=deck.queue.shift();return deck.last;}
const REWARDS={
 zombie:['Old key','낡은 열쇠','key','A locked door swings open.','잠긴 문이 열려요.'],
 skeleton:['Guard’s note','병사의 쪽지','note','A clue for the next puzzle.','다음 퍼즐의 단서를 찾았어요.'],
 spider:['Hidden passage','숨겨진 통로','door','The web breaks. Find a shortcut.','거미줄이 끊어져 지름길이 보여요.'],
 troll:['Bridge key','다리 열쇠','key','Cross the stone bridge.','돌다리를 건너요.'],
 ghost:['Lost map','잃어버린 지도','note','The map shows a secret path.','지도에 비밀 길이 보여요.'],
 golem:['Stone seal','돌 문장','key','The stone gate unlocks.','돌문이 열려요.'],
 sorcerer:['Magic scroll','마법 두루마리','note','Read the clue to the dragon’s room.','드래곤의 방에 대한 단서를 읽어요.'],
 dragon:['Princess rescued','공주 구출','crown','You saved the princess!','공주를 구했어요!']
};
function rewardFor(id){const [name,ko,icon,desc,descKo]=REWARDS[id];return {id,name,ko,icon,desc,descKo};}
function summary(m){
 const a=(m.ratings||[]).filter(x=>x.attempted!==false),players=Array.from({length:m.config.players},(_,i)=>{const rows=a.filter(x=>x.owner===i+1);return {owner:i+1,count:rows.length,score:rows.length?sum(rows.map(r=>r.value))/rows.length:0,stars:rows.length?sum(rows.map(r=>r.stars))/rows.length:0,heroes:m.heroes.filter(h=>h.owner===i+1).map(h=>h.id)};});
 const played=players.filter(p=>p.count),mean=played.length?sum(played.map(p=>p.score))/played.length:0,best=Math.max(0,...played.map(p=>p.score));
 const fastRounds=m.fastRounds||fastRoundLimit(byMonster[m.enemyId],m.config.difficulty),fast=m.fastTurns||m.slots.length*fastRounds;const rating=m.phase!=='win'?0:m.partyHP===100&&m.round<=fastRounds?5:m.partyHP>=80&&m.round<=fastRounds+1?4:m.partyHP>=60&&m.round<=fastRounds+2?3:m.partyHP>=30&&m.round<=fastRounds+3?2:1;
 return {players,mean,stars:rating,fastTurns:fast,fastRounds,mvp:played.filter(p=>p.score>0&&best-p.score<.015).map(p=>p.owner)};
}
function path(length,rng=Math.random){const ordinary=shuffle(MONSTERS.filter(x=>!x.boss).map(x=>x.id),rng);return [...ordinary.slice(0,length==='long'?4:length==='normal'?2:1),'dragon'];}
return {ROLE_COLORS,CLASSES,ACTIONS,MONSTERS,byClass,byMonster,difficultyLevels,partyBounds,owners,heroesFrom,availableDeck,hpFor,damageBudget,fastRoundLimit,validateConfig,start,newRound,allSlots,assignedHeroes,fromSlot,validAssignment,fillPlan,place,autofill,begin,current,performance,playerStars,trialScore,personalDifficulty,updateAdaptive,resolve,advance,stage,path,isAttack,isDamage,roleFit,recommendations,nextMini,rewardFor,summary};
});
