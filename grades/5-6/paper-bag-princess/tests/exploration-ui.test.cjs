/* Exercise real UI controller with a lightweight fake DOM. No browser rendering claim. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),C=require('../dungeon-core.js'),E=require('../exploration-core.js');
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function run(search=''){
 class El{constructor(){this.innerHTML='';this.textContent='';this.hidden=false;this.dataset={};this.style={};this.clientWidth=320;this.clientHeight=200;this.classList={add(){},remove(){},toggle(){}};this.listeners={};}addEventListener(k,f){this.listeners[k]=f;}getContext(){return ctx;}querySelector(){return null;}querySelectorAll(){return [];} }
 const nodes=new Map(),el=s=>{if(!nodes.has(s))nodes.set(s,new El);return nodes.get(s)},store=new Map(),document={querySelector:el,querySelectorAll:()=>[],addEventListener(){},documentElement:new El()},window={addEventListener(){}},loc={search,href:''};
 class Audio{load(){}play(){return Promise.resolve()}pause(){}}
 const src=fs.readFileSync(require.resolve('../exploration.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.test={dispatch,get s(){return s},get cfg(){return cfg},get view(){return view},get activeModal(){return activeModal},get motion(){return motion},get challenge(){return challenge},get ambush(){return ambush},get mapRevealed(){return mapRevealed},jump,frame,move,object,collect,teacher,dmHub,beginChallenge,endChallenge,drawMap};})();');
 vm.runInNewContext(src,{document,window,location:loc,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},ExploreCore:E,DungeonCore:C,ExploreRenderer:{create(){return null;}},URLSearchParams,Audio,performance:{now:()=>0},requestAnimationFrame(){},clearTimeout(){},setTimeout(fn,ms){if(ms!==2300)fn()},devicePixelRatio:1,Math,console});
 return{t:window.test,el,store};
}
const {t,el,store}=run();function act(a,data={}){t.dispatch(a,{dataset:data});}
act('setting',{key:'players',value:'4'});act('choose');for(const id of ['barbarian','rogue','knight','wizard'])act('hero',{id});act('start');E.applyLayout(t.s,['spider'],null);assert.equal(t.view,'explore');assert.equal(t.s.room,'entry');assert.equal(t.activeModal,'handover');act('ready');
act('forward');t.frame(1200);assert.equal(t.s.room,'hall');act('right');t.frame(600);assert.equal(t.s.facing,1);act('forward');assert.equal(t.activeModal,'');assert.equal(t.s.room,'hall');assert(!t.motion);act('door');assert(el('#toast').textContent.includes('Find the blue key'));
act('left');t.frame(600);act('forward');t.frame(1200);assert.equal(t.s.room,'junction');act('forward');t.frame(1200);assert.equal(t.s.room,'key');assert(el('#scene-targets').innerHTML.includes('data-type="key"'));act('object',{type:'key'});assert(t.s.keys.includes('blue'));assert(t.s.completed.includes('key'));act('new-navigator');assert.equal(t.s.navigator,2);act('ready');t.frame(1500);assert(!el('#scene-targets').innerHTML.includes('data-type="key"'));
t.jump('hall',1);act('door');assert(t.s.unlocked.includes('blue'));assert.equal(t.activeModal,'');assert.equal(t.s.room,'hall');
for(const r of E.completionRooms)t.jump(r.id,0,false);
assert(E.canPortal(t.s));assert(!t.s.visited.includes('gate'));assert.equal(E.explorationCount(t.s),8);
t.jump('junction',0,false);t.frame(1500);assert(el('#scene-targets').innerHTML.includes('data-act="portal"'));act('portal');assert.equal(t.s.room,'hall');assert.equal(t.s.facing,1);
act('forward');t.frame(1200);assert.equal(t.s.room,'gate');t.frame(1500);assert(el('#scene-targets').innerHTML.includes('data-act="next-portal"'));assert.equal(E.explorationCount(t.s),8);assert(!t.s.finished);
act('dm');assert(el('#modal').innerHTML.includes('lab=monsters'));act('close');assert(store.get('bookcamp-exploration-prototype-1-save'));act('teacher');act('heal-party');assert.equal(t.s.hp,100);act('close');act('next-portal');assert(t.s.finished);assert.equal(t.activeModal,'finished');
const lab=run('?test=1');const la=(a,data={})=>lab.t.dispatch(a,{dataset:data});
la('test-rooms');la('reveal-map');assert(lab.t.mapRevealed);assert.equal(E.explorationCount(lab.t.s),2); // entry and hall
 
la('grant-test-key');assert(lab.t.s.keys.includes('blue'));la('test-return');assert(E.canPortal(lab.t.s));la('portal');assert.equal(lab.t.s.room,'hall');
la('test-rooms');la('reset-test-floor');assert.equal(lab.t.s.room,'entry');assert(!E.canPortal(lab.t.s));assert(!lab.t.mapRevealed);assert(!lab.t.s.keys.length);
for(const monster of E.MOB_IDS){la('test-rooms');la('test-monster',{id:monster});assert.equal(lab.t.s.encounters[0].monster,monster);assert(lab.t.ambush);assert(!lab.el('#ambush').hidden);assert(lab.el('#ambush').innerHTML.includes('enemy-'+monster));la('forward');assert(!lab.t.motion);lab.t.frame(2000);assert.equal(lab.t.activeModal,'encounter');la('clear-encounter');assert(lab.el('#ambush').hidden);assert(lab.t.s.encounterCleared.includes('watch'));la('ready');lab.t.jump('watch',0);assert(!lab.t.ambush);}
la('test-rooms');la('jump',{id:'bridge'});assert.equal(lab.t.activeModal,'challenge');la('retreat-risk');assert.equal(lab.t.s.room,'key');assert(!lab.t.s.completed.includes('bridge'));
la('test-rooms');la('jump',{id:'bridge'});la('challenge-skip');assert(lab.t.s.completed.includes('bridge'));assert.equal(lab.t.s.hp,100);la('new-navigator');la('ready');
la('test-rooms');la('test-next');assert.equal(lab.t.s.room,'gate');la('next-portal');assert(lab.t.s.finished);assert.equal(lab.store.size,0);
// Set two regular monsters and a mini-boss through the actual DM layout menu.
la('reset-test-floor');la('test-rooms');assert.equal(lab.t.activeModal,'test');assert(lab.el('#modal').innerHTML.includes('data-layout-key="a"'));assert(lab.el('#modal').innerHTML.includes('data-layout-key="b"'));assert(lab.el('#modal').innerHTML.includes('data-layout-key="boss"'));
la('layout-choice',{key:'a',value:'zombie'});la('layout-choice',{key:'b',value:'ghost'});la('layout-choice',{key:'boss',value:'sorcerer'});
la('layout-choice',{key:'boss',value:'ghost'});la('apply-layout');assert.equal(lab.t.s.encounters.length,2);assert.equal(lab.t.s.exitBoss,'sorcerer');assert.equal(lab.t.s.room,'entry');
la('test-rooms');la('jump',{id:'archive'});assert(lab.t.ambush);assert(lab.el('#ambush').innerHTML.includes('enemy-ghost'));lab.t.frame(2000);la('clear-encounter');la('ready');assert(!lab.t.s.completed.includes('archive'));lab.t.frame(2200);assert(lab.el('#scene-targets').innerHTML.includes('data-type="note"'));la('object',{type:'note'});assert(lab.t.s.notes.length);
la('new-navigator');la('ready');la('test-rooms');la('test-next');assert(lab.t.ambush.boss);assert(!E.canContinue(lab.t.s));lab.t.frame(2000);assert(lab.el('#modal').innerHTML.includes('Mini-boss'));la('clear-encounter');la('ready');lab.t.frame(2100);assert(E.canContinue(lab.t.s));assert(lab.el('#scene-targets').innerHTML.includes('data-act="next-portal"'));la('next-portal');assert(lab.t.s.finished);assert.equal(lab.store.size,0);
// Live edits preserve progress and update the encounter renderer in place.
const live=run('?test=1'),l=(a,data={})=>live.t.dispatch(a,{dataset:data});
live.t.s.hp=47;live.t.s.used=[1,2];l('test-rooms');l('grant-test-key');l('reveal-map');l('jump',{id:'gate'});assert(E.canContinue(live.t.s));
l('test-rooms');l('layout-choice',{key:'a',value:'zombie'});l('layout-choice',{key:'b',value:'ghost'});l('layout-choice',{key:'boss',value:'random'});
const snapshot=()=>JSON.stringify({room:live.t.s.room,facing:live.t.s.facing,visited:live.t.s.visited,hp:live.t.s.hp,keys:live.t.s.keys,unlocked:live.t.s.unlocked,used:live.t.s.used,navigator:live.t.s.navigator});
const before=snapshot();
l('apply-layout');assert.equal(live.t.s.encounters[0].monster,'zombie');assert.equal(live.t.s.encounters[1].monster,'ghost');assert(!['zombie','ghost'].includes(live.t.s.exitBoss));assert(live.t.ambush.boss);assert(live.t.mapRevealed);
assert.equal(snapshot(),before);
live.t.frame(2000);l('clear-encounter');l('ready');assert(E.canContinue(live.t.s));
l('test-rooms');l('reset-test-encounters');assert(live.t.ambush.boss);assert(!E.canContinue(live.t.s));assert.equal(live.t.s.hp,47);assert(live.t.s.keys.includes('blue'));
live.t.frame(2000);l('clear-encounter');l('ready');l('test-rooms');l('layout-choice',{key:'boss',value:''});l('apply-layout');assert(E.canContinue(live.t.s));
l('test-rooms');l('jump',{id:'hall'});const visits=JSON.stringify(live.t.s.visited);l('test-rooms');l('randomise-layout');assert.equal(live.t.s.room,'hall');assert.equal(JSON.stringify(live.t.s.visited),visits);assert.equal(live.t.s.hp,47);assert(E.MOB_IDS.includes(live.t.s.encounters[0].monster));assert.equal(live.t.s.encounterCleared.length,0);
const layout=JSON.stringify([live.t.s.encounters,live.t.s.exitBoss]);l('test-rooms');l('reset-test-floor');assert.equal(live.t.s.room,'entry');assert.equal(live.t.s.hp,100);assert(!live.t.s.keys.length);assert(!live.t.mapRevealed);assert.equal(JSON.stringify([live.t.s.encounters,live.t.s.exitBoss]),layout);assert.equal(live.store.size,0);
const practice=run('?test=1&lab=puzzles');assert.equal(practice.t.s.room,'hall');assert.equal(practice.t.activeModal,'lab');for(const mode of ['solo','duo','trio','party','secret']){practice.t.dispatch('test-challenge',{dataset:{mode}});assert(practice.el('#modal').innerHTML.includes(mode.toUpperCase()));if(['solo','duo','trio'].includes(mode))for(const h of practice.t.s.heroes.slice(0,E.countFor(mode,4)))practice.t.dispatch('challenge-hero',{dataset:{id:h.id}});practice.t.dispatch('challenge-start',{dataset:{}});assert.equal(practice.t.activeModal,'question');practice.t.dispatch('challenge-skip',{dataset:{}});assert.equal(practice.t.activeModal,'activity-done');practice.t.dispatch('puzzle-lab',{dataset:{}});}assert.equal(practice.store.size,0);
console.log('Exploration UI controller: direct touch, 8-room completion, return-to-door, next-floor transition, ambush lockout, risk retreat, all DM controls, and save isolation passed.');
