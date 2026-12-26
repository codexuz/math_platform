/** English for kids 2 (Starter): after the letters come whole sentences about the child's own day. */
import { l } from '../kit'
import { units, type Course } from './plan'

export const KIDS_2: Course = {
  file: 'english-kids-2',
  seed: 4202,
  perPart: 4,
  games: [['choose', 'truefalse', 'pairs', 'listen', 'gap'], ['choose', 'truefalse', 'pairs', 'listen', 'gap'], ['choose', 'pairs', 'listen', 'gap', 'write']],
  title: l('Ingliz tili 2: bolalar uchun (Starter)', 'Английский для детей 2 (Starter)', 'English for kids 2 (Starter)'),
  description: l(
    '«Ingliz tili 1» kursining davomi. Bola to‘liq gaplar tuzadi, kichik matnlarni o‘qiydi va kuni, uyi, sevimli mashg‘ulotlari haqida gapiradi. Har bir bo‘limda ikkita so‘z darsi, grammatika, suhbat, o‘qish, takrorlash va test bor.',
    'Продолжение курса «Английский для детей 1». Ребёнок составляет целые предложения, читает короткие тексты и рассказывает о своём дне, доме и увлечениях. В каждом разделе два урока слов, грамматика, разговор, чтение, повторение и тест.',
    'Follows English for kids 1. Children make whole sentences, read short texts and talk about their day, home and hobbies. Every unit has two word lessons, grammar, a talk, a text to read, a review and a test.'
  ),
  units: units(`
== board | Sinfimiz | Наш класс | Our classroom
w Sinfda nima bor? | Что есть в классе? | Things in the classroom
+ school | n | board | доска | doska | Look at the board. | Посмотри на доску. | Doskaga qara.
+ school | n | desk | парта | parta | My desk is brown. | Моя парта коричневая. | Mening partam jigarrang.
+ school | n | picture | рисунок | rasm | This is my picture. | Это мой рисунок. | Bu men chizgan rasm.
+ school | n | computer | компьютер | kompyuter | The computer is new. | Компьютер новый. | Kompyuter yangi.
+ school | n | clock | часы (на стене) | devor soati | The clock is on the wall. | Часы висят на стене. | Soat devorda.
+ school | n | map | карта | xarita | This is a big map. | Это большая карта. | Bu katta xarita.
w Tinglang va bajaring | Слушайте и делайте | Listen and do :
+ actions | v | open | открывать | ochmoq | Please open the door. | Открой дверь, пожалуйста. | Iltimos, eshikni och.
+ actions | v | close | закрывать | yopmoq | Please close the window. | Закрой окно, пожалуйста. | Iltimos, derazani yop.
+ actions | v | listen | слушать | tinglamoq | Please listen to me. | Послушай меня, пожалуйста. | Iltimos, meni tingla.
+ actions | v | look | смотреть | qaramoq | Now look at the map. | Теперь посмотри на карту. | Endi xaritaga qara.
+ actions | v | stand up | вставать | turmoq | Please stand up, Ali. | Встань, пожалуйста, Али. | Iltimos, o‘rningdan tur, Ali.
+ actions | v | sit down | садиться | o‘tirmoq | Please sit down, Lola. | Сядь, пожалуйста, Лола. | Iltimos, o‘tir, Lola.
x open/close picture/map stand-up/sit-down
grammar Open your book! Don’t run!
uz Birovga nima qilishni aytsak, gapni fe’ldan boshlaymiz: **Open your book. Sit down.**
uz Nima qilmaslikni aytsak, oldidan **Don’t** qo‘yamiz: **Don’t run. Don’t open the window.**
uz Muloyim bo‘lish uchun **please** deymiz: **Close the door, please.**
ru Когда мы просим что-то сделать, предложение начинается с глагола: **Open your book. Sit down.**
ru Когда просим не делать, ставим впереди **Don’t**: **Don’t run. Don’t open the window.**
ru Чтобы сказать вежливо, добавляем **please**: **Close the door, please.**
en To tell someone what to do, start with the verb: **Open your book. Sit down.**
en To tell someone not to do it, start with **Don’t**: **Don’t run. Don’t open the window.**
en Say **please** to be polite: **Close the door, please.**
g ____ at the board, please. | Look | Open / Sit | Iltimos, doskaga qarang. | Посмотрите на доску, пожалуйста.
g ____ your book, please. | Open | Listen / Look | Iltimos, kitobingni och. | Открой книгу, пожалуйста.
g ____ run in the classroom. | Don’t | Isn’t / No | Sinfda yugurma. | Не бегай в классе.
g Close the door, ____. | please | thank you / hello | Iltimos, eshikni yop. | Закрой дверь, пожалуйста.
G ____ to the teacher. | Listen | Open / Look | O‘qituvchini tingla. | Слушай учителя.
G ____ open the window. It’s cold. | Don’t | Isn’t / Aren’t | Derazani ochma. Sovuq. | Не открывай окно. Холодно.
o Close the door, please. | Iltimos, eshikni yop. | Закрой дверь, пожалуйста.
o Don’t write on the desk. | Partaga yozma. | Не пиши на парте.
o Look at the big map. | Katta xaritaga qara. | Посмотри на большую карту.
talk Can you help me?
p Good morning, children! | Xayrli tong, bolalar! | Доброе утро, дети!
p Good morning, teacher! | Xayrli tong, ustoz! | Доброе утро, учитель!
p Can you help me? | Menga yordam bera olasanmi? | Ты можешь мне помочь?
p Yes, of course. | Ha, albatta. | Да, конечно.
p Where is my pencil? | Qalamim qani? | Где мой карандаш?
p Here you are. | Mana, marhamat. | Вот, держи.
q Good morning, children! | Good morning, teacher!
q Can you help me? | Yes, of course.
q Where is the clock? | It’s on the wall.
q What colour is your desk? | It’s brown.
story Our classroom
s This is our classroom.
s The board is green and the clock is white.
s There is a computer on the teacher’s desk.
s Lola opens the window and looks at the trees.
s “Sit down, please,” says the teacher.
s “Now open your books!”
t The clock is white. | 2
f The board is black. | 2
f The computer is on a chair. | 3
c Who opens the window? | Lola | the teacher / Ali | 4
c What does the teacher say? | Sit down, please. | Close your books. / Run! | 5
== twenty | 11 dan 20 gacha | От 11 до 20 | Eleven to twenty
w O‘n birdan o‘n oltigacha | От одиннадцати до шестнадцати | Eleven to sixteen :
+ numbers | num | eleven | одиннадцать | o‘n bir | I have eleven pencils. | У меня одиннадцать карандашей. | Menda o‘n bitta qalam bor.
+ numbers | num | twelve | двенадцать | o‘n ikki | I can see twelve eggs. | Я вижу двенадцать яиц. | Men o‘n ikkita tuxumni ko‘ryapman.
+ numbers | num | thirteen | тринадцать | o‘n uch | My sister is thirteen. | Моей сестре тринадцать лет. | Opam o‘n uch yoshda.
+ numbers | num | fourteen | четырнадцать | o‘n to‘rt | We have fourteen chairs. | У нас четырнадцать стульев. | Bizda o‘n to‘rtta stul bor.
+ numbers | num | fifteen | пятнадцать | o‘n besh | I can see fifteen stars. | Я вижу пятнадцать звёзд. | Men o‘n beshta yulduzni ko‘ryapman.
+ numbers | num | sixteen | шестнадцать | o‘n olti | My brother is sixteen. | Моему брату шестнадцать лет. | Akam o‘n olti yoshda.
w O‘n yettidan yigirmagacha | От семнадцати до двадцати | Seventeen to twenty :
+ numbers | num | seventeen | семнадцать | o‘n yetti | There are seventeen boys. | Там семнадцать мальчиков. | U yerda o‘n yettita o‘g‘il bola bor.
+ numbers | num | eighteen | восемнадцать | o‘n sakkiz | There are eighteen girls. | Там восемнадцать девочек. | U yerda o‘n sakkizta qiz bola bor.
+ numbers | num | nineteen | девятнадцать | o‘n to‘qqiz | The number is nineteen. | Это число девятнадцать. | Bu son — o‘n to‘qqiz.
+ numbers | num | twenty | двадцать | yigirma | I can count to twenty. | Я умею считать до двадцати. | Men yigirmagacha sanay olaman.
- numbers | n | number | число | son | My number is seven. | Моё число — семь. | Mening sonim — yetti.
- actions | v | count | считать | sanamoq | Let’s count the stars. | Давай посчитаем звёзды. | Kel, yulduzlarni sanaymiz.
grammar There is, there are
uz Biror joyda bitta narsa bor bo‘lsa — **There is**: **There is a cat in the box.**
uz Ko‘p narsa bo‘lsa — **There are**: **There are twelve eggs.**
uz Savol: **How many eggs are there?** Javob: **There are twelve.**
ru Если где-то есть один предмет — **There is**: **There is a cat in the box.**
ru Если предметов много — **There are**: **There are twelve eggs.**
ru Вопрос: **How many eggs are there?** Ответ: **There are twelve.**
en For one thing say **There is**: **There is a cat in the box.**
en For more than one say **There are**: **There are twelve eggs.**
en Ask: **How many eggs are there?** Answer: **There are twelve.**
group There is … : a cat, one star, an egg, a table
group There are … : twelve cats, two eggs, five stars, ten tables
g There ____ a dog in the garden. | is | are / am | Bog‘da it bor. | В саду есть собака.
g There ____ eleven books on the desk. | are | is / am | Partada o‘n bitta kitob bor. | На парте одиннадцать книг.
g How ____ chairs are there? | many | old / big | Nechta stul bor? | Сколько там стульев?
g There are fifteen ____. | stars | star / a star | O‘n beshta yulduz bor. | Там пятнадцать звёзд.
G There ____ one egg in the box. | is | are / have | Qutida bitta tuxum bor. | В коробке одно яйцо.
G There ____ twenty children in the class. | are | is / has | Sinfda yigirmata bola bor. | В классе двадцать детей.
o There is a cat in the box. | Qutida mushuk bor. | В коробке кошка.
o There are twelve eggs. | O‘n ikkita tuxum bor. | Там двенадцать яиц.
o How many stars are there? | Nechta yulduz bor? | Сколько там звёзд?
talk How many are there?
p How many pencils are there? | Nechta qalam bor? | Сколько там карандашей?
p There are fourteen. | O‘n to‘rtta. | Четырнадцать.
p Let’s count! | Kel, sanaymiz! | Давай посчитаем!
p What number is it? | Bu qaysi son? | Какое это число?
p It’s nineteen. | Bu o‘n to‘qqiz. | Это девятнадцать.
p Well done! | Barakalla! | Молодец!
q How many eggs are there? | There are twelve.
q How old is your brother? | He’s sixteen.
q Can you count to twenty? | Yes, I can.
q What’s in the box? | A small cat.
story Twenty stars
s Ali and Lola are in the garden.
s It is night and the sky is black.
s “Let’s count the stars!” says Ali.
s “Eleven, twelve, thirteen…” says Lola.
s “There are twenty stars!” says Ali.
s “No, there are nineteen,” says Lola, “and one plane!”
t Ali and Lola are in the garden. | 1
f It is morning. | 2
t Lola can see nineteen stars. | 6
c What do they count? | stars | eggs / trees | 3
c What else can Lola see? | a plane | the sun / a kite | 6
== morning | Hafta kunlari | Дни недели | Days of the week
w Hafta kunlari | Дни недели | The days :
- time | n | Monday | понедельник | dushanba | We have English on Monday. | В понедельник у нас английский. | Dushanba kuni ingliz tili darsimiz bor.
- time | n | Tuesday | вторник | seshanba | I swim on Tuesday. | Во вторник я плаваю. | Seshanba kuni suzaman.
- time | n | Wednesday | среда | chorshanba | We draw on Wednesday. | В среду мы рисуем. | Chorshanba kuni rasm chizamiz.
- time | n | Thursday | четверг | payshanba | I read on Thursday. | В четверг я читаю. | Payshanba kuni kitob o‘qiyman.
- time | n | Friday | пятница | juma | We sing on Friday. | В пятницу мы поём. | Juma kuni qo‘shiq aytamiz.
- time | n | Saturday | суббота | shanba | I play on Saturday. | В субботу я играю. | Shanba kuni o‘ynayman.
- time | n | Sunday | воскресенье | yakshanba | We sleep late on Sunday. | В воскресенье мы спим допоздна. | Yakshanba kuni kech turamiz.
w Kun qismlari | Время суток | Parts of the day :
+ time | n | morning | утро | ertalab | I drink milk in the morning. | Утром я пью молоко. | Ertalab sut ichaman.
- time | n | afternoon | день (после обеда) | tushdan keyin | I play in the afternoon. | Днём я играю. | Tushdan keyin o‘ynayman.
- time | n | evening | вечер | kechqurun | We eat soup in the evening. | Вечером мы едим суп. | Kechqurun sho‘rva ichamiz.
+ time | n | night | ночь | tun | I sleep at night. | Ночью я сплю. | Tunda uxlayman.
- time | n | today | сегодня | bugun | It is Monday today. | Сегодня понедельник. | Bugun dushanba.
grammar on Monday, in the morning, at night
uz Hafta kuni bilan — **on**: **on Monday, on Sunday**.
uz Kun qismi bilan — **in the**: **in the morning, in the afternoon, in the evening**.
uz Esda tuting: **at night**.
ru С днём недели — **on**: **on Monday, on Sunday**.
ru С частью дня — **in the**: **in the morning, in the afternoon, in the evening**.
ru Запомните: **at night**.
en With days we say **on**: **on Monday, on Sunday**.
en With parts of the day we say **in the**: **in the morning, in the afternoon, in the evening**.
en Remember: **at night**.
group on … : Monday, Friday, Sunday, Tuesday
group in the … : morning, afternoon, evening
g I play football ____ Saturday. | on | in / at | Shanba kuni futbol o‘ynayman. | В субботу я играю в футбол.
g I drink tea ____ the morning. | in | on / at | Ertalab choy ichaman. | Утром я пью чай.
g I sleep ____ night. | at | on / in | Tunda uxlayman. | Ночью я сплю.
g What day is it ____? | today | Monday / night | Bugun qaysi kun? | Какой сегодня день?
G We have music ____ Friday. | on | at / in | Juma kuni musiqa darsimiz bor. | В пятницу у нас музыка.
G We read ____ the evening. | in | at / on | Kechqurun kitob o‘qiymiz. | Вечером мы читаем.
o We have English on Monday. | Dushanba kuni ingliz tili darsimiz bor. | В понедельник у нас английский.
o I drink milk in the morning. | Ertalab sut ichaman. | Утром я пью молоко.
o What day is it today? | Bugun qaysi kun? | Какой сегодня день?
talk What day is it today?
p What day is it today? | Bugun qaysi kun? | Какой сегодня день?
p It’s Friday. | Bugun juma. | Сегодня пятница.
p Good evening, Grandma! | Xayrli kech, buvijon! | Добрый вечер, бабушка!
p Good night, Mum! | Xayrli tun, oyijon! | Спокойной ночи, мама!
p See you on Monday! | Dushanba kuni ko‘rishguncha! | До понедельника!
p Have a nice day! | Kuningiz yaxshi o‘tsin! | Хорошего дня!
q What day is it today? | It’s Friday.
q When do you swim? | On Tuesday.
q Good night, Lola! | Good night, Mum!
q Do you play in the evening? | No, I read in the evening.
story My week
s My name is Bobur and I am eight.
s On Monday I have English at school.
s On Wednesday I draw with my friend Sardor.
s On Saturday I play football in the garden.
s On Sunday I go to my grandmother’s house in the morning.
s She makes a big cake!
t Bobur has English on Monday. | 2
f Bobur draws with his sister. | 3
f He plays football on Friday. | 4
c Where does he go on Sunday? | to his grandmother’s house | to school / to the zoo | 5
c What does his grandmother make? | a cake | a kite / soup | 6
== happy | His-tuyg‘ular | Чувства | Feelings
w Kayfiyating qanday? | Какое у тебя настроение? | How do you feel?
+ people | a | happy | счастливый | baxtli | I am happy today. | Я сегодня счастлив. | Bugun men baxtliman.
+ people | a | sad | грустный | g‘amgin | The boy is sad. | Мальчик грустный. | Bola g‘amgin.
+ people | a | angry | сердитый | jahldor | My sister is angry. | Моя сестра сердится. | Opamning jahli chiqqan.
+ people | a | tired | уставший | charchagan | I am tired in the evening. | Вечером я уставший. | Kechqurun charchayman.
+ people | a | hungry | голодный | och | The cat is hungry. | Кошка голодная. | Mushuk och.
+ people | a | thirsty | хочет пить | chanqagan | I am thirsty. Water, please. | Я хочу пить. Воды, пожалуйста. | Men chanqadim. Iltimos, suv bering.
w Yana nima his qilasan? | Что ещё ты чувствуешь? | More feelings
+ people | a | hot | жарко, горячий | issiq | It is very hot today. | Сегодня очень жарко. | Bugun juda issiq.
+ people | a | cold | холодно, холодный | sovuq | It is cold in winter. | Зимой холодно. | Qishda sovuq bo‘ladi.
+ people | a | scared | испуганный | qo‘rqib ketgan | The rabbit is scared. | Кролик испуган. | Quyon qo‘rqib ketgan.
+ people | a | bored | скучающий | zerikkan | I am bored. Let’s play! | Мне скучно. Давай играть! | Men zerikdim. Kel, o‘ynaymiz!
+ people | a | ill | больной | kasal | Tom is ill today. | Том сегодня болеет. | Tom bugun kasal.
+ people | a | surprised | удивлённый | hayron | Mum is surprised. | Мама удивлена. | Oyim hayron.
x sad/ill sad/bored tired/bored tired/ill ill/cold hot/thirsty hot/tired sad/tired scared/surprised sad/scared hungry/sad hungry/bored bored/ill angry/bored
grammar I am, you are, he is, she is
uz **I am = I’m**, **you are = you’re**, **he is = he’s**, **she is = she’s**.
uz Yo‘q demoqchi bo‘lsak, **not** qo‘shamiz: **I’m not sad. He isn’t tired. They aren’t hungry.**
uz So‘rasak, so‘zlar joyini almashtiramiz: **You are happy. — Are you happy?**
ru **I am = I’m**, **you are = you’re**, **he is = he’s**, **she is = she’s**.
ru Чтобы сказать «не», добавляем **not**: **I’m not sad. He isn’t tired. They aren’t hungry.**
ru В вопросе слова меняются местами: **You are happy. — Are you happy?**
en **I am = I’m**, **you are = you’re**, **he is = he’s**, **she is = she’s**.
en To say no, add **not**: **I’m not sad. He isn’t tired. They aren’t hungry.**
en To ask, change the places: **You are happy. — Are you happy?**
g I ____ hungry. | am | is / are | Men ochman. | Я голодный.
g She ____ happy today. | is | are / am | U bugun xursand. | Она сегодня счастлива.
g ____ you tired? | Are | Is / Am | Charchadingmi? | Ты устал?
g He ____ sad. He’s happy. | isn’t | aren’t / don’t | U xafa emas. U xursand. | Он не грустный. Он счастлив.
G They ____ thirsty. | are | is / am | Ular chanqagan. | Они хотят пить.
G ____ he ill today? | Is | Are / Am | U bugun kasalmi? | Он сегодня болен?
o Are you hungry? | Ochmisan? | Ты голодный?
o She is very happy today. | U bugun juda xursand. | Она сегодня очень счастлива.
o I am not tired. | Men charchamadim. | Я не устал.
talk Are you OK?
p Are you OK? | Yaxshimisan? | С тобой всё в порядке?
p No, I’m not. I’m sad. | Yo‘q. Men xafaman. | Нет. Мне грустно.
p What’s the matter? | Nima bo‘ldi? | Что случилось?
p I’m hungry. | Qornim och. | Я голодный.
p Here is a sandwich. | Mana, buterbrod. | Вот бутерброд.
p Thank you! I’m happy now. | Rahmat! Endi xursandman. | Спасибо! Теперь я рад.
q Are you hungry? | Yes. I want a big sandwich.
q Is he ill? | Yes, he is. He’s in bed.
q Are you thirsty? | Yes. Water, please.
q Are they happy? | Yes, they are. They’re dancing!
story The hungry bear
s Teddy is a small brown bear.
s Today he is not happy.
s “Are you ill?” asks the rabbit.
s “No, I’m not. I’m very hungry!” says Teddy.
s The rabbit has got a big cake.
s Now Teddy and the rabbit are happy.
f Teddy is a big black bear. | 1
f Teddy is ill. | 4
t The rabbit has got a cake. | 5
c Why is Teddy sad? | He is hungry. | He is cold. / He is scared. | 4
c Who helps Teddy? | the rabbit | the frog / his mother | 5
== goat | Fermada va o‘rmonda | На ферме и в лесу | On the farm and in the wild
w Fermada | На ферме | On the farm : sheep duck
+ animals | n | goat | коза | echki | The goat eats grass. | Коза ест траву. | Echki o‘t yeydi.
+ animals | n | hen | курица | tovuq | The hen has two eggs. | У курицы два яйца. | Tovuqning ikkita tuxumi bor.
+ animals | n | donkey | осёл | eshak | The donkey is grey. | Осёл серый. | Eshak kulrang.
+ animals | n | mouse | мышь | sichqon | The mouse likes cheese. | Мышь любит сыр. | Sichqon pishloqni yaxshi ko‘radi.
w Yovvoyi hayvonlar | Дикие животные | Wild animals : zebra giraffe
+ animals | n | tiger | тигр | yo‘lbars | The tiger is orange and black. | Тигр оранжево-чёрный. | Yo‘lbars to‘q sariq va qora.
+ animals | n | snake | змея | ilon | The snake is long. | Змея длинная. | Ilon uzun.
+ animals | n | crocodile | крокодил | timsoh | The crocodile has big teeth. | У крокодила большие зубы. | Timsohning tishlari katta.
+ animals | n | hippo | бегемот | begemot | The hippo is in the water. | Бегемот в воде. | Begemot suvda.
grammar this, that, these, those
uz Yaqinda bitta — **this**, uzoqda bitta — **that**: **This is a goat. That is a hen.**
uz Yaqinda ko‘p — **these**, uzoqda ko‘p — **those**: **These are goats. Those are hens.**
ru Один рядом — **this**, один далеко — **that**: **This is a goat. That is a hen.**
ru Много рядом — **these**, много далеко — **those**: **These are goats. Those are hens.**
en One thing near you is **this**, one thing far away is **that**: **This is a goat. That is a hen.**
en Many things near you are **these**, many things far away are **those**: **These are goats. Those are hens.**
group This is … : a tiger, my cat, a snake, my horse
group These are … : tigers, my cats, two snakes, horses
g ____ is a goat. | This | These / Those | Bu echki. | Это коза.
g ____ are my ducks. | These | This / That | Bular mening o‘rdaklarim. | Это мои утки.
g These ____ sheep. | are | is / am | Bular qo‘ylar. | Это овцы.
g What’s ____? — It’s a hippo. | that | those / these | Anavi nima? — Bu begemot. | Что это там? — Это бегемот.
G ____ are tigers. | Those | That / This | Anavilar yo‘lbarslar. | То тигры.
G What are ____? — They’re hens. | those | that / this | Anavilar nima? — Ular tovuqlar. | Кто это там? — Это курицы.
o These are my goats. | Bular mening echkilarim. | Это мои козы.
o That snake is very long. | Anavi ilon juda uzun. | Та змея очень длинная.
o What are those animals? | Anavi hayvonlar nima? | Что это там за животные?
talk What are these?
p Look! What’s that? | Qara! Anavi nima? | Смотри! Что это там?
p It’s a giraffe. It’s tall! | Bu jirafa. Bo‘yi baland! | Это жираф. Он высокий!
p What are these? | Bular nima? | Кто это?
p They’re baby ducks. | Bular o‘rdakchalar. | Это утята.
p Is that a snake? | Anavi ilonmi? | Это там змея?
p Yes! Don’t touch it! | Ha! Unga tegma! | Да! Не трогай её!
q What’s that? | It’s a giraffe.
q What are these? | They’re baby ducks.
q Is the mouse big? | No, it’s small.
q Where is the hippo? | It’s in the water.
story The farm
s Grandfather has got a farm.
s There are ten sheep and three goats on the farm.
s The donkey is grey and very old.
s Lola gives bread to the ducks.
s A small mouse runs under the table.
s “This is my favourite animal!” says Lola.
s “It’s so funny!”
f There are ten goats on the farm. | 2
t The donkey is old. | 3
t The ducks eat bread. | 4
c Where does the mouse run? | under the table | to the garden / into the house | 5
c What is Lola’s favourite animal? | the mouse | the donkey / the duck | 6
== living-room | Uyimiz ichida | У нас дома | Inside our house
w Xonalar va buyumlar | Комнаты и вещи | Rooms and things : bed
+ family | n | bedroom | спальня | yotoqxona | My bedroom is small. | Моя спальня маленькая. | Yotoqxonam kichkina.
+ family | n | living room | гостиная | mehmonxona | We play in the living room. | Мы играем в гостиной. | Mehmonxonada o‘ynaymiz.
+ family | n | mirror | зеркало | oyna | The mirror is in the bathroom. | Зеркало в ванной. | Oyna hammomda.
+ family | n | cupboard | шкаф | shkaf | The cups are in the cupboard. | Чашки в шкафу. | Finjonlar shkafda.
+ family | n | TV | телевизор | televizor | The TV is on the wall. | Телевизор на стене. | Televizor devorda.
w Uy atrofida | Вокруг дома | Around the house :
+ family | n | wall | стена | devor | The wall is white. | Стена белая. | Devor oq.
+ family | n | floor | пол | pol | The toys are on the floor. | Игрушки на полу. | O‘yinchoqlar polda.
+ family | n | carpet | ковёр | gilam | The carpet is red. | Ковёр красный. | Gilam qizil.
+ family | n | fridge | холодильник | muzlatkich | The milk is in the fridge. | Молоко в холодильнике. | Sut muzlatkichda.
+ family | n | stairs | лестница | zina | The stairs are brown. | Лестница коричневая. | Zina jigarrang.
+ family | n | balcony | балкон | balkon | The flowers are on the balcony. | Цветы на балконе. | Gullar balkonda.
x bed/bedroom living-room/tv living-room/bedroom floor/carpet cupboard/fridge wall/floor living-room/carpet
grammar next to, behind, between
uz **next to** — yonida, **behind** — orqasida, **in front of** — oldida, **between** — ikkisining orasida.
uz **The lamp is next to the bed. The ball is between the chair and the table.**
ru **next to** — рядом с, **behind** — за, позади, **in front of** — перед, **between** — между двумя.
ru **The lamp is next to the bed. The ball is between the chair and the table.**
en **next to**, **behind**, **in front of** and **between** say where things are.
en **The lamp is next to the bed. The ball is between the chair and the table.**
g The lamp is ____ to the bed. | next | behind / between | Lampa karavot yonida. | Лампа рядом с кроватью.
g The cat is ____ the sofa. I can’t see it! | behind | on / next | Mushuk divan orqasida. Men uni ko‘rmayapman! | Кошка за диваном. Я её не вижу!
g The ball is ____ the chair and the table. | between | behind / next | To‘p stul bilan stol orasida. | Мяч между стулом и столом.
g The car is in front ____ the house. | of | to / at | Mashina uy oldida. | Машина перед домом.
G The mirror is next ____ the window. | to | of / in | Oyna deraza yonida. | Зеркало рядом с окном.
G The milk is ____ the fridge. | in | between / at | Sut muzlatkichda. | Молоко в холодильнике.
o The lamp is next to the bed. | Lampa karavot yonida. | Лампа рядом с кроватью.
o The dog is behind the sofa. | It divan orqasida. | Собака за диваном.
o Where are the flowers? | Gullar qayerda? | Где цветы?
talk Where is my ball?
p Where is my ball, Mum? | Oyi, to‘pim qani? | Мама, где мой мяч?
p Is it behind the sofa? | Divan orqasida emasmi? | Может, он за диваном?
p No, it isn’t. | Yo‘q. | Нет.
p Look next to the fridge. | Muzlatkich yoniga qara. | Посмотри рядом с холодильником.
p Here it is! Thank you! | Mana u! Rahmat! | Вот он! Спасибо!
q Where is my ball? | It’s behind the sofa.
q Where are the cups? | They’re in the cupboard.
q Is there a mirror in your bedroom? | Yes, there is.
q How many rooms are there? | There are four.
story Where is Tim?
s Tim is a small white cat.
s He is not in the bedroom and he is not on the sofa.
s Lola looks behind the TV.
s She looks under the table.
s “Mum, where is Tim?” she asks.
s Mum opens the cupboard.
s Tim is between the cups, and he is asleep!
f Tim is a black cat. | 1
t Lola looks behind the TV. | 3
f Tim is on the sofa. | 2
c Who opens the cupboard? | Mum | Lola / Tim | 6
c Where is Tim? | between the cups | under the table / behind the TV | 7
== carrot | Bozorda | На рынке | At the market
w Sabzavot va mevalar | Овощи и фрукты | Vegetables and fruit
+ food | n | carrot | морковь | sabzi | The carrot is orange. | Морковь оранжевая. | Sabzi to‘q sariq.
+ food | n | potato | картошка | kartoshka | This is a big potato. | Это большая картошка. | Bu katta kartoshka.
+ food | n | tomato | помидор | pomidor | The tomato is red. | Помидор красный. | Pomidor qizil.
+ food | n | onion | лук | piyoz | I don’t like onion. | Я не люблю лук. | Men piyozni yoqtirmayman.
+ food | n | lemon | лимон | limon | The lemon is yellow. | Лимон жёлтый. | Limon sariq.
+ food | n | watermelon | арбуз | tarvuz | The watermelon is very big. | Арбуз очень большой. | Tarvuz juda katta.
w Dasturxonda | На столе | On the table
+ food | n | chicken | курица (мясо) | tovuq go‘shti | We eat chicken on Sunday. | В воскресенье мы едим курицу. | Yakshanba kuni tovuq go‘shti yeymiz.
+ food | n | meat | мясо | go‘sht | The meat is in the fridge. | Мясо в холодильнике. | Go‘sht muzlatkichda.
+ food | n | cheese | сыр | pishloq | I eat bread and cheese. | Я ем хлеб с сыром. | Men pishloq bilan non yeyman.
+ food | n | sandwich | бутерброд | buterbrod | I want a sandwich. | Я хочу бутерброд. | Men buterbrod xohlayman.
+ food | n | salad | салат | salat | Mum makes a salad. | Мама делает салат. | Oyim salat tayyorlaydi.
+ food | n | chocolate | шоколад | shokolad | He likes chocolate. | Он любит шоколад. | U shokoladni yaxshi ko‘radi.
x chicken/meat salad/tomato salad/onion sandwich/cheese salad/carrot
grammar He likes, she likes
uz **I, you, we, they** bilan — **like**; **he, she, it** bilan — **likes**.
uz **I like cheese. My brother likes cheese.**
uz Yoqmasa: **I don’t like onion. She doesn’t like onion.**
ru С **I, you, we, they** говорим **like**, а с **he, she, it** — **likes**.
ru **I like cheese. My brother likes cheese.**
ru Если не нравится: **I don’t like onion. She doesn’t like onion.**
en Say **like** with **I, you, we, they** and **likes** with **he, she, it**.
en **I like cheese. My brother likes cheese.**
en To say no: **I don’t like onion. She doesn’t like onion.**
group … like cheese : I, we, they, you
group … likes cheese : he, she, my cat, Lola
g He ____ chocolate. | likes | like / liking | U shokoladni yaxshi ko‘radi. | Он любит шоколад.
g I ____ carrots. | like | likes / am | Men sabzini yaxshi ko‘raman. | Я люблю морковь.
g She ____ like onion. | doesn’t | don’t / isn’t | U piyozni yoqtirmaydi. | Она не любит лук.
g They ____ like meat. | don’t | doesn’t / aren’t | Ular go‘shtni yoqtirmaydi. | Они не любят мясо.
G My cat ____ chicken. | likes | like / is | Mushugim tovuq go‘shtini yaxshi ko‘radi. | Моя кошка любит курицу.
G We ____ salad. | like | likes / are | Biz salatni yaxshi ko‘ramiz. | Мы любим салат.
o My brother likes watermelon. | Ukam tarvuzni yaxshi ko‘radi. | Мой брат любит арбуз.
o She doesn’t like onion. | U piyozni yoqtirmaydi. | Она не любит лук.
o We like bread and cheese. | Biz pishloqli nonni yaxshi ko‘ramiz. | Мы любим хлеб с сыром.
talk Would you like some salad?
p Can I help you? | Sizga yordam beraymi? | Вам помочь?
p Two lemons, please. | Iltimos, ikkita limon bering. | Два лимона, пожалуйста.
p Would you like some salad? | Salat yeysanmi? | Хочешь салата?
p Yes, please. | Ha, iltimos. | Да, пожалуйста.
p No, thank you. | Yo‘q, rahmat. | Нет, спасибо.
p It’s very good! | Juda mazali! | Очень вкусно!
q Would you like some salad? | Yes, please. I love salad.
q Does he like chocolate? | Yes, he does.
q What colour is the lemon? | It’s yellow.
q What do you want? | Two tomatoes, please.
story At the market
s It is Saturday and Mum and Bobur are at the market.
s Mum wants four tomatoes, three carrots and one onion.
s Bobur doesn’t like onion.
s “Look, Mum! A watermelon!” he says.
s The watermelon is big and Bobur is small.
s Mum carries the bag and Dad carries the watermelon!
t They are at the market on Saturday. | 1
f Bobur likes onion. | 3
f Mum wants five carrots. | 2
c What does Bobur want? | the watermelon | the onion / a sandwich | 4
c Who carries the watermelon? | Dad | Mum / Bobur | 6
== face | Men qanday ko‘rinaman | Как я выгляжу | What I look like
w Tana a’zolari | Части тела | More of my body
+ body | n | face | лицо | yuz | Wash your face. | Умой лицо. | Yuzingni yuv.
+ body | n | arm | рука (до плеча) | qo‘l (yelkagacha) | Raise your arm, please. | Подними руку, пожалуйста. | Iltimos, qo‘lingni ko‘tar.
+ body | n | foot | стопа | oyoq kafti | My foot is small. | Моя стопа маленькая. | Oyoq kaftim kichkina.
+ body | n | tail | хвост | dum | The cat has a long tail. | У кошки длинный хвост. | Mushukning dumi uzun.
+ body | n | wing | крыло | qanot | The bird has a blue wing. | У птицы синее крыло. | Qushning qanoti ko‘k.
+ body | n | tummy | животик | qorin | My tummy is full. | Мой животик полный. | Qornim to‘q.
w Qanday? | Какой? | What is it like?
+ other | a | long | длинный | uzun | She has long hair. | У неё длинные волосы. | Uning sochi uzun.
+ other | a | short | короткий | qisqa | My hair is short. | У меня короткие волосы. | Mening sochim qisqa.
+ other | a | big | большой | katta | The elephant is big. | Слон большой. | Fil katta.
+ other | a | small | маленький | kichkina | The mouse is small. | Мышь маленькая. | Sichqon kichkina.
- other | a | new | новый | yangi | I have a new bag. | У меня новый рюкзак. | Menda yangi sumka bor.
- other | a | old | старый | eski | This is an old car. | Это старая машина. | Bu eski mashina.
x face/arm long/short tail/long big/small tummy/arm
grammar have got, has got
uz **I, you, we, they** bilan — **have got**; **he, she, it** bilan — **has got**.
uz **I have got a new bag. The cat has got a long tail.**
uz Savol: **Have you got a pen? Has she got a sister?**
ru С **I, you, we, they** говорим **have got**, а с **he, she, it** — **has got**.
ru **I have got a new bag. The cat has got a long tail.**
ru Вопрос: **Have you got a pen? Has she got a sister?**
en Say **have got** with **I, you, we, they** and **has got** with **he, she, it**.
en **I have got a new bag. The cat has got a long tail.**
en To ask: **Have you got a pen? Has she got a sister?**
group … have got : I, we, you, the cats
group … has got : he, she, my dog, the bird
g The dog ____ got a short tail. | has | have / is | Itning dumi qisqa. | У собаки короткий хвост.
g I ____ got long hair. | have | has / am | Mening sochim uzun. | У меня длинные волосы.
g ____ you got a pen? | Have | Has / Are | Senda ruchka bormi? | У тебя есть ручка?
g ____ she got a brother? | Has | Have / Is | Uning ukasi bormi? | У неё есть брат?
G They ____ got a new car. | have | has / are | Ularda yangi mashina bor. | У них новая машина.
G A bird ____ got two wings. | has | have / is | Qushning ikkita qanoti bor. | У птицы два крыла.
o The cat has got a long tail. | Mushukning dumi uzun. | У кошки длинный хвост.
o Have you got a sister? | Opang bormi? | У тебя есть сестра?
o We have got a new teacher. | Bizda yangi o‘qituvchi bor. | У нас новый учитель.
talk Who is it?
p Is it a boy or a girl? | Bu o‘g‘il bolami yoki qizmi? | Это мальчик или девочка?
p It’s a girl. | Bu qiz bola. | Это девочка.
p Has she got long hair? | Uning sochi uzunmi? | У неё длинные волосы?
p Yes, she has. | Ha, uzun. | Да.
p Has she got blue eyes? | Ko‘zlari ko‘kmi? | У неё голубые глаза?
p No, she hasn’t. | Yo‘q. | Нет.
q Has she got long hair? | Yes, she has.
q Have you got a pet? | Yes, I have. It’s a cat.
q What colour are your eyes? | They’re brown.
q Is it a boy or a girl? | It’s a girl.
story My robot
s I have got a new robot.
s His name is Zed.
s Zed has got a big head and short legs.
s He has got four long arms and green eyes.
s He hasn’t got any hair.
s He can dance, but he can’t swim!
f Zed has got long legs. | 3
t Zed has got four arms. | 4
f Zed has got black hair. | 5
c What colour are his eyes? | green | blue / brown | 4
c What can Zed do? | He can dance. | He can swim. / He can sing. | 6
== get-up | Mening kunim | Мой день | My day
w Ertalab | Утром | In the morning
+ actions | v | get up | вставать (с постели) | uyqudan turmoq | I get up at seven. | Я встаю в семь. | Men soat yettida turaman.
+ actions | v | wash | мыть | yuvmoq | I wash my hands. | Я мою руки. | Men qo‘limni yuvaman.
+ actions | v | have breakfast | завтракать | nonushta qilmoq | We have breakfast in the kitchen. | Мы завтракаем на кухне. | Biz oshxonada nonushta qilamiz.
+ actions | v | go to school | идти в школу | maktabga bormoq | I go to school with my friend. | Я хожу в школу с другом. | Maktabga do‘stim bilan boraman.
+ actions | v | learn | учиться, учить | o‘rganmoq | We learn English at school. | В школе мы учим английский. | Maktabda ingliz tilini o‘rganamiz.
+ actions | v | have lunch | обедать | tushlik qilmoq | I have lunch at one. | Я обедаю в час. | Men soat birda tushlik qilaman.
w Darsdan keyin | После уроков | After school
+ actions | v | go home | идти домой | uyga bormoq | I go home by bus. | Я еду домой на автобусе. | Uyga avtobusda boraman.
+ actions | v | do homework | делать уроки | uy vazifasini qilmoq | I do homework in my room. | Я делаю уроки в своей комнате. | Uy vazifasini xonamda qilaman.
+ actions | v | watch TV | смотреть телевизор | televizor ko‘rmoq | We watch TV in the evening. | Вечером мы смотрим телевизор. | Kechqurun televizor ko‘ramiz.
+ actions | v | help | помогать | yordam bermoq | I help my mother. | Я помогаю маме. | Men onamga yordam beraman.
+ actions | v | have a shower | принимать душ | dush qabul qilmoq | I have a shower in the evening. | Вечером я принимаю душ. | Kechqurun dush qabul qilaman.
+ actions | v | go to bed | ложиться спать | uxlashga yotmoq | I go to bed at nine. | Я ложусь спать в девять. | Men soat to‘qqizda uxlashga yotaman.
x have-breakfast/have-lunch get-up/go-to-bed go-to-school/go-home learn/do-homework wash/have-a-shower
grammar I get up, she gets up
uz Har kuni qiladigan ishimizni shunday aytamiz: **I get up at seven.**
uz **he, she, it** bilan fe’lga **-s** qo‘shamiz: **She gets up at seven. He washes his hands.**
uz Esda tuting: **go — goes, do — does, have — has**.
ru Так говорим о том, что делаем каждый день: **I get up at seven.**
ru С **he, she, it** добавляем к глаголу **-s**: **She gets up at seven. He washes his hands.**
ru Запомните: **go — goes, do — does, have — has**.
en This is how we talk about every day: **I get up at seven.**
en With **he, she, it** the verb takes **-s**: **She gets up at seven. He washes his hands.**
en Remember: **go — goes, do — does, have — has**.
g She ____ up at seven. | gets | get / getting | U soat yettida turadi. | Она встаёт в семь.
g I ____ to school with my friend. | go | goes / going | Maktabga do‘stim bilan boraman. | Я хожу в школу с другом.
g He ____ breakfast at eight. | has | have / having | U soat sakkizda nonushta qiladi. | Он завтракает в восемь.
g We ____ TV in the evening. | watch | watches / watching | Kechqurun televizor ko‘ramiz. | Вечером мы смотрим телевизор.
G My brother ____ home at two. | goes | go / going | Akam soat ikkida uyga boradi. | Мой брат идёт домой в два.
G They ____ their hands. | wash | washes / washing | Ular qo‘llarini yuvadi. | Они моют руки.
o I get up at seven. | Men soat yettida turaman. | Я встаю в семь.
o She goes to school by bus. | U maktabga avtobusda boradi. | Она ездит в школу на автобусе.
o He helps his mother. | U onasiga yordam beradi. | Он помогает маме.
talk What time do you get up?
p What time is it? | Soat necha bo‘ldi? | Который час?
p It’s eight o’clock. | Soat sakkiz. | Восемь часов.
p What time do you get up? | Soat nechada turasan? | Во сколько ты встаёшь?
p I get up at seven. | Soat yettida turaman. | Я встаю в семь.
p When do you go to bed? | Qachon uxlashga yotasan? | Когда ты ложишься спать?
p At nine o’clock. | Soat to‘qqizda. | В девять часов.
q What time do you get up? | At seven o’clock.
q How do you go to school? | By bus.
q Who do you help? | I help my mother.
q Where do you have breakfast? | In the kitchen.
story Madina’s day
s Madina gets up at seven o’clock.
s She washes her face and has breakfast.
s She goes to school with her brother.
s At two o’clock she goes home and helps her grandmother.
s In the evening she does her homework.
s Then she reads a book and goes to bed at nine.
t Madina gets up at seven. | 1
f She goes to school with her father. | 3
f She goes home at five. | 4
c Who does she help? | her grandmother | her teacher / her sister | 4
c When does she do her homework? | in the evening | in the morning / at night | 5
== football | Sport va qiziqishlar | Спорт и увлечения | Sports and hobbies
w Sport | Спорт | Sports
+ sport | n | football | футбол | futbol | We play football on Sunday. | В воскресенье мы играем в футбол. | Yakshanba kuni futbol o‘ynaymiz.
+ sport | n | basketball | баскетбол | basketbol | He plays basketball at school. | Он играет в баскетбол в школе. | U maktabda basketbol o‘ynaydi.
+ sport | n | tennis | теннис | tennis | My sister plays tennis. | Моя сестра играет в теннис. | Opam tennis o‘ynaydi.
+ sport | n | chess | шахматы | shaxmat | I play chess with my father. | Я играю в шахматы с папой. | Men dadam bilan shaxmat o‘ynayman.
+ sport | v | skate | кататься на коньках | konkida uchmoq | I can skate in winter. | Зимой я могу кататься на коньках. | Qishda konkida ucha olaman.
+ sport | v | ride a bike | кататься на велосипеде | velosiped haydamoq | I can ride a bike. | Я умею кататься на велосипеде. | Men velosiped hayday olaman.
w Musiqa va san’at | Музыка и искусство | Music and art
+ other | n | guitar | гитара | gitara | He can play the guitar. | Он умеет играть на гитаре. | U gitara chala oladi.
+ other | n | piano | пианино | pianino | She plays the piano. | Она играет на пианино. | U pianino chaladi.
+ actions | v | paint | рисовать красками | bo‘yoq bilan chizmoq | I like to paint. | Я люблю рисовать красками. | Bo‘yoq bilan chizishni yaxshi ko‘raman.
+ other | n | song | песня | qo‘shiq | This is my favourite song. | Это моя любимая песня. | Bu mening sevimli qo‘shig‘im.
+ actions | v | take photos | фотографировать | rasmga olmoq | I take photos of my cat. | Я фотографирую свою кошку. | Mushugimni rasmga olaman.
- other | n | game | игра (одна) | o‘yin | Chess is a good game. | Шахматы — хорошая игра. | Shaxmat — yaxshi o‘yin.
grammar I like swimming
uz Mashg‘ulot yoqsa, **like** dan keyin fe’lga **-ing** qo‘shamiz: **I like swimming. She likes painting.**
uz Yozuvga qarang: **dance — dancing, ride — riding, swim — swimming**.
ru Если нравится занятие, после **like** добавляем к глаголу **-ing**: **I like swimming. She likes painting.**
ru Обратите внимание на письмо: **dance — dancing, ride — riding, swim — swimming**.
en When you enjoy doing something, say **like** and add **-ing**: **I like swimming. She likes painting.**
en Look at the spelling: **dance — dancing, ride — riding, swim — swimming**.
g I like ____. | swimming | swims / swam | Men suzishni yaxshi ko‘raman. | Я люблю плавать.
g She ____ painting. | likes | like / is like | U rasm chizishni yaxshi ko‘radi. | Она любит рисовать.
g He can ____ the guitar. | play | plays / playing | U gitara chala oladi. | Он умеет играть на гитаре.
g Do you like ____ photos? | taking | take a / takes | Rasmga olishni yaxshi ko‘rasanmi? | Ты любишь фотографировать?
G We like ____ chess. | playing | plays / played | Biz shaxmat o‘ynashni yaxshi ko‘ramiz. | Мы любим играть в шахматы.
G She can ____ a bike. | ride | rides / riding | U velosiped hayday oladi. | Она умеет кататься на велосипеде.
o I like playing football. | Men futbol o‘ynashni yaxshi ko‘raman. | Я люблю играть в футбол.
o She can play the piano. | U pianino chala oladi. | Она умеет играть на пианино.
o Do you like singing? | Qo‘shiq aytishni yaxshi ko‘rasanmi? | Ты любишь петь?
talk What’s your hobby?
p What’s your hobby? | Nimaga qiziqasan? | Какое у тебя хобби?
p I like painting. | Rasm chizishni yaxshi ko‘raman. | Я люблю рисовать.
p Can you play the guitar? | Gitara chala olasanmi? | Ты умеешь играть на гитаре?
p Not very well. | Unchalik emas. | Не очень хорошо.
p Let’s play chess! | Kel, shaxmat o‘ynaymiz! | Давай сыграем в шахматы!
p Good idea! | Yaxshi fikr! | Хорошая идея!
q What’s your hobby? | I like painting.
q Let’s play chess! | Good idea!
q Can your brother skate? | Yes, he can. He skates very well.
q When do you play football? | On Sunday.
story Three friends
s Ali, Lola and Jasur are friends.
s Ali likes sport and he plays basketball on Friday.
s Lola can play the piano and she sings very well.
s Jasur doesn’t like singing.
s He likes taking photos.
s On Sunday the three friends ride their bikes in the park.
t Ali plays basketball. | 2
f Lola plays the guitar. | 3
f Jasur likes singing. | 4
c What does Jasur like? | taking photos | playing chess / painting | 5
c Where do they ride their bikes? | in the park | at school / in the garden | 6
== cook | Hozir nima qilyapsan? | Что ты делаешь? | What are you doing?
w Harakatda | В движении | On the move
+ actions | v | walk | ходить пешком | piyoda yurmoq | We walk to school. | Мы ходим в школу пешком. | Maktabga piyoda boramiz.
+ actions | v | fly | летать | uchmoq | Birds can fly. | Птицы умеют летать. | Qushlar ucha oladi.
+ actions | v | climb | лазить | tirmashib chiqmoq | Monkeys can climb trees. | Обезьяны умеют лазить по деревьям. | Maymunlar daraxtga chiqa oladi.
+ actions | v | throw | бросать | otmoq | Please throw the ball to me. | Брось мне мяч, пожалуйста. | Iltimos, to‘pni menga ot.
+ actions | v | catch | ловить | ilib olmoq | I can catch the ball. | Я могу поймать мяч. | Men to‘pni ilib ola olaman.
+ actions | v | kick | пинать | tepmoq | Don’t kick the ball here. | Не пинай здесь мяч. | Bu yerda to‘p tepma.
w Uyda | Дома | At home
+ actions | v | cook | готовить | ovqat pishirmoq | I cook with my mother. | Я готовлю с мамой. | Men onam bilan ovqat pishiraman.
+ actions | v | clean | убирать | tozalamoq | We clean our room on Sunday. | В воскресенье мы убираем комнату. | Yakshanba kuni xonamizni tozalaymiz.
+ actions | v | smile | улыбаться | jilmaymoq | Babies smile a lot. | Малыши много улыбаются. | Chaqaloqlar ko‘p jilmayadi.
+ actions | v | cry | плакать | yig‘lamoq | Please don’t cry. | Не плачь, пожалуйста. | Iltimos, yig‘lama.
+ actions | v | talk | разговаривать | gaplashmoq | I talk to my friends. | Я разговариваю с друзьями. | Do‘stlarim bilan gaplashaman.
+ actions | v | wait | ждать | kutmoq | Please wait for me. | Подожди меня, пожалуйста. | Iltimos, meni kut.
x throw/catch kick/throw catch/kick
grammar I am reading now
uz Hozir bo‘layotgan ishni **am / is / are** va **-ing** bilan aytamiz: **I am reading. She is cooking. They are playing.**
uz Savol: **What are you doing?** Javob: **I’m drawing.**
ru О том, что происходит сейчас, говорим с **am / is / are** и **-ing**: **I am reading. She is cooking. They are playing.**
ru Вопрос: **What are you doing?** Ответ: **I’m drawing.**
en For what is happening now use **am / is / are** and **-ing**: **I am reading. She is cooking. They are playing.**
en Ask: **What are you doing?** Answer: **I’m drawing.**
g She is ____ now. | cooking | cook / cooks | U hozir ovqat pishiryapti. | Она сейчас готовит.
g They ____ playing in the park. | are | is / am | Ular bog‘da o‘ynayapti. | Они играют в парке.
g I ____ waiting for my friend. | am | is / are | Men do‘stimni kutyapman. | Я жду друга.
g What are you ____? | doing | do / does | Nima qilyapsan? | Что ты делаешь?
G The baby ____ crying. | is | are / am | Chaqaloq yig‘layapti. | Малыш плачет.
G We are ____ our room. | cleaning | clean / cleans | Biz xonamizni tozalayapmiz. | Мы убираем комнату.
o She is cooking in the kitchen. | U oshxonada ovqat pishiryapti. | Она готовит на кухне.
o What are you doing? | Nima qilyapsan? | Что ты делаешь?
o The birds are flying. | Qushlar uchyapti. | Птицы летят.
talk On the phone
p Hello! Is that Ali? | Allo! Bu Alimi? | Алло! Это Али?
p Yes, it’s me. | Ha, bu men. | Да, это я.
p What are you doing? | Nima qilyapsan? | Что ты делаешь?
p I’m cleaning my room. | Xonamni tozalayapman. | Я убираю в комнате.
p Can you come and play? | Chiqib o‘ynaysanmi? | Ты выйдешь поиграть?
p Yes! Wait for me! | Ha! Meni kut! | Да! Подожди меня!
q What are you doing? | I’m cleaning my room.
q Where is Mum? | She’s cooking in the kitchen.
q Why is the baby crying? | He’s hungry.
q Can you come and play? | Yes! Wait for me!
story In the park
s It is a sunny day and we are in the park.
s My mother is sitting and talking to her friend.
s My father is taking photos.
s My little brother is throwing a ball.
s The dog is catching it!
s I am climbing a tree, and I can see everything.
f Mother is running. | 2
t Father is taking photos. | 3
f The cat is catching the ball. | 5
c Who is throwing the ball? | my little brother | my father / the dog | 4
c Where am I? | in a tree | on a bench / at home | 6
== beach | Yozda | Летом | In summer
w Dengiz bo‘yida | На море | By the sea
+ nature | n | sea | море | dengiz | The sea is blue. | Море синее. | Dengiz ko‘k.
+ nature | n | sand | песок | qum | The sand is hot. | Песок горячий. | Qum issiq.
+ nature | n | shell | ракушка | chig‘anoq | I have a pink shell. | У меня розовая ракушка. | Menda pushti chig‘anoq bor.
+ transport | n | boat | лодка | qayiq | The boat is on the water. | Лодка на воде. | Qayiq suvda.
+ clothes | n | sunglasses | солнечные очки | quyosh ko‘zoynagi | My sunglasses are black. | Мои солнечные очки чёрные. | Mening quyosh ko‘zoynagim qora.
+ nature | n | beach | пляж | plyaj | We play on the beach. | Мы играем на пляже. | Biz plyajda o‘ynaymiz.
w Ob-havo | Погода | The weather
+ nature | a | sunny | солнечно | quyoshli | It is sunny today. | Сегодня солнечно. | Bugun quyoshli.
+ nature | a | rainy | дождливо | yomg‘irli | It is a rainy day. | Сегодня дождливый день. | Bugun yomg‘irli kun.
+ nature | a | windy | ветрено | shamolli | It is windy. Let’s fly a kite! | Ветрено. Давай запустим змея! | Shamolli. Kel, varrak uchiramiz!
+ nature | a | snowy | снежно | qorli | I like snowy days. | Я люблю снежные дни. | Men qorli kunlarni yaxshi ko‘raman.
+ nature | a | cloudy | облачно | bulutli | It is cloudy, but not cold. | Облачно, но не холодно. | Bulutli, lekin sovuq emas.
- time | n | summer | лето | yoz | We swim in summer. | Летом мы плаваем. | Yozda suzamiz.
x sea/beach sand/beach shell/sand shell/beach sea/boat boat/beach rainy/cloudy
grammar Let’s go!
uz Birga nimadir qilishni taklif qilsak — **Let’s**: **Let’s swim! Let’s play!**
uz Keyin fe’l o‘zgarmaydi. Javob: **Good idea! / OK! / No, I’m tired.**
ru Чтобы предложить сделать что-то вместе, говорим **Let’s**: **Let’s swim! Let’s play!**
ru Глагол после него не меняется. Ответ: **Good idea! / OK! / No, I’m tired.**
en Say **Let’s** when you want to do something together: **Let’s swim! Let’s play!**
en The verb does not change. Answer: **Good idea! / OK! / No, I’m tired.**
g ____ go to the beach! | Let’s | Let / We’s | Kel, plyajga boramiz! | Давай пойдём на пляж!
g Let’s ____ in the sea! | swim | swims / swimming | Kel, dengizda suzamiz! | Давай поплаваем в море!
g It’s ____. Take your umbrella. | rainy | sunny / hot | Yomg‘ir yog‘yapti. Soyaboningni ol. | Идёт дождь. Возьми зонт.
g It’s ____. Take your sunglasses. | sunny | snowy / rainy | Quyosh charaqlayapti. Quyosh ko‘zoynagingni ol. | Солнечно. Возьми солнечные очки.
G Let’s ____ photos! | take | takes / taking | Kel, rasmga tushamiz! | Давай фотографироваться!
G It’s ____. Let’s fly a kite! | windy | rainy / snowy | Shamolli. Kel, varrak uchiramiz! | Ветрено. Давай запустим змея!
o Let’s swim in the sea! | Kel, dengizda suzamiz! | Давай поплаваем в море!
o It is very windy today. | Bugun juda shamolli. | Сегодня очень ветрено.
o We play on the beach. | Biz plyajda o‘ynaymiz. | Мы играем на пляже.
talk What’s the weather like?
p What’s the weather like? | Ob-havo qanday? | Какая погода?
p It’s sunny and hot. | Quyoshli va issiq. | Солнечно и жарко.
p Let’s go to the beach! | Kel, plyajga boramiz! | Давай пойдём на пляж!
p Great! I’ve got my hat. | Zo‘r! Shlyapam yonimda. | Отлично! Шляпа у меня с собой.
p Look at that boat! | Anavi qayiqqa qara! | Посмотри на ту лодку!
p It’s so beautiful! | Juda chiroyli! | Очень красиво!
q What’s the weather like? | It’s sunny and hot.
q Let’s go to the beach! | Great! Where is my hat?
q What’s that in the sand? | It’s a shell.
q What colour is the sea? | It’s blue.
story A day by the sea
s It is summer, and it is hot and sunny.
s Our family is by the sea.
s I am making a sand house with my brother.
s My sister has got five shells: two white and three pink.
s Dad is asleep under the umbrella.
s “Let’s put sand on his feet!” says my brother.
s Dad opens one eye and smiles.
f It is a rainy day. | 1
t I am making a house with my brother. | 3
f My sister has got three white shells. | 4
c What is Dad doing? | He is sleeping. | He is swimming. / He is cooking. | 5
c What does Dad do at the end? | He smiles. | He cries. / He runs. | 7
`)
}
