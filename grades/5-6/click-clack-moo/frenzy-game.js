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
function teamName(t){return match&&match.num===1?'Player':'Team '+(t.id+1);}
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
let options={teams:2,duration:60,rounds:3,difficulty:'medium'},match=null,mode='setup',phase='setup',practiceTask=null,practiceIndex=0,board=null,task=null;
let leftMs=0,deadline=0,timer=null,transitionTimer=null,feedbackTimer=null,generation=0;
const pointers=new Map(),locks=new Set();let selected=null;
function setStage(i){document.body.dataset.stage=stages[i].id;}
function announceText(s){announce.textContent=s;}
function selectGroups(){
 const groups=[['teams','Players / teams',[[1,'Solo'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']]],['duration','Time per turn',[[30,'30 sec'],[60,'60 sec'],[90,'90 sec'],[120,'120 sec']]],['rounds','Rounds',[[1,'1','Quick'],[3,'3','Normal'],[5,'5','Long']]],['difficulty','Difficulty',[['easy','Easy'],['medium','Medium'],['hard','Hard']]]];
 return groups.map(([key,label,opts])=>'<section class="setting"><span class="setting-label" id="label-'+key+'">'+label+'</span><div role="group" aria-labelledby="label-'+key+'" class="setting-options" style="--n:'+opts.length+'">'+opts.map(([v,text,sub])=>'<button type="button" class="setting-option" data-setting="'+key+'" data-value="'+v+'" aria-pressed="'+(options[key]===v)+'">'+text+(sub?'<small>'+sub+'</small>':'')+'</button>').join('')+'</div></section>').join('');
}
function setup(){
 haltClock();clearTransition();cancelDrags();hideModal();if(musicStarted)music(0);mode='setup';phase='setup';match=null;task=null;board=null;setStage(0);
 $('#restart').hidden=true;
 app.innerHTML='<div class="frz-setup-wrap"><section class="frz-setup-art"><div class="frz-setup-title"><h1>Farmyard<br>Frenzy</h1><p>Read the instructions. Work together. Build a fair world for the animals!</p></div><div class="frz-setup-cast">'+animal.map(a=>img('farm-'+a,a)).join('')+'</div><div class="frz-setup-eras">'+stages.map((s,i)=>'<div class="frz-setup-era"><img src="'+scene(i)+'" alt=""><strong>'+s.short+'</strong></div>').join('')+'</div></section><section class="frz-setup-panel"><h2>Get ready to work!</h2>'+selectGroups()+'<div class="frz-setup-actions"><button class="primary" id="start">Start game →</button></div></section></div>';
 app.querySelectorAll('[data-setting]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.setting;options[k]=k==='difficulty'?b.dataset.value:+b.dataset.value;app.querySelectorAll('[data-setting="'+k+'"]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));}));
 $('#start').addEventListener('click',startMatch);
}
function modal(html,handlers={},cls=''){
 overlay.hidden=false;overlay.innerHTML='<section class="modal '+cls+'" role="dialog" aria-modal="true" aria-label="Farmyard Frenzy">'+html+'</section>';overlay.querySelectorAll('[data-modal]').forEach(b=>b.addEventListener('click',handlers[b.dataset.modal]||(()=>{})));
 const first=overlay.querySelector('button');if(first)first.focus({preventScroll:true});
}
function hideModal(){overlay.hidden=true;overlay.innerHTML='';}
function clearTransition(){if(transitionTimer!==null){clearTimeout(transitionTimer);transitionTimer=null;}}
const practiceKinds=['move','deliver','queue','switch'];
function renderPractice(){
 clearTransition();cancelDrags();hideModal();mode='tutorial';phase='playing';setStage(0);
 practiceTask=C.buildTask(0,practiceIndex===1?'medium':'easy',practiceIndex,1501,0,practiceKinds[practiceIndex]);
 app.innerHTML='<div class="play-layout"><div class="practice-title"><b>Practice '+(practiceIndex+1)+' / '+practiceKinds.length+'</b><span>'+['Drag an animal','Work with a partner','Line up the animals','Tap a switch'][practiceIndex]+'</span><button class="secondary" id="exit-practice">Exit practice</button></div>'+'<div class="board-wrap"><div class="board" id="board" role="group" aria-label="Practice play area"></div></div><div class="action-bar"><span class="action-help">'+['Drag or tap to place.','Two people can drag at once.','Use the numbered spots.','Tap to change the switch.'][practiceIndex]+'</span><div class="action-buttons"><button class="secondary" id="practice-skip">Skip practice →</button></div></div></div>';
 $('#exit-practice').addEventListener('click',setup);$('#practice-skip').addEventListener('click',nextPractice);
 board=$('#board');bindBoard();renderTask(practiceTask);
}
function nextPractice(){
 cancelDrags();clearTransition();practiceIndex++;
 if(practiceIndex<practiceKinds.length){renderPractice();return;}
 phase='tutorial-done';
 modal('<div class="frz-setup-cast" style="height:150px">'+animal.map(a=>img('farm-'+a,a)).join('')+'</div><h2>You’re ready!</h2><p>Read carefully, share the screen and race the clock. Earn one point per completed task.</p><div class="modal-actions"><button class="secondary" data-modal="back">Game settings</button><button class="primary" data-modal="start">Start game →</button></div>',{back:setup,start:startMatch});
}
function startMatch(){
 cancelDrags();hideModal();clearTransition();mode='match';phase='ready';match=C.game(options);$('#restart').hidden=false;renderMatch();readyTurn();
}
function teamMarkup(t){return '<div class="team-score '+(t.id===match.active?'active':'')+'" style="--team:'+colors[t.id]+';--team-ink:'+inks[t.id]+'" '+(t.id===match.active?'aria-current="true"':'')+'><div class="team-meta"><strong>'+teamName(t)+'</strong><span>'+stages[t.stage].short+'</span></div><b>'+t.score+'<small>pts</small></b></div>';}
function drawScore(){
 if(mode!=='match'||!match)return;
 $('#match-round').innerHTML='Round '+match.round+' / '+match.rounds+'<small>'+esc(teamName(C.active(match)))+' · '+match.difficulty[0].toUpperCase()+match.difficulty.slice(1)+'</small>';
 $('#team-list').innerHTML=match.teams.map(teamMarkup).join('');
 const t=C.active(match);
 $('#era-trail').innerHTML=stages.map((stage,i)=>{const done=i<t.stage,current=i===t.stage;const n=done?5:current?Math.max(0,Math.min(5,t.score-i*5)):0;return '<div class="era '+(done?'done':current?'current':'future')+'" '+(current?'aria-current="step"':'')+'><img src="'+scene(i)+'" alt=""><div class="era-caption"><b>'+stage.short+(done?' ✓':'')+'</b><span class="era-progress" aria-label="'+n+' of 5 tasks">'+Array.from({length:5},(_,j)=>'<i class="'+(j<n?'filled':'')+'"></i>').join('')+'</span></div></div>';}).join('');
}
function taskMarkup(){return '<section class="typewriter-dock" aria-label="Typewriter instructions"><div class="writer-paper"><div class="instructions" id="instructions"></div><div class="task-meta"><span id="task-caption">Task</span><span class="task-checks" id="task-checks"></span></div></div>'+img('typewriter','','writer-machine')+'</section>';}
function renderMatch(){
 cancelDrags();app.innerHTML='<div class="play-layout"><div class="match-top"><div class="match-round" id="match-round"></div><div class="team-list" style="--teams:'+match.num+'" id="team-list"></div></div><div class="progress-row"><div class="era-trail" id="era-trail" aria-label="Progress through the four locations"></div><div class="timer-group" id="timer-group"><span class="timer-text" id="timer-text">0:00</span><span class="timer-meter"><i id="timer-meter"></i></span></div></div>'+'<div class="board-wrap"><div class="board" id="board" role="group" aria-label="Play area"></div></div><div class="action-bar"><p class="action-help" id="action-help">Drag objects to the right place or tap to select and place.</p><div class="action-buttons"><button type="button" class="secondary" id="pause">Pause</button><button type="button" class="secondary" id="skip">Skip (−5s) →</button></div></div></div>';
 board=$('#board');bindBoard();$('#pause').addEventListener('click',pauseGame);$('#skip').addEventListener('click',skipTask);drawScore();renderTask(C.active(match).task);
}
function drawTaskProgress(){
 const all=C.totalActions(task),done=C.completedActions(task);
 $('#task-caption').textContent=task.sequence?'In order':all>1?'Work together':'Task';
 $('#task-checks').innerHTML=Array.from({length:all},(_,i)=>'<i class="'+(i<done?'done':'')+'"></i>').join('');
 $('#task-checks').setAttribute('aria-label',done+' of '+all+' actions completed');
}
function styleRect(x,y,w,h){return 'left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';}
function zoneProps(t){return C.flankLayout(task.targets.length,'zone')[task.targets.indexOf(t)];}
function zoneIcon(target){
 if(task.kind==='queue')return '<span class="queue-number">'+(task.targets.indexOf(target)+1)+'</span>';
 if(target.actor)return img(sprite(target.actor,task.stage),'','zone-icon');
 const key=placeKeys[target.label];
 if(key)return img(key,'','zone-icon');
 throw new Error('Missing destination artwork: '+target.label);
}
function zoneHTML(t){
 return '<button type="button" class="zone '+(t.actor?'actor':task.kind==='queue'?'queue-zone':'')+'" data-zone="'+t.id+'" aria-label="Place in '+esc(t.label)+'" style="'+styleRect(...zoneProps(t))+'">'+zoneIcon(t)+'<strong class="zone-label">'+esc(t.label)+'</strong><span class="zone-received"></span></button>';
}
function renderTask(t){
 cancelDrags();generation++;clearTimeout(feedbackTimer);task=t;setStage(task.stage);
 if(!board)return;
 board.style.setProperty('--scene','url("'+scene(task.stage)+'")');
 board.setAttribute('aria-label',stages[task.stage].title+' play area');
 let html='';
 if(t.kind==='switch'){
  html=t.switches.map((s,i)=>'<button class="switch-object" type="button" data-switch="'+s.id+'" style="'+styleRect(...C.flankLayout(t.switches.length,'switch')[i])+'"><span class="switch-art"><span class="'+(s.icon==='gate'?'door':'lever')+'"></span></span><strong>'+esc(s.name)+'</strong><span class="state"></span></button>').join('');
 }else{
  html='';
  html+=t.targets.map(zoneHTML).join('');
  const n=t.pieces.length,positions=C.flankLayout(n,'piece');
  html+=t.pieces.map((p,i)=>{const a=animal.includes(p.key),showLabel=mode==='tutorial'||mode==='match'&&match.difficulty==='easy';
   return '<button type="button" class="piece '+(a?'animal':'item')+'" data-piece="'+p.id+'" aria-label="Move '+esc(names[p.key])+'" style="'+styleRect(...positions[i])+'">'+img(sprite(p.key,t.stage),names[p.key])+(showLabel?'<span class="piece-label">'+esc(names[p.key])+'</span>':'')+'</button>';
  }).join('');
 }
 html+=taskMarkup()+'<div class="board-status" id="board-status" hidden></div>';
 board.innerHTML=html;
 const ins=$('#instructions');ins.className='instructions typing '+(t.instructions.length>1?'multi':'');
 ins.innerHTML=t.instructions.map((s,i)=>'<p>'+esc(s)+'<span lang="ko">'+esc(t.instructionsKo?.[i]||'')+'</span></p>').join('');
 announceText(t.instructions.join(' '));refreshPositions();fitWriter();

 if(mode==='match'){const help=$('#action-help');if(help)help.textContent=t.kind==='switch'?'Tap the objects to follow the instructions.':t.sequence?'Follow the steps in order.':t.kind==='queue'?'Use the numbered spots.':'Drag, or tap to select and place.';}
}
function fitWriter(){
 const ins=$('#instructions');
 if(!ins||!ins.clientHeight||!window.getComputedStyle)return;
 ins.style.removeProperty('--instruction-size');
 const first=ins.querySelector('p');if(!first)return;
 let size=parseFloat(window.getComputedStyle(first).fontSize);
 if(!Number.isFinite(size))return;
 while(size>9&&(ins.scrollHeight>ins.clientHeight+1||ins.scrollWidth>ins.clientWidth+1)){
  size-=.5;ins.style.setProperty('--instruction-size',size+'px');
 }
}
if(window.addEventListener)window.addEventListener('resize',fitWriter);document.addEventListener('camp-assist-change',()=>requestAnimationFrame(fitWriter));
if(document.fonts?.ready)document.fonts.ready.then(fitWriter);
function refreshPositions(){
 if(!board||!task)return;
 const placed=new Set(task.placed.map(p=>p.id));board.querySelectorAll('[data-piece]').forEach(el=>{el.hidden=placed.has(el.dataset.piece);});
 board.querySelectorAll('[data-zone]').forEach(zone=>{
  const id=zone.dataset.zone,list=task.placed.filter(p=>p.target===id);zone.querySelector('.zone-received').innerHTML=list.map(p=>img(sprite(p.key,task.stage),names[p.key])).join('');
  const required=task.needs.filter(n=>n.to===id);zone.classList.toggle('full',required.length>0&&required.every(n=>C.remaining(task,n)===0));
 });
 board.querySelectorAll('[data-switch]').forEach(b=>{const s=task.switches.find(x=>x.id===b.dataset.switch);b.classList.toggle('is-on',s.value);b.classList.toggle('done',s.required&&s.value!==s.initial);b.querySelector('.state').textContent=s.value?s.on:s.off;b.setAttribute('aria-label',s.name+': '+(s.value?s.on:s.off));b.setAttribute('aria-pressed',String(s.value));});
 drawTaskProgress();
}
function feedback(message,kind='good',ms=650){
 const el=$('#board-status');if(!el)return;clearTimeout(feedbackTimer);el.className='board-status '+kind;el.textContent=message;el.hidden=false;
 const token=generation;feedbackTimer=setTimeout(()=>{if(generation===token&&el.isConnected)el.hidden=true;},ms);
}
function playable(){if(mode==='match'&&phase==='playing'&&timer!==null&&performance.now()>=deadline){finishTurn();return false;}return phase==='playing'&&task&&!task.solved;}
function clearSelected(){if(selected&&board){const el=board.querySelector('[data-piece="'+selected+'"]');if(el)el.classList.remove('selected');}selected=null;}
function selectPiece(id){
 if(!playable()||locks.has(id)||task.placed.some(p=>p.id===id))return;
 if(selected===id){clearSelected();return;}clearSelected();selected=id;const el=board.querySelector('[data-piece="'+id+'"]');if(el)el.classList.add('selected');
}
function restoreDrag(d){
 if(!d||!d.el.isConnected)return;d.el.style.left=d.left;d.el.style.top=d.top;d.el.classList.remove('dragging');
}
function highlightZones(){
 if(!board)return;const activeZones=new Set(Array.from(pointers.values()).map(d=>d.zone).filter(Boolean));board.querySelectorAll('[data-zone]').forEach(z=>z.classList.toggle('hovered',activeZones.has(z.dataset.zone)));
}
function cancelDrags(){
 if(board){for(const [id,d] of pointers){restoreDrag(d);try{if(board.hasPointerCapture(id))board.releasePointerCapture(id);}catch{}}
 pointers.clear();locks.clear();highlightZones();clearSelected();}
 else{pointers.clear();locks.clear();selected=null;}
}
function findZone(x,y){
 if(!board)return null;
 for(const z of board.querySelectorAll('[data-zone]')){const r=z.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return z.dataset.zone;}
 return null;
}
function pointerDown(e){
 if(!playable()||e.button!==0)return;
 const el=e.target.closest('[data-piece]');if(!el||el.hidden)return;
 const id=el.dataset.piece;
 if(locks.has(id)||pointers.has(e.pointerId))return;
 e.preventDefault();clearSelected();locks.add(id);
 const r=el.getBoundingClientRect();
 const d={id,el,left:el.style.left,top:el.style.top,startX:e.clientX,startY:e.clientY,offsetX:e.clientX-(r.left+r.width/2),offsetY:e.clientY-(r.top+r.height/2),moved:false,zone:null,generation};
 pointers.set(e.pointerId,d);el.classList.add('dragging');
 try{board.setPointerCapture(e.pointerId);}catch{}
}
function pointerMove(e){
 const d=pointers.get(e.pointerId);if(!d)return;e.preventDefault();
 if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>5)d.moved=true;
 if(!d.moved)return;
 const r=board.getBoundingClientRect();
 d.el.style.left=((e.clientX-d.offsetX-r.left)/r.width*100)+'%';
 d.el.style.top=((e.clientY-d.offsetY-r.top)/r.height*100)+'%';
 d.zone=findZone(e.clientX,e.clientY);highlightZones();
}
function endPointer(e,cancelled=false){
 const d=pointers.get(e.pointerId);if(!d)return;
 e.preventDefault();pointers.delete(e.pointerId);locks.delete(d.id);
 restoreDrag(d);highlightZones();try{if(board.hasPointerCapture(e.pointerId))board.releasePointerCapture(e.pointerId);}catch{}
 if(cancelled||d.generation!==generation||!playable())return;
 const target=findZone(e.clientX,e.clientY);
 if(d.moved&&target){perform(C.drop(task,d.id,target));return;}
 if(!d.moved&&!pointers.size)selectPiece(d.id);
}
function bindBoard(){
 board.addEventListener('pointerdown',pointerDown);
 board.addEventListener('pointermove',pointerMove);
 board.addEventListener('pointerup',e=>endPointer(e));
 board.addEventListener('pointercancel',e=>endPointer(e,true));
 board.addEventListener('lostpointercapture',e=>endPointer(e,true));
 board.addEventListener('click',e=>{
  if(!playable())return;
  const p=e.target.closest('[data-piece]');if(p){if(e.detail===0)selectPiece(p.dataset.piece);return;}
  const zone=e.target.closest('[data-zone]');
  if(zone&&selected&&!locks.has(selected)){const id=selected;clearSelected();perform(C.drop(task,id,zone.dataset.zone));return;}
  const s=e.target.closest('[data-switch]');if(s)perform(C.toggle(task,s.dataset.switch));
 });
}
function perform(result){
 if(phase!=='playing')return;
 if(result.status==='wrong'){
  sfx('bad');feedback(mode==='match'?'Try again −2 seconds':'Try again!','bad',900);
  if(mode==='match')penalty(2);
 }else if(result.status==='ok'){
  refreshPositions();
  if(result.complete){taskCompleted();}else{sfx('ok');feedback('Good!', 'good',450);}
 }
}
function taskCompleted(){
 if(phase!=='playing')return;
 cancelDrags();phase='transition';if(mode==='match')haltClock();sfx('task');feedback(mode==='match'?'Task complete! +1 point':'Task complete!','good',800);
 const token=generation;
 transitionTimer=setTimeout(()=>{
  transitionTimer=null;if(token!==generation||phase!=='transition')return;
  if(mode==='tutorial'){nextPractice();return;}
  const result=C.complete(match);drawScore();
  if(result.advanced){stageTransition(result.stage);return;}
  if(leftMs<=0){finishTurn();return;}
  renderTask(C.active(match).task);phase='playing';runClock();
 },420);
}
function stageTransition(stage){
 phase='stage-transition';setStage(stage);music(stage);sfx('advance');
 renderTask(C.active(match).task);
 modal('<img class="modal-art" src="'+scene(stage)+'" alt=""><h2>'+esc(stages[stage].title)+' unlocked!</h2><p>'+esc(stages[stage-1].advance)+' <strong>'+C.active(match).score+' tasks completed.</strong></p><div class="transition-meter"><i></i></div>',{},'stage-modal');
 transitionTimer=setTimeout(()=>{transitionTimer=null;if(phase!=='stage-transition')return;hideModal();if(leftMs<=0){finishTurn();return;}phase='playing';runClock();},1650);
}
function drawClock(){
 const tt=$('#timer-text'),tm=$('#timer-meter'),tg=$('#timer-group');if(!tt||!match)return;
 const secs=Math.max(0,Math.ceil(leftMs/1000));tt.textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
 tm.style.width=Math.max(0,Math.min(100,leftMs/(match.duration*1000)*100))+'%';tg.classList.toggle('urgent',secs<=10);
}
function haltClock(){
 if(timer!==null){leftMs=Math.max(0,deadline-performance.now());clearInterval(timer);timer=null;}drawClock();
}
function runClock(){
 if(phase!=='playing'||mode!=='match')return;
 if(leftMs<=0){finishTurn();return;}
 if(timer!==null)clearInterval(timer);
 deadline=performance.now()+leftMs;drawClock();
 timer=setInterval(()=>{leftMs=Math.max(0,deadline-performance.now());drawClock();if(leftMs<=0)finishTurn();},90);
}
function penalty(seconds){
 if(mode!=='match'||phase!=='playing')return;
 if(timer!==null){deadline-=seconds*1000;leftMs=Math.max(0,deadline-performance.now());}else leftMs=Math.max(0,leftMs-seconds*1000);
 drawClock();if(leftMs<=0)finishTurn();
}
function readyTurn(){
 haltClock();cancelDrags();phase='ready';leftMs=match.duration*1000;drawScore();drawClock();const t=C.active(match);renderTask(t.task);
 music(t.stage);
 modal('<img class="modal-art" src="'+scene(t.stage)+'" alt=""><h2 style="color:'+inks[t.id]+'">'+esc(teamName(t))+' — ready?</h2><p>'+esc(stages[t.stage].title)+' · '+match.duration+' seconds · Round '+match.round+' of '+match.rounds+'</p><div class="modal-actions"><button class="primary" data-modal="go">Start turn →</button></div>',{go:()=>{hideModal();phase='playing';music(t.stage);runClock();}});
}
function finishTurn(){
 if(mode!=='match'||['turn-end','results','ready'].includes(phase))return;
 haltClock();clearTransition();cancelDrags();phase='turn-end';
 const t=C.active(match),last=match.round===match.rounds&&match.active===match.num-1;
 const nextTeam=match.teams[(match.active+1)%match.num];
 modal('<h2>Time’s up!</h2><p><strong style="color:'+inks[t.id]+'">'+esc(teamName(t))+'</strong> has '+t.score+' points · '+esc(stages[t.stage].title)+'</p><div class="modal-actions"><button class="primary" data-modal="next">'+(last?'See results →':esc(teamName(nextTeam))+' next →')+'</button></div>',{next:()=>{hideModal();if(C.next(match)){readyTurn();}else results();}});
}
function skipTask(){
 if(!playable()||mode!=='match')return;cancelDrags();C.skip(match);penalty(5);if(phase!=='playing')return;renderTask(C.active(match).task);feedback('Skipped −5 seconds','bad',800);
}
function pauseGame(){
 if(mode!=='match'||phase!=='playing')return;
 haltClock();cancelDrags();phase='paused';song.pause();
 modal('<h2>Paused</h2><p>Take a moment. The timer is stopped.</p><div class="modal-actions"><button class="secondary" data-modal="end">End this turn</button><button class="primary" data-modal="resume">Resume →</button></div>',{resume:()=>{hideModal();phase='playing';syncSound();runClock();},end:()=>{hideModal();finishTurn();}});
}
function results(){
 haltClock();clearTransition();cancelDrags();mode='results';phase='results';const ranked=C.ranking(match),top=ranked[0].score,winners=ranked.filter(t=>t.score===top),title=match.num===1?'Great work!':winners.length===1?teamName(winners[0])+' wins!':'It’s a tie!';
 modal('<div class="result-medal">'+img('medal','Medal')+'</div><h2>'+esc(title)+'</h2><p>'+(winners.length>1?esc(winners.map(teamName).join(' & '))+' finished with '+top+' points.':'Every completed task helped the animals move forward.')+'</p><div class="summary">'+ranked.map(t=>'<div class="result-row '+(t.score===top?'winner':'')+'" style="--team:'+colors[t.id]+';--team-ink:'+inks[t.id]+'"><div><strong>'+esc(teamName(t))+'</strong><span>'+esc(stages[t.stage].title)+' · '+t.score+' tasks</span></div><b>'+t.score+' pts</b></div>').join('')+'</div><div class="modal-actions"><a class="secondary" href="index.html">Book hub</a><button class="primary" data-modal="again">Play again</button></div>',{again:setup});
}
$('#restart').addEventListener('click',()=>{
 if(mode!=='match'||phase!=='playing')return;haltClock();cancelDrags();phase='paused';
 modal('<h2>Restart the game?</h2><p>All teams will return to the farm and lose their current scores.</p><div class="modal-actions"><button class="secondary" data-modal="cancel">Cancel</button><button class="danger" data-modal="restart">Restart</button></div>',{cancel:()=>{hideModal();phase='playing';runClock();},restart:setup});
});
document.addEventListener('pointerdown',()=>{if(!musicStarted)music(0)},{once:true});window.addEventListener?.('pagehide',()=>song.pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='match'&&phase==='playing')pauseGame();song.pause();}else if(musicStarted&&phase!=='paused')syncSound();});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='match'&&phase==='playing')pauseGame();});
// Warm the art cache so mid-round scene changes do not wait on network.
function preloadArt(){const keys=stages.flatMap(s=>[s.id+'-scene',...animal.map(a=>s.id+'-'+a),...s.items]);Object.values(placeKeys).forEach(k=>keys.push(k));keys.push('typewriter');[...new Set(keys)].forEach(k=>{const i=new Image();i.src=ASSET+k+'.webp'+VERSION;});}
if(new URLSearchParams(window.location?.search||'').has('practice')){practiceIndex=0;renderPractice();}else setup();if('requestIdleCallback'in window)requestIdleCallback(preloadArt,{timeout:1200});else setTimeout(preloadArt,400);
})();
