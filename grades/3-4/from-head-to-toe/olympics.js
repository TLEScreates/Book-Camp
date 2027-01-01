/* Classroom game controller. Native pointer events permit two simultaneous touches. */
(()=>{
'use strict';
const C=OlympicsCore,R=OlympicsArt,app=document.querySelector('#ol-app'),A=R.art;
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bi=(en,ko)=>esc(en)+'<span class="ol-ko" lang="ko">'+esc(ko)+'</span>';
const img=(id,cls='',alt='')=>'<img class="'+cls+'" src="'+A+id+'.webp" alt="'+esc(alt)+'" draggable="false">';
const button=(en,ko,action,primary=false)=>'<button type="button" class="ol-btn '+(primary?'primary':'')+'" data-action="'+action+'">'+bi(en,ko)+'</button>';
const T=OlympicsTournament;
const settingsKey='animal-olympics-tournament-v2',volKey='animal-olympics-audio-v1';
let prefs={count:6,sizes:[4,4,4,4,4,4],qualifiers:3,level:'easy',practice:'penguin'},audioPrefs={music:true,fx:true,volume:23};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(settingsKey)||'{}'));Object.assign(audioPrefs,JSON.parse(localStorage.getItem(volKey)||'{}'))}catch{}
prefs.count=C.clamp(Math.trunc(prefs.count)||6,2,8);prefs.qualifiers=C.clamp(Math.trunc(prefs.qualifiers)||3,1,3);prefs.sizes=Array.from({length:8},(_,i)=>C.clamp(Math.trunc(prefs.sizes?.[i])||4,1,12));if(!C.LEVELS[prefs.level])prefs.level='easy';if(!C.BY_ID[prefs.practice])prefs.practice='penguin';
let mode='setup',guide=0,tournament=null,match=null,medals=[0,0],round=0,seed=1,practice=false,selectedEvent='penguin',sudden=false,plan=null,stations=[],canvases=[],sideEls=[],clock=null,renderFrame=0,demoFrame=0,lastFrame=0,countdown=0,paused=false,finishQueued=false,roundTitle='',lastSounds=[],audioContext=null,ready=[false,false],spinTimer=0,finishingTimer=0;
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
function view(m){
 cancelAnimationFrame(demoFrame);cancelAnimationFrame(renderFrame);clearTimeout(spinTimer);clearTimeout(finishingTimer);
 demoFrame=0;renderFrame=0;mode=m;document.body.dataset.olView=m;paused=false;lastFrame=0;
 $('ol-pause').hidden=m!=='game';$('ol-skip').hidden=!['ready','game'].includes(m);$('ol-end').hidden=practice||!['lobby','ready','game','ceremony','match-result','spin'].includes(m);$('ol-pause').innerHTML=bi('Pause','일시 정지');
}
const name=id=>'Team '+(id+1),koName=id=>(id+1)+'팀',teamId=i=>practice?i:match[i===0?'a':'b'];
const titleOf=()=>practice?'Practice':match.label;
const sizeOf=id=>tournament.teams[id].size;
const groupNames={qualification:'Qualifiers',knockout:'Knockout & placement'};
const eventLabel=e=>'<span>'+bi(e.name,e.ko)+'</span>';
const teamColors=['#3e94b8','#d87552','#709c54','#a880ba','#bc9743','#42a69a','#cd718e','#647bb9'];
const badge=id=>'<span class="ol-team-badge" style="--badge:'+teamColors[id]+'">'+bi(name(id),koName(id))+'</span>';
function mascots(){return '<div class="ol-mascots">'+img('giraffe')+img('gorilla')+img('penguin')+'</div>'}
function stadiumCard(){return '<div class="ol-stadium"><div class="ol-art-head"><h1>Animal Olympics</h1><span lang="ko" class="ol-ko">동물 올림픽</span></div>'+mascots()+'<p class="ol-art-copy">'+bi('Read it. Move it. Win a medal!','읽고 움직여서 메달을 따요!')+'</p></div>'}
function choice(key,val,en,ko){return '<button type="button" class="ol-choice" data-setting="'+key+'" data-value="'+val+'" aria-pressed="'+String(String(prefs[key])===String(val))+'">'+bi(en,ko)+'</button>'}
function stepper(id,n,where='setup'){return '<div class="ol-stepper"><button type="button" data-action="'+where+'-minus" data-team="'+id+'" aria-label="Remove a student" '+(n<=1?'disabled':'')+'>−</button><strong>'+n+'</strong><button type="button" data-action="'+where+'-plus" data-team="'+id+'" aria-label="Add a student" '+(n>=12?'disabled':'')+'>+</button></div>'}
function setup(){
 practice=false;tournament=null;match=null;view('setup');
 const est=T.estimate(prefs.sizes.slice(0,prefs.count),prefs.qualifiers);
 app.innerHTML='<section class="ol-tournament-setup camp-always-ko"><div class="ol-setup-controls"><header><h2>'+bi('Tournament settings','토너먼트 설정')+'</h2>'+button('Event showcase','경기 미리보기','showcase')+'</header><fieldset><legend>'+bi('Teams','팀 수')+'</legend><div class="ol-number-row">'+Array.from({length:7},(_,i)=>choice('count',i+2,''+(i+2),(i+2)+'팀')).join('')+'</div></fieldset><fieldset><legend>'+bi('Students per team','팀별 학생 수')+'</legend><div class="ol-rosters">'+Array.from({length:prefs.count},(_,id)=>'<div class="ol-roster">'+badge(id)+stepper(id,prefs.sizes[id])+'</div>').join('')+'</div></fieldset><div class="ol-setting-duo"><fieldset><legend>'+bi('Qualifying rounds','예선 라운드')+'</legend><div class="ol-choice-row">'+[1,2,3].map(n=>choice('qualifiers',n,''+n,n+'회')).join('')+'</div></fieldset><fieldset><legend>'+bi('Difficulty','난이도')+'</legend><div class="ol-choice-row">'+choice('level','easy','Easy','쉬움')+choice('level','medium','Medium','보통')+choice('level','hard','Hard','어려움')+'</div></fieldset></div><footer><div class="ol-estimate"><strong>'+est.min+'–'+est.max+' min</strong><span>'+bi('Estimated · '+est.matches+' matches · ~'+est.events+' events','예상 시간 · '+est.matches+'매치 · 약 '+est.events+'경기')+'</span></div>'+button('How to play','게임 방법','guide')+button('Start tournament','토너먼트 시작','start',true)+'</footer></div><aside class="ol-setup-preview">'+stadiumCard()+'<div class="ol-setup-path"><div>'+img('medal')+bi('Qualify','예선')+'</div><span>→</span><div>'+img('penguin')+bi('Knockouts','본선')+'</div><span>→</span><div>'+img('trophy')+bi('Champion','우승')+'</div></div><p>'+bi('Everyone keeps playing. All teams receive a final placement.','모든 팀이 계속 경기하고 최종 순위를 받아요.')+'</p></aside></section>';
}
const guides=[
 {title:['Two students, two sides','두 학생, 화면 양쪽'],images:['monkey','monkey'],text:['One student from each team steps forward. Both press Ready to start.','각 팀에서 한 명씩 나와 준비 버튼을 눌러요.']},
 {title:['Read it. Move it!','읽고 움직여요!'],images:['giraffe','seal'],text:['Follow the English instruction. The first student to finish wins a medal.','영어 지시를 따라요. 먼저 완료한 학생이 메달을 받아요.']},
 {title:['Next athletes!','다음 선수!'],images:['cat','donkey'],text:['Go to the back of your line. The next two students step forward.','줄 맨 뒤로 가요. 다음 두 학생이 나와요.']},
 {title:['Win the tournament','토너먼트 우승'],images:['medal','trophy'],text:['Win matches to qualify. A drawn match goes to sudden death. Every team plays for a final place.','경기에서 이겨 본선에 진출해요. 무승부면 연장전을 해요. 모든 팀이 순위 결정전을 해요.']}
];
function tutorial(){view('guide');let g=guides[guide];app.innerHTML='<section class="ol-guide camp-always-ko"><header class="ol-guide-top"><h2>'+bi(...g.title)+'</h2><b>'+(guide+1)+' / '+guides.length+'</b></header><div class="ol-guide-visual">'+g.images.map((id,i)=>'<div class="ol-demo-team ol-team-'+i+'">'+img(id)+'</div>').join('')+'</div><p class="ol-guide-text">'+bi(...g.text)+'</p><div class="ol-guide-nav">'+button(guide?'Back':'Settings',guide?'이전':'설정',guide?'guide-back':'setup')+'<span>'+guides.map((_,i)=>i===guide?'●':'○').join(' ')+'</span>'+button(guide===guides.length-1?'Event showcase':'Next',guide===guides.length-1?'경기 미리보기':'다음',guide===guides.length-1?'showcase':'guide-next',true)+'</div></section>'}
function showcase(){
 practice=false;view('showcase');
 app.innerHTML='<section class="ol-showcase camp-always-ko"><header><div><h2>'+bi('Event showcase','경기 미리보기')+'</h2><p>'+bi('Choose a sport to see how it works.','경기를 선택해 방법을 확인해요.')+'</p></div>'+button('Game settings','게임 설정','setup',true)+'</header><div class="ol-showcase-grid">'+C.EVENTS.map(e=>'<button class="ol-showcase-tile" data-action="preview" data-event="'+e.id+'" style="--event-bg:url('+A+'venue-'+e.venue+'.webp)"><div>'+img(e.id)+'</div><span>'+bi(e.name,e.ko)+'</span></button>').join('')+'</div></section>'
}
function preview(id){
 view('preview');selectedEvent=id;prefs.practice=id;persist();const ev=C.BY_ID[id];
 app.innerHTML='<section class="ol-intro camp-always-ko"><div class="ol-intro-art" style="--event-bg:url('+A+'venue-'+ev.venue+'.webp)"><div class="ol-demo-caption">'+bi('Watch the example','시범을 봐요')+'<span id="ol-demo-prompt"></span></div><div class="ol-demo-canvasbox"><canvas id="ol-demo-canvas" aria-label="Animated event demonstration"></canvas></div><div class="ol-nameplate">'+bi(ev.animal,ev.animalKo)+'</div></div><div class="ol-intro-copy"><h2>'+bi(ev.name,ev.ko)+'</h2><p class="ol-action">'+bi(ev.action,ev.actionKo)+'</p><p class="ol-how">'+bi(ev.how,ev.howKo)+'</p><div class="ol-practice-level">'+bi('Practice difficulty','연습 난이도')+'<div class="ol-choice-row">'+choice('level','easy','Easy','쉬움')+choice('level','medium','Medium','보통')+choice('level','hard','Hard','어려움')+'</div></div>'+button('Practise event','경기 연습','practice',true)+button('All events','전체 경기','showcase')+'</div></section>';demonstrate(id)
}
function start(isPractice=false){
 persist();practice=isPractice;seed=Date.now()>>>0;round=0;medals=[0,0];sudden=false;
 if(practice){prepare(selectedEvent);return}
 tournament=T.make(prefs.sizes.slice(0,prefs.count),prefs.qualifiers,seed);lobby();
}
function table(){
 const ordered=T.rank(tournament);
 return '<div class="ol-standing-list" role="table" aria-label="Qualifying standings"><div class="ol-standing-row ol-standing-head" role="row"><span>'+bi('Team','팀')+'</span><span>'+bi('Wins','승')+'</span><span>'+bi('Medals','메달')+'</span><span>'+bi('Against','실점')+'</span></div>'+ordered.map((a,i)=>'<div class="ol-standing-row '+(match&&(a.id===match.a||a.id===match.b)?'active':'')+'" role="row"><span><small>'+ (i+1)+'</small> '+badge(a.id)+'</span><b>'+a.wins+'</b><b>'+a.medals+'</b><b>'+a.conceded+'</b></div>').join('')+'</div>'
}
function lobby(){
 if(tournament.finished){final();return}
 practice=false;match=T.upcoming(tournament);round=match.at;medals=match.medals;sudden=false;view('lobby');
 const wave=tournament.wave;
 app.innerHTML='<section class="ol-lobby camp-always-ko"><header><div><h2>'+bi(match.label,match.kind==='qualification'?'예선':'순위 결정전')+'</h2><p>'+bi('Match '+(wave.index+1)+' / '+wave.matches.length+' · '+match.events.length+' events','매치 '+(wave.index+1)+' / '+wave.matches.length+' · '+match.events.length+'경기')+'</p></div>'+button('Start match','매치 시작','match-start',true)+'</header><div class="ol-lobby-body"><div class="ol-match-panel"><div class="ol-match-versus">'+[match.a,match.b].map((id,i)=>'<div class="ol-match-team ol-team-'+i+'">'+img(i?'gorilla':'penguin')+badge(id)+stepper(id,sizeOf(id),'roster')+'<small>'+bi('Students','학생')+'</small></div>').join('')+'<b class="ol-vs">VS</b></div><h3>'+bi('Events in this match','이번 매치 경기')+'</h3><div class="ol-match-events">'+match.events.map(id=>'<div>'+img(id)+'<span>'+esc(C.BY_ID[id].name)+'</span></div>').join('')+'</div></div><aside class="ol-board"><h3>'+bi('Qualifying standings','예선 순위')+'</h3>'+table()+'<div class="ol-upcoming"><strong>'+bi('This stage','이번 단계')+'</strong><div>'+wave.matches.map((m,i)=>'<span class="'+(i===wave.index?'current':m.decided?'played':'')+'">'+name(m.a)+' – '+name(m.b)+(m.decided?' ✓':'')+(wave.kind==='knockout'?'<small>'+esc(m.label)+'</small>':'')+'</span>').join('')+'</div>'+(wave.bye!==null?'<p>'+bi(name(wave.bye)+' has a bye.',koName(wave.bye)+'은 부전승이에요.')+'</p>':wave.kind==='knockout'&&wave.groups.some(g=>g.byes.length)?'<p>'+bi('Bye: '+wave.groups.flatMap(g=>g.byes).map(name).join(', '),'부전승: '+wave.groups.flatMap(g=>g.byes).map(koName).join(', '))+'</p>':'')+'</div></aside></div><footer>'+bi('Next two students, step forward. After your event, go to the back of your line.','다음 두 학생이 나와요. 경기가 끝나면 줄 맨 뒤로 가요.')+'</footer></section>';
}
function prepare(id){
 view('ready');finishQueued=false;ready=[false,false];
 const ev=C.BY_ID[id];selectedEvent=id;roundTitle=ev.name;
 plan=C.makePlan(ev.id,prefs.level,(seed^(match?.id||1)*16777619^((match?.results.length||0)+1)*19381)>>>0);stations=[C.makeStation(plan),C.makeStation(plan)];
 const tag=practice?bi('Practice event','연습 경기'):sudden?bi('Sudden death — nominate your player','연장전 — 대표 선수를 정해요'):bi(match.label+' · Event '+(match.at+1)+' / '+match.events.length,'경기 '+(match.at+1)+' / '+match.events.length);
 app.innerHTML='<section class="ol-ready camp-always-ko" style="--event-bg:url('+A+'venue-'+ev.venue+'.webp)"><header><span>'+tag+'</span><h2>'+bi(ev.name,ev.ko)+'</h2><p>'+bi(ev.action,ev.actionKo)+'</p></header><div class="ol-ready-sides">'+[0,1].map(i=>'<div class="ol-ready-team ol-team-'+i+'"><div class="ol-ready-art">'+img(ev.id)+'</div><div class="ol-ready-info"><h3>'+bi(name(teamId(i)),koName(teamId(i)))+'</h3><p>'+img('medal')+' <b>'+medals[i]+'</b></p></div><button class="ol-ready-button" data-action="lock" data-side="'+i+'" aria-pressed="false">'+bi('Ready!','준비 완료!')+'</button></div>').join('')+'</div><footer>'+bi(sudden?'Choose one student from each team, then both press Ready.':'Both athletes press Ready to race!',sudden?'각 팀의 대표 학생을 정하고 준비 버튼을 눌러요.':'두 학생이 준비 버튼을 눌러요!')+'</footer></section>';
}
function locked(i,b){
 if(mode!=='ready'||ready[i])return;
 ready[i]=true;b.setAttribute('aria-pressed','true');b.innerHTML=bi('✓ Ready','준비 완료');b.disabled=true;fx('good');
 if(ready.every(Boolean))begin()
}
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
   case 'buffalo':{tap(.65,310,304);add(.65+[.22,.53,.84][t.height]/C.liftRate(demoPlan),'up',310,304);loop=4.2;break}
   case 'monkey':{const o=demoPlan.stream.items[0];let x=170+230*o.lane;swipe(1,{x:400,y:405},{x,y:405},.65);loop=o.start+o.fall+.8;break}
   case 'seal':for(let j=0;j<t.count;j++)tap(.8+j*.36,400,384);loop=4.2;break;
   case 'gorilla':for(let j=0;j<t.count;j++)tap(.65+j*.18,400,310);loop=4;break;
   case 'cat':{const a=C.archPoints(t.high,t.reverse);add(.7,'down',a[0].x,a[0].y);a.slice(1).forEach((v,i)=>add(.7+(i+1)*.06,'move',v.x,v.y));add(1.85,'up',a.at(-1).x,a.at(-1).y);loop=3.6;break}
   case 'crocodile':swipe(.7,{x:400,y:421},{x:t.lane?610:190,y:170},1.1);loop=3.4;break;
   case 'camel':tap(1.65,225,300);add(2.9,'up',225,300);loop=4.6;break;
   case 'donkey':{let pos=C.targetPositions(t.order).find(o=>o.col===t.target);swipe(.75,{x:400,y:415},pos,.9);loop=4;break}
   case 'elephant':{let o=demoPlan.stream.items[0],pad=o.pads.find(p=>p.col===demoPlan.stream.target),pos=C.padPos(pad.cell);tap(.85,pos.x,pos.y);loop=4.4;break}
   case 'parrot':{const keys=C.parrotKeys(demoPlan);t.seq.forEach((v,i)=>{let k=keys[v];tap(.8+i*.55,k.x+k.w/2,k.y+60)});loop=3.7;break}
  }
  events.sort((a,b)=>a.time-b.time);
  label.textContent=C.prompt(s).en;
 }
 reset();
 function animate(now){
  if(mode!=='preview'||!canvas.isConnected)return;
  const dt=last?Math.min(.12,Math.max(0,(now-last)/1000)):0;last=now;elapsed+=dt;
  if(elapsed>loop)reset();
  C.step(s,dt);
  while(cursor<events.length&&events[cursor].time<=elapsed){let e=events[cursor++];pointer={x:e.x,y:e.y,until:elapsed+.45};if(e.type==='down')C.startInput(s,e.x,e.y,998);else if(e.type==='move')C.moveInput(s,e.x,e.y,998);else C.endInput(s,e.x,e.y,998)}
  label.textContent=C.prompt(s).en;R.draw(canvas,s);if(pointer&&(pointer.until>elapsed||s.pressed)){const m=canvas._olympicTransform,c=canvas.getContext('2d'),dpr=Math.min(1.5,window.devicePixelRatio||1);if(m){c.save();c.resetTransform();let x=(m.x+pointer.x*m.k)*dpr,y=(m.y+pointer.y*m.k)*dpr;c.beginPath();c.arc(x,y,16*dpr,0,Math.PI*2);c.fillStyle='#fff7d9b8';c.fill();c.strokeStyle='#3c8e7e';c.lineWidth=4*dpr;c.stroke();c.restore()}}
  demoFrame=requestAnimationFrame(animate)
 }
 demoFrame=requestAnimationFrame(animate)
}
function stageSide(s,i){
 const p=C.prompt(s),id=teamId(i);
 return '<section class="ol-side ol-team-'+i+'" data-side="'+i+'"><div class="ol-side-head"><b>'+name(id)+' <small lang="ko">'+koName(id)+'</small></b><span class="ol-team-medals">'+img('medal')+' '+medals[i]+'</span></div><div class="ol-prompt"><span data-prompt-en>'+esc(p.en)+'</span><span data-prompt-ko class="ol-ko" lang="ko">'+esc(p.ko)+'</span></div><div class="ol-canvas-wrap"><canvas class="ol-canvas" data-canvas="'+i+'" aria-label="'+name(id)+' '+esc(roundTitle)+'" tabindex="0"></canvas></div><div class="ol-stats"><span class="ol-accuracy"><b data-score>0</b> / '+plan.goal+'</span><div class="ol-progress" role="progressbar" aria-label="Correct actions" aria-valuemin="0" aria-valuemax="'+plan.goal+'" aria-valuenow="0"><i></i></div><span class="ol-mistakes">× <b data-errors>0</b> <span class="ol-ko" lang="ko">실수</span></span></div></section>'
}
function begin(){
 const ev=C.BY_ID[plan.id];view('game');paused=false;finishQueued=false;countdown=3;lastFrame=0;
 const label=practice?'Practice':sudden?'Sudden death':(match.at+1)+' / '+match.events.length;
 app.innerHTML='<section class="ol-gamefield ol-live"><div class="ol-eventbar"><div><b class="ol-round-num">'+label+'</b><small>'+esc(titleOf())+'</small></div><h2 class="ol-eventtitle">'+img(ev.id)+'<span>'+bi(ev.name,ev.ko)+'</span></h2><div><b class="ol-clock" id="ol-clock">'+plan.time+'</b><small>SECONDS <span lang="ko">초</span></small></div></div><div class="ol-boards">'+stations.map(stageSide).join('')+'</div><div class="ol-footer">'+bi(ev.how,ev.howKo)+'</div><div class="ol-countdown" id="ol-countdown"><div class="ol-count-card"><b>3</b><p>'+bi('Get ready!','준비하세요!')+'</p></div></div></section>';
 clock=$('ol-clock');canvases=[...app.querySelectorAll('canvas')];sideEls=[...app.querySelectorAll('.ol-side')];lastSounds=[{score:0,errors:0},{score:0,errors:0}];
 canvases.forEach((canvas,i)=>attach(canvas,i));renderFrame=requestAnimationFrame(frame);fx('tick');
}
function resolveRace(){
 if(mode!=='game'||finishQueued||countdown>0)return;
 const result=C.raceResult(stations);if(!result)return;
 finishQueued=true;cancelTouches();stations.forEach(updateSide);
 // Lock both halves in the same input handler or animation frame. No extra touches after victory.
 finishingTimer=setTimeout(()=>{if(mode==='game'&&finishQueued&&!paused)complete(false,result.winner)},270)
}
function attach(canvas,side){
 const handle=(event,kind)=>{if(mode!=='game'||paused||countdown>0||finishQueued)return;if(event.pointerType==='mouse'&&event.button!==0&&kind==='down')return;
  event.preventDefault();let s=stations[side],pos=R.point(canvas,event);
  if(kind==='down'){let ok=C.startInput(s,pos.x,pos.y,event.pointerId);if(ok){fx('tap');if(s.pressed)try{canvas.setPointerCapture(event.pointerId)}catch{}}}
  else if(kind==='move')C.moveInput(s,pos.x,pos.y,event.pointerId);
  else C.endInput(s,pos.x,pos.y,event.pointerId,kind==='cancel');
  resolveRace();
 };
 canvas.addEventListener('pointerdown',e=>handle(e,'down'),{passive:false});canvas.addEventListener('pointermove',e=>handle(e,'move'),{passive:false});canvas.addEventListener('pointerup',e=>handle(e,'up'),{passive:false});canvas.addEventListener('pointercancel',e=>handle(e,'cancel'),{passive:false});canvas.addEventListener('lostpointercapture',e=>{if(mode==='game'&&stations[side].pressed?.id===e.pointerId)C.endInput(stations[side],0,0,e.pointerId,true)});
 canvas.addEventListener('keydown',e=>{if(mode!=='game'||paused||countdown>0||finishQueued)return;const s=stations[side],i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);if(i<0)return;
  if(s.id==='penguin'){e.preventDefault();const d=C.DIRECTIONS[i];C.startInput(s,400,210,-1);C.endInput(s,400+d.x*105,210+d.y*105,-1)}
  if(s.id==='monkey'&&i<2){e.preventDefault();s.lane=C.clamp(s.lane+(i===0?-1:1),0,2)}
  resolveRace()
 })
}
function updateSide(s,i){
 const root=sideEls[i],p=C.prompt(s),en=root.querySelector('[data-prompt-en]'),ko=root.querySelector('[data-prompt-ko]');
 if(en.textContent!==p.en)en.textContent=p.en;if(ko.textContent!==p.ko)ko.textContent=p.ko;
 const sc=root.querySelector('[data-score]'),er=root.querySelector('[data-errors]'),bar=root.querySelector('.ol-progress');
 if(sc.textContent!==String(s.score)){sc.textContent=s.score;bar.setAttribute('aria-valuenow',String(s.score));bar.firstElementChild.style.width=(100*s.score/plan.goal)+'%'}
 if(er.textContent!==String(s.errors))er.textContent=s.errors;
 if(s.score>lastSounds[i].score)fx('good');if(s.errors>lastSounds[i].errors)fx('wrong');lastSounds[i]={score:s.score,errors:s.errors};
 R.draw(canvases[i],s);
}
function frame(now){
 if(mode!=='game')return;let dt=lastFrame?Math.min(.12,Math.max(0,(now-lastFrame)/1000)):0;lastFrame=now;
 if(!paused&&!finishQueued){
  if(countdown>0){let old=Math.ceil(countdown);countdown=Math.max(0,countdown-dt);let card=$('ol-countdown');if(Math.ceil(countdown)!==old){if(countdown===0){card.remove();fx('good')}else{card.querySelector('b').textContent=Math.ceil(countdown);fx('tick')}}for(let i=0;i<2;i++)R.draw(canvases[i],stations[i],{intro:true});}
  else{for(const s of stations)C.step(s,dt);const time=Math.max(0,Math.ceil(plan.time-Math.max(...stations.map(s=>s.elapsed))));if(clock.textContent!==String(time))clock.textContent=time;clock.classList.toggle('urgent',time<=5);stations.forEach(updateSide);resolveRace()}
 }
 renderFrame=requestAnimationFrame(frame);
}
function cancelTouches(){for(const s of stations){if(s.pressed)C.endInput(s,s.pressed.x,s.pressed.y,s.pressed.id,true)}}
function pause(){
 if(mode!=='game'||paused||finishQueued)return;paused=true;cancelTouches();$('ol-pause').innerHTML=bi('Resume','계속하기');const cover=document.createElement('div');cover.className='ol-pause-cover';cover.id='ol-pause-cover';cover.innerHTML='<section><h2>'+bi('Paused','일시 정지')+'</h2>'+button('Resume','계속하기','resume',true)+'</section>';app.querySelector('.ol-gamefield').append(cover)
}
function resume(){if(!paused)return;paused=false;lastFrame=0;$('ol-pause').innerHTML=bi('Pause','일시 정지');$('ol-pause-cover')?.remove()}
$('ol-pause').onclick=()=>paused?resume():pause();
$('ol-skip').onclick=()=>{if(['game','ready'].includes(mode)&&!finishQueued&&confirm('Skip this event? No medals will be awarded. / 이 경기를 건너뛸까요?'))complete(true,null)};
$('ol-end').onclick=()=>{if(tournament&&confirm('End tournament and show current standings? / 토너먼트를 종료할까요?'))final(true)};
function confetti(){return '<div class="ol-confetti" aria-hidden="true">'+Array.from({length:30},(_,i)=>'<i style="--x:'+((i*37.9)%100)+'%;--d:'+((i%7)*.1)+'s;--c:'+['#ffd56b','#86d496','#82c9ed','#e99ea9','#d4baef'][i%5]+'"></i>').join('')+'</div>'}
function complete(skipped,winner){
 if(!['game','ready'].includes(mode))return;cancelTouches();const ev=C.BY_ID[plan.id],zero=!skipped&&stations.every(s=>s.score===0),isTie=winner===null;
 const stats=stations.map(s=>({score:s.score,errors:s.errors,finishedAt:s.finishedAt}));
 if(!practice)T.record(tournament,match,ev.id,winner,{skip:skipped,zero,stats});
 else if(!skipped&&!zero){if(isTie){medals[0]++;medals[1]++}else medals[winner]++}
 const awards=i=>!skipped&&!zero&&(winner===i||isTie&&!sudden);
 view('ceremony');
 const title=skipped?['Event skipped','경기를 건너뛰었어요']:zero?['No medal this time','이번에는 메달이 없어요']:isTie?['Event drawn!','무승부!']:[name(teamId(winner))+' wins! ',koName(teamId(winner))+' 승리!'];
 if(!skipped&&!zero)fx('win');
 const reason=skipped?bi('No medal awarded.','메달을 받지 않아요.'):zero?bi('No successful actions.','성공한 동작이 없어요.'):isTie?bi(sudden?'Still tied — spin again!':'Both teams earn a medal.',sudden?'또 무승부 — 다시 뽑아요!':'두 팀 모두 메달을 받아요.'):bi(stations[winner].score>=plan.goal?'First to the finish!':'Time is up — best performance!',stations[winner].score>=plan.goal?'먼저 완료했어요!':'시간 종료 — 더 많이 성공했어요!');
 const podium=stations.map((s,i)=>'<div class="ol-podium ol-team-'+i+'"><div class="ol-podium-animal">'+img(ev.id)+ (awards(i)?img('medal','ol-won-medal'):'')+'</div><div class="ol-podium-info"><h3>'+bi(name(teamId(i)),koName(teamId(i)))+'</h3><p class="ol-perf">'+bi(skipped?'Skipped':s.score+' / '+plan.goal+' correct · '+s.errors+' mistakes',skipped?'건너뛰기':s.score+'개 성공 · 실수 '+s.errors+'회')+(s.score===plan.goal&&s.finishedAt!==null&&!skipped?'<span>'+s.finishedAt.toFixed(1)+'s</span>':'')+'</p><div class="ol-total">'+img('medal')+'<b>'+medals[i]+'</b></div></div></div>').join('');
 const next=practice?button('All events','전체 경기','showcase',true):match.decided?button('Match result','매치 결과','match-result',true):match.at>=match.events.length?button('Sudden death','연장전','sudden',true):button('Next event','다음 경기','next',true);
 app.innerHTML='<section class="ol-ceremony camp-always-ko"><h2>'+bi(...title)+'</h2><div class="ol-podiums">'+podium+'</div><footer class="ol-ceremony-foot">'+next+'<p>'+reason+'<span>'+bi(practice?'Practice complete.':'Next students, get ready!',practice?'연습 완료.':'다음 학생 준비하세요!')+'</span></p>'+(practice?button('Practise again','다시 연습','practice'):'<div></div>')+'</footer>'+(!skipped&&!zero?confetti():'')+'</section>';
}
function suddenScreen(){
 view('spin');sudden=true;const evs=C.EVENTS,eligible=new Set(T.spinOptions(match).map(e=>e.id));
 app.innerHTML='<section class="ol-spin camp-always-ko"><header><h2>'+bi('Sudden death!','연장전!')+'</h2><p>'+bi(name(match.a)+' '+match.medals[0]+' – '+match.medals[1]+' '+name(match.b),koName(match.a)+' 대 '+koName(match.b))+'</p></header><div class="ol-spin-body"><div class="ol-spin-strip">'+evs.slice(0,6).map(e=>'<div class="'+(eligible.has(e.id)?'':'unavailable')+'">'+img(e.id)+'</div>').join('')+'</div><div class="ol-flipbook" id="ol-flipbook">'+img('trophy')+'<h3>'+bi('Which event?','어떤 경기일까요?')+'</h3></div><div class="ol-spin-strip">'+evs.slice(6,12).map(e=>'<div class="'+(eligible.has(e.id)?'':'unavailable')+'">'+img(e.id)+'</div>').join('')+'</div></div><footer id="ol-spin-controls">'+button('Spin the events!','경기 뽑기','spin-now',true)+'<p>'+bi('Find out the event first. Then choose your best athlete.','경기를 뽑은 후 대표 선수를 정해요.')+'</p></footer></section>';
}
function spin(){
 if(mode!=='spin'||match.sudden)return;
 const id=T.spin(tournament,match),chosen=C.BY_ID[id],book=$('ol-flipbook'),controls=$('ol-spin-controls');controls.querySelector('button').disabled=true;
 let i=0,options=T.spinOptions(match).map(e=>e.id),r=C.rnd((seed+match.id+match.results.length*31)>>>0),seq=[];while(seq.length<24)seq.push(...C.shuffle(options,r));seq=seq.slice(0,24);seq.push(id);
 const flip=()=>{if(mode!=='spin')return;const e=C.BY_ID[seq[i]];book.innerHTML=img(e.id)+'<h3>'+bi(e.name,e.ko)+'</h3>';book.classList.remove('flipping');void book.offsetWidth;book.classList.add('flipping');fx(i===seq.length-1?'win':'tick');i++;
  if(i<seq.length){spinTimer=setTimeout(flip,i<16?70:90+(i-16)*30)}
  else{book.classList.add('chosen');controls.innerHTML=button('Nominate & ready','대표 선수 준비','nominate',true)+'<p>'+bi('Choose one student from each team for '+chosen.name+'.', '각 팀에서 대표 학생을 정해요.')+'</p>'}
 };flip()
}
function matchResult(){
 view('match-result');const m=match;
 app.innerHTML='<section class="ol-match-result camp-always-ko"><header><h2>'+bi(name(m.winner)+' wins the match!',koName(m.winner)+' 매치 승리!')+'</h2><p>'+bi(m.label,m.kind==='qualification'?'예선':'본선')+'</p></header><div class="ol-match-result-body"><div class="ol-match-panel"><div class="ol-match-versus">'+[m.a,m.b].map((id,i)=>'<div class="ol-match-team ol-team-'+i+'">'+img(id===m.winner?'trophy':'medal')+badge(id)+'<b>'+m.medals[i]+'</b></div>').join('')+'<b class="ol-vs">–</b></div><div class="ol-result-events">'+m.results.filter((r,i)=>!r.sudden||i===m.results.length-1).map(r=>'<div class="'+(r.skip?'skipped':r.winner===0?'blue':r.winner===1?'orange':'drawn')+'">'+img(r.ev)+'<span>'+esc(C.BY_ID[r.ev].name)+'</span><b>'+ (r.skip?'–':r.winner===null?'=':name(r.winner===0?m.a:m.b))+'</b></div>').join('')+'</div></div><aside class="ol-board"><h3>'+bi('Qualifying standings','예선 순위')+'</h3>'+table()+'</aside></div><footer>'+button('Continue tournament','토너먼트 계속','advance-match',true)+'<p>'+bi('Well played! Next teams, get ready.','잘했어요! 다음 팀 준비하세요.')+'</p></footer>'+confetti()+'</section>'
}
function final(early=false){
 view('final');
 const order=early?T.rank(tournament).map(a=>a.id):tournament.placements;
 const top=order[0],complete=!early&&tournament.finished;
 app.innerHTML='<section class="ol-final-ranking camp-always-ko"><header><h2>'+bi(complete?name(top)+' are the champions!':'Tournament standings',complete?koName(top)+' 우승!':'토너먼트 순위')+'</h2><p>'+bi(complete?'All teams placed.':'Tournament ended early.',complete?'모든 팀 순위 결정 완료.':'토너먼트가 종료되었어요.')+'</p></header><div class="ol-ranking-body"><div class="ol-winner-art">'+img('trophy')+'<h3>'+bi(complete?name(top):'Well played!',complete?koName(top):'잘했어요!')+'</h3></div><div class="ol-ranks">'+order.map((id,i)=>'<div class="ol-rank-row '+(i===0&&complete?'champion':'')+'"><strong>'+ (complete?T.ordinal(i+1):i+1)+'</strong>'+badge(id)+(i<3&&complete?img('medal'):'<span></span>')+'</div>').join('')+'</div></div><footer>'+button('Game settings','게임 설정','setup',true)+'<p>'+bi('Well done, athletes!','선수 여러분, 모두 잘했어요!')+'</p></footer>'+(complete?confetti():'')+'</section>'
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.setting){const k=b.dataset.setting,v=b.dataset.value;prefs[k]=['count','qualifiers'].includes(k)?Number(v):v;persist();if(mode==='preview')preview(selectedEvent);else setup();return}
 switch(b.dataset.action){
  case 'setup':setup();break;case 'guide':guide=0;tutorial();break;case 'guide-back':guide=Math.max(0,guide-1);tutorial();break;case 'guide-next':guide=Math.min(guides.length-1,guide+1);tutorial();break;
  case 'setup-plus':case 'setup-minus':{let id=Number(b.dataset.team);prefs.sizes[id]=C.clamp(prefs.sizes[id]+(b.dataset.action.endsWith('plus')?1:-1),1,12);persist();setup();break}
  case 'roster-plus':case 'roster-minus':{let id=Number(b.dataset.team);T.adjustSize(tournament,id,C.clamp(sizeOf(id)+(b.dataset.action.endsWith('plus')?1:-1),1,12));lobby();break}
  case 'showcase':showcase();break;case 'preview':preview(b.dataset.event);break;case 'start':start();break;case 'practice':start(true);break;
  case 'match-start':sudden=false;prepare(match.events[match.at]);break;case 'lock':locked(Number(b.dataset.side),b);break;case 'resume':resume();break;
  case 'next':if(mode==='ceremony'){sudden=false;prepare(match.events[match.at])}break;
  case 'sudden':suddenScreen();break;case 'spin-now':spin();break;case 'nominate':if(match.sudden)prepare(match.sudden);break;
  case 'match-result':matchResult();break;case 'advance-match':T.next(tournament);lobby();break;
 }
});
document.addEventListener('dragstart',e=>e.preventDefault());
const query=new URLSearchParams(location.search);if(query.get('showcase')==='1')showcase();else if(query.get('guide')==='1'){guide=0;tutorial()}else setup();
})();
