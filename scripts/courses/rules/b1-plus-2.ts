/** English B1+, units 6–10: extra detail, reporting, phrasal verbs, linking ideas, emphasis. */
import { units } from './plan'

export const B1_PLUS_2 = units(`
== tourist | Qo‘shimcha ma’lumot | Дополнительные детали | Extra detail
w Shaharlar | Города | Cities
+ n | landmark | достопримечательность | mashhur joy, belgi | The clock tower is a famous landmark. | Часовая башня — знаменитая достопримечательность. | Soat minorasi — mashhur joy. | land (yer) + mark (belgi): yerdagi belgi, uni ko‘rib qayerdaligingni bilasan. | land (земля) + mark (метка): метка на местности.
+ n | resident | житель | yashovchi, aholi vakili | Every resident has a parking card. | У каждого жителя есть парковочная карта. | Har bir yashovchining avtoturargoh kartasi bor. | «Rezidensiya» — yashash joyi; resident — unda yashaydigan. | «Резиденция» — место, где живут; resident — кто живёт.
+ n | outskirts | окраина | shahar chekkasi | They live on the outskirts of the city. | Они живут на окраине города. | Ular shahar chekkasida yashaydi. | out (tashqi) + skirt (yubka etagi): shaharning etagi. | out (наружный) + skirt (юбка): подол города.
+ a | picturesque | живописный | manzarali | We stopped in a picturesque village. | Мы остановились в живописной деревне. | Biz manzarali qishloqda to‘xtadik. | picture (surat) + esque: suratga tushirgudek joy. | picture (картина) + esque: как с картины.
+ v | attract | привлекать | jalb qilmoq | The festival will attract many visitors. | Фестиваль привлечёт много гостей. | Festival ko‘p mehmonlarni jalb qiladi. | tract — tortmoq (traktor): o‘ziga tortish. | tract — тянуть (трактор): притягивать к себе.
w Tanlov va miqdor | Выбор и количество | Choice and amount
+ n | majority | большинство | ko‘pchilik | The majority voted for the new plan. | Большинство проголосовало за новый план. | Ko‘pchilik yangi rejaga ovoz berdi. | «Major» — katta: katta qismi. | «Мажор» — major, больший: бо́льшая часть.
+ n | variety | разнообразие | xilma-xillik | The market has a variety of fruit. | На рынке разнообразие фруктов. | Bozorda turli-tuman mevalar bor. | «Variant»: variantlar ko‘p — xilma-xillik. | «Вариант»: много вариантов — разнообразие.
+ a | rare | редкий | noyob, kamyob | This is a rare stamp. | Это редкая марка. | Bu noyob marka. | O‘yindagi «rare» buyum: kam uchraydi. | «Рарный» предмет в игре: встречается редко.
+ a | plain#plain-clothes | простой, без узора | oddiy, bezaksiz | He wore a plain white shirt. | На нём была простая белая рубашка. | U oddiy oq ko‘ylak kiygan edi. | plane (samolyot) emas, plain: tekis dala kabi bezaksiz. | plain — равнина: ровная, без узоров.
+ n | exception | исключение | istisno | There is always an exception to the rule. | Из правила всегда есть исключение. | Qoidadan doim istisno bo‘ladi. | except (… dan tashqari) → exception. | except (кроме) → exception: то, что «кроме».
rule My brother, who lives in Rome, …
pic **Qavslar.** Vergullar — ko‘rinmas qavs: ichidagisini olib tashlasangiz ham gap yashaydi. Vergulsiz ilgak esa — **ko‘rsatkich**: usiz qaysi biri ekanini bilmaymiz. Vergul ichida **that** ishlamaydi! | **Скобки.** Запятые — невидимые скобки: уберите то, что внутри, и предложение живёт. А крючок без запятых — это **указатель**: без него непонятно, о ком речь. Между запятыми **that** не работает! | **Brackets.** Commas are invisible brackets: take out what is inside and the sentence still lives. A hook without commas is **a signpost**: without it we do not know which one. **that** does not work between commas!
uz Qo‘shimcha ma’lumot — vergul bilan: **My brother, who lives in Rome, is a chef.**
ru Дополнение — в запятых: **My brother, who lives in Rome, is a chef.**
en Extra information — with commas: **My brother, who lives in Rome, is a chef.**
uz Zarur ma’lumot — vergulsiz: **The man who lives next door is a chef.**
ru Необходимое — без запятых: **The man who lives next door is a chef.**
en Necessary information — no commas: **The man who lives next door is a chef.**
uz Vergul ichida faqat **who, which, where, whose**; **that** yo‘q va tushirib bo‘lmaydi.
ru В запятых только **who, which, where, whose**; **that** нельзя, и опускать нельзя.
en Between commas only **who, which, where, whose**; no **that**, and you cannot drop it.
uz Butun gapga ishora: **He passed, which surprised us.**
ru Ссылка на всё предложение: **He passed, which surprised us.**
en About the whole sentence: **He passed, which surprised us.**
ex Bukhara, which is very old, attracts many tourists. | Juda qadimiy bo‘lgan Buxoro ko‘p sayyohlarni jalb qiladi. | Бухара, которая очень стара, привлекает много туристов.
ex My aunt, whose house is by the sea, invited us. | Uyi dengiz bo‘yida bo‘lgan xolam bizni taklif qildi. | Моя тётя, чей дом у моря, пригласила нас.
ex It rained all week, which was a shame. | Hafta bo‘yi yomg‘ir yog‘di, bu achinarli edi. | Всю неделю шёл дождь, и это было обидно.
no Paris, that is the capital of France, is beautiful. | Paris, which is the capital of France, is beautiful. | Vergul ichida **that** yo‘q. | В запятых нет **that**. | No **that** between commas.
no My mother, she is a nurse, works at night. | My mother, who is a nurse, works at night. | Ilgak kerak: **who**. | Нужен крючок: **who**. | You need the hook **who**.
g Samarkand, ____ is over 2,700 years old, is full of landmarks. | which | that / where | 2700 yildan oshgan Samarqand mashhur joylarga to‘la. | Самарканд, которому более 2700 лет, полон достопримечательностей.
g Our neighbour, ____ son is a pilot, travels for free. | whose | who / which | O‘g‘li uchuvchi bo‘lgan qo‘shnimiz tekinga sayohat qiladi. | Наш сосед, сын которого пилот, путешествует бесплатно.
g She didn’t say goodbye, ____ was very strange. | which | what / that | U xayrlashmadi, bu juda g‘alati edi. | Она не попрощалась, и это было очень странно.
g Lake Issyk-Kul, ____ we spent our holiday, never freezes. | where | which / that | Ta’tilimizni o‘tkazgan Issiqko‘l hech qachon muzlamaydi. | Озеро Иссык-Куль, где мы провели отпуск, никогда не замерзает.
G My best friend, ____ I have known for years, is getting married. | who | that / which | Ko‘p yildan beri taniydigan eng yaqin do‘stim turmush quryapti. | Моя лучшая подруга, которую я знаю много лет, выходит замуж.
G The train was two hours late, ____ made everyone angry. | which | that / what | Poyezd ikki soat kechikdi, bu hammaning jahlini chiqardi. | Поезд опоздал на два часа, и это всех разозлило.
o The village, which is picturesque, attracts artists. | Manzarali bu qishloq rassomlarni jalb qiladi. | Деревня, которая очень живописна, привлекает художников.
o Our guide, who was funny, knew every resident. | Hazilkash yo‘lboshchimiz har bir yashovchini tanirdi. | Наш гид, очень весёлый, знал каждого жителя.
rule Both, either, neither, each, every, all, none
pic **Ikki yong‘oq va bir qop yong‘oq.** Ikkita bo‘lsa: **both** (ikkalasi ham), **either** (xohlagan bittasi), **neither** (hech biri). Bir qop bo‘lsa: **all** (hammasi), **any**, **none** (birortasi ham emas). **each / every** — qopdan **bittalab** olamiz, shuning uchun birlik. | **Два ореха и мешок орехов.** Если два: **both** (оба), **either** (любой из двух), **neither** (ни один из двух). Если мешок: **all** (все), **any**, **none** (ни одного). **each / every** — достаём **по одному**, поэтому единственное число. | **Two nuts and a sack of nuts.** With two: **both**, **either** (one or the other), **neither** (not one, not the other). With a sack: **all**, **any**, **none**. **each / every** — we take them out **one by one**, so the verb is singular.
uz **both + ko‘plik**: **Both answers are right.**
ru **both + множественное**: **Both answers are right.**
en **both + plural**: **Both answers are right.**
uz **either / neither + birlik**: **Neither answer is right.** «Ikki narsadan»: **either … or …, neither … nor …**
ru **either / neither + единственное**: **Neither answer is right.** Пары: **either … or …, neither … nor …**
en **either / neither + singular**: **Neither answer is right.** Pairs: **either … or …, neither … nor …**
uz **every / each + birlik**: **Every student has a book.**
ru **every / each + единственное**: **Every student has a book.**
en **every / each + singular**: **Every student has a book.**
uz **of** dan keyin **the / my / them**: **both of them, none of the shops, all of my friends**.
ru После **of** — **the / my / them**: **both of them, none of the shops, all of my friends**.
en After **of** use **the / my / them**: **both of them, none of the shops, all of my friends**.
ex Both of my sisters live abroad. | Ikkala opam ham chet elda yashaydi. | Обе мои сестры живут за границей.
ex You can have either tea or coffee. | Choy yoki qahva olishingiz mumkin. | Можно взять либо чай, либо кофе.
ex None of the shops were open. | Do‘konlarning birortasi ham ochiq emas edi. | Ни один магазин не работал.
no Every students have a locker. | Every student has a locker. | **every** — bittalab: birlik. | **every** — по одному: единственное число. | **every** goes one by one: singular.
no Neither of them didn’t come. | Neither of them came. | **neither** ichida «yo‘q» bor. | В **neither** уже есть «не». | **neither** already means “not”.
group Ikkita ; Два ; Two : both, either, neither
group Ko‘p ; Много ; Many : all, none, every
g ____ of my parents drives. They always take the bus. | Neither | Both / None both | Ota-onamning hech biri mashina haydamaydi. Doim avtobusda yurishadi. | Никто из моих родителей не водит. Они всегда ездят на автобусе.
g Every room ____ its own bathroom. | has | have / are having | Har bir xonaning o‘z hammomi bor. | В каждом номере своя ванная.
g I like ____ the red one and the blue one. | both | either / neither | Menga qizili ham, ko‘ki ham yoqadi. | Мне нравятся и красный, и синий.
g We can meet ____ on Monday or on Tuesday. | either | both / neither | Yo dushanba, yo seshanba kuni uchrashishimiz mumkin. | Мы можем встретиться либо в понедельник, либо во вторник.
G I tried on ten hats, but ____ of them suited me. | none | neither / both | O‘nta shlyapa kiyib ko‘rdim, lekin birortasi ham yarashmadi. | Я примерил десять шляп, но ни одна мне не подошла.
G He speaks ____ English nor Russian. | neither | either / both | U inglizcha ham, ruscha ham gapirmaydi. | Он не говорит ни по-английски, ни по-русски.
o Each of these stamps is very rare. | Bu markalarning har biri juda noyob. | Каждая из этих марок очень редкая.
o All of the residents know each other. | Yashovchilarning hammasi bir-birini taniydi. | Все жители знают друг друга.
story The town with two clocks
s There is a small town whose main square has two clock towers.
s Neither of them shows the right time.
s The north clock, which was built by a rich merchant, is ten minutes fast.
s The south clock, whose builder hated the merchant, is ten minutes slow.
br
s Every resident knows the story, and nobody wants to repair either clock.
s “Both of them are wrong,” says the guide, “which means that together they are right.”
s Tourists, who usually hurry, stop here and laugh.
s None of them has ever missed a train, because the station has its own clock.
t The square has two clock towers. | 1
f One of the clocks shows the right time. | 2
f The residents want to repair the clocks. | 5
c Which clock is slow? | the south one | the north one / the station clock | 4
c Who built the north clock? | a merchant | a guide / a tourist | 3
== journalist | Fikrni yetkazish | Передать мысль | Reporting ideas
w Suhbatlar | Беседы | Talking things over
+ v | suggest | предлагать | taklif qilmoq | I suggest that we start now. | Предлагаю начать сейчас. | Hozir boshlashni taklif qilaman. | «Suggest» — «sug» + «jest» (imo): qo‘l bilan ishora qilib fikr berish. | «Саджест» — «жест»: жестом предложил идею.
+ v | insist on | настаивать на | turib olmoq | They always insist on paying. | Они всегда настаивают на том, чтобы заплатить. | Ular doim to‘lashda turib oladi. | in + sist (stand): bitta joyda turib olish. | in + sist (стоять): стоять на своём.
+ v | accuse | обвинять | ayblamoq | They will accuse you of lying. | Они обвинят тебя во лжи. | Ular seni yolg‘onda ayblashadi. | «Akkuz» — barmoq bilan ko‘rsatish: «A! Sensan!» | «Эккьюз»: «А, кто? Он!» — и палец на виноватого.
+ v | threaten | угрожать | tahdid qilmoq | He began to threaten us. | Он начал нам угрожать. | U bizga tahdid qila boshladi. | threat (tahdid) + en: tahdid + harakat. | threat (угроза) + en: угроза в действии.
+ v | convince | убеждать | ishontirmoq | You will never convince him. | Ты никогда его не убедишь. | Uni hech qachon ishontira olmaysan. | con + vince (Vinchi — g‘olib): bahsda yengib, ishontirish. | con + vince (побеждать, как «виктория»): победить в споре.
w Va’da va rad | Согласие и отказ | Yes and no
+ v | persuade | уговаривать | ko‘ndirmoq | We tried to persuade her to stay. | Мы пытались уговорить её остаться. | Biz uni qolishga ko‘ndirishga urindik. | per + suade (sweet — shirin): shirin so‘z bilan ko‘ndirish. | per + suade (сладкий, sweet): уговорить сладкими речами.
+ v | congratulate | поздравлять | tabriklamoq | Let me congratulate you! | Позвольте вас поздравить! | Sizni tabriklashga ruxsat bering! | grat — rahmat, xursandlik: birga (con) xursand bo‘lish. | grat — радость: con — вместе, радоваться вместе.
+ v | remind | напоминать | eslatmoq | Please remind me to buy bread. | Напомни мне купить хлеб. | Menga non olishni eslat. | re (qayta) + mind (aql): qaytadan aqlga keltirish. | re (снова) + mind (ум): снова привести на ум.
+ n | compliment | комплимент | maqtov | She paid me a compliment. | Она сделала мне комплимент. | U meni maqtadi. | «Kompliment» — bir xil so‘z. E emas, I: «I like you!» | То же слово. Пишется через I: «I like you!»
+ v | overhear | случайно услышать | tasodifan eshitib qolmoq | I didn’t mean to overhear you. | Я не хотел подслушивать. | Gapingizni eshitib qolmoqchi emasdim. | over (ustidan) + hear: devor osha eshitib qolish. | over (через) + hear: услышать через стену.
rule He suggested going, she accused me of lying
pic **Har bir fe’lning o‘z kaliti bor.** Fe’lni yodlaganda kaliti bilan yodlang: suggest **+ -ing**, offer **+ to**, remind **+ kimni + to**, accuse **+ kimni + of + -ing**. Kalitsiz fe’l eshikni ochmaydi. | **У каждого глагола свой ключ.** Учите глагол вместе с ключом: suggest **+ -ing**, offer **+ to**, remind **+ кого + to**, accuse **+ кого + of + -ing**. Без ключа глагол дверь не откроет. | **Every verb has its own key.** Learn the verb with its key: suggest **+ -ing**, offer **+ to**, remind **+ person + to**, accuse **+ person + of + -ing**. Without its key, the verb opens no door.
uz Kalit **-ing**: **suggest, admit, deny, recommend**: **He denied taking it.**
ru Ключ **-ing**: **suggest, admit, deny, recommend**: **He denied taking it.**
en The key **-ing**: **suggest, admit, deny, recommend**: **He denied taking it.**
uz Kalit **to**: **offer, promise, refuse, agree, threaten**: **She offered to help.**
ru Ключ **to**: **offer, promise, refuse, agree, threaten**: **She offered to help.**
en The key **to**: **offer, promise, refuse, agree, threaten**: **She offered to help.**
uz Kalit **kimni + to**: **remind, warn, persuade, advise, invite**: **He warned us not to go.**
ru Ключ **кого + to**: **remind, warn, persuade, advise, invite**: **He warned us not to go.**
en The key **person + to**: **remind, warn, persuade, advise, invite**: **He warned us not to go.**
uz Kalit **predlog + -ing**: **accuse sb of, apologize for, insist on, congratulate sb on**.
ru Ключ **предлог + -ing**: **accuse sb of, apologize for, insist on, congratulate sb on**.
en The key **preposition + -ing**: **accuse sb of, apologize for, insist on, congratulate sb on**.
ex She suggested meeting at noon. | U peshinda uchrashishni taklif qildi. | Она предложила встретиться в полдень.
ex They accused him of stealing the money. | Ular uni pul o‘g‘irlashda aybladi. | Его обвинили в краже денег.
ex He reminded me to lock the door. | U eshikni qulflashni eslatdi. | Он напомнил мне запереть дверь.
no He suggested to go by train. | He suggested going by train. | **suggest** kaliti — **-ing**. | Ключ **suggest** — **-ing**. | The key of **suggest** is **-ing**.
no She apologized to be late. | She apologized for being late. | **apologize for + -ing**. | **apologize for + -ing**. | **apologize for + -ing**.
group -ing kaliti ; Ключ -ing ; The key -ing : suggest, deny, admit, recommend
group to kaliti ; Ключ to ; The key to : offer, refuse, promise, threaten
g My friend suggested ____ a taxi. | taking | to take / take | Do‘stim taksi olishni taklif qildi. | Друг предложил взять такси.
g He offered ____ me home. | to drive | driving / drive | U meni uyga eltib qo‘yishni taklif qildi. | Он предложил отвезти меня домой.
g They insisted ____ paying for dinner. | on | for / to | Ular kechki ovqat uchun to‘lashda turib oldi. | Они настояли на том, чтобы заплатить за ужин.
g She congratulated him on ____ the race. | winning | to win / won | U uni poygada yutgani bilan tabrikladi. | Она поздравила его с победой в гонке.
G The boy denied ____ the window. | breaking | to break / break | Bola oynani sindirganini inkor qildi. | Мальчик отрицал, что разбил окно.
G I persuaded my father ____ a dog. | to buy | buying / buy | Otamni it olishga ko‘ndirdim. | Я уговорил папу купить собаку.
o She accused me of forgetting her birthday. | U meni tug‘ilgan kunini unutganlikda aybladi. | Она обвинила меня в том, что я забыл её день рождения.
o They threatened to call the police. | Ular politsiya chaqirish bilan tahdid qildi. | Они пригрозили вызвать полицию.
rule Remember to do or remember doing?
pic **Ikki tomonga qaragan odam.** **to** — oldinga qaraydi: ish hali **oldinda** (Remember to lock). **-ing** — orqaga qaraydi: ish **bo‘lib o‘tgan** (I remember locking it). | **Человек смотрит в две стороны.** **to** смотрит вперёд: дело ещё **впереди** (Remember to lock). **-ing** смотрит назад: дело **уже было** (I remember locking it). | **A person who looks two ways.** **to** looks forward: the action is still **ahead** (Remember to lock). **-ing** looks back: it **has happened** (I remember locking it).
uz **remember / forget + to** — qilish kerak; **remember / forget + -ing** — bo‘lgan ish xotirasi.
ru **remember / forget + to** — надо сделать; **remember / forget + -ing** — воспоминание о сделанном.
en **remember / forget + to** — something to do; **remember / forget + -ing** — a memory.
uz **stop + -ing** — bas qilmoq; **stop + to** — boshqa ish uchun to‘xtamoq: **He stopped to smoke / stopped smoking.**
ru **stop + -ing** — перестать; **stop + to** — остановиться, чтобы сделать другое: **He stopped to smoke / stopped smoking.**
en **stop + -ing** — do it no more; **stop + to** — pause to do something else: **He stopped to smoke / stopped smoking.**
uz **try + to** — qattiq urinish; **try + -ing** — sinab ko‘rish: **Try adding salt.**
ru **try + to** — стараться изо всех сил; **try + -ing** — попробовать как вариант: **Try adding salt.**
en **try + to** — make an effort; **try + -ing** — test an idea: **Try adding salt.**
uz **regret + -ing** — bo‘lgan ishga afsus: **I regret selling it.**
ru **regret + -ing** — сожаление о сделанном: **I regret selling it.**
en **regret + -ing** — sorry about the past: **I regret selling it.**
ex Remember to call your grandmother. | Buvingga qo‘ng‘iroq qilishni unutma. | Не забудь позвонить бабушке.
ex I remember meeting him in Bukhara. | U bilan Buxoroda uchrashganim esimda. | Я помню, как встретил его в Бухаре.
ex We stopped to have lunch. | Tushlik qilish uchun to‘xtadik. | Мы остановились, чтобы пообедать.
no Please stop to talk! I can’t hear the film. | Please stop talking! I can’t hear the film. | Bas qilmoq — **stop + -ing**. | Перестать — **stop + -ing**. | Do it no more: **stop + -ing**.
no Don’t forget locking the door when you leave. | Don’t forget to lock the door when you leave. | Ish oldinda — **to**. | Дело впереди — **to**. | It is still ahead: **to**.
g I’ll never forget ____ the ocean for the first time. | seeing | to see / see | Okeanni birinchi marta ko‘rganimni hech unutmayman. | Я никогда не забуду, как впервые увидел океан.
g Did you remember ____ the milk? The fridge is empty. | to buy | buying / buy | Sut olishni unutmadingmi? Sovutgich bo‘sh. | Ты не забыл купить молоко? Холодильник пустой.
g She was tired of driving, so she stopped ____ a coffee. | to have | having / have | U mashina haydashdan charchab, qahva ichish uchun to‘xtadi. | Она устала вести машину и остановилась выпить кофе.
g The computer isn’t working. — Try ____ it off and on again. | turning | turned / turn | — Kompyuter ishlamayapti. — O‘chirib-yoqib ko‘r. | — Компьютер не работает. — Попробуй выключить и включить его.
G I regret ____ my guitar. I miss it every day. | selling | to selling / sell | Gitaramni sotganimdan afsusdaman. Uni har kuni sog‘inaman. | Я жалею, что продал гитару. Скучаю по ней каждый день.
G My uncle stopped ____ meat years ago. | eating | to eat / eat | Amakim go‘sht yeyishni ancha yil oldin tashlagan. | Дядя перестал есть мясо много лет назад.
o Remember to remind me about the meeting. | Menga uchrashuvni eslatishni unutma. | Не забудь напомнить мне о встрече.
o I do not remember saying that. | Bunday deganimni eslolmayman. | Я не помню, чтобы я это говорил.
story The forgotten speech
s Farhod had been invited to give a speech at his school.
s His wife reminded him to take his notes, and his son offered to print them again.
s “Stop worrying,” said Farhod. “I remember putting them in my bag.”
br
s On the stage he opened the bag and found a shopping list.
s He tried to stay calm, and he apologized for making everyone wait.
s Then he read the list aloud: “Eggs, onions, courage.”
s The whole hall laughed, and he stopped being afraid.
s Afterwards a teacher congratulated him on giving the best speech of the year and insisted on keeping the list.
t His son offered to print the notes. | 2
f The notes were in the bag. | 4
f Farhod read his notes aloud. | 6
c What did the audience do? | They laughed. | They left. / They fell asleep. | 7
c What did the teacher want to keep? | the shopping list | the bag / the eggs | 8
== suitcase | Odatlar va iboralar | Привычки и фразовые глаголы | Habits and phrasal verbs
w Iboralar | Фразовые глаголы | Phrasal verbs
+ v | put off | откладывать | paysalga solmoq | Never put off your homework. | Никогда не откладывай уроки. | Uy vazifangni hech qachon paysalga solma. | put (qo‘y) + off (nariga): ishni nariga surib qo‘yish. | put (положить) + off (прочь): отодвинуть дело подальше.
+ v | carry on | продолжать | davom ettirmoq | Please carry on with your work. | Пожалуйста, продолжайте работу. | Iltimos, ishingizni davom ettiring. | carry (ko‘tar) + on (oldinga): yukni ko‘tarib, yurishda davom et. | carry (нести) + on (дальше): неси дальше — продолжай.
+ v | turn down | отклонять; убавить | rad etmoq; pasaytirmoq | Why did you turn down the job? | Почему ты отказался от работы? | Nega ishni rad etding? | turn (bur) + down (pastga): bosh barmoqni pastga burish — yo‘q! | turn (повернуть) + down (вниз): большой палец вниз — нет!
+ v | look after | присматривать за | qaramoq, parvarish qilmoq | Who will look after the cat? | Кто присмотрит за кошкой? | Mushukka kim qaraydi? | look (qara) + after (orqasidan): bolaning orqasidan qarab yurish. | look (смотреть) + after (вслед): глаз не спускать.
+ v | run into | случайно встретить | duch kelmoq | You may run into my sister there. | Ты можешь случайно встретить там мою сестру. | U yerda opamga duch kelishing mumkin. | run (yugur) + into (ichiga): yugurib borib, urilib ketdim — do‘stim ekan! | run (бежать) + into (внутрь): врезался — а это друг!
w Yangi hayot | Новая жизнь | A new life
+ v | settle in | обживаться | o‘rnashib olmoq | It took a year to settle in. | Чтобы обжиться, понадобился год. | O‘rnashib olish uchun bir yil ketdi. | settle — cho‘kmoq: loyqa suv tinib, tubiga cho‘kadi. | settle — оседать: муть осела, жизнь успокоилась.
+ a | homesick | скучающий по дому | uyini sog‘ingan | I felt homesick at first. | Сначала я скучал по дому. | Avvaliga uyimni sog‘indim. | home (uy) + sick (kasal): uy deb kasal bo‘lish. | home (дом) + sick (больной): болеть домом.
+ n | custom | обычай | odat, udum | This custom is very old. | Этот обычай очень старый. | Bu udum juda qadimiy. | customer — doimiy xaridor, odati bor odam; custom — odat. | customer — постоянный клиент по привычке; custom — обычай.
+ n | climate | климат | iqlim | The climate is mild here. | Климат здесь мягкий. | Bu yerda iqlim yumshoq. | «Klimat» — bir xil so‘z; «klaymit» deb o‘qiladi. | То же слово, но читается «клАймит».
+ a | independent | независимый | mustaqil | She is a very independent child. | Она очень самостоятельный ребёнок. | U juda mustaqil bola. | in (emas) + depend (bog‘liq): hech kimga bog‘liq emas. | in (не) + depend (зависеть): ни от кого не зависит.
rule Turn it off, look after it
pic **Yelim va magnit.** Ba’zi iboralar **ajraladi** — orasiga narsa kiradi: turn **the light** off. Olmosh (it, them) esa **albatta o‘rtaga** kiradi: turn **it** off. Boshqalari **yelimlangan**: look after **him**, orasiga hech narsa kirmaydi. | **Магнит и клей.** Одни фразы **разделяются**, и между частями встаёт вещь: turn **the light** off. А местоимение (it, them) встаёт **только в середину**: turn **it** off. Другие **склеены**: look after **him** — внутрь ничего не войдёт. | **Magnets and glue.** Some phrasal verbs **come apart** and a thing goes in: turn **the light** off. A pronoun (it, them) **must** go in the middle: turn **it** off. Others are **glued**: look after **him** — nothing goes inside.
uz Ajraladi: **turn off, put on, take off, put off, turn down, pick up, throw away**.
ru Разделяются: **turn off, put on, take off, put off, turn down, pick up, throw away**.
en They come apart: **turn off, put on, take off, put off, turn down, pick up, throw away**.
uz Ot — ikki joyda ham bo‘ladi: **take off your coat = take your coat off**.
ru Существительное — в любом месте: **take off your coat = take your coat off**.
en A noun can go in both places: **take off your coat = take your coat off**.
uz Olmosh — faqat o‘rtada: **take it off**, «take off it» emas.
ru Местоимение — только в середине: **take it off**, не «take off it».
en A pronoun — only in the middle: **take it off**, not “take off it”.
uz Yelimlangan: **look after, look for, run into, get on with, run out of**.
ru Склеены: **look after, look for, run into, get on with, run out of**.
en Glued: **look after, look for, run into, get on with, run out of**.
ex Your shoes are dirty. Take them off. | Tuflingiz iflos. Yechib qo‘ying. | У вас грязные туфли. Снимите их.
ex I ran into her at the market. | Unga bozorda duch keldim. | Я случайно встретил её на рынке.
ex They have put the wedding off until May. | Ular to‘yni maygacha surishdi. | Они отложили свадьбу до мая.
no The music is loud. Turn down it. | The music is loud. Turn it down. | **it** o‘rtada turadi. | **it** стоит в середине. | **it** goes in the middle.
no Can you look my son after? | Can you look after my son? | **look after** — yelimlangan. | **look after** — склеено. | **look after** is glued.
group Ajraladi ; Разделяются ; They come apart : turn off, put on, throw away, pick up
group Yelimlangan ; Склеены ; Glued : look after, run into, get on with, look for
g It’s cold. Here is your coat. ____. | Put it on | Put on it / Put on | Sovuq. Mana paltong. Kiyib ol. | Холодно. Вот твоё пальто. Надень его.
g She is looking ____ her glasses again. | for | them / after them | U yana ko‘zoynagini qidiryapti. | Она опять ищет свои очки.
g They offered him the job, but he ____. | turned it down | turned down it / turned down him | Unga ish taklif qilishdi, lekin u rad etdi. | Ему предложили работу, но он отказался от неё.
g Who ____ when your parents are away? | looks after you | looks you after / looks after | Ota-onang yo‘qligida senga kim qaraydi? | Кто присматривает за тобой, когда родителей нет?
G These papers are rubbish. Throw ____. | them away | away them / away it | Bu qog‘ozlar keraksiz. Ularni tashlab yubor. | Эти бумаги — мусор. Выбрось их.
G We have run ____ milk. I’ll go to the shop. | out of | it out / out it | Sutimiz tugabdi. Do‘konga borib kelaman. | У нас кончилось молоко. Я схожу в магазин.
o Do not put it off until tomorrow. | Buni ertaga qoldirma. | Не откладывай это на завтра.
o My neighbour looks after our garden. | Qo‘shnim bog‘imizga qaraydi. | Сосед ухаживает за нашим садом.
rule Used to, be used to, get used to
pic **Uchta poyabzal.** **used to do** — eski poyabzal: avval kiyardim, endi yo‘q. **be used to doing** — kiyilib, oyoqqa moslashgan: **o‘rganganman**. **get used to doing** — yangi, hali qisyapti: **o‘rganyapman**. | **Три пары обуви.** **used to do** — старая: раньше носил, теперь нет. **be used to doing** — разношенная: **привык**. **get used to doing** — новая, ещё жмёт: **привыкаю**. | **Three pairs of shoes.** **used to do** — old ones: I wore them, not any more. **be used to doing** — well-worn: they feel **normal**. **get used to doing** — new and tight: they **are becoming** normal.
uz **used to + fe’l** — avval: **I used to live in a village.**
ru **used to + глагол** — раньше: **I used to live in a village.**
en **used to + verb** — before: **I used to live in a village.**
uz **be used to + -ing / ot** — o‘rgangan: **I’m used to getting up early.**
ru **be used to + -ing / существительное** — привык: **I’m used to getting up early.**
en **be used to + -ing / noun** — it is normal for me: **I’m used to getting up early.**
uz **get used to + -ing / ot** — o‘rganib bormoq: **You’ll get used to it.**
ru **get used to + -ing / существительное** — привыкать: **You’ll get used to it.**
en **get used to + -ing / noun** — it becomes normal: **You’ll get used to it.**
uz Sinov: oldida **am / is / are / get** bormi? Unda **-ing**.
ru Проверка: впереди есть **am / is / are / get**? Тогда **-ing**.
en The test: is there **am / is / are / get** in front? Then **-ing**.
ex She isn’t used to driving on the left. | U chap tomondan haydashga o‘rganmagan. | Она не привыкла ездить по левой стороне.
ex I’m slowly getting used to the climate. | Iqlimga asta-sekin o‘rganyapman. | Я потихоньку привыкаю к климату.
ex He used to be very shy. | U avval juda uyatchan edi. | Раньше он был очень застенчивым.
no I am used to live alone. | I am used to living alone. | **be used to + -ing**. | **be used to + -ing**. | **be used to + -ing**.
no We are used to have a dog, but it died. | We used to have a dog, but it died. | Avval bor edi: **am / are** kerak emas. | Раньше был: **am / are** не нужны. | It was so before: no **am / are**.
g Nurses are used to ____ at night. | working | work / worked | Hamshiralar tunda ishlashga o‘rgangan. | Медсёстры привыкли работать по ночам.
g My town ____ be very quiet, but now it’s full of tourists. | used to | is used to / gets used to | Shahrim avval juda tinch edi, endi sayyohlarga to‘la. | Раньше мой город был очень тихим, а теперь полон туристов.
g The food was strange at first, but I soon ____ it. | got used to | used to / got used | Avvaliga ovqat g‘alati edi, lekin tez o‘rganib qoldim. | Сначала еда казалась странной, но я быстро к ней привык.
g He is not used ____ told what to do. | to being | to be / being | U nima qilish kerakligini aytishlariga o‘rganmagan. | Он не привык, чтобы ему указывали.
G I’m from the north, so I’m ____ cold weather. | used to | use to / getting used | Men shimoldanman, shuning uchun sovuqqa o‘rganganman. | Я с севера, поэтому привык к холоду.
G It’s hard to get used to ____ so early. | getting up | get up / got up | Bunchalik erta turishga o‘rganish qiyin. | Трудно привыкнуть вставать так рано.
o You will soon get used to our customs. | Tez orada udumlarimizga o‘rganasiz. | Вы скоро привыкнете к нашим обычаям.
o She is not used to being independent. | U mustaqil bo‘lishga o‘rganmagan. | Она не привыкла быть самостоятельной.
story New shoes, new city
s Nilufar used to live in a small town where everybody knew her name.
s When she moved to London, she wasn’t used to the crowds, the rain or the silence on the underground.
s She felt homesick, and she put off making friends.
br
s One morning she ran into an old lady who had dropped her shopping.
s Nilufar picked it up and carried it home for her.
s Mrs Green used to be a teacher, and she was used to living alone, but she wasn’t used to being helped.
s Now Nilufar has tea with her every Sunday.
s “Have you got used to London yet?” asked Mrs Green. “Not to London,” said Nilufar, “but I’ve got used to you.”
t Nilufar used to live in a small town. | 1
f She liked London from the first day. | 3
f Mrs Green lives with her family. | 6
c How did they meet? | Mrs Green dropped her shopping. | They worked together. / They met on the underground. | 4
c When do they have tea? | every Sunday | every morning / once a month | 7
== bridge | Fikrlarni bog‘lash | Связываем мысли | Linking ideas
w Muhokama | Обсуждение | Discussion
+ n | advantage | преимущество | afzallik | The main advantage is the price. | Главное преимущество — цена. | Asosiy afzalligi — narxi. | advance — oldinga: seni oldinga suradigan narsa. | advance — вперёд: то, что продвигает вперёд.
+ n | drawback | недостаток | kamchilik | The only drawback is the noise. | Единственный недостаток — шум. | Yagona kamchiligi — shovqin. | draw (tort) + back (orqaga): orqaga tortadigan narsa. | draw (тянуть) + back (назад): то, что тянет назад.
+ v | compare | сравнивать | taqqoslamoq | Let’s compare the two plans. | Давайте сравним два плана. | Ikki rejani taqqoslaylik. | pair — juft: ikki narsani juft qilib qo‘yish. | pare — пара: поставить в пару и сравнить.
+ a | essential | необходимый, важнейший | zarur | Water is essential for life. | Вода необходима для жизни. | Suv hayot uchun zarur. | «Essensiya» — eng kuchli, asosiy qismi. | «Эссенция» — самая суть, без неё никак.
+ n | purpose | цель | maqsad | What is the purpose of this meeting? | Какова цель этой встречи? | Bu uchrashuvning maqsadi nima? | «Pur» + pose: qahramon maqsadi sari «poza»da turibdi. | pur + pose: встал в позу — «моя цель там!»
w Fikr | Мнение | Opinion
+ v | influence | влиять на | ta’sir qilmoq | Parents influence their children. | Родители влияют на своих детей. | Ota-onalar farzandlariga ta’sir qiladi. | in + flu (oqmoq): ta’sir suvdek ichkariga oqib kiradi. | in + flu (течь): влияние — «вливается» внутрь.
+ n | point of view | точка зрения | nuqtayi nazar | I understand your point of view. | Я понимаю твою точку зрения. | Nuqtayi nazaringni tushunaman. | point (nuqta) + view (qarash): qarab turgan nuqtang. | point (точка) + view (взгляд): слово в слово.
+ a | reasonable | разумный, приемлемый | maqbul, asosli | The price is reasonable. | Цена приемлемая. | Narxi maqbul. | reason (sabab, aql) + able: aqlga to‘g‘ri keladi. | reason (разум) + able: разуму подходит.
+ a | complicated | сложный | murakkab | The rules are complicated. | Правила сложные. | Qoidalar murakkab. | «Komplekt» detallari ko‘p: yig‘ish murakkab. | Много «комплектующих»: собрать сложно.
+ v | conclude | заключать, делать вывод | xulosa qilmoq | We can conclude that it works. | Можно сделать вывод, что это работает. | Bu ishlaydi, deb xulosa qilsa bo‘ladi. | con + clude (close — yopmoq): suhbatni yopib, xulosa qilish. | con + clude (close — закрыть): закрыть вопрос выводом.
rule However, whereas, despite
pic **Tarozi va burilish belgisi.** **whereas / while** — bir tarozining ikki pallasi (u bunday, bu esa unday). **However** — yangi gap boshidagi **burilish belgisi**: nuqta, However, vergul. **despite** — to‘siqdan sakrash, ketidan **ot yoki -ing**. | **Весы и знак поворота.** **whereas / while** — две чаши одних весов (один так, а другой иначе). **However** — **знак поворота** в начале нового предложения: точка, However, запятая. **despite** — прыжок через препятствие, дальше **существительное или -ing**. | **Scales and a turn sign.** **whereas / while** are two pans of the same scales (this one so, that one not). **However** is **a turn sign** at the start of a new sentence: full stop, However, comma. **despite** is a jump over a barrier, then **a noun or -ing**.
uz **However,** — yangi gap: **It was late. However, nobody left.**
ru **However,** — новое предложение: **It was late. However, nobody left.**
en **However,** — a new sentence: **It was late. However, nobody left.**
uz **whereas / while** — bitta gap ichida solishtirish: **I like tea, whereas she likes coffee.**
ru **whereas / while** — сравнение внутри одного предложения: **I like tea, whereas she likes coffee.**
en **whereas / while** — a comparison inside one sentence: **I like tea, whereas she likes coffee.**
uz **despite = in spite of + ot / -ing**: **despite the rain, despite being tired**. «despite of» yo‘q!
ru **despite = in spite of + существительное / -ing**: **despite the rain, despite being tired**. «despite of» не бывает!
en **despite = in spite of + noun / -ing**: **despite the rain, despite being tired**. Never “despite of”!
uz Butun gap kerak bo‘lsa: **although** yoki **despite the fact that**.
ru Нужно целое предложение: **although** или **despite the fact that**.
en For a whole sentence: **although** or **despite the fact that**.
ex The hotel was expensive. However, it was worth it. | Mehmonxona qimmat edi. Biroq shunga arzirdi. | Гостиница была дорогой. Однако она того стоила.
ex My sister is tall, whereas I am short. | Opam baland bo‘yli, men esa pastman. | Моя сестра высокая, а я низкий.
ex Despite feeling ill, she sang beautifully. | Kasal bo‘lishiga qaramay, u chiroyli kuyladi. | Несмотря на болезнь, она прекрасно пела.
no Despite of the cold, we went out. | Despite the cold, we went out. | **of** faqat **in spite of** da. | **of** есть только в **in spite of**. | Only **in spite of** has **of**.
no Despite he was late, he didn’t hurry. | Although he was late, he didn’t hurry. | Butun gap oldida — **although**. | Перед целым предложением — **although**. | Before a whole sentence use **although**.
g The flat is small. ____, it has a lovely view. | However | Although / Despite | Kvartira kichik. Biroq undan ajoyib manzara ochiladi. | Квартира маленькая. Однако из неё прекрасный вид.
g ____ the heavy traffic, we got there on time. | Despite | Although / However | Kuchli tirbandlikka qaramay, vaqtida yetib bordik. | Несмотря на пробки, мы приехали вовремя.
g In the north it’s cold, ____ in the south it’s always warm. | whereas | despite / however | Shimolda sovuq, janubda esa doim iliq. | На севере холодно, а на юге всегда тепло.
g ____ the plan was complicated, everybody understood it. | Although | Despite / However | Reja murakkab bo‘lsa ham, hamma tushundi. | Хотя план был сложным, все его поняли.
G He bought the car in spite of ____ much money. | not having | he hadn’t / not have | Puli ko‘p bo‘lmasa ham, u mashinani sotib oldi. | Он купил машину, хотя денег у него было немного.
G The idea is good. ____, it has one drawback. | However | Whereas / In spite of | G‘oya yaxshi. Biroq bitta kamchiligi bor. | Идея хорошая. Однако у неё есть один недостаток.
o Despite being rich, he lives simply. | Boy bo‘lishiga qaramay, u oddiy yashaydi. | Несмотря на богатство, он живёт просто.
o She loves cities, whereas he prefers villages. | Ayol shaharlarni yoqtiradi, erkak esa qishloqlarni. | Она любит города, а он предпочитает деревни.
rule To, in order to, so that, in case
pic **O‘q va nishon.** Nima uchun? — nishonga o‘q: **to / in order to + fe’l**. Nishonda **boshqa odam** yoki **can** bo‘lsa — **so that + gap**. **in case** — sumkadagi **soyabon**: balki kerak bo‘lib qolar. | **Стрела и мишень.** Зачем? — стрела в цель: **to / in order to + глагол**. Если в цели **другой человек** или **can** — **so that + предложение**. **in case** — **зонтик в сумке**: вдруг понадобится. | **An arrow and a target.** Why? — an arrow to the goal: **to / in order to + verb**. If the goal has **another person** or **can** — **so that + sentence**. **in case** is **the umbrella in your bag**: you may need it.
uz **to / in order to + fe’l**: **I’m saving money to travel.**
ru **to / in order to + глагол**: **I’m saving money to travel.**
en **to / in order to + verb**: **I’m saving money to travel.**
uz Inkor: **in order not to / so as not to**: **He whispered so as not to wake her.**
ru Отрицание: **in order not to / so as not to**: **He whispered so as not to wake her.**
en Negative: **in order not to / so as not to**: **He whispered so as not to wake her.**
uz **so that + kim + can / could / will / would**: **Speak up so that everyone can hear.**
ru **so that + кто + can / could / will / would**: **Speak up so that everyone can hear.**
en **so that + person + can / could / will / would**: **Speak up so that everyone can hear.**
uz **in case** + hozirgi zamon: **Take a coat in case it gets cold.** Narsaning vazifasi — **for + -ing**: **a knife for cutting bread**.
ru **in case** + настоящее: **Take a coat in case it gets cold.** Назначение вещи — **for + -ing**: **a knife for cutting bread**.
en **in case** + present: **Take a coat in case it gets cold.** What a thing is for — **for + -ing**: **a knife for cutting bread**.
ex She went to Seoul to learn Korean. | U koreys tilini o‘rganish uchun Seulga bordi. | Она поехала в Сеул, чтобы учить корейский.
ex I’ll write it down so that I don’t forget. | Unutmaslik uchun yozib qo‘yaman. | Я запишу, чтобы не забыть.
ex Take my number in case you get lost. | Adashib qolsang deb raqamimni olib qo‘y. | Возьми мой номер на случай, если заблудишься.
no I came here for to study. | I came here to study. | Maqsad — faqat **to**. | Цель — просто **to**. | For a purpose just use **to**.
no Take some water in case you will be thirsty. | Take some water in case you are thirsty. | **in case** dan keyin **will** yo‘q. | После **in case** нет **will**. | No **will** after **in case**.
g He left early ____ miss the train. | so as not to | to not / so that | Poyezdga kechikmaslik uchun u erta chiqdi. | Он вышел пораньше, чтобы не опоздать на поезд.
g I’ll give you a key ____ you can come in. | so that | in order to / for | Kira olishing uchun senga kalit beraman. | Я дам тебе ключ, чтобы ты мог войти.
g Take a map in case the phone ____. | stops working | will stop working / to stop working | Telefon ishlamay qolsa deb xarita olib ol. | Возьми карту на случай, если телефон перестанет работать.
g We use this machine for ____ coffee. | making | make / to make | Bu mashinadan qahva tayyorlash uchun foydalanamiz. | Эту машину мы используем для приготовления кофе.
G She is studying hard ____ pass the exam. | in order to | so that / in case | Imtihondan o‘tish uchun u qattiq o‘qiyapti. | Она усердно учится, чтобы сдать экзамен.
G I packed two books ____ I got bored. | in case | in order to / so as to | Zerikib qolsam deb ikkita kitob oldim. | Я взял две книги на случай, если станет скучно.
o We met in order to compare our plans. | Rejalarimizni taqqoslash uchun uchrashdik. | Мы встретились, чтобы сравнить наши планы.
o Speak slowly so that I can understand you. | Tushunishim uchun sekin gapiring. | Говорите медленно, чтобы я мог вас понять.
story The bridge debate
s The village needed a new bridge, and everybody met in the school in order to discuss it.
s The young people wanted a wide bridge so that cars could cross the river.
s The old people wanted silence, whereas the young ones wanted speed.
s “Cars are fast,” said the baker. “However, my bread needs ten minutes of silence.”
br
s Despite talking for four hours, they couldn’t agree.
s Then a girl of nine put up her hand.
s “Why don’t we build a bridge for walking, and keep the old road in case someone needs a car?”
s There was a long silence. Although nobody had asked for her point of view, everybody voted for it.
t The meeting was in a school. | 1
f They agreed after a few minutes. | 5
f The baker wanted more cars. | 4
c Who had the best idea? | a girl of nine | the baker / a driver | 6
c What did the village decide to build? | a bridge for walking | a wide road / a new school | 7
== medal | Kuchli gapirish | Говорим выразительно | Saying it with power
w Muvaffaqiyat | Успех | Success
+ n | effort | усилие | sa’y-harakat | It takes effort to learn a language. | Чтобы выучить язык, нужны усилия. | Til o‘rganish uchun harakat kerak. | ef + fort: fortni (qal’ani) olish uchun kuch kerak. | ef + fort: чтобы взять форт, нужны усилия.
+ n | talent | талант | iste’dod | She has a talent for music. | У неё талант к музыке. | Unda musiqaga iste’dod bor. | «Talant» — bir xil so‘z; urg‘u boshida: «TElent». | То же слово, ударение на первый слог: «тЭлент».
+ v | inspire | вдохновлять | ilhomlantirmoq | Great teachers inspire us. | Великие учителя вдохновляют нас. | Buyuk ustozlar bizni ilhomlantiradi. | in (ichiga) + spire (nafas): ichingga yangi nafas kirdi. | in (в) + spire (дышать): вдохнуть — вдохновить.
+ v | fail | потерпеть неудачу | muvaffaqiyatsizlikka uchramoq | Don’t be afraid to fail. | Не бойся потерпеть неудачу. | Muvaffaqiyatsizlikdan qo‘rqma. | «Feyl» — internetdagi «fail» videolar: yiqilgan odamlar. | «Фейл» — смешные видео, где всё идёт не так.
+ n | goal#a-life-goal | цель | maqsad | My goal is to run a marathon. | Моя цель — пробежать марафон. | Maqsadim — marafon yugurish. | «Gol!» — to‘p darvozaga kirdi: maqsadga yetdi. | «Гол!» — мяч в воротах: цель достигнута.
w Kundan kunga | День за днём | Day by day
+ v | improve | улучшать(ся) | yaxshilamoq, yaxshilanmoq | Your English will improve quickly. | Твой английский быстро улучшится. | Ingliz tiling tez yaxshilanadi. | im + prove (isbotla): har kuni yaxshiroq ekaningni isbotlash. | im + prove (доказать): каждый день доказывать, что стал лучше.
+ a | patient | терпеливый | sabrli | A good doctor is patient. | Хороший врач терпелив. | Yaxshi shifokor sabrli bo‘ladi. | patient — bemor ham: kasalxonada sabr bilan navbat kutadi. | patient — ещё и пациент: терпеливо ждёт в очереди.
+ a | confident | уверенный в себе | o‘ziga ishongan | You look confident today. | Ты сегодня выглядишь уверенно. | Bugun o‘zingga ishongan ko‘rinasan. | con + fid (ishonch): o‘ziga ishonch bilan to‘la. | con + fid (вера): с верой в себя.
+ n | progress | прогресс | olg‘a siljish | You are making good progress. | Ты делаешь хорошие успехи. | Yaxshi olg‘a siljiyapsan. | «Progress» chizig‘i to‘lib boradi: 80 %… 90 %… | Полоса «прогресс» заполняется: 80 %… 90 %…
+ a | worthwhile | стоящий | arziydigan | It was hard but worthwhile. | Было трудно, но оно того стоило. | Qiyin edi, lekin arzidi. | worth (qiymat) + while (vaqt): vaqting arziydi. | worth (стоит) + while (время): стоит потраченного времени.
rule The more you read, the more you know
pic **Ikki richag bir arqonda.** Birini tortsangiz, ikkinchisi ham ko‘tariladi: **the** + qiyosiy, **the** + qiyosiy. **The more** you practise, **the better** you get. | **Два рычага на одной верёвке.** Потянули один — поднимается и другой: **the** + сравнительная, **the** + сравнительная. **The more** you practise, **the better** you get. | **Two levers on one rope.** Pull one and the other goes up too: **the** + comparative, **the** + comparative. **The more** you practise, **the better** you get.
uz **The + qiyosiy + ega + fe’l, the + qiyosiy + ega + fe’l.**
ru **The + сравнительная + кто + глагол, the + сравнительная + кто + глагол.**
en **The + comparative + subject + verb, the + comparative + subject + verb.**
uz Ot bo‘lsa, qiyosiydan keyin turadi: **The more money he has, the more he wants.**
ru Существительное — сразу после сравнительной: **The more money he has, the more he wants.**
en A noun goes right after the comparative: **The more money he has, the more he wants.**
uz Qisqa shakli: **The sooner, the better. The more, the merrier.**
ru Коротко: **The sooner, the better. The more, the merrier.**
en Short: **The sooner, the better. The more, the merrier.**
uz Asta-sekin o‘zgarish: **better and better, more and more expensive**.
ru Постепенное изменение: **better and better, more and more expensive**.
en A gradual change: **better and better, more and more expensive**.
ex The older he gets, the kinder he becomes. | Yoshi ulg‘aygan sari u mehribonroq bo‘lib boryapti. | Чем старше он становится, тем добрее.
ex The less you sleep, the worse you feel. | Qancha kam uxlasang, o‘zingni shuncha yomon his qilasan. | Чем меньше спишь, тем хуже себя чувствуешь.
ex The days are getting longer and longer. | Kunlar tobora uzayib boryapti. | Дни становятся всё длиннее и длиннее.
no More you practise, better you play. | The more you practise, the better you play. | Ikkala tomonda ham **the**. | **the** нужно с обеих сторон. | **the** goes on both sides.
no The more it is cold, the more I sleep. | The colder it is, the more I sleep. | Qiyosiy daraja boshida: **the colder**. | Сравнительная в начале: **the colder**. | Put the comparative first: **the colder**.
g The harder you work, the ____ progress you make. | more | most / better than | Qancha ko‘p mehnat qilsang, shuncha olg‘a siljiysan. | Чем больше работаешь, тем больше успехов.
g ____ you leave, the earlier you’ll arrive. | The earlier | Earlier / The earliest | Qancha erta chiqsang, shuncha erta yetib borasan. | Чем раньше выйдешь, тем раньше приедешь.
g The test is getting ____ difficult every year. | more and more | the more / most and most | Test yildan yilga qiyinlashib boryapti. | Экзамен с каждым годом становится всё сложнее.
g The more I think about it, ____ I like it. | the less | less than / the least | Bu haqda qancha ko‘p o‘ylasam, shuncha kam yoqadi. | Чем больше я об этом думаю, тем меньше мне это нравится.
G “When shall we start?” “____, the better.” | The sooner | Sooner / The soonest | — Qachon boshlaymiz? — Qancha tez bo‘lsa, shuncha yaxshi. | — Когда начнём? — Чем раньше, тем лучше.
G ____ he speaks, the less I understand. | The faster | Faster / The fastest | U qancha tez gapirsa, shuncha kam tushunaman. | Чем быстрее он говорит, тем меньше я понимаю.
o The more patient we are, the better. | Qancha sabrli bo‘lsak, shuncha yaxshi. | Чем мы терпеливее, тем лучше.
o Learning languages is becoming easier and easier. | Til o‘rganish tobora osonlashyapti. | Учить языки становится всё легче.
rule What I need is …; It was Anna who …
pic **Marker (flomaster).** Oddiy gapda hamma so‘z bir xil rangda. Muhim so‘zni **sariq marker** bilan bo‘yaymiz: **What** I need **is** a rest. **It was** Anna **who** called. | **Маркер.** В обычном предложении все слова одного цвета. Важное закрашиваем **жёлтым маркером**: **What** I need **is** a rest. **It was** Anna **who** called. | **A highlighter.** In a plain sentence all the words have one colour. We mark the important one in **yellow**: **What** I need **is** a rest. **It was** Anna **who** called.
uz **What + ega + fe’l + is / was + muhim narsa**: **What I love is the silence.**
ru **What + кто + глагол + is / was + главное**: **What I love is the silence.**
en **What + subject + verb + is / was + the main thing**: **What I love is the silence.**
uz **It is / was + muhim + who / that …**: **It was my father who taught me.**
ru **It is / was + главное + who / that …**: **It was my father who taught me.**
en **It is / was + the main thing + who / that …**: **It was my father who taught me.**
uz Shart yoki vaqt ham bo‘ladi: **It was in 2010 that we met. It wasn’t until May that it rained.**
ru Можно выделить время: **It was in 2010 that we met. It wasn’t until May that it rained.**
en Times work too: **It was in 2010 that we met. It wasn’t until May that it rained.**
uz Fe’lni kuchaytirish: **do / does / did + fe’l**: **I do love you! He did try.**
ru Усилить глагол: **do / does / did + глагол**: **I do love you! He did try.**
en Make the verb stronger: **do / does / did + verb**: **I do love you! He did try.**
ex What surprised me was the price. | Meni hayron qoldirgani narxi bo‘ldi. | Что меня удивило, так это цена.
ex It is effort that matters, not talent. | Muhimi iste’dod emas, harakat. | Важны именно усилия, а не талант.
ex I do want to improve my English. | Ingliz tilimni haqiqatan ham yaxshilamoqchiman. | Я действительно хочу улучшить свой английский.
no That I need is a holiday. | What I need is a holiday. | «Menga kerak narsa» — **what**. | «То, что» в начале — **what**. | “The thing that” is **what**.
no It was Tom which broke it. | It was Tom who broke it. | Odam uchun — **who** yoki **that**. | Для человека — **who** или **that**. | For a person use **who** or **that**.
g ____ I like about him is his honesty. | What | That / Which | Unda menga yoqadigani — rostgo‘yligi. | Что мне в нём нравится, так это честность.
g It was my sister ____ found the solution. | who | which / what | Yechimni aynan opam topdi. | Именно моя сестра нашла решение.
g I ____ understand you, but I can’t agree. | do | am / does | Seni haqiqatan ham tushunaman, lekin rozi bo‘la olmayman. | Я действительно тебя понимаю, но не могу согласиться.
g What we need ____ more time. | is | are being / it is | Bizga kerak narsa — ko‘proq vaqt. | Что нам нужно, так это больше времени.
G It was in Khiva ____ they first met. | that | who / what | Ular birinchi marta aynan Xivada uchrashgan. | Именно в Хиве они впервые встретились.
G He ____ call you. You were out. | did | was / has | U senga rostdan ham qo‘ng‘iroq qildi. Sen yo‘q eding. | Он правда тебе звонил. Тебя не было.
o What inspires me is her courage. | Meni ilhomlantiradigani — uning jasorati. | Что меня вдохновляет, так это её смелость.
o It was his mother who encouraged him. | Uni aynan onasi ruhlantirgan. | Именно мама поддержала его.
story The slowest runner
s At his first race, Sherzod came last.
s “What you need is a different sport,” said his classmates.
s It was only his coach who didn’t laugh.
s “The more you lose, the more you learn,” she told him. “But you do have to come back tomorrow.”
br
s He came back every day, and he got faster and faster.
s It wasn’t until his fifth year that he won his first medal.
s A journalist asked him what the secret was.
s “It was the last place that made me strong,” he said. “The lower you start, the better the view when you climb.”
t Sherzod was last in his first race. | 1
f His coach laughed at him. | 3
f He won a medal in his first year. | 6
c What did his classmates say? | He needed another sport. | He needed new shoes. / He needed more sleep. | 2
c Who asked him about the secret? | a journalist | his coach / his mother | 7
`)
