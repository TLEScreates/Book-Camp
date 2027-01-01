/* Classroom game controller. Native pointer events permit two simultaneous touches. */
(()=>{
'use strict';
const C=OlympicsCore,R=OlympicsArt,app=document.querySelector('#ol-app'),A=R.art;
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bi=(en,ko)=>esc(en)+'<span class="ol-ko" lang="ko">'+esc(ko)+'</span>';
const img=(id,cls='',alt='')=>'<img class="'+cls+'" src="'+A+id+'.webp" alt="'+esc(alt)+'" draggable="false">';
const button=(en,ko,action,primary=false)=>'<button type="button" class="ol-btn '+(primary?'primary':'')+'" data-action="'+action+'">'+bi(en,ko)+'</button>';
const settingsKey='animal-olympics-settings-v1',volKey='animal-olympics-audio-v1';
let prefs={length:12,custom:false,level:'easy',practice:'penguin'},audioPrefs={music:true,fx:true,volume:23};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(settingsKey)||'{}'));Object.assign(audioPrefs,JSON.parse(localStorage.getItem(volKey)||'{}'))}catch{}
if(!C.LEVELS[prefs.level])prefs.level='easy';prefs.length=C.clamp(Number(prefs.length)||12,1,36);if(!C.BY_ID[prefs.practice])prefs.practice='penguin';
let mode='setup',guide=0,rounds=[],medals=[0,0],records=[],round=0,seed=1,practice=false,plan=null,stations=[],canvases=[],sideEls=[],clock=null,renderFrame=0,demoFrame=0,lastFrame=0,countdown=0,paused=false,finishQueued=false,roundTitle='',lastSounds=[],audioContext=null;
const music=new Audio(A+'theme.mp3');music.preload='metadata';music.loop=true;music.volume=audioPrefs.volume/100;
function persist(){try{localStorage.setItem(settingsKey,JSON.stringify(prefs));localStorage.setItem(volKey,JSON.stringify(audioPrefs))}catch{}}
function playMusic(){if(audioPrefs.music&&audioPrefs.volume>0&&!document.hidden)music.play().catch(()=>{})}
function syncAudio(){const b=$('ol-music');b.innerHTML='♫ '+(audioPrefs.music?'Music on':'Music off')+' <span lang="ko">'+(audioPrefs.music?'음악 켜짐':'음악 꺼짐')+'</span>';b.setAttribute('aria-pressed',String(audioPrefs.music));$('ol-fx').textContent=audioPrefs.fx?'Effects on':'Effects off';$('ol-fx').setAttribute('aria-pressed',String(audioPrefs.fx));$('ol-volume').value=audioPrefs.volume;music.volume=audioPrefs.volume/100;if(!audioPrefs.music||!audioPrefs.volume)music.pause()}
$('ol-music').onclick=()=>{audioPrefs.music=!audioPrefs.music;syncAudio();persist();if(audioPrefs.music)playMusic()};
$('ol-fx').onclick=()=>{audioPrefs.fx=!audioPrefs.fx;syncAudio();persist();if(audioPrefs.fx)fx('good')};
$('ol-volume').oninput=e=>{audioPrefs.volume=Number(e.target.value);if(audioPrefs.volume>0)audioPrefs.music=true;syncAudio();persist();playMusic()};
function fx(type){if(!audioPrefs.fx)return;try{audioContext ||=new(window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});const t=audioContext.currentTime,o=audioContext.createOscillator(),g=audioContext.createGain();o.type=type==='wrong'?'triangle':'sine';const f=type==='wrong'?210:type==='tick'?480:type==='tap'?340:type==='win'?830:660;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(type==='wrong'?100:f*1.35,t+.12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.038,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+(type==='win'?.35:.15));o.connect(g).connect(audioContext.destination);o.start(t);o.stop(t+(type==='win'?.36:.16))}catch{}}
document.addEventListener('pointerdown',e=>{if(e.target.closest('#ol-music,#ol-volume'))return;playMusic();if(audioContext?.state==='suspended')audioContext.resume().catch(()=>{})},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();if(mode==='game'&&!paused)pause()}else playMusic()});
window.addEventListener('pagehide',()=>{music.pause();cancelAnimationFrame(renderFrame)});
syncAudio();
function view(m){cancelAnimationFrame(demoFrame);demoFrame=0;mode=m;document.body.dataset.olView=m;const live=m==='game'||m==='intro';$('ol-pause').hidden=m!=='game';$('ol-skip').hidden=!live;$('ol-end').hidden=!['intro','game','ceremony'].includes(m);if(m!=='game'){cancelAnimationFrame(renderFrame);renderFrame=0;paused=false;lastFrame=0} }
function choice(key,val,en,ko,sub=''){return '<button type="button" class="ol-choice" data-setting="'+key+'" data-value="'+val+'" aria-pressed="'+(key==='custom'?String(prefs.custom):key==='length'?String(!prefs.custom&&prefs.length===Number(val)):String(prefs[key]===val))+'"><b>'+esc(en)+'</b>'+bi(sub,ko)+'</button>'}
function mascots(){return '<div class="ol-mascots">'+img('giraffe')+img('gorilla')+img('penguin')+'</div>'}
function stadiumCard(){return '<div class="ol-stadium"><div class="ol-art-head"><h1>Animal Olympics</h1><span lang="ko" class="ol-ko">동물 올림픽</span></div>'+mascots()+'<p class="ol-art-copy">'+bi('Read it. Move it. Win a medal!','읽고 움직여서 메달을 따요!')+'</p></div>'}
function setup(){
 view('setup');practice=false;app.className='ol-app';
 app.innerHTML='<section class="ol-shell ol-setup">'+stadiumCard()+'<div class="ol-settings camp-always-ko"><h2>'+bi('Game settings','게임 설정')+'</h2><p class="ol-settings-sub">'+bi('Two teams. Twelve different sports. One champion.','두 팀, 열두 가지 스포츠, 한 우승 팀!')+'</p><fieldset><legend>'+bi('Game length','게임 길이')+'</legend><div class="ol-choice-row">'+choice('length',6,'Quick','짧게','6 events')+choice('length',12,'Full','전체','12 events')+choice('length',24,'Marathon','마라톤','24 events')+'</div><div class="ol-custom"><button type="button" class="ol-choice" data-setting="custom" data-value="true" aria-pressed="'+prefs.custom+'">'+bi('Custom','직접 설정')+'</button><label for="ol-event-count">'+bi('Events per team (1–36)','팀별 경기 수')+'</label><input id="ol-event-count" type="number" min="1" max="36" value="'+prefs.length+'" '+(!prefs.custom?'disabled':'')+'></div></fieldset><fieldset><legend>'+bi('Difficulty','난이도')+'</legend><div class="ol-choice-row">'+choice('level','easy','Easy','쉬움')+choice('level','medium','Medium','보통')+choice('level','hard','Hard','어려움')+'</div></fieldset><div class="ol-settings-actions">'+button('How to play','게임 방법','guide')+button('Start Olympics','경기 시작','start',true)+'</div><div class="ol-practice"><label for="ol-practice-select">'+bi('Practice','연습')+'</label><select id="ol-practice-select" aria-label="Choose a practice event">'+C.EVENTS.map(e=>'<option value="'+e.id+'" '+(prefs.practice===e.id?'selected':'')+'>'+esc(e.name)+'</option>').join('')+'</select>'+button('Try event','연습 시작','practice')+'</div></div></section>';
 $('ol-event-count').addEventListener('change',e=>{prefs.length=C.clamp(parseInt(e.target.value)||12,1,36);e.target.value=prefs.length;persist()});
 $('ol-practice-select').addEventListener('change',e=>{prefs.practice=e.target.value;persist()});
}
const guides=[
 {title:['Two students, two sides','두 학생, 화면 양쪽'],visual:()=>'<div class="ol-demo-team ol-team-0">'+img('monkey')+'<b>Team 1 · 1팀</b></div><div class="ol-demo-team ol-team-1">'+img('monkey')+'<b>Team 2 · 2팀</b></div>',text:['One student from each team comes forward. Play on your own half of the screen.','각 팀에서 한 명씩 나와 자기 팀 화면에서 게임을 해요.']},
 {title:['Read it. Move it!','읽고 움직여요!'],visual:()=>'<div class="ol-demo-team ol-team-0">'+img('giraffe')+'<b>Reach for the apple! '+img('apple')+'</b></div><div class="ol-demo-team ol-team-1">'+img('seal')+'<b>Clap three times!</b></div>',text:['Every event uses a different movement. Read the English instruction and use your finger to move the animal.','경기마다 다른 동작이 나와요. 영어 지시를 읽고 손가락으로 동물을 움직여요.']},
 {title:['Win a medal','메달을 따요'],visual:()=>img('medal','ol-demo-medal')+img('trophy','ol-demo-medal'),text:['Correct actions come first. Fewer mistakes break ties; if both finish perfectly, the faster team wins. True ties give both teams a medal.','정확한 동작이 가장 중요해요. 같으면 실수가 적은 팀이 이기고, 완벽하게 끝낸 경우 빠른 팀이 이겨요. 동점이면 모두 메달을 받아요.']},
 {title:['Next athletes!','다음 선수!'],visual:()=>'<div class="ol-demo-team ol-team-0">'+img('cat')+'<b>Next player →</b></div><div class="ol-demo-team ol-team-1">'+img('donkey')+'<b>Next player →</b></div>',text:['After each event, go to the back of your line. The team with the most gold medals wins the trophy.','경기 후 줄 맨 뒤로 가요. 금메달이 가장 많은 팀이 우승해요.']}
];
function tutorial(){view('guide');let g=guides[guide];app.innerHTML='<section class="ol-guide camp-always-ko"><header class="ol-guide-top"><h2>'+bi(...g.title)+'</h2><b>'+(guide+1)+' / '+guides.length+'</b></header><div class="ol-guide-visual">'+g.visual()+'</div><p class="ol-guide-text">'+bi(...g.text)+'</p><div class="ol-guide-nav">'+button(guide?'Back':'Settings',guide?'이전':'설정',guide?'guide-back':'setup')+'<span>'+guides.map((_,i)=>i===guide?'●':'○').join(' ')+'</span>'+button(guide===guides.length-1?'Start Olympics':'Next',guide===guides.length-1?'경기 시작':'다음',guide===guides.length-1?'start':'guide-next',true)+'</div></section>'}
function teamCard(side){return '<div class="ol-medal-card ol-team-'+side+'">'+img('medal')+'<div>Team '+(side+1)+'<span class="ol-ko" lang="ko">'+(side+1)+'팀</span><small>Gold medals</small></div><b>'+medals[side]+'</b></div>'}
function start(isPractice=false){
 persist();practice=isPractice;seed=Date.now()>>>0;round=0;medals=[0,0];records=[];
 rounds=practice?[prefs.practice]:C.schedule(prefs.length,seed);
 intro();
}
function intro(){
 view('intro');paused=false;finishQueued=false;
 if(round>=rounds.length){final();return}
 const ev=C.BY_ID[rounds[round]];plan=C.makePlan(ev.id,prefs.level,(seed^(round*19381+41))>>>0);stations=[C.makeStation(plan),C.makeStation(plan)];roundTitle=ev.name;
 app.innerHTML='<section class="ol-intro camp-always-ko"><div class="ol-intro-art" style="--event-bg:url('+A+'venue-'+ev.venue+'.webp)"><div class="ol-demo-caption">'+bi('Watch the example','시범을 봐요')+'<span id="ol-demo-prompt"></span></div><div class="ol-demo-canvasbox"><canvas id="ol-demo-canvas" aria-label="Animated event demonstration"></canvas></div><div class="ol-nameplate">'+bi(ev.animal,ev.animalKo)+'</div></div><div class="ol-intro-copy"><div class="ol-round-tag">'+bi(practice?'Practice event':'Event '+(round+1)+' / '+rounds.length,practice?'연습 경기':'경기 '+(round+1)+' / '+rounds.length)+'</div><h2>'+bi(ev.name,ev.ko)+'</h2><p class="ol-action">'+bi(ev.action,ev.actionKo)+'</p><p class="ol-how">'+bi(ev.how,ev.howKo)+'</p><div class="ol-teams">'+teamCard(0)+teamCard(1)+'</div>'+button('Ready? Start!','준비! 시작!','ready',true)+'</div></section>';
 demonstrate(ev.id);
}

/* Short, non-interactive, looping demonstration using the same event rules.
   Its seed and state are separate from the actual race. */
function demonstrate(id){
 const canvas=$('ol-demo-canvas'),label=$('ol-demo-prompt');
 let s,events,elapsed=0,last=0,loop=5.2,cursor=0,pointer=null;
 const demoPlan=C.makePlan(id,'easy',721);
 const add=(time,type,x,y)=>events.push({time,type,x,y});
 const tap=(time,x,y)=>add(time,'down',x,y);
 const swipe=(time,a,b,duration=.6)=>{
  add(time,'down',a.x,a.y);
  for(let i=1;i<=15;i++)add(time+duration*i/16,'move',a.x+(b.x-a.x)*i/16,a.y+(b.y-a.y)*i/16);
  add(time+duration,'up',b.x,b.y);
 };
 function reset(){
  events=[];elapsed=0;cursor=0;pointer=null;s=C.makeStation(demoPlan);let t=C.stage(s);
  switch(id){
   case 'penguin':{let d=C.DIRECTIONS[t.dirs[0]];swipe(.9,{x:400,y:175},{x:400+d.x*150,y:175+d.y*150},.65);loop=3.2;break}
   case 'giraffe':{let o=C.fruitPositions(t).find(o=>o.fruit===t.fruit);swipe(.8,{x:195,y:170},o,.9);loop=3.8;break}
   case 'buffalo':{tap(.65,310,304);add(.65+[.22,.53,.84][t.height]/.39,'up',310,304);loop=4.2;break}
   case 'monkey':{const o=demoPlan.stream.items[0];let x=170+230*o.lane;swipe(1,{x:400,y:405},{x,y:405},.65);loop=o.start+o.fall+1.25;break}
   case 'seal':for(let j=0;j<t.count;j++)tap(.8+j*.36,400,384);loop=4.2;break;
   case 'gorilla':for(let j=0;j<t.count;j++)tap(.65+j*.18,400,310);loop=4;break;
   case 'cat':{const a=C.archPoints(t.high,t.reverse);add(.7,'down',a[0].x,a[0].y);a.slice(1).forEach((v,i)=>add(.7+(i+1)*.06,'move',v.x,v.y));add(1.85,'up',a.at(-1).x,a.at(-1).y);loop=3.6;break}
   case 'crocodile':swipe(.7,{x:400,y:421},{x:t.lane?610:190,y:170},1.1);loop=3.4;break;
   case 'camel':tap(2.6,225,300);add(5.35,'up',225,300);loop=6.6;break;
   case 'donkey':{let pos=C.targetPositions(t.order).find(o=>o.col===t.target);swipe(.75,{x:400,y:415},pos,.9);loop=4;break}
   case 'elephant':{let o=demoPlan.stream.items[0],pad=o.pads.find(p=>p.col===demoPlan.stream.target),pos=C.padPos(pad.cell);tap(o.start+.65,pos.x,pos.y);loop=4.4;break}
   case 'parrot':{const keys=C.parrotKeys(demoPlan);t.seq.forEach((v,i)=>{let k=keys[v];tap(.8+i*.55,k.x+k.w/2,k.y+60)});loop=3.7;break}
  }
  events.sort((a,b)=>a.time-b.time);
  label.textContent=C.prompt(s).en;
 }
 reset();
 function animate(now){
  if(mode!=='intro'||!canvas.isConnected)return;
  const dt=last?Math.min(.12,Math.max(0,(now-last)/1000)):0;last=now;elapsed+=dt;
  if(elapsed>loop)reset();
  C.step(s,dt);
  while(cursor<events.length&&events[cursor].time<=elapsed){let e=events[cursor++];pointer={x:e.x,y:e.y,until:elapsed+.45};if(e.type==='down')C.startInput(s,e.x,e.y,998);else if(e.type==='move')C.moveInput(s,e.x,e.y,998);else C.endInput(s,e.x,e.y,998)}
  R.draw(canvas,s);if(pointer&&(pointer.until>elapsed||s.pressed)){const m=canvas._olympicTransform,c=canvas.getContext('2d'),dpr=Math.min(1.5,window.devicePixelRatio||1);if(m){c.save();c.resetTransform();let x=(m.x+pointer.x*m.k)*dpr,y=(m.y+pointer.y*m.k)*dpr;c.beginPath();c.arc(x,y,16*dpr,0,Math.PI*2);c.fillStyle='#fff7d9b8';c.fill();c.strokeStyle='#3c8e7e';c.lineWidth=4*dpr;c.stroke();c.restore()}}
  demoFrame=requestAnimationFrame(animate)
 }
 demoFrame=requestAnimationFrame(animate)
}
function stageSide(s,i){
 const p=C.prompt(s);
 return '<section class="ol-side ol-team-'+i+'" data-side="'+i+'"><div class="ol-side-head"><b>Team '+(i+1)+' <small lang="ko">'+(i+1)+'팀</small></b><span class="ol-team-medals">'+img('medal')+' '+medals[i]+'</span></div><div class="ol-prompt"><span data-prompt-en>'+esc(p.en)+'</span><span data-prompt-ko class="ol-ko" lang="ko">'+esc(p.ko)+'</span></div><div class="ol-canvas-wrap"><canvas class="ol-canvas" data-canvas="'+i+'" aria-label="Team '+(i+1)+' '+esc(roundTitle)+'" tabindex="0"></canvas></div><div class="ol-stats"><span class="ol-accuracy"><b data-score>0</b> / '+plan.goal+'</span><div class="ol-progress" role="progressbar" aria-label="Correct actions" aria-valuemin="0" aria-valuemax="'+plan.goal+'" aria-valuenow="0"><i></i></div><span class="ol-mistakes">× <b data-errors>0</b> <span class="ol-ko" lang="ko">실수</span></span></div></section>'
}
function begin(){
 const ev=C.BY_ID[plan.id];view('game');paused=false;finishQueued=false;countdown=3;lastFrame=0;
 app.innerHTML='<section class="ol-gamefield ol-live"><div class="ol-eventbar"><div><b class="ol-round-num">'+(round+1)+' / '+rounds.length+'</b><small>EVENT <span lang="ko">경기</span></small></div><h2 class="ol-eventtitle">'+img(ev.id)+'<span>'+bi(ev.name,ev.ko)+'</span></h2><div><b class="ol-clock" id="ol-clock">'+plan.time+'</b><small>SECONDS <span lang="ko">초</span></small></div></div><div class="ol-boards">'+stations.map(stageSide).join('')+'</div><div class="ol-footer">'+bi(ev.how,ev.howKo)+'</div><div class="ol-countdown" id="ol-countdown"><div class="ol-count-card"><b>3</b><p>'+bi('Get ready!','준비하세요!')+'</p></div></div></section>';
 clock=$('ol-clock');canvases=[...app.querySelectorAll('canvas')];sideEls=[...app.querySelectorAll('.ol-side')];lastSounds=[{score:0,errors:0,action:0},{score:0,errors:0,action:0}];
 canvases.forEach((canvas,i)=>attach(canvas,i));renderFrame=requestAnimationFrame(frame);fx('tick');
}
function attach(canvas,side){
 const handle=(event,kind)=>{if(mode!=='game'||paused||countdown>0||finishQueued)return;if(event.pointerType==='mouse'&&event.button!==0&&kind==='down')return;
  event.preventDefault();let s=stations[side],pos=R.point(canvas,event);
  if(kind==='down'){let ok=C.startInput(s,pos.x,pos.y,event.pointerId);if(ok){fx('tap');if(s.pressed)try{canvas.setPointerCapture(event.pointerId)}catch{}}}
  else if(kind==='move')C.moveInput(s,pos.x,pos.y,event.pointerId);
  else C.endInput(s,pos.x,pos.y,event.pointerId,kind==='cancel');
 };
 canvas.addEventListener('pointerdown',e=>handle(e,'down'),{passive:false});canvas.addEventListener('pointermove',e=>handle(e,'move'),{passive:false});canvas.addEventListener('pointerup',e=>handle(e,'up'),{passive:false});canvas.addEventListener('pointercancel',e=>handle(e,'cancel'),{passive:false});canvas.addEventListener('lostpointercapture',e=>{if(stations[side].pressed?.id===e.pointerId)C.endInput(stations[side],0,0,e.pointerId,true)});
 // Arrow keys provide a simple alternative in the penguin and monkey events.
 canvas.addEventListener('keydown',e=>{if(mode!=='game'||paused||countdown>0||finishQueued)return;const s=stations[side],i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);if(i<0)return;
  if(s.id==='penguin'){e.preventDefault();const d=C.DIRECTIONS[i];C.startInput(s,400,210,-1);C.endInput(s,400+d.x*105,210+d.y*105,-1)}
  if(s.id==='monkey'&&i<2){e.preventDefault();s.lane=C.clamp(s.lane+(i===0?-1:1),0,2)}
 })
}
function updateSide(s,i){
 const root=sideEls[i],p=C.prompt(s),en=root.querySelector('[data-prompt-en]'),ko=root.querySelector('[data-prompt-ko]');
 if(en.textContent!==p.en)en.textContent=p.en;if(ko.textContent!==p.ko)ko.textContent=p.ko;
 const sc=root.querySelector('[data-score]'),er=root.querySelector('[data-errors]'),bar=root.querySelector('.ol-progress');
 if(sc.textContent!==String(s.score)){sc.textContent=s.score;bar.setAttribute('aria-valuenow',String(s.score));bar.firstElementChild.style.width=(100*s.score/plan.goal)+'%'}
 if(er.textContent!==String(s.errors))er.textContent=s.errors;
 if(s.score>lastSounds[i].score)fx('good');if(s.errors>lastSounds[i].errors)fx('wrong');lastSounds[i]={score:s.score,errors:s.errors,action:s.actionUntil};
 R.draw(canvases[i],s);
}
function frame(now){
 if(mode!=='game')return;let dt=lastFrame?Math.min(.12,Math.max(0,(now-lastFrame)/1000)):0;lastFrame=now;
 if(!paused){
  if(countdown>0){let old=Math.ceil(countdown);countdown=Math.max(0,countdown-dt);let card=$('ol-countdown');if(Math.ceil(countdown)!==old){if(countdown===0){card.remove();fx('good')}else{card.querySelector('b').textContent=Math.ceil(countdown);fx('tick')}}for(let i=0;i<2;i++)R.draw(canvases[i],stations[i],{intro:true});}
  else if(!finishQueued){for(const s of stations)C.step(s,dt);const time=Math.max(0,Math.ceil(plan.time-Math.max(...stations.map(s=>s.elapsed))));if(clock.textContent!==String(time))clock.textContent=time;clock.classList.toggle('urgent',time<=5);
   stations.forEach(updateSide);
   if(stations.every(s=>s.done)){finishQueued=true;setTimeout(()=>{if(mode==='game'&&finishQueued&&!paused)complete(false)},720)}
  }else if(stations.every(s=>s.done)&&!paused){/* A resumed finish can be resolved safely on the next frame. */}
 }
 renderFrame=requestAnimationFrame(frame);
}
function cancelTouches(){for(const s of stations){if(s.pressed)C.endInput(s,s.pressed.x,s.pressed.y,s.pressed.id,true)}}
function pause(){
 if(mode!=='game'||paused)return;paused=true;cancelTouches();$('ol-pause').textContent='Resume';const cover=document.createElement('div');cover.className='ol-pause-cover';cover.id='ol-pause-cover';cover.innerHTML='<section><h2>'+bi('Paused','일시 정지')+'</h2>'+button('Resume','계속하기','resume',true)+'</section>';app.querySelector('.ol-gamefield').append(cover)
}
function resume(){if(!paused)return;paused=false;lastFrame=0;$('ol-pause').textContent='Pause';$('ol-pause-cover')?.remove();if(finishQueued)complete(false)}
$('ol-pause').onclick=()=>paused?resume():pause();
$('ol-skip').onclick=()=>{if((mode==='game'||mode==='intro')&&confirm('Skip this event? No medals will be awarded.')){complete(true)}};
$('ol-end').onclick=()=>{if(confirm('Finish the Olympics and show the current medal tally?'))final()};
function confetti(){return '<div class="ol-confetti" aria-hidden="true">'+Array.from({length:34},(_,i)=>'<i style="--x:'+((i*37.9)%100)+'%;--d:'+((i%7)*.1)+'s;--c:'+['#ffd56b','#86d496','#82c9ed','#e99ea9','#d4baef'][i%5]+'"></i>').join('')+'</div>'}
function complete(skipped){
 if(!['game','intro'].includes(mode))return;cancelTouches();const ev=C.BY_ID[plan.id],winner=skipped?'skip':C.compare(...stations);
 const noMedal=!skipped&&stations.every(s=>s.score===0);
 if(!skipped&&!noMedal){if(winner===null){medals[0]++;medals[1]++}else medals[winner]++;}records.push({id:ev.id,skipped,winner,stats:stations.map(s=>({score:s.score,errors:s.errors,finishedAt:s.finishedAt}))});
 view('ceremony');$('ol-pause').textContent='Pause';
 const title=skipped?['Event skipped','경기를 건너뛰었어요']:noMedal?['No medals this time!','이번에는 메달이 없어요!']:winner===null?['Both teams win gold!','두 팀 모두 금메달!']:['Team '+(winner+1)+' wins gold!',(winner+1)+'팀 금메달!'];
 if(!skipped&&!noMedal)fx('win');
 const why=skipped?bi('No medal awarded.','메달을 받지 않아요.'):noMedal?bi('No correct actions. Keep practising!','성공한 동작이 없어요. 다시 연습해요!'):winner===null?bi('Equal performance — both teams earn gold.','동점으로 두 팀 모두 금메달을 받아요.'):stations[0].score!==stations[1].score?bi('More correct actions.','정확한 동작이 더 많아요.'):stations[0].errors!==stations[1].errors?bi('Fewer mistakes.','실수가 더 적어요.'):bi('Faster completion.','더 빨리 완료했어요.');
 const podium=stations.map((s,i)=>'<div class="ol-podium ol-team-'+i+'"><div class="ol-podium-animal">'+img(ev.id)+(!noMedal&&(winner===null||winner===i)?img('medal','ol-won-medal'):'')+'</div><div class="ol-podium-info"><h3>'+bi('Team '+(i+1),(i+1)+'팀')+'</h3><p class="ol-perf">'+bi(skipped?'Skipped':s.score+' / '+plan.goal+' correct · '+s.errors+' '+(s.errors===1?'mistake':'mistakes'),skipped?'건너뛰기':s.score+'개 성공 · 실수 '+s.errors+'회')+(s.finishedAt!==null&&!skipped?'<span>'+s.finishedAt.toFixed(1)+'s</span>':'')+'</p><div class="ol-total">'+img('medal')+'<b>'+medals[i]+'</b></div></div></div>').join('');
 app.innerHTML='<section class="ol-ceremony camp-always-ko"><h2>'+bi(...title)+'</h2><div class="ol-podiums">'+podium+'</div><footer class="ol-ceremony-foot">'+button(practice?'Events':round+1===rounds.length?'Final results':'Next event',practice?'연습 목록':round+1===rounds.length?'최종 결과':'다음 경기',practice?'setup':'next',true)+'<p>'+why+' <span>'+bi('Next students, get ready!','다음 학생 준비하세요!')+'</span></p>'+(practice?button('Try again','다시 연습','practice'): '<div></div>')+'</footer>'+(!skipped&&!noMedal?confetti():'')+'</section>';
}
function final(){
 view('final');const win=medals[0]===medals[1]?null:medals[0]>medals[1]?0:1;fx('win');const title=win===null?['It’s a tie!','무승부!']:['Team '+(win+1)+' are the champions!',(win+1)+'팀 우승!'];
 const ids=['gorilla','elephant'];app.innerHTML='<section class="ol-ceremony ol-final camp-always-ko"><h2>'+bi(...title)+'</h2><div class="ol-podiums">'+[0,1].map(i=>'<div class="ol-podium ol-team-'+i+'"><div class="ol-podium-animal">'+img(win===null||i===win?'trophy':ids[i])+img('medal','ol-won-medal')+'</div><div class="ol-podium-info"><h3>'+bi('Team '+(i+1),(i+1)+'팀')+'</h3><div class="ol-total">'+img('medal')+'<b>'+medals[i]+'</b></div><p class="ol-perf">'+bi('Gold medals','금메달')+'</p></div></div>').join('')+'</div><footer class="ol-ceremony-foot">'+button('Game settings','게임 설정','setup')+'<p>'+bi(win===null?'Rock, paper, scissors to decide the champion!':'Well done, athletes!',win===null?'가위바위보로 우승 팀을 결정해요!':'모두 잘했어요!')+'<span class="ol-ko">'+records.filter(x=>!x.skipped).length+' / '+rounds.length+' events played</span></p>'+button('Play again','다시 시작','start',true)+'</footer>'+confetti()+'</section>';
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.setting){const k=b.dataset.setting,v=b.dataset.value;if(k==='length'){prefs.length=Number(v);prefs.custom=false}else if(k==='custom'){prefs.custom=true}else prefs[k]=v;persist();setup();return}
 switch(b.dataset.action){
  case 'setup':setup();break;case 'guide':guide=0;tutorial();break;case 'guide-back':guide=Math.max(0,guide-1);tutorial();break;case 'guide-next':guide=Math.min(guides.length-1,guide+1);tutorial();break;case 'start':start();break;case 'practice':start(true);break;case 'ready':if(mode==='intro')begin();break;case 'resume':resume();break;case 'next':if(mode==='ceremony'){round++;intro()}break;
 }
});
document.addEventListener('dragstart',e=>e.preventDefault());
setup();if(new URLSearchParams(location.search).get('guide')==='1'){guide=0;tutorial()}
})();
