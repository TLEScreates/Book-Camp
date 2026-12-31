/* Original animated cardboard puppet-theatre prologue.
   A single deterministic timeline controls every actor, prop, speech bubble and cue.
   Nothing in the performance modifies campaign stats or the selected characters. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.TheatreIntro=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const A='../../../assets/dragon-dungeon/',T=A+'theatre/',G=A+'explore/stage-games/';
 const DURATION=86;
 const CLASSES=['knight','barbarian','archer','wizard','rogue','cleric','paladin','druid','bard','alchemist'];
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
 const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
 const lerp=(a,b,v)=>a+(b-a)*v;
 const cue=(start,end,en,ko,x=50,y=22.5,width=44,rig='string',speaker='',emote='normal')=>({start,end,en,ko,x,y,width,rig,speaker,emote});
 // New dialogue, using accessible book vocabulary. Nothing is spoken over it.
 const CUES=[
  cue(.9,4.8,"Dragon's Dungeon","드래곤의 던전",50,28,43,'string','','title'),
  cue(5.2,10.6,"My castle! My crown! What a lovely day!","내 성! 내 왕관! 정말 멋진 날이야!",31,22.5,46,'string','royal'),
  cue(11.0,15.7,"And the best thing here is… ME!","그리고 여기서 가장 멋진 건… 바로 나야!",69,22.5,45,'string','proud'),
  cue(16.9,21.0,"Nice castle. I'll take it!","멋진 성이네. 내가 가져갈게!",34,22.5,42,'string','dragon','shout'),
  cue(22.5,27.6,"Help! Not my hair!","살려 줘! 내 머리만은 안 돼!",34,22.5,35,'string','scared','shout'),
  cue(28.4,33.9,"My dress! My castle! Oh dear.","내 드레스! 내 성! 이런 세상에.",31,22.5,45,'string','royal'),
  cue(35.4,41.2,"A paper bag? Well, it will do!","종이봉투? 뭐, 이거라도 입어야지!",66,35.5,40,'stick','bag'),
  cue(41.8,47.4,"I need to save Ronald. But I need help.","로널드를 구해야 해. 하지만 도움이 필요해.",65,24,42,'string','bag'),
  cue(48.2,54.9,"Wait! YOU look like adventurers!","잠깐! 너희는 모험가들 같아!",33,22.6,46,'string','bag'),
  cue(55.4,61.1,"Will you help me rescue the prince?","나와 함께 왕자를 구해 줄래?",33,22.5,44,'string','bag'),
  cue(61.5,66.9,"Your reward is… adventure!","너희의 보상은… 모험이야!",63,23,44,'string','bag'),
  cue(67.5,74.2,"Castle, forest, caves, then the volcano.","성, 숲, 동굴, 그리고 화산!",50,22,53,'string','bag'),
  cue(74.7,81.8,"Find the keys. Work together. Let's go!","열쇠를 찾고 함께 힘을 모아! 출발!",65,23,46,'string','bag','shout'),
 ];
 // Independent cut-out scenery pieces, all tied to the stage rig — never a map board.
 const INTRO_PLACES=[
  ['Castle','성',T+'place-castle.webp'],
  ['Forest','숲',T+'place-forest.webp'],
  ['Caverns','동굴',T+'place-caverns.webp'],
  ['Volcano','화산',T+'place-volcano.webp']
 ];
 const SCENERY_X=[32,49.3,66.6,83.9];
 const SCENERY_Y=[75.2,75.2,75.2,75.2];
 function hangingTrack(i,start,end){
  const x=SCENERY_X[i],y=SCENERY_Y[i],tilt=i%2===0?-1.4:1.4;
  return [[0,x,-40,tilt,1],[start,x,-40,tilt,1],
   [start+1.15,x,y+1.1,-tilt*2.1,1],[start+1.8,x,y,tilt,1],[end,x,y,tilt,1],
   [end+1.1,x,-40,-tilt,1]];
 }
 // Frame: [seconds, x%, bottom y%, rotation in degrees, scale].
 // Each track is composed of hand-puppet poses rather than a walking cycle.
 const TRACKS={
  castle:[[0,50,78,0,1],[18.4,50,78,0,1],[19.2,49,78,-3,1],[19.55,51,78,5,1],[20,50,78,-8,1],[21.2,43,79,-19,1],[23.1,30,115,-63,.94],[86,30,115,-63,.94]],
  rubble:[[0,48,120,0,1],[22.8,48,120,0,1],[24.0,48,78.7,0,1],[24.35,48,80,0,1],[66.1,48,80,0,1],[67.1,48,126,0,1],[86,48,126,0,1]],
  royal:[[0,27,126,-12,1],[3.5,27,126,-12,1],[4.6,26,79,4,1],[5.1,26,80,0,1],[10.4,26,79,-4,1],[11.1,27,80,2,1],[15.8,27,80,0,1],[17,21,80,-17,1],[18.5,20,79,5,1],[20.6,19,83,-22,1],[22.5,25,84,9,1],[27.8,28,79,-6,1],[29.1,25,80,4,1],[32.8,25,80,0,1],[34.4,25,124,-12,1],[86,25,124,-12,1]],
  proud:[[0,74,128,12,1],[5.5,74,128,12,1],[6.6,73,80,-5,1],[10.3,72,80,5,1],[12.0,71,80,-10,1],[14.8,71,80,7,1],[16.3,73,80,0,1],[17.1,73,124,7,1],[86,73,124,7,1]],
  scared:[[0,73,124,7,1],[16.4,73,124,7,1],[17.3,73,80,0,1],[19.5,76,80,-12,1],[21.5,75,69,17,1],[23.7,78,62,-17,.96],[25.3,84,48,18,.9],[27.4,106,25,30,.68],[28.1,121,8,30,.6],[86,121,8,30,.6]],
  dragon:[[0,121,35,18,1],[15.3,121,35,18,1],[16.8,69,66,-8,1],[18.2,67,70,5,1],[19.6,65,67,-6,1],[21.6,67,66,4,1],[23.7,72,59,-5,1],[25.3,82,45,6,.93],[27.6,116,24,16,.8],[28.0,124,8,21,.72],[86,124,8,21,.72]],
  fire1:[[0,38,-20,-10,1],[18.8,38,-20,-10,1],[20,38,76,-5,1],[21,37,72,8,1],[25.5,38,79,-8,1],[27.7,38,-20,5,1],[86,38,-20,5,1]],
  fire2:[[0,54,-20,7,1],[19.3,54,-20,7,1],[20.6,54,76,9,1],[21.7,55,73,-9,1],[26.3,54,80,7,1],[28.3,54,-20,-5,1],[86,54,-20,-5,1]],
  fire3:[[0,47,-20,7,1],[19.8,47,-20,7,1],[21,47,68,-4,1],[22.2,47,74,7,1],[26.4,47,75,-7,1],[28.3,47,-20,7,1],[86,47,-20,7,1]],
  smoke:[[0,49,-32,-9,1],[20.7,49,-32,-9,1],[22.4,47,62,-12,1],[25.1,48,55,7,1],[28.5,49,-32,8,1],[86,49,-32,8,1]],
  bagprop:[[0,51,-25,0,1],[30.9,51,-25,0,1],[32.25,51,66,-7,1],[33.1,50,65,7,1],[34.2,35,78,-15,.95],[35.2,35,121,7,.95],[86,35,121,7,.95]],
  bag:[[0,27,126,-10,1],[34.4,27,126,-10,1],[35.3,28,81,7,1],[36.1,28,80,0,1],[40.5,28,80,-4,1],[41.9,31,80,3,1],[46.4,36,80,-6,1],[47.8,43,80,10,1],[48.7,60,80,-4,1],[53.9,61,80,4,1],[55.1,62,80,-8,1],[61,62,80,3,1],[61.6,40,80,-6,1],[66.3,39,80,0,1],[67.5,17,81,-5,.86],[74.1,17,81,6,.86],[75.0,38,80,-8,1],[80.8,40,80,9,1],[82.0,42,125,10,1],[86,42,125,10,1]],
 };
 for(let i=0;i<INTRO_PLACES.length;i++)TRACKS['place'+i]=hangingTrack(i,66.7+i*.55,73.9+i*.07);
 const ACTORS=[
  ['castle',G+'forest-castle.webp',46,1,false],['rubble',A+'explore/rubble.webp',16,1,false],
  ['royal',T+'elizabeth-royal.webp',43,4,false],['proud',T+'ronald-proud.webp',42,4,false],
  ['scared',T+'ronald-scared.webp',39,6,false],['dragon',A+'paper/enemy-dragon.webp',53,5,true],
  ['fire1',G+'forest-fire.webp',31,3,true],['fire2',G+'forest-fire.webp',37,3,true],['fire3',G+'forest-fire.webp',25,3,true],
  ['smoke',A+'explore/mountain-smoke.webp',24,3,true],
  ['bagprop',G+'forest-bag.webp',19,5,true],['bag',T+'elizabeth-bag.webp',43,4,false],
  ...INTRO_PLACES.map((a,i)=>['place'+i,a[2],34,8,true]),
 ];
 const SFX=[{t:.3,k:'curtain'},{t:4.5,k:'pop'},{t:6.6,k:'pop'},{t:11.2,k:'tap'},{t:15.9,k:'swoosh'},{t:16.65,k:'roar'},{t:17.25,k:'pop'},{t:19.2,k:'thump'},{t:20.1,k:'rustle'},{t:21.2,k:'thump'},{t:22.9,k:'crash'},{t:26.1,k:'swoosh'},{t:28.1,k:'tap'},{t:32.15,k:'rustle'},{t:34.1,k:'rustle'},{t:35.3,k:'pop'},{t:47.7,k:'swoosh'},{t:48.4,k:'pop'},{t:54.9,k:'tap'},{t:61.5,k:'tap'},{t:67.4,k:'rustle'},{t:67.85,k:'pop'},{t:68.4,k:'pop'},{t:68.95,k:'pop'},{t:69.5,k:'pop'},{t:74.25,k:'swoosh'},{t:82.0,k:'curtain'}];
 const MARKS=[
  {start:15.65,end:18.25,x:21,y:46,txt:'!',kind:'shock'},
  {start:21.65,end:24.15,x:45,y:46,txt:'CRASH!',kind:'crash'},
  {start:30.2,end:32.15,x:39,y:47,txt:'?',kind:'idea'},
  {start:47.6,end:49.8,x:70,y:44,txt:'!',kind:'idea'}
 ];
 function sample(track,t) {
   if(t<=track[0][0])return track[0].slice(1);
   for(let i=1;i<track.length;i++){
     const a=track[i-1],b=track[i];
     if(t<=b[0]){
       const u=ease((t-a[0])/(b[0]-a[0]));
       return a.slice(1).map((v,j)=>lerp(v,b[j+1],u));
     }
   }
   return track[track.length-1].slice(1);
 }
 function speechAt(t){return CUES.find(c=>t>=c.start&&t<c.end)||null;}
 function stateAt(t) {
   t=clamp(t,0,DURATION);
   const cue=speechAt(t);
   const poses={};
   for(const [id,track] of Object.entries(TRACKS)){
     const p=sample(track,t);
     // A tiny wobble around the wooden peg sells the hand-operated effect.
     const speaking=cue?.speaker===id;
     if(speaking){p[2]+=Math.sin(t*12)*2.5;p[1]-=Math.abs(Math.sin(t*9))*.32;}
     if(id.startsWith('fire')&&p[1]>0)p[2]+=Math.sin(t*4+Number(id.slice(-1)))*5;
     if(id==='dragon'&&p[0]<110&&t<28)p[2]+=Math.sin(t*6)*2;
     if(id.startsWith('place')&&p[1]>25)p[2]+=Math.sin(t*2.2+Number(id.slice(-1)))*1.05;
     poses[id]=p;
   }
   return {t,cue,poses,curtain:t<3.4?ease((t-.15)/3.25):t>=81.9?1-ease((t-81.9)/3.55):1,
     dusk:ease((t-19.2)/2.7)*(1-.66*ease((t-28.1)/4)),
     mark:MARKS.find(m=>t>=m.start&&t<m.end)||null};
 }

 // Act II: the very same stage and audience, with a physically changed set.
 const FOREST_DURATION=34;
 const MOB_IDS=['zombie','skeleton','spider','troll','ghost','golem','sorcerer'];
 const FOREST_CUES=[
  cue(1.25,4.15,'Castle complete!','성 탐험 완료!',50,26,42,'string','','title'),
  cue(4.4,8.25,'We did it! One dungeon down!','해냈어! 던전 하나를 끝냈어!',32,22.5,46,'string','bag'),
  cue(9.65,12.95,"…Let's leave.","…여기서 나가자.",31,23,34,'string','bag'),
  cue(16.5,19.35,'I’m still waiting!','나 아직 기다리고 있어!',33,23,37,'string','scared','shout'),
  cue(20.05,23.35,'Hey! Come back!','이봐! 돌아와!',33,23,35,'string','bag','shout'),
  cue(24.0,27.2,'What was that?','저게 뭐지?',33,23,34,'string','bag'),
  cue(27.7,31.25,'You go first.','너희가 먼저 가.',57,35,32,'stick','bag')
 ];
 const FOREST_TRACKS={
  castle:[[0,53,80,0,1],[9.5,53,80,0,1],[9.8,53,80,2,1],[10.25,52.7,80,-1,1],[12.9,53,80,0,1],[15.15,53,-43,-4,1],[34,53,-43,-4,1]],
  rubble:[[0,53,80,0,1],[12.9,53,80,0,1],[15,53,-39,0,1],[34,53,-39,0,1]],
  bag:[[0,26,125,-9,1],[3.15,26,80,6,1],[4,26,80,0,1],[6.0,26,77,-6,1],[6.4,26,80,0,1],[8.35,27,80,0,1],[9.0,25,80,-10,1],[9.55,24,80,-12,1],[10.4,26,80,3,1],[12.9,26,80,-4,1],[14.5,24,81,0,1],[16.15,25,80,-2,1],[18.9,27,80,6,1],[20.05,32,80,-5,1],[22.7,35,80,4,1],[23.75,37,80,-5,1],[25.5,40,80,9,1],[27.0,35,80,-6,1],[28.0,27,80,4,1],[31.6,27,80,-2,1],[33.6,27,124,-5,1]],
  monster:[[0,76,124,0,1],[2.1,76,124,0,1],[3.55,76,80,-4,1],[4.55,76,79,5,1],[5.25,76,80,-10,1],[6.4,77,86,83,.95],[6.85,80,88,90,.95],[7.75,90,112,95,.92],[9,113,126,95,.92],[34,113,126,95,.92]],
  stone:[[0,42,-28,-5,1],[8.4,42,-28,-5,1],[8.9,42,77,-16,1],[9.13,43,71,17,1],[9.52,44,80,-6,1],[12.9,44,80,-6,1],[15.0,44,-35,3,1],[34,44,-35,3,1]],
  tree1:[[0,17,-42,0,1],[13.3,17,-42,0,1],[15.3,17,81,4,1],[15.8,16,79,-3,1],[16.4,16,80,0,1],[34,16,80,0,1]],
  tree2:[[0,87,-45,0,1],[13.8,87,-45,0,1],[15.95,87,80,-4,1],[16.4,88,79,2,1],[34,88,80,0,1]],
  mushroom1:[[0,47,-35,0,1],[14,47,-35,0,1],[15.9,47,80,-7,1],[16.35,47,80,4,1],[16.8,47,80,0,1],[34,47,80,0,1]],
  mushroom2:[[0,57,-33,0,1],[14.4,57,-33,0,1],[16.1,57,80,6,1],[16.5,57,80,-4,1],[17,57,80,0,1],[34,57,80,0,1]],
  bush:[[0,77,-44,0,1],[14.3,77,-44,0,1],[16.25,77,80,4,1],[16.8,77,80,-2,1],[23.5,77,80,0,1],[24.15,77,80,-4,1],[24.65,77,80,4,1],[25.1,77,80,0,1],[27.0,77,80,0,1],[27.3,77,79,-4,1],[27.6,77,80,0,1],[34,77,80,0,1]],
  bird:[[0,46,-30,0,1],[14.7,46,-30,0,1],[16.0,46,52,-10,1],[17.0,49,49,8,1],[19.0,46,48,-8,1],[20.0,44,42,-13,1],[22.25,38,-28,-20,1],[34,38,-28,-20,1]],
  dragon:[[0,126,19,10,.85],[15.8,126,19,10,.85],[17.0,71,68,-8,.88],[18.2,70,67,2,.88],[19.35,72,65,-4,.88],[20.8,84,45,9,.84],[22.75,126,15,19,.73],[34,126,15,19,.73]],
  scared:[[0,126,28,15,.76],[15.8,126,28,15,.76],[17.0,76,77,10,.76],[18.2,75,76,-6,.76],[19.35,77,74,6,.76],[20.8,89,57,14,.71],[22.75,130,27,24,.62],[34,130,27,24,.62]],
  eyes:[[0,77,128,0,1],[23.45,77,128,0,1],[23.9,77,77,0,1],[24.7,77,60,-4,1],[25.4,77,59,2,1],[26.45,77,60,0,1],[27.15,77,75,0,1],[34,77,75,0,1]]
 };
 const FOREST_MARKS=[
  {start:6.0,end:7.45,x:76,y:43,txt:'!',kind:'shock'},
  {start:8.85,end:9.7,x:42,y:47,txt:'BONK!',kind:'crash'},
  {start:24.45,end:26.05,x:54,y:46,txt:'?',kind:'idea'}
 ];
 const FOREST_SFX=[{t:.35,k:'curtain'},{t:3.5,k:'pop'},{t:6.3,k:'thump'},{t:8.9,k:'thump'},{t:9.15,k:'tap'},{t:13.05,k:'rustle'},{t:15.25,k:'swoosh'},{t:16.25,k:'pop'},{t:17,k:'swoosh'},{t:20.25,k:'swoosh'},{t:24.12,k:'rustle'},{t:24.65,k:'pop'},{t:27.25,k:'rustle'},{t:31.65,k:'curtain'}];
 const forestBg=G+'forest-clearing-background.webp';
 const forestBaseActors=[
  ['castle',G+'forest-castle.webp',45,1,true],
  ['rubble',A+'explore/rubble.webp',11,2,true],
  ['stone',G+'forest-rock.webp',10,4,true],
  ['tree1',G+'forest-tree.webp',53,1,true],
  ['tree2',G+'forest-tree.webp',49,1,true],
  ['mushroom1',G+'forest-mushroom-red.webp',18,3,true],
  ['mushroom2',G+'forest-mushroom-purple.webp',14,3,true],
  ['eyes',null,6,5,false],
  ['bush',T+'forest-bush.webp',23,6,true],
  ['bird',G+'forest-bird.webp',17,3,true],
  ['bag',T+'elizabeth-bag.webp',43,4,false],
  ['dragon',A+'paper/enemy-dragon.webp',51,7,true],
  ['scared',T+'ronald-scared.webp',36,8,true]
 ];
 // A castle doesn't necessarily contain a mini-boss in shorter campaigns.
 // Use its actual defeated boss if present; otherwise the last won regular fight.
 // Never depict a monster as defeated when Emma chose to skip every encounter.
 function floorVictoryMonster(s,floor){
  const results=(s?.run?.results||[]).filter(r=>r.floor===floor&&r.kind==='combat'&&r.status==='win'&&MOB_IDS.includes(r.id));
  const boss=(s?.floorNumber==null||s.floorNumber===floor?s?.exitBoss:null)||s?.campaign?.[floor-1]?.boss;
  return results.find(r=>r.id===boss)?.id||results.at(-1)?.id||null;
 }
 function castleVictoryMonster(s){return floorVictoryMonster(s,1)}
 function forestVictoryMonster(s){return floorVictoryMonster(s,2)}
 function castleScene(monster){
  const chosen=MOB_IDS.includes(monster)?monster:null;
  const actors=[...forestBaseActors,...(chosen?[['monster',A+'paper/enemy-'+chosen+'.webp',39,5,false]]:[])];
  return {type:'castle',duration:FOREST_DURATION,actors,score:T+'forest-score.mp3',background:forestBg,sfx:FOREST_SFX.filter(x=>chosen||x.t!==6.3),state:t=>castleStateAt(t,chosen)};
 }
 function castleStateAt(t,monster){
  t=clamp(t,0,FOREST_DURATION);
  const cue=FOREST_CUES.find(c=>t>=c.start&&t<c.end)||null,poses={};
  for(const [id,track] of Object.entries(FOREST_TRACKS)){
   if(id==='monster'&&!MOB_IDS.includes(monster))continue;
   const p=sample(track,t);
   if(cue?.speaker===id){p[2]+=Math.sin(t*12)*2.5;p[1]-=Math.abs(Math.sin(t*9))*.32;}
   if((id.startsWith('tree')||id==='bird')&&p[1]>0)p[2]+=(id==='bird'?5:1.3)*Math.sin(t*(id==='bird'?4:1.8));
   poses[id]=p;
  }
  return {t,cue,poses,curtain:t<3.25?ease((t-.15)/3.1):t>=31.6?1-ease((t-31.6)/2):1,
   forest:ease((t-13.15)/2.65),dusk:.18*ease((t-13.9)/2.5),
   blink:(t>25.6&&t<25.8)?0.14:1,
   mark:FOREST_MARKS.find(m=>t>=m.start&&t<m.end&&(m.start!==6||MOB_IDS.includes(monster)))||null,
   reacting:t>5.8&&t<10.4||t>16.5&&t<22.8||t>24&&t<27.7};
 }


 // Act III: a woodland ovation, a swarm of bats and a ridiculously chatty echo.
 const CAVERN_DURATION=38;
 const CAVERN_CUES=[
  cue(1.2,4.15,'Forest complete!','숲 탐험 완료!',50,26,42,'string','','title'),
  cue(4.4,8.15,'We made it through the forest!','숲을 무사히 지나왔어!',32,22.5,47,'string','bag'),
  cue(8.75,12.05,"That doesn't look scary at all…",'전혀 무서워 보이지 않는데…',31,22.5,47,'string','bag'),
  cue(17.95,20.05,'Hello?','안녕?',31,23,29,'string','bag'),
  cue(25.25,28.8,'Ronald: Is anyone coming?','로널드: 아무도 안 와?',64,22.5,44,'string','','shout'),
  cue(29.2,33.1,'Try not to break anything.','아무것도 부수지 않도록 조심해.',32,23,44,'string','bag'),
  cue(34.0,35.65,'Oops.','이런.',55,35,26,'stick','bag')
 ];
 const CAVERN_TRACKS={
  tree:[[0,78,80,0,1],[4.15,78,80,0,1],[5,78,79,-2,1],[5.6,78,80,2,1],[6.4,78,79,-2,1],[7.5,78,80,0,1],[13.4,78,80,0,1],[15.75,78,-44,3,1],[38,78,-44,3,1]],
  branchL:[[0,69,69,-52,.01],[3.8,69,69,-52,.01],[4.7,69,69,-42,1],[5.15,69,69,8,1],[5.65,69,69,-42,1],[6.12,69,69,8,1],[6.62,69,69,-42,1],[7.08,69,69,8,1],[7.65,69,69,-42,1],[13.4,69,69,-42,1],[15.75,69,-55,-38,1],[38,69,-55,-38,1]],
  branchR:[[0,87,69,52,.01],[3.8,87,69,52,.01],[4.7,87,69,42,1],[5.15,87,69,-8,1],[5.65,87,69,42,1],[6.12,87,69,-8,1],[6.62,87,69,42,1],[7.08,87,69,-8,1],[7.65,87,69,42,1],[13.4,87,69,42,1],[15.75,87,-55,38,1],[38,87,-55,38,1]],
  bush1:[[0,12,80,0,.78],[13.2,12,80,0,.78],[15.45,12,-45,3,.78],[38,12,-45,3,.78]],
  mushroom:[[0,86,80,0,1],[13.45,86,80,0,1],[16.0,86,-36,5,1],[38,86,-36,5,1]],
  monster:[[0,53,128,9,1],[2.0,53,128,9,1],[3.65,53,80,-5,1],[4.85,53,80,5,1],[5.7,53,80,-9,1],[6.45,56,87,82,.95],[6.95,58,89,93,.95],[8.0,61,126,94,.90],[38,61,126,94,.90]],
  cave:[[0,54,126,0,1],[7.3,54,126,0,1],[8.65,56,80,3,1],[9.15,56,80,0,1],[13.55,56,80,0,1],[16.3,56,-41,-3,1],[38,56,-41,-3,1]],
  bag:[[0,26,126,-8,1],[2.7,26,126,-8,1],[3.8,26,80,4,1],[4.3,26,80,0,1],[6.0,27,78,-4,1],[7.0,27,80,3,1],[8.3,31,80,6,1],[10.6,33,80,-1,1],[11.85,33,80,5,1],[12.3,29,82,-17,1],[12.65,26,80,-9,1],[13.5,27,80,2,1],[16.8,27,80,0,1],[18.0,28,80,6,1],[20.1,28,80,-3,1],[21.6,29,80,5,1],[22.7,29,80,-5,1],[24.2,28,80,0,1],[25.25,31,80,8,1],[27.0,31,80,-6,1],[28.7,28,80,2,1],[29.2,28,80,-4,1],[31.7,28,80,5,1],[33.2,27,80,-8,1],[33.65,25,82,-15,1],[34.2,27,80,0,1],[35.65,27,80,-4,1],[37.7,27,124,-8,1]],
  bat1:[[0,56,70,0,0],[11.65,56,70,0,0],[11.9,56,63,-7,.65],[12.3,46,49,-18,.82],[12.95,29,30,-7,1],[13.65,-18,8,-16,1],[38,-18,8,-16,1]],
  bat2:[[0,56,70,0,0],[11.95,56,70,0,0],[12.18,56,64,4,.55],[12.6,64,49,13,.72],[13.15,81,33,6,.92],[14.1,125,9,19,1],[38,125,9,19,1]],
  bat3:[[0,56,70,0,0],[12.2,56,70,0,0],[12.45,56,64,0,.48],[12.85,54,47,-7,.62],[13.4,58,26,10,.8],[14.05,62,-27,4,.85],[38,62,-27,4,.85]],
  stalactites:[[0,50,-42,0,1],[14.15,50,-42,0,1],[16.6,50,38,-1,1],[17.1,50,38,0,1],[38,50,38,0,1]],
  crystalL:[[0,12,126,0,1],[14.9,12,126,0,1],[16.6,12,80,-4,1],[17.14,12,80,0,1],[38,12,80,0,1]],
  crystalSmall:[[0,53,126,0,1],[15.15,53,126,0,1],[17.0,53,80,4,1],[17.45,53,80,0,1],[38,53,80,0,1]],
  crystalRight:[[0,90,126,0,1],[15.3,90,126,0,1],[17.4,90,80,3,1],[17.7,90,80,0,1],[38,90,80,0,1]],
  crystalBig:[[0,76,126,0,1],[14.6,76,126,0,1],[17.0,76,80,-4,1],[17.5,76,80,0,1],[29.15,76,80,0,1],[32.8,76,80,0,1],[33.13,77,81,12,1],[33.75,70.5,74,85,1],[34.05,70.5,74,90,1],[38,70.5,74,90,1]]
 };
 const CAVERN_MARKS=[
  {start:5.75,end:7.3,x:52,y:43,txt:'!',kind:'shock'},
  {start:12.05,end:13.65,x:23,y:43,txt:'!',kind:'shock'},
  {start:28.8,end:29.65,x:40,y:45,txt:'?',kind:'idea'},
  {start:33.55,end:34.45,x:72,y:43,txt:'CLUNK!',kind:'crash'}
 ];
 const CAVERN_SFX=[{t:.35,k:'curtain'},{t:3.65,k:'pop'},{t:5.15,k:'tap'},{t:6.12,k:'tap'},{t:6.5,k:'thump'},{t:7.08,k:'tap'},{t:8.55,k:'pop'},{t:11.95,k:'swoosh'},{t:12.3,k:'swoosh'},{t:12.65,k:'swoosh'},{t:13.8,k:'rustle'},{t:15.4,k:'swoosh'},{t:16.6,k:'pop'},{t:17.3,k:'pop'},{t:20.1,k:'echo'},{t:21.3,k:'echo'},{t:22.5,k:'echo'},{t:25.25,k:'pop'},{t:29.4,k:'rustle'},{t:31.4,k:'rustle'},{t:33.7,k:'crash'},{t:35.8,k:'curtain'}];
 const cavernBg=G+'cavern-chamber-background.webp';
 const cavernBaseActors=[
  ['tree',G+'forest-tree.webp',48,2,true],
  ['branchL',T+'forest-clap-branch.webp',9,5,false],
  ['branchR',T+'forest-clap-branch.webp',9,5,false],
  ['bush1',T+'forest-bush.webp',14,2,true],
  ['mushroom',G+'forest-mushroom-purple.webp',15,3,true],
  ['cave',G+'cave.webp',45,2,true],
  ['bag',T+'elizabeth-bag.webp',43,4,false],
  ['bat1',T+'cavern-bat.webp',15,7,true],
  ['bat2',T+'cavern-bat.webp',13,7,true],
  ['bat3',T+'cavern-bat.webp',12,7,true],
  ['stalactites',A+'explore/cavern-stalactites.webp',28,2,true],
  ['crystalL',G+'cavern-crystal-blue.webp',29,3,false],
  ['crystalSmall',G+'cavern-crystal-green.webp',15,3,false],
  ['crystalRight',G+'cavern-crystal-blue.webp',22,3,false],
  ['crystalBig',G+'cavern-crystal-purple.webp',36,5,false]
 ];
 function cavernScene(monster){
  const chosen=MOB_IDS.includes(monster)?monster:null;
  const actors=[...cavernBaseActors,...(chosen?[['monster',A+'paper/enemy-'+chosen+'.webp',39,5,false]]:[])];
  return {type:'cavern',duration:CAVERN_DURATION,actors,score:T+'cavern-score.mp3',startBackground:forestBg,background:cavernBg,echo:true,
   sfx:CAVERN_SFX.filter(x=>chosen||x.t!==6.5),state:t=>cavernStateAt(t,chosen)};
 }
 const ECHO_CARDS=[
  {start:20.15,end:22.7,x0:30,x1:43,y:27,scale:1},
  {start:21.30,end:24.0,x0:56,x1:66,y:42,scale:.82},
  {start:22.5,end:25.0,x0:76,x1:85,y:28,scale:.64}
 ];
 function cavernStateAt(t,monster){
  t=clamp(t,0,CAVERN_DURATION);
  const cue=CAVERN_CUES.find(c=>t>=c.start&&t<c.end)||null,poses={};
  for(const [id,track] of Object.entries(CAVERN_TRACKS)){
   if(id==='monster'&&!MOB_IDS.includes(monster))continue;
   const p=sample(track,t);
   if(cue?.speaker===id){p[2]+=Math.sin(t*12)*2.5;p[1]-=Math.abs(Math.sin(t*9))*.32;}
   if(id.startsWith('bat')&&p[1]>0&&p[1]<95){p[2]+=Math.sin(t*18+Number(id.slice(-1)))*9;p[1]+=Math.sin(t*15+Number(id.slice(-1)))*1.15;}
   if(id==='tree'&&t>4.5&&t<7.6)p[2]+=Math.sin(t*12)*1.8;
   if(id==='crystalBig'&&t>29.15&&t<33.06){let intensity=ease((t-29.15)/3.9);p[2]+=Math.sin(t*20)*(2+intensity*7);p[0]+=Math.sin(t*22)*(.2+intensity*.8);}
   poses[id]=p;
  }
  const echoes=ECHO_CARDS.map(c=>{
   if(t<c.start||t>=c.end)return null;
   const u=(t-c.start)/(c.end-c.start),a=ease((t-c.start)/.23),b=ease((c.end-t)/.38);
   return {x:lerp(c.x0,c.x1,ease(u)),y:c.y-7*(1-a)-5*(1-b),scale:c.scale*(.85+.15*a),rot:Math.sin(u*Math.PI*2)*9,alpha:Math.min(a,b)};
  });
  return {t,cue,poses,echoes,curtain:t<3.25?ease((t-.15)/3.1):t>=35.75?1-ease((t-35.75)/2):1,
   forest:ease((t-13.9)/3.2),dusk:.08*ease((t-14.5)/2.3),
   shimmer:t>=17.0&&t<33.4?(.5+.5*Math.sin(t*2.8)):0,
   mark:CAVERN_MARKS.find(m=>t>=m.start&&t<m.end&&(m.start!==5.75||MOB_IDS.includes(monster)))||null,
   reacting:t>4.5&&t<7.4||t>11.8&&t<14.1||t>20&&t<25||t>32.8&&t<35.2};
 }


 // Act IV: the mountain reveal and the four final trials, before the dragon fight.
 const VOLCANO_DURATION=48;
 const VOLCANO_TRIALS=[
  ['Windy Bridge','바람 부는 다리',T+'trial-windy-bridge.webp'],
  ['Burning Gate','불타는 문',T+'trial-burning-gate.webp'],
  ['Lava Stones','용암 디딤돌',T+'trial-lava-stones.webp'],
  ['Trial of Memories','기억의 시험',T+'trial-memories.webp']
 ];
 const TRIAL_LAYERS=['trial-windy-bridge-base.webp','trial-windy-cloud-left.webp','trial-windy-cloud-right.webp','trial-burning-firelight.webp'].map(x=>T+x);
 const VOLCANO_CUES=[
  cue(1.2,4.0,'Caverns complete!','동굴 탐험 완료!',50,26,44,'string','','title'),
  cue(4.25,8.25,'We made it! One more to go!','해냈어! 이제 하나만 남았어!',31,22,45,'string','bag'),
  cue(13.0,16.75,"The dragon’s mountain!",'드래곤의 산이야!',34,22,44,'string','bag'),
  cue(17.65,21.0,'Ronald: What took you so long?!','로널드: 왜 이렇게 늦었어?!',31,21.5,46,'string','scared','shout'),
  cue(21.5,25.25,'You think you can defeat ME?','너희가 나를 이길 수 있다고?',31,21.5,46,'string','dragon','shout'),
  cue(26.05,29.45,'Oh… that was mine.','어… 내 것이었는데.',33,22,39,'string','dragon'),
  cue(30.3,34.05,"We can’t give up now!",'이제 포기할 수 없어!',58,25,46,'string','bag'),
  cue(34.35,38.0,'Together, we can do this!','함께라면 할 수 있어!',58,25,48,'string','bag'),
  cue(38.55,44.55,'Four final trials. Then we face the dragon!','마지막 네 가지 시험! 그리고 드래곤과 맞서자!',50,21,58,'string','bag','shout')
 ];
 const VOLCANO_TRACKS={
  stalactites:[[0,50,36,0,1],[8.45,50,36,0,1],[11.0,50,-46,2,1]],
  crystalL:[[0,13,80,0,1],[8.3,13,80,0,1],[11.8,13,-40,-5,1]],
  crystalBig:[[0,84,80,0,1],[8.7,84,80,0,1],[11.9,84,-42,5,1]],
  crystalSmall:[[0,66,80,0,1],[8.4,66,80,0,1],[11.7,66,-40,2,1]],
  bag:[[0,26,125,-9,1],[2.75,26,125,-9,1],[3.85,26,80,5,1],[4.3,26,80,0,1],[5.65,26,77,-3,1],[6.2,26,80,4,1],[6.65,22,81,-16,1],[7.3,24,80,5,1],[8.4,27,80,0,1],[12.85,24,80,0,1],[16.55,22,80,-6,1],[17.6,17,80,-8,.94],[21.3,17,80,2,.94],[23.8,16,80,-10,.94],[25.4,15,80,-15,.94],[26.1,18,80,1,.94],[29.5,20,80,-2,.94],[30.3,35,80,5,1],[34.0,35,80,-3,1],[35.8,33,80,4,1],[37.4,14,80,-4,.78],[38.55,14,80,3,.78],[44.7,14,80,-2,.78],[46.8,14,124,-10,.78]],
  monster:[[0,55,126,0,1],[2.65,55,126,0,1],[3.8,55,80,-6,1],[4.7,54,80,6,1],[5.7,53,80,-8,1],[6.35,51,82,-76,.96],[6.8,47,91,-89,.95],[7.75,40,126,-95,.95]],
  cloudL:[[0,22,-28,0,1],[11.5,22,-28,0,1],[14.0,22,33,-4,1],[45,22,33,-4,1]],
  cloudR:[[0,84,-27,0,1],[12.05,84,-27,0,1],[14.45,84,35,4,1],[45.5,84,35,4,1]],
  lightning:[[0,65,-45,0,1],[14.65,65,-45,-4,1],[15.25,65,54,4,1],[15.9,65,52,-3,1],[16.5,65,-45,5,1],[43.9,83,-45,5,1],[44.65,83,55,-5,1],[45.35,83,52,5,1],[46.0,83,-45,-2,1]],
  dragon:[[0,73,-40,8,1],[15.65,73,-40,8,1],[17.25,73,80,-4,1],[18.0,73,79,2,1],[21.5,73,80,-3,1],[23.55,72,80,-8,1],[24.5,73,80,-4,1],[25.4,73,79,6,1],[26.3,73,80,-3,1],[28.95,73,80,3,1],[30.1,73,-47,7,1],[48,73,-47,7,1]],
  scared:[[0,42,-37,0,1],[15.95,42,-37,0,1],[17.45,42,74,-5,1],[18.15,41,75,5,1],[20.9,42,74,-4,1],[21.5,42,74,0,1],[24.0,41,74,4,1],[25.0,41,74,-4,1],[28.95,42,74,4,1],[30.2,42,-37,-5,1]],
  rock:[[0,49,126,0,1],[11.4,49,126,0,1],[13.3,51,81,1,1],[24.45,51,81,1,1],[25.1,51,81,-8,1],[25.8,51,81,2,1],[29.65,51,81,2,1],[30.7,51,125,-2,1]],
  fire1:[[0,56,-38,0,1],[24.0,56,-38,0,1],[24.7,53,78,-17,1],[25.0,51,80,4,1],[26.4,51,81,-4,1],[28.8,51,81,2,1],[29.95,51,-38,4,1]],
  smoke:[[0,52,-35,0,1],[25.0,52,-35,0,1],[26.1,52,65,0,1],[29.15,54,55,12,1],[30.4,54,-35,12,1]]
 };
 for(let i=0;i<4;i++){
  VOLCANO_TRACKS['trial'+i]=hangingTrack(i,37.4+i*.44,45.55+i*.06);
 }
 const VOLCANO_MARKS=[
  {start:6.05,end:7.45,x:48,y:42,txt:'!',kind:'shock'},
  {start:24.7,end:25.8,x:53,y:44,txt:'WHOOSH!',kind:'crash'}
 ];
 const VOLCANO_SFX=[{t:.35,k:'curtain'},{t:3.8,k:'pop'},{t:6.55,k:'thump'},{t:8.8,k:'rustle'},{t:12.4,k:'swoosh'},{t:15.25,k:'crash'},{t:17.15,k:'roar'},{t:17.45,k:'pop'},{t:24.7,k:'swoosh'},{t:25.05,k:'thump'},{t:29.8,k:'rustle'},{t:38.55,k:'pop'},{t:38.99,k:'pop'},{t:39.43,k:'pop'},{t:39.87,k:'pop'},{t:44.65,k:'crash'},{t:45.0,k:'roar'},{t:45.6,k:'curtain'}];
 function volcanoVictoryMonster(s){return floorVictoryMonster(s,3)}
 function volcanoScene(monster){
  const chosen=MOB_IDS.includes(monster)?monster:null;
  const actors=[
   ['stalactites',A+'explore/cavern-stalactites.webp',28,2,true],
   ['crystalL',G+'cavern-crystal-blue.webp',29,3,true],
   ['crystalBig',G+'cavern-crystal-purple.webp',34,3,true],
   ['crystalSmall',G+'cavern-crystal-green.webp',17,3,true],
   ['cloudL',A+'explore/storm-cloud.webp',14,2,true],
   ['cloudR',A+'explore/storm-cloud.webp',17,2,true],
   ['lightning',A+'explore/storm-lightning.webp',29,3,true],
   ['rock',A+'explore/volcanic-rocks.webp',19,3,false],
   ['bag',T+'elizabeth-bag.webp',43,5,false],
   ['dragon',A+'paper/enemy-dragon.webp',61,6,true],
   ['scared',T+'volcano-ronald-cage.webp',34,7,true],
   ['fire1',G+'finale-red-fire.webp',26,8,true],
   ['smoke',A+'explore/mountain-smoke.webp',18,8,true],
   ...VOLCANO_TRIALS.map((a,i)=>['trial'+i,a[2],34,8,true]),
   ...(chosen?[['monster',A+'paper/enemy-'+chosen+'.webp',39,6,false]]:[])
  ];
  return {type:'volcano',duration:VOLCANO_DURATION,actors,score:T+'volcano-score.mp3',startBackground:cavernBg,background:T+'volcano-backdrop.webp',trials:VOLCANO_TRIALS,stageProps:VOLCANO_TRIALS,extraAssets:TRIAL_LAYERS,
   sfx:VOLCANO_SFX.filter(x=>chosen||x.t!==6.55),state:t=>volcanoStateAt(t,chosen)};
 }
 function volcanoStateAt(t,monster){
  t=clamp(t,0,VOLCANO_DURATION);
  const cue=VOLCANO_CUES.find(c=>t>=c.start&&t<c.end)||null,poses={};
  for(const [id,track] of Object.entries(VOLCANO_TRACKS)){
   if(id==='monster'&&!MOB_IDS.includes(monster))continue;
   const p=sample(track,t);
   if(cue?.speaker===id){p[2]+=Math.sin(t*10)*1.9;p[1]-=Math.abs(Math.sin(t*8))*.23;}
   if(id==='dragon'&&t>17.25&&t<29.2)p[2]+=Math.sin(t*4)*1.6;
   if(id==='scared')p[2]+=Math.sin(t*2.8)*2;
   if(id.startsWith('cloud'))p[2]+=Math.sin(t*1.8+(id==='cloudL'?0:2))*1.8;
   if(id==='fire1'&&p[1]>30)p[2]+=4*Math.sin(t*8);
   if(id.startsWith('trial')&&p[1]>25)p[2]+=1.1*Math.sin(t*2.2+Number(id.slice(-1)));
   poses[id]=p;
  }
  const shake=[15.25,17.15,44.65].reduce((a,start)=>{const dt=t-start;return a+(dt>=0&&dt<.65?Math.sin(dt*36)*(1-dt/.65)*.34:0)},0);
  return {t,cue,poses,curtain:t<3.25?ease((t-.15)/3.1):t>=45.55?1-ease((t-45.55)/2.2):1,
   forest:ease((t-9.1)/3.65),dusk:.12*ease((t-10)/2.7),shake,
   mark:VOLCANO_MARKS.find(m=>t>=m.start&&t<m.end&&(m.start!==6.05||MOB_IDS.includes(monster)))||null,
   reacting:t>5.7&&t<7.75||t>14.8&&t<18.2||t>24.5&&t<26||t>34.3&&t<38||t>44.5&&t<46};
 }

 // Act V: final victory and the actual party's curtain call.
 const VICTORY_DURATION=68;
 const VICTORY_CUES=[
  cue(1.2,4.0,'Victory!','승리!',50,22,37,'string','','title'),
  cue(4.3,8.7,'We did it! The dragon is beaten!','해냈어! 드래곤을 이겼어!',30,22,44,'string','bag'),
  cue(9.1,13.8,'Ronald, you are free!','로널드, 이제 자유야!',30,23,40,'string','bag'),
  cue(14.4,18.9,'Wait! Is that a PAPER BAG?','잠깐! 그거 종이봉투야?',59,22,47,'string','proud','shout'),
  cue(19.3,23.7,'You should wear a nice dress!','예쁜 드레스를 입어야지!',67,22,44,'string','proud'),
  cue(24.1,28.8,'You care more about my clothes?','내 옷이 더 중요하다고?',30,22,46,'string','bag'),
  cue(29.2,33.7,'I choose these brave friends!','난 이 용감한 친구들과 함께할래!',34,22,49,'string','bag'),
  cue(38.8,43.9,'You saved the day!','너희가 모두를 구했어!',50,31,44,'string','bag'),
  cue(44.0,47.05,'Take a bow, heroes!','영웅들이여, 인사해!',50,22,44,'string','','title'),
  cue(60.1,64.9,'The End… or is it?','끝… 정말 끝일까?',53,30,47,'stick','bag','title')
 ];
 const VICTORY_TRACKS={
  dragon:[[0,74,80,0,1],[3.7,74,80,-7,1],[4.3,70,79,-17,1],[5.65,49,70,69,.89],[6.15,50,73,73,.89],[9.5,50,73,73,.89],[10.6,57,127,85,.89],[68,57,127,85,.89]],
  cage:[[0,43,61,0,1],[9.6,43,61,0,1],[11.7,43,79,0,1],[12.5,43,79,0,1],[14.0,43,-34,1,1],[68,43,-34,1,1]],
  scared:[[0,43,59,0,.60],[9.6,43,59,0,.60],[11.7,43,77,0,.60],[12.5,43,77,0,.60],[13.9,56,80,3,1],[14.0,56,80,3,0],[68,56,80,3,0]],
  proud:[[0,56,80,0,0],[13.95,56,80,0,0],[14.15,57,80,-5,1],[18.5,58,80,-8,1],[19.2,58,80,5,1],[23.7,59,80,9,1],[25.2,61,80,-5,1],[28.8,65,80,8,1],[30,66,80,-2,1],[33.5,66,80,5,1],[34.3,66,80,-8,1],[36.7,68,125,-18,1],[68,68,125,-18,1]],
  bag:[[0,21,80,0,1],[4.7,24,79,7,1],[8.75,23,80,-3,1],[10.25,27,80,8,1],[13.6,25,80,-3,1],[14.5,24,80,-8,1],[19.25,25,80,6,1],[23.75,25,80,-12,1],[25,29,79,8,1],[28.75,27,80,-5,1],[29.4,27,80,4,1],[33.4,17,80,-6,1],[35.6,-25,91,-12,1],[37.7,24,126,0,1],[39.0,27,80,6,1],[43.65,27,80,-5,1],[45.1,27,125,-7,1],[59.7,19,125,0,1],[60.7,19,80,5,1],[64.7,19,80,-4,1],[68,19,80,0,1]],
  flame:[[0,80,125,0,0],[6.8,80,63,10,0],[7.25,80,62,-4,1],[8.1,83,59,8,.7],[8.8,85,53,12,0],[68,86,47,12,0]],
  bunting:[[0,50,-22,0,1],[36.5,50,-22,0,1],[38.8,50,30,0,1],[68,50,30,0,1]],
  tinyDragon:[[0,116,79,10,.7],[64.15,116,79,10,.7],[64.9,83,79,-9,.7],[65.6,82,79,9,.7],[66.5,86,-34,-22,.7],[68,86,-34,-22,.7]]
 };
 const VICTORY_MARKS=[{start:5.6,end:6.9,x:78,y:43,txt:'PLOP!',kind:'crash'},{start:33.9,end:35.7,x:66,y:37,txt:'?',kind:'idea'},{start:64.9,end:66.1,x:82,y:41,txt:'!',kind:'shock'}];
 function victoryScene(party=CLASSES.slice(0,4)){
  party=party.filter(id=>CLASSES.includes(id)).slice(0,10);if(!party.length)party=CLASSES.slice(0,4);
  // Size each puppet by available horizontal space, leaving room for the sticks.
  const n=party.length,h=n>6?26:Math.min(35,120/(n-1||1));
  const actors=[
   ['bag',T+'elizabeth-bag.webp',43,5,false],['dragon',A+'paper/enemy-dragon.webp',57,4,false],
   ['scared',T+'ronald-scared.webp',35,5,false],['proud',T+'ronald-proud.webp',42,5,false],['cage',T+'victory-cage.webp',32,7,true],
   ['flame',G+'forest-fire.webp',9,8,true],['bunting',T+'victory-bunting.webp',13.1,3,true],['tinyDragon',A+'paper/enemy-dragon.webp',39,6,true],
   ...Array.from({length:3},(_,i)=>['star'+i,G+'castle-star.webp',7,8,true]),
   ...Array.from({length:3},(_,i)=>['burst'+i,T+'victory-firework.webp',i===1?23:20,3,true]),
   ...party.map((id,i)=>['hero'+i,A+'paper/'+id+'.webp',h,n>6&&i<Math.ceil(n/2)?5:6,false])
  ];
  const sfx=[{t:.3,k:'curtain'},{t:5.7,k:'thump'},{t:7.25,k:'pop'},{t:10.0,k:'rustle'},{t:12.55,k:'swoosh'},{t:14.05,k:'pop'},{t:14.6,k:'tap'},{t:29.2,k:'tap'},{t:34.4,k:'rustle'},{t:38.5,k:'pop'},{t:40.2,k:'pop'},...party.map((_,i)=>({t:43.8+i*.18,k:'pop'})),{t:57.1,k:'rustle'},{t:60.55,k:'pop'},{t:64.8,k:'pop'},{t:65.65,k:'curtain'}].sort((a,b)=>a.t-b.t);
  return {type:'victory',duration:VICTORY_DURATION,actors,score:T+'victory-score.mp3',startBackground:T+'volcano-backdrop.webp',background:T+'victory-backdrop.webp',sfx,state:t=>victoryStateAt(t,party)};
 }
 function victoryStateAt(t,party){
  t=clamp(t,0,VICTORY_DURATION);
  const cue=VICTORY_CUES.find(c=>t>=c.start&&t<c.end)||null,poses={};
  for(const [id,track] of Object.entries(VICTORY_TRACKS)){
   const p=sample(track,t);if(cue?.speaker===id){p[2]+=Math.sin(t*10)*1.8;p[1]-=Math.abs(Math.sin(t*8))*.25;}poses[id]=p;
  }
  for(let i=0;i<3;i++){
   const angle=t*2.8+i*Math.PI*2/3;
   poses['star'+i]=[76+5*Math.cos(angle),53+5*Math.sin(angle),t*95+i*60,(t>=5.75&&t<9.35)?Math.min(ease((t-5.75)/.3),ease((9.35-t)/.35)):0];
   const start=38.2+i*.43,exit=63+i*.15,amount=ease((t-start)/.75)*(1-ease((t-exit)/.7));
   poses['burst'+i]=[19+31*i,lerp(-12,47+(i%2)*4,amount),Math.sin(t*2+i)*6,amount*(.87+.13*Math.sin(t*3+i))];
  }
  party.forEach((_,i)=>{
   const n=party.length,back=n>6&&i<Math.ceil(n/2),rowStart=n>6&&!back?Math.ceil(n/2):0,rowCount=n>6?(back?Math.ceil(n/2):Math.floor(n/2)):n,x=rowCount===1?50:14+72*(i-rowStart)/(rowCount-1),bottom=back?53:80,rise=ease((t-(43.8+i*.18))/1.05),fall=ease((t-(59.35+i*.035))/.9),
     phase=clamp((t-(47.15+i*(9.8/n)))/Math.min(1.1,9.8/n)),bow=Math.sin(Math.PI*phase),
     teamBow=Math.sin(Math.PI*clamp((t-57.05)/2.1)),dip=Math.max(bow,teamBow);
   poses['hero'+i]=[x,lerp(126,bottom,rise)+3*dip+76*fall,Math.sin(t*2+i)*1.2+dip*14,1-.085*dip];
  });
  const shake=t>=5.65&&t<6.2?Math.sin((t-5.65)*35)*.28*(1-(t-5.65)/.55):0;
  return {t,cue,poses,curtain:t<3.05?ease((t-.1)/2.95):t>=65.6?1-ease((t-65.6)/2.2):1,
   forest:ease((t-34.5)/3.7),dusk:.08*(1-ease((t-34.5)/3.7)),shake,
   audience:1-ease((t-42.8)/1.5),confetti:ease((t-38.5)/1.2)*(1-ease((t-63.6)/1.1)),
   mark:VICTORY_MARKS.find(m=>t>=m.start&&t<m.end)||null,reacting:t>4&&t<13||t>29&&t<44};
 }

 const assets=[T+'stage-frame.webp',T+'curtain.webp',T+'garden-backdrop.webp',...ACTORS.map(x=>x[1])];
 const introScene={type:'intro',duration:DURATION,actors:ACTORS,score:T+'intro-score.mp3',sfx:SFX,stageProps:INTRO_PLACES,state:stateAt};
 const warmed=new Map();
 function preload(scene=introScene){
   if(typeof Image==='undefined')return Promise.resolve();
   const key=scene.type+':'+(scene.type==='victory'?scene.actors.filter(a=>a[0].startsWith('hero')).map(a=>a[1]).join(','):(scene.actors.find(a=>a[0]==='monster')?.[1]||''));
   if(!warmed.has(key)){
    const sources=scene.type==='intro'?assets:[T+'stage-frame.webp',T+'curtain.webp',scene.startBackground||T+'garden-backdrop.webp',scene.background,...scene.actors.map(a=>a[1]).filter(Boolean),...(scene.extraAssets||[])];
    warmed.set(key,Promise.allSettled([...new Set(sources)].map(src=>new Promise(ok=>{const i=new Image();i.onload=i.onerror=ok;i.src=src;if(i.complete)ok();}))));
   }
   return warmed.get(key);
 }
 function dom(tag,cl,parent){const n=document.createElement(tag);if(cl)n.className=cl;if(parent)parent.appendChild(n);return n}
 function img(parent,src,cl=''){const n=dom('img',cl,parent);n.src=src;n.alt='';n.draggable=false;return n}
 function label(el,en,ko){el.textContent=en;const sub=dom('small','',el);sub.lang='ko';sub.textContent=ko;return el;}
 function play(opts={}){
   if(typeof document==='undefined')throw Error('Theatre requires a browser.');

   const party=(opts.heroes||[]).map(h=>typeof h==='string'?h:h.id).filter(h=>CLASSES.includes(h)).slice(0,10);
   if(!party.length)party.push('knight','barbarian','wizard','cleric');
   const scene=opts.act==='victory'?victoryScene(party):opts.act==='castle'?castleScene(opts.monster):opts.act==='cavern'?cavernScene(opts.monster):opts.act==='volcano'?volcanoScene(opts.monster):introScene,duration=scene.duration;
   const settings=()=>opts.getAudio?.()||{on:false,music:35,effects:70};
   let destroyed=false,paused=false,loaded=false,elapsed=0,raf=0,last=0,completed=false,lastCue=null,lastMark=null,sfxIndex=0,ac=null,hiddenPaused=false,loadingTimeout=0;
   const roars=new Set();
   const root=dom('section','',document.body);root.id='story-theatre';root.setAttribute('role','region');root.setAttribute('aria-label',scene.type==='victory'?'Victory · 승리':scene.type==='castle'?'Castle to forest · 성에서 숲으로':scene.type==='cavern'?'Forest to caverns · 숲에서 동굴로':scene.type==='volcano'?'Caverns to volcano · 동굴에서 화산으로':'Dragon’s Dungeon introduction · 드래곤의 던전 이야기');
   const board=dom('div','theatre-board',root),set=dom('div','theatre-set',board);
   img(set,scene.startBackground||T+'garden-backdrop.webp','theatre-backdrop');
   // The backdrop fills the aperture; keep its proportions intact.
   const backdrop=set.querySelector('.theatre-backdrop');
   Object.assign(backdrop.style,{inset:'0',width:'100%',height:'100%',objectPosition:'center 72%'});
   if(scene.type==='victory')Object.assign(backdrop.style,{inset:'17% 5.8% 19.2%',width:'88.4%',height:'63.8%',objectPosition:'center 32%'});
   const forestDrop=scene.background?dom('div','theatre-forest-drop'+(['volcano','victory'].includes(scene.type)?' theatre-volcano-drop':''),set):null;
   if(forestDrop){img(forestDrop,scene.background);dom('i','drop-rope',forestDrop);dom('i','drop-rope',forestDrop);}
   const dusk=dom('div','theatre-dusk',set);dom('div','theatre-floor-shadow',set);
   const confetti=scene.type==='victory'?Array.from({length:20},(_,i)=>{const n=dom('i','theatre-confetti',set);n.style.left=(8+(i*37%84))+'%';n.style.background=['#e6b944','#ed795e','#8cad60','#b88cc9','#5ba8af'][i%5];return n;}):[];
   const actors={},propLayers=[];
   for(const [id,src,h,z,hanging] of scene.actors){const node=dom('div','theatre-puppet'+(hanging?' is-hanging':''),set);
    node.dataset.actor=id;node.style.setProperty('--h',h+'%');node.style.setProperty('--z',String(z));
    if(src){
     const isProp=scene.stageProps&&/^(place|trial)\d$/.test(id);
     if(isProp){
      const i=Number(id.slice(-1)),a=scene.stageProps[i];
      node.className+=' theatre-scenery-prop';node.dataset.propStyle=scene.type+'-'+i;
      const cutout=dom('div','scenery-cutout',node);
      if(scene.type==='volcano'&&i===0){
       img(cutout,TRIAL_LAYERS[0],'scenery-base');
       propLayers.push({kind:'cloud-left',node:img(cutout,TRIAL_LAYERS[1],'scenery-layer scenery-cloud-left')},
        {kind:'cloud-right',node:img(cutout,TRIAL_LAYERS[2],'scenery-layer scenery-cloud-right')});
      }else{
       img(cutout,src,'scenery-base');
       if(scene.type==='volcano'&&i===1)propLayers.push({kind:'fire',node:img(cutout,TRIAL_LAYERS[3],'scenery-layer scenery-fire')});
      }
      const tag=dom('div','scenery-tag',node);label(tag,a[0],a[1]);
     }else img(node,src);
    }else{node.className+=' theatre-eyes';dom('span','',node);dom('span','',node);}
    actors[id]=node;}
   const mark=dom('div','theatre-mark',set),markText=dom('b','',mark);
   const speech=dom('div','theatre-bubble',set);speech.setAttribute('role','status');speech.setAttribute('aria-live','polite');
   const paper=dom('div','bubble-paper',speech),en=dom('p','bubble-en',paper),ko=dom('p','bubble-ko',paper);ko.lang='ko';dom('i','tape',speech);dom('i','tape',speech);
   const echoes=scene.echo?Array.from({length:3},()=>{
    const bubble=dom('div','theatre-echo',set),paper=dom('div','echo-paper',bubble);
    label(paper,'Hello!','안녕!');bubble.hidden=true;return bubble;
   }):[];
   const curtains=['left','right'].map(side=>{const c=dom('div','theatre-curtain '+side,board);img(c,T+'curtain.webp');img(c,T+'curtain.webp');return c;});
   img(board,T+'stage-frame.webp','theatre-frame');
   const audience=dom('div','theatre-audience',board);audience.style.setProperty('--count',String(party.length));audience.setAttribute('aria-hidden','true');
   const spectators=party.map(id=>{const c=dom('div','spectator',audience);img(c,A+'explore/back-'+id+'.webp');return c;});
   const loading=label(dom('div','theatre-loading',board),'Opening the theatre…','극장 준비 중…');
   const previewEnd=label(dom('div','theatre-preview-end',board),scene.type==='victory'?'Act V complete':scene.type==='castle'?'Act II complete':scene.type==='cavern'?'Act III complete':scene.type==='volcano'?'Act IV complete':'Intro complete',scene.type==='victory'?'5막 완료':scene.type==='castle'?'2막 완료':scene.type==='cavern'?'3막 완료':scene.type==='volcano'?'4막 완료':'인트로 완료');previewEnd.hidden=true;
   const controls=dom('nav','theatre-controls',board);controls.setAttribute('aria-label','Teacher controls · 선생님 설정');
   function button(en,ko,cls,fn){const n=label(dom('button',cls,controls),en,ko);n.type='button';n.addEventListener('click',fn);return n;}
   const pauseBtn=button('Pause','일시 정지','',()=>togglePause());
   const replayBtn=button('Replay','다시 보기','',()=>replay());
   const fullBtn=button('Full screen','전체 화면','',()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});});
   const soundBtn=button('Sound off','소리 꺼짐','',()=>{opts.toggleSound?.();syncAudio(true)});
   const skipBtn=button(opts.preview?'Back to scenes':scene.type!=='intro'?'Skip scene':'Skip intro',opts.preview?'이야기 극장':'건너뛰기','skip',()=>finish(true));
   const music=new Audio(scene.score+'?v=20270101-1');music.preload='auto';music.loop=false;
   function syncAudio(seek=false){
     let a=settings();music.volume=clamp((Number(a.music)||0)/100*.68);
     label(soundBtn,a.on?'Sound on':'Sound off',a.on?'소리 켜짐':'소리 꺼짐');
     soundBtn.setAttribute('aria-pressed',String(!!a.on));
     if(!a.on||paused||!loaded||completed||destroyed||document.hidden){music.pause();return;}
     if(seek&&Number.isFinite(music.duration))try{music.currentTime=clamp(elapsed,0,Math.max(0,music.duration-.05));}catch{}
     if(music.paused)music.play().catch(()=>{});
   }
   function fx(kind){
     const a=settings(),volume=clamp((Number(a.effects)||0)/100);
     if(!a.on||!volume||paused||document.hidden)return;
     if(kind==='roar'){try{const sound=new Audio(A+'audio/dragon-roar.mp3');sound.volume=volume*.19;roars.add(sound);sound.onended=()=>roars.delete(sound);sound.play().catch(()=>roars.delete(sound));}catch{}return;}
     try{
       ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
       const d=({curtain:.65,rustle:.45,swoosh:.34,pop:.17,crash:.47,thump:.22,tap:.09,echo:.24})[kind]||.16;
       const rate=ac.sampleRate,b=ac.createBuffer(1,Math.floor(rate*d),rate),v=b.getChannelData(0);
       let lp=0,phase=0;
       for(let i=0;i<v.length;i++){const t=i/rate,k=t/d,n=Math.random()*2-1,env=Math.pow(1-k,kind==='curtain'?1.2:2);lp=.82*lp+.18*n;
        const f=kind==='echo'?620-110*k:kind==='pop'?180+320*k:kind==='thump'||kind==='crash'?100*Math.exp(-t*8)+38:220;phase+=f*2*Math.PI/rate;
        const sound=kind==='echo'?(Math.sin(phase)*.28+Math.sin(phase*2)*.09)*.7:kind==='crash'?lp*1.7+Math.sin(phase)*.7:kind==='pop'?Math.sin(phase)*.45+lp*.7:kind==='thump'?Math.sin(phase)*.6+lp*.8:kind==='tap'?lp*1.1+Math.sin(phase)*.15:(n*.23+lp*.75)*Math.sin(Math.PI*k);
        v[i]=sound*env*Math.min(1,t/.01);
       }
       const src=ac.createBufferSource(),g=ac.createGain();src.buffer=b;g.gain.value=volume*.23;src.connect(g);g.connect(ac.destination);src.start();
     }catch{}
   }
   function pose(node,p){const [x,y,deg,scale]=p;node.style.left=x+'%';node.style.top=y+'%';const tx=node.dataset.actor==='branchL'?'0%':node.dataset.actor==='branchR'?'-100%':'-50%';node.style.transform='translate('+tx+',-100%) rotate('+deg+'deg) scale('+scale+')';
    node.hidden=y>117||y<-25||x>122||x<-22||scale<.02;}
   function render(t){
     const st=scene.state(t);
     for(const id of Object.keys(actors))pose(actors[id],st.poses[id]);
     // Local movement stays attached to the cutout and follows the same timeline
     // as the stage. Pausing/replaying never starts a separate CSS animation.
     for(const {kind,node} of propLayers){
      if(kind==='fire')node.style.opacity=String(.2+.5*(.5+.5*Math.sin(t*7.3)*Math.cos(t*3.1)));
      else{const phase=t*2.2+(kind==='cloud-left'?0:Math.PI);node.style.transform='translate('+(.32*Math.sin(phase))+'cqw,'+(.55*Math.cos(phase))+'cqh) rotate('+(2.1*Math.sin(phase))+'deg)';}
     }
     if(forestDrop)forestDrop.style.transform='translateY('+((st.forest-1)*100)+'%)';
     if(actors.eyes)actors.eyes.style.setProperty('--blink',String(st.blink||1));
     if(scene.type==='cavern'){
      echoes.forEach((node,i)=>{const e=st.echoes[i];node.hidden=!e;if(e){node.style.left=e.x+'%';node.style.top=e.y+'%';node.style.opacity=String(e.alpha);node.style.transform='translateX(-50%) rotate('+e.rot+'deg) scale('+e.scale+')';}});
      for(const id of ['crystalL','crystalSmall','crystalRight','crystalBig'])actors[id].style.setProperty('--shine',String(st.shimmer||0));
     }
     if(['volcano','victory'].includes(scene.type))set.style.transform='translateX('+st.shake+'cqw)';
     confetti.forEach((n,i)=>{n.hidden=st.confetti<.02;n.style.top=(lerp(-8,35+(i*19%28),st.confetti))+'%';n.style.transform='rotate('+Math.sin(t*2+i)*18+'deg)';});
     dusk.style.opacity=String(st.dusk);
     const c=st.cue;
     if(c!==lastCue){lastCue=c;speech.hidden=!c;if(c){en.textContent=c.en;ko.textContent=c.ko;speech.dataset.rig=c.rig;speech.dataset.emote=c.emote;speech.style.left=c.x+'%';speech.style.top=c.y+'%';speech.style.width=c.width+'%';}}
     if(c){const appear=ease((t-c.start)/.4),exit=ease((c.end-t)/.28),p=Math.min(appear,exit);
      const lift=c.rig==='string'?-26:32;
      speech.style.transform='translate(-50%, '+(lift*(1-p))+'%) rotate('+((1-p)*4*Math.sign(c.x-50))+'deg) scale('+(0.94+.06*p)+')';
      speech.style.opacity=String(clamp(p*3.8));
     }
     const m=st.mark;if(m!==lastMark){lastMark=m;mark.hidden=!m;if(m){mark.dataset.kind=m.kind;markText.textContent=m.txt;mark.style.left=m.x+'%';mark.style.top=m.y+'%';}}
     if(m){const p=Math.min(ease((t-m.start)/.25),ease((m.end-t)/.25));mark.style.transform='translate(-50%, '+((1-p)*70)+'%) rotate('+Math.sin(t*9)*7+'deg) scale('+p+')';}
     curtains[0].style.transform='translateX('+(-99.8*st.curtain)+'%)';
     curtains[1].style.transform='translateX('+(99.8*st.curtain)+'%)';
     const reacting=scene.type!=='intro'?st.reacting:(t>=16&&t<27)||(t>=47&&t<55)||(t>=75&&t<82);
     spectators.forEach((p,i)=>{
       const bob=(reacting?1.6:.45)*Math.abs(Math.sin(t*(reacting?5:2)+i*.79)),angle=(reacting?4:1.5)*Math.sin(t*3.1+i*1.17);
       p.style.transform='translateY('+(-bob+(1-(st.audience??1))*26)+'cqh) rotate('+angle+'deg)';
     });
   }
   function clearRoars(){for(const r of roars){r.pause();try{r.currentTime=0}catch{}}roars.clear();}
   function tick(now){
     if(destroyed||paused||!loaded||completed){last=0;return;}
     const dt=last?Math.min(.25,Math.max(0,(now-last)/1000)):0;last=now;
     elapsed=Math.min(duration,elapsed+dt);
     while(sfxIndex<scene.sfx.length&&scene.sfx[sfxIndex].t<=elapsed){fx(scene.sfx[sfxIndex++].k);}
     render(elapsed);
     if(elapsed>=duration){completed=true;music.pause();clearRoars();if(opts.preview){previewEnd.hidden=false;label(pauseBtn,'Replay','다시 보기');return;}finish(false);return;}
     if(!music.paused&&Math.abs(music.currentTime-elapsed)>.65&&Number.isFinite(music.duration))try{music.currentTime=elapsed}catch{}
     raf=requestAnimationFrame(tick);
   }
   function togglePause(){
     if(destroyed||!loaded)return;
     if(completed){replay();return;}
     paused=!paused;label(pauseBtn,paused?'Resume':'Pause',paused?'계속':'일시 정지');
     if(paused){cancelAnimationFrame(raf);last=0;music.pause();clearRoars();}
     else{last=0;syncAudio(true);raf=requestAnimationFrame(tick);}
   }
   function replay(){if(destroyed)return;cancelAnimationFrame(raf);clearRoars();music.pause();try{music.currentTime=0}catch{}
    elapsed=0;sfxIndex=0;last=0;lastCue=null;lastMark=null;speech.hidden=true;mark.hidden=true;paused=false;completed=false;previewEnd.hidden=true;label(pauseBtn,'Pause','일시 정지');render(0);
    if(loaded){syncAudio(true);raf=requestAnimationFrame(tick);}
   }
   function visibility(){if(destroyed||completed)return;if(document.hidden){hiddenPaused=!paused;if(!paused)togglePause();}else if(hiddenPaused){hiddenPaused=false;if(paused)togglePause();}}
   function audioReady(){if(!paused&&!completed&&!destroyed)syncAudio(false);}
   music.addEventListener('canplay',audioReady);
   document.addEventListener('visibilitychange',visibility);
   function destroy(){if(destroyed)return;destroyed=true;clearTimeout(loadingTimeout);cancelAnimationFrame(raf);clearRoars();music.pause();music.removeEventListener('canplay',audioReady);document.removeEventListener('visibilitychange',visibility);try{ac?.close()}catch{}root.remove();}
   function finish(skipped){if(destroyed)return;destroy();opts.onFinish?.({skipped:!!skipped});}
   // Mark initial actors and speech state before painting. Show a loading card
   // on closed curtains, with skip available even on a slow/offline connection.
   speech.hidden=true;mark.hidden=true;render(0);syncAudio();
   const waits=[preload(scene),...spectators.map(p=>{const i=p.firstChild;return i.decode?.().catch(()=>{})||Promise.resolve();})];
   if(document.fonts?.load)waits.push(document.fonts.load('700 30px "Stage Baloo"').catch(()=>{}),document.fonts.load('24px "Stage Jua"').catch(()=>{}));
   Promise.race([Promise.allSettled(waits),new Promise(ok=>{loadingTimeout=setTimeout(ok,4500)})]).then(()=>{
     clearTimeout(loadingTimeout);if(destroyed)return;loaded=true;loading.hidden=true;render(0);
     // Browser audio may be disabled; visual playback is always independent.
     if(document.hidden){paused=true;hiddenPaused=true;label(pauseBtn,'Resume','계속');return;}
     syncAudio(true);raf=requestAnimationFrame(tick);
   });
   return {destroy,replay,finish,render,get elapsed(){return elapsed},get paused(){return paused},get completed(){return completed}};
 }
 return {play,preload,stateAt,sample,speechAt,CUES,TRACKS,ACTORS,DURATION,CLASSES,castleScene,castleStateAt,castleVictoryMonster,FOREST_DURATION,FOREST_CUES,MOB_IDS,cavernScene,cavernStateAt,forestVictoryMonster,CAVERN_DURATION,CAVERN_CUES,volcanoScene,volcanoStateAt,volcanoVictoryMonster,VOLCANO_DURATION,VOLCANO_CUES,VOLCANO_TRIALS,INTRO_PLACES,victoryScene,victoryStateAt,VICTORY_DURATION,VICTORY_CUES};
});
