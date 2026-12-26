/** English for kids 3 (A1): questions, comparing, and the first stories about yesterday. */
import { l } from '../kit'
import { units, type Course } from './plan'

const GAMES = ['choose', 'pairs', 'listen', 'gap', 'write']
export const KIDS_3: Course = {
  file: 'english-kids-3',
  seed: 4303,
  perPart: 4,
  games: [GAMES, GAMES, GAMES],
  title: l('Ingliz tili 3: bolalar uchun (A1)', 'Английский для детей 3 (A1)', 'English for kids 3 (A1)'),
  description: l(
    '«Ingliz tili 2» kursining davomi. Bola savol beradi, narsalarni solishtiradi, kecha nima bo‘lganini va ertaga nima qilishini aytadi. Har bir bo‘limda ikkita so‘z darsi, grammatika, suhbat, o‘qish, takrorlash va test bor.',
    'Продолжение курса «Английский для детей 2». Ребёнок задаёт вопросы, сравнивает, рассказывает, что было вчера и что будет завтра. В каждом разделе два урока слов, грамматика, разговор, чтение, повторение и тест.',
    'Follows English for kids 2. Children ask questions, compare things, and say what happened yesterday and what they will do tomorrow. Every unit has two word lessons, grammar, a talk, a text to read, a review and a test.'
  ),
  units: units(`
== wake-up | Har kunim | Мой обычный день | Every day
w Kun boshlanishi | Начало дня | The day begins
+ actions | v | wake up | просыпаться | uyg‘onmoq | I wake up at half past six. | Я просыпаюсь в половине седьмого. | Men soat olti yarimda uyg‘onaman.
+ actions | v | get dressed | одеваться | kiyinmoq | I get dressed in my room. | Я одеваюсь в своей комнате. | Men xonamda kiyinaman.
+ actions | v | brush my teeth | чистить зубы | tishimni yuvmoq | I brush my teeth twice a day. | Я чищу зубы два раза в день. | Men kuniga ikki marta tishimni yuvaman.
+ actions | v | make my bed | заправлять кровать | o‘rnimni yig‘moq | I make my bed in the morning. | Утром я заправляю кровать. | Ertalab o‘rnimni yig‘aman.
+ actions | v | catch the bus | садиться на автобус | avtobusga chiqmoq | We catch the bus at eight. | Мы садимся на автобус в восемь. | Biz soat sakkizda avtobusga chiqamiz.
+ actions | v | have dinner | ужинать | kechki ovqat yemoq | We have dinner together. | Мы ужинаем вместе. | Biz birga kechki ovqat yeymiz.
w Qanchalik tez-tez? | Как часто? | How often?
- time | adv | always | всегда | har doim | I always eat breakfast. | Я всегда завтракаю. | Men har doim nonushta qilaman.
- time | adv | usually | обычно | odatda | We usually walk to school. | Обычно мы ходим в школу пешком. | Biz odatda maktabga piyoda boramiz.
- time | adv | sometimes | иногда | ba’zan | I sometimes help in the kitchen. | Иногда я помогаю на кухне. | Men ba’zan oshxonada yordam beraman.
- time | adv | never | никогда | hech qachon | He never drinks coffee. | Он никогда не пьёт кофе. | U hech qachon qahva ichmaydi.
- time | adv | early | рано | erta | My mother gets up early. | Моя мама встаёт рано. | Onam erta turadi.
- time | adv | late | поздно | kech | Dad comes home late. | Папа приходит домой поздно. | Dadam uyga kech keladi.
x wake-up/make-my-bed
grammar I always get up early
uz Qanchalik tez-tez ekanini **always, usually, sometimes, never** bilan aytamiz. Ular fe’ldan oldin turadi: **I always get up early.**
uz **to be** dan esa keyin turadi: **She is never late.**
uz **never** bilan **don’t** kerak emas: **I never drink coffee.**
ru Как часто что-то бывает, говорят слова **always, usually, sometimes, never**. Они стоят перед глаголом: **I always get up early.**
ru Но после **to be**: **She is never late.**
ru С **never** не нужно **don’t**: **I never drink coffee.**
en **always, usually, sometimes, never** say how often. They stand before the verb: **I always get up early.**
en But after **to be**: **She is never late.**
en Do not use **don’t** with **never**: **I never drink coffee.**
g She always ____ up at six. | gets | get / getting | U har doim soat oltida turadi. | Она всегда встаёт в шесть.
g I ____ late for school. I come at eight every day. | am never | never am being / don’t never | Men maktabga hech qachon kechikmayman. Har kuni soat sakkizda kelaman. | Я никогда не опаздываю в школу. Я прихожу в восемь каждый день.
g We ____ dinner at seven. | usually have | have usually got / usually has | Biz odatda soat yettida kechki ovqat yeymiz. | Обычно мы ужинаем в семь.
g He never ____ coffee. | drinks | doesn’t drink / drink | U hech qachon qahva ichmaydi. | Он никогда не пьёт кофе.
G My father ____ comes home late. | sometimes | is / does | Dadam ba’zan uyga kech keladi. | Мой папа иногда приходит домой поздно.
G They are ____ happy on Sunday. | always | do / not never | Ular yakshanba kuni har doim xursand. | Они всегда счастливы в воскресенье.
o I always brush my teeth. | Men har doim tishimni yuvaman. | Я всегда чищу зубы.
o She is never late for school. | U maktabga hech qachon kechikmaydi. | Она никогда не опаздывает в школу.
o We usually have dinner at seven. | Biz odatda soat yettida kechki ovqat yeymiz. | Обычно мы ужинаем в семь.
talk How often do you help at home?
p What time do you wake up? | Soat nechada uyg‘onasan? | Во сколько ты просыпаешься?
p At half past six. | Olti yarimda. | В половине седьмого.
p How often do you make your bed? | O‘rningni qanchalik tez-tez yig‘asan? | Как часто ты заправляешь кровать?
p I always make my bed. | Har doim yig‘aman. | Я всегда заправляю кровать.
p Do you catch the bus? | Avtobusda borasanmi? | Ты ездишь на автобусе?
p No, I usually walk. | Yo‘q, odatda piyoda boraman. | Нет, обычно я хожу пешком.
q What time do you wake up? | At half past six.
q How often do you make your bed? | Every morning!
q Who makes dinner at your house? | My mother and I.
q Are you often late? | No, never!
story Sardor and the bus
s Sardor usually wakes up at seven o’clock.
s He gets dressed, has breakfast and brushes his teeth.
s At eight he catches the bus with his sister Nigora.
s Nigora is always early, but Sardor is sometimes late.
s Today Sardor is at the bus stop at half past seven.
s “Where is everybody?” he asks.
s Then he looks at the calendar on his phone.
s It is Sunday!
t Sardor usually wakes up at seven. | 1
f Nigora is always late. | 4
t Sardor is early today. | 5
c Who goes to school with Sardor? | his sister | his father / his friend | 3
c Why is nobody at the bus stop? | There is no school on Sunday. | The bus is late. / It is night. | 8
== doctor | Kasblar | Профессии | Jobs
w Ular kim bo‘lib ishlaydi? | Кем они работают? | What do they do?
+ people | n | doctor | врач | shifokor | The doctor helps ill people. | Врач помогает больным людям. | Shifokor kasal odamlarga yordam beradi.
+ people | n | nurse | медсестра | hamshira | The nurse works in a hospital. | Медсестра работает в больнице. | Hamshira kasalxonada ishlaydi.
+ people | n | farmer | фермер | fermer | The farmer has ten cows. | У фермера десять коров. | Fermerning o‘nta sigiri bor.
+ people | n | driver | водитель | haydovchi | My father is a bus driver. | Мой отец — водитель автобуса. | Dadam avtobus haydovchisi.
+ people | n | police officer | полицейский | politsiyachi | The police officer stops the cars. | Полицейский останавливает машины. | Politsiyachi mashinalarni to‘xtatadi.
+ people | n | firefighter | пожарный | o‘t o‘chiruvchi | A firefighter is brave. | Пожарный храбрый. | O‘t o‘chiruvchi jasur bo‘ladi.
w Yana kasblar | Ещё профессии | More jobs
+ people | n | dentist | зубной врач | tish shifokori | The dentist looks at my teeth. | Зубной врач смотрит мои зубы. | Tish shifokori tishlarimni ko‘radi.
+ people | n | pilot | лётчик | uchuvchi | The pilot flies a plane. | Лётчик управляет самолётом. | Uchuvchi samolyotni boshqaradi.
+ people | n | singer | певец, певица | qo‘shiqchi | She is a famous singer. | Она известная певица. | U mashhur qo‘shiqchi.
+ people | n | builder | строитель | quruvchi | The builder makes houses. | Строитель строит дома. | Quruvchi uy quradi.
+ people | n | vet | ветеринар | veterinar | The vet helps my dog. | Ветеринар помогает моей собаке. | Veterinar itimga yordam beradi.
+ people | n | chef | повар | oshpaz | The chef cooks great soup. | Повар готовит отличный суп. | Oshpaz ajoyib sho‘rva pishiradi.
x doctor/nurse doctor/dentist nurse/dentist doctor/vet nurse/vet
grammar Do you …? Does he …?
uz **I, you, we, they** bilan savol **Do** dan boshlanadi: **Do you work here?**
uz **he, she, it** bilan — **Does** dan, fe’l esa **-s** siz qoladi: **Does she work here?**
uz Savol so‘zi eng oldinda turadi: **Where does he work? What do they do?**
ru С **I, you, we, they** вопрос начинается с **Do**: **Do you work here?**
ru С **he, she, it** — с **Does**, а глагол остаётся без **-s**: **Does she work here?**
ru Вопросительное слово стоит первым: **Where does he work? What do they do?**
en With **I, you, we, they** a question starts with **Do**: **Do you work here?**
en With **he, she, it** it starts with **Does**, and the verb has no **-s**: **Does she work here?**
en A question word comes first: **Where does he work? What do they do?**
group Do … work? : you, they, your parents, the nurses
group Does … work? : he, she, your father, the vet
g ____ she work in a hospital? | Does | Do / Is | U kasalxonada ishlaydimi? | Она работает в больнице?
g Where ____ you live? | do | does / are | Qayerda yashaysan? | Где ты живёшь?
g What does your father ____? | do | does / doing | Dadang kim bo‘lib ishlaydi? | Кем работает твой папа?
g ____ they work at night? | Do | Does / Are | Ular tunda ishlaydimi? | Они работают ночью?
G Where ____ the pilot live? | does | do / is | Uchuvchi qayerda yashaydi? | Где живёт лётчик?
G Does the vet ____ cats? | like | likes / liking | Veterinar mushuklarni yaxshi ko‘radimi? | Ветеринар любит кошек?
o What does your mother do? | Oying kim bo‘lib ishlaydi? | Кем работает твоя мама?
o Where does the doctor work? | Shifokor qayerda ishlaydi? | Где работает врач?
o Do you want to be a pilot? | Uchuvchi bo‘lishni xohlaysanmi? | Ты хочешь быть лётчиком?
talk What do you want to be?
p What does your father do? | Dadang kim bo‘lib ishlaydi? | Кем работает твой папа?
p He’s a farmer. | U fermer. | Он фермер.
p Does he like his job? | Ishini yaxshi ko‘radimi? | Ему нравится его работа?
p Yes, he loves it! | Ha, juda yaxshi ko‘radi! | Да, он её обожает!
p What do you want to be? | Kim bo‘lishni xohlaysan? | Кем ты хочешь стать?
p I want to be a vet. | Veterinar bo‘lishni xohlayman. | Я хочу стать ветеринаром.
q What does your father do? | He’s a farmer.
q Where does the nurse work? | In a hospital.
q What do you want to be? | I want to be a pilot.
q Do they work at night? | Yes, they do. They’re firefighters.
story A very big job
s Kamila’s mother is a vet, but she doesn’t work with cats and dogs.
s She works at the zoo.
s Every morning she gets up early and visits all the animals.
s The lions don’t like her, because their medicine is not nice.
s The elephants love her!
s On Friday she cleans an elephant’s teeth.
s “My brush is as big as you are, Kamila!” she says.
f Kamila’s mother is a teacher. | 1
t She works at the zoo. | 2
f The lions love her. | 4
c When does she clean the elephant’s teeth? | on Friday | on Monday / every morning | 6
c Why is her brush big? | The elephant’s teeth are big. | She has a lot of cats. / Kamila is small. | 6
== cinema | Shahrimda | В моём городе | In my town
w Shahar joylari | Места в городе | Places in town
+ other | n | hospital | больница | kasalxona | The hospital is near my school. | Больница рядом с моей школой. | Kasalxona maktabimga yaqin.
+ other | n | cinema | кинотеатр | kinoteatr | We go to the cinema on Sunday. | В воскресенье мы ходим в кино. | Yakshanba kuni kinoga boramiz.
+ other | n | market | рынок | bozor | Mum buys fruit at the market. | Мама покупает фрукты на рынке. | Oyim bozordan meva oladi.
+ other | n | library | библиотека | kutubxona | You can read in the library. | В библиотеке можно читать. | Kutubxonada kitob o‘qish mumkin.
+ other | n | museum | музей | muzey | There are old things in the museum. | В музее старинные вещи. | Muzeyda qadimiy buyumlar bor.
+ other | n | playground | детская площадка | bolalar maydonchasi | The children are in the playground. | Дети на площадке. | Bolalar maydonchada.
w Yo‘lni topamiz | Находим дорогу | Finding the way
+ other | n | street | улица | ko‘cha | My house is on this street. | Мой дом на этой улице. | Uyim shu ko‘chada.
+ other | n | bridge | мост | ko‘prik | The bridge is over the river. | Мост над рекой. | Ko‘prik daryo ustida.
+ other | n | bus stop | автобусная остановка | bekat | I wait at the bus stop. | Я жду на остановке. | Men bekatda kutaman.
+ other | a | left | левый, налево | chap | The bank is on the left. | Банк слева. | Bank chap tomonda.
+ other | a | right | правый, направо | o‘ng | The park is on the right. | Парк справа. | Bog‘ o‘ng tomonda.
- other | a | near | близко, рядом | yaqin | The market is near my house. | Рынок рядом с моим домом. | Bozor uyimga yaqin.
x left/right street/bus-stop
grammar Is there a park? Go straight!
uz So‘raymiz: **Is there a park near here?** Javob: **Yes, there is. / No, there isn’t.**
uz Ko‘p narsa haqida: **Are there any shops?** **Yes, there are. / No, there aren’t.**
uz Yo‘l ko‘rsatamiz: **Go straight. Turn left. Turn right. It’s opposite the bank.**
ru Спрашиваем: **Is there a park near here?** Ответ: **Yes, there is. / No, there isn’t.**
ru О многих предметах: **Are there any shops?** **Yes, there are. / No, there aren’t.**
ru Показываем дорогу: **Go straight. Turn left. Turn right. It’s opposite the bank.**
en Ask: **Is there a park near here?** Answer: **Yes, there is. / No, there isn’t.**
en For more than one: **Are there any shops?** **Yes, there are. / No, there aren’t.**
en Show the way: **Go straight. Turn left. Turn right. It’s opposite the bank.**
g ____ there a museum in your town? | Is | Are / Does | Shahringizda muzey bormi? | В твоём городе есть музей?
g Are there ____ shops on this street? | any | a / the | Bu ko‘chada do‘konlar bormi? | На этой улице есть магазины?
g Go straight and ____ left. | turn | turns / turning | To‘g‘ri yurib, chapga buriling. | Идите прямо и поверните налево.
g No, there ____ a cinema here. | isn’t | aren’t / doesn’t | Yo‘q, bu yerda kinoteatr yo‘q. | Нет, здесь нет кинотеатра.
G ____ there any children in the playground? | Are | Is / Do | Maydonchada bolalar bormi? | На площадке есть дети?
G The library is ____ the bank. | opposite | straight / turn | Kutubxona bank ro‘parasida. | Библиотека напротив банка.
o Is there a library near here? | Bu yaqinda kutubxona bormi? | Здесь рядом есть библиотека?
o Turn left at the bridge. | Ko‘prik oldida chapga buriling. | У моста поверните налево.
o There are two parks in our town. | Shahrimizda ikkita bog‘ bor. | В нашем городе два парка.
talk Excuse me, where is the museum?
p Excuse me, where is the museum? | Kechirasiz, muzey qayerda? | Извините, где музей?
p Go straight and turn right. | To‘g‘ri yurib, o‘ngga buriling. | Идите прямо и поверните направо.
p Is it far? | Uzoqmi? | Это далеко?
p No, five minutes. | Yo‘q, besh daqiqa. | Нет, пять минут.
p Thank you very much! | Katta rahmat! | Большое спасибо!
p You’re welcome. | Arzimaydi. | Пожалуйста.
q Excuse me, where is the museum? | Go straight and turn right.
q Is it far? | No, five minutes.
q Thank you very much! | You’re welcome.
q Are there any shops here? | Yes, there are two.
story The new boy
s Timur is new in our town.
s “What is there to do here?” he asks.
s “There is a big park with a playground, and there is a cinema on Navoi Street,” I say.
s “Is there a swimming pool?”
s “No, there isn’t, but there is a river. We swim there in summer.”
s Timur smiles.
s “And where can I find a friend?” he asks.
s “Go straight, turn left… and look at me!” I say.
t Timur is new in town. | 1
f There is a swimming pool in the town. | 5
t The cinema is on Navoi Street. | 3
c Where do the children swim? | in the river | in the pool / in the sea | 5
c Who is Timur’s new friend? | the person telling the story | his teacher / his brother | 8
== spring | Fasllar va ob-havo | Времена года и погода | Seasons and weather
w To‘rt fasl | Четыре сезона | Four seasons
+ time | n | spring | весна | bahor | Flowers open in spring. | Весной распускаются цветы. | Bahorda gullar ochiladi.
+ time | n | autumn | осень | kuz | Leaves are yellow in autumn. | Осенью листья жёлтые. | Kuzda barglar sariq bo‘ladi.
+ time | n | winter | зима | qish | It is cold in winter. | Зимой холодно. | Qishda sovuq.
+ nature | n | leaf | лист | barg | I have a red leaf. | У меня красный лист. | Menda qizil barg bor.
+ nature | n | snowman | снеговик | qorbobo | We make a snowman in the garden. | Мы лепим снеговика в саду. | Biz bog‘da qorbobo yasaymiz.
+ nature | n | grass | трава | o‘t | The grass is green and soft. | Трава зелёная и мягкая. | O‘t yashil va yumshoq.
w Osmonda | На небе | In the sky
+ nature | n | cloud | облако | bulut | There is a big cloud. | Там большое облако. | U yerda katta bulut bor.
+ nature | n | rain | дождь | yomg‘ir | I like walking in the rain. | Я люблю гулять под дождём. | Yomg‘irda yurishni yaxshi ko‘raman.
+ nature | n | snow | снег | qor | The snow is white and cold. | Снег белый и холодный. | Qor oq va sovuq.
+ nature | n | wind | ветер | shamol | The wind is strong today. | Сегодня сильный ветер. | Bugun shamol kuchli.
+ nature | n | rainbow | радуга | kamalak | Look, there is a rainbow! | Смотри, радуга! | Qara, kamalak!
+ nature | n | storm | гроза | bo‘ron | The dog is scared of the storm. | Собака боится грозы. | It bo‘rondan qo‘rqadi.
x winter/snow winter/snowman snow/snowman autumn/leaf spring/grass rain/storm cloud/rain cloud/storm cloud/wind wind/storm autumn/wind cloud/snow
grammar It rains, it is raining
uz Har doim yoki odatda bo‘ladigan ish: **It rains in spring. I play football every day.**
uz Hozir bo‘layotgan ish: **Look! It is raining. I am playing football now.**
uz **every day, usually** — birinchisi, **now, look!** — ikkinchisi.
ru То, что бывает всегда или обычно: **It rains in spring. I play football every day.**
ru То, что происходит сейчас: **Look! It is raining. I am playing football now.**
ru **every day, usually** — первое, **now, look!** — второе.
en For what happens usually: **It rains in spring. I play football every day.**
en For what is happening now: **Look! It is raining. I am playing football now.**
en **every day, usually** go with the first, **now, look!** with the second.
group har kuni ; каждый день ; every day : I play football., She reads., It snows in winter., We walk to school.
group hozir ; сейчас ; now : I am playing football., She is reading., It is snowing., We are walking.
g Look! It ____. | is snowing | snows / snow | Qara! Qor yog‘yapti. | Смотри! Идёт снег.
g It usually ____ in autumn. | rains | is raining / rain | Kuzda odatda yomg‘ir yog‘adi. | Осенью обычно идёт дождь.
g We ____ a snowman now. | are making | make / makes | Biz hozir qorbobo yasayapmiz. | Мы сейчас лепим снеговика.
g I ____ to school every day. | walk | am walking / walks | Men har kuni maktabga piyoda boraman. | Я каждый день хожу в школу пешком.
G Listen! The wind ____. | is singing | sings / sing | Eshit! Shamol kuylayapti. | Послушай! Ветер поёт.
G It ____ in our town every winter. | snows | is snowing / snow | Shahrimizda har qishda qor yog‘adi. | В нашем городе каждую зиму идёт снег.
o It is raining in the garden. | Bog‘da yomg‘ir yog‘yapti. | В саду идёт дождь.
o It often snows in winter. | Qishda ko‘pincha qor yog‘adi. | Зимой часто идёт снег.
o Are you making a snowman? | Qorbobo yasayapsanmi? | Ты лепишь снеговика?
talk What’s your favourite season?
p What’s your favourite season? | Qaysi faslni yaxshi ko‘rasan? | Какое твоё любимое время года?
p I love spring. | Bahorni yaxshi ko‘raman. | Я люблю весну.
p Why? | Nega? | Почему?
p Because there are flowers everywhere. | Chunki hamma yoqda gullar bor. | Потому что везде цветы.
p Look! It’s raining. | Qara! Yomg‘ir yog‘yapti. | Смотри! Идёт дождь.
p Take your umbrella! | Soyaboningni ol! | Возьми зонт!
q What’s your favourite season? | Spring. I love flowers.
q What’s the weather like today? | It’s cold and windy.
q What are you making? | A big snowman!
q Does it snow in summer? | No, never!
story The snowman
s It is winter and it is snowing.
s Aziza and her brother are making a snowman in the garden.
s He has got a carrot nose and two black eyes.
s “He is cold!” says Aziza, and she gives him her scarf.
s In the morning it is sunny and warm.
s There is no snowman in the garden.
s There is only a carrot, a scarf and some water.
s “See you next winter!” says Aziza.
t It is winter. | 1
f The snowman has got a red nose of stone. | 3
f In the morning it is raining. | 5
c What does Aziza give the snowman? | her scarf | her hat / her gloves | 4
c Why is there no snowman in the morning? | It is warm. | He goes home. / It is night. | 5
== whale | Dunyo hayvonlari | Животные мира | Animals of the world
w Suvda va quruqlikda | В воде и на земле | In water and on land : bear
+ animals | n | whale | кит | kit | The whale is very big. | Кит очень большой. | Kit juda katta.
+ animals | n | dolphin | дельфин | delfin | The dolphin can jump. | Дельфин умеет прыгать. | Delfin sakray oladi.
+ animals | n | shark | акула | akula | The shark has many teeth. | У акулы много зубов. | Akulaning tishi ko‘p.
+ animals | n | penguin | пингвин | pingvin | A penguin can’t fly. | Пингвин не умеет летать. | Pingvin ucha olmaydi.
+ animals | n | kangaroo | кенгуру | kenguru | The kangaroo has a baby. | У кенгуру есть детёныш. | Kenguruning bolasi bor.
w Qanday hayvon? | Какое животное? | What is it like?
+ other | a | fast | быстрый | tez | The horse is fast. | Лошадь быстрая. | Ot tez.
+ other | a | slow | медленный | sekin | The tortoise is slow. | Черепаха медленная. | Toshbaqa sekin yuradi.
+ other | a | strong | сильный | kuchli | The bear is strong. | Медведь сильный. | Ayiq kuchli.
+ other | a | heavy | тяжёлый | og‘ir | This box is heavy. | Эта коробка тяжёлая. | Bu quti og‘ir.
+ other | a | tall | высокий | baland bo‘yli | The giraffe is tall. | Жираф высокий. | Jirafa baland bo‘yli.
- other | a | dangerous | опасный | xavfli | The shark is dangerous. | Акула опасная. | Akula xavfli.
- other | a | beautiful | красивый | chiroyli | This bird is beautiful. | Эта птица красивая. | Bu qush chiroyli.
x strong/heavy shark/whale whale/dolphin
grammar bigger than, more beautiful than
uz Ikki narsani solishtirsak, qisqa so‘zga **-er** qo‘shamiz va **than** deymiz: **A horse is faster than a dog.**
uz Uzun so‘z oldidan **more** qo‘yamiz: **A shark is more dangerous than a cat.**
uz Esda tuting: **big — bigger, heavy — heavier, good — better, bad — worse**.
ru Когда сравниваем, к короткому слову добавляем **-er** и говорим **than**: **A horse is faster than a dog.**
ru Перед длинным словом ставим **more**: **A shark is more dangerous than a cat.**
ru Запомните: **big — bigger, heavy — heavier, good — better, bad — worse**.
en To compare, add **-er** to a short word and say **than**: **A horse is faster than a dog.**
en Put **more** before a long word: **A shark is more dangerous than a cat.**
en Remember: **big — bigger, heavy — heavier, good — better, bad — worse**.
group … -er : fast, tall, strong, slow
group more … : dangerous, beautiful, interesting, expensive
g A whale is ____ than an elephant. | bigger | big / more big | Kit fildan kattaroq. | Кит больше слона.
g A horse is faster ____ a cow. | than | that / then | Ot sigirdan tezroq. | Лошадь быстрее коровы.
g A shark is more ____ than a dolphin. | dangerous | dangerouser / danger | Akula delfindan xavfliroq. | Акула опаснее дельфина.
g A stone is ____ than a leaf. | heavier | heavy / more heavier | Tosh bargdan og‘irroq. | Камень тяжелее листа.
G A giraffe is ____ than a zebra. | taller | tall / more taller | Jirafa zebradan balandroq. | Жираф выше зебры.
G My picture is good, but your picture is ____. | better | gooder / more good | Mening rasmim yaxshi, lekin senikisi yaxshiroq. | Мой рисунок хороший, а твой лучше.
o A dolphin is faster than a penguin. | Delfin pingvindan tezroq. | Дельфин быстрее пингвина.
o My brother is taller than me. | Akam mendan balandroq. | Мой брат выше меня.
o Are tigers stronger than wolves? | Yo‘lbarslar bo‘rilardan kuchliroqmi? | Тигры сильнее волков?
talk Which is bigger?
p Which is bigger, a whale or a shark? | Qaysi biri kattaroq: kitmi yoki akulami? | Кто больше: кит или акула?
p A whale. | Kit. | Кит.
p Is a penguin faster than a dolphin? | Pingvin delfindan tezroqmi? | Пингвин быстрее дельфина?
p No, it’s slower. | Yo‘q, u sekinroq. | Нет, он медленнее.
p Who is taller, you or your brother? | Kim balandroq: senmi yoki akangmi? | Кто выше: ты или твой брат?
p I am! | Men! | Я!
q Which is bigger, a whale or a shark? | A whale.
q Is a penguin faster than a dolphin? | No, it’s slower.
q Who is taller, you or your sister? | My sister is taller than me.
q Can a kangaroo swim? | Yes, it can, but it likes jumping more!
story Who is the best?
s The animals are talking by the river.
s “I am the best,” says the lion, “because I am stronger than you all.”
s “I am taller than you,” says the giraffe.
s “I am heavier than you,” says the hippo.
s A small mouse is sitting on a stone.
s “I am smaller than you,” she says, “and I can go where you can’t.”
s Then it starts to rain.
s The mouse runs into her little house, and the lion, the giraffe and the hippo stand in the rain.
t The animals are by the river. | 1
f The lion is taller than the giraffe. | 3
f The mouse is bigger than the hippo. | 6
c Who is heavier than the lion? | the hippo | the mouse / nobody | 4
c Who is dry at the end? | the mouse | the lion / the giraffe | 8
== plate | Oshxonada | На кухне | In the kitchen
w Idishlar | Посуда | On the table
+ food | n | plate | тарелка | likopcha | The plate is white. | Тарелка белая. | Likopcha oq.
+ food | n | bowl | миска | kosa | There is soup in the bowl. | В миске суп. | Kosada sho‘rva bor.
+ food | n | glass | стакан | stakan | I drink a glass of water. | Я пью стакан воды. | Men bir stakan suv ichaman.
+ food | n | fork | вилка | sanchqi | I eat salad with a fork. | Я ем салат вилкой. | Men salatni sanchqi bilan yeyman.
+ food | n | spoon | ложка | qoshiq | The spoon is in the cup. | Ложка в чашке. | Qoshiq finjonda.
+ food | n | bottle | бутылка | shisha idish | The bottle is empty. | Бутылка пустая. | Shisha idish bo‘sh.
w Mahsulotlar | Продукты | Food for cooking
+ food | n | sugar | сахар | shakar | There is no sugar in my tea. | В моём чае нет сахара. | Choyimda shakar yo‘q.
+ food | n | salt | соль | tuz | The soup needs salt. | В суп нужна соль. | Sho‘rvaga tuz kerak.
+ food | n | butter | сливочное масло | sariyog‘ | I like bread and butter. | Я люблю хлеб с маслом. | Men sariyog‘li nonni yaxshi ko‘raman.
+ food | n | honey | мёд | asal | Bears like honey. | Медведи любят мёд. | Ayiqlar asalni yaxshi ko‘radi.
+ food | n | pasta | макароны | makaron | We have pasta for dinner. | На ужин у нас макароны. | Kechki ovqatga makaron yeymiz.
+ food | n | grapes | виноград | uzum | These grapes are sweet. | Этот виноград сладкий. | Bu uzum shirin.
x sugar/salt plate/bowl bowl/spoon plate/fork
grammar some and any
uz Bor desak — **some**: **There are some grapes. There is some milk.**
uz Savolda va yo‘q desak — **any**: **Is there any sugar? There isn’t any salt.**
uz Sanab bo‘ladigan narsa: **How many eggs?** Sanab bo‘lmaydigani: **How much milk?**
ru Когда есть — **some**: **There are some grapes. There is some milk.**
ru В вопросе и когда нет — **any**: **Is there any sugar? There isn’t any salt.**
ru Можно сосчитать: **How many eggs?** Нельзя сосчитать: **How much milk?**
en When there is something, say **some**: **There are some grapes. There is some milk.**
en In questions and with **not**, say **any**: **Is there any sugar? There isn’t any salt.**
en If you can count it: **How many eggs?** If you can’t: **How much milk?**
group How many … ? : eggs, apples, plates, spoons
group How much … ? : milk, sugar, water, butter
g There is ____ milk in the fridge. | some | any / many | Muzlatkichda sut bor. | В холодильнике есть молоко.
g There isn’t ____ bread. | any | some / many | Non yo‘q. | Хлеба нет.
g How ____ sugar do you want? | much | many / any | Qancha shakar xohlaysan? | Сколько тебе сахара?
g How ____ eggs are there? | many | much / some | Nechta tuxum bor? | Сколько там яиц?
G Are there ____ grapes? | any | much / a | Uzum bormi? | Есть виноград?
G How ____ water do you drink? | much | many / some | Qancha suv ichasan? | Сколько воды ты пьёшь?
o There is some honey on the table. | Stolda asal bor. | На столе есть мёд.
o Is there any milk in the fridge? | Muzlatkichda sut bormi? | В холодильнике есть молоко?
o How many eggs do we need? | Bizga nechta tuxum kerak? | Сколько яиц нам нужно?
talk Let’s make a cake!
p Let’s make a cake! | Kel, tort pishiramiz! | Давай испечём торт!
p Have we got any eggs? | Tuxum bormi? | У нас есть яйца?
p Yes, we’ve got some eggs. | Ha, tuxum bor. | Да, яйца есть.
p How much sugar do we need? | Qancha shakar kerak? | Сколько нужно сахара?
p Two cups. | Ikki finjon. | Две чашки.
p Oh no! There isn’t any butter! | Voy! Sariyog‘ yo‘q! | О нет! Масла нет!
q How much sugar do we need? | Two cups.
q How many eggs are there? | There are six.
q Have we got any butter? | No, we haven’t. Let’s go to the shop.
q What’s for dinner? | Pasta and salad.
story Grandma’s cake
s Malika is making a cake for her grandmother.
s She puts some butter, four eggs and a cup of milk in a big bowl.
s “How much sugar?” she asks her brother.
s “Two cups,” he says.
s Malika takes the white box and puts in two cups.
s The cake is beautiful.
s Grandma eats a small piece and drinks three glasses of water.
s “Thank you, my dear,” she smiles. “But next time, taste the sugar first. This is salt!”
t Malika is making a cake for her grandmother. | 1
f She uses six eggs. | 2
f Her brother says “three cups”. | 4
c What is in the white box? | salt | sugar / butter | 8
c How much water does Grandma drink? | three glasses | one glass / two cups | 7
== medicine | Sog‘liq | Здоровье | Being well
w Nima bo‘ldi? | Что случилось? | What’s the matter?
+ body | n | headache | головная боль | bosh og‘rig‘i | I have a headache. | У меня болит голова. | Boshim og‘riyapti.
+ body | n | toothache | зубная боль | tish og‘rig‘i | He has a toothache. | У него болит зуб. | Uning tishi og‘riyapti.
+ body | n | stomach ache | боль в животе | qorin og‘rig‘i | She has a stomach ache. | У неё болит живот. | Uning qorni og‘riyapti.
+ body | n | cough | кашель | yo‘tal | My cough is bad today. | Сегодня у меня сильный кашель. | Bugun qattiq yo‘talyapman.
+ body | n | temperature | температура | harorat | She has a high temperature. | У неё высокая температура. | Uning harorati baland.
+ body | n | medicine | лекарство | dori | This medicine is for you. | Это лекарство для тебя. | Bu dori senga.
w Tanam va sog‘ligim | Тело и здоровье | Body and health
+ body | n | back | спина | orqa | My back hurts. | У меня болит спина. | Orqam og‘riyapti.
+ body | n | knee | колено | tizza | My knee is red. | У меня красное колено. | Tizzam qizarib ketgan.
+ body | n | shoulder | плечо | yelka | The bird is on my shoulder. | Птица у меня на плече. | Qush yelkamda.
+ body | n | neck | шея | bo‘yin | A giraffe has a long neck. | У жирафа длинная шея. | Jirafaning bo‘yni uzun.
+ actions | v | rest | отдыхать | dam olmoq | You must rest today. | Сегодня ты должен отдыхать. | Bugun dam olishing kerak.
+ actions | v | exercise | делать зарядку | mashq qilmoq | We exercise in the morning. | Утром мы делаем зарядку. | Ertalab mashq qilamiz.
x shoulder/neck back/shoulder back/neck headache/temperature cough/temperature cough/headache
grammar must and mustn’t
uz Shart bo‘lsa — **must**: **You must wash your hands.**
uz Mumkin bo‘lmasa — **mustn’t**: **You mustn’t eat too much chocolate.**
uz Ulardan keyin fe’l o‘zgarmaydi: **She must rest.**
ru Если обязательно — **must**: **You must wash your hands.**
ru Если нельзя — **mustn’t**: **You mustn’t eat too much chocolate.**
ru Глагол после них не меняется: **She must rest.**
en When something is necessary, say **must**: **You must wash your hands.**
en When it is not allowed, say **mustn’t**: **You mustn’t eat too much chocolate.**
en The verb after them does not change: **She must rest.**
group You must … : drink water, wash your hands, sleep well, eat fruit
group You mustn’t … : run on the road, eat only sweets, play with fire, shout in the library
g You ____ wash your hands before dinner. | must | mustn’t / are | Kechki ovqatdan oldin qo‘lingni yuvishing kerak. | Перед ужином нужно мыть руки.
g You ____ play on the road. It’s dangerous! | mustn’t | must / don’t must | Yo‘lda o‘ynash mumkin emas. Bu xavfli! | Нельзя играть на дороге. Это опасно!
g She must ____ in bed today. | stay | stays / staying | Bugun u yotishi kerak. | Сегодня она должна лежать в постели.
g I ____ a headache. | have | am / must | Boshim og‘riyapti. | У меня болит голова.
G He ____ take this medicine. | must | musts / is | U bu dorini ichishi kerak. | Он должен принять это лекарство.
G You mustn’t ____ in the library. | shout | shouting / to shout | Kutubxonada baqirish mumkin emas. | В библиотеке нельзя кричать.
o You must drink a lot of water. | Ko‘p suv ichishing kerak. | Тебе нужно пить много воды.
o You mustn’t eat before bed. | Uxlashdan oldin ovqat yeyish mumkin emas. | Нельзя есть перед сном.
o He has a very bad cough. | U qattiq yo‘talyapti. | У него очень сильный кашель.
talk At the doctor’s
p What’s the matter? | Nima bo‘ldi? | Что случилось?
p I’ve got a stomach ache. | Qornim og‘riyapti. | У меня болит живот.
p How many sweets do you eat? | Nechta konfet yeysan? | Сколько конфет ты ешь?
p Ten… every day. | O‘nta… har kuni. | Десять… каждый день.
p You must eat fruit, not sweets. | Konfet emas, meva yeyishing kerak. | Нужно есть фрукты, а не конфеты.
p OK, doctor. Thank you. | Xo‘p, doktor. Rahmat. | Хорошо, доктор. Спасибо.
q What’s the matter? | I’ve got a headache.
q How many sweets do you eat? | Ten every day.
q Does your knee hurt? | Yes, it does. It’s red.
q When must I take this medicine? | In the morning and in the evening.
story The best medicine
s Jahongir is in bed.
s “I have a headache and a stomach ache,” he says. “I can’t go to school.”
s There is a maths test today.
s The doctor looks at him and says, “You must stay in bed all day.”
s “You mustn’t watch TV and you mustn’t play games.”
s “And you must drink this medicine. It is very, very bad!”
s Jahongir gets up.
s “I feel better!” he says. “Where is my school bag?”
f Jahongir has a toothache. | 2
t There is a maths test today. | 3
f The doctor says he must watch TV. | 5
c How is the medicine? | It is bad. | It is sweet. / It is blue. | 6
c Where does Jahongir want to go at the end? | to school | to bed / to the park | 8
== party | Kecha | Вчера | Yesterday
w Bayramda | На празднике | At the party
+ other | n | party | вечеринка | bazm | The party was great. | Вечеринка была отличная. | Bazm zo‘r bo‘ldi.
+ other | n | present | подарок | sovg‘a | This present is for you. | Этот подарок для тебя. | Bu sovg‘a senga.
+ other | n | candle | свеча | sham | There is one candle on the cake. | На торте одна свеча. | Tortda bitta sham bor.
+ people | n | guest | гость | mehmon | Our guest is from Samarkand. | Наш гость из Самарканда. | Mehmonimiz Samarqanddan.
+ other | n | music | музыка | musiqa | The music was loud. | Музыка была громкой. | Musiqa baland edi.
+ other | n | clown | клоун | masxaraboz | The clown was very funny. | Клоун был очень смешной. | Masxaraboz juda qiziqchi edi.
w Qanday edi? | Как это было? | What was it like?
+ other | a | funny | смешной | kulgili | The film was funny. | Фильм был смешной. | Film kulgili edi.
- other | a | boring | скучный | zerikarli | The game was boring. | Игра была скучной. | O‘yin zerikarli edi.
+ other | a | loud | громкий | baland ovozli | The drum is loud. | Барабан громкий. | Baraban baland ovozli.
+ other | a | quiet | тихий | jimjit | The library is quiet. | В библиотеке тихо. | Kutubxona jimjit.
- time | adv | yesterday | вчера | kecha | It was cold yesterday. | Вчера было холодно. | Kecha sovuq edi.
- time | a | last | прошлый | o‘tgan | We were at home last night. | Прошлым вечером мы были дома. | O‘tgan kecha biz uyda edik.
x clown/funny party/candle party/guest party/present loud/music party/music
grammar was and were
uz Kecha haqida **am, is** o‘rniga **was**, **are** o‘rniga **were** deymiz: **I was at home. They were happy.**
uz Yo‘q: **wasn’t, weren’t**. Savol: **Were you at school yesterday?**
uz Vaqtini aytamiz: **yesterday, last night, last week**.
ru О прошлом вместо **am, is** говорим **was**, а вместо **are** — **were**: **I was at home. They were happy.**
ru «Не»: **wasn’t, weren’t**. Вопрос: **Were you at school yesterday?**
ru Когда это было: **yesterday, last night, last week**.
en For the past, **am, is** become **was** and **are** becomes **were**: **I was at home. They were happy.**
en With not: **wasn’t, weren’t**. To ask: **Were you at school yesterday?**
en Say when: **yesterday, last night, last week**.
group … was : I, she, the party, my brother
group … were : we, they, you, the guests
g I ____ at school yesterday. | was | were / am | Kecha maktabda edim. | Вчера я был в школе.
g They ____ very happy last night. | were | was / are | Kecha kechqurun ular juda xursand edi. | Вчера вечером они были очень счастливы.
g ____ you at the party? | Were | Was / Did | Bazmda bo‘ldingmi? | Ты был на вечеринке?
g The film ____ funny. It was boring. | wasn’t | weren’t / isn’t being | Film kulgili emas edi. U zerikarli edi. | Фильм не был смешным. Он был скучным.
G We ____ in the park last Sunday. | were | was / are | O‘tgan yakshanba biz bog‘da edik. | В прошлое воскресенье мы были в парке.
G There ____ a big cake on the table. | was | were / are | Stolda katta tort bor edi. | На столе был большой торт.
o Where were you last night? | Kecha kechqurun qayerda eding? | Где ты был вчера вечером?
o The music was very loud. | Musiqa juda baland edi. | Музыка была очень громкой.
o We were not at home yesterday. | Kecha biz uyda emas edik. | Вчера нас не было дома.
talk How was the party?
p Where were you yesterday? | Kecha qayerda eding? | Где ты был вчера?
p I was at Laylo’s birthday party. | Layloning tug‘ilgan kunida edim. | Я был на дне рождения Лайло.
p How was it? | Qanday bo‘ldi? | Как всё прошло?
p It was great! There was a clown. | Zo‘r bo‘ldi! Masxaraboz bor edi. | Отлично! Там был клоун.
p Was the cake good? | Tort mazalimidi? | Торт был вкусный?
p There wasn’t any cake left for me! | Menga tort qolmagan edi! | Мне торта не осталось!
q Where were you yesterday? | I was at a birthday party.
q How was the film? | It was boring.
q Who was at the party? | Laylo’s friends and a clown.
q Were there many guests? | Yes, there were twenty.
story The quiet party
s Yesterday was Diyor’s birthday.
s In the morning his mum and dad were very quiet.
s “Is it only a normal day for them?” He was sad.
s At school his friends were quiet too.
s In the evening the house was dark.
s Diyor was at the door.
s “Happy birthday!”
s All his friends were there, and there were ten candles on a big cake!
t Yesterday was Diyor’s birthday. | 1
f His friends were loud at school. | 4
f The house was light in the evening. | 5
c How was Diyor in the morning? | sad | angry / ill | 3
c How old is Diyor now? | ten | eight / twelve | 8
== visit | O‘tgan hafta | На прошлой неделе | Last week
w Nima qildik? | Что мы делали? | What we did
+ actions | v | visit | навещать | borib ko‘rmoq | We visit Grandma on Sunday. | В воскресенье мы навещаем бабушку. | Yakshanba kuni buvimni ko‘rgani boramiz.
+ actions | v | laugh | смеяться | kulmoq | We always laugh at his jokes. | Мы всегда смеёмся над его шутками. | Uning hazillariga har doim kulamiz.
+ actions | v | shout | кричать | baqirmoq | Please don’t shout. | Не кричи, пожалуйста. | Iltimos, baqirma.
+ actions | v | carry | нести | ko‘tarib yurmoq | I can carry this bag. | Я могу нести эту сумку. | Men bu sumkani ko‘tara olaman.
+ actions | v | push | толкать | itarmoq | Push the door, please. It opens. | Толкни дверь, пожалуйста. Она откроется. | Iltimos, eshikni itar. U ochiladi.
+ actions | v | pull | тянуть | tortmoq | The horses pull the cart. | Лошади тянут телегу. | Otlar aravani tortadi.
w Yana nima qildik? | Что ещё мы делали? | More things we did
+ actions | v | plant | сажать | ekmoq | We plant trees in spring. | Весной мы сажаем деревья. | Bahorda daraxt ekamiz.
+ actions | v | pick | собирать, срывать | termoq | They pick apples in autumn. | Осенью они собирают яблоки. | Kuzda ular olma teradi.
+ actions | v | mix | смешивать | aralashtirmoq | Now mix the milk and the eggs. | Теперь смешай молоко и яйца. | Endi sut bilan tuxumni aralashtir.
+ actions | v | answer | отвечать | javob bermoq | Please answer the question. | Ответь на вопрос, пожалуйста. | Iltimos, savolga javob ber.
+ actions | v | hop | прыгать на одной ноге | bir oyoqda sakramoq | Can you hop to the door? | Можешь допрыгать на одной ноге до двери? | Eshikkacha bir oyoqda sakray olasanmi?
- actions | v | finish | заканчивать | tugatmoq | I finish my homework at five. | Я заканчиваю уроки в пять. | Uy vazifamni soat beshda tugataman.
x push/pull push/carry pull/carry
grammar I played, I helped
uz O‘tgan ishni aytish uchun fe’lga **-ed** qo‘shamiz: **play — played, help — helped, visit — visited**.
uz Yozuvga qarang: **dance — danced, carry — carried, stop — stopped**.
uz Hamma bilan bir xil: **I played, she played, they played**.
ru Чтобы рассказать о прошлом, добавляем к глаголу **-ed**: **play — played, help — helped, visit — visited**.
ru Обратите внимание на письмо: **dance — danced, carry — carried, stop — stopped**.
ru Форма одна для всех: **I played, she played, they played**.
en For the past, add **-ed** to the verb: **play — played, help — helped, visit — visited**.
en Look at the spelling: **dance — danced, carry — carried, stop — stopped**.
en It is the same for everybody: **I played, she played, they played**.
g We ____ Grandma last Sunday. | visited | visit / visits | O‘tgan yakshanba buvimni ko‘rgani bordik. | В прошлое воскресенье мы навестили бабушку.
g She ____ her heavy bag home yesterday. | carried | carryed / carries | Kecha u og‘ir sumkasini uyga ko‘tarib bordi. | Вчера она несла домой тяжёлую сумку.
g They ____ football last night. | played | plays / playing | Kecha kechqurun ular futbol o‘ynadi. | Вчера вечером они играли в футбол.
g The car ____ in front of the school. | stopped | stoped / stop | Mashina maktab oldida to‘xtadi. | Машина остановилась перед школой.
G I ____ my mother yesterday. | helped | help / helping | Kecha onamga yordam berdim. | Вчера я помогал маме.
G We ____ all evening at the party. | danced | dance / danceed | Bazmda kechqurun bo‘yi raqsga tushdik. | Мы танцевали на вечеринке весь вечер.
o I helped my father yesterday. | Kecha dadamga yordam berdim. | Вчера я помогал папе.
o We planted a tree last spring. | O‘tgan bahorda daraxt ekdik. | Прошлой весной мы посадили дерево.
o She laughed at my joke. | U hazilimga kuldi. | Она засмеялась над моей шуткой.
talk What did you do?
p What did you do on Saturday? | Shanba kuni nima qilding? | Что ты делал в субботу?
p I visited my grandparents. | Buvim va bobomni ko‘rgani bordim. | Я навестил бабушку и дедушку.
p Did you help them? | Ularga yordam berdingmi? | Ты им помогал?
p Yes, we picked apples. | Ha, olma terdik. | Да, мы собирали яблоки.
p Did it rain? | Yomg‘ir yog‘dimi? | Шёл дождь?
p No, it didn’t. | Yo‘q. | Нет.
q What did you do on Saturday? | I visited my grandparents.
q Did it rain yesterday? | No, it didn’t.
q Who planted this tree? | My grandfather planted it.
q When did you finish your homework? | At five o’clock.
story The big carrot
s Last spring Grandfather planted a carrot.
s He watered it every day, and the carrot was bigger and bigger.
s In autumn he pulled the carrot, but it stayed in the ground.
s Grandmother helped him, and they pulled together.
s The carrot stayed in the ground.
s Then the cat and the dog helped too.
s At last a little mouse pulled the cat’s tail.
s The cat jumped, everybody pulled, and out came the carrot!
f Grandfather planted a tree. | 1
t He watered the carrot every day. | 2
f Grandmother didn’t help. | 4
c When did he pull the carrot? | in autumn | in spring / in winter | 3
c Who helped last? | the mouse | the dog / the cat | 7
== mountain | Sayohat | Путешествие | A trip
w Tabiatda | На природе | In nature
+ nature | n | mountain | гора | tog‘ | The mountain is very high. | Гора очень высокая. | Tog‘ juda baland.
+ nature | n | river | река | daryo | We swim in the river. | Мы плаваем в реке. | Biz daryoda suzamiz.
+ nature | n | lake | озеро | ko‘l | There are ducks on the lake. | На озере утки. | Ko‘lda o‘rdaklar bor.
+ nature | n | forest | лес | o‘rmon | Bears live in the forest. | Медведи живут в лесу. | Ayiqlar o‘rmonda yashaydi.
+ nature | n | island | остров | orol | The island is in the sea. | Остров в море. | Orol dengizda.
+ other | n | village | деревня | qishloq | My grandparents live in a village. | Мои бабушка и дедушка живут в деревне. | Buvim va bobom qishloqda yashaydi.
w Yo‘lga nima olamiz? | Что взять с собой? | Things for the trip
+ other | n | tent | палатка | chodir | We sleep in a tent. | Мы спим в палатке. | Biz chodirda uxlaymiz.
+ other | n | torch | фонарик | fonar | Turn on the torch. It’s dark. | Включи фонарик. Темно. | Fonarni yoq. Qorong‘i.
+ other | n | blanket | одеяло | adyol | The blanket is warm. | Одеяло тёплое. | Adyol issiq.
+ other | n | camera | фотоаппарат | fotoapparat | I have a new camera. | У меня новый фотоаппарат. | Menda yangi fotoapparat bor.
+ other | n | ticket | билет | chipta | Here is your ticket. | Вот твой билет. | Mana sening chiptang.
+ nature | n | fire | костёр, огонь | gulxan, olov | We sit around the fire. | Мы сидим вокруг костра. | Biz gulxan atrofida o‘tiramiz.
x river/lake lake/mountain river/forest lake/island lake/forest
grammar went, saw, had
uz Ba’zi fe’llar **-ed** olmaydi, ular o‘zgaradi: **go — went, see — saw, have — had, eat — ate, take — took, come — came**.
uz Yo‘q desak, **didn’t** va fe’lning o‘zi: **We didn’t go. I didn’t see it.**
uz Savolda **Did**: **Did you see the lake?**
ru Некоторые глаголы не принимают **-ed**, а меняются: **go — went, see — saw, have — had, eat — ate, take — took, come — came**.
ru «Не» — это **didn’t** и глагол в начальной форме: **We didn’t go. I didn’t see it.**
ru В вопросе — **Did**: **Did you see the lake?**
en Some verbs do not take **-ed**, they change: **go — went, see — saw, have — had, eat — ate, take — took, come — came**.
en With not, use **didn’t** and the first form: **We didn’t go. I didn’t see it.**
en To ask, use **Did**: **Did you see the lake?**
g We ____ to the mountains last summer. | went | goed / go | O‘tgan yozda toqqa bordik. | Прошлым летом мы ездили в горы.
g I ____ a bear in the forest! | saw | seed / sees | Men o‘rmonda ayiqni ko‘rdim! | Я видел в лесу медведя!
g We didn’t ____ in a hotel. | sleep | slept / sleeping | Biz mehmonxonada uxlamadik. | Мы не спали в гостинице.
g ____ you take the camera? | Did | Do be / Were | Fotoapparatni oldingmi? | Ты взял фотоаппарат?
G They ____ fish for dinner. | ate | eated / eats | Ular kechki ovqatga baliq yedi. | На ужин они ели рыбу.
G Did you ____ the lake? | see | saw / seeing | Ko‘lni ko‘rdingmi? | Ты видел озеро?
o We went to the lake yesterday. | Kecha ko‘lga bordik. | Вчера мы ездили на озеро.
o I saw a fox in the forest. | Men o‘rmonda tulkini ko‘rdim. | Я видел в лесу лису.
o Did you sleep in a tent? | Chodirda uxladingmi? | Ты спал в палатке?
talk How was your holiday?
p Where did you go last summer? | O‘tgan yoz qayerga bording? | Куда ты ездил прошлым летом?
p We went to the mountains. | Toqqa bordik. | Мы ездили в горы.
p What did you see? | Nimalarni ko‘rdingiz? | Что вы видели?
p We saw a beautiful lake. | Chiroyli ko‘lni ko‘rdik. | Мы видели красивое озеро.
p Did you like it? | Yoqdimi? | Тебе понравилось?
p Yes, I had a great time! | Ha, juda maza qildim! | Да, я отлично провёл время!
q Where did you go last summer? | We went to the mountains.
q What did you eat? | Fish and hot bread.
q Did you sleep in a hotel? | No, we slept in a tent.
q How was your holiday? | It was great!
story A noise in the night
s Last July we went to a forest near a lake.
s We put up our tent, made a fire and ate hot potatoes.
s At night I heard a noise.
s “It’s a bear!” my brother said.
s Dad took the torch and opened the tent.
s We didn’t see a bear.
s We saw a small hedgehog, and it had our last potato!
t They ate potatoes. | 2
f The noise was in the morning. | 3
f There was a bear near the tent. | 6
c What did Dad take? | the torch | the camera / the blanket | 5
c What did the hedgehog have? | a potato | an apple / a fish | 7
== cousin | Katta oila | Большая семья | The whole family
w Qarindoshlar | Родственники | Relatives
+ family | n | aunt | тётя | xola, amma | My aunt lives in Bukhara. | Моя тётя живёт в Бухаре. | Xolam Buxoroda yashaydi.
+ family | n | uncle | дядя | amaki, tog‘a | My uncle is a pilot. | Мой дядя — лётчик. | Amakim — uchuvchi.
+ family | n | cousin | двоюродный брат, сестра | amakivachcha, xolavachcha | My cousin is my best friend. | Мой двоюродный брат — мой лучший друг. | Amakivachcham — eng yaqin do‘stim.
+ family | n | parents | родители | ota-ona | My parents work a lot. | Мои родители много работают. | Ota-onam ko‘p ishlaydi.
+ family | n | son | сын | o‘g‘il | Their son is five. | Их сыну пять лет. | Ularning o‘g‘li besh yoshda.
+ family | n | daughter | дочь | qiz (farzand) | Her daughter is a nurse. | Её дочь — медсестра. | Uning qizi — hamshira.
w Tashqi ko‘rinish | Внешность | What they look like
+ people | a | young | молодой | yosh | My aunt is young. | Моя тётя молодая. | Xolam yosh.
+ people | a | curly | кудрявый | jingalak | She has curly hair. | У неё кудрявые волосы. | Uning sochi jingalak.
+ people | n | beard | борода | soqol | Grandfather has a white beard. | У дедушки белая борода. | Bobomning soqoli oq.
+ people | n | moustache | усы | mo‘ylov | My uncle has a moustache. | У моего дяди усы. | Amakimning mo‘ylovi bor.
+ clothes | n | glasses | очки | ko‘zoynak | My father wears glasses. | Мой папа носит очки. | Dadam ko‘zoynak taqadi.
- people | a | clever | умный | aqlli | My sister is clever. | Моя сестра умная. | Opam aqlli.
x aunt/uncle aunt/daughter uncle/son uncle/beard uncle/moustache uncle/young aunt/young cousin/son cousin/daughter cousin/young son/daughter son/young daughter/young beard/moustache parents/aunt parents/uncle cousin/curly aunt/curly daughter/curly curly/young parents/young parents/son parents/daughter
grammar the tallest, the most beautiful
uz Uch va undan ko‘p narsadan birini ajratsak: **the** va **-est**: **Ali is the tallest boy in the class.**
uz Uzun so‘z bilan — **the most**: **the most beautiful, the most interesting**.
uz Esda tuting: **good — the best, bad — the worst**.
ru Когда выделяем одного из всех, говорим **the** и **-est**: **Ali is the tallest boy in the class.**
ru С длинным словом — **the most**: **the most beautiful, the most interesting**.
ru Запомните: **good — the best, bad — the worst**.
en For the one that is first of all, say **the** and **-est**: **Ali is the tallest boy in the class.**
en With a long word say **the most**: **the most beautiful, the most interesting**.
en Remember: **good — the best, bad — the worst**.
g My brother is ____ in our family. | the tallest | taller / the most tall | Akam oilamizda eng baland bo‘yli. | Мой брат самый высокий в семье.
g This is the ____ beautiful house in the village. | most | more / best | Bu qishloqdagi eng chiroyli uy. | Это самый красивый дом в деревне.
g You are my ____ friend! | best | good than / most good | Sen mening eng yaxshi do‘stimsan! | Ты мой лучший друг!
g Grandfather is the ____ person in our family. | oldest | older / most old | Bobom oilamizda eng keksa odam. | Дедушка самый старший в нашей семье.
G This baby is the ____ in the family. | youngest | younger / most young | Bu chaqaloq oilada eng kichigi. | Этот малыш самый младший в семье.
G It was the ____ day of my life! | worst | baddest / worse | Bu hayotimdagi eng yomon kun edi! | Это был худший день в моей жизни!
o Who is the tallest in your family? | Oilangizda kim eng baland bo‘yli? | Кто самый высокий в твоей семье?
o My aunt has long curly hair. | Xolamning sochi uzun va jingalak. | У моей тёти длинные кудрявые волосы.
o It is the most interesting book. | Bu eng qiziqarli kitob. | Это самая интересная книга.
talk This is my family
p Who is this man with a beard? | Bu soqolli kishi kim? | Кто этот мужчина с бородой?
p That’s my uncle Rustam. | Bu amakim Rustam. | Это мой дядя Рустам.
p Is he older than your father? | U dadangdan kattami? | Он старше твоего папы?
p Yes, he’s the oldest brother. | Ha, u eng katta aka. | Да, он самый старший брат.
p And who is the girl with curly hair? | Jingalak sochli qiz-chi? | А кто девочка с кудрявыми волосами?
p My cousin. She’s the funniest! | Amakivachcham. U eng quvnog‘i! | Моя двоюродная сестра. Она самая весёлая!
q Who is this man with a beard? | That’s my uncle.
q Who is the youngest in your family? | My baby sister. She’s one.
q How many cousins have you got? | I’ve got eleven.
q Does your father wear glasses? | Yes, but only for reading.
story The family photo
s There are nineteen people in our family photo.
s My great-grandmother is sitting in the middle, because she is the oldest: she is ninety-one.
s My uncle Botir is behind her.
s He is the tallest, and you can’t see his head in the photo!
s My cousin Sevara has got the longest hair.
s The smallest person is my sister Zilola.
s She is two weeks old, and she is the loudest in the family.
f There are ninety people in the photo. | 1
t Botir is the tallest. | 4
f Sevara has got short hair. | 5
c Who is sitting in the middle? | great-grandmother | Uncle Botir / Zilola | 2
c How old is Zilola? | two weeks | two years / nineteen | 7
== picnic | Ertaga | Завтра | Tomorrow
w Rejalar | Планы | Plans
+ other | n | picnic | пикник | piknik | The picnic is in the park. | Пикник в парке. | Piknik bog‘da bo‘ladi.
+ other | n | concert | концерт | konsert | I sing at the school concert. | Я пою на школьном концерте. | Men maktab konsertida qo‘shiq aytaman.
+ other | n | competition | соревнование | musobaqa | There is a swimming competition. | Будет соревнование по плаванию. | Suzish musobaqasi bor.
+ other | n | medal | медаль | medal | She has a gold medal. | У неё золотая медаль. | Uning oltin medali bor.
+ other | n | film | фильм | film | We watch a film on Friday. | В пятницу мы смотрим фильм. | Juma kuni film ko‘ramiz.
- time | n | tomorrow | завтра | ertaga | See you tomorrow at ten. | Увидимся завтра в десять. | Ertaga soat o‘nda ko‘rishamiz.
w Nima qilamiz? | Что будем делать? | What we will do
+ actions | v | buy | покупать | sotib olmoq | I want to buy a book. | Я хочу купить книгу. | Men kitob sotib olmoqchiman.
+ actions | v | build | строить | qurmoq | They build new houses. | Они строят новые дома. | Ular yangi uylar quradi.
+ actions | v | invite | приглашать | taklif qilmoq | I want to invite you to my party. | Я хочу пригласить тебя на вечеринку. | Seni bazmimga taklif qilmoqchiman.
+ actions | v | win | побеждать | g‘alaba qozonmoq | I want to win the game. | Я хочу выиграть игру. | Men o‘yinda g‘alaba qozonmoqchiman.
+ actions | v | travel | путешествовать | sayohat qilmoq | We travel by train. | Мы путешествуем на поезде. | Biz poyezdda sayohat qilamiz.
+ actions | v | send | отправлять | yubormoq | I send my friend a letter. | Я отправляю другу письмо. | Men do‘stimga xat yuboraman.
x medal/win competition/win competition/medal
grammar I’m going to …
uz Rejamizni **am / is / are going to** bilan aytamiz: **I’m going to visit my cousin. She is going to sing.**
uz Yo‘q: **I’m not going to play.** Savol: **Are you going to come?**
uz Undan keyin fe’l o‘zgarmaydi.
ru О планах говорим **am / is / are going to**: **I’m going to visit my cousin. She is going to sing.**
ru «Не»: **I’m not going to play.** Вопрос: **Are you going to come?**
ru Глагол после них не меняется.
en For plans, say **am / is / are going to**: **I’m going to visit my cousin. She is going to sing.**
en With not: **I’m not going to play.** To ask: **Are you going to come?**
en The verb after it does not change.
g I’m going to ____ my cousin. | visit | visiting / visited | Men amakivachchamni ko‘rgani bormoqchiman. | Я собираюсь навестить двоюродного брата.
g She ____ going to sing at the concert. | is | are / does | U konsertda qo‘shiq aytmoqchi. | Она собирается петь на концерте.
g ____ they going to come tomorrow? | Are | Do / Is | Ular ertaga kelmoqchimi? | Они собираются прийти завтра?
g We are ____ to buy a tent. | going | go / goes | Biz chodir sotib olmoqchimiz. | Мы собираемся купить палатку.
G He isn’t going ____ play today. | to | for / in | U bugun o‘ynamoqchi emas. | Он не собирается играть сегодня.
G What are you going to ____ tomorrow? | do | doing / did | Ertaga nima qilmoqchisan? | Что ты собираешься делать завтра?
o We are going to have a picnic. | Biz piknik qilmoqchimiz. | Мы собираемся устроить пикник.
o What are you going to buy? | Nima sotib olmoqchisan? | Что ты собираешься купить?
o She is going to win a medal. | U medal yutmoqchi. | Она собирается выиграть медаль.
talk Weekend plans
p What are you going to do tomorrow? | Ertaga nima qilmoqchisan? | Что ты собираешься делать завтра?
p I’m going to have a picnic. | Piknikka chiqmoqchiman. | Я собираюсь на пикник.
p Who is going to come? | Kimlar keladi? | Кто придёт?
p All my friends. Do you want to come? | Hamma do‘stlarim. Sen ham kelasanmi? | Все мои друзья. Хочешь пойти?
p Yes, please! What can I bring? | Ha! Nima olib kelay? | Да! Что мне принести?
p Bring some fruit. | Meva olib kel. | Принеси фруктов.
q What are you going to do tomorrow? | I’m going to have a picnic.
q What can I bring? | Bring some fruit.
q Are you going to watch the film? | No, I’m going to read.
q Where are they going to travel? | To Khiva, by train.
story The competition
s Tomorrow there is going to be a kite competition in the park.
s Umid is going to fly his red kite.
s He is going to get up early and buy a new string.
s “I am going to win!” he says.
s His little sister Oydin has got a small paper kite.
s The next day there isn’t any wind.
s Umid’s big kite stays on the grass, but Oydin’s little kite flies, because it is very light.
s Now Oydin is going to build a kite for Umid!
t The competition is in the park. | 1
f Umid’s kite is blue. | 2
f The next day it is very windy. | 6
c Whose kite flies? | Oydin’s kite | Umid’s kite / nobody’s kite | 7
c Why does the small kite fly? | It is light. | It is red. / It is new. | 7
`)
}
