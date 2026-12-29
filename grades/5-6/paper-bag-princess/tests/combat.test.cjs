const assert=require('node:assert/strict'),C=require('../dungeon-core.js'),M=require('../dungeon-minis.js');
let instances=0,turns=0,wins=0,losses=0;
function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function shuffle(xs,r){const a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
for(let p=2;p<=10;p++){const b=C.partyBounds(p);for(let n of b.choices){for(const e of C.MONSTERS){for(let seed=1;seed<=8;seed++){const r=rng(seed+p*37+n*131),ids=shuffle(C.CLASSES.map(h=>h.id),r).slice(0,n);if(!ids.some(C.isDamage))ids[0]='barbarian';const config={players:p,party:n,encounter:e.id,difficulty:['easy','medium','hard'][seed%3]};const m=C.start(config,ids,e.id,r);instances++;
 let guard=0;
 while(!['win','loss'].includes(m.phase)&&guard++<160){
 if(m.phase==='plan'){let slots=C.allSlots(m);assert.equal(e.boss?m.slots.length:n,n);if(!e.boss)assert(m.slots.length>=3&&m.slots.length<=7);for(let row of m.slots)assert(row.length>=1&&row.length<=3);for(let s of slots){const a=C.ACTIONS[s.type];if(a.requires)assert(ids.includes(a.requires));if(a.requiresAny)assert(a.requiresAny.some(id=>ids.includes(id)));}
 assert(C.autofill(m));assert.equal(Object.values(m.assign).length,n);assert(C.validAssignment(m,m.assign));assert.equal(new Set(Object.values(m.assign)).size,n);assert(C.begin(m));}
 if(m.phase==='ready'){const cur=C.current(m).filter(s=>s.hero);assert(cur.length<=3);assert.equal(new Set(cur.map(s=>s.hero.owner)).size,cur.length);if(e.boss)assert.equal(cur.length,1);const scores=Object.fromEntries(cur.map(s=>[s.hero.id,seed%3===0?0:seed%3===1?1:.65]));assert(C.resolve(m,scores));turns++;assert(m.partyHP>=0&&m.partyHP<=100&&m.enemyHP>=0&&m.enemyHP<=m.enemyMax);if(e.boss&&m.last.final==='win')assert.equal(m.acted.length,n);}
 if(m.phase==='result')C.advance(m,r);
 }
 assert(guard<160,'Encounter should terminate with all good or all poor performance');if(m.phase==='win')wins++;else losses++;
}}}}
let m=C.start({players:2,party:6,difficulty:'hard',encounter:'zombie'},['knight','barbarian','archer','cleric','rogue','wizard']);let h=m.heroes[0];C.updateAdaptive(m,h,0);C.updateAdaptive(m,h,0);assert.equal(C.personalDifficulty(m,h),'medium');let row=m.slots.find(s=>s.length>=2);assert(C.place(m,m.heroes[0].id,row[0].id).ok);assert(!C.place(m,m.heroes[1].id,row[1].id).ok);
for(const id of Object.keys(M.V)){let prev=-1;for(let b of [false,true]){let seq=Array.from({length:12},()=>C.nextMini(m,id,b));for(let i=0;i<seq.length;i+=3)assert.equal(new Set(seq.slice(i,i+3)).size,3);for(let i=1;i<seq.length;i++)assert.notEqual(seq[i],seq[i-1]);}}
for(let p=4;p<=10;p++)assert.deepEqual(C.partyBounds(p).choices,[p]);
assert.deepEqual(C.partyBounds(2).choices,[4,6]);assert.deepEqual(C.partyBounds(3).choices,[3,6,9]);
console.log({instances,turns,wins,losses,miniVariants:60});
const rated=C.start({players:4,party:4,difficulty:'medium',encounter:'zombie'},['knight','barbarian','cleric','wizard'],'zombie',rng(6));
rated.phase='win';rated.totalTurns=rated.fastTurns;rated.round=rated.fastRounds;assert.equal(C.summary(rated).stars,5);
rated.partyHP=99.9;assert(C.summary(rated).stars<5);rated.partyHP=100;rated.totalTurns=rated.fastTurns+1;rated.round=rated.fastRounds+1;assert(C.summary(rated).stars<5);
rated.phase='loss';assert.equal(C.summary(rated).stars,0);
console.log('Party five-star full-health and encounter-specific round requirements verified.');
// All class compositions: strict ascending health and enough HP to withstand an
// optimally played whole first round, including weakness and Bard multipliers.
let profileCount=0;
for(let mask=1;mask<1<<C.CLASSES.length;mask++){
 const h=C.CLASSES.filter((_,i)=>mask&(1<<i)).map(c=>({id:c.id}));
 if(h.length<3||!h.some(c=>C.isDamage(c.id)))continue;
 for(let difficulty of C.difficultyLevels){
  let previous=0;
  for(const e of C.MONSTERS){let hp=C.hpFor(e,h,difficulty);assert(hp>C.damageBudget(e,h));assert(hp>=previous);previous=hp;}
  profileCount++;
 }
}
const ids4=['knight','barbarian','archer','wizard'];
for(const e of C.MONSTERS){
 let turns=[],wins=0;
 for(let seed=1;seed<=100;seed++){
  const r=rng(seed*117),m=C.start({players:4,party:4,difficulty:'medium',encounter:e.id},ids4,e.id,r);
  while(!['win','loss'].includes(m.phase)&&m.totalTurns<90){
   if(m.phase==='plan'){C.autofill(m);C.begin(m);}
   if(m.phase==='ready'){C.resolve(m,Object.fromEntries(C.current(m).filter(s=>s.hero).map(s=>[s.hero.id,1])));assert(!(m.round===1&&m.last.final==='win'));}
   if(m.phase==='result')C.advance(m,r);
  }
  if(m.phase==='win')wins++;turns.push(m.totalTurns);
 }
 console.log(e.id,'perfect four-player trials',wins+'/100','turns',Math.min(...turns)+'–'+Math.max(...turns),'avg',(turns.reduce((a,b)=>a+b)/turns.length).toFixed(1),'HP',C.hpFor(e,ids4.map(id=>({id})),'medium'));
}
console.log('HP progression and first-round damage floor checked over',profileCount,'class/difficulty profiles.');

// Zero stars must have exactly the same combat effect as leaving a slot empty,
// including existing shields, damage-over-time, buffs, and debuffs.
const idle={score:0,complete:false,errors:0,elapsed:8000,par:5000,hits:0,goal:5};
assert.equal(C.playerStars(idle),0);assert.equal(C.performance(idle).factor,0);
assert.equal(C.performance(0.1).factor,.25);assert.equal(C.performance(.65).factor,.75);assert.equal(C.performance(1).factor,1);
const effectKinds=['damage','arrow','magic','enemy-poison','block','shield','heal','cure','interrupt','weaken','inspire'];
function isolated(id,type,monster='zombie'){
 const ids=[id,...C.CLASSES.map(c=>c.id).filter(c=>c!==id&&c!=='barbarian').slice(0,2),'barbarian'].filter((c,i,a)=>a.indexOf(c)===i);
 if(ids.length<4)ids.push('wizard');
 const m=C.start({players:4,party:4,difficulty:'medium',encounter:monster},ids,monster,rng(44));
 m.partyHP=65;m.enemyHP=Math.round(m.enemyMax/2);m.shield=5;
 m.partyPoison={amount:3,left:2};m.enemyPoison={amount:2,left:2};
 m.weaken={factor:.4,left:2};m.enrage={factor:.2,left:2};m.charge=.55;m.bardBoost=.5;
 m.slots=[[{id:'0-0',turn:0,index:0,type,power:8}]];m.assign={'0-0':id};m.phase='ready';
 return m;
}
const state=m=>[m.partyHP,m.enemyHP,m.shield,m.partyPoison,m.enemyPoison,m.weaken,m.enrage,m.charge,m.bardBoost];
let zeroCases=0;
for(const c of C.CLASSES)for(const type of Object.keys(C.ACTIONS))for(const monster of ['zombie','dragon']){
 const m=isolated(c.id,type,monster),empty=JSON.parse(JSON.stringify(m));empty.assign={};
 C.resolve(m,{[c.id]:idle});C.resolve(empty,{});
 assert.deepEqual(state(m),state(empty),c.id+' '+type+' '+monster+' changed state with no stars');
 const rating=m.ratings[0];assert.equal(rating.stars,0);assert.equal(rating.value,0);assert.equal(rating.failed,true);assert.equal(rating.executed,false);assert.equal(C.summary(m).mvp.length,0);
 assert(!m.last.events.some(e=>e.hero===c.id&&effectKinds.includes(e.kind)),c.id+' performed an ability despite zero stars');
 assert(m.acted.includes(c.id),'Failed attempt still consumes the hero’s turn');
 zeroCases++;
}
// Reproduce the classroom report: two students succeed while the Barbarian does nothing.
const mixed=C.start({players:4,party:4,difficulty:'medium',encounter:'zombie'},['knight','barbarian','paladin','cleric'],'zombie',rng(17));
mixed.slots=[[{id:'0-0',turn:0,index:0,type:'attack',power:8},{id:'0-1',turn:0,index:1,type:'weak',power:0},{id:'0-2',turn:0,index:2,type:'attack',power:8}]];
mixed.assign={'0-0':'knight','0-1':'barbarian','0-2':'paladin'};mixed.phase='ready';let enemyBefore=mixed.enemyHP;
C.resolve(mixed,{knight:1,barbarian:idle,paladin:1});
assert.equal(mixed.enemyHP,enemyBefore);assert(mixed.last.events.some(e=>e.kind==='block'&&e.amount>0));assert(mixed.last.events.some(e=>e.kind==='shield'&&e.amount>0));assert(!mixed.last.events.some(e=>e.kind==='damage'&&e.hero==='barbarian'));
console.log('Zero-star combat regression:',zeroCases,'class/action/encounter combinations, mixed success and idle player passed.');
