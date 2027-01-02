(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./fly-data.js'):root.FlyData);if(typeof module==='object'&&module.exports)module.exports=api;else root.FlyCore=api;})(globalThis,function(D){
'use strict';
const W=1000,H=680, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rand=(r,n)=>Math.floor(r()*n);
function rng(seed){let x=seed>>>0;return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=rand(r,i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function schedule(n,rotations,r=Math.random){
 n=clamp(Math.floor(n),2,6);rotations=clamp(Math.floor(rotations),1,12);
 const order=shuffle(Array.from({length:n},(_,i)=>i),r),out=[];
 if(n%2===0){let ring=[...order];for(let round=0;round<rotations;round++){let pairs=[];for(let i=0;i<n/2;i++)pairs.push({teams:[ring[i],ring[n-1-i]],rotation:round+1});out.push(...shuffle(pairs,r));ring=[ring[0],ring.at(-1),...ring.slice(1,-1)];}}
 else{for(let round=0;round<rotations;round++){const shift=round%(n-1)+1;let edges=order.map((t,i)=>({teams:[t,order[(i+shift)%n]],rotation:round+1}));while(edges.length){const last=out.at(-1)?.teams||[],i=edges.findIndex(x=>x.teams.every(t=>!last.includes(t)));out.push(edges.splice(i<0?0:i,1)[0]);}}}
 return out;
}
function rosterSchedule(sizes,r=Math.random){
 const n=sizes.length,rounds=Math.ceil(Math.max(...sizes)/(n%2?2:1)),heats=schedule(n,rounds,r),counts=Array(n).fill(0);
 return heats.map(h=>({...h,students:h.teams.map(t=>counts[t]++%sizes[t]+1)}));
}
const speeds={slow:.72,medium:1,fast:1.30};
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
function newRace(teams,arena,diff,seed,speed='medium'){return {flightSpeed:speeds[speed]?speed:'medium',course:course(arena,diff,seed),pilots:teams.map(newPilot),elapsed:0,done:false,winner:null,tie:false,notices:[]};}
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
  const speed=245*speeds[r.flightSpeed]*(p.slow>0?.48:p.boost>0?1.47:1);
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

// A separate, wide performance board keeps the interactive stage large, without stretching the artwork.
const PW=1600,PH=680,near=(x,y,a,b,r)=>Math.hypot(x-a,y-b)<=r;
const notePoints=[[300,245],[1300,245],[300,500],[1300,500]];
const SPELL=[['FLY','fly'],['PET','dog'],['STAR','star'],['WINGS','fly'],['APPLE','apple'],['CHEESE','cheese'],['RABBIT','rabbit'],['TROPHY','trophy'],['PARROT','parrot'],['SPIDER','spider']];
const pathPoints=[[135,340],[340,340],[340,145],[650,145],[650,520],[960,520],[960,195],[1280,195],[1280,465],[1450,465]].map(([x,y])=>({x,y}));
const plans={fly:[22,8],dog:[24,8],cat:[17,10],parrot:[14,8],hamster:[19,12],rabbit:[18,6],slalom:[20,8],fetch:[21,10],flick:[23,7],spell:[26,5],maze:[21,8],sort:[25,10]};
function petGame(id,seed=1){
 const random=rng(seed),[limit,total]=plans[id]||plans.fly;
 const g={id,random,time:0,limit,total,score:0,errors:0,done:false,feedback:'',feedbackGood:true,feedbackTime:0,notices:[],complete:0};
 if(id==='fly'){g.fly={x:110,y:340,grabbed:false};g.hoops=Array.from({length:8},(_,i)=>({x:245+i*165,y:i%2===0?215+random()*80:410+random()*75,phase:random()*6.28}));g.hoopIndex=0;}
 if(id==='dog')g.dog={jump:0,cooldown:0,t:0,obstacles:Array.from({length:8},(_,i)=>({x:840+i*550+random()*100,hit:false}))};
 if(id==='cat')g.cat={index:0,spawn:0,positions:Array.from({length:10},()=>({x:280+random()*1050,y:160+random()*340,phase:random()*6.28}))};
 if(id==='parrot')g.parrot={seq:Array.from({length:8},()=>rand(random,4)),watch:0,inputs:0,flash:-1,heard:-1};
 if(id==='hamster')g.wheel={angle:0,energy:0,last:null,direction:1,laps:0};
 if(id==='rabbit')g.rabbit={holding:false,charge:0,target:.34+random()*.36,hop:0,attempts:0};
 if(id==='slalom')g.slalom={y:340,ty:340,travel:0,gates:Array.from({length:8},(_,i)=>({x:1100+i*700,y:150+random()*380,phase:random()*6.28,hit:false}))};
 if(id==='fetch')g.fetch={x:800,tx:800,t:0,balls:Array.from({length:10},(_,i)=>({start:.3+i*1.22,x:180+random()*1240,phase:random()*6.28,hit:false}))};
 if(id==='flick')g.flick={shot:null,origin:{x:800,y:555},drag:null,attempts:0,phase:random()*6.28};
 if(id==='spell')g.spell={words:shuffle(SPELL,random).slice(0,5),index:0,letters:[],used:[],answer:'',wait:0}; 
 if(id==='spell')spellWord(g);
 if(id==='maze')g.maze={x:135,y:340,grabbed:false,next:1,lock:0,points:pathPoints};
 if(id==='sort'){
  const groups=[{yes:'FOOD',no:'NOT FOOD',a:['apple','banana','cheese'],b:['ball','hoop','trophy']},{yes:'CAN FLY',no:'CANNOT FLY',a:['fly','parrot'],b:['cat','dog','rabbit','hamster']},{yes:'ANIMAL',no:'OBJECT',a:['cat','dog','rabbit','parrot','hamster'],b:['ball','hoop','trophy','cup','plate']}];
  g.sort={items:Array.from({length:10},(_,i)=>{const rule=groups[Math.floor(i/3)%groups.length],yes=random()<.5,reverse=random()<.5,items=yes?rule.a:rule.b;return {asset:items[rand(random,items.length)],left:reverse?rule.no:rule.yes,right:reverse?rule.yes:rule.no,answer:(yes!==reverse)?'left':'right'};}),index:0,x:800,y:330,grabbed:false};
 }
 return g;
}
function feedback(g,good,msg){g.feedback=msg;g.feedbackGood=good;g.feedbackTime=.85;g.notices.push(good?'good':'bad');}
function reward(g,msg='Great!'){if(g.done)return;g.complete++;g.score=Math.min(5,Math.floor(g.complete*5/g.total+1e-7));feedback(g,true,msg);}
function error(g,msg='Miss!'){g.errors++;feedback(g,false,msg);}
function finish(g){g.done=true;}
function hoopPos(g,h){return{x:h.x,y:h.y+Math.sin(g.time*2.1+h.phase)*43};}
function catBall(g){const c=g.cat,p=c.positions[c.index];return p?{x:clamp(p.x+Math.sin(c.spawn*6+p.phase)*135,155,1445),y:clamp(p.y+Math.cos(c.spawn*7+p.phase)*95,125,550)}:null;}
function noteAt(x,y){return notePoints.findIndex(([a,b])=>near(x,y,a,b,104));}
function rabbitTarget(g){return clamp(g.rabbit.target+Math.sin(g.time*2.6)*.06,.17,.84);}
function slalomY(g,h){return clamp(h.y+Math.sin(g.time*2.3+h.phase)*55,133,547);}
function fallingBall(g,b){const t=g.fetch.t-b.start;return{x:clamp(b.x+Math.sin(t*2.4+b.phase)*115,90,1510),y:35+t*275,active:t>=0};}
function flickTarget(g,dt=0){return 800+Math.sin((g.time+dt)*1.03+g.flick.phase)*490;}
function flickVelocity(origin,end){const dx=end.x-origin.x,dy=end.y-origin.y,mag=Math.hypot(dx,dy);if(dy>=-40||mag<1)return null;const v=780+Math.min(420,mag*2);return {vx:dx/mag*v,vy:dy/mag*v};}
function flickImpact(origin,end){const v=flickVelocity(origin,end);if(!v)return null;const disc=v.vy*v.vy-2*95*(origin.y-160);if(disc<0)return null;const time=(-v.vy-Math.sqrt(disc))/95;return{x:origin.x+v.vx*time,time,...v};}

function spellWord(g){const s=g.spell,w=s.words[s.index];if(!w){finish(g);return;}s.letters=shuffle(w[0].split(''),g.random);if(s.letters.join('')===w[0])s.letters.push(s.letters.shift());s.used=[];s.answer='';}
function spellTiles(g){const n=g.spell.letters.length,step=Math.min(155,1240/n);return g.spell.letters.map((char,i)=>({char,x:800+(i-(n-1)/2)*step,y:500,i}));}
function distanceSegment(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-dx*t,y-a.y-dy*t);}
function petStep(g,dt){
 if(g.done)return;dt=clamp(dt,0,.1);g.feedbackTime=Math.max(0,g.feedbackTime-dt);
 if(g.id==='parrot'&&g.parrot.watch<6.7){const p=g.parrot;p.watch+=dt;const idx=Math.floor((p.watch-.45)/.75);if(idx>=0&&idx<8&&idx!==p.heard){p.heard=idx;g.notices.push('note'+p.seq[idx]);}return;}
 g.time+=dt;
 if(g.id==='dog'){
  const d=g.dog,old=d.t;d.t+=dt*335;d.jump=Math.max(0,d.jump-dt);d.cooldown=Math.max(0,d.cooldown-dt);
  for(const h of d.obstacles)if(!h.hit&&old<h.x-265&&d.t>=h.x-265){h.hit=true;if(d.jump>.12&&d.jump<.56)reward(g,'Great jump!');else error(g,'Missed hurdle');}
  if(d.obstacles.every(h=>h.hit)&&d.jump<=0)finish(g);
 }
 if(g.id==='cat'){const c=g.cat;c.spawn+=dt;if(c.spawn>1.5){error(g,'Too slow');c.index++;c.spawn=0;if(c.index>=g.total)finish(g);}}
 if(g.id==='rabbit'){const b=g.rabbit;b.hop=Math.max(0,b.hop-dt);if(b.holding)b.charge=Math.min(1,b.charge+dt*.81);}
 if(g.id==='slalom'){const s=g.slalom,old=s.travel;s.travel+=dt*345;s.y+=(s.ty-s.y)*Math.min(1,dt*12);for(const h of s.gates)if(!h.hit&&old<h.x-245&&s.travel>=h.x-245){h.hit=true;if(Math.abs(s.y-slalomY(g,h))<62)reward(g,'Clear!');else error(g,'Bumped wall');}if(s.gates.every(h=>h.hit))finish(g);}
 if(g.id==='fetch'){const f=g.fetch;f.t+=dt;f.x+=(f.tx-f.x)*Math.min(1,dt*14);for(const b of f.balls){if(b.hit)continue;const p=fallingBall(g,b);if(!p.active)continue;if(p.y>=490&&p.y<=600&&Math.abs(p.x-f.x)<88){b.hit=true;reward(g,'Caught!');}else if(p.y>620){b.hit=true;error(g,'Dropped!');}}if(f.balls.every(b=>b.hit))finish(g);}
 if(g.id==='flick'){const f=g.flick,b=f.shot;if(b){const old=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=dt*95;if(old>=160&&b.y<160){f.shot=null;if(Math.abs(b.x-flickTarget(g))<102)reward(g,'On target!');else error(g,'Missed target');}else if(b.x<20||b.x>1580||b.y>700||b.age>2.8){f.shot=null;error(g,'Missed target');}b.age+=dt;if(!f.shot&&f.attempts>=g.total)finish(g);}}
 if(g.id==='spell'&&g.spell.wait>0){g.spell.wait-=dt;if(g.spell.wait<=0){g.spell.index++;spellWord(g);}}
 if(g.id==='maze')g.maze.lock=Math.max(0,g.maze.lock-dt);
 if(g.time>=g.limit)finish(g);
}
function petDown(g,x,y){
 if(g.done)return;
 if(g.id==='fly'){g.fly.grabbed=near(x,y,g.fly.x,g.fly.y,100);if(g.fly.grabbed)petMove(g,x,y);return;}
 if(g.id==='dog'){if(g.dog.cooldown<=0){g.dog.jump=.66;g.dog.cooldown=.86;g.notices.push('tap');}return;}
 if(g.id==='cat'){const b=catBall(g);if(b&&near(x,y,b.x,b.y,61)){reward(g,'Caught!');if(++g.cat.index>=g.total)finish(g);g.cat.spawn=0;}else error(g,'Miss!');return;}
 if(g.id==='parrot'){const p=g.parrot;if(p.watch<6.7)return;const n=noteAt(x,y);if(n<0)return;p.flash=n;if(n===p.seq[p.inputs])reward(g,'Nice note!');else error(g,'Wrong note');g.notices.push('note'+n);if(++p.inputs>=g.total)finish(g);return;}
 if(g.id==='hamster'){const d=Math.hypot(x-800,y-350);g.wheel.last=d>125&&d<275?Math.atan2(y-350,x-800):null;return;}
 if(g.id==='rabbit'&&g.rabbit.hop<=0){g.rabbit.holding=true;g.rabbit.charge=0;return;}
 if(g.id==='slalom'||g.id==='fetch'){petMove(g,x,y);return;}
 if(g.id==='flick'){const f=g.flick;if(!f.shot&&near(x,y,f.origin.x,f.origin.y,105))f.drag={x,y};return;}
 if(g.id==='spell'){const s=g.spell;if(s.wait>0)return;const t=spellTiles(g).find(v=>!s.used.includes(v.i)&&Math.abs(x-v.x)<62&&Math.abs(y-v.y)<62);if(!t)return;if(t.char!==s.words[s.index][0][s.answer.length]){error(g,'Try another letter');return;}s.used.push(t.i);s.answer+=t.char;g.notices.push('tap');if(s.answer.length===s.words[s.index][0].length){reward(g,'Word complete!');s.wait=.6;}return;}
 if(g.id==='maze'){g.maze.grabbed=near(x,y,g.maze.x,g.maze.y,90);return;}
 if(g.id==='sort'){g.sort.grabbed=near(x,y,g.sort.x,g.sort.y,115);return;}
}
function petMove(g,x,y){
 if(g.done)return;
 if(g.id==='fly'&&g.fly.grabbed){g.fly.x=clamp(x,55,1545);g.fly.y=clamp(y,55,625);const h=g.hoops[g.hoopIndex];if(h){const p=hoopPos(g,h);if(near(x,y,p.x,p.y,48)){g.hoopIndex++;reward(g,'Through!');if(g.hoopIndex>=g.total)finish(g);}}}
 if(g.id==='hamster'){const d=Math.hypot(x-800,y-350),w=g.wheel;if(d<125||d>275){w.last=null;return;}const angle=Math.atan2(y-350,x-800);if(w.last!==null){let delta=angle-w.last;while(delta>Math.PI)delta-=2*Math.PI;while(delta< -Math.PI)delta+=2*Math.PI;if(Math.abs(delta)<1.25){w.angle+=delta;w.energy=Math.max(0,w.energy+delta*w.direction);if(w.energy>=2*Math.PI){w.energy-=2*Math.PI;w.laps++;reward(g,'Lap complete!');if(w.laps%3===0)w.direction*=-1;if(w.laps>=g.total)finish(g);}}}w.last=angle;}
 if(g.id==='slalom')g.slalom.ty=clamp(y,50,630);
 if(g.id==='fetch')g.fetch.tx=clamp(x,85,1515);
 if(g.id==='flick'&&g.flick.drag)g.flick.drag={x,y};
 if(g.id==='maze'&&g.maze.grabbed){const m=g.maze,ps=m.points,dist=Math.hypot(x-m.x,y-m.y),steps=Math.max(1,Math.ceil(dist/20)),sx=m.x,sy=m.y;
  for(let i=1;i<=steps;i++){const xx=sx+(x-sx)*i/steps,yy=sy+(y-sy)*i/steps;const a=ps[m.next-1],b=ps[m.next];if(!b)break;if(distanceSegment(xx,yy,a,b)>55){if(m.lock<=0){error(g,'Stay in the tunnel');m.lock=.55;}break;}m.x=xx;m.y=yy;if(near(xx,yy,b.x,b.y,42)){m.next++;if(m.next<ps.length){if(m.next<=9)reward(g,'Star collected!');}else finish(g);}}
 }
 if(g.id==='sort'&&g.sort.grabbed){g.sort.x=clamp(x,65,1535);g.sort.y=clamp(y,65,615);}
}
function petUp(g,cancel=false){
 if(g.id==='fly')g.fly.grabbed=false;if(g.id==='hamster')g.wheel.last=null;if(g.id==='maze')g.maze.grabbed=false;
 if(g.id==='flick'&&g.flick.drag){const f=g.flick,e=f.drag;f.drag=null;if(!cancel&&!g.done){const v=flickVelocity(f.origin,e);if(v){f.shot={x:f.origin.x,y:f.origin.y,...v,age:0};f.attempts++;g.notices.push('tap');}else error(g,'Flick upwards');}}
 if(g.id==='sort'&&g.sort.grabbed){const s=g.sort;s.grabbed=false;if(!cancel&&!g.done){const bin=s.x<460&&s.y>280?'left':s.x>1140&&s.y>280?'right':null;if(bin){if(bin===s.items[s.index].answer)reward(g,'Sorted!');else error(g,'Wrong basket');if(++s.index>=g.total)finish(g);}}s.x=800;s.y=330;}
 if(g.done||g.id!=='rabbit'||!g.rabbit.holding)return;
 const b=g.rabbit;b.holding=false;if(cancel){b.charge=0;return;}const good=Math.abs(b.charge-rabbitTarget(g))<.067;b.hop=.55;b.attempts++;if(good)reward(g,'Perfect hop!');else error(g,'Off target');b.target=.23+g.random()*.54;if(b.attempts>=g.total)finish(g);
}
function petRating(g){return Math.max(0,Math.min(g.errors?4:5,Math.floor(g.complete*5/g.total+1e-7)));}
return {W,H,PW,PH,clamp,rng,shuffle,schedule,rosterSchedule,speeds,difficulty,lanes,course,newRace,steer,hazardY,nextGate,stepRace,questionDeck,petGame,petStep,petDown,petMove,petUp,petRating,hoopPos,catBall,notePoints,rabbitTarget,slalomY,fallingBall,flickTarget,flickImpact,spellTiles,eventLane};
});
