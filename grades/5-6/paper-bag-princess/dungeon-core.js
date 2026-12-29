/* Dragon's Dungeon — pure combat engine; usable from the future campaign.
   No DOM, sounds, elapsed time or external dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DungeonCore=api;})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const CLASSES=[
 {id:'knight',name:'Knight',ko:'기사',role:'defend',color:'#5091ce',ability:'Block',abilityKo:'방어',desc:'Blocks the attack in this slot.',descKo:'이 칸의 공격을 막아요.',study:'Following instructions'},
 {id:'barbarian',name:'Barbarian',ko:'전사',role:'damage',color:'#dc7759',ability:'Heavy hit',abilityKo:'강한 공격',desc:'Deals high physical damage.',descKo:'강력한 물리 공격을 해요.',study:'Word matching',power:16},
 {id:'archer',name:'Archer',ko:'궁수',role:'damage',color:'#69af79',ability:'Arrow shot',abilityKo:'화살 공격',desc:'Hits even when the monster dodges.',descKo:'몬스터가 피할 때도 맞혀요.',study:'Observation',power:13},
 {id:'wizard',name:'Wizard',ko:'마법사',role:'damage',color:'#b792ec',ability:'Magic blast',abilityKo:'마법 공격',desc:'Magic ignores armour and dodging.',descKo:'마법은 갑옷과 회피를 무시해요.',study:'Reading comprehension',power:14},
 {id:'rogue',name:'Rogue',ko:'도적',role:'interrupt',color:'#4ab5b3',ability:'Interrupt',abilityKo:'방해',desc:'Stops or weakens the action in this slot.',descKo:'이 칸의 행동을 방해해요.',study:'Spelling'},
 {id:'cleric',name:'Cleric',ko:'성직자',role:'heal',color:'#eadfa1',ability:'Heal',abilityKo:'회복',desc:'Heals the party and clears poison.',descKo:'파티를 회복하고 독을 없애요.',study:'Sentence completion'},
 {id:'paladin',name:'Paladin',ko:'성기사',role:'shield',color:'#e2b65b',ability:'Shield',abilityKo:'보호막',desc:'Adds a shield that absorbs future hits.',descKo:'다음 공격을 흡수하는 보호막을 만들어요.',study:'Vocabulary'},
 {id:'druid',name:'Druid',ko:'드루이드',role:'weaken',color:'#87b96d',ability:'Weaken',abilityKo:'약화',desc:'Weakens the next three enemy attacks.',descKo:'다음 세 번의 적 공격을 약하게 해요.',study:'Memory'},
 {id:'bard',name:'Bard',ko:'음유시인',role:'boost',color:'#dd86ac',ability:'Inspire',abilityKo:'강화',desc:'Boosts allies’ damage this turn, or the next attacker against the dragon.',descKo:'이번 턴 아군의 공격력을 높여요. 드래곤전에서는 다음 공격자를 강화해요.',study:'Listening'},
 {id:'alchemist',name:'Alchemist',ko:'연금술사',role:'damage',color:'#dc9d53',ability:'Poison brew',abilityKo:'독 물약',desc:'Poisons the enemy for three turns.',descKo:'세 턴 동안 적에게 독 피해를 줘요.',study:'Patterns',power:15}
];
const byClass=Object.fromEntries(CLASSES.map(x=>[x.id,x]));
const ACTIONS={
 attack:{name:'Attack',ko:'공격',icon:'sword',color:'#db7774',desc:'Hits the party. A Knight or Rogue can stop it.',descKo:'파티를 공격해요. 기사나 도적이 막을 수 있어요.'},
 heavy:{name:'Heavy hit',ko:'강한 공격',icon:'heavy',color:'#eb9865',desc:'A stronger attack. Block or shield to stay safe.',descKo:'강한 공격이에요. 방어나 보호막을 사용하세요.'},
 weak:{name:'Vulnerable',ko:'약점',icon:'target',color:'#8ed499',desc:'Attacks deal 35% more damage here.',descKo:'이 칸에서 공격하면 피해가 35% 늘어요.'},
 heal:{name:'Heal',ko:'회복',icon:'heart',color:'#a1d58a',desc:'The enemy recovers health. A Rogue can interrupt.',descKo:'적이 체력을 회복해요. 도적이 방해할 수 있어요.',requires:'rogue'},
 armour:{name:'Armour',ko:'갑옷',icon:'shield',color:'#a3b7d5',desc:'Physical hits are weaker. Wizard magic ignores armour.',descKo:'물리 공격이 약해져요. 마법사는 갑옷을 무시해요.',requires:'wizard'},
 poison:{name:'Poison',ko:'독',icon:'drop',color:'#b6cf71',desc:'A hit and poison for two turns. A Cleric can clear it.',descKo:'공격과 독 피해가 두 턴 지속돼요. 성직자가 독을 없앨 수 있어요.',requires:'cleric'},
 enrage:{name:'Enrage',ko:'분노',icon:'flame',color:'#e8a76b',desc:'The next two attacks get stronger. A Druid weakens them.',descKo:'다음 두 공격이 강해져요. 드루이드가 약화할 수 있어요.',requires:'druid'},
 charge:{name:'Charge',ko:'충전',icon:'spark',color:'#e6c978',desc:'Powers up the next attack. Interrupt with the Rogue.',descKo:'다음 공격이 강해져요. 도적이 방해할 수 있어요.',requires:'rogue'},
 dodge:{name:'Dodge',ko:'회피',icon:'wind',color:'#9cdcd9',desc:'Most physical hits are weaker. Archer and Wizard hit normally.',descKo:'대부분의 물리 공격이 약해져요. 궁수와 마법사는 정상 공격해요.',requiresAny:['archer','wizard']},
 rest:{name:'Rest',ko:'휴식',icon:'moon',color:'#b9abc8',desc:'No enemy attack. Normal damage or support is safe.',descKo:'적이 공격하지 않아요. 공격이나 지원을 할 수 있어요.'}
};
const MONSTERS=[
 {id:'zombie',name:'Zombie',ko:'좀비',title:'The Forgotten Guard',zone:'catacombs',deck:['attack','attack','weak','weak','rest','attack','poison'],hp:1,weight:1},
 {id:'skeleton',name:'Skeleton',ko:'해골 병사',title:'The Bone Watch',zone:'catacombs',deck:['attack','attack','weak','attack','weak','armour','rest'],hp:1.05,weight:1},
 {id:'spider',name:'Giant Spider',ko:'거대 거미',title:'The Webbed Hall',zone:'cavern',deck:['attack','weak','dodge','weak','poison','rest','attack'],hp:1.05,weight:1},
 {id:'troll',name:'Cave Troll',ko:'동굴 트롤',title:'The Troll’s Bridge',zone:'cavern',deck:['heavy','attack','weak','weak','heal','rest','enrage'],hp:1.2,weight:1.15,elite:true},
 {id:'ghost',name:'Ghost',ko:'유령',title:'The Quiet Hall',zone:'catacombs',deck:['dodge','weak','attack','weak','rest','charge','attack'],hp:1.05,weight:1},
 {id:'golem',name:'Stone Golem',ko:'돌 골렘',title:'The Stone Gate',zone:'castle',deck:['armour','heavy','weak','rest','weak','attack','charge'],hp:1.15,weight:1.1,elite:true},
 {id:'sorcerer',name:'Dark Sorcerer',ko:'어둠의 마법사',title:'The Arcane Tower',zone:'castle',deck:['charge','attack','weak','heal','rest','enrage','weak'],hp:1.2,weight:1.1,elite:true},
 {id:'dragon',name:'Dragon',ko:'드래곤',title:'The Final Trial',zone:'dragon',deck:['heavy','attack','weak','weak','charge','heal','armour','enrage','poison','dodge','rest'],hp:2.1,weight:1.25,boss:true}
];
const byMonster=Object.fromEntries(MONSTERS.map(x=>[x.id,x]));
const difficultyLevels=['easy','medium','hard'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pick=(xs,r)=>xs[Math.min(xs.length-1,Math.floor(r()*xs.length))],sum=xs=>xs.reduce((a,b)=>a+b,0),isAttack=t=>['attack','heavy','poison'].includes(t),isDamage=id=>byClass[id]?.role==='damage',round=n=>Math.round(n*10)/10;
const shuffle=(xs,r=Math.random)=>{let a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function partyBounds(players){players=clamp(Math.trunc(players)||2,2,10);return {min:Math.max(4,players),max:Math.min(10,players*3),def:players===2?6:players===3?6:players===4?8:players};}
function owners(players,party){const b=partyBounds(players);if(!Number.isInteger(players)||players<2||players>10||!Number.isInteger(party)||party<b.min||party>b.max)throw Error('Invalid party size');return Array.from({length:players},(_,i)=>Math.floor(party/players)+(i<party%players?1:0)).flatMap((n,i)=>Array(n).fill(i+1));}
function heroesFrom(ids,players){const os=owners(players,ids.length);if(new Set(ids).size!==ids.length||ids.some(x=>!byClass[x]))throw Error('Choose different classes.');if(!ids.some(isDamage))throw Error('Choose at least one damage dealer.');return ids.map((id,i)=>({id,owner:os[i],seat:i}));}
function availableDeck(enemy,heroes){const ids=new Set(heroes.map(h=>h.id));return enemy.deck.flatMap(a=>{
 const spec=ACTIONS[a];
 if(spec.requires&&!ids.has(spec.requires)||spec.requiresAny&&!spec.requiresAny.some(x=>ids.has(x)))return ['weak'];
 // Keep some attacks for any party but favour shorter windows for fragile parties.
 if(a==='heavy'&&!ids.has('paladin')&&!ids.has('knight'))return ['attack'];
 return [a];
});}
function hpFor(enemy,heroes,difficulty){const capacity=sum(heroes.filter(h=>isDamage(h.id)).map(h=>byClass[h.id].power));let f=[.82,1,1.14][difficultyLevels.indexOf(difficulty)]||1;return Math.max(enemy.boss?32:18,Math.round(capacity*enemy.hp*f+Math.max(0,heroes.length-6)*.8));}
function validateConfig(config){
 const players=Number(config.players),party=Number(config.party);owners(players,party);
 return {players,party,theme:config.theme==='paper'?'paper':'dark',difficulty:difficultyLevels.includes(config.difficulty)?config.difficulty:'medium',planSeconds:[20,30,45,60].includes(+config.planSeconds)?+config.planSeconds:45,adaptive:config.adaptive!==false,korean:config.korean!==false,length:['short','normal','long'].includes(config.length)?config.length:'short',encounter:byMonster[config.encounter]?config.encounter:config.encounter==='gauntlet'?'gauntlet':'zombie'};
}
function start(config,ids,enemyId=config.encounter,rng=Math.random,prior=null){
 const c=validateConfig(config),heroes=heroesFrom(ids,c.players);if(heroes.length!==c.party)throw Error('Finish choosing all characters.');
 const e=byMonster[enemyId];if(!e)throw Error('Unknown enemy');
 const m={version:2,config:c,heroes,enemyId,enemyMax:hpFor(e,heroes,c.difficulty),enemyHP:0,partyHP:100,partyMax:100,shield:0,enemyPoison:{amount:0,left:0},partyPoison:{amount:0,left:0},weaken:{factor:0,left:0},enrage:{factor:0,left:0},charge:0,bardBoost:0,round:0,turn:0,phase:'plan',slots:[],assign:{},acted:[],roundActed:[],allActed:false,mortal:false,adaptive:prior?.adaptive?{...prior.adaptive}:Object.fromEntries(heroes.map(h=>[h.owner,{level:difficultyLevels.indexOf(c.difficulty),streak:0}])),last:null,totalTurns:0,log:[]};
 m.enemyHP=m.enemyMax;newRound(m,rng);return m;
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
 const aggression=(enemy.boss?44:32)+dif*6+stage(m)*5;
 const defenders=m.heroes.filter(h=>['knight','paladin','druid','rogue'].includes(h.id)).length;
 const budget=aggression*(defenders?1:.72)*enemy.weight;
 const weights=sum(flat.filter(s=>isAttack(s.type)).map(s=>s.type==='heavy'?1.55:s.type==='poison'?.8:1));
 const base=clamp(budget/Math.max(weights,3),4,enemy.boss?14:12);
 flat.forEach(s=>{s.power=isAttack(s.type)?Math.max(3,Math.round(base*(s.type==='heavy'?1.55:s.type==='poison'?.8:1))):s.type==='heal'?Math.max(2,Math.round(m.enemyMax*.095)):0;});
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
function performance(score){return score>=.85?{name:'Perfect',ko:'완벽',factor:1}:score>=.48?{name:'Good',ko:'좋아요',factor:.75}:{name:'Partial',ko:'부분 성공',factor:.25};}
function personalDifficulty(m,h){return difficultyLevels[m.adaptive[h.owner]?.level??difficultyLevels.indexOf(m.config.difficulty)]||'easy';}
function updateAdaptive(m,h,score){
 if(!m.config.adaptive)return;const a=m.adaptive[h.owner]||(m.adaptive[h.owner]={level:difficultyLevels.indexOf(m.config.difficulty),streak:0});
 if(score<.48){a.streak++;if(a.streak>=2&&a.level>0){a.level--;a.streak=0;}}else a.streak=0;
}
function resolve(m,scores={}){
 if(m.phase!=='ready')return null;
 const slots=current(m),events=[],before={party:m.partyHP,enemy:m.enemyHP,shield:m.shield};
 const boss=m.enemyId==='dragon',previousStage=stage(m);
 const add=(kind,amount,hero,slot,extra={})=>events.push({kind,amount:round(amount||0),hero:hero?.id||null,owner:hero?.owner||null,slot:slot?.id||null,...extra,party:m.partyHP,enemy:m.enemyHP,shield:m.shield});
 const hitEnemy=(n,h,s,kind='damage')=>{
  if(m.mortal)return 0;
  const old=m.enemyHP;m.enemyHP=clamp(round(m.enemyHP-n),0,m.enemyMax);
  if(boss&&(m.roundActed||[]).length<m.heroes.length&&m.enemyHP<=0){m.enemyHP=1;m.mortal=true;}
  add(kind,old-m.enemyHP,h,s);return old-m.enemyHP;
 };
 const hurtParty=(n,s,block=0,h=null,kind='enemy-hit')=>{
  n=Math.max(0,round(n-block));const absorbed=Math.min(n,m.shield);m.shield=round(m.shield-absorbed);if(absorbed)add('shield-hit',absorbed,h,s);
  const old=m.partyHP;m.partyHP=clamp(round(m.partyHP-(n-absorbed)),0,100);add(kind,old-m.partyHP,h,s,{action:s?.type||'poison'});return old-m.partyHP;
 };
 let boost=1;
 const bard=slots.find(s=>s.hero?.id==='bard');
 if(bard){const p=performance(scores.bard??0);if(boss)m.bardBoost=.50*p.factor;else boost+=.50*p.factor;add('inspire',Math.round(.50*p.factor*100),bard.hero,bard,{quality:p.name});}
 for(const s of slots){
   if(m.partyHP<=0&&!boss||m.enemyHP<=0)break;
   const h=s.hero,c=h?byClass[h.id]:null,score=h?clamp(Number(scores[h.id])||0,0,1):0,quality=h?performance(score):null,f=quality?.factor||0;
   if(h){if(!m.acted.includes(h.id))m.acted.push(h.id);if(!m.roundActed)m.roundActed=[];if(!m.roundActed.includes(h.id))m.roundActed.push(h.id);m.allActed=m.acted.length===m.heroes.length;updateAdaptive(m,h,score);add('hero',0,h,s,{quality:quality.name,score,ability:c.ability});}
   // Successful defensive abilities are resolved before that enemy action.
   if(c?.role==='shield'){const old=m.shield;m.shield=clamp(round(m.shield+18*f),0,35);add('shield',m.shield-old,h,s);}
   if(c?.role==='weaken'){m.weaken={factor:.45*f,left:3};add('weaken',Math.round(45*f),h,s);}
   let cancel=c?.role==='interrupt'&&!['weak','rest','armour','dodge'].includes(s.type)?f:0;
   if(cancel)add('interrupt',Math.round(cancel*100),h,s);
   if(isAttack(s.type)){
     let power=s.power;
     if(m.charge){power*=1+m.charge;m.charge=0;}
     if(m.enrage.left){power*=1+m.enrage.factor;if(!--m.enrage.left)m.enrage.factor=0;}
     if(m.weaken.left){power*=1-m.weaken.factor;if(!--m.weaken.left)m.weaken.factor=0;}
     power=round(power*(1-cancel));const block=c?.role==='defend'?power*f:0;
     if(block)add('block',block,h,s);
     // Rogue's cancellation or Knight's full block prevents poison; shield absorbs damage but not poison.
     if(!m.mortal&&m.partyHP>0){const damage=hurtParty(power,s,block,h);
      if(s.type==='poison'&&power-block>.5&&cancel<1){m.partyPoison={amount:Math.max(1,round(3*(1-cancel))),left:2};add('poisoned',m.partyPoison.amount,h,s);}
     }
   }else if(s.type==='heal'&&!m.mortal){const old=m.enemyHP;m.enemyHP=clamp(round(m.enemyHP+s.power*(1-cancel)),0,m.enemyMax);add('enemy-heal',m.enemyHP-old,h,s);}
   else if(s.type==='charge'&&!m.mortal){m.charge=.55*(1-cancel);add('charge',Math.round(m.charge*100),h,s);}
   else if(s.type==='enrage'&&!m.mortal&&cancel<1){m.enrage={factor:.35*(1-cancel),left:2};add('enrage',Math.round(m.enrage.factor*100),h,s);}
   else if(!isAttack(s.type)){add('window',0,h,s,{action:s.type});}
   // Offensive and restorative effects happen after the action in their slot.
   if(c?.role==='heal'){
    const old=m.partyHP;m.partyHP=clamp(round(m.partyHP+18*f),0,100);add('heal',m.partyHP-old,h,s);
    if(m.partyPoison.left){if(f>=.75)m.partyPoison={amount:0,left:0};else m.partyPoison.left=Math.max(0,m.partyPoison.left-1);add('cure',0,h,s);}
   }
   if(c?.role==='damage'&&!m.mortal){
    const multiplier=s.type==='weak'?1.35:s.type==='armour'&&h.id!=='wizard'?.48:s.type==='dodge'&&!['wizard','archer','alchemist'].includes(h.id)?.40:1;
    const amount=c.power*f*multiplier*boost*(boss?1+(m.bardBoost||0):1);if(boss)m.bardBoost=0;
    if(h.id==='alchemist'){const tick=round(amount/3);m.enemyPoison={amount:round(m.enemyPoison.amount+tick),left:Math.max(m.enemyPoison.left,3)};add('enemy-poison',tick,h,s);}
    else hitEnemy(amount,h,s,h.id==='wizard'?'magic':h.id==='archer'?'arrow':'damage');
   }
   // An otherwise lethal enemy action is allowed to be rescued by a Cleric in that slot.
   if(m.partyHP<=0&&!m.mortal)break;
 }
 if(m.enemyPoison.left&&m.partyHP>0&&!m.mortal&&m.enemyHP>0){hitEnemy(m.enemyPoison.amount,null,null,'poison-tick');if(!--m.enemyPoison.left)m.enemyPoison.amount=0;}
 if(m.partyPoison.left&&m.partyHP>0&&m.enemyHP>0&&!m.mortal){hurtParty(m.partyPoison.amount,null,0,null,'poison-tick-party');if(!--m.partyPoison.left)m.partyPoison.amount=0;}
 if(boss&&m.mortal&&(m.roundActed||[]).length===m.heroes.length)m.enemyHP=0;
 // All heroes get the dragon spotlight, even if a strong party reaches lethal early.
 if(boss&&m.partyHP<=0&&!m.allActed){
  // Retain loss possibility at the last hero, but finish the trial without eliminating a student.
  m.partyHP=1;add('last-stand',0,null,null);
 }
 const final=m.enemyHP<=0?'win':m.partyHP<=0?'loss':m.turn>=m.slots.length-1?'round-end':'next';
 m.totalTurns++;
 if(boss&&stage(m)>previousStage&&m.enemyHP>0)add('phase',stage(m)+1,null,null);
 m.phase='result';m.last={events,before,final,turn:m.turn,round:m.round};
 m.log.push({round:m.round,turn:m.turn,outcome:final,party:m.partyHP,enemy:m.enemyHP});return m.last;
}
function advance(m,rng=Math.random){if(m.phase!=='result'||!m.last)return false;const f=m.last.final;
 if(f==='win'||f==='loss'){m.phase=f;return f;}
 if(f==='round-end'){newRound(m,rng);return 'plan';}
 m.turn++;m.phase='ready';return 'ready';
}
function path(length,rng=Math.random){const ordinary=shuffle(MONSTERS.filter(x=>!x.boss).map(x=>x.id),rng);return [...ordinary.slice(0,length==='long'?4:length==='normal'?2:1),'dragon'];}
return {CLASSES,ACTIONS,MONSTERS,byClass,byMonster,difficultyLevels,partyBounds,owners,heroesFrom,availableDeck,hpFor,validateConfig,start,newRound,allSlots,assignedHeroes,fromSlot,validAssignment,fillPlan,place,autofill,begin,current,performance,personalDifficulty,updateAdaptive,resolve,advance,stage,path,isAttack,isDamage};
});
