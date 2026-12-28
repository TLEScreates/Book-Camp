const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'camp-classroom.js'),'utf8'),css=fs.readFileSync(path.join(root,'camp-classroom.css'),'utf8');
const saved=new Map();
function open(){
 const listeners={},events=[],rootEl={dataset:{}},button={attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){listeners[k]=f}};
 const context={setAttribute(){},append(){},contains(){return false}};let creates=0;const host={classList:{add(){}},append(b){assert.ok(b===button||b===context)}};
 const document={documentElement:rootEl,body:{classList:{add(){}}},querySelector(sel){return sel.includes('guide-content')?null:host},querySelectorAll(){return []},createElement(){return creates++===0?button:context},dispatchEvent(e){events.push(e)}};
 vm.runInNewContext(src,{document,localStorage:{getItem(k){return saved.get(k)},setItem(k,v){saved.set(k,v)}},window:{addEventListener(k,f){listeners[k]=f}},CustomEvent:class {constructor(type,opts){this.type=type;this.detail=opts.detail}},MutationObserver:class {observe(){}},requestAnimationFrame(){}});
 return {rootEl,button,listeners,events};
}
let a=open();assert.equal(a.rootEl.dataset.campAssist,'off');assert.equal(a.button.attrs['aria-pressed'],'false');
a.listeners.click();assert.equal(a.rootEl.dataset.campAssist,'on');assert.equal(a.button.attrs['aria-pressed'],'true');assert.equal(a.events.at(-1).detail,true);
let b=open();assert.equal(b.rootEl.dataset.campAssist,'on');b.listeners.click();assert.equal(b.rootEl.dataset.campAssist,'off');
a.listeners.pageshow();assert.equal(a.rootEl.dataset.campAssist,'off');
assert.match(css,/\[lang="ko"\]:not\(\.camp-always-ko\)/);
assert.match(css,/\.battle-option:not\(\.correct\)/);
assert.match(css,/\.snow-option:not\(\.is-answer\)/);
let count=0;
function walk(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,f.name);if(f.isDirectory())walk(p);else if(f.name.endsWith('.html')){const s=fs.readFileSync(p,'utf8');if(s.includes('camp-classroom.js')){assert.match(s,/camp-classroom\.css/);count++;}}}}
walk(path.join(root,'grades'));assert.equal(count,12);
const questions=require(path.join(root,'grades/5-6/secret-pizza-party/heist-questions.js'));
assert.equal(questions.length,172);assert.ok(questions.every(q=>q.ko?.trim()));
assert.match(src,/tutorialAreas=.*\.guide-shell/);assert.match(src,/markTutorials/);assert.match(css,/--camp-question:clamp\(32px,min\(4.5vw,6.2vh\),74px\)/);assert.match(css,/\.camp-context-source\{display:none!important\}/);
console.log('PASS: persistent Assist mode, immediate on/off changes, all 12 game/help pages, bilingual power-up exception and English answer selectors.');
// Exercise the shared rail against a small DOM model rather than modifying
// the original game handlers. The actual browser layout still needs board testing.
{
 const nodes=[];
 class El{
  constructor(){this.attrs={};this.dataset={};this.children=[];this.classes=new Set();this.classList={add:c=>this.classes.add(c),remove:c=>this.classes.delete(c),toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c)};this.parentElement={};this.innerHTML='';this.disabled=false;this.isConnected=true;this.events={};}
  setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]??null}
  append(...children){this.children.push(...children);children.forEach(c=>c.parentElement=this)}
  addEventListener(k,f){this.events[k]=f} click(){this.events.click?.()}
  closest(sel){if(sel==='[hidden]')return this.hidden?this:null;if(sel==='.camp-always-ko')return this.tutorial?this:null;return null}
  querySelectorAll(){return []} querySelector(){return null} contains(x){return this===x||this.children.includes(x)}
  matches(sel){return this.team===true} remove(){this.parentElement.children=this.parentElement.children.filter(c=>c!==this)}
 }
 const rootEl={dataset:{}},body=new El(),host=new El(),tutorial=new El(),source=new El(),team=new El();source.innerHTML='Next question →';source.tutorial=true;team.team=true;team.innerHTML='Team 1';team.setAttribute('aria-pressed','false');
 let originalClicks=0,marks=0;source.addEventListener('click',()=>originalClicks++);team.addEventListener('click',()=>{marks++;team.setAttribute('aria-pressed','true')});
 let targets=[source,team],observe,frame;
 const doc={documentElement:rootEl,body,querySelector(sel){return sel.includes('guide-content')?null:host},querySelectorAll(sel){if(sel.startsWith('.tutorial,.snow-tutorial'))return [tutorial];if(sel.startsWith('.toolbar button'))return targets;if(sel.startsWith('.game-overlay'))return [];return []},createElement(){const e=new El();nodes.push(e);return e},dispatchEvent(){}};
 vm.runInNewContext(src,{document:doc,window:{addEventListener(){}},localStorage:{getItem(){return null}},CustomEvent:class{},MutationObserver:class{constructor(cb){observe=cb}observe(){}},requestAnimationFrame(cb){frame=cb},getComputedStyle(){return {display:'block',visibility:'visible'}}});
 const rail=host.children[1],next=rail.children[0],mark=rail.children[1];
 assert.ok(tutorial.classes.has('camp-always-ko'));assert.ok(next.classes.has('camp-always-ko'));assert.ok(source.classes.has('camp-context-source'));assert.ok(mark.classes.has('camp-team-action'));
 next.click();mark.click();assert.equal(originalClicks,1);assert.equal(marks,1);
 observe([{target:source}]);frame();assert.equal(mark.getAttribute('aria-pressed'),'true');
 source.disabled=true;observe([{target:source}]);frame();assert.equal(next.disabled,true);next.click();assert.equal(originalClicks,1);
 targets=[];observe([{target:body}]);frame();assert.equal(rail.children.length,0);assert.ok(!source.classes.has('camp-context-source'));
 console.log('PASS: tutorial marking, mirrored teacher action dispatch, team marking, disabled state, and dynamic removal.');
}
