/* Two sides, one or three groups per side. Pure, deterministic rules.
   An entire side locks actions before either side acts. Defence/support
   effects happen before attacks within a side; KO is checked after the batch. */
const BattleCore=(()=>{
'use strict';
const BASIC=8, CHARGE_MAX=4;
const shuffle=(items,rng=Math.random)=>{const arr=[...items];for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
function deckFor(bank,rng){
 const pools=Object.fromEntries(['easy','medium','hard'].map(k=>[k,shuffle(bank.filter(q=>q.difficulty===k),rng)]));
 if(pools.easy.length*2!==pools.medium.length||pools.easy.length!==pools.hard.length||pools.easy.length+pools.medium.length+pools.hard.length!==bank.length)return shuffle(bank,rng);
 const deck=[];while(pools.easy.length)deck.push(pools.easy.pop(),pools.medium.pop(),pools.medium.pop(),pools.hard.pop());return deck;
}
function create(animals,bank,maxHp=100,rng=Math.random){
 if(![2,6].includes(animals.length)||animals.some(a=>!a)||![50,100,200].includes(maxHp)||!bank.length)throw Error('Invalid setup');
 const n=animals.length/2;
 for(let side=0;side<2;side++)if(new Set(animals.slice(side*n,(side+1)*n).map(a=>a.id)).size!==n)throw Error('Duplicate animal on same side');
 const lanes=[shuffle(Array.from({length:n},(_,i)=>i),rng),shuffle(Array.from({length:n},(_,i)=>i),rng)];
 return {n,fighters:animals.map((animal,id)=>({id,side:Math.floor(id/n),lane:lanes[Math.floor(id/n)][id%n],animal,hp:maxHp,maxHp,charge:0,guard:false,defenceReady:1,shield:0,shieldTurns:0,basicLock:0,reflect:0,nextBoost:0})),bank,deck:deckFor(bank,rng),rng,round:0,question:null,eligible:[],qualified:false,actedSides:[],sideTurns:[0,0],stun:[0,0],focus:[null,null],king:[null,null],finished:false,winners:[],reason:''};
}
const clone=s=>({...s,fighters:s.fighters.map(f=>({...f})),eligible:[...s.eligible],actedSides:[...s.actedSides],sideTurns:[...s.sideTurns],stun:[...s.stun],focus:s.focus.map(x=>x?{...x}:null),king:[...s.king],winners:[...s.winners]});
const sideF=(s,side)=>s.fighters.filter(f=>f.side===side).sort((a,b)=>a.lane-b.lane);
const opponent=(s,i)=>s.fighters.find(f=>f.side!==s.fighters[i].side&&f.lane===s.fighters[i].lane);
// Same redirection rule for the singing challenge and actual attacks.
function attackTarget(s,i,t=opponent(s,i),turn=s.sideTurns[s.fighters[i].side]+1){
 const side=s.fighters[i].side,enemy=1-side;
 if(t.side===side)return t;
 if(s.king[enemy]!==null)return s.fighters[s.king[enemy]];
 const focus=s.focus[side];
 return focus&&focus.at===turn?s.fighters[focus.target]:t;
}
const weakest=(s,i)=>{let f=s.fighters[i],others=sideF(s,f.side).filter(t=>t.id!==i&&t.hp>0);if(!others.length)return f;return others.sort((a,b)=>a.hp-b.hp||a.lane-b.lane)[0];};
function next(s){
 if(s.finished||!s.deck.length)return s;
 const out=clone(s);out.round++;out.eligible=[];out.qualified=false;out.actedSides=[];
 const source=s.deck[0];out.deck=s.deck.slice(1);out.question={...source,options:shuffle(source.options.map(([en,ko],i)=>({en,ko,correct:i===0})),s.rng)};
 return out;
}
function qualify(s,ids){
 if(s.finished||s.qualified||!s.question)return s;
 const set=new Set(ids),out=clone(s);out.qualified=true;
 out.eligible=out.fighters.filter(f=>f.hp>0&&set.has(f.id)).map(f=>f.id);
 for(const f of out.fighters)f.charge=set.has(f.id)?Math.min(CHARGE_MAX,f.charge+1):0;
 return out;
}
function available(s,i,move){
 const f=s.fighters[i];if(s.finished||!f||f.hp<=0||!s.eligible.includes(i)||s.actedSides.includes(f.side)||s.stun[f.side]||![1,2,3,4].includes(move))return false;
 if(move===1)return !f.basicLock;
 if(move===2)return s.round>=f.defenceReady&&!f.guard;
 if(move===3)return f.charge>=2;
 return f.charge>=4;
}
const legal=(s,i)=>[1,2,3,4].filter(m=>available(s,i,m));
const readyIds=s=>s.eligible.filter(i=>legal(s,i).length);
function order(s){
 const sides=[0,1].filter(side=>s.eligible.some(i=>s.fighters[i].side===side));
 if(sides.length===2)return s.rng()<.5?[0,1]:[1,0];
 return sides.length?[sides[0],1-sides[0]]:[0,1];
}
function leaders(s){const h=[0,1].map(side=>sideF(s,side).reduce((sum,f)=>sum+f.hp,0));return h[0]===h[1]?[0,1]:h[0]>h[1]?[0]:[1];}
function evaluate(s){
 const loser=[0,1].filter(side=>sideF(s,side).some(f=>f.hp<=0));
 if(loser.length){s.finished=true;s.winners=loser.length===2?[0,1]:[1-loser[0]];s.reason='ko';}
}
// All events describe actual resolved amounts, allowing one animated batch.
function resolveSide(s,side,choices,singing={}){
 if(s.finished||s.actedSides.includes(side)||![0,1].includes(side))return {state:s,events:[],moves:[]};
 const out=clone(s),enemy=1-side,events=[],moves=[],attacks=[],effects=[],buff=new Map(),damageBy=new Map();
 const actors=sideF(out,side).filter(f=>s.eligible.includes(f.id)&&f.hp>0);
 const legalActors=actors.filter(f=>available(s,f.id,choices[f.id]));
 const actionCount=++out.sideTurns[side];out.actedSides.push(side);
 const event=(actor,target,kind,n=0,extra={})=>events.push({actor,target,kind,n,...extra});
 const shield=(actor,t,n,turns=0)=>{if(t.hp<=0)return;const before=t.shield;
  // No stacking: refresh duration or replace with a stronger shield.
  if(n>=t.shield){t.shield=n;t.shieldTurns=turns;}else if(turns&&t.shieldTurns)t.shieldTurns=Math.max(t.shieldTurns,turns);
  event(actor,t.id,'shield',Math.max(0,t.shield-before));};
 const heal=(actor,t,n)=>{if(t.hp<=0)return;const before=t.hp;t.hp=Math.min(t.maxHp,t.hp+n);event(actor,t.id,'heal',t.hp-before);};
 const allOwn=()=>sideF(out,side), allEnemy=()=>sideF(out,enemy);
 const guard=(actor,t)=>{if(!t.guard){t.guard=true;event(actor,t.id,'guard');}};
 const atk=(f,targets,power,after=null,hits=1)=>attacks.push({f,targets,power,after,hits});
 let stampede=null,monkeyBoost=false;
 if(s.stun[side]){
  out.stun[side]=Math.max(0,out.stun[side]-1);
  for(const f of sideF(out,side))event(f.id,f.id,'stunned');
 }else{
  // Determine legal choices against the pre-phase snapshot. All selected
  // actions still resolve even when an animal is KO'd during this batch.
  for(const f of legalActors){
   const m=choices[f.id],a=f.animal.id,t=opponent(out,f.id),w=weakest(out,f.id);
   moves.push({actor:f.id,move:f.animal.moves[m-1]});
   if(m===2){f.defenceReady=out.round+2;effects.push(()=>guard(f.id,f));continue;}
   if(m===1){atk(f,[t],BASIC);continue;}
   f.charge-=m===3?2:4;
   if(m===3)switch(a){
    case 'gorilla':atk(f,[t],BASIC,null,2);break;
    case 'crocodile':atk(f,allEnemy(),out.n===1?16:BASIC);break;
    case 'giraffe':atk(f,[t],BASIC,(hit,hitTargets)=>{for(const foe of hitTargets){if(foe.side!==side){foe.basicLock=1;event(f.id,foe.id,'locked');}}});break;
    case 'elephant':effects.push(()=>shield(f.id,w,15,2));break;
    case 'buffalo':atk(f,allEnemy(),BASIC,(hits)=>{if(hits)shield(f.id,f,hits*4);});break;
    case 'penguin':effects.push(()=>guard(f.id,w));break;
    case 'monkey':if(out.n===1){atk(f,[t],BASIC,()=>{f.nextBoost=5;event(f.id,f.id,'boost',5);});}else effects.push(()=>{monkeyBoost=true;for(const ally of allOwn())event(f.id,ally.id,'boost',5);});break;
    case 'seal':effects.push(()=>heal(f.id,w,15));break;
    case 'parrot':effects.push(()=>allOwn().forEach(ally=>heal(f.id,ally,out.n===1?12:5)));break;
   }
   else switch(a){
    case 'gorilla':atk(f,allEnemy(),out.n===1?24:16);break;
    case 'crocodile':if(out.n===1)atk(f,[t],24,(hit,hitTargets)=>{for(const foe of hitTargets){foe.basicLock=1;event(f.id,foe.id,'locked');}});else effects.push(()=>{out.focus[side]={target:t.id,at:actionCount+1};event(f.id,t.id,'marked');});break;
    case 'giraffe':if(out.n===1){atk(f,[t],24);atk(f,[f],BASIC);}else atk(f,out.fighters.slice(),BASIC);break;
    case 'elephant':effects.push(()=>{out.stun[enemy]=1;for(const foe of allEnemy())event(f.id,foe.id,'stun');});if(out.n===1)atk(f,[t],12);break;
    case 'buffalo':atk(f,[t],20);stampede=f.id;break;
    case 'penguin':effects.push(()=>{f.reflect=2;event(f.id,f.id,'reflect-ready');});break;
    case 'monkey':effects.push(()=>{out.king[side]=f.id;event(f.id,f.id,'king');});if(out.n===1)atk(f,[t],16);break;
    case 'seal':effects.push(()=>{allOwn().forEach(ally=>heal(f.id,ally,out.n===1?25:12));allEnemy().forEach(foe=>{if(foe.shield){foe.shield=0;foe.shieldTurns=0;event(f.id,foe.id,'stripped');}});});break;
    case 'parrot':effects.push(()=>allOwn().forEach(ally=>shield(f.id,ally,5)));atk(f,[t],singing[f.id]===true?10:30);break;
   }
  }
  for(const effect of effects)effect();
  if(monkeyBoost)for(const f of allOwn())buff.set(f.id,5);
  for(const f of allOwn())if(f.nextBoost)buff.set(f.id,(buff.get(f.id)||0)+f.nextBoost);
  // A damage event first uses guard, then shield. King redirects hostile
  // attacks before other targeting; focus narrows even an area attack to
  // one target, never multiplying it. Friendly Whip damage stays friendly.
  for(const plan of attacks){
   const {f,power,after,hits}=plan;let hitCount=0;const hitTargets=[];
   let targets=plan.targets.map(t=>attackTarget(out,f.id,t,actionCount));
   targets=[...new Map(targets.map(t=>[t.id,t])).values()];
   for(const t of targets)for(let h=0;h<hits;h++){
    let value=power;
    if(t.side!==side&&buff.has(f.id)){value+=buff.get(f.id);buff.delete(f.id);f.nextBoost=0;}
    if(t.side!==side&&out.king[enemy]===t.id){event(f.id,t.id,'king-block');continue;}
    if(t.side!==side&&t.reflect>0){
     // Reflection is a new returned hit, not recursive; it can be blocked.
     event(f.id,t.id,'reflected',value);applyHit(t,f,value,false);continue;
    }
    if(applyHit(f,t,value,true)){hitCount++;if(!hitTargets.includes(t))hitTargets.push(t);}
   }
   if(after)after(hitCount,hitTargets);
  }
  if(stampede!==null)for(const ally of allOwn().filter(f=>out.n===1||f.id!==stampede)){
   const n=Math.min(15,damageBy.get(ally.id)||0);if(n>0)shield(stampede,ally,n);
  }
 }
 function applyHit(f,t,power,countDamage){
  if(t.guard){t.guard=false;event(f.id,t.id,'blocked');return false;}
  const shieldHit=Math.min(t.shield,power);t.shield-=shieldHit;if(t.shield===0)t.shieldTurns=0;
  if(shieldHit)event(f.id,t.id,'absorbed',shieldHit);
  const damage=Math.min(t.hp,Math.max(0,power-shieldHit));t.hp-=damage;
  event(f.id,t.id,'damage',damage);
  if(countDamage&&t.side!==f.side&&damage)damageBy.set(f.id,(damageBy.get(f.id)||0)+damage);
  return damage>0||shieldHit>0;
 }
 // Cooldowns with durations use actual side turns, so losing the coin
 // never makes a newly applied defence/reflect/taunt expire early.
 for(const f of sideF(out,side))if(f.basicLock&&s.fighters[f.id].basicLock)f.basicLock=Math.max(0,f.basicLock-1);
 for(const f of sideF(out,enemy)){
  if(f.reflect>0)f.reflect--;
  if(f.shieldTurns>0){f.shieldTurns--;if(!f.shieldTurns)f.shield=0;}
 }
 if(out.king[enemy]!==null)out.king[enemy]=null;
 if(out.focus[side]&&out.focus[side].at<=actionCount)out.focus[side]=null;
 out.eligible=out.eligible.filter(i=>out.fighters[i].side!==side);
 evaluate(out);return {state:out,events,moves};
}
function endRound(s){
 let out=s;
 for(const side of [0,1])if(!out.finished&&!out.actedSides.includes(side))out=resolveSide(out,side,{}).state;
 out=clone(out);out.eligible=[];
 if(!out.finished&&!out.deck.length){out.finished=true;out.winners=leaders(out);out.reason='deck';}return out;
}
return {BASIC,shuffle,deckFor,create,next,qualify,available,legal,readyIds,order,resolveSide,leaders,endRound,sideF,opponent,weakest,attackTarget};
})();
if(typeof module!=='undefined')module.exports=BattleCore;
