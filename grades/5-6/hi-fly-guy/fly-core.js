(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./fly-data.js'):root.FlyData);if(typeof module==='object'&&module.exports)module.exports=api;else root.FlyCore=api;})(globalThis,function(D){
'use strict';
const W=1000,H=680, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rand=(r,n)=>Math.floor(r()*n);
function rng(seed){let x=seed>>>0;return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=rand(r,i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function schedule(n,rotations,r=Math.random){
 n=clamp(Math.floor(n),2,6);rotations=clamp(Math.floor(rotations),1,4);
 const order=shuffle(Array.from({length:n},(_,i)=>i),r),out=[];
 if(n%2===0){let ring=[...order];for(let round=0;round<rotations;round++){let pairs=[];for(let i=0;i<n/2;i++)pairs.push({teams:[ring[i],ring[n-1-i]],rotation:round+1});out.push(...shuffle(pairs,r));ring=[ring[0],ring.at(-1),...ring.slice(1,-1)];}}
 else{for(let round=0;round<rotations;round++){const shift=round%(n-1)+1;let edges=order.map((t,i)=>({teams:[t,order[(i+shift)%n]],rotation:round+1}));while(edges.length){const last=out.at(-1)?.teams||[],i=edges.findIndex(x=>x.teams.every(t=>!last.includes(t)));out.push(edges.splice(i<0?0:i,1)[0]);}}}
 return out;
}
const difficulty={easy:{speed:245,length:8000,hazards:3,slow:1.05,boost:1.15,moving:false},medium:{speed:275,length:9300,hazards:4,slow:1.25,boost:1.4,moving:true},hard:{speed:310,length:10700,hazards:5,slow:1.5,boost:1.7,moving:true}};
const lanes=[H*.24,H*.5,H*.76];
function course(arena,diff='medium',seed=1){
 const a=D.arenas.find(v=>v.id===arena)||D.arenas[0],cfg=difficulty[diff]||difficulty.medium,random=rng(seed),events=[],targetList=shuffle(D.targets,random);
 const gap=cfg.length/8;let count=0;
 for(let i=0;i<7;i++){
  const x=900+i*gap;
  // The same challenge positions, types and motions are used for each player.
  if(i%3===1){const high=random()<.5,prop=shuffle(['cup','pot','plate','table'],random)[0];const name=prop==='pot'?'pot':prop;events.push({id:'gate-'+i,type:'position',x,y:H*.5,answer:high?0:2,asset:prop,en:'Fly '+(high?'ABOVE':'BELOW')+' the '+name+'.',ko:high?'물건 위로 날아가세요.':'물건 아래로 날아가세요.'});}
  else {const q=targetList[count++%targetList.length],choices=shuffle(q.choices,random);events.push({id:'gate-'+i,type:'choice',x,prompt:q,choices,answer:choices.indexOf(q.correct),en:q.en,ko:q.ko});}
  if(i<6){
   const lane=rand(random,3),asset=a.hazards[rand(random,a.hazards.length)];
   if(diff!=='easy'||i%2===0)events.push({id:'hazard-'+i,type:'hazard',x:x+gap*.53,y:lanes[lane],asset,phase:random()*Math.PI*2,move:cfg.moving&&(i%2===0),amplitude:diff==='hard'?86:49});
   if(diff==='hard'&&i%3===0){const other=(lane+1)%3;events.push({id:'extra-'+i,type:'hazard',x:x+gap*.53,y:lanes[other],asset:a.hazards[rand(random,a.hazards.length)],phase:0,move:false,amplitude:0});}
  }
 }
 return {arena:a.id,diff,length:cfg.length,events:events.sort((a,b)=>a.x-b.x)};
}
function newPilot(team){return {team,x:W*.23,y:H*.5,tx:W*.23,ty:H*.5,distance:0,slow:0,boost:0,gates:0,misses:0,hits:0,status:'',statusTime:0,passed:new Set(),finish:null};}
function newRace(teams,arena,diff,seed){return {course:course(arena,diff,seed),pilots:teams.map(newPilot),elapsed:0,done:false,winner:null,tie:false,notices:[]};}
function steer(p,x,y){p.tx=clamp(x,W*.1,W*.43);p.ty=clamp(y,48,H-48);}
function hazardY(e,elapsed){return clamp(e.y+(e.move?Math.sin(elapsed*2.05+e.phase)*e.amplitude:0),78,H-78);}
function nextGate(r,p){return r.course.events.find(e=>e.type!=='hazard'&&!p.passed.has(e.id))||null;}
function status(r,p,type,word){p.status=word;p.statusType=type;p.statusTime=1.15;r.notices.push({team:p.team,type});}
function eventLane(y){return y<H*.37?0:y>H*.63?2:1;}
function stepRace(r,dt){
 if(r.done)return;dt=clamp(dt,0,.1);r.elapsed+=dt;r.notices=[];const cfg=difficulty[r.course.diff];
 for(const p of r.pilots){
  const old=p.distance+p.x;
  p.x+=(p.tx-p.x)*Math.min(1,dt*15);p.y+=(p.ty-p.y)*Math.min(1,dt*15);
  p.slow=Math.max(0,p.slow-dt);p.boost=Math.max(0,p.boost-dt);p.statusTime=Math.max(0,p.statusTime-dt);
  const speed=cfg.speed*(p.slow>0?.48:p.boost>0?1.47:1);
  p.distance+=speed*dt;const world=p.distance+p.x;
  for(const e of r.course.events){
   if(p.passed.has(e.id))continue;
   if(e.type==='hazard'){
    if(Math.abs(world-e.x)<65&&Math.abs(p.y-hazardY(e,r.elapsed))<70){p.passed.add(e.id);p.hits++;p.slow=cfg.slow;p.boost=0;status(r,p,'bad','Ouch!');}
    else if(world>e.x+90)p.passed.add(e.id);
   }else if(old<=e.x&&world>=e.x || world>e.x && old>e.x){
    p.passed.add(e.id);const correct=eventLane(p.y)===e.answer;
    if(correct){p.gates++;p.boost=cfg.boost;p.slow=0;status(r,p,'good','Great!');}
    else{p.misses++;p.slow=cfg.slow;p.boost=0;status(r,p,'bad','Try again!');}
   }
  }
  if(world>=r.course.length){p.finish=r.elapsed-dt+dt*clamp((r.course.length-old)/Math.max(.01,world-old),0,1);}
 }
 const finished=r.pilots.filter(p=>p.finish!==null);
 if(finished.length){r.done=true;finished.sort((a,b)=>a.finish-b.finish);r.tie=finished.length===2&&Math.abs(finished[0].finish-finished[1].finish)<.004;r.winner=r.tie?null:finished[0].team;}
}
function questionDeck(diff='mixed',r=Math.random){const bank=diff==='mixed'?D.questions:D.questions.filter(q=>q.diff===diff);let queue=shuffle(bank,r);let prev=null;return {next(){if(!queue.length){queue=shuffle(bank,r);if(queue.length>1&&queue[0].id===prev)[queue[0],queue[1]]=[queue[1],queue[0]];}const q=queue.shift();prev=q.id;return {...q,options:shuffle(q.options,r)};}};}
function petGame(id,seed=1){
 const random=rng(seed),hoops=[{x:235,y:350},{x:455,y:165},{x:695,y:287},{x:525,y:515},{x:823,y:490}].map((p,i)=>({...p,n:i+1}));
 return {id,random,time:0,limit:id==='parrot'?12:18,score:0,errors:0,done:false,feedback:'',feedbackTime:0,notices:[],fly:{x:100,y:350,grabbed:false},hoops,hoopIndex:0,dog:{jump:0,cooldown:0,t:0,next:0,obstacles:Array.from({length:5},(_,i)=>({x:780+i*370,hit:false}))},cat:{index:0,spawn:0,positions:Array.from({length:5},()=>({x:180+random()*640,y:150+random()*370,phase:random()*6.28}))},parrot:{seq:Array.from({length:5},(_,i)=>i===0?rand(random,4):rand(random,4)),watch:0,inputs:0,flash:-1},wheel:{angle:0,energy:0,last:null,direction:0},rabbit:{holding:false,charge:0,target:.34+random()*.32,hop:0,attempts:0}};
}
function feedback(g,good,msg){g.feedback=msg;g.feedbackTime=1.05;g.notices.push(good?'good':'bad');}
function reward(g,msg='Great!'){if(g.done)return;g.score=Math.min(5,g.score+1);feedback(g,true,msg);if(g.score===5)g.done=true;}
function error(g,msg='Miss!'){g.errors++;feedback(g,false,msg);}
function petStep(g,dt){
 if(g.done)return;dt=clamp(dt,0,.1);g.feedbackTime=Math.max(0,g.feedbackTime-dt);
 if(g.id==='parrot'&&g.parrot.watch<5.8){g.parrot.watch+=dt;return;}
 if(g.id==='dog'){
  const d=g.dog,old=d.t;d.t+=dt*205;d.jump=Math.max(0,d.jump-dt);d.cooldown=Math.max(0,d.cooldown-dt);
  for(const h of d.obstacles)if(!h.hit&&old<h.x-245&&d.t>=h.x-245){h.hit=true;if(d.jump>0)reward(g,'Jump!');else error(g,'Missed hurdle');}
  if(d.obstacles.every(h=>h.hit)&&d.jump<=0&&d.t>d.obstacles.at(-1).x-155)g.done=true;
 }
 if(g.id==='cat'){const c=g.cat;c.spawn+=dt;if(c.spawn>2.9){error(g,'Too slow');c.index++;c.spawn=0;if(c.index>=5)g.done=true;}}
 if(g.id==='rabbit'){const b=g.rabbit;b.hop=Math.max(0,b.hop-dt);if(b.holding)b.charge=Math.min(1,b.charge+dt*.57);}
 g.time+=dt;if(g.time>=g.limit)g.done=true;
}
function catBall(g){const c=g.cat,p=c.positions[c.index];if(!p)return null;return{x:p.x+Math.sin(c.spawn*3+p.phase)*48,y:p.y+Math.cos(c.spawn*4+p.phase)*38};}
function noteAt(x,y){const positions=[[255,260],[745,260],[255,485],[745,485]];return positions.findIndex(([a,b])=>Math.hypot(a-x,b-y)<100);}
function petDown(g,x,y){
 if(g.done)return;
 if(g.id==='fly'){g.fly.grabbed=Math.hypot(x-g.fly.x,y-g.fly.y)<90;if(g.fly.grabbed)petMove(g,x,y);return;}
 if(g.id==='dog'){if(g.dog.cooldown<=0){g.dog.jump=.78;g.dog.cooldown=1.1;g.notices.push('tap');}return;}
 if(g.id==='cat'){const b=catBall(g);if(b&&Math.hypot(b.x-x,b.y-y)<83){reward(g,'Caught!');g.cat.index++;g.cat.spawn=0;if(g.cat.index>=5)g.done=true;}else error(g,'Miss!');return;}
 if(g.id==='parrot'){if(g.parrot.watch<5.8)return;const n=noteAt(x,y);if(n<0)return;g.parrot.flash=n;const good=n===g.parrot.seq[g.parrot.inputs];if(good)reward(g,'Nice note!');else error(g,'Wrong note');g.parrot.inputs++;if(g.parrot.inputs>=5)g.done=true;return;}
 if(g.id==='hamster'){const d=Math.hypot(x-500,y-352);g.wheel.last=d>95&&d<265?Math.atan2(y-352,x-500):null;return;}
 if(g.id==='rabbit'&&g.rabbit.hop<=0){g.rabbit.holding=true;g.rabbit.charge=0;return;}
}
function petMove(g,x,y){
 if(g.done)return;
 if(g.id==='fly'&&g.fly.grabbed){g.fly.x=clamp(x,40,960);g.fly.y=clamp(y,38,642);const h=g.hoops[g.hoopIndex];if(h&&Math.hypot(x-h.x,y-h.y)<59){g.hoopIndex++;reward(g,'Through!');}}
 if(g.id==='hamster'){const d=Math.hypot(x-500,y-352);if(d<95||d>265){g.wheel.last=null;return;}const angle=Math.atan2(y-352,x-500),w=g.wheel;
 if(w.last!==null){let delta=angle-w.last;while(delta>Math.PI)delta-=2*Math.PI;while(delta< -Math.PI)delta+=2*Math.PI;if(Math.abs(delta)<1.25){w.angle+=delta;if(!w.direction&&Math.abs(delta)>.025)w.direction=Math.sign(delta);w.energy=Math.max(g.score*2*Math.PI,w.energy+delta*(w.direction||1));const earned=Math.floor(w.energy/(2*Math.PI));while(g.score<Math.min(5,earned))reward(g,'Lap complete!');}}w.last=angle;}
}
function petUp(g,cancel=false){
 if(g.id==='fly')g.fly.grabbed=false;
 if(g.id==='hamster')g.wheel.last=null;
 if(g.done||g.id!=='rabbit'||!g.rabbit.holding)return;
 const b=g.rabbit;b.holding=false;if(cancel){b.charge=0;return;}
 const good=Math.abs(b.charge-b.target)<.115;b.hop=.72;b.attempts++;
 if(good)reward(g,'Perfect hop!');else error(g,'Off target');
 b.target=.25+g.random()*.5;
}
function petRating(g){return Math.max(0,Math.min(5,g.score-(g.errors>=3?1:0)));}
return {W,H,clamp,rng,shuffle,schedule,difficulty,lanes,course,newRace,steer,hazardY,nextGate,stepRace,questionDeck,petGame,petStep,petDown,petMove,petUp,petRating,catBall,eventLane};
});
