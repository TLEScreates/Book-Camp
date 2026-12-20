/* Original animal fighters. The quiz earns a move; all stats are classroom-game
   abstractions, not statements about real animals. */
const BattleAnimals = [
 {id:'gorilla',en:'Gorilla',ko:'고릴라',colour:'#a8be92',role:'Power',roleKo:'힘',passive:{en:'Strong start',ko:'강한 시작',text:'First unblocked hit: +4 damage.',textKo:'첫 번째로 막히지 않은 공격 피해 +4.',kind:'firstHit'},
  moves:[['Heavy punch','강한 주먹',16,'A strong basic hit.','기본 공격.','impact'],['Arm guard','팔로 방어',0,'Block the next hit.','다음 공격을 막아요.','shield'],['Ground pound','땅 내려치기',25,'Shake the arena.','땅을 흔들어요.','quake'],['Earth stomp','대지 발구르기',36,'A powerful shockwave.','강력한 충격파.','thunder']]},
 {id:'elephant',en:'Elephant',ko:'코끼리',colour:'#91b3c7',role:'Tank',roleKo:'튼튼함',passive:{en:'Thick skin',ko:'두꺼운 피부',text:'Take 2 less damage from attacks.',textKo:'받는 공격 피해 -2.',kind:'armor'},
  moves:[['Trunk tap','코 치기',16,'A steady basic hit.','기본 공격.','impact'],['Sturdy stance','튼튼한 자세',0,'Block the next hit.','다음 공격을 막아요.','shield'],['Trunk swing','코 휘두르기',23,'A sweeping hit.','넓게 휘두르는 공격.','wind'],['Water cannon','물 대포',33,'Hit and restore 4 HP.','공격하고 체력 4 회복.','water','heal4']]},
 {id:'crocodile',en:'Crocodile',ko:'악어',colour:'#88cf8c',role:'Ambush',roleKo:'기습',passive:{en:'Ambush',ko:'기습',text:'Attack first: +2 damage.',textKo:'먼저 공격하면 피해 +2.',kind:'first'},
  moves:[['Snap','입으로 물기',16,'A quick basic hit.','빠른 기본 공격.','impact'],['Scale shield','비늘 방어',0,'Block the next hit.','다음 공격을 막아요.','shield'],['Tail sweep','꼬리 휩쓸기',22,'Target’s next attack is 3 weaker.','상대의 다음 공격 피해 -3.','swipe','weaken'],['River rush','강물 돌진',35,'A fast river charge.','빠른 돌진 공격.','water']]},
 {id:'penguin',en:'Penguin',ko:'펭귄',colour:'#91d6ed',role:'Defender',roleKo:'방어',passive:{en:'Cool recovery',ko:'차분한 회복',text:'Restore 6 HP when a guard blocks a hit.',textKo:'방어에 성공하면 체력 6 회복.',kind:'guardHeal'},
  moves:[['Flipper slap','날개 치기',16,'A quick basic hit.','빠른 기본 공격.','impact'],['Ice guard','얼음 방어',0,'Block the next hit.','다음 공격을 막아요.','shield'],['Ice slide','얼음 미끄럼',25,'Slide across the arena.','얼음 위로 미끄러져 공격.','ice'],['Snow burst','눈 폭발',35,'Hit and gain 4 armour for one hit.','공격하고 다음 피해 4 감소.','ice','armor4']]},
 {id:'giraffe',en:'Giraffe',ko:'기린',colour:'#f4c56e',role:'Reach',roleKo:'긴 목',passive:{en:'Long reach',ko:'긴 사정거리',text:'Basic attack deals 2 extra damage.',textKo:'기본 공격 피해 +2.',kind:'basicPlus'},
  moves:[['Neck nudge','목으로 밀기',16,'A long-range basic hit.','긴 사정거리 기본 공격.','impact'],['Tall guard','높은 방어',0,'Block the next hit.','다음 공격을 막아요.','shield'],['High kick','높이 차기',22,'Boost your next attack by 4.','다음 공격 피해 +4.','swipe','boost4'],['Sky strike','하늘 치기',35,'A high sweeping strike.','높고 넓은 공격.','wind']]},
 {id:'buffalo',en:'Buffalo',ko:'아프리카물소',colour:'#dfa77e',role:'Grit',roleKo:'끈기',passive:{en:'Determination',ko:'불굴의 의지',text:'At half HP or less: attacks +3 damage.',textKo:'체력이 절반 이하면 공격 피해 +3.',kind:'lowHealth'},
  moves:[['Horn push','뿔로 밀기',16,'A solid basic hit.','강한 기본 공격.','impact'],['Brace','몸 버티기',0,'Block the next hit.','다음 공격을 막아요.','shield'],['Horn dash','뿔 돌진',25,'A powerful rush.','강력한 돌진 공격.','swipe'],['Stampede','질풍 돌진',35,'A ground-shaking charge.','땅을 흔드는 돌진.','quake']]},
 {id:'monkey',en:'Monkey',ko:'원숭이',colour:'#dca9fa',role:'Agility',roleKo:'민첩함',passive:{en:'Quick feet',ko:'빠른 발',text:'Attack second: +3 damage.',textKo:'두 번째로 공격하면 피해 +3.',kind:'second'},
  moves:[['Palm strike','손바닥 치기',16,'A quick basic hit.','빠른 기본 공격.','impact'],['Dodge stance','회피 자세',0,'Block the next hit.','다음 공격을 막아요.','shield'],['Vine swing','덩굴 타기',24,'A swinging strike.','덩굴을 타며 공격.','leaf'],['Canopy combo','나무 연속 공격',32,'Boost your next attack by 4.','다음 공격 피해 +4.','leaf','boost4']]},
 {id:'seal',en:'Seal',ko:'물범',colour:'#a4c7e7',role:'Recovery',roleKo:'회복',passive:{en:'Rest and recover',ko:'휴식과 회복',text:'Restore 5 HP when using defence.',textKo:'방어할 때 체력 5 회복.',kind:'defenceHeal'},
  moves:[['Flipper hit','지느러미 치기',16,'A steady basic hit.','기본 공격.','impact'],['Curl up','몸 웅크리기',0,'Block the next hit.','다음 공격을 막아요.','shield'],['Wave slap','파도 치기',25,'A splashing hit.','물결을 일으켜 공격.','water'],['Tidal wave','큰 파도',33,'Hit and restore 6 HP.','공격하고 체력 6 회복.','water','heal6']]}
].map(a=>{
 const element={gorilla:'earth',elephant:'water',crocodile:'water',penguin:'ice',giraffe:'wind',buffalo:'earth',monkey:'nature',seal:'water'}[a.id];
 const [elementEn,elementKo,elementColour]={earth:['Earth','땅','#eab46c'],water:['Water','물','#74c9ff'],ice:['Ice','얼음','#b8edff'],wind:['Wind','바람','#8de8d0'],nature:['Nature','자연','#a6e17d']}[element];
 return {...a,element,elementEn,elementKo,elementColour,moves:a.moves.map(([en,ko,power,text,textKo,effect,extra],i)=>({id:i+1,en,ko,power,text,textKo,effect:i===1?'shield':element,extra,kind:['basic','defence','unique','special'][i]}))};
});
if(typeof module!=='undefined')module.exports=BattleAnimals;
