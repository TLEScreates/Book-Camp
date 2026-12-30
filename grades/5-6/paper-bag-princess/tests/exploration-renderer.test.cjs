/* Real scene geometry and projected touch target checks with a mock GL transport. */
const assert=require('node:assert/strict'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
global.devicePixelRatio=1;global.Image=class{set src(v){this.url=v}};
let draws=0;const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,drawArrays:()=>draws++,getAttribLocation:()=>0,getUniformLocation:()=>0},{get:(o,k)=>o[k]??(()=>({}))});
const canvas={clientWidth:1920,clientHeight:1000,width:0,height:0,getContext:()=>gl};
require('../exploration-renderer.js');const R=global.ExploreRenderer.create(canvas,E);
const s=E.newState({players:4,party:4,campfires:'standard'},C.heroesFrom(['barbarian','rogue','knight','wizard'],4));
E.applyLayout(s,['spider'],null);
function targets(id,dir){E.travel(s,id,dir);const cam=R.position(s);R.render(cam,s,1100);return R.interactives(s,cam).map(o=>({id:o.id,b:R.bounds(o)})).filter(o=>o.b);}
function check(id,dir,expected){const a=targets(id,dir).find(v=>v.id===expected);assert(a,expected+' touch target missing in '+id+' at '+dir);assert(a.b.width>=2.5&&a.b.height>=3);assert(a.b.left>=0&&a.b.top>=0&&a.b.left+a.b.width<=100&&a.b.top+a.b.height<=100);return a.b;}
for(const [w,h] of [[1920,1000],[1366,700],[1024,768]]){canvas.clientWidth=w;canvas.clientHeight=h;check('hall',1,'door');check('archive',3,'note');check('hearth',3,'campfire');check('key',0,'key');assert.equal(R.objectFor(E.byId.watch,s),null);assert.equal(R.objectFor(E.byId.bridge,s),null);}
E.completeMap(s);
for(const r of E.completionRooms)for(let dir=0;dir<4;dir++)check(r.id,dir,'return');
const t=targets('hall',1),a=t.find(o=>o.id==='return').b,b=t.find(o=>o.id==='door').b;assert(a.left+a.width<b.left||b.left+b.width<a.left,'Portal and locked door hit areas overlap');
s.keys.push('blue');E.unlock(s,'blue');check('gate',1,'next');assert(!targets('gate',1).some(o=>o.id==='return'));
E.travel(s,'key');E.visitObject(s,'key');assert.equal(R.objectFor(E.byId.key,s),null);
for(const m of E.MOB_IDS){
 E.applyLayout(s,[m],null);targets('watch',1);
 const decoration=R.decorations(s),forRoom=id=>decoration.filter(o=>Math.round(o.x/5.4)===E.byId[id].x&&Math.round(o.z/5.4)===E.byId[id].z);
 assert(forRoom('watch').length>forRoom('junction').length);assert(forRoom('junction').length>forRoom('key').length);
 assert(forRoom('watch').every(o=>o.w>0&&o.h>0&&o.y>=0));assert(forRoom('gate').some(o=>o.n==='portal-banner'));assert(forRoom('gate').some(o=>o.n==='portal-crystal'));
}
E.applyLayout(s,['spider','ghost'],'golem');targets('gate',1);assert(!R.objectFor(E.byId.gate,s));assert(!targets('gate',1).some(o=>o.id==='next'));assert(R.decorations(s).some(o=>o.n==='statue-fragment'));assert(R.decorations(s).some(o=>o.n==='wisps'));E.clearEncounter(s,'gate');check('gate',1,'next');
R.destroy();console.log('Scene geometry: direct projected targets at 3 screen sizes, return target from every facing, no static monsters, separated portals and locked door passed.');
