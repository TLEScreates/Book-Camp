/* Original classroom wildlife fighters. Every basic attack is 8 damage; roles
   describe special/ultimate effects, not passive stat differences. */
const BattleAnimals = [
 ['gorilla','Gorilla','고릴라','attacker','earth','Double Punch','두 번 주먹치기','Two 8-damage hits.','8의 피해를 두 번 줘요.','Earthquake','지진','16 damage to every enemy.','모든 상대에게 피해 16.'],
 ['crocodile','Crocodile','악어','attacker','water','Tail Sweep','꼬리 휩쓸기','8 damage to every enemy.','모든 상대에게 피해 8.','Death Grip','악어 붙잡기','Next turn, allies target your opponent.','다음 턴에 모든 아군 공격이 내 상대를 향해요.'],
 ['giraffe','Giraffe','기린','attacker','wind','Head Butt','머리 박치기','8 damage; lock the enemy’s next basic attack.','피해 8. 상대의 다음 기본 공격을 막아요.','Neck Whip','목 휘두르기','8 damage to everyone, including yourself.','자신을 포함한 모든 동물에게 피해 8.'],
 ['elephant','Elephant','코끼리','tank','water','Trunk Shield','코 방패','15 shield for the weakest teammate for 2 enemy turns.','체력이 가장 낮은 아군에게 2턴 동안 방패 15.','Water Cannon','물 대포','All enemies miss their next action turn.','모든 상대가 다음 행동을 쉬어요.'],
 ['buffalo','Buffalo','아프리카물소','tank','earth','Horn Charge','뿔 돌진','8 damage to each enemy; gain 4 shield per enemy hit.','모든 상대에게 피해 8. 맞힌 상대마다 방패 4.','Stampede','질풍 돌진','20 damage. Teammates gain shield equal to damage dealt (max 15).','피해 20. 아군이 준 피해만큼 방패를 얻어요 (최대 15).'],
 ['penguin','Penguin','펭귄','tank','ice','Ice Wall','얼음 벽','Block the weakest teammate’s next hit.','체력이 가장 낮은 아군의 다음 피격을 막아요.','Ice Mirror','얼음 거울','Reflect incoming attacks aimed at you for two enemy turns.','상대의 2턴 동안 자신을 향한 공격을 반사해요.'],
 ['monkey','Monkey','원숭이','support','nature','Banana Boost','바나나 응원','Each teammate gets +5 damage on their first hit this turn.','이번 턴에 각 아군의 첫 공격 피해 +5.','Monkey King','원숭이 왕','Redirect all enemy attacks to you; take zero damage for one enemy turn.','상대의 한 턴 동안 모든 공격을 대신 받고 피해를 받지 않아요.'],
 ['seal','Seal','물범','support','water','Healing Splash','치유 물결','Heal the weakest teammate by 15 HP.','체력이 가장 낮은 아군의 체력 15 회복.','Tsunami','큰 파도','Heal your whole side by 12; remove enemy shields.','모든 아군 체력 12 회복. 상대 방패를 없애요.'],
 ['parrot','Parrot','앵무새','support','wind','Happy Song','행복한 노래','Heal every teammate by 5 HP.','모든 아군 체력 5 회복.','Sad Song','슬픈 노래','Enemy singing challenge: 30 damage if not, 10 if yes. All allies get 5 shield.','상대 노래 도전: 실패하면 피해 30, 성공하면 피해 10. 모든 아군 방패 5.']
].map(([id,en,ko,role,element,s,sKo,sDesc,sDescKo,u,uKo,uDesc,uDescKo])=>{
 const [elementEn,elementKo,elementColour]={earth:['Earth','땅','#eab46c'],water:['Water','물','#74c9ff'],ice:['Ice','얼음','#b8edff'],wind:['Wind','바람','#8de8d0'],nature:['Nature','자연','#a6e17d']}[element];
 const [roleEn,roleKo,colour]={attacker:['Attacker','공격','#fc8d83'],tank:['Tank','방어','#83c8ff'],support:['Support','지원','#7cde91']}[role];
 return {id,en,ko,role,roleEn,roleKo,colour,element,elementEn,elementKo,elementColour,moves:[
  {id:1,kind:'basic',en:'Basic attack',ko:'기본 공격',text:'8 damage.',textKo:'피해 8.',effect:element},
  {id:2,kind:'defence',en:'Defence',ko:'방어',text:'Block the next hit. Rest one round.',textKo:'다음 피격을 막아요. 한 턴 쉬어요.',effect:'shield'},
  {id:3,kind:'special',en:s,ko:sKo,text:sDesc,textKo:sDescKo,effect:element},
  {id:4,kind:'ultimate',en:u,ko:uKo,text:uDesc,textKo:uDescKo,effect:element}
 ]};
});
if(typeof module!=='undefined')module.exports=BattleAnimals;
const DuelMoveText={
 gorilla:{4:['24 damage to the opponent.','상대에게 피해 24.']},
 crocodile:{3:['16 damage.','피해 16.'],4:['24 damage; lock the next basic attack.','피해 24. 상대의 다음 기본 공격을 막아요.']},
 giraffe:{4:['24 damage to the opponent and 8 to yourself.','상대에게 피해 24, 자신에게 피해 8.']},
 elephant:{3:['Give yourself a 15 HP shield for two enemy turns.','자신에게 상대의 2턴 동안 방패 15.'],4:['12 damage; enemy misses the next turn.','피해 12. 상대가 다음 행동을 쉬어요.']},
 buffalo:{3:['8 damage and gain 4 shield if the attack hits.','피해 8. 공격이 맞으면 방패 4.'],4:['20 damage; gain shield equal to damage dealt (max 15).','피해 20. 준 피해만큼 방패를 얻어요 (최대 15).']},
 monkey:{3:['8 damage; boost your next attack by 5.','피해 8. 다음 공격 피해 +5.'],4:['16 damage; take zero damage for the next enemy turn.','피해 16. 상대의 다음 턴 동안 피해를 받지 않아요.']},
 penguin:{3:['Block the next incoming hit.','다음 피격을 막아요.']},
 seal:{3:['Heal yourself by 15 HP.','자신의 체력 15 회복.'],4:['Heal yourself by 25; remove enemy shields.','자신의 체력 25 회복. 상대 방패를 없애요.']},
 parrot:{3:['Heal yourself by 12 HP.','자신의 체력 12 회복.']}
};
