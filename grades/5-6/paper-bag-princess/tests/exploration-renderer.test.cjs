/* Real scene geometry and projected touch target checks, mock WebGL transport. */
const assert=require('node:assert/strict'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
global.ExploreActivities=require('../exploration-activities-data.js');global.devicePixelRatio=1;const loaded=[];global.Image=class{set src(v){this.url=v;loaded.push(v)}};
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>0},{get:(o,k)=>o[k]??(()=>({}))});
const canvas={clientWidth:1920,clientHeight:1000,width:0,height:0,getContext:()=>gl};
require('../exploration-renderer.js');
const s=E.newState({players:4,party:4,campfires:'standard'},C.heroesFrom(['barbarian','rogue','knight','wizard'],4));
for(const n of [1,2,3,4]){
 const f=E.floor(n);E.enterFloor(s,n,{regular:n===4?[]:n===3?['spider','ghost']:['spider'],boss:n===4?'dragon':null});
 global.ExploreActivities.ensure(s);const R=global.ExploreRenderer.create(canvas,E,n);for(const d of global.ExploreActivities.catalogue.filter(d=>d.floor===n))assert(loaded.some(url=>url.includes('/activities/'+d.art+'.webp')),'Missing texture registration: '+d.art);for(const room of f.rooms.filter(r=>['risk','puzzle'].includes(r.object))){const prop=R.objectFor(room,s);assert(prop?.n.startsWith('activity-'));assert(prop.w>0&&prop.h>0);E.complete(s,room.id);assert.equal(R.objectFor(room,s),null,'Completed activity puppet must disappear');s.completed=s.completed.filter(id=>id!==room.id);}
 // Regression for the previous double-drawn room divisions. There must
 // be one silhouette on each closed boundary and none across open paths.
 if(n===2||n===3){
  const scenery=R.scenery(),boundaries=scenery.filter(p=>p.kind==='boundary'),seen=new Set();
  for(const p of boundaries){
   const physical=p.owners.map(o=>o.room+':'+o.dir);
   for(const owner of p.owners){
    const r=f.byId[owner.room],key=owner.room+':'+owner.dir;
    assert(r&&!f.adjacent(owner.room,owner.dir),'Scenery across an open passage');
    assert(!seen.has(key),'Double-drawn boundary '+key);seen.add(key);
   }
   assert(physical.length<=2&&p.w<R.size);
  }
  for(const r of f.rooms)for(let d=0;d<4;d++)assert.equal(seen.has(r.id+':'+d),!f.adjacent(r.id,d),'Every closed edge has one owner');
  const frames=scenery.filter(p=>p.kind==='archway');
  assert.equal(frames.length,f.edges.length);
  assert.equal(new Set(frames.map(p=>p.rooms.slice().sort().join(':'))).size,f.edges.length);
  for(const frame of frames)assert(f.connection(...frame.rooms));

  for(const p of scenery)assert([p.x,p.y,p.z,p.w,p.h].every(Number.isFinite),'Invalid scenery coordinate');
  if(n===3)assert(scenery.some(p=>p.n==='cavern-lake')&&scenery.some(p=>p.n==='cavern-stalactites'));
 }
 if(n===4){assert(f.rooms.every(r=>r.elevation===0));assert(R.scenery().some(p=>p.n==='treasure'));assert(R.scenery().some(p=>p.n==='lava'));const wall=R.scenery().find(p=>p.kind==='boss-wall');assert(wall&&wall.z===f.byId.gate.z*R.size-10.2&&wall.w>=30);}

 function targets(id,dir=f.approach(id)){E.travel(s,id,dir);const cam=R.position(s);R.render(cam,s,1100);return R.interactives(s,cam).map(o=>({id:o.id,b:R.bounds(o)})).filter(o=>o.b);}
 function check(id,dir,expected){const a=targets(id,dir).find(v=>v.id===expected);assert(a,'Floor '+n+': '+expected+' missing in '+id+' at '+dir);assert(a.b.width>=2.5&&a.b.height>=3);assert(a.b.left>=0&&a.b.top>=0&&a.b.left+a.b.width<=100.001&&a.b.top+a.b.height<=100.001);return a.b;}
 if(f.lock){const dir=f.direction(f.doorRoom,'gate');for(const [w,h] of [[1920,1000],[1366,700],[1024,768]]){canvas.clientWidth=w;canvas.clientHeight=h;check(f.doorRoom,dir,'door');check('letter1',f.approach('letter1'),'note');check('camp',f.approach('camp'),'campfire');}
  E.clearEncounter(s,'mob1');if(n===3)E.clearEncounter(s,'mob2');const keyRoom=n===1?'key':n===2?'mob1':'mob2';check(keyRoom,f.approach(keyRoom),'key');
  E.completeMap(s);for(const r of f.completionRooms)for(let d=0;d<4;d++)check(r.id,d,'return');
  const t=targets(f.doorRoom,dir),a=t.find(o=>o.id==='return').b,b=t.find(o=>o.id==='door').b;assert(a.left+a.width<b.left||b.left+b.width<a.left,'Portal and gate overlap');
  s.keys.push(f.lock);E.unlock(s,f.lock);check('gate',f.approach('gate'),'next');assert(!targets('gate').some(o=>o.id==='return'));
  for(const m of E.MOB_IDS){const second=E.MOB_IDS.find(x=>x!==m);E.applyLayout(s,n===3?[m,second]:[m],null);targets('mob1');assert(R.decorations(s).length>0);assert(R.objectFor(f.byId.mob1,s)===null);}
 }else{
  check('camp',f.approach('camp'),'campfire');assert(R.objectFor(f.byId.gate,s)===null);E.travel(s,'entry');const bottom=R.position(s).y;E.travel(s,'gate');assert.equal(R.position(s).y,bottom);assert(!targets('gate').some(t=>t.id==='next'));
  const scene=R.scenery(),dragon=scene.find(p=>p.kind==='lair-dragon'),wall=scene.find(p=>p.kind==='boss-wall');
  assert(dragon.w>9&&dragon.z>wall.z&&dragon.z<f.byId.gate.z*R.size);
  assert(scene.filter(p=>p.kind==='hoard').length>=16);
  const projected=[];
  for(const id of ['entry','camp','gate']){E.travel(s,id,f.approach(id));const cam=R.position(s);R.render(cam,s,1100);const p=R.project({x:dragon.x,z:dragon.z,y:dragon.y+dragon.h*.5});assert(p&&p.x>.4&&p.x<.6&&p.y>0&&p.y<1);projected.push(R.bounds(dragon)?.width||0);}
  assert(projected[0]>3&&projected[0]<projected[1]&&projected[1]<projected[2],'Dragon grows naturally on approach');
  assert(!R.interactives(s,R.position(s)).some(o=>o.n==='lair-dragon'),'Boss scenery cannot be tapped early');
  E.clearEncounter(s,'gate');R.render(R.position(s),s,1100);

 }
 R.destroy();
}
console.log('All four floor scenes, projected item/door/portal touch targets at 3 sizes, unique scenery boundaries, flat mountain and dragon gate passed.');
