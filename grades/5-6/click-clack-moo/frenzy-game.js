(function(){
'use strict';
const C=window.FarmFrenzy,$=s=>document.querySelector(s);
const app=$('#app'),overlay=$('#overlay'),announce=$('#announcer');
const ASSET='../../../assets/farmyard/',VERSION='?v=20261227-3';
const stages=C.STAGES,animal=C.ANIMALS;
const colors=['#b75f55','#4f85a9','#5b985c','#b98b39','#9270ad','#c07847'];
const inks=['#913b35','#32658c','#367343','#8d5e20','#6b4793','#9c542d'];
const names=C.names;
const placeKeys={Barn:'farm-barn',Pond:'farm-pond',Pen:'farm-pen',Shed:'farm-shed','Reading corner':'school-reading','Art corner':'school-art','Play area':'school-play',Classroom:'school-classroom','Meeting room':'office-meeting','Front desk':'office-reception','Break room':'office-break','Boss’s desk':'office-desk','Town hall':'government-hall','Vote booth':'government-voting','Meeting area':'government-rally','Stage':'government-podium','Food basket':'food-basket','Tool shed':'farm-shed','Shelf':'school-reading','Pencil case':'pencil-case','Teacher’s desk':'teacher-desk','Mail box':'mail-tray','Cupboard':'supply-cabinet','Front desk':'office-reception','Vote table':'voting-table','Cart':'supply-cart','Big table':'community-table'};
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const img=(key,alt='',cls='')=>'<img '+(cls?'class="'+cls+'" ':'')+'src="'+ASSET+key+'.webp'+VERSION+'" alt="'+esc(alt)+'" draggable="false">';
const scene=i=>ASSET+stages[i].id+'-scene.webp'+VERSION;
function sprite(key,stage){return animal.includes(key)?stages[stage].id+'-'+key:key;}
function teamName(t){return 'Team '+(t.id+1);}
const read=(key,defaultValue)=>{try{return localStorage.getItem('frenzy-'+key)??defaultValue;}catch{return defaultValue;}};
const write=(key,value)=>{try{localStorage.setItem('frenzy-'+key,String(value));}catch{}};
const song=new Audio();song.loop=true;song.preload='none';
let musicStage=-1,musicStarted=false,muted=read('muted','false')==='true',musicVolume=Number(read('music',38)),effectVolume=Number(read('effects',65)),audioContext=null;
musicVolume=Number.isFinite(musicVolume)?Math.max(0,Math.min(100,musicVolume)):38;
effectVolume=Number.isFinite(effectVolume)?Math.max(0,Math.min(100,effectVolume)):65;
$('#music-volume').value=musicVolume;$('#effect-volume').value=effectVolume;
function syncSound(){
 song.volume=muted?0:musicVolume/100;
 $('#mute').textContent=muted?'Sound off':'Sound on';
 $('#mute').setAttribute('aria-pressed',String(muted));
 if(musicStarted&&!document.hidden&&!muted&&musicVolume>0&&musicStage>=0)song.play().catch(()=>{});
 else song.pause();
}
function music(i){
 if(i!==musicStage){musicStage=i;song.src=ASSET+stages[i].id+'-music.mp3'+VERSION;song.load();}
 musicStarted=true;syncSound();
}
function stopMusic(){musicStarted=false;song.pause();}
function sfx(kind){
 if(muted||!effectVolume)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audioContext ||= new AC();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  // Short unpitched feedback transients / gentle two-tone signals, not background music.
  const now=audioContext.currentTime;
  const notes=kind==='bad'?[160]:kind==='advance'?[523,659,784]:kind==='task'?[523,698]:[420];
  notes.forEach((freq,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.type=kind==='bad'?'triangle':'sine';o.frequency.value=freq;
    const t=now+i*.09;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045*effectVolume/100,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);g.connect(audioContext.destination);o.start(t);o.stop(t+.19);});
 }catch{}
}
$('#music-volume').addEventListener('input',e=>{musicVolume=+e.target.value;write('music',musicVolume);syncSound();});
$('#effect-volume').addEventListener('input',e=>{effectVolume=+e.target.value;write('effects',effectVolume);});
$('#mute').addEventListener('click',()=>{muted=!muted;write('muted',muted);syncSound();});
syncSound();
let options={mode:1,duration:30,playerCounts:[4,4,4,4,4,4]},match=null,phase='setup',practice=false,practiceIndex=0,lanes=[],clock=null,countdown=null,lastTick=0,pausedFrom=null;
const practiceKinds=['move','touch','give','switch','position','sequence','mixed'];
const ko=(en,k)=>esc(en)+'<span lang="ko" class="camp-translation">'+esc(k)+'</span>';
function modal(html,handlers={}){
 overlay.hidden=false;overlay.innerHTML='<section class="modal" role="dialog" aria-modal="true">'+html+'</section>';
 overlay.querySelectorAll('[data-modal]').forEach(b=>b.addEventListener('click',handlers[b.dataset.modal]||(()=>{})));
 overlay.querySelector('button')?.focus({preventScroll:true});
}
function hideModal(){overlay.hidden=true;overlay.innerHTML='';}
function stopClock(){if(clock!==null)clearInterval(clock);clock=null;if(countdown!==null)clearTimeout(countdown);countdown=null;}
function clearLanes(){lanes.forEach(l=>cancelDrags(l));lanes=[];}
function rosterHTML(id,count,setup=false){
 return '<div class="roster-control" style="--team:'+colors[id]+'"><strong>Team '+(id+1)+'</strong><div class="roster-buttons"><button type="button" data-roster="'+id+'" data-delta="-1" aria-label="Remove player from Team '+(id+1)+'" '+(count<=1?'disabled':'')+'>−</button>'+(setup?'<input type="number" min="1" max="'+C.MAX_PLAYERS+'" value="'+count+'" data-roster-input="'+id+'" aria-label="Team '+(id+1)+' player count">':'<span class="roster-number">'+count+'</span>')+'<button type="button" data-roster="'+id+'" data-delta="1" aria-label="Add player to Team '+(id+1)+'" '+(count>=C.MAX_PLAYERS?'disabled':'')+'>+</button></div></div>';
}
function settingsHTML(){
 const groups=[['mode','Game mode','게임 방식',[[1,'1v1','2 teams / 2 lanes'],[2,'2v2','4 teams / 2 lanes'],[3,'3v3','6 teams / 3 lanes']]],['duration','Time per turn','한 차례 시간',[[30,'30 sec'],[60,'60 sec']]]];
 const setting=([key,label,k,opts])=>'<section class="setting"><span class="setting-label">'+ko(label,k)+'</span><div class="setting-options" style="--n:'+opts.length+'">'+opts.map(([v,txt,sub])=>'<button type="button" class="setting-option" data-setting="'+key+'" data-value="'+v+'" aria-pressed="'+(options[key]===v)+'">'+txt+(sub?'<small>'+sub+'</small>':'')+'</button>').join('')+'</div></section>';
 return setting(groups[0])+'<section class="setting roster-setting"><span class="setting-label">'+ko('Players per team','팀별 선수 수')+'</span><div id="setup-rosters" class="setup-rosters">'+options.playerCounts.slice(0,C.MODES[options.mode]).map((n,id)=>rosterHTML(id,n,true)).join('')+'</div></section>'+setting(groups[1]);
}
function saveRosterInputs(){
 app.querySelectorAll('[data-roster-input]').forEach(e=>{options.playerCounts[+e.dataset.rosterInput]=C.countOf(e.value);});
}
function bindSetupRosters(){
 const section=$('#setup-rosters');
 section.innerHTML=options.playerCounts.slice(0,C.MODES[options.mode]).map((n,id)=>rosterHTML(id,n,true)).join('');
 section.querySelectorAll('[data-roster]').forEach(b=>b.addEventListener('click',()=>{saveRosterInputs();const id=+b.dataset.roster;options.playerCounts[id]=C.countOf(options.playerCounts[id]+ +b.dataset.delta);bindSetupRosters();}));
 section.querySelectorAll('[data-roster-input]').forEach(e=>e.addEventListener('change',()=>{saveRosterInputs();e.value=options.playerCounts[+e.dataset.rosterInput];const id=e.dataset.rosterInput;section.querySelectorAll('[data-roster="'+id+'"]').forEach(b=>{b.disabled=+b.dataset.delta<0?+e.value<=1:+e.value>=C.MAX_PLAYERS;});}));
}
function setup(){
 stopClock();clearLanes();hideModal();practice=false;match=null;phase='setup';
 $('#restart').hidden=true;$('#pause-game').hidden=true;document.body.dataset.stage='farm';
 if(musicStarted)music(0);
 app.innerHTML='<div class="frz-setup-wrap"><section class="frz-setup-art"><div class="frz-setup-title"><h1>Farmyard<br>Frenzy</h1><p>'+ko('Read the paper. Race the clock!','종이를 읽고 시간 안에 과제를 끝내요!')+'</p></div><div class="frz-setup-cast">'+animal.map(a=>img('farm-'+a,a)).join('')+'</div><div class="frz-setup-eras">'+stages.map((s,i)=>'<div class="frz-setup-era"><img src="'+scene(i)+'" alt=""><strong>'+ko(s.short,s.ko)+'</strong></div>').join('')+'</div></section><section class="frz-setup-panel"><h2>'+ko('Get ready to work!','게임 준비!')+'</h2>'+settingsHTML()+'<p class="setup-note">'+ko('One player per team at the board. First team to complete Capital Hill wins!','팀마다 한 명씩 나와요. 의사당을 먼저 완료하는 팀이 이겨요.')+'</p><div class="frz-setup-actions"><button class="primary" id="start">'+ko('Start game →','게임 시작')+'</button><a class="secondary" href="how-to-play.html?v=20261228-7">'+ko('How to play','게임 방법')+'</a></div></section></div>';
 app.querySelectorAll('[data-setting]').forEach(b=>b.addEventListener('click',()=>{saveRosterInputs();options[b.dataset.setting]=+b.dataset.value;if(b.dataset.setting==='mode')bindSetupRosters();app.querySelectorAll('[data-setting="'+b.dataset.setting+'"]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));}));
 bindSetupRosters();
 $('#start').addEventListener('click',()=>{saveRosterInputs();match=C.game(options);practice=false;prepareHeat();});
}
function laneMarkup(t){
 return '<section class="farm-lane" data-lane="'+t.id+'" style="--team:'+colors[t.id]+';--team-ink:'+inks[t.id]+'"><div class="lane-heading"><strong>'+esc(practice?'Practice':teamName(t))+'</strong>'+(!practice?'<span class="lane-player">Player '+t.player+'</span>':'')+'<span class="lane-score">0 pts</span><span class="lane-clock" aria-label="Time remaining">30s</span></div><div class="lane-progress"><div class="lane-stage"></div><div class="lane-meter"><i></i></div></div>'+(!practice?'<div class="lane-up-next"></div>':'')+'<div class="lane-field" role="group" aria-label="'+esc(teamName(t))+' play area"><div class="lane-targets"></div><div class="lane-pieces"></div><div class="lane-feedback" aria-live="polite"></div><div class="lane-lock" hidden></div></div><div class="typewriter-dock"><div class="writer-paper"><div class="paper-heading"><span>TO DO</span><span class="paper-checks"></span></div><div class="instructions"></div></div>'+img('typewriter','','writer-machine')+'</div></section>';
}
function drawMatchBar(){
 if(practice)return;
 $('#match-info').textContent=phase==='ready'?'Get ready · Players per team':'First to '+C.WIN_SCORE+' pts';
 const scores=$('#team-scores');
 scores.innerHTML=match.teams.map(t=>'<span class="mini-score '+(C.active(match).includes(t)?'current':'')+'" style="--team:'+colors[t.id]+'">'+(phase==='ready'?rosterHTML(t.id,t.players.length):'T'+(t.id+1))+' <b>'+t.score+' pts</b></span>').join('');
 if(phase==='ready')scores.querySelectorAll('[data-roster]').forEach(b=>b.addEventListener('click',()=>{
  if(phase!=='ready')return;const t=match.teams[+b.dataset.roster];
  if(C.resizeRoster(match,t,t.players.length+ +b.dataset.delta)){options.playerCounts[t.id]=t.players.length;prepareHeat();}
 }));
}
function drawUpcoming(){
 if(practice||!match||match.ended)return;
 const upcoming=C.upcomingAssignments(match),provisional=match.heat+1>=match.heats.length;
 lanes.forEach((l,i)=>{const a=upcoming[i];if(a)l.next.innerHTML=ko('Next here: Team '+(a.id+1)+' · Player '+a.player+(provisional?' (may change)':''),'다음: '+(a.id+1)+'팀 · '+a.player+'번'+(provisional?' (변경 가능)':''));});
}
function makeLane(t){
 const el=app.querySelector('[data-lane="'+t.id+'"]'),q=s=>el.querySelector(s);
 const l={t,el,field:q('.lane-field'),dock:q('.typewriter-dock'),next:q('.lane-up-next'),targets:q('.lane-targets'),pieces:q('.lane-pieces'),paper:q('.instructions'),checks:q('.paper-checks'),status:q('.lane-feedback'),lock:q('.lane-lock'),clock:q('.lane-clock'),score:q('.lane-score'),stage:q('.lane-stage'),meter:q('.lane-meter i'),pointers:new Map(),locks:new Set(),selected:null,generation:0,feedbackToken:0};
 bindLane(l);renderTask(l);return l;
}
function prepareHeat(){
 stopClock();clearLanes();hideModal();phase='ready';$('#restart').hidden=false;$('#pause-game').hidden=true;$('#pause-game').textContent='Pause';
 const ts=C.active(match);
 app.innerHTML='<div class="multi-play"><div class="match-bar"><strong id="match-info"></strong><div id="team-scores"></div></div><div class="lane-grid" style="--lanes:'+ts.length+'">'+ts.map(laneMarkup).join('')+'</div></div>';
 lanes=ts.map(makeLane);drawMatchBar();drawUpcoming();
 music(Math.max(...ts.map(t=>t.stage)));
 for(const l of lanes)showReady(l);
}
function showReady(l){
 showLock(l,'<strong>'+ko('Team '+(l.t.id+1)+' · Player '+l.t.player,(l.t.id+1)+'팀 · '+l.t.player+'번 선수')+'</strong><span class="ready-note">'+ko('Come to this screen position.','이 자리로 나오세요.')+'</span><button class="primary lane-ready" type="button">'+ko('Ready','준비 완료')+'</button>');
 l.lock.querySelector('button').addEventListener('click',()=>{
  if(phase!=='ready'||!C.ready(match,l.t))return;
  l.lock.querySelector('button').disabled=true;l.lock.querySelector('button').textContent='Ready ✓';
  if(C.allReady(match))beginCountdown();
 });
}
function beginCountdown(){
 phase='countdown';$('#pause-game').hidden=false;drawMatchBar();syncSound();let seconds=3;
 const show=()=>{lanes.forEach(l=>showLock(l,'<div class="countdown-number">'+seconds+'</div><strong>'+ko('Get ready!','준비!')+'</strong>'));};
 show();
 const step=()=>{seconds--;if(seconds>0){show();countdown=setTimeout(step,1000);return;}countdown=null;if(!C.startHeat(match))return;phase='playing';for(const l of lanes){l.lock.hidden=true;renderTask(l);}drawUpcoming();runClock();};
 countdown=setTimeout(step,1000);
}
function showLock(l,html){l.lock.innerHTML=html;l.lock.hidden=false;}
function practicePage(){
 stopClock();clearLanes();hideModal();practice=true;phase='playing';$('#restart').hidden=true;$('#pause-game').hidden=true;
 const kind=practiceKinds[practiceIndex],level=kind==='sequence'||kind==='mixed'?2:1;
 const t={id:0,score:0,level,stage:C.stageOf(level),remaining:0,state:'playing',task:C.buildTask(level,practiceIndex,1501,0,0,kind)};
 app.innerHTML='<div class="multi-play camp-always-ko"><div class="practice-title"><button class="secondary" id="exit-practice">'+ko('Exit practice','연습 종료')+'</button><button class="secondary" id="practice-skip">'+ko('Next practice →','다음 연습')+'</button><strong>Practice '+(practiceIndex+1)+' / '+practiceKinds.length+'</strong></div><div class="lane-grid practice-grid" style="--lanes:1">'+laneMarkup(t)+'</div></div>';
 lanes=[makeLane(t)];$('#exit-practice').addEventListener('click',setup);$('#practice-skip').addEventListener('click',nextPractice);
}
function nextPractice(){
 if(!practice)return;
 if(++practiceIndex<practiceKinds.length){practicePage();return;}
 phase='practice-end';modal('<h2>'+ko('You’re ready!','준비 완료!')+'</h2><p>'+ko('Now race another team.','이제 다른 팀과 대결해요.')+'</p><div class="modal-actions"><button class="primary" data-modal="back">'+ko('Game settings','게임 설정')+'</button></div>',{back:setup});
}
function zoneIcon(t,z){
 if(z.number)return '<span class="queue-number">'+z.number+'</span>';
 if(z.relation){
  const ref=key=>img(sprite(key,t.stage),names[key],'relation-animal'),slot='<span class="relation-slot">↓</span>';
  return '<div class="relation-art">'+(z.side==='left'?slot+ref(z.ref):z.side==='right'?ref(z.ref)+slot:ref(z.ref)+slot+ref(z.ref2))+'</div>';
 }
 if(z.actor)return img(sprite(z.actor,t.stage),'','zone-icon');
 return img(placeKeys[z.label]||'supply-cart','','zone-icon');
}
function zoneHTML(t,z){
 return '<button type="button" class="lane-zone '+(z.actor?'actor ':z.number?'queue-zone ':z.relation?'relation-zone ':'')+'" data-zone="'+z.id+'" aria-label="'+esc(z.label)+'">'+zoneIcon(t,z)+'<strong>'+esc(z.label)+'</strong><span class="zone-received"></span></button>';
}
function switchHTML(s){return '<button type="button" class="lane-switch '+(s.value?'is-on':'')+'" data-switch="'+s.id+'" aria-label="'+esc(s.name)+'"><span class="switch-art"><span class="'+(s.icon==='gate'?'door':'lever')+'"></span></span><strong>'+esc(s.name)+'</strong><span class="state">'+esc(s.value?s.on:s.off)+'</span></button>';}
function pieceHTML(t,p){return '<button type="button" class="lane-piece '+(animal.includes(p.key)?'animal':'item')+'" data-piece="'+p.id+'" aria-label="'+esc(names[p.key])+'">'+img(sprite(p.key,t.stage),names[p.key])+'<span>'+esc(names[p.key])+'</span></button>';}
function renderTask(l){
 cancelDrags(l);l.generation++;const t=l.t.task;
 l.dock.style.setProperty('--scene','url("'+scene(t.stage)+'")');l.field.dataset.stage=stages[t.stage].id;
 l.targets.innerHTML=t.targets.map(z=>zoneHTML(t,z)).join('')+t.switches.map(s=>switchHTML(s)).join('');
 l.targets.style.setProperty('--targets',String(Math.max(1,Math.min(4,t.targets.length+t.switches.length))));
 l.targets.hidden=!t.targets.length&&!t.switches.length;
 l.pieces.innerHTML=t.pieces.map(p=>pieceHTML(t,p)).join('');
 l.pieces.style.setProperty('--pieces',String(Math.max(1,Math.min(4,t.pieces.length))));
 l.pieces.hidden=!t.pieces.length;
 l.field.classList.toggle('one-row',l.pieces.hidden||l.targets.hidden);
 // Keep every line fully visible, including wrapped text.
 l.paper.innerHTML=t.steps.map(s=>'<p data-step="'+s.id+'"><span class="ink-line">'+esc(s.text)+'</span><span class="paper-ko" lang="ko">'+esc(s.hint)+'</span><small class="left-count"></small></p>').join('');
 
 l.paper.style.setProperty('--lines',String(t.steps.length));l.el.dataset.lines=String(t.steps.length);
 refresh(l);drawProgress(l);
 if(!practice&&phase!=='ready')drawMatchBar();
}
function drawProgress(l){
 const t=l.t,done=t.score>=C.WIN_SCORE?5:t.score%5;
 l.score.textContent=t.score+' pts';
 l.stage.innerHTML='<span>Level '+t.level+' / 5</span><b>'+esc(stages[t.stage].short)+'</b>';
 l.meter.style.width=(done/5*100)+'%';l.meter.parentElement.setAttribute('aria-label',t.level>=5?done+' of 5 tasks to complete Capital Hill':done+' of 5 tasks to next level');
 drawClock(l);
}
function drawClock(l){
 l.clock.textContent=practice?'∞':Math.ceil(l.t.remaining/1000)+'s';
 l.clock.classList.toggle('urgent',!practice&&l.t.remaining<=5000);
}
function refresh(l){
 const t=l.t.task,remaining=new Set(C.pending(t).map(s=>s.id));
 l.paper.querySelectorAll('[data-step]').forEach(p=>{
  const s=t.steps.find(s=>s.id===p.dataset.step);
  // Remove a finished instruction, including its Korean vocabulary hint.
  if(!remaining.has(s.id)){p.remove();return;}
  const total=s.actions.reduce((n,a)=>n+a.total,0),left=s.actions.reduce((n,a)=>n+a.left,0);
  p.querySelector('.left-count').textContent=left<total?'('+left+' left)':'';
 });
 l.checks.textContent=C.completedActions(t)+' / '+C.totalActions(t);
 l.pieces.querySelectorAll('[data-piece]').forEach(el=>{el.classList.toggle('used',!!t.pieces.find(p=>p.id===el.dataset.piece)?.used);el.disabled=!!t.pieces.find(p=>p.id===el.dataset.piece)?.used;});
 l.targets.querySelectorAll('[data-zone]').forEach(el=>{
  const placed=t.placed.filter(p=>p.target===el.dataset.zone);
  el.querySelector('.zone-received').innerHTML=placed.map(p=>img(sprite(p.key,t.stage),names[p.key])).join('');
 });
 l.targets.querySelectorAll('[data-switch]').forEach(el=>{const s=t.switches.find(s=>s.id===el.dataset.switch);el.classList.toggle('is-on',s.value);el.classList.toggle('done',s.done);el.disabled=s.done;el.querySelector('.state').textContent=s.value?s.on:s.off;el.setAttribute('aria-pressed',String(s.value));});
 fitPaper(l);
}
function fitPaper(l){
 l.paper.style.removeProperty('--paper-font');
 const p=l.paper.querySelector('p');if(!p)return;
 let size=parseFloat(getComputedStyle(p).fontSize);
 while(size>12&&(l.paper.scrollHeight>l.paper.clientHeight+1||l.paper.scrollWidth>l.paper.clientWidth+1)){
  size=Math.max(12,size-.5);l.paper.style.setProperty('--paper-font',size+'px');
 }
}
function feedback(l,msg,bad=false){
 const token=++l.feedbackToken;l.status.textContent=msg;l.status.classList.toggle('bad',bad);l.status.hidden=false;
 setTimeout(()=>{if(l.feedbackToken===token)l.status.hidden=true;},900);
}
function playable(l){
 if(!practice&&phase==='playing')updateClock();
 return lanes.includes(l)&&phase==='playing'&&l.t.state==='playing'&&!l.t.task.solved;
}
function perform(l,result){
 if(result.status==='ignored')return;
 if(!practice)C.recordAction(l.t,result);
 if(result.status==='wrong'){
  sfx('bad');if(!practice){C.penalty(l.t);drawClock(l);feedback(l,'−2 seconds',true);if(l.t.state==='sleeping')sleepLane(l);if(!handoverIfDone())drawUpcoming();}else feedback(l,'Try again!',true);return;
 }
 sfx('good');refresh(l);
 if(!result.complete){if(!practice)drawUpcoming();return;}
 if(practice){cancelDrags(l);feedback(l,'Great work!');l.t.state='sleeping';showLock(l,'<strong>'+ko('Great work!','잘했어요!')+'</strong><button class="primary" data-practice-next>'+ko('Next →','다음')+'</button>');l.lock.querySelector('button').addEventListener('click',nextPractice);return;}
 const completion=C.complete(match,l.t);if(!completion)return;
 if(completion.won){sfx('advance');drawProgress(l);drawMatchBar();results();return;}
 sfx(completion.advanced?'advance':'task');renderTask(l);drawUpcoming();feedback(l,completion.advanced?'Level '+completion.level+'!':'＋1 point');
}
function action(l,kind,id,target){
 if(!playable(l))return;
 const t=l.t.task;
 perform(l,kind==='switch'?C.toggle(t,id):kind==='tap'?C.tap(t,id):C.drop(t,id,target));
}
function setSelected(l,id){
 l.pieces.querySelectorAll('.selected').forEach(e=>e.classList.remove('selected'));l.selected=id;
 if(id)l.pieces.querySelector('[data-piece="'+id+'"]')?.classList.add('selected');
}
function findZone(l,x,y){
 for(const z of l.targets.querySelectorAll('[data-zone]')){const r=z.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return z.dataset.zone;}return null;
}
function removeDrag(l,id){
 const d=l.pointers.get(id);if(!d)return null;l.pointers.delete(id);l.locks.delete(d.id);d.ghost?.remove();d.el.classList.remove('held');
 try{if(l.field.hasPointerCapture(id))l.field.releasePointerCapture(id);}catch{}
 return d;
}
function cancelDrags(l){for(const id of [...l.pointers.keys()])removeDrag(l,id);setSelected(l,null);l.targets.querySelectorAll('.hovered').forEach(e=>e.classList.remove('hovered'));}
function bindLane(l){
 const f=l.field;
 f.addEventListener('pointerdown',e=>{
  // Never accept mouse secondary buttons; independent touch pointer IDs
  // (including non-primary touches) are deliberately allowed.
  if(e.button!==0||!playable(l))return;
  const el=e.target.closest('[data-piece],[data-zone],[data-switch]');if(!el||el.disabled||!f.contains(el))return;
  e.preventDefault();const id=el.dataset.piece;
  if(id&&l.locks.has(id))return;
  if(id)l.locks.add(id);
  const d={el,id:id||null,zone:el.dataset.zone,switchId:el.dataset.switch,startX:e.clientX,startY:e.clientY,moved:false,generation:l.generation,ghost:null};
  l.pointers.set(e.pointerId,d);try{f.setPointerCapture(e.pointerId);}catch{}
 });
 f.addEventListener('pointermove',e=>{
  const d=l.pointers.get(e.pointerId);if(!d)return;e.preventDefault();
  if(!d.id||l.t.task.kind==='touch')return;
  if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>7)d.moved=true;
  if(!d.moved)return;
  if(!d.ghost){setSelected(l,null);const r=d.el.getBoundingClientRect();d.ghost=d.el.cloneNode(true);d.ghost.className='lane-piece drag-ghost';d.ghost.style.width=r.width+'px';d.ghost.style.height=r.height+'px';d.ghost.removeAttribute('data-piece');d.ghost.setAttribute('aria-hidden','true');f.append(d.ghost);d.el.classList.add('held');}
  const rect=f.getBoundingClientRect();d.ghost.style.left=(e.clientX-rect.left)+'px';d.ghost.style.top=(e.clientY-rect.top)+'px';
 });
 function up(e,cancel=false){
  const d=removeDrag(l,e.pointerId);if(!d)return;e.preventDefault();if(cancel||d.generation!==l.generation||!playable(l))return;
  if(d.id){
   const z=findZone(l,e.clientX,e.clientY);
   if(d.moved){if(z)action(l,'drop',d.id,z);return;}
   if(l.t.task.kind==='touch')action(l,'tap',d.id);
   else setSelected(l,l.selected===d.id?null:d.id);
  }else if(d.switchId)action(l,'switch',d.switchId);
  else if(d.zone&&l.selected){const id=l.selected;setSelected(l,null);action(l,'drop',id,d.zone);}
 }
 f.addEventListener('pointerup',e=>up(e));f.addEventListener('pointercancel',e=>up(e,true));f.addEventListener('lostpointercapture',e=>up(e,true));
 // Keyboard activation only. Touch/mouse is handled once on pointerup.
 f.addEventListener('click',e=>{if(e.detail!==0||!playable(l))return;const el=e.target.closest('[data-piece],[data-zone],[data-switch]');if(!el||el.disabled)return;
  if(el.dataset.switch)action(l,'switch',el.dataset.switch);
  else if(el.dataset.piece){if(l.t.task.kind==='touch')action(l,'tap',el.dataset.piece);else setSelected(l,l.selected===el.dataset.piece?null:el.dataset.piece);}
  else if(el.dataset.zone&&l.selected){const id=l.selected;setSelected(l,null);action(l,'drop',id,el.dataset.zone);}
 });
}
function sleepLane(l){
 cancelDrags(l);drawClock(l);l.field.classList.add('sleeping');
 const stage=stages[l.t.stage].id;
 l.paper.innerHTML='<p>'+ko('Time’s up!','시간 종료!')+'</p>';l.checks.textContent='';fitPaper(l);
 showLock(l,'<div class="sleep-cast">'+animal.slice(0,3).map(a=>img(stage+'-'+a,a)).join('')+'<span>Zzz…</span></div><strong>'+ko('The animals are sleeping','동물들이 잠들었어요')+'</strong><small class="ready-note">'+ko('Wait for the other players.','다른 선수들을 기다려요.')+'</small>');
}
function handoverIfDone(){
 if(!match||!C.allSleeping(match))return false;
 stopClock();if(C.next(match))prepareHeat();return true;
}
function updateClock(){
 if(phase!=='playing'||practice||!match)return;const now=performance.now(),elapsed=Math.max(0,now-lastTick);lastTick=now;
 let changed=false;
 for(const l of lanes){if(C.tick(l.t,elapsed)){sleepLane(l);changed=true;}drawClock(l);}
 if(!handoverIfDone()&&changed)drawUpcoming();
}
function runClock(){if(clock!==null)clearInterval(clock);lastTick=performance.now();clock=setInterval(updateClock,80);}
function pauseGame(){
 if(practice||!match||!['playing','countdown'].includes(phase))return;
 if(phase==='playing')updateClock();if(!['playing','countdown'].includes(phase))return;pausedFrom=phase;stopClock();phase='paused';lanes.forEach(cancelDrags);song.pause();
 modal('<h2>Paused</h2><p>'+ko('All team clocks are stopped.','모든 팀의 시간이 멈췄어요.')+'</p><div class="modal-actions"><button class="primary" data-modal="resume">Resume</button><button class="secondary" data-modal="end">End turn</button></div>',{
  resume:resumeGame,end:()=>{hideModal();if(pausedFrom==='ready'){prepareHeat();return;}if(pausedFrom==='countdown'){C.startHeat(match);for(const l of lanes)renderTask(l);}phase='playing';for(const l of lanes){if(C.lock(l.t))sleepLane(l);}handoverIfDone();syncSound();}
 });
}
function resumeGame(){
 hideModal();if(pausedFrom==='ready'){prepareHeat();return;}if(pausedFrom==='countdown'){beginCountdown();return;}phase='playing';lastTick=performance.now();runClock();syncSound();
}
function results(){
 stopClock();lanes.forEach(cancelDrags);phase='results';$('#pause-game').hidden=true;
 const ranked=C.ranking(match),winner=match.teams[match.winner],top=winner.score;
 modal('<div class="result-medal">'+img('medal','Medal')+'</div><h2>'+esc(teamName(winner)+' wins!')+'</h2><p>'+ko('Capital Hill completed!','의사당 완료!')+' · '+top+' points</p><div class="summary">'+ranked.map(t=>'<div class="result-row '+(t.score===top?'winner':'')+'" style="--team:'+colors[t.id]+';--team-ink:'+inks[t.id]+'"><div><strong>'+teamName(t)+'</strong><span>Level '+t.level+' · '+esc(stages[t.stage].short)+'</span></div><b>'+t.score+' pts</b></div>').join('')+'</div><div class="modal-actions"><button class="primary" data-modal="again">Play again</button><a class="secondary" href="index.html?v=20261228-7">Book hub</a></div>',{again:setup});
}
$('#pause-game').addEventListener('click',pauseGame);
$('#restart').addEventListener('click',()=>{
 if(!match)return;if(phase==='results'){setup();return;}
 if(!['playing','countdown','ready'].includes(phase))return;
 if(phase==='playing')updateClock();if(phase==='results')return;pausedFrom=phase;stopClock();phase='paused';lanes.forEach(cancelDrags);song.pause();
 modal('<h2>Restart the game?</h2><p>'+ko('All team scores will reset.','모든 팀의 점수가 초기화돼요.')+'</p><div class="modal-actions"><button class="secondary" data-modal="cancel">Cancel</button><button class="danger" data-modal="restart">Restart</button></div>',{cancel:resumeGame,restart:setup});
});
document.addEventListener('contextmenu',e=>e.preventDefault(),{capture:true});
document.addEventListener('auxclick',e=>{if(e.button!==0)e.preventDefault();},{capture:true});
document.addEventListener('dragstart',e=>e.preventDefault());
document.addEventListener('selectstart',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('gesturechange',e=>e.preventDefault(),{passive:false});
document.addEventListener('pointerdown',()=>{if(!musicStarted)music(0)},{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!practice&&['playing','countdown'].includes(phase))pauseGame();song.pause();}else if(musicStarted&&phase!=='paused')syncSound();});
window.addEventListener('pagehide',()=>song.pause());
window.addEventListener('resize',()=>lanes.forEach(fitPaper));
document.fonts?.ready.then(()=>lanes.forEach(fitPaper));
document.addEventListener('camp-assist-change',()=>requestAnimationFrame(()=>lanes.forEach(fitPaper)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&phase==='playing')pauseGame();});
function preloadArt(){const keys=stages.flatMap(s=>[s.id+'-scene',...animal.map(a=>s.id+'-'+a),...s.items]);Object.values(placeKeys).forEach(k=>keys.push(k));keys.push('typewriter');[...new Set(keys)].forEach(k=>{const i=new Image();i.src=ASSET+k+'.webp'+VERSION;});}
if(new URLSearchParams(window.location.search).has('practice'))practicePage();else setup();
if('requestIdleCallback' in window)requestIdleCallback(preloadArt,{timeout:1200});else setTimeout(preloadArt,400);
})();
