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
 assert(T.stateAt(70).poses.map[1]<90);assert(T.stateAt(80).poses.map[1]<0);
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
 ({game,endings,controls}=await launch(10,true));advance(350);assert(game.completed);assert.equal(endings.length,0);assert(document.body.children.length===1);controls[1].events.click();assert(!game.completed);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);
 ({game,endings,controls}=await launch(7,true,'castle','golem'));advance(28);const chosen=find(document.body.children[0],'theatre-set').children.find(n=>n.dataset.actor==='monster');assert(chosen.firstChild.src.endsWith('enemy-golem.webp'));assert(!chosen.hidden);
 advance(115);assert(game.completed);assert.equal(endings.length,0);controls[1].events.click();assert.equal(game.elapsed,0);controls[4].events.click();assert.deepEqual(endings,[{skipped:true}]);
 ({game,endings,controls}=await launch(10,false,'castle',null));assert(!find(document.body.children[0],'theatre-set').children.some(n=>n.dataset.actor==='monster'));advance(140);assert.deepEqual(endings,[{skipped:false}]);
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
 assert.match(app,/floorTheatre=\{act:'castle',monster,status:'pending'\}/);
 assert.match(app,/save\(\);storyIntro\(false,'castle',monster\)/);
 assert.match(app,/floorTheatre=\{act:'castle',monster,status:'done'\};save\(\);mount\(\)/);
 assert.match(app,/r\.floorTheatre\.status==='pending'/);
});
