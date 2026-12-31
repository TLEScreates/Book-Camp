const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {fitRatio,blockSecondary}=require('../classroom-kiosk.js');
const base=path.resolve(__dirname,'..');
function pages(dir){
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?pages(path.join(dir,x.name)):x.name.endsWith('.html')?[path.join(dir,x.name)]:[]);
}
test('all classroom pages use the shared input and overflow policy',()=>{
  const html=pages(base);
  assert.equal(html.length,28);
  for(const file of html){
    const source=fs.readFileSync(file,'utf8');
    for(const asset of ['classroom-kiosk.css','classroom-kiosk.js']){
      const refs=[...source.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]).filter(s=>s.includes(asset));
      assert.equal(refs.length,1,file);
      assert.equal(path.resolve(path.dirname(file),refs[0].split('?')[0]),path.join(base,asset));
    }
  }
});
test('secondary click cancelled but primary, middle and touch input preserved',()=>{
  for(const type of ['contextmenu','pointerdown','pointerup','mousedown','mouseup','auxclick']){
    for(const button of [0,1,2]){
      let prevented=0,stopped=0;
      blockSecondary({type,button,preventDefault(){prevented++},stopImmediatePropagation(){stopped++}});
      assert.equal(prevented,Number(type==='contextmenu'||button===2));
      assert.equal(stopped,prevented);
    }
  }
});
test('fitting preserves comfortable size and only reduces overflowing layouts',()=>{
  assert.equal(fitRatio(1920,1080,1600,900),1);
  assert.equal(fitRatio(1366,768,1366,960),.8);
  assert.equal(fitRatio(1024,600,1280,750),.8);
  assert.equal(fitRatio(400,200,2000,2000),.28);
});
test('next question footer is left aligned and other actions keep their layout',()=>{
  const css=fs.readFileSync(path.join(base,'classroom-kiosk.css'),'utf8');
  assert.match(css,/:has\(#snow-footer \[data-act="question"\]\) #snow-footer\s*\{[^}]*order:-1;[^}]*margin-right:auto;[^}]*justify-content:flex-start;/);
});
