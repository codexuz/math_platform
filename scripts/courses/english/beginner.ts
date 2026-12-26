/** English for beginners (A1): for learners from about eleven who start now. */
import { l } from '../kit'
import { units, type Course } from './plan'

const GAMES = ['choose', 'pairs', 'listen', 'gap', 'write']
export const BEGINNER: Course = {
  file: 'english-beginner',
  seed: 4505,
  perPart: 4,
  games: [GAMES, GAMES, GAMES],
  title: l('Ingliz tili: Beginner (A1)', 'Английский: Beginner (A1)', 'English: Beginner (A1)'),
  description: l(
    'Ingliz tilini noldan boshlaydiganlar uchun, taxminan 11 yoshdan. O‘zingiz haqingizda gapirish, kafeda buyurtma berish, yo‘l so‘rash va o‘tgan hafta haqida aytib berishni o‘rganasiz. Har bir bo‘limda ikkita so‘z darsi, grammatika, suhbat, o‘qish, takrorlash va test bor.',
    'Для тех, кто начинает английский с нуля, примерно с 11 лет. Вы научитесь рассказывать о себе, делать заказ в кафе, спрашивать дорогу и рассказывать о прошлой неделе. В каждом разделе два урока слов, грамматика, разговор, чтение, повторение и тест.',
    'For learners from about 11 who start from zero. You learn to talk about yourself, order in a café, ask the way and say what you did last week. Every unit has two word lessons, grammar, a talk, a text to read, a review and a test.'
  ),
  units: units(`
== handshake | Tanishamiz | Знакомство | Nice to meet you
w Salomlashish | Приветствие | Saying hello : hello bye name friend
+ actions | n | handshake | рукопожатие | qo‘l berib so‘rashish | They meet with a handshake. | При встрече они пожимают друг другу руки. | Ular qo‘l berib so‘rashadi.
- people | n | surname | фамилия | familiya | How do you spell your surname? | Как пишется ваша фамилия? | Familiyangiz qanday yoziladi?
w Qayerdansiz? | Откуда вы? | Where are you from?
+ other | n | country | страна | mamlakat | Uzbekistan is a warm country. | Узбекистан — тёплая страна. | O‘zbekiston issiq mamlakat.
+ other | n | city | большой город | katta shahar | Tashkent is a big city. | Ташкент — большой город. | Toshkent katta shahar.
+ people | n | student | студент, ученик | talaba, o‘quvchi | I am a student at this school. | Я ученик этой школы. | Men shu maktab o‘quvchisiman.
+ people | n | neighbour | сосед | qo‘shni | Our neighbour is from Turkey. | Наш сосед из Турции. | Qo‘shnimiz Turkiyadan.
+ other | n | world | мир | dunyo | There are many languages in the world. | В мире много языков. | Dunyoda til ko‘p.
- other | n | language | язык | til | English is an easy language. | Английский — лёгкий язык. | Ingliz tili oson til.
x friend/handshake hello/handshake friend/neighbour hello/bye hello/neighbour bye/neighbour country/world handshake/neighbour friend/student
grammar I am, you are, she is
uz Ingliz tilida «-man, -san, -dir» o‘rnida **to be** turadi: **I am, you are, he / she / it is, we are, they are**.
uz Og‘zaki nutqda qisqaradi: **I’m Aziz. She’s from London. They’re students.**
uz Savolda u oldinga chiqadi: **Are you from Tashkent?** — **Yes, I am.**
ru В английском предложении всегда нужен глагол **to be**: **I am, you are, he / she / it is, we are, they are**.
ru В речи он сокращается: **I’m Aziz. She’s from London. They’re students.**
ru В вопросе он стоит впереди: **Are you from Tashkent?** — **Yes, I am.**
en An English sentence needs the verb **to be**: **I am, you are, he / she / it is, we are, they are**.
en We usually say it short: **I’m Aziz. She’s from London. They’re students.**
en In a question it comes first: **Are you from Tashkent?** — **Yes, I am.**
group is ; is ; is : he, she, my name, Tashkent
group are ; are ; are : we, you, they, my friends
g My name ____ Aziz. | is | am / are | Ismim Aziz. | Меня зовут Азиз.
g I ____ from Uzbekistan. | am | is / are | Men O‘zbekistondanman. | Я из Узбекистана.
g Where ____ you from? | are | is / am | Siz qayerdansiz? | Откуда вы?
g We ____ students. | are | is / am | Biz talabamiz. | Мы студенты.
G She ____ my friend. | is | are / am | U mening do‘stim. | Она моя подруга.
G ____ they from Turkey? | Are | Is / Am | Ular Turkiyadanmi? | Они из Турции?
o What is your name? | Ismingiz nima? | Как вас зовут?
o She is from London. | U Londondan. | Она из Лондона.
o Are you a new student? | Siz yangi o‘quvchimisiz? | Вы новый ученик?
talk Hello! What’s your name?
p Hello! What’s your name? | Salom! Ismingiz nima? | Здравствуйте! Как вас зовут?
p I’m Jasur. And you? | Men Jasurman. Siz-chi? | Я Жасур. А вас?
p My name is Emma. Nice to meet you. | Ismim Emma. Tanishganimdan xursandman. | Меня зовут Эмма. Приятно познакомиться.
p Nice to meet you too. | Men ham xursandman. | Мне тоже приятно.
p Where are you from? | Qayerdansiz? | Откуда вы?
p I’m from London. | Londondanman. | Я из Лондона.
q What’s your name? | I’m Jasur.
q Where are you from? | I’m from Samarkand.
q How do you spell your surname? | K-A-R-I-M-O-V.
q Nice to meet you! | Nice to meet you too.
story A new group
s Hello! My name is Sevinch, and I am thirteen.
s I am from Bukhara, a very old city in Uzbekistan.
s I am a student in an online English group.
s There are six people in our group, and we are from five countries.
s Ali and Elif are from Turkey, and Marco is from Italy.
s Yuki is from Japan. It is evening there when it is afternoon here!
s Our teacher is Mr Brown.
s He is from London, but he is in Brazil now.
f Sevinch is from Tashkent. | 2
t There are six people in the group. | 4
f Marco is from Turkey. | 5
c Who is from Japan? | Yuki | Elif / Mr Brown | 6
c Where is the teacher now? | in Brazil | in London / in Italy | 8
== waiter | Kasblar | Профессии | Jobs
w Bilib oling | Кто кем работает | Who does what : doctor teacher driver police-officer singer engineer
w Shahardagi ishlar | Работа в городе | Jobs in the city
+ people | n | waiter | официант | ofitsiant | The waiter brings the menu. | Официант приносит меню. | Ofitsiant menyu olib keladi.
+ people | n | hairdresser | парикмахер | sartarosh | The hairdresser cuts my hair. | Парикмахер стрижёт мне волосы. | Sartarosh sochimni oladi.
+ people | n | shop assistant | продавец | sotuvchi | The shop assistant is very helpful. | Продавец очень услужливый. | Sotuvchi yordam berishga tayyor.
+ people | n | cleaner | уборщик | farrosh | The cleaner starts work at six. | Уборщик начинает работу в шесть. | Farrosh ishni soat oltida boshlaydi.
+ people | n | lawyer | юрист | yurist | A lawyer knows the law. | Юрист знает закон. | Yurist qonunni biladi.
+ people | n | manager | менеджер | menejer | The manager is in her office. | Менеджер в своём офисе. | Menejer o‘z ofisida.
x lawyer/manager manager/teacher lawyer/teacher manager/engineer
grammar a doctor, an engineer; she isn’t
uz Bitta odam yoki kasb haqida **a** deymiz: **a doctor**. Unli tovush oldidan — **an**: **an engineer, an actor**.
uz Yo‘q demoqchi bo‘lsak, **not** qo‘shamiz: **I’m not a doctor. She isn’t a teacher. They aren’t students.**
uz Ko‘plikda **a / an** kerak emas: **They are doctors.**
ru Об одном человеке или профессии говорим с **a**: **a doctor**. Перед гласным звуком — **an**: **an engineer, an actor**.
ru «Не» — это **not**: **I’m not a doctor. She isn’t a teacher. They aren’t students.**
ru Во множественном числе **a / an** нет: **They are doctors.**
en For one person or job say **a**: **a doctor**. Before a vowel sound say **an**: **an engineer, an actor**.
en To say no, add **not**: **I’m not a doctor. She isn’t a teacher. They aren’t students.**
en There is no **a / an** in the plural: **They are doctors.**
group a … : doctor, waiter, lawyer, singer
group an … : engineer, actor, office, artist
g My father is ____ engineer. | an | a / the an | Dadam — muhandis. | Мой папа — инженер.
g She is ____ lawyer. | a | an / are | U — yurist. | Она юрист.
g He ____ a waiter. He’s a chef. | isn’t | aren’t / not | U ofitsiant emas. U oshpaz. | Он не официант. Он повар.
g I ____ a manager. I’m a student. | am not | isn’t / aren’t | Men menejer emasman. Men talabaman. | Я не менеджер. Я студент.
G They ____ teachers. They’re drivers. | aren’t | isn’t / am not | Ular o‘qituvchi emas. Ular haydovchi. | Они не учителя. Они водители.
G My brother is ____ actor. | an | a / am | Akam — aktyor. | Мой брат — актёр.
o My mother is an engineer. | Onam — muhandis. | Моя мама — инженер.
o He is not a police officer. | U politsiyachi emas. | Он не полицейский.
o Are you a new manager? | Siz yangi menejermisiz? | Вы новый менеджер?
talk What do you do?
p What do you do? | Kim bo‘lib ishlaysiz? | Кем вы работаете?
p I’m a hairdresser. And you? | Sartaroshman. Siz-chi? | Я парикмахер. А вы?
p I’m not a worker yet. I’m a student. | Men hali ishlamayman. Talabaman. | Я ещё не работаю. Я студент.
p Is your mother a teacher? | Onangiz o‘qituvchimi? | Ваша мама учитель?
p No, she isn’t. She’s a doctor. | Yo‘q. U shifokor. | Нет. Она врач.
p It’s a hard job! | Bu qiyin ish! | Это трудная работа!
q What do you do? | I’m a hairdresser.
q Is your mother a teacher? | No, she isn’t. She’s a doctor.
q Are you students? | Yes, we are.
q Where is the manager? | She’s in her office.
story One family, five jobs
s This is the Rahimov family.
s Mr Rahimov is a taxi driver, and his wife Nargiza is a lawyer.
s Their son Sanjar is a waiter in a big restaurant.
s His sister Lobar isn’t a waiter, but she is in the same restaurant every evening.
s She is a singer!
s Grandfather is seventy, and he is a hairdresser.
s He is very happy in his job, because all the family are his clients.
f Nargiza is a taxi driver. | 2
t Lobar is a singer. | 5
f Grandfather is sixty. | 6
c Where is Sanjar’s job? | in a restaurant | in an office / in a taxi | 3
c What is Grandfather’s job? | hairdresser | driver / lawyer | 6
== wedding | Mening oilam | Моя семья | My family
w Oila a’zolari | Члены семьи | People in the family : mother father sister brother grandmother grandfather
w Katta oila | Большая семья | The big family : aunt uncle cousin
+ family | n | husband | муж | er | Her husband is a chef. | Её муж — повар. | Uning eri — oshpaz.
+ family | n | wife | жена | xotin | His wife is from Fergana. | Его жена из Ферганы. | Uning xotini Farg‘onadan.
+ family | n | wedding | свадьба | to‘y | The wedding is on Saturday. | Свадьба в субботу. | To‘y shanba kuni.
x mother/sister father/brother aunt/uncle husband/wife husband/wedding wife/wedding aunt/wife uncle/husband sister/brother aunt/mother uncle/father cousin/brother cousin/sister mother/wife father/husband
grammar my, your, his, her; Anna’s
uz Kimniki ekanini aytamiz: **my** — mening, **your** — sening, **his** — uning (erkak), **her** — uning (ayol), **our** — bizning, **their** — ularning.
uz Ism bilan **’s** qo‘shamiz: **Anna’s brother** — Annaning akasi.
uz **have got / has got** — bor: **I’ve got two sisters. She’s got a son.**
ru Чей: **my** — мой, **your** — твой, **his** — его, **her** — её, **our** — наш, **their** — их.
ru К имени добавляем **’s**: **Anna’s brother** — брат Анны.
ru **have got / has got** — «есть»: **I’ve got two sisters. She’s got a son.**
en Whose is it? **my, your, his** (a man’s), **her** (a woman’s), **our, their**.
en Add **’s** to a name: **Anna’s brother**.
en **have got / has got** says what you have: **I’ve got two sisters. She’s got a son.**
g This is Anna and this is ____ husband. | her | his / she | Bu Anna, bu esa uning eri. | Это Анна, а это её муж.
g He’s a chef, and ____ wife is a doctor. | his | her / he | U oshpaz, xotini esa shifokor. | Он повар, а его жена врач.
g My ____ name is Umar. | brother’s | brothers / brother is | Akamning ismi Umar. | Моего брата зовут Умар.
g We’ve got a cat. ____ cat is black. | Our | Their / We | Mushugimiz bor. Mushugimiz qora. | У нас есть кот. Наш кот чёрный.
G They’ve got a son. ____ son is six. | Their | They / His | Ularning o‘g‘li bor. O‘g‘li olti yoshda. | У них есть сын. Их сыну шесть лет.
G She ____ got two brothers. | has | have / is | Uning ikkita akasi bor. | У неё есть два брата.
o This is my cousin’s wedding. | Bu amakivachchamning to‘yi. | Это свадьба моего двоюродного брата.
o Her husband is an engineer. | Uning eri — muhandis. | Её муж — инженер.
o Have you got any sisters? | Opa-singlingiz bormi? | У вас есть сёстры?
talk Who’s this?
p Who’s this in the photo? | Suratdagi kim? | Кто это на фотографии?
p That’s my aunt Zulfiya. | Bu xolam Zulfiya. | Это моя тётя Зульфия.
p And who’s the man next to her? | Yonidagi kishi-chi? | А кто мужчина рядом с ней?
p Her husband. His name is Akmal. | Uning eri. Ismi Akmal. | Её муж. Его зовут Акмаль.
p Have you got any cousins? | Amakivachchalaringiz bormi? | У вас есть двоюродные братья и сёстры?
p Yes, I’ve got fifteen! | Ha, o‘n beshta! | Да, пятнадцать!
q Who’s this in the photo? | That’s my aunt.
q Have you got any cousins? | Yes, I’ve got fifteen.
q What’s your husband’s name? | His name is Akmal.
q How old is their son? | He’s six.
story Two Madinas
s This is a photo of my brother’s wedding.
s My brother’s name is Kamol, and his wife’s name is Madina.
s My sister’s name is Madina too!
s So now there are two Madinas in our house.
s My mother says, “Madina, your phone!” and two people say, “Yes?”
s My father has got a good idea.
s Now my sister is “Little Madina” and Kamol’s wife is “Big Madina”.
s There is only one problem: Little Madina is taller.
t The photo is of a wedding. | 1
f Madina is Kamol’s aunt. | 2
f The idea is the mother’s. | 6
c How many Madinas are in the house? | two | one / three | 4
c Who is taller? | the sister | Kamol’s wife / the mother | 8
== wallet | Mening narsalarim | Мои вещи | My things
w Sumkada | В сумке | In my bag : key umbrella notebook
+ other | n | phone | телефон | telefon | My phone is in my bag. | Мой телефон в сумке. | Telefonim sumkamda.
+ other | n | wallet | бумажник | hamyon | His wallet is black. | Его бумажник чёрный. | Uning hamyoni qora.
+ clothes | n | watch | наручные часы | qo‘l soati | This watch is a present. | Эти часы — подарок. | Bu soat — sovg‘a.
w Stol ustida | На столе | On the desk : laptop headphones glasses
+ other | n | newspaper | газета | gazeta | Grandfather reads a newspaper every day. | Дедушка читает газету каждый день. | Bobom har kuni gazeta o‘qiydi.
+ other | n | credit card | банковская карта | bank kartasi | You can pay with a credit card. | Можно заплатить банковской картой. | Bank kartasi bilan to‘lash mumkin.
+ other | n | charger | зарядное устройство | zaryadlagich | Where is my charger? | Где моя зарядка? | Zaryadlagichim qayerda?
x wallet/credit-card phone/charger
grammar this, that, these, those
uz Yaqindagi bitta narsa — **this**, uzoqdagi — **that**: **This is my phone. That is your bag.**
uz Yaqindagi ko‘p narsa — **these**, uzoqdagi — **those**: **These are my keys. Those are your glasses.**
uz Ko‘plik: **key — keys, watch — watches, dictionary — dictionaries**.
ru Один предмет рядом — **this**, далеко — **that**: **This is my phone. That is your bag.**
ru Много предметов рядом — **these**, далеко — **those**: **These are my keys. Those are your glasses.**
ru Множественное число: **key — keys, watch — watches, dictionary — dictionaries**.
en One thing near you is **this**, far from you **that**: **This is my phone. That is your bag.**
en Many things near you are **these**, far from you **those**: **These are my keys. Those are your glasses.**
en The plural: **key — keys, watch — watches, dictionary — dictionaries**.
group This is … : my phone, a wallet, an umbrella, your laptop
group These are … : my keys, headphones, her glasses, watches
g ____ is my phone, here in my hand. | This | These / Those | Mana bu mening telefonim, qo‘limda. | Это мой телефон, у меня в руке.
g ____ are your keys, here on the table. | These | This / That | Mana kalitlaringiz, shu yerda stolda. | Вот ваши ключи, здесь на столе.
g Look at ____ man over there! | that | these / those | Anavi yerdagi odamga qarang! | Посмотрите на того мужчину вон там!
g I have two ____. | watches | watch / watchs | Mening ikkita qo‘l soatim bor. | У меня двое часов.
G ____ are my glasses over there. | Those | That / This | Anavi yerdagi ko‘zoynak meniki. | Вон там мои очки.
G Is ____ your umbrella here? | this | these / those | Mana bu soyabon siznikimi? | Это ваш зонт?
o Are these your headphones? | Bu quloqchin siznikimi? | Это ваши наушники?
o That is not my wallet. | U mening hamyonim emas. | Это не мой бумажник.
o What is this in English? | Bu inglizcha nima deyiladi? | Как это по-английски?
talk Lost and found
p Excuse me, is this your wallet? | Kechirasiz, bu hamyon siznikimi? | Извините, это ваш бумажник?
p No, it isn’t. My wallet is brown. | Yo‘q. Mening hamyonim jigarrang. | Нет. Мой бумажник коричневый.
p And are these your keys? | Bu kalitlar siznikimi? | А это ваши ключи?
p Yes, they are! Thank you! | Ha, meniki! Rahmat! | Да, мои! Спасибо!
p What’s that in your hand? | Qo‘lingizdagi nima? | Что это у вас в руке?
p It’s my phone. | Bu telefonim. | Это мой телефон.
q Is this your wallet? | No, it isn’t. My wallet is brown.
q Are these your keys? | Yes, they are. Thank you!
q What’s that? | It’s a charger for my phone.
q Where are my glasses? | They’re on your head!
story What’s in the bag?
s There is a small green bag on seat 14 of the bus.
s “Whose bag is this?” asks the driver.
s Nobody answers, so he opens it.
s There is an umbrella, a newspaper, a pair of glasses and a key.
s “These are an old man’s things,” says a woman.
s There is also a school notebook with the name “Sherzod, class 5”.
s At the next bus stop a boy runs to the bus.
s “That’s my grandfather’s bag!” he says. “He has got my notebook, and I have got his sandwiches!”
f The bag is on seat 40. | 1
f There is a phone in the bag. | 4
t There is a notebook in the bag. | 6
c Whose bag is it? | the grandfather’s | the driver’s / the woman’s | 8
c What has the boy got? | sandwiches | glasses / a newspaper | 8
== coffee | Kundalik hayot | Обычный день | A normal day
w Ertalab | Утром | In the morning : wake-up get-dressed have-breakfast have-a-shower catch-the-bus
+ food | n | coffee | кофе | qahva | My father drinks coffee in the morning. | Папа пьёт кофе утром. | Dadam ertalab qahva ichadi.
w Kun davomida | В течение дня | During the day : have-lunch go-home watch-tv go-to-bed
- actions | v | start work | начинать работу | ishni boshlamoq | I start work at nine. | Я начинаю работу в девять. | Men ishni soat to‘qqizda boshlayman.
+ actions | v | study | учиться, заниматься | o‘qimoq, shug‘ullanmoq | We study English in the evening. | Вечером мы занимаемся английским. | Kechqurun ingliz tilidan shug‘ullanamiz.
grammar I work, she works
uz Odatdagi ishni aytamiz: **I work, you work, we work, they work**.
uz **he, she, it** bilan fe’lga **-s** qo‘shamiz: **She works. He lives in Tashkent.**
uz Yozuvga qarang: **watch — watches, go — goes, study — studies, have — has**.
ru О том, что бывает обычно: **I work, you work, we work, they work**.
ru С **he, she, it** к глаголу добавляем **-s**: **She works. He lives in Tashkent.**
ru Обратите внимание на письмо: **watch — watches, go — goes, study — studies, have — has**.
en For what usually happens: **I work, you work, we work, they work**.
en With **he, she, it** add **-s**: **She works. He lives in Tashkent.**
en Look at the spelling: **watch — watches, go — goes, study — studies, have — has**.
g My sister ____ in a bank. | works | work / working | Opam bankda ishlaydi. | Моя сестра работает в банке.
g We ____ dinner at seven. | have | has / having | Biz soat yettida kechki ovqat yeymiz. | Мы ужинаем в семь.
g He ____ TV in the evening. | watches | watch / watchs | U kechqurun televizor ko‘radi. | Он смотрит телевизор вечером.
g I ____ up at six o’clock. | get | gets / getting | Men soat oltida turaman. | Я встаю в шесть часов.
G She ____ English on Monday. | studies | studys / study | U dushanba kuni ingliz tilidan shug‘ullanadi. | Она занимается английским в понедельник.
G He ____ breakfast at eight. | has | haves / have | U soat sakkizda nonushta qiladi. | Он завтракает в восемь.
o My brother goes to bed late. | Akam kech yotadi. | Мой брат ложится спать поздно.
o She starts work at nine. | U ishni soat to‘qqizda boshlaydi. | Она начинает работу в девять.
o I have lunch at one o’clock. | Men soat birda tushlik qilaman. | Я обедаю в час дня.
talk What time is it?
p What time do you get up? | Soat nechada turasiz? | Во сколько вы встаёте?
p At half past six. | Olti yarimda. | В половине седьмого.
p And when does your brother get up? | Akangiz-chi? | А когда встаёт ваш брат?
p At ten! He works in the evening. | O‘nda! U kechqurun ishlaydi. | В десять! Он работает вечером.
p What time is it now? | Hozir soat necha? | Который сейчас час?
p It’s quarter to eight. Let’s go! | Chorakam sakkiz. Ketdik! | Без пятнадцати восемь. Идём!
q What time do you get up? | At half past six.
q What time is it? | It’s quarter to eight.
q When does your brother work? | He works in the evening.
q Where do you have lunch? | At school, with my friends.
story Rustam’s day is a night
s Rustam gets up at eight o’clock… in the evening.
s He has breakfast when his family has dinner.
s At ten he goes to work.
s He is a baker, and he makes bread all night.
s At six in the morning people buy his hot bread.
s Then Rustam goes home, has dinner and reads a book.
s His children eat his bread and go to school.
s Rustam goes to bed at nine in the morning and says, “Good night!”
t Rustam gets up in the evening. | 1
f He goes to work at six. | 3
f He is a teacher. | 4
c When do people buy the bread? | in the morning | in the evening / at night | 5
c When does Rustam go to bed? | at nine in the morning | at ten in the evening / at eight in the evening | 8
== go-shopping | Bo‘sh vaqt | Свободное время | Free time
w Nima qilishni yoqtirasiz? | Что вы любите делать? | What do you like doing? : read swim cook take-photos
+ actions | v | listen to music | слушать музыку | musiqa tinglamoq | I listen to music on the bus. | Я слушаю музыку в автобусе. | Avtobusda musiqa tinglayman.
+ actions | v | play the guitar | играть на гитаре | gitara chalmoq | They play the guitar at school. | Они играют на гитаре в школе. | Ular maktabda gitara chaladi.
w Do‘stlar bilan | С друзьями | With friends : always sometimes never
+ actions | v | go shopping | ходить по магазинам | xarid qilgani bormoq | We go shopping on Saturday. | По субботам мы ходим по магазинам. | Shanba kuni xarid qilgani boramiz.
+ actions | v | meet friends | встречаться с друзьями | do‘stlar bilan uchrashmoq | I meet friends in the park. | Я встречаюсь с друзьями в парке. | Do‘stlarim bilan bog‘da uchrashaman.
+ actions | v | do yoga | заниматься йогой | yoga qilmoq | They do yoga every morning. | Они занимаются йогой каждое утро. | Ular har kuni ertalab yoga qiladi.
grammar Do you like …? I don’t like …
uz Savol: **Do you like football? Does she play tennis?**
uz Yo‘q: **I don’t like football. She doesn’t play tennis.** **does / doesn’t** dan keyin **-s** kerak emas.
uz Qanchalik tez-tez: **always — often — sometimes — never**; ular fe’ldan oldin turadi: **I often read.**
ru Вопрос: **Do you like football? Does she play tennis?**
ru «Не»: **I don’t like football. She doesn’t play tennis.** После **does / doesn’t** окончания **-s** нет.
ru Как часто: **always — often — sometimes — never**; они стоят перед глаголом: **I often read.**
en To ask: **Do you like football? Does she play tennis?**
en To say no: **I don’t like football. She doesn’t play tennis.** There is no **-s** after **does / doesn’t**.
en How often: **always — often — sometimes — never**; they stand before the verb: **I often read.**
group don’t : I, you, we, they
group doesn’t : he, she, my brother, Anna
g ____ you like cooking? | Do | Does / Are | Ovqat pishirishni yoqtirasizmi? | Вы любите готовить?
g He ____ play the guitar. | doesn’t | don’t / isn’t | U gitara chalmaydi. | Он не играет на гитаре.
g Does she ____ in the pool? | swim | swims / swimming | U hovuzda suzadimi? | Она плавает в бассейне?
g We ____ go shopping on Friday. | don’t | doesn’t / aren’t | Biz juma kuni xaridga bormaymiz. | Мы не ходим по магазинам в пятницу.
G ____ your friend like music? | Does | Do / Is | Do‘stingiz musiqani yoqtiradimi? | Ваш друг любит музыку?
G I never ____ coffee. | drink | drinks / don’t drink | Men hech qachon qahva ichmayman. | Я никогда не пью кофе.
o Do you often meet friends? | Do‘stlaringiz bilan tez-tez uchrashasizmi? | Вы часто встречаетесь с друзьями?
o She does not like football. | U futbolni yoqtirmaydi. | Она не любит футбол.
o I sometimes read in the park. | Men ba’zan bog‘da kitob o‘qiyman. | Я иногда читаю в парке.
talk What do you do in your free time?
p What do you do in your free time? | Bo‘sh vaqtingizda nima qilasiz? | Что вы делаете в свободное время?
p I read and listen to music. | Kitob o‘qiyman va musiqa tinglayman. | Читаю и слушаю музыку.
p Do you play any sport? | Sport bilan shug‘ullanasizmi? | Вы занимаетесь спортом?
p Yes, I swim twice a week. | Ha, haftasiga ikki marta suzaman. | Да, я плаваю два раза в неделю.
p Do you want to go swimming on Sunday? | Yakshanba kuni suzgani boramizmi? | Хотите пойти поплавать в воскресенье?
p Sorry, I can’t. I meet friends on Sunday. | Kechirasiz, bora olmayman. Yakshanba kuni do‘stlarim bilan uchrashaman. | Извините, не могу. В воскресенье я встречаюсь с друзьями.
q What do you do in your free time? | I read and listen to music.
q Do you play any sport? | Yes, I swim twice a week.
q Does your sister like cooking? | No, she doesn’t.
q How often do you go shopping? | Every Saturday.
story A quiet hobby
s Temur’s neighbours always ask one question: “What does he do in his free time?”
s He doesn’t watch TV, and he doesn’t play football.
s He never goes shopping with his friends.
s Every Sunday he goes to the park with a chair, a bag and a camera.
s He sits there for five hours and doesn’t speak.
s Is he sad? No, he isn’t!
s Temur takes photos of birds, and birds don’t like noise.
s His photos are in a big magazine now.
f Temur plays football. | 2
t He goes to the park every Sunday. | 4
f He speaks to the birds. | 5
c What does Temur take photos of? | birds | friends / cars | 7
c Where are his photos now? | in a magazine | in the park / on TV | 8
== menu | Kafeda | В кафе | At the café
w Ovqatlar | Еда | Food : bread chicken soup salad rice egg
w Buyurtma | Заказ | Your order
+ food | n | menu | меню | menyu | Can I see the menu, please? | Можно меню, пожалуйста? | Menyuni ko‘rsam bo‘ladimi?
+ food | n | bill | счёт | hisob | The bill, please. | Счёт, пожалуйста. | Hisobni bering, iltimos.
+ food | n | pizza | пицца | pitsa | This pizza is for two. | Эта пицца на двоих. | Bu pitsa ikki kishilik.
+ food | n | chips | картофель фри | fri kartoshkasi | I’d like chicken and chips. | Я бы хотел курицу с картофелем фри. | Men tovuq va fri kartoshkasi olaman.
+ food | n | burger | бургер | burger | One burger and one juice, please. | Один бургер и один сок, пожалуйста. | Bitta burger va bitta sharbat, iltimos.
+ food | n | restaurant | ресторан | restoran | The restaurant opens at noon. | Ресторан открывается в полдень. | Restoran peshinda ochiladi.
x restaurant/menu menu/bill
grammar I’d like …, some, any
uz Muloyim buyurtma: **I’d like a coffee, please.** (= I would like)
uz Bor narsa haqida — **some**: **There is some soup.** Savol va inkorda — **any**: **Is there any bread? There aren’t any eggs.**
uz Taklif qilganda ham **some**: **Would you like some tea?**
ru Вежливый заказ: **I’d like a coffee, please.** (= I would like)
ru Когда что-то есть — **some**: **There is some soup.** В вопросе и с «не» — **any**: **Is there any bread? There aren’t any eggs.**
ru Когда предлагаем, тоже **some**: **Would you like some tea?**
en To order politely: **I’d like a coffee, please.** (= I would like)
en When there is something, say **some**: **There is some soup.** In questions and with not, say **any**: **Is there any bread? There aren’t any eggs.**
en To offer, say **some** too: **Would you like some tea?**
g I’d ____ a pizza, please. | like | likes / to like | Menga pitsa bering, iltimos. | Я бы хотел пиццу, пожалуйста.
g There isn’t ____ soup today. | any | some / a | Bugun sho‘rva yo‘q. | Сегодня нет супа.
g There are ____ eggs in the fridge. | some | any / a | Muzlatkichda tuxum bor. | В холодильнике есть яйца.
g Would you ____ some tea? | like | likes / liking | Choy ichasizmi? | Хотите чаю?
G Is there ____ bread on the table? | any | an / many | Stolda non bormi? | На столе есть хлеб?
G ____ I see the menu, please? | Can | Am / Do | Menyuni ko‘rsam bo‘ladimi? | Можно посмотреть меню?
o I would like some salad. | Menga salat bering. | Я бы хотел салат.
o Can we have the bill, please? | Hisobni olsak bo‘ladimi? | Можно нам счёт?
o There is some rice and chicken. | Guruch va tovuq bor. | Есть рис и курица.
talk Ordering lunch
p Hello! Are you ready to order? | Salom! Buyurtma berasizmi? | Здравствуйте! Вы готовы сделать заказ?
p Yes. I’d like chicken and rice, please. | Ha. Menga guruch bilan tovuq bering. | Да. Мне курицу с рисом, пожалуйста.
p Would you like anything to drink? | Biror narsa ichasizmi? | Будете что-нибудь пить?
p Some water, please. | Suv bering, iltimos. | Воды, пожалуйста.
p Here you are. Enjoy your meal! | Marhamat. Yoqimli ishtaha! | Пожалуйста. Приятного аппетита!
p Can I have the bill, please? | Hisobni olsam bo‘ladimi? | Можно счёт, пожалуйста?
q Are you ready to order? | Yes, I’d like a pizza, please.
q Would you like anything to drink? | Some water, please.
q Is there any soup today? | Yes, there’s some chicken soup.
q Can I have the bill, please? | Of course. It’s fifty thousand soums.
story The hungry customer
s A man comes into a small café and sits down.
s “I’d like a pizza, please,” he says.
s “Sorry, there isn’t any pizza,” says the waiter.
s “Then I’d like some soup.” — “Sorry, there isn’t any soup.”
s “Have you got any chicken?” — “No, sorry. There isn’t any chicken today.”
s “What have you got?” asks the man.
s “We’ve got a very nice menu,” says the waiter.
s The man smiles. “OK. I’d like some tea and… a job! You need a chef.”
f There is some soup in the café. | 4
t The man is in a small café. | 1
f The waiter brings a pizza. | 3
c What has the café got? | a nice menu | a good chef / a lot of chicken | 7
c What job does the man want? | chef | waiter / driver | 8
== flat | Uyim | Мой дом | My home
w Xonalar | Комнаты | Rooms : kitchen bathroom bedroom living-room balcony
+ house | n | flat | квартира | kvartira | Our flat is on the fifth floor. | Наша квартира на пятом этаже. | Kvartiramiz beshinchi qavatda.
w Jihozlar | Мебель и техника | Furniture and more : sofa mirror fridge
+ house | n | lift | лифт | lift | The lift doesn’t work today. | Лифт сегодня не работает. | Lift bugun ishlamayapti.
+ house | n | washing machine | стиральная машина | kir yuvish mashinasi | The washing machine is in the bathroom. | Стиральная машина в ванной. | Kir yuvish mashinasi vannaxonada.
+ house | n | cooker | плита | gaz plita | The soup is on the cooker. | Суп на плите. | Sho‘rva plita ustida.
x kitchen/cooker kitchen/fridge sofa/living-room bathroom/mirror flat/balcony kitchen/washing-machine
grammar There is, there are; under, next to
uz Nima borligini aytamiz: bitta — **There is a sofa**, ko‘p — **There are two bedrooms**.
uz Yo‘q: **There isn’t a lift. There aren’t any chairs.** Savol: **Is there a balcony?**
uz Qayerda: **in, on, under, next to, between, behind, in front of**.
ru Что есть: один предмет — **There is a sofa**, несколько — **There are two bedrooms**.
ru «Нет»: **There isn’t a lift. There aren’t any chairs.** Вопрос: **Is there a balcony?**
ru Где: **in, on, under, next to, between, behind, in front of**.
en To say what a place has: one thing — **There is a sofa**, more — **There are two bedrooms**.
en To say no: **There isn’t a lift. There aren’t any chairs.** To ask: **Is there a balcony?**
en Where: **in, on, under, next to, between, behind, in front of**.
group There is … : a sofa, a lift, a big kitchen, one bathroom
group There are … : two bedrooms, five chairs, some plants, many windows
g There ____ three rooms in our flat. | are | is / have | Kvartiramizda uchta xona bor. | В нашей квартире три комнаты.
g There ____ a mirror in the bathroom. | is | are / has | Vannaxonada oyna bor. | В ванной есть зеркало.
g The cat is sleeping ____ the table, on the floor. | under | on / between | Mushuk stol tagida, polda uxlayapti. | Кошка спит под столом, на полу.
g ____ there a lift in the house? | Is | Are / Has | Uyda lift bormi? | В доме есть лифт?
G The sofa is ____ the two windows. | between | in / on | Divan ikki deraza orasida. | Диван между двумя окнами.
G There ____ any chairs in the room. | aren’t | isn’t / don’t | Xonada stul yo‘q. | В комнате нет стульев.
o There is a small balcony. | Kichkina balkon bor. | Есть маленький балкон.
o The lamp is next to the bed. | Chiroq karavot yonida. | Лампа рядом с кроватью.
o Are there any shops near here? | Bu yaqinda do‘kon bormi? | Здесь рядом есть магазины?
talk Looking at a flat
p How many rooms are there? | Nechta xona bor? | Сколько там комнат?
p There are three rooms and a kitchen. | Uchta xona va oshxona bor. | Три комнаты и кухня.
p Is there a washing machine? | Kir yuvish mashinasi bormi? | Стиральная машина есть?
p Yes, it’s in the bathroom. | Ha, vannaxonada. | Да, она в ванной.
p Which floor is it on? | Nechanchi qavatda? | На каком это этаже?
p It’s on the ninth floor, and there isn’t a lift. | To‘qqizinchi qavatda, lift yo‘q. | На девятом, и лифта нет.
q How many rooms are there? | Three rooms and a kitchen.
q Is there a washing machine? | Yes, it’s in the bathroom.
q Which floor is it on? | The ninth floor.
q Where’s the cat? | It’s behind the sofa.
story A very small flat
s My flat is only eighteen square metres.
s There is one room, and there is a tiny bathroom.
s My bed is in the cupboard: I pull it out at night.
s There is a table under the window, and there are two chairs on the wall!
s When a friend comes, we take them down.
s There isn’t a balcony, and there isn’t any space for a sofa.
s But the flat is on the twelfth floor, and there are mountains outside my window.
s I have got the biggest picture in the city!
t There is one room in the flat. | 2
f There is a sofa in the flat. | 6
f The flat is on the second floor. | 7
c Where are the chairs? | on the wall | under the window / on the balcony | 4
c What is outside the window? | mountains | a river / a wall | 7
== traffic-lights | Shaharda | В городе | In the city
w Shahar joylari | Места | Places : hospital market library museum
+ other | n | bank | банк | bank | The bank is closed on Sunday. | Банк закрыт в воскресенье. | Bank yakshanba kuni yopiq.
+ other | n | pharmacy | аптека | dorixona | You can buy medicine at the pharmacy. | Лекарство можно купить в аптеке. | Dorini dorixonadan olish mumkin.
w Yo‘lda | По дороге | On the way : left right bridge
+ other | n | station | вокзал, станция | vokzal, bekat | The train station is far from here. | Вокзал далеко отсюда. | Vokzal bu yerdan uzoq.
+ other | n | traffic lights | светофор | svetofor | Stop at the traffic lights. | Остановитесь у светофора. | Svetoforda to‘xtang.
+ other | n | taxi | такси | taksi | Let’s take a taxi. | Давай возьмём такси. | Kel, taksiga chiqamiz.
x left/right hospital/pharmacy bank/museum library/museum
grammar Go straight, turn left
uz Yo‘l ko‘rsatganda fe’lning o‘zini aytamiz: **Go straight. Turn left. Cross the road.**
uz Yo‘q bo‘lsa: **Don’t turn here.**
uz Joylar: **on the left / right, next to, opposite, at the traffic lights, on the corner**.
ru Когда показываем дорогу, говорим просто глагол: **Go straight. Turn left. Cross the road.**
ru Если не нужно: **Don’t turn here.**
ru Места: **on the left / right, next to, opposite, at the traffic lights, on the corner**.
en To show the way, use just the verb: **Go straight. Turn left. Cross the road.**
en To say no: **Don’t turn here.**
en Places: **on the left / right, next to, opposite, at the traffic lights, on the corner**.
g Go straight and ____ right at the bank. | turn | turns / to turn | To‘g‘ri yurib, bank oldida o‘ngga buriling. | Идите прямо и у банка поверните направо.
g The pharmacy is ____ the left. | on | in / at | Dorixona chap tomonda. | Аптека слева.
g ____ cross the road here. It’s dangerous. | Don’t | Not / Doesn’t | Bu yerda yo‘lni kesib o‘tmang. Xavfli. | Не переходите дорогу здесь. Это опасно.
g Stop ____ the traffic lights. | at | in / between | Svetoforda to‘xtang. | Остановитесь у светофора.
G The museum is opposite ____ station. | the | to / of | Muzey vokzal ro‘parasida. | Музей напротив вокзала.
G How do I ____ to the station? | get | gets / getting | Vokzalga qanday borsam bo‘ladi? | Как мне добраться до вокзала?
o Go straight and turn left. | To‘g‘ri yurib, chapga buriling. | Идите прямо и поверните налево.
o The bank is next to the station. | Bank vokzal yonida. | Банк рядом с вокзалом.
o How far is the airport? | Aeroport qancha uzoq? | Как далеко аэропорт?
talk Asking the way
p Excuse me, how do I get to the station? | Kechirasiz, vokzalga qanday borsam bo‘ladi? | Извините, как пройти к вокзалу?
p Go straight and turn left at the traffic lights. | To‘g‘ri yurib, svetofordan chapga buriling. | Идите прямо и у светофора поверните налево.
p Is it far? | Uzoqmi? | Это далеко?
p It’s about ten minutes on foot. | Piyoda taxminan o‘n daqiqa. | Минут десять пешком.
p Is there a bus? | Avtobus bormi? | А автобус есть?
p Yes, number 51. The bus stop is over there. | Ha, 51-raqamli. Bekat ana u yerda. | Да, номер 51. Остановка вон там.
q How do I get to the station? | Go straight and turn left.
q Is it far? | No, ten minutes on foot.
q Where can I buy medicine? | There’s a pharmacy on the corner.
q Which bus goes to the airport? | Number 67.
story The wrong museum
s Two tourists stop a girl in the street.
s “Excuse me, where is the museum?” they ask.
s “Go straight, cross the bridge and turn right at the bank,” says Iroda.
s “The museum is opposite the station.”
s The tourists walk for half an hour and find a small old building.
s Inside there are trains, tickets and clocks.
s “This isn’t the art museum!” they say. “This is the train museum!”
s But they stay there for four hours, because they love trains.
t The museum is opposite the station. | 4
f The tourists take a taxi. | 5
f They stay in the museum for one hour. | 8
c Where do they turn right? | at the bank | at the bridge / at the market | 3
c What is in the museum? | trains and clocks | pictures / animals | 6
== jeans | Kiyim va xarid | Одежда и покупки | Clothes and shopping
w Kiyimlar | Одежда | Clothes : dress shoes jacket t-shirt
+ clothes | n | jeans | джинсы | jinsi shim | These jeans are too long. | Эти джинсы слишком длинные. | Bu jinsi shim juda uzun.
+ clothes | n | suit | костюм | kostyum | He wears a suit at work. | На работе он носит костюм. | U ishda kostyum kiyadi.
w Do‘konda | В магазине | In the shop : buy money
+ actions | v | try on | примерять | kiyib ko‘rmoq | Can I try on this dress? | Можно примерить это платье? | Bu ko‘ylakni kiyib ko‘rsam bo‘ladimi?
+ actions | v | pay | платить | to‘lamoq | You can pay here. | Вы можете заплатить здесь. | Shu yerda to‘lashingiz mumkin.
- other | a | cheap | дешёвый | arzon | This jacket is cheap. | Эта куртка дешёвая. | Bu kurtka arzon.
- other | a | expensive | дорогой | qimmat | The suit is very expensive. | Костюм очень дорогой. | Kostyum juda qimmat.
x buy/pay pay/money buy/money suit/jacket
grammar How much …? I’m wearing …
uz Narxini so‘raymiz: bitta narsa — **How much is this jacket?**, ko‘p — **How much are these jeans?**
uz Hozir bo‘layotgan ish: **am / is / are** + **-ing**: **I’m wearing a red T-shirt. She’s buying a dress.**
uz Solishtiring: **I wear a suit every day** — har kuni; **I’m wearing jeans today** — hozir.
ru Спрашиваем цену: один предмет — **How much is this jacket?**, несколько — **How much are these jeans?**
ru То, что происходит сейчас: **am / is / are** + **-ing**: **I’m wearing a red T-shirt. She’s buying a dress.**
ru Сравните: **I wear a suit every day** — каждый день; **I’m wearing jeans today** — сейчас.
en To ask the price: one thing — **How much is this jacket?**, more — **How much are these jeans?**
en For what is happening now: **am / is / are** + **-ing**: **I’m wearing a red T-shirt. She’s buying a dress.**
en Compare: **I wear a suit every day** and **I’m wearing jeans today**.
group How much is …? : this jacket, the dress, that T-shirt, the suit
group How much are …? : these jeans, the shoes, those gloves, the boots
g How much ____ these jeans? | are | is / do | Bu jinsi shim qancha turadi? | Сколько стоят эти джинсы?
g How much ____ this dress? | is | are / does | Bu ko‘ylak qancha turadi? | Сколько стоит это платье?
g She is ____ a blue jacket today. | wearing | wear / wears | Bugun u ko‘k kurtka kiygan. | Сегодня она в синей куртке.
g Look! He ____ buying a suit. | is | are / does | Qarang! U kostyum sotib olyapti. | Смотрите! Он покупает костюм.
G I usually ____ jeans at home. | wear | am wearing / wears | Uyda odatda jinsi shim kiyaman. | Дома я обычно ношу джинсы.
G What ____ you doing now? | are | do / is | Hozir nima qilyapsiz? | Что вы сейчас делаете?
o How much are these shoes? | Bu tufli qancha turadi? | Сколько стоят эти туфли?
o Can I try on this suit? | Bu kostyumni kiyib ko‘rsam bo‘ladimi? | Можно примерить этот костюм?
o She is wearing a red dress. | U qizil ko‘ylak kiygan. | На ней красное платье.
talk In a clothes shop
p Can I help you? | Yordam kerakmi? | Вам помочь?
p Yes, how much is this jacket? | Ha, bu kurtka qancha turadi? | Да, сколько стоит эта куртка?
p Three hundred thousand soums. | Uch yuz ming so‘m. | Триста тысяч сумов.
p Can I try it on? | Kiyib ko‘rsam bo‘ladimi? | Можно примерить?
p Of course. What size are you? | Albatta. O‘lchamingiz qanday? | Конечно. Какой у вас размер?
p Medium. | O‘rta. | Средний.
q Can I help you? | Yes, how much is this jacket?
q What size are you? | Medium.
q How much are the jeans? | Two hundred thousand soums.
q Can I pay by card? | Of course. Here you are.
story The birthday suit
s It is Saturday, and Jamshid is shopping with his wife Feruza.
s He is trying on a suit, because his birthday is on Sunday.
s “How much is it?” he asks the shop assistant.
s “Two million soums,” she says.
s Jamshid takes off the suit very quickly.
s “It’s too expensive,” he says. “I’m happy with my old jeans.”
s On Sunday he opens a present from his friends.
s It is the suit! Feruza is smiling, and all his friends are smiling too.
f Jamshid is shopping with his brother. | 1
f The suit is cheap. | 6
t His birthday is on Sunday. | 2
c How much is the suit? | two million soums | two hundred soums / three million soums | 4
c Who is the present from? | his friends | the shop assistant / his mother | 7
== calendar | Ob-havo va imkoniyatlar | Погода и умения | Weather and abilities
w Ob-havo va fasllar | Погода и сезоны | Weather and seasons : sunny rainy windy snowy
+ time | n | calendar | календарь | kalendar | There are twelve months in the calendar. | В календаре двенадцать месяцев. | Kalendarda o‘n ikki oy bor.
- time | n | season | время года | fasl | My favourite season is spring. | Моё любимое время года — весна. | Sevimli faslim — bahor.
w Nima qila olasiz? | Что вы умеете? | What can you do? : ride-a-bike dance draw
+ actions | v | drive | водить машину | mashina haydamoq | My mother can drive a car. | Моя мама умеет водить машину. | Onam mashina hayday oladi.
+ actions | v | ski | кататься на лыжах | chang‘ida uchmoq | We ski in the mountains in January. | В январе мы катаемся на лыжах в горах. | Yanvarda tog‘da chang‘i uchamiz.
+ actions | v | play the piano | играть на пианино | pianino chalmoq | Can you play the piano? | Вы умеете играть на пианино? | Pianino chala olasizmi?
x snowy/ski
grammar can, can’t, could
uz Qo‘ldan kelishini **can** bilan aytamiz: **I can swim. She can drive.** Yo‘q — **can’t**: **He can’t ski.**
uz Fe’l o‘zgarmaydi va **to** kerak emas: **She can dance.**
uz O‘tmishda — **could**: **I could swim when I was six.** Muloyim iltimosda ham: **Could you help me?**
ru Об умении говорим с **can**: **I can swim. She can drive.** «Не умею» — **can’t**: **He can’t ski.**
ru Глагол не меняется, и **to** не нужно: **She can dance.**
ru О прошлом — **could**: **I could swim when I was six.** И в вежливой просьбе: **Could you help me?**
en To say what you are able to do, use **can**: **I can swim. She can drive.** To say no — **can’t**: **He can’t ski.**
en The verb does not change, and there is no **to**: **She can dance.**
en For the past — **could**: **I could swim when I was six.** And to ask politely: **Could you help me?**
g She ____ drive a car. | can | cans / is can | U mashina hayday oladi. | Она умеет водить машину.
g He can ____ the piano. | play | plays / to play | U pianino chala oladi. | Он умеет играть на пианино.
g I ____ ski. I live in the desert! | can’t | don’t can / am not | Chang‘i ucha olmayman. Men cho‘lda yashayman! | Я не умею кататься на лыжах. Я живу в пустыне!
g ____ you help me, please? | Could | Are / Were | Yordam bera olasizmi, iltimos? | Не могли бы вы мне помочь?
G When I was five, I ____ read. | could | can / was | Besh yoshimda o‘qiy olardim. | В пять лет я умел читать.
G ____ your brother swim? | Can | Does can / Is | Akangiz suza oladimi? | Ваш брат умеет плавать?
o What is the weather like today? | Bugun havo qanday? | Какая сегодня погода?
o I can ride a bike well. | Velosipedni yaxshi haydayman. | Я хорошо езжу на велосипеде.
o Could you open the window, please? | Derazani ochib yubora olasizmi? | Не могли бы вы открыть окно?
talk What’s the weather like?
p What’s the weather like in London? | Londonda havo qanday? | Какая погода в Лондоне?
p It’s rainy and windy. | Yomg‘ir yog‘yapti, shamol esyapti. | Дождливо и ветрено.
p Here it’s sunny! It’s 35 degrees. | Bu yerda quyoshli! 35 daraja. | А здесь солнечно! 35 градусов.
p Can you swim in the sea there? | U yerda dengizda suzish mumkinmi? | Там можно плавать в море?
p There isn’t any sea in Uzbekistan! | O‘zbekistonda dengiz yo‘q! | В Узбекистане нет моря!
p Really? But you’ve got beautiful mountains. | Rostdanmi? Lekin chiroyli tog‘laringiz bor. | Правда? Зато у вас красивые горы.
q What’s the weather like today? | It’s cold and snowy.
q Can you ski? | No, but I can skate.
q Could you help me, please? | Yes, of course.
q What’s your favourite season? | Summer, because I like the sun.
story The robot helper
s Mr Aliyev has got a new robot. Its name is Dona.
s Dona can cook, clean and drive a car.
s She can speak forty languages, and she can play the piano.
s In January it is snowy, and Mr Aliyev goes to the mountains with Dona.
s “Can you ski?” he asks. “No, I can’t,” says Dona. “But I can learn very fast.”
s She reads three books about skiing in one second.
s Then she stands on the skis, and… falls on her nose.
s “Now I know,” says Dona. “Some things are not in books.”
t Dona can speak forty languages. | 3
f They go to the mountains in summer. | 4
f Dona can ski very well. | 7
c How many books does Dona read? | three | one / forty | 6
c What happens on the skis? | Dona falls. | Dona sings. / Dona runs home. | 7
== weekend | O‘tgan dam olish kuni | Прошлые выходные | Last weekend
w Dam olish kunlari | Выходные | At the weekend : visit cinema picnic
+ time | n | weekend | выходные | dam olish kunlari | We are at home at the weekend. | На выходных мы дома. | Dam olish kunlari biz uydamiz.
+ actions | v | clean the house | убирать в доме | uyni yig‘ishtirmoq | We clean the house on Saturday. | В субботу мы убираем в доме. | Shanba kuni uyni yig‘ishtiramiz.
+ actions | v | stay at home | оставаться дома | uyda qolmoq | I stay at home when it rains. | Когда идёт дождь, я остаюсь дома. | Yomg‘ir yog‘sa, uyda qolaman.
w Qachon va qanday? | Когда и как? | When and how? : yesterday last boring tired
+ actions | v | call | звонить | qo‘ng‘iroq qilmoq | I call my grandmother every Sunday. | Я звоню бабушке каждое воскресенье. | Har yakshanba buvimga qo‘ng‘iroq qilaman.
- other | a | wonderful | чудесный | ajoyib | It was a wonderful evening. | Это был чудесный вечер. | Bu ajoyib oqshom edi.
x weekend/picnic
grammar was, were; I visited, I went
uz O‘tgan zamonda **to be**: **I / he / she / it was, you / we / they were**: **I was tired. We were at home.**
uz Oddiy fe’lga **-ed** qo‘shiladi: **visited, stayed, cleaned**. Ba’zilari o‘zgaradi: **go — went, see — saw, have — had, eat — ate, buy — bought**.
uz Savol va inkorda **did** va fe’lning o‘zi: **Did you go out? I didn’t go out.**
ru Прошедшее время **to be**: **I / he / she / it was, you / we / they were**: **I was tired. We were at home.**
ru К обычному глаголу добавляем **-ed**: **visited, stayed, cleaned**. Некоторые меняются: **go — went, see — saw, have — had, eat — ate, buy — bought**.
ru В вопросе и с «не» — **did** и глагол в начальной форме: **Did you go out? I didn’t go out.**
en The past of **to be**: **I / he / she / it was, you / we / they were**: **I was tired. We were at home.**
en Add **-ed** to a normal verb: **visited, stayed, cleaned**. Some verbs change: **go — went, see — saw, have — had, eat — ate, buy — bought**.
en In questions and with not, use **did** and the first form: **Did you go out? I didn’t go out.**
g We ____ at the cinema yesterday. | were | was / are | Kecha kinoda edik. | Вчера мы были в кино.
g I ____ my grandmother last Sunday. | visited | visit / visits | O‘tgan yakshanba buvimni ko‘rgani bordim. | В прошлое воскресенье я навестил бабушку.
g They ____ to the mountains last weekend. | went | goed / go | Ular o‘tgan dam olish kuni toqqa bordi. | В прошлые выходные они ездили в горы.
g ____ you watch the film yesterday? | Did | Do / Were | Kecha filmni ko‘rdingizmi? | Вы вчера смотрели фильм?
G I didn’t ____ to the party. | go | went / going | Men bazmga bormadim. | Я не пошёл на вечеринку.
G The film ____ very boring. | was | were / did | Film juda zerikarli edi. | Фильм был очень скучный.
o How was your weekend? | Dam olish kunlaringiz qanday o‘tdi? | Как прошли выходные?
o We stayed at home on Saturday. | Shanba kuni uyda qoldik. | В субботу мы остались дома.
o What did you do yesterday? | Kecha nima qildingiz? | Что вы делали вчера?
talk How was your weekend?
p How was your weekend? | Dam olish kunlaringiz qanday o‘tdi? | Как прошли выходные?
p It was great! We went to Samarkand. | Zo‘r! Samarqandga bordik. | Отлично! Мы ездили в Самарканд.
p How did you get there? | U yerga qanday bordingiz? | Как вы туда добрались?
p By train. It was very fast. | Poyezdda. Juda tez edi. | На поезде. Очень быстро.
p Did you buy anything? | Biror narsa sotib oldingizmi? | Вы что-нибудь купили?
p Yes, I bought two big breads! | Ha, ikkita katta non oldim! | Да, я купил две большие лепёшки!
q How was your weekend? | It was great! We went to Samarkand.
q How did you get there? | By train.
q What did you do on Sunday? | I stayed at home and cleaned the house.
q Did you like the film? | No, it was boring.
story A quiet weekend
s Last Friday Shoira was very tired.
s “This weekend I want to stay at home and sleep,” she said.
s On Saturday morning her sister called: “We are at your door!”
s Shoira cooked lunch for nine people.
s In the evening the children played football in the living room, and the lamp fell on the floor.
s On Sunday they all went to the zoo, and Shoira carried two babies for three hours.
s On Monday her manager asked, “Did you have a quiet weekend?”
s “No,” said Shoira. “But it was wonderful. And now I can rest at work!”
t Shoira was tired on Friday. | 1
f She cooked lunch for two people. | 4
f On Sunday they stayed at home. | 6
c What fell on the floor? | the lamp | the ball / the TV | 5
c How was the weekend? | wonderful | boring / quiet | 8
`)
}
