// Deterministic real pointer gestures through each trial's public input API.
// No direct hits/score edits, nor automatic awarding of stars.
const assert=require('node:assert/strict'),M=require('../dungeon-minis.js'),C=require('../dungeon-core.js'),H=M.helpers;
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function solve(s){
 const step=ms=>{while(ms>0&&!s.done){let n=Math.min(20,ms);M.tick(s,n);ms-=n;}};
 const down=(x,y)=>M.input(s,'down',x,y,2),move=(x,y)=>M.input(s,'move',x,y,2),up=(x,y)=>M.input(s,'up',x,y,2);
 const tap=(x,y,delay=150)=>{down(x,y);up(x,y);step(delay);};
 const drag=(a,b,delay=140)=>{down(a.x,a.y);for(let n=1;n<=6;n++)move(a.x+(b.x-a.x)*n/6,a.y+(b.y-a.y)*n/6);up(b.x,b.y);step(delay);};
 const box=b=>tap(b.x+b.w/2,b.y+b.h/2),point=(x,y)=>({x,y});
 let guard=0;
 step(2400);
 while(!s.done&&guard++<10000){
  let stage=s.stage;
  switch(s.mode){
  case 'intercept':tap(H.laneX(s.boss?s.other:s.lane,s.lanes),240,0);step(s.fly-s.local+1);break;
  case 'pressure':{let [l,h]=H.pressureBand(s),mid=(l+h)/2;if(s.pressure<mid&&!s.held)down(240,215);if(s.pressure>=mid&&s.held)up(240,215);step(20);break;}
  case 'parry':{let [x,y]=[[1,0],[0,1],[-1,0],[0,-1]][(s.dir+(s.reverse?2:0))%4];drag(point(240,140),point(240+x*80,140+y*80));break;}
  case 'wall':box(H.brickBox(s.bricks.find(a=>a.cracked&&a.hp>0).i));break;
  case 'pump':tap(300,125,100);break;
  case 'chain':{let x=H.laneX(s.chains.findIndex(c=>c.hp>0),s.chainN);drag(point(x,147),point(x,237),160);};break;
  case 'bow':{let y=142-(H.bowY(s,s.local+s.flightMs)-142)*56/299;drag(point(96,142),point(40,y),720);break;}
  case 'fall':{let o=s.pieces.find(p=>!p.decoy);if(o){let p=H.fallPosition(s,o);tap(p.x,p.y);}else step(20);break;}
  case 'gate':if(H.gapOpen(s))tap(240,237,20);else step(20);break;
  case 'rune':{if(s.local<s.memory){step(s.memory-s.local);break;}let pts=s.nodes.slice();down(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++){move(pts[i].x,pts[i].y);}up(pts.at(-1).x,pts.at(-1).y);step(150);break;}
  case 'constellation':{let i=s.left.findIndex((_,j)=>!s.links.some(l=>l[0]===j));let a=s.left[i],b=s.right.find(v=>v.v===(s.boss?s.goal+1-a.v:a.v));drag(a,b);break;}
  case 'rings':{let i=[1,0,2].find(i=>s.rings[i]);box(H.ringBox(i));break;}
  case 'lock':drag(point(s.pickX,180),point(s.pin,180));tap(240,240);break;
  case 'sneak':{down(s.runner.x,s.runner.y);for(let i=0;i<s.barriers.length;i++){let x=s.barriers[i],y=H.gapY(s,i);move(x-40,s.runner.y);move(x-40,y);move(x+40,y);}move(452,s.runner.y);up(452,s.runner.y);step(150);break;}
  case 'wire':{if(s.wireNextAt!==null){step(s.wireNextAt-s.elapsed);break;}let i=s.wires.indexOf(s.cutOrder[s.cut.length]),x=H.wireX(i);drag(point(x-30,149),point(x+30,149),160);break;}
  case 'bandage':drag(s.bandA,s.bandB);break;
  case 'triage':tap(25+H.triageIndex(s)*116+54,150);break;
  case 'emblem':{let q=s.spots.find(q=>!q.cleared);down(q.x,q.y);step(s.cleanAt+20);up(q.x,q.y);step(100);break;}
  case 'barrier':for(let i of s.pattern.map((v,i)=>v?i:-1).filter(i=>i>=0)){if(s.done)break;box(H.barrierBox(s,i));}break;
  case 'mirror':{let m=s.cells.find(m=>m&&!H.portsCorrect(m));assert(m,'circuit target wrong');box(H.circuitBox(s,m.i));break;}
  case 'balance':{if(s.balanceNextAt!==null){step(s.balanceNextAt-s.elapsed);break;}down(240,243);while(s.magic<s.needWeight&&!s.done)step(20);up(240,243);step(260);};break;
  case 'grow':tap(s.water<s.needWater?142:338,225);break;
  case 'roots':{let i=s.rootOrder.findIndex((v,i)=>v!==i),j=s.rootOrder.indexOf(i);drag(point(H.rootX(j,s.rootN),212),point(H.rootX(i,s.rootN),212));break;}
  case 'guide':tap(H.laneX(s.animal,s.boss?4:3),225,0);step(s.routeTime-s.local+1);break;
  case 'beat':{let x=90+150*s.noteLane;step(Math.max(0,s.noteTravel-s.local-80));down(x,222);if(s.long&&s.stage===stage)step(s.noteTravel-s.local+380);up(x,222);break;}
  case 'echo':if(s.elapsed<s.preview)step(s.preview-s.elapsed);else tap(H.laneX(s.pattern[s.boss?s.goal-1-s.hits:s.hits],4),200);break;
  case 'pitch':{let y=H.pitchTarget(s);if(s.pointer===null)down(222,y);else move(222,y);step(20);break;}
  case 'pour':down(350,210);while(!s.done&&s.amount<s.mark&&s.stage===stage)step(20);up(350,210);step(140);break;
  case 'recipe':{let target;for(let mask=0;mask<64;mask++){let indices=Array.from({length:6},(_,i)=>i).filter(i=>mask&(1<<i));let a=indices.filter(i=>!s.boss||!s.colors[i]).reduce((a,i)=>a+s.weights[i],0),b=indices.filter(i=>s.boss&&s.colors[i]).reduce((a,i)=>a+s.weights[i],0);if(a===s.wantRed&&b===s.wantBlue){target=indices;break;}}assert(target);for(let i of target){if(s.done||s.stage!==stage)break;box(H.recipeBox(i));}break;}
  case 'sieve':drag(point(240,101),point(H.reagentX(s,s.mineralType),203),160);break;
  default:throw Error(s.mode);
  }
 }
 return M.result(s);
}
let total=0,five=0,fail=[],slow=[];
for(const id of Object.keys(M.V))for(let v=0;v<3;v++)for(const d of ['easy','medium','hard'])for(const b of [false,true])for(let seed=1;seed<=20;seed++){
 let s=M.create(id,v,d,b,rng(seed*12345));let r=solve(s);total++;if(!r.complete||r.errors)fail.push({id,v,d,b,seed,mode:s.mode,...r});if(C.playerStars(r)===5)five++;else if(r.complete&&!r.errors)slow.push({mode:s.mode,d,b,elapsed:r.elapsed,par:r.par});
}
console.log({total,perfectFast:five,fail:fail.length,perfectButSlow:slow.length});console.log('Failures:',fail.slice(0,25));console.log('Slow modes:',[...new Set(slow.map(s=>s.mode))]);assert.equal(fail.length,0);
const perfect={score:1,complete:true,errors:0,elapsed:2500,par:4000,hits:5,goal:5};
assert.equal(C.playerStars(perfect),5);assert(C.playerStars({...perfect,errors:1})<5);assert(C.playerStars({...perfect,elapsed:4001})<5);assert(C.playerStars({...perfect,complete:false})<5);
console.log('All gesture and strict rating checks passed.');
// Wrong targets, timeouts and simultaneous independent pointer identities.
const wall=M.create('barbarian',0,'hard',false,rng(5));wall.ready=0;
let br=H.brickBox(wall.bricks.find(a=>!a.cracked).i);M.act(wall,br.x+40,br.y+25);assert.equal(wall.errors,1);
assert(C.playerStars(solve(wall))<5);
const untouched=M.create('bard',2,'easy',false,rng(3));untouched.ready=0;
for(let i=0;i<200;i++)M.tick(untouched,100);
assert(untouched.done);assert.equal(untouched.hits,0);
const a=M.create('barbarian',1,'medium',false,rng(1)),b=M.create('archer',0,'medium',true,rng(2));
a.ready=b.ready=0;M.input(a,'down',300,125,11);M.input(b,'down',96,142,22);
assert.equal(a.hits,1);M.input(a,'move',300,125,22);M.tick(a,100);M.input(a,'move',300,125,11);assert.equal(a.hits,1);M.input(a,'up',300,125,11);
M.input(b,'up',40,142-(H.bowY(b,b.local+b.flightMs)-142)*56/299,22);assert.equal(b.hits,0);assert(b.shot);for(let i=0;i<8;i++)M.tick(b,100);assert.equal(b.hits,1);
for(let boss of [false,true]){const t=M.create('paladin',0,'medium',boss,rng(4));assert.equal(t.grid.length,boss?16:9);assert(t.grid.every(v=>v===0));}
const wire=M.create('rogue',2,'medium',false,rng(4));wire.ready=0;let wx=H.wireX(wire.wires.indexOf(wire.cutOrder[0]));M.input(wire,'down',wx-30,149);M.input(wire,'up',wx+30,149);assert.equal(wire.cut.length,1);assert.equal(wire.hits,0);M.tick(wire,100);assert.equal(wire.cut.length,1);for(let i=0;i<4;i++)M.tick(wire,100);assert.equal(wire.hits,1);
console.log('Misses, idle timeout, independent pointers, flight animation, visible wire cut, all-off barrier, and tap-only rage verified.');
