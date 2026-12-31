(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CampaignLink=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KEY='bookcamp-exploration-campaign-2-save',VERSION='20261231-23',levels=['easy','medium','hard'];
const token=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const hp=n=>Number(n)>0?Math.max(1,Math.min(100,Math.round(Number(n)))):0;
function ensure(s){
 s.run??={id:token(),status:s.finished?'ended':'active',difficulty:s.config.difficulty||'medium',streak:0,strong:0,pending:null,handover:false,results:[],skips:0,startedAt:Date.now()};
 if(!Number.isFinite(s.run.startedAt)){const t=parseInt(String(s.run.id).split('-')[0],36);if(Number.isFinite(t)&&t>1577836800000&&t<=Date.now())s.run.startedAt=t;}
 for(let p=1;p<=s.config.players;p++){s.activityStats??={};const v=s.activityStats[p]??={stars:0,done:0,best:null,walk:0};for(const k of ['combatStars','activityStars','damage','prevented','healed','combatMoves','activities'])v[k]??=0;}
 return s.run;
}
function load(storage){try{return JSON.parse(storage.getItem(KEY));}catch{return null;}}
function store(storage,s){try{storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
function adapt(s,stars,defeat=false){const r=ensure(s);if(s.config.adaptive===false)return;
 r.streak=defeat?2:stars<=2?r.streak+1:0;r.strong=stars>=4&&!defeat?r.strong+1:0;
 if(r.streak>=2){r.difficulty=levels[Math.max(0,levels.indexOf(r.difficulty)-1)];r.streak=0;r.strong=0;}
}
function newFloor(s){const r=ensure(s);if(r.strong>=3&&s.config.adaptive!==false)r.difficulty=levels[Math.min(levels.indexOf(s.config.difficulty),levels.indexOf(r.difficulty)+1)];r.strong=0;r.streak=0;}
function difficulty(s,v){if(!levels.includes(v))return;const r=ensure(s);s.config.difficulty=v;r.difficulty=v;r.streak=0;r.strong=0;}
function pending(s,kind,more={}){const r=ensure(s);return r.pending??(r.pending={kind,token:token(),floor:s.floorNumber,room:s.room,startHP:s.hp,...more,result:null});}
function match(s,C,rng=Math.random){const r=ensure(s),p=r.pending;if(!p||p.kind!=='combat'||p.result||r.status!=='active')throw Error('No active encounter');
 const config={...s.config,difficulty:r.difficulty,encounter:p.monster};const m=C.start(config,s.heroes.map(h=>h.id),p.monster,rng);
 m.heroes=s.heroes.map(h=>({...h}));m.partyHP=hp(p.startHP);
 m.enemyMax=C.hpFor(C.byMonster[p.monster],m.heroes,r.difficulty,p.boss&&p.monster!=='dragon');
 if(p.weakness)m.enemyMax=Math.max(1,Math.ceil(m.enemyMax*.8));m.enemyHP=m.enemyMax;m.campaign=true;if(r.miniDecks)m.miniDecks=JSON.parse(JSON.stringify(r.miniDecks));return m;
}
function battleResult(m,C,status){return {status,hp:hp(m.partyHP),stars:status==='win'?C.summary(m).stars:0,ratings:m.ratings||[],contributions:m.contributions||{},miniDecks:m.miniDecks||{},turns:m.totalTurns};}
function submit(storage,id,t,result){const s=load(storage),r=s?.run;if(!r||r.id!==id||r.pending?.token!==t||r.pending.result||r.status!=='active')return false;r.pending.result=result;return store(storage,s);}
function combatStats(s,res){for(const row of res.ratings||[]){if(!row.attempted&&!row.executed&&!row.failed)continue;const v=s.activityStats[row.owner];if(!v)continue;v.combatStars+=row.stars||0;v.stars+=row.stars||0;v.combatMoves++;const t=row.trial;if(t?.complete)v.done++;if(row.stars===5&&Number.isFinite(t?.elapsed))v.best=Math.min(v.best??Infinity,t.elapsed/1000);}
 for(const [p,c] of Object.entries(res.contributions||{})){const v=s.activityStats[p];if(v)for(const k of ['damage','prevented','healed'])v[k]+=Math.round((c[k]||0)*10)/10;}}
function settle(s,E,D,choice='accept'){
 const r=ensure(s),p=r.pending,res=p?.result;if(!p||!res||p.floor!==s.floorNumber||p.room!==s.room)return false;
 const failed=res.status==='loss';if(failed&&choice==='accept')return false;
 if(choice==='retry'){r.retries=(r.retries||0)+1;s.hp=p.startHP;p.token=token();p.result=null;p.adjusted=false;return true;}
 const skip=choice==='continue'||res.status==='skip',end=choice==='end';
 s.hp=end?hp(res.hp):choice==='continue'||res.status==='skip'&&hp(res.hp)===0?50:hp(res.hp);
 if(p.kind==='combat'){
  combatStats(s,res);if(res.miniDecks)r.miniDecks=res.miniDecks;
  if(!end){E.clearEncounter(s,p.room);if(res.status==='win'&&p.monster!=='dragon')s.hp=hp(s.hp+(p.boss?15:5)+(res.stars===5?5:0));}
 }else {
  if(!end)E.complete(s,p.room);
  if(res.activity&&!res.skip){E.record(s,p.owners||[],p.mode);D.recordResult(s,D.byId[p.id],res.activity,false);}else D.recordResult(s,D.byId[p.id],null,true);
 }
 if(!failed&&!skip)adapt(s,res.stars);
 r.results.push({kind:p.kind,id:p.monster||p.id,floor:p.floor,stars:res.stars||0,status:end?'ended':skip?'skipped':res.status});
 if(skip)r.skips++;
 r.pending=null;
 if(end||p.monster==='dragon'){r.status=end||skip?'ended':'complete';s.finished=true;r.handover=false;r.finishedAt??=Date.now();if(r.status==='complete'&&res.status==='win'&&p.monster==='dragon')r.victoryTheatre='pending';}else r.handover=true;
 return true;
}
function loss(s){const p=ensure(s).pending;if(p?.result?.status==='loss'&&!p.adjusted){adapt(s,0,true);p.adjusted=true;}}
function rotate(s,E){const r=ensure(s);if(r.handover){r.handover=false;const h=s.heroes.find(h=>h.id===r.nextLeader);r.nextLeader=null;if(h){s.navigator=h.owner;s.navigatorHero=h.id;return s.heroes.filter(x=>x.owner===h.owner);}return E.nextNavigator(s);}return s.heroes.filter(h=>h.owner===s.navigator);}
const clueSets={
 zombie:[['It walks slowly.','천천히 걸어요.'],['Its skin is green.','피부가 초록색이에요.'],['It comes back from the dead.','죽었다가 다시 살아나요.']],
 skeleton:[['It has no skin.','피부가 없어요.'],['Its bones rattle.','뼈가 달그락거려요.'],['It has a skull.','해골이 있어요.']],
 spider:[['It has eight legs.','다리가 여덟 개예요.'],['It makes sticky webs.','끈적한 거미줄을 만들어요.'],['It can crawl on the ceiling.','천장을 기어 다녀요.']],
 troll:[['It is very big.','몸집이 아주 커요.'],['It carries a club.','몽둥이를 들고 있어요.'],['It has a loud roar.','크게 으르렁거려요.']],
 ghost:[['It floats in the air.','공중에 떠 있어요.'],['It passes through walls.','벽을 통과해요.'],['It has no solid body.','단단한 몸이 없어요.']],
 golem:[['Its body is made of stone.','몸이 돌로 되어 있어요.'],['It is very heavy.','몸이 아주 무거워요.'],['It moves like a living statue.','살아 있는 석상처럼 움직여요.']],
 sorcerer:[['It casts dark magic.','어둠의 마법을 써요.'],['It wears a long robe.','긴 로브를 입어요.'],['It can cast spells with a staff.','지팡이로 주문을 써요.']]
};
function clues(s){return clueSets[s.exitBoss]||[['The gate hides a portal to the next world.','문 뒤에 다음 세계로 가는 포털이 있어요.']];}
function clue(s){return clues(s)[0];}
function noteClues(s,E,room=s.room){
 const all=clues(s),letters=E.floor(s).rooms.filter(r=>r.object==='note'&&!s.encounters.some(e=>e.room===r.id)),i=letters.findIndex(r=>r.id===room);
 if(i<0||letters.length<=1||all.length===1)return all;
 return all.filter((_,j)=>j%letters.length===i);
}
function summary(s,D){
 const r=ensure(s),results=r.results||[],won=r.status==='complete',wins=results.filter(x=>x.status==='win'),scored=results.map(x=>x.status==='win'?Math.min(5,Math.max(0,Number(x.stars)||0)):0);
 const perfect=won&&s.hp===100&&scored.length>0&&scored.every(x=>x===5)&&!r.skips&&!r.retries;
 const stars=perfect?5:Math.min(4,Math.round(scored.reduce((a,b)=>a+b,0)/Math.max(1,scored.length)));
 const elapsed=Number.isFinite(r.startedAt)&&Number.isFinite(r.finishedAt)&&r.finishedAt>=r.startedAt?Math.floor((r.finishedAt-r.startedAt)/1000):null;
 return {won,stars,elapsed,hp:s.hp,monsters:wins.filter(x=>x.kind==='combat').length,puzzles:wins.filter(x=>x.kind==='activity'&&D.byId[x.id]&&!D.byId[x.id].risk).length,hazards:wins.filter(x=>x.kind==='activity'&&D.byId[x.id]?.risk).length};
}
return {KEY,VERSION,summary,ensure,load,store,adapt,newFloor,difficulty,pending,match,battleResult,submit,settle,loss,rotate,clue,clues,noteClues,hp};
});
