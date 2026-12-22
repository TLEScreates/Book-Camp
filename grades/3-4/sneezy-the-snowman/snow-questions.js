/* Original, classroom-friendly questions. The first choice is the answer;
   the engine shuffles the choices for each presentation. */
(function(root,factory){const q=factory();if(typeof module==='object'&&module.exports)module.exports=q;else root.SnowQuestions=q;})(typeof globalThis!=='undefined'?globalThis:this,function(){
const blocks=[
['Weather & seasons','날씨와 계절',`
E|What falls from the sky when it snows?|눈이 올 때 하늘에서 무엇이 내려오나요?|Snow~눈|Sand~모래|Leaves~나뭇잎|Milk~우유
E|Which season is usually the coldest in Korea?|한국에서 보통 가장 추운 계절은 언제인가요?|Winter~겨울|Summer~여름|Spring~봄|Autumn~가을
E|What do you need on a rainy day?|비 오는 날 무엇이 필요한가요?|Umbrella~우산|Sunglasses~선글라스|Fan~부채|Swimsuit~수영복
E|What does a thermometer measure?|온도계는 무엇을 재나요?|Temperature~온도|Time~시간|Distance~거리|Weight~무게
E|Which word means the sky has many clouds?|구름이 많이 낀 날씨를 나타내는 단어는?|Cloudy~구름 낀|Sunny~맑은|Windy~바람 부는|Snowy~눈 오는
M|What happens to ice when it gets warm?|얼음이 따뜻해지면 어떻게 되나요?|It melts~녹아요|It grows~커져요|It sings~노래해요|It burns~타요
M|Which weather makes it difficult to see far away?|멀리 보기 어려운 날씨는 무엇인가요?|Fog~안개|Sunshine~햇빛|Clear sky~맑은 하늘|Gentle breeze~산들바람
M|Which clothing keeps your neck warm?|목을 따뜻하게 해 주는 옷은?|Scarf~목도리|Gloves~장갑|Socks~양말|Boots~부츠
M|What is the opposite of freezing cold?|얼어붙을 만큼 추운 것의 반대는?|Very hot~매우 더운|Very dry~매우 건조한|Very dark~매우 어두운|Very wet~매우 축축한
M|Which season comes after spring?|봄 다음에 오는 계절은?|Summer~여름|Winter~겨울|Autumn~가을|Spring~봄
M|What makes trees sway?|나무를 흔들리게 하는 것은?|Wind~바람|Rainbow~무지개|Ice~얼음|Moonlight~달빛
M|What can you see after rain when the sun shines?|비가 온 뒤 햇빛이 비치면 무엇을 볼 수 있나요?|Rainbow~무지개|Snowman~눈사람|Icicle~고드름|Sandstorm~모래 폭풍
M|What is frozen water called?|얼어붙은 물을 무엇이라고 하나요?|Ice~얼음|Steam~수증기|Rain~비|Fog~안개
M|What weather goes with thunder and lightning?|천둥과 번개가 치는 날씨는?|Thunderstorm~뇌우|Sunshine~햇빛|Fog~안개|Light breeze~약한 바람
M|Where would snow melt most quickly?|눈이 가장 빨리 녹는 곳은?|Near a heater~난방기 근처|Inside a freezer~냉동실 안|On a cold mountain~추운 산 위|In a snowbank~눈더미 안
H|At sea level, water usually freezes at what temperature?|해수면에서 물은 보통 몇 도에서 얼까요?|0°C~0도|10°C~10도|30°C~30도|100°C~100도
H|Which place is more likely to have snow all year?|일 년 내내 눈이 있을 가능성이 가장 높은 곳은?|A very high mountain~아주 높은 산|A tropical beach~열대 해변|A warm desert~따뜻한 사막|A heated room~난방된 방
H|If it is -5°C outside and 5°C inside, which is warmer?|밖이 영하 5도, 안이 영상 5도라면 어디가 더 따뜻할까요?|Inside~안|Outside~밖|Both the same~둘 다 같아요|Neither~둘 다 아니에요
H|What is the difference between snow and rain?|눈과 비의 차이는 무엇인가요?|Snow is frozen water~눈은 얼어 있는 물이에요|Rain is always hot~비는 항상 뜨거워요|Snow is made of salt~눈은 소금으로 만들어요|Rain only falls at night~비는 밤에만 내려요
H|Which keeps a snowman from melting longest?|눈사람이 가장 오래 녹지 않게 하려면?|Keep it in the shade~그늘에 두기|Put it by a fire~불 옆에 두기|Pour hot water on it~뜨거운 물 붓기|Leave it in the sun~햇볕에 두기
`],
['Christmas','크리스마스',`
E|What colour is Santa usually shown wearing?|산타는 보통 무슨 색 옷을 입나요?|Red~빨간색|Purple~보라색|Green~초록색|Black~검은색
E|What animal pulls Santa's sleigh in stories?|이야기에서 산타의 썰매를 끄는 동물은?|Reindeer~순록|Penguins~펭귄|Lions~사자|Cows~소
E|What do people often put under a Christmas tree?|크리스마스트리 아래에 흔히 무엇을 놓나요?|Presents~선물|Shoes~신발|Textbooks~교과서|Bicycles~자전거
E|What month is Christmas Day in?|크리스마스는 몇 월인가요?|December~12월|June~6월|March~3월|September~9월
E|What is a snowman's nose often made from?|눈사람의 코는 보통 무엇으로 만드나요?|A carrot~당근|A banana~바나나|A potato~감자|A grape~포도
M|What decoration often goes on top of a Christmas tree?|크리스마스트리 꼭대기에 흔히 놓는 장식은?|A star~별|A spoon~숟가락|A sock~양말|A shoe~신발
M|What is a candy cane shaped like?|캔디 케인은 어떤 모양인가요?|A curved stick~굽은 지팡이|A circle~원|A triangle~삼각형|A cube~정육면체
M|What do you do with wrapping paper?|포장지로 무엇을 하나요?|Wrap a gift~선물을 포장해요|Wash a dish~접시를 씻어요|Build a house~집을 지어요|Brush your hair~머리를 빗어요
M|What is a Christmas carol?|크리스마스 캐럴은 무엇인가요?|A Christmas song~크리스마스 노래|A Christmas cake~크리스마스 케이크|A winter animal~겨울 동물|A kind of shoe~신발 종류
M|What is a sleigh used for?|썰매는 무엇을 할 때 쓰나요?|Travelling over snow~눈 위를 이동해요|Cooking dinner~저녁을 요리해요|Swimming~수영해요|Reading books~책을 읽어요
M|What is a wreath usually shaped like?|리스 장식은 보통 어떤 모양인가요?|A ring~고리|A square~정사각형|A straight line~직선|A cone~원뿔
M|What is a Christmas ornament?|크리스마스트리 오너먼트는 무엇인가요?|A decoration~장식품|A drink~음료|A weather forecast~일기 예보|A school bag~책가방
M|What do elves help Santa do in stories?|이야기에서 엘프는 산타를 어떻게 돕나요?|Make toys~장난감을 만들어요|Grow carrots~당근을 키워요|Teach maths~수학을 가르쳐요|Drive buses~버스를 운전해요
M|What is gingerbread usually made into at Christmas?|크리스마스에 진저브레드로 흔히 무엇을 만드나요?|Cookies~쿠키|Soup~수프|Salad~샐러드|Noodles~국수
M|What do people often use to hang lights on a tree?|나무에 흔히 어떤 것을 달아 반짝이게 하나요?|A string of lights~전구 줄|A water hose~물 호스|A shoelace~신발 끈|A ruler~자
H|Christmas Eve comes when?|크리스마스이브는 언제인가요?|December 24~12월 24일|December 26~12월 26일|January 1~1월 1일|November 25~11월 25일
H|What does 'evergreen' mean for a Christmas tree?|크리스마스트리의 상록수는 어떤 나무인가요?|It stays green all year~일 년 내내 푸른 나무|It grows only in winter~겨울에만 자라는 나무|It has no leaves~잎이 없는 나무|It is always red~항상 빨간 나무
H|What do you call a letter asking Santa for a gift?|산타에게 선물을 부탁하는 편지를 무엇이라고 하나요?|A wish list~소원 목록|A shopping receipt~구매 영수증|A weather map~날씨 지도|A birthday card~생일 카드
H|Which sentence is a polite Christmas greeting?|공손한 크리스마스 인사는 어느 문장인가요?|Merry Christmas!~즐거운 크리스마스!|Close the door!~문 닫아!|Give me that!~그것 줘!|It's mine!~내 거야!
H|A gift is wrapped and ready. What should you do before giving it to a friend?|포장한 선물을 친구에게 주기 전에 무엇을 하면 좋을까요?|Write their name on the tag~이름표에 친구 이름 쓰기|Open it for yourself~내가 열어 보기|Hide it forever~영원히 숨기기|Throw away the tag~이름표 버리기
`],
['Holidays in Korea','한국의 명절',`
E|Which food is often eaten on Seollal?|설날에 흔히 먹는 음식은?|Tteokguk~떡국|Pizza~피자|Ice cream~아이스크림|Hot dog~핫도그
E|What is Korea's traditional clothing called?|한국의 전통 의상은?|Hanbok~한복|Kimono~기모노|Kilt~킬트|Jeans~청바지
E|What day celebrates children in Korea?|한국에서 어린이를 축하하는 날은?|Children's Day~어린이날|Christmas Eve~크리스마스이브|Halloween~핼러윈|Valentine's Day~밸런타인데이
E|Which holiday is a Korean harvest celebration?|한국의 수확을 기념하는 명절은?|Chuseok~추석|Christmas~크리스마스|Halloween~핼러윈|Easter~부활절
E|What do families often do together on holidays?|명절에 가족들은 흔히 무엇을 함께 하나요?|Share a meal~식사를 함께해요|Take a test~시험을 봐요|Go to class~수업을 들어요|Do homework~숙제를 해요
M|What is sebae on Seollal?|설날의 세배는 무엇인가요?|A respectful bow~공손하게 절하기|A race~달리기 시합|A song contest~노래 대회|A snowball fight~눈싸움
M|Which traditional rice cake is linked with Chuseok?|추석과 관련된 전통 떡은?|Songpyeon~송편|Pancake~팬케이크|Doughnut~도넛|Croissant~크루아상
M|What do people use to play yutnori?|윷놀이를 할 때 무엇을 사용하나요?|Four wooden sticks~나무 막대 네 개|Ten tennis balls~테니스공 열 개|A football~축구공|A swimming ring~수영 튜브
M|When is Children's Day in Korea?|한국의 어린이날은 언제인가요?|May 5~5월 5일|May 8~5월 8일|March 1~3월 1일|October 9~10월 9일
M|What is Hangul Day about?|한글날은 무엇을 기념하나요?|The Korean alphabet~한글|Snow~눈|Spring flowers~봄꽃|Sports~운동
M|What can children receive after sebae?|아이들은 세배 후 무엇을 받을 수 있나요?|New Year's money~세뱃돈|School marks~학교 성적|Homework~숙제|A bus ticket~버스표
M|What calendar helps decide the date of Seollal?|설날 날짜는 어떤 달력을 기준으로 정하나요?|Lunar calendar~음력 달력|School timetable~학교 시간표|Sports calendar~운동 일정|Weather chart~날씨표
M|What season is Chuseok usually in?|추석은 보통 어느 계절인가요?|Autumn~가을|Spring~봄|Winter~겨울|Summer~여름
M|What do you say to wish someone a happy new year in Korea?|한국에서 새해 인사로 무엇이라고 하나요?|Happy New Year!~새해 복 많이 받으세요!|Good night!~안녕히 주무세요!|See you tomorrow!~내일 봐요!|Happy birthday!~생일 축하해요!
M|What is a common gift on Parents' Day in Korea?|한국 어버이날에 흔히 드리는 선물은?|Carnations~카네이션|Snowballs~눈덩이|School books~교과서|Football boots~축구화
H|Which Korean holiday takes place on October 9?|한국의 10월 9일은 무슨 날인가요?|Hangul Day~한글날|Children's Day~어린이날|Seollal~설날|Christmas~크리스마스
H|What is the main ingredient in songpyeon?|송편을 만드는 주된 재료는 무엇인가요?|Rice flour~쌀가루|Potatoes~감자|Chocolate~초콜릿|Cheese~치즈
H|Why can Seollal fall on different dates each year on our usual calendar?|설날이 양력으로 해마다 다른 날인 이유는?|It follows the lunar calendar~음력을 따르기 때문이에요|It is chosen by schools~학교가 정해요|It is always a Sunday~항상 일요일이에요|It depends on snow~눈이 오면 정해져요
H|What is one reason families gather at Chuseok?|추석에 가족이 모이는 이유 중 하나는?|Give thanks for the harvest~수확에 감사하기|Celebrate summer vacation~여름방학 축하하기|Watch the first snow~첫눈 보기|Start a new school year~새 학년 시작하기
H|If your friend celebrates Seollal, which question is kind and respectful?|친구가 설날을 보낸다면 어떤 질문이 예의 바른가요?|How do you celebrate?~어떻게 명절을 보내니?|Why are you different?~왜 너는 달라?|Why can't you come?~왜 못 와?|Why don't you like my holiday?~왜 내 명절을 싫어해?
`],
['Korean → English','한국어 → 영어',`
E|Which English word means 겨울?|겨울은 영어로 무엇인가요?|Winter|Summer|Spring|Autumn
E|Which English word means 눈사람?|눈사람은 영어로 무엇인가요?|Snowman|Snowflake|Snowball|Snowstorm
E|Which English word means 선물?|선물은 영어로 무엇인가요?|Gift|Game|Glove|Gate
E|Which English word means 춥다?|춥다는 영어로 무엇인가요?|Cold|Cooler|Warm|Hot
E|Which English word means 눈?|날씨에서 눈은 영어로 무엇인가요?|Snow|Rain|Sun|Wind
M|Which English word means 장갑?|장갑은 영어로 무엇인가요?|Gloves|Boots|Socks|Scarves
M|Which English word means 얼음?|얼음은 영어로 무엇인가요?|Ice|Water|Juice|Steam
M|Which English word means 별?|별은 영어로 무엇인가요?|Star|Sky|Moon|Cloud
M|Which English word means 휴일?|휴일은 영어로 무엇인가요?|Holiday|Homework|History|Hospital
M|Which English word means 목도리?|목도리는 영어로 무엇인가요?|Scarf|Skirt|Shirt|Shoes
M|Which English word means 썰매?|썰매는 영어로 무엇인가요?|Sled|Bed|Sail|Slide
M|Which English word means 순록?|순록은 영어로 무엇인가요?|Reindeer|Rabbit|Raccoon|Penguin
M|Which English word means 눈송이?|눈송이는 영어로 무엇인가요?|Snowflake|Snowman|Raindrop|Rainbow
M|Which English word means 구름?|구름은 영어로 무엇인가요?|Cloud|Crowd|Cold|Clown
M|Which English word means 바람이 부는?|바람이 부는 날씨는 영어로 무엇인가요?|Windy|Snowy|Rainy|Sunny
H|Which English phrase means 따뜻하게 지내세요?|따뜻하게 지내세요는 영어로 무엇인가요?|Stay warm.|Stay up.|Sit down.|Stand still.
H|Which English word means 녹다?|녹다는 영어로 무엇인가요?|Melt|Freeze|Throw|Catch
H|Which English phrase means 눈싸움?|눈싸움은 영어로 무엇인가요?|Snowball fight|Snow angel|Ice skating|Ski jump
H|Which English phrase means 선물을 포장하다?|선물을 포장하다는 영어로 무엇인가요?|Wrap a gift|Open a gift|Buy a gift|Hide a gift
H|Which English phrase means 얼어붙은 호수?|얼어붙은 호수는 영어로 무엇인가요?|Frozen lake|Sunny beach|Deep forest|Hot spring
`],
['Holidays around the world','세계의 명절',`
E|Which holiday is known for costumes and trick-or-treating?|분장하고 사탕을 받는 명절은?|Halloween~핼러윈|New Year's Day~새해 첫날|Chuseok~추석|Christmas~크리스마스
E|Which day celebrates the start of a new year?|새해의 시작을 축하하는 날은?|New Year's Day~새해 첫날|Valentine's Day~밸런타인데이|Children's Day~어린이날|Halloween~핼러윈
E|Which holiday is often connected with hearts?|하트와 관련된 날은?|Valentine's Day~밸런타인데이|Halloween~핼러윈|Thanksgiving~추수감사절|Earth Day~지구의 날
E|What do many people watch in the sky on New Year's Eve?|새해 전날 밤 하늘에서 사람들이 흔히 보는 것은?|Fireworks~불꽃놀이|Rainbows~무지개|Kites~연|Snowballs~눈덩이
E|Which holiday is often associated with coloured eggs?|알록달록한 달걀과 관련된 명절은?|Easter~부활절|Christmas~크리스마스|Chuseok~추석|Halloween~핼러윈
M|Which country has a famous holiday called Diwali, the festival of lights?|빛의 축제 디왈리가 유명한 나라는?|India~인도|Canada~캐나다|Brazil~브라질|Norway~노르웨이
M|What do people often decorate with during Diwali?|디왈리에 흔히 사용하는 장식은?|Lamps~등불|Snowballs~눈덩이|Pumpkins~호박|Easter eggs~부활절 달걀
M|Which country is famous for the Rio Carnival?|리우 카니발이 유명한 나라는?|Brazil~브라질|Korea~한국|Egypt~이집트|Japan~일본
M|Which activity is associated with Lunar New Year in China?|중국의 음력 새해와 관련된 활동은?|Dragon dance~용춤|Egg hunt~달걀 찾기|Snowman contest~눈사람 대회|Trick-or-treating~사탕 받기
M|What do red envelopes often contain during Lunar New Year?|음력 새해 빨간 봉투에는 흔히 무엇이 들어 있나요?|Money~돈|Snow~눈|Water~물|Leaves~나뭇잎
M|What do many families in the US eat at Thanksgiving?|미국에서 추수감사절에 많은 가족이 먹는 음식은?|Turkey~칠면조|Songpyeon~송편|Sushi~초밥|Tteokguk~떡국
M|What is celebrated on Earth Day?|지구의 날에는 무엇을 기념하나요?|Caring for Earth~지구를 아끼기|Winning a game~게임에서 이기기|Making candy~사탕 만들기|Starting school~학교 시작하기
M|Many people in Mexico celebrate Día de Muertos. Who do they remember?|멕시코의 죽은 자의 날에는 누구를 기억하나요?|Loved ones who have died~세상을 떠난 소중한 사람|New classmates~새 반 친구|Famous athletes~유명한 운동선수|Farm animals~농장 동물
M|What is a parade?|퍼레이드는 무엇인가요?|A procession in the street~거리에서 하는 행렬|A meal at home~집에서 먹는 식사|A snowstorm~눈보라|A type of cake~케이크 종류
M|What do many people give to show kindness on a holiday?|명절에 친절한 마음을 보여 주기 위해 무엇을 줄 수 있나요?|A card~카드|A parking ticket~주차 위반 딱지|An old receipt~오래된 영수증|A broken pencil~부러진 연필
H|In Australia, which season is Christmas in?|호주에서 크리스마스는 어느 계절인가요?|Summer~여름|Winter~겨울|Spring~봄|Autumn~가을
H|Why do holiday dates sometimes differ between countries?|명절 날짜가 나라별로 다른 이유는?|Different calendars and traditions~서로 다른 달력과 전통|Everyone has the same traditions~모두 전통이 같아요|There are no calendars~달력이 없어요|All countries have snow~모든 나라에 눈이 와요
H|Which holiday is celebrated at the end of Ramadan?|라마단이 끝날 때 기념하는 명절은?|Eid al-Fitr~이드 알피트르|Halloween~핼러윈|Easter~부활절|Chuseok~추석
H|Why do people celebrate harvest festivals?|사람들이 수확 축제를 여는 이유는?|To give thanks for food~먹을 것에 감사하기|To make snow~눈 만들기|To take exams~시험 보기|To start winter sports~겨울 운동 시작하기
H|If a friend celebrates a holiday you don't know, what is a good thing to say?|모르는 명절을 기념하는 친구에게 어떤 말을 하면 좋을까요?|Can you tell me about it?~어떤 날인지 알려 줄래?|That is wrong.~그건 틀렸어.|Stop celebrating.~기념하지 마.|I don't care.~관심 없어.
`],
['Christmas traditions','크리스마스 풍습',`
E|What might US families hang by a fireplace at Christmas?|미국 가족들이 크리스마스에 벽난로 옆에 무엇을 걸 수 있나요?|Stockings~크리스마스 양말|School uniforms~교복|Towels~수건|Umbrellas~우산
E|What sweet food is often left for Santa in the US?|미국에서 산타를 위해 흔히 남겨 두는 단 음식은?|Cookies~쿠키|Rice~밥|Seaweed~김|Kimchi~김치
E|What do many people send friends for Christmas?|크리스마스에 친구에게 흔히 무엇을 보내나요?|Christmas cards~크리스마스 카드|Maths tests~수학 시험지|Shopping lists~쇼핑 목록|Bus schedules~버스 시간표
E|What drink is often left with Santa's cookies in US stories?|미국 이야기에서 산타의 쿠키와 함께 흔히 놓는 음료는?|Milk~우유|Cola~콜라|Lemonade~레모네이드|Orange juice~오렌지 주스
E|What can people build from gingerbread at Christmas?|크리스마스에 진저브레드로 무엇을 만들 수 있나요?|A little house~작은 집|A real car~진짜 자동차|A pencil~연필|A snow shovel~눈삽
M|In Korea and the US, what decoration can be seen at Christmas?|한국과 미국에서 크리스마스에 볼 수 있는 장식은?|Christmas trees~크리스마스트리|School flags~학교 깃발|Summer umbrellas~여름 우산|Halloween masks~핼러윈 가면
M|What dessert is often sold in Korean bakeries around Christmas?|한국의 빵집에서 크리스마스 무렵 흔히 파는 디저트는?|Christmas cake~크리스마스 케이크|Pumpkin soup~호박 수프|Fried rice~볶음밥|Sandwiches~샌드위치
M|In many US homes, when do children open Christmas gifts?|미국의 많은 가정에서 아이들은 언제 크리스마스 선물을 열어 보나요?|Christmas morning~크리스마스 아침|Halloween night~핼러윈 밤|Thanksgiving afternoon~추수감사절 오후|First day of school~학교 첫날
M|What might families do together on Christmas Eve?|크리스마스이브에 가족이 함께 할 수 있는 일은?|Watch a holiday film~명절 영화 보기|Take a school test~학교 시험 보기|Study for finals~기말고사 공부하기|Go to a lesson~수업 받기
M|Which activity is popular in some US neighbourhoods at Christmas?|미국의 일부 동네에서 크리스마스에 하는 인기 활동은?|Looking at holiday lights~크리스마스 조명 보기|Harvesting rice~벼 수확하기|Hunting Easter eggs~부활절 달걀 찾기|Playing yutnori~윷놀이 하기
M|What do people call a gift exchange where you secretly choose a person?|몰래 한 사람을 정해 선물을 주는 놀이를 무엇이라고 하나요?|Secret Santa~비밀 산타|Hot seat~핫 시트|Hide and seek~숨바꼭질|Ice fishing~얼음낚시
M|Which food may be served at an American Christmas dinner?|미국 크리스마스 저녁에 나올 수 있는 음식은?|Roast ham~구운 햄|Snow~눈|Uncooked flour~날 밀가루|Ice cubes~얼음 조각
M|What might shoppers see in Korean city streets in December?|12월 한국의 도시 거리에서 무엇을 볼 수 있나요?|Festive lights~축제 조명|Spring blossoms~봄꽃|Autumn harvest~가을 수확|Beach umbrellas~해변 우산
M|What is the purpose of a Christmas greeting card?|크리스마스 인사 카드의 목적은?|Send good wishes~좋은 마음을 전하기|Give a test~시험 보기|Order a pizza~피자 주문하기|Book a flight~비행기 예약하기
M|What can children do with stockings on Christmas morning?|크리스마스 아침 아이들은 양말 장식으로 무엇을 할 수 있나요?|Look for small gifts~작은 선물 찾기|Wear them to swim~신고 수영하기|Use them as plates~접시로 쓰기|Fill them with soup~수프 담기
H|Which statement about Christmas is true?|크리스마스에 관한 설명 중 맞는 것은?|Different families celebrate in different ways~가족마다 축하 방식이 달라요|Everyone has the same dinner~모두 저녁이 같아요|Everyone has snow~모두 눈이 와요|Everyone celebrates it~모두 기념해요
H|What do people often put in an Advent calendar?|대림절 달력에는 흔히 무엇이 들어 있나요?|Small surprises~작은 깜짝 선물|School grades~학교 성적|Bus tickets~버스표|Maps~지도
H|If your friend doesn't celebrate Christmas, what should you do?|친구가 크리스마스를 기념하지 않는다면 어떻게 해야 할까요?|Respect their traditions~친구의 전통 존중하기|Tell them they must celebrate~꼭 기념하라고 하기|Laugh at them~비웃기|Ignore them~무시하기
H|Which tradition can happen in both Korea and the US at Christmas?|한국과 미국 모두에서 볼 수 있는 크리스마스 풍습은?|Decorating a tree~트리 장식하기|Eating tteokguk at every home~모든 집에서 떡국 먹기|Snow in every city~모든 도시에 눈 오기|A school exam~학교 시험 보기
H|What does it mean to have a 'white Christmas'?|'화이트 크리스마스'는 무슨 뜻인가요?|There is snow at Christmas~크리스마스에 눈이 있어요|Everyone wears white~모두 흰 옷을 입어요|All gifts are white~모든 선물이 흰색이에요|It is very hot~날씨가 아주 더워요
`]
];
const difficulties={E:'easy',M:'medium',H:'hard'};
return blocks.flatMap(([topic,topicKo,body],group)=>body.trim().split('\n').map((line,index)=>{
 const [d,en,ko,...answers]=line.split('|');return {id:group+'-'+index,topic,topicKo,difficulty:difficulties[d],en,ko,translation:group===3,options:answers.map((s,i)=>{const [en,ko='']=s.split('~');return {en,ko,correct:i===0};})};
}));
});
