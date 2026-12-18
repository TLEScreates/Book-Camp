const fs=require('fs'), path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const gameDir=path.join(root,'grades/3-4/skeleton-hiccups');
const source=fs.readFileSync(path.join(gameDir,'skeleton-games.js'),'utf8');
function test(slug,max){
 class E{
   constructor(data={}){this.dataset=data;this.style={};this.listeners={};this.hidden=false;this.attrs={};this.classList={add:()=>{}};this.innerHTML='';this.textContent='';}
   addEventListener(e,fn){this.listeners[e]=fn}
   setAttribute(k,v){this.attrs[k]=v}
   click(){assert(this.listeners.click,'missing click handler');this.listeners.click()}
 }
 const play=new E(),round=new E(),progress=new E(),restart=new E(),fill=new E();
 const doc={body:{dataset:{game:slug}},getElementById(id){return {play,round,progress,restart}[id]},addEventListener(){},querySelectorAll(sel){
  if(sel==='[data-count]')return [...play.innerHTML.matchAll(/data-count="(\d+)"/g)].map(m=>new E({count:m[1]})).map(e=>{const k='count'+e.dataset.count;if(!registry[k])registry[k]=e;return registry[k]});
  if(sel==='[data-main]'){if(!play.innerHTML.includes('data-main'))return [];registry.main=new E();return [registry.main]}
  throw new Error(sel);
 },querySelector(sel){
  if(sel==='.progress-fill')return fill;
  if(sel==='.mystery-image')return new E();
  const id=sel.slice(1);
  if(!play.innerHTML.includes('id="'+id+'"'))return null;
  const e=new E();registry[id]=e;return e;
 }};
 let registry={};
 class Pic{set src(src){assert(fs.existsSync(path.resolve(gameDir,src)),src)}}
 vm.runInNewContext(source,{document:doc,Image:Pic,confirm:()=>true,clearTimeout(){},setTimeout(){},console});
 assert(play.innerHTML.includes('How to play'));
 registry['count'+max].click();registry.start.click();
 const seen=new Set(),layouts=new Set();
 const layout=()=>[...play.innerHTML.matchAll(/class="fossil(?: missing| highlight)?" style="([^"]+)"/g)].map(m=>m[1]);
 for(let i=0;i<max;i++){
  assert(round.textContent==='Round '+(i+1)+' / '+max);
  if(slug==='bone-trouble'){
   assert.equal((play.innerHTML.match(/class="tag tag-(?:left|right)"/g)||[]).length,10);
   assert.equal((play.innerHTML.match(/class="fossil"/g)||[]).length,10);
   const before=layout();assert.equal(before.length,10);layouts.add(before.join('|'));
   const numbers=[...play.innerHTML.matchAll(/class="tag-number">(\d+)</g)].map(m=>Number(m[1])).sort((a,b)=>a-b);
   assert.deepEqual(numbers,[1,2,3,4,5,6,7,8,9,10]);
   for(const [xKey,yKey,w,h] of [['x','y',17,29],['portrait-x','portrait-y',28,19]]){
    const pts=before.map(st=>{const val=k=>Number(st.match(new RegExp('--'+k+':([\\d.]+)%'))[1]);return [val(xKey),val(yKey)]});
    for(let j=0;j<pts.length;j++){
     const [x,y]=pts[j]; assert(x>=w/2 && x<=100-w/2 && y>=h/2 && y<=100-h/2,'outside board');
     for(let k=0;k<j;k++)assert(Math.abs(x-pts[k][0])>=w || Math.abs(y-pts[k][1])>=h,'overlapping slots');
    }
   }
   registry.main.click();
   assert.deepEqual(layout(),before,'positions shifted on hide');
   assert.equal((play.innerHTML.match(/class="tag tag-(?:left|right)"/g)||[]).length,0);
   assert.equal((play.innerHTML.match(/class="fossil missing"/g)||[]).length,1);
   assert.equal((play.innerHTML.match(/<img /g)||[]).length,9);
   registry.main.click();
   assert.deepEqual(layout(),before,'positions shifted on reveal');
   assert.equal((play.innerHTML.match(/class="tag tag-(?:left|right)"/g)||[]).length,10);
   const target=play.innerHTML.match(/class="fossil highlight"[^>]*><div class="fossil-object"><img src="([^"]+)/)[1];seen.add(target);
  }else{
   assert.equal((play.innerHTML.match(/class="choice"/g)||[]).length,4);
   assert.equal((play.innerHTML.match(/class="english"/g)||[]).length,4);
   registry.main.click();
   if(slug==='guess-the-creature'){
    assert.equal((play.innerHTML.match(/class="pair-card"/g)||[]).length,2);
    const target=play.innerHTML.match(/class="pair-card"><img src="([^"]+)/)[1];seen.add(target);
   }else{
    assert.equal((play.innerHTML.match(/class="choice correct"/g)||[]).length,1);
    assert.equal((play.innerHTML.match(/class="choice incorrect"/g)||[]).length,3);
    const target=play.innerHTML.match(/class="choice correct".*?class="english">([^<]+)/)[1];seen.add(target);
   }
  }
  registry.main.click();
 }
 assert.equal(seen.size,max,'duplicate answer');
 if(slug==='bone-trouble')assert.equal(layouts.size,max,'repeated layout');
 assert(play.innerHTML.includes('Well done!'));
 registry.again.click();assert(play.innerHTML.includes('How to play'));
 console.log(slug, max+' rounds, all states passed');
}
test('guess-the-bone',12);test('bone-trouble',10);test('guess-the-creature',12);
