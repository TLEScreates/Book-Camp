/* Gesture rules, independent for each student. Coordinates are normalized to
   the patient or device, not the page. Never score merely for selecting a tool. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SurgeryGestures=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const near=(a,b,r=.13)=>distance(a,b)<=r;
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
function create(t){return {t,done:false,progress:0,index:0,spots:(t.spots||[]).map(()=>0),pointer:null,drag:-1,point:null,prev:null,held:0,fill:0,startAt:0,pulseAt:0,lastBeat:0,retry:false,started:false}}
function percent(g){return clamp(g.progress)}
function complete(g){g.progress=1;g.done=true;g.pointer=null;return true}
function updateSpots(g){g.progress=g.spots.reduce((a,b)=>a+b,0)/g.spots.length;if(g.spots.every(x=>x>=1))complete(g)}
const start=[.88,.40];
function down(g,p,id,time){
 if(g.done||g.pointer!==null)return false;
 const t=g.t;g.retry=false;g.prev=p;g.point=p;g.started=true;
 switch(t.kind){
 case 'rhythm':
   if(near(p,t.spots[g.index],.13)&&time>=g.pulseAt){g.index++;g.progress=g.index/t.spots.length;g.pulseAt=time+380;g.lastBeat=time;if(g.progress>=1)complete(g);return true}g.retry=true;return true;
 case 'drop':case 'hold':
   if(!near(p,start,.18))return false;break;
 case 'sort':
   g.drag=t.spots.findIndex((s,i)=>g.spots[i]<1&&near(p,s,.13));if(g.drag===-1)return false;break;
 case 'slider':
   if(Math.abs(p[0]-.5)>.34||Math.abs(p[1]-(.18+.64*g.progress))>.19)return false;break;
 case 'meter':g.fill=0;g.startAt=time;g.progress=0;break;
 case 'path':if(!near(p,t.points[g.index],.13)&&!(g.index>0&&near(p,t.points[g.index-1],.13)))return false;break;
 }
 g.pointer=id;
 return true;
}
function walk(g,p){
 const t=g.t;if(near(p,t.points[g.index],.068)){g.index++;g.progress=g.index/t.points.length;if(g.progress>=1)complete(g)}
}
function sweep(g,p){g.t.spots.forEach((s,i)=>{if(near(p,s,.13))g.spots[i]=1});updateSpots(g)}
function move(g,p,id,time){
 if(g.done||g.pointer!==id)return false;
 const t=g.t,old=g.point;g.point=p;
 if(t.kind==='path'){if(distance(p,old)>.002)walk(g,p)}
 else if(t.kind==='rub'){
  // Distance must be travelled inside the actual spot. Tiny taps score zero;
  // cap a sudden large jump to avoid rewarding teleporting between locations.
  let delta=t.horizontal?Math.abs(p[0]-old[0]):distance(p,old);delta=Math.min(delta,.10);
  t.spots.forEach((s,i)=>{if(near(p,s,t.horizontal?.19:.15)&&near(old,s,t.horizontal?.19:.17))g.spots[i]=clamp(g.spots[i]+delta/t.need)});
  updateSpots(g);
 }else if(t.kind==='sweep'&&distance(p,old)>.002)sweep(g,p);
 else if(t.kind==='slider'){g.progress=Math.max(g.progress,clamp((p[1]-.18)/.64));if(g.progress>=.96)complete(g)}
 else if(t.kind==='hold'&&!near(p,t.target,.16)){g.held=0;g.progress=0}
 return true;
}
function tick(g,time,dt){
 if(g.done||g.pointer===null)return false;
 if(g.t.kind==='hold'){
  if(near(g.point,g.t.target,.16)){g.held+=Math.min(dt,100);g.progress=clamp(g.held/g.t.duration);if(g.progress>=1)complete(g);return true}
 }else if(g.t.kind==='meter'){
  g.fill=clamp((time-g.startAt)/2200);g.progress=g.fill;
  if(g.fill>=.99){g.pointer=null;g.retry=true;g.progress=0;g.fill=0}return true;
 }
 return false;
}
function up(g,p,id,cancel=false){
 if(g.done||g.pointer!==id)return false;
 const t=g.t;g.pointer=null;g.point=p;
 if(cancel){g.drag=-1;if(t.kind==='hold'||t.kind==='meter'){g.progress=0;g.held=0;g.fill=0}return true}
 if(t.kind==='drop'){if(near(p,t.target,.15))complete(g);else g.retry=true}
 if(t.kind==='hold'){g.held=0;g.progress=0;if(!near(p,t.target,.16))g.retry=true}
 if(t.kind==='meter'){if(g.fill>=.62&&g.fill<=.86)complete(g);else{g.fill=0;g.progress=0;g.retry=true}}
 if(t.kind==='sort'){if(g.drag>=0&&near(p,t.target,.16)){g.spots[g.drag]=1;updateSpots(g)}else g.retry=true;g.drag=-1}
 return true;
}
return {create,down,move,tick,up,percent,distance,start};
});
