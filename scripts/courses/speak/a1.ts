/** Spoken Russian A1: eight weeks from the first hello to talking about yesterday and tomorrow. */
import { l } from '../kit'
import { units, type Course } from './plan'

export const A1: Course = {
  file: 'russian-speaking-a1',
  seed: 6101,
  perPart: 4,
  typing: false,
  seconds: [20, 60],
  title: l('Rus tili A1: gapirishni boshlaymiz', 'Разговорный русский A1', 'Spoken Russian A1'),
  description: l(
    '8 haftada ruscha gapira boshlaysiz: tanishish, oila, kafe, do‘kon, kun tartibi, yo‘l so‘rash, sevimli mashg‘ulotlar, kecha va ertaga. Har hafta: 16 ta so‘z, 8 ta tayyor ibora, ikkita suhbat, bitta oson qolip va gapirish kuni. A2 kursi bilan birga 4 oyga mo‘ljallangan.',
    'Начните говорить по-русски за 8 недель: знакомство, семья, кафе, магазин, распорядок дня, дорога, увлечения, вчера и завтра. Каждую неделю: 16 слов, 8 готовых фраз, два диалога, одна простая модель и день разговора. Вместе с курсом A2 рассчитан на 4 месяца.',
    'Start speaking Russian in 8 weeks: meeting people, family, café, shop, daily routine, asking the way, hobbies, yesterday and tomorrow. Every week: 16 words, 8 ready phrases, two dialogues, one easy pattern and a speaking day. Four months together with the A2 course.'
  ),
  units: units(`
== handshake | Tanishamiz | Знакомство | Meeting people
can salomlashasiz, ismingizni aytasiz va suhbatdoshingizdan kimligini so‘raysiz
w Salom va men | Привет и я | Hello and me
k hello=приве'т, name=и'мя, friend=друг, country=страна', student=студе'нт, teacher=учи'тель
+ ph | very nice to meet you#nice-to-meet-ru | о'чень прия'тно | tanishganimdan xursandman | Я Анна. — Очень приятно! | Men Annaman. — Tanishganimdan xursandman!
+ o | where from#where-from-ru | отку'да | qayerdan | Откуда вы? | Siz qayerdansiz?
w Kim bu? | Кто это? | Who is it?
k doctor=врач, neighbour=сосе'д, world=мир, yes=да, no=нет, language=язы'к
+ o | who#who-ru | кто | kim | Кто это? | Bu kim?
+ adv | a little#a-little-ru | немно'го | ozgina | Я немного говорю по-русски. | Men ozgina ruscha gapiraman.
p Здра'вствуйте! | Assalomu alaykum! (hurmat bilan) | Hello! (polite)
p Как вас зову'т? | Ismingiz nima? | What is your name?
p Меня' зову'т Али'шер. | Mening ismim Alisher. | My name is Alisher.
p Отку'да вы? | Siz qayerdansiz? | Where are you from?
p Я из Узбекиста'на. | Men O‘zbekistondanman. | I am from Uzbekistan.
p Как дела'? | Ishlar qalay? | How are you?
p Всё хорошо', спаси'бо. | Hammasi yaxshi, rahmat. | All is well, thank you.
p До свида'ния! | Xayr, ko‘rishguncha! | Goodbye!
snd **Здравствуйте** so‘zida birinchi **в** o‘qilmaydi: «здра'ствуйте». Urg‘usiz **о** — **а** bo‘lib eshitiladi: **хорошо'** — «xarasho».
d Ikki notanish odam | На конфере'нции
A Здра'вствуйте! Как вас зову'т? | Assalomu alaykum! Ismingiz nima?
B Здра'вствуйте! Меня' зову'т Али'шер. А вас? | Assalomu alaykum! Mening ismim Alisher. Sizniki-chi?
A Меня' зову'т А'нна. О'чень прия'тно. | Mening ismim Anna. Tanishganimdan xursandman.
B О'чень прия'тно. Отку'да вы, А'нна? | Men ham. Siz qayerdansiz, Anna?
A Я из Каза'ни. А вы? | Men Qozondanman. Siz-chi?
B Я из Ташке'нта. | Men Toshkentdanman.
q Как вас зовут? | Меня зовут Лола. | Я из Бухары. / Спасибо, хорошо.
q Откуда вы? | Я из Самарканда. | Я студент. / Меня зовут Тимур.
q Как дела? | Хорошо, спасибо. | До свидания! / Меня зовут Анна.
v Yoshi katta notanish odamga salom beryapsiz. | Здравствуйте! | Привет! / Пока!
v Yangi tanishingiz ismini aytdi. Muloyim javob bering. | Очень приятно! | До свидания! / Как дела?
v Suhbat tugadi, xayrlashyapsiz. | До свидания! | Здравствуйте! / Откуда вы?
rule Я студе'нт. Он врач.
pic Rus tilida hozirgi zamonda «-man, -san, -dir» **yo‘q**. Ikki so‘zni **yonma-yon qo‘ying** — gap tayyor: Я + студент. Xuddi ikki g‘isht yonma-yon turgandek.
st Kim + kim: **Я врач. Она' учи'тель.** Yozuvda ba’zan tire qo‘yiladi: **Анна — врач.**
st Inkor uchun orasiga **не** qo‘shing: **Я не врач.**
st Savol uchun so‘zlar o‘zgarmaydi, faqat **ovoz ko‘tariladi**: **Вы студе'нт?**
st **ты** — do‘stga va bolaga, **вы** — kattaga va notanish odamga.
ex Я студе'нт. | Men studentman.
ex Он не врач, он учи'тель. | U shifokor emas, o‘qituvchi.
ex Вы из Росси'и? | Siz Rossiyadanmisiz?
no Я есть студент. | Я студент. | «Есть» kerak emas: ikki so‘z yonma-yon turadi.
no Я нет врач. | Я не врач. | Gap ichida «emas» — **не**. **Нет** — «yo‘q» degan javob.
g Он ____ студент, он врач. | не | нет / из | U student emas, shifokor.
g Меня ____ Дильноза. | зовут | имя / есть | Mening ismim Dilnoza.
g Я ____ Ташкента. | из | не / в | Men Toshkentdanman.
g ____ это? — Это мой друг. | Кто | Что / Откуда | Bu kim? — Bu mening do‘stim.
G Анна ____ врач. Она учитель. | не | нет / из | Anna shifokor emas. U o‘qituvchi.
G Как ____ зовут? — Меня зовут Олег. | вас | вы / я | Ismingiz nima? — Mening ismim Oleg.
o Мой друг Тимур не студент. | Do‘stim Temur student emas.
o Мой друг из Казани. | Do‘stim Qozondan.
d Do‘stimni tanishtiraman | Э'то мой друг
A Приве'т, Ка'тя! Как дела'? | Salom, Katya! Ishlar qalay?
B Приве'т! Хорошо', спаси'бо. А кто э'то? | Salom! Yaxshi, rahmat. Bu kim?
A Э'то мой друг Тиму'р. | Bu mening do‘stim Temur.
B О'чень прия'тно! Ты то'же студе'нт? | Tanishganimdan xursandman! Sen ham studentmisan?
A Нет, он врач. | Yo‘q, u shifokor.
B Здо'рово! Ну, пока'! | Zo‘r-ku! Mayli, xayr!
q А кто это? | Это мой друг Тимур. | Хорошо, спасибо. / Я из Ташкента.
q Ты студент? | Нет, я врач. | Очень приятно. / Меня зовут Катя.
q Привет! Как дела? | Привет! Всё хорошо. | Это мой друг. / Я из Казани.
v Do‘stingizni Katyaga tanishtiryapsiz. | Катя, это мой друг. | Катя, откуда вы? / Катя, я врач.
v Tengdosh do‘stingiz bilan xayrlashyapsiz. | Пока! | Здравствуйте! / Кто это?
v Ruscha kam bilishingizni aytmoqchisiz. | Я немного говорю по-русски. | Я не из России. / Как вас зовут?
story Меня' зову'т Дилшо'д
s Здра'вствуйте! | Assalomu alaykum!
s Меня' зову'т Дилшо'д. | Mening ismim Dilshod.
s Я из Самарка'нда. | Men Samarqanddanman.
s Я не студе'нт, я врач. | Men student emasman, shifokorman.
s Э'то моя' колле'га А'нна. | Bu mening hamkasbim Anna.
s Она' из Москвы'. | U Moskvadan.
s Я немно'го говорю' по-ру'сски. | Men ozgina ruscha gapiraman.
s О'чень прия'тно! | Tanishganimdan xursandman!
t Дилшод — врач. | 4
f Анна из Самарканда. | 6
t Дилшод немного говорит по-русски. | 7
c Откуда Дилшод? | Из Самарканда | Из Москвы / Из Казани | 3
c Кто Анна? | Коллега | Сестра / Студентка | 5
mod Здра'вствуйте! Меня' зову'т Ло'ла. | Assalomu alaykum! Mening ismim Lola.
mod Я из Ташке'нта. | Men Toshkentdanman.
mod Я студе'нтка. | Men talabaman.
mod Я немно'го говорю' по-ру'сски. | Men ozgina ruscha gapiraman.
mod О'чень прия'тно! А вас как зову'т? | Tanishganimdan xursandman! Sizning ismingiz nima?
ask Как вас зову'т? | Ismingiz nima? | Меня' зову'т…
ask Отку'да вы? | Siz qayerdansiz? | Я из…
ask Вы студе'нт? | Siz studentmisiz? | Да, я… / Нет, я не…
ask Как дела'? | Ishlar qalay? | Спаси'бо, …
ask Кто ваш друг? | Do‘stingiz kim? | Мой друг…
say Ko‘zgu oldida o‘zingizni 5 marta tanishtiring. Har safar tezroq gapiring.
say Bitta odamga ruscha salom bering va ishlari qalayligini so‘rang.
== family | Oilam | Моя семья | My family
can oilangizni tanishtirasiz va kimda nima borligini aytasiz
w Yaqinlarim | Мои близкие | My close ones
k family=семья', mother=ма'ма, father=па'па, sister=сестра', brother=брат, son=сын, daughter=дочь, grandmother=ба'бушка
w Uyda | Дома | At home
k husband=муж, wife=жена', parents=роди'тели, cat=ко'шка, house=дом, grandfather=де'душка
+ n | children#children-ru | де'ти | bolalar | Наши дети дома. | Bolalarimiz uyda.
+ o | together#together-ru | вме'сте | birga | Мы живём вместе. | Biz birga yashaymiz.
p У вас больша'я семья'? | Oilangiz kattami? | Do you have a big family?
p У меня' есть брат. | Mening ukam (akam) bor. | I have a brother.
p У меня' нет сестры'. | Mening singlim (opam) yo‘q. | I don’t have a sister.
p Ско'лько вам лет? | Yoshingiz nechada? | How old are you?
p Мне два'дцать лет. | Men yigirma yoshdaman. | I am twenty.
p Э'то моя' ма'ма. | Bu mening onam. | This is my mum.
p Мы живём вме'сте. | Biz birga yashaymiz. | We live together.
p Кака'я краси'вая фотогра'фия! | Qanday chiroyli surat! | What a beautiful photo!
snd **Семья'** so‘zida **ь** yumshatadi: «sem’-ya» — ikki tovushni ajratib ayting. **У вас есть** tez gapda bitta so‘zdek jaranglaydi.
d Suratga qaraymiz | Фотогра'фия
A Кто э'то? | Bu kim?
B Э'то моя' семья'. Вот ма'ма и па'па. | Bu mening oilam. Mana onam va otam.
A А э'то твой брат? | Bu sening ukangmi?
B Да, э'то мой брат Саи'д. | Ha, bu mening ukam Said.
A Ско'лько ему' лет? | U necha yoshda?
B Ему' де'сять лет. | U o‘n yoshda.
A Краси'вая семья'! | Chiroyli oila!
q Сколько вам лет? | Мне двадцать лет. | У меня есть брат. / Да, это мама.
q У вас есть брат? | Да, есть. | Ему десять лет. / Это моя мама.
q Кто это на фотографии? | Это мой папа. | Мне десять лет. / Мы живём вместе.
v Suhbatdoshingizning yoshini so‘ramoqchisiz. | Сколько вам лет? | Как дела? / Кто это?
v Akangiz borligini aytmoqchisiz. | У меня есть брат. | У меня нет брата. / Ему десять лет.
v Do‘stingiz oilaviy suratini ko‘rsatdi. Maqtang. | Какая красивая фотография! | У меня нет сестры. / До свидания!
rule Мой, моя', моё · У меня' есть
pic **Kalit va qulf.** «Mening» so‘zi otga moslashadi: undosh bilan tugasa — **мой** брат, **-а / -я** bo‘lsa — **моя'** сестра, **-о / -е** bo‘lsa — **моё** имя. Egalik uchun esa bitta tayyor **sumka** bor: **У меня' есть…** — ichiga istagan narsangizni soling.
st **мой** дом, **моя'** ма'ма, **моё** и'мя, ko‘plik — **мои'** де'ти.
st «Papa» — **мой па'па**: so‘z -а bilan tugasa ham, u erkak kishi.
st Menda bor: **У меня' есть кот.** Senda: **у тебя'**, sizda: **у вас**, unda: **у него' / у неё**.
st Yo‘q bo‘lsa — **нет**: **У меня' нет бра'та.** Narsa oxiri o‘zgaradi.
ex Э'то моя' сестра'. | Bu mening opam.
ex У вас есть де'ти? | Farzandlaringiz bormi?
ex У него' нет маши'ны. | Uning mashinasi yo‘q.
no Это мой сестра. | Это моя сестра. | **Сестра** -а bilan tugaydi: **моя**.
no Я есть брат. | У меня есть брат. | «Menda bor» — **У меня есть**.
g Это ____ мама. | моя | мой / моё | Bu mening onam.
g У ____ есть кошка. | меня | я / мой | Mening mushugim bor.
g Это ____ дом. | мой | моя / мои | Bu mening uyim.
g У неё ____ брата. | нет | не / есть | Uning ukasi yo‘q.
G ____ папа — врач. | Мой | Моя / Моё | Mening otam shifokor.
G У ____ есть дети? — Да, сын. | вас | вы / ваш | Farzandlaringiz bormi? — Ha, o‘g‘lim bor.
o У меня есть брат и сестра. | Mening akam va opam bor.
o Мы живём вместе в Ташкенте. | Biz Toshkentda birga yashaymiz.
d Yangi qo‘shni | Но'вый сосе'д
A Здра'вствуйте! Я ваш но'вый сосе'д. | Assalomu alaykum! Men yangi qo‘shningizman.
B О'чень прия'тно! У вас больша'я семья'? | Tanishganimdan xursandman! Oilangiz kattami?
A Нет, у меня' жена' и дочь. | Yo‘q, xotinim va qizim bor.
B А ско'лько ей лет? | Qizingiz necha yoshda?
A Ей пять лет. А у вас есть де'ти? | U besh yoshda. Sizning farzandlaringiz bormi?
B Да, у меня' два сы'на. | Ha, ikki o‘g‘lim bor.
q У вас большая семья? | Нет, у меня жена и дочь. | Мне пять лет. / Очень приятно.
q А у вас есть дети? | Да, у меня два сына. | Да, я ваш сосед. / Ей пять лет.
q Сколько ей лет? | Ей пять лет. | Это моя дочь. / У неё есть брат.
v Yangi qo‘shniga kimligingizni aytyapsiz. | Я ваш новый сосед. | Это моя сестра. / Сколько вам лет?
v Singlingiz yo‘qligini aytmoqchisiz. | У меня нет сестры. | У меня есть сестра. / Моя сестра дома.
v Qo‘shnidan farzandlari borligini so‘rayapsiz. | У вас есть дети? | Вы дома? / Кто ваш друг?
story Семья' Мади'ны
s Меня' зову'т Мади'на. | Mening ismim Madina.
s У меня' больша'я семья'. | Mening oilam katta.
s Мой па'па — води'тель, а ма'ма — учи'тель. | Otam haydovchi, onam o‘qituvchi.
s У меня' есть два бра'та. | Mening ikkita ukam bor.
s У меня' нет сестры'. | Mening singlim yo‘q.
s Ба'бушка и де'душка живу'т с на'ми. | Buvim va bobom biz bilan yashaydi.
s У нас есть ко'шка Му'рка. | Bizning Murka ismli mushugimiz bor.
s Мы живём вме'сте и дру'жно. | Biz birga va ahil yashaymiz.
t У Мадины большая семья. | 2
f У Мадины есть сестра. | 5
f Папа Мадины — учитель. | 3
c Сколько братьев у Мадины? | Два | Один / Три | 4
c Кто Мурка? | Кошка | Сестра / Бабушка | 7
mod У меня' ма'ленькая семья'. | Mening oilam kichik.
mod Э'то мой муж, его' зову'т Руста'м. | Bu mening erim, ismi Rustam.
mod У нас есть сын и дочь. | O‘g‘limiz va qizimiz bor.
mod Сы'ну семь лет, до'чери три го'да. | O‘g‘lim yetti yoshda, qizim uch yoshda.
mod Мы живём вме'сте в Ташке'нте. | Biz Toshkentda birga yashaymiz.
ask У вас больша'я семья'? | Oilangiz kattami? | Да, у меня'… / Нет, у меня'…
ask У вас есть брат и'ли сестра'? | Akangiz yoki opangiz bormi? | У меня' есть… / У меня' нет…
ask Ско'лько вам лет? | Yoshingiz nechada? | Мне…
ask Кто ваш па'па? | Otangiz kim bo‘lib ishlaydi? | Мой па'па —…
ask С кем вы живёте? | Kim bilan yashaysiz? | Я живу' с…
say Telefoningizdagi oilaviy suratni oching va suratdagi har bir odam haqida bitta gap ayting.
say Suratni do‘stingizga ko‘rsatib, ruscha 5 ta gap ayting.
== coffee | Kafeda | В кафе | At the café
can kafeda buyurtma berasiz, xohlagan narsangizni so‘raysiz va hisobni to‘laysiz
w Ichimlik va taom | Еда и напитки | Food and drinks
k coffee=ко'фе, tea=чай, water=вода', soup=суп, salad=сала'т, bread=хлеб, meat=мя'со, juice=сок
w Stol atrofida | За столом | At the table
k menu=меню', bill=счёт, waiter=официа'нт, please=пожа'луйста, sugar=са'хар
+ a | tasty#tasty-ru | вку'сный | mazali | Это очень вкусный суп. | Bu juda mazali sho‘rva.
+ v | to want#want-ru | хоте'ть | xohlamoq | Хотеть — это уже полдела. | Xohlash — ishning yarmi.
+ o | without#without-ru | без | …siz | Чай без сахара, пожалуйста. | Shakarsiz choy, iltimos.
p Что вы бу'дете? | Nima buyurasiz? | What will you have?
p Я бу'ду чай. | Men choy olaman. | I’ll have tea.
p Мо'жно меню'? | Menyuni bera olasizmi? | Can I have the menu?
p Мо'жно счёт, пожа'луйста? | Hisobni bersangiz, iltimos. | The bill, please.
p Я хочу' есть. | Qornim och. | I am hungry.
p Без са'хара, пожа'луйста. | Shakarsiz, iltimos. | Without sugar, please.
p О'чень вку'сно! | Juda mazali! | Very tasty!
p Прия'тного аппети'та! | Yoqimli ishtaha! | Enjoy your meal!
snd **Что** — «shto» deb o‘qiladi, «chto» emas. **Пожа'луйста** tez aytilganda «pajalsta» bo‘ladi: **й** eshitilmaydi.
d Buyurtma | Зака'з
A Здра'вствуйте! Мо'жно меню'? | Assalomu alaykum! Menyuni bera olasizmi?
B Да, пожа'луйста. Что вы бу'дете? | Ha, marhamat. Nima buyurasiz?
A Я бу'ду суп и сала'т. | Men sho‘rva va salat olaman.
B А что вы бу'дете пить? | Nima ichasiz?
A Чай без са'хара, пожа'луйста. | Shakarsiz choy, iltimos.
B Хорошо', одну' мину'ту. | Yaxshi, bir daqiqa.
q Что вы будете? | Я буду суп. | Приятного аппетита! / Я из Ташкента.
q Что вы будете пить? | Чай, пожалуйста. | Хлеб, пожалуйста. / Счёт, пожалуйста.
q Вам чай с сахаром? | Нет, без сахара. | Да, это меню. / Очень приятно.
v Kafega kirdingiz, taomlar ro‘yxati kerak. | Можно меню, пожалуйста? | Можно счёт, пожалуйста? / Очень вкусно!
v Yoningizdagi odam ovqat boshlayapti. | Приятного аппетита! | До свидания! / Я хочу есть.
v Ovqat yoqdi. Oshpazni maqtang. | Очень вкусно! | Без сахара! / Одну минуту!
rule Я хочу' ко'фе. Мо'жно во'ду?
pic **Sehrli kalitlar.** Ikki so‘z hamma eshikni ochadi: **Я хочу'…** (xohlayman) va **Мо'жно…?** (mumkinmi?). Keyin narsaning nomi keladi. **-а** bilan tugagan so‘z og‘zini yumib, **-у** bo‘ladi: вод**а'** → во'д**у**.
st Undosh yoki **-о / -е** bilan tugasa, o‘zgarmaydi: **Я хочу' чай, суп, мя'со.**
st **-а → -у**, **-я → -ю**: **вода' → во'ду, ры'ба → ры'бу**.
st я **хочу'**, ты **хо'чешь**, он **хо'чет**, вы **хоти'те**.
st Muloyim so‘rash: **Мо'жно + narsa + пожа'луйста**.
ex Я хочу' во'ду. | Men suv xohlayman.
ex Мо'жно ры'бу, пожа'луйста? | Baliq bera olasizmi, iltimos?
ex Вы хоти'те чай и'ли ко'фе? | Choy xohlaysizmi yoki qahva?
no Я хочу вода. | Я хочу воду. | **-а** o‘rniga **-у**: **воду**.
no Я хочет чай. | Я хочу чай. | **Я** bilan — **хочу**. **Хочет** — u uchun.
g Можно ____, пожалуйста? | воду | вода / водой | Suv bera olasizmi, iltimos?
g Я ____ суп и салат. | хочу | хочет / хотите | Men sho‘rva va salat xohlayman.
g Вы ____ чай? | хотите | хочу / хочешь | Siz choy xohlaysizmi?
g Кофе ____ сахара, пожалуйста. | без | из / не | Shakarsiz qahva, iltimos.
G Я буду ____. | рыбу | рыба / рыбой | Men baliq olaman.
G Он ____ сок. | хочет | хочу / хотите | U sharbat xohlaydi.
o Можно чай без сахара, пожалуйста? | Shakarsiz choy bera olasizmi, iltimos?
o Вы хотите мясо или рыбу? | Go‘sht xohlaysizmi yoki baliq?
d Hisob | Счёт, пожа'луйста
A Всё вку'сно? | Hammasi mazalimi?
B Да, спаси'бо, о'чень вку'сно! | Ha, rahmat, juda mazali!
A Хоти'те ещё ко'фе? | Yana qahva xohlaysizmi?
B Нет, спаси'бо. Мо'жно счёт? | Yo‘q, rahmat. Hisobni bera olasizmi?
A Пожа'луйста. Вы пла'тите ка'ртой? | Marhamat. Karta bilan to‘laysizmi?
B Да, ка'ртой. | Ha, karta bilan.
q Хотите ещё кофе? | Нет, спасибо. | Да, картой. / Одну минуту.
q Вы платите картой? | Да, картой. | Да, без сахара. / Да, вкусно.
q Всё вкусно? | Да, очень вкусно! | Да, это меню. / Нет, картой.
v Ovqatlanib bo‘ldingiz, to‘lamoqchisiz. | Можно счёт, пожалуйста? | Можно меню, пожалуйста? / Что вы будете?
v Shakarsiz choy xohlaysiz. | Чай без сахара, пожалуйста. | Чай и сахар, пожалуйста. / Сахар без чая, пожалуйста.
v Do‘stingizga qorningiz ochligini aytyapsiz. | Я хочу есть. | Я хочу спать. / Очень вкусно.
story В кафе'
s Сего'дня Тиму'р и Ка'тя в кафе'. | Bugun Temur va Katya kafeda.
s Тиму'р хо'чет есть. | Temurning qorni och.
s Он бу'дет суп, мя'со и сала'т. | U sho‘rva, go‘sht va salat oladi.
s Ка'тя не хо'чет есть. | Katya ovqat yegisi kelmayapti.
s Она' бу'дет то'лько чай без са'хара. | U faqat shakarsiz choy oladi.
s Официа'нт говори'т: «Прия'тного аппети'та!» | Ofitsiant «Yoqimli ishtaha!» deydi.
s Суп о'чень вку'сный. | Sho‘rva juda mazali.
s Тепе'рь Ка'тя то'же хо'чет суп! | Endi Katya ham sho‘rva xohlayapti!
t Тимур хочет есть. | 2
f Катя пьёт чай с сахаром. | 5
t Суп вкусный. | 7
c Что будет Катя сначала? | Только чай | Суп и мясо / Салат и кофе | 5
c Что хочет Катя теперь? | Суп | Счёт / Кофе | 8
mod Здра'вствуйте! Мо'жно меню'? | Assalomu alaykum! Menyuni bera olasizmi?
mod Я о'чень хочу' есть. | Qornim juda och.
mod Я бу'ду суп, сала'т и хлеб. | Men sho‘rva, salat va non olaman.
mod И чай без са'хара, пожа'луйста. | Va shakarsiz choy, iltimos.
mod Спаси'бо, о'чень вку'сно! Мо'жно счёт? | Rahmat, juda mazali! Hisobni bera olasizmi?
ask Что вы хоти'те на обе'д? | Tushlikka nima xohlaysiz? | Я хочу'…
ask Вы пьёте чай и'ли ко'фе? | Choy ichasizmi yoki qahva? | Я пью…
ask Чай с са'харом и'ли без са'хара? | Choy shakar bilanmi yoki shakarsiz? | …, пожа'луйста.
ask Что вы не хоти'те есть? | Nima yegingiz yo‘q? | Я не хочу'…
ask Како'е ва'ше люби'мое блю'до? | Sevimli taomingiz nima? | Моё люби'мое блю'до —…
say Uyda bugungi ovqatni kafedagidek ruscha buyurtma qiling.
say Do‘stingiz bilan mijoz va ofitsiant bo‘lib o‘ynang, keyin rollarni almashtiring.
== market | Do‘konda | В магазине | At the shop
can narxini so‘raysiz, kattaroq yoki arzonrog‘ini topasiz va xarid qilasiz
w Xarid | Покупки | Shopping
k shoes=боти'нки, t-shirt=футбо'лка, jacket=ку'ртка, money=де'ньги, cheap=дешёвый, expensive=дорого'й, big=большо'й, small=ма'ленький
w Bozor | Рынок | The market
k market=ры'нок, apple=я'блоко, potato=карто'шка, tomato=помидо'р, milk=молоко'
+ n | price#price-ru | цена' | narx | Какая цена? | Narxi qancha?
+ n | thousand#thousand-ru | ты'сяча | ming | Это стоит одну тысячу. | Bu bir ming turadi.
+ n | bag#shopping-bag-ru | паке'т | paket | Вам нужен пакет? | Sizga paket kerakmi?
p Ско'лько э'то сто'ит? | Bu qancha turadi? | How much is this?
p Э'то сли'шком до'рого. | Bu juda qimmat. | It is too expensive.
p Мо'жно деше'вле? | Arzonroq bo‘ladimi? | Can it be cheaper?
p У вас есть друго'й цвет? | Boshqa rangi bormi? | Do you have another colour?
p Мо'жно приме'рить? | Kiyib ko‘rsam bo‘ladimi? | Can I try it on?
p Како'й у вас разме'р? | Razmeringiz nechanchi? | What is your size?
p Я беру'! | Olaman! | I’ll take it!
p Я про'сто смотрю'. | Shunchaki ko‘ryapman. | I am just looking.
snd **Сто'ит** (turadi, narx) — urg‘u **о** da. **Стои'т** (tik turibdi) — urg‘u **и** da. Urg‘u ma’noni o‘zgartiradi!
d Kiyim do‘konida | Ку'ртка
A Здра'вствуйте! Вам помо'чь? | Assalomu alaykum! Yordam beraymi?
B Да. Ско'лько сто'ит э'та ку'ртка? | Ha. Bu kurtka qancha turadi?
A Три ты'сячи рубле'й. | Uch ming rubl.
B Мо'жно приме'рить? | Kiyib ko‘rsam bo‘ladimi?
A Коне'чно. Како'й у вас разме'р? | Albatta. Razmeringiz nechanchi?
B Со'рок во'семь. | Qirq sakkiz.
A Вот, пожа'луйста. | Mana, marhamat.
q Сколько стоит эта куртка? | Три тысячи рублей. | Сорок восемь. / Мне двадцать лет.
q Какой у вас размер? | Сорок восемь. | Три тысячи рублей. / Да, есть.
q Вам помочь? | Нет, спасибо, я просто смотрю. | Это слишком дорого. / Моя мама дома.
v Narxini bilmoqchisiz. | Сколько это стоит? | Сколько вам лет? / Какой у вас размер?
v Kurtka yoqdi, kiyib ko‘rmoqchisiz. | Можно примерить? | Можно счёт? / Можно меню?
v Narxi baland. Sotuvchiga ayting. | Это слишком дорого. | Это очень вкусно. / Я беру!
rule Большо'й, больша'я, большо'е · Э'тот, э'та, э'то
pic **Kiyim uslubi.** Sifat ot bilan bir xil «libos» kiyadi. Erkak libosi: **-ый / -ой** (но'вый дом). Ayol libosi: **-ая** (но'вая ку'ртка). O‘rta libos: **-ое** (но'вое пальто'). Ko‘plik: **-ые** (но'вые боти'нки).
st Erkak: **э'тот большо'й** дом. Ayol: **э'та больша'я** су'мка.
st O‘rta: **э'то большо'е** я'блоко. Ko‘plik: **э'ти больши'е** боти'нки.
st Savol ham moslashadi: **како'й** разме'р? **кака'я** цена'?
st Narx: bitta narsa — **сто'ит**, ko‘p narsa — **сто'ят**: **Ско'лько сто'ят боти'нки?**
ex Э'та ку'ртка о'чень дорога'я. | Bu kurtka juda qimmat.
ex У вас есть кра'сная футбо'лка? | Qizil futbolka bormi?
ex Ско'лько сто'ят э'ти помидо'ры? | Bu pomidorlar qancha turadi?
no Это новый куртка. | Это новая куртка. | **Куртка** -а bilan tugaydi: **новая**.
no Сколько стоит эти ботинки? | Сколько стоят эти ботинки? | Ko‘plikda — **стоят**.
g Я хочу ____ футболку. | эту | этот / это | Men bu futbolkani xohlayman.
g Это очень ____ дом. | большой | большая / большое | Bu juda katta uy.
g Сколько ____ эти ботинки? | стоят | стоит / стоить | Bu tuflilar qancha turadi?
g ____ у вас размер? | Какой | Какая / Сколько | Razmeringiz nechanchi?
G Это ____ куртка. | новая | новый / новое | Bu yangi kurtka.
G Сколько ____ молоко? | стоит | стоят / стою | Sut qancha turadi?
o У вас есть красная футболка? | Qizil futbolkangiz bormi?
o Эта куртка слишком дорогая. | Bu kurtka juda qimmat.
d Bozorda savdolashish | На ры'нке
A Ско'лько сто'ят помидо'ры? | Pomidor qancha turadi?
B Сто рубле'й кило'. | Kilosi yuz rubl.
A До'рого. Мо'жно деше'вле? | Qimmat. Arzonroq bo‘ladimi?
B Для вас — во'семьдесят. | Sizga — sakson.
A Хорошо', два кило', пожа'луйста. | Yaxshi, ikki kilo, iltimos.
B Вам ну'жен паке'т? | Sizga paket kerakmi?
A Да, спаси'бо. | Ha, rahmat.
q Можно дешевле? | Хорошо, для вас — восемьдесят. | Да, два кило. / Вот ваш пакет.
q Вам нужен пакет? | Да, спасибо. | Сто рублей кило. / Нет, дешевле.
q Сколько стоят помидоры? | Сто рублей кило. | Два кило, пожалуйста. / Они красные.
v Bozorda savdolashmoqchisiz. | Можно дешевле? | Можно примерить? / Можно воду?
v Kiyim yoqdi, sotib olishga qaror qildingiz. | Я беру! | Я просто смотрю. / Слишком дорого!
v Boshqa rangdagisini so‘rayapsiz. | У вас есть другой цвет? | У вас есть дети? / Какой у вас размер?
story Но'вые боти'нки
s Сардо'р хо'чет купи'ть боти'нки. | Sardor tufli sotib olmoqchi.
s В магази'не есть кра'сные и чёрные. | Do‘konda qizil va qora tufli bor.
s Кра'сные сто'ят две ты'сячи рубле'й. | Qizili ikki ming rubl turadi.
s Чёрные сто'ят пять ты'сяч. | Qorasi besh ming turadi.
s Сардо'р говори'т: «Э'то сли'шком до'рого!» | Sardor «Bu juda qimmat!» deydi.
s Он берёт кра'сные боти'нки. | U qizil tuflini oladi.
s До'ма ма'ма смо'трит и смеётся. | Uyda onasi qarab kuladi.
s Оди'н боти'нок большо'й, а друго'й ма'ленький! | Bir poyi katta, ikkinchisi kichik!
t Чёрные ботинки стоят пять тысяч. | 4
f Сардор берёт чёрные ботинки. | 6
t Один ботинок большой. | 8
c Что хочет купить Сардор? | Ботинки | Куртку / Футболку | 1
c Сколько стоят красные ботинки? | Две тысячи рублей | Пять тысяч рублей / Сто рублей | 3
mod Здра'вствуйте! Ско'лько сто'ит э'та футбо'лка? | Assalomu alaykum! Bu futbolka qancha turadi?
mod А у вас есть друго'й цвет? | Boshqa rangi bormi?
mod Я хочу' си'нюю футбо'лку. | Men ko‘k futbolka xohlayman.
mod Э'то до'рого. Мо'жно деше'вле? | Bu qimmat. Arzonroq bo‘ladimi?
mod Хорошо', я беру'! Спаси'бо! | Yaxshi, olaman! Rahmat!
ask Где вы покупа'ете проду'кты? | Oziq-ovqatni qayerdan sotib olasiz? | Я покупа'ю проду'кты…
ask Ско'лько сто'ит ваш телефо'н? | Telefoningiz qancha turadi? | Он сто'ит…
ask Како'й ваш люби'мый цвет? | Sevimli rangingiz qaysi? | Мой люби'мый цвет —…
ask Что сейча'с до'рого? | Hozir nima qimmat? | Сейча'с до'рого сто'ит…
ask Что вы хоти'те купи'ть? | Nima sotib olmoqchisiz? | Я хочу' купи'ть…
say Uyingizdagi 5 ta narsani «soting»: nomini, rangini va narxini ruscha ayting.
say Bozorda yoki do‘konda bitta narsaning narxini ruscha so‘rab ko‘ring.
== clock | Mening kunim | Мой день | My day
can kun tartibingizni va vaqtni aytib berasiz
w Kun | День | The day
k morning=у'тро, evening=ве'чер, today=сего'дня, always=всегда', sometimes=иногда', never=никогда', early=ра'но, late=по'здно
w Ishlar | Дела | Things to do
k have-breakfast=за'втракать, have-lunch=обе'дать, have-dinner=у'жинать, clean=убира'ть, rest=отдыха'ть, cook=гото'вить
+ v | to work#work-ru | рабо'тать | ishlamoq | Я люблю работать утром. | Men ertalab ishlashni yaxshi ko‘raman.
+ v | to live#live-ru | жить | yashamoq | Хорошо жить в центре города. | Shahar markazida yashash yaxshi.
p Кото'рый час? | Soat necha? | What time is it?
p Сейча'с семь часо'в. | Hozir soat yetti. | It is seven o’clock.
p Во ско'лько вы встаёте? | Soat nechada turasiz? | What time do you get up?
p Я встаю' в шесть часо'в. | Men soat oltida turaman. | I get up at six.
p Чем вы занима'етесь? | Nima ish qilasiz? | What do you do?
p Я рабо'таю в о'фисе. | Men ofisda ishlayman. | I work in an office.
p Я сейча'с за'нят. | Hozir bandman. (erkak) | I am busy now. (man)
p Уви'димся ве'чером! | Kechqurun ko‘rishamiz! | See you in the evening!
snd **Сего'дня** — «sivodnya»: **г** bu yerda **v** bo‘lib o‘qiladi. **Сейча'с** tez gapda «shchas» bo‘ladi.
d Ish va o‘qish | Чем вы занима'етесь?
A Чем вы занима'етесь? | Nima ish qilasiz?
B Я рабо'таю в о'фисе. А вы? | Men ofisda ishlayman. Siz-chi?
A Я учу'сь в университе'те. | Men universitetda o‘qiyman.
B Во ско'лько вы встаёте? | Soat nechada turasiz?
A Я встаю' в шесть часо'в. | Men soat oltida turaman.
B Так ра'но! А я в во'семь. | Shunchalik ertami! Men esa sakkizda.
q Во сколько вы встаёте? | В шесть часов. | Шесть рублей. / Мне шесть лет.
q Чем вы занимаетесь? | Я учусь в университете. | Я встаю рано. / Сейчас семь часов.
q Который час? | Сейчас семь часов. | В семь часов. / Мне семь лет.
v Soatni bilmoqchisiz. | Который час? | Сколько вам лет? / Сколько это стоит?
v Telefonda gaplasha olmaysiz: ishingiz bor (erkak kishisiz). | Я сейчас занят. | Я сейчас дома. / Увидимся вечером!
v Suhbatdoshingiz kasbini so‘rayapsiz. | Чем вы занимаетесь? | Который час? / Откуда вы?
rule Я рабо'таю, ты рабо'таешь, он рабо'тает
pic **Vagon almashtirish.** Fe’l boshi — lokomotiv: рабо'та-. Oxiriga har kishi **o‘z vagonini** ulaydi: я **-ю**, ты **-ешь**, он **-ет**, мы **-ем**, вы **-ете**, они **-ют**. Lokomotiv o‘zgarmaydi.
st я рабо'та**ю**, ты рабо'та**ешь**, он / она' рабо'та**ет**.
st мы рабо'та**ем**, вы рабо'та**ете**, они' рабо'та**ют**.
st Ikkinchi xil vagon: говори'ть — я говор**ю'**, ты говор**и'шь**, он говор**и'т**, они' говор**я'т**.
st Vaqt: **в** + soat: **в семь часо'в**. Kun qismi: **у'тром, днём, ве'чером, но'чью**.
ex Я за'втракаю в семь. | Men yettida nonushta qilaman.
ex Ма'ма рабо'тает в шко'ле. | Onam maktabda ishlaydi.
ex Вы говори'те по-ру'сски? | Siz ruscha gapirasizmi?
no Я работать в офисе. | Я работаю в офисе. | **Работать** — lug‘at shakli. **Я** bilan — **работаю**.
no Она работаю вечером. | Она работает вечером. | **Она** vagoni — **-ет**.
g Мой брат ____ в банке. | работает | работаю / работать | Akam bankda ishlaydi.
g Я ____ по-русски. | говорю | говорит / говорить | Men ruscha gapiraman.
g Мы ____ в час. | обедаем | обедаю / обедает | Biz soat birda tushlik qilamiz.
g Вы ____ в субботу? | работаете | работаешь / работает | Shanba kuni ishlaysizmi?
G Они ____ дома. | ужинают | ужинаю / ужинаем | Ular uyda kechki ovqat yeyishadi.
G Ты ____ сегодня? | работаешь | работаете / работаю | Sen bugun ishlaysanmi?
o Я всегда завтракаю дома. | Men doim uyda nonushta qilaman.
o Во сколько вы ужинаете? | Soat nechada kechki ovqat yeysiz?
d Uchrashuv vaqti | Когда' ты свобо'ден?
A Приве'т! Ты сего'дня рабо'таешь? | Salom! Bugun ishlaysanmi?
B Да, я рабо'таю до шести'. | Ha, oltigacha ishlayman.
A А ве'чером? | Kechqurun-chi?
B Ве'чером я отдыха'ю. | Kechqurun dam olaman.
A Отли'чно! Уви'димся в семь? | Zo‘r! Yettida ko‘rishamizmi?
B Хорошо', до ве'чера! | Yaxshi, kechqurungacha!
q Ты сегодня работаешь? | Да, до шести. | Да, в банке есть. / Шесть часов утра.
q Что ты делаешь вечером? | Вечером я отдыхаю. | Я встаю рано. / Сейчас вечер.
q Увидимся в семь? | Хорошо, до вечера! | Сейчас семь часов. / Мне семь лет.
v Do‘stingiz bilan kechqurun ko‘rishishga kelishdingiz, xayrlashyapsiz. | Увидимся вечером! | Доброе утро! / Который час?
v Soat oltida turishingizni aytyapsiz. | Я встаю в шесть часов. | Сейчас шесть часов. / Мне шесть лет.
v Do‘stingiz bugun ishlashini bilmoqchisiz. | Ты сегодня работаешь? | Ты сегодня голодный? / Ты откуда?
story День Ази'за
s Ази'з встаёт в пять часо'в. | Aziz soat beshda turadi.
s Он рабо'тает в кафе'. | U kafeda ishlaydi.
s У'тром он гото'вит за'втрак для госте'й. | Ertalab u mehmonlarga nonushta tayyorlaydi.
s Он всегда' обе'дает по'здно. | U doim kech tushlik qiladi.
s В четы'ре часа' Ази'з идёт домо'й. | Soat to‘rtda Aziz uyga ketadi.
s До'ма гото'вит его' жена'. | Uyda xotini ovqat pishiradi.
s Ве'чером они' у'жинают вме'сте. | Kechqurun ular birga ovqatlanishadi.
s В де'вять часо'в Ази'з уже' спит. | Soat to‘qqizda Aziz allaqachon uxlaydi.
t Азиз работает в кафе. | 2
f Азиз обедает рано. | 4
f Дома готовит Азиз. | 6
c Во сколько Азиз встаёт? | В пять часов | В девять часов / В четыре часа | 1
c Что они делают вечером вместе? | Ужинают | Завтракают / Работают | 7
mod Я встаю' в семь часо'в. | Men soat yettida turaman.
mod Пото'м я за'втракаю и иду' на рабо'ту. | Keyin nonushta qilib, ishga boraman.
mod Я рабо'таю в ба'нке. | Men bankda ishlayman.
mod В час я обе'даю. | Soat birda tushlik qilaman.
mod Ве'чером я гото'влю у'жин и отдыха'ю. | Kechqurun ovqat pishiraman va dam olaman.
mod Я иногда' чита'ю. | Ba’zan kitob o‘qiyman.
ask Во ско'лько вы встаёте? | Soat nechada turasiz? | Я встаю' в…
ask Что вы де'лаете у'тром? | Ertalab nima qilasiz? | У'тром я…
ask Где вы рабо'таете и'ли у'читесь? | Qayerda ishlaysiz yoki o‘qiysiz? | Я рабо'таю… / Я учу'сь…
ask Когда' вы отдыха'ете? | Qachon dam olasiz? | Я отдыха'ю…
ask Во ско'лько вы у'жинаете? | Soat nechada kechki ovqat yeysiz? | Я у'жинаю в…
say Kun davomida har ish oldidan ruscha ayting: «Я за'втракаю», «Я рабо'таю», «Я отдыха'ю».
say Kun tartibingizni soatlari bilan 6 ta gapda aytib, telefoningizga yozib oling va eshiting.
== map | Shaharda | В городе | In the city
can yo‘l so‘raysiz, tushuntirganda tushunasiz va taksi chaqirasiz
w Joylar | Места | Places
k street=у'лица, bank=банк, pharmacy=апте'ка, hospital=больни'ца, museum=музе'й, bridge=мост, library=библиоте'ка, bus=авто'бус
w Yo‘nalish | Направление | Directions
k map=ка'рта, taxi=такси', traffic-lights=светофо'р, road=доро'га
+ adv | straight ahead#straight-ru | пря'мо | to‘g‘riga | Идите прямо, потом направо. | To‘g‘riga yuring, keyin o‘ngga.
+ adv | to the right#to-the-right-ru | напра'во | o‘ngga | Здесь идите направо. | Bu yerda o‘ngga yuring.
+ adv | to the left#to-the-left-ru | нале'во | chapga | Потом идите налево. | Keyin chapga yuring.
+ adv | far away#far-away-ru | далеко' | uzoq | Это не очень далеко. | Bu uncha uzoq emas.
p Извини'те, где метро'? | Kechirasiz, metro qayerda? | Excuse me, where is the metro?
p Как дойти' до музе'я? | Muzeyga qanday borsam bo‘ladi? | How do I get to the museum?
p Иди'те пря'мо. | To‘g‘riga yuring. | Go straight ahead.
p Пото'м напра'во. | Keyin o‘ngga. | Then to the right.
p Э'то далеко'? | Bu uzoqmi? | Is it far?
p Э'то ря'дом. | Bu yaqin. | It is near.
p Я не понима'ю. | Tushunmayapman. | I don’t understand.
p Повтори'те, пожа'луйста. | Iltimos, qaytaring. | Please repeat.
snd **Где** — «gde», boshida unli qo‘shmang: «igde» emas. **Извини'те** — yo‘ldagi har qanday savolning eshigi: avval shuni ayting.
d Yo‘l so‘rash | Где музе'й?
A Извини'те, как дойти' до музе'я? | Kechirasiz, muzeyga qanday borsam bo‘ladi?
B Иди'те пря'мо, пото'м напра'во. | To‘g‘riga yuring, keyin o‘ngga.
A Э'то далеко'? | Bu uzoqmi?
B Нет, пять мину'т пешко'м. | Yo‘q, piyoda besh daqiqa.
A Повтори'те, пожа'луйста. Напра'во? | Iltimos, qaytaring. O‘nggami?
B Да, у светофо'ра напра'во. | Ha, svetofor oldida o‘ngga.
A Спаси'бо большо'е! | Katta rahmat!
q Это далеко? | Нет, пять минут пешком. | Нет, это не музей. / Да, пять рублей.
q Как дойти до музея? | Идите прямо, потом направо. | Музей очень красивый. / Я иду домой.
q Извините, где метро? | Метро рядом, за банком. | Я не хочу метро. / Метро большое.
v Ko‘chada notanish odamdan yo‘l so‘ramoqchisiz. Qanday boshlaysiz? | Извините, как дойти до метро? | Пока, где метро? / Я беру метро.
v Suhbatdosh juda tez gapirdi. | Повторите, пожалуйста. | Приятного аппетита! / Идите прямо.
v Hech narsa tushunmadingiz. | Я не понимаю. | Я не хочу. / Это рядом.
rule Где? — в го'роде. Куда'? — в го'род.
pic **Nuqta va strelka.** **Где?** (qayerda) — xaritadagi **nuqta**: joy oxiriga yumshoq **-е** qo‘nadi: в шко'л**е**. **Куда'?** (qayerga) — **strelka** →: xuddi «хочу» dagidek: в шко'л**у**. Turibsizmi — nuqta. Ketyapsizmi — strelka.
st **Где?** в / на + **-е**: **в ба'нке, в шко'ле, на у'лице**.
st **Куда'?** в / на + **-а → -у**, erkak so‘z o‘zgarmaydi: **в банк, в шко'лу**.
st **Я в…** (nuqta) — **Я иду' в…** (strelka).
st Ko‘p joyda **в**; ochiq joy va tadbirda **на**: **на у'лице, на ры'нке, на рабо'те**.
ex Я в апте'ке. | Men dorixonadaman.
ex Я иду' в апте'ку. | Men dorixonaga ketyapman.
ex Ма'ма на рабо'те. | Onam ishda.
no Я иду в школе. | Я иду в школу. | Strelka → **в школу**.
no Я сейчас в банк. | Я сейчас в банке. | Nuqta: **в банке**.
g Я живу в ____. | Ташкенте | Ташкент / Ташкента | Men Toshkentda yashayman.
g Мы идём в ____. | библиотеку | библиотеке / библиотека | Biz kutubxonaga ketyapmiz.
g ____ вы идёте? — В музей. | Куда | Где / Кто | Qayerga ketyapsiz? — Muzeyga.
g Папа сейчас на ____. | работе | работу / работа | Otam hozir ishda.
G Дети сейчас в ____. | школе | школу / школа | Bolalar hozir maktabda.
G ____ ты сейчас? — Дома. | Где | Куда / Откуда | Hozir qayerdasan? — Uydaman.
o Мой дом на этой улице. | Uyim shu ko‘chada.
o Извините, где здесь банк? | Kechirasiz, bu yerda bank qayerda?
d Taksida | Такси'
A До'брый день! Куда' е'дем? | Xayrli kun! Qayerga boramiz?
B До'брый день! На вокза'л, пожа'луйста. | Xayrli kun! Vokzalga, iltimos.
A Вы спеши'те? | Shoshyapsizmi?
B Да, мой по'езд в пять часо'в. | Ha, poyezdim soat beshda.
A Хорошо', бу'дем че'рез де'сять мину'т. | Yaxshi, o‘n daqiqada yetamiz.
B Останови'те здесь, пожа'луйста. Спаси'бо! | Shu yerda to‘xtating, iltimos. Rahmat!
q Куда едем? | На вокзал, пожалуйста. | Я на вокзале. / В пять часов.
q Вы спешите? | Да, мой поезд в пять. | Да, это рядом. / Нет, на вокзал.
q Когда мы будем на вокзале? | Через десять минут. | Десять рублей. / На поезде.
v Taksi haydovchisidan to‘xtashni so‘rayapsiz. | Остановите здесь, пожалуйста. | Повторите ещё, пожалуйста. / Идите прямо, пожалуйста.
v Muzey yaqin yoki uzoqligini bilmoqchisiz. | Это далеко? | Это дорого? / Это вкусно?
v Haydovchiga vokzalga borishni aytyapsiz. | На вокзал, пожалуйста. | С вокзала, пожалуйста. / Вокзал, до свидания.
story Где гости'ница?
s Фарру'х — тури'ст, он в Москве'. | Farrux sayyoh, u Moskvada.
s Он не зна'ет, где его' гости'ница. | U mehmonxonasi qayerdaligini bilmaydi.
s Он идёт пря'мо, пото'м нале'во. | U to‘g‘riga yuradi, keyin chapga.
s Там банк, апте'ка и большо'й мост. | U yerda bank, dorixona va katta ko‘prik bor.
s Он спра'шивает: «Извини'те, где гости'ница „Звезда'“?» | U «Kechirasiz, „Zvezda“ mehmonxonasi qayerda?» deb so‘raydi.
s Же'нщина смо'трит и улыба'ется. | Ayol qarab jilmayadi.
s «Молодо'й челове'к, вы стои'те пе'ред ней!» | «Yigitcha, siz uning oldida turibsiz!»
s Фарру'х смеётся и говори'т: «Спаси'бо большо'е!» | Farrux kuladi va «Katta rahmat!» deydi.
t Фаррух сейчас в Москве. | 1
f Фаррух знает, где гостиница. | 2
t Гостиница была рядом. | 7
c Что ищет Фаррух? | Гостиницу | Аптеку / Мост | 5
c Кто помогает Фарруху? | Женщина | Врач / Друг | 6
mod Я живу' в Ташке'нте, на у'лице Навои'. | Men Toshkentda, Navoiy ko‘chasida yashayman.
mod Ря'дом есть апте'ка и библиоте'ка. | Yaqinda dorixona va kutubxona bor.
mod Метро' недалеко', де'сять мину'т пешко'м. | Metro uzoq emas, piyoda o‘n daqiqa.
mod Иди'те пря'мо, пото'м нале'во. | To‘g‘riga yuring, keyin chapga.
mod Мой дом большо'й и бе'лый. | Uyim katta va oq.
ask Где вы живёте? | Qayerda yashaysiz? | Я живу' в…
ask Что есть ря'дом с ва'шим до'мом? | Uyingiz yonida nima bor? | Ря'дом есть…
ask Куда' вы идёте за'втра? | Ertaga qayerga borasiz? | За'втра я иду' в…
ask Как дойти' до ва'шего до'ма? | Uyingizga qanday borsa bo‘ladi? | Иди'те пря'мо, пото'м…
ask Вы е'здите на авто'бусе и'ли на такси'? | Avtobusda yurasizmi yoki taksida? | Я е'зжу на…
say Uydan do‘kongacha yuring va yo‘lni ruscha tushuntirib boring: пря'мо, напра'во, нале'во.
say Do‘stingizga uyingizga qanday kelishni ruscha ovozli xabar bilan tushuntiring.
== guitar | Bo‘sh vaqtim | Свободное время | Free time
can nimani yoqtirishingizni aytasiz va do‘stingizni biror joyga taklif qilasiz
w Mashg‘ulotlar | Занятия | Activities
k music=му'зыка, film=фильм, football=футбо'л, book=кни'га, read=чита'ть, dance=танцева'ть, swim=пла'вать, play=игра'ть
w Birga boramiz | Идём вместе | Let’s go together
k concert=конце'рт, cinema=кинотеа'тр, ticket=биле'т, boring=ску'чный, travel=путеше'ствовать
+ a | interesting#interesting-ru | интере'сный | qiziqarli | Какой интересный фильм! | Qanday qiziqarli film!
+ ph | free time#free-time-ru | свобо'дное вре'мя | bo‘sh vaqt | В свободное время я читаю. | Bo‘sh vaqtimda kitob o‘qiyman.
+ v | to like, to love#love-ru | люби'ть | yaxshi ko‘rmoq | Как не любить лето! | Yozni sevmay bo‘ladimi!
p Что вы лю'бите де'лать? | Nima qilishni yaxshi ko‘rasiz? | What do you like doing?
p Я люблю' чита'ть. | Men kitob o‘qishni yaxshi ko‘raman. | I like reading.
p Мне нра'вится э'та пе'сня. | Menga bu qo‘shiq yoqadi. | I like this song.
p Мне не нра'вится футбо'л. | Menga futbol yoqmaydi. | I don’t like football.
p Пойдём в кино'! | Kinoga boramiz! | Let’s go to the cinema!
p С удово'льствием! | Jon deb! | With pleasure!
p К сожале'нию, я не могу'. | Afsuski, bora olmayman. | Unfortunately I can’t.
p Дава'й в друго'й раз. | Kel, boshqa safar. | Let’s do it another time.
snd **Нра'вится** — oxiri «-tsa» deb o‘qiladi: «nravitsa». Shuning kabi: **занима'ться** — «zanimatsa».
d Qiziqishlar | Что ты лю'бишь?
A Что ты лю'бишь де'лать в свобо'дное вре'мя? | Bo‘sh vaqtingda nima qilishni yaxshi ko‘rasan?
B Я люблю' чита'ть и слу'шать му'зыку. | Kitob o‘qish va musiqa tinglashni yaxshi ko‘raman.
A А тебе' нра'вится футбо'л? | Senga futbol yoqadimi?
B Нет, не о'чень. А тебе'? | Yo‘q, unchalik emas. Senga-chi?
A Мне о'чень нра'вится! Я игра'ю ка'ждую суббо'ту. | Menga juda yoqadi! Har shanba o‘ynayman.
B Здо'рово! | Zo‘r!
q Что ты любишь делать? | Я люблю читать. | Я иду в школу. / У меня есть книга.
q Тебе нравится футбол? | Нет, не очень. | Нет, в субботу. / Да, это мяч.
q Когда ты играешь в футбол? | Каждую субботу. | С удовольствием! / Очень нравится.
v Sizga bu film yoqdi. Do‘stingizga ayting. | Мне нравится этот фильм. | Мне не нравится этот фильм. / Это мой фильм.
v Suhbatdoshingiz bo‘sh vaqtida nima qilishini so‘rayapsiz. | Что вы любите делать? | Что вы будете пить? / Чем вы платите?
v Futbol sizga yoqmaydi. | Мне не нравится футбол. | Я люблю футбол. / Футбол в субботу.
rule Я люблю' чита'ть. Мне нра'вится му'зыка.
pic **Ikki yurak.** **Я люблю'** — yurak **mendan** chiqadi: men sevaman. **Мне нра'вится** — narsa yuragimga **tegadi**: menga yoqadi. Shuning uchun **я** emas, **мне** bo‘ladi — xuddi o‘zbekcha «menga» kabi!
st **люби'ть + ish** (-ть): **Я люблю' танцева'ть. Он лю'бит чита'ть.**
st я **люблю'**, ты **лю'бишь**, он **лю'бит**, вы **лю'бите**.
st **мне, тебе', ему', ей, вам + нра'вится + narsa**: **Мне нра'вится фильм.** Ko‘p narsa — **нра'вятся**.
st O‘yin: **игра'ть в** футбо'л. Asbob: **игра'ть на** гита'ре.
ex Она' лю'бит гото'вить. | U ovqat pishirishni yaxshi ko‘radi.
ex Тебе' нра'вится э'тот го'род? | Senga bu shahar yoqadimi?
ex Мой брат игра'ет на гита'ре. | Akam gitara chaladi.
no Я нравится музыка. | Мне нравится музыка. | «Menga» — **мне**.
no Я люблю читаю. | Я люблю читать. | **Люблю** dan keyin fe’l **-ть** bilan turadi.
g Я люблю ____ в футбол. | играть | играю / играет | Men futbol o‘ynashni yaxshi ko‘raman.
g ____ нравится эта песня. | Мне | Я / Меня | Menga bu qo‘shiq yoqadi.
g Он играет ____ гитаре. | на | в / с | U gitara chaladi.
g Вы ____ кофе? | любите | люблю / любит | Siz qahvani yaxshi ko‘rasizmi?
G ____ нравится Ташкент? — Да, очень. | Вам | Вы / Вас | Sizga Toshkent yoqadimi? — Ha, juda.
G Она любит ____. | танцевать | танцует / танцую | U raqs tushishni yaxshi ko‘radi.
o Мой друг любит играть в футбол. | Do‘stim futbol o‘ynashni yaxshi ko‘radi.
o Тебе нравится этот фильм? | Senga bu film yoqadimi?
d Kinoga taklif | Пойдём в кино'!
A Приве'т! Ты свобо'дна в суббо'ту? | Salom! Shanba kuni bo‘shmisan? (qiz bolaga)
B Да, а что? | Ha, nima edi?
A Пойдём в кино'! Идёт но'вый фильм. | Kinoga boramiz! Yangi film ketyapti.
B С удово'льствием! Во ско'лько? | Jon deb! Soat nechada?
A В шесть. Я куплю' биле'ты. | Oltida. Chiptalarni men olaman.
B Отли'чно, до суббо'ты! | Zo‘r, shanbagacha!
q Пойдём в кино! | С удовольствием! | Мне двадцать лет. / Это кино.
q Ты свободна в субботу? | Да, а что? | Суббота завтра. / Да, это билет.
q Во сколько фильм? | В шесть часов. | Шесть билетов. / Новый фильм.
v Do‘stingizni konsertga taklif qilyapsiz. | Пойдём на концерт! | Я на концерте. / Мне не нравится концерт.
v Taklif qilishdi, lekin bora olmaysiz. | К сожалению, я не могу. | С удовольствием! / Очень приятно!
v Taklifga xursand bo‘lib rozi bo‘lyapsiz. | С удовольствием! | Давай в другой раз. / Я сейчас занят.
story Вы'бор
s Лайло' лю'бит му'зыку, а её муж лю'бит футбо'л. | Laylo musiqani, eri esa futbolni yaxshi ko‘radi.
s В суббо'ту в го'роде конце'рт и матч. | Shanba kuni shaharda konsert va o‘yin bor.
s «Пойдём на конце'рт!» — говори'т Лайло'. | «Konsertga boramiz!» deydi Laylo.
s «Пойдём на футбо'л!» — говори'т её муж. | «Futbolga boramiz!» deydi eri.
s Они' до'лго ду'мают. | Ular uzoq o‘ylashadi.
s Ве'чером они' сидя'т до'ма и смо'трят телеви'зор. | Kechqurun ular uyda televizor ko‘rib o‘tirishadi.
s По телеви'зору иду'т футбо'л и конце'рт. | Televizorda futbol ham, konsert ham ketyapti.
s Им о'чень нра'вится э'тот ве'чер! | Bu oqshom ularga juda yoqyapti!
t Лайло любит музыку. | 1
f Вечером они идут на концерт. | 6
t Им нравится этот вечер. | 8
c Что любит муж Лайло? | Футбол | Музыку / Кино | 1
c Где они вечером? | Дома | На матче / На концерте | 6
mod В свобо'дное вре'мя я люблю' гуля'ть. | Bo‘sh vaqtimda sayr qilishni yaxshi ko‘raman.
mod Мне нра'вится му'зыка и кино'. | Menga musiqa va kino yoqadi.
mod Я не о'чень люблю' футбо'л. | Futbolni unchalik yoqtirmayman.
mod В суббо'ту я игра'ю в ша'хматы с бра'том. | Shanba kuni akam bilan shaxmat o‘ynayman.
mod А что лю'бите вы? Пойдём в кино'! | Siz-chi, nimani yoqtirasiz? Kinoga boramiz!
ask Что вы лю'бите де'лать в свобо'дное вре'мя? | Bo‘sh vaqtingizda nima qilishni yaxshi ko‘rasiz? | Я люблю'…
ask Кака'я му'зыка вам нра'вится? | Sizga qanday musiqa yoqadi? | Мне нра'вится…
ask Что вам не нра'вится? | Sizga nima yoqmaydi? | Мне не нра'вится…
ask Вы игра'ете в футбо'л? | Futbol o‘ynaysizmi? | Да, я… / Нет, я…
ask Куда' вы хоти'те пойти' в суббо'ту? | Shanba kuni qayerga bormoqchisiz? | Я хочу' пойти' в…
say Yoqtirgan 5 ta va yoqtirmagan 3 ta narsangizni ruscha ayting.
say Do‘stingizni ruscha biror joyga taklif qiling. U rozi bo‘lsin yoki rad etsin.
== calendar | Kecha va ertaga | Вчера и завтра | Yesterday and tomorrow
can kecha nima qilganingizni va ertaga nima qilishingizni aytib berasiz
w Vaqt | Время | Time
k yesterday=вчера', tomorrow=за'втра, weekend=выходны'е, spring=весна', summer=ле'то
+ n | week#week-ru | неде'ля | hafta | Одна неделя — это семь дней. | Bir hafta — yetti kun.
+ n | month#month-ru | ме'сяц | oy | Май — тёплый месяц. | May — iliq oy.
+ n | year#year-ru | год | yil | Это был хороший год. | Bu yaxshi yil bo‘ldi.
w Voqealar | События | Events
k party=вечери'нка, present=пода'рок, guest=гость, buy=покупа'ть, help=помога'ть, sea=мо'ре
+ adv | already#already-ru | уже' | allaqachon | Я уже дома. | Men allaqachon uydaman.
+ adv | then, after that#then-ru | пото'м | keyin | Сначала работа, потом отдых. | Avval ish, keyin dam.
p Что ты де'лал вчера'? | Kecha nima qilding? (erkakka) | What did you do yesterday?
p Я был до'ма. | Men uyda edim. (erkak) | I was at home. (man)
p Я была' на рабо'те. | Men ishda edim. (ayol) | I was at work. (woman)
p Как прошли' выходны'е? | Dam olish kunlari qanday o‘tdi? | How was the weekend?
p Бы'ло о'чень ве'село! | Juda quvnoq bo‘ldi! | It was great fun!
p Что ты бу'дешь де'лать за'втра? | Ertaga nima qilasan? | What will you do tomorrow?
p За'втра я бу'ду отдыха'ть. | Ertaga dam olaman. | Tomorrow I will rest.
p Хоро'ших выходны'х! | Dam olish kunlari yaxshi o‘tsin! | Have a good weekend!
snd **Что ты де'лал?** — so‘zlarni qo‘shib ayting: «shtotidelal». Qizlar uchun oxirida **-а** aniq eshitilsin: **была', де'лала**.
d Dushanba suhbati | Как прошли' выходны'е?
A Приве'т! Как прошли' выходны'е? | Salom! Dam olish kunlari qanday o‘tdi?
B Отли'чно! Я был на мо'ре. | Zo‘r! Dengizda edim.
A Здо'рово! Что ты там де'лал? | Zo‘r-ku! U yerda nima qilding?
B Я мно'го пла'вал и отдыха'л. А ты? | Ko‘p suzdim va dam oldim. Sen-chi?
A А я была' до'ма. Я убира'ла и гото'вила. | Men uyda edim. Uy yig‘ishtirdim va ovqat pishirdim.
B Понима'ю! | Tushunaman!
q Как прошли выходные? | Отлично! Я был на море. | Отлично! Я буду на море. / Выходные завтра.
q Что ты там делал? | Я много плавал. | Завтра я буду плавать. / Там есть море.
q Где ты была вчера? | Я была дома. | Я иду домой. / Я буду дома.
v Do‘stingiz dam olishdan qaytdi. Hol-ahvol so‘rang. | Как прошли выходные? | Как вас зовут? / Хороших выходных!
v Juma kuni hamkasblar bilan xayrlashyapsiz. | Хороших выходных! | Доброе утро! / Как прошли выходные?
v Bayram sizga juda yoqdi. | Было очень весело! | Было очень скучно! / Будет очень весело!
rule Я рабо'тал, рабо'тала · Я бу'ду рабо'тать
pic **Orqaga va oldinga tugmalari.** ← **Kecha:** -ть ni olib tashlang, erkak **-л**, ayol **-ла**, ko‘plik **-ли** qo‘ying. → **Ertaga:** oldiga **бу'ду** qo‘ying, fe’l o‘zgarmaydi. Kim ekani muhim: kecha — erkak yoki ayol, ertaga — men yoki sen.
st ← Erkak: **он рабо'тал**. Ayol: **она' рабо'тала**. Ko‘plik va «вы»: **рабо'тали**.
st ← Bo‘lmoq: **был, была', бы'ли**: **Я был до'ма.**
st → **я бу'ду, ты бу'дешь, он бу'дет, мы бу'дем, вы бу'дете, они' бу'дут + -ть**.
st Belgilar: **вчера', уже'** ← — **за'втра, пото'м** →.
ex Вчера' она' гото'вила плов. | Kecha u osh pishirdi.
ex Мы бы'ли в кино'. | Biz kinoda edik.
ex За'втра мы бу'дем рабо'тать. | Ertaga ishlaymiz.
no Анна работал вчера. | Анна работала вчера. | Ayol kishi: **-ла**.
no Завтра я буду работаю. | Завтра я буду работать. | **Буду** dan keyin fe’l **-ть** bilan.
g Вчера мой папа ____ в офисе. | работал | работала / работать | Kecha otam ofisda ishladi.
g Завтра мы ____ отдыхать. | будем | были / буду | Ertaga dam olamiz.
g Вчера Лола ____ дома. | была | был / будет | Kecha Lola uyda edi.
g Завтра я буду ____ в футбол. | играть | играю / играл | Ertaga futbol o‘ynayman.
G Вчера они ____ телевизор. | смотрели | смотрел / смотреть | Kecha ular televizor ko‘rishdi.
G Что ты ____ делать завтра? | будешь | был / будет | Ertaga nima qilasan?
o Вчера мы были на концерте. | Kecha biz konsertda edik.
o Завтра я буду помогать маме. | Ertaga onamga yordam beraman.
d Ertangi reja | Пла'ны на за'втра
A Что ты бу'дешь де'лать за'втра? | Ertaga nima qilasan?
B У'тром я бу'ду рабо'тать. | Ertalab ishlayman.
A А ве'чером? | Kechqurun-chi?
B Ве'чером у меня' го'сти. Приходи' и ты! | Kechqurun mehmonlarim bor. Sen ham kel!
A Спаси'бо, с удово'льствием! | Rahmat, jon deb!
B Отли'чно! Жду тебя' в семь. | Zo‘r! Seni yettida kutaman.
q Что ты будешь делать завтра? | Утром я буду работать. | Утром я работал. / Завтра среда.
q Приходи завтра в гости! | Спасибо, с удовольствием! | Спасибо, было весело. / Гости вчера.
q А что ты делала вчера вечером? | Я смотрела фильм. | Я буду смотреть фильм. / Вечером в семь.
v Ertaga dam olishingizni aytyapsiz. | Завтра я буду отдыхать. | Вчера я отдыхал. / Я уже отдыхаю.
v Do‘stingizni uyingizga chaqiryapsiz. | Приходи в гости! | Идите прямо! / Будь дома!
v Kecha uyda bo‘lganingizni aytyapsiz (erkak kishisiz). | Вчера я был дома. | Завтра я буду дома. / Вчера я была дома.
story День рожде'ния
s Вчера' у Руста'ма был день рожде'ния. | Kecha Rustamning tug‘ilgan kuni edi.
s У'тром он ждал звонки', но телефо'н молча'л. | Ertalab u qo‘ng‘iroqlarni kutdi, lekin telefon jim edi.
s Днём он рабо'тал и был гру'стный. | Kunduzi u ishladi va xafa edi.
s Ве'чером он пришёл домо'й. | Kechqurun u uyga keldi.
s До'ма бы'ло темно' и ти'хо. | Uy qorong‘i va jimjit edi.
s Вдруг все закрича'ли: «Поздравля'ем!» | Birdan hamma «Tabriklaymiz!» deb baqirdi.
s Там бы'ли роди'тели, друзья' и большо'й торт. | U yerda ota-onasi, do‘stlari va katta tort bor edi.
s Руста'м сказа'л: «Э'то был лу'чший день!» | Rustam «Bu eng yaxshi kun bo‘ldi!» dedi.
t Вчера у Рустама был день рождения. | 1
f Утром ему много звонили. | 2
t Дома были друзья. | 7
c Какой был Рустам днём? | Грустный | Весёлый / Больной | 3
c Когда он пришёл домой? | Вечером | Утром / Днём | 4
mod Вчера' я был на рабо'те. | Kecha ishda edim.
mod Ве'чером я гото'вил у'жин и смотре'л фильм. | Kechqurun ovqat pishirdim va film ko‘rdim.
mod Сего'дня я учу' ру'сский язы'к. | Bugun rus tilini o‘rganyapman.
mod За'втра я бу'ду отдыха'ть. | Ertaga dam olaman.
mod Мы с друзья'ми бу'дем игра'ть в футбо'л. | Do‘stlarim bilan futbol o‘ynaymiz.
mod Бу'дет ве'село! | Quvnoq bo‘ladi!
ask Что вы де'лали вчера'? | Kecha nima qildingiz? | Вчера' я…
ask Где вы бы'ли ле'том? | Yozda qayerda bo‘ldingiz? | Ле'том я был… / была'…
ask Как прошли' ва'ши выходны'е? | Dam olish kunlaringiz qanday o‘tdi? | Хорошо'! Я…
ask Что вы бу'дете де'лать за'втра? | Ertaga nima qilasiz? | За'втра я бу'ду…
ask Что вы бу'дете де'лать че'рез год? | Bir yildan keyin nima qilasiz? | Че'рез год я бу'ду…
say Kechqurun kuningizni ruscha aytib bering: у'тром, днём, ве'чером — har biriga ikkita gap.
say A1 yakuni: o‘zingiz, oilangiz, kuningiz va rejangiz haqida 1 daqiqa to‘xtamay gapiring. Yozib oling va 1-haftadagi yozuv bilan solishtiring.
`)
}
