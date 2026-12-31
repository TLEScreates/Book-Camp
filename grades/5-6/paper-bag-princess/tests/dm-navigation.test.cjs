const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const T=require('../theatre-intro.js');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('DM hub has six test categories, with a separate illustrated cutscene selector',()=>{
 const hub=read('dm-hub.html'),scenes=read('dm-cutscenes.html');
 assert.equal((hub.match(/class="dm-menu-tile /g)||[]).length,6);
 assert.match(hub,/href="dm-cutscenes.html\?v=20261231-23"/);
 for(const lab of ['monsters','minis','puzzles'])assert(hub.includes('lab='+lab));
 assert(!hub.includes('lab=intro'));
 assert.equal((scenes.match(/class="dm-scene-card /g)||[]).length,5);
 for(const lab of ['intro','castle-theatre','cavern-theatre','volcano-theatre','victory-theatre'])assert(scenes.includes('test=1&amp;lab='+lab));
 for(const seconds of [T.DURATION,T.FOREST_DURATION,T.CAVERN_DURATION,T.VOLCANO_DURATION,T.VICTORY_DURATION])assert(scenes.includes(Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')));
 assert(scenes.includes('href="dm-hub.html?v=20261231-23"'));
 for(const html of [hub,scenes]){
  assert(html.includes('classroom-kiosk.css'));assert(html.includes('dm-navigation.css?v=20261231-23'));
  for(const [,link] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   const url=link.split('?')[0];
   assert(fs.existsSync(path.resolve(__dirname,'..',url)),'Missing local asset: '+url);
  }
 }
});
