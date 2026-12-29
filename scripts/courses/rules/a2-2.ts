/** English A2, units 6–10: duties, places and times, stories, experience, wishes and conditions. */
import { units } from './plan'

export const A2_2 = units(`
== uniform | Qoidalar va maslahat | Правила и советы | Rules and advice
w Mumkin va mumkin emas | Можно и нельзя | Allowed or not
+ v | allow | разрешать | ruxsat bermoq | They allow dogs in this park. | В этот парк разрешают приходить с собаками. | Bu bog‘ga it bilan kirishga ruxsat berishadi. | «Allow» — «alo»: telefonga «alo» deysan, u gapirishga ruxsat beradi. | «Эллау» похоже на «алло»: сказал «алло» — разрешил говорить.
+ n | permission | разрешение | ruxsat | You need permission to park here. | Чтобы парковаться здесь, нужно разрешение. | Bu yerda mashina qo‘yish uchun ruxsat kerak. | «Permit» — ruxsatnoma. Missiyaga (mission) ruxsat olding: per-mission. | per + mission: на миссию отправляют только с разрешением.
+ a | forbidden | запрещённый | taqiqlangan | Smoking is forbidden on planes. | Курить в самолётах запрещено. | Samolyotda chekish taqiqlangan. | «Forbid» — forda (fort eshigida) qorovul: kirish taqiqlangan! | «Форбидден»: в форт (fort) без пропуска нельзя.
+ n | seat belt | ремень безопасности | xavfsizlik kamari | Fasten your seat belt, please. | Пристегните ремень, пожалуйста. | Iltimos, xavfsizlik kamarini taqing. | seat (o‘rindiq) + belt (kamar): o‘rindiqning kamari. | seat (сиденье) + belt (ремень): ремень на сиденье.
+ n | fine#a-fine | штраф | jarima | He paid a fine for fast driving. | Он заплатил штраф за быструю езду. | U tez haydagani uchun jarima to‘ladi. | «Fine» — «yaxshi» degani ham: politsiyachi «Fine!» deb jarima yozdi. | Полицейский сказал «Fine!» (хорошо!) — и выписал штраф.
w Sog‘liq va o‘zimiz | Здоровье и мы | Health and us
+ n | advice | совет | maslahat | She gave me good advice. | Она дала мне хороший совет. | U menga yaxshi maslahat berdi. | ad + vice: «ad» — reklama, u ham doim maslahat beradi. Sanalmaydi: some advice. | В слове есть ad (реклама): она тоже всё время советует. Не считается: some advice.
+ a | healthy | здоровый | sog‘lom, foydali | Vegetables are healthy. | Овощи полезны. | Sabzavotlar foydali. | heal (davolamoq) + thy: o‘zini davolab yurgan odam sog‘lom. | heal (лечить) спрятано внутри: вылечился — стал healthy.
+ v | lose weight | худеть | ozmoq | He wants to lose weight. | Он хочет похудеть. | U ozmoqchi. | lose (yo‘qotmoq) + weight (vazn): vaznni yo‘qotib qo‘yish. | lose (терять) + weight (вес): потерять вес.
+ v | relax | расслабляться | dam olmoq, bo‘shashmoq | You need to relax this evening. | Тебе нужно расслабиться сегодня вечером. | Bugun kechqurun dam olishing kerak. | «Relaks»: bo‘shashgan rezinkadek cho‘zilib yotish. | «Релакс» уже есть в русском: лежишь, как растянутая резинка.
+ n | skin | кожа | teri | Drink water. It is good for your skin. | Пейте воду. Это полезно для кожи. | Suv iching. Bu teringizga foydali. | «Skin» — o‘yindagi «skin»: qahramonning tashqi ko‘rinishi, ya’ni terisi. | «Скин» в игре — внешний вид героя, его «кожа».
rule Must, mustn’t, don’t have to
pic **Svetofor**: yashil emas, majburiy ko‘k belgi — **must / have to** (shart). Qizil — **mustn’t** (mumkin emas). Sariq — **don’t have to**: xohlasang yur, xohlasang tur, shart emas. | **Светофор**: синий знак «обязательно» — **must / have to**. Красный — **mustn’t** (нельзя). Жёлтый — **don’t have to**: хочешь — иди, хочешь — стой, это не обязательно. | **Traffic signs**: a blue sign “you must” — **must / have to**. Red — **mustn’t** (not allowed). Yellow — **don’t have to**: go or stay, it is your choice.
uz Shart: **must** yoki **have to** + fe’lning o‘zi: **I must go. I have to go.**
ru Обязательно: **must** или **have to** + глагол: **I must go. I have to go.**
en Necessary: **must** or **have to** + verb: **I must go. I have to go.**
uz **must** hech qachon o‘zgarmaydi; **have to** o‘zgaradi: **she has to, I had to**.
ru **must** не меняется; **have to** меняется: **she has to, I had to**.
en **must** never changes; **have to** does: **she has to, I had to**.
uz Mumkin emas: **mustn’t**: **You mustn’t smoke here.**
ru Нельзя: **mustn’t**: **You mustn’t smoke here.**
en Not allowed: **mustn’t**: **You mustn’t smoke here.**
uz Shart emas: **don’t / doesn’t have to**: **It’s Sunday. I don’t have to work.**
ru Не обязательно: **don’t / doesn’t have to**: **It’s Sunday. I don’t have to work.**
en Not necessary: **don’t / doesn’t have to**: **It’s Sunday. I don’t have to work.**
ex You must wear a seat belt. | Xavfsizlik kamarini taqishingiz shart. | Вы обязаны пристегнуть ремень.
ex She has to get up at six. | U soat oltida turishi kerak. | Ей приходится вставать в шесть.
ex We don’t have to pay. It’s free. | To‘lashimiz shart emas. Bu bepul. | Нам не нужно платить. Это бесплатно.
no You must to stop here. | You must stop here. | **must** dan keyin **to** yo‘q. | После **must** нет **to**. | No **to** after **must**.
no He have to work today. | He has to work today. | **He** bilan — **has to**. | С **he** — **has to**. | With **he** use **has to**.
group Mumkin emas (mustn’t) ; Нельзя (mustn’t) ; Not allowed (mustn’t) : drive without a licence, use a phone in an exam, touch the paintings
group Shart emas (don’t have to) ; Не обязательно (don’t have to) ; Not necessary (don’t have to) : get up early on Sunday, pay for a free ticket, cook when we eat out
g You ____ touch that. It’s hot! | mustn’t | don’t have to / must | Unga tegmang. U issiq! | Не трогай это. Оно горячее!
g Tomorrow is a holiday. We ____ go to school. | don’t have to | mustn’t to / have to not | Ertaga bayram. Maktabga borishimiz shart emas. | Завтра праздник. Нам не нужно идти в школу.
g My father ____ wear a suit at work. | has to | have to / must to | Otam ishda kostyum kiyishi shart. | Папе приходится носить на работе костюм.
g ____ you have to work last Saturday? | Did | Do / Must | O‘tgan shanba ishlashingizga to‘g‘ri keldimi? | Вам пришлось работать в прошлую субботу?
G Yesterday we ____ wait for two hours. | had to | must / have to | Kecha ikki soat kutishimizga to‘g‘ri keldi. | Вчера нам пришлось ждать два часа.
G Parking is forbidden here. You ____ park. | mustn’t | don’t have to / haven’t to | Bu yerda mashina qo‘yish taqiqlangan. Qo‘ymang. | Парковка здесь запрещена. Нельзя парковаться.
o You must ask for permission first. | Avval ruxsat so‘rashingiz shart. | Сначала вы должны спросить разрешения.
o She does not have to pay a fine. | U jarima to‘lashi shart emas. | Ей не нужно платить штраф.
rule Should: a friend’s advice
pic **must** — politsiyachi, **should** — **yelkangga qo‘l qo‘ygan do‘st**: «shunday qilsang yaxshi bo‘lardi». Majbur qilmaydi, maslahat beradi. | **must** — полицейский, а **should** — **друг, который положил руку на плечо**: «лучше бы тебе…». Он не заставляет, а советует. | **must** is a police officer; **should** is **a friend with a hand on your shoulder**: “it would be better if you…”. No order, just advice.
uz Maslahat: **should + fe’lning o‘zi**: **You should rest.**
ru Совет: **should + глагол**: **You should rest.**
en Advice: **should + verb**: **You should rest.**
uz «Yaxshi emas»: **shouldn’t**: **You shouldn’t eat so much sugar.**
ru «Не стоит»: **shouldn’t**: **You shouldn’t eat so much sugar.**
en “Not a good idea”: **shouldn’t**: **You shouldn’t eat so much sugar.**
uz Maslahat so‘rash: **Should I …? What should I do?**
ru Просим совета: **Should I …? What should I do?**
en Asking for advice: **Should I …? What should I do?**
uz Yumshoqroq bo‘lsin: **I think you should …**
ru Чтобы звучало мягче: **I think you should …**
en To sound softer: **I think you should …**
ex You should see a doctor. | Shifokorga ko‘rinishing kerak. | Тебе стоит сходить к врачу.
ex He shouldn’t work so late. | U bunchalik kech ishlamasligi kerak. | Ему не стоит работать так поздно.
ex What should we cook tonight? | Bugun kechqurun nima pishirsak ekan? | Что нам приготовить сегодня вечером?
no You should to drink more water. | You should drink more water. | **should** dan keyin **to** yo‘q. | После **should** нет **to**. | No **to** after **should**.
no She shoulds call him. | She should call him. | **should** hech qachon **-s** olmaydi. | **should** не берёт **-s**. | **should** never takes **-s**.
g You look tired. You ____ go to bed. | should | shouldn’t / should to | Charchagan ko‘rinasiz. Yotib dam olishingiz kerak. | Ты выглядишь усталым. Тебе стоит лечь спать.
g People ____ drive when they are sleepy. | shouldn’t | should / don’t should | Uyqusi kelganda mashina haydash kerak emas. | Не стоит садиться за руль, когда хочется спать.
g What ____ about my cough? | should I do | I should do / do I should | Yo‘talim bilan nima qilsam bo‘ladi? | Что мне делать с кашлем?
g I think he should ____ his teacher for advice. | ask | asks / to ask | Menimcha, u o‘qituvchisidan maslahat so‘rashi kerak. | Думаю, ему стоит попросить совета у учителя.
G You ____ so much salt. It isn’t healthy. | shouldn’t eat | should eat / shouldn’t to eat | Bunchalik ko‘p tuz yemang. Bu foydali emas. | Тебе не стоит есть так много соли. Это вредно.
G ____ I wear a tie to the interview? | Should | Do I should / Ought | Suhbatga galstuk taqib boraymi? | Мне надеть галстук на собеседование?
o You should relax before the exam. | Imtihondan oldin dam olishing kerak. | Тебе стоит расслабиться перед экзаменом.
o We should not forget our old friends. | Eski do‘stlarimizni unutmasligimiz kerak. | Нам не стоит забывать старых друзей.
story The new driver
s Lola is eighteen and she has just started to drive.
s Her father gives her a lot of advice.
s “You must wear your seat belt,” he says. “You mustn’t use your phone.”
s “And you should leave ten minutes early. Then you don’t have to hurry.”
br
s One morning they are going to the market together, and her father is driving.
s His phone rings and he picks it up.
s A police officer stops the car and gives him a fine.
s Lola smiles. “Dad,” she says, “you should listen to your own advice!”
t Lola is eighteen. | 1
f Lola was driving to the market. | 5
f The police officer gave Lola a fine. | 7
c What must Lola wear? | a seat belt | a uniform / glasses | 3
c Why did the police officer stop the car? | Her father used his phone. | Lola drove too fast. / They parked in the wrong place. | 6
== calendar | Qayerda va qachon | Где и когда | Where and when
w Vaqt | Время | Time
+ n | appointment | запись, назначенная встреча | belgilangan uchrashuv | I have an appointment at the dentist’s. | У меня запись к стоматологу. | Stomatologga yozilganman. | «Point» — nuqta: taqvimga nuqta qo‘yib, vaqtni belgilaysan. | Внутри point (точка): поставил точку в календаре — назначил встречу.
+ n | midnight | полночь | yarim tun | The shop closes at midnight. | Магазин закрывается в полночь. | Do‘kon yarim tunda yopiladi. | mid (o‘rta) + night (tun): tunning o‘rtasi. | mid (середина) + night (ночь): середина ночи.
+ n | century | век | asr | This mosque was built in the last century. | Эту мечеть построили в прошлом веке. | Bu masjid o‘tgan asrda qurilgan. | «Cent» — yuz: bir dollarda 100 sent, bir asrda 100 yil. | cent — сто: в долларе 100 центов, в веке 100 лет.
+ n | anniversary | годовщина | yubiley, yillik | It is my parents’ anniversary. | Сегодня годовщина свадьбы моих родителей. | Bugun ota-onamning to‘y yilligi. | «Anni» — yil (annual — yillik): har yili qaytadigan kun. | Корень anni — год (annual — ежегодный): день, который приходит каждый год.
+ v | spend | проводить; тратить | o‘tkazmoq; sarflamoq | We spend every summer in the village. | Мы проводим каждое лето в деревне. | Har yozni qishloqda o‘tkazamiz. | Vaqtni ham, pulni ham «spend» qilasan: ikkalasi ham qo‘ldan chiqib ketadi. | И время, и деньги «спендят»: и то и другое уходит из рук.
w Joy | Место | Place
+ n | entrance | вход | kirish joyi | The entrance is near the bank. | Вход находится рядом с банком. | Kirish joyi bank yonida. | «Enter» tugmasi — kirish. Enter + ance: kiriladigan joy. | Клавиша Enter — войти. Enter + ance: место, где входят.
+ n | corner | угол | burchak, muyulish | There is a café on the corner. | На углу есть кафе. | Muyulishda qahvaxona bor. | «Korner» — futboldagi burchak to‘pi: burchakdan tepiladi. | «Корнер» — угловой в футболе: бьют с угла.
+ adv | upstairs | наверху, наверх | yuqori qavatda | The bedrooms are upstairs. | Спальни наверху. | Yotoqxonalar yuqori qavatda. | up (tepaga) + stairs (zina): zinadan tepaga. | up (вверх) + stairs (лестница): вверх по лестнице.
+ n | ceiling | потолок | shift | There is a fly on the ceiling. | На потолке муха. | Shiftda pashsha bor. | «Siling» — «silliq»: tepangdagi silliq shift. | «Силинг»: силишься достать рукой, но потолок высоко.
+ n | view | вид | manzara | The view from our window is beautiful. | Вид из нашего окна красивый. | Derazamizdan manzara chiroyli. | interview — bir-birini «ko‘rish». view — ko‘zga ko‘rinadigan manzara. | interview — «взгляд друг на друга». А view — то, что видно из окна.
rule A, an, the or nothing
pic **Notanish mehmon va tanish mehmon.** Birinchi marta kirgan narsa — **a / an** («bitta qandaydir»). Ikkinchi marta gapirsak, u tanish — **the** («o‘sha»). | **Незнакомец и знакомый.** Вещь вошла в рассказ впервые — **a / an** («какой-то один»). Во второй раз мы её уже знаем — **the** («тот самый»). | **A stranger and a friend.** A thing comes into the story for the first time — **a / an** (“some one”). The second time we know it — **the** (“that one”).
uz Birinchi marta, birlikda: **a**; unli tovushdan oldin **an**: **a dog, an egg, an hour**.
ru В первый раз, одно: **a**; перед гласным звуком **an**: **a dog, an egg, an hour**.
en First time, one thing: **a**; before a vowel sound **an**: **a dog, an egg, an hour**.
uz Qaysi ekanini ikkalamiz bilsak: **the**: **I saw a dog. The dog was big.**
ru Оба знаем, о чём речь: **the**: **I saw a dog. The dog was big.**
en We both know which one: **the**: **I saw a dog. The dog was big.**
uz Dunyoda bitta bo‘lsa: **the sun, the moon**. Musiqa asbobi: **play the piano**.
ru Единственное в мире: **the sun, the moon**. Инструменты: **play the piano**.
en Only one in the world: **the sun, the moon**. Instruments: **play the piano**.
uz Umumiy gap, odatlar, ismlar: hech narsa: **I like music. go to school, have breakfast, in Tashkent**.
ru О вещах вообще, привычные места, названия — ничего: **I like music. go to school, have breakfast, in Tashkent**.
en Things in general, usual places, names — nothing: **I like music. go to school, have breakfast, in Tashkent**.
ex She has a cat. The cat is white. | Uning mushugi bor. Mushuk oq. | У неё есть кошка. Кошка белая.
ex He is an engineer. | U muhandis. | Он инженер.
ex Children need milk. | Bolalarga sut kerak. | Детям нужно молоко.
no My mother is doctor. | My mother is a doctor. | Kasb oldida **a / an** kerak. | Перед профессией нужно **a / an**. | A job needs **a / an**.
no The moon is a bright tonight. | The moon is bright tonight. | **a** faqat ot oldida turadi. | **a** ставится только перед существительным. | **a** only goes with a noun.
g We waited for ____ hour. | an | a / the one | Biz bir soat kutdik. | Мы ждали час.
g There is a park near here. ____ park is very old. | The | A / An | Bu yaqinda bog‘ bor. Bog‘ juda eski. | Недалеко есть парк. Парк очень старый.
g ____ sun is a star. | The | A / An | Quyosh — yulduz. | Солнце — это звезда.
g My brother is ____ university student. | a | an / the | Akam universitet talabasi. | Мой брат — студент университета.
G He plays ____ guitar very well. | the | a one / an | U gitarani juda yaxshi chaladi. | Он очень хорошо играет на гитаре.
G I need ____ umbrella. It’s raining. | an | a / one the | Menga soyabon kerak. Yomg‘ir yog‘yapti. | Мне нужен зонт. Идёт дождь.
o The view from the hotel is beautiful. | Mehmonxonadan manzara chiroyli. | Вид из гостиницы красивый.
o She is an artist from London. | U londonlik rassom. | Она художница из Лондона.
rule At, on, in
pic **Uchburchak nishon**: **at** — aniq nuqta (at 5 o’clock, at the door). **on** — ustki yuza, kun (on Monday, on the wall). **in** — katta quti ichi (in July, in the room). Nuqta → yuza → quti. | **Мишень**: **at** — точка (at 5 o’clock, at the door). **on** — поверхность, день (on Monday, on the wall). **in** — внутри большой коробки (in July, in the room). Точка → поверхность → коробка. | **A target**: **at** is a point (at 5 o’clock, at the door). **on** is a surface, a day (on Monday, on the wall). **in** is inside a big box (in July, in the room). Point → surface → box.
uz Vaqt — nuqta: **at** 7:30, **at** midnight, **at** the weekend, **at** night.
ru Время — точка: **at** 7:30, **at** midnight, **at** the weekend, **at** night.
en Time as a point: **at** 7:30, **at** midnight, **at** the weekend, **at** night.
uz Kun va sana: **on** Friday, **on** 9 May, **on** my birthday.
ru День и дата: **on** Friday, **on** 9 May, **on** my birthday.
en Days and dates: **on** Friday, **on** 9 May, **on** my birthday.
uz Oy, fasl, yil, asr, kunning qismi: **in** March, **in** winter, **in** 2024, **in** the morning.
ru Месяц, сезон, год, век, часть дня: **in** March, **in** winter, **in** 2024, **in** the morning.
en Months, seasons, years, parts of the day: **in** March, **in** winter, **in** 2024, **in** the morning.
uz Joy ham shunday: **at** the bus stop (nuqta), **on** the ceiling (yuza), **in** the box (ichida).
ru С местом так же: **at** the bus stop (точка), **on** the ceiling (поверхность), **in** the box (внутри).
en Places work the same: **at** the bus stop (point), **on** the ceiling (surface), **in** the box (inside).
ex The film starts at half past six. | Film soat olti yarimda boshlanadi. | Фильм начинается в половине седьмого.
ex We met on a cold day in January. | Biz yanvarning sovuq bir kunida uchrashdik. | Мы встретились холодным днём в январе.
ex There is a map on the wall. | Devorda xarita bor. | На стене карта.
no I get up in 7 o’clock. | I get up at 7 o’clock. | Soat — nuqta: **at**. | Час — это точка: **at**. | An hour is a point: **at**.
no My birthday is in 12 May. | My birthday is on 12 May. | Sana — kun: **on**. | Дата — это день: **on**. | A date is a day: **on**.
group at : 9 o’clock, midnight, the weekend, the bus stop
group on : Friday, 5 June, the wall, my birthday
group in : August, 2020, winter, the morning
g The museum is closed ____ Mondays. | on | in / at | Muzey dushanba kunlari yopiq. | Музей закрыт по понедельникам.
g We moved to this flat ____ 2021. | in | on / at | Biz bu kvartiraga 2021-yilda ko‘chib kelganmiz. | Мы переехали в эту квартиру в 2021 году.
g I’ll wait for you ____ the entrance. | at | on / of | Seni kirish joyida kutaman. | Я буду ждать тебя у входа.
g Your keys are ____ the table. | on | in / at | Kalitlaringiz stol ustida. | Твои ключи на столе.
G My appointment is ____ a quarter past ten. | at | in / on | Mening qabulim o‘ndan chorak o‘tganda. | Моя запись — в четверть одиннадцатого.
G It often snows here ____ winter. | in | on / at | Bu yerda qishda ko‘p qor yog‘adi. | Зимой здесь часто идёт снег.
o Our anniversary is on the first of June. | Bizning yilligimiz birinchi iyunda. | Наша годовщина — первого июня.
o They usually arrive home at midnight. | Ular odatda uyga yarim tunda yetib keladi. | Обычно они приходят домой в полночь.
story The house on the corner
s There is an old house on the corner of our street.
s The house was built in the nineteenth century.
s An old woman lives there with a black cat.
s Every evening, at eight o’clock, a light goes on upstairs.
br
s On my birthday I wanted to be brave, and I knocked on the door.
s The woman opened it and said, “Come in! I need a pair of young hands.”
s Upstairs there was a telescope at the window.
s That night I saw the moon better than ever, and now I spend every Friday evening there.
t The house is very old. | 2
f The light goes on at midnight. | 4
f The woman was angry. | 6
c What was upstairs? | a telescope | a piano / a big mirror | 7
c When does the writer visit now? | on Fridays | on Mondays / every morning | 8
== storm | Nima bo‘layotgan edi? | Что происходило? | What was happening?
w Bo‘ronli tun | Ночь с грозой | A stormy night
+ n | thunder | гром | momaqaldiroq | The thunder woke the baby. | Гром разбудил малыша. | Momaqaldiroq chaqaloqni uyg‘otib yubordi. | «Tan-dan!» — osmondagi baraban ovozi. «Thor» ham momaqaldiroq xudosi. | «Тандер!» — звук как удар в барабан. Бог грома — Тор (Thor).
+ n | power cut | отключение света | chiroq o‘chishi | There was a power cut last night. | Вчера ночью отключили свет. | Kecha tunda chiroq o‘chdi. | power (quvvat) + cut (kesish): tokni kesib qo‘yishdi. | power (энергия) + cut (резать): электричество «отрезали».
+ n | shadow | тень | soya | He saw a shadow on the wall. | Он увидел на стене тень. | U devorda soyani ko‘rdi. | «Shedow» — «shu da-u»: qayerga borsang, soyang shu yerda. | «Шэдоу»: ша, дома тихо — только тень на стене.
+ v | whisper | шептать | shivirlamoq | They always whisper in the library. | В библиотеке они всегда шепчутся. | Kutubxonada ular doim shivirlashadi. | So‘zning o‘zi shivirlaydi: «vis-s-sper». | Слово само шепчет: «уис-с-спер».
+ v | notice | замечать | payqamoq | Did you notice the new sign? | Ты заметил новую вывеску? | Yangi belgini payqadingizmi? | not + ice: «muz emas-ku!» deb payqab qolding. | not + ice: «это не лёд!» — вовремя заметил.
w Ko‘chada | На улице | In the street
+ n | witness | свидетель | guvoh | The witness saw everything. | Свидетель видел всё. | Guvoh hammasini ko‘rgan. | wit (aql, bilish) + ness: ko‘rgan va biladigan odam. | wit (знать) + ness: тот, кто видел и знает.
+ v | chase | гнаться | quvmoq | Dogs often chase cats. | Собаки часто гоняются за кошками. | Itlar ko‘pincha mushuklarni quvadi. | «Cheys» — «chay, sst!»: chayqab ichgan choying orqasidan quvasan. | «Чейз»: «Чей заяц?» — кричат и гонятся за ним.
+ v | escape | убегать, спасаться | qochib qutulmoq | The birds tried to escape. | Птицы пытались улететь на волю. | Qushlar qochib qutulishga urindi. | Klaviaturadagi Esc tugmasi: chiqib ketish, qochish. | Клавиша Esc на клавиатуре: нажал — и сбежал.
+ v | knock | стучать | taqillatmoq | Please knock before you come in. | Стучите, прежде чем войти. | Kirishdan oldin taqillating. | «Nok» — «taq» degan tovush. Birinchi k jim: u eshik ortida. | «Нок-нок» — звук стука. Первая k молчит: она за дверью.
+ adv | angrily | сердито | jahl bilan | The man angrily closed the door. | Мужчина сердито закрыл дверь. | Erkak jahl bilan eshikni yopdi. | angry (jahldor) + ly: qanday? — jahl bilan. | angry (сердитый) + ly: как? — сердито.
rule Past Continuous: the film was running
pic **O‘tmishga kamera olib boring.** Surat emas, **video**: kecha soat sakkizda ish davom etayotgan edi. **was / were + -ing**. | **Возьмите камеру в прошлое.** Не фото, а **видео**: вчера в восемь дело было в разгаре. **was / were + -ing**. | **Take a camera into the past.** Not a photo but **a video**: at eight yesterday it was in progress. **was / were + -ing**.
uz **I / he / she / it — was**, **you / we / they — were**, keyin **-ing**: **She was sleeping.**
ru **I / he / she / it — was**, **you / we / they — were**, затем **-ing**: **She was sleeping.**
en **I / he / she / it — was**, **you / we / they — were**, then **-ing**: **She was sleeping.**
uz Aniq paytda davom etayotgan ish: **At eight I was cooking.**
ru Дело шло в определённый момент: **At eight I was cooking.**
en In progress at a certain moment: **At eight I was cooking.**
uz Hikoya boshidagi manzara: **It was raining. People were running.**
ru Картина в начале истории: **It was raining. People were running.**
en The scene at the start of a story: **It was raining. People were running.**
uz Savolda **was / were** oldinga chiqadi: **What were you doing?**
ru В вопросе **was / were** впереди: **What were you doing?**
en In a question **was / were** comes first: **What were you doing?**
ex At midnight they were still working. | Yarim tunda ular hali ham ishlayotgan edi. | В полночь они всё ещё работали.
ex I wasn’t listening to him. | Men uni tinglamayotgan edim. | Я его не слушал.
ex What was she wearing? | U nima kiyib olgan edi? | Во что она была одета?
no We was watching TV. | We were watching TV. | **We** bilan — **were**. | С **we** — **were**. | With **we** use **were**.
no She was sleep at ten. | She was sleeping at ten. | **was** dan keyin **-ing** kerak. | После **was** нужно **-ing**. | After **was** you need **-ing**.
g It ____ when I left home. | was raining | were raining / was rain | Uydan chiqqanimda yomg‘ir yog‘ayotgan edi. | Когда я выходил из дома, шёл дождь.
g What ____ at nine o’clock last night? | were you doing | did you doing / you were doing | Kecha kechqurun soat to‘qqizda nima qilayotgan edingiz? | Что вы делали вчера в девять вечера?
g The children ____ in the garden all morning. | were playing | was playing / were play | Bolalar ertalab bog‘da o‘ynab yurishdi. | Дети всё утро играли в саду.
g I ____ attention, so I didn’t hear the question. | wasn’t paying | weren’t paying / didn’t paying | E’tibor bermayotgan edim, shuning uchun savolni eshitmadim. | Я не слушал внимательно и не услышал вопрос.
G At six this morning everyone ____. | was sleeping | were sleep / was sleep | Bugun ertalab oltida hamma uxlayotgan edi. | Сегодня в шесть утра все спали.
G Why ____ they shouting? | were | was / did | Nega ular baqirishayotgan edi? | Почему они кричали?
o The wind was blowing and dogs were barking. | Shamol esayotgan, itlar hurayotgan edi. | Дул ветер, и лаяли собаки.
o Who were you talking to at the door? | Eshik oldida kim bilan gaplashayotgan edingiz? | С кем ты разговаривал у двери?
rule When and while: the long and the short
pic **Uzun chiziq va chaqmoq.** Uzun ish — chiziq: **was / were + -ing**. Uni to‘satdan **chaqmoq** (qisqa ish, **-ed**) kesib o‘tadi. **while** — chiziq oldida, **when** — chaqmoq oldida. | **Длинная линия и молния.** Долгое дело — линия: **was / were + -ing**. Её вдруг пересекает **молния** — короткое дело (**-ed**). **while** стоит перед линией, **when** — перед молнией. | **A long line and a flash of lightning.** The long action is a line: **was / were + -ing**. A short one (**-ed**) cuts it like lightning. **while** goes before the line, **when** before the lightning.
uz Uzun ish: **was / were + -ing**; qisqa ish: Past Simple.
ru Долгое дело: **was / were + -ing**; короткое: Past Simple.
en The long action: **was / were + -ing**; the short one: Past Simple.
uz **when + chaqmoq**: **I was reading when the lights went out.**
ru **when + молния**: **I was reading when the lights went out.**
en **when + lightning**: **I was reading when the lights went out.**
uz **while + chiziq**: **While I was reading, the lights went out.**
ru **while + линия**: **While I was reading, the lights went out.**
en **while + line**: **While I was reading, the lights went out.**
uz Ketma-ket ikki qisqa ish: ikkalasi ham Past Simple: **When he knocked, I opened the door.**
ru Два коротких дела подряд — оба в Past Simple: **When he knocked, I opened the door.**
en Two short actions one after the other: both Past Simple: **When he knocked, I opened the door.**
ex We were having dinner when he arrived. | U kelganda kechki ovqat yeyayotgan edik. | Мы ужинали, когда он пришёл.
ex While she was driving, she saw a fox. | Mashina haydab ketayotib, u tulkini ko‘rdi. | Когда она ехала за рулём, она увидела лису.
ex When the bell rang, everyone stood up. | Qo‘ng‘iroq chalinganda hamma o‘rnidan turdi. | Когда прозвенел звонок, все встали.
no I was breaking my arm while I was skiing. | I broke my arm while I was skiing. | Sindirish — bir lahza: Past Simple. | Сломать — это миг: Past Simple. | Breaking is one moment: Past Simple.
no While the phone rang, I was sleeping. | When the phone rang, I was sleeping. | Chaqmoq oldida — **when**. | Перед молнией — **when**. | Before the lightning use **when**.
g I ____ in the park when it started to rain. | was running | ran always / were running | Yomg‘ir boshlanganda bog‘da yugurayotgan edim. | Я бегал в парке, когда начался дождь.
g While we were waiting, a bus ____ past. | drove | was driven / driving | Biz kutib turganimizda, yonimizdan avtobus o‘tib ketdi. | Пока мы ждали, мимо проехал автобус.
g ____ I was cooking, my brother set the table. | While | During / Until | Men ovqat pishirayotganimda akam dasturxon tuzadi. | Пока я готовил, брат накрыл на стол.
g She was crossing the road when she ____ her phone. | dropped | was dropping / drop | U yo‘lni kesib o‘tayotganda telefonini tushirib yubordi. | Она переходила дорогу, когда уронила телефон.
G They ____ TV when the power cut happened. | were watching | was watching / watch | Chiroq o‘chganda ular televizor ko‘rayotgan edi. | Они смотрели телевизор, когда отключили свет.
G While he was running away, the thief ____ his bag. | lost | was losing / loses | O‘g‘ri qochayotib, sumkasini yo‘qotdi. | Убегая, вор потерял сумку.
o I was sleeping when somebody knocked. | Kimdir taqillatganda uxlayotgan edim. | Я спал, когда кто-то постучал.
o What were you doing when it happened? | Bu sodir bo‘lganda nima qilayotgan edingiz? | Что вы делали, когда это случилось?
story The shadow at the door
s It was a dark night, and it was raining hard.
s Malika was reading in bed when the lights went out.
s While she was looking for a candle, she heard a noise at the door.
s Somebody was knocking, slowly and softly.
br
s She saw a big shadow behind the glass and her heart jumped.
s “Who is it?” she whispered.
s When she opened the door, she started to laugh.
s It was the neighbour’s horse, and it was eating her flowers.
t Malika was reading when the lights went out. | 2
f She was looking for her phone. | 3
f The shadow was a man. | 8
c What was the weather like? | It was raining. | It was snowing. / It was sunny. | 1
c What was the horse doing? | eating flowers | sleeping / running away | 8
== passport | Hayotiy tajriba | Опыт | Experience
w Boshimdan o‘tganlar | Что я пережил | Things I have done
+ n | experience | опыт | tajriba | Working there was a great experience. | Работа там была отличным опытом. | U yerda ishlash ajoyib tajriba bo‘ldi. | «Ekspert» bilan qarindosh: tajribasi ko‘p odam — ekspert. | Родня слову «эксперт»: у кого большой опыт, тот эксперт.
+ n | culture | культура | madaniyat | I am interested in Japanese culture. | Меня интересует японская культура. | Yapon madaniyatiga qiziqaman. | «Kultura» — bir xil so‘z: el ekib-o‘stirgan narsalar. | То же слово, только ударение впереди: «КАЛчер».
+ v | taste#taste-food | пробовать на вкус | tatib ko‘rmoq | You should taste this cheese. | Тебе стоит попробовать этот сыр. | Bu pishloqni tatib ko‘rishing kerak. | «Teyst» — «test»: ovqatni tildan test qilish. | taste — почти test: язык проводит тест еды.
+ n | waterfall#a-high-waterfall | водопад | sharshara | We have never seen a waterfall. | Мы никогда не видели водопада. | Biz hech qachon sharshara ko‘rmaganmiz. | water (suv) + fall (tushmoq): tushayotgan suv. | water (вода) + fall (падать): падающая вода.
+ a | famous | знаменитый | mashhur | He has met a famous singer. | Он встречал знаменитого певца. | U mashhur xonanda bilan uchrashgan. | «Feym» — shon-shuhrat; -ous — to‘la: shon-shuhratga to‘la. | fame (слава) + ous (полный): полный славы.
w Ishlar | Дела | Things to do
+ v | prepare | готовить(ся) | tayyorlamoq | We must prepare for the exam. | Мы должны подготовиться к экзамену. | Imtihonga tayyorlanishimiz kerak. | pre — oldin: oldindan qilinadigan ish — tayyorgarlik. | pre — «до»: то, что делают до события, — подготовка.
+ n | task | задача, задание | vazifa | This task is easy. | Это задание лёгкое. | Bu vazifa oson. | «Task» — «tosh»: vazifani toshdek ko‘tarib, joyiga qo‘yasan. | «Таск» — «таскать»: задачу тащишь, пока не сделаешь.
+ v | reply | отвечать | javob yozmoq | Please reply to my message. | Пожалуйста, ответь на моё сообщение. | Iltimos, xabarimga javob yoz. | re (qayta): xabar keldi — sen uni qaytarib yuborasan. Re: xatda ham bor. | re — «обратно»: в письмах стоит Re: — это и есть ответ.
+ v | invite over | приглашать к себе | uyga taklif qilmoq | Let’s invite over some friends. | Давай пригласим к себе друзей. | Keling, do‘stlarni uyga taklif qilaylik. | invite (taklif) + over (ustidan o‘tib): ostonadan o‘tib kelsin. | invite (пригласить) + over (через): через порог — к себе.
+ n | mess | беспорядок | tartibsizlik | Your room is a mess. | В твоей комнате беспорядок. | Xonang tartibsiz. | «Mes» — «mix»: hamma narsa aralashib ketgan. | «Месс» — «месиво»: всё перемешано.
rule Have you ever …? Never in my life
pic **Hayot qutisi.** Ichida tajribalar yig‘ilgan: qachonligi muhim emas, **bor yoki yo‘qligi** muhim. Qutini **have / has** ochadi: I **have seen** the sea. | **Копилка жизни.** В ней лежит опыт: неважно когда, важно, **есть он или нет**. Копилку открывает **have / has**: I **have seen** the sea. | **The box of your life.** Your experiences are in it: when does not matter, only **whether it is there**. The key to the box is **have / has**: I **have seen** the sea.
uz Tuzilishi: **have / has + 3-shakl**: **seen, been, eaten, worked**.
ru Форма: **have / has + третья форма**: **seen, been, eaten, worked**.
en Form: **have / has + third form**: **seen, been, eaten, worked**.
uz «Hech … mi?»: **Have you ever eaten sushi?**
ru «Когда-нибудь?»: **Have you ever eaten sushi?**
en “At any time?”: **Have you ever eaten sushi?**
uz «Hech qachon»: **never** — **not** kerak emas: **I have never flown.**
ru «Никогда»: **never** — без **not**: **I have never flown.**
en “At no time”: **never** — without **not**: **I have never flown.**
uz Qachonligini aytsangiz — quti yopiladi, Past Simple: **I saw it in 2020.**
ru Назвали время — копилка закрылась, Past Simple: **I saw it in 2020.**
en Say when — and the box closes, Past Simple: **I saw it in 2020.**
ex She has been to India twice. | U Hindistonda ikki marta bo‘lgan. | Она дважды была в Индии.
ex Have you ever met a famous person? | Hech mashhur odam bilan uchrashganmisiz? | Ты когда-нибудь встречал знаменитость?
ex I have never tasted papaya. | Men hech qachon papaya tatib ko‘rmaganman. | Я никогда не пробовал папайю.
no I have seen him yesterday. | I saw him yesterday. | **yesterday** — aniq vaqt: Past Simple. | **yesterday** — точное время: Past Simple. | **yesterday** says when: Past Simple.
no He has never saw snow. | He has never seen snow. | 3-shakl kerak: **seen**. | Нужна третья форма: **seen**. | You need the third form: **seen**.
g Have you ever ____ a horse? | ridden | rode / ride | Hech ot minganmisiz? | Ты когда-нибудь ездил верхом?
g She ____ never been late for work. | has | have / is | U ishga hech qachon kechikmagan. | Она никогда не опаздывала на работу.
g We ____ to Khiva last spring. | went | have gone / have been | O‘tgan bahorda Xivaga bordik. | Прошлой весной мы ездили в Хиву.
g I ____ this film three times. | have seen | have saw / has seen | Bu filmni uch marta ko‘rganman. | Я видел этот фильм три раза.
G ____ he ever broken a bone? | Has | Did / Have | U hech suyagini sindirganmi? | Он когда-нибудь ломал кость?
G They have ____ eaten Korean food. | never | ever / not never | Ular hech qachon koreys taomini yemagan. | Они никогда не ели корейскую еду.
o I have never seen a famous actor. | Men hech qachon mashhur aktyorni ko‘rmaganman. | Я никогда не видел знаменитого актёра.
o Have you ever written a poem? | Hech she’r yozganmisiz? | Ты когда-нибудь писал стихи?
rule Just, already, yet
pic **Uchta soat.** **just** — choynakdan hali bug‘ chiqyapti (hozirgina). **already** — ish kutilgandan **oldin** bitgan (allaqachon). **yet** — savol va «yo‘q»ning **oxirida** kutib turadi (hali). | **Три часов.** **just** — из чайника ещё идёт пар (только что). **already** — готово **раньше**, чем ждали (уже). **yet** ждёт **в конце** вопроса и отрицания (ещё, уже). | **Three clocks.** **just** — steam is still coming from the kettle (a moment ago). **already** — ready **sooner** than expected. **yet** waits **at the end** of questions and “no”.
uz **just** va **already** o‘rtada turadi: **I have just finished. She has already left.**
ru **just** и **already** стоят в середине: **I have just finished. She has already left.**
en **just** and **already** stand in the middle: **I have just finished. She has already left.**
uz **yet** — oxirida: savol **Have you finished yet?** va inkor **I haven’t finished yet.**
ru **yet** — в конце: вопрос **Have you finished yet?** и отрицание **I haven’t finished yet.**
en **yet** — at the end: a question **Have you finished yet?** and “no” **I haven’t finished yet.**
uz **been** — borib qaytgan, **gone** — ketgan, hali qaytmagan: **He’s gone to the shop.**
ru **been** — съездил и вернулся, **gone** — ушёл и ещё не вернулся: **He’s gone to the shop.**
en **been** — went and came back, **gone** — went and is still there: **He’s gone to the shop.**
ex I have just made some tea. | Hozirgina choy damladim. | Я только что заварил чай.
ex We have already done this task. | Biz bu vazifani allaqachon bajarganmiz. | Мы уже сделали это задание.
ex The post hasn’t come yet. | Pochta hali kelmadi. | Почта ещё не пришла.
no Have you yet eaten? | Have you eaten yet? | **yet** oxirida turadi. | **yet** стоит в конце. | **yet** goes at the end.
no She has gone to Paris twice, and she loves it. | She has been to Paris twice, and she loves it. | Borib qaytgan — **been**. | Съездила и вернулась — **been**. | She came back — **been**.
g Don’t touch the wall. I have ____ painted it. | just | yet / ever | Devorga tegmang. Uni hozirgina bo‘yadim. | Не трогай стену. Я только что её покрасил.
g Has the film started ____? | yet | just / ever | Film boshlandimi? | Фильм уже начался?
g I don’t need the book. I have ____ read it. | already | yet / never | Kitob menga kerak emas. Uni allaqachon o‘qiganman. | Книга мне не нужна. Я её уже прочитал.
g Anna isn’t here. She has ____ to the bank. | gone | been / go | Anna bu yerda yo‘q. U bankka ketgan. | Анны здесь нет. Она ушла в банк.
G They haven’t replied to my letter ____. | yet | already / just | Ular xatimga hali javob yozmadi. | Они ещё не ответили на моё письмо.
G Where have you ____? You are all wet! | been | gone / be | Qayerda eding? Hammayog‘ing ho‘l-ku! | Где ты был? Ты весь мокрый!
o She has just replied to my message. | U hozirgina xabarimga javob yozdi. | Она только что ответила на моё сообщение.
o We have not prepared dinner yet. | Biz hali kechki ovqat tayyorlamadik. | Мы ещё не приготовили ужин.
story The surprise guest
s Bek has never cooked in his life, but today he wants to surprise his wife.
s It is six o’clock, and he has already broken two plates.
s The rice has just burned, and the kitchen is a mess.
s “Have you finished yet?” asks his little son.
br
s Then somebody knocks: it is his mother with a big pot.
s “I have made some plov,” she says. “You called me ten minutes ago, remember?”
s When his wife comes home, she tastes it and smiles.
s “Bek, this is wonderful! Have you ever thought about opening a restaurant?”
t Bek has broken two plates. | 2
f Bek has cooked many times. | 1
f His wife made the plov. | 6
c Who brought the food? | his mother | his son / his neighbour | 5
c What happened to the rice? | It burned. | It was cold. / His son ate it. | 3
== recycle | Istak va shart | Желания и условия | Wishes and conditions
w Nima istaymiz? | Чего мы хотим | What we want
+ v | enjoy | получать удовольствие | zavqlanmoq | I enjoy walking in the rain. | Мне нравится гулять под дождём. | Yomg‘irda sayr qilishdan zavqlanaman. | en + joy (quvonch): quvonchga kirish. | en + joy (радость): войти в радость.
+ v | avoid | избегать | qochmoq, o‘zini olib qochmoq | Try to avoid fast food. | Старайтесь избегать фастфуда. | Tez tayyorlanadigan ovqatdan o‘zingizni tiying. | void — bo‘shliq: chuqurni aylanib o‘tasan. | void — пустота: яму обходишь стороной.
+ v | hope | надеяться | umid qilmoq | I hope to see you soon. | Надеюсь скоро тебя увидеть. | Yaqinda ko‘rishishga umid qilaman. | «Houp» — «hop!» deb sakrab, yetishga umid qilish. | «Хоуп» — «хоп!»: прыгаешь и надеешься допрыгнуть.
+ v | refuse | отказываться | rad etmoq | He may refuse to help. | Он может отказаться помочь. | U yordam berishni rad etishi mumkin. | re + fuse (sug‘urta): sug‘urta kuysa, asbob ishlashni rad etadi. | re + fuse (предохранитель): сгорел — прибор отказывается работать.
+ v | agree | соглашаться | rozi bo‘lmoq | They will agree to pay half. | Они согласятся заплатить половину. | Ular yarmini to‘lashga rozi bo‘ladi. | «Agri» — «ha, gir» yo‘q: green (yashil) chiroq — roziman. | В agree слышно green (зелёный): зелёный свет — согласен.
w Tabiatni asraymiz | Бережём природу | Protecting nature
+ v | protect | защищать | himoya qilmoq | We must protect the forest. | Мы должны защищать лес. | O‘rmonni himoya qilishimiz kerak. | «Protektor» — shinaning himoya qatlami. | «Протектор» — защитный слой шины.
+ n | pollution | загрязнение | ifloslanish | Pollution is a problem in big cities. | Загрязнение — проблема больших городов. | Ifloslanish — katta shaharlarning muammosi. | «Polyushn» — «pol» (yer): polni iflos qilib qo‘yish. | «Поллюшн» — «пол»: кто-то испачкал пол, то есть всю землю.
+ n | electricity | электричество | elektr | This lamp uses little electricity. | Эта лампа потребляет мало электричества. | Bu chiroq kam elektr sarflaydi. | «Elektr» — o‘zimizning so‘z, oxiri -city: elektrsiz shahar qorong‘i. | «Электричество»: в конце city (город) — без тока город тёмный.
+ v | reduce | уменьшать | kamaytirmoq | We need to reduce our costs. | Нам нужно уменьшить расходы. | Xarajatlarni kamaytirishimiz kerak. | re (orqaga) + duce: orqaga tortasan — kamayadi. Do‘konda «reduced» — arzonlashgan. | На ценнике «reduced» — цена уменьшилась.
+ v | disappear | исчезать | yo‘qolib ketmoq | Some animals may disappear. | Некоторые животные могут исчезнуть. | Ayrim hayvonlar yo‘qolib ketishi mumkin. | dis (teskari) + appear (paydo bo‘lmoq): paydo bo‘lishning teskarisi. | dis (наоборот) + appear (появиться): наоборот от «появиться».
rule Enjoy doing, want to do
pic Fe’llarning **ikki poyezdi** bor. **-ing poyezdi** — his va tajriba: enjoy, like, finish, avoid. **to poyezdi** — kelajakka strelka →: want, hope, decide, promise. Birinchi fe’l qaysi poyezdga o‘tqizsa, ikkinchisi o‘shanda ketadi. | У глаголов **два поезда**. **Поезд -ing** — чувства и опыт: enjoy, like, finish, avoid. **Поезд to** — стрелка → в будущее: want, hope, decide, promise. В какой сажает первый глагол, в том второй и едет. | Verbs have **two trains**. **The -ing train** is feelings and experience: enjoy, like, finish, avoid. **The to train** is an arrow → to the future: want, hope, decide, promise. The first verb chooses the train for the second.
uz **-ing** poyezdi: **enjoy, finish, avoid, don’t mind, keep** + **-ing**: **I enjoy cooking.**
ru Поезд **-ing**: **enjoy, finish, avoid, don’t mind, keep** + **-ing**: **I enjoy cooking.**
en The **-ing** train: **enjoy, finish, avoid, don’t mind, keep** + **-ing**: **I enjoy cooking.**
uz **to** poyezdi: **want, hope, decide, promise, agree, refuse, would like** + **to**: **I hope to win.**
ru Поезд **to**: **want, hope, decide, promise, agree, refuse, would like** + **to**: **I hope to win.**
en The **to** train: **want, hope, decide, promise, agree, refuse, would like** + **to**: **I hope to win.**
uz Predlogdan keyin doim **-ing**: **good at swimming, thank you for coming**.
ru После предлога всегда **-ing**: **good at swimming, thank you for coming**.
en After a preposition always **-ing**: **good at swimming, thank you for coming**.
ex She has finished reading the book. | U kitobni o‘qib bo‘ldi. | Она закончила читать книгу.
ex They decided to stay at home. | Ular uyda qolishga qaror qildi. | Они решили остаться дома.
ex He is good at drawing. | U rasm chizishga usta. | Он хорошо рисует.
no I enjoy to dance. | I enjoy dancing. | **enjoy** — **-ing** poyezdi. | **enjoy** — поезд **-ing**. | **enjoy** takes the **-ing** train.
no I want going home. | I want to go home. | **want** — **to** poyezdi. | **want** — поезд **to**. | **want** takes the **to** train.
group -ing poyezdi ; Поезд -ing ; The -ing train : enjoy, avoid, finish, keep
group to poyezdi ; Поезд to ; The to train : want, hope, refuse, decide
g We avoid ____ plastic bags. | using | to use / use | Biz plastik xalta ishlatmaslikka harakat qilamiz. | Мы стараемся не использовать пластиковые пакеты.
g He refused ____ the money. | to take | taking / take | U pulni olishni rad etdi. | Он отказался взять деньги.
g Thank you for ____ me. | helping | to help / help | Yordam berganingiz uchun rahmat. | Спасибо, что помогли мне.
g I would like ____ a cup of coffee. | to have | having / have | Bir piyola qahva ichmoqchi edim. | Я хотел бы чашку кофе.
G They hope ____ a new house next year. | to buy | buying / buy | Ular kelasi yil yangi uy sotib olishga umid qilmoqda. | Они надеются купить новый дом в следующем году.
G Have you finished ____ the kitchen? | cleaning | to clean / clean | Oshxonani tozalab bo‘ldingizmi? | Ты закончил убирать кухню?
o She agreed to help us with the project. | U loyihada bizga yordam berishga rozi bo‘ldi. | Она согласилась помочь нам с проектом.
o I do not mind waiting for you. | Sizni kutishga qarshi emasman. | Я не против подождать вас.
rule If it rains, we will stay
pic **Ikki domino toshi.** Birinchisi yiqilsa — ikkinchisi yiqiladi. **if** toshi hozirgi zamonda turadi, natija toshi — **will** bilan. **if** ning yonida **will** o‘tirmaydi! | **Две костяшки домино.** Упала первая — упадёт вторая. Костяшка с **if** стоит в настоящем времени, а результат — с **will**. Рядом с **if** слово **will** не садится! | **Two dominoes.** If the first falls, the second will fall. The **if** domino is in the present, the result has **will**. **will** never sits next to **if**!
uz **If + Present Simple, … will + fe’l**: **If it rains, we will stay at home.**
ru **If + Present Simple, … will + глагол**: **If it rains, we will stay at home.**
en **If + Present Simple, … will + verb**: **If it rains, we will stay at home.**
uz Joyini almashtirsa ham bo‘ladi, vergul yo‘qoladi: **We will stay at home if it rains.**
ru Можно поменять местами, запятая исчезает: **We will stay at home if it rains.**
en You can swap them, and the comma goes: **We will stay at home if it rains.**
uz Doim rost bo‘lsa, ikkalasi hozirgi zamonda: **If you heat ice, it melts.**
ru Если верно всегда, обе части в настоящем: **If you heat ice, it melts.**
en If it is always true, both parts are present: **If you heat ice, it melts.**
ex If you hurry, you will catch the bus. | Shoshilsangiz, avtobusga ulgurasiz. | Если поторопитесь, успеете на автобус.
ex I won’t go if you don’t come. | Sen kelmasang, men bormayman. | Я не пойду, если ты не придёшь.
ex What will you do if you miss the train? | Poyezdga kechiksangiz nima qilasiz? | Что вы сделаете, если опоздаете на поезд?
no If it will rain, I will take a taxi. | If it rains, I will take a taxi. | **if** yonida **will** bo‘lmaydi. | Рядом с **if** нет **will**. | No **will** next to **if**.
no If she calls, I tell her the news tomorrow. | If she calls, I will tell her the news tomorrow. | Natijada **will** kerak. | В результате нужно **will**. | The result needs **will**.
g If we ____ water, we will help nature. | save | will save / saved | Suvni tejasak, tabiatga yordam beramiz. | Если мы будем беречь воду, мы поможем природе.
g You ____ ill if you eat all that ice cream. | will be | are being / were | Shuncha muzqaymoqni yesangiz, kasal bo‘lib qolasiz. | Ты заболеешь, если съешь всё это мороженое.
g If he ____ tonight, I’ll tell you. | calls | will call / called | U bugun kechqurun qo‘ng‘iroq qilsa, sizga aytaman. | Если он позвонит сегодня вечером, я тебе скажу.
g If you ____ water to 100 degrees, it boils. | heat | will heat / heated | Suvni 100 darajagacha qizdirsangiz, qaynaydi. | Если нагреть воду до 100 градусов, она закипит.
G What ____ you do if you lose your passport? | will | do / did | Pasportingizni yo‘qotsangiz, nima qilasiz? | Что вы сделаете, если потеряете паспорт?
G If they ____ soon, we will start without them. | don’t arrive | won’t arrive / didn’t arrive | Ular tez orada kelmasa, ularsiz boshlaymiz. | Если они скоро не приедут, мы начнём без них.
o If we reduce pollution, everyone will be healthier. | Ifloslanishni kamaytirsak, hamma sog‘lomroq bo‘ladi. | Если мы уменьшим загрязнение, все станут здоровее.
o They will be late if you walk. | Sen piyoda yursang, ular kechikadi. | Они опоздают, если ты пойдёшь пешком.
story The green week
s Our school decided to have a green week.
s “If everyone changes one small thing, the city will change too,” said our teacher.
s Sevara promised to turn off the lights.
s Jasur agreed to walk to school, but he doesn’t enjoy getting up early.
br
s On Friday we counted: we used half as much electricity and only one bag of plastic.
s “What will happen if we do this every week?” asked Sevara.
s “If you keep going,” said the teacher, “I will plant a tree for every class.”
s Now there are twelve young trees behind our school.
t Jasur agreed to walk to school. | 4
f Sevara promised to plant trees. | 3
f They used more electricity than before. | 5
c How many trees are there now? | twelve | seven / one | 8
c What doesn’t Jasur enjoy? | getting up early | walking / counting | 4
`)
