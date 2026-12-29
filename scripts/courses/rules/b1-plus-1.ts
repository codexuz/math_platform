/** English B1+, units 1–5: storytelling, the far future, regrets, looking back, services. */
import { units } from './plan'

export const B1_PLUS_1 = units(`
== book | Hikoya ustasi | Мастер рассказа | The storyteller
w Voqealar | События | Events
+ n | coincidence | совпадение | tasodif, mos kelish | We met by coincidence. | Мы встретились по совпадению. | Biz tasodifan uchrashib qoldik. | co (birga) + incident (voqea): ikki voqea birga sodir bo‘ldi. | co (вместе) + incident (случай): два случая совпали.
+ v | hesitate | колебаться | ikkilanmoq | Don’t hesitate to call me. | Звони мне, не колеблясь. | Menga qo‘ng‘iroq qilishdan tortinma. | «Hezi…» — «hozir… hozir…» deb turib qolish. | «Хезитейт»: «хе… э-э…» — человек мнётся и не решается.
+ v | stare | пристально смотреть | tikilib qaramoq | It’s rude to stare at people. | Невежливо пристально смотреть на людей. | Odamlarga tikilib qarash odobsizlik. | star — yulduz: yulduzga tikilgandek qarash. | star — звезда: уставился, как на кинозвезду.
+ v | wander | бродить | kezib yurmoq | I love to wander around old markets. | Люблю бродить по старым рынкам. | Eski bozorlarni kezishni yaxshi ko‘raman. | wonder — hayron bo‘lmoq (O — ochiq og‘iz), wander — kezmoq (A — oyoqlar). | wOnder — удивляться (рот буквой О), wAnder — бродить (буква А — две ноги).
+ a | exhausted | измученный | holdan toygan | They were completely exhausted. | Они были совершенно измучены. | Ular butunlay holdan toygan edi. | ex (tashqari): ichidagi bor kuch tashqariga chiqib ketdi, mashina tutuni (exhaust) kabi. | ex (наружу): вся сила вышла наружу, как выхлоп (exhaust).
w Kayfiyat | Настроение | Mood
+ a | relieved | испытавший облегчение | yengil tortgan | I was relieved to hear your voice. | Я с облегчением услышал твой голос. | Ovozingni eshitib, yengil tortdim. | re + lie (yotmoq): yelkadan yuk tushdi, endi bemalol yotsa bo‘ladi. | re + lieve (лёгкий, как level): груз сняли, стало легко.
+ a | embarrassed | смущённый | xijolat chekkan | He was embarrassed by the question. | Вопрос его смутил. | Savoldan u xijolat bo‘ldi. | Ikkita r, ikkita s: ikki yuzi ham qizarib ketdi. | Две r, две s: покраснели обе щеки.
+ n | nightmare | кошмар | dahshatli tush | The journey was a nightmare. | Поездка была кошмаром. | Safar dahshatli tushdek bo‘ldi. | night (tun) + mare: tunda keladigan yomon tush. | night (ночь) + mare (почти «кошМАР»): ночной кошмар.
+ v | burst into tears | разрыдаться | yig‘lab yubormoq | I saw her burst into tears. | Я видел, как она разрыдалась. | Uning yig‘lab yuborganini ko‘rdim. | burst — yorilmoq: shar yorilgandek, ko‘z yoshi otilib chiqdi. | burst — лопнуть: слёзы хлынули, как из лопнувшего шара.
+ adv | eventually | в конце концов | oxir-oqibat | We eventually found the road. | В конце концов мы нашли дорогу. | Oxir-oqibat yo‘lni topdik. | event — voqea: ko‘p voqeadan keyin, oxiri. «Ehtimol» emas! | event — событие: после всех событий, наконец. Это не «эвентуально»!
rule Four tenses for one story
pic **Kino suratga olyapmiz.** **Fon** — was / were + -ing (yomg‘ir yog‘ayotgan edi). **Asosiy voqealar** — Past Simple (eshik ochildi). **Orqaga kadr** — had + 3-shakl (u avval kelgan ekan). **Uzoq orqaga kadr** — had been + -ing (ikki soat kutgan edi). | **Снимаем кино.** **Фон** — was / were + -ing (шёл дождь). **Главные события** — Past Simple (дверь открылась). **Кадр назад** — had + третья форма (он пришёл раньше). **Долгий кадр назад** — had been + -ing (он ждал два часа). | **We are shooting a film.** **The background** — was / were + -ing (it was raining). **The main events** — Past Simple (the door opened). **A flashback** — had + third form (he had come earlier). **A long flashback** — had been + -ing (he had been waiting for two hours).
uz Fon: **The sun was setting.** Voqea: **A car stopped.**
ru Фон: **The sun was setting.** Событие: **A car stopped.**
en Background: **The sun was setting.** Event: **A car stopped.**
uz Orqaga kadr: **He had lost his map.**
ru Кадр назад: **He had lost his map.**
en Flashback: **He had lost his map.**
uz Uzoq davom etgan, izi ko‘rinib turgan ish: **had been + -ing**: **He was wet because he had been walking in the rain.**
ru Долгое действие, след которого виден: **had been + -ing**: **He was wet because he had been walking in the rain.**
en A long action that left a trace: **had been + -ing**: **He was wet because he had been walking in the rain.**
uz «Qancha vaqtdan beri» — **had been + -ing … for / since**.
ru «Сколько уже» — **had been + -ing … for / since**.
en “How long” — **had been + -ing … for / since**.
ex Her eyes were red because she had been crying. | Yig‘lagani uchun ko‘zlari qizarib ketgan edi. | Её глаза были красными, потому что она плакала.
ex We had been driving for hours when we saw a light. | Chiroqni ko‘rganimizda soatlab yo‘l yurgan edik. | Мы ехали уже несколько часов, когда увидели огонёк.
ex He opened the letter, read it and smiled. | U xatni ochdi, o‘qidi va jilmaydi. | Он открыл письмо, прочитал и улыбнулся.
no They were waiting for two hours when the bus came at last. | They had been waiting for two hours when the bus came at last. | «Qancha vaqtdan beri» — **had been + -ing**. | «Сколько уже» — **had been + -ing**. | “How long” needs **had been + -ing**.
no I had been knowing him for years before that. | I had known him for years before that. | **know** -ing olmaydi. | **know** не берёт -ing. | **know** does not take -ing.
g The ground was white. It ____ all night. | had been snowing | was snowing always / has been snowing | Yer oppoq edi. Tun bo‘yi qor yoqqan edi. | Земля была белой. Всю ночь шёл снег.
g Suddenly someone ____ my name. | shouted | had been shouting / was shout | To‘satdan kimdir ismimni aytib baqirdi. | Вдруг кто-то выкрикнул моё имя.
g He was exhausted because he ____ since five that morning. | had been working | was working / has worked | U holdan toygan edi, chunki o‘sha kuni ertalab beshdan beri ishlagan edi. | Он был измучен, потому что работал с пяти утра.
g She couldn’t pay because she ____ her purse at home. | had left | has left / was leaving | Hamyonini uyda qoldirgani uchun to‘lay olmadi. | Она не могла заплатить: оставила кошелёк дома.
G How long ____ been living there when the war began? | had they | have they / did they | Urush boshlanganda ular u yerda qachondan beri yashayotgan edi? | Сколько они там уже жили, когда началась война?
G The birds ____ and children were playing when I arrived. | were singing | had sung / sing | Men kelganimda qushlar sayrar, bolalar o‘ynardi. | Когда я пришёл, пели птицы и играли дети.
o We had been wandering for hours. | Biz soatlab kezib yurgan edik. | Мы бродили уже несколько часов.
o She was relieved because we had found it. | Biz uni topganimizdan u yengil tortdi. | Она почувствовала облегчение, потому что мы это нашли.
rule After, before, by the time, as soon as
pic **Vaqt poyezdi vagonlari.** **after** — oldingi vagonni ko‘rsatadi, **before** — keyingisini. **by the time** — bekatga yetganda poyezd **allaqachon ketgan** (had). **as soon as** — ikki vagon bir-biriga **yopishgan**. | **Вагоны поезда времени.** **after** показывает предыдущий вагон, **before** — следующий. **by the time** — вы пришли, а поезд **уже ушёл** (had). **as soon as** — два вагона **вплотную**. | **The carriages of a time train.** **after** points to the one in front, **before** to the one behind. **by the time** — you came, but the train **had already gone** (had). **as soon as** — two carriages **right together**.
uz **after + had yoki Past Simple**: **After she (had) left, I found her phone.**
ru **after + had или Past Simple**: **After she (had) left, I found her phone.**
en **after + had or Past Simple**: **After she (had) left, I found her phone.**
uz **by the time + Past Simple, … had …**: **By the time I got up, they had left.**
ru **by the time + Past Simple, … had …**: **By the time I got up, they had left.**
en **by the time + Past Simple, … had …**: **By the time I got up, they had left.**
uz Ega bir xil bo‘lsa, **after / before / while + -ing**: **After closing the shop, he went home.**
ru Если деятель один, **after / before / while + -ing**: **After closing the shop, he went home.**
en If the person is the same, **after / before / while + -ing**: **After closing the shop, he went home.**
uz **during + ot**, **while + gap**: **during the night, while I was asleep**.
ru **during + существительное**, **while + предложение**: **during the night, while I was asleep**.
en **during + noun**, **while + sentence**: **during the night, while I was asleep**.
ex As soon as he saw the police, he ran. | Politsiyani ko‘rishi bilan u qochdi. | Как только он увидел полицию, он побежал.
ex By the time help came, the fire had stopped. | Yordam yetib kelguncha yong‘in tingan edi. | К приходу помощи пожар уже прекратился.
ex Before leaving, she turned off the gas. | Ketishdan oldin u gazni o‘chirdi. | Перед уходом она выключила газ.
no I fell asleep while the film. | I fell asleep during the film. | Ot oldida — **during**. | Перед существительным — **during**. | Before a noun use **during**.
no After to finish work, we went out. | After finishing work, we went out. | **after** dan keyin **-ing**. | После **after** — **-ing**. | **after** takes **-ing**.
g By the time we reached the cinema, the film ____. | had started | has started / was start | Kinoga yetib borguncha film boshlangan edi. | К нашему приходу фильм уже начался.
g ____ the storm, all the lights went out. | During | While / As soon as | Bo‘ron paytida hamma chiroqlar o‘chdi. | Во время грозы погас весь свет.
g ____ I got home, I had a shower. | As soon as | During / By | Uyga kelishim bilan dush qabul qildim. | Как только я пришёл домой, я принял душ.
g Check your answers before ____ in the test. | handing | to hand / hand | Testni topshirishdan oldin javoblaringizni tekshiring. | Проверьте ответы, прежде чем сдать тест.
G After ____ the news, she burst into tears. | hearing | hear / to hear | Xabarni eshitgach, u yig‘lab yubordi. | Услышав новость, она разрыдалась.
G He broke his leg ____ he was playing football. | while | during / by the time | Futbol o‘ynayotib, u oyog‘ini sindirdi. | Он сломал ногу, когда играл в футбол.
o Umid apologized immediately after he arrived. | Umid kelgan zahoti uzr so‘radi. | Умид извинился сразу после того, как пришёл.
o By the time we arrived, everyone had left. | Yetib borgunimizcha hamma ketib bo‘lgan edi. | Когда мы приехали, все уже ушли.
story The umbrella
s It was raining, and I had been waiting for a taxi for almost an hour.
s A stranger stopped, gave me his umbrella and walked away before I could thank him.
s By the time I got home, I had decided to give it to someone else one day.
br
s Two years later I was wandering through a market in another country when it began to pour.
s A young woman was standing under a tree, and she looked exhausted.
s I didn’t hesitate: I gave her the umbrella.
s She stared at it and burst into tears.
s “My father had this umbrella,” she said. “He told me he had given it to a girl in the rain.”
t A stranger gave the writer an umbrella. | 2
f She gave the umbrella away the next day. | 4
f The young woman was angry. | 7
c Whose umbrella had it been? | the woman’s father’s | the writer’s brother’s / a taxi driver’s | 8
c Where did the second meeting happen? | at a market | at a station / at the writer’s home | 4
== robot | Uzoq kelajak | Далёкое будущее | The far future
w Texnologiya | Технологии | Technology
+ n | artificial intelligence | искусственный интеллект | sun’iy intellekt | Can artificial intelligence write music? | Может ли искусственный интеллект писать музыку? | Sun’iy intellekt musiqa yoza oladimi? | art (san’at): qo‘lda yasalgan, tabiiy emas; intelligence — aql. | art (искусство): сделанный руками, не природой; intelligence — ум.
+ v | predict | предсказывать | bashorat qilmoq | Nobody can predict the future. | Никто не может предсказать будущее. | Hech kim kelajakni bashorat qila olmaydi. | pre (oldin) + dict (aytmoq, diktant): oldindan aytmoq. | pre (заранее) + dict (говорить, как «диктант»): сказать заранее.
+ v | run out of | исчерпать, остаться без | tugab qolmoq | We may run out of oil one day. | Однажды у нас может закончиться нефть. | Bir kun neftimiz tugab qolishi mumkin. | run + out: bankadagi suv «yugurib chiqib ketdi». | run + out: всё «убежало» из банки — закончилось.
+ a | renewable | возобновляемый | qayta tiklanadigan | Wind is a renewable source of energy. | Ветер — возобновляемый источник энергии. | Shamol — qayta tiklanadigan energiya manbai. | re + new + able: qaytadan yangi bo‘la oladi. | re + new + able: может снова стать новым.
+ n | shortage | нехватка | tanqislik | There is a shortage of water here. | Здесь нехватка воды. | Bu yerda suv tanqis. | short — kalta: yetmay qoldi, kalta keldi. | short — короткий: не дотянулись, не хватило.
w Insoniyat | Человечество | People and the planet
+ n | population | население | aholi | The population is growing fast. | Население быстро растёт. | Aholi tez o‘sib boryapti. | people (odamlar), popular (ommabop) — bir oila: odamlar soni. | Родня people и popular: сколько народу.
+ v | survive | выживать | omon qolmoq | Few plants survive in the desert. | Немногие растения выживают в пустыне. | Cho‘lda kam o‘simlik omon qoladi. | sur (ustidan) + vive (viva — yasha!): hammasidan o‘tib yashab qolish. | sur (над) + vive (viva — жизнь): пережить всё.
+ v | adapt | приспосабливаться | moslashmoq | Animals adapt to the cold. | Животные приспосабливаются к холоду. | Hayvonlar sovuqqa moslashadi. | «Adapter» — vilkani rozetkaga moslaydi. | «Адаптер» приспосабливает вилку к розетке.
+ n | threat | угроза | tahdid | Plastic is a threat to sea life. | Пластик — угроза для морских обитателей. | Plastik dengiz hayoti uchun tahdid. | «Tret» — three (uch) bilan boshlanadi: uchinchi ogohlantirish — endi tahdid. | «Трет» — «трет(ье) предупреждение»: уже угроза.
+ n | solution | решение | yechim | There is no easy solution. | Простого решения нет. | Oson yechim yo‘q. | solve (yechmoq) → solution (yechim). | solve (решать) → solution (решение).
rule This time tomorrow I’ll be flying
pic **Kelajakdagi veb-kamera.** Kamerani ertangi soat uchga qaratamiz: ish **ayni qizg‘in pallada** — **will be + -ing**. This time tomorrow I’ll be lying on the beach. | **Веб-камера в будущем.** Наводим её на завтра, три часа дня: дело **в самом разгаре** — **will be + -ing**. This time tomorrow I’ll be lying on the beach. | **A webcam in the future.** We point it at three o’clock tomorrow: the action is **in full swing** — **will be + -ing**. This time tomorrow I’ll be lying on the beach.
uz **will be + -ing**: hamma uchun bir xil: **I’ll be working. She’ll be working.**
ru **will be + -ing**: одинаково для всех: **I’ll be working. She’ll be working.**
en **will be + -ing**: the same for all: **I’ll be working. She’ll be working.**
uz Aniq payt: **at ten tomorrow, this time next week**.
ru Точный момент: **at ten tomorrow, this time next week**.
en An exact moment: **at ten tomorrow, this time next week**.
uz Muloyim savol: **Will you be using the car tonight?**
ru Вежливый вопрос о планах: **Will you be using the car tonight?**
en A polite question about plans: **Will you be using the car tonight?**
uz Tugallangan qisqa ish uchun oddiy **will**: **I’ll call you at ten.**
ru Для короткого действия — простое **will**: **I’ll call you at ten.**
en For one short action — simple **will**: **I’ll call you at ten.**
ex Don’t phone at eight. We’ll be having dinner. | Sakkizda qo‘ng‘iroq qilma. Biz ovqatlanayotgan bo‘lamiz. | Не звони в восемь. Мы будем ужинать.
ex This time next year she’ll be living in Berlin. | Kelasi yil shu paytda u Berlinda yashayotgan bo‘ladi. | В это время через год она будет жить в Берлине.
ex Will you be passing the post office? | Pochta yonidan o‘tasizmi? | Вы будете проходить мимо почты?
no This time tomorrow I will flying to Rome. | This time tomorrow I will be flying to Rome. | **be** tushib qolgan. | Пропало **be**. | **be** is missing.
no At six she will be cook dinner. | At six she will be cooking dinner. | **-ing** kerak. | Нужно **-ing**. | You need **-ing**.
g This time next week we ____ in the sea. | will be swimming | will swimming / swim | Kelasi hafta shu paytda dengizda suzayotgan bo‘lamiz. | В это время через неделю мы будем плавать в море.
g Don’t come at three. The baby ____. | will be sleeping | will have sleep / is sleep | Uchda kelmang. Chaqaloq uxlayotgan bo‘ladi. | Не приходите в три. Малыш будет спать.
g ____ you be using your laptop this evening? | Will | Are / Do | Bugun kechqurun noutbukingni ishlatasanmi? | Ты будешь пользоваться ноутбуком сегодня вечером?
g In 2100 people will probably ____ very different lives. | be living | living / to live | 2100-yilda odamlar, ehtimol, butunlay boshqacha yashayotgan bo‘ladi. | В 2100 году люди, вероятно, будут жить совсем иначе.
G At midnight on Saturday they ____ over the ocean. | will be flying | will flying / be flying | Shanba yarim tunda ular okean ustida uchayotgan bo‘ladi. | В полночь в субботу они будут лететь над океаном.
G I can’t meet you at ten. I ____ an exam. | will be taking | will taking / take always | O‘nda uchrasha olmayman. Imtihon topshirayotgan bo‘laman. | Я не могу встретиться в десять. Я буду сдавать экзамен.
o Robots will be doing most of the work. | Ishning ko‘p qismini robotlar bajarayotgan bo‘ladi. | Большую часть работы будут делать роботы.
o What will you be doing at noon tomorrow? | Ertaga peshinda nima qilayotgan bo‘lasiz? | Что вы будете делать завтра в полдень?
rule By 2050 we will have changed
pic **Marra lentasi.** **by** — marra: «shu vaqtgacha». Marraga yetganda ish **allaqachon bajarilgan** bo‘ladi — **will have + 3-shakl**. By Friday I’ll have finished. | **Финишная ленточка.** **by** — финиш: «к этому времени». Когда добежим, дело **уже будет сделано** — **will have + третья форма**. By Friday I’ll have finished. | **The finishing line.** **by** is the finish: “not later than”. When we reach it, the job **will already be done** — **will have + third form**. By Friday I’ll have finished.
uz **will have + 3-shakl**: **She will have left by six.**
ru **will have + третья форма**: **She will have left by six.**
en **will have + third form**: **She will have left by six.**
uz Belgisi: **by Friday, by the time you come, by 2050, in two years’ time**.
ru Подсказки: **by Friday, by the time you come, by 2050, in two years’ time**.
en Signals: **by Friday, by the time you come, by 2050, in two years’ time**.
uz **by the time** dan keyin **will** yo‘q: **By the time you arrive, I’ll have cooked.**
ru После **by the time** нет **will**: **By the time you arrive, I’ll have cooked.**
en No **will** after **by the time**: **By the time you arrive, I’ll have cooked.**
uz Taqqoslang: **at six I’ll be cooking** (jarayon) — **by six I’ll have cooked** (tayyor).
ru Сравните: **at six I’ll be cooking** (процесс) — **by six I’ll have cooked** (готово).
en Compare: **at six I’ll be cooking** (going on) — **by six I’ll have cooked** (ready).
ex By next June he will have finished school. | Kelasi iyungacha u maktabni tugatgan bo‘ladi. | К следующему июню он уже закончит школу.
ex Will they have repaired the road by Monday? | Ular dushanbagacha yo‘lni ta’mirlab bo‘lishadimi? | Они отремонтируют дорогу к понедельнику?
ex We won’t have eaten by then. | U paytgacha ovqatlanib bo‘lmaymiz. | К тому времени мы ещё не поедим.
no By 2030 I will finished university. | By 2030 I will have finished university. | **have** tushib qolgan. | Пропало **have**. | **have** is missing.
no By the time you will come, I will have left. | By the time you come, I will have left. | **by the time** dan keyin hozirgi zamon. | После **by the time** — настоящее. | Use the present after **by the time**.
group at: jarayon ; at: процесс ; at: in progress : I’ll be cooking, we’ll be flying, she’ll be sleeping
group by: tayyor ; by: готово ; by: done : I’ll have cooked, we’ll have landed, she’ll have left
g By the end of the week she ____ all her exams. | will have taken | will be take / takes | Hafta oxirigacha u hamma imtihonini topshirib bo‘ladi. | К концу недели она сдаст все экзамены.
g By the time you ____ this letter, I will have left the country. | read | will read / will have read | Bu xatni o‘qiguningcha men mamlakatdan ketgan bo‘laman. | Когда ты прочтёшь это письмо, меня уже не будет в стране.
g In May they ____ married for fifty years. | will have been | will be being / are | Mayda ular turmush qurganiga ellik yil bo‘ladi. | В мае будет пятьдесят лет, как они женаты.
g Come at eight. I ____ dinner by then. | will have made | will have make / make | Sakkizda kel. Ungacha kechki ovqatni tayyorlab bo‘laman. | Приходи в восемь. К тому времени я приготовлю ужин.
G Scientists hope they ____ a solution by 2040. | will have found | will have find / have find | Olimlar 2040-yilgacha yechim topib bo‘lishga umid qilyapti. | Учёные надеются, что найдут решение к 2040 году.
G ____ the snow have melted by March? | Will | Has / Does | Martgacha qor erib bo‘ladimi? | Снег растает к марту?
o By then we’ll have run out of money. | U paytgacha pulimiz tugagan bo‘ladi. | К тому времени у нас закончатся деньги.
o By 2050 the population will have doubled. | 2050-yilgacha aholi ikki baravar ko‘paygan bo‘ladi. | К 2050 году население удвоится.
story A letter to 2050
s Our class is writing letters, and we are going to bury them behind the school.
s “By the time you read this,” wrote Jahongir, “I will have become a pilot, and I will be flying to the Moon twice a week.”
s “Cars will have disappeared,” wrote Malika. “People will be using bicycles that never get tired.”
br
s Our teacher read them all and smiled.
s “What will you be doing in 2050?” we asked her.
s “I’ll be seventy-eight,” she said, “so I will have forgotten most of your names.”
s Then she wrote one line and put it in the box.
s We looked at it later: “This time in 2050 I will be sitting right here, waiting for you all.”
t Jahongir wants to be a pilot. | 2
f Malika thinks there will be more cars. | 3
f The teacher didn’t write anything. | 7
c Where will they put the letters? | behind the school | on the Moon / in the library | 1
c What will the teacher be doing in 2050? | waiting for them | flying a plane / writing letters | 8
== sad | Afsus va orzular | Сожаления и мечты | Regrets and wishes
w Xatolar | Ошибки | Mistakes
+ v | blame | обвинять | ayblamoq | Don’t blame me for this. | Не вини меня в этом. | Buning uchun meni ayblama. | flame — olang: ayblov ham kuydiradi. | flame — пламя: обвинение тоже обжигает.
+ n | consequence | последствие | oqibat | Every choice has a consequence. | У каждого выбора есть последствие. | Har bir tanlovning oqibati bor. | sequence — ketma-ketlik: bir ishning orqasidan keladigan narsa. | sequence — последовательность: то, что следует за делом.
+ v | ignore | игнорировать | e’tibor bermaslik | You can’t ignore the problem. | Нельзя игнорировать проблему. | Muammoga e’tibor bermay bo‘lmaydi. | «Ignor qilmoq» — chatda xabarni ko‘rib, javob bermaslik. | «Игнор» в чате: увидел — и не ответил.
+ v | take a risk | рисковать | tavakkal qilmoq | Sometimes you have to take a risk. | Иногда приходится рисковать. | Ba’zan tavakkal qilish kerak. | «Risk» — bir xil so‘z; uni qo‘lga «olasan» (take). | «Риск» «берут» на себя: take.
+ a | selfish | эгоистичный | xudbin | It was a selfish decision. | Это было эгоистичное решение. | Bu xudbin qaror edi. | self (o‘zi) + ish: faqat o‘zini o‘ylaydi. Selfi ham faqat o‘zing! | self (сам) + ish: думает о себе. На селфи — тоже только ты сам.
w Orzular | Мечты | Dreams
+ n | wish#make-a-wish | желание | tilak | Close your eyes and make a wish. | Закрой глаза и загадай желание. | Ko‘zingni yumib, tilak tila. | «Wish» — shamni puflash tovushi: vish-sh! | «Виш-ш» — так задувают свечи на торте.
+ v | come true | сбываться | ro‘yobga chiqmoq | I hope your dreams come true. | Надеюсь, твои мечты сбудутся. | Umid qilamanki, orzularing ro‘yobga chiqadi. | come (kelmoq) + true (rost): orzu rostga aylanib keldi. | come (прийти) + true (правда): мечта пришла в правду.
+ n | disappointment | разочарование | hafsalasi pir bo‘lish | He tried to hide his disappointment. | Он пытался скрыть разочарование. | U hafsalasi pir bo‘lganini yashirishga urindi. | dis + appointment: uchrashuv bo‘lmadi — ko‘ngil qoldi. | dis + appointment: встреча не состоялась — разочарование.
+ a | ashamed | пристыженный | uyalgan | She was ashamed of her words. | Ей было стыдно за свои слова. | U gapidan uyaldi. | shame — uyat: sharmanda bilan boshlanishi o‘xshash «sh». | shame — стыд: «ш-ш, не рассказывай никому!»
+ v | forgive | прощать | kechirmoq | I hope you can forgive me. | Надеюсь, ты сможешь меня простить. | Umid qilamanki, meni kechira olasan. | for + give: gina-kudurat o‘rniga tinchlik berish. | for + give: дать мир вместо обиды.
rule If I had known: too late to change
pic **Yopilgan eshik.** O‘tmishni o‘zgartirib bo‘lmaydi, faqat tasavvur qilamiz: «Bilganimda edi…» Tush dunyosida fe’l yana bir qadam orqaga ketadi: **had + 3-shakl**, natija — **would have + 3-shakl**. | **Закрытая дверь.** Прошлого не изменить, можно только представить: «Если бы я тогда знал…» В мире мечты глагол делает ещё шаг назад: **had + третья форма**, а результат — **would have + третья форма**. | **A closed door.** You cannot change the past, only imagine: “If I had known…” In the dream world the verb takes one more step back: **had + third form**, and the result is **would have + third form**.
uz **If + had + 3-shakl, … would have + 3-shakl**.
ru **If + had + третья форма, … would have + третья форма**.
en **If + had + third form, … would have + third form**.
uz Ma’nosi teskari: **If I had studied, I would have passed** = o‘qimadim, o‘tmadim.
ru На деле всё наоборот: **If I had studied, I would have passed** = не учил и не сдал.
en In fact it is the opposite: **If I had studied, I would have passed** = I didn’t study, I didn’t pass.
uz Aniq bo‘lmasa — **might have / could have**: **You could have been hurt.**
ru Не уверены — **might have / could have**: **You could have been hurt.**
en Not sure — **might have / could have**: **You could have been hurt.**
uz **if** tomonida **would** yo‘q!
ru На стороне **if** нет **would**!
en No **would** on the **if** side!
ex If we had left earlier, we wouldn’t have missed the plane. | Ertaroq chiqqanimizda, samolyotga kechikmasdik. | Если бы мы вышли раньше, мы бы не опоздали на самолёт.
ex I would have helped if you had asked me. | So‘raganingda, yordam bergan bo‘lardim. | Я бы помог, если бы ты попросил.
ex What would you have done? | Sen nima qilgan bo‘larding? | Что бы ты сделал?
no If I would have known, I would have come. | If I had known, I would have come. | **if** yonida **would** yo‘q. | Рядом с **if** нет **would**. | No **would** next to **if**.
no If she had called, I would came. | If she had called, I would have come. | Natija: **would have + 3-shakl**. | Результат: **would have + третья форма**. | The result: **would have + third form**.
g If he ____ the map, he wouldn’t have got lost. | had taken | took / would have taken | Xaritani olganida, adashmagan bo‘lardi. | Если бы он взял карту, он бы не заблудился.
g We would have bought it if it ____ cheaper. | had been | would have been / has been | Arzonroq bo‘lganida, sotib olgan bo‘lardik. | Мы бы купили это, если бы оно было дешевле.
g If you had told me the truth, I ____ angry. | wouldn’t have been | hadn’t been / won’t have been | Rostini aytganingda, jahlim chiqmasdi. | Если бы ты сказал мне правду, я бы не рассердился.
g What ____ if nobody had helped them? | would have happened | had happened / would happened | Hech kim yordam bermaganida, nima bo‘lardi? | Что бы случилось, если бы им никто не помог?
G If I ____ your message, I would have called you back. | had seen | saw / would see | Xabaringni ko‘rganimda, qayta qo‘ng‘iroq qilgan bo‘lardim. | Если бы я увидел твоё сообщение, я бы перезвонил.
G She ____ the race if she hadn’t fallen. | would have won | had won / would win have | Yiqilmaganida, u poygada yutgan bo‘lardi. | Она бы выиграла гонку, если бы не упала.
o If you had listened, nobody would have worried. | Quloq solganingda, hech kim xavotir olmasdi. | Если бы ты слушал, никто бы не волновался.
o They would have forgiven you. | Ular seni kechirgan bo‘lardi. | Они бы тебя простили.
rule I wish: the magic lamp
pic **Sehrli chiroq.** **I wish** deysiz — fe’l bir qadam orqaga ketadi. Hozir uchun — Past: I wish I **had** a car. O‘tmish uchun — yana bir qadam: I wish I **had had** a car then. Boshqa odam uchun — **would**: I wish you **would** stop. | **Волшебная лампа.** Говорите **I wish** — и глагол делает шаг назад. О настоящем — Past: I wish I **had** a car. О прошлом — ещё шаг: I wish I **had had** a car then. О чужом поведении — **would**: I wish you **would** stop. | **A magic lamp.** Say **I wish** and the verb takes a step back. About now — the past: I wish I **had** a car. About the past — one more step: I wish I **had had** a car then. About other people — **would**: I wish you **would** stop.
uz Hozir: **I wish + Past Simple**: **I wish I were taller. I wish I knew.**
ru Сейчас: **I wish + Past Simple**: **I wish I were taller. I wish I knew.**
en Now: **I wish + Past Simple**: **I wish I were taller. I wish I knew.**
uz O‘tmish: **I wish + had + 3-shakl**: **I wish I hadn’t said it.**
ru Прошлое: **I wish + had + третья форма**: **I wish I hadn’t said it.**
en The past: **I wish + had + third form**: **I wish I hadn’t said it.**
uz Birovning odati jahlingizni chiqarsa: **I wish + he / you would**: **I wish you wouldn’t shout.**
ru Раздражает чужая привычка: **I wish + he / you would**: **I wish you wouldn’t shout.**
en Someone’s habit annoys you: **I wish + he / you would**: **I wish you wouldn’t shout.**
uz **If only** — xuddi shu, lekin kuchliroq: **If only I had listened!**
ru **If only** — то же самое, но сильнее: **If only I had listened!**
en **If only** is the same but stronger: **If only I had listened!**
ex I wish we lived near the sea. | Qaniydi dengiz yaqinida yashasak. | Жаль, что мы не живём у моря.
ex She wishes she had chosen another school. | U boshqa maktabni tanlamaganidan afsusda. | Она жалеет, что не выбрала другую школу.
ex I wish it would stop raining. | Qaniydi yomg‘ir tinsa. | Скорее бы кончился дождь.
no I wish I can fly. | I wish I could fly. | Bir qadam orqaga: **could**. | Шаг назад: **could**. | One step back: **could**.
no I wish I didn’t eat so much yesterday. | I wish I hadn’t eaten so much yesterday. | **yesterday** — o‘tmish: **had + 3-shakl**. | **yesterday** — прошлое: **had + третья форма**. | **yesterday** is the past: **had + third form**.
g I wish I ____ the answer, but I don’t. | knew | know / had known then | Qaniydi javobni bilsam, lekin bilmayman. | Жаль, что я не знаю ответа.
g He wishes he ____ harder at school when he was young. | had studied | has studied / would study | U yoshligida maktabda yaxshiroq o‘qimaganidan afsusda. | Он жалеет, что в юности плохо учился в школе.
g I wish you ____ leave your shoes in the kitchen! | wouldn’t | won’t / don’t | Qaniydi tuflingni oshxonada qoldirmasang! | Когда же ты перестанешь оставлять обувь на кухне!
g If only we ____ the last bus! Now we have to walk. | hadn’t missed | didn’t miss / wouldn’t miss | Attang, oxirgi avtobusga kechikmaganimizda edi! Endi piyoda yurishga to‘g‘ri keladi. | Если бы мы только не опоздали на последний автобус! Теперь придётся идти пешком.
G She wishes she ____ taller. She can’t reach the shelf. | were | is / will be | U bo‘yi balandroq bo‘lishini istardi. Tokchaga yetolmayapti. | Она хотела бы быть выше. Ей не достать до полки.
G I wish I ____ that selfish email last night. | hadn’t sent | didn’t send / haven’t sent | Kecha o‘sha xudbin xatni jo‘natmaganimda edi. | Жаль, что я вчера вечером отправил то эгоистичное письмо.
o Dad wishes he could forgive him. | Dadam uni kechira olishni istardi. | Папа хотел бы его простить.
o If only I had not ignored her advice! | Attang, uning maslahatiga quloq solganimda edi! | Если бы я только не проигнорировал её совет!
story Two brothers
s Akmal and Davron hadn’t spoken to each other for eleven years.
s It had started with a stupid argument about a car.
s “If he had apologized, I would have forgiven him,” Akmal used to say.
s “I wish he would call me,” Davron told his wife every New Year.
br
s Then their mother became ill, and they met in the hospital corridor.
s Both of them were ashamed, and neither knew what to say.
s “I wish I hadn’t sold that car,” said Davron at last.
s “If you hadn’t sold it, it would have broken down by now,” said Akmal, and they both began to laugh.
t They had argued about a car. | 2
f Davron didn’t want to hear from his brother. | 4
f They met at a wedding. | 5
c Who sold the car? | Davron | Akmal / their mother | 7
c How long had they not spoken? | eleven years | one year / since the summer | 1
== exam | O‘tmishga nazar | Взгляд назад | Looking back
w Tahlil | Разбор | Working it out
+ v | assume | предполагать, считать | deb o‘ylamoq, faraz qilmoq | Don’t assume that he knows. | Не думай, что он знает. | U biladi, deb o‘ylama. | «Asyum» — «a, shu-ku!» deb tekshirmay o‘ylab qo‘yish. | «Эсьюм» — «а, ну и так ясно!» — решить без проверки.
+ n | misunderstanding | недоразумение | anglashilmovchilik | It was just a misunderstanding. | Это было просто недоразумение. | Bu shunchaki anglashilmovchilik edi. | mis (noto‘g‘ri) + understanding (tushunish). | mis (неверно) + understanding (понимание).
+ v | confess | признаваться | iqror bo‘lmoq | The thief decided to confess. | Вор решил признаться. | O‘g‘ri iqror bo‘lishga qaror qildi. | con + fess (professor — ochiq gapiradi): hammasini ochiq aytish. | con + fess (как «профессор» — говорить вслух): сказать всё вслух.
+ a | guilty | виновный, виноватый | aybdor | She felt guilty all day. | Она весь день чувствовала себя виноватой. | U kun bo‘yi o‘zini aybdor his qildi. | «Gilti» — gilt (oltin suvi) yuritib yashirilgan ayb. | «Гилти»: в парфюме Guilty — «виновен в аромате».
+ n | proof | доказательство | isbot | Do you have any proof? | У вас есть доказательство? | Isbotingiz bormi? | waterproof — suv o‘tkazmasligi isbotlangan. | waterproof — доказано, что не пропускает воду.
w Fe’l-atvor | Характер | Character
+ a | sensible | разумный | aqlli, oqilona | That was a sensible idea. | Это была разумная идея. | Bu oqilona fikr edi. | sensible — aql (sense) bilan; sensitive — his bilan. | sensible — со смыслом (sense); sensitive — чувствительный.
+ a | stubborn | упрямый | o‘jar | My uncle is a stubborn man. | Мой дядя — упрямый человек. | Amakim o‘jar odam. | stub — to‘nka + born (tug‘ilgan): to‘nka bo‘lib tug‘ilgan. | stub — пень + born (рождённый): родился пнём, не сдвинешь.
+ a | grateful | благодарный | minnatdor | We are grateful for your help. | Мы благодарны за вашу помощь. | Yordamingiz uchun minnatdormiz. | grazie (italyancha «rahmat») + ful: rahmatga to‘la. | grazie (итал. «спасибо») + ful: полный «спасибо».
+ v | rely on | полагаться на | tayanmoq | You can always rely on me. | Ты всегда можешь на меня положиться. | Menga doim tayanishing mumkin. | «Rels»: poyezd relsga tayanib yuradi. | «Рельс»: поезд полагается на рельсы.
+ v | overreact | слишком бурно реагировать | haddan ortiq ta’sirlanmoq | Try not to overreact. | Постарайся не реагировать слишком бурно. | Haddan ortiq ta’sirlanmaslikka harakat qil. | over (ortiq) + react (reaksiya). | over (слишком) + react (реагировать).
rule Should have: the wise voice after
pic **Yelkadagi kichik ustoz** ish o‘tgandan keyin gapiradi: «Shunday qilishing kerak edi!» — **should have + 3-shakl**. «Qilmasliging kerak edi!» — **shouldn’t have + 3-shakl**. | **Маленький учитель на плече** говорит, когда всё уже случилось: «Надо было!» — **should have + третья форма**. «Не надо было!» — **shouldn’t have + третья форма**. | **A little teacher on your shoulder** speaks when it is too late: “You should have done it!” — **should have + third form**. “You shouldn’t have!” — **shouldn’t have + third form**.
uz Kerak edi, lekin qilinmadi: **You should have called.**
ru Надо было, но не сделали: **You should have called.**
en It was right but was not done: **You should have called.**
uz Kerak emas edi, lekin qilindi: **I shouldn’t have eaten that.**
ru Не надо было, но сделали: **I shouldn’t have eaten that.**
en It was wrong but was done: **I shouldn’t have eaten that.**
uz Imkoni bor edi, foydalanilmadi: **could have**: **You could have told me!**
ru Можно было, но не воспользовались: **could have**: **You could have told me!**
en It was possible but was not done: **could have**: **You could have told me!**
uz Behuda qilindi: **needn’t have**: **You needn’t have cooked. We’ve eaten.**
ru Сделали зря: **needn’t have**: **You needn’t have cooked. We’ve eaten.**
en Done for nothing: **needn’t have**: **You needn’t have cooked. We’ve eaten.**
ex I should have listened to my father. | Otamning gapiga quloq solishim kerak edi. | Надо было слушать отца.
ex He shouldn’t have shouted at the children. | U bolalarga baqirmasligi kerak edi. | Ему не следовало кричать на детей.
ex We could have stayed longer. | Uzoqroq qolishimiz mumkin edi. | Мы могли бы остаться подольше.
no You should have went to the doctor. | You should have gone to the doctor. | 3-shakl: **gone**. | Третья форма: **gone**. | Third form: **gone**.
no I should to have told her. | I should have told her. | **should** dan keyin **to** yo‘q. | После **should** нет **to**. | No **to** after **should**.
g I’m so tired today. I ____ to bed earlier last night. | should have gone | should go / should have went | Bugun juda charchaganman. Kecha ertaroq yotishim kerak edi. | Я сегодня такой уставший. Надо было вчера лечь раньше.
g You ____ my diary! It’s private. | shouldn’t have read | shouldn’t read have / must have read | Kundaligimni o‘qimasliging kerak edi! Bu shaxsiy. | Ты не должен был читать мой дневник! Это личное.
g Why did you walk? I ____ you in my car. | could have driven | could drive have / can have drove | Nega piyoda yurding? Seni mashinamda olib borib qo‘yishim mumkin edi. | Зачем ты шёл пешком? Я мог бы тебя подвезти.
g You ____ a cake. We already have two! | needn’t have bought | shouldn’t have buy / didn’t need have bought | Tort olishing shart emas edi. Bizda ikkita bor! | Ты зря купил торт. У нас уже два!
G They ____ us that the road was closed. We drove for nothing. | should have told | should told / must tell | Yo‘l yopiqligini bizga aytishlari kerak edi. Bekorga yurdik. | Им следовало сказать нам, что дорога закрыта. Мы зря ехали.
G I feel terrible. I ____ so many sweets. | shouldn’t have eaten | should have eaten / shouldn’t ate | Ahvolim yomon. Buncha shirinlik yemasligim kerak edi. | Мне плохо. Не надо было есть столько сладкого.
o You should have asked for proof. | Isbot so‘rashing kerak edi. | Тебе надо было попросить доказательства.
o I should not have been so stubborn. | Bunchalik o‘jar bo‘lmasligim kerak edi. | Мне не следовало быть таким упрямым.
rule He must have forgotten: a detective of the past
pic **Izquvar yana o‘lchagich bilan**, lekin endi voqea **kecha** bo‘lgan. Aniq — **must have**, balki — **might have**, bo‘lishi mumkin emas — **can’t have**; hammasidan keyin **3-shakl**. | **Детектив снова со шкалой**, но дело было **вчера**. Точно — **must have**, может быть — **might have**, не может быть — **can’t have**; после всех — **третья форма**. | **The detective has the meter again**, but it happened **yesterday**. Sure — **must have**, perhaps — **might have**, impossible — **can’t have**; after all of them, **the third form**.
uz Dalil bor: **The street is wet. It must have rained.**
ru Есть след: **The street is wet. It must have rained.**
en There is a sign: **The street is wet. It must have rained.**
uz Balki: **She’s late. She might have missed the bus.**
ru Может быть: **She’s late. She might have missed the bus.**
en Perhaps: **She’s late. She might have missed the bus.**
uz Mumkin emas: **He can’t have seen us. It was dark.**
ru Не может быть: **He can’t have seen us. It was dark.**
en Impossible: **He can’t have seen us. It was dark.**
uz Farqi: **should have** — tanbeh, **must have** — xulosa.
ru Разница: **should have** — упрёк, **must have** — вывод.
en The difference: **should have** is criticism, **must have** is a conclusion.
ex The lights are off. They must have gone out. | Chiroqlar o‘chiq. Ular aniq chiqib ketishgan. | Свет выключен. Они, должно быть, ушли.
ex I can’t find my key. I might have left it in the car. | Kalitimni topolmayapman. Balki mashinada qoldirgandirman. | Не могу найти ключ. Может, я оставил его в машине.
ex She can’t have finished already! | U allaqachon tugatgan bo‘lishi mumkin emas! | Не может быть, чтобы она уже закончила!
no He mustn’t have heard us. He was wearing headphones. | He can’t have heard us. He was wearing headphones. | «Bo‘lishi mumkin emas» — **can’t have**. | «Не может быть» — **can’t have**. | “Impossible” is **can’t have**.
no They must forgot about the meeting. | They must have forgotten about the meeting. | **must + have + 3-shakl**. | **must + have + третья форма**. | **must + have + third form**.
group Xulosa ; Вывод ; A conclusion : must have forgotten, can’t have seen, might have left
group Tanbeh ; Упрёк ; Criticism : should have asked, shouldn’t have lied, could have helped
g Nobody answered the door. They ____ out. | must have been | should have been / must been | Eshikni hech kim ochmadi. Ular aniq uyda bo‘lmagan. | Никто не открыл дверь. Их, должно быть, не было дома.
g It ____ Tom you saw. He’s been in hospital since Friday. | can’t have been | must have been / mustn’t be | Sen ko‘rgan odam Tom bo‘lishi mumkin emas. U jumadan beri shifoxonada. | Ты не мог видеть Тома. Он с пятницы в больнице.
g I’m not sure why he left. He ____ ill. | might have been | can’t have been / must to be | Nega ketganini aniq bilmayman. Balki kasal bo‘lgandir. | Не знаю точно, почему он ушёл. Возможно, он заболел.
g You haven’t eaten since morning. You must ____ hungry now. | be | have been / been | Ertalabdan beri ovqat yemading. Hozir aniq ochsan. | Ты не ел с утра. Ты точно голоден.
G The cake has gone! Someone ____ it. | must have eaten | should have eaten / must ate | Tort yo‘q! Kimdir yeb qo‘ygan. | Торт исчез! Кто-то его, должно быть, съел.
G She ____ my message. She replied at once. | must have got | can’t have got / should have got | U xabarimni aniq olgan. Darrov javob berdi. | Она точно получила моё сообщение. Она сразу ответила.
o There must have been a misunderstanding. | Aniq anglashilmovchilik bo‘lgan. | Должно быть, произошло недоразумение.
o He might have confessed to his sister. | Balki u opasiga iqror bo‘lgandir. | Возможно, он признался сестре.
story Who ate the plov?
s When Grandma lifted the lid, the pot was empty.
s “Someone must have eaten it,” she said, and she looked at her three grandsons.
s “It can’t have been me,” said Timur. “I was at the gym.”
s “I might have tasted it,” said Rustam, “but only a spoon.”
s The youngest, Bobur, said nothing.
br
s “You should have asked me first,” said Grandma. “It was for the guests.”
s Bobur looked guilty. “I shouldn’t have given it to him, but he was so hungry and grateful.”
s Behind the door sat an enormous, happy dog.
s “He can’t have eaten a whole pot!” cried Grandma, but the dog was already asleep.
t Rustam said he had tasted the plov. | 4
f Timur was at home all day. | 3
f The plov was for the dog. | 6
c Who gave the plov away? | Bobur | Timur / Rustam | 7
c How did the dog feel? | happy | frightened / ill | 8
== repair | Xizmatlar | Услуги | Getting things done
w Uy va mashina | Дом и машина | House and car
+ v | renovate | ремонтировать, обновлять | ta’mirlamoq | They want to renovate the kitchen. | Они хотят отремонтировать кухню. | Ular oshxonani ta’mirlamoqchi. | re (qayta) + nov (yangi, «novyy»): qayta yangilash. | re (снова) + nov (новый): сделать снова новым.
+ n | plumber | сантехник | santexnik | We need to call a plumber. | Нам нужно вызвать сантехника. | Santexnik chaqirishimiz kerak. | b o‘qilmaydi: «plamer» — suvda «plam-plam» qiladigan usta. | b не читается: «пламэр» — чинит то, что капает.
+ n | leak | утечка, течь | suv sizishi | There is a leak in the roof. | Крыша протекает. | Tomdan suv sizyapti. | «Lik» — «liq-liq»: suv liqillab oqyapti. | «Лик» — «лить»: где-то льётся.
+ v | install | устанавливать | o‘rnatmoq | We need to install a new boiler. | Нам нужно установить новый котёл. | Yangi qozon o‘rnatishimiz kerak. | Telefonga ilova «install» qilish — o‘rnatish. | «Инсталлировать» приложение — установить.
+ v | decorate | украшать, отделывать | bezatmoq | We decorate the tree every winter. | Каждую зиму мы украшаем ёлку. | Har qishda archani bezatamiz. | «Dekoratsiya» — sahna bezagi. | «Декорации» — украшение сцены.
w Tashqi ko‘rinish | Внешний вид | Appearance
+ n | haircut | стрижка | soch oldirish | You need a haircut. | Тебе нужна стрижка. | Sochingni oldirishing kerak. | hair (soch) + cut (kesish). | hair (волосы) + cut (резать).
+ v | dye | красить (волосы, ткань) | bo‘yamoq (soch, mato) | She wants to dye her hair red. | Она хочет покрасить волосы в рыжий. | U sochini qizilga bo‘yamoqchi. | die (o‘lmoq) bilan bir xil o‘qiladi: eski rang «o‘ladi». | Читается как die: старый цвет «умирает».
+ v | shrink | садиться (об одежде) | kirishib ketmoq | Wool may shrink in hot water. | В горячей воде шерсть может сесть. | Jun issiq suvda kirishib ketishi mumkin. | «Shrink» — «sh-r-r»: tortilib, kichrayib qolish tovushi. | «Шринк» — «шр-р»: сжался, как шагреневая кожа.
+ n | stain | пятно | dog‘ | There is a coffee stain on my shirt. | На моей рубашке пятно от кофе. | Ko‘ylagimda qahva dog‘i bor. | stainless steel — dog‘ bosmaydigan (zanglamas) po‘lat. | stainless — «без пятен»: так пишут на нержавейке.
+ n | tailor | портной | tikuvchi | The tailor made him a suit. | Портной сшил ему костюм. | Tikuvchi unga kostyum tikib berdi. | «Teylor»: tayyorlab beruvchi usta. | «Тейлор» — как Тейлор Свифт: предки шили одежду.
rule It is being built, it has been built
pic **Qurilish oldidagi taxta uch marta almashadi**: «Quriladi» — **will be built**. «Qurilmoqda» — **is being built**. «Qurib bitkazildi!» — **has been built**. **be** ning kiyimi o‘zgaradi, oxirgi so‘z — doim 3-shakl. | **Щит на стройке меняют трижды**: «Будет построено» — **will be built**. «Строится» — **is being built**. «Построено!» — **has been built**. Меняется наряд у **be**, а последнее слово — всегда третья форма. | **The board at a building site changes three times**: “To be built” — **will be built**. “In progress” — **is being built**. “Ready!” — **has been built**. **be** changes its clothes; the last word is always the third form.
uz Hozir ketyapti: **am / is / are being + 3-shakl**: **The road is being repaired.**
ru Идёт сейчас: **am / is / are being + третья форма**: **The road is being repaired.**
en In progress now: **am / is / are being + third form**: **The road is being repaired.**
uz Natija tayyor: **has / have been + 3-shakl**: **The road has been repaired.**
ru Результат готов: **has / have been + третья форма**: **The road has been repaired.**
en The result is ready: **has / have been + third form**: **The road has been repaired.**
uz O‘tmishda davom etayotgan edi: **was / were being + 3-shakl**.
ru Шло в прошлом: **was / were being + третья форма**.
en In progress in the past: **was / were being + third form**.
uz Modal bilan: **must be done, should be done, can’t be done**.
ru С модальным: **must be done, should be done, can’t be done**.
en With a modal: **must be done, should be done, can’t be done**.
ex Your order is being prepared. | Buyurtmangiz tayyorlanmoqda. | Ваш заказ готовится.
ex All the tickets have been sold. | Hamma chiptalar sotilib bo‘ldi. | Все билеты проданы.
ex The house was being painted when we moved in. | Biz ko‘chib kirganimizda uy bo‘yalayotgan edi. | Когда мы въехали, дом красили.
no The bridge is been repaired now. | The bridge is being repaired now. | Hozir ketyapti: **being**. | Идёт сейчас: **being**. | In progress: **being**.
no My phone has stolen! | My phone has been stolen! | **been** tushib qolgan. | Пропало **been**. | **been** is missing.
g You can’t use the lift. It ____ at the moment. | is being repaired | has repaired / is repairing | Liftdan foydalana olmaysiz. U hozir ta’mirlanyapti. | Лифтом нельзя пользоваться. Его сейчас ремонтируют.
g Two men ____ since the robbery. | have been arrested | have arrested / were being arrest | O‘g‘rilikdan beri ikki kishi hibsga olindi. | После ограбления арестовали двух мужчин.
g This shirt must ____ by hand. | be washed | wash / being washed | Bu ko‘ylak qo‘lda yuvilishi kerak. | Эту рубашку нужно стирать руками.
g We had to walk because the road ____. | was being repaired | was repairing / is been repaired | Yo‘l ta’mirlanayotgani uchun piyoda yurishga to‘g‘ri keldi. | Нам пришлось идти пешком, потому что дорогу ремонтировали.
G The new stadium ____ yet. | hasn’t been finished | hasn’t finished being / isn’t being finish | Yangi stadion hali qurib bitkazilmadi. | Новый стадион ещё не достроен.
G Listen! Our names ____. | are being called | are calling / have called | Quloq soling! Ismlarimiz aytilyapti. | Слушайте! Называют наши имена.
o The old theatre is being renovated this year. | Eski teatr bu yil ta’mirlanmoqda. | Старый театр в этом году ремонтируют.
o The leak has already been repaired. | Suv sizishi allaqachon to‘g‘rilangan. | Течь уже устранили.
rule Have it done: somebody does it for me
pic **Sartaroshning kreslosi.** Sochingizni o‘zingiz kesmaysiz, o‘tirib **qildirasiz**: I **have** my hair **cut**. Tartib: **have + narsa + 3-shakl**. Tartib buzilsa — o‘zingiz qilgan bo‘lasiz! | **Кресло парикмахера.** Вы не стрижётесь сами, вы сидите, а **вас стригут**: I **have** my hair **cut**. Порядок: **have + вещь + третья форма**. Измените порядок — и выйдет, что вы сделали это сами! | **The barber’s chair.** You do not cut your hair yourself; you sit and **have it done**: I **have** my hair **cut**. The order: **have + thing + third form**. Change the order, and you did it yourself!
uz **have + narsa + 3-shakl**: **We have our car washed every week.**
ru **have + вещь + третья форма**: **We have our car washed every week.**
en **have + thing + third form**: **We have our car washed every week.**
uz Zamon faqat **have** da o‘zgaradi: **had it painted, will have it painted, am having it painted**.
ru Время меняется только у **have**: **had it painted, will have it painted, am having it painted**.
en Only **have** changes its tense: **had it painted, will have it painted, am having it painted**.
uz Savol va inkorda **do / does / did**: **Did you have your eyes tested?**
ru В вопросе и отрицании — **do / does / did**: **Did you have your eyes tested?**
en Questions and negatives use **do / does / did**: **Did you have your eyes tested?**
uz Og‘zaki nutqda **get** ham bo‘ladi: **I must get my phone fixed.**
ru В разговоре можно и **get**: **I must get my phone fixed.**
en In speech you can say **get** too: **I must get my phone fixed.**
ex She has her hair dyed every month. | U har oy sochini bo‘yatadi. | Она каждый месяц красит волосы в салоне.
ex We had the roof repaired last autumn. | O‘tgan kuzda tomni ta’mirlatdik. | Прошлой осенью нам отремонтировали крышу.
ex Where did you have this suit made? | Bu kostyumni qayerda tiktirgansan? | Где тебе сшили этот костюм?
no I had repaired my car at the garage by a mechanic. | I had my car repaired at the garage. | Tartib: **have + narsa + 3-shakl**. | Порядок: **have + вещь + третья форма**. | The order: **have + thing + third form**.
no He is having painted his house. | He is having his house painted. | Narsa o‘rtada turadi. | Вещь стоит в середине. | The thing goes in the middle.
g I’m going to the dentist’s to have a tooth ____. | taken out | take out / taking out | Tishimni oldirish uchun stomatologga boryapman. | Я иду к стоматологу удалить зуб.
g We ____ our photo taken by a tourist. | had | did / made it | Bir sayyohga suratimizni oldirdik. | Нас сфотографировал турист.
g How often ____ your car checked? | do you have | have you / are you having have | Mashinangizni qanchalik tez-tez tekshirtirasiz? | Как часто вы проверяете машину в сервисе?
g She didn’t make the dress. She ____. | had it made | had made it / made it | U ko‘ylakni o‘zi tikmagan. Tiktirgan. | Она не сама сшила платье. Ей его сшили.
G My phone is broken. I must have it ____. | fixed | fix / to fix | Telefonim buzilgan. Uni tuzattirishim kerak. | Мой телефон сломан. Надо отдать его в ремонт.
G They are ____ new windows put in this week. | having | making / being | Bu hafta ular yangi deraza qo‘ydiryapti. | На этой неделе им ставят новые окна.
o We are having a new boiler installed. | Biz yangi qozon o‘rnattiryapmiz. | Нам устанавливают новый котёл.
o I had my jacket cleaned last week. | O‘tgan hafta kurtkamni tozalattirdim. | На прошлой неделе я сдал куртку в чистку.
story The perfect house
s Mr Usmonov decided to have his old house renovated before his daughter’s wedding.
s “It will be finished in a week,” the builders promised.
s Two months later the walls were still being painted, and the kitchen hadn’t been touched.
br
s A plumber had been called to repair a leak, and now there were three.
s On the morning of the wedding Mr Usmonov had his hair cut, put on his suit and looked at his house.
s There was no roof over the living room.
s “It’s the most beautiful wedding we have ever been to,” said the guests that night.
s “How did you have the ceiling decorated with real stars?”
t The builders promised to finish in a week. | 2
f The kitchen was finished first. | 3
f The plumber repaired the leak quickly. | 4
c What was missing on the wedding day? | the roof | the door / the bride | 6
c What did the guests like? | the stars | the kitchen / the new boiler | 8
`)
