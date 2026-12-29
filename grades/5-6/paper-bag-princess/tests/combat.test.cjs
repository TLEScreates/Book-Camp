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
for(const id of Object.keys(M.V))for(let v=0;v<3;v++)for(const d of ['easy','medium','hard'])for(const boss of [false,true]){
 let s=M.create(id,v,d,boss,rng(44));let guard=0;while(!s.done&&guard++<80){M.tick(s,s.mode==='timing'?200:160);if(s.elapsed<(s.preview||0))continue;if(boss){let t=M.bossTarget(s);if(t)M.act(s,t.x,t.y);}else if(s.mode==='timing'){let z=M.zone(s),m=M.marker(s);if(m>=z.left&&m<=z.right)M.act(s,240,200);}else if(['match','sequence','memory'].includes(s.mode)){let want=s.mode==='match'?s.want:s.pattern[s.hits],b=M.buttons(s).find(v=>v.v===want);M.act(s,b.x+b.w/2,b.y+b.h/2);}else{let t=M.target(s);M.act(s,t.x,t.y);}}
 assert(s.done);assert(M.score(s)>=.85,id+' '+v+' '+d+' '+boss+' score '+M.score(s));}
let m=C.start({players:2,party:6,difficulty:'hard',encounter:'zombie'},['knight','barbarian','archer','cleric','rogue','wizard']);let h=m.heroes[0];C.updateAdaptive(m,h,0);C.updateAdaptive(m,h,0);assert.equal(C.personalDifficulty(m,h),'medium');let row=m.slots.find(s=>s.length>=2);assert(C.place(m,m.heroes[0].id,row[0].id).ok);assert(!C.place(m,m.heroes[1].id,row[1].id).ok);
for(const id of Object.keys(M.V)){let prev=-1;for(let b of [false,true]){let seq=Array.from({length:12},()=>C.nextMini(m,id,b));for(let i=0;i<seq.length;i+=3)assert.equal(new Set(seq.slice(i,i+3)).size,3);for(let i=1;i<seq.length;i++)assert.notEqual(seq[i],seq[i-1]);}}
for(let p=4;p<=10;p++)assert.deepEqual(C.partyBounds(p).choices,[p]);
assert.deepEqual(C.partyBounds(2).choices,[4,6]);assert.deepEqual(C.partyBounds(3).choices,[3,6,9]);
console.log({instances,turns,wins,losses,miniVariants:60,miniDifficultyCases:180});
