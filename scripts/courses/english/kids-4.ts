/** English for kids 4 (A2): telling a story, talking about the future, experience and reasons. */
import { l } from '../kit'
import { units, type Course } from './plan'

const GAMES = ['choose', 'pairs', 'listen', 'gap', 'write']
export const KIDS_4: Course = {
  file: 'english-kids-4',
  seed: 4404,
  perPart: 4,
  games: [GAMES, GAMES, GAMES],
  title: l('Ingliz tili 4: bolalar uchun (A2)', 'Английский для детей 4 (A2)', 'English for kids 4 (A2)'),
  description: l(
    '«Ingliz tili 3» kursining davomi. Bola voqeani hikoya qiladi, kelajak va tajribasi haqida gapiradi, sababini tushuntiradi. Har bir bo‘limda ikkita so‘z darsi, grammatika, suhbat, o‘qish, takrorlash va test bor.',
    'Продолжение курса «Английский для детей 3». Ребёнок рассказывает истории, говорит о будущем и о своём опыте, объясняет причины. В каждом разделе два урока слов, грамматика, разговор, чтение, повторение и тест.',
    'Follows English for kids 3. Children tell stories, talk about the future and what they have done, and give reasons. Every unit has two word lessons, grammar, a talk, a text to read, a review and a test.'
  ),
  units: units(`
== castle | Qal’alar va qaroqchilar | Замки и пираты | Castles and pirates
w Qal’ada | В замке | In the castle
+ other | n | castle | замок | qal’a | The castle is on a hill. | Замок стоит на холме. | Qal’a tepalikda joylashgan.
+ people | n | king | король | qirol | The king lived in a castle. | Король жил в замке. | Qirol qal’ada yashagan.
+ people | n | knight | рыцарь | ritsar | The knight rode a black horse. | Рыцарь ехал на чёрном коне. | Ritsar qora ot minib kelardi.
+ other | n | sword | меч | qilich | His sword was very heavy. | Его меч был очень тяжёлым. | Uning qilichi juda og‘ir edi.
+ other | n | crown | корона | toj | The queen has a gold crown. | У королевы золотая корона. | Malikaning oltin toji bor.
+ other | n | tower | башня | minora | We climbed the old tower. | Мы поднялись на старую башню. | Biz eski minoraga chiqdik.
w Dengizda | В море | At sea
+ people | n | pirate | пират | qaroqchi | The pirate had a parrot. | У пирата был попугай. | Qaroqchining to‘tiqushi bor edi.
+ other | n | treasure | сокровище | xazina | They looked for the treasure. | Они искали сокровище. | Ular xazinani qidirdi.
+ other | n | flag | флаг | bayroq | The ship had a black flag. | На корабле был чёрный флаг. | Kemada qora bayroq bor edi.
+ animals | n | dragon | дракон | ajdar | The dragon slept in the cave. | Дракон спал в пещере. | Ajdar g‘orda uxlardi.
+ animals | n | parrot | попугай | to‘tiqush | The parrot said “Hello!” | Попугай сказал: «Привет!» | To‘tiqush «Salom!» dedi.
+ other | n | gold | золото | oltin | The box was full of gold. | Коробка была полна золота. | Quti oltinga to‘la edi.
x castle/tower king/crown pirate/parrot gold/treasure knight/sword king/castle
grammar What did you find?
uz O‘tgan ish haqida savol **did** bilan tuziladi: savol so‘zi + **did** + kim + fe’lning o‘zi: **Where did the king live?**
uz Javobda fe’l o‘tgan zamonda bo‘ladi: **He lived in a castle.**
uz Yana o‘zgaradigan fe’llar: **find — found, build — built, fight — fought, say — said, give — gave**.
ru Вопрос о прошлом строится с **did**: вопросительное слово + **did** + кто + глагол в начальной форме: **Where did the king live?**
ru В ответе глагол стоит в прошедшем времени: **He lived in a castle.**
ru Ещё глаголы, которые меняются: **find — found, build — built, fight — fought, say — said, give — gave**.
en A question about the past uses **did**: question word + **did** + who + the first form of the verb: **Where did the king live?**
en In the answer the verb is in the past: **He lived in a castle.**
en More verbs that change: **find — found, build — built, fight — fought, say — said, give — gave**.
g What ____ the pirates find? | did | do / were | Qaroqchilar nima topdi? | Что нашли пираты?
g They ____ a box full of gold. | found | finded / find | Ular oltin to‘la quti topdi. | Они нашли коробку, полную золота.
g Where did the queen ____? | live | lived / living | Malika qayerda yashagan? | Где жила королева?
g The people ____ this castle 800 years ago. | built | builded / build | Odamlar bu qal’ani 800 yil oldin qurgan. | Люди построили этот замок 800 лет назад.
G When did they ____ this tower? | build | built / building | Ular bu minorani qachon qurgan? | Когда они построили эту башню?
G The king ____ the knight a new sword. | gave | gived / give | Qirol ritsarga yangi qilich berdi. | Король дал рыцарю новый меч.
o Where did the pirates hide their gold? | Qaroqchilar oltinini qayerga yashirdi? | Где пираты спрятали своё золото?
o Who lived in this old castle? | Bu eski qal’ada kim yashagan? | Кто жил в этом старом замке?
o The knight fought with a dragon. | Ritsar ajdar bilan jang qildi. | Рыцарь сражался с драконом.
talk At the old castle
p Who lived in this castle? | Bu qal’ada kim yashagan? | Кто жил в этом замке?
p A rich king and his family. | Boy qirol va uning oilasi. | Богатый король и его семья.
p When did they build it? | Uni qachon qurishgan? | Когда его построили?
p About eight hundred years ago. | Taxminan sakkiz yuz yil oldin. | Примерно восемьсот лет назад.
p What did they eat? | Ular nima yegan? | Что они ели?
p A lot of meat and bread. | Ko‘p go‘sht va non. | Много мяса и хлеба.
q Who lived in this castle? | A king and his family.
q When did they build it? | Eight hundred years ago.
q Where did the pirates go? | To a small island.
q Why did the knight run? | He saw a dragon!
story The pirate’s map
s Captain Flint was a pirate, but he was not a very good one.
s One day his parrot found an old map in a bottle.
s “Treasure!” the captain shouted.
s They sailed for ten days and came to a small green island.
s The pirates dug a big hole under a tree and found a box.
s There was no gold in it.
s There was a letter: “Dear pirate, I took the gold last week.”
s “The next time you find a map,” said the parrot, “read it faster!”
f The captain found the map. | 2
t They sailed for ten days. | 4
f The box was full of gold. | 6
c Where was the box? | under a tree | in a castle / on the ship | 5
c What was in the box? | a letter | a parrot / a sword | 7
== ambulance | Bu qanday bo‘ldi? | Как это случилось? | How did it happen?
w Hodisa | Происшествие | An accident
+ actions | v | fall | падать | yiqilmoq | Be careful, don’t fall! | Осторожно, не упади! | Ehtiyot bo‘l, yiqilib tushma!
+ actions | v | break | ломать, разбивать | sindirmoq | Don’t break the window! | Не разбей окно! | Oynani sindirib qo‘yma!
+ actions | v | burn | обжигать | kuydirmoq | You can burn your hand. | Ты можешь обжечь руку. | Qo‘lingni kuydirib olishing mumkin.
+ actions | v | slip | поскользнуться | sirpanib ketmoq | People often slip on ice. | Люди часто поскальзываются на льду. | Odamlar ko‘pincha muzda sirpanib ketadi.
+ actions | v | drop | ронять | tushirib yubormoq | Please don’t drop the plates. | Пожалуйста, не урони тарелки. | Iltimos, likopchalarni tushirib yuborma.
+ nature | n | ice | лёд | muz | There is ice on the road. | На дороге лёд. | Yo‘lda muz bor.
w Yordam | Помощь | Help
+ other | n | ambulance | скорая помощь | tez yordam mashinasi | The ambulance came fast. | Скорая приехала быстро. | Tez yordam mashinasi tez keldi.
+ body | n | bandage | бинт | bint | She has a bandage on her knee. | У неё на колене бинт. | Uning tizzasida bint bor.
+ other | n | ladder | лестница (приставная) | narvon | He was standing on a ladder. | Он стоял на лестнице. | U narvonda turgan edi.
+ other | n | road | дорога | yo‘l | Look left and right before you cross the road. | Посмотри налево и направо, прежде чем перейти дорогу. | Yo‘ldan o‘tishdan oldin chapga va o‘ngga qara.
+ body | n | blood | кровь | qon | There was blood on his finger. | На его пальце была кровь. | Barmog‘ida qon bor edi.
- other | a | careful | осторожный | ehtiyotkor | A careful driver never hurries. | Осторожный водитель никогда не спешит. | Ehtiyotkor haydovchi hech qachon shoshilmaydi.
x slip/fall slip/ice ice/fall drop/break bandage/blood fall/ladder burn/blood
grammar I was reading when …
uz O‘tmishda davom etib turgan ish: **was / were** + **-ing**: **I was reading. They were playing.**
uz U davom etayotganda qisqa ish bo‘lib qolsa, **when** deymiz: **I was reading when the phone rang.**
uz **while** — «… paytida»: **While she was cooking, she burnt her hand.**
ru Действие в прошлом, которое длилось: **was / were** + **-ing**: **I was reading. They were playing.**
ru Если во время него случилось что-то короткое, говорим **when**: **I was reading when the phone rang.**
ru **while** — «в то время как»: **While she was cooking, she burnt her hand.**
en For an action that was going on in the past, use **was / were** + **-ing**: **I was reading. They were playing.**
en If something short happened at that time, use **when**: **I was reading when the phone rang.**
en **while** means “during the time that”: **While she was cooking, she burnt her hand.**
g I ____ my bike when I fell. | was riding | were riding / am riding | Yiqilganimda velosiped haydayotgan edim. | Я ехал на велосипеде, когда упал.
g They were ____ football when it started to rain. | playing | played / play | Yomg‘ir yog‘a boshlaganda ular futbol o‘ynayotgan edi. | Они играли в футбол, когда начался дождь.
g We were eating when the lights ____ out. | went | go / were going being | Chiroq o‘chganda biz ovqatlanayotgan edik. | Мы ели, когда погас свет.
g What ____ you doing at eight o’clock? | were | was / did | Soat sakkizda nima qilayotgan eding? | Что ты делал в восемь часов?
G She ____ sleeping when I came home. | was | were / is | Uyga kelganimda u uxlayotgan edi. | Она спала, когда я пришёл домой.
G While I was ____, I burnt my finger. | cooking | cooked / cook | Ovqat pishirayotib, barmog‘imni kuydirib oldim. | Когда я готовил, я обжёг палец.
o What were you doing at that time? | O‘sha paytda nima qilayotgan eding? | Что ты делал в это время?
o He was running when he fell. | U yugurayotib yiqilib tushdi. | Он бежал, когда упал.
o We were sleeping when you called. | Qo‘ng‘iroq qilganingda biz uxlayotgan edik. | Мы спали, когда ты позвонил.
talk What happened to you?
p What happened to your leg? | Oyog‘ingga nima bo‘ldi? | Что случилось с твоей ногой?
p I slipped on the ice. | Muzda sirpanib ketdim. | Я поскользнулся на льду.
p What were you doing? | Nima qilayotgan eding? | Что ты делал?
p I was running to school. | Maktabga yugurib ketayotgan edim. | Я бежал в школу.
p Did it hurt? | Og‘ridimi? | Было больно?
p Yes, but I’m better now. | Ha, lekin hozir yaxshiman. | Да, но сейчас мне лучше.
q What happened to your leg? | I slipped on the ice.
q Did it hurt? | Yes, but I’m better now.
q Who called the ambulance? | Our teacher did.
q What were you doing on the ladder? | I was picking apples.
story The noise upstairs
s It was a dark and windy evening.
s Bekzod was doing his homework, and his parents were watching TV.
s Suddenly they heard a loud noise upstairs.
s Dad took a torch and went up the stairs very slowly.
s While he was opening the door, something ran between his legs.
s Dad fell and dropped the torch.
s Mum turned on the light.
s The cat was sitting on the floor next to a broken vase, and she was washing her face.
t Bekzod was doing his homework. | 2
f His parents were cooking. | 2
f Mum had the torch. | 4
c What did Dad drop? | the torch | the vase / the cat | 6
c Who broke the vase? | the cat | Dad / Bekzod | 8
== rocket | Koinot | Космос | Space
w Osmon jismlari | В космосе | Up in space
+ nature | n | planet | планета | sayyora | Mars is a red planet. | Марс — красная планета. | Mars — qizil sayyora.
+ nature | n | Earth | Земля | Yer | The Earth goes around the Sun. | Земля вращается вокруг Солнца. | Yer Quyosh atrofida aylanadi.
+ other | n | rocket | ракета | raketa | The rocket flies to the Moon. | Ракета летит на Луну. | Raketa Oyga uchmoqda.
+ people | n | astronaut | космонавт | kosmonavt | The astronaut sleeps in a bag. | Космонавт спит в мешке. | Kosmonavt qopda uxlaydi.
+ other | n | telescope | телескоп | teleskop | We looked at the stars through a telescope. | Мы смотрели на звёзды в телескоп. | Biz yulduzlarga teleskopda qaradik.
+ other | n | alien | инопланетянин | o‘zga sayyoralik | The alien in the film was green. | Инопланетянин в фильме был зелёный. | Filmdagi o‘zga sayyoralik yashil edi.
w Kelajak | Будущее | The future
+ clothes | n | spacesuit | скафандр | skafandr | A spacesuit is very heavy. | Скафандр очень тяжёлый. | Skafandr juda og‘ir.
+ other | n | space station | космическая станция | koinot stansiyasi | Six people live on the space station. | На космической станции живут шесть человек. | Koinot stansiyasida olti kishi yashaydi.
+ actions | v | land | приземляться | qo‘nmoq | The plane will land at five. | Самолёт приземлится в пять. | Samolyot soat beshda qo‘nadi.
+ actions | v | explore | исследовать | o‘rganmoq, tadqiq qilmoq | Robots explore Mars. | Роботы исследуют Марс. | Robotlar Marsni tadqiq qiladi.
+ actions | v | float | парить, плавать | muallaq suzmoq | Astronauts float in space. | В космосе космонавты парят. | Kosmonavtlar koinotda muallaq suzadi.
- other | n | future | будущее | kelajak | In the future we will fly to Mars. | В будущем мы полетим на Марс. | Kelajakda biz Marsga uchamiz.
x planet/earth astronaut/spacesuit astronaut/float spacesuit/float land/rocket space-station/float
grammar We will fly to Mars
uz Kelajakda nima bo‘lishini **will** bilan aytamiz, fe’l o‘zgarmaydi: **People will live on the Moon.**
uz Qisqasi: **I’ll, you’ll, they’ll**. Yo‘q: **won’t**: **We won’t need cars.**
uz Savol: **Will robots do our homework?** — **Yes, they will. / No, they won’t.**
ru О том, что будет, говорим с **will**, глагол не меняется: **People will live on the Moon.**
ru Коротко: **I’ll, you’ll, they’ll**. «Не»: **won’t**: **We won’t need cars.**
ru Вопрос: **Will robots do our homework?** — **Yes, they will. / No, they won’t.**
en To say what the future will be like, use **will**; the verb does not change: **People will live on the Moon.**
en Short forms: **I’ll, you’ll, they’ll**. With not: **won’t**: **We won’t need cars.**
en To ask: **Will robots do our homework?** — **Yes, they will. / No, they won’t.**
g In 2100 people will ____ on Mars. | live | lives / living | 2100-yilda odamlar Marsda yashaydi. | В 2100 году люди будут жить на Марсе.
g ____ robots cook our dinner? | Will | Are / Does | Robotlar kechki ovqatimizni pishiradimi? | Роботы будут готовить нам ужин?
g Cars of the future ____ need drivers. | won’t | aren’t / doesn’t | Kelajak mashinalariga haydovchi kerak bo‘lmaydi. | Машинам будущего не будут нужны водители.
g Do you think it ____ rain tomorrow? | will | is / does | Sizningcha, ertaga yomg‘ir yog‘adimi? | Как ты думаешь, завтра будет дождь?
G She will ____ an astronaut one day. | be | is / being | Bir kun kelib u kosmonavt bo‘ladi. | Однажды она станет космонавтом.
G Will we have cars in 2100? — No, we ____. | won’t | don’t / aren’t | 2100-yilda mashinalarimiz bo‘ladimi? — Yo‘q, bo‘lmaydi. | В 2100 году у нас будут машины? — Нет, не будут.
o People will live on the Moon. | Odamlar Oyda yashaydi. | Люди будут жить на Луне.
o Will we travel by flying cars? | Uchadigan mashinalarda yuramizmi? | Мы будем ездить на летающих машинах?
o I think robots will help us. | Menimcha, robotlar bizga yordam beradi. | Я думаю, роботы будут нам помогать.
talk Life in 2100
p Will people live on Mars? | Odamlar Marsda yashaydimi? | Люди будут жить на Марсе?
p Yes, I think they will. | Ha, menimcha yashaydi. | Да, я думаю, будут.
p What will they eat there? | U yerda nima yeydi? | Что они там будут есть?
p They’ll grow potatoes in a big glass house. | Katta issiqxonada kartoshka o‘stiradi. | Они будут выращивать картошку в большой теплице.
p Will you go there? | Sen u yerga borasanmi? | Ты полетишь туда?
p Only if my cat can go too! | Mushugim ham borsagina! | Только если моя кошка тоже полетит!
q Will people live on Mars? | Yes, I think they will.
q What will they eat there? | Potatoes and other vegetables.
q When will the rocket land? | At six in the morning.
q Will you go to the Moon? | No, I won’t. It’s too far!
story A letter from Mars
s It is the year 2090, and Nodira lives on Mars.
s “Dear Grandma,” she writes, “I am sorry this letter is late. It takes a long time to come to you.”
s “Our house is under the ground, because it is very cold outside.”
s “When I jump, I go three times higher than on Earth!”
s “My robot Beep does all the housework, but his soup is terrible.”
s “Next summer we will fly home.”
s “The trip will take seven months.”
s “Please make some plov. We will be hungry!”
t Nodira’s house is under the ground. | 3
f Beep is a good cook. | 5
f The trip home will take three months. | 7
c Why do they live under the ground? | It is cold outside. | There is a lot of water. / They are hungry. | 3
c What does Nodira want to eat? | plov | soup / potatoes | 8
== recycle | Tabiatni asraymiz | Бережём природу | Looking after nature
w Nimadan qilingan? | Из чего это сделано? | What is it made of?
+ other | n | plastic | пластик | plastmassa | This bottle is made of plastic. | Эта бутылка сделана из пластика. | Bu idish plastmassadan qilingan.
+ other | n | paper | бумага | qog‘oz | We make paper from trees. | Бумагу делают из деревьев. | Qog‘oz daraxtdan tayyorlanadi.
+ other | n | metal | металл | metall | The key is made of metal. | Ключ сделан из металла. | Kalit metalldan qilingan.
+ other | n | wood | дерево, древесина | yog‘och | The table is made of wood. | Стол сделан из дерева. | Stol yog‘ochdan qilingan.
+ clothes | n | wool | шерсть | jun | Wool comes from sheep. | Шерсть получают от овец. | Jun qo‘ydan olinadi.
+ other | n | stone | камень | tosh | The bridge is made of stone. | Мост сделан из камня. | Ko‘prik toshdan qilingan.
w Yordam beramiz | Помогаем | We can help
+ other | n | rubbish | мусор | axlat | There is a lot of rubbish on the beach. | На пляже много мусора. | Plyajda axlat ko‘p.
+ other | n | bin | мусорное ведро | axlat qutisi | Put the paper in the bin. | Положи бумагу в мусорное ведро. | Qog‘ozni axlat qutisiga sol.
+ actions | v | recycle | сдавать в переработку | qayta ishlashga bermoq | We recycle glass and paper. | Мы сдаём в переработку стекло и бумагу. | Biz shisha va qog‘ozni qayta ishlashga beramiz.
+ actions | v | turn off | выключать | o‘chirmoq | Turn off the light, please. | Выключи свет, пожалуйста. | Iltimos, chiroqni o‘chir.
+ actions | v | collect | собирать | yig‘moq | We collect old bottles. | Мы собираем старые бутылки. | Biz eski idishlarni yig‘amiz.
- actions | v | save | беречь | tejamoq | We must save water. | Мы должны беречь воду. | Suvni tejashimiz kerak.
x rubbish/bin recycle/bin recycle/plastic plastic/rubbish collect/rubbish collect/bin collect/plastic recycle/rubbish collect/recycle
grammar You should turn off the light
uz Maslahat bersak — **should**: **You should turn off the light.** To‘g‘ri emas desak — **shouldn’t**: **We shouldn’t drop rubbish.**
uz Undan keyin fe’l o‘zgarmaydi.
uz Nimadan qilinganini **is made of** bilan aytamiz: **The box is made of wood.**
ru Когда даём совет, говорим **should**: **You should turn off the light.** Если так не стоит делать — **shouldn’t**: **We shouldn’t drop rubbish.**
ru Глагол после них не меняется.
ru Из чего сделано — **is made of**: **The box is made of wood.**
en To give advice, say **should**: **You should turn off the light.** If it is not a good idea, say **shouldn’t**: **We shouldn’t drop rubbish.**
en The verb after them does not change.
en To say what a thing is made of: **The box is made of wood.**
group We should … : save water, plant trees, recycle paper, walk more
group We shouldn’t … : drop rubbish, break trees, leave the light on, buy too much
g We ____ drop rubbish in the park. | shouldn’t | should / aren’t | Bog‘ga axlat tashlamasligimiz kerak. | Нам не следует бросать мусор в парке.
g You should ____ the light when you go out. | turn off | turning off / turned off | Chiqayotganda chiroqni o‘chirishing kerak. | Выходя, нужно выключать свет.
g This spoon is made ____ wood. | of | with / by | Bu qoshiq yog‘ochdan qilingan. | Эта ложка сделана из дерева.
g We ____ plant more trees. | should | shoulds / are | Ko‘proq daraxt ekishimiz kerak. | Нам следует сажать больше деревьев.
G These bottles ____ made of glass. | are | is / do | Bu idishlar shishadan qilingan. | Эти бутылки сделаны из стекла.
G ____ we recycle old paper? | Should | Are / Does | Eski qog‘ozni qayta ishlashga berishimiz kerakmi? | Нам следует сдавать старую бумагу в переработку?
o We should not waste water. | Suvni isrof qilmasligimiz kerak. | Нам не следует тратить воду зря.
o My chair is made of wood. | Stulim yog‘ochdan qilingan. | Мой стул сделан из дерева.
o You should put it in the bin. | Uni axlat qutisiga solishing kerak. | Тебе следует положить это в мусорное ведро.
talk How can we help?
p Look at all this rubbish! | Mana bu axlatni qara! | Посмотри, сколько мусора!
p What should we do? | Nima qilishimiz kerak? | Что нам делать?
p We should collect it. | Uni yig‘ishimiz kerak. | Нужно его собрать.
p What about these bottles? | Bu idishlar-chi? | А эти бутылки?
p They’re made of plastic. We can recycle them. | Ular plastmassadan. Qayta ishlashga bersak bo‘ladi. | Они из пластика. Их можно сдать в переработку.
p Good idea! | Yaxshi fikr! | Хорошая идея!
q What should we do with this rubbish? | We should put it in the bin.
q What is this box made of? | It’s made of wood.
q How can I save water? | Have a shower, not a bath.
q Can we recycle old newspapers? | Yes, put them with the paper.
story The robot from the bin
s Ibrohim’s class had a competition: make something new from old things.
s Some children made boxes, and some made flowers.
s Ibrohim collected plastic bottles, two broken radios and an old clock.
s “This is only rubbish,” said his brother.
s Ibrohim worked every evening for two weeks.
s On Friday he put a small robot on the teacher’s table.
s It turned its head, looked at the classroom and said, “You should turn off the lights!”
s Everybody laughed, and Ibrohim won first prize.
t The children used old things. | 1
f Ibrohim worked for two days. | 5
f The robot could not speak. | 7
c What did Ibrohim collect? | bottles, radios and a clock | boxes and flowers / books and paper | 3
c What did the robot tell them to do? | turn off the lights | sit down / collect bottles | 7
== laptop | Texnologiya | Техника | Technology
w Qurilmalar | Устройства | Gadgets
+ other | n | laptop | ноутбук | noutbuk | My laptop is on the desk. | Мой ноутбук на столе. | Noutbukim stolda.
+ other | n | keyboard | клавиатура | klaviatura | The keyboard is dirty. | Клавиатура грязная. | Klaviatura kir bo‘lib ketgan.
+ other | n | screen | экран | ekran | The screen is very bright. | Экран очень яркий. | Ekran juda yorqin.
+ other | n | headphones | наушники | quloqchin | I listen to music with headphones. | Я слушаю музыку в наушниках. | Men musiqani quloqchinda tinglayman.
+ other | n | printer | принтер | printer | The printer has no paper. | В принтере нет бумаги. | Printerda qog‘oz yo‘q.
+ other | n | battery | батарейка, аккумулятор | batareya | The battery is empty. | Батарея разряжена. | Batareyaning quvvati tugagan.
w Internetda | В интернете | Online
+ other | n | message | сообщение | xabar | I got a message from Lola. | Я получил сообщение от Лолы. | Loladan xabar oldim.
+ other | n | email | электронное письмо | elektron xat | She writes an email every day. | Она пишет электронное письмо каждый день. | U har kuni elektron xat yozadi.
+ other | n | password | пароль | parol | Never tell anyone your password. | Никому не говори свой пароль. | Parolingni hech kimga aytma.
+ actions | v | download | скачивать | yuklab olmoq | You can download this game. | Эту игру можно скачать. | Bu o‘yinni yuklab olsa bo‘ladi.
+ actions | v | type | печатать | klaviaturada yozmoq | I can type fast. | Я умею быстро печатать. | Men tez yoza olaman.
- actions | v | search | искать | qidirmoq | You can search for it on the internet. | Это можно поискать в интернете. | Buni internetdan qidirsa bo‘ladi.
x laptop/screen laptop/keyboard keyboard/type laptop/type message/email screen/keyboard screen/email screen/message
grammar I have just finished
uz Ish tugagan va natijasi hozir muhim bo‘lsa: **have / has** + fe’lning uchinchi shakli: **I have finished my homework.**
uz **just** — hozirgina, **already** — allaqachon, **yet** — hali (savol va inkorda): **I’ve just sent it. She hasn’t called yet.**
uz Uchinchi shakllar: **do — done, see — seen, write — written, take — taken, break — broken**.
ru Если дело сделано и важен результат сейчас: **have / has** + третья форма глагола: **I have finished my homework.**
ru **just** — только что, **already** — уже, **yet** — ещё (в вопросе и с «не»): **I’ve just sent it. She hasn’t called yet.**
ru Третьи формы: **do — done, see — seen, write — written, take — taken, break — broken**.
en When something is done and the result matters now: **have / has** + the third form of the verb: **I have finished my homework.**
en **just** is a moment ago, **already** is before now, **yet** goes in questions and with not: **I’ve just sent it. She hasn’t called yet.**
en Third forms: **do — done, see — seen, write — written, take — taken, break — broken**.
g I have already ____ my homework. | done | did / do | Uy vazifamni allaqachon qildim. | Я уже сделал домашнее задание.
g She ____ just sent me a message. | has | have / is | U menga hozirgina xabar yubordi. | Она только что отправила мне сообщение.
g Have you finished ____? | yet | just / already not | Hali tugatmadingmi? | Ты уже закончил?
g They ____ downloaded the film yet. | haven’t | hasn’t / didn’t | Ular filmni hali yuklab olmadi. | Они ещё не скачали фильм.
G Oh no! I have ____ my phone. | broken | broke / break | Voy! Telefonimni sindirib qo‘ydim. | О нет! Я разбил телефон.
G He has just ____ an email. | written | wrote / write | U hozirgina elektron xat yozdi. | Он только что написал письмо.
o I have already sent the message. | Men xabarni allaqachon yubordim. | Я уже отправил сообщение.
o She has just turned off the computer. | U kompyuterni hozirgina o‘chirdi. | Она только что выключила компьютер.
o Have you seen my headphones? | Quloqchinimni ko‘rmadingmi? | Ты не видел мои наушники?
talk The computer doesn’t work
p My laptop doesn’t work! | Noutbukim ishlamayapti! | Мой ноутбук не работает!
p Have you checked the battery? | Batareyasini tekshirdingmi? | Ты проверил батарею?
p Yes, I’ve already done that. | Ha, buni allaqachon qildim. | Да, я это уже сделал.
p Have you turned it on? | Uni yoqdingmi? | А ты его включил?
p Oh… not yet. | Voy… hali yo‘q. | Ой… ещё нет.
p Try that first! | Avval shuni qilib ko‘r! | Сначала попробуй это!
q Have you checked the battery? | Yes, I’ve already done that.
q Has she sent the email? | No, not yet.
q Where are my headphones? | You’ve just put them in your bag.
q What’s your password? | Sorry, I can’t tell you.
story The secret password
s Farrux has got a new laptop.
s He has already downloaded five games.
s “Your password is not safe,” says his sister Madina. “I know it: it’s your birthday.”
s Farrux thinks for a long time and types a new password: thirty letters and numbers.
s “Nobody will ever open my laptop now!” he says.
s The next morning he sits down at the desk and looks at the screen.
s He looks at it for ten minutes.
s “Madina,” he says quietly, “have you seen my new password?”
t Farrux has downloaded five games. | 2
f His first password was his name. | 3
t The new password is very long. | 4
c How did Madina know the old password? | It was his birthday. | It was on the desk. / It was her name. | 3
c What is Farrux’s problem in the morning? | He can’t remember the password. | The laptop is broken. / The games are bad. | 8
== brave | Fe’l-atvor | Характер | Character
w U qanday odam? | Какой он человек? | What is he like?
+ people | a | brave | храбрый | jasur | The brave girl saved the cat. | Храбрая девочка спасла кошку. | Jasur qiz mushukni qutqardi.
+ people | a | shy | застенчивый | uyatchan | My cousin is shy with new people. | Мой двоюродный брат стесняется новых людей. | Amakivachcham notanish odamlardan uyaladi.
+ people | a | lazy | ленивый | dangasa | Our cat is very lazy. | Наша кошка очень ленивая. | Mushugimiz juda dangasa.
- people | a | kind | добрый | mehribon | Our neighbour is a kind woman. | Наша соседка — добрая женщина. | Qo‘shnimiz mehribon ayol.
- people | a | polite | вежливый | xushmuomala | A polite boy says “please”. | Вежливый мальчик говорит «пожалуйста». | Xushmuomala bola «iltimos» deydi.
- people | a | honest | честный | rostgo‘y | An honest person tells the truth. | Честный человек говорит правду. | Rostgo‘y odam rost gapiradi.
w U nimani his qilyapti? | Что он чувствует? | How does he feel?
+ people | a | proud | гордый | g‘ururlangan | Dad was proud of me. | Папа гордился мной. | Dadam men bilan g‘ururlandi.
+ people | a | worried | обеспокоенный | xavotirda | Mum was worried because I was late. | Мама волновалась, потому что я опоздал. | Kech qolganim uchun onam xavotirda edi.
+ people | a | excited | взволнованный, в восторге | hayajonda | The children are excited about the trip. | Дети в восторге от поездки. | Bolalar sayohatdan hayajonda.
+ people | a | lonely | одинокий | yolg‘iz | The old dog was lonely. | Старая собака была одинока. | Qari it yolg‘iz edi.
+ people | a | in love | влюблённый | sevib qolgan | The prince was in love. | Принц был влюблён. | Shahzoda sevib qolgan edi.
- people | a | calm | спокойный | xotirjam | Stay calm and call for help. | Сохраняй спокойствие и позови на помощь. | Xotirjam bo‘l va yordamga chaqir.
x shy/lonely lonely/worried shy/worried proud/brave lazy/lonely excited/proud shy/in-love excited/in-love
grammar because and so
uz **because** sababini aytadi: **I stayed at home because I was ill.**
uz **so** natijasini aytadi: **I was ill, so I stayed at home.**
uz **but** — lekin: **I was ill, but I went to school.**
ru **because** называет причину: **I stayed at home because I was ill.**
ru **so** называет результат: **I was ill, so I stayed at home.**
ru **but** — «но»: **I was ill, but I went to school.**
en **because** gives the reason: **I stayed at home because I was ill.**
en **so** gives the result: **I was ill, so I stayed at home.**
en **but** shows a difference: **I was ill, but I went to school.**
g She was happy ____ she won the race. | because | so / but | U poygada g‘olib bo‘lgani uchun xursand edi. | Она была рада, потому что выиграла гонку.
g It was raining, ____ we stayed at home. | so | because / but | Yomg‘ir yog‘ayotgan edi, shuning uchun uyda qoldik. | Шёл дождь, поэтому мы остались дома.
g He is shy, ____ he sings very well. | but | because / so | U uyatchan, lekin juda yaxshi qo‘shiq aytadi. | Он застенчивый, но очень хорошо поёт.
g I was worried ____ you didn’t call. | because | so / but | Qo‘ng‘iroq qilmaganing uchun xavotirda edim. | Я волновался, потому что ты не позвонил.
G The film was sad, ____ I cried. | so | because / but | Film qayg‘uli edi, shuning uchun yig‘ladim. | Фильм был грустный, поэтому я плакал.
G He couldn’t sleep ____ he was excited. | because | so / but | U hayajonlangani uchun uxlay olmadi. | Он не мог уснуть, потому что был взволнован.
o We are proud because Temur won. | Temur g‘olib bo‘lgani uchun g‘ururlanamiz. | Мы гордимся, потому что Темур победил.
o Why are you so worried? | Nega buncha xavotirdasan? | Почему ты так волнуешься?
o She is shy with new people. | U notanish odamlardan uyaladi. | Она стесняется новых людей.
talk What’s she like?
p What’s your new classmate like? | Yangi sinfdoshing qanday? | Какая твоя новая одноклассница?
p She’s a little shy, but very kind. | Biroz uyatchan, lekin juda mehribon. | Немного застенчивая, но очень добрая.
p Why is she sitting alone? | Nega yolg‘iz o‘tiribdi? | Почему она сидит одна?
p Because she doesn’t know anyone. | Chunki hech kimni tanimaydi. | Потому что она никого не знает.
p So let’s talk to her! | Unda u bilan gaplashaylik! | Тогда давай поговорим с ней!
p Good idea. | Yaxshi fikr. | Хорошая идея.
q What’s your new classmate like? | She’s shy, but very kind.
q Why is he sitting alone? | Because he doesn’t know anyone.
q Why are you so excited? | We’re going to the sea tomorrow!
q How did your parents feel? | They were proud of me.
story The lost phone
s Dilnoza found a phone on a bench in the park.
s It was new and very expensive.
s “Keep it!” said a boy. “Nobody saw you.”
s Just then the phone rang.
s “I’m an old woman, and I’ve lost my phone,” said a worried voice. “All the photos of my grandson are in it.”
s Dilnoza waited on the bench for half an hour, so she was late for her favourite film.
s The old woman was so happy that she cried.
s The next day she came to Dilnoza’s school with a big cake for the whole class.
f The phone was old. | 2
t The woman was worried. | 5
f Dilnoza saw all of her favourite film. | 6
c Why was the phone important to the woman? | because of the photos | because it was new / because it was a present | 5
c What is Dilnoza like? | honest | lazy / shy | 6
== suitcase | Sayohat | Путешествия | Travelling
w Aeroportda | В аэропорту | At the airport
+ other | n | airport | аэропорт | aeroport | We were at the airport at six. | Мы были в аэропорту в шесть. | Soat oltida aeroportda edik.
+ other | n | passport | паспорт | pasport | Show me your passport, please. | Покажите паспорт, пожалуйста. | Iltimos, pasportingizni ko‘rsating.
+ other | n | suitcase | чемодан | chemodan | My suitcase is full of presents. | Мой чемодан полон подарков. | Chemodanim sovg‘alarga to‘la.
+ other | n | hotel | гостиница | mehmonxona | The hotel is near the sea. | Гостиница рядом с морем. | Mehmonxona dengizga yaqin.
+ other | n | seat | место, сиденье | o‘rindiq | My seat is near the window. | Моё место у окна. | Mening o‘rnim deraza yonida.
+ other | n | backpack | рюкзак | ryukzak | I carry water in my backpack. | Я ношу воду в рюкзаке. | Ryukzagimda suv olib yuraman.
w Sayohatda | В поездке | On a trip
+ people | n | tourist | турист | sayyoh | The tourist is taking photos. | Турист фотографирует. | Sayyoh suratga olyapti.
+ people | n | guide | экскурсовод | gid | The guide told us about the city. | Экскурсовод рассказал нам о городе. | Gid bizga shahar haqida so‘zlab berdi.
+ animals | n | camel | верблюд | tuya | Have you ever ridden a camel? | Ты когда-нибудь ездил на верблюде? | Hech tuya minganmisan?
+ actions | v | pack | собирать вещи | narsalarni joylamoq | I must pack tonight. | Я должен собрать вещи сегодня вечером. | Bugun kechqurun narsalarimni joylashim kerak.
+ actions | v | get lost | заблудиться | adashib qolmoq | Take a map, and you won’t get lost. | Возьми карту, и ты не заблудишься. | Xarita olsang, adashib qolmaysan.
- actions | adv | abroad | за границей | chet elda | My uncle works abroad. | Мой дядя работает за границей. | Amakim chet elda ishlaydi.
x suitcase/pack suitcase/backpack tourist/guide tourist/backpack tourist/get-lost guide/get-lost airport/suitcase
grammar Have you ever …?
uz Hayotdagi tajriba haqida: **Have you ever ridden a camel?** — «Hech … minganmisan?»
uz Javob: **Yes, I have. / No, I haven’t. I’ve never ridden a camel.**
uz Qachonligini aytsak, o‘tgan zamon kerak: **I rode a camel last summer.**
ru Об опыте в жизни: **Have you ever ridden a camel?** — «Ты когда-нибудь …?»
ru Ответ: **Yes, I have. / No, I haven’t. I’ve never ridden a camel.**
ru Если говорим когда, нужно прошедшее время: **I rode a camel last summer.**
en To ask about experience: **Have you ever ridden a camel?** — at any time in your life.
en The answer: **Yes, I have. / No, I haven’t. I’ve never ridden a camel.**
en When you say the time, use the past: **I rode a camel last summer.**
g Have you ____ been abroad? | ever | never not / yet ever | Hech chet elda bo‘lganmisan? | Ты когда-нибудь был за границей?
g I have never ____ on a plane. | flown | flew / fly | Men hech qachon samolyotda uchmaganman. | Я никогда не летал на самолёте.
g ____ she ever ridden a camel? | Has | Have / Did | U hech tuya minganmi? | Она когда-нибудь ездила на верблюде?
g We ____ to Khiva last spring. | went | have gone / have been | O‘tgan bahorda Xivaga bordik. | Прошлой весной мы ездили в Хиву.
G Have you ever ____ the sea? | seen | saw / see | Hech dengizni ko‘rganmisan? | Ты когда-нибудь видел море?
G Have you ever been to Samarkand? — Yes, I ____. | have | did / am | Hech Samarqandda bo‘lganmisan? — Ha, bo‘lganman. | Ты когда-нибудь был в Самарканде? — Да, был.
o Have you ever been to London? | Hech Londonda bo‘lganmisan? | Ты когда-нибудь был в Лондоне?
o I have never slept in a hotel. | Men hech qachon mehmonxonada uxlamaganman. | Я никогда не спал в гостинице.
o She has lost her passport. | U pasportini yo‘qotib qo‘ydi. | Она потеряла паспорт.
talk At the airport
p Can I see your passport, please? | Pasportingizni ko‘rsam bo‘ladimi? | Можно ваш паспорт?
p Here you are. | Marhamat. | Пожалуйста.
p Have you ever been to London? | Hech Londonda bo‘lganmisiz? | Вы когда-нибудь были в Лондоне?
p No, I haven’t. It’s my first time. | Yo‘q, bo‘lmaganman. Birinchi marta. | Нет, это мой первый раз.
p Is this your suitcase? | Bu sizning chemodaningizmi? | Это ваш чемодан?
p Yes, the red one. | Ha, qizili. | Да, красный.
q Can I see your passport, please? | Yes, here you are.
q Have you ever flown on a plane? | No, never. It’s my first time.
q Which seat is yours? | The one near the window.
q How long will you stay? | For two weeks.
story The wrong suitcase
s Shahlo had never been abroad before, so she was very excited.
s At the airport in Istanbul she waited for her suitcase.
s A small black suitcase came, and she took it.
s In the hotel she opened it and found ten yellow ducks, a red nose and very big shoes!
s At the same time a clown was standing in front of thirty children.
s He opened his suitcase and found two dresses and a book about Istanbul.
s He put on a dress, and the children laughed for an hour.
s “That was my best show ever!” he told Shahlo when they met.
f Shahlo often travels abroad. | 1
t Her suitcase was black. | 3
f The clown found ducks in his suitcase. | 6
c Where was Shahlo? | in Istanbul | in London / in Khiva | 2
c Why did the children laugh? | The clown put on a dress. | They saw the ducks. / Shahlo sang a song. | 7
== oven | Oshpazlik | Кулинария | Cooking
w Masalliqlar va idishlar | Продукты и посуда | What we need
+ food | n | flour | мука | un | We need two cups of flour. | Нам нужно две чашки муки. | Bizga ikki finjon un kerak.
+ food | n | pepper | перец | qalampir | There is too much pepper in the soup. | В супе слишком много перца. | Sho‘rvada qalampir juda ko‘p.
+ food | n | oil | масло (растительное) | o‘simlik yog‘i | Put some oil in the pan. | Налей немного масла в сковороду. | Tovaga ozgina yog‘ quy.
+ food | n | pan | сковорода | tova | Be careful, the pan is hot! | Осторожно, сковорода горячая! | Ehtiyot bo‘l, tova issiq!
+ food | n | oven | духовка | duxovka | The bread is in the oven. | Хлеб в духовке. | Non duxovkada.
+ food | n | knife | нож | pichoq | This knife is very sharp. | Этот нож очень острый. | Bu pichoq juda o‘tkir.
w Qanday pishiramiz? | Как готовим? | How we cook
+ actions | v | cut | резать | kesmoq | First, cut the onions. | Сначала порежь лук. | Avval piyozni to‘g‘ra.
+ actions | v | fry | жарить | qovurmoq | Fry the eggs for two minutes. | Жарь яйца две минуты. | Tuxumni ikki daqiqa qovur.
+ actions | v | boil | варить, кипятить | qaynatmoq | Boil the potatoes for twenty minutes. | Вари картошку двадцать минут. | Kartoshkani yigirma daqiqa qaynat.
+ actions | v | bake | печь | duxovkada pishirmoq | We bake a cake every Sunday. | Каждое воскресенье мы печём торт. | Har yakshanba tort pishiramiz.
+ actions | v | taste | пробовать на вкус | tatib ko‘rmoq | Taste the soup, please. | Попробуй суп, пожалуйста. | Sho‘rvani tatib ko‘r.
- actions | v | add | добавлять | qo‘shmoq | Now add some salt. | Теперь добавь немного соли. | Endi ozgina tuz qo‘sh.
x pan/fry oil/fry pan/oven oven/bake knife/cut flour/bake oil/pan
grammar First …, then …, too much, not enough
uz Tartibni aytamiz: **First, cut the onions. Then fry them. After that, add water. Finally, add salt.**
uz Keragidan ko‘p — **too**: **The soup is too hot. There is too much salt.**
uz Yetarli emas — **not … enough**: **The cake isn’t sweet enough. We haven’t got enough sugar.**
ru Называем порядок: **First, cut the onions. Then fry them. After that, add water. Finally, add salt.**
ru Больше, чем нужно, — **too**: **The soup is too hot. There is too much salt.**
ru Не хватает — **not … enough**: **The cake isn’t sweet enough. We haven’t got enough sugar.**
en To show the order: **First, cut the onions. Then fry them. After that, add water. Finally, add salt.**
en More than we want is **too**: **The soup is too hot. There is too much salt.**
en Less than we want is **not … enough**: **The cake isn’t sweet enough. We haven’t got enough sugar.**
g I can’t eat this soup. It’s ____ hot. | too | enough / many | Men bu sho‘rvani yeya olmayman. U juda issiq. | Я не могу есть этот суп. Он слишком горячий.
g We haven’t got ____ eggs for the cake. | enough | too / much | Tortga tuxumimiz yetmaydi. | У нас не хватает яиц для торта.
g There is too ____ salt in the rice. | much | many / enough | Guruchda tuz juda ko‘p. | В рисе слишком много соли.
g ____, wash your hands. Then start cooking. | First | Finally / After | Avval qo‘lingni yuv. Keyin pishirishni boshla. | Сначала помой руки. Потом начинай готовить.
G The tea isn’t sweet ____. | enough | too / much | Choy yetarlicha shirin emas. | Чай недостаточно сладкий.
G Cut the potatoes, fry them and ____ add salt. | finally | first / enough | Kartoshkani to‘g‘ra, qovur va oxirida tuz qo‘sh. | Порежь картошку, пожарь её и в конце добавь соль.
o First, cut the onions and carrots. | Avval piyoz va sabzini to‘g‘ra. | Сначала порежь лук и морковь.
o There is too much salt here. | Bu yerda tuz juda ko‘p. | Здесь слишком много соли.
o We have not got enough flour. | Unimiz yetmaydi. | У нас не хватает муки.
talk How do you make pancakes?
p How do you make pancakes? | Quymoqni qanday pishirasan? | Как ты готовишь блины?
p First, mix eggs, milk and flour. | Avval tuxum, sut va unni aralashtir. | Сначала смешай яйца, молоко и муку.
p And then? | Keyin-chi? | А потом?
p Then fry them in a hot pan. | Keyin qizigan tovada qovur. | Потом жарь на горячей сковороде.
p Is it sweet enough? | Yetarlicha shirinmi? | Достаточно сладко?
p Taste it! | Tatib ko‘r! | Попробуй!
q How do you make pancakes? | First, mix eggs, milk and flour.
q Is the soup OK? | No, there’s too much pepper.
q How long do we boil the eggs? | For ten minutes.
q Can you cut the bread? | Yes, where is the knife?
story Dad’s dinner
s Mum was at work, so Dad and the children cooked dinner.
s “I know how to make plov,” said Dad. “It’s easy.”
s First, he cut the onions and cried.
s Then he put too much oil in the pan, and there was smoke everywhere.
s After that, he found out that there wasn’t enough rice.
s Finally, he looked at the children, and the children looked at him.
s When Mum came home, there were candles and beautiful plates on the table.
s “What a wonderful dinner!” she said. “Which restaurant is this pizza from?”
t Mum was at work. | 1
f There was too much rice. | 5
f The children made a pizza. | 8
c Why did Dad cry? | He cut onions. | He burnt his hand. / He was sad. | 3
c What did the family eat? | pizza | plov / eggs | 8
== volcano | Sayyoramiz mo‘jizalari | Чудеса природы | Wonders of nature
w Joylar | Места | Places
+ nature | n | volcano | вулкан | vulqon | The volcano is sleeping now. | Вулкан сейчас спит. | Vulqon hozir uxlab yotibdi.
+ nature | n | waterfall | водопад | sharshara | The waterfall is 80 metres high. | Высота водопада 80 метров. | Sharsharaning balandligi 80 metr.
+ nature | n | desert | пустыня | cho‘l | It is very hot in the desert. | В пустыне очень жарко. | Cho‘lda juda issiq.
+ nature | n | jungle | джунгли | changalzor | Many animals live in the jungle. | В джунглях живёт много животных. | Changalzorda ko‘p hayvon yashaydi.
+ nature | n | cave | пещера | g‘or | It is dark in the cave. | В пещере темно. | G‘or ichi qorong‘i.
+ nature | n | ocean | океан | okean | The Pacific is the biggest ocean. | Тихий океан — самый большой. | Tinch okeani — eng katta okean.
w Yovvoyi hayvonlar | Дикие животные | Wild animals
+ animals | n | eagle | орёл | burgut | The eagle can see a mouse from the sky. | Орёл видит мышь с неба. | Burgut sichqonni osmondan ko‘ra oladi.
+ animals | n | octopus | осьминог | sakkizoyoq | An octopus has eight arms. | У осьминога восемь щупалец. | Sakkizoyoqning sakkizta oyog‘i bor.
+ animals | n | turtle | черепаха | toshbaqa | The turtle swims in the ocean. | Черепаха плавает в океане. | Toshbaqa okeanda suzadi.
+ animals | n | spider | паук | o‘rgimchak | A spider has eight legs. | У паука восемь ног. | O‘rgimchakning sakkizta oyog‘i bor.
+ animals | n | bat | летучая мышь | ko‘rshapalak | The bat flies at night. | Летучая мышь летает ночью. | Ko‘rshapalak tunda uchadi.
+ animals | n | wolf | волк | bo‘ri | The wolf lives in the forest. | Волк живёт в лесу. | Bo‘ri o‘rmonda yashaydi.
x turtle/ocean octopus/ocean bat/cave
grammar the most dangerous, as big as
uz Teng desak — **as … as**: **My dog is as big as a wolf.** Teng emas desak — **not as … as**: **A bike is not as fast as a car.**
uz Ikkitasini solishtirsak — **-er than / more … than**, hammasidan ajratsak — **the -est / the most …**.
uz **in** joy bilan keladi: **the highest mountain in the world**.
ru Одинаково — **as … as**: **My dog is as big as a wolf.** Не так, как — **not as … as**: **A bike is not as fast as a car.**
ru Сравниваем двоих — **-er than / more … than**, выделяем из всех — **the -est / the most …**.
ru С местом говорим **in**: **the highest mountain in the world**.
en The same: **as … as**: **My dog is as big as a wolf.** Not the same: **not as … as**: **A bike is not as fast as a car.**
en Of two, say **-er than / more … than**; of all, say **the -est / the most …**.
en With a place use **in**: **the highest mountain in the world**.
g The Nile is one of the ____ rivers in the world. | longest | longer / most long | Nil dunyodagi eng uzun daryolardan biri. | Нил — одна из самых длинных рек в мире.
g A wolf is not as heavy ____ a bear. | as | than / that | Bo‘ri ayiq kabi og‘ir emas. | Волк не такой тяжёлый, как медведь.
g This is the most ____ snake in the desert. | dangerous | more dangerous / dangerousest | Bu cho‘ldagi eng xavfli ilon. | Это самая опасная змея в пустыне.
g The ocean is ____ than the sea. | deeper | deep / the deepest | Okean dengizdan chuqurroq. | Океан глубже моря.
G My brother is as tall ____ my father. | as | than / like | Akamning bo‘yi dadamnikidek. | Мой брат такого же роста, как папа.
G It is the highest waterfall ____ the country. | in | than / as | Bu mamlakatdagi eng baland sharshara. | Это самый высокий водопад в стране.
o The desert is hotter than the forest. | Cho‘l o‘rmondan issiqroq. | В пустыне жарче, чем в лесу.
o It is the most beautiful waterfall here. | Bu yerdagi eng chiroyli sharshara shu. | Это самый красивый водопад здесь.
o It is the deepest ocean. | Bu eng chuqur okean. | Это самый глубокий океан.
talk The animal quiz
p Which is the biggest animal in the world? | Dunyodagi eng katta hayvon qaysi? | Какое животное самое большое в мире?
p The blue whale. | Ko‘k kit. | Синий кит.
p Right! Is a spider an insect? | To‘g‘ri! O‘rgimchak hasharotmi? | Верно! Паук — насекомое?
p No. It has got eight legs, not six. | Yo‘q. Uning oyog‘i oltita emas, sakkizta. | Нет. У него восемь ног, а не шесть.
p Is a wolf as fast as a horse? | Bo‘ri otdek tezmi? | Волк такой же быстрый, как лошадь?
p No, a horse is faster. | Yo‘q, ot tezroq. | Нет, лошадь быстрее.
q Which is the biggest animal in the world? | The blue whale.
q How many legs has a spider got? | Eight.
q Is a wolf as fast as a horse? | No, a horse is faster.
q When do bats fly? | At night.
story The octopus who left
s In 2016 an octopus called Inky lived in an aquarium in New Zealand.
s He was very clever, and he always wanted to see new things.
s One night somebody did not close the top of his tank well.
s Inky climbed out and walked across the floor on his eight arms.
s Then he found a pipe in the floor.
s He was as big as a football, but an octopus has no bones, so he went into the pipe.
s The pipe was fifty metres long, and it went to the ocean.
s Nobody has seen Inky since then.
t Inky lived in New Zealand. | 1
f The top of the tank was closed well. | 3
f The pipe went to a river. | 7
c How long was the pipe? | fifty metres | eight metres / sixteen metres | 7
c Why could Inky go into the pipe? | He has no bones. | He was very small. / He was very fast. | 6
== microscope | Maktabda | В школе | At school
w Fanlar | Предметы | School subjects
+ other | n | science | естествознание | tabiiy fanlar | We grow plants in our science lesson. | На естествознании мы выращиваем растения. | Tabiiy fanlar darsida o‘simlik o‘stiramiz.
+ other | n | maths | математика | matematika | Maths is my favourite subject. | Математика — мой любимый предмет. | Matematika — eng sevimli fanim.
+ other | n | history | история | tarix | In history we read about Amir Temur. | На истории мы читаем об Амире Темуре. | Tarix darsida Amir Temur haqida o‘qiymiz.
+ other | n | geography | география | geografiya | We use maps in geography. | На географии мы пользуемся картами. | Geografiyada xaritadan foydalanamiz.
+ other | n | PE | физкультура | jismoniy tarbiya | We play basketball in PE. | На физкультуре мы играем в баскетбол. | Jismoniy tarbiyada basketbol o‘ynaymiz.
+ other | n | art | рисование, искусство | tasviriy san’at | I painted a horse in art. | На рисовании я нарисовал лошадь. | Tasviriy san’at darsida ot chizdim.
w Dars va qoidalar | Уроки и правила | Lessons and rules
+ clothes | n | uniform | школьная форма | maktab formasi | Our uniform is dark blue. | Наша форма тёмно-синяя. | Formamiz to‘q ko‘k rangda.
+ other | n | dictionary | словарь | lug‘at | Look it up in the dictionary. | Посмотри это слово в словаре. | Buni lug‘atdan qara.
+ other | n | microscope | микроскоп | mikroskop | We looked at a leaf under the microscope. | Мы рассматривали лист под микроскопом. | Bargni mikroskopda ko‘rdik.
- other | n | exam | экзамен | imtihon | The exam was not difficult. | Экзамен был нетрудным. | Imtihon qiyin emas edi.
- other | n | mark | оценка | baho | She got a good mark in English. | Она получила хорошую оценку по английскому. | U ingliz tilidan yaxshi baho oldi.
- other | n | mistake | ошибка | xato | There is one mistake in this sentence. | В этом предложении одна ошибка. | Bu gapda bitta xato bor.
x science/microscope
grammar I have to wear a uniform
uz Qoida yoki sharoit tufayli shart bo‘lsa — **have to / has to**: **We have to wear a uniform. She has to get up early.**
uz Shart emas — **don’t / doesn’t have to**: **I don’t have to go to school on Sunday.**
uz Farqi: **mustn’t** — mumkin emas, **don’t have to** — shart emas.
ru Если нужно по правилам или обстоятельствам, — **have to / has to**: **We have to wear a uniform. She has to get up early.**
ru Не обязательно — **don’t / doesn’t have to**: **I don’t have to go to school on Sunday.**
ru Разница: **mustn’t** — нельзя, **don’t have to** — не обязательно.
en When a rule or a situation makes it necessary: **have to / has to**: **We have to wear a uniform. She has to get up early.**
en When it is not necessary: **don’t / doesn’t have to**: **I don’t have to go to school on Sunday.**
en Compare: **mustn’t** is not allowed, **don’t have to** is not necessary.
g We ____ to wear a uniform at school. | have | must / has | Maktabda forma kiyishimiz kerak. | В школе мы должны носить форму.
g She ____ to do her homework now. | has | have / must | U hozir uy vazifasini qilishi kerak. | Ей сейчас нужно делать уроки.
g It’s Sunday, so I ____ have to get up early. | don’t | doesn’t / mustn’t | Yakshanba, shuning uchun erta turishim shart emas. | Воскресенье, поэтому мне не нужно рано вставать.
g ____ you have to learn it by heart? | Do | Does / Are | Buni yod olishing kerakmi? | Тебе нужно учить это наизусть?
G He ____ have to take the exam again. | doesn’t | don’t / isn’t | U imtihonni qayta topshirishi shart emas. | Ему не нужно сдавать экзамен снова.
G I have to ____ English every day. | practise | practising / practised | Har kuni ingliz tilini mashq qilishim kerak. | Мне нужно каждый день заниматься английским.
o We have to be quiet here. | Bu yerda jim bo‘lishimiz kerak. | Здесь мы должны вести себя тихо.
o Do you have to wear a uniform? | Forma kiyishing shartmi? | Тебе нужно носить форму?
o She does not have to help me. | U menga yordam berishi shart emas. | Она не обязана мне помогать.
talk What’s your favourite subject?
p What’s your favourite subject? | Eng sevimli faning qaysi? | Какой твой любимый предмет?
p Science! We do experiments. | Tabiiy fanlar! Tajribalar qilamiz. | Естествознание! Мы делаем опыты.
p Do you have to wear a uniform? | Forma kiyishing shartmi? | Тебе нужно носить форму?
p Yes, every day except Saturday. | Ha, shanbadan boshqa har kuni. | Да, каждый день, кроме субботы.
p Have you got any exams this week? | Bu hafta imtihonlaring bormi? | На этой неделе есть экзамены?
p Yes, maths on Thursday. | Ha, payshanba kuni matematika. | Да, математика в четверг.
q What’s your favourite subject? | Science, because we do experiments.
q Do you have to wear a uniform? | Yes, every day.
q When is your maths exam? | On Thursday morning.
q What mark did you get? | I got five!
story The best excuse
s Mr Karimov is our history teacher, and we have to do homework for every lesson.
s On Monday Otabek did not have his homework.
s “My dog ate it,” he said.
s “Dogs don’t eat paper, Otabek,” said Mr Karimov. “You have to write it again.”
s On Tuesday there was a knock at the door.
s Otabek’s mother was there, and she had a big brown dog with her.
s The dog walked to the teacher’s desk, saw thirty notebooks… and ate one!
s Now Mr Karimov always puts our notebooks on the top shelf.
t Mr Karimov teaches history. | 1
f The dog was small and white. | 6
f Mr Karimov believed Otabek on Monday. | 4
c Who came to school on Tuesday? | Otabek’s mother and the dog | Otabek’s father / a new teacher | 6
c Where are the notebooks now? | on the top shelf | in the bin / on the desk | 8
== detective | Izquvar | Детектив | The detective
w Kim qildi? | Кто это сделал? | Who did it?
+ people | n | detective | детектив | izquvar | The detective asked many questions. | Детектив задал много вопросов. | Izquvar ko‘p savol berdi.
+ people | n | thief | вор | o‘g‘ri | The thief ran out of the bank. | Вор выбежал из банка. | O‘g‘ri bankdan yugurib chiqdi.
+ other | n | footprint | след ноги | oyoq izi | There was a footprint in the snow. | На снегу был след. | Qorda oyoq izi bor edi.
+ other | n | magnifying glass | лупа | lupa | He looked at the letter with a magnifying glass. | Он рассматривал письмо в лупу. | U xatga lupa bilan qaradi.
+ other | n | ring | кольцо | uzuk | Her gold ring was on the table. | Её золотое кольцо было на столе. | Oltin uzugi stolda edi.
+ other | n | safe | сейф | seyf | The money was in the safe. | Деньги были в сейфе. | Pul seyfda edi.
w Iz bo‘ylab | По следу | On the trail
+ other | n | money | деньги | pul | She has got enough money. | У неё достаточно денег. | Uning puli yetarli.
+ actions | v | hide | прятать, прятаться | yashirmoq, yashirinmoq | The children hide behind the tree. | Дети прячутся за деревом. | Bolalar daraxt orqasiga yashirinadi.
+ actions | v | follow | следовать | ergashmoq | Follow me, please! | Идите за мной, пожалуйста! | Iltimos, menga ergashing!
+ actions | v | steal | красть | o‘g‘irlamoq | Foxes sometimes steal eggs. | Лисы иногда крадут яйца. | Tulkilar ba’zan tuxum o‘g‘irlaydi.
- actions | v | find | находить | topmoq | I can’t find my keys. | Я не могу найти ключи. | Kalitlarimni topa olmayapman.
- other | n | clue | улика, подсказка | dalil | The detective found a new clue. | Детектив нашёл новую улику. | Izquvar yangi dalil topdi.
x thief/steal thief/money money/safe steal/money detective/magnifying-glass follow/footprint steal/safe detective/follow hide/steal
grammar the man who, the place where
uz Kim haqida gapirayotganimizni **who** bilan aniqlashtiramiz: **This is the man who found the ring.**
uz Narsa bilan — **which** yoki **that**: **This is the key which opens the safe.**
uz Joy bilan — **where**: **This is the house where the thief lived.**
ru О человеке уточняем с **who**: **This is the man who found the ring.**
ru О предмете — с **which** или **that**: **This is the key which opens the safe.**
ru О месте — с **where**: **This is the house where the thief lived.**
en For a person use **who**: **This is the man who found the ring.**
en For a thing use **which** or **that**: **This is the key which opens the safe.**
en For a place use **where**: **This is the house where the thief lived.**
g That’s the woman ____ lost her ring. | who | which / where | Uzugini yo‘qotgan ayol shu. | Это женщина, которая потеряла кольцо.
g This is the room ____ they found the clue. | where | who / which | Dalil topilgan xona shu. | Это комната, где нашли улику.
g Here is the key ____ opens the safe. | which | who / where | Seyfni ochadigan kalit mana shu. | Вот ключ, который открывает сейф.
g The boy ____ is standing there saw everything. | who | which / where | Anavi yerda turgan bola hammasini ko‘rgan. | Мальчик, который стоит там, всё видел.
G A library is a place ____ you can read. | where | which / who | Kutubxona — kitob o‘qish mumkin bo‘lgan joy. | Библиотека — это место, где можно читать.
G A detective is a person ____ finds thieves. | who | where / which | Izquvar — o‘g‘rilarni topadigan odam. | Детектив — это человек, который находит воров.
o This is the man who saw it. | Buni ko‘rgan odam shu. | Это человек, который это видел.
o Is this the house where you live? | Sen yashaydigan uy shumi? | Это дом, где ты живёшь?
o I know the girl who won. | G‘olib bo‘lgan qizni taniyman. | Я знаю девочку, которая победила.
talk Asking questions
p Where were you at nine o’clock? | Soat to‘qqizda qayerda edingiz? | Где вы были в девять часов?
p I was at home. I was watching TV. | Uyda edim. Televizor ko‘rayotgan edim. | Я был дома. Я смотрел телевизор.
p Did you see anyone in the garden? | Bog‘da kimnidir ko‘rdingizmi? | Вы видели кого-нибудь в саду?
p Yes, a tall man who had a big bag. | Ha, katta sumkali baland bo‘yli odamni. | Да, высокого мужчину с большой сумкой.
p Where did he go? | U qayerga ketdi? | Куда он пошёл?
p He ran to the bus stop. | Bekatga yugurdi. | Он побежал к остановке.
q Where were you at nine o’clock? | I was at home.
q What did the man look like? | He was tall and had a beard.
q Where did he go? | He ran to the bus stop.
q What did the thief take? | A gold ring and some money.
story The case of the gold ring
s Mrs Olimova could not find her gold ring.
s “It was on the table near the window!” she told her grandson Asad, who wanted to be a detective.
s Asad took his magnifying glass and looked at the table.
s The window was open, and there was a small black feather next to it.
s “Grandma, I know the thief,” he said. “He can fly, and he likes shiny things.”
s He climbed the tall tree which stood in the garden.
s There was a nest there with a coin, a spoon and the gold ring.
s The bird sat on the roof and watched him angrily.
t The ring was near the window. | 2
f Asad found a white feather. | 4
f The nest was on the roof. | 6
c Who took the ring? | a bird | a tall man / a cat | 5
c What else was in the nest? | a coin and a spoon | a key and a pen / a watch | 7
== scientist | Kelajak kasblari | Профессии будущего | Jobs of the future
w Kim bo‘laman? | Кем я стану? | Who will I be?
+ people | n | scientist | учёный | olim | The scientist works in a laboratory. | Учёный работает в лаборатории. | Olim laboratoriyada ishlaydi.
+ people | n | engineer | инженер | muhandis | An engineer plans bridges. | Инженер проектирует мосты. | Muhandis ko‘prik loyihasini chizadi.
+ people | n | artist | художник | rassom | The artist painted our street. | Художник нарисовал нашу улицу. | Rassom ko‘chamizni chizdi.
+ people | n | actor | актёр | aktyor | The actor played a king. | Актёр сыграл короля. | Aktyor qirol rolini o‘ynadi.
+ people | n | journalist | журналист | jurnalist | The journalist writes about sport. | Журналист пишет о спорте. | Jurnalist sport haqida yozadi.
+ people | n | programmer | программист | dasturchi | My aunt is a programmer. | Моя тётя — программист. | Xolam — dasturchi.
w Ish | Работа | Work
+ other | n | office | офис | ofis | Her office is on the third floor. | Её офис на третьем этаже. | Uning ofisi uchinchi qavatda.
+ other | n | factory | завод, фабрика | zavod | They make cars in this factory. | На этом заводе делают машины. | Bu zavodda mashina ishlab chiqariladi.
+ actions | v | repair | чинить | ta’mirlamoq | Can you repair my bike? | Ты можешь починить мой велосипед? | Velosipedimni ta’mirlay olasanmi?
- actions | v | invent | изобретать | ixtiro qilmoq | I want to invent a flying car. | Я хочу изобрести летающую машину. | Men uchadigan mashina ixtiro qilmoqchiman.
- actions | v | earn | зарабатывать | pul topmoq | Pilots earn a lot of money. | Лётчики много зарабатывают. | Uchuvchilar ko‘p pul topadi.
- other | n | dream | мечта | orzu | My dream is to be a doctor. | Моя мечта — стать врачом. | Orzuim — shifokor bo‘lish.
x programmer/office engineer/factory
grammar If you study, you will …
uz Shart va natija: **if** + hozirgi zamon, ikkinchi qismda **will**: **If you study, you will pass the exam.**
uz **if** dan keyin **will** ishlatilmaydi: ~~If it will rain~~ emas, **If it rains**.
uz Tartibini almashtirsa ham bo‘ladi: **I will help you if you ask me.**
ru Условие и результат: **if** + настоящее время, во второй части **will**: **If you study, you will pass the exam.**
ru После **if** нет **will**: не ~~If it will rain~~, а **If it rains**.
ru Части можно поменять местами: **I will help you if you ask me.**
en A condition and its result: **if** + present, then **will**: **If you study, you will pass the exam.**
en There is no **will** after **if**: not ~~If it will rain~~ but **If it rains**.
en The parts can change places: **I will help you if you ask me.**
g If you work hard, you ____ be a great scientist. | will | are / do | Ko‘p mehnat qilsang, buyuk olim bo‘lasan. | Если будешь много работать, станешь великим учёным.
g If it ____ tomorrow, we will stay at home. | rains | will rain / rained | Ertaga yomg‘ir yog‘sa, uyda qolamiz. | Если завтра пойдёт дождь, мы останемся дома.
g I will help you if you ____ me. | ask | will ask / asked | Mendan so‘rasang, yordam beraman. | Я помогу тебе, если ты меня попросишь.
g What will you do if you ____ the bus? | miss | will miss / missing | Avtobusga kech qolsang, nima qilasan? | Что ты сделаешь, если опоздаешь на автобус?
G If she learns English, she ____ travel more. | will | does / is | Ingliz tilini o‘rgansa, u ko‘proq sayohat qiladi. | Если она выучит английский, она будет больше путешествовать.
G If you ____ too much, you will feel ill. | eat | will eat / ate | Juda ko‘p yesang, o‘zingni yomon his qilasan. | Если съешь слишком много, тебе станет плохо.
o If Temur studies, he will win. | Temur o‘qisa, g‘olib bo‘ladi. | Если Темур будет учиться, он победит.
o I will be an engineer one day. | Bir kun kelib muhandis bo‘laman. | Однажды я стану инженером.
o We will go if it is sunny. | Havo ochiq bo‘lsa, boramiz. | Мы пойдём, если будет солнечно.
talk What will you be?
p What’s your dream job? | Orzuingdagi kasb qaysi? | Какая профессия — твоя мечта?
p I want to be an engineer. | Muhandis bo‘lishni xohlayman. | Я хочу стать инженером.
p Then you’ll have to be good at maths. | Unda matematikani yaxshi bilishing kerak bo‘ladi. | Тогда тебе нужно хорошо знать математику.
p I know. If I study hard, I’ll build bridges. | Bilaman. Yaxshi o‘qisam, ko‘priklar quraman. | Знаю. Если буду хорошо учиться, буду строить мосты.
p Will you build one to my house? | Mening uyimga ham qurasanmi? | Построишь один к моему дому?
p Of course! | Albatta! | Конечно!
q What’s your dream job? | I want to be an engineer.
q What will you do if it rains? | I’ll stay at home and read.
q Where does a programmer work? | In an office or at home.
q Can you repair my phone? | If you give it to me, I’ll try.
story The time letter
s When Gulnora was ten, her teacher said, “Write a letter to yourself. You will open it in fifteen years.”
s Gulnora wrote: “Dear Gulnora, I hope you are a famous scientist. If you are not, don’t be sad.”
s “If you still like frogs, everything will be all right.”
s She put the letter in a box and forgot about it.
s Fifteen years later the teacher sent it to her.
s Gulnora opened it at work, between two microscopes.
s On her desk there was a photo of a small green frog which she had found in the mountains.
s Nobody had seen a frog like that before, so now it has her name.
f Gulnora was fifteen when she wrote the letter. | 1
t Gulnora is a scientist now. | 6
f Many people knew about this frog before. | 8
c Who told her to write the letter? | her teacher | her mother / her friend | 1
c Where did she find the frog? | in the mountains | in a box / at school | 7
`)
}
