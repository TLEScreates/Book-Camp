const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),T=require('../theatre-intro.js');

test('bilingual theatre timeline, scene transitions and prop files',()=>{
 assert.equal(T.DURATION,86);
 assert(T.CUES.every((c,i)=>c.en.length&&/[가-힣]/.test(c.ko)&&c.start<c.end&&(!i||c.start>=T.CUES[i-1].end)&&c.end<=T.DURATION));
 assert.deepEqual(new Set(T.CUES.map(c=>c.rig)),new Set(['string','stick']));
 for(let t=0;t<=86;t+=.1){const s=T.stateAt(t);assert(s.curtain>=0&&s.curtain<=1);assert(Object.values(s.poses).every(p=>p.length===4&&p.every(Number.isFinite)));}
 assert.equal(T.stateAt(0).curtain,0);assert.equal(T.stateAt(5).curtain,1);assert.equal(T.stateAt(86).curtain,0);
 assert(T.stateAt(24).poses.castle[1]>100);assert(T.stateAt(24).poses.rubble[1]<90);
 assert(T.stateAt(38).poses.bag[1]<90);assert(T.stateAt(38).poses.royal[1]>117);
 assert.equal(T.INTRO_PLACES.length,4);assert(!('map' in T.stateAt(72).poses));
 assert.deepEqual(T.INTRO_PLACES.map(a=>a[0]),['Castle','Forest','Caverns','Volcano']);
 for(let i=0;i<4;i++){assert(T.stateAt(66).poses['place'+i][1]<-25);assert(T.stateAt(72).poses['place'+i][1]>70);assert(T.stateAt(80).poses['place'+i][1]<-25);}
 assert(T.stateAt(68).poses.place0[1]>T.stateAt(68).poses.place3[1]);
 for(const [id,src] of T.ACTORS)assert(fs.existsSync(path.join(__dirname,'..',src)),id+' asset');
 for(const id of T.CLASSES)assert(fs.existsSync(path.join(__dirname,'../../../../assets/dragon-dungeon/explore/back-'+id+'.webp')),id+' rear-view puppet');
 const app=fs.readFileSync(path.join(__dirname,'../exploration.js'),'utf8');
 assert.match(app,/storyIntro='pending'/);assert.match(app,/storyIntro='done'/);assert.match(app,/TheatreIntro\.play\(\{heroes:s\.heroes/);
});
test('actual theatre controller: chosen puppets, pause, replay, skip, automatic handover and isolated preview',async()=>{
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.events={};this.hidden=false;}
  appendChild(n){this.children.push(n);n.parent=this;return n}
  get firstChild(){return this.children[0]}
  set textContent(t){this.txt=t;this.children=[]}get textContent(){return this.txt||''}
  setAttribute(){}
  addEventListener(k,f){this.events[k]=f}
  removeEventListener(k){delete this.events[k]}
  querySelector(s){return this.children.find(n=>n.className?.split(' ').includes(s.slice(1)))||null}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
  decode(){return Promise.resolve()}
 }
 let frames=new Map(),next=0,now=1000;
 global.document=new El('document');document.createElement=t=>new El(t);document.body=new El('body');document.hidden=false;document.fonts={load:()=>Promise.resolve()};
 global.Image=class{set src(x){this.complete=true;this.onload?.()}};
 global.Audio=class{constructor(){this.paused=true;this.currentTime=0;this.duration=86;this.events={}}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}addEventListener(k,f){this.events[k]=f}removeEventListener(k){delete this.events[k]}};
 global.requestAnimationFrame=f=>{frames.set(++next,f);return next};global.cancelAnimationFrame=i=>frames.delete(i);
 function advance(n){for(let i=0;i<n;i++){const fns=[...frames.values()];frames.clear();now+=250;fns.forEach(f=>f(now))}}
 function find(root,cl){if(root.className===cl)return root;for(const x of root.children){const y=find(x,cl);if(y)return y}}
 async function launch(n,preview=false,act='intro',monster=null){let endings=[];const heroes=T.CLASSES.slice(0,n).map(id=>({id}));const game=T.play({heroes,preview,act,monster,onFinish:r=>endings.push(r),getAudio:()=>({on:false,music:35,effects:70})});await new Promise(r=>setImmediate(r));let root=document.body.children[0];assert(root);const audience=find(root,'theatre-audience');assert.equal(audience.children.length,n);assert.deepEqual(audience.children.map(x=>x.firstChild.src.split('/').pop()),heroes.map(x=>'back-'+x.id+'.webp'));return{game,endings,controls:find(root,'theatre-controls').children}}
 let {game,endings,controls}=await launch(4);advance(15);assert(game.elapsed>2);controls[0].events.click();let paused=game.elapsed;advance(50);assert.equal(game.elapsed,paused);controls[0].events.click();advance(8);assert(game.elapsed>paused);controls[1].events.click();assert.equal(game.elapsed,0);advance(350);assert.deepEqual(endings,[{skipped:false}]);assert.equal(document.body.children.length,0);
 ({game,endings,controls}=await launch(7));advance(10);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);assert.equal(document.body.children.length,0);
 ({game,endings,controls}=await launch(10,true));advance(288);
 const introSet=find(document.body.children[0],'theatre-set');const places=introSet.children.filter(n=>n.dataset.actor?.startsWith('place'));
 assert.equal(places.length,4);assert(places.every(n=>!n.hidden&&n.className.includes('theatre-scenery-prop')&&n.children[1].className==='scenery-tag'));
 assert(!introSet.children.some(n=>n.className==='theatre-map'));advance(62);assert(game.completed);assert.equal(endings.length,0);assert(document.body.children.length===1);controls[1].events.click();assert(!game.completed);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);
 ({game,endings,controls}=await launch(7,true,'castle','golem'));advance(28);const chosen=find(document.body.children[0],'theatre-set').children.find(n=>n.dataset.actor==='monster');assert(chosen.firstChild.src.endsWith('enemy-golem.webp'));assert(!chosen.hidden);
 advance(115);assert(game.completed);assert.equal(endings.length,0);controls[1].events.click();assert.equal(game.elapsed,0);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);
 ({game,endings,controls}=await launch(10,false,'castle',null));assert(!find(document.body.children[0],'theatre-set').children.some(n=>n.dataset.actor==='monster'));advance(140);assert.deepEqual(endings,[{skipped:false}]);
 ({game,endings,controls}=await launch(7,true,'cavern','spider'));advance(26);
 const cavernSet=find(document.body.children[0],'theatre-set');assert(cavernSet.children.find(n=>n.dataset.actor==='monster').firstChild.src.endsWith('enemy-spider.webp'));
 advance(63);assert(cavernSet.children.filter(n=>n.className==='theatre-echo'&&!n.hidden).length>0);
 controls[0].events.click();const echoTime=game.elapsed;advance(20);assert.equal(game.elapsed,echoTime);controls[0].events.click();advance(75);assert(game.completed);assert.equal(endings.length,0);controls[1].events.click();assert.equal(game.elapsed,0);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);
 ({game,endings,controls}=await launch(10,false,'cavern',null));advance(156);assert.deepEqual(endings,[{skipped:false}]);
 ({game,endings,controls}=await launch(10,true,'volcano','golem'));advance(20);
 const volcanoSet=find(document.body.children[0],'theatre-set');
 assert(volcanoSet.children.find(n=>n.dataset.actor==='monster').firstChild.src.endsWith('enemy-golem.webp'));
 advance(145);const trials=volcanoSet.children.filter(n=>n.dataset.actor?.startsWith('trial')&&!n.hidden);
 assert.equal(trials.length,4);assert(trials.every(x=>x.className.includes('theatre-scenery-prop')&&!x.className.includes('theatre-trial')));
 assert.equal(trials[0].children[0].children.length,3);assert.equal(trials[1].children[0].children.length,2);
 const cloud=trials[0].children[0].children[1],pose=cloud.style.transform;
 controls[0].events.click();advance(5);assert.equal(cloud.style.transform,pose);controls[0].events.click();
 controls[0].events.click();const volcanoTime=game.elapsed;advance(20);assert.equal(game.elapsed,volcanoTime);controls[0].events.click();
 advance(38);assert(game.completed);assert.equal(endings.length,0);controls[1].events.click();assert.equal(game.elapsed,0);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);
 ({game,endings,controls}=await launch(4,false,'volcano',null));assert(!find(document.body.children[0],'theatre-set').children.some(n=>n.dataset.actor==='monster'));advance(196);assert.deepEqual(endings,[{skipped:false}]);

 ({game,endings,controls}=await launch(10,true,'victory'));advance(215);
 const victorySet=find(document.body.children[0],'theatre-set'),fronts=victorySet.children.filter(n=>n.dataset.actor?.startsWith('hero'));
 assert.equal(fronts.length,10);assert(fronts.every(n=>!n.hidden));assert.deepEqual(fronts.map(n=>n.firstChild.src.split('/').pop()),T.CLASSES.map(id=>id+'.webp'));
 advance(65);assert(game.completed);assert.equal(endings.length,0);controls[1].events.click();assert.equal(game.elapsed,0);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);
 ({game,endings,controls}=await launch(4,false,'victory'));advance(280);assert.deepEqual(endings,[{skipped:false}]);

});

test('castle act uses the actual won monster, includes no-boss/skip paths, clean scene and durable handover',()=>{
 const mk=(id,status='win',floor=1)=>({kind:'combat',id,status,floor});
 const state={exitBoss:'spider',run:{results:[mk('skeleton'),mk('spider'),mk('ghost','win',2)]}};
 assert.equal(T.castleVictoryMonster(state),'spider');
 state.run.results[1].status='skipped';assert.equal(T.castleVictoryMonster(state),'skeleton');
 state.run.results[0].status='skipped';assert.equal(T.castleVictoryMonster(state),null);
 assert.equal(T.castleVictoryMonster({exitBoss:null,run:{results:[mk('ghost'),mk('golem')]}}),'golem');
 assert.equal(T.FOREST_DURATION,34);
 assert(T.FOREST_CUES.every((c,i)=>c.en.length&&/[가-힣]/.test(c.ko)&&c.start<c.end&&(!i||c.start>=T.FOREST_CUES[i-1].end)&&c.end<=34));
 for(const monster of [...T.MOB_IDS,null]){
  const scene=T.castleScene(monster);
  assert.equal(scene.actors.some(a=>a[0]==='monster'),!!monster);
  for(const [id,src] of scene.actors)if(src)assert(fs.existsSync(path.join(__dirname,'..',src)),id);
  assert(fs.existsSync(path.join(__dirname,'..',scene.score)));
  assert(fs.existsSync(path.join(__dirname,'..',scene.background)));
  for(let t=0;t<=34;t+=.1){
   const st=scene.state(t);assert(st.curtain>=0&&st.curtain<=1);assert(st.forest>=0&&st.forest<=1);assert(Object.values(st.poses).every(p=>p.length===4&&p.every(Number.isFinite)));
   if(t<23.45)assert(st.poses.eyes[1]>117);
  }
  assert.equal(scene.state(5).curtain,1);assert.equal(scene.state(34).curtain,0);
  assert.equal(scene.state(10).forest,0);assert.equal(scene.state(17).forest,1);
  assert(scene.state(25).poses.eyes[1]<65);
 }
 const app=fs.readFileSync(path.join(__dirname,'../exploration.js'),'utf8');
 assert.match(app,/floorTheatre=\{act,monster,status:'pending'\}/);
 assert.match(app,/save\(\);storyIntro\(false,act,monster\)/);
 assert.match(app,/floorTheatre=\{act,monster,status:'done'\};save\(\);mount\(\)/);
 assert.match(app,/r\.floorTheatre\?\.status==='pending'/);
});

test('cavern act: actual forest victory, bilingual echoes, applause, bats, falling crystal and no duplicated floor handoff',()=>{
 const result=(id,floor,status='win')=>({kind:'combat',floor,id,status});
 const s={floorNumber:2,exitBoss:'troll',campaign:[{boss:'ghost'},{boss:'troll'}],run:{results:[result('ghost',1),result('zombie',2),result('troll',2)]}};
 assert.equal(T.forestVictoryMonster(s),'troll');
 s.run.results[2].status='skipped';assert.equal(T.forestVictoryMonster(s),'zombie');
 s.run.results[1].status='skipped';assert.equal(T.forestVictoryMonster(s),null);
 assert.equal(T.CAVERN_DURATION,38);
 assert(T.CAVERN_CUES.every((c,i)=>c.en.length&&/[가-힣]/.test(c.ko)&&c.start<c.end&&(!i||c.start>=T.CAVERN_CUES[i-1].end)&&c.end<=38));
 for(const monster of [...T.MOB_IDS,null]){
  const scene=T.cavernScene(monster);assert.equal(scene.actors.some(a=>a[0]==='monster'),!!monster);
  for(const [id,src] of scene.actors)if(src)assert(fs.existsSync(path.join(__dirname,'..',src)),id);
  for(const src of [scene.score,scene.startBackground,scene.background])assert(fs.existsSync(path.join(__dirname,'..',src)),src);
  for(let t=0;t<=38;t+=.1){const st=scene.state(t);assert(st.curtain>=0&&st.curtain<=1);assert(st.forest>=0&&st.forest<=1);assert(Object.values(st.poses).every(p=>p.length===4&&p.every(Number.isFinite)));assert(st.echoes.every(e=>!e||[e.x,e.y,e.rot,e.scale,e.alpha].every(Number.isFinite)));}
  assert.equal(scene.state(0).curtain,0);assert.equal(scene.state(5).curtain,1);assert.equal(scene.state(38).curtain,0);
  assert.equal(scene.state(11).forest,0);assert.equal(scene.state(18).forest,1);
  assert.equal(scene.state(11).poses.bat1[3],0);assert(scene.state(12.6).poses.bat1[3]>.5);
  assert(scene.state(22.8).echoes.filter(Boolean).length>=2);assert(scene.state(25.3).echoes.every(e=>!e));
  assert(scene.state(34.2).poses.crystalBig[2]>80);assert(scene.state(28).poses.crystalBig[2]<3);
 }
 const app=fs.readFileSync(path.join(__dirname,'../exploration.js'),'utf8');
 assert.match(app,/n===2\?'castle':n===3\?'cavern'/);
 assert.match(app,/forestVictoryMonster\(s\)/);
 assert.match(app,/\{castle:2,cavern:3,volcano:4\}/);
 assert.match(fs.readFileSync(path.join(__dirname,'../dm-cutscenes.html'),'utf8'),/lab=cavern-theatre/);
});

test('live floor handover code stores the destination and actual monster before theatre starts',()=>{
 const vm=require('node:vm'),E=require('../exploration-core.js'),C=require('../dungeon-core.js'),L=require('../campaign-link.js');
 const app=fs.readFileSync(path.join(__dirname,'../exploration.js'),'utf8');
 const cfg={players:4,party:4,length:'normal',difficulty:'medium',campfires:'standard'};
 const s=E.newState(cfg,C.heroesFrom(['knight','barbarian','wizard','cleric'],4));
 s.hp=71;const r=L.ensure(s);r.storyIntro='done';
 let saves=[],shows=[],mounts=0;
 const ctx={s,E,L,TheatreIntro:T,test:false,mapRevealed:false,layoutDraft:null,
  save:()=>saves.push(JSON.parse(JSON.stringify(s))),storyIntro:(...args)=>shows.push(args),mount:()=>mounts++,toast:()=>{},F:()=>E.floor(s)};
 vm.createContext(ctx);vm.runInContext(app.slice(app.indexOf('function nextFloor(){'),app.indexOf('function transitionPortal')),ctx);
 r.results.push({kind:'combat',id:'ghost',floor:1,status:'win'});s.exitBoss='ghost';
 ctx.nextFloor();assert.equal(s.floorNumber,2);assert.equal(s.hp,71);assert.deepEqual(shows[0],[false,'castle','ghost']);assert.equal(saves[0].run.floorTheatre.status,'pending');assert.equal(saves[0].floorNumber,2);
 r.results.push({kind:'combat',id:'spider',floor:2,status:'win'});s.exitBoss='spider';
 ctx.nextFloor();assert.equal(s.floorNumber,3);assert.equal(s.hp,71);assert.deepEqual(shows[1],[false,'cavern','spider']);assert.equal(saves[1].run.floorTheatre.act,'cavern');assert.equal(saves[1].floorNumber,3);
 r.results.push({kind:'combat',id:'golem',floor:3,status:'win'});s.exitBoss='golem';
 ctx.nextFloor();assert.equal(s.floorNumber,4);assert.equal(s.hp,71);assert.deepEqual(shows[2],[false,'volcano','golem']);assert.equal(saves[2].run.floorTheatre.act,'volcano');assert.equal(saves[2].run.floorTheatre.status,'pending');assert.equal(saves[2].floorNumber,4);assert.equal(mounts,0);
});

test('volcano act: 48-second bilingual entrance, actual cavern victory, cage, lightning, four trials in order',()=>{
 const result=(id,floor,status='win')=>({kind:'combat',floor,id,status});
 const s={floorNumber:3,exitBoss:'sorcerer',run:{results:[result('ghost',2),result('golem',3),result('sorcerer',3)]}};
 assert.equal(T.volcanoVictoryMonster(s),'sorcerer');
 s.run.results[2].status='skipped';assert.equal(T.volcanoVictoryMonster(s),'golem');
 s.run.results[1].status='skipped';assert.equal(T.volcanoVictoryMonster(s),null);
 assert.equal(T.VOLCANO_DURATION,48);
 assert.deepEqual(T.VOLCANO_TRIALS.map(a=>a[0]),['Windy Bridge','Burning Gate','Lava Stones','Trial of Memories']);
 assert(T.VOLCANO_CUES.every((c,i)=>c.en.length&&/[가-힣]/.test(c.ko)&&c.start<c.end&&(!i||c.start>=T.VOLCANO_CUES[i-1].end)&&c.end<=48));
 for(const monster of [...T.MOB_IDS,null]){
  const scene=T.volcanoScene(monster);assert.equal(scene.actors.some(a=>a[0]==='monster'),!!monster);
  for(const [id,src] of scene.actors)assert(fs.existsSync(path.join(__dirname,'..',src)),id);
  for(const src of [scene.score,scene.startBackground,scene.background,...scene.extraAssets])assert(fs.existsSync(path.join(__dirname,'..',src)),src);
  for(let t=0;t<=48;t+=.1){const st=scene.state(t);assert(st.curtain>=0&&st.curtain<=1);assert(st.forest>=0&&st.forest<=1);assert(Object.values(st.poses).every(p=>p.length===4&&p.every(Number.isFinite)));assert(Number.isFinite(st.shake));}
  assert.equal(scene.state(0).curtain,0);assert.equal(scene.state(48).curtain,0);
  assert.equal(scene.state(8).forest,0);assert.equal(scene.state(14).forest,1);
  assert(scene.state(15.5).poses.lightning[1]>0);assert(scene.state(20).poses.lightning[1]<-25);
  assert(scene.state(20).poses.scared[1]>50&&scene.state(20).poses.dragon[1]>50);
  assert(scene.state(27).poses.fire1[1]>0);assert(scene.state(33).poses.dragon[1]<-25);
  for(let i=0;i<4;i++){assert(scene.state(35).poses['trial'+i][1]<-25);assert.equal(scene.state(42).poses['trial'+i][1],75.2)}
 }
 const app=fs.readFileSync(path.join(__dirname,'../exploration.js'),'utf8');
 assert.match(app,/n===4\?'volcano'/);assert.match(app,/volcanoVictoryMonster\(s\)/);assert.match(app,/'volcano-theatre'/);
 assert.match(app,/\{castle:2,cavern:3,volcano:4\}/);
 assert.match(fs.readFileSync(path.join(__dirname,'../dm-cutscenes.html'),'utf8'),/lab=volcano-theatre/);
});
