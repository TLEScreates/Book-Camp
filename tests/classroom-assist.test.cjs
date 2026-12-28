const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'camp-classroom.js'),'utf8'),css=fs.readFileSync(path.join(root,'camp-classroom.css'),'utf8');
const saved=new Map();
function open(){
 const listeners={},events=[],rootEl={dataset:{}},button={attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){listeners[k]=f}};
 const host={classList:{add(){}},append(b){assert.equal(b,button)}};
 const document={documentElement:rootEl,body:{classList:{add(){}}},querySelector(sel){return sel.includes('guide-content')?null:host},querySelectorAll(){return []},createElement(){return button},dispatchEvent(e){events.push(e)}};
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
assert.match(src,/tutorialAreas=.*\.guide-shell/);assert.match(src,/markTutorials/);assert.match(css,/--camp-question:clamp\(32px,min\(4.5vw,6.2vh\),74px\)/);assert.doesNotMatch(css,/camp-rail|camp-context|position:fixed!important/);assert.doesNotMatch(src,/syncTeacherControls|camp-context/);
console.log('PASS: persistent Assist mode, immediate on/off changes, all 12 game/help pages, bilingual power-up exception and English answer selectors.');
// The original game buttons are not hidden or cloned; layout uses flex order.
assert.match(css,/flex-flow:row wrap!important/);
assert.match(css,/order:-1;margin-left:0!important/);
assert.match(css,/--camp-instruction:clamp\(25px/);
let pageCount=0,themeCount=0;
function checkPages(dir){
 for(const f of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,f.name);
  if(f.isDirectory()){if(f.name!=='.git'&&f.name!=='assets')checkPages(file);continue;}
  if(!f.name.endsWith('.html'))continue;
  const html=fs.readFileSync(file,'utf8');pageCount++;
  assert.match(html,/camp-classroom\.css\?v=20261228-3/);
  if(html.includes('camp-classroom.js'))assert.match(html,/camp-classroom\.js\?v=20261228-3/);
  if(html.includes('hub-theme-toggle')){
   themeCount++;const header=html.match(/<header[^>]*>[\s\S]*?<\/header>/)?.[0]||'';
   assert.match(header,/data-hub-theme-toggle/,file);
  }
 }
}
checkPages(root);assert.equal(pageCount,22);assert.equal(themeCount,11);
console.log('PASS: horizontal top controls on all 22 pages, 11 theme buttons moved into headers, no rail or duplicated controls, font and Korean support preserved.');
