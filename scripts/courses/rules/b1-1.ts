/** English B1, units 1–5: since and for, used to, conditions, the passive, describing things. */
import { units } from './plan'

export const B1_1 = units(`
== office | Ish hayoti | Работа и карьера | Working life
w Ish topish | Поиск работы | Finding a job
+ v | apply for | подавать заявку на | ariza topshirmoq | You should apply for this job. | Тебе стоит подать заявку на эту работу. | Bu ishga ariza topshirishing kerak. | «Applikatsiya» — qog‘ozga yopishtirilgan narsa: arizangni e’longa «yopishtirasan». | «Аппликация» приклеивается: «приклеиваешь» свою анкету к вакансии.
+ n | employer | работодатель | ish beruvchi | My employer pays for the course. | Мой работодатель оплачивает курс. | Kursga ish beruvchim to‘laydi. | -er — qiladigan (employer — ish beradi), -ee — oladigan (employee — ishchi). | -er действует (employer даёт работу), -ee получает (employee — работник).
+ n | salary | зарплата | maosh | The salary is paid every month. | Зарплату платят каждый месяц. | Maosh har oy to‘lanadi. | «Salary» — «salt» (tuz): qadimda askarlarga tuz uchun pul berishgan. | Родня salt (соль): римским солдатам платили на соль.
+ n | skill | навык | ko‘nikma | Driving is a useful skill. | Вождение — полезный навык. | Mashina haydash — foydali ko‘nikma. | O‘yindagi «skill»: qancha mashq — shuncha daraja. | «Скилл» из игр: чем больше тренируешь, тем выше уровень.
+ v | retire | уходить на пенсию | nafaqaga chiqmoq | She wants to retire at sixty. | Она хочет выйти на пенсию в шестьдесят. | U oltmishda nafaqaga chiqmoqchi. | re + tire (charchamoq): ko‘p charchagan odam nafaqaga chiqadi. | re + tire (уставать): так устал, что пора на пенсию.
w Ishda | На работе | At work
+ v | earn a living | зарабатывать на жизнь | tirikchilik qilmoq | They earn a living by fishing. | Они зарабатывают на жизнь рыбалкой. | Ular baliqchilik bilan tirikchilik qiladi. | earn (ishlab topmoq) + living (yashash): yashash uchun topmoq. | earn (зарабатывать) + living (жизнь): заработать на жизнь.
+ n | deadline | крайний срок | oxirgi muddat | The deadline is next Friday. | Крайний срок — следующая пятница. | Oxirgi muddat — kelasi juma. | dead (o‘lik) + line (chiziq): bu chiziqdan o‘tsang, tamom! | dead (мёртвый) + line (линия): перешёл черту — всё, конец.
+ v | achieve | достигать | erishmoq | You can achieve your goals. | Ты можешь достичь своих целей. | Maqsadlaringga erisha olasan. | O‘yindagi «achievement» — yutuq nishoni. | «Ачивка» в игре — achievement: значок за достижение.
+ a | experienced | опытный | tajribali | He is an experienced pilot. | Он опытный пилот. | U tajribali uchuvchi. | experience (tajriba) + d: tajriba «ichiga singgan». | experience (опыт) + d: опыт уже «внутри» человека.
+ n | career | карьера | martaba, karyera | She started her career as a nurse. | Она начала карьеру медсестрой. | U karyerasini hamshira bo‘lib boshlagan. | «Karyera» — bir xil so‘z, urg‘u oxirida: «karír». | То же слово, но ударение в конце: «кариЭ».
rule Present Perfect or Past Simple?
pic **Ko‘prik va orol.** Present Perfect — o‘tmishdan **bugunga ko‘prik**: natija hozir bor (I’ve lost my key — hozir ham kirolmayapman). Past Simple — **uzoqdagi orol**: hammasi o‘sha yerda qoldi (I lost it in May). | **Мост и остров.** Present Perfect — **мост** из прошлого **в сегодня**: результат есть сейчас (I’ve lost my key — и не могу войти). Past Simple — **остров** в прошлом: всё там и осталось (I lost it in May). | **A bridge and an island.** Present Perfect is **a bridge** from the past **to today**: the result is here now (I’ve lost my key — I can’t get in). Past Simple is **an island** in the past: it all stayed there (I lost it in May).
uz Qachonligi aytilgan yoki ma’lum: Past Simple: **I started in 2019.**
ru Время названо или понятно: Past Simple: **I started in 2019.**
en We say or know when: Past Simple: **I started in 2019.**
uz Natija muhim, vaqt aytilmagan: Present Perfect: **I have found a job!**
ru Важен результат, время не названо: Present Perfect: **I have found a job!**
en The result matters, no time is given: Present Perfect: **I have found a job!**
uz Davr hali tugamagan bo‘lsa (**today, this week, so far**): Present Perfect.
ru Период ещё не кончился (**today, this week, so far**): Present Perfect.
en The period is not over (**today, this week, so far**): Present Perfect.
uz Suhbat ko‘pincha ko‘prikdan boshlanib, orolga o‘tadi: **Have you been to Rome? — Yes, I went there last year.**
ru Разговор часто начинается с моста и переходит на остров: **Have you been to Rome? — Yes, I went there last year.**
en A talk often starts on the bridge and moves to the island: **Have you been to Rome? — Yes, I went there last year.**
ex She has changed jobs three times. | U uch marta ish almashtirgan. | Она трижды меняла работу.
ex He left the company last month. | U o‘tgan oy kompaniyadan ketdi. | Он ушёл из компании в прошлом месяце.
ex I have sent six emails today. | Bugun oltita xat jo‘natdim. | Сегодня я отправил шесть писем.
no When have you started this job? | When did you start this job? | **When** aniq vaqtni so‘raydi: Past Simple. | **When** спрашивает о точном времени: Past Simple. | **When** asks for the time: Past Simple.
no Shakespeare has written many plays. | Shakespeare wrote many plays. | Uning davri tugagan: orol. | Его время закончилось: остров. | His time is over: an island.
group Ko‘prik (Present Perfect) ; Мост (Present Perfect) ; Bridge (Present Perfect) : so far, already, this week, ever
group Orol (Past Simple) ; Остров (Past Simple) ; Island (Past Simple) : yesterday, in 2010, two years ago, last night
g I ____ for ten jobs last year. | applied | have applied / apply | O‘tgan yili o‘nta ishga ariza topshirdim. | В прошлом году я подал заявки на десять вакансий.
g Oh no! I ____ my wallet. I can’t pay. | have lost | was losing / lose | Voy! Hamyonimni yo‘qotib qo‘yibman. To‘lay olmayman. | О нет! Я потерял кошелёк. Мне нечем платить.
g We ____ three meetings so far today. | have had | had have / has had | Bugun shu paytgacha uchta yig‘ilishimiz bo‘ldi. | Сегодня у нас уже было три встречи.
g What time ____ you finish work yesterday? | did | have / were | Kecha ishni soat nechada tugatdingiz? | Во сколько вы вчера закончили работу?
G My grandfather ____ in 1998. | retired | has retired / retires | Bobom 1998-yilda nafaqaga chiqqan. | Мой дедушка вышел на пенсию в 1998 году.
G ____ you ever worked abroad? | Have | Did / Were | Hech chet elda ishlaganmisiz? | Вы когда-нибудь работали за границей?
o She has already achieved her main goal. | U asosiy maqsadiga allaqachon erishgan. | Она уже достигла своей главной цели.
o They met the deadline last week. | Ular o‘tgan hafta muddatga ulgurdi. | На прошлой неделе они уложились в срок.
rule For, since and how long
pic **for — arqon, since — qoziq.** Arqon **uzunlikni** o‘lchaydi: for three years. Qoziq — ish **boshlangan nuqta**: since 2020. Ish hozirgacha davom etsa — Present Perfect. | **for — верёвка, since — колышек.** Верёвка меряет **длину**: for three years. Колышек — **точка начала**: since 2020. Дело продолжается до сих пор — Present Perfect. | **for is a rope, since is a peg.** The rope measures **the length**: for three years. The peg is **the starting point**: since 2020. Still true now — Present Perfect.
uz **for + qancha**: for ten minutes, for ages. **since + qachondan**: since Monday, since I was a child.
ru **for + сколько**: for ten minutes, for ages. **since + с какого момента**: since Monday, since I was a child.
en **for + how long**: for ten minutes, for ages. **since + from when**: since Monday, since I was a child.
uz Holat (know, have, be, live) hozirgacha: **I have known her since school.**
ru Состояние (know, have, be, live) до сих пор: **I have known her since school.**
en A state (know, have, be, live) until now: **I have known her since school.**
uz Ish to‘xtovsiz davom etsa: **have / has been + -ing**: **I have been waiting for an hour.**
ru Действие тянется без остановки: **have / has been + -ing**: **I have been waiting for an hour.**
en An action that goes on and on: **have / has been + -ing**: **I have been waiting for an hour.**
uz Savol: **How long have you …?**
ru Вопрос: **How long have you …?**
en Question: **How long have you …?**
ex We have lived here for six years. | Biz bu yerda olti yildan beri yashaymiz. | Мы живём здесь шесть лет.
ex He has been learning French since March. | U martdan beri fransuz tilini o‘rganyapti. | Он учит французский с марта.
ex How long have you had this car? | Bu mashina sizda qachondan beri? | Как давно у вас эта машина?
no I know him for five years. | I have known him for five years. | Hozirgacha davom etadi: Present Perfect. | Длится до сих пор: Present Perfect. | It is still true: Present Perfect.
no She has worked here since two years. | She has worked here for two years. | **two years** — uzunlik: **for**. | **two years** — длина: **for**. | **two years** is a length: **for**.
group for : a week, ten years, a long time, two hours
group since : Monday, 2015, I was six, last summer
g I have had this phone ____ last winter. | since | for / from | Bu telefon menda o‘tgan qishdan beri. | Этот телефон у меня с прошлой зимы.
g It has been raining ____ three days. | for | since / during | Uch kundan beri yomg‘ir yog‘yapti. | Дождь идёт уже три дня.
g How long ____ been waiting? | have you | do you / are you | Qachondan beri kutyapsiz? | Как долго вы ждёте?
g My eyes hurt. I ____ at the screen all day. | have been looking | am looking / looked always | Ko‘zim og‘riyapti. Kun bo‘yi ekranga qarab o‘tiribman. | У меня болят глаза. Я весь день смотрю в экран.
G They ____ married since 2005. | have been | are / were | Ular 2005-yildan beri turmush qurishgan. | Они женаты с 2005 года.
G She has been working on this project ____ ages. | for | since / from | U bu loyiha ustida anchadan beri ishlayapti. | Она работает над этим проектом целую вечность.
o How long have you known your employer? | Ish beruvchingizni qachondan beri taniysiz? | Как давно вы знаете своего работодателя?
o He has been looking for work since May. | U maydan beri ish qidiryapti. | Он ищет работу с мая.
story The oldest employee
s Mr Karimov has worked at the same bakery for forty-six years.
s He started there when he was sixteen, and his first salary was a bag of bread.
s Since then he has taught more than fifty young bakers.
br
s Last week a journalist visited the bakery.
s “How long have you been getting up at four in the morning?” she asked.
s “Since my first day,” he said. “I have never been late.”
s “And when are you going to retire?”
s He took a warm loaf from the oven and smiled. “I haven’t learned everything yet.”
t His first salary was bread. | 2
f He has been late many times. | 6
f He retired last week. | 8
c How long has he worked there? | for forty-six years | since last week / for sixteen years | 1
c Who asked him questions? | a journalist | a young baker / his employer | 4
== village | Avval va hozir | Раньше и теперь | Then and now
w Bolalik | Детство | Childhood
+ n | childhood | детство | bolalik | He spent his childhood in a village. | Он провёл детство в деревне. | U bolaligini qishloqda o‘tkazgan. | child (bola) + hood (davr, holat): bola bo‘lgan davr. | child (ребёнок) + hood (пора): пора, когда был ребёнком.
+ v | behave | вести себя | o‘zini tutmoq | Please behave well at the party. | Пожалуйста, веди себя хорошо на празднике. | Iltimos, ziyofatda o‘zingni yaxshi tut. | be + have: o‘zingni «bor» qilib ko‘rsatish. | be + have: каким «быть» и что «иметь» в манерах.
+ a | naughty | непослушный | sho‘x, to‘polonchi | The naughty boy hid my shoes. | Непослушный мальчик спрятал мои туфли. | To‘polonchi bola tuflimni yashirib qo‘ydi. | naught — nol: tarbiyasiga nol baho olgan bola. | naught — ноль: за поведение — ноль.
+ n | memory | воспоминание, память | xotira | This song brings back a sweet memory. | Эта песня навевает приятное воспоминание. | Bu qo‘shiq shirin xotirani uyg‘otadi. | Kompyuterdagi memory — xotira: hamma narsa saqlanadi. | «Мемори» — карта памяти: там всё хранится.
+ v | grow up | вырастать | katta bo‘lmoq, ulg‘aymoq | Children grow up so fast. | Дети так быстро вырастают. | Bolalar juda tez ulg‘ayadi. | grow (o‘smoq) + up (tepaga): bo‘y tepaga o‘sadi. | grow (расти) + up (вверх): расти вверх.
w O‘zgarishlar | Перемены | Changes
+ v | replace | заменять | almashtirmoq | They will replace the old bridge. | Они заменят старый мост. | Ular eski ko‘prikni almashtiradi. | re (qayta) + place (joy): joyiga boshqasini qo‘yish. | re (снова) + place (место): поставить на место другое.
+ n | tradition | традиция | an’ana | This is an old family tradition. | Это старая семейная традиция. | Bu — eski oilaviy an’ana. | «Traditsiya» — bir xil so‘z: avloddan avlodga «treyd» qilinadi. | То же слово: «традиция» передаётся, как в trade, из рук в руки.
+ a | ordinary | обычный | oddiy | It was an ordinary day. | Это был обычный день. | Bu oddiy kun edi. | order — tartib: hammasi tartibida, hech qanday yangilik yo‘q. | order — порядок: всё по порядку, ничего особенного.
+ v | realize | осознавать | anglab yetmoq | You will realize it one day. | Однажды ты это осознаешь. | Bir kun buni anglab yetasan. | real (haqiqiy) + ize: birdan haqiqat bo‘lib ko‘rindi. | real (реальный) + ize: вдруг стало реальным.
+ adv | nowadays | в наши дни | hozirgi kunda | People rarely write letters nowadays. | В наши дни люди редко пишут письма. | Hozirgi kunda odamlar kamdan-kam xat yozadi. | now + a + days: «hozir» va «kunlar» birga. | now + a + days: «сейчас» и «дни» вместе.
rule Used to: it was so, but not now
pic **Eski kurtka.** Bir paytlar har kuni kiyardingiz, endi shkafda osilib turibdi. **used to** — avval shunday edi, **endi yo‘q**. | **Старая куртка.** Раньше носили каждый день, теперь она висит в шкафу. **used to** — раньше так было, **а теперь нет**. | **An old jacket.** You wore it every day; now it hangs in the wardrobe. **used to** — it was so, **but not any more**.
uz **used to + fe’lning o‘zi**: **I used to play chess.**
ru **used to + глагол**: **I used to play chess.**
en **used to + verb**: **I used to play chess.**
uz Savol va inkorda **did** keladi, **-d** tushadi: **Did you use to …? I didn’t use to …**
ru В вопросе и отрицании приходит **did**, а **-d** исчезает: **Did you use to …? I didn’t use to …**
en In questions and negatives **did** comes and **-d** goes: **Did you use to …? I didn’t use to …**
uz Bir marta bo‘lgan ish — Past Simple: **I went there once.**
ru Одно событие — Past Simple: **I went there once.**
en Something that happened once — Past Simple: **I went there once.**
uz Hozirgi odat uchun **used to** yo‘q, **usually** bor: **I usually walk.**
ru Для привычки сейчас — не **used to**, а **usually**: **I usually walk.**
en For a habit now use **usually**, not **used to**: **I usually walk.**
ex There used to be a cinema here. | Bu yerda avval kinoteatr bor edi. | Раньше здесь был кинотеатр.
ex She didn’t use to like olives. | U avval zaytunni yoqtirmasdi. | Раньше она не любила оливки.
ex Did you use to live in Nukus? | Siz avval Nukusda yashaganmisiz? | Вы раньше жили в Нукусе?
no I use to drink milk when I was small. | I used to drink milk when I was small. | O‘tmishda **-d** kerak: **used**. | В прошлом нужно **-d**: **used**. | The past needs **-d**: **used**.
no Did you used to have long hair? | Did you use to have long hair? | O‘tmishni **did** ko‘tardi. | Прошлое несёт **did**. | **did** carries the past.
g We ____ letters, but now we send messages. | used to write | are used to write / use to write | Avval xat yozardik, endi esa xabar jo‘natamiz. | Раньше мы писали письма, а теперь отправляем сообщения.
g ____ you use to be afraid of the dark? | Did | Were / Do | Avval qorong‘ulikdan qo‘rqarmiding? | Ты раньше боялся темноты?
g My sister ____ be so tidy. Now her room is perfect. | didn’t use to | didn’t used to / not used to | Singlim avval bunchalik ozoda emasdi. Endi xonasi zo‘r. | Раньше сестра не была такой аккуратной. Теперь её комната идеальна.
g There ____ a lake here a hundred years ago. | used to be | used to being / uses to be | Yuz yil oldin bu yerda ko‘l bo‘lgan. | Сто лет назад здесь было озеро.
G He ____ smoke, but he stopped in May. | used to | use to / usually | U avval chekardi, lekin mayda tashladi. | Раньше он курил, но в мае бросил.
G What games ____ to play as a child? | did you use | did you used / you used | Bolaligingizda qanaqa o‘yinlar o‘ynardingiz? | В какие игры вы играли в детстве?
o I used to be a naughty child. | Men to‘polonchi bola edim. | Я был непослушным ребёнком.
o People used to cook on an open fire. | Odamlar avval ochiq olovda ovqat pishirgan. | Раньше люди готовили на открытом огне.
rule Past Perfect: earlier than the past
pic **Zinaning pastki pog‘onasi.** O‘tmishda ikki ish bo‘ldi. Yuqorigi pog‘ona — Past Simple. Undan **oldingisi — bir pog‘ona pastda**: **had + 3-shakl**. | **Нижняя ступенька.** В прошлом было два дела. Верхняя ступенька — Past Simple. То, что случилось **ещё раньше, на ступеньку ниже**: **had + третья форма**. | **One step lower.** Two things happened in the past. The upper step is Past Simple. The one that happened **even earlier is a step below**: **had + third form**.
uz Tuzilishi hamma uchun bir xil: **had + 3-shakl**: **I had left. They had left.**
ru Форма одна для всех: **had + третья форма**: **I had left. They had left.**
en One form for all: **had + third form**: **I had left. They had left.**
uz Avval — **had**, keyin — Past Simple: **The film had started when we arrived.**
ru Раньше — **had**, потом — Past Simple: **The film had started when we arrived.**
en First — **had**, then — Past Simple: **The film had started when we arrived.**
uz Do‘stlari: **already, just, never … before, by the time**.
ru Его друзья: **already, just, never … before, by the time**.
en Its friends: **already, just, never … before, by the time**.
uz Ishlar tartibi bilan aytilsa, Past Simple yetarli: **I got up, washed and left.**
ru Если всё по порядку, хватит Past Simple: **I got up, washed and left.**
en If you tell things in order, Past Simple is enough: **I got up, washed and left.**
ex When I got home, everyone had gone to bed. | Uyga kelsam, hamma uxlagani yotib bo‘lgan ekan. | Когда я пришёл домой, все уже легли спать.
ex She was sad because she had failed the exam. | U imtihondan o‘ta olmagani uchun xafa edi. | Она расстроилась, потому что не сдала экзамен.
ex I had never flown before that trip. | O‘sha safargacha hech qachon uchmagan edim. | До той поездки я никогда не летал.
no When we arrived, the train has left. | When we arrived, the train had left. | O‘tmishdan oldingi ish: **had**. | Раньше прошлого: **had**. | Earlier than the past: **had**.
no He had went out. | He had gone out. | **had** dan keyin 3-shakl: **gone**. | После **had** третья форма: **gone**. | After **had** use the third form: **gone**.
g I couldn’t get in because I ____ my key. | had forgotten | have forgotten / had forgot to | Kalitimni unutib qoldirganim uchun kira olmadim. | Я не мог войти, потому что забыл ключ.
g By the time the police came, the thief ____. | had escaped | has escaped / was escape | Politsiya kelguncha o‘g‘ri qochib bo‘lgan edi. | К приезду полиции вор уже сбежал.
g She recognised him because she ____ his photo. | had seen | has seen / sees | U uni tanidi, chunki suratini ko‘rgan edi. | Она узнала его, потому что видела его фотографию.
g ____ you ever tried it before that day? | Had | Did / Were | O‘sha kungacha uni hech tatib ko‘rganmidingiz? | Вы пробовали это до того дня?
G We weren’t hungry because we ____ already eaten. | had | have / were | Och emasdik, chunki ovqatlanib bo‘lgan edik. | Мы не были голодны, потому что уже поели.
G He realized he ____ the wrong bus. | had taken | has taken / had took | U boshqa avtobusga chiqib qolganini angladi. | Он понял, что сел не на тот автобус.
o The rain had stopped before we left. | Biz ketishimizdan oldin yomg‘ir tingan edi. | Дождь закончился до того, как мы ушли.
o They had never seen snow before that winter. | O‘sha qishgacha ular qor ko‘rmagan edi. | До той зимы они никогда не видели снега.
story The tree in the yard
s When my father was a boy, he used to climb the old mulberry tree in the yard.
s He used to hide there when he had done something naughty.
s Nobody ever found him, or so he thought.
br
s Last autumn we visited the house where he had grown up.
s The tree was still there, but the yard seemed much smaller.
s “I used to feel so high up here,” my father said.
s Then my grandmother told us a secret.
s “I always knew where you were,” she laughed. “Who do you think had left the bread and apples on the branch?”
t His father used to hide in the tree. | 2
f The tree had disappeared. | 5
f The yard seemed bigger than before. | 5
c Who left food in the tree? | the grandmother | a neighbour / the father’s friend | 8
c When did they visit the house? | last autumn | last summer / in spring | 4
== treasure | Agar … bo‘lsa edi | Если бы … | What if …?
w Imkoniyatlar | Возможности | Chances
+ n | opportunity | возможность | imkoniyat | This is a great opportunity for you. | Это отличная возможность для тебя. | Bu sen uchun ajoyib imkoniyat. | port — bandargoh: shamol qulay esdi — kema portga kirdi. | port (порт): подул попутный ветер — вот и шанс войти в порт.
+ v | lend | давать взаймы | qarzga bermoq | Could you lend me ten dollars? | Не мог бы ты одолжить мне десять долларов? | Menga o‘n dollar qarz bera olasanmi? | lenD — Dam, berib turaman. borrOW — O‘zimga olaman. | lenD — Даю. BorroW — беРу. Последнее слово за буквой D: «дай».
+ v | win the lottery | выиграть в лотерею | lotereyada yutmoq | Few people win the lottery. | Мало кто выигрывает в лотерею. | Lotereyada kam odam yutadi. | win (yutmoq) + lottery: «lot» — ko‘p; ko‘p chipta, bitta g‘olib. | win (выиграть) + lottery: билетов a lot, победитель один.
+ a | wealthy | богатый, состоятельный | badavlat | He comes from a wealthy family. | Он из состоятельной семьи. | U badavlat oiladan. | health — sog‘liq, wealth — boylik: birinchi harfi boshqa, xolos. | health — здоровье, wealth — богатство: разница в одной букве.
+ v | donate | жертвовать | xayriya qilmoq | Many people donate old clothes. | Многие отдают старую одежду на благотворительность. | Ko‘pchilik eski kiyimlarini xayriya qiladi. | «Donor» — qon beradigan odam. Donate — tekinga berish. | «Донор» отдаёт кровь. Donate — отдавать безвозмездно.
w Qarorlar | Решения | Decisions
+ n | choice | выбор | tanlov | You have no choice. | У тебя нет выбора. | Senda tanlov yo‘q. | choose → choice: tanlash jarayoni — tanlov. «ch-ch» deb o‘ylanasan. | choose → choice: выбираю «чай» или «сок»? — «чойс».
+ v | regret | сожалеть | afsuslanmoq | You will never regret this trip. | Ты никогда не пожалеешь об этой поездке. | Bu safardan hech afsuslanmaysan. | re (orqaga) + gret (yig‘lash): orqaga qarab yig‘lash. | re (назад) + gret (плакать): оглядываться и плакать.
+ a | honest#an-honest-answer | честный | rostgo‘y, halol | Give me an honest answer. | Дай мне честный ответ. | Menga rostini ayt. | h o‘qilmaydi: «onist» — «or-nomus»li odam. | h не читается: «Онест» — «он есть» такой, какой есть.
+ v | deserve | заслуживать | loyiq bo‘lmoq | You deserve a holiday. | Ты заслуживаешь отпуск. | Sen ta’tilga loyiqsan. | serve — xizmat qilmoq: xizmat qilding — mukofotga loyiqsan. | serve — служить: послужил — заслужил.
+ n | courage | смелость | jasorat | It takes courage to say sorry. | Чтобы извиниться, нужна смелость. | Kechirim so‘rash uchun jasorat kerak. | cor — yurak: jasorat yurakda bo‘ladi. | cor — сердце: смелость живёт в сердце.
rule If, unless and when: a real chance
pic **Yo‘ldagi ikki eshik.** **if** — ochiq eshik: bo‘lishi mumkin. **unless** — qulf: «agar … **maydigan** bo‘lsa». Eshik ortida — **will, can, might**. | **Две двери.** **if** — открытая дверь: это возможно. **unless** — замок: «если **не**». За дверью — **will, can, might**. | **Two doors.** **if** is an open door: it can happen. **unless** is a lock: “if **not**”. Behind the door — **will, can, might**.
uz **if / unless / when / as soon as** dan keyin **hozirgi zamon**, **will** emas.
ru После **if / unless / when / as soon as** — **настоящее время**, без **will**.
en After **if / unless / when / as soon as** use **the present**, not **will**.
uz **unless = if … not**: **You’ll fail unless you study. = … if you don’t study.**
ru **unless = if … not**: **You’ll fail unless you study. = … if you don’t study.**
en **unless = if … not**: **You’ll fail unless you study. = … if you don’t study.**
uz **if** — balki; **when** — aniq bo‘ladi: **When I get home, I’ll call you.**
ru **if** — может быть; **when** — точно будет: **When I get home, I’ll call you.**
en **if** — maybe; **when** — for sure: **When I get home, I’ll call you.**
uz Natija tugmasi: **will** (aniq), **might** (balki), **can** (mumkin).
ru Кнопки результата: **will** (точно), **might** (может быть), **can** (можно).
en Buttons for the result: **will** (sure), **might** (perhaps), **can** (possible).
ex If you are honest, people will trust you. | Rostgo‘y bo‘lsang, odamlar senga ishonadi. | Если ты честен, люди будут тебе доверять.
ex We won’t go unless the weather improves. | Havo yaxshilanmasa, bormaymiz. | Мы не поедем, если погода не улучшится.
ex I’ll text you as soon as I land. | Qo‘nishim bilan senga yozaman. | Я напишу тебе, как только приземлюсь.
no I’ll call you when I will arrive. | I’ll call you when I arrive. | **when** dan keyin **will** yo‘q. | После **when** нет **will**. | No **will** after **when**.
no Unless you don’t hurry, we’ll be late. | Unless you hurry, we’ll be late. | **unless** ichida «not» bor. | В **unless** уже есть «not». | **unless** already has “not” in it.
g You won’t get the job ____ you apply. | unless | if / when | Ariza topshirmasang, ishni ololmaysan. | Ты не получишь работу, если не подашь заявку.
g As soon as she ____, we will start. | arrives | will arrive / arrived | U kelishi bilan boshlaymiz. | Как только она придёт, мы начнём.
g Take a coat. You ____ get cold if you don’t. | might | are / would to | Palto olib ol. Olmasang, sovqotishing mumkin. | Возьми пальто. А то можешь замёрзнуть.
g If I ____ time tomorrow, I’ll help you. | have | will have / had | Ertaga vaqtim bo‘lsa, senga yordam beraman. | Если завтра у меня будет время, я тебе помогу.
G I’ll lend you the money ____ you promise to pay it back. | if | unless / as soon | Qaytarishga va’da bersang, pul qarz beraman. | Я одолжу тебе деньги, если обещаешь вернуть.
G Don’t open the door ____ you know who it is. | unless | if / when | Kimligini bilmasang, eshikni ochma. | Не открывай дверь, если не знаешь, кто это.
o She will regret it unless you help. | Sen yordam bermasang, u afsuslanadi. | Она пожалеет, если ты не поможешь.
o When Ali grows up, he will understand. | Ali katta bo‘lganda tushunadi. | Когда Али вырастет, он поймёт.
rule If I were you: the dream world
pic **Tush bulutchasi.** Hozir unday emas, faqat tasavvur: **Agar qanotim bo‘lsa…** Tushga kirish uchun fe’l **bir qadam orqaga** — Past shakliga o‘tadi, natijada esa **would** turadi. | **Облачко мечты.** Сейчас это не так, мы лишь представляем: **если бы у меня были крылья…** Чтобы войти в мечту, глагол делает **шаг назад** — в форму прошедшего, а в результате стоит **would**. | **A dream bubble.** It is not true now, we only imagine it: **if I had wings…** To enter the dream, the verb takes **a step back** into the past form, and the result has **would**.
uz **If + Past Simple, … would + fe’l**: **If I had wings, I would fly.**
ru **If + Past Simple, … would + глагол**: **If I had wings, I would fly.**
en **If + Past Simple, … would + verb**: **If I had wings, I would fly.**
uz Shakl o‘tgan zamonda, ma’no esa **hozir** haqida.
ru Форма прошедшая, а смысл — **сейчас**.
en The form is past, but the meaning is **now**.
uz **be** hamma uchun **were**: **If I were rich … If he were here …**
ru **be** для всех **were**: **If I were rich … If he were here …**
en **be** is **were** for everyone: **If I were rich … If he were here …**
uz Maslahat: **If I were you, I would …**
ru Совет: **If I were you, I would …**
en Advice: **If I were you, I would …**
ex If I knew the answer, I would tell you. | Javobni bilganimda, senga aytardim. | Если бы я знал ответ, я бы тебе сказал.
ex What would you do if you lost your phone? | Telefoningni yo‘qotib qo‘ysang, nima qilarding? | Что бы ты сделал, если бы потерял телефон?
ex If I were you, I would apologise. | Sening o‘rningda men kechirim so‘rardim. | На твоём месте я бы извинился.
no If I would have a car, I would drive you. | If I had a car, I would drive you. | **if** yonida **would** bo‘lmaydi. | Рядом с **if** нет **would**. | No **would** next to **if**.
no If I was you, I will wait. | If I were you, I would wait. | Tushda **were** va **would**. | В мечте — **were** и **would**. | The dream has **were** and **would**.
group Rost bo‘lishi mumkin ; Возможно на деле ; It can really happen : If it rains tomorrow, If you hurry, If I see her tonight
group Faqat tasavvur ; Только мечта ; Only a dream : If I had wings, If dogs could talk, If I were a king
g If I ____ a million dollars, I would build a school. | had | have / would have | Million dollarim bo‘lganida, maktab qurardim. | Если бы у меня был миллион долларов, я бы построил школу.
g If she lived nearer, we ____ her more often. | would see | will see / saw | U yaqinroqda yashaganida, uni tez-tez ko‘rardik. | Если бы она жила ближе, мы бы виделись чаще.
g If I ____ you, I wouldn’t buy it. | were | am / would be | Sening o‘rningda men uni olmasdim. | На твоём месте я бы это не покупал.
g What would you do if you ____ a wallet in the street? | found | find / would find | Ko‘chadan hamyon topib olsang, nima qilarding? | Что бы ты сделал, если бы нашёл на улице кошелёк?
G If people ____ more honest, life would be easier. | were | are / would be | Odamlar rostgo‘yroq bo‘lganida, hayot osonroq bo‘lardi. | Если бы люди были честнее, жить было бы легче.
G I ____ you the money if I had it. | would lend | will lend / lent | Pulim bo‘lganida, senga qarz berardim. | Я бы одолжил тебе деньги, если бы они у меня были.
o If Dad had more courage, he would sing. | Dadamning jasorati ko‘proq bo‘lganida, qo‘shiq aytardi. | Будь у папы больше смелости, он бы спел.
o Would you be happy if we were wealthy? | Boy bo‘lganimizda, baxtli bo‘larmiding? | Ты был бы счастлив, если бы мы были богаты?
story The lottery ticket
s “If I won the lottery, I would buy a castle,” said Otabek.
s “If you won, I would ask you for a horse,” said his sister Nigora.
s They were sitting in their small kitchen with one lottery ticket.
br
s “And what would you do, Grandpa?” they asked.
s The old man thought for a while.
s “I would donate half of it to the hospital,” he said, “and with the rest I would invite all my friends to dinner.”
s “But, Grandpa, you invite your friends to dinner every Friday!”
s “Exactly,” he said. “So why would I need a ticket?”
t Otabek would like to have a castle. | 1
f They have already won the lottery. | 3
f Grandpa would keep all the money. | 6
c What would Nigora ask for? | a horse | a castle / a dinner | 2
c When does Grandpa invite his friends? | every Friday | once a year / on Sundays | 7
== factory | Qanday qilinadi? | Как это делают? | How is it made?
w Ishlab chiqarish | Производство | Making things
+ v | produce | производить | ishlab chiqarmoq | These farms produce a lot of cotton. | Эти фермы производят много хлопка. | Bu fermalar ko‘p paxta yetishtiradi. | «Produkt» — do‘kondagi mahsulot. Produce — uni yaratish. | «Продукт» — то, что производят. Produce — производить.
+ v | deliver | доставлять | yetkazib bermoq | We deliver pizza in thirty minutes. | Мы доставляем пиццу за тридцать минут. | Biz pitsani o‘ttiz daqiqada yetkazamiz. | «Delivery» — kuryer sumkasidagi yozuv: yetkazib berish. | «Деливери» написано на сумке курьера: доставка.
+ n | silk | шёлк | ipak | This dress is made of silk. | Это платье сшито из шёлка. | Bu ko‘ylak ipakdan tikilgan. | «Silk» — «silliq»: ipak doim silliq. Silk Road — Ipak yo‘li. | Silk Road — Шёлковый путь. «Силк» гладкий, как шёлк.
+ v | invent#invent-a-machine | изобретать | ixtiro qilmoq | Did he invent this machine? | Это он изобрёл эту машину? | Bu mashinani u ixtiro qilganmi? | in (ichiga) + vent (kelish): miyaga yangi fikr kirib keldi. | «Инвентор» — изобретатель; «инвентарь» — то, что придумали.
+ n | raw material | сырьё | xomashyo | Cotton is an important raw material. | Хлопок — важное сырьё. | Paxta — muhim xomashyo. | raw (xom) + material: hali ishlanmagan narsa. | raw (сырой) + material: сырой материал.
w Tarix | История | History
+ v | discover | открывать, обнаруживать | kashf etmoq | Scientists discover new stars every year. | Каждый год учёные открывают новые звёзды. | Olimlar har yili yangi yulduzlar kashf etadi. | dis + cover (qopqoq): qopqog‘ini ochib, ichidagini ko‘rish. | dis + cover (крышка): снял крышку — открыл новое.
+ v | destroy | разрушать | vayron qilmoq | Earthquakes can destroy whole cities. | Землетрясения могут разрушать целые города. | Zilzilalar butun shaharlarni vayron qilishi mumkin. | de (teskari) + stroy (rus. «стройка»): qurilishning teskarisi. | de + «строй»: стройка наоборот — разрушить.
+ a | ancient | древний | qadimiy | They found an ancient coin. | Они нашли древнюю монету. | Ular qadimiy tanga topdi. | «Eynshent» — «Eynshteyn» ham endi tarix: juda qadimgi. | «Эйншент» похоже на «Эйнштейн»: тоже уже история.
+ v | surround | окружать | o‘rab olmoq | High walls surround the city. | Город окружают высокие стены. | Shaharni baland devorlar o‘rab turadi. | round — aylana: atrofida aylana hosil qilish. | round — круг: встать кругом.
+ n | monument | памятник | yodgorlik | The monument stands in the square. | Памятник стоит на площади. | Yodgorlik maydonda turibdi. | «Monument» — bir xil so‘z: bir lahzani (moment) abadiy saqlaydi. | «Монумент»: хранит важный момент навсегда.
rule The passive now: tea is grown here
pic **Sahna chirog‘i.** Odatda chiroq ishni **qiladigan** odamga tushadi. Passivda chiroq **narsaga** buriladi: kim qilgani muhim emas — **Tea is grown here**. | **Прожектор на сцене.** Обычно он светит на того, **кто делает**. В пассиве он поворачивается на **вещь**: кто сделал — неважно. **Tea is grown here**. | **The spotlight.** Usually it shines on the person **who does it**. In the passive it turns to **the thing**: who did it does not matter. **Tea is grown here**.
uz **am / is / are + 3-shakl**: **It is made. They are made.**
ru **am / is / are + третья форма**: **It is made. They are made.**
en **am / is / are + third form**: **It is made. They are made.**
uz Aylantirish: to‘ldiruvchi oldinga chiqadi: **They speak English → English is spoken.**
ru Как перевернуть: дополнение выходит вперёд: **They speak English → English is spoken.**
en How to turn it: the object moves to the front: **They speak English → English is spoken.**
uz Kim qilganini aytish kerak bo‘lsa — **by**: **The bread is baked by my uncle.**
ru Если важно, кто, — **by**: **The bread is baked by my uncle.**
en If you need to say who — **by**: **The bread is baked by my uncle.**
uz Nimadan: **made of** silk; qayerda: **made in** Japan.
ru Из чего: **made of** silk; где: **made in** Japan.
en From what: **made of** silk; where: **made in** Japan.
ex These cars are produced in Asaka. | Bu mashinalar Asakada ishlab chiqariladi. | Эти машины производят в Асаке.
ex Breakfast is served until ten. | Nonushta soat o‘ngacha beriladi. | Завтрак подают до десяти.
ex Where is this cheese made? | Bu pishloq qayerda tayyorlanadi? | Где делают этот сыр?
no Paper is make from wood. | Paper is made from wood. | 3-shakl kerak: **made**. | Нужна третья форма: **made**. | You need the third form: **made**.
no These shoes made in Italy. | These shoes are made in Italy. | **are** tushib qolgan. | Пропало **are**. | **are** is missing.
g English ____ in many countries. | is spoken | speaks / is speaking | Ingliz tilida ko‘p mamlakatda gaplashiladi. | На английском говорят во многих странах.
g The rooms ____ every morning. | are cleaned | clean / are cleaning | Xonalar har kuni ertalab tozalanadi. | Комнаты убирают каждое утро.
g This carpet is made ____ wool. | of | by / in | Bu gilam jundan qilingan. | Этот ковёр сделан из шерсти.
g ____ these letters delivered by post? | Are | Do / Is | Bu xatlar pochta orqali yetkaziladimi? | Эти письма доставляют по почте?
G Rice ____ in hot, wet places. | is grown | grows up / is grow | Guruch issiq va nam joylarda yetishtiriladi. | Рис выращивают в жарких влажных местах.
G The best plov is cooked ____ my grandfather. | by | from / of | Eng zo‘r palovni bobom pishiradi. | Самый лучший плов готовит мой дедушка.
o Fresh bread is delivered every morning. | Yangi non har kuni ertalab yetkaziladi. | Свежий хлеб доставляют каждое утро.
o How is silk produced in your country? | Mamlakatingizda ipak qanday ishlab chiqariladi? | Как производят шёлк в вашей стране?
rule The passive then: it was built
pic Chiroq yana narsada, lekin endi **eski suratga** qaraymiz: **was / were + 3-shakl**. Yodgorlik oldidagi taxtacha hamma yerda shunday yozilgan: **It was built in 1420**. | Прожектор снова на вещи, но мы смотрим на **старое фото**: **was / were + третья форма**. Так написано на табличке у любого памятника: **It was built in 1420**. | The spotlight is on the thing again, but we look at **an old photo**: **was / were + third form**. Every sign by a monument says so: **It was built in 1420**.
uz **was / were + 3-shakl**: **The city was founded. The walls were destroyed.**
ru **was / were + третья форма**: **The city was founded. The walls were destroyed.**
en **was / were + third form**: **The city was founded. The walls were destroyed.**
uz Savol: **was / were** oldinga: **When was it built? Who was it built by?**
ru Вопрос: **was / were** вперёд: **When was it built? Who was it built by?**
en Question: **was / were** to the front: **When was it built? Who was it built by?**
uz Boshqa zamonlarda ham **be** o‘zgaradi, 3-shakl qoladi: **will be built, has been built**.
ru В других временах меняется **be**, а третья форма остаётся: **will be built, has been built**.
en In other tenses **be** changes and the third form stays: **will be built, has been built**.
uz Modal bilan: **can be seen, must be done**.
ru С модальным: **can be seen, must be done**.
en With a modal: **can be seen, must be done**.
ex The telephone was invented in the nineteenth century. | Telefon o‘n to‘qqizinchi asrda ixtiro qilingan. | Телефон изобрели в девятнадцатом веке.
ex Many houses were destroyed by the flood. | Ko‘p uylar suv toshqinidan vayron bo‘ldi. | Много домов было разрушено наводнением.
ex The stars can be seen better in the desert. | Yulduzlar cho‘lda yaxshiroq ko‘rinadi. | В пустыне звёзды видно лучше.
no The bridge was build in 1905. | The bridge was built in 1905. | 3-shakl: **built**. | Третья форма: **built**. | Third form: **built**.
no The robbery was happened at night. | The robbery happened at night. | **happen** passiv bo‘lmaydi. | **happen** не бывает в пассиве. | **happen** has no passive.
g This monument ____ in the fifteenth century. | was built | built / is building | Bu yodgorlik o‘n beshinchi asrda qurilgan. | Этот памятник построили в пятнадцатом веке.
g The letters ____ to the wrong address. | were sent | was sent / sent | Xatlar noto‘g‘ri manzilga jo‘natilgan. | Письма отправили не по тому адресу.
g When ____ America discovered? | was | did / were | Amerika qachon kashf etilgan? | Когда открыли Америку?
g The work must ____ before Friday. | be finished | finish / been finished | Ish jumagacha tugatilishi kerak. | Работа должна быть закончена до пятницы.
G The city was surrounded ____ a high wall. | by | from / of | Shahar baland devor bilan o‘ralgan edi. | Город был окружён высокой стеной.
G A new hospital ____ here next year. | will be built | will build / is built | Kelasi yil bu yerda yangi shifoxona quriladi. | В следующем году здесь построят новую больницу.
o The ancient coins were found by a farmer. | Qadimiy tangalarni bir dehqon topgan. | Древние монеты нашёл фермер.
o Who was this machine invented by? | Bu mashinani kim ixtiro qilgan? | Кем была изобретена эта машина?
story The secret of silk
s Silk is made by a small insect, the silkworm.
s For almost three thousand years the secret was kept in China.
s People who told it to foreigners were punished.
br
s Silk was carried across deserts and mountains, and the road was named after it.
s In those days it was sold for its weight in gold.
s There is a story that the first silkworms were taken out of China in a walking stick.
s Today silk is produced in many countries, and Uzbekistan is one of the biggest.
s In Margilan it is still woven by hand.
t The secret was kept for a very long time. | 2
f Silk used to be very cheap. | 5
f Silk is only made in China today. | 7
c What was the road named after? | silk | gold / a desert | 4
c How is silk woven in Margilan? | by hand | by robots / in the dark | 8
== detective | Kim, qaysi, qayerda | Кто, который, где | Who, which, where
w Jinoyat | Преступление | A crime
+ n | clue#a-small-clue | подсказка, улика | iz, dalil | The police found a small clue. | Полиция нашла маленькую улику. | Politsiya kichik bir iz topdi. | «Klyu» — «kalit» (ruscha «ключ»): jumboqni ochadigan kalit. | «Клю» — почти «ключ»: ключ к разгадке.
+ n | victim | жертва | jabrlanuvchi | The victim called the police. | Жертва вызвала полицию. | Jabrlanuvchi politsiya chaqirdi. | victory — g‘alaba, victim — g‘olib emas, aksincha, zarar ko‘rgan. | victory — победа, а victim — тот, кого «победили».
+ v | suspect | подозревать | gumon qilmoq | The police suspect the gardener. | Полиция подозревает садовника. | Politsiya bog‘bondan gumon qilyapti. | su(b) + spect (qaramoq): pastdan, qiyo qarash. | spect — смотреть (спектакль): смотреть исподлобья.
+ n | evidence | доказательства | dalil | There is no evidence against him. | Против него нет доказательств. | Unga qarshi dalil yo‘q. | video ichida: evidence — ko‘rinib turgan narsa, videodagidek. | В слове почти video: доказательство — то, что видно.
+ v | arrest | арестовывать | hibsga olmoq | They had to arrest two men. | Им пришлось арестовать двух мужчин. | Ular ikki kishini hibsga olishga majbur bo‘ldi. | rest — dam: «endi qamoqda dam olasan». | rest — отдых: «отдохнёшь» в камере.
w Tasvirlash | Описание | Describing
+ a | suitable | подходящий | mos | This film is suitable for children. | Этот фильм подходит детям. | Bu film bolalarga mos. | suit (kostyum) + able: kostyum o‘lchamingga mos keldi. | suit (костюм) + able: костюм сел как влитой — подходит.
+ a | spare | запасной | ehtiyot, zaxira | Do you have a spare key? | У вас есть запасной ключ? | Ehtiyot kalitingiz bormi? | «Spare» — bouling: ikkinchi imkoniyat. Zaxira ham shu. | В боулинге spare — сбил со второго, запасного броска.
+ a | narrow | узкий | tor | The street is too narrow for cars. | Улица слишком узкая для машин. | Ko‘cha mashinalar uchun juda tor. | arrow (o‘q) ichida: faqat o‘q sig‘adigan tor yo‘l. | Внутри arrow (стрела): так узко, что пролетит лишь стрела.
+ n | device | устройство | qurilma | This device measures the temperature. | Это устройство измеряет температуру. | Bu qurilma haroratni o‘lchaydi. | «Devays» — do‘kondagi «gadjet va devayslar». | «Девайс» — слово, которое уже знают все любители гаджетов.
+ v | recognize | узнавать | tanimoq | I didn’t recognize you with a beard. | Я не узнал тебя с бородой. | Seni soqol bilan tanimabman. | re (qayta) + cogn (bilish): ikkinchi marta bilib olish. | re (снова) + cogn (знать): узнать снова.
rule Who, which, that, where
pic **Ilgak.** Ikki gapni bitta ilgak ulaydi: odamga — **who**, narsaga — **which**, joyga — **where**, egasiga — **whose**. **that** — universal ilgak (odam ham, narsa ham). | **Крючок** соединяет два предложения: для человека — **who**, для вещи — **which**, для места — **where**, для хозяина — **whose**. **that** — крючок на все случаи (люди и вещи). | **A hook** joins two sentences: for a person — **who**, a thing — **which**, a place — **where**, an owner — **whose**. **that** is an all-purpose hook (people and things).
uz Odam: **the man who lives next door**. Narsa: **the key which opens the door**.
ru Человек: **the man who lives next door**. Вещь: **the key which opens the door**.
en A person: **the man who lives next door**. A thing: **the key which opens the door**.
uz Joy: **the café where we met**. Egasi: **the girl whose bag was stolen**.
ru Место: **the café where we met**. Хозяин: **the girl whose bag was stolen**.
en A place: **the café where we met**. An owner: **the girl whose bag was stolen**.
uz Ilgak turgan joyda **he / she / it** ortiqcha: **the man who called**, «who he called» emas.
ru Там, где стоит крючок, **he / she / it** лишнее: **the man who called**, не «who he called».
en Where the hook is, **he / she / it** is not needed: **the man who called**, not “who he called”.
uz Ilgakdan keyin yangi ega kelsa, **who / which / that** ni tashlab ketish mumkin: **the film (that) I saw**.
ru Если после крючка новый деятель, **who / which / that** можно опустить: **the film (that) I saw**.
en If a new subject follows the hook, you can drop **who / which / that**: **the film (that) I saw**.
ex The woman who found the clue is a detective. | Izni topgan ayol — izquvar. | Женщина, которая нашла улику, — детектив.
ex This is the street where I grew up. | Bu men ulg‘aygan ko‘cha. | Это улица, где я вырос.
ex The phone I bought is broken. | Men olgan telefon buzuq. | Телефон, который я купил, сломан.
no The man which called was angry. | The man who called was angry. | Odam uchun — **who**. | Для человека — **who**. | For a person use **who**.
no The book that I read it was great. | The book that I read was great. | **it** ortiqcha. | **it** лишнее. | **it** is not needed.
g The boy ____ broke the window ran away. | who | which / where | Oynani sindirgan bola qochib ketdi. | Мальчик, который разбил окно, убежал.
g That’s the hotel ____ we stayed last summer. | where | which / who | Bu o‘tgan yoz biz turgan mehmonxona. | Это гостиница, где мы жили прошлым летом.
g I know a girl ____ father is a pilot. | whose | who / which | Men otasi uchuvchi bo‘lgan qizni taniyman. | Я знаю девочку, отец которой — пилот.
g Have you got a device ____ opens bottles? | that | who / where | Butilka ochadigan moslamangiz bormi? | У вас есть приспособление, которым открывают бутылки?
G The people ____ live upstairs are noisy. | who | which / whose | Yuqorida yashaydigan odamlar shovqin qiladi. | Люди, которые живут наверху, шумят.
G The village ____ she was born is very small. | where | that / which | U tug‘ilgan qishloq juda kichik. | Деревня, где она родилась, очень маленькая.
o The man they arrested was not guilty. | Ular hibsga olgan odam aybdor emas edi. | Человек, которого они арестовали, был невиновен.
o I need a bag which suits long journeys. | Menga uzoq safarga mos sumka kerak. | Мне нужна сумка, которая подходит для долгих поездок.
rule Too, enough, so and such
pic **Bir juft poyabzal.** **too** — oyoqni siqadi: haddan ortiq, yomon. **enough** — xuddi loyiq: yetarli. **so / such** — «voy, qanday chiroyli!»: hayrat. | **Пара туфель.** **too** — жмут: слишком, это плохо. **enough** — как раз: достаточно. **so / such** — «ой, какие красивые!»: восторг. | **A pair of shoes.** **too** — they hurt: more than you need, bad. **enough** — they fit: the right amount. **so / such** — “wow, how beautiful!”
uz **too + sifat** (oldida): **too small**. **sifat + enough** (keyin): **big enough**.
ru **too + прилагательное** (перед): **too small**. **прилагательное + enough** (после): **big enough**.
en **too + adjective** (before): **too small**. **adjective + enough** (after): **big enough**.
uz Otdan oldin: **enough money, too much noise, too many people**.
ru Перед существительным: **enough money, too much noise, too many people**.
en Before a noun: **enough money, too much noise, too many people**.
uz **so + sifat**: **so cold**. **such + (a) sifat + ot**: **such a cold day**.
ru **so + прилагательное**: **so cold**. **such + (a) прилагательное + существительное**: **such a cold day**.
en **so + adjective**: **so cold**. **such + (a) adjective + noun**: **such a cold day**.
uz Natija: **so … that …**: **It was so dark that I couldn’t see.**
ru Результат: **so … that …**: **It was so dark that I couldn’t see.**
en The result: **so … that …**: **It was so dark that I couldn’t see.**
ex This box is too heavy to carry. | Bu quti ko‘tarish uchun juda og‘ir. | Эта коробка слишком тяжёлая, чтобы нести.
ex You are old enough to decide. | Qaror qilish uchun yoshing yetarli. | Ты достаточно взрослый, чтобы решать.
ex It was such a boring film that I fell asleep. | Film shunchalik zerikarli ediki, uxlab qoldim. | Фильм был такой скучный, что я уснул.
no She isn’t enough tall. | She isn’t tall enough. | **enough** sifatdan keyin turadi. | **enough** стоит после прилагательного. | **enough** goes after the adjective.
no It was so beautiful day. | It was such a beautiful day. | Ot bor joyda — **such a**. | Где есть существительное — **such a**. | With a noun use **such a**.
g The soup is ____ hot to eat. | too | enough / such | Sho‘rva ichish uchun juda issiq. | Суп слишком горячий, чтобы его есть.
g He isn’t strong ____ to lift it. | enough | too / so | U buni ko‘tarishga yetarlicha kuchli emas. | Он недостаточно силён, чтобы это поднять.
g They are ____ nice people! | such | so / too | Ular shunday yaxshi odamlar! | Они такие приятные люди!
g The street was ____ narrow that the bus couldn’t turn. | so | such / too | Ko‘cha shunchalik tor ediki, avtobus burila olmadi. | Улица была такой узкой, что автобус не смог повернуть.
G There are too ____ cars in this city. | many | much / enough | Bu shaharda mashinalar haddan ortiq ko‘p. | В этом городе слишком много машин.
G It was ____ good idea that everyone agreed. | such a | so a / so | Bu shunday yaxshi fikr ediki, hamma rozi bo‘ldi. | Идея была такой хорошей, что все согласились.
o We do not have enough evidence yet. | Bizda hali yetarli dalil yo‘q. | У нас пока недостаточно доказательств.
o He was too tired to answer the phone. | U telefonga javob berishga ham juda charchagan edi. | Он слишком устал, чтобы ответить на звонок.
story The thief who left a clue
s Detective Salimova is a woman who notices everything.
s Last month a gold ring was stolen from a shop near her office.
s The owner, whose hands were shaking, showed her the window.
s It was so small that no adult could climb through it.
br
s “There isn’t enough evidence,” said the policeman who was with her.
s But the detective had seen a black feather on the floor.
s She went to the roof, where she found an old nest.
s It was such a clever thief that even the detective had to smile: the ring was there, next to three spoons that belonged to the café.
t The window was too small for an adult. | 4
f The ring was stolen from a bank. | 2
f The policeman found the feather. | 6
c Who was the thief? | a bird | the owner / a policeman | 8
c Where was the nest? | on the roof | in a tree / in the café | 7
`)
