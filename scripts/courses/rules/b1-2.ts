/** English B1, units 6–10: guesses, reported speech, make and let, polite questions, arrangements and linking words. */
import { units } from './plan'

export const B1_2 = units(`
== telescope | Aniqmi yoki taxminmi? | Точно или наверное? | Sure or not?
w Sirlar | Загадки | Mysteries
+ n | mystery | тайна | sir, jumboq | The lost ship is still a mystery. | Пропавший корабль до сих пор тайна. | Yo‘qolgan kema hamon jumboq. | «Mister X» — kimligi noma’lum: sir. | «Мистер Икс» — кто он? Мистика и тайна.
+ v | guess | догадываться, угадывать | taxmin qilmoq | Can you guess my age? | Можешь угадать мой возраст? | Yoshimni topa olasanmi? | «Ges» — «gap esa…»: aniq bilmay aytilgan gap. | «Гесс» — «гость»: в дверь стучат — угадай, кто гость.
+ a | obvious | очевидный | ravshan, aniq | The answer is obvious. | Ответ очевиден. | Javob ravshan. | ob + vi (video, ko‘rish): ko‘z oldida turibdi. | vi — видеть: очевидно = видно очами.
+ a | curious | любопытный | qiziquvchan | Cats are curious animals. | Кошки — любопытные животные. | Mushuklar qiziquvchan jonivorlar. | «Kyurious» — Mariya Kyuri: qiziquvchanligi tufayli kashfiyot qilgan. | Как Мария Кюри: она была любопытной и сделала открытие.
+ v | exist | существовать | mavjud bo‘lmoq | Do aliens really exist? | Инопланетяне правда существуют? | O‘zga sayyoraliklar rostdan ham mavjudmi? | exit (chiqish) — s siz; exist — s bor, demak, «bor». | В exit буквы s нет — вышел. В exist s есть — значит, существует.
w Qobiliyat | Способности | Abilities
+ n | ability | способность | qobiliyat | She has the ability to learn fast. | У неё есть способность быстро учиться. | Unda tez o‘rganish qobiliyati bor. | able (qodir) → ability: qodirlik. | able (способный) → ability: способность.
+ v | manage to | суметь | uddasidan chiqmoq | How did you manage to find it? | Как тебе удалось это найти? | Buni topishning uddasidan qanday chiqding? | «Menejer» — hamma ishni eplaydigan odam. | «Менеджер» — тот, кто сумеет всё уладить.
+ v | solve | решать (задачу) | yechmoq, hal qilmoq | I can’t solve this puzzle. | Я не могу решить эту головоломку. | Bu jumboqni yecha olmayapman. | «Solv» — tuz (salt) suvda eriydi: muammo ham «erib» ketadi. | Как растворить (dissolve): проблема растворилась — решена.
+ a | brilliant | блестящий | ajoyib, porloq | What a brilliant idea! | Какая блестящая идея! | Qanday ajoyib fikr! | «Brilliant» tosh: porlaydi — ajoyib. | «Бриллиант»: идея сверкает, как камень.
+ n | attempt | попытка | urinish | He passed at the second attempt. | Он сдал со второй попытки. | U ikkinchi urinishda o‘tdi. | «Attempt» — «a, temp!»: tempni oshir va urinib ko‘r. | Внутри «темп»: набери темп и попробуй.
rule Must be, might be, can’t be
pic **Izquvarning ishonch o‘lchagichi.** 100 % «ha» — **must be** (aniq shunday). 50 % — **might / could be** (balki). 0 % — **can’t be** (bo‘lishi mumkin emas). «Yo‘q» uchun mustn’t emas! | **Шкала уверенности детектива.** 100 % «да» — **must be** (точно). 50 % — **might / could be** (может быть). 0 % — **can’t be** (не может быть). Для «нет» — не mustn’t! | **A detective’s meter.** 100% “yes” — **must be**. 50% — **might / could be**. 0% — **can’t be**. For “no” it is not mustn’t!
uz Dalil bor, ishonamiz: **must + fe’l**: **His light is on. He must be at home.**
ru Есть доказательство, уверены: **must + глагол**: **His light is on. He must be at home.**
en There is a sign, we are sure: **must + verb**: **His light is on. He must be at home.**
uz Bilmaymiz, balki: **might / may / could + fe’l**: **She might be ill.**
ru Не знаем, может быть: **might / may / could + глагол**: **She might be ill.**
en We don’t know: **might / may / could + verb**: **She might be ill.**
uz Bo‘lishi mumkin emas: **can’t + fe’l**: **You’ve just eaten. You can’t be hungry.**
ru Не может быть: **can’t + глагол**: **You’ve just eaten. You can’t be hungry.**
en It is impossible: **can’t + verb**: **You’ve just eaten. You can’t be hungry.**
uz Hozir bo‘layotgan ish haqida: **must be + -ing**: **They must be sleeping.**
ru О том, что происходит сейчас: **must be + -ing**: **They must be sleeping.**
en About right now: **must be + -ing**: **They must be sleeping.**
ex You’ve been working all day. You must be tired. | Kun bo‘yi ishlading. Aniq charchagansan. | Ты работал весь день. Ты точно устал.
ex Take an umbrella. It might rain. | Soyabon ol. Yomg‘ir yog‘ishi mumkin. | Возьми зонт. Может пойти дождь.
ex That can’t be Tom. He’s in Canada. | Bu Tom bo‘lishi mumkin emas. U Kanadada. | Это не может быть Том. Он в Канаде.
no She mustn’t be his sister. They look so different. | She can’t be his sister. They look so different. | «Bo‘lishi mumkin emas» — **can’t be**. | «Не может быть» — **can’t be**. | “It is impossible” is **can’t be**.
no He might to know the answer. | He might know the answer. | **might** dan keyin **to** yo‘q. | После **might** нет **to**. | No **to** after **might**.
g They have three houses. They ____ be rich. | must | can’t / mustn’t | Ularning uchta uyi bor. Ular aniq boy. | У них три дома. Они точно богатые.
g I’m not sure where Anna is. She ____ be in the garden. | might | must / can’t | Anna qayerdaligini aniq bilmayman. Balki bog‘dadir. | Не знаю точно, где Анна. Может быть, в саду.
g It ____ be five o’clock already! We’ve just started. | can’t | must / may to | Soat besh bo‘lishi mumkin emas! Endi boshladik-ku. | Не может быть, что уже пять! Мы же только начали.
g Listen! The neighbours must ____ a party. | be having | having / to have | Quloq sol! Qo‘shnilar aniq bazm qilyapti. | Слышишь? У соседей точно вечеринка.
G Nobody is answering. They ____ be out. | must | can’t / must to | Hech kim javob bermayapti. Ular aniq uyda yo‘q. | Никто не отвечает. Их точно нет дома.
G You ____ be serious! That’s a crazy price. | can’t | must / mustn’t | Hazillashyapsan-ku! Bu aqldan ozgan narx. | Ты шутишь! Это безумная цена.
o The answer must be obvious to everyone. | Javob hammaga aniq bo‘lsa kerak. | Ответ, должно быть, очевиден всем.
o There might be life on other planets. | Boshqa sayyoralarda hayot bo‘lishi mumkin. | На других планетах может быть жизнь.
rule Could, was able to and managed to
pic **Suzish.** **could** — suzishni **bilardim** (umuman qodir). **was able to / managed to** — o‘sha kuni bo‘ronda **suzib chiqdim** (bir marta uddaladim). | **Плавание.** **could** — я **умел** плавать (вообще). **was able to / managed to** — в тот день в шторм я **сумел** доплыть (один раз получилось). | **Swimming.** **could** — I **knew how** to swim (in general). **was able to / managed to** — that day, in a storm, I **did it** (one time).
uz Umumiy qobiliyat, o‘tmish: **could**: **I could read when I was four.**
ru Умел вообще, в прошлом: **could**: **I could read when I was four.**
en A general ability in the past: **could**: **I could read when I was four.**
uz Bir marta uddalash: **was / were able to** yoki **managed to**: **We managed to escape.**
ru Получилось один раз: **was / were able to** или **managed to**: **We managed to escape.**
en Success on one occasion: **was / were able to** or **managed to**: **We managed to escape.**
uz «Uddalay olmadim» — **couldn’t** har doim to‘g‘ri: **I couldn’t open the door.**
ru «Не смог» — **couldn’t** подходит всегда: **I couldn’t open the door.**
en “I failed” — **couldn’t** always works: **I couldn’t open the door.**
uz Boshqa zamonlarda **can** yo‘q, **be able to** bor: **will be able to, have been able to**.
ru В других временах вместо **can** — **be able to**: **will be able to, have been able to**.
en Other tenses have no **can**, only **be able to**: **will be able to, have been able to**.
ex My aunt could speak five languages. | Xolam besh tilda gaplasha olardi. | Моя тётя умела говорить на пяти языках.
ex The door was locked, but we managed to get in. | Eshik qulf edi, lekin biz kirishning uddasidan chiqdik. | Дверь была заперта, но нам удалось войти.
ex You will be able to drive next year. | Kelasi yil mashina hayday olasan. | В следующем году ты сможешь водить машину.
no You will can see the sea from here. | You will be able to see the sea from here. | **will** va **can** birga kelmaydi. | **will** и **can** вместе не бывают. | **will** and **can** never go together.
no He managed solving the problem. | He managed to solve the problem. | **manage** — **to** bilan. | **manage** — с **to**. | **manage** takes **to**.
g When I was ten, I ____ swim very well. | could | can / managed | O‘n yoshimda juda yaxshi suza olardim. | Когда мне было десять, я очень хорошо плавал.
g The fire was big, but everyone ____ escape. | was able to | could to / can | Yong‘in katta edi, lekin hamma qochib chiqa oldi. | Пожар был большой, но все смогли выбраться.
g I looked everywhere, but I ____ find my glasses. | couldn’t | managed to / can’t to | Hamma joyni qaradim, lekin ko‘zoynagimni topa olmadim. | Я везде искал, но не смог найти очки.
g One day people will ____ live on Mars. | be able to | can / could | Bir kun odamlar Marsda yashay oladi. | Когда-нибудь люди смогут жить на Марсе.
G She has never ____ to whistle. | been able | could / be able | U hech qachon hushtak chala olmagan. | Она никогда не умела свистеть.
G After three attempts they ____ to start the car. | managed | could / were able | Uch urinishdan keyin mashinani o‘t oldirishdi. | После трёх попыток им удалось завести машину.
o He could play the piano at five. | U besh yoshida pianino chala olardi. | В пять лет он умел играть на пианино.
o I managed to solve the mystery myself. | Jumboqni o‘zim yechishning uddasidan chiqdim. | Мне самому удалось разгадать тайну.
story The light on the hill
s Every night at ten, a small light moved slowly across the hill.
s “It must be a ghost,” said Aziz, who was only seven.
s “It can’t be a ghost. Ghosts don’t exist,” said his sister Lola. “It might be a thief.”
br
s They were too curious to sleep, so they decided to follow it.
s It was dark, and they couldn’t see the path, but they managed to reach the top.
s There they found their old maths teacher with a lamp and a telescope.
s “You must be cold,” he said, and he gave them tea.
s That night they were able to see the rings of Saturn.
t Aziz thought it was a ghost. | 2
f Lola was sure it was a thief. | 3
f They could see the path clearly. | 5
c Who was on the hill? | a teacher | a thief / nobody | 6
c What did they see that night? | Saturn | a ghost / Mars | 8
== newspaper | U nima dedi? | Что он сказал? | What did they say?
w Yangiliklar | Новости | News
+ v | announce | объявлять | e’lon qilmoq | They will announce the winner today. | Сегодня объявят победителя. | Bugun g‘olibni e’lon qilishadi. | «Anons» — e’lon, xabar. | «Анонс» — объявление о том, что будет.
+ n | headline | заголовок | sarlavha | The headline was in huge letters. | Заголовок был огромными буквами. | Sarlavha ulkan harflarda edi. | head (bosh) + line (qator): matnning boshidagi qator. | head (голова) + line (строка): строка во главе статьи.
+ n | rumour | слух | mish-mish | It is only a rumour. | Это всего лишь слух. | Bu shunchaki mish-mish. | «Rumor» — «rum» (xona)dan xonaga yurgan gap. | «Румор» похоже на «юмор»: слух, как шутка, быстро разлетается.
+ v | admit | признавать | tan olmoq | He had to admit his mistake. | Ему пришлось признать ошибку. | U xatosini tan olishga majbur bo‘ldi. | ad + mit: chiptada «Admit one» — bir kishini kiritish. Haqiqatni ichkariga kiritasan. | На билете «Admit one» — впустить одного. Признать — впустить правду.
+ v | warn | предупреждать | ogohlantirmoq | I must warn you about the dog. | Должен предупредить вас о собаке. | Sizni it haqida ogohlantirishim kerak. | «Warning!» — kompyuterdagi sariq uchburchak. | «Warning!» — жёлтый треугольник на экране.
w Muloqot | Общение | Talking
+ v | mention | упоминать | tilga olmoq | Don’t mention it to Mum. | Не упоминай об этом при маме. | Buni oyimning oldida tilga olma. | ment — aql (mental): xayolga kelganini aytib o‘tish. | ment — ум (менталитет): пришло на ум — упомянул.
+ v | explain | объяснять | tushuntirmoq | Can you explain this word to me? | Можешь объяснить мне это слово? | Bu so‘zni menga tushuntira olasanmi? | plain — tekis, sodda: murakkabni tekislab berish. | plain — ровный, простой: сделать сложное простым.
+ v | deny | отрицать | inkor etmoq | They deny everything. | Они всё отрицают. | Ular hammasini inkor qilyapti. | «Dinay» — «di-NO-y»: ichida «no» yashiringan. | «Динай»: звучит как «де — най (нет)»: отрицать.
+ n | conversation | разговор | suhbat | We had a long conversation. | У нас был долгий разговор. | Uzoq suhbatlashdik. | «Converse» krossovkasi doim juft: suhbatda ham ikki kishi kerak. | Кеды Converse всегда парой: для разговора тоже нужны двое.
+ a | rude | грубый | qo‘pol | It is rude to interrupt. | Перебивать — грубо. | Gapni bo‘lish qo‘pollik. | «Rud» — «ruda» (ma’dan): ishlanmagan, dag‘al. | «Руда»: необработанный, грубый камень.
rule He said that …
pic **Bir qadam orqaga.** Birovning gapini yetkazayotganda fe’l **bir zina pastga** tushadi: am → was, will → would, can → could. Go‘yo gap sizga kelguncha biroz eskirdi. | **Шаг назад.** Когда передаём чужие слова, глагол спускается **на ступеньку в прошлое**: am → was, will → would, can → could. Пока слова дошли до вас, они чуть «постарели». | **One step back.** When you pass on someone’s words, the verb goes **one step into the past**: am → was, will → would, can → could. The words grew a little older on their way to you.
uz **say** — kimga aytilgani shart emas; **tell** — albatta kimga: **He said … / He told me …**
ru **say** — без «кому»; **tell** — обязательно «кому»: **He said … / He told me …**
en **say** — no person needed; **tell** — always a person: **He said … / He told me …**
uz Bir qadam orqaga: **am/is → was, do → did, did → had done, will → would, can → could**.
ru Шаг назад: **am/is → was, do → did, did → had done, will → would, can → could**.
en One step back: **am/is → was, do → did, did → had done, will → would, can → could**.
uz Kishi va vaqt ham o‘zgaradi: **I → he/she, my → his/her, tomorrow → the next day, here → there**.
ru Меняются лица и время: **I → he/she, my → his/her, tomorrow → the next day, here → there**.
en People and times change too: **I → he/she, my → his/her, tomorrow → the next day, here → there**.
ex “I am tired.” → He said that he was tired. | «Charchadim». → U charchaganini aytdi. | «Я устал». → Он сказал, что устал.
ex “I will call you.” → She told me she would call me. | «Senga qo‘ng‘iroq qilaman». → U menga qo‘ng‘iroq qilishini aytdi. | «Я тебе позвоню». → Она сказала, что позвонит мне.
ex “We can’t swim.” → They said they couldn’t swim. | «Biz suza olmaymiz». → Ular suza olmasliklarini aytishdi. | «Мы не умеем плавать». → Они сказали, что не умеют плавать.
no He said me that he was busy. | He told me that he was busy. | «Menga» bo‘lsa — **told me**. | Если есть «мне» — **told me**. | With a person use **told me**.
no She said that she will come. She came late. | She said that she would come. She came late. | Bir qadam orqaga: **would**. | Шаг назад: **would**. | One step back: **would**.
group say : something, that it was late, hello, a few words
group tell : me, the truth, a story, him
g Anna ____ us that she was moving. | told | said / spoke | Anna bizga ko‘chayotganini aytdi. | Анна сказала нам, что переезжает.
g “I live alone.” He said that he ____ alone. | lived | lives always / had living | U yolg‘iz yashashini aytdi. | Он сказал, что живёт один.
g “I can help.” She said she ____ help. | could | can to / will | U yordam bera olishini aytdi. | Она сказала, что может помочь.
g “We have finished.” They told me they ____ finished. | had | have been / were | Ular menga tugatganlarini aytishdi. | Они сказали мне, что закончили.
G “I’ll be there tomorrow.” He said he would be there ____. | the next day | yesterday / the last day | U ertasi kuni u yerda bo‘lishini aytdi. | Он сказал, что будет там на следующий день.
G She ____ that the film was great. | said | told / said me | U film ajoyib ekanini aytdi. | Она сказала, что фильм отличный.
o Ali said that he had lost his job. | Ali ishidan ayrilganini aytdi. | Али сказал, что потерял работу.
o They announced that the match was cancelled. | Ular o‘yin bekor qilinganini e’lon qilishdi. | Они объявили, что матч отменён.
rule She asked if … He told me to …
pic **Pochtachi.** Savolni yetkazganda u **savol belgisini olib tashlaydi**: so‘z tartibi oddiy gapdagidek. «Ha/yo‘q» savoliga — **if** markasi. Buyruqqa esa **to** markasi yopishtiriladi. | **Почтальон.** Передавая вопрос, он **снимает знак вопроса**: порядок слов как в обычном предложении. На вопрос «да/нет» клеит марку **if**, а на просьбу или приказ — марку **to**. | **The postman.** When he brings a question, he **takes off the question mark**: the word order is ordinary. On a yes/no question he puts the stamp **if**; on an order or a request, the stamp **to**.
uz Savol so‘zi bor: **“Where do you live?” → She asked me where I lived.**
ru Есть вопросительное слово: **“Where do you live?” → She asked me where I lived.**
en With a question word: **“Where do you live?” → She asked me where I lived.**
uz «Ha/yo‘q» savoli: **if**: **“Are you ready?” → He asked if I was ready.**
ru Вопрос «да/нет»: **if**: **“Are you ready?” → He asked if I was ready.**
en A yes/no question: **if**: **“Are you ready?” → He asked if I was ready.**
uz **do / does / did** yo‘qoladi — bu endi savol emas.
ru **do / does / did** исчезают — это уже не вопрос.
en **do / does / did** disappear — it is not a question any more.
uz Buyruq, iltimos: **told / asked + kimga + (not) to**: **She told us not to run.**
ru Приказ, просьба: **told / asked + кому + (not) to**: **She told us not to run.**
en An order or a request: **told / asked + person + (not) to**: **She told us not to run.**
ex She asked me what time it was. | U mendan soat nechaligini so‘radi. | Она спросила меня, который час.
ex He asked if we had met before. | U avval uchrashganmizmi, deb so‘radi. | Он спросил, встречались ли мы раньше.
ex The doctor told him to stay in bed. | Shifokor unga yotoqdan turmaslikni buyurdi. | Врач велел ему оставаться в постели.
no He asked me where did I work. | He asked me where I worked. | Savol tartibi yo‘q, **did** kerak emas. | Порядок не вопросный, **did** не нужен. | No question order, no **did**.
no She told me to not touch it. | She told me not to touch it. | Tartibi: **not to**. | Порядок: **not to**. | The order is **not to**.
g The police officer asked me ____ I had seen the accident. | if | that / do | Politsiyachi hodisani ko‘rganmisiz, deb so‘radi. | Полицейский спросил, видел ли я аварию.
g She wanted to know where ____. | I was from | was I from / from was I | U qayerdanligimni bilmoqchi edi. | Она хотела узнать, откуда я.
g Our teacher told us ____ in class. | not to talk | don’t talk / to not talking | O‘qituvchimiz darsda gaplashmasligimizni aytdi. | Учитель велел нам не разговаривать на уроке.
g He asked me ____ him my notes. | to give | give / that I give | U yozuvlarimni berishimni so‘radi. | Он попросил меня дать ему мои записи.
G They asked how much ____. | the ticket cost | did the ticket cost / cost the ticket | Ular chipta qancha turishini so‘rashdi. | Они спросили, сколько стоит билет.
G Mum ____ me to be home by nine. | told | said / explained | Oyim menga to‘qqizgacha uyda bo‘lishimni aytdi. | Мама велела мне быть дома к девяти.
o She asked me why I was laughing. | U nega kulayotganimni so‘radi. | Она спросила, почему я смеюсь.
o He warned us not to go there. | U bizni u yerga bormaslikdan ogohlantirdi. | Он предупредил нас не ходить туда.
story The rumour
s On Monday Madina told Sardor that she might get a kitten.
s Sardor told Dilshod that Madina had got a cat.
s Dilshod said to everyone that Madina’s cat was as big as a dog.
br
s By Thursday the whole school was talking about it.
s A small boy asked Madina if it was true that she lived with a tiger.
s She asked him who had told him that.
s He admitted that he had heard it in the canteen.
s On Friday the headline of the school newspaper said: “No tiger yet. Not even a kitten.”
t Madina wanted a kitten. | 1
f Madina got a dog. | 3
f The boy read about the tiger in the newspaper. | 7
c What did Sardor say? | Madina had got a cat. | Madina had a tiger. / Madina was ill. | 2
c Where did the boy hear the story? | in the canteen | at home / in class | 7
== chef | Ruxsat, majburlash, yoqtirish | Разрешить и заставить | Make, let and like
w Oilada | В семье | In the family
+ v | force | заставлять силой | majburlamoq | Nobody can force you to stay. | Никто не может заставить тебя остаться. | Seni qolishga hech kim majburlay olmaydi. | «Fors» — kuch: kuch bilan majburlash. | «Форс-мажор» — сила, которая заставляет.
+ v | encourage | поддерживать, ободрять | ruhlantirmoq | Good teachers encourage their students. | Хорошие учителя поддерживают учеников. | Yaxshi ustozlar o‘quvchilarni ruhlantiradi. | en + courage (jasorat): ichiga jasorat quyish. | en + courage (смелость): вложить смелость.
+ a | strict | строгий | qattiqqo‘l | My parents were quite strict. | Мои родители были довольно строгими. | Ota-onam ancha qattiqqo‘l edi. | «Strikt» — «striktli» (qat’iy) chiziq: undan chiqib bo‘lmaydi. | «Стрикт» звучит как «строг»: две первые буквы те же.
+ v | argue | спорить, ссориться | bahslashmoq | They argue about money. | Они спорят из-за денег. | Ular pul haqida bahslashadi. | «Argument» — bahsdagi dalil. Argue — dalil keltirib bahslashish. | «Аргумент» — довод в споре. Argue — спорить.
+ n | chore | домашняя обязанность | uy yumushi | Washing up is my least favourite chore. | Мытьё посуды — моя самая нелюбимая обязанность. | Idish yuvish — eng yoqtirmagan yumushim. | «Chor» — «chora yo‘q»: uy yumushini qilishga chora yo‘q. | «Чор» — «чёрт, опять посуда!»: домашние дела.
w His-tuyg‘u | Чувства | Feelings
+ v | can’t stand | терпеть не мочь | jini suymaslik | I can’t stand loud music. | Терпеть не могу громкую музыку. | Baland musiqani jinim suymaydi. | stand — tik turmoq: yonida tik tura olmayman, qochaman. | stand — стоять: даже стоять рядом не могу.
+ v | look forward to | с нетерпением ждать | intiqlik bilan kutmoq | We look forward to your visit. | Мы с нетерпением ждём вашего визита. | Tashrifingizni intiqlik bilan kutamiz. | look (qara) + forward (oldinga): oldinga qarab kutasan. | look (смотреть) + forward (вперёд): смотришь вперёд и ждёшь.
+ a | keen on | увлечённый | ishqiboz | He is keen on photography. | Он увлекается фотографией. | U fotografiyaga ishqiboz. | «Kino» — kinoga ishqiboz: keen on. | «Кин он» — «кино»: увлечён кино.
+ v | give up | бросать, сдаваться | tashlamoq, taslim bo‘lmoq | Never give up on your dreams. | Никогда не отказывайся от мечты. | Orzularingdan hech voz kechma. | give (ber) + up: qo‘llarni tepaga ko‘tarib, taslim bo‘lish. | give (отдать) + up (вверх): поднять руки вверх — сдаться.
+ a | annoyed | раздражённый | g‘ashi kelgan | She was annoyed with her brother. | Она была раздражена на брата. | Uning ukasidan g‘ashi kelgan edi. | «Annoy» — «a, no!»: yana shu tovush, g‘ashimga tegdi. | «Эннойд» — «а, ной!»: кто-то ноет, и это раздражает.
rule Make, let, help: no to!
pic **Uchta aka-uka to ni yoqtirmaydi**: **make** (majbur qiladi), **let** (ruxsat beradi), **help** (yordam beradi — u ba’zan ko‘nadi). Ularning uyiga fe’l **to siz** kiradi: make me **laugh**, let me **go**. | **Три брата не любят to**: **make** (заставляет), **let** (разрешает), **help** (помогает — он иногда уступает). К ним в дом глагол входит **без to**: make me **laugh**, let me **go**. | **Three brothers do not like to**: **make** (you have to), **let** (you may), **help** (gives a hand — he sometimes gives in). In their house the verb comes **without to**: make me **laugh**, let me **go**.
uz **make / let + kimni + fe’lning o‘zi**: **She made me cry. They let us stay.**
ru **make / let + кого + глагол без to**: **She made me cry. They let us stay.**
en **make / let + person + verb without to**: **She made me cry. They let us stay.**
uz Boshqa fe’llarda **to** bor: **allow, ask, tell, want, force, encourage + kimni + to**: **They allowed us to stay.**
ru У других глаголов **to** есть: **allow, ask, tell, want, force, encourage + кого + to**: **They allowed us to stay.**
en Other verbs take **to**: **allow, ask, tell, want, force, encourage + person + to**: **They allowed us to stay.**
uz «Men uning … ishini xohlayman» — **I want him to come**, «I want that he comes» emas.
ru «Я хочу, чтобы он пришёл» — **I want him to come**, а не «I want that he comes».
en Say **I want him to come**, not “I want that he comes”.
ex This film always makes me cry. | Bu film meni doim yig‘latadi. | Этот фильм всегда заставляет меня плакать.
ex Our coach doesn’t let us use phones. | Murabbiyimiz telefon ishlatishimizga ruxsat bermaydi. | Тренер не разрешает нам пользоваться телефонами.
ex They want me to study law. | Ular mening huquq o‘qishimni xohlaydi. | Они хотят, чтобы я изучал право.
no My mum made me to clean my room. | My mum made me clean my room. | **make** dan keyin **to** yo‘q. | После **make** нет **to**. | No **to** after **make**.
no I want that you help me. | I want you to help me. | **want + kimni + to**. | **want + кого + to**. | **want + person + to**.
group to siz ; Без to ; Without to : make, let, can, should
group to bilan ; С to ; With to : allow, want, ask, encourage
g My sister never lets me ____ her laptop. | use | to use / using | Opam noutbukini hech qachon ishlattirmaydi. | Сестра никогда не разрешает мне пользоваться её ноутбуком.
g The school doesn’t allow pupils ____ gum. | to chew | chew / chewing up | Maktab o‘quvchilarga saqich chaynashga ruxsat bermaydi. | Школа не разрешает ученикам жевать жвачку.
g That joke made everyone ____. | laugh | to laugh / laughed | Bu hazil hammani kuldirdi. | Эта шутка всех рассмешила.
g I’d like ____ me the truth. | you to tell | that you tell / you tell | Menga rostini aytishingni istardim. | Я бы хотел, чтобы ты сказал мне правду.
G The rain made us ____ at home. | stay | to stay / staying | Yomg‘ir bizni uyda qolishga majbur qildi. | Дождь заставил нас остаться дома.
G Her friends encouraged her ____ for the job. | to apply | apply / applying to | Do‘stlari uni ishga ariza topshirishga undadi. | Друзья убедили её подать заявку на работу.
o Please let me explain what happened. | Iltimos, nima bo‘lganini tushuntirishimga ruxsat bering. | Пожалуйста, позвольте объяснить, что случилось.
o His strict father made him do chores. | Qattiqqo‘l otasi unga uy yumushlarini qildirardi. | Строгий отец заставлял его делать домашние дела.
rule Good at drawing, tired of waiting
pic **Predlog — magnit**: unga yopishgan fe’l doim **-ing** kiyadi: good **at** draw**ing**, tired **of** wait**ing**. Ayyor magnit — **look forward to**: bu yerdagi **to** ham predlog, demak — **-ing**. | **Предлог — магнит**: прилипший к нему глагол всегда надевает **-ing**: good **at** draw**ing**, tired **of** wait**ing**. Хитрый магнит — **look forward to**: здесь **to** тоже предлог, значит — **-ing**. | **A preposition is a magnet**: a verb that sticks to it always wears **-ing**: good **at** draw**ing**, tired **of** wait**ing**. A tricky one is **look forward to**: this **to** is a preposition too, so — **-ing**.
uz Sifat + predlog: **good at, interested in, keen on, afraid of, tired of** + **-ing**.
ru Прилагательное + предлог: **good at, interested in, keen on, afraid of, tired of** + **-ing**.
en Adjective + preposition: **good at, interested in, keen on, afraid of, tired of** + **-ing**.
uz Fe’l + predlog: **think of, dream of, look forward to, give up** + **-ing**.
ru Глагол + предлог: **think of, dream of, look forward to, give up** + **-ing**.
en Verb + preposition: **think of, dream of, look forward to, give up** + **-ing**.
uz **before, after, without, instead of** + **-ing**: **He left without saying goodbye.**
ru **before, after, without, instead of** + **-ing**: **He left without saying goodbye.**
en **before, after, without, instead of** + **-ing**: **He left without saying goodbye.**
uz Gap boshida ham **-ing** ot bo‘la oladi: **Swimming is fun.**
ru В начале предложения **-ing** — это существительное: **Swimming is fun.**
en At the start of a sentence **-ing** works as a noun: **Swimming is fun.**
ex I’m looking forward to seeing you. | Sen bilan ko‘rishishni intiqlik bilan kutyapman. | С нетерпением жду встречи с тобой.
ex Wash your hands before eating. | Ovqatdan oldin qo‘lingni yuv. | Мой руки перед едой.
ex Learning a language takes time. | Til o‘rganish vaqt oladi. | Чтобы выучить язык, нужно время.
no She is good at sing. | She is good at singing. | Magnit **at** — **-ing**. | Магнит **at** — **-ing**. | The magnet **at** takes **-ing**.
no I look forward to hear from you. | I look forward to hearing from you. | Bu **to** — predlog. | Это **to** — предлог. | This **to** is a preposition.
g Are you interested ____ learning Chinese? | in | on / at | Xitoy tilini o‘rganishga qiziqasizmi? | Вам интересно учить китайский?
g He left the shop without ____. | paying | to pay / pay | U do‘kondan pul to‘lamay chiqib ketdi. | Он вышел из магазина, не заплатив.
g We are tired of ____ the same food. | eating | eat / to eat | Bir xil ovqat yeyishdan charchadik. | Мы устали есть одну и ту же еду.
g ____ too much sugar is bad for you. | Eating | Eat / Eaten | Ko‘p shakar yeyish zararli. | Есть слишком много сахара вредно.
G My father gave up ____ ten years ago. | smoking | to smoke / smoke | Otam chekishni o‘n yil oldin tashlagan. | Мой отец бросил курить десять лет назад.
G They are looking forward to ____ on holiday. | going | go / went | Ular ta’tilga chiqishni intiqlik bilan kutyapti. | Они с нетерпением ждут отпуска.
o He is afraid of making mistakes. | U xato qilishdan qo‘rqadi. | Он боится делать ошибки.
o Instead of arguing, they went for a walk. | Bahslashish o‘rniga ular sayrga chiqishdi. | Вместо того чтобы спорить, они пошли гулять.
story The kitchen rule
s My grandfather is a chef, and he is strict about his kitchen.
s He never lets anyone touch his knives, and he makes us wash our hands twice.
s When I was thirteen, I was keen on cooking, but I was afraid of making mistakes.
br
s One evening he asked me to cook for the whole family.
s I put sugar in the soup instead of salt.
s My brothers couldn’t stop laughing, and I wanted to give up.
s My grandfather made them be quiet, and then he ate the whole bowl.
s “I look forward to trying your next soup,” he said. Now I have my own restaurant.
t The grandfather is strict about his kitchen. | 1
f Everyone can use his knives. | 2
f The writer put too much salt in the soup. | 5
c What did the grandfather do with the soup? | He ate it all. | He threw it away. / He cooked it again. | 7
c What does the writer have now? | a restaurant | a new knife / a cookbook | 8
== hotel | Xushmuomala savollar | Вежливые вопросы | Polite questions
w Mehmonxonada | В гостинице | At a hotel
+ n | reservation | бронь | bron | I have a reservation for two nights. | У меня бронь на две ночи. | Ikki kechaga bronim bor. | reserve — zaxira: sen uchun xona zaxiraga olib qo‘yilgan. | «Резерв»: комнату оставили для тебя в резерве.
+ a | available | свободный, доступный | bo‘sh, mavjud | Is there a room available? | Есть свободный номер? | Bo‘sh xona bormi? | «Aveylebl» — «avval bor»: olsa bo‘ladi, band emas. | able в конце: можно взять — свободно.
+ v | recommend | советовать | tavsiya qilmoq | Can you recommend a good café? | Можете посоветовать хорошее кафе? | Yaxshi qahvaxona tavsiya qila olasizmi? | «Rekomendatsiya» — bitta s emas, ikkita m: «mm, mazali, tavsiya qilaman!» | Две буквы m: «м-м, вкусно, рекомендую!»
+ v | complain about | жаловаться на | … dan shikoyat qilmoq | Guests sometimes complain about the noise. | Гости иногда жалуются на шум. | Mehmonlar ba’zan shovqindan shikoyat qiladi. | about — atrofida: shikoyatchi muammo atrofida aylanadi. | about — «о, вокруг»: жалобщик ходит вокруг проблемы.
+ n | refund | возврат денег | pulni qaytarish | They gave me a full refund. | Мне вернули всю сумму. | Pulimni to‘liq qaytarishdi. | re (orqaga) + fund (pul): pul orqaga qaytdi. | re (назад) + fund (деньги): деньги вернулись назад.
w Xizmat | Обслуживание | Service
+ n | attitude | отношение | munosabat | His attitude to work is excellent. | Его отношение к работе отличное. | Uning ishga munosabati a’lo. | altitude — balandlik, attitude — munosabat: o‘zini baland tutadimi? | altitude — высота, attitude — отношение: не смотрит ли он свысока?
+ v | apologize | извиняться | uzr so‘ramoq | You should apologize to her. | Тебе стоит перед ней извиниться. | Undan uzr so‘rashing kerak. | «Apologiya» — oqlov: o‘zini oqlab, uzr so‘rash. | «Апология» — защита, оправдание: оправдываешься — извиняешься.
+ a | convenient | удобный (о времени, месте) | qulay (vaqt, joy) | Is Monday convenient for you? | Вам удобно в понедельник? | Dushanba siz uchun qulaymi? | conveNIENT — vaqt va joy uchun; comfortable — kreslo uchun. | convenient — про время и место, comfortable — про кресло.
+ v | cancel | отменять | bekor qilmoq | I would like to cancel my order. | Я хочу отменить заказ. | Buyurtmamni bekor qilmoqchiman. | Ekrandagi «Cancel» tugmasi. | Кнопка «Cancel» на экране — отмена.
+ n | facilities | удобства, оснащение | qulayliklar | The hotel has good facilities. | В гостинице хорошие удобства. | Mehmonxonada yaxshi qulayliklar bor. | facile — oson: hayotni osonlashtiradigan narsalar (hovuz, sport zali). | facile — лёгкий: то, что делает жизнь легче (бассейн, спортзал).
rule You are tired, aren’t you?
pic **Ko‘zgu.** Gap oxiridagi kichik savol — **teskari ko‘zgu**: gap «+» bo‘lsa, dumi «−»; gap «−» bo‘lsa, dumi «+». You **are** …, **aren’t** you? You **don’t** …, **do** you? | **Зеркало наоборот.** Маленький вопрос в конце отражает **обратный знак**: предложение «+», хвостик «−»; предложение «−», хвостик «+». You **are** …, **aren’t** you? You **don’t** …, **do** you? | **A mirror that turns things round.** The short question at the end shows **the opposite sign**: “+” sentence, “−” tag; “−” sentence, “+” tag. You **are** …, **aren’t** you? You **don’t** …, **do** you?
uz Yordamchi fe’lni takrorlang, belgini almashtiring: **She can swim, can’t she?**
ru Повторите вспомогательный глагол и поменяйте знак: **She can swim, can’t she?**
en Repeat the helping verb and change the sign: **She can swim, can’t she?**
uz Yordamchi yo‘q bo‘lsa — **do / does / did**: **You like tea, don’t you?**
ru Нет вспомогательного — берём **do / does / did**: **You like tea, don’t you?**
en No helping verb — take **do / does / did**: **You like tea, don’t you?**
uz Dumda doim olmosh: **Tom is late, isn’t he?**
ru В хвостике всегда местоимение: **Tom is late, isn’t he?**
en The tag always has a pronoun: **Tom is late, isn’t he?**
uz O‘jarlar: **I’m …, aren’t I?** **Let’s …, shall we?** **never** — «−» hisoblanadi.
ru Упрямцы: **I’m …, aren’t I?** **Let’s …, shall we?** А **never** считается за «−».
en Rebels: **I’m …, aren’t I?** **Let’s …, shall we?** And **never** counts as “−”.
ex It’s a lovely day, isn’t it? | Kun ajoyib, shunday emasmi? | Чудесный день, правда?
ex You haven’t paid yet, have you? | Hali to‘lamadingiz, to‘g‘rimi? | Вы ещё не заплатили, так ведь?
ex They live near here, don’t they? | Ular shu yaqinda yashaydi, shundaymi? | Они живут недалеко, не так ли?
no You work here, isn’t it? | You work here, don’t you? | **work** uchun — **do**, ega — **you**. | К **work** — **do**, и лицо то же: **you**. | **work** needs **do**, and the person is **you**.
no She never eats meat, doesn’t she? | She never eats meat, does she? | **never** — «−», dumi «+». | **never** — это «−», хвостик «+». | **never** is “−”, so the tag is “+”.
g Your brother speaks German, ____? | doesn’t he | isn’t he / don’t he | Akang nemischa gapiradi, shundaymi? | Твой брат говорит по-немецки, верно?
g We can’t park here, ____? | can we | can’t we / do we | Bu yerda mashina qo‘yib bo‘lmaydi, to‘g‘rimi? | Здесь нельзя парковаться, да?
g You went to the concert, ____? | didn’t you | weren’t you / don’t you | Konsertga borgansan, shundaymi? | Ты ходил на концерт, да?
g The rooms aren’t ready, ____? | are they | aren’t they / do they | Xonalar tayyor emas, shundaymi? | Номера ещё не готовы, так?
G He has been here before, ____? | hasn’t he | isn’t he / doesn’t he | U bu yerda avval bo‘lgan, to‘g‘rimi? | Он уже бывал здесь, правда?
G Let’s have a break, ____? | shall we | don’t we / let we | Tanaffus qilamizmi? | Давай сделаем перерыв, хорошо?
o They will cancel the meeting, won’t they? | Ular uchrashuvni bekor qilishadi, to‘g‘rimi? | Они отменят встречу, не так ли?
o There is a room available, isn’t there? | Bo‘sh xona bor, shundaymi? | Свободный номер есть, верно?
rule Could you tell me where …?
pic **Yumshoq qutidagi savol.** To‘g‘ridan-to‘g‘ri savol — tosh. Uni «Could you tell me…» qutisiga solsak, muloyim bo‘ladi. Quti ichida savol **oddiy gap** bo‘lib yotadi: where **the station is**. | **Вопрос в мягкой коробке.** Прямой вопрос — как камень. Положите его в коробку «Could you tell me…» — и он вежливый. Внутри коробки вопрос лежит **обычным предложением**: where **the station is**. | **A question in a soft box.** A direct question is a stone. Put it in the box “Could you tell me…” and it is polite. Inside the box it lies as **an ordinary sentence**: where **the station is**.
uz Qutilar: **Could you tell me …? Do you know …? I wonder …**
ru Коробки: **Could you tell me …? Do you know …? I wonder …**
en The boxes: **Could you tell me …? Do you know …? I wonder …**
uz Ichida oddiy tartib: **Where is it? → Do you know where it is?**
ru Внутри обычный порядок: **Where is it? → Do you know where it is?**
en Ordinary order inside: **Where is it? → Do you know where it is?**
uz **do / does / did** yo‘qoladi: **When does it open? → Do you know when it opens?**
ru **do / does / did** исчезают: **When does it open? → Do you know when it opens?**
en **do / does / did** disappear: **When does it open? → Do you know when it opens?**
uz «Ha/yo‘q» savolida — **if**: **Do you know if he is in?**
ru В вопросе «да/нет» — **if**: **Do you know if he is in?**
en In a yes/no question — **if**: **Do you know if he is in?**
ex Could you tell me where the lift is? | Lift qayerdaligini ayta olasizmi? | Не подскажете, где лифт?
ex I wonder what this word means. | Qiziq, bu so‘z nimani bildirar ekan. | Интересно, что значит это слово.
ex Do you know if the bank is open? | Bank ochiqmi-yo‘qmi, bilasizmi? | Вы не знаете, открыт ли банк?
no Can you tell me where is the bank? | Can you tell me where the bank is? | Quti ichida oddiy tartib. | Внутри коробки обычный порядок. | Ordinary order inside the box.
no Do you know what time does it start? | Do you know what time it starts? | **does** yo‘qoladi. | **does** исчезает. | **does** disappears.
g Could you tell me how much ____? | this costs | does this cost / costs this | Bu qancha turishini ayta olasizmi? | Не подскажете, сколько это стоит?
g Do you know ____ there is a pharmacy near here? | if | that / is | Bu yaqinda dorixona bor-yo‘qligini bilasizmi? | Вы не знаете, есть ли поблизости аптека?
g I wonder where ____ my keys. | I left | did I leave / I did left | Qiziq, kalitlarimni qayerda qoldirdim ekan. | Интересно, где я оставил ключи.
g Do you know who ____? | that man is | is that man / that is man | Anavi odam kimligini bilasizmi? | Вы не знаете, кто этот мужчина?
G Can you tell me when the next train ____? | leaves | does leave / is leave | Keyingi poyezd qachon jo‘nashini ayta olasizmi? | Не скажете, когда отходит следующий поезд?
G I’d like to know what time ____. | breakfast is | is breakfast / does breakfast | Nonushta soat nechadaligini bilmoqchi edim. | Я бы хотел узнать, во сколько завтрак.
o Do you know if this seat is free? | Bu joy bo‘sh-bo‘shmasligini bilasizmi? | Не знаете, свободно ли это место?
o Could you tell me why it was cancelled? | Nega bekor qilinganini ayta olasizmi? | Не могли бы вы сказать, почему это отменили?
story Room 13
s “Good evening. I have a reservation,” said the guest. “You have my name, don’t you?”
s “Yes, sir. Room 13,” said the receptionist.
s The guest went pale. “You don’t have any other rooms available, do you?”
s “I’m afraid we don’t. Could you tell me what the problem is?”
s “Thirteen is an unlucky number, isn’t it?”
br
s The receptionist smiled and apologized.
s She took a pen, went upstairs and came back a minute later.
s “Room 12A is ready for you, sir. It’s very convenient.”
s The guest slept like a baby, and in the morning he recommended the hotel to all his friends.
t The guest had a reservation. | 1
f There were many free rooms. | 4
f The guest slept badly. | 9
c Why did the guest want another room? | The number was unlucky. | The room was noisy. / The bed was too small. | 5
c What did the receptionist change? | the number on the door | the price / the bed | 7
== airport | Rejalar va sabablar | Планы и причины | Plans and reasons
w Safar | Поездка | A trip
+ n | arrangement | договорённость | kelishuv | We made an arrangement to meet at six. | Мы договорились встретиться в шесть. | Oltida uchrashishga kelishib oldik. | arrange — tartibga solmoq (rang — qator): hammasi qatorga tizilgan. | «Аранжировка» в музыке: всё расставлено по местам — договорились.
+ n | destination | место назначения | manzil | Our final destination is Lisbon. | Наш конечный пункт — Лиссабон. | Yakuniy manzilimiz — Lissabon. | destiny (taqdir): taqdir yetaklagan joy — manzil. | destiny (судьба): куда ведёт судьба, туда и приедешь.
+ n | delay | задержка | kechikish | There is a delay of two hours. | Задержка два часа. | Ikki soat kechikish bor. | de + lay (yotmoq): samolyot «yotib qoldi». | de + lay (лежать): самолёт «залежался».
+ v | set off | отправляться | yo‘lga chiqmoq | We should set off before sunrise. | Нам стоит отправиться до рассвета. | Quyosh chiqmasdan yo‘lga chiqishimiz kerak. | set + off: joyidan uzilib ketish, uchirgich otildi. | set + off: оторваться от места, как ракета.
+ n | passenger | пассажир | yo‘lovchi | Every passenger needs a ticket. | Каждому пассажиру нужен билет. | Har bir yo‘lovchiga chipta kerak. | pass (o‘tmoq): shlagbaumdan o‘tgan odam. | pass (проходить): тот, кто прошёл через турникет.
w Sabab va natija | Причина и результат | Reasons
+ n | reason | причина | sabab | There is a good reason for this. | Для этого есть веская причина. | Buning yaxshi sababi bor. | «Rizn» — «rezon»: rezoni bor, ya’ni sababi. | «Есть резон» — есть причина.
+ v | cause | вызывать, быть причиной | sabab bo‘lmoq | Ice can cause accidents. | Лёд может вызывать аварии. | Muz hodisalarga sabab bo‘lishi mumkin. | beCAUSE ichida cause bor: chunki — sabab. | Внутри because спрятано cause: потому что — причина.
+ n | result | результат | natija | The result surprised everyone. | Результат всех удивил. | Natija hammani hayratda qoldirdi. | «Rezultat» — bir xil so‘z. | То же слово — «результат», только короче.
+ v | postpone | откладывать | keyinga surmoq | They had to postpone the match. | Им пришлось отложить матч. | O‘yinni keyinga surishga to‘g‘ri keldi. | post (keyin) + pone (qo‘ymoq): keyinga qo‘yish. | post (после) + pone (положить): положить «на потом».
+ a | unexpected | неожиданный | kutilmagan | We had an unexpected visitor. | У нас был неожиданный гость. | Bizga kutilmagan mehmon keldi. | un (emas) + expect (kutmoq) + ed. | un (не) + expect (ожидать) + ed.
rule I’m meeting her at six: the diary future
pic **Kundalik daftar.** Kelajak uchun uchta qalam: daftarga **yozilgan** kelishuv — **I’m meeting her at six**; **miyamdagi** niyat — **I’m going to …**; **jadval** (poyezd, dars) — **The train leaves at nine**. | **Ежедневник.** Для будущего есть три ручки: договорённость, **записанная** в ежедневник, — **I’m meeting her at six**; намерение **в голове** — **I’m going to …**; **расписание** (поезд, урок) — **The train leaves at nine**. | **A diary.** The future has three pens: an arrangement **written** in the diary — **I’m meeting her at six**; an intention **in your head** — **I’m going to …**; **a timetable** (train, lesson) — **The train leaves at nine**.
uz Kelishilgan, kim-qachon-qayer aniq: **am / is / are + -ing**: **We’re flying on Friday.**
ru Договорились, известно с кем, когда, где: **am / is / are + -ing**: **We’re flying on Friday.**
en Arranged, with a person, a time, a place: **am / is / are + -ing**: **We’re flying on Friday.**
uz Niyat, hali kelishilmagan: **going to**: **I’m going to learn to cook.**
ru Намерение, ещё без договорённости: **going to**: **I’m going to learn to cook.**
en An intention, nothing arranged yet: **going to**: **I’m going to learn to cook.**
uz Jadval bo‘yicha: Present Simple: **The film starts at eight.**
ru По расписанию: Present Simple: **The film starts at eight.**
en By a timetable: Present Simple: **The film starts at eight.**
uz Hozir qaror qildik yoki taxmin: **will**.
ru Решили только что или предполагаем: **will**.
en Decided just now, or a guess: **will**.
ex I’m seeing the dentist tomorrow at ten. | Ertaga soat o‘nda stomatologga boraman. | Завтра в десять я иду к стоматологу.
ex Her plane lands at 5:40. | Uning samolyoti 5:40 da qo‘nadi. | Её самолёт приземляется в 5:40.
ex What are you doing on Saturday night? | Shanba oqshomida nima qilyapsan? | Что ты делаешь в субботу вечером?
no I’m believing it will be a nice day tomorrow. | I believe it will be a nice day tomorrow. | **believe** -ing olmaydi. | **believe** не берёт -ing. | **believe** does not take -ing.
no The train is leave at 9:15 every day. | The train leaves at 9:15 every day. | Jadval — Present Simple. | Расписание — Present Simple. | A timetable takes Present Simple.
g We ____ with the Karimovs tonight. They invited us last week. | are having dinner | have dinner always / will have had dinner | Bugun kechqurun Karimovlarnikida ovqatlanamiz. Ular o‘tgan hafta taklif qilgan. | Сегодня мы ужинаем у Каримовых. Они пригласили нас на прошлой неделе.
g The exam ____ at nine, so don’t be late. | starts | is start / starting | Imtihon to‘qqizda boshlanadi, kechikmang. | Экзамен начинается в девять, не опаздывайте.
g “The phone’s ringing.” “OK, I ____ it.” | ’ll get | ’m getting always / get | — Telefon jiringlayapti. — Xo‘p, men olaman. | — Телефон звонит. — Хорошо, я возьму.
g What time ____ tomorrow? Have you got the tickets? | are you leaving | do you leaving / you are leaving | Ertaga soat nechada jo‘naysizlar? Chiptalar bormi? | Во сколько вы завтра уезжаете? Билеты есть?
G I can’t come on Friday. I ____ my cousin at the station. | am meeting | meet usually / will to meet | Juma kuni kela olmayman. Amakivachchamni bekatda kutib olaman. | Я не могу прийти в пятницу. Я встречаю двоюродного брата на вокзале.
G Our flight ____ at 6:30 in the morning. | leaves | is leave / leaving | Reysimiz ertalab 6:30 da. | Наш рейс вылетает в 6:30 утра.
o We are setting off at five tomorrow morning. | Ertaga ertalab beshda yo‘lga chiqamiz. | Мы отправляемся завтра в пять утра.
o When does the next bus arrive? | Keyingi avtobus qachon keladi? | Когда приходит следующий автобус?
rule Because, so, although, in spite of
pic **Yo‘l belgilari.** **because** — orqaga strelka (sababga). **so** — oldinga strelka (natijaga). **although** — kutilmagan burilish: «yomg‘ir edi, shunday bo‘lsa ham…». | **Дорожные знаки.** **because** — стрелка назад (к причине). **so** — стрелка вперёд (к результату). **although** — неожиданный поворот: «шёл дождь, и всё же…». | **Road signs.** **because** — an arrow back (to the reason). **so** — an arrow forward (to the result). **although** — a surprise turn: “it was raining, and still…”.
uz **because + gap**; **because of + ot**: **because it rained / because of the rain**.
ru **because + предложение**; **because of + существительное**: **because it rained / because of the rain**.
en **because + sentence**; **because of + noun**: **because it rained / because of the rain**.
uz **so** — natija: **It rained, so we stayed in.**
ru **so** — результат: **It rained, so we stayed in.**
en **so** — the result: **It rained, so we stayed in.**
uz **although + gap**; **in spite of / despite + ot yoki -ing**: **Although it rained … / In spite of the rain …**
ru **although + предложение**; **in spite of / despite + существительное или -ing**: **Although it rained … / In spite of the rain …**
en **although + sentence**; **in spite of / despite + noun or -ing**: **Although it rained … / In spite of the rain …**
uz Bitta gapda **although** va **but** birga kelmaydi.
ru В одном предложении **although** и **but** вместе не ставят.
en Never use **although** and **but** in the same sentence.
ex We were late because of the traffic. | Tirbandlik tufayli kechikdik. | Мы опоздали из-за пробок.
ex Although he was ill, he came to work. | Kasal bo‘lsa ham, u ishga keldi. | Хотя он болел, он пришёл на работу.
ex In spite of the delay, we arrived on time. | Kechikishga qaramay, vaqtida yetib keldik. | Несмотря на задержку, мы приехали вовремя.
no Although it was cold, but we swam. | Although it was cold, we swam. | **although** bo‘lsa, **but** kerak emas. | Если есть **although**, **but** не нужно. | With **although** you do not need **but**.
no We stayed in because the rain. | We stayed in because of the rain. | Ot oldida — **because of**. | Перед существительным — **because of**. | Before a noun use **because of**.
g The match was cancelled ____ the snow. | because of | because / so | O‘yin qor tufayli bekor qilindi. | Матч отменили из-за снега.
g ____ she studied hard, she failed the test. | Although | Because / In spite of | Ko‘p o‘qiganiga qaramay, testdan o‘ta olmadi. | Хотя она много занималась, она не сдала тест.
g I had no cash, ____ I paid by card. | so | because / although | Naqd pulim yo‘q edi, shuning uchun karta bilan to‘ladim. | У меня не было наличных, поэтому я заплатил картой.
g ____ being tired, he finished the race. | In spite of | Although / Because | Charchaganiga qaramay, u marrani bosib o‘tdi. | Несмотря на усталость, он закончил гонку.
G We enjoyed the trip ____ the bad weather. | despite | although / because | Yomon havoga qaramay, safar bizga yoqdi. | Поездка нам понравилась, несмотря на плохую погоду.
G He didn’t answer ____ he was driving. | because | because of / so | Mashina haydayotgani uchun javob bermadi. | Он не ответил, потому что был за рулём.
o Although it was expensive, we bought it. | Qimmat bo‘lsa ham, sotib oldik. | Хотя это было дорого, мы это купили.
o The flight was postponed because of the storm. | Reys bo‘ron tufayli keyinga surildi. | Рейс отложили из-за бури.
story The best delay ever
s “I’m flying to Istanbul on Friday,” said Umid. “I’m meeting an old friend.”
s That was the arrangement.
s Although he set off early, he got to the airport late because of the traffic.
s Then he heard an unexpected announcement: “The flight is delayed for five hours.”
br
s Most passengers were annoyed, but Umid was hungry, so he went to a café.
s There was only one free chair, next to a man with a guitar.
s The man looked up. “Umid? What are you doing here?”
s It was his old friend. In spite of all their careful arrangements, he had flown to Tashkent as a surprise.
t Umid was late because of the traffic. | 3
f The flight was cancelled. | 4
f All the passengers were happy. | 5
c Who was in the café? | his old friend | his boss / a famous singer | 8
c How long was the delay? | five hours | two hours / one day | 4
`)
