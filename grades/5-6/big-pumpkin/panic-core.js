(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PanicCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=1200,H=450,GRAVITY=690,HP=5,TURN_SECONDS=10,MAX_PULL=110,MAX_SPEED=1040,MIN_SPEED=145,BLAST_RADIUS=135;
const MAPS={
 small:{id:'small',en:'Small',ko:'작은 맵',scale:1,description:'Close-range battles',descriptionKo:'가까운 거리'},
 medium:{id:'medium',en:'Medium',ko:'중간 맵',scale:1.5,description:'More space to aim',descriptionKo:'더 넓은 경기장'},
 large:{id:'large',en:'Large',ko:'큰 맵',scale:2,description:'Long-range battles',descriptionKo:'먼 거리'}
};
function mapConfig(id='small'){
 const m=MAPS[id]||MAPS.small,scale=m.scale;
 return {...m,width:Math.round(W*scale),height:Math.round(H*scale),maxPull:MAX_PULL*Math.sqrt(scale),maxSpeed:MAX_SPEED*Math.sqrt(scale),minSpeed:MIN_SPEED*Math.sqrt(scale)};
}
function mapOf(round){return round?.map||mapConfig();}
const TEAMS=[
 {color:'#ff6b7b',dark:'#9b334b',light:'#ffced2',name:'Red',ko:'빨강'},
 {color:'#58b9ff',dark:'#2661a5',light:'#b9edff',name:'Blue',ko:'파랑'},
 {color:'#61d58d',dark:'#268357',light:'#d0ffce',name:'Green',ko:'초록'},
 {color:'#ffcd5e',dark:'#b17b2a',light:'#fff0b1',name:'Yellow',ko:'노랑'},
 {color:'#bb88ff',dark:'#7042b5',light:'#e7d4ff',name:'Purple',ko:'보라'},
 {color:'#ff9a55',dark:'#b5572e',light:'#ffdeb1',name:'Orange',ko:'주황'}
];
const MONSTERS=[
 {id:'witch',en:'Witch',ko:'마녀'}, {id:'vampire',en:'Vampire',ko:'흡혈귀'}, {id:'ghost',en:'Ghost',ko:'유령'}, {id:'mummy',en:'Mummy',ko:'미라'},
 {id:'skeleton',en:'Skeleton',ko:'해골'}, {id:'zombie',en:'Zombie',ko:'좀비'}, {id:'werewolf',en:'Werewolf',ko:'늑대인간'}, {id:'frankenstein',en:'Frankenstein’s monster',ko:'프랑켄슈타인의 괴물'}
];
const POWERS={
 rotten:{en:'Rotten Pumpkin',ko:'썩은 호박',desc:'Next hit deals 2 HP damage.',descKo:'다음 공격의 피해 2',color:'#9ac95d'},
 triple:{en:'Pumpkin Trio',ko:'호박 세 발',desc:'Fire three pumpkins.',descKo:'호박 세 발을 발사해요.',color:'#f6b75b'},
 curse:{en:'Witch’s Curse',ko:'마녀의 저주',desc:'Hit an opponent to cancel their next shot.',descKo:'맞은 상대는 다음 발사 한 번을 쉬어요.',color:'#c28aff'},
 ghost:{en:'Ghost Pumpkin',ko:'유령 호박',desc:'Your shot passes through terrain.',descKo:'호박이 땅을 통과해요.',color:'#c4e7ef'},
 vampire:{en:'Vampire Bite',ko:'흡혈',desc:'A hit steals 1 HP from an opponent.',descKo:'상대의 체력 1을 빼앗아 회복해요.',color:'#ff7395'},
 shield:{en:'Graveyard Shield',ko:'묘지 보호막',desc:'Block the next hit immediately.',descKo:'다음 공격 한 번을 막아요.',color:'#74d9d2'},
 web:{en:'Spider Web',ko:'거미줄',desc:'Hit to reduce their next shot power by 35%.',descKo:'맞은 상대의 다음 발사 힘이 35% 줄어요.',color:'#f6eddc'},
 homing:{en:'Haunted Pumpkin',ko:'추적 호박',desc:'Homes in on the nearest opponent.',descKo:'가장 가까운 상대를 따라가요.',color:'#c49afd'},
 blast:{en:'Pumpkin Bomb',ko:'호박 폭탄',desc:'2 HP on a direct hit; 1 HP nearby.',descKo:'직접 피해 2, 주변 피해 1',color:'#ff9c56'},
 bounce:{en:'Bouncing Pumpkin',ko:'튕기는 호박',desc:'Bounces off slopes and walls up to nine times.',descKo:'땅과 벽에서 최대 아홉 번 튕겨요.',color:'#f3a6cc'},
 heal:{en:'Zombie Revival',ko:'좀비의 회복',desc:'Recover up to 2 HP immediately.',descKo:'체력 최대 2를 바로 회복해요.',color:'#95e299'},
 swap:{en:'Monster Swap',ko:'괴물 자리 바꾸기',desc:'Immediately swap places with a random living opponent.',descKo:'살아 있는 상대 한 명과 즉시 자리를 바꿔요.',color:'#ffd17e'}
};
const LOCATIONS=[
 {en:'Moonlit Graveyard',ko:'달빛 묘지',id:'graveyard',heights:[220,254,276,314,351,384],ridge:48},
 {en:'Pumpkin Patch',ko:'호박밭',id:'patch',heights:[260,276,293,311,328,346],ridge:24},
 {en:'Witchwood Forest',ko:'마녀의 숲',id:'forest',heights:[208,238,270,322,355,389],ridge:68},
 {en:'Vampire Castle',ko:'흡혈귀의 성',id:'castle',heights:[194,216,262,318,367,402],ridge:78},
 {en:'Haunted Village',ko:'유령 마을',id:'village',heights:[236,248,282,326,362,386],ridge:40}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function shuffle(list,rng=Math.random){let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a}
function pick(list,rng=Math.random){return list[Math.floor(rng()*list.length)]}
function terrainAt(round,x){return round.terrain[clamp(Math.round(x),0,mapOf(round).width-1)]}
function createRound(number,rng=Math.random,previous=null,keepLocation=null,oldRound=null,mapId=oldRound?.map?.id||'small',teamCount=oldRound?.snowmen?.length||6){
 teamCount=clamp(Math.round(Number(teamCount)||6),2,6);
 const map=mapConfig(mapId),scale=map.scale;
 const locations=LOCATIONS.filter(x=>x.id!==previous);
 const loc=keepLocation||pick(locations.length?locations:LOCATIONS,rng);
 const heights=shuffle(loc.heights,rng);
 const slots=Array.from({length:6},(_,i)=>({x:Math.round(92+i*(W-184)/5+(rng()-.5)*42),y:clamp(Math.round(heights[i]+(rng()-.5)*38),175,416)}));
 // Tall ridges, deep bowls and ledges between safe, level spawn pads.
 const points=[{x:0,y:clamp(slots[0].y+Math.round((rng()-.5)*86),175,420)}];
 for(let i=0;i<slots.length;i++){
  const a=slots[i];points.push({x:a.x-32,y:a.y},{x:a.x+32,y:a.y});
  if(i<slots.length-1){
   const b=slots[i+1],gap=b.x-a.x,avg=(a.y+b.y)/2;
   const rise=clamp(Math.round(avg+(rng()<.5?-1:1)*(loc.ridge*.5+rng()*loc.ridge)),162,421);
   points.push({x:Math.round(a.x+gap*.47),y:rise});
  }
 }
 points.push({x:W-1,y:clamp(slots[5].y+Math.round((rng()-.5)*86),175,420)});
 const terrain=[];let j=0;
 for(let x=0;x<W;x++){while(j<points.length-2&&x>points[j+1].x)j++;const a=points[j],b=points[j+1],t=clamp((x-a.x)/(b.x-a.x),0,1),smooth=t*t*(3-2*t);terrain[x]=Math.round((a.y+(b.y-a.y)*smooth)/2)*2;}
 const occupied=Array.from({length:teamCount},(_,i)=>slots[Math.round(i*(slots.length-1)/(teamCount-1))]);
 let order=shuffle(Array.from({length:teamCount},(_,i)=>i),rng);
 if(oldRound){const old=oldRound.snowmen.slice().sort((a,b)=>a.x-b.x).map(s=>s.id);
  // No group remains in its old lane when the field changes.
  for(let i=0;i<16&&order.some((id,j)=>id===old[j]);i++)order=shuffle(order,rng);
  if(order.some((id,j)=>id===old[j]))order=old.slice(1).concat(old[0]);
 }
 const profile=scale===1?terrain:Array.from({length:map.width},(_,x)=>Math.round(terrain[Math.min(W-1,Math.round(x/scale))]*scale));
 const monsters=oldRound?null:shuffle(MONSTERS.map(m=>m.id),rng);
 const snowmen=occupied.map((s,i)=>{const prev=oldRound&&oldRound.snowmen.find(a=>a.id===order[i]),x=Math.round(s.x*scale);return {id:order[i],monster:prev?prev.monster:monsters[order[i]],x,y:profile[x],hp:prev?prev.hp:HP,shield:prev?prev.shield:false,powers:prev?[...prev.powers]:[],cursed:prev?.cursed||0,webbed:prev?.webbed||false};});
 return {number,loc,map,seed:Math.round(rng()*1000000),terrain:profile,snowmen,gifts:[],giftOwner:null,bonusGranted:false,shot:null,ended:false,melted:null,scorer:null,hitScores:oldRound?.hitScores?.slice()||Array(teamCount).fill(0)};
}
function shuffleField(match,rng=Math.random){
 const old=match.round;
 if(old.ended||old.shot)return old;
 match.round=createRound(old.number,rng,old.changeLocation?old.loc.id:null,old.changeLocation?null:old.loc,old);
 return match.round;
}
function createMatch(questions,rng=Math.random,mapId='small',teamCount=6,roundLimit=3){
 teamCount=clamp(Math.round(Number(teamCount)||6),2,6);
 return {scores:Array(teamCount).fill(0),round:createRound(1,rng,null,null,null,mapId,teamCount),deck:makeDeck(questions,rng),questions,roundLimit:[0,1,3].includes(roundLimit)?roundLimit:3,finished:false,winners:[],questionIndex:0,question:null,queue:[],winner:null,shots:0};
}
function makeDeck(questions,rng=Math.random){
 // A mixed deck, with a gentle progression. All 120 appear exactly once.
 const e=shuffle(questions.filter(q=>q.difficulty==='easy'),rng),m=shuffle(questions.filter(q=>q.difficulty==='medium'),rng),h=shuffle(questions.filter(q=>q.difficulty==='hard'),rng),out=[];
 const seq=['easy','medium','easy','medium','hard','medium','easy','medium','hard','medium','hard','medium'];
 const pool={easy:e,medium:m,hard:h};
 while(e.length+m.length+h.length){for(const d of seq)if(pool[d].length)out.push(pool[d].pop());}
 return out;
}
function nextQuestion(match,rng=Math.random){if(!match.deck.length){if(!match.questions?.length)return null;match.deck=makeDeck(match.questions,rng);}
 const q=match.deck.shift();match.questionIndex++;shuffleField(match,rng);match.question={...q,options:shuffle(q.options,rng)};return match.question;}
function qualify(match,ids,rng=Math.random){
 match.queue=shuffle([...new Set(ids)].filter(id=>match.round.snowmen.some(s=>s.id===id&&s.hp>0)),rng);return match.queue;
}
function nextRound(match){
 // Reset HP and powers without relocating anyone until the next question.
 const old=match.round;
 match.round={...old,number:old.number+1,changeLocation:true,snowmen:old.snowmen.map(s=>({...s,hp:HP,shield:false,powers:[],cursed:0,webbed:false})),gifts:[],giftOwner:null,bonusGranted:false,shot:null,ended:false,melted:null,scorer:null,settled:false,hitScores:Array(match.scores.length).fill(0)};
 match.queue=[];return match.round;
}
function giftRadius(round){return 22*Math.sqrt(mapOf(round).scale);}
function clearGifts(round){round.gifts=[];round.giftOwner=null;}
function canReachGift(round,shooter,x,y){
 const map=mapOf(round),p=muzzle(shooter),factor=Math.sqrt(map.scale);
 // Sample real ballistic arcs; require a legal drag and clear terrain.
 // A target may be far away, but must be possible to hit.
 for(let t=.35*factor;t<3.7*factor;t+=.075*factor){
  const vx=(x-p.x)/t,vy=(y-p.y-.5*GRAVITY*t*t)/t,speed=Math.hypot(vx,vy);
  const pull=(speed-map.minSpeed)/(map.maxSpeed-map.minSpeed)*map.maxPull;
  if(pull<9*map.scale||pull>map.maxPull)continue;
  const dx=-vx/speed*pull,dy=-vy/speed*pull;
  if(p.x+dx<0||p.x+dx>map.width||p.y+dy<0||p.y+dy>map.height)continue;
  let clear=true;
  for(let z=.045;z<t-.04;z+=.045){
   const bx=p.x+vx*z,by=p.y+vy*z+.5*GRAVITY*z*z;
   if(by>=terrainAt(round,bx)-6 || round.snowmen.some(s=>s.id!==shooter.id&&collision(s,{x:bx,y:by,age:z},shooter.id))){clear=false;break;}
  }
  if(clear)return true;
 }
 return false;
}
function spawnTurnGifts(round,id,rng=Math.random){
 clearGifts(round);round.giftOwner=id;round.bonusGranted=false;
 const map=mapOf(round),scale=map.scale,shooter=round.snowmen.find(s=>s.id===id);
 if(!shooter)return [];
 const slots=round.snowmen.slice().sort((a,b)=>a.x-b.x);
 const gaps=slots.slice(0,-1).map((s,i)=>Math.round((s.x+slots[i+1].x)/2));
 // Always at least a quarter of the entire battlefield away horizontally.
 // Sample distinct gaps, so both icons stay clear of the active snowman.
 const candidates=[];
 for(const x of gaps){
  if(Math.abs(x-shooter.x)<map.width*.25)continue;
  const high=Math.min(214*scale,terrainAt(round,x)-42*scale);
  for(const f of shuffle([0,.24,.48,.72,1],rng)){
   const y=Math.round(66*scale+f*(high-66*scale));
   if(canReachGift(round,shooter,x,y)){candidates.push({x,y});break;}
  }
 }
 // Wide open sky fallback for unusual terrain or limited drag space.
 // Keep the same minimum horizontal separation, even on the small map.
 if(candidates.length<2){
  for(let x=Math.round(95*scale);x<map.width-95*scale;x+=Math.round(47*scale)){
   if(Math.abs(x-shooter.x)<map.width*.25||candidates.some(g=>Math.abs(g.x-x)<90*scale)||slots.some(s=>Math.abs(s.x-x)<60*scale))continue;
   for(const y of [90,120,150,180].map(n=>Math.round(n*scale))){
    if(y+42*scale<terrainAt(round,x)&&canReachGift(round,shooter,x,y)){candidates.push({x,y});break;}
   }
   if(candidates.length>=2)break;
  }
 }
 // Sparse team layouts need additional candidate positions across the open sky.
 if(candidates.length<2){
  for(let x=Math.round(60*scale);x<map.width-60*scale;x+=Math.round(25*scale)){
   if(Math.abs(x-shooter.x)<map.width*.25||candidates.some(g=>Math.abs(g.x-x)<90*scale))continue;
   for(let y=Math.round(60*scale);y<Math.min(230*scale,terrainAt(round,x)-42*scale);y+=Math.round(15*scale)){
    if(slots.some(s=>Math.abs(s.x-x)<60*scale&&Math.abs(s.y-65-y)<65*scale))continue;
    if(canReachGift(round,shooter,x,y)){candidates.push({x,y});break;}
   }
   if(candidates.length>=2)break;
  }
 }
 // The spaced gaps provide distant locations. The
 // geometric fallback keeps two visible targets if all sampled arcs fail.
 for(const x of shuffle(gaps,rng)){
  if(candidates.length>=2)break;
  if(Math.abs(x-shooter.x)>=map.width*.25&&!candidates.some(g=>Math.abs(g.x-x)<90*scale)){
   candidates.push({x,y:Math.round(Math.min(120*scale,terrainAt(round,x)-42*scale))});
  }
 }
 if(candidates.length<2){
  for(let x=Math.round(65*scale);x<map.width-65*scale;x+=Math.round(100*scale)){
   if(Math.abs(x-shooter.x)>=map.width*.25&&!candidates.some(g=>Math.abs(g.x-x)<90*scale)){
    candidates.push({x,y:Math.round(Math.min(95*scale,terrainAt(round,x)-70*scale))});
   }
   if(candidates.length>=2)break;
  }
 }
 const powers=shuffle(Object.keys(POWERS),rng);
 round.gifts=shuffle(candidates,rng).slice(0,2).map((g,i)=>({...g,type:powers[i],id:round.seed+'-'+id+'-'+i}));
 return round.gifts;
}
function advanceTurn(match){match.shots++;}
function vectorFor(dx,dy,map=mapConfig()){
 // Wider maps retain comfortable screen-space pulls even in deep valleys.
 const len=Math.hypot(dx,dy);if(len<9*map.scale)return null;
 const power=clamp(len/map.maxPull,.06,1),speed=map.minSpeed+power*(map.maxSpeed-map.minSpeed);
 return {vx:-dx/len*speed,vy:-dy/len*speed,power};
}
function snowSize(s){return 1.15*(.72+.28*s.hp/HP);}
function muzzle(s){return {x:s.x,y:s.y-40*snowSize(s)};}
function consumeCurse(s){if(s.cursed>0){s.cursed--;return true;}return false;}
function fire(round,id,vector){
 if(round.ended||round.shot||!vector||!Number.isFinite(vector.vx)||!Number.isFinite(vector.vy))return null;
 const owner=round.snowmen.find(s=>s.id===id&&s.hp>0);if(!owner)return null;
 if(owner.cursed>0)return null;
 const type=owner.powers.shift()||'normal',pos=muzzle(owner),weak=owner.webbed?.65:1;owner.webbed=false;
 const angles=type==='triple'?[-.12,0,.12]:[0],speed=Math.hypot(vector.vx,vector.vy)*weak,angle=Math.atan2(vector.vy,vector.vx);
 round.shot={owner:id,type,elapsed:0,balls:angles.map(a=>({x:pos.x,y:pos.y,vx:Math.cos(angle+a)*speed,vy:Math.sin(angle+a)*speed,age:0,bounces:0,live:true,trail:[]})),events:[]};
 return round.shot;
}
function hurt(round,target,owner,events,amount=1){
 if(!target||target.hp<=0)return false;
 if(target.shield){target.shield=false;events.push({type:'blocked',x:target.x,y:target.y-28,team:target.id});return false;}
 const damage=Math.min(target.hp,amount);target.hp-=damage;const points=target.id===owner?0:target.hp===0?2:1;round.hitScores??=Array(round.snowmen.length).fill(0);round.hitScores[owner]+=points;events.push({type:'hit',x:target.x,y:target.y-27,team:target.id,hp:target.hp,damage,owner,points});
 if(!target.hp&&!round.ended){round.ended=true;round.melted=target.id;round.scorer=target.id===owner?null:owner;events.push({type:'melt',x:target.x,y:target.y-12,team:target.id,scorer:round.scorer,monster:target.monster});}
 return true;
}
function grant(round,id,gift,events,rng=Math.random){
 const s=round.snowmen.find(a=>a.id===id);if(!s)return;
 if(gift.type==='heal')s.hp=Math.min(HP,s.hp+2);
 else if(gift.type==='shield')s.shield=true;
 else if(gift.type==='swap'){const targets=round.snowmen.filter(a=>a.id!==id&&a.hp>0);if(targets.length){const other=pick(targets,rng),a={x:s.x,y:s.y},b={x:other.x,y:other.y};Object.assign(s,b);Object.assign(other,a);events.push({type:'swap',x:s.x,y:s.y-35,team:id,other:other.id},{type:'swap',x:other.x,y:other.y-35,team:other.id,other:id});}}
 else s.powers.unshift(gift.type);
 round.gifts=[];round.bonusGranted=true;events.push({type:'gift',x:gift.x,y:gift.y,team:id,power:gift.type});
}
function collision(s,b,owner){
 if(s.hp<=0||(s.id===owner&&b.age<.22))return false;
 // Slightly forgiving rounded head/body collision; no invisible tall hitbox.
 const size=snowSize(s);return Math.hypot(b.x-s.x,b.y-(s.y-14*size))<17*size+4 || Math.hypot(b.x-s.x,b.y-(s.y-38*size))<12*size+4;
}
function burst(round,b,owner,events,direct=null){
 events.push({type:'blast',x:b.x,y:b.y});
 // Direct hit takes priority. One damage per affected snowman.
 const others=round.snowmen.filter(s=>s!==direct&&s.hp>0&&Math.hypot(s.x-b.x,s.y-25-b.y)<BLAST_RADIUS);
 const list=direct?[direct,...others]:others;
 // Opponents take priority over self in simultaneous splash hits.
 list.sort((a,b)=>Number(a.id===owner)-Number(b.id===owner));
 for(const s of list){hurt(round,s,owner,events,s===direct?2:1);if(round.ended)break;}
}
function step(round,dt){
 const shot=round.shot;if(!shot)return {done:true,events:[]};
 const map=mapOf(round),width=map.width,height=map.height;
 const events=[];shot.elapsed+=dt;
 for(const b of shot.balls){
  if(!b.live||round.ended)continue;
  b.age+=dt;
  if(shot.type==='homing'&&b.age>.18){
   if(b.target==null){const t=round.snowmen.filter(s=>s.id!==shot.owner&&s.hp>0).sort((a,c)=>Math.hypot(a.x-b.x,a.y-30-b.y)-Math.hypot(c.x-b.x,c.y-30-b.y))[0];b.target=t?t.id:null;}
   const t=round.snowmen.find(s=>s.id===b.target&&s.hp>0);
   if(t){
    const dist=Math.hypot(t.x-b.x,t.y-30-b.y),dir=Math.sign(t.x-b.x);let ridge=t.y;
    for(let x=b.x;x*dir<t.x*dir;x+=dir*20)ridge=Math.min(ridge,terrainAt(round,x));
    const targetY=dist>100?Math.min(t.y-38,ridge-36):t.y-28;
    const desired=Math.atan2(targetY-b.y,t.x-b.x),cur=Math.atan2(b.vy,b.vx),diff=Math.atan2(Math.sin(desired-cur),Math.cos(desired-cur)),speed=Math.min(clamp(Math.hypot(b.vx,b.vy),260,640),Math.max(185,dist*4.6)),a=cur+clamp(diff,-dt*10,dt*10);
    b.vx=Math.cos(a)*speed;b.vy=Math.sin(a)*speed;
   }
  }else b.vy+=GRAVITY*dt;
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.age-(b.lastTrail||0)>.038){b.trail.push({x:b.x,y:b.y});if(b.trail.length>9)b.trail.shift();b.lastTrail=b.age;}
  const picked=!round.bonusGranted&&round.giftOwner===shot.owner&&round.gifts.find(g=>Math.abs(g.x-b.x)<giftRadius(round)&&Math.abs(g.y-b.y)<giftRadius(round));
  if(picked){grant(round,shot.owner,picked,events);round.shot=null;return {done:true,events,bonus:picked.type};}
  const target=round.snowmen.find(s=>collision(s,b,shot.owner));
  if(target){if(shot.type==='blast')burst(round,b,shot.owner,events,target);else {
    const good=hurt(round,target,shot.owner,events,shot.type==='rotten'?2:1);
    if(good&&target.id!==shot.owner){
     const owner=round.snowmen.find(s=>s.id===shot.owner);
     if(shot.type==='curse'&&target.hp>0){target.cursed=1;events.push({type:'curse',x:target.x,y:target.y-40,team:target.id});}
     if(shot.type==='web'&&target.hp>0){target.webbed=true;events.push({type:'web',x:target.x,y:target.y-40,team:target.id});}
     if(shot.type==='vampire'&&owner.hp>0){owner.hp=Math.min(HP,owner.hp+1);events.push({type:'vampire',x:owner.x,y:owner.y-40,team:owner.id});}
    }
   }b.live=false;continue;}
  const outX=b.x<4||b.x>width-4,ground=shot.type!=='ghost'&&b.y>=terrainAt(round,b.x)-4;
  if(ground||outX){
   if(shot.type==='bounce'&&b.bounces<9&&b.age<10){
    if(outX){b.x=clamp(b.x,7,width-7);b.vx*=-.91;}
    else{
     // Reflect against the local slope rather than always bouncing vertically.
     const dy=(terrainAt(round,b.x+9)-terrainAt(round,b.x-9))/18,n=Math.hypot(dy,1),nx=dy/n,ny=-1/n,dot=b.vx*nx+b.vy*ny;
     if(dot<0){b.vx=(b.vx-2*dot*nx)*.87;b.vy=(b.vy-2*dot*ny)*.87;}
     b.y=terrainAt(round,b.x)-10;b.vy=Math.min(-175,b.vy);b.x=clamp(b.x+nx*5,7,width-7);
    }
    b.bounces++;events.push({type:'bounce',x:b.x,y:b.y});
   }else {if(shot.type==='blast')burst(round,b,shot.owner,events);else events.push({type:'snow',x:clamp(b.x,0,width),y:clamp(b.y,0,height)});b.live=false;}
  }
  if(b.age>10||b.y< -1400*map.scale||b.y>height+60){b.live=false;}
 }
 const done=round.ended||shot.balls.every(b=>!b.live)||shot.elapsed>11;
 if(done)round.shot=null;
 return {done,events};
}
function collectPoints(match){
 const points=match.round.hitScores||[];
 points.forEach((p,id)=>{if(p)match.scores[id]+=p;});match.round.hitScores=Array(match.scores.length).fill(0);
}
function finishMatch(match){
 collectPoints(match);match.finished=true;const best=Math.max(...match.scores);match.winners=match.scores.map((n,i)=>n===best?i:-1).filter(i=>i>=0);match.winner=match.winners.length===1?match.winners[0]:null;return match.winner;
}
function settle(match){
 if(!match.round.ended)return null;
 if(match.round.settled)return match.winner;
 match.round.settled=true;collectPoints(match);match.queue=[];
 if(match.roundLimit&&match.round.number>=match.roundLimit)finishMatch(match);
 return match.winner;
}
return {W,H,MAPS,mapConfig,mapOf,giftRadius,spawnTurnGifts,clearGifts,canReachGift,GRAVITY,HP,TURN_SECONDS,MAX_PULL,MAX_SPEED,MIN_SPEED,BLAST_RADIUS,TEAMS,MONSTERS,POWERS,LOCATIONS,shuffle,clamp,terrainAt,createRound,shuffleField,createMatch,makeDeck,nextQuestion,qualify,nextRound,advanceTurn,vectorFor,snowSize,muzzle,consumeCurse,fire,step,settle,collectPoints,finishMatch,hurt,grant};
});
