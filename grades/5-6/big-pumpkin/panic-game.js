(function(){
'use strict';
const C=window.PanicCore,A=window.PanicArt,Q=window.PanicQuestions,ui=document.getElementById('snow-ui');
const $=(s)=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ko=s=>'<span lang="ko">'+esc(s)+'</span>';
const tStyle=id=>'--team-color:'+C.TEAMS[id].color;
const button=(act,en,k='',cls='',extra='')=>'<button class="snow-button '+cls+'" data-act="'+act+'" '+extra+'>'+esc(en)+(k?' '+ko(k):'')+'</button>';
const artPath='../../../assets/kawaii/pumpkin-panic/';
let teamCount=6,roundLimit=3,regularShotsLeft=2,isBonusShot=false,ghostSince=0;
const teamIds=()=>Array.from({length:match?.scores.length||teamCount},(_,i)=>i);
let match=null,phase='menu',active=null,correct=new Set(),tutorial=0,canvas=null,ctx=null,bg=null,deadline=0,settleAt=0,pointer=null,aim=null,effects=[],toastUntil=0,lastFrame=0,acc=0,shotResult='',collectedPower=null,lastSecond=-1;
let audioCtx=null,music=null,unlocked=false;
let sound=true,musicVolume=24,effectsVolume=65;
try{const p=JSON.parse(localStorage.getItem('pumpkin-panic-sound')||'null');if(p){sound=p.sound!==false;musicVolume=C.clamp(Number(p.music)||0,0,100);effectsVolume=C.clamp(Number(p.effects)||0,0,100);}}catch(e){}
const musicInput=$('#music-volume'),effectInput=$('#effects-volume'),soundButton=$('#sound-toggle'),restart=$('#restart');
musicInput.value=musicVolume;effectInput.value=effectsVolume;
function saveSound(){try{localStorage.setItem('pumpkin-panic-sound',JSON.stringify({sound,music:musicVolume,effects:effectsVolume}));}catch(e){}}
function syncSound(){
 soundButton.textContent=sound?'Sound on':'Sound off';soundButton.setAttribute('aria-pressed',String(sound));
 if(!music&&typeof Audio==='function'){music=new Audio(artPath+'halloween-theme.mp3');music.loop=true;music.preload='auto';}
 if(music){music.volume=sound?musicVolume/100*.65:0;if(unlocked&&!document.hidden&&sound&&musicVolume>0)music.play().catch(()=>{});else music.pause();}
}
function unlock(){if(unlocked)return;unlocked=true;try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume().catch(()=>{});}catch(e){}syncSound();}
function sfx(type){
 if(!unlocked||!sound||!audioCtx||!effectsVolume)return;
 try{
 const notes={reveal:[440,660],correct:[523,659,784],fire:[450,190],hit:[230,110],blocked:[650,500],gift:[523,784,1046],melt:[440,330,262],win:[523,659,784,1046],tick:[370],bounce:[380,470],snow:[220]}[type]||[330];
 let now=audioCtx.currentTime;
 notes.forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),at=now+i*.095; o.type=type==='hit'||type==='fire'?'triangle':'sine';o.frequency.setValueAtTime(f,at);g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(Math.max(.001,effectsVolume/100*.11),at+.012);g.gain.exponentialRampToValueAtTime(.001,at+.15);o.connect(g);g.connect(audioCtx.destination);o.start(at);o.stop(at+.16);});
 }catch(e){}
}
musicInput.addEventListener('input',()=>{musicVolume=Number(musicInput.value);unlock();syncSound();saveSound();});
effectInput.addEventListener('input',()=>{effectsVolume=Number(effectInput.value);unlock();saveSound();sfx('tick');});
soundButton.addEventListener('click',()=>{unlock();sound=!sound;syncSound();saveSound();});
restart.addEventListener('click',()=>{if(!match||window.confirm('Restart Pumpkin Panic? All points will be reset.'))menu();});
document.addEventListener('pointerdown',unlock,{once:true});syncSound();
function setPhase(p){phase=p;restart.hidden=!match;ui.dataset.phase=p;}
function clearBoard(){pointer=null;aim=null;canvas=null;ctx=null;bg=null;active=null;effects=[];deadline=0;acc=0;collectedPower=null;lastSecond=-1;}
function menu(){
 match=null;clearBoard();setPhase('menu');
 ui.innerHTML='<section class="snow-menu"><div class="snow-menu-heading"><h1>Pumpkin Panic</h1><p>'+ko('호박 대소동')+' · 2–6 teams · 1–3 rounds or endless</p></div><div class="snow-menu-preview"><img src="'+artPath+'preview.webp?v=20270102-1" alt="Kawaii monsters throwing pumpkins in a Halloween landscape" width="1200" height="450"></div><div class="snow-menu-buttons">'+button('tutorial','How to play','게임 방법')+button('play','Play','시작','gold')+'</div></section>';
}
function mapMenu(){
 match=null;clearBoard();setPhase('map');
 ui.innerHTML='<section class="snow-map-menu"><header class="snow-menu-heading"><h1>Choose your game</h1><p>'+ko('게임 설정을 선택하세요')+'</p></header><div class="snow-team-setup"><h2>Number of teams '+ko('팀 수')+'</h2><div class="snow-team-choices">'+[2,3,4,5,6].map(n=>button('choose-teams',n+' teams','',teamCount===n?'gold selected':'','data-n="'+n+'" aria-pressed="'+(teamCount===n)+'"')).join('')+'</div></div><div class="snow-team-setup"><h2>Rounds '+ko('라운드 수')+'</h2><div class="snow-team-choices">'+[1,3,0].map(n=>button('choose-rounds',n?n+' round'+(n===1?'':'s'):'Endless',n?'':'무제한',roundLimit===n?'gold selected':'','data-n="'+n+'" aria-pressed="'+(roundLimit===n)+'"')).join('')+'</div></div><h2 class="snow-map-label">Map size '+ko('맵 크기')+'</h2><div class="snow-map-grid">'+Object.values(C.MAPS).map(m=>'<button class="snow-map-card" data-act="choose-map" data-map="'+m.id+'"><canvas id="map-preview-'+m.id+'" width="600" height="225" aria-hidden="true"></canvas><div class="snow-map-copy"><h2>'+m.en+' '+ko(m.ko)+'</h2><p>'+esc(m.description)+' '+ko(m.descriptionKo)+'</p></div></button>').join('')+'</div><div class="snow-map-foot">'+button('menu','‹ Back','뒤로')+'</div></section>';
 for(const m of Object.values(C.MAPS)){
  let z=321;const rng=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
  const r=C.createRound(1,rng,null,C.LOCATIONS[0],null,m.id,teamCount),c=$('#map-preview-'+m.id).getContext('2d');c.save();c.scale(600/r.map.width,225/r.map.height);A.scene(c,r,{labels:false});c.restore();
 }
}
const tutorialSlides=[
 ['Meet the monsters','괴물을 만나요','Each team has a different monster with 5 HP. All monsters play the same. Positions change after each question.','각 팀의 괴물은 체력 5로 시작해요. 능력은 모두 같아요. 문제마다 위치가 바뀌어요.','field'],
 ['Answer the question','문제를 풀어요','Write 1, 2, 3 or 4 on your whiteboard. Your teacher selects the correct teams. They take turns in random order.','화이트보드에 정답 번호를 쓰세요. 선생님이 정답 팀을 선택하면 무작위 순서로 공격해요.','quiz'],
 ['Pull, aim, release','당기고 조준하고 놓아요','Tap Ready. Drag backwards from your monster and release within 10 seconds. Each correct team gets two shots.','준비를 누르세요. 괴물을 뒤로 당겨 10초 안에 놓으세요. 정답 팀은 두 번 발사해요.','aim'],
 ['Score points','점수를 얻어요','A normal hit takes 1 HP and earns 1 point. Knocking out a rival earns 2 points total and ends the round. No points for hitting yourself.','일반 공격은 체력 1을 줄이고 1점을 얻어요. 상대를 쓰러뜨리면 총 2점을 얻고 라운드가 끝나요. 자신을 맞히면 점수가 없어요.','melt'],
 ['Collect candy buckets','사탕 바구니를 모아요','Two candy buckets appear far away. Hit one to collect its power and earn one bonus shot. The other disappears.','멀리 사탕 바구니 두 개가 나타나요. 하나를 맞히면 능력과 추가 발사 한 번을 얻어요. 다른 바구니는 사라져요.','powers-0'],
 ['Magic pumpkins','마법 호박','Special pumpkins change your next shot. Aim carefully!','특별한 호박은 다음 공격을 바꿔요. 조심해서 조준하세요!','powers-1'],
 ['Tricks and treats','마법과 선물','Some powers work immediately. Others affect the next shot when you hit a rival.','일부 능력은 즉시 발동하고, 일부는 상대를 맞히면 다음 발사에 영향을 줘요.','powers-2'],
 ['Highest score wins','가장 높은 점수가 승리','After a knockout, all monsters recover to 5 HP. Play 1 round, 3 rounds or endless. The highest score wins!','괴물이 쓰러지면 모두 체력 5로 회복해요. 1라운드, 3라운드 또는 무제한으로 플레이해요. 점수가 가장 높은 팀이 이겨요!','win']
];
function tutorialView(){
 clearBoard();setPhase('tutorial');
 const [title,kt,caption,kcap,visual]=tutorialSlides[tutorial];
 let v='';
 if(visual==='field'||visual==='aim')v='<canvas id="tutorial-field" width="1200" height="450" role="img" aria-label="Pumpkin Panic tutorial battlefield"></canvas>';
 if(visual==='quiz'){
  const q=Q.find(x=>x.id==='0-1'),opts=[q.options[1],q.options[0],q.options[2],q.options[3]];
  v='<div class="tutorial-demo"><h3>'+esc(q.en)+' '+ko(q.ko)+'</h3><div class="snow-options">'+optionsHTML(opts,true)+'</div><div class="snow-mark-grid">'+[0,1,2,3,4,5].map(id=>'<div class="snow-mark '+([0,2,4].includes(id)?'selected':'')+'" style="'+tStyle(id)+'">Team '+(id+1)+' <span class="mark-symbol">'+([0,2,4].includes(id)?'✓':'+')+'</span></div>').join('')+'</div></div>';
 }
 if(visual==='melt')v='<div class="tutorial-melt">'+[5,3,1,0].map((hp,i)=>'<div><canvas class="tut-snowman" data-hp="'+hp+'" width="120" height="120"></canvas><p>'+hp+' / 5 HP</p></div>'+(i<3?'<b aria-hidden="true">→</b>':'')).join('')+'</div>';
 if(visual.startsWith('powers-'))v='<div class="tutorial-power-grid camp-always-ko">'+Object.entries(C.POWERS).slice(Number(visual.slice(-1))*4,Number(visual.slice(-1))*4+4).map(([key,p])=>'<div class="tutorial-power"><canvas class="tut-gift" data-type="'+key+'" width="48" height="48"></canvas><div><strong>'+esc(p.en)+'</strong>'+ko(p.ko)+'<p>'+esc(p.desc)+ko(p.descKo)+'</p></div></div>').join('')+'</div>';
 if(visual==='win')v='<div class="tutorial-demo"><h3 class="snow-title" style="text-align:center;color:'+C.TEAMS[1].color+'">Team 2 wins!</h3><div class="snow-winner-scores">'+[0,1,2,3,4,5].map(id=>'<div class="snow-winner-score" style="'+tStyle(id)+'">Team '+(id+1)+' · '+[2,7,1,4,0,3][id]+' pts</div>').join('')+'</div><h3 style="text-align:center">7 points '+ko('7점')+'</h3></div>';
 ui.innerHTML='<section class="snow-tutorial"><header class="tutorial-heading"><div><h1 class="snow-title">'+esc(title)+'</h1><p>'+ko(kt)+'</p></div><span class="snow-tutorial-count">'+(tutorial+1)+' / '+tutorialSlides.length+'</span></header><div class="snow-tutorial-visual">'+v+'</div><div class="snow-tutorial-caption">'+esc(caption)+ko(kcap)+'</div><footer class="tutorial-foot">'+button('tut-back','‹ Back','뒤로')+'<div class="tutorial-dots">'+tutorialSlides.map((_,i)=>'<i class="'+(i===tutorial?'current':'')+'"></i>').join('')+'</div><div>'+button('play','Skip','건너뛰기')+button(tutorial===tutorialSlides.length-1?'play':'tut-next',tutorial===tutorialSlides.length-1?'Play →':'Next →',tutorial===tutorialSlides.length-1?'시작':'다음','gold')+'</div></footer></section>';
 if(visual==='field'||visual==='aim'){let z=31;const r=C.createRound(1,()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296));r.loc=C.LOCATIONS[0];const s=r.snowmen[2],p=C.muzzle(s);C.spawnTurnGifts(r,s.id);A.scene($('#tutorial-field').getContext('2d'),r,{active:visual==='aim'?s.id:null,aim:visual==='aim'?{x:p.x-75,y:p.y+65}:null,seconds:visual==='aim'?8:null});}
 document.querySelectorAll('.tut-snowman').forEach(el=>paintSnowman(el,1,Number(el.dataset.hp),"skeleton"));
 document.querySelectorAll('.tut-gift').forEach(el=>{const c=el.getContext('2d');A.powerIcon(c,el.dataset.type,24,24,1.44);});
}
function paintSnowman(el,id,hp=5,monster=match?.round.snowmen.find(s=>s.id===id)?.monster||C.MONSTERS[id].id){const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);c.save();c.scale(1.26,1.26);A.drawSnowman(c,{id,monster,x:el.width/2.52,y:el.height/1.26-5,hp,shield:false},{labels:false});c.restore();}
function start(mapId){
 clearBoard();match=C.createMatch(Q,Math.random,mapId,teamCount,roundLimit);setPhase('ready');mount();renderReady(true);sfx('correct');
}
function mount(){
 ui.innerHTML='<section class="snow-battle"><div class="snow-round-line"><div class="round-name" id="round-name"></div><div class="round-place" id="round-place"></div><div class="snow-turn-status" id="snow-footer"></div></div><div id="scores" class="snow-scoreboard" style="--team-count:'+match.scores.length+'" aria-label="Team scores and life"></div><div class="snow-field" id="snow-field"><canvas id="arena" width="'+match.round.map.width+'" height="'+match.round.map.height+'" aria-label="Pumpkin battlefield. Pull back from the active monster and release to fire."></canvas><div id="snow-toast" class="snow-toast" role="status" hidden></div></div><div class="snow-overlay" id="snow-overlay" hidden></div></section>';
 canvas=$('#arena');ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerCancel);canvas.addEventListener('lostpointercapture',pointerCancel);
 makeBackground();updateScores();updateRoundLine();
}
function makeBackground(){bg=document.createElement('canvas');bg.width=match.round.map.width;bg.height=match.round.map.height;A.backdrop(bg.getContext('2d'),match.round);}
function updateRoundLine(){
 $('#round-name').textContent='ROUND '+match.round.number;
 $('#round-place').innerHTML=esc(match.round.map.en)+' · '+esc(match.round.loc.en)+' '+ko(match.round.loc.ko)+' · '+(match.questionIndex?'Q '+match.questionIndex:'Ready')+' · '+(match.roundLimit?match.round.number+' / '+match.roundLimit:'Endless');
}
function scoreCard(id){
 const s=match.round.snowmen.find(x=>x.id===id);const hasPower=s.powers.length>0;let effect=s.shield?'Shield':hasPower?C.POWERS[s.powers[0]].en:'';
 if(s.shield&&hasPower)effect='Shield · '+C.POWERS[s.powers[0]].en;
 if(s.powers.length>1)effect+=' +'+(s.powers.length-1);
 if(s.cursed)effect=(effect?effect+' · ':'')+'Cursed';if(s.webbed)effect=(effect?effect+' · ':'')+'Webbed';
 return '<div class="score-tile '+(id===active?'active':'')+' '+(s.hp===0?'dead':'')+'" style="'+tStyle(id)+'" aria-label="Team '+(id+1)+', '+match.scores[id]+' points, '+s.hp+' health'+(s.shield?', shield active':'')+'"><div class="score-title"><img alt="" src="'+artPath+s.monster+'.webp">Team '+(id+1)+' '+ko((id+1)+'팀')+'</div><div class="score-main"><strong>'+match.scores[id]+'<small> pts</small></strong></div><div class="life-bar '+(s.shield?'shield':'')+'" aria-label="'+s.hp+' of 5 HP">'+[0,1,2,3,4].map(i=>'<i class="'+(i<s.hp?'alive':'')+'"></i>').join('')+'</div><div class="score-power">'+(effect?'◆ '+esc(effect):'HP '+s.hp+'/5')+'</div></div>';
}
function updateScores(){$('#scores').innerHTML=teamIds().map(scoreCard).join('');}
function setFooter(en,k,actions=''){$('#snow-footer').innerHTML=(en||k?'<div class="snow-status">'+esc(en)+' '+(k?ko(k):'')+'</div>':'')+(actions?'<div class="snow-footer-actions">'+actions+'</div>':'')}
function hideOverlay(){const d=$('#snow-overlay');d.hidden=true;d.innerHTML='';}
function overlay(html){const d=$('#snow-overlay');d.innerHTML=html;d.hidden=false;d.scrollTop=0;}
function renderReady(first=false,reason=''){
 active=null;aim=null;pointer=null;setPhase('ready');hideOverlay();$('#snow-field').classList.remove('aiming');updateScores();updateRoundLine();
 setFooter(reason||'','',button('question',first?'First question →':'Next question →','다음 문제','gold small')+(match.questionIndex?button('end-match','End game','게임 종료','small'):''));
}
function optionsHTML(options,reveal){
 return options.map((o,i)=>'<div class="snow-option '+(reveal?(o.correct?'is-answer':'dimmed'):'')+'"><span class="choice-no">'+(i+1)+'</span><span class="choice-label">'+esc(o.en)+(o.ko?' '+ko(o.ko):'')+'</span>'+(reveal&&o.correct?'<span class="tick" aria-label="Correct">✓</span>':'')+'</div>').join('');
}
function question(){
 const q=C.nextQuestion(match);if(!q){showExhausted();return;}correct.clear();effects=[];makeBackground();updateScores();setPhase('question');updateRoundLine();setFooter('','');renderQuestion();sfx('tick');
}
function renderQuestion(){
 let q=match.question,revealed=phase==='mark';
 let diff={easy:'Easy · 쉬움',medium:'Medium · 보통',hard:'Hard · 어려움'}[q.difficulty];
 let mark=revealed?'<p class="snow-mark-label">Which teams got it right? '+ko('정답을 맞힌 팀은?')+'</p><div class="snow-mark-grid" style="--team-count:'+match.scores.length+'">'+teamIds().map(id=>'<button class="snow-mark '+(correct.has(id)?'selected':'')+'" style="'+tStyle(id)+'" data-act="mark" data-id="'+id+'" aria-pressed="'+correct.has(id)+'"><span>Team '+(id+1)+' '+ko((id+1)+'팀')+'</span><span class="mark-symbol">'+(correct.has(id)?'✓':'+')+'</span></button>').join('')+'</div>':'';
 let actions=revealed?'<div>'+button('all-wrong','All Wrong','모두 오답','bad')+button('all-correct','All Correct','모두 정답','good')+'</div>'+button('accept','Accept →','확인','gold',correct.size?'':'disabled'):'<span class="snow-status">Write 1, 2, 3 or 4. '+ko('정답 번호를 쓰세요.')+'</span>'+button('reveal','Reveal answer →','정답 공개','gold');
 overlay('<section class="snow-dialog '+q.difficulty+'" role="dialog" aria-modal="true" aria-label="Question '+match.questionIndex+'"><div class="snow-question-meta"><span class="difficulty-chip">'+diff+'</span><span>'+esc(q.topic)+' · '+ko(q.topicKo)+'</span></div><h2 class="snow-question-title">'+esc(q.en)+'</h2><p class="snow-question-ko">'+ko(q.ko)+'</p><div class="snow-options">'+optionsHTML(q.options,revealed)+'</div>'+mark+'<div class="snow-dialog-actions">'+actions+'</div></section>');
}
function beginTurns(ids){
 const queue=C.qualify(match,ids);
 hideOverlay();
 if(!queue.length){renderReady(false,'No correct answers — next question.');return;}
 sfx('correct');nextTurn();
}
function nextTurn(){
 active=null;aim=null;pointer=null;deadline=0;collectedPower=null;$('#snow-field').classList.remove('aiming');
 if(!match.queue.length){renderReady();return;}
 active=match.queue.shift();regularShotsLeft=2;isBonusShot=false;C.spawnTurnGifts(match.round,active);$('#snow-toast').hidden=true;setPhase('turn');updateScores();
 const s=match.round.snowmen.find(x=>x.id===active);
 let grant=s.powers.length?'<p style="color:#ffdb83">◆ '+esc(C.POWERS[s.powers[0]].en+' · '+C.POWERS[s.powers[0]].desc)+' '+'<span lang="ko" class="camp-always-ko">'+esc(C.POWERS[s.powers[0]].ko+' · '+C.POWERS[s.powers[0]].descKo)+'</span>'+'</p>':'';
 if(s.cursed)grant+='<p class="status-warning">Witch’s Curse — next shot skipped. '+ko('마녀의 저주: 다음 발사 한 번을 쉬어요.')+'</p>';if(s.webbed)grant+='<p class="status-warning">Spider Web — next shot is weaker. '+ko('거미줄: 다음 발사의 힘이 줄어요.')+'</p>';
 setFooter('Next team is ready.','다음 팀 차례예요!');
 overlay('<section class="snow-dialog snow-center-dialog" role="dialog" aria-modal="true" style="'+tStyle(active)+'"><p>'+ko('다음 차례')+'</p><h2 class="snow-next-team">Team '+(active+1)+'</h2><canvas id="next-snowman" class="snow-team-preview" width="120" height="120" aria-hidden="true"></canvas>'+grant+'<p>Come to the screen! '+ko('화면 앞으로 나오세요!')+'</p>'+(match.queue.length?'<div class="snow-turn-order">'+match.queue.map(id=>'<span class="turn-chip" style="'+tStyle(id)+'">Team '+(id+1)+'</span>').join('')+'</div>':'')+button('ready-shot','Ready →','준비','gold')+'</section>');
 paintSnowman($('#next-snowman'),active,s.hp);
 sfx('tick');
}
function readyShot(bonus=false){
 const power=bonus?collectedPower:null;collectedPower=null;isBonusShot=bonus;const shooter=match.round.snowmen.find(s=>s.id===active);if(C.consumeCurse(shooter)){hideOverlay();aim=null;pointer=null;deadline=0;if(!bonus)regularShotsLeft--;if(regularShotsLeft<=0)C.clearGifts(match.round);setPhase('settling');updateScores();setFooter('Witch’s Curse! One shot skipped.','마녀의 저주! 발사 한 번을 쉬어요.');toast('Team '+(active+1)+' · Witch’s Curse · 마녀의 저주',1800);settleAt=performance.now()+1800;return;}ghostSince=performance.now();hideOverlay();setPhase('aim');$('#snow-field').classList.add('aiming');deadline=performance.now()+C.TURN_SECONDS*1000;aim=null;pointer=null;lastSecond=C.TURN_SECONDS;
 setFooter((bonus?'Bonus shot! ':'Shot '+(3-regularShotsLeft)+' of 2 · ')+'Team '+(active+1)+' — pull back and release!',bonus?'추가 발사!':'당기고 놓으세요!');
 if(bonus&&power){const p=C.POWERS[power];toast('BONUS SHOT! · '+p.en+' · '+p.ko,2100);}
 sfx(bonus?'correct':'tick');
}
function fieldPoint(e){
 const r=canvas.getBoundingClientRect();
 return {x:(e.clientX-r.left)*match.round.map.width/r.width,y:(e.clientY-r.top)*match.round.map.height/r.height};
}
function pointerDown(e){
 if(phase!=='aim'||pointer!==null||performance.now()>=deadline)return;
 const s=match.round.snowmen.find(x=>x.id===active),p=C.muzzle(s),q=fieldPoint(e);
 if(Math.hypot(q.x-s.x,q.y-(s.y-29*C.snowSize(s)))>Math.max(54,36*match.round.map.scale)){toast('Touch Team '+(active+1)+'’s monster!',1300);return;}
 e.preventDefault();pointer={id:e.pointerId,x:q.x,y:q.y};aim={...p};try{canvas.setPointerCapture(e.pointerId);}catch(err){}
}
function pointerMove(e){
 if(phase!=='aim'||pointer===null||e.pointerId!==pointer.id)return;e.preventDefault();
 const q=fieldPoint(e),s=match.round.snowmen.find(x=>x.id===active),p=C.muzzle(s);
 let dx=q.x-pointer.x,dy=q.y-pointer.y,len=Math.hypot(dx,dy);const limit=match.round.map.maxPull;if(len>limit){dx*=limit/len;dy*=limit/len;}
 aim={x:p.x+dx,y:p.y+dy};
}
function pointerCancel(e){if(pointer!==null&&(!e||e.pointerId===pointer.id)){pointer=null;aim=null;}}
function pointerUp(e){
 if(phase!=='aim'||pointer===null||e.pointerId!==pointer.id)return;
 if(performance.now()>=deadline){pointerCancel(e);return;}
 pointerMove(e);const s=match.round.snowmen.find(x=>x.id===active),p=C.muzzle(s),v=aim?C.vectorFor(aim.x-p.x,aim.y-p.y,match.round.map):null;
 pointer=null;aim=null;
 try{canvas.releasePointerCapture(e.pointerId);}catch(err){}
 if(!v)return;
 const shot=C.fire(match.round,active,v);if(!shot)return;
 setPhase('flight');deadline=0;acc=0;$('#snow-field').classList.remove('aiming');updateScores();shotResult='Nice try!';collectedPower=null;
 setFooter('Pumpkin in flight…','호박이 날아가요!',shot.type==='normal'?'':'<span class="snow-status" style="color:#ffda83">◆ '+esc(C.POWERS[shot.type].en)+' '+'<span lang="ko" class="camp-always-ko">'+esc(C.POWERS[shot.type].ko)+'</span>'+'</span>');
 sfx('fire');
}
function toast(message,ms=2300){const el=$('#snow-toast');if(!el)return;el.textContent=message;el.hidden=false;toastUntil=performance.now()+ms;}
function applyEvents(ev){
 for(const e of ev){effects.push({...e,age:0});
  if(e.type==='hit'){shotResult=e.points?'Nice hit! +'+e.points+' point'+(e.points===1?'':'s'):'Pumpkin hit!';sfx('hit');}
  if(e.type==='blocked'){shotResult='Shield blocked the hit!';sfx('blocked');}
  if(e.type==='gift'){collectedPower=e.power;let p=C.POWERS[e.power];toast('Team '+(e.team+1)+' · '+p.en+' · '+p.desc+' · '+p.ko+' · '+p.descKo,2800);shotResult='Candy collected — bonus shot!';sfx('gift');}
  if(e.type==='blast')sfx('hit');
  if(e.type==='melt')sfx('melt');
  if(e.type==='bounce')sfx('bounce');
  if(['curse','web','vampire','swap'].includes(e.type)){sfx('gift');const label={curse:'Witch’s Curse · 마녀의 저주',web:'Spider Web · 거미줄',vampire:'Vampire Bite · 흡혈',swap:'Monster Swap · 자리 바꾸기'}[e.type];toast(label,1900);}
 }
 if(ev.some(e=>['hit','blocked','gift','melt','curse','web','vampire','swap'].includes(e.type))){C.collectPoints(match);updateScores();}
}
function finishTurn(timedOut=false){
 if(!isBonusShot)regularShotsLeft--;if(match.round.ended||regularShotsLeft<=0||collectedPower)C.clearGifts(match.round);aim=null;pointer=null;deadline=0;setPhase('settling');$('#snow-field').classList.remove('aiming');
 setFooter(timedOut?'Time is up!':match.round.ended?'Monster knocked out!':shotResult||'Turn complete.',timedOut?'시간 초과!':match.round.ended?'괴물이 쓰러졌어요!':collectedPower?'추가 발사!':'차례 끝!');
 if(timedOut)sfx('tick');settleAt=performance.now()+(match.round.ended?1150:collectedPower?700:timedOut?850:950);
}
function afterSettling(){
 C.advanceTurn(match);if(match.round.ended){C.settle(match);updateScores();showRoundResult();}
 else if(collectedPower){readyShot(true);}
 else if(regularShotsLeft>0){readyShot(false);}
 else {nextTurn();}
}
function scoreSummary(){return '<div class="snow-winner-scores" style="--team-count:'+match.scores.length+'">'+teamIds().map(id=>'<div class="snow-winner-score" style="'+tStyle(id)+'">Team '+(id+1)+' · '+match.scores[id]+' pts</div>').join('')+'</div>';}
function showRoundResult(){
 active=null;updateScores();
 if(match.finished){setPhase('won');sfx('win');let id=match.winner,title=id===null?'It’s a tie!':'Team '+(id+1)+' wins!';setFooter('Match complete!','게임 종료!');
  overlay('<section class="snow-dialog snow-center-dialog" role="dialog" aria-modal="true" '+(id!==null?'style="'+tStyle(id)+'"':'')+'><h2 class="snow-next-team">'+title+'</h2><p>'+ko(id===null?'무승부!':(id+1)+'팀 승리!')+'</p>'+scoreSummary()+'<div class="snow-menu-buttons">'+button('menu','Menu','메뉴')+button('play','Play again','다시 시작','gold')+'</div></section>');return;
 }
 setPhase('roundend');const scorer=match.round.scorer,melt=match.round.melted;const title=scorer===null?'No point!':'Team '+(scorer+1)+' scores!';
 overlay('<section class="snow-dialog snow-center-dialog" role="dialog" aria-modal="true" '+(scorer!==null?'style="'+tStyle(scorer)+'"':'')+'><h2 '+(scorer!==null?'class="snow-next-team"':'')+'>'+title+'</h2><p>Team '+(melt+1)+' was knocked out. '+ko((melt+1)+'팀 괴물이 쓰러졌어요!')+'</p>'+(scorer===null?'<p>Knocking out your own monster earns no points. '+ko('자기 괴물을 쓰러뜨리면 점수가 없어요.')+'</p>':'<p>+2 points '+ko('2점 획득')+'</p>')+scoreSummary()+button('new-round','New round →','다음 라운드','gold')+button('end-match','End game','게임 종료','small')+'</section>');
 if(scorer!==null)sfx('correct');
}
function newRound(){C.nextRound(match);effects=[];active=null;makeBackground();renderReady(true);}
function showExhausted(){setPhase('won');overlay('<section class="snow-dialog snow-center-dialog" role="dialog" aria-modal="true"><h2>Questions complete!</h2><p>All 120 questions have been played. '+ko('120문제를 모두 풀었어요!')+'</p>'+scoreSummary()+'<div class="snow-menu-buttons">'+button('menu','Menu','메뉴')+button('play','Play again','다시 시작','gold')+'</div></section>');}
function frame(now){
 const dt=Math.min(.075,Math.max(0,(now-(lastFrame||now))/1000));lastFrame=now;
 if(canvas&&ctx&&match){
  if(phase==='aim'){const ms=deadline-now,sec=Math.max(0,Math.ceil(ms/1000));if(sec!==lastSecond){lastSecond=sec;if(sec<=3&&sec>0)sfx('tick');}if(ms<=0)finishTurn(true);}
  if(phase==='flight'){
   acc+=dt;let steps=0;while(acc>=1/120&&steps++<12&&phase==='flight'){const result=C.step(match.round,1/120);acc-=1/120;applyEvents(result.events);if(result.done){finishTurn();break;}}
  }
  if(phase==='settling'&&now>=settleAt)afterSettling();
  effects=effects.map(e=>({...e,age:e.age+dt})).filter(e=>e.age<.85);
  const t=$('#snow-toast');if(t&&!t.hidden&&now>toastUntil)t.hidden=true;
  A.scene(ctx,match.round,{bg,active,aim,effects,snowTime:now/1000,seconds:phase==='aim'?Math.max(0,Math.ceil((deadline-now)/1000)):null,ghost:phase==='aim'&&pointer===null?Math.max(0,(now-ghostSince)/1000):null});
 }
 requestAnimationFrame(frame);
}
ui.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;unlock();const act=b.dataset.act;
 if(act==='menu'){menu();return;}
 if(act==='play'&&['menu','tutorial','won'].includes(phase)){mapMenu();return;}
 if(act==='choose-teams'&&phase==='map'&&[2,3,4,5,6].includes(Number(b.dataset.n))){teamCount=Number(b.dataset.n);mapMenu();return;}
 if(act==='choose-rounds'&&phase==='map'&&[0,1,3].includes(Number(b.dataset.n))){roundLimit=Number(b.dataset.n);mapMenu();return;}
 if(act==='end-match'&&['ready','roundend'].includes(phase)){C.finishMatch(match);showRoundResult();return;}
 if(act==='choose-map'&&phase==='map'&&C.MAPS[b.dataset.map]){start(b.dataset.map);return;}
 if(act==='tutorial'&&phase==='menu'){tutorial=0;tutorialView();return;}
 if(act==='tut-back'&&phase==='tutorial'){if(tutorial>0){tutorial--;tutorialView();}else menu();return;}
 if(act==='tut-next'&&phase==='tutorial'){tutorial=Math.min(tutorial+1,tutorialSlides.length-1);tutorialView();return;}
 if(act==='question'&&phase==='ready'){question();return;}
 if(act==='reveal'&&phase==='question'){setPhase('mark');renderQuestion();sfx('reveal');return;}
 if(act==='mark'&&phase==='mark'){const id=Number(b.dataset.id);if(!teamIds().includes(id))return;if(correct.has(id))correct.delete(id);else correct.add(id);b.classList.toggle('selected',correct.has(id));b.setAttribute('aria-pressed',String(correct.has(id)));b.querySelector('.mark-symbol').textContent=correct.has(id)?'✓':'+';const accept=$('[data-act="accept"]');accept.disabled=!correct.size;return;}
 if(act==='accept'&&phase==='mark'&&correct.size){beginTurns([...correct]);return;}
 if(act==='all-correct'&&phase==='mark'){beginTurns(teamIds());return;}
 if(act==='all-wrong'&&phase==='mark'){beginTurns([]);return;}
 if(act==='ready-shot'&&phase==='turn'){readyShot();return;}
 if(act==='new-round'&&phase==='roundend'){newRound();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&music)music.pause();else if(unlocked)syncSound();});
window.addEventListener?.('pagehide',()=>music?.pause());
A.preload().then(()=>{menu();requestAnimationFrame(frame);});
})();
