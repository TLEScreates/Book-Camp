/* Original mirrored pizza reaction game. Every ingredient has two
   opposed, non-overlapping hit targets for pupils on either side. */
const TouchCore=(()=>{
 'use strict';
 const core=typeof PizzaCore!=='undefined'?PizzaCore:require('./pizza-core.js');
 const ids=core.ingredients.map(t=>t.id),roundCounts=[5,10,20];
 const aspect=2.4,hitSize=8.8;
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
  // Ten ingredients for each pupil, mirrored left-to-right. A staggered
  // 3/4/3 arrangement uses the horizontal space without overlapping.
  const seats=[[12,22],[25,22],[38,22],[9.5,50],[20,50],[30.5,50],[41,50],[12,78],[25,78],[38,78]];
  seats.forEach(([sx,sy],i)=>{
   const id=ingredients[i],x=sx+(rng()-.5)*.9,y=sy+(rng()-.5)*2,rotation=Math.round(rng()*360);
   pieces.push({key:id+'-0',id,x,y,rotation});
   pieces.push({key:id+'-1',id,x:100-x,y,rotation:(360-rotation)%360});
  });
  return core.shuffle(pieces,rng);
 }
 return {ids,roundCounts,aspect,hitSize,queue,board};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TouchCore;
