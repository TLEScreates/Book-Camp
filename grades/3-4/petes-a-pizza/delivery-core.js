/* State and fair, simultaneous scoring for the classroom delivery race. */
const DeliveryCore = (() => {
  'use strict';
  const colours = ['blue','red','green','gold','purple','orange'];
  function shuffle(list, rng = Math.random) {
    const arr = [...list];
    for (let i=arr.length-1;i>0;i--) {
      const j = Math.floor(rng()*(i+1));
      [arr[i],arr[j]] = [arr[j],arr[i]];
    }
    return arr;
  }
  function mixedDeck(bank, rng = Math.random) {
    // One easy, two medium and one hard in every four questions. Each pool
    // is shuffled separately, so brief races still encounter all levels.
    const pools = Object.fromEntries(['easy','medium','hard'].map(k=>[k,shuffle(bank.filter(q=>q.difficulty===k),rng)]));
    if (pools.easy.length*2!==pools.medium.length || pools.easy.length!==pools.hard.length || pools.easy.length+pools.medium.length+pools.hard.length!==bank.length) return shuffle(bank,rng);
    const deck=[];
    while(pools.easy.length) deck.push(pools.easy.pop(),pools.medium.pop(),pools.medium.pop(),pools.hard.pop());
    return deck;
  }
  function createRace(count, distance, bank, rng = Math.random) {
    if (!Number.isInteger(count)||count<1||count>6||![4,6,8].includes(distance)||!bank.length) throw new Error('Invalid race setup');
    return {teams:colours.slice(0,count).map((colour,i)=>({id:i,colour,score:0})), distance,bank,rng,deck:mixedDeck(bank,rng),round:0,question:null,winners:[],finished:false};
  }
  function nextQuestion(race) {
    if (race.finished||!race.deck.length) return race;
    const deck=[...race.deck];
    const source=deck.shift();
    const options=shuffle(source.options.map((pair,i)=>({en:pair[0],ko:pair[1],correct:i===0})),race.rng);
    return {...race,deck,round:race.round+1,question:{...source,options,source}};
  }
  function award(race, selected) {
    if (race.finished) return race;
    const ids=new Set(selected);
    const teams=race.teams.map(t=>({...t,score:Math.min(race.distance,t.score+(ids.has(t.id)?1:0))}));
    const winners=teams.filter(t=>t.score===race.distance).map(t=>t.id);
    return {...race,teams,winners,finished:winners.length>0};
  }
  function leaders(race) {
    const best=Math.max(...race.teams.map(t=>t.score));
    return best>0?race.teams.filter(t=>t.score===best).map(t=>t.id):[];
  }
  return {colours,shuffle,mixedDeck,createRace,nextQuestion,award,leaders};
})();
if(typeof module!=='undefined')module.exports=DeliveryCore;
