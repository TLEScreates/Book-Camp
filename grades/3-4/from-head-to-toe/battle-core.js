/* Deterministic, independently testable classroom battle rules. */
const BattleCore=(()=>{
'use strict';
const shuffle=(items,rng=Math.random)=>{const arr=[...items];for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
function deckFor(bank,rng){
 const pools=Object.fromEntries(['easy','medium','hard'].map(k=>[k,shuffle(bank.filter(q=>q.difficulty===k),rng)]));
 if(pools.easy.length*2!==pools.medium.length||pools.easy.length!==pools.hard.length||pools.easy.length+pools.medium.length+pools.hard.length!==bank.length)return shuffle(bank,rng);
 const deck=[];while(pools.easy.length)deck.push(pools.easy.pop(),pools.medium.pop(),pools.medium.pop(),pools.hard.pop());return deck;
}
function create(animals,bank,maxHp=100,rng=Math.random){
 if(animals.length!==2||animals.some(a=>!a)||![70,100,130].includes(maxHp)||!bank.length)throw Error('Invalid setup');
 return {fighters:animals.map((animal,i)=>({id:i,animal,hp:maxHp,maxHp,charge:0,guardUntil:0,uniqueReady:1,defenceReady:1,firstHit:true,boost:0,weaken:0,armor:0})),bank,deck:deckFor(bank,rng),rng,round:0,question:null,eligible:[],finished:false,winners:[]};
}
const clone=s=>({...s,fighters:s.fighters.map(f=>({...f})),eligible:[...s.eligible]});
function next(s){
 if(s.finished||!s.deck.length)return s;
 const out=clone(s);out.round++;out.eligible=[];const source=s.deck[0];out.deck=s.deck.slice(1);
 out.question={...source,options:shuffle(source.options.map(([en,ko],i)=>({en,ko,correct:i===0})),s.rng)};
 for(const f of out.fighters)if(f.guardUntil<out.round)f.guardUntil=0;
 return out;
}
function qualify(s,ids){
 if(s.finished||s.eligible.length)return s;
 const set=new Set(ids);const out=clone(s);out.eligible=[0,1].filter(i=>set.has(i)&&out.fighters[i].hp>0);
 for(const i of out.eligible)out.fighters[i].charge=Math.min(3,out.fighters[i].charge+1);
 return out;
}
function available(s,i,move){
 const f=s.fighters[i];if(!f||f.hp<=0||!s.eligible.includes(i)||![1,2,3,4].includes(move))return false;
 if(move===2)return s.round>=f.defenceReady&&!f.guardUntil;
 if(move===3)return s.round>=f.uniqueReady;
 if(move===4)return f.charge>=3;
 return true;
}
function order(s){return s.eligible.length===2?(s.rng()<.5?[0,1]:[1,0]):[...s.eligible];}
function heal(f,n){const before=f.hp;f.hp=Math.min(f.maxHp,f.hp+n);return f.hp-before;}
function action(s,i,move,position){
 if(s.finished||!available(s,i,move))return {state:s,event:null};
 const out=clone(s),f=out.fighters[i],target=out.fighters[1-i],m=f.animal.moves[move-1],pass=f.animal.passive.kind;
 const e={actor:i,target:1-i,move:m,damage:0,heal:0,targetHeal:0,blocked:false,notes:[]};
 if(move===2){
  f.guardUntil=out.round+1;f.defenceReady=out.round+2;
  if(pass==='defenceHeal'){e.heal=heal(f,5);if(e.heal)e.notes.push('Rest and recover!');}
  e.notes.push('Guard ready!');
 }else{
  if(move===3)f.uniqueReady=out.round+2;
  if(move===4)f.charge-=3;
  let power=m.power;
  if(pass==='basicPlus'&&move===1)power+=2;
  if(pass==='first'&&position===0)power+=2;
  if(pass==='second'&&position===1)power+=3;
  if(pass==='lowHealth'&&f.hp<=f.maxHp/2)power+=3;
  // Consume one-shot attack modifiers on attempted attacks.
  power+=f.boost-f.weaken;f.boost=0;f.weaken=0;
  if(target.guardUntil>=out.round&&target.guardUntil>0){
   target.guardUntil=0;e.blocked=true;e.notes.push('Blocked!');
   if(target.animal.passive.kind==='guardHeal')e.targetHeal=heal(target,6);
  }else{
   if(pass==='firstHit'&&f.firstHit){power+=4;f.firstHit=false;e.notes.push('Strong start!');}
   if(target.animal.passive.kind==='armor')power-=2;
   if(target.armor){power-=target.armor;target.armor=0;}
   e.damage=Math.min(target.hp,Math.max(0,power));target.hp-=e.damage;
   if(m.extra==='weaken'&&target.hp>0){target.weaken=3;e.notes.push('Weakened!');}
   if(m.extra==='boost4'){f.boost=4;e.notes.push('Power up!');}
   if(m.extra==='armor4'){f.armor=4;e.notes.push('Armour up!');}
   if(m.extra==='heal4')e.heal=heal(f,4);
   if(m.extra==='heal6')e.heal=heal(f,6);
  }
 }
 out.eligible=out.eligible.filter(x=>x!==i);
 if(target.hp===0){out.finished=true;out.winners=[i];}
 return {state:out,event:e};
}
function leaders(s){const [a,b]=s.fighters;return a.hp===b.hp?[0,1]:a.hp>b.hp?[0]:[1];}
function endRound(s){const out=clone(s);out.eligible=[];if(!out.finished&&!out.deck.length){out.finished=true;out.winners=leaders(out);}return out;}
return {shuffle,deckFor,create,next,qualify,available,order,action,leaders,endRound};
})();
if(typeof module!=='undefined')module.exports=BattleCore;
