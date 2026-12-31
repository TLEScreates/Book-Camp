/* Exercise real UI controller with a lightweight fake DOM. No browser rendering claim. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),C=require('../dungeon-core.js'),E=require('../exploration-core.js'),D=require('../exploration-activities-data.js');
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function run(search='',realScene=false,theatre=undefined){
 class El{constructor(){this.innerHTML='';this.textContent='';this.hidden=false;this.dataset={};this.style={};this.clientWidth=320;this.clientHeight=200;this.classList={add(){},remove(){},toggle(){}};this.listeners={};}addEventListener(k,f){this.listeners[k]=f;}getContext(){return ctx;}querySelector(){return null;}querySelectorAll(){return [];} }
 const nodes=new Map(),el=s=>{if(!nodes.has(s))nodes.set(s,new El);return nodes.get(s)},store=new Map(),document={querySelector:el,querySelectorAll:()=>[],addEventListener(){},documentElement:new El()},window={addEventListener(){}},loc={search,href:''};
 const sounds=[],forestStarts=[],cavernStarts=[],finaleStarts=[];class Audio{load(){}play(){sounds.push(this.src);return Promise.resolve()}pause(){}}
 const src=fs.readFileSync(require.resolve('../exploration.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.test={dispatch,get s(){return s},get cfg(){return cfg},get view(){return view},get activeModal(){return activeModal},get motion(){return motion},get challenge(){return challenge},get ambush(){return ambush},get mapRevealed(){return mapRevealed},jump,frame,move,object,collect,teacher,dmHub,beginActivity,endChallenge,drawMap,resumeCampaign,receiveResult};})();');
 vm.runInNewContext(src,{document,window,TheatreIntro:theatre,location:loc,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},ExploreCore:E,DungeonCore:C,ExploreActivities:D,CampaignLink:require('../campaign-link.js'),PaperFinaleGames:{has:id=>require('../exploration-finale-games.js').has(id),start(_el,trial,cb){finaleStarts.push(trial.id);return {destroy(){},teacher(){},complete(r){cb(r,false)}}}},PaperCavernGames:{has:id=>require('../exploration-cavern-games.js').has(id),start(_el,trial,cb){cavernStarts.push(trial.id);return {destroy(){},teacher(){},complete(r){cb(r,false)}}}},PaperForestGames:{has:id=>require('../exploration-forest-games.js').has(id),start(_el,trial,cb){forestStarts.push(trial.id);return {destroy(){},teacher(){},complete(r){cb(r,false)}}}},PaperActivity:{start(_el,trial,cb){return {destroy(){},teacher(){},complete(r){cb(r,false)}}}},ExploreRenderer:{create(){return realScene?{position(){return {x:0,z:0,y:1.75,yaw:0}},interactives(){return []},render(){},destroy(){}}:null;}},URLSearchParams,Audio,performance:{now:()=>0},requestAnimationFrame(){},clearTimeout(){},setTimeout(fn,ms){if(ms!==2300&&ms!==3500)fn()},devicePixelRatio:1,Math,console});
 return{t:window.test,el,store,sounds,forestStarts,cavernStarts,finaleStarts,loc};
}

const {t,el,store}=run(),act=(a,data={})=>t.dispatch(a,{dataset:data});
act('setting',{key:'players',value:'4'});act('choose');for(const id of ['barbarian','rogue','knight','wizard'])act('hero',{id});act('start');assert.equal(t.view,'explore');act('ready');
function battleWin(){const L=require('../campaign-link.js'),st=JSON.parse(store.get(L.KEY)),p=st.run.pending;assert.equal(p.kind,'combat');assert.equal(t.view,'combat');p.result={status:'win',hp:80,stars:4,ratings:[],contributions:{}};store.set(L.KEY,JSON.stringify(st));t.resumeCampaign();if(!t.s.finished){act('new-navigator');}}
act('forward');t.frame(1200);assert.notEqual(t.s.room,'entry');
for(let n=1;n<=4;n++){
 const f=E.floor(t.s);assert.equal(f.number,n);
 if(n<4){
  t.jump('hazard1',0);assert.equal(t.activeModal,'');t.frame(1250);assert.equal(t.activeModal,'challenge');assert(el('#modal').innerHTML.includes(D.get(t.s).name));const hp=t.s.hp;act('challenge-skip');act('new-navigator');act('ready');assert.equal(t.s.hp,hp);assert(t.s.completed.includes('hazard1'));
  t.jump('puzzle1',0);assert.equal(t.activeModal,'');assert(el('#activity-intro').innerHTML.includes('question-puppet'));t.frame(1250);assert.equal(t.activeModal,'challenge');assert(el('#modal').innerHTML.includes(D.get(t.s).name));act('challenge-skip');act('new-navigator');act('ready');
  t.jump('mob1',0);assert(t.ambush);t.frame(2000);battleWin();act('ready');
  if(n===3){t.jump('mob2',0);assert(t.ambush);t.frame(2000);battleWin();act('ready');}
  if(n===1)t.jump('key',0);t.frame(2200);assert(el('#scene-targets').innerHTML.includes('data-type="key"'));act('object',{type:'key'});assert(t.s.keys.includes(f.lock));act('new-navigator');act('ready');
  t.jump(f.doorRoom,f.direction(f.doorRoom,'gate'));act('door');assert(t.s.unlocked.includes(f.lock));act('forward');t.frame(1200);assert.equal(t.s.room,'gate');
  if(t.s.exitBoss){assert.equal(t.activeModal,'boss-clue');assert.equal(t.ambush,null);assert(!el('#ambush').innerHTML.includes('boss-puppet'));act('boss-answer',{id:t.s.exitBoss});assert.equal(t.activeModal,'boss-answer');assert.equal(t.ambush,null);act('reveal-boss');assert(t.ambush);t.frame(2000);battleWin();act('ready');}
  t.frame(2200);assert(el('#scene-targets').innerHTML.includes('data-act="next-portal"'));act('next-portal');assert.equal(t.s.floorNumber,n+1);assert.equal(t.s.room,'entry');
 }else{t.jump('gate',2);assert.equal(t.ambush.monster,'dragon');assert.equal(t.s.facing,0);assert.equal(t.ambush.duration,2800);assert(el('#screen').innerHTML.includes('storm-bolt'));t.frame(2900);battleWin();assert.equal(t.activeModal,'finished');assert(t.s.finished);}
}
assert(store.get('bookcamp-exploration-campaign-2-save'));
const lab=run('?test=1'),l=(a,data={})=>lab.t.dispatch(a,{dataset:data});
l('test-rooms');assert(lab.el('#modal').innerHTML.includes('data-floor="4"'));l('test-floor',{floor:'3'});assert.equal(lab.t.s.floorNumber,3);assert.equal(lab.t.s.room,'entry');assert.equal(lab.t.s.encounters.length,2);l('test-rooms');l('grant-test-key');l('reveal-map');l('layout-choice',{key:'a',value:'spider'});l('layout-choice',{key:'b',value:'ghost'});l('layout-choice',{key:'boss',value:'random'});l('apply-layout');assert(lab.t.s.keys.includes('purple'));assert(lab.t.mapRevealed);assert.equal(lab.t.s.room,'entry');
l('test-rooms');l('jump',{id:'gate'});assert(lab.t.ambush.boss);lab.t.frame(2000);l('clear-encounter');l('ready');assert(E.canContinue(lab.t.s));l('test-rooms');l('reset-test-encounters');assert(lab.t.ambush.boss);lab.t.frame(2000);l('clear-encounter');l('ready');l('test-rooms');l('test-floor',{floor:'4'});assert.equal(lab.t.s.floorNumber,4);l('test-rooms');assert(!lab.el('#modal').innerHTML.includes('data-layout-key='));l('test-next');assert.equal(lab.t.ambush.monster,'dragon');lab.t.frame(2900);l('clear-encounter');l('test-rooms');l('test-floor',{floor:'2'});assert.equal(lab.t.s.floorNumber,2);assert.equal(lab.t.s.room,'entry');l('test-rooms');l('randomise-layout');assert.equal(lab.t.s.encounters.length,1);assert.equal(lab.store.size,0);
const practice=run('?test=1&lab=puzzles');assert.equal(practice.t.activeModal,'lab');practice.t.dispatch('lab-floor',{dataset:{floor:'4'}});practice.t.dispatch('lab-activity',{dataset:{id:'windy'}});assert.equal(practice.t.s.floorNumber,4);assert.equal(practice.t.s.room,'path7');practice.t.dispatch('challenge-start',{dataset:{}});assert.equal(practice.t.activeModal,'activity-play');assert.deepEqual(practice.finaleStarts,['windy']);practice.t.endChallenge(false,{stars:4,damage:5,correct:3,total:3,lanes:[]});assert.equal(practice.t.activeModal,'activity-done');practice.t.dispatch('puzzle-lab',{dataset:{}});assert.equal(practice.t.activeModal,'lab');assert.equal(practice.store.size,0);
const forestLab=run('?test=1&lab=puzzles');forestLab.t.dispatch('lab-floor',{dataset:{floor:'2'}});forestLab.t.dispatch('lab-activity',{dataset:{id:'creatures'}});for(const h of forestLab.t.s.heroes.filter((h,i,a)=>a.findIndex(x=>x.owner===h.owner)===i).slice(0,2))forestLab.t.dispatch('challenge-hero',{dataset:{id:h.id}});forestLab.t.dispatch('challenge-start',{dataset:{}});assert.equal(forestLab.t.activeModal,'activity-play');assert.deepEqual(forestLab.forestStarts,['creatures']);forestLab.t.endChallenge(false,{stars:5,damage:0,correct:3,total:3,lanes:[]});forestLab.t.dispatch('puzzle-lab',{dataset:{}});assert.equal(forestLab.t.activeModal,'lab');assert.equal(forestLab.store.size,0);
const cavernLab=run('?test=1&lab=puzzles');cavernLab.t.dispatch('lab-floor',{dataset:{floor:'3'}});cavernLab.t.dispatch('lab-activity',{dataset:{id:'guardians'}});for(const h of cavernLab.t.s.heroes.filter((h,i,a)=>a.findIndex(x=>x.owner===h.owner)===i).slice(0,3))cavernLab.t.dispatch('challenge-hero',{dataset:{id:h.id}});cavernLab.t.dispatch('challenge-start',{dataset:{}});assert.equal(cavernLab.t.activeModal,'activity-play');assert.deepEqual(cavernLab.cavernStarts,['guardians']);cavernLab.t.endChallenge(false,{stars:5,damage:0,correct:3,total:3,lanes:[]});cavernLab.t.dispatch('puzzle-lab',{dataset:{}});assert.equal(cavernLab.t.activeModal,'lab');assert.equal(cavernLab.store.size,0);
console.log('Campaign UI: four-floor traversal, real activity selection, live DM floor changes, monster edits, dragon completion and save isolation passed.');

// The storm rides the scene clock. Thunder fires once after the bolt has
// actually descended. It cannot activate on another floor or replay each frame.
const finale=run('?test=1',true),fa=(a,data={})=>finale.t.dispatch(a,{dataset:data});
finale.el('#sound').onclick();
fa('test-rooms');fa('test-floor',{floor:'4'});
assert(finale.el('#screen').innerHTML.includes('storm-rope'));
finale.t.frame(3500);assert(finale.el('#storm-bolt').style.transform.includes('-113%'));
finale.t.frame(3890);assert(finale.sounds.filter(v=>v?.endsWith('paper-thunder.mp3')).length===1);
finale.t.frame(4040);assert(finale.sounds.filter(v=>v?.endsWith('paper-thunder.mp3')).length===1);
finale.t.frame(5600);assert(finale.el('#storm-bolt').style.transform.includes('-113%'));
fa('test-rooms');fa('test-next');assert.equal(finale.t.ambush.monster,'dragon');
assert(!finale.el('#ambush').innerHTML.includes('<img'),'Visible dragon must not be duplicated by ambush overlay');
assert(finale.sounds.some(v=>v?.endsWith('dragon-roar.mp3')));
assert(finale.sounds.some(v=>v?.endsWith('/dragon.mp3')));
finale.t.frame(410);assert.equal(finale.sounds.filter(v=>v?.endsWith('paper-thunder.mp3')).length,2);
finale.t.frame(2900);fa('clear-encounter');fa('test-rooms');fa('test-floor',{floor:'2'});
assert(!finale.el('#screen').innerHTML.includes('storm-bolt'));
const count=finale.sounds.filter(v=>v?.endsWith('paper-thunder.mp3')).length;
finale.t.frame(19000);assert.equal(finale.sounds.filter(v=>v?.endsWith('paper-thunder.mp3')).length,count);
console.log('Dragon finale: single visible boss, taped storm overlay, synchronized one-shot thunder, boss roar/music, and no weather on other floors passed.');

// DM menu links must start each isolated scene and return to the scene selector.
for(const [lab,act,monster] of [['intro','intro',null],['castle-theatre','castle','skeleton'],['cavern-theatre','cavern','spider'],['volcano-theatre','volcano','golem'],['victory-theatre','victory',null]]){
 let playback;
 const r=run('?test=1&lab='+lab,false,{MOB_IDS:require('../theatre-intro.js').MOB_IDS,play(opts){playback=opts;return {destroy(){}}}});
 assert.equal(r.t.view,'intro');assert.equal(playback.preview,true);assert.equal(playback.act,act);assert.equal(playback.monster,monster);assert.equal(playback.heroes.length,7);
 assert.equal(r.store.size,0);playback.onFinish({skipped:true});assert.equal(r.loc.href,'dm-cutscenes.html?v=20261231-23');assert.equal(r.store.size,0);
}
const menu=run('?test=1');menu.t.dmHub();assert.equal(menu.t.activeModal,'dm');assert.equal((menu.el('#modal').innerHTML.match(/class="dm-popup-tile"/g)||[]).length,6);assert(menu.el('#modal').innerHTML.includes('dm-cutscenes.html?v=20261231-23'));assert(!menu.el('#modal').innerHTML.includes('lab=volcano-theatre'));

// Victory resumes as Act V exactly once; previews never mutate campaign state.
{
 const L=require('../campaign-link.js'),T=require('../theatre-intro.js');let playbacks=[];
 const r=run('?resume=1',false,{MOB_IDS:T.MOB_IDS,play(opts){playbacks.push(opts);return {destroy(){}}}});
 const heroes=C.heroesFrom(['knight','barbarian','archer','wizard','cleric','druid','rogue'],7);
 const state=E.newState({players:7,party:7,difficulty:'medium',length:'normal',campfires:'standard'},heroes);
 L.ensure(state);state.run.storyIntro='done';E.enterFloor(state,4);E.travel(state,'gate');
 L.pending(state,'combat',{monster:'dragon',boss:true}).result={status:'win',hp:90,stars:4,ratings:[]};
 r.store.set(L.KEY,JSON.stringify(state));r.t.resumeCampaign();
 assert.equal(playbacks.length,1);assert.equal(playbacks[0].act,'victory');assert.equal(playbacks[0].preview,false);assert.deepEqual(playbacks[0].heroes,heroes);
 assert.equal(JSON.parse(r.store.get(L.KEY)).run.victoryTheatre,'pending');
 playbacks[0].onFinish({skipped:true});
 assert.equal(r.t.activeModal,'finished');assert(r.el('#modal').innerHTML.includes('Adventure complete!'));assert.equal((r.el('#modal').innerHTML.match(/class="victory-player"/g)||[]).length,7);
 assert.equal(JSON.parse(r.store.get(L.KEY)).run.victoryTheatre,'done');
 r.t.resumeCampaign();assert.equal(playbacks.length,1);
}
