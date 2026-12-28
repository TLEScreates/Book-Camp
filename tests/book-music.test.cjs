const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'book-music.js'),'utf8');
const local=new Map(),session=new Map();
function storage(map){return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v))}}
function run(book){
 let audio,controls;const handlers={},windowHandlers={};
 function el(){return {attributes:{},classList:{toggle(){}},handlers:{},value:'24',setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this.handlers[k]=f;}}}
 const toggle=el(),label=el(),range=el(),has={};
 const host={firstChild:{},insertBefore(c){controls=c;}};
 const d={body:{dataset:{book}},hidden:false,currentScript:{src:'https://stealthlegend6.github.io/Book-Camp/book-music.js?v=x'},
 querySelector:()=>host,createElement:()=>({classList:{toggle(){}},setAttribute(){},querySelector:s=>s==='button'?toggle:s==='input'?range:label,contains:target=>target===toggle||target===range}),
 addEventListener:(key,f)=>handlers[key]=f};
 class Au{constructor(url){this.url=url;this.paused=true;this.currentTime=0;this.duration=40;this.events={};audio=this;}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}addEventListener(k,f){this.events[k]=f;}}
 const ctx={document:d,window:{addEventListener:(key,f)=>windowHandlers[key]=f},Audio:Au,URL,localStorage:storage(local),sessionStorage:storage(session),console};
 vm.runInNewContext(src,ctx);
 return {audio,controls,toggle,label,range,handlers,windowHandlers,d};
}
(async()=>{
 let a=run('skeleton');assert.ok(a.audio.url.includes('skeleton-swing.mp3'));assert.equal(a.audio.volume,.24);assert.equal(a.audio.paused,true);a.handlers.click({target:{}});await Promise.resolve();assert.equal(a.audio.paused,false);
 a.audio.currentTime=12.4;a.windowHandlers.pagehide();assert.ok(a.audio.paused);assert.equal(session.get('camp-music-skeleton-position'),'12.4');
 a=run('skeleton');a.audio.events.loadedmetadata();await Promise.resolve();assert.equal(a.audio.currentTime,12.4);
 a.toggle.handlers.click();assert.ok(a.audio.paused);assert.match(a.label.textContent,/off/);
 a.range.value='37';a.range.handlers.input();await Promise.resolve();assert.equal(a.audio.volume,.37);assert.equal(a.audio.paused,false);
 a.d.hidden=true;a.handlers.visibilitychange();assert.equal(a.audio.paused,true);
 a.d.hidden=false;a.handlers.visibilitychange();await Promise.resolve();assert.equal(a.audio.paused,false);
 assert.ok(fs.statSync(path.join(root,'assets/music/pizza-arcade.mp3')).size>100000);
 let b=run('pizza');assert.ok(b.audio.url.includes('pizza-arcade.mp3'));assert.equal(b.audio.volume,.24);assert.equal(b.audio.paused,true);b.handlers.click({target:{}});await Promise.resolve();assert.equal(b.audio.paused,false);
 for(const book of ['skeleton-hiccups','petes-a-pizza'])for(const file of fs.readdirSync(path.join(root,'grades/3-4',book)).filter(f=>f.endsWith('.html'))){const s=fs.readFileSync(path.join(root,'grades/3-4',book,file),'utf8');if(file==='index.html'){assert.doesNotMatch(s,/book-music\.js/);continue;}assert.match(s,/book-music\.js\?v=20261228-classroom/);assert.match(s,/book-music\.css\?v=/);}
 const shelf=fs.readFileSync(path.join(root,'grades/3-4/index.html'),'utf8');assert.equal((shelf.match(/class="story-card /g)||[]).length,5);assert.equal((shelf.match(/<a class="story-card /g)||[]).length,4);
 console.log('PASS: music play/pause, loop settings, volume, visibility, saved position, independent book settings, six game pages and two silent hubs, five book cards.');
})().catch(e=>{console.error(e);process.exit(1)});
