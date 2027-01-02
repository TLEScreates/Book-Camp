(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FlyData=api;})(globalThis,function(){
'use strict';
const teams=['#2686b4','#d26b55','#378c69','#a16cbd','#bd8626','#d0528f'];
const arenas=[
{id:'kitchen',en:'Kitchen',ko:'주방',color:'#5fb6a9',hazards:['swatter','vacuum','fan','cup'],props:['cup','table','plate','fan']},
{id:'garden',en:'Garden',ko:'정원',color:'#77ac60',hazards:['spider','frog','swatter','pot'],props:['pot','flower','frog','apple']},
{id:'restaurant',en:'Restaurant',ko:'식당',color:'#df9267',hazards:['swatter','vacuum','plate','straw'],props:['plate','cup','straw','table']},
{id:'show',en:'Pet show',ko:'반려동물 대회',color:'#8c81c8',hazards:['dog','cat','hurdle','swatter'],props:['hoop','podium','rosette','trophy']}
];
const pets=[
{id:'fly',en:'Fly',ko:'파리',event:'Hoop Flight',eventKo:'고리 비행',instruction:'Drag your fly through the numbered hoops in order.',instructionKo:'파리를 끌어 번호 순서대로 고리를 통과하세요.',hint:'Touch and drag',hintKo:'끌어서 이동'},
{id:'dog',en:'Dog',ko:'강아지',event:'Agility Dash',eventKo:'장애물 달리기',instruction:'Tap to jump when a hurdle reaches the gold zone.',instructionKo:'장애물이 금색 구역에 오면 화면을 눌러 뛰어넘으세요.',hint:'Tap to jump',hintKo:'눌러서 점프'},
{id:'cat',en:'Cat',ko:'고양이',event:'Toy Catch',eventKo:'장난감 잡기',instruction:'Catch five bouncing toys. Touch a ball before it disappears.',instructionKo:'통통 튀는 공이 사라지기 전에 다섯 개를 잡으세요.',hint:'Tap the ball',hintKo:'공을 눌러요'},
{id:'parrot',en:'Parrot',ko:'앵무새',event:'Copy the Song',eventKo:'노래 따라 하기',instruction:'Watch the five coloured notes, then repeat them in the same order.',instructionKo:'다섯 개의 색깔 음표를 보고 같은 순서로 누르세요.',hint:'Watch, then repeat',hintKo:'보고 따라 해요'},
{id:'hamster',en:'Hamster',ko:'햄스터',event:'Wheel Sprint',eventKo:'쳇바퀴 달리기',instruction:'Drag round and round the wheel to power it. Complete five full laps.',instructionKo:'쳇바퀴를 빙글빙글 끌어 다섯 바퀴를 완성하세요.',hint:'Draw circles',hintKo:'원을 그려요'},
{id:'rabbit',en:'Rabbit',ko:'토끼',event:'Perfect Hop',eventKo:'완벽한 도약',instruction:'Press and hold to charge a jump. Release inside the green zone.',instructionKo:'길게 눌러 점프 힘을 모으고 초록색 구역에서 손을 떼세요.',hint:'Hold and release',hintKo:'누르고 떼요'}
];

const upgrades=[
 ['fly','Hoop Flight','고리 비행','Drag the fly through 8 moving hoops, in order.','움직이는 고리 8개를 번호 순서대로 통과하세요.'],
 ['dog','Agility Dash','장애물 달리기','Tap when each hurdle enters the gold zone. Jump over all 8!','장애물이 금색 구역에 오면 눌러 8개를 뛰어넘으세요.'],
 ['cat','Toy Catch','장난감 잡기','Catch 10 fast bouncing balls before they disappear.','사라지기 전에 빠르게 움직이는 공 10개를 잡으세요.'],
 ['parrot','Copy the Song','노래 따라 하기','Watch and listen to 8 notes. Repeat the sequence.','음표 8개를 보고 듣고 같은 순서로 누르세요.'],
 ['hamster','Wheel Sprint','쳇바퀴 달리기','Spin the wheel 12 laps. Reverse direction when the arrow changes.','쳇바퀴를 12바퀴 돌리세요. 화살표가 바뀌면 반대로 돌리세요.'],
 ['rabbit','Perfect Hop','완벽한 도약','Hold and release inside 6 narrow moving green zones.','길게 누르고 움직이는 초록색 구역에서 손을 떼세요.']
];
const more=[
 ['slalom','fly','Air Slalom','공중 슬라럼','Drag up and down through 8 moving gaps without touching the walls.','위아래로 움직여 벽에 닿지 않고 틈 8개를 통과하세요.'],
 ['fetch','dog','Fetch Relay','공 받기','Drag the dog left and right to catch 10 falling balls.','강아지를 좌우로 끌어 떨어지는 공 10개를 받으세요.'],
 ['flick','cat','Target Toss','목표물 던지기','Flick the ball upward into the moving target. You have 7 throws.','공을 위로 밀어 움직이는 목표물에 맞히세요. 7번 도전해요.'],
 ['spell','parrot','Word Wings','단어 날개','Tap the scrambled letters to spell each pictured word.','그림에 맞는 영어 단어를 만들도록 글자를 순서대로 누르세요.'],
 ['maze','hamster','Tunnel Dash','미로 달리기','Drag the hamster along the winding tunnel. Collect all 8 stars without hitting the walls.','미로를 따라 햄스터를 끌어 벽에 닿지 않고 별 8개를 모으세요.'],
 ['sort','rabbit','Snack Sort','간식 분류','Read the changing basket labels. Drag each of 10 items into the matching basket.','바뀌는 바구니의 영어 단서를 읽고 물건 10개를 알맞은 바구니에 넣으세요.']
];
const tricks=[...upgrades.map(([id,event,eventKo,instruction,instructionKo])=>({...pets.find(p=>p.id===id),pet:id,event,eventKo,instruction,instructionKo})),...more.map(([id,pet,event,eventKo,instruction,instructionKo])=>({...pets.find(p=>p.id===pet),id,pet,event,eventKo,instruction,instructionKo}))];

const items={
apple:{en:'Apple',ko:'사과'},banana:{en:'Banana',ko:'바나나'},cheese:{en:'Cheese',ko:'치즈'},star:{en:'Star',ko:'별'},cup:{en:'Cup',ko:'컵'},plate:{en:'Plate',ko:'접시'},dog:{en:'Dog',ko:'강아지'},cat:{en:'Cat',ko:'고양이'},rabbit:{en:'Rabbit',ko:'토끼'},parrot:{en:'Parrot',ko:'앵무새'},frog:{en:'Frog',ko:'개구리'},spider:{en:'Spider',ko:'거미'},hamster:{en:'Hamster',ko:'햄스터'},ball:{en:'Ball',ko:'공'},bowl:{en:'Bowl',ko:'그릇'},trophy:{en:'Trophy',ko:'트로피'},flower:{en:'Flower',ko:'꽃'},pot:{en:'Pot',ko:'화분'},hoop:{en:'Hoop',ko:'고리'},swatter:{en:'Fly swatter',ko:'파리채'}
};
// Questions are original, not copied from the book. Answers are English only.
const banks=[
['Story','이야기','easy',[
['Who finds the fly?','누가 파리를 발견하나요?','Buzz','A judge','A dog','A teacher'],
['What kind of animal is the little pet?','작은 반려동물은 어떤 동물인가요?','A fly','A bee','A cat','A fish'],
['What is the fly looking for at first?','처음에 파리는 무엇을 찾고 있나요?','Food','A hat','A book','A bed'],
['What is Buzz looking for?','버즈는 무엇을 찾고 있나요?','A pet','A bike','A shoe','A pencil'],
['What does Buzz catch the fly in?','버즈는 파리를 무엇에 잡아 두나요?','In a jar','In a bag','In a shoe','In a box of pencils'],
['What can the fly say?','파리가 무엇을 말할 수 있나요?', "Buzz’s name","The judge’s name","The cat’s name","The dog’s name"],
['What event does Buzz want to enter?','버즈는 어떤 대회에 참가하고 싶나요?','A pet show','A swimming race','A spelling test','A cooking class'],
['What does the fly do to impress people?','파리는 사람들에게 어떤 능력을 보여 주나요?','Flying tricks','Painting pictures','Playing football','Reading a newspaper'],
['How does Buzz feel about his unusual pet?','버즈는 특별한 반려동물을 어떻게 생각하나요?','He likes it.','He is afraid of it.','He forgets it.','He thinks it is a toy.'],
['What do the judges think at first?','처음에 심사위원들은 어떻게 생각하나요?','A fly is not a pet.','A fly is a bird.','A fly is a dog.','A fly is a trophy.'],
['What helps change the judges’ minds?','무엇이 심사위원들의 생각을 바꾸나요?','The fly’s amazing tricks','A new cage','A big lunch','A loud bell'],
['Which word best describes Buzz and the fly at the end?','마지막에 버즈와 파리를 가장 잘 설명하는 말은?','Friends','Enemies','Strangers','Teachers']
]],
['Meaning','어휘','easy',[
['Which one is an insect?','어떤 것이 곤충인가요?','Fly','Rabbit','Hamster','Dog'],
['Which animal has wings?','어떤 동물에 날개가 있나요?','Parrot','Cat','Dog','Hamster'],
['Which animal can hop?','어떤 동물이 깡충깡충 뛰나요?','Rabbit','Fish','Snail','Crab'],
['What is a pet?','반려동물이란 무엇인가요?','An animal people care for','A place to eat','A kind of food','A school subject'],
['What is a judge at a pet show?','반려동물 대회의 심사위원은 어떤 사람인가요?','A person who chooses the winners','A person who sells apples','A person who cleans windows','A person who drives a bus'],
['Which word means very clever?','매우 똑똑하다는 뜻의 단어는?','Smart','Slow','Sleepy','Tiny'],
['What is the opposite of big?','big의 반대말은?','Small','Tall','Fast','Long'],
['What is the opposite of slow?','slow의 반대말은?','Fast','Funny','Soft','Quiet'],
['What do we use to see?','무엇으로 보나요?','Eyes','Wings','Feet','Tail'],
['What do birds and flies use to fly?','새와 파리는 무엇으로 날아다니나요?','Wings','Hands','Tails','Ears'],
['Which word means to move in the air?','공중에서 움직인다는 뜻의 단어는?','Fly','Sit','Sleep','Dig'],
['What is a jar usually made of?','병은 보통 무엇으로 만들어지나요?','Glass','Bread','Grass','Paper'],
['Which is an animal talent?','동물의 재능은 어떤 것인가요?','Jumping through a hoop','A glass of water','A red apple','A big room'],
['Which is something a pet needs?','반려동물에게 필요한 것은?','Food and water','A phone','A TV','A pencil']
]],
['Language','표현','medium',[
['A fly ___ six legs.','빈칸에 알맞은 말은?','has','have','is','are'],
['A bird ___ fly.','빈칸에 알맞은 말은?','can','are','has','does'],
['A dog ___ fly.','빈칸에 알맞은 말은?','cannot','are','has','is'],
['Buzz is ___ for a pet.','빈칸에 알맞은 말은?','looking','look','looks','looked at'],
['There ___ a fly in the jar.','빈칸에 알맞은 말은?','is','are','am','be'],
['There ___ two wings on a fly.','빈칸에 알맞은 말은?','are','is','am','has'],
['The fly is smaller ___ the dog.','빈칸에 알맞은 말은?','than','then','that','this'],
['Which sentence is correct?','어떤 문장이 맞나요?','My pet can jump.','My pet can jumps.','My pet can jumping.','My pet cans jump.'],
['Which sentence is correct?','어떤 문장이 맞나요?','The fly has wings.','The fly have wings.','The fly is wings.','The fly are wings.'],
['Which sentence asks about a talent?','재능에 대해 묻는 문장은?','What can your pet do?','Where is my pencil?','What time is it?','How much is lunch?'],
['Choose the best answer: Can your bird fly?','질문에 알맞은 대답은?','Yes, it can.','Yes, it is.','Yes, it has.','Yes, it does.'],
['Choose the best answer: What is in the jar?','질문에 알맞은 대답은?','A fly is in the jar.','It flies very fast.','Yes, I can.','The jar is red.'],
['I have a pet. ___ name is Coco.','빈칸에 알맞은 말은?','Its','It','They','Their'],
['The fly ___ lunch yesterday.','빈칸에 알맞은 말은?','ate','eat','eating','eats'],
['Buzz ___ to the pet show yesterday.','빈칸에 알맞은 말은?','went','go','goes','going'],
['Which asks where the fly is?','파리가 어디에 있는지 묻는 문장은?','Where is the fly?','Who is Buzz?','What can it do?','How old is it?']
]],
['Spelling','철자','medium',[
['Unscramble: L F Y','글자를 바르게 배열하세요.','FLY','FYL','LYF','YFL'],
['Unscramble: T P E','글자를 바르게 배열하세요.','PET','PTE','TEP','EPT'],
['Unscramble: R J A','글자를 바르게 배열하세요.','JAR','JRA','RAJ','AJR'],
['Unscramble: Z U B Z','글자를 바르게 배열하세요.','BUZZ','ZUBZ','BZUZ','UZBZ'],
['Unscramble: G I W N','글자를 바르게 배열하세요.','WING','WIGN','GNWI','IWNG'],
['Unscramble: N I S E C T','글자를 바르게 배열하세요.','INSECT','INSTEC','INECTS','ICNEST'],
['Choose the correct spelling.','올바른 철자를 고르세요.','FRIEND','FREIND','FRIND','FREND'],
['Choose the correct spelling.','올바른 철자를 고르세요.','SMART','SMRAT','SMATR','SMAART'],
['Choose the correct spelling.','올바른 철자를 고르세요.','ANIMAL','ANIMEL','ANIMLA','ANMIAL'],
['Choose the correct spelling.','올바른 철자를 고르세요.','TALENT','TALNET','TAELNT','TALANT'],
['Complete the word: J _ D G E','빈칸에 알맞은 글자는?','U','A','E','O'],
['Complete the word: W _ N G','빈칸에 알맞은 글자는?','I','E','A','O'],
['Which word rhymes with FLY?','FLY와 운율이 맞는 단어는?','Sky','Pet','Jar','Bug'],
['Which word rhymes with PET?','PET과 운율이 맞는 단어는?','Wet','Fly','Dog','Run']
]],
['Movement','동작','hard',[
['Fly ABOVE the cup. Where should you go?','컵 위로 날아가세요. 어디로 가야 하나요?','Over the cup','Inside the cup','Under the cup','Behind the cup'],
['Fly UNDER the table. Where should you go?','탁자 아래로 날아가세요. 어디로 가야 하나요?','Below the table','On the table','Over the table','In front of the table'],
['The fly is BETWEEN two flowers. How many flowers are there?','파리가 두 꽃 사이에 있어요. 꽃은 몇 개 있나요?','Two','One','Four','Three'],
['Which instruction means move in a circle?','원을 그리며 움직이라는 뜻은?','Fly around the hoop.','Sit on the hoop.','Stop near the hoop.','Fly away from it.'],
['Choose the opposite of arrive.','arrive의 반대말은?','Leave','Enter','Come','Reach'],
['Which instruction has two actions?','동작이 두 가지 들어 있는 지시는?','Jump and turn.','Jump high.','Turn left.','Sit down.'],
['Which action comes first: “Turn, then jump”?','Turn, then jump에서 먼저 할 동작은?','Turn','Jump','Sit','Fly'],
['Put the pet show in a sensible order.','반려동물 대회를 알맞은 순서로 정리하세요.','Find a pet → show its talent → get a result','Get a result → find a pet → show its talent','Show its talent → get a result → find a pet','Get a result → show its talent → find a pet'],
['A fly can do a trick that a cat cannot. What does this show?','파리가 고양이가 못 하는 재주를 할 수 있어요. 무엇을 보여 주나요?','Different animals have different skills.','All animals are the same.','Only cats are smart.','Animals never learn.'],
['How could you show kindness to a small animal?','작은 동물에게 어떻게 친절하게 대할 수 있나요?','Handle it gently.','Scare it.','Throw things at it.','Take away its food.'],
['Why might a judge change their opinion?','심사위원은 왜 생각을 바꿀 수 있나요?','They see new evidence.','They forget all the animals.','They dislike every pet.','They stop watching.'],
['Which word describes someone who keeps trying?','계속 노력하는 사람을 표현하는 말은?','Determined','Careless','Asleep','Silent'],
['“Even a tiny pet can be amazing.” Which idea matches?','이 문장과 뜻이 가장 가까운 것은?','Size does not decide talent.','Only big pets are amazing.','Tiny pets cannot learn.','All pets must be big.'],
['Which is the best way to teach a pet a new trick?','반려동물에게 새로운 재주를 가르치는 좋은 방법은?','Practise gently and reward it.','Shout at it every time.','Never let it rest.','Make it scared.']
]]];
const questions=banks.flatMap(([category,categoryKo,diff,rows])=>rows.map((r,i)=>({id:category+'-'+i,category,categoryKo,diff,en:r[0],ko:r[1],correct:r[2],options:r.slice(2)})));
const targets=[
['Collect the yellow fruit.','노란 과일을 모아요.','banana','apple','cheese'],
['Find the red fruit.','빨간 과일을 찾아요.','apple','banana','star'],
['Collect the dairy food.','유제품을 모아요.','cheese','apple','banana'],
['Find the pet with long ears.','귀가 긴 반려동물을 찾아요.','rabbit','cat','dog'],
['Find the animal with eight legs.','다리가 여덟 개인 동물을 찾아요.','spider','rabbit','frog'],
['Find the pet with feathers.','깃털이 있는 반려동물을 찾아요.','parrot','cat','hamster'],
['Find the animal that barks.','멍멍 짖는 동물을 찾아요.','dog','cat','rabbit'],
['Find the animal that meows.','야옹 하는 동물을 찾아요.','cat','dog','parrot'],
['Find the animal that lives near a pond.','연못 가까이 사는 동물을 찾아요.','frog','hamster','dog'],
['Collect something you can drink from.','마실 때 사용하는 물건을 모아요.','cup','plate','hoop'],
['Collect something round you can bounce.','튕길 수 있는 둥근 물건을 모아요.','ball','trophy','flower'],
['Find the prize for the winner.','우승자가 받는 상을 찾아요.','trophy','bowl','cup'],
['Collect the object with five points.','뾰족한 부분이 다섯 개인 물건을 모아요.','star','apple','ball'],
['Find the pet that runs in a wheel.','쳇바퀴에서 달리는 반려동물을 찾아요.','hamster','parrot','frog'],
['Find the object used to serve food.','음식을 담는 물건을 찾아요.','plate','star','ball'],
['Find the object with petals.','꽃잎이 있는 물건을 찾아요.','flower','cup','ball'],
['Find the object used to train a jumping pet.','반려동물의 점프 훈련에 쓰는 물건을 찾아요.','hoop','apple','bowl'],
['Find the word “trophy”.','trophy에 알맞은 물건을 찾아요.','trophy','ball','star']
].map((r,i)=>({id:i,en:r[0],ko:r[1],correct:r[2],choices:r.slice(2)}));
return {teams,arenas,pets,tricks,items,questions,targets};
});
