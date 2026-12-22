(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SnowCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=400,GRAVITY=335,HP=5,GOAL=3,TURN_SECONDS=10,MAX_PULL=110;
const TEAMS=[
 {color:'#ff6b7b',dark:'#9b334b',light:'#ffced2',name:'Red',ko:'빨강'},
 {color:'#58b9ff',dark:'#2661a5',light:'#b9edff',name:'Blue',ko:'파랑'},
 {color:'#61d58d',dark:'#268357',light:'#d0ffce',name:'Green',ko:'초록'},
 {color:'#ffcd5e',dark:'#b17b2a',light:'#fff0b1',name:'Yellow',ko:'노랑'},
 {color:'#bb88ff',dark:'#7042b5',light:'#e7d4ff',name:'Purple',ko:'보라'},
 {color:'#ff9a55',dark:'#b5572e',light:'#ffdeb1',name:'Orange',ko:'주황'}
];
const POWERS={
 heal:{en:'Extra life',ko:'체력 회복',desc:'Recover 1 HP',descKo:'체력 1 회복',color:'#fa657c',ribbon:'#fff1db'},
 shield:{en:'Shield',ko:'보호막',desc:'Block the next hit',descKo:'다음 공격 막기',color:'#5ebdf1',ribbon:'#ffdc78'},
 triple:{en:'Triple Shot',ko:'세 발 발사',desc:'Your next shot splits into three',descKo:'다음 눈덩이가 세 개로 나뉘어요',color:'#b285ec',ribbon:'#ffdb81'},
 blast:{en:'Avalanche',ko:'눈 폭발',desc:'Snow burst damages nearby snowmen',descKo:'주변 눈사람도 피해를 받아요',color:'#f18c51',ribbon:'#ffe4a0'},
 bounce:{en:'Ricochet',ko:'튕기는 눈덩이',desc:'Bounces up to seven times',descKo:'최대 일곱 번 튕겨요',color:'#6ad697',ribbon:'#fce293'},
 homing:{en:'Homing',ko:'추적 눈덩이',desc:'Curves toward the nearest opponent',descKo:'가장 가까운 상대를 따라가요',color:'#f2cf63',ribbon:'#ad70dd'}
};
const LOCATIONS=[
 {en:'Snowy village',ko:'눈 덮인 마을',id:'village'},
 {en:'Frozen lake',ko:'얼어붙은 호수',id:'lake'},
 {en:'Pine forest',ko:'소나무 숲',id:'forest'},
 {en:'Mountain valley',ko:'산골짜기',id:'mountain'},
 {en:'Northern lights',ko:'오로라',id:'aurora'}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function shuffle(list,rng=Math.random){let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a}
function pick(list,rng=Math.random){return list[Math.floor(rng()*list.length)]}
function terrainAt(round,x){return round.terrain[clamp(Math.round(x),0,W-1)]}
function createRound(number,rng=Math.random,previous=null){
 const locations=LOCATIONS.filter(x=>x.id!==previous);
 const loc=pick(locations.length?locations:LOCATIONS,rng);
 const slots=Array.from({length:6},(_,i)=>({x:Math.round(90+i*156+(rng()-.5)*42),y:Math.round(256+rng()*103)}));
 // Levels vary even when the random sample happens to be unusually flat.
 if(Math.max(...slots.map(s=>s.y))-Math.min(...slots.map(s=>s.y))<38){slots[1].y=248;slots[4].y=350;}
 const points=[{x:0,y:slots[0].y+Math.round((rng()-.5)*20)}];
 for(let i=0;i<slots.length;i++){const s=slots[i];points.push({x:s.x-29,y:s.y},{x:s.x+29,y:s.y});
  if(i<slots.length-1)points.push({x:Math.round((s.x+slots[i+1].x)/2),y:clamp(Math.round((s.y+slots[i+1].y)/2+(rng()-.5)*54),235,364)});
 }
 points.push({x:W-1,y:slots[5].y});
 const terrain=[];let j=0;
 for(let x=0;x<W;x++){while(j<points.length-2&&x>points[j+1].x)j++;const a=points[j],b=points[j+1],t=clamp((x-a.x)/(b.x-a.x),0,1),smooth=t*t*(3-2*t);terrain[x]=Math.round((a.y+(b.y-a.y)*smooth)/2)*2;}
 const order=shuffle([0,1,2,3,4,5],rng);
 const snowmen=slots.map((s,i)=>({id:order[i],x:s.x,y:terrain[s.x],hp:HP,shield:false,powers:[]}));
 return {number,loc,seed:Math.round(rng()*1000000),terrain,snowmen,gifts:[],sinceGift:0,shot:null,ended:false,melted:null,scorer:null};
}
function createMatch(questions,rng=Math.random){
 return {scores:Array(6).fill(0),round:createRound(1,rng),deck:makeDeck(questions,rng),questionIndex:0,question:null,queue:[],winner:null,shots:0};
}
function makeDeck(questions,rng=Math.random){
 // A mixed deck, with a gentle progression. All 120 appear exactly once.
 const e=shuffle(questions.filter(q=>q.difficulty==='easy'),rng),m=shuffle(questions.filter(q=>q.difficulty==='medium'),rng),h=shuffle(questions.filter(q=>q.difficulty==='hard'),rng),out=[];
 const seq=['easy','medium','easy','medium','hard','medium','easy','medium','hard','medium','hard','medium'];
 const pool={easy:e,medium:m,hard:h};
 while(e.length+m.length+h.length){for(const d of seq)if(pool[d].length)out.push(pool[d].pop());}
 return out;
}
function nextQuestion(match,rng=Math.random){if(!match.deck.length)return null;
 const q=match.deck.shift();match.questionIndex++;match.question={...q,options:shuffle(q.options,rng)};return match.question;}
function qualify(match,ids,rng=Math.random){
 match.queue=shuffle([...new Set(ids)].filter(id=>match.round.snowmen.some(s=>s.id===id&&s.hp>0)),rng);return match.queue;
}
function nextRound(match,rng=Math.random){
 match.round=createRound(match.round.number+1,rng,match.round.loc.id);match.queue=[];return match.round;
}
function addGift(round,rng=Math.random){
 if(round.gifts.length>=2)return null;
 let x=clamp(170+Math.floor(rng()*620),170,790),y=80+Math.floor(rng()*70);
 for(let i=0;i<8&&round.gifts.some(g=>Math.hypot(g.x-x,g.y-y)<72);i++){x=170+Math.floor(rng()*620);y=80+Math.floor(rng()*70);}
 if(round.gifts.some(g=>Math.hypot(g.x-x,g.y-y)<72))return null;
 const gift={id:round.seed+'-'+round.sinceGift+'-'+Math.floor(rng()*100000),x,y,type:pick(Object.keys(POWERS),rng)};
 round.gifts.push(gift);return gift;
}
function advanceTurn(match,rng=Math.random){
 match.round.sinceGift++;match.shots++;
 if(match.round.sinceGift>=3){match.round.sinceGift=0;addGift(match.round,rng);}
}
function vectorFor(dx,dy){
 // Drag in the opposite direction to launch. Power caps at a 110px pull.
 const len=Math.hypot(dx,dy);if(len<9)return null;const power=clamp(len/MAX_PULL,.06,1),speed=120+power*680;
 return {vx:-dx/len*speed,vy:-dy/len*speed,power};
}
function snowSize(s){return .72+.28*s.hp/HP;}
function muzzle(s){return {x:s.x,y:s.y-40*snowSize(s)};}
function fire(round,id,vector){
 if(round.ended||round.shot||!vector||!Number.isFinite(vector.vx)||!Number.isFinite(vector.vy))return null;
 const owner=round.snowmen.find(s=>s.id===id&&s.hp>0);if(!owner)return null;
 const type=owner.powers.shift()||'normal',pos=muzzle(owner);
 const angles=type==='triple'?[-.16,0,.16]:[0],speed=Math.hypot(vector.vx,vector.vy),angle=Math.atan2(vector.vy,vector.vx);
 round.shot={owner:id,type,elapsed:0,balls:angles.map(a=>({x:pos.x,y:pos.y,vx:Math.cos(angle+a)*speed,vy:Math.sin(angle+a)*speed,age:0,bounces:0,live:true,trail:[]})),events:[]};
 return round.shot;
}
function hurt(round,target,owner,events){
 if(!target||target.hp<=0)return;
 if(target.shield){target.shield=false;events.push({type:'blocked',x:target.x,y:target.y-28,team:target.id});return;}
 target.hp--;events.push({type:'hit',x:target.x,y:target.y-27,team:target.id,hp:target.hp});
 if(!target.hp&&!round.ended){round.ended=true;round.melted=target.id;round.scorer=target.id===owner?null:owner;events.push({type:'melt',x:target.x,y:target.y-12,team:target.id,scorer:round.scorer});}
}
function grant(round,id,gift,events){
 const s=round.snowmen.find(a=>a.id===id);if(!s)return;
 if(gift.type==='heal')s.hp=Math.min(HP,s.hp+1);
 else if(gift.type==='shield')s.shield=true;
 else s.powers.push(gift.type);
 round.gifts=round.gifts.filter(g=>g!==gift);events.push({type:'gift',x:gift.x,y:gift.y,team:id,power:gift.type});
}
function collision(s,b,owner){
 if(s.hp<=0||(s.id===owner&&b.age<.22))return false;
 // Slightly forgiving rounded head/body collision; no invisible tall hitbox.
 const size=snowSize(s);return Math.hypot(b.x-s.x,b.y-(s.y-14*size))<17*size+4 || Math.hypot(b.x-s.x,b.y-(s.y-38*size))<12*size+4;
}
function burst(round,b,owner,events,direct=null){
 events.push({type:'blast',x:b.x,y:b.y});
 // Direct hit takes priority. One damage per affected snowman.
 const others=round.snowmen.filter(s=>s!==direct&&s.hp>0&&Math.hypot(s.x-b.x,s.y-25-b.y)<77);
 const list=direct?[direct,...others]:others;
 // Opponents take priority over self in simultaneous splash hits.
 list.sort((a,b)=>Number(a.id===owner)-Number(b.id===owner));
 for(const s of list){hurt(round,s,owner,events);if(round.ended)break;}
}
function step(round,dt){
 const shot=round.shot;if(!shot)return {done:true,events:[]};
 const events=[];shot.elapsed+=dt;
 for(const b of shot.balls){
  if(!b.live||round.ended)continue;
  b.age+=dt;
  if(shot.type==='homing'&&b.age>.12){
   let t=round.snowmen.filter(s=>s.id!==shot.owner&&s.hp>0).sort((a,c)=>Math.hypot(a.x-b.x,a.y-25-b.y)-Math.hypot(c.x-b.x,c.y-25-b.y))[0];
   if(t){const desired=Math.atan2(t.y-28-b.y,t.x-b.x),cur=Math.atan2(b.vy,b.vx),diff=Math.atan2(Math.sin(desired-cur),Math.cos(desired-cur)),dist=Math.hypot(t.x-b.x,t.y-28-b.y),speed=Math.min(clamp(Math.hypot(b.vx,b.vy),220,550),Math.max(175,dist*4.2)),a=cur+clamp(diff,-dt*8.2,dt*8.2);b.vx=Math.cos(a)*speed;b.vy=Math.sin(a)*speed;}
  }else b.vy+=GRAVITY*dt;
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.age-(b.lastTrail||0)>.038){b.trail.push({x:b.x,y:b.y});if(b.trail.length>9)b.trail.shift();b.lastTrail=b.age;}
  for(const g of [...round.gifts])if(Math.abs(g.x-b.x)<19&&Math.abs(g.y-b.y)<19)grant(round,shot.owner,g,events);
  const target=round.snowmen.find(s=>collision(s,b,shot.owner));
  if(target){if(shot.type==='blast')burst(round,b,shot.owner,events,target);else hurt(round,target,shot.owner,events);b.live=false;continue;}
  const outX=b.x<4||b.x>W-4,ground=b.y>=terrainAt(round,b.x)-4;
  if(ground||outX){
   if(shot.type==='bounce'&&b.bounces<7&&b.age<9){
    if(outX){b.x=clamp(b.x,6,W-6);b.vx*=-.88;}else {b.y=terrainAt(round,b.x)-7;b.vy=-Math.max(165,Math.abs(b.vy)*.77);b.vx*=.88;}
    b.bounces++;events.push({type:'bounce',x:b.x,y:b.y});
   }else {if(shot.type==='blast')burst(round,b,shot.owner,events);else events.push({type:'snow',x:clamp(b.x,0,W),y:clamp(b.y,0,H)});b.live=false;}
  }
  if(b.age>10||b.y< -1400||b.y>H+60){b.live=false;}
 }
 const done=round.ended||shot.balls.every(b=>!b.live)||shot.elapsed>11;
 if(done)round.shot=null;
 return {done,events};
}
function settle(match){
 if(!match.round.ended)return null;
 if(match.round.settled)return match.winner;
 match.round.settled=true;const id=match.round.scorer;
 if(id!==null){match.scores[id]++;if(match.scores[id]>=GOAL)match.winner=id;}
 match.queue=[];return match.winner;
}
return {W,H,GRAVITY,HP,GOAL,TURN_SECONDS,MAX_PULL,TEAMS,POWERS,LOCATIONS,shuffle,clamp,terrainAt,createRound,createMatch,makeDeck,nextQuestion,qualify,nextRound,addGift,advanceTurn,vectorFor,snowSize,muzzle,fire,step,settle,hurt,grant};
});
