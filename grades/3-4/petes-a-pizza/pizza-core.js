/* Reusable pizza ingredients, layout and normal/hard round logic. */
const PizzaCore = (() => {
 'use strict';
 const ingredients = [
  {id:'pepperoni',en:'Pepperoni',ko:'페퍼로니',size:10.5},
  {id:'mushrooms',en:'Mushrooms',ko:'버섯',size:11.5},
  {id:'olives',en:'Olives',ko:'올리브',size:10.2},
  {id:'onions',en:'Onions',ko:'양파',size:11.5},
  {id:'green-peppers',en:'Green peppers',ko:'피망',size:11.3},
  {id:'pineapple',en:'Pineapple',ko:'파인애플',size:10.7},
  {id:'corn',en:'Corn',ko:'옥수수',size:9.8},
  {id:'ham',en:'Ham',ko:'햄',size:10.8},
  {id:'tomato',en:'Tomato',ko:'토마토',size:11.5},
  {id:'broccoli',en:'Broccoli',ko:'브로콜리',size:10.2}
 ];
 const byId=Object.fromEntries(ingredients.map(item=>[item.id,item]));
 const modes={normal:{start:2,rounds:9},hard:{start:5,rounds:6}};
 function shuffle(list,rng=Math.random){
  const arr=list.slice();for(let i=arr.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];
  }return arr;
 }
 function positions(rng){
  // Thirty separated spots within the cheese area. Random ring rotation and
  // subtle radius variation keep the placement natural and away from the crust.
  const spots=[];
  for(const [radius,count] of [[33,15],[20,10],[8.5,4]]){
   const offset=rng()*Math.PI*2;
   for(let j=0;j<count;j++){
    const theta=offset+Math.PI*2*j/count, r=radius+(rng()-.5)*1.5;
    spots.push({x:50+r*Math.cos(theta),y:50+r*Math.sin(theta)});
   }
  }
  spots.push({x:50,y:50});
  return shuffle(spots,rng);
 }
 function makePieces(ids,rng=Math.random){
  const countPerType=Math.max(3,Math.min(5,Math.floor(24/ids.length)));
  const spots=positions(rng),result=[];
  for(const id of ids){
   for(let n=0;n<countPerType;n++){
    const spot=spots.pop();
    result.push({id,x:spot.x,y:spot.y,size:byId[id].size*(.94+rng()*.12),angle:Math.round(rng()*360)});
   }
  }
  return shuffle(result,rng);
 }
 function createGame(mode='normal',rng=Math.random){
  if(!modes[mode])throw new Error('Unknown game mode');
  return {mode,order:shuffle(ingredients.map(i=>i.id),rng),rounds:modes[mode].rounds,rng};
 }
 function makeRound(game,index){
  const mode=modes[game.mode];
  if(!Number.isInteger(index)||index<0||index>=mode.rounds)throw new Error('Invalid round');
  const count=mode.start+index, ids=game.order.slice(0,count);
  const missingCount=game.mode==='normal'?1:count<8?2:3;
  const missing=shuffle(ids,game.rng).slice(0,missingCount);
  return {index,count,ids,missingCount,missing,options:shuffle(ids,game.rng),pieces:makePieces(ids,game.rng)};
 }
 return {ingredients,byId,modes,shuffle,createGame,makeRound,makePieces};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PizzaCore;
