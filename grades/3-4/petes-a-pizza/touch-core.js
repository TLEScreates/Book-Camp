/* Original mirrored pizza reaction game. Every ingredient has two
   opposed, non-overlapping hit targets for pupils on either side. */
const TouchCore=(()=>{
 'use strict';
 const core=typeof PizzaCore!=='undefined'?PizzaCore:require('./pizza-core.js');
 const ids=core.ingredients.map(t=>t.id),roundCounts=[5,10,20];
 const hitSize=12.5;
 function queue(count,rng=Math.random){
  if(!roundCounts.includes(count))throw new Error('Invalid round count');
  const order=[];
  while(order.length<count){
   const group=core.shuffle(ids,rng);
   if(order.length&&group[0]===order[order.length-1]) [group[0],group[1]]=[group[1],group[0]];
   order.push(...group);
  }
  return order.slice(0,count);
 }
 function board(rng=Math.random){
  const ingredients=core.shuffle(ids,rng),pieces=[];
  // Align both rings around the same rotation; the spacing remains stable.
  const offset=rng()*Math.PI*2;
  let i=0;
  for(const [radius,pairs,stagger] of [[33.75,6,0],[19,4,Math.PI/8]]){
   for(let k=0;k<pairs;k++){
    const angle=offset+stagger+Math.PI*k/pairs;
    const id=ingredients[i++],rotation=Math.round(rng()*360);
    for(let side=0;side<2;side++){
     const a=angle+side*Math.PI;
     pieces.push({key:id+'-'+side,id,x:50+radius*Math.cos(a),y:50+radius*Math.sin(a),rotation:(rotation+180*side)%360});
    }
   }
  }
  return core.shuffle(pieces,rng);
 }
 return {ids,roundCounts,hitSize,queue,board};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TouchCore;
