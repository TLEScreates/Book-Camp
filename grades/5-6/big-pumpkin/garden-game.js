(function(){
'use strict';
const C=window.GardenCore,Q=window.GardenQuestions,ui=document.querySelector('#garden-ui'),$=s=>document.querySelector(s),A='../../../assets/garden-dig/';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ko=s=>'<span lang="ko">'+esc(s)+'</span>';
const img=(id,alt='',cls='')=>'<img class="'+cls+'" src="'+A+id+'.webp?v=20261223-4" alt="'+esc(alt)+'" draggable="false">';
const btn=(act,label,cls='',extra='')=>'<button class="garden-button '+cls+'" data-act="'+act+'" '+extra+'>'+label+'</button>';
const color=id=>'--team:'+C.COLORS[id];
let m=null,phase='menu',teamCount=6,rounds=8,slide=0,selected=new Set(),deadline=0,popupUntil=0,lastSec=-1,result=null,hiddenAt=0,animationUntil=0,inspecting=false,pausedRemaining=0;
const restart=$('#restart'),musicInput=$('#music-volume'),effectsInput=$('#effects-volume'),soundBtn=$('#sound-toggle');
let sound=true,musicVol=25,effectVol=65,unlocked=false,audioContext=null,music=null;
try{const p=JSON.parse(localStorage.getItem('garden-dig-audio')||'null');if(p){sound=p.sound!==false;musicVol=Math.max(0,Math.min(100,Number(p.music)||0));effectVol=Math.max(0,Math.min(100,Number(p.effects)||0));}}catch(e){}
musicInput.value=musicVol;effectsInput.value=effectVol;
function saveAudio(){try{localStorage.setItem('garden-dig-audio',JSON.stringify({sound,music:musicVol,effects:effectVol}));}catch(e){}}
function syncAudio(){
 soundBtn.textContent=sound?'Sound on':'Sound off';soundBtn.setAttribute('aria-pressed',String(sound));
 if(!music&&typeof Audio==='function'){music=new Audio(A+'garden-theme.mp3');music.loop=true;music.preload='auto';}
 if(music){music.volume=sound?musicVol/100*.72:0;if(unlocked&&sound&&musicVol>0&&!document.hidden)music.play().catch(()=>{});else music.pause();}
}
function unlock(){if(!unlocked){unlocked=true;try{audioContext=new (window.AudioContext||window.webkitAudioContext)();audioContext.resume().catch(()=>{});}catch(e){};}syncAudio();}
function sfx(type){if(!sound||!unlocked||!audioContext||!effectVol)return;
 try{const notes={tap:[400],reveal:[540,680],dig:[190,160],loot:[392,523],jewel:[523,659,784,1046],power:[440,660,880,1175],monster:[330,220,165],wipe:[330,220,165,110],time:[260,220],win:[392,523,659,784,1046]}[type]||[300];const t=audioContext.currentTime;
 notes.forEach((f,i)=>{const at=t+i*.09,o=audioContext.createOscillator(),g=audioContext.createGain();o.type=type==='monster'||type==='dig'?'triangle':'sine';o.frequency.setValueAtTime(f,at);g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(Math.max(.001,effectVol/100*.105),at+.014);g.gain.exponentialRampToValueAtTime(.001,at+.18);o.connect(g);g.connect(audioContext.destination);o.start(at);o.stop(at+.19);});}catch(e){}
}
document.addEventListener('pointerdown',unlock,{once:true});
musicInput.addEventListener('input',()=>{musicVol=Number(musicInput.value);unlock();saveAudio();});
effectsInput.addEventListener('input',()=>{effectVol=Number(effectsInput.value);unlock();saveAudio();sfx('tap');});
soundBtn.addEventListener('click',()=>{sound=!sound;unlock();saveAudio();});
document.addEventListener('visibilitychange',()=>{const now=performance.now();if(document.hidden){hiddenAt=now;}else if(hiddenAt){const pause=now-hiddenAt;if(deadline)deadline+=pause;if(popupUntil)popupUntil+=pause;if(animationUntil)animationUntil+=pause;hiddenAt=0;}syncAudio();});
window.addEventListener('pagehide',()=>music?.pause());syncAudio();
function setPhase(p){phase=p;ui.dataset.phase=p;restart.hidden=!m;deadline=0;popupUntil=0;animationUntil=0;inspecting=false;pausedRemaining=0;lastSec=-1;}
function menu(){m=null;result=null;setPhase('menu');ui.innerHTML='<section class="garden-menu"><div class="menu-heading"><h1 class="pixel">Garden Dig</h1><p>Dig for treasure. Beware the monsters! · 2–6 teams</p></div><div class="menu-art">'+img('garden-preview','Pixel art garden with pumpkins, treasure and friendly monsters')+'</div><div class="menu-actions">'+btn('tutorial','How to play '+ko('게임 방법'))+btn('setup','Play '+ko('시작'),'gold')+'</div></section>';}
const tutorial=[
 ['Choose your teams','Choose 2–6 teams and 5, 8 or 12 questions. The team with the most points wins.','2~6팀과 문제 수를 선택해요. 점수가 가장 높은 팀이 이겨요.','field'],
 ['Answer the question','Write 1, 2, 3 or 4 on your whiteboard. Emma teacher reveals the answer and selects the correct teams. Their order is random.','화이트보드에 정답 번호를 쓰세요. Emma teacher가 맞힌 팀을 선택하면 무작위 순서로 차례가 와요.','question'],
 ['Three chances to dig','One student comes to the screen. Tap any open plot within 10 seconds. Each correct team gets three digs. A timeout costs just one dig. Read monster and power-up discoveries, then tap Next.','한 명이 나와서 10초 안에 땅을 터치하세요. 팀마다 세 번 팔 수 있어요. 시간이 지나면 한 번의 기회가 사라져요.','digs'],
 ['Risk versus reward','Dig an untouched plot or dig deeper in an existing hole. Deeper plots can hide better jewellery, but monsters like deep holes too.','새 땅을 파거나 기존 구멍을 더 깊게 팔 수 있어요. 깊은 구멍에는 좋은 보석과 괴물이 숨어 있을 수 있어요.','risk'],
 ['Creatures of the night','Every team has its own monsters. A spider tunnels under the shared garden and closes its plot for everyone.','각 팀의 괴물은 따로 움직여요. 거미는 모두의 같은 구멍을 막아요.','monsters'],
 ['Four bones','Find the head, shoulders, knees and toes. Each bone gives 150 points. Find all four and the skeleton rises, wipes your score and scatters its bones again.','뼈 하나마다 150점을 얻어요. 네 개의 뼈를 모두 찾으면 점수가 0점이 되고 뼈들이 다시 흩어져요.','bones'],
 ['Permanent treasures','A special treasure gives 50 points and helps you for the rest of the game. Only your team can use its powers.','특별한 보물은 50점을 주고 게임이 끝날 때까지 내 팀을 도와줘요.','powers'],
 ['The communal garden','After half the questions, you may move to the communal garden before your first dig of the turn. You must move if no plots are left. Keep your score, powers and bones. Its monsters stay in place. You cannot go back.','문제의 절반이 끝나면 차례 시작 전에 공동 정원으로 갈 수 있어요. 팔 땅이 없으면 자동으로 이동해요. 점수, 능력, 뼈는 유지되고 괴물은 이동하지 않아요. 다시 돌아갈 수 없어요.','communal'],
 ['Highest score wins','Keep digging. Choose carefully when to risk a deeper hole. After the final question, the highest score wins!','계속 파면서 깊은 구멍의 위험을 생각하세요. 마지막 문제가 끝나면 점수가 가장 높은 팀이 이겨요!','win']
];
function tutItem(id,title,desc=''){return '<div class="tut-item">'+img(id,'')+'<h3>'+esc(title)+'</h3>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>';}
function tutVisual(type){
 if(type==='field')return img('garden-preview','Starting garden','scene');
 if(type==='question'){const q=Q[0];return '<div style="width:min(100%,1100px)"><div class="question-modal easy" style="padding:0;max-width:100%"><div class="question-meta"><span class="difficulty">Easy</span>Autumn</div><h2>'+esc(q.en)+'</h2><p class="question-ko">'+ko(q.ko)+'</p><div class="answers">'+q.options.map((a,i)=>'<div class="answer '+(i===0?'correct':'')+'"><b>'+(i+1)+'</b>'+esc(a)+'</div>').join('')+'</div><p class="mark-title">Which teams got it right?</p><div class="mark-teams" style="--teams:6">'+Array.from({length:6},(_,i)=>'<div class="mark-team '+(i%2===0?'chosen':'')+'" style="'+color(i)+'">Team '+(i+1)+'</div>').join('')+'</div></div></div>';}
 if(type==='digs')return '<div class="tut-items" style="--n:3">'+[1,2,3].map((n,i)=>tutItem('shovel','Dig '+n,'10 seconds')).join('')+'</div>';
 if(type==='risk')return '<div class="tut-items" style="--n:4">'+tutItem('soil-0','Fresh plot','Small rewards')+tutItem('soil-2','Dig deeper','Better jewellery')+tutItem('ruby','Ruby','+75 points')+tutItem('zombie','Zombie','−30 points')+'</div>';
 if(type==='monsters')return '<div class="tut-items compact">'+Object.entries(C.MONSTERS).map(([id,v])=>tutItem(id,v.name,v.desc)).join('')+'</div>';
 if(type==='bones')return '<div class="tut-items" style="--n:4">'+C.BONES.map(b=>tutItem(b,C.BONE_NAMES[b],'+150 points')).join('')+'</div>';
 if(type==='powers')return '<div class="tut-items compact">'+Object.entries(C.POWERS).map(([id,v])=>tutItem('power-'+id,v.name,v.description)).join('')+'</div>';
 if(type==='communal')return '<div class="tut-move"><div class="tut-pair">'+img('garden-preview','Starting garden')+'<h3>Pumpkin garden</h3></div><div class="tut-move-arrow"><b>→</b><span>One way</span></div><div class="tut-pair">'+img('moon-preview','Communal garden')+'<h3>Communal garden</h3></div></div>';
 return '<div class="tut-items" style="--n:3">'+tutItem('coin','Small finds','+10–30')+tutItem('crown','Jewellery','+50–100')+tutItem('power-zombie','Special treasures','+50 and a permanent power')+'</div>';
}
function tutorialView(){setPhase('tutorial');const [title,en,k,type]=tutorial[slide];ui.innerHTML='<section class="tutorial"><div class="tutorial-head"><h1 class="pixel">'+esc(title)+'</h1><p>'+(slide+1)+' / '+tutorial.length+'</p></div><div class="tutorial-visual">'+tutVisual(type)+'</div><div class="tutorial-caption">'+esc(en)+ko(k)+'</div><div class="tutorial-footer">'+btn('tutorial-back','‹ Back')+'<span class="slide-dots">'+tutorial.map((_,i)=>'<i class="'+(i===slide?'on':'')+'"></i>').join('')+'</span><div>'+btn('setup','Skip')+btn('tutorial-next',slide===tutorial.length-1?'Play →':'Next →','gold')+'</div></div></section>';}
function setup(){m=null;setPhase('setup');ui.innerHTML='<section class="setup"><div class="menu-heading"><h1 class="pixel">Choose your game</h1></div><div class="setup-panel"><h2>Number of teams '+ko('팀 수')+'</h2><div class="choice-row choose-teams">'+[2,3,4,5,6].map(n=>'<button class="setup-choice '+(teamCount===n?'selected':'')+'" data-act="teams" data-n="'+n+'" aria-pressed="'+(teamCount===n)+'"><strong>'+n+'</strong><small>teams</small></button>').join('')+'</div></div><div class="setup-panel"><h2>Game length '+ko('게임 길이')+'</h2><div class="choice-row choose-rounds">'+C.LENGTHS.map((n,i)=>'<button class="setup-choice '+(rounds===n?'selected':'')+'" data-act="rounds" data-n="'+n+'" aria-pressed="'+(rounds===n)+'"><strong>'+n+'</strong><small>'+['Quick','Normal','Long'][i]+' questions</small></button>').join('')+'</div></div><div class="setup-footer">'+btn('menu','‹ Back')+btn('start','Start '+teamCount+'-team game →','gold')+'</div></section>';}
function currentTeam(){return m?.turn?m.teams[m.turn.team]:null;}
function currentGarden(){return currentTeam()?C.field(m,currentTeam()):m.start;}
function displayedScore(t){
 if(result&&phase==='result'&&!result.animationDone&&(result.wipe||result.randomWheel)){
 if(t.id===m.turn.team)return result.scoreBefore;
 if(t.id===result.target)return result.targetBefore;
 }
 return t.score;
}
function scoreboard(){return '<div class="scoreboard" style="--teams:'+m.teams.length+'">'+m.teams.map(t=>'<button type="button" data-act="inspect-team" data-team="'+t.id+'" class="score '+(t.id===m.turn?.team?'active':'')+'" style="'+color(t.id)+'" aria-label="View Team '+(t.id+1)+' inventory"><div class="score-label">Team '+(t.id+1)+'<span lang="ko">'+(t.id+1)+'팀</span></div><div class="score-bottom"><strong id="score-team-'+t.id+'">'+displayedScore(t)+'</strong><small>'+(t.location==='start'?'Garden':'Communal')+' · View</small></div></button>').join('')+'</div>';}
function inventory(t){if(!t)return '';
 const powers=Object.entries(C.POWERS).map(([id,p])=>'<span title="'+esc(p.name+': '+p.description)+'">'+img('power-'+id,p.name,t.powers.includes(id)?'got':'not-got')+'</span>').join('');
 const bones=C.BONES.map(b=>'<span title="'+C.BONE_NAMES[b]+'">'+img(b,C.BONE_NAMES[b],(t.bones.includes(b)?'got':'not-got')+' bone')+'</span>').join('');
 return '<div class="inventory" aria-label="Team powers and skeleton pieces">'+powers+'<i class="sep"></i>'+bones+(t.boost?'<strong class="boost-icon">×2</strong>':'')+'</div>';}
function turnbar(){const t=currentTeam(),a=m.turn;return '<div class="turnbar"><div class="turn-info">'+(t?'<strong style="color:'+C.COLORS[t.id]+'">Team '+(t.id+1)+'</strong><span>'+ (phase==='dig'?'Choose a plot':'Your turn')+'</span>':'<strong>Get your whiteboards ready</strong>')+'</div>'+(t?'<div class="dig-dots" aria-label="'+a.remaining+' digs left">'+Array.from({length:3},(_,i)=>img('shovel','',i<a.remaining?'on':'')).join('')+'</div>'+inventory(t)+'<div id="timer" class="timer"><small>Time</small><span id="seconds">'+(phase==='dig'?'10':'–')+'</span></div>':'<span style="color:var(--muted);font-weight:800">48 plots · 3 digs per correct team</span>')+'</div>';}
function plots(){const g=currentGarden(),t=currentTeam(),marks=t?C.markers(m):{},prefix=g.kind==='communal'?'moon':'soil';
 return '<div class="garden-field '+(g.kind==='communal'?'communal':'')+'"><div class="plots">'+g.plots.map(p=>{
 const mark=marks[p.id]||[],locked=p.closed,exhausted=p.depth>=p.max,allowed=t&&C.canDig(p,t),reopened=locked&&allowed;
 const hazard=t?C.danger(t,g,p):0,classes=['plot',exhausted?'exhausted':'',locked?'spider-closed':'',reopened?'reopened':'',mark.includes('ghost')?'ghost-mark':''].join(' ');
 const art=prefix+'-'+p.depth;
 const signs=mark.filter(x=>x!=='ghost').map(x=>img('power-'+x,C.POWERS[x].name)).join('');
 const name='Plot '+(p.id+1)+', depth '+p.depth+(exhausted?', empty':locked&&!reopened?', spider locked':'')+(hazard?', monster danger '+hazard:'');
 return '<button class="'+classes+'" data-act="dig" data-plot="'+p.id+'" aria-label="'+esc(name)+'" '+(phase==='dig'&&allowed?'':'disabled')+'>'+img(art,'','soil')+(locked&&!reopened?img('spider','Closed by spider','closed-spider'):'')+'<span class="plot-number">'+(p.id+1)+'</span>'+(hazard?'<span class="danger" aria-label="Monster danger">'+'!'.repeat(Math.min(3,hazard))+'</span>':'')+(signs?'<span class="signs">'+signs+'</span>':'')+'</button>';
 }).join('')+'</div></div>';}
function renderPlay(){const g=currentGarden();ui.innerHTML='<section class="garden-play"><div class="round-line"><span class="pixel">'+(m.questionIndex?'Round '+m.questionIndex+' / '+m.rounds:'Ready')+'</span><span class="where">'+(g.kind==='communal'?'Communal garden · 공동 정원':'Pumpkin garden · 호박 정원')+'</span></div>'+scoreboard()+turnbar()+plots()+'<div class="next-line" '+(phase==='ready'?'':'hidden')+'><span>'+(m.questionIndex?'Ready for the next question.':'Highest score wins.')+'</span>'+btn('question',m.questionIndex?'Next question →':'First question →','gold')+'</div></section><div id="overlay" class="overlay" hidden></div>';}
function overlay(content){const el=$('#overlay');el.innerHTML=content;el.hidden=false;}
function inspectTeam(id){
 if(!m||!m.teams[id]||inspecting||!['ready','dig'].includes(phase))return;
 if(phase==='dig'&&deadline<=performance.now())return;
 inspecting=true;pausedRemaining=phase==='dig'?Math.max(1,deadline-performance.now()):0;deadline=0;
 const t=m.teams[id];
 const powers=Object.entries(C.POWERS).map(([key,p])=>'<div class="inventory-card '+(t.powers.includes(key)?'collected':'uncollected')+'">'+img('power-'+key,p.name)+'<div><h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p></div><span class="item-state">'+(t.powers.includes(key)?'✓':'—')+'</span></div>').join('');
 const bones=C.BONES.map(key=>'<div class="bone-slot '+(t.bones.includes(key)?'collected':'uncollected')+'">'+img(key,C.BONE_NAMES[key])+'<strong>'+C.BONE_NAMES[key]+'</strong><small>'+(t.bones.includes(key)?'Collected':'Not found')+'</small></div>').join('');
 overlay('<section class="modal team-inventory" role="dialog" aria-label="Team '+(id+1)+' inventory" style="'+color(id)+'"><div class="inventory-header"><div><h2 class="pixel" style="color:var(--team)">Team '+(id+1)+'</h2><p>'+ (t.location==='start'?'Pumpkin garden':'Communal garden')+'</p></div><div class="inventory-score"><small>Score</small><strong>'+t.score+'</strong></div>'+btn('close-inventory','Close ×','gold')+'</div><h3 class="inventory-heading">Permanent powers <span>'+t.powers.length+' / 7</span></h3><div class="inventory-list">'+powers+'</div><h3 class="inventory-heading">Skeleton bones <span>'+t.bones.length+' / 4 · +150 each</span></h3><div class="bone-slots">'+bones+'</div></section>');
}
function closeInventory(){
 if(!inspecting)return;const remaining=pausedRemaining;inspecting=false;pausedRemaining=0;$('#overlay').hidden=true;
 if(phase==='dig'){deadline=performance.now()+remaining;lastSec=-1;tick();}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inspecting){e.preventDefault();closeInventory();}});

function ready(){setPhase('ready');renderPlay();}
function start(){m=C.createMatch(teamCount,rounds,Q);ready();sfx('tap');}
function question(){const q=C.nextQuestion(m);if(!q)return end();selected.clear();setPhase('question');renderPlay();showQuestion();}
function showQuestion(){
 const q=m.question,revealed=phase==='mark',level={E:['easy','Easy'],M:['medium','Medium'],H:['hard','Hard']}[q.level];
 const answers=q.options.map((a,i)=>'<div class="answer '+(revealed?(i===q.correct?'correct':'dim'):'')+'"><b>'+(i+1)+'</b><span>'+esc(a)+'</span>'+(revealed&&i===q.correct?'<span class="check">✓</span>':'')+'</div>').join('');
 const mark=revealed?'<p class="mark-title">Which teams got it right? '+ko('정답을 맞힌 팀은?')+'</p><div class="mark-teams" style="--teams:'+m.teams.length+'">'+m.teams.map(t=>'<button data-act="mark" data-team="'+t.id+'" class="mark-team '+(selected.has(t.id)?'chosen':'')+'" aria-pressed="'+selected.has(t.id)+'" style="'+color(t.id)+'">Team '+(t.id+1)+' <span class="choice-indicator">'+(selected.has(t.id)?'✓':'+')+'</span></button>').join('')+'</div>':'';
 const actions=revealed?'<div>'+btn('all-wrong','All Wrong','bad')+btn('all-correct','All Correct','good')+'</div>'+btn('accept','Accept →','gold',selected.size?'':'disabled'):'<span class="write-prompt">Write 1, 2, 3 or 4. '+ko('정답 번호를 쓰세요.')+'</span>'+btn('reveal','Reveal answer →','gold');
 overlay('<section class="modal question-modal '+level[0]+'" role="dialog" aria-label="Question"><div class="question-meta"><span class="difficulty">'+level[1]+'</span>'+esc(q.category)+'</div><h2>'+esc(q.en)+'</h2><p class="question-ko">'+ko(q.ko)+'</p><div class="answers">'+answers+'</div>'+mark+'<div class="modal-actions">'+actions+'</div></section>');
}
function accept(){C.mark(m,[...selected]);nextTurn();}
function nextTurn(){
 if(m.turn)C.endTurn(m);
 const a=C.beginTurn(m);if(!a){if(m.questionIndex>=m.rounds)end();else ready();return;}
 showReadyTurn(a.moved);
}
function showReadyTurn(moved){
 setPhase('turn-ready');renderPlay();const t=currentTeam(),choice=!moved&&C.canMoveToCommunal(m);
 overlay('<section class="modal turn-modal'+(choice?' move-offer':'')+'" role="dialog" style="'+color(t.id)+'">'+img(moved?'ghost':'shovel','')+'<h2 class="pixel">Team '+(t.id+1)+'</h2><p>'+(moved?'Your team is entering the communal garden!':choice?'Stay in the pumpkin garden or move to the communal garden?':'Send one player to the screen.')+'</p><p>'+m.turn.remaining+' digs · 10 seconds each</p>'+(choice?'<div class="garden-choice-actions">'+btn('dig-ready','Stay &amp; dig')+btn('offer-move','Move to communal garden →','gold')+'</div><small class="move-note">Moving is permanent. You keep your score, bones and powers.</small>':btn('dig-ready','Ready! '+ko('준비'),'gold'))+'</section>');
}
function confirmMove(){
 if(phase!=='turn-ready'||!C.canMoveToCommunal(m))return;
 setPhase('confirm-move');const t=currentTeam();
 overlay('<section class="modal turn-modal move-confirm" role="dialog" aria-label="Confirm permanent garden move" style="'+color(t.id)+'">'+img('moon-preview','Moonlit communal garden','move-preview')+'<h2>Move Team '+(t.id+1)+'?</h2><p>Keep your score, bones and powers.</p><strong class="move-warning">You cannot return to the pumpkin garden!</strong><div class="garden-choice-actions">'+btn('cancel-move','‹ Go back')+btn('commit-move','Move permanently →','gold')+'</div></section>');

}
function beginDig(){
 if(!m?.turn)return;
 if(m.turn.remaining<=0){nextTurn();return;}
 if(C.advanceGardenIfNeeded(m)){showReadyTurn(true);return;}
 setPhase('dig');renderPlay();deadline=performance.now()+C.SECONDS*1000;lastSec=-1;tick();sfx('tap');
}
const powerKorean={zombie:'좀비의 위치를 알려 줘요.',bat:'박쥐가 도망가요.',ghost:'유령이 있는 구역을 알려 줘요.',vampire:'25점만 원하는 팀에게 줘요.',spider:'거미가 막은 곳도 팔 수 있어요.',witch:'다음 발견 점수가 두 배!',skeleton:'남은 뼈의 위치를 알려 줘요.'};
const monsterKorean={zombie:'좀비가 늘어나요.',bat:'박쥐가 기회를 뺏어요.',ghost:'이제 얕은 구멍에 숨어요.',vampire:'다른 팀에 점수를 줘요.',spider:'거미가 구멍을 막아요.',witch:'이번 차례의 보물 점수가 절반!',skeleton:'네 개를 모으면 모든 점수를 잃어요.'};
const signed=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
function scoreChange(r){
 if(r.chooseTeam||r.scoreBefore===undefined||r.scoreAfter===undefined)return '';
 if(r.wipe)return '<div class="score-flow wipe-flow"><span class="score-flow-label">Bone +150</span><strong>'+r.scoreBefore+' → '+r.beforeWipe+'</strong><span class="score-flow-label loss">Skeleton curse −'+r.wipeAmount+'</span><strong class="loss">'+r.beforeWipe+' → 0</strong></div>';
 const from='<div class="score-flow"><span class="score-flow-label">Team '+(m.turn.team+1)+'</span><strong>'+r.scoreBefore+' → '+r.scoreAfter+'</strong><b class="'+(r.delta<0?'loss':r.delta>0?'gain':'')+'">('+signed(r.delta)+')</b></div>';
 const to=r.target!==undefined?'<div class="score-flow recipient" style="'+color(r.target)+'"><span class="score-flow-label">Team '+(r.target+1)+' receives '+r.amount+'</span><strong>'+r.targetBefore+' → '+r.targetAfter+'</strong><b class="gain">(+'+r.amount+')</b></div>':'';
 return '<div class="score-changes">'+from+to+'</div>';
}
function wheelMarkup(r){
 const teams=m.teams.filter(t=>t.id!==m.turn.team),step=360/teams.length;
 const idx=teams.findIndex(t=>t.id===r.target),stop=360*5+((360-(idx+.5)*step)%360);
 const gradient=teams.map((t,i)=>C.COLORS[t.id]+' '+i*step+'deg '+(i+1)*step+'deg').join(',');
 const labels=teams.map((t,i)=>{const angle=(i+.5)*step*Math.PI/180,x=50+Math.sin(angle)*32,y=50-Math.cos(angle)*32;return '<span style="left:'+x+'%;top:'+y+'%;">Team '+(t.id+1)+'</span>';}).join('');
 return '<div class="wheel-wrap"><div class="wheel-pointer"></div><div id="vampire-wheel" class="vampire-wheel '+(r.animationDone?'held':'spinning')+'" style="--wheel-stop:'+stop+'deg;background:conic-gradient('+gradient+')">'+labels+'<i></i></div></div>';
}
function assemblyMarkup(){
 return '<div class="bone-assembly" role="img" aria-label="Four skeleton bones come together">'+C.BONES.map((b,i)=>img(b,C.BONE_NAMES[b],'assemble-piece piece-'+i)).join('')+img('skeleton','Complete skeleton','assembled-skeleton')+'</div>';
}
function resultView(r,ms=0){
 setPhase('result');
 const t=currentTeam();
 r.randomWheel=r.id==='vampire'&&r.kind==='monster'&&r.target!==undefined&&!r.garlicChoice;
 r.animationDone=!(r.wipe||r.randomWheel);
 result=r;renderPlay();
 const art=r.kind==='power'?'power-'+r.id:r.part&&!r.wipe?r.part:r.id||'shovel';
 const header=r.kind==='power'?'Permanent treasure':r.kind==='jewel'?'Jewellery':r.part?'Skeleton bone':r.kind==='monster'?'Creature of the night':r.kind==='timeout'?'Time is up':'You found';
 const points=r.delta>0?'+'+r.delta:r.delta<0?'−'+Math.abs(r.delta):'';
 const copy=r.description||(r.doubled?'Double points!':r.cursed?'Witch curse: half points.':'');
 const textKr=r.kind==='power'?powerKorean[r.id]:r.kind==='monster'?monsterKorean[r.id]:'';
 const visual=r.wipe?assemblyMarkup():r.randomWheel?wheelMarkup(r):img(art,'','result-art');
 const choose=r.chooseTeam?'<div class="target-teams">'+m.teams.filter(x=>x.id!==t.id).map(x=>'<button data-act="garlic-target" data-team="'+x.id+'" style="'+color(x.id)+'">Team '+(x.id+1)+'</button>').join('')+'</div>':btn('continue','Next →','gold');
 const automatic=['loot','jewel','timeout'].includes(r.kind)&&ms>0;
 const intro=r.randomWheel?img('vampire','Vampire','wheel-vampire')+'<h2>Vampire!</h2><p>Spinning to choose the receiving team…</p>':'The four bones are coming together…';
 const detail='<div class="result-details" id="result-details" '+(r.animationDone?'':'hidden')+'><h2>'+esc(r.name)+'</h2>'+(r.kind==='monster'?scoreChange(r):(points?'<div class="points '+(r.delta<0?'loss':'')+'">'+points+'</div>':''))+(copy?'<p>'+esc(copy)+(textKr?ko(textKr):'')+'</p>':'')+'<p class="remaining-digs">'+m.turn.remaining+' / 3 digs left</p>'+choose+'</div>';
 overlay('<section role="dialog" aria-label="Discovery" class="modal result-modal '+r.kind+(r.randomWheel?' wheel-result':'')+(r.wipe?' skeleton-result':'')+'" style="--duration:'+ms+'ms">'+visual+'<div class="result-copy"><span class="discovery">Team '+(t.id+1)+' · '+header+'</span>'+(!r.animationDone?'<div id="animation-message" class="animation-message">'+intro+'</div>':'')+detail+'</div>'+(automatic?'<i class="passline"></i>':'')+'</section>');
 popupUntil=automatic?performance.now()+ms:0;
 animationUntil=r.animationDone?0:performance.now()+(r.randomWheel?3000:2100);
 sfx(r.wipe?'monster':r.kind==='timeout'?'time':r.kind);
}
function completeAnimation(){
 if(phase!=='result'||!result||result.animationDone)return;
 result.animationDone=true;animationUntil=0;
 $('#result-details').hidden=false;$('#animation-message').hidden=true;
 if(result.randomWheel){$('#vampire-wheel').classList.remove('spinning');$('#vampire-wheel').classList.add('held');}
 for(const t of m.teams){const el=$('#score-team-'+t.id);if(el)el.textContent=t.score;}
 sfx(result.wipe?'wipe':'reveal');
}
function doDig(id){
 if(inspecting||phase!=='dig'||!deadline||performance.now()>=deadline)return;
 const r=C.dig(m,id);if(!r)return;
 resultView(r,r.kind==='jewel'?2300:r.kind==='loot'?1700:0);
}
function finishResult(){if(phase!=='result'||m.turn.awaiting||!result?.animationDone)return;result=null;if(m.turn.remaining<=0){nextTurn();}else beginDig();}
function tick(){
 if(document.hidden||inspecting)return;
 if(phase==='dig'&&deadline){const n=Math.max(0,Math.ceil((deadline-performance.now())/1000));if(n!==lastSec){lastSec=n;const el=$('#seconds');if(el)el.textContent=String(n);$('#timer')?.classList.toggle('urgent',n<=3);}
 if(n<=0){C.timeout(m);resultView({kind:'timeout',id:'shovel',name:'One dig lost',description:'Choose a plot within ten seconds.',delta:0},1500);}}
 else if(phase==='result'&&animationUntil&&performance.now()>=animationUntil)completeAnimation();
 else if(phase==='result'&&popupUntil&&performance.now()>=popupUntil){popupUntil=0;finishResult();}
}
setInterval(tick,90);
function end(){
 setPhase('end');renderPlay();const win=C.winners(m),ranked=m.teams.slice().sort((a,b)=>b.score-a.score||a.id-b.id);
 overlay('<section class="modal winner-modal" role="dialog"><h2 class="pixel">'+(win.length>1?'It’s a tie!':'Winner!')+'</h2><div class="champion">'+win.map(t=>'Team '+(t.id+1)).join(' & ')+' · '+win[0].score+' points</div>'+ranked.map((t,i)=>'<div class="rank-row" style="'+color(t.id)+'"><span>'+ (i+1)+'. Team '+(t.id+1)+'</span><strong>'+t.score+' pts</strong></div>').join('')+btn('setup','Play again','gold')+'</section>');sfx('win');
}
ui.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;unlock();const a=b.dataset.act,n=Number(b.dataset.n),id=Number(b.dataset.team);
 switch(a){
 case 'menu':menu();break;
 case 'tutorial':slide=0;tutorialView();break;
 case 'tutorial-back':if(slide===0)menu();else{slide--;tutorialView();}break;
 case 'tutorial-next':if(++slide>=tutorial.length)setup();else tutorialView();break;
 case 'setup':setup();break;
 case 'teams':teamCount=n;setup();break;
 case 'rounds':rounds=n;setup();break;
 case 'start':start();break;
 case 'inspect-team':inspectTeam(id);break;
 case 'close-inventory':closeInventory();break;
 case 'question':if(phase==='ready'&&!inspecting)question();break;
 case 'reveal':if(phase==='question'){setPhase('mark');showQuestion();sfx('reveal');}break;
 case 'mark':if(phase==='mark'){if(selected.has(id))selected.delete(id);else selected.add(id);showQuestion();}break;
 case 'all-correct':if(phase==='mark'){selected=new Set(m.teams.map(t=>t.id));accept();}break;
 case 'all-wrong':if(phase==='mark'){selected.clear();accept();}break;
 case 'accept':if(phase==='mark'&&selected.size)accept();break;
 case 'offer-move':confirmMove();break;
 case 'cancel-move':if(phase==='confirm-move')showReadyTurn(false);break;
 case 'commit-move':if(phase==='confirm-move'&&C.moveToCommunal(m)){showReadyTurn(true);sfx('reveal');}break;
 case 'dig-ready':if(phase==='turn-ready')beginDig();break;
 case 'dig':doDig(Number(b.dataset.plot));break;
 case 'continue':finishResult();break;
 case 'garlic-target':if(phase==='result'&&m.turn.awaiting){const a=C.transfer(m,id);if(a)resultView({...result,...a,chooseTeam:false,garlicChoice:true,description:'Stinky Garlic reduces the loss. Team '+(id+1)+' receives '+a.amount+' points.'},2200);}break;
 }
});
restart.addEventListener('click',()=>{if(!m||confirm('Restart Garden Dig? All scores and discoveries will be reset.'))setup();});
menu();
})();
