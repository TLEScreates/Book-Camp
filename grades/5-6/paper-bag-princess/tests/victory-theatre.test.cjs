const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const T=require('../theatre-intro.js'),C=require('../dungeon-core.js'),E=require('../exploration-core.js'),D=require('../exploration-activities-data.js'),L=require('../campaign-link.js');
test('victory act has clean assets, bilingual dialogue, deterministic puppet bows for each party size',()=>{
 assert.equal(T.VICTORY_DURATION,68);
 assert(T.VICTORY_CUES.every((c,i)=>/[가-힣]/.test(c.ko)&&c.en.length&&c.end-c.start>=2.7&&(!i||c.start>=T.VICTORY_CUES[i-1].end)));
 for(let n=4;n<=10;n++){
  const party=T.CLASSES.slice(0,n),scene=T.victoryScene(party);
  for(const [id,src] of scene.actors)assert(fs.existsSync(path.resolve(__dirname,'..',src)),id);
  for(const src of [scene.score,scene.startBackground,scene.background])assert(fs.existsSync(path.resolve(__dirname,'..',src)),src);
  assert.deepEqual(scene.actors.filter(a=>a[0].startsWith('hero')).map(a=>a[1].split('/').pop()),party.map(x=>x+'.webp'));
  for(let t=0;t<=68;t+=.125){const s=scene.state(t);assert(s.curtain>=0&&s.curtain<=1);assert(Object.values(s.poses).every(p=>p.length===4&&p.every(Number.isFinite)));}
  assert.equal(scene.state(0).curtain,0);assert.equal(scene.state(68).curtain,0);
  assert.equal(scene.state(40).forest,1);assert.equal(scene.state(47).audience,0);
  for(let i=0;i<n;i++){const p=scene.state(47.1).poses['hero'+i];assert(p[1]<=80&&p[1]>=50);const bow=scene.state(47.15+i*(9.8/n)+Math.min(1.1,9.8/n)/2).poses['hero'+i];assert(bow[2]>10);assert(scene.state(58.1).poses['hero'+i][2]>10);}
 }
});
test('only a real dragon win queues victory; results use actual stats, five stars require perfect campaign and full HP',()=>{
 for(const [status,choice] of [['win','accept'],['skip','accept'],['loss','end'],['loss','continue']]){
  const s=E.newState({players:4,party:4,difficulty:'medium',length:'normal',campfires:'standard'},C.heroesFrom(['knight','barbarian','wizard','cleric'],4));
  const r=L.ensure(s);r.startedAt=Date.now()-123000;E.enterFloor(s,4);E.travel(s,'gate');
  const p=L.pending(s,'combat',{monster:'dragon',boss:true});p.result={status,hp:status==='win'?100:0,stars:status==='win'?5:0,ratings:[]};
  assert(L.settle(s,E,D,choice));assert.equal(r.victoryTheatre,status==='win'?'pending':undefined);assert.equal(r.status,status==='win'?'complete':'ended');
  const v=L.summary(s,D);assert.equal(v.won,status==='win');assert.equal(v.monsters,status==='win'?1:0);assert.equal(v.stars,status==='win'?5:0);assert(v.elapsed>=123&&v.elapsed<126);
  if(status==='win'){
   const puzzle=D.catalogue?.find(d=>!d.risk)||Object.values(D.byId).find(d=>!d.risk),risk=Object.values(D.byId).find(d=>d.risk);
   r.results.push({kind:'activity',id:puzzle.id,status:'win',stars:5},{kind:'activity',id:risk.id,status:'win',stars:4});
   const next=L.summary(s,D);assert.equal(next.stars,4);assert.equal(next.puzzles,1);assert.equal(next.hazards,1);r.results.pop();s.hp=99;assert.equal(L.summary(s,D).stars,4);
  }
 }
});
