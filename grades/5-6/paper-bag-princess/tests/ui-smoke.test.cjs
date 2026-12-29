/* Test the real UI script and generated markup without relying on a browser binary.
   This does not measure CSS layout or emulate true hardware multitouch. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),C=require('../dungeon-core.js'),M=require('../dungeon-minis.js');
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
class El{
 constructor(){this.innerHTML='';this.textContent='';this.dataset={};this.style={};this.children=[];this.classList={add(){},remove(){},toggle(){}};this.listeners={};}
 addEventListener(k,f){this.listeners[k]=f} getContext(){return ctx} querySelector(){return null} querySelectorAll(){return []} insertAdjacentHTML(){} remove(){}
}
const nodes=new Map(),el=s=>{if(!nodes.has(s))nodes.set(s,new El);return nodes.get(s)},store=new Map();
const document={querySelector:el,body:new El(),addEventListener(){},hidden:false},window={DungeonCore:C,DungeonMinis:M,addEventListener(){}};
class Audio{load(){}play(){return Promise.resolve()}pause(){}}
const source=fs.readFileSync(require.resolve('../dungeon.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.test={dispatch,changeSetting,renderSetup,renderSelect,beginMatch,renderPlan,startTurn,renderMinis,resolveTurn,finishEffects,advance,renderEnd,teacher,tutorial,classInfo,legend,get match(){return match},get cfg(){return cfg},get view(){return view},get minis(){return miniStates},get dm(){return dm},get dmBoards(){return dmBoards},get planLeft(){return planLeft},openDM,exitDM,dmChange,generateDM,renderDM,get phaseTick(){return phaseTick},set tutorialPage(v){tutorialPage=v}};})();');
vm.runInNewContext(source,{document,window,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},location:{search:''},URLSearchParams,Audio,performance:{now:()=>0},requestAnimationFrame(){},clearTimeout(){},setTimeout(){},Math,console});
const t=window.test,S=()=>el('#screen').innerHTML;
assert(t);assert(S().includes('파티 준비'));assert(!S().includes('Visual theme'));
t.openDM();assert.equal(t.view,'dm');assert(S().includes('DM Lab'));assert(S().includes('Play this mini-game'));
for(const c of C.CLASSES)for(const boss of [false,true])for(let v=0;v<3;v++){t.dispatch('dm-hero',{dataset:{id:c.id}});t.dmChange('boss',String(boss));t.dispatch('dm-tab-variant',{dataset:{variant:v}});t.dispatch('dm-play',{});assert.equal(t.view,'dm-trial');let mini=t.dmBoards[0].mini;assert.equal(mini.id,c.id);assert.equal(mini.boss,boss);assert.equal(mini.variant,v);assert(S().includes('Test results'));t.dispatch('dm-back',{});}
t.dispatch('dm-tab',{dataset:{tab:'monsters'}});for(const e of C.MONSTERS){t.dmChange('monster',e.id);assert(S().includes(e.name));assert.equal(t.dm.preview.enemyId,e.id);let n=t.dm.preview.round;t.dispatch('dm-next-round',{});assert.equal(t.dm.preview.round,n+1);t.dispatch('dm-reroll',{});assert.equal(t.dm.preview.round,1);}
t.dmChange('monster','dragon');t.dmChange('phase','2');assert.equal(C.stage(t.dm.preview),2);t.exitDM();assert.equal(t.view,'setup');
for(let p=2;p<=10;p++){t.changeSetting('players',p);assert.equal(S().includes('Party size'),p<=3);}
t.changeSetting('players',7);t.changeSetting('korean',false);t.changeSetting('encounter','zombie');
t.dispatch('choose',{});assert(S().includes('공격'));assert(S().includes('드워프'));
C.CLASSES.slice(0,7).forEach(h=>t.dispatch('hero',{dataset:{id:h.id}}));
t.classInfo();assert(el('#modal-root').innerHTML.includes('공격을 막아요'));t.dispatch('close-modal',{});
t.dispatch('start',{});assert(t.view==='plan');assert(S().includes('DEFEND'));assert(S().includes('라운드 계획'));
const before=JSON.stringify(t.match),time=t.planLeft;t.openDM();assert.equal(t.view,'dm');t.dispatch('dm-tab',{dataset:{tab:'monsters'}});assert(t.dm.live);assert.equal(JSON.stringify(t.dm.preview),before);t.dispatch('dm-next-round',{});assert(!t.dm.live);assert.equal(JSON.stringify(t.match),before);t.dispatch('dm-sim',{});assert.equal(t.dm.sim.length,2);assert(S().includes('65% score'));assert.equal(JSON.stringify(t.match),before);assert.equal(t.planLeft,time);t.exitDM();assert.equal(t.view,'plan');assert.equal(JSON.stringify(t.match),before);
t.dispatch('fill',{});assert.equal(C.assignedHeroes(t.match).length,7);t.dispatch('begin-round',{});assert(t.view==='battle');assert(S().includes('Battle log'));
if(C.current(t.match).some(s=>s.hero)){t.dispatch('start-turn',{});assert(t.view==='mini');assert(S().includes('canvas'));t.minis.forEach(o=>{M.draw(ctx,o.mini,'paper');});const miniRef=t.minis;const savedMatch=JSON.stringify(t.match);t.openDM();t.dispatch('dm-play',{});assert.equal(t.view,'dm-trial');assert.notEqual(t.dmBoards,miniRef);t.exitDM();assert.equal(t.view,'mini');assert.equal(t.minis,miniRef);assert.equal(JSON.stringify(t.match),savedMatch);t.resolveTurn(Object.fromEntries(t.minis.map(o=>[o.hero.id,1])));}else t.dispatch('start-turn',{});
assert.equal(t.view,'result');t.finishEffects();assert(S().includes('Battle log'));t.advance();
t.dispatch('do-exit',{});t.changeSetting('players',10);t.changeSetting('encounter','dragon');t.dispatch('choose',{});C.CLASSES.forEach(h=>t.dispatch('hero',{dataset:{id:h.id}}));t.dispatch('start',{});assert.equal(t.match.slots.length,10);assert(S().includes('TURN 10'));t.dispatch('fill',{});t.dispatch('begin-round',{});t.dispatch('start-turn',{});assert.equal(t.minis.length,1);assert(t.minis[0].mini.boss);
for(let i=0;i<5;i++){t.tutorialPage=i;t.tutorial();assert(el('#modal-root').innerHTML.includes('tutorial-image'));}
for(const id of Object.keys(M.V))for(const b of [false,true])for(let v=0;v<3;v++)M.draw(ctx,M.create(id,v,'hard',b),'paper');
console.log('UI smoke: setup, bilingual selection, plan, battle, minigames, resolution, 10-player dragon, five tutorials, all 60 direct DM trials, monster rerolls and live-party isolation passed.');
