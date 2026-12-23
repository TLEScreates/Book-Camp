(function(root,factory){const q=factory();if(typeof module==='object'&&module.exports)module.exports=q;else root.GardenQuestions=q;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const blocks=[
['Autumn',`
E|Which season comes before winter?|겨울 전에 오는 계절은 무엇인가요?|Autumn|Spring|Summer|Winter
E|What usually falls from trees in autumn?|가을에 보통 나무에서 무엇이 떨어지나요?|Leaves|Flowers|Snowballs|Feathers
E|Which clothes are best for a cool autumn day?|선선한 가을날 가장 알맞은 옷은 무엇인가요?|A light jacket|A swimsuit|Flippers|A diving suit
E|Which fruit is commonly harvested in autumn in Korea?|한국에서 가을에 흔히 수확하는 과일은 무엇인가요?|Apple|Banana|Coconut|Pineapple
M|What happens to many days as autumn turns to winter?|가을에서 겨울로 갈수록 낮의 길이는 어떻게 변하나요?|They get shorter|They get longer|They stay exactly the same|They have no sunlight at all
M|What does it mean to harvest a crop?|작물을 수확한다는 뜻은 무엇인가요?|Gather crops when ready|Plant seeds|Paint leaves|Water empty pots
M|Which animal often stores nuts for winter?|겨울을 위해 흔히 견과류를 저장하는 동물은?|Squirrel|Dolphin|Crocodile|Penguin
M|Why do some birds fly south in autumn?|일부 새가 가을에 남쪽으로 이동하는 이유는?|To find warmer places and food|To learn to swim|To find snow|To change their feathers to leaves
M|What is a traditional Korean autumn harvest holiday?|한국의 전통 가을 수확 명절은?|Chuseok|Seollal|Children's Day|Christmas
M|Which word describes air that is cool and fresh?|시원하고 상쾌한 공기를 나타내는 단어는?|Crisp|Boiling|Sticky|Dusty
M|What is an acorn?|도토리는 무엇인가요?|The nut of an oak tree|A bird's egg|A mushroom|A small stone
M|What might a farmer do before the first frost?|첫서리가 내리기 전 농부가 할 만한 일은?|Pick ripe crops|Plant a tropical tree outside|Build a sandcastle|Melt the soil
M|What is a scarecrow used for?|허수아비는 무엇에 사용하나요?|Scaring birds away from crops|Feeding fish|Heating a house|Measuring rain
M|Which activity is popular on a mild autumn day?|온화한 가을날 즐기기 좋은 활동은?|Walking among colourful leaves|Ice fishing on a frozen lake|Building a snow igloo|Surfing in a blizzard
M|Why do farmers dry some seeds after harvest?|농부가 수확 후 일부 씨앗을 말리는 이유는?|To keep them for later|To make them disappear|To turn them into stones|To make them grow immediately
H|Which substance makes most healthy summer leaves look green?|건강한 여름 잎이 대부분 초록색으로 보이게 하는 물질은?|Chlorophyll|Salt|Sugar|Starch
H|What is migration?|이동 또는 이주(migration)란 무엇인가요?|Moving to another place seasonally|Sleeping through every day|Losing all teeth|Growing larger without moving
H|If it is autumn in Korea, which season is it in Australia?|한국이 가을이면 호주는 무슨 계절인가요?|Spring|Autumn|Winter|Summer
H|What happens at the autumn equinox?|추분에는 어떤 일이 일어나나요?|Day and night are nearly equal|There is no night|It snows everywhere|The moon disappears
H|What can fallen leaves become when they break down?|떨어진 잎이 분해되면 무엇이 될 수 있나요?|Nutrients in the soil|Glass|Metal|Plastic
`],
['Halloween',`
E|On which date is Halloween usually celebrated?|핼러윈은 보통 몇 월 며칠인가요?|October 31|December 25|January 1|October 1
E|What do children say when asking for sweets on Halloween?|핼러윈에 아이들이 사탕을 달라고 할 때 하는 말은?|Trick or treat!|Happy New Year!|Good morning!|Bon voyage!
E|What is a costume?|코스튬은 무엇인가요?|Clothes worn to look like someone else|A type of candy|A game controller|A cooking method
E|Which vegetable is commonly carved for Halloween?|핼러윈에 흔히 조각하는 채소는?|Pumpkin|Cucumber|Potato|Lettuce
M|What is a carved pumpkin with a light inside called?|안에 불을 넣은 조각한 호박을 무엇이라고 하나요?|Jack-o'-lantern|Snow globe|Treasure chest|Tea light
M|Which two colours are most associated with Halloween?|핼러윈을 가장 잘 상징하는 두 색은?|Orange and black|Pink and white|Blue and yellow|Red and green
M|What is a haunted house supposed to contain?|귀신의 집에는 무엇이 있다고 상상하나요?|Ghosts|Traffic lights|Dolphins|School buses
M|What do you do at a costume party?|코스튬 파티에서 무엇을 하나요?|Dress as different characters|Take a maths test|Plant a forest|Wash a car
M|Which animal is a common Halloween decoration with eight legs?|다리가 여덟 개이고 핼러윈 장식에 자주 등장하는 동물은?|Spider|Bat|Snake|Owl
M|What does a candy wrapper do?|사탕 포장지는 어떤 역할을 하나요?|Protects the candy|Makes the candy grow|Turns candy into water|Counts the candy
M|A pumpkin is too heavy to carry alone. What should you do?|호박이 혼자 들기에는 너무 무거우면 어떻게 해야 하나요?|Ask for help|Throw it at someone|Run with it|Kick it down the stairs
M|What do you call a short, frightening story?|짧고 무서운 이야기를 무엇이라고 하나요?|A spooky tale|A shopping list|A weather report|A timetable
M|What does it mean to carve a pumpkin?|호박을 조각한다는 것은 무엇인가요?|Cut a design into it|Freeze it|Cover it with a blanket|Plant it again
M|What is a masquerade mask worn over?|가면 무도회 가면은 어디에 쓰나요?|The face|The knees|The elbows|The ankles
M|What makes a shadow on a wall?|벽에 그림자가 생기는 이유는?|An object blocks light|The wall makes sound|The air turns solid|The light becomes a liquid
H|Which vegetable was traditionally carved into lanterns in Ireland before pumpkins became common?|호박이 흔해지기 전 아일랜드에서 등불을 만들던 전통 채소는?|Turnip|Broccoli|Corn|Tomato
H|What is the purpose of a reflective strip on a costume at night?|야간 코스튬에 붙인 반사 띠의 목적은?|Help drivers see the wearer|Make the costume warmer|Change the weather|Make sweets taste better
H|What does 'spine-chilling' describe?|영어 표현 'spine-chilling'은 어떤 느낌을 묘사하나요?|Very frightening|Very tasty|Very slow|Very expensive
H|What makes a silhouette different from an ordinary picture?|실루엣이 일반적인 그림과 다른 점은?|It mainly shows an outline|It always uses many colours|It must include text|It must show sound
H|Which word means 'pretend to be someone else'?|'다른 사람인 척하다'라는 뜻의 영어 단어는?|Impersonate|Investigate|Celebrate|Calculate
`],
['Vegetables & gardening',`
E|Which vegetable is usually orange and grows underground?|보통 주황색이며 땅속에서 자라는 채소는?|Carrot|Cabbage|Peas|Broccoli
E|What do plants need to grow besides water and nutrients?|물이랑 영양분 외에 식물이 자라는 데 필요한 것은?|Light|Candy|Plastic|Music
E|What tool can you use to dig a small hole in soil?|흙에 작은 구멍을 팔 때 쓸 수 있는 도구는?|Trowel|Comb|Calculator|Forklift
E|Which vegetable is made of many tightly packed leaves?|많은 잎이 겹겹이 뭉쳐 있는 채소는?|Cabbage|Carrot|Potato|Corn
M|Which part of a carrot do we usually eat?|우리가 보통 먹는 당근의 부분은?|Root|Flower|Seed|Leaf
M|What is the name of a young plant just growing from a seed?|씨앗에서 막 자라기 시작한 어린 식물은?|Seedling|Branch|Fruit|Log
M|Which garden visitor helps pollinate many flowers?|많은 꽃의 수분을 돕는 정원의 방문객은?|Bee|Cat|Snail|Goldfish
M|Why do gardeners remove weeds?|정원사가 잡초를 뽑는 이유는?|They compete with crops for resources|They always make fruit sweeter|They stop the sun from rising|They grow only underwater
M|What does a greenhouse help gardeners do?|온실은 정원사에게 어떤 도움을 주나요?|Grow plants in a protected place|Turn flowers into animals|Make soil disappear|Make plants grow without water
M|Which plant part carries water from the roots towards leaves?|뿌리에서 잎으로 물을 전달하는 식물 부분은?|Stem|Petal|Pollen|Fruit skin
M|What is compost made from?|퇴비는 무엇으로 만들어지나요?|Broken-down organic matter|Metal screws|New plastic|Glass beads
M|Which vegetable grows in pods?|꼬투리 안에서 자라는 채소는?|Peas|Potatoes|Lettuce|Carrots
M|What does it mean when a plant wilts?|식물이 시든다는 것은 무엇인가요?|Its leaves droop or lose firmness|It becomes a rock|It instantly grows fruit|It grows upside down
M|Why should soil have some air spaces?|흙에 어느 정도 공기 공간이 필요한 이유는?|Roots need oxygen|Roots need television|It makes the soil glow|It stops all water entering
M|Which tool is useful for collecting fallen leaves?|떨어진 잎을 모으는 데 유용한 도구는?|Rake|Scissors|Hammer|Screwdriver
H|What process lets plants use sunlight to make sugars?|식물이 햇빛을 이용해 당분을 만드는 과정은?|Photosynthesis|Evaporation|Digestion|Freezing
H|What is the botanical classification of a pumpkin?|식물학적으로 호박은 무엇으로 분류되나요?|Fruit|Root|Stem|Leaf
H|Why are earthworms helpful in many gardens?|지렁이가 많은 정원에 도움이 되는 이유는?|They create spaces and mix soil|They eat every seed|They stop rainfall|They turn soil into sand
H|Which gas do plants use during photosynthesis?|광합성 과정에서 식물이 사용하는 기체는?|Carbon dioxide|Helium|Neon|Hydrogen
H|Why might crop rotation help a garden?|돌려짓기가 정원에 도움이 될 수 있는 이유는?|It can reduce some pests and soil problems|It makes every plant identical|It prevents any need for sunlight|It turns weeds into flowers
`],
['Monsters & legends',`
E|Which spooky character is made of bones?|뼈로 이루어진 으스스한 캐릭터는?|Skeleton|Vampire|Witch|Ghost
E|Which creature in stories usually flies on a broom?|이야기에서 보통 빗자루를 타고 나는 캐릭터는?|Witch|Zombie|Mummy|Werewolf
E|What is a mummy commonly wrapped in?|미라는 보통 무엇으로 감겨 있나요?|Bandages|Leaves|Metal chains|Paper clips
E|Which imaginary creature is famous for breathing fire?|불을 내뿜는 것으로 유명한 상상 속 생물은?|Dragon|Mermaid|Unicorn|Fairy
M|In many stories, what protects people from vampires?|많은 이야기에서 뱀파이어를 막아 주는 것은?|Garlic|Chocolate|Carrots|Roses
M|What does a werewolf traditionally change into?|전통 이야기에서 늑대 인간은 무엇으로 변하나요?|A wolf|A bear|A horse|An eagle
M|Which legendary creature has one horn on its forehead?|이마에 뿔 하나가 있는 전설 속 생물은?|Unicorn|Griffin|Goblin|Mermaid
M|Which creature is half human and half fish in many stories?|많은 이야기에서 반은 사람, 반은 물고기인 존재는?|Mermaid|Cyclops|Centaur|Phoenix
M|What does 'invisible' mean?|영어 단어 'invisible'의 뜻은?|Cannot be seen|Cannot be heard|Cannot move|Cannot eat
M|Which mythical bird rises again from its ashes?|재에서 다시 태어난다는 전설 속 새는?|Phoenix|Ostrich|Penguin|Swan
M|What is an eyewitness?|직접 사건을 목격한 사람이 무엇인가요?|Someone who saw what happened|Someone who never visited|Someone who writes recipes|Someone who repairs shoes
M|What does a detective look for?|탐정은 무엇을 찾나요?|Clues|Clouds|Recipes|Swimsuits
M|A creature is described as enormous. How big is it?|어떤 생물이 enormous라고 묘사되면 얼마나 큰가요?|Extremely large|Very small|Exactly average|Very short
M|What is a monster's lair?|괴물의 lair는 무엇인가요?|Its hiding place or home|Its favourite song|Its breakfast|Its name tag
M|Which word means making a low, scary animal sound?|낮고 무서운 동물 소리를 내는 것을 뜻하는 단어는?|Growling|Whistling|Laughing|Clapping
H|In Greek mythology, a centaur combines a human with which animal?|그리스 신화에서 켄타우로스는 인간과 어떤 동물이 합쳐진 모습인가요?|Horse|Lion|Snake|Eagle
H|A cyclops is known for having how many eyes?|키클롭스는 눈이 몇 개 있는 것으로 알려져 있나요?|One|Two|Three|Four
H|Which word describes a creature active mostly at night?|주로 밤에 활동하는 생물을 나타내는 단어는?|Nocturnal|Aquatic|Domestic|Herbivorous
H|Which mythological creature generally has a lion's body and an eagle's head and wings?|보통 사자의 몸과 독수리의 머리 및 날개를 가진 신화 속 생물은?|Griffin|Minotaur|Centaur|Kraken
H|In a mystery, what is an alibi?|추리 이야기에서 알리바이는 무엇인가요?|Evidence someone was elsewhere|A secret treasure map|A type of magic spell|A monster's footprint
`],
['General knowledge',`
E|How many minutes are in an hour?|한 시간은 몇 분인가요?|60|30|100|90
E|Which planet is our home?|우리가 사는 행성은 무엇인가요?|Earth|Mars|Jupiter|Venus
E|Which ocean is west of North America?|북아메리카 서쪽에 있는 대양은?|Pacific Ocean|Indian Ocean|Atlantic Ocean|Arctic Ocean
E|Which animal is a mammal?|어떤 동물이 포유류인가요?|Dolphin|Salmon|Octopus|Crocodile
M|What is the largest planet in our solar system?|태양계에서 가장 큰 행성은?|Jupiter|Earth|Mercury|Mars
M|Which organ pumps blood through the body?|몸에 혈액을 보내는 기관은?|Heart|Brain|Lungs|Stomach
M|What is the capital city of Japan?|일본의 수도는 어디인가요?|Tokyo|Osaka|Kyoto|Seoul
M|How many sides does a hexagon have?|육각형은 변이 몇 개인가요?|Six|Five|Seven|Eight
M|Which material is attracted to a typical magnet?|일반 자석에 끌리는 물질은?|Iron|Wood|Rubber|Glass
M|Which continent is Egypt mainly located in?|이집트는 주로 어느 대륙에 있나요?|Africa|Europe|South America|Australia
M|What is the main job of the lungs?|폐의 주요 역할은?|Help us breathe|Pump blood|Digest food|Store memories
M|Which instrument has black and white keys?|검은 건반과 흰 건반이 있는 악기는?|Piano|Trumpet|Violin|Drum
M|Which unit measures distance?|거리를 측정하는 단위는?|Kilometre|Kilogram|Litre|Minute
M|What causes a rainbow?|무지개가 생기는 이유는?|Sunlight passes through water droplets|Clouds rub against rocks|Wind changes colour|The moon paints the sky
M|Which direction does the Sun generally rise from?|해는 일반적으로 어느 방향에서 뜨나요?|East|West|North|South
H|What is the smallest prime number?|가장 작은 소수는 무엇인가요?|2|0|1|4
H|Which layer of Earth do we live on?|우리가 사는 지구의 층은?|Crust|Outer core|Inner core|Mantle
H|What is the name of the force pulling objects towards Earth?|물체를 지구 쪽으로 당기는 힘의 이름은?|Gravity|Friction|Electricity|Light
H|A map scale says 1 cm equals 2 km. How far is 4 cm?|지도에서 1cm가 2km라면 4cm는 몇 km인가요?|8 km|2 km|4 km|6 km
H|Which part of a sound wave determines its pitch?|소리의 높낮이를 결정하는 요소는?|Frequency|Colour|Temperature|Weight
`],
['English vocabulary',`
E|Choose the English word for '보물'.|‘보물’에 해당하는 영어 단어를 고르세요.|Treasure|Trouble|Travel|Treat
E|What is the opposite of 'empty'?|'empty'의 반대말은?|Full|Quiet|Thin|Dark
E|Which word means '깊은'?|'깊은'이라는 뜻의 영어 단어는?|Deep|Wide|Tall|Flat
E|Choose the correct plural of 'leaf'.|'leaf'의 올바른 복수형을 고르세요.|Leaves|Leafs|Leafes|Leavs
M|What is the past tense of 'dig'?|'dig'의 과거형은 무엇인가요?|Dug|Digged|Digs|Digging
M|Complete the sentence: I found ___ old coin.|문장을 완성하세요: I found ___ old coin.|An|A|Many|Two
M|Which word means the same as 'tiny'?|'tiny'와 뜻이 같은 단어는?|Very small|Very loud|Very brave|Very old
M|Which sentence uses 'between' correctly?|'between'을 올바르게 사용한 문장은?|The key is between two stones.|The key is between the sky.|I between my dinner.|She between walks.
M|What is the opposite of 'dangerous'?|'dangerous'의 반대말은?|Safe|Fast|Strange|Heavy
M|What does 'beneath' mean?|'beneath'의 뜻은?|Under|Above|Beside|Through
M|Which is a correct request for help?|도움을 부탁하는 올바른 문장은?|Could you help me?|You could help I?|Could me help you?|Help could you me?
M|Choose the correct sentence about yesterday.|어제에 관한 올바른 문장을 고르세요.|We found a ring.|We find a ring yesterday.|We finding a ring.|We finds a ring.
M|Which word is closest in meaning to 'rare'?|'rare'와 뜻이 가장 비슷한 단어는?|Uncommon|Ordinary|Broken|Empty
M|Which sentence describes something happening now?|지금 일어나고 있는 일을 나타내는 문장은?|She is digging.|She dug yesterday.|She will dig tomorrow.|She usually digs.
M|What is the difference between 'steal' and 'borrow'?|'steal'과 'borrow'의 차이는?|Borrowing means taking with permission.|They mean exactly the same thing.|Stealing always means returning it.|Borrowing means destroying it.
H|Complete: If you dig deeper, you ___ find treasure.|문장을 완성하세요: If you dig deeper, you ___ find treasure.|Might|Yesterday|Very|Many
H|Which word describes someone who does not give up easily?|쉽게 포기하지 않는 사람을 나타내는 단어는?|Determined|Careless|Confused|Sleepy
H|Choose the correct comparative: This hole is ___ than that one.|비교급을 고르세요: This hole is ___ than that one.|Deeper|Deepest|More deeper|Deep
H|Which sentence is a correct use of 'although'?|'although'를 올바르게 사용한 문장은?|Although it was dark, we kept walking.|Although it dark we walking.|We although went it was.|It was although and dark.
H|What does 'permanent' mean?|'permanent'의 뜻은?|Lasting without a planned end|Ending in one minute|Moving very quickly|Happening by accident
`]
];
return blocks.flatMap(([category,lines],i)=>lines.trim().split('\n').map((line,j)=>{const [level,en,ko,...options]=line.split('|');return {id:i+'-'+j,category,level,en,ko,options};}));
});
