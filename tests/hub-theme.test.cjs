const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../hub-theme.js'),'utf8');
const saved=new Map();
function page(blocked=false){
 const root={dataset:{}},button={attrs:{},setAttribute(n,v){this.attrs[n]=v;},addEventListener(n,cb){this[n]=cb;}},meta={};
 const localStorage={getItem(k){if(blocked)throw Error('storage unavailable');return saved.get(k);},setItem(k,v){if(blocked)throw Error('storage unavailable');saved.set(k,v);}};
 const document={documentElement:root,readyState:'complete',querySelector(s){return s.includes('toggle')?button:meta;}};
 vm.runInNewContext(script,{document,localStorage});
 return {root,button,meta};
}
let p=page();assert.equal(p.root.dataset.hubTheme,'light');
p.button.click();assert.equal(p.root.dataset.hubTheme,'dark');assert.equal(p.button.attrs['aria-pressed'],'true');assert.ok(p.button.innerHTML.includes('Light mode'));
p=page();assert.equal(p.root.dataset.hubTheme,'dark');p.button.click();assert.equal(p.root.dataset.hubTheme,'light');
p=page();assert.equal(p.root.dataset.hubTheme,'light');
p=page(true);p.button.click();assert.equal(p.root.dataset.hubTheme,'dark');
console.log('PASS: hub toggle, restored preference, accessible pressed state, storage unavailable fallback.');
