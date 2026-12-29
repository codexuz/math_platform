/** English A2, units 1–5: now and always, how many, the past, comparing, plans. */
import { units } from './plan'

export const A2_1 = units(`
== clock | Har kuni va hozir | Каждый день и сейчас | Every day and now
w Kunlik ishlar | Повседневные дела | Daily life
+ n | habit | привычка | odat | Reading before bed is a good habit. | Чтение перед сном — хорошая привычка. | Uxlashdan oldin o‘qish yaxshi odat. | «Habit» — «hali bitmagan ish»: odat har kuni qaytadan boshlanadi. | Слышится «хобби»: привычка — это хобби, которое повторяется каждый день.
+ n | neighbourhood | район, округа | mahalla | Our neighbourhood is quiet. | Наш район тихий. | Mahallamiz tinch. | neighbour (qo‘shni) + hood: qo‘shnilar yashaydigan joy — mahalla. | neighbour (сосед) + hood: место, где живут соседи, — район.
+ v | arrive | прибывать, приезжать | yetib kelmoq | We arrive at school at eight. | Мы приезжаем в школу в восемь. | Biz maktabga sakkizda yetib kelamiz. | Ichida «drive»ga o‘xshash «rive» bor: haydab-haydab, yetib keldim. | Похоже на drive (вести машину): ехал, ехал и приехал — arrive.
+ v | borrow | брать взаймы | qarzga olmoq | Can I borrow your pen? | Можно взять у тебя ручку? | Ruchkangni olib tursam maylimi? | «Borrow» — «bor, ol»: borib, vaqtincha olasan. | borrow — «беру»: оба слова на «б». Беру на время.
+ a | busy | занятой | band | Mum is busy on Mondays. | По понедельникам мама занята. | Onam dushanba kunlari band. | «Busy» — «bizi»: bizning vaqtimiz yo‘q, biz bandmiz. | Слышится «бизи»: у человека бизнес — он всегда занят.
w Uy va ish | Дом и работа | Home and work
+ n | flatmate | сосед по квартире | kvartiradosh | My flatmate cooks well. | Мой сосед по квартире хорошо готовит. | Kvartiradoshim yaxshi ovqat pishiradi. | flat (kvartira) + mate (do‘st): kvartirani bo‘lishgan do‘st. | flat (квартира) + mate (приятель): приятель по квартире.
+ n | colleague | коллега | hamkasb | My colleague works at the next desk. | Мой коллега работает за соседним столом. | Hamkasbim qo‘shni stolda ishlaydi. | Ruscha «коллега» bilan bir so‘z, faqat oxiri eshitilmaydi: «kolig». | То же слово, что «коллега», только конец не читается: «колиг».
+ v | complain | жаловаться | shikoyat qilmoq | The neighbours often complain about the noise. | Соседи часто жалуются на шум. | Qo‘shnilar ko‘pincha shovqindan shikoyat qiladi. | Ichida «pain» (og‘riq)ga o‘xshash «plain» bor: og‘risa, shikoyat qilasan. | Внутри слышится pain (боль): болит — вот и жалуется.
+ a | noisy | шумный | shovqinli | The street is noisy today. | Сегодня на улице шумно. | Bugun ko‘cha shovqinli. | noise (shovqin) + y: «noizi» — qo‘ng‘iz g‘o‘ng‘illayotgandek «z-z-z». | noise (шум) + y: в слове слышно «з-з-з», как жужжание.
+ adv | hardly ever | почти никогда | deyarli hech qachon | We hardly ever eat out. | Мы почти никогда не едим вне дома. | Biz deyarli hech qachon tashqarida ovqatlanmaymiz. | hard (qiyin) + ever: shunday qiyinki, deyarli hech qachon bo‘lmaydi. | hard (трудно) + ever: так трудно, что почти никогда не бывает.
rule Present Simple or Present Continuous?
pic Ikki rasmni tasavvur qiling. **Taqvim**: ish har kuni qaytadi — Present Simple. **Kamera «jonli efir»da**: ish hozir ketyapti — am / is / are + -ing. | Представьте две картинки. **Календарь**: дело повторяется — Present Simple. **Камера в прямом эфире**: дело идёт сейчас — am / is / are + -ing. | Picture two things. **A calendar**: it happens again and again — Present Simple. **A live camera**: it is happening now — am / is / are + -ing.
uz Qaytariladigan ish yoki odat: fe’lning o‘zi. **he / she / it** bo‘lsa, oxiriga **-s**: **She works.**
ru Привычка или повтор: глагол как есть. С **he / she / it** добавьте **-s**: **She works.**
en A habit: the verb as it is. With **he / she / it** add **-s**: **She works.**
uz Hozir bo‘layotgan ish: **am / is / are + fe’l + -ing**: **She is working.**
ru Дело идёт сейчас: **am / is / are + глагол + -ing**: **She is working.**
en Happening now: **am / is / are + verb + -ing**: **She is working.**
uz Yordamchi so‘zlarni qidiring: **every day, usually, often** — taqvim; **now, at the moment, Look!** — kamera.
ru Ищите слова-подсказки: **every day, usually, often** — календарь; **now, at the moment, Look!** — камера.
en Look for signal words: **every day, usually, often** — calendar; **now, at the moment, Look!** — camera.
uz **know, like, want, need** kabi fe’llar «kamera»ga chiqmaydi: **I know**, «I am knowing» emas.
ru Глаголы **know, like, want, need** «в камеру» не попадают: **I know**, а не «I am knowing».
en **know, like, want, need** never go on camera: **I know**, not “I am knowing”.
ex He drinks tea every morning. | U har kuni ertalab choy ichadi. | Он пьёт чай каждое утро.
ex He is drinking tea now. | U hozir choy ichyapti. | Он сейчас пьёт чай.
ex Do you work on Saturdays? | Siz shanba kunlari ishlaysizmi? | Вы работаете по субботам?
no She work in a bank. | She works in a bank. | **She** bilan **-s** kerak. | С **she** нужно **-s**. | **She** needs **-s**.
no I am needing a new phone. | I need a new phone. | **need** -ing olmaydi. | **need** не употребляется с -ing. | **need** does not take -ing.
group Taqvim (odat) ; Календарь (привычка) ; Calendar (habit) : every day, usually, on Mondays, twice a week
group Kamera (hozir) ; Камера (сейчас) ; Camera (now) : now, at the moment, Look!, right now
g Look! The bus ____. | is coming | comes / come | Qarang! Avtobus kelyapti. | Смотрите! Автобус едет.
g My brother ____ football twice a week. | plays | is playing / play | Akam haftada ikki marta futbol o‘ynaydi. | Мой брат играет в футбол два раза в неделю.
g Be quiet, please. The baby ____. | is sleeping | sleeps / sleep | Iltimos, jim bo‘ling. Chaqaloq uxlayapti. | Тише, пожалуйста. Малыш спит.
g I ____ the answer now. | know | am knowing / knows | Men endi javobni bilaman. | Теперь я знаю ответ.
G Water ____ at 100 degrees. | boils | is boiling / boil | Suv 100 darajada qaynaydi. | Вода кипит при 100 градусах.
G What ____ at the moment? | are you doing | do you do / you do | Hozir nima qilyapsiz? | Что вы сейчас делаете?
o She is talking to her colleague now. | U hozir hamkasbi bilan gaplashyapti. | Она сейчас разговаривает с коллегой.
o He does not work on Fridays. | U juma kunlari ishlamaydi. | Он не работает по пятницам.
rule How often? The place of always and never
pic **Usually, always, never** — uyatchan so‘zlar: ular fe’lning **orqasiga emas, oldiga** yashirinadi. Faqat **am / is / are** kuchli: undan keyin turadi. | **Usually, always, never** — робкие слова: они прячутся **перед** глаголом. И только **am / is / are** сильнее: они встают после него. | **Usually, always, never** are shy words: they hide **before** the verb. Only **am / is / are** is stronger: they stand after it.
uz Oddiy fe’l bo‘lsa — oldida: **I always walk.**
ru Обычный глагол — перед ним: **I always walk.**
en An ordinary verb — before it: **I always walk.**
uz **am / is / are** bo‘lsa — keyin: **I am always tired.**
ru С **am / is / are** — после: **I am always tired.**
en With **am / is / are** — after it: **I am always tired.**
uz **every day, twice a week** — gapning oxirida: **I run twice a week.**
ru **every day, twice a week** — в конце: **I run twice a week.**
en **every day, twice a week** — at the end: **I run twice a week.**
uz **never** va **hardly ever** o‘zi «yo‘q» deydi. Yana **not** qo‘shilmaydi.
ru **never** и **hardly ever** уже значат «нет». Второе **not** не нужно.
en **never** and **hardly ever** already say “no”. Do not add **not**.
ex We usually have lunch at one. | Biz odatda soat birda tushlik qilamiz. | Обычно мы обедаем в час.
ex She is never late. | U hech qachon kechikmaydi. | Она никогда не опаздывает.
ex I call my parents every evening. | Men har kuni kechqurun ota-onamga qo‘ng‘iroq qilaman. | Я звоню родителям каждый вечер.
no I go always by bus. | I always go by bus. | **always** fe’ldan oldin turadi. | **always** стоит перед глаголом. | **always** goes before the verb.
no He doesn’t never eat fish. | He never eats fish. | Bitta «yo‘q» yetarli. | Достаточно одного «нет». | One “no” is enough.
g They ____ at home on Sundays. | are usually | usually are being / usually is | Ular yakshanba kunlari odatda uyda bo‘ladi. | По воскресеньям они обычно дома.
g He ____ his homework in the morning. | never does | does never / never doesn’t | U uy vazifasini hech qachon ertalab qilmaydi. | Он никогда не делает домашнее задание утром.
g I drink coffee ____. | twice a day | two a day / always | Men kuniga ikki marta kofe ichaman. | Я пью кофе два раза в день.
g We ____ go to the theatre. It is too far. | hardly ever | always / every day | Biz teatrga deyarli hech qachon bormaymiz. U juda uzoq. | Мы почти никогда не ходим в театр. Он слишком далеко.
G My teacher ____ kind. | is always | always is being / always | O‘qituvchim doim mehribon. | Мой учитель всегда добр.
G ____ do you see your cousins? | How often | How many / How long | Amakivachchalaringizni qanchalik tez-tez ko‘rasiz? | Как часто вы видите двоюродных братьев?
o She often borrows books from me. | U mendan ko‘pincha kitob olib turadi. | Она часто берёт у меня книги.
o The office is usually noisy in the morning. | Idora ertalab odatda shovqinli bo‘ladi. | По утрам в офисе обычно шумно.
story The quiet flatmate
s Tom shares a flat with Ali.
s Ali works at night, so he usually sleeps in the morning.
s Tom hardly ever sees him.
s They write notes and leave them on the fridge.
br
s Today is Saturday, and something is different.
s Ali is standing in the kitchen and he is cooking soup.
s “You never cook!” says Tom.
s “I am not cooking for me,” says Ali. “Our neighbour is ill, and she is always kind to us.”
t Ali usually sleeps in the morning. | 2
f Tom and Ali talk every day. | 3
f Ali is cooking soup for himself. | 8
c Where do they leave notes? | on the fridge | on the door / on the table | 4
c Who is ill? | the neighbour | Tom / Ali’s mother | 8
== market | Nechta va qancha | Сколько | How many, how much
w Do‘konda | В магазине | Shopping
+ n | receipt | чек | chek | Keep the receipt, please. | Сохраните чек, пожалуйста. | Iltimos, chekni saqlab qo‘ying. | «Receive» (olmoq) bilan qarindosh: pul berding — qog‘oz olding. «p» o‘qilmaydi. | Родня receive (получать): заплатил и получил бумажку. Буква p не читается.
+ n | discount | скидка | chegirma | Students get a discount here. | Студенты получают здесь скидку. | Bu yerda talabalarga chegirma bor. | dis (kamaytirish) + count (sanash): kamroq sanaymiz — chegirma. | dis (минус) + count (считать): считают меньше — скидка. Вспомните «дисконт».
+ n | queue | очередь | navbat | There was a long queue in the shop. | В магазине была длинная очередь. | Do‘konda uzun navbat bor edi. | Q harfi birinchi, orqasida u-e-u-e jim navbatda turibdi. O‘qilishi: «kyu». | Q стоит первой, а за ней молча стоят u-e-u-e — очередь. Читается «кью».
+ v | afford | позволить себе | qurbi yetmoq | I can’t afford this coat. | Я не могу позволить себе это пальто. | Bu paltoga qurbim yetmaydi. | «Afford» ichida «Ford» bor: Ford mashinasiga qurbing yetadimi? | Внутри спрятан Ford: можешь ли ты позволить себе «Форд»?
+ n | cash | наличные | naqd pul | Can I pay in cash? | Можно заплатить наличными? | Naqd pul bilan to‘lasam bo‘ladimi? | «Kesh» — kassada «kash-kash» sanalayotgan qog‘oz pul. | «Кэш» уже есть в русском: деньги, которые шуршат в кармане.
w Oshxonada | На кухне | In the kitchen
+ n | ingredient | ингредиент | masalliq | The main ingredient is flour. | Главный ингредиент — мука. | Asosiy masalliq — un. | Ruscha «ингредиент» bilan bir so‘z: ovqat ichiga kiradigan narsa (in-). | То же слово, что «ингредиент»: то, что входит внутрь (in-) блюда.
+ n | slice | ломтик | tilim | Would you like a slice of cake? | Хочешь ломтик торта? | Bir tilim tort yeysanmi? | «Slays» — pichoqning non ustida sirpanish tovushi. | «Слайс»: слышно, как нож скользит — с-с-с-лайс.
+ n | jar | банка | shisha banka | There is a jar of honey on the shelf. | На полке стоит банка мёда. | Tokchada bir banka asal bor. | «Jar» — «jar»: jarga tushib ketgan asal shisha bankada qoldi. | «Джар» похоже на «жар»: в банку льют горячее варенье.
+ v | waste | тратить зря | isrof qilmoq | Don’t waste water. | Не трать воду зря. | Suvni isrof qilma. | «Weyst» — «ey, sst!»: jo‘mrakni yop, isrof qilma! | waste похоже на west: солнце ушло на запад — день потрачен зря.
+ a | fresh | свежий | yangi, toza | This bread is fresh. | Этот хлеб свежий. | Bu non yangi. | «Fresh» — yangi siqilgan sharbat: fresh! | «Фреш» — свежевыжатый сок. Всё свежее — fresh.
rule Some, any and the things we count
pic Narsalarni ikki savatga soling. **Birinchisi — donalab** (olma, tuxum): bitta, ikkita. **Ikkinchisi — to‘kib** (suv, guruch, pul): donalab sanalmaydi. Avval savatni toping, keyin so‘zni tanlang. | Разложите вещи по двум корзинам. **Первая — поштучно** (яблоки, яйца). **Вторая — насыпью или наливом** (вода, рис, деньги): штуками не считают. Сначала найдите корзину, потом выбирайте слово. | Put things into two baskets. **One by one** (apples, eggs). **Poured** (water, rice, money): you cannot count pieces. Find the basket first, then choose the word.
uz Donalab: **an apple — two apples**. To‘kib: faqat birlikda: **water, bread, money**.
ru Поштучно: **an apple — two apples**. Насыпью: только единственное число: **water, bread, money**.
en One by one: **an apple — two apples**. Poured: only one form: **water, bread, money**.
uz «Bor» deyilsa — **some**: **There is some milk.**
ru «Есть» — **some**: **There is some milk.**
en “There is” — **some**: **There is some milk.**
uz «Yo‘q» yoki «bormi?» deyilsa — **any**: **There isn’t any milk. Is there any milk?**
ru «Нет» или «есть ли?» — **any**: **There isn’t any milk. Is there any milk?**
en “No” or “is there?” — **any**: **There isn’t any milk. Is there any milk?**
uz Taklif yoki iltimos bo‘lsa, savolda ham **some**: **Would you like some tea?**
ru Предложение или просьба — **some** даже в вопросе: **Would you like some tea?**
en An offer or a request keeps **some**: **Would you like some tea?**
ex We need some eggs. | Bizga bir nechta tuxum kerak. | Нам нужны яйца.
ex There isn’t any sugar in my coffee. | Kofemda shakar yo‘q. | В моём кофе нет сахара.
ex Can I have some water, please? | Iltimos, suv bera olasizmi? | Можно мне воды, пожалуйста?
no I need a bread. | I need some bread. | **bread** donalab sanalmaydi. | **bread** не считается поштучно. | You cannot count **bread**.
no There aren’t some apples. | There aren’t any apples. | «Yo‘q» bilan — **any**. | С «нет» — **any**. | With “no” use **any**.
group Donalab ; Поштучно ; One by one : egg, slice, jar, coin
group To‘kib ; Насыпью ; Poured : rice, money, water, bread
g There isn’t ____ cheese in the fridge. | any | some / a | Sovutgichda pishloq yo‘q. | В холодильнике нет сыра.
g Would you like ____ cake? | some | any / a few | Tort yeysizmi? | Хотите торта?
g I have got ____ cash in my bag. | some | any / a | Sumkamda naqd pul bor. | У меня в сумке есть наличные.
g We haven’t got ____ potatoes. | any | some / a | Bizda kartoshka yo‘q. | У нас нет картошки.
G Are there ____ shops near here? | any | some of / a | Bu yaqinda do‘konlar bormi? | Здесь поблизости есть магазины?
G She bought ____ rice and a jar of jam. | some | any / a | U guruch va bir banka murabbo sotib oldi. | Она купила рис и банку варенья.
o There are some fresh vegetables in the bag. | Sumkada yangi sabzavotlar bor. | В сумке есть свежие овощи.
o Have you got any cash with you? | Yoningizda naqd pul bormi? | У вас есть с собой наличные?
rule Much, many, a few, a little
pic **many** va **a few** — barmoqlar: sanaymiz (many friends). **much** va **a little** — stakan: quyamiz (much water). **a lot of** — katta qop: hammasi sig‘adi. | **many** и **a few** — пальцы: считаем (many friends). **much** и **a little** — стакан: наливаем (much water). **a lot of** — большой мешок: влезает всё. | **many** and **a few** are fingers: we count (many friends). **much** and **a little** are a glass: we pour (much water). **a lot of** is a big sack: everything fits.
uz Donalab ko‘p: **many**; donalab oz: **a few**: **many eggs, a few eggs**.
ru Поштучно много: **many**; немного: **a few**: **many eggs, a few eggs**.
en Counted, a big number: **many**; a small one: **a few**: **many eggs, a few eggs**.
uz To‘kib ko‘p: **much**; to‘kib oz: **a little**: **much time, a little time**.
ru Насыпью много: **much**; немного: **a little**: **much time, a little time**.
en Poured, a big amount: **much**; a small one: **a little**: **much time, a little time**.
uz «Bor» gaplarida ko‘pincha **a lot of**; **much** esa savol va inkorda: **I haven’t got much time.**
ru В утверждении чаще **a lot of**, а **much** — в вопросах и отрицаниях: **I haven’t got much time.**
en In “yes” sentences we mostly say **a lot of**; **much** lives in questions and “no”: **I haven’t got much time.**
uz Savol: **How many eggs? How much money?**
ru Вопрос: **How many eggs? How much money?**
en Question: **How many eggs? How much money?**
ex How many people are in the queue? | Navbatda necha kishi bor? | Сколько людей в очереди?
ex I only have a little money. | Menda ozgina pul bor, xolos. | У меня совсем немного денег.
ex She has a lot of books. | Uning kitoblari ko‘p. | У неё много книг.
no How much sisters have you got? | How many sisters have you got? | Opalar sanaladi: **many**. | Сестёр считают: **many**. | We count sisters: **many**.
no Add a few salt. | Add a little salt. | Tuz to‘kiladi: **a little**. | Соль сыплют: **a little**. | We pour salt: **a little**.
g How ____ does this jacket cost? | much | many / a lot | Bu kurtka qancha turadi? | Сколько стоит эта куртка?
g There are only ____ tickets left. | a few | a little / much | Atigi bir nechta chipta qoldi. | Осталось всего несколько билетов.
g We don’t have ____ time. Hurry up! | much | many / a few | Vaqtimiz ko‘p emas. Tezroq! | У нас мало времени. Скорее!
g Put ____ milk in the cup. | a little | a few / many | Piyolaga ozgina sut quying. | Налейте в чашку немного молока.
G How ____ slices of bread do you want? | many | much / a lot | Necha tilim non xohlaysiz? | Сколько ломтиков хлеба вы хотите?
G There was ____ noise in the street. | a lot of | many / a few | Ko‘chada shovqin ko‘p edi. | На улице было много шума.
o How much money do we need? | Bizga qancha pul kerak? | Сколько денег нам нужно?
o There are not many ingredients in this soup. | Bu sho‘rvada masalliqlar ko‘p emas. | В этом супе немного ингредиентов.
story Soup without potatoes
s Dina wanted to make her grandmother’s soup.
s She had some carrots, a few onions and a little oil.
s But there weren’t any potatoes.
s She ran to the shop, but there was a long queue.
s “How much time do I have?” she thought. “Only twenty minutes!”
br
s Then she saw a jar of beans on her shelf.
s She put the beans in the soup and added a little salt.
s Her family ate every spoon, and her grandmother asked, “Can I have the recipe?”
t Dina had some carrots. | 2
f There were a lot of potatoes at home. | 3
f The shop was empty. | 4
c What did she put in the soup? | beans | potatoes / rice | 7
c What did her grandmother want? | the recipe | some salt / more time | 8
== old | O‘tgan ish | Что было раньше | What happened
w Sarguzasht | Приключение | An adventure
+ n | journey | поездка, путешествие | safar | The journey took six hours. | Поездка заняла шесть часов. | Safar olti soat davom etdi. | «Journey» — «jo‘nadi»: jo‘nadi va safar boshlandi. | В journey слышно «джорни»: Джорджу пора в дорогу — поездка началась.
+ n | luggage | багаж | yuk | Our luggage was very heavy. | Наш багаж был очень тяжёлым. | Yukimiz juda og‘ir edi. | «Lug» — og‘ir narsani sudramoq. Sudrab yurgan yuking — luggage. | lug значит «тащить». То, что тащишь, — luggage.
+ v | forget | забывать | unutmoq | Don’t forget your keys. | Не забудь ключи. | Kalitlaringni unutma. | for + get: olish (get) kerak edi-yu, yodimdan chiqdi. | for + get: нужно было взять (get), а из головы вылетело.
+ v | miss | опоздать на; скучать по | kech qolmoq; sog‘inmoq | We ran, but we didn’t miss the train. | Мы бежали и не опоздали на поезд. | Biz yugurdik va poyezdga kech qolmadik. | «Miss» — o‘q nishondan «mis-s» deb o‘tib ketdi: ulgurmadim. | Промах в игре — «мисс»: мимо цели, мимо поезда.
+ a | foreign | иностранный | xorijiy | She can speak two foreign languages. | Она говорит на двух иностранных языках. | U ikkita xorijiy tilda gaplasha oladi. | «Forin» — «far in» (uzoq ichkarida): uzoq yurtdan kelgan. | «Форин» — far (далеко): то, что приехало издалека.
w Voqea | Событие | An event
+ v | happen | случаться | sodir bo‘lmoq | Accidents often happen here. | Здесь часто случаются аварии. | Bu yerda hodisalar tez-tez sodir bo‘ladi. | happy bilan boshlanishi bir: kutilmaganda baxt ham, voqea ham sodir bo‘ladi. | Начало как в happy: счастье, как и всё остальное, случается.
+ adv | suddenly | вдруг | birdan | The lights suddenly went out. | Свет вдруг погас. | Chiroq birdan o‘chdi. | «Sad» (g‘amgin) emas, «sudden»: birdan eshik «sad» etib yopildi. | «Садденли»: сад, день, ли-вень — вдруг полил дождь!
+ v | decide | решать | qaror qilmoq | We must decide today. | Мы должны решить сегодня. | Bugun qaror qilishimiz kerak. | «Disayd» — ikki tomon (side): qaysi tomonga borishni hal qilasan. | В слове слышно side (сторона): решаешь, на какую сторону встать.
+ n | crowd | толпа | olomon | He got lost in the crowd. | Он потерялся в толпе. | U olomon ichida adashib qoldi. | crow — qarg‘a: bir gala qarg‘adek to‘plangan odamlar. | crow — ворона: толпа шумит, как стая ворон.
+ adv | luckily | к счастью | xayriyatki | It rained, but luckily we were at home. | Шёл дождь, но, к счастью, мы были дома. | Yomg‘ir yog‘di, lekin xayriyatki, biz uyda edik. | luck (omad) + ly: omad kulib boqdi — xayriyatki! | luck (удача) + ly: удача улыбнулась — к счастью.
rule The past: worked and went
pic O‘tmish — **eski foto albom**: rasm tushdi, ish tugadi. Ko‘p fe’llar suratga **-ed** yorlig‘i bilan tushadi. Ba’zilari esa **niqob** kiyadi: go → went, see → saw. | Прошлое — **старый фотоальбом**: снимок сделан, дело закончено. Большинство глаголов попадает туда с наклейкой **-ed**. А некоторые надевают **маску**: go → went, see → saw. | The past is **an old photo album**: the picture is taken, the action is over. Most verbs get an **-ed** sticker. Some wear **a mask**: go → went, see → saw.
uz Oddiy fe’l: **+ -ed**: **work → worked, arrive → arrived, stop → stopped, study → studied**.
ru Обычный глагол: **+ -ed**: **work → worked, arrive → arrived, stop → stopped, study → studied**.
en Most verbs: **+ -ed**: **work → worked, arrive → arrived, stop → stopped, study → studied**.
uz Niqobli fe’llarni juft-juft yodlang: **go — went, see — saw, take — took, leave — left, forget — forgot**.
ru Глаголы в маске учим парами: **go — went, see — saw, take — took, leave — left, forget — forgot**.
en Learn the masked verbs in pairs: **go — went, see — saw, take — took, leave — left, forget — forgot**.
uz Hamma uchun bir xil: **I went, she went, they went**. **-s** kerak emas.
ru Для всех одинаково: **I went, she went, they went**. Никакого **-s**.
en The same for everyone: **I went, she went, they went**. No **-s**.
uz Yordamchi so‘zlar: **yesterday, last week, two days ago, in 2019**.
ru Подсказки: **yesterday, last week, two days ago, in 2019**.
en Signals: **yesterday, last week, two days ago, in 2019**.
ex We arrived late last night. | Biz kecha kechqurun kech yetib keldik. | Вчера вечером мы приехали поздно.
ex She left her luggage on the bus. | U yukini avtobusda qoldirdi. | Она оставила багаж в автобусе.
ex I saw a crowd near the station. | Men bekat yonida olomonni ko‘rdim. | Я увидел толпу возле станции.
no He goed home early. | He went home early. | **go** niqob kiyadi: **went**. | **go** надевает маску: **went**. | **go** wears a mask: **went**.
no I am visited my aunt yesterday. | I visited my aunt yesterday. | O‘tgan zamonda **am** kerak emas. | **am** здесь лишнее. | There is no **am** here.
group -ed yorlig‘i ; Наклейка -ed ; The -ed sticker : arrive, decide, happen, stop
group Niqob ; Маска ; The mask : go, see, take, forget
g They ____ a taxi to the airport last night. | took | taked / take | Ular kecha aeroportga taksida bordi. | Вчера вечером они поехали в аэропорт на такси.
g The train ____ ten minutes ago. | left | leaved / leaves | Poyezd o‘n daqiqa oldin jo‘nab ketdi. | Поезд ушёл десять минут назад.
g We ____ for the exam all weekend. | studied | studyed / study | Dam olish kunlari imtihonga tayyorlandik. | Все выходные мы готовились к экзамену.
g I ____ my umbrella at school yesterday. | forgot | forgetted / forget | Kecha soyabonimni maktabda unutib qoldirdim. | Вчера я забыл зонт в школе.
G She ____ to move to Samarkand last year. | decided | decide / desided | U o‘tgan yili Samarqandga ko‘chishga qaror qildi. | В прошлом году она решила переехать в Самарканд.
G We ____ a strange light in the sky last night. | saw | seed / see | Kecha osmonda g‘alati yorug‘lik ko‘rdik. | Вчера вечером мы видели в небе странный свет.
o They decided to travel by train. | Ular poyezdda sayohat qilishga qaror qildi. | Они решили ехать на поезде.
o Something strange happened two days ago. | Ikki kun oldin g‘alati narsa sodir bo‘ldi. | Два дня назад случилось что-то странное.
rule Did you …? Questions about the past
pic **did** — o‘tmishni **yelkasida ko‘taradigan yukchi**. U «o‘tgan zamon»ni o‘ziga oladi, fe’l esa yengillashib, asl holiga qaytadi: Did you **go**? (went emas). | **did** — **носильщик прошлого**. Он берёт прошедшее время на себя, а глагол освобождается и стоит в обычной форме: Did you **go**? (не went). | **did** is **the porter of the past**. It carries the past, so the verb is free and goes back to its first form: Did you **go**? (not went).
uz Savol: **Did + kim + fe’lning o‘zi?** — **Did you see it?**
ru Вопрос: **Did + кто + обычный глагол?** — **Did you see it?**
en Question: **Did + who + first form?** — **Did you see it?**
uz «Yo‘q»: **didn’t + fe’lning o‘zi**: **I didn’t see it.**
ru Отрицание: **didn’t + обычный глагол**: **I didn’t see it.**
en No: **didn’t + first form**: **I didn’t see it.**
uz **was / were** o‘zi kuchli, yukchi kerak emas: **Were you tired? I wasn’t tired.**
ru **was / were** сильные сами, носильщик не нужен: **Were you tired? I wasn’t tired.**
en **was / were** are strong, no porter needed: **Were you tired? I wasn’t tired.**
ex Where did you go last summer? | O‘tgan yozda qayerga bordingiz? | Куда вы ездили прошлым летом?
ex She didn’t miss the bus. | U avtobusga kech qolmadi. | Она не опоздала на автобус.
ex Were they at the party? | Ular ziyofatda bormidi? | Они были на вечеринке?
no Did you saw him? | Did you see him? | O‘tmishni **did** ko‘tardi. | Прошлое уже несёт **did**. | **did** already carries the past.
no I didn’t was at home. | I wasn’t at home. | **was** uchun **did** kerak emas. | С **was** не нужен **did**. | **was** needs no **did**.
g Did she ____ the letter? | send | sent / sends | U xatni jo‘natdimi? | Она отправила письмо?
g We ____ any money with us. | didn’t have | didn’t had / hadn’t to | Yonimizda pul yo‘q edi. | У нас не было с собой денег.
g ____ you tired after the journey? | Were | Did / Was | Safardan keyin charchadingizmi? | Вы устали после поездки?
g What time ____ the film start? | did | was / does it | Film soat nechada boshlandi? | Во сколько начался фильм?
G He ____ the question. | didn’t understand | didn’t understood / wasn’t understand | U savolni tushunmadi. | Он не понял вопрос.
G Why ____ you call me yesterday? | didn’t | weren’t / don’t | Nega kecha menga qo‘ng‘iroq qilmadingiz? | Почему ты мне вчера не позвонил?
o Why did you forget your luggage? | Nega yukingizni unutdingiz? | Почему вы забыли багаж?
o They did not arrive on time. | Ular vaqtida yetib kelmadi. | Они не приехали вовремя.
story The wrong suitcase
s Last summer Nora travelled to a foreign city.
s She took a bus from the airport to her hotel.
s In her room she opened the suitcase and found six pairs of men’s shoes.
s It wasn’t her luggage!
br
s Suddenly the phone rang.
s “Did you take a black suitcase from the bus?” a man asked.
s They met in the hotel, laughed and decided to have dinner together.
s Luckily, both suitcases arrived home safely, and so did a new friendship.
t Nora took a bus to the hotel. | 2
f She found her clothes in the suitcase. | 3
f The man was angry. | 7
c What was in the suitcase? | men’s shoes | books / toys | 3
c What colour was the suitcase? | black | brown / red | 6
== mountain | Taqqoslaymiz | Сравниваем | Comparing
w Shahar va qishloq | Город и деревня | City and country
+ n | countryside | сельская местность | qishloq joylari | Life in the countryside is slow. | Жизнь в сельской местности неспешная. | Qishloq joylarida hayot sokin. | country + side: mamlakatning shahardan chetdagi tomoni. | country + side: та сторона страны, где нет города.
+ a | crowded | переполненный | gavjum | The bus was very crowded. | Автобус был переполнен. | Avtobus juda gavjum edi. | crowd (olomon) + ed: olomon to‘ldirgan joy. | crowd (толпа) + ed: место, которое заполнила толпа.
+ a | peaceful | спокойный, мирный | tinch, osoyishta | The village is peaceful. | Деревня спокойная. | Qishloq osoyishta. | peace (tinchlik) + ful (to‘la): tinchlikka to‘la. | peace (мир) + ful (полный): полный мира.
+ n | traffic | дорожное движение | yo‘l harakati | There is a lot of traffic in the morning. | Утром на дорогах много машин. | Ertalab yo‘lda mashina ko‘p bo‘ladi. | Internet «trafigi» kabi: oqim — faqat mashinalar oqimi. | Как интернет-трафик: поток, только из машин.
+ a | modern | современный | zamonaviy | They live in a modern building. | Они живут в современном доме. | Ular zamonaviy binoda yashaydi. | «Moda»ga o‘xshaydi: modada bo‘lgan — zamonaviy. | Родня слову «мода»: что в моде, то современно.
w Odamlar va narsalar | Люди и вещи | People and things
+ a | comfortable | удобный | qulay | These shoes are comfortable. | Эти туфли удобные. | Bu tufli qulay. | «Komfort»: komfort bor joyda qulay. | Это «комфортный»: где комфорт, там удобно.
+ a | reliable | надёжный | ishonchli | My old car is reliable. | Моя старая машина надёжная. | Eski mashinam ishonchli. | rely (suyanmoq) + able (mumkin): suyansa bo‘ladi. | rely (полагаться) + able (можно): можно положиться.
+ a | generous | щедрый | saxiy | Our neighbour is generous. | Наш сосед щедрый. | Qo‘shnimiz saxiy. | «Jen» — «jon»: jonini ham beradigan saxiy odam. | Как «генерал»: щедрый генерал раздаёт медали всем.
+ a | wide | широкий | keng | The river is wide here. | Река здесь широкая. | Daryo bu yerda keng. | W harfi — ikki yoqqa keng yozilgan qo‘llar. | Буква W раскинула руки широко — wide.
+ n | height | высота, рост | balandlik, bo‘y | What is the height of this tower? | Какова высота этой башни? | Bu minoraning balandligi qancha? | high (baland) + t: «hayt» — baland cho‘qqidan «hayt!» deb qichqir. | high (высокий) + t: сколько до верха — height.
rule Bigger and more modern: comparing two
pic **Tarozi**ning ikki pallasi bor: ikki narsa — bitta g‘olib. Yengil (qisqa) sifat o‘zi **-er** dumini ko‘taradi: big → bigger. Og‘ir (uzun) sifatga yordamchi kerak: **more** modern. Orada doim ko‘prik — **than**. | У **весов** две чаши: две вещи — один победитель. Лёгкое (короткое) слово само несёт хвост **-er**: big → bigger. Тяжёлому (длинному) нужен помощник: **more** modern. Между ними мост — **than**. | **Scales** have two pans: two things, one winner. A light (short) word carries the tail **-er** itself: big → bigger. A heavy (long) one needs a helper: **more** modern. The bridge between them is **than**.
uz Qisqa sifat: **+ -er + than**: **tall → taller than, big → bigger than**.
ru Короткое: **+ -er + than**: **tall → taller than, big → bigger than**.
en Short: **+ -er + than**: **tall → taller than, big → bigger than**.
uz Oxiri **-y** bo‘lsa: **y → ier**: **noisy → noisier, busy → busier**.
ru На **-y**: **y → ier**: **noisy → noisier, busy → busier**.
en Ending in **-y**: **y → ier**: **noisy → noisier, busy → busier**.
uz Uzun sifat: **more + sifat + than**: **more comfortable than**.
ru Длинное: **more + слово + than**: **more comfortable than**.
en Long: **more + word + than**: **more comfortable than**.
uz Uch o‘jar so‘z: **good → better, bad → worse, far → further**. Teng bo‘lsa: **as tall as**.
ru Три упрямца: **good → better, bad → worse, far → further**. Если поровну: **as tall as**.
en Three rebels: **good → better, bad → worse, far → further**. If equal: **as tall as**.
ex The city is noisier than the village. | Shahar qishloqdan shovqinliroq. | Город шумнее деревни.
ex This chair is more comfortable than that one. | Bu stul anavisidan qulayroq. | Этот стул удобнее того.
ex My sister is as tall as me. | Singlimning bo‘yi men bilan teng. | Моя сестра такого же роста, как я.
no Trains are more faster than buses. | Trains are faster than buses. | **more** va **-er** birga kelmaydi. | **more** и **-er** вместе не бывают. | Never **more** and **-er** together.
no My phone is better that yours. | My phone is better than yours. | Ko‘prik — **than**, that emas. | Мост — **than**, а не that. | The bridge is **than**, not that.
group -er dumi ; Хвост -er ; The tail -er : wide, tall, busy, big
group Yordamchi more ; Помощник more ; The helper more : modern, crowded, reliable, generous
g Your bag is ____ than mine. | heavier | more heavy / heavyer | Sizning sumkangiz menikidan og‘irroq. | Ваша сумка тяжелее моей.
g The new hotel is ____ than the old one. | more modern | moderner / most modern | Yangi mehmonxona eskisidan zamonaviyroq. | Новая гостиница современнее старой.
g The weather today is ____ than yesterday. | worse | badder / more bad | Bugun havo kechagidan yomonroq. | Сегодня погода хуже, чем вчера.
g This road is as ____ as that one. | wide | wider / widest | Bu yo‘l anavisi kabi keng. | Эта дорога такая же широкая, как та.
G The countryside is ____ than the city. | more peaceful | peacefuller / most peaceful | Qishloq joylari shahardan osoyishtaroq. | За городом спокойнее, чем в городе.
G Your English is ____ than last year. | better | gooder / more good | Ingliz tilingiz o‘tgan yilgidan yaxshiroq. | Ваш английский лучше, чем в прошлом году.
o The river is wider than the road. | Daryo yo‘ldan kengroq. | Река шире дороги.
o Buses are more crowded than trains. | Avtobuslar poyezdlardan gavjumroq. | Автобусы переполнены сильнее, чем поезда.
rule The biggest and the most modern: the winner
pic Endi tarozi emas, **shohsupa**: uch va undan ko‘p ishtirokchi, eng yuqorida bitta g‘olib. G‘olib boshiga toj — **the** kiyadi: **the** biggest, **the** most modern. | Теперь не весы, а **пьедестал**: участников трое и больше, наверху один. На победителе корона **the**: **the** biggest, **the** most modern. | Now it is not scales but **a podium**: three or more, one winner at the top. The winner wears a crown, **the**: **the** biggest, **the** most modern.
uz Qisqa sifat: **the + -est**: **the tallest, the biggest, the busiest**.
ru Короткое: **the + -est**: **the tallest, the biggest, the busiest**.
en Short: **the + -est**: **the tallest, the biggest, the busiest**.
uz Uzun sifat: **the most + sifat**: **the most reliable**.
ru Длинное: **the most + слово**: **the most reliable**.
en Long: **the most + word**: **the most reliable**.
uz O‘jarlar: **the best, the worst, the furthest**.
ru Упрямцы: **the best, the worst, the furthest**.
en Rebels: **the best, the worst, the furthest**.
uz Qayerda g‘olib? **in** the world, **in** my class; **of** all.
ru Где победитель? **in** the world, **in** my class; **of** all.
en The winner where? **in** the world, **in** my class; **of** all.
ex It is the highest mountain in the country. | Bu mamlakatdagi eng baland tog‘. | Это самая высокая гора в стране.
ex She is the most generous person I know. | U men bilgan eng saxiy odam. | Она самый щедрый человек, которого я знаю.
ex This is the best café in town. | Bu shahardagi eng yaxshi qahvaxona. | Это лучшее кафе в городе.
no He is tallest boy in the class. | He is the tallest boy in the class. | G‘olibga toj kerak: **the**. | Победителю нужна корона: **the**. | The winner needs a crown: **the**.
no It is the most big city. | It is the biggest city. | Qisqa sifat: **-est**. | Короткое слово: **-est**. | A short word takes **-est**.
g Monday is ____ day of the week for me. | the busiest | the busier / most busy | Dushanba men uchun haftaning eng band kuni. | Понедельник — мой самый занятой день недели.
g That was ____ film of the year. | the worst | the worse / the baddest | Bu yilning eng yomon filmi edi. | Это был худший фильм года.
g It is ____ chair in the house. | the most comfortable | the comfortablest / more comfortable | Bu uydagi eng qulay stul. | Это самый удобный стул в доме.
g The Nile is one of the longest rivers ____ the world. | in | of / than | Nil — dunyodagi eng uzun daryolardan biri. | Нил — одна из самых длинных рек в мире.
G Who is ____ student in your group? | the youngest | the younger than / youngest | Guruhingizda eng yosh talaba kim? | Кто самый младший студент в вашей группе?
G She is ____ person in our team. | the most reliable | the reliablest / more reliable | U jamoamizdagi eng ishonchli odam. | Она самый надёжный человек в нашей команде.
o This is the most crowded street in town. | Bu shahardagi eng gavjum ko‘cha. | Это самая оживлённая улица в городе.
o What is the best way to learn? | O‘rganishning eng yaxshi yo‘li qaysi? | Какой самый лучший способ учиться?
story Two cousins
s Kamol lives in the biggest city in the country.
s His flat is small, but it is more modern than his cousin’s house.
s Rustam lives in the countryside.
s His house is older, but it is quieter and the air is cleaner.
br
s In summer Kamol visits Rustam and says, “Your village is the most peaceful place in the world!”
s In winter Rustam visits Kamol and says, “Your city is the most exciting place in the world!”
s Then each of them goes home and says, “Home is the best.”
t Kamol’s flat is more modern than Rustam’s house. | 2
f Rustam’s house is newer. | 4
f Rustam thinks the city is boring. | 6
c When does Kamol visit the village? | in summer | in winter / in spring | 5
c What is better in the village? | the air | the flat / the traffic | 4
== map | Kelajak rejalari | Планы на будущее | Plans for the future
w Rejalar | Планы | Plans
+ v | save up | копить | pul yig‘moq | I want to save up for a new bike. | Я хочу накопить на новый велосипед. | Yangi velosiped uchun pul yig‘moqchiman. | save (asra) + up (tepaga): asralgan tangalar minorasi tepaga o‘sadi. | save (беречь) + up (вверх): стопка монет растёт вверх.
+ v | book#book-a-table | бронировать | oldindan band qilmoq | You should book a table for two. | Вам стоит забронировать столик на двоих. | Ikki kishilik stol band qilishingiz kerak. | Ismingni kitobga (book) yozib qo‘yishadi — joy band. | Имя записали в книгу (book) — место забронировано.
+ v | promise | обещать | va’da bermoq | I promise to be careful. | Обещаю быть осторожным. | Ehtiyot bo‘lishga va’da beraman. | «Promis»: «pro» — professional so‘zida turadi, va’dasini bajaradi. | «Промис»: профи обещает — и делает.
+ n | forecast | прогноз | ob-havo ma’lumoti | The forecast says it will rain. | По прогнозу будет дождь. | Ob-havo ma’lumotiga ko‘ra yomg‘ir yog‘adi. | fore (oldindan) + cast (tashlamoq): kelajakka oldindan nazar tashlash. | fore (вперёд) + cast (бросить): бросить взгляд вперёд.
+ n | dream job | работа мечты | orzudagi ish | Teaching is her dream job. | Преподавание — работа её мечты. | O‘qituvchilik — uning orzusidagi ish. | dream (orzu) + job (ish): tushingga kirgan ish. | dream (мечта) + job (работа): работа, которая снится.
w Ta’tilda | В отпуске | On holiday
+ n | flight | рейс, полёт | reys, parvoz | Our flight is at noon. | Наш рейс в полдень. | Reysimiz tush paytida. | fly (uchmoq) → flight: uchish. «gh» o‘qilmaydi. | fly (летать) → flight. Буквы gh молчат.
+ n | sightseeing | осмотр достопримечательностей | diqqatga sazovor joylarni ko‘rish | We spent the day sightseeing. | Мы весь день осматривали достопримечательности. | Kun bo‘yi diqqatga sazovor joylarni ko‘rdik. | sight (manzara) + seeing (ko‘rish): manzaralarni ko‘rib yurish. | sight (вид) + seeing (смотреть): ходить и смотреть виды.
+ v | pack#pack-a-bag | собирать вещи | yuk yig‘ishtirmoq | I need to pack tonight. | Мне нужно собрать вещи сегодня вечером. | Bugun kechqurun yukimni yig‘ishtirishim kerak. | «Paket» so‘zi shundan: narsalarni paketga solasan. | Отсюда слово «пакет»: складываешь вещи.
+ v | explore#explore-a-place | исследовать | kezib o‘rganmoq | Let’s explore the old town. | Давай исследуем старый город. | Eski shaharni kezib chiqaylik. | «Internet Explorer» — internetni kezuvchi. | «Эксплорер» — тот, кто исследует, хоть город, хоть интернет.
+ n | souvenir | сувенир | esdalik sovg‘a | He bought a souvenir for his mother. | Он купил сувенир для мамы. | U onasi uchun esdalik sovg‘a oldi. | Ruscha «сувенир» bilan bir xil: esga soladigan narsa. | То же слово: вещь, которая помогает вспомнить поездку.
rule Going to: the plan is ready
pic **Sumka yig‘ilgan, chipta cho‘ntakda.** Qaror oldin qabul qilingan yoki belgisi ko‘rinib turibdi (qora bulut!) — **be going to**. | **Сумка собрана, билет в кармане.** Решение уже принято или видны признаки (чёрная туча!) — **be going to**. | **The bag is packed, the ticket is in your pocket.** The decision is made, or you can see the signs (a black cloud!) — **be going to**.
uz Tuzilishi: **am / is / are + going to + fe’lning o‘zi**: **I am going to book a hotel.**
ru Форма: **am / is / are + going to + глагол**: **I am going to book a hotel.**
en Form: **am / is / are + going to + verb**: **I am going to book a hotel.**
uz Reja uchun: qaror oldin bo‘lgan. **We are going to move in May.**
ru Для планов: решили раньше. **We are going to move in May.**
en For plans decided before: **We are going to move in May.**
uz Belgi ko‘rinib tursa: **Look at the clouds! It is going to rain.**
ru Когда видны признаки: **Look at the clouds! It is going to rain.**
en When you can see the signs: **Look at the clouds! It is going to rain.**
uz Savolda **am / is / are** oldinga chiqadi: **Are you going to come?**
ru В вопросе **am / is / are** выходит вперёд: **Are you going to come?**
en In a question **am / is / are** moves to the front: **Are you going to come?**
ex She is going to study medicine. | U tibbiyotni o‘qimoqchi. | Она собирается изучать медицину.
ex Look out! The glass is going to fall. | Ehtiyot bo‘ling! Stakan tushib ketadi. | Осторожно! Стакан сейчас упадёт.
ex We aren’t going to buy a car. | Biz mashina olmoqchi emasmiz. | Мы не собираемся покупать машину.
no I going to visit Bukhara. | I am going to visit Bukhara. | **am** tushib qolgan. | Пропало **am**. | **am** is missing.
no He is going to buys a car. | He is going to buy a car. | **to** dan keyin fe’lning o‘zi. | После **to** — обычный глагол. | After **to** use the first form.
g They ____ get married in June. | are going to | going to / are go to | Ular iyunda turmush qurmoqchi. | Они собираются пожениться в июне.
g Look at that boy! He is going to ____ off the wall. | fall | falls / falling | Anavi bolaga qarang! U devordan yiqilib tushadi. | Посмотри на того мальчика! Он сейчас упадёт со стены.
g ____ you going to pack tonight? | Are | Do / Will | Bugun kechqurun yuk yig‘ishtirmoqchimisiz? | Ты собираешься сегодня вечером паковать вещи?
g I ____ going to invite him. I decided yesterday. | am not | don’t / not | Uni taklif qilmoqchi emasman. Kecha qaror qildim. | Я не собираюсь его приглашать. Я решил вчера.
G What ____ to do after school? | are you going | do you going / you are going | Maktabdan keyin nima qilmoqchisiz? | Что вы собираетесь делать после школы?
G She has the tickets. She ____ fly to Istanbul. | is going to | going to / is going | Chiptalari bor. U Istanbulga uchmoqchi. | У неё есть билеты. Она собирается лететь в Стамбул.
o We are going to explore the old town. | Biz eski shaharni kezib chiqmoqchimiz. | Мы собираемся исследовать старый город.
o Is he going to save up for it? | U buning uchun pul yig‘moqchimi? | Он собирается на это копить?
rule Will: the light bulb
pic **Boshda chiroq yondi!** Qaror hozir, gapirayotganda paydo bo‘ldi: «Eshik taqilladi — I’ll open it!» Va’da, taklif va taxmin ham — **will**. | **В голове зажглась лампочка!** Решение родилось прямо сейчас: «Стучат — I’ll open it!» Обещание, предложение помощи и предположение — тоже **will**. | **A light bulb goes on!** The decision is born right now: “Someone is knocking — I’ll open it!” Promises, offers and guesses take **will** too.
uz Tuzilishi hamma uchun bir xil: **will + fe’lning o‘zi**: **I will help, she will help**. Qisqa: **I’ll**.
ru Одинаково для всех: **will + глагол**: **I will help, she will help**. Коротко: **I’ll**.
en The same for all: **will + verb**: **I will help, she will help**. Short: **I’ll**.
uz «Yo‘q»: **won’t** (will not): **I won’t forget.**
ru «Нет»: **won’t** (will not): **I won’t forget.**
en No: **won’t** (will not): **I won’t forget.**
uz Taxmin: **I think, probably, maybe** bilan: **I think it will be fun.**
ru Предположение: с **I think, probably, maybe**: **I think it will be fun.**
en A guess: with **I think, probably, maybe**: **I think it will be fun.**
uz Taqqoslang: reja oldindan bor — **going to**; hozir miyaga keldi — **will**.
ru Сравните: план был раньше — **going to**; пришло в голову сейчас — **will**.
en Compare: planned before — **going to**; just came to mind — **will**.
ex The phone is ringing. I’ll answer it. | Telefon jiringlayapti. Men javob beraman. | Звонит телефон. Я отвечу.
ex I promise I won’t be late. | Kechikmayman, va’da beraman. | Обещаю, что не опоздаю.
ex Maybe they will win. | Balki ular yutar. | Может быть, они выиграют.
no I will to call you. | I will call you. | **will** dan keyin **to** yo‘q. | После **will** нет **to**. | No **to** after **will**.
no She wills come soon. | She will come soon. | **will** hech qachon **-s** olmaydi. | **will** никогда не берёт **-s**. | **will** never takes **-s**.
group going to: reja bor ; going to: план есть ; going to: a plan : I have the tickets., We decided last week., The hotel is booked.
group will: hozir ; will: сейчас ; will: right now : The phone is ringing!, It’s cold in here., I promise!
g This bag is heavy. — I ____ you. | will help | am going to helped / helps | — Bu sumka og‘ir. — Men yordam beraman. | — Сумка тяжёлая. — Я помогу.
g Don’t worry, I ____ anyone your secret. | won’t tell | will tell not / don’t telling | Xavotir olmang, siringizni hech kimga aytmayman. | Не волнуйся, я никому не расскажу твой секрет.
g I think robots ____ our houses one day. | will clean | will cleaning / cleans | Menimcha, bir kun uylarimizni robotlar tozalaydi. | Думаю, однажды наши дома будут убирать роботы.
g ____ it be sunny tomorrow? | Will | Is / Does | Ertaga quyoshli bo‘ladimi? | Завтра будет солнечно?
G There is no milk. — OK, I ____ some. | will get | will to get / getting | — Sut yo‘q. — Xo‘p, men olib kelaman. | — Молока нет. — Хорошо, я куплю.
G She probably ____ come. She is ill. | won’t | isn’t / doesn’t to | U, ehtimol, kelmaydi. U kasal. | Она, наверное, не придёт. Она болеет.
o I will carry your luggage for you. | Yukingizni men ko‘tarib beraman. | Я понесу ваш багаж.
o They will probably miss their flight. | Ular ehtimol reysiga kech qoladi. | Они, наверное, опоздают на рейс.
story The holiday plan
s Zarina and her brother are going to visit the mountains next week.
s They saved up for a year, and the hotel is booked.
s Zarina is going to take photos, and her brother is going to swim in the lake.
br
s On Sunday they looked at the forecast.
s “Oh no! It is going to snow,” said Zarina.
s Her brother thought for a moment.
s “Then I won’t swim,” he said. “I’ll take my skis!”
s “Good idea,” said Zarina. “And I’ll pack a warm hat for you.”
t They saved up for a year. | 2
f The forecast says it is going to be hot. | 5
f They are going to stay at home. | 1
c What will her brother take? | his skis | his camera / a tent | 7
c What will Zarina pack? | a warm hat | a swimsuit / some food | 8
`)
