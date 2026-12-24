/* Pizza Heist: independent stations, shared recipe complexity, deterministic state transitions. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HeistCore=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const sauces=[{id:'tomato-sauce',name:'Tomato sauce',color:'#d95a47'},{id:'bbq-sauce',name:'BBQ sauce',color:'#955235'},{id:'white-sauce',name:'White sauce',color:'#f9e9bc'}];
const toppings=[['pepperoni','Pepperoni'],['mushrooms','Mushrooms'],['green-peppers','Green pepper'],['olives','Olives'],['onions','Onion'],['ham','Ham'],['pineapple','Pineapple'],['corn','Corn'],['broccoli','Broccoli'],['tomato','Tomato']].map(([id,name])=>({id,name}));
const ingredients=[...sauces,...toppings],byId=Object.fromEntries(ingredients.map(i=>[i.id,i]));
const styles=[
 ['Classic Pepperoni','tomato-sauce','pepperoni','mushrooms','olives','green-peppers'],
 ['Hawaiian','tomato-sauce','ham','pineapple','corn','onions'],
 ['Garden Special','white-sauce','broccoli','green-peppers','tomato','mushrooms'],
 ['BBQ Special','bbq-sauce','ham','onions','corn','green-peppers'],
 ['Mushroom Deluxe','white-sauce','mushrooms','olives','onions','broccoli'],
 ['Sunshine Pizza','bbq-sauce','pineapple','corn','ham','tomato'],
 ['Mediterranean','tomato-sauce','olives','tomato','green-peppers','onions'],
 ['Three-Cheers Veggie','white-sauce','corn','broccoli','mushrooms','tomato'],
 ['Smoky Pepperoni','bbq-sauce','pepperoni','green-peppers','onions','olives'],
 ['Farmhouse','tomato-sauce','ham','mushrooms','corn','broccoli'],
 ['Pizza Primavera','white-sauce','tomato','pineapple','green-peppers','olives'],
 ['Party Supreme','bbq-sauce','pepperoni','ham','mushrooms','onions']
];
const shuffle=(arr,rng=Math.random)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function orders(goal,rng=Math.random){
 const recipes=shuffle(styles,rng), result=[[],[]];
 // Same number of ingredients and exact same count per question for the two competitors.
 for(let p=0;p<goal;p++){
  const n=3+(p%2),nums=Array.from({length:n},()=>2+Math.floor(rng()*4));
  for(let side=0;side<2;side++){
   const [name,sauce,...tops]=recipes[p*2+side]; const topSet=[tops[0],...shuffle(tops.slice(1),rng).slice(0,n-1)];
   result[side].push({name,steps:[{id:sauce,count:1},...topSet.map((id,i)=>({id,count:nums[i]}))]});
  }
 }
 return result;
}
function questionDeck(bank,mode,rng=Math.random){
 const pools={};for(const level of ['easy','medium','hard'])pools[level]=bank.filter(q=>q.level===level);
 const decks={},used=new Set();
 function draw(level){
  if(!decks[level]?.length)decks[level]=shuffle(pools[level],rng);
  let idx=decks[level].findIndex(q=>!used.has(q.id));if(idx===-1){for(const q of pools[level])used.delete(q.id);idx=0}
  const q=decks[level].splice(idx,1)[0];used.add(q.id);
  const answers=shuffle([q.answer,...q.options],rng);return {...q,answers,correct:answers.indexOf(q.answer)};
 }
 return {draw,levelFor(p,step){
  if(mode==='easy')return p%2&&step===2?'medium':'easy';
  if(mode==='challenge')return (p+step)%3===0?'medium':'hard';
  return ['easy','medium','medium','hard'][(p+step)%4];
 }};
}
function create({goal=3,mode='race',difficulty='mixed',bank,rng=Math.random}){
 if(![1,3,5].includes(goal)||!['race','solo'].includes(mode)||!['easy','mixed','challenge'].includes(difficulty)||!Array.isArray(bank))throw Error('Invalid game setup');
 const recipes=orders(goal,rng),deck=questionDeck(bank,difficulty,rng);
 const game={goal,mode,difficulty,winner:null,stations:[],recipes};
 for(let i=0;i<(mode==='solo'?1:2);i++)game.stations.push({side:i,score:0,step:0,added:0,phase:'quiz',question:deck.draw(deck.levelFor(0,0)),placed:[],serial:1});
 function recipe(s){return recipes[s.side][s.score]}
 function active(s){return recipe(s)?.steps[s.step]}
 function nextQ(s){s.phase='quiz';s.question=deck.draw(deck.levelFor(s.score,s.step));s.serial++}
 function answer(side,index){const s=game.stations[side];if(game.winner!==null||!s||s.phase!=='quiz'||!Number.isInteger(index)||index<0||index>3)return 'ignored'; if(index===s.question.correct){s.phase='ingredient';return 'correct'}s.phase='retry';return 'wrong'}
 function retry(side){const s=game.stations[side];if(game.winner===null&&s?.phase==='retry')nextQ(s)}
 function add(side,id){const s=game.stations[side];if(game.winner!==null||!s||s.phase!=='ingredient'||!byId[id])return 'ignored';
  const a=active(s);if(id!==a.id||s.added>=a.count)return 'yuck';
  s.added++;s.placed.push(id);if(s.added<a.count)return 'added';
  s.phase='transition';return 'finished-step';
 }
 function advance(side){const s=game.stations[side];if(game.winner!==null||s?.phase!=='transition')return 'ignored';
  s.step++;s.added=0;
  if(s.step===recipe(s).steps.length){s.phase='collect';return 'collect'}
  nextQ(s);return 'question';
 }
 function collect(side){const s=game.stations[side];if(game.winner!==null||s?.phase!=='collect')return 'ignored';
  s.score++;if(s.score===goal){game.winner=side;s.phase='won';for(const other of game.stations)if(other!==s)other.phase='ended';return 'win'}
  s.step=0;s.added=0;s.placed=[];nextQ(s);return 'fresh';
 }
 return Object.assign(game,{recipe,active,answer,retry,add,advance,collect});
}
return {sauces,toppings,ingredients,byId,styles,orders,shuffle,questionDeck,create};
});
