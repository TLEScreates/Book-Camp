const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'camp-classroom.js'),'utf8'),css=fs.readFileSync(path.join(root,'camp-classroom.css'),'utf8');
const saved=new Map();
function open(){
 const listeners={},events=[],rootEl={dataset:{}},button={attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){listeners[k]=f}};
 const host={classList:{add(){}},append(b){assert.equal(b,button)}};
 const document={documentElement:rootEl,body:{classList:{add(){}}},querySelector(){return host},querySelectorAll(){return []},createElement(){return button},dispatchEvent(e){events.push(e)}};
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
console.log('PASS: persistent Assist mode, immediate on/off changes, all 12 game/help pages, bilingual power-up exception and English answer selectors.');
