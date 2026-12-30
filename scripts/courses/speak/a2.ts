/** Spoken Russian A2: eight weeks from talking about work to an interview. */
import { l } from '../kit'
import { units, type Course } from './plan'

export const A2: Course = {
  file: 'russian-speaking-a2',
  seed: 6202,
  perPart: 4,
  typing: true,
  seconds: [60, 150],
  title: l('Rus tili A2: erkin suhbat', 'Разговорный русский A2', 'Spoken Russian A2'),
  description: l(
    '8 haftada qisqa javoblardan erkin suhbatga o‘tasiz: ish, voqealar, rejalar, safar, shifokor, telefon, fikr bildirish va ish suhbati. Har hafta: 16 ta so‘z, 8 ta tayyor ibora, ikkita suhbat, bitta oson qolip va gapirish kuni. A1 kursidan keyin o‘tiladi, ikkalasi birga 4 oyga mo‘ljallangan.',
    'За 8 недель — от коротких ответов к свободной беседе: работа, истории, планы, поездки, врач, телефон, мнение и собеседование. Каждую неделю: 16 слов, 8 готовых фраз, два диалога, одна простая модель и день разговора. Идёт после курса A1, вместе они рассчитаны на 4 месяца.',
    'From short answers to real conversation in 8 weeks: work, stories, plans, travel, doctor, phone, opinions and a job interview. Every week: 16 words, 8 ready phrases, two dialogues, one easy pattern and a speaking day. Taken after A1; four months together.'
  ),
  units: units(`
== office | Ishim | Моя работа | My work
can kasbingiz, ish joyingiz va ishingizda nima yoqishini aytib berasiz
w Kasblar | Профессии | Jobs
k engineer=инжене'р, programmer=программи'ст, driver=води'тель, chef=по'вар, nurse=медсестра', builder=строи'тель, office=о'фис, computer=компью'тер
w Ish joyida | На работе | At work
k manager=ме'неджер, earn=зараба'тывать, exam=экза'мен
+ n | colleague#colleague-ru | колле'га | hamkasb | Мой коллега говорит по-русски. | Hamkasbim ruscha gapiradi.
+ n | salary#salary-ru | зарпла'та | maosh | У него хорошая зарплата. | Uning maoshi yaxshi.
+ n | experience#experience-ru | о'пыт | tajriba | У меня есть опыт. | Menda tajriba bor.
+ n | boss#boss-ru | нача'льник | boshliq | Наш начальник добрый. | Boshlig‘imiz mehribon.
+ v | to become#become-ru | стать | bo‘lmoq (kasb egasi) | Она хочет стать врачом. | U shifokor bo‘lmoqchi.
p Кем вы рабо'таете? | Kim bo‘lib ishlaysiz? | What is your job?
p Я рабо'таю води'телем. | Men haydovchi bo‘lib ishlayman. | I work as a driver.
p Мне нра'вится моя' рабо'та. | Ishim menga yoqadi. | I like my job.
p Я рабо'таю здесь два го'да. | Bu yerda ikki yildan beri ishlayman. | I have worked here for two years.
p Я хочу' стать инжене'ром. | Men muhandis bo‘lmoqchiman. | I want to become an engineer.
p У меня' мно'го рабо'ты. | Ishim ko‘p. | I have a lot of work.
p Рабо'та тру'дная, но интере'сная. | Ish qiyin, lekin qiziq. | The work is hard but interesting.
p Я ищу' рабо'ту. | Men ish qidiryapman. | I am looking for a job.
snd **Нача'льник** — urg‘u ikkinchi bo‘g‘inda. **Рабо'таю** so‘zini «rabotayu» deb to‘liq ayting: oxirgi **-ю** kimligingizni bildiradi.
d Yangi tanish | Кем вы рабо'таете?
A Кем вы рабо'таете? | Kim bo‘lib ishlaysiz?
B Я рабо'таю по'варом в рестора'не. | Restoranda oshpaz bo‘lib ishlayman.
A Интере'сно! Давно'? | Qiziq! Anchadan berimi?
B Три го'да. А вы? | Uch yildan beri. Siz-chi?
A Я ещё учу'сь. Хочу' стать программи'стом. | Men hali o‘qiyman. Dasturchi bo‘lmoqchiman.
B Отли'чная профе'ссия! | Ajoyib kasb!
q Кем вы работаете? | Я работаю поваром. | Я работаю в пятницу. / Мой повар дома.
q Вы давно здесь работаете? | Да, три года. | Да, мне три года. / Нет, это далеко.
q Кем вы хотите стать? | Я хочу стать врачом. | Я хочу к врачу. / Врач дома.
v Suhbatdoshingizning kasbini so‘rayapsiz. | Кем вы работаете? | Кого вы ждёте? / Который час?
v Do‘stingiz chaqiryapti, lekin ishingiz ko‘p. | Извини, у меня много работы. | Извини, я ищу работу. / Мне нравится работа.
v Hozir ishsizsiz va ish topmoqchisiz. | Я ищу работу. | Я работаю здесь два года. / У меня много работы.
rule Я рабо'таю врачо'м
pic **Ish kiyimi.** Kasb nomi ishga chiqqanda **forma kiyadi**: erkak so‘z **-ом / -ем** (врач → врач**о'м**, води'тель → води'тел**ем**), **-а** bilan tugagan so‘z **-ой** (медсестра' → медсестр**о'й**). O‘zbekcha «…bo‘lib» o‘rnida shu forma turadi.
st **рабо'тать + kim bo‘lib?** **Он рабо'тает инжене'ром.**
st **стать / быть + kim?** **Я хочу' стать по'варом.**
st Oddiy tanishtirishda forma kerak emas: **Я врач.**
st Xuddi shu forma «bilan» ma’nosini beradi: **с дру'гом, с сестро'й**.
ex Моя' сестра' рабо'тает медсестро'й. | Opam hamshira bo‘lib ishlaydi.
ex Он хо'чет стать лётчиком. | U uchuvchi bo‘lmoqchi.
ex Я рабо'таю с бра'том. | Men akam bilan ishlayman.
no Я работаю врач. | Я работаю врачом. | **Работаю** dan keyin kasb **forma** kiyadi: **врачом**.
no Она хочет стать учитель. | Она хочет стать учителем. | **Стать** dan keyin ham forma: **учителем**.
g Мой папа работает ____. | водителем | водитель / водителя | Otam haydovchi bo‘lib ishlaydi.
g Я хочу ____ программистом. | стать | стал / стану | Men dasturchi bo‘lmoqchiman.
g Она работает ____ в больнице. | медсестрой | медсестра / медсестру | U kasalxonada hamshira bo‘lib ishlaydi.
g Я живу с ____. | братом | брат / брата | Men akam bilan yashayman.
G Кем он работает? — ____. | Поваром | Повар / Повара | U kim bo‘lib ishlaydi? — Oshpaz bo‘lib.
G Мой друг хочет стать ____. | инженером | инженер / инженеру | Do‘stim muhandis bo‘lmoqchi.
o Моя мама работает учителем в школе. | Onam maktabda o‘qituvchi bo‘lib ishlaydi.
o Я хочу стать хорошим врачом. | Men yaxshi shifokor bo‘lmoqchiman.
d Ish haqida | Как рабо'та?
A Как но'вая рабо'та? | Yangi ish qalay?
B Хорошо'! Колле'ги о'чень до'брые. | Yaxshi! Hamkasblar juda mehribon.
A А нача'льник? | Boshliq-chi?
B Стро'гий, но спра'ведливый. | Qattiqqo‘l, lekin adolatli.
A А зарпла'та? | Maosh-chi?
B Пока' ма'ленькая, но я учу'сь. | Hozircha kam, lekin o‘rganyapman.
q Как новая работа? | Хорошо, коллеги добрые. | Хорошо, я ищу работу. / Она в субботу.
q А какой у вас начальник? | Строгий, но справедливый. | Маленькая, но хорошая. / Два года.
q Вам нравится зарплата? | Пока маленькая, но я учусь. | Да, она строгая. / Она работает поваром.
v Ishingiz haqida: qiyin, lekin zerikarli emas. | Работа трудная, но интересная. | Работа лёгкая, но скучная. / Я не люблю работу.
v Shu joyda ikki yildan beri ishlaysiz. | Я работаю здесь два года. | Я работал два часа. / Мне два года.
v Orzuingizdagi kasbni aytyapsiz. | Я хочу стать инженером. | Я не инженер. / Я работал инженером.
story Но'вый по'вар
s Жасу'р всегда' хоте'л стать по'варом. | Jasur doim oshpaz bo‘lishni xohlardi.
s Снача'ла он рабо'тал официа'нтом. | Avval u ofitsiant bo‘lib ishladi.
s Одна'жды по'вар заболе'л, а го'сти жда'ли. | Bir kuni oshpaz kasal bo‘lib qoldi, mehmonlar esa kutardi.
s Нача'льник спроси'л: «Кто уме'ет гото'вить плов?» | Boshliq «Kim osh pishira oladi?» deb so‘radi.
s Жасу'р сказа'л: «Я! Меня' ба'бушка научи'ла». | Jasur «Men! Buvim o‘rgatgan», dedi.
s Го'сти е'ли плов и говори'ли: «О'чень вку'сно!» | Mehmonlar oshni yeb, «Juda mazali!» deyishdi.
s Тепе'рь Жасу'р рабо'тает по'варом. | Endi Jasur oshpaz bo‘lib ishlaydi.
s А ба'бушка — его' лу'чший гость. | Buvisi esa uning eng aziz mehmoni.
t Сначала Жасур работал официантом. | 2
f Готовить его научил начальник. | 5
t Гостям понравился плов. | 6
c Почему Жасур готовил плов? | Повар заболел | Он хотел есть / Гости ушли | 3
c Кем Жасур работает теперь? | Поваром | Официантом / Начальником | 7
mod Я рабо'таю води'телем. | Men haydovchi bo‘lib ishlayman.
mod Я рабо'таю в большо'й компа'нии уже' три го'да. | Katta kompaniyada uch yildan beri ishlayman.
mod Мой рабо'чий день начина'ется в во'семь. | Ish kunim sakkizda boshlanadi.
mod Рабо'та тру'дная, но интере'сная. | Ish qiyin, lekin qiziq.
mod Мне нра'вятся мои' колле'ги. | Hamkasblarim menga yoqadi.
mod Я хочу' стать нача'льником. | Men boshliq bo‘lmoqchiman.
ask Кем вы рабо'таете и'ли где вы у'читесь? | Kim bo‘lib ishlaysiz yoki qayerda o‘qiysiz? | Я рабо'таю… / Я учу'сь…
ask Что вы де'лаете на рабо'те и'ли на учёбе? | Ishda yoki o‘qishda nima qilasiz? | Ка'ждый день я…
ask Что вам нра'вится, а что не нра'вится? | Sizga nima yoqadi, nima yoqmaydi? | Мне нра'вится…, но не нра'вится…
ask Кем вы хоте'ли стать в де'тстве? | Bolaligingizda kim bo‘lmoqchi edingiz? | В де'тстве я хоте'л… / хоте'ла…
ask Кем рабо'тают ва'ши роди'тели? | Ota-onangiz kim bo‘lib ishlaydi? | Мой па'па рабо'тает…, а ма'ма…
say Besh tanishingizning kasbini ayting: «Мой сосе'д рабо'тает строи'телем».
say Do‘stingiz bilan ish haqida 2 daqiqa suhbatlashing: bir-biringizga 5 tadan savol bering.
== camera | Voqea aytib beraman | Рассказываю историю | Telling a story
can o‘tgan voqeani boshidan oxirigacha qiziqarli qilib aytib berasiz
w Voqea so‘zlari | Слова для истории | Story words
+ adv | at first#at-first-ru | снача'ла | avvaliga | Сначала было скучно. | Avvaliga zerikarli edi.
+ adv | suddenly#suddenly-ru | вдруг | birdan | Вдруг телефон зазвонил. | Birdan telefon jiringladi.
+ adv | in the end#in-the-end-ru | в конце' концо'в | oxir-oqibat | И в конце концов мы нашли ключ. | Oxir-oqibat kalitni topdik.
+ o | when#when-ru | когда' | qachon, …ganda | Я спал, когда ты звонил. | Qo‘ng‘iroq qilganingda uxlayotgandim.
k find=находи'ть, fall=па'дать, laugh=смея'ться, wait=ждать
w Nima bo‘ldi? | Что случилось? | What happened?
k key=ключ, wallet=бума'жник, rain=дождь, funny=смешно'й, meet-friends=встреча'ться с друзья'ми, camera=фотоаппара'т, get-lost=заблуди'ться
+ v | to forget#forget-ru | забы'ть | unutmoq | Как я мог забыть ключи! | Qanday qilib kalitlarni unutdim!
p Что случи'лось? | Nima bo‘ldi? | What happened?
p Я расскажу' тебе' одну' исто'рию. | Senga bir voqeani aytib beraman. | I’ll tell you a story.
p Представля'ешь? | Tasavvur qilyapsanmi? | Can you imagine?
p Не мо'жет быть! | Bo‘lishi mumkin emas! | It can’t be!
p И что да'льше? | Keyin-chi? | And then what?
p Как смешно'! | Qanday kulgili! | How funny!
p Как жаль! | Qanday achinarli! | What a pity!
p Всё хорошо' зако'нчилось. | Hammasi yaxshi tugadi. | It all ended well.
snd **Что случи'лось?** — «shto sluchilas’»: oxiridagi **ь** ni yumshoq ayting. Voqea aytganda **вдруг** dan oldin bir soniya to‘xtang — tinglovchi qiziqadi.
d Yo‘qolgan telefon | Где телефо'н?
A Представля'ешь, вчера' я потеря'л телефо'н! | Tasavvur qil, kecha telefonimni yo‘qotib qo‘ydim!
B Не мо'жет быть! И что да'льше? | Bo‘lishi mumkin emas! Keyin-chi?
A Я до'лго иска'л его' до'ма и в маши'не. | Uni uyda va mashinada uzoq qidirdim.
B И ты нашёл? | Topdingmi?
A Да! Он был в холоди'льнике. | Ha! U muzlatgichda ekan.
B Как смешно'! | Qanday kulgili!
q Представляешь, я потерял телефон! | Не может быть! И что дальше? | Как смешно! Я купил хлеб. / С удовольствием!
q И ты нашёл телефон? | Да, он был в холодильнике. | Да, я позвоню. / Нет, холодильник новый.
q Что случилось? | Я забыл ключи дома. | Я живу дома. / Завтра будет дождь.
v Do‘stingiz qiziq voqeani boshladi. Davomini so‘rang. | И что дальше? | Всё хорошо закончилось. / До свидания!
v Do‘stingiz xafa ko‘rinadi. | Что случилось? | Как смешно! / Хороших выходных!
v Do‘stingiz safarga bora olmabdi. Hamdardlik bildiring. | Как жаль! | Как смешно! / Отлично!
rule Я де'лал — я сде'лал
pic **Video va surat.** **де'лал** — **video**: jarayon ketyapti, uzoq yoki ko‘p marta. **сде'лал** — **surat**: chiq! — ish tugadi, natija qo‘lda. Uzoq qidirdim — **иска'л** (video). Topdim — **нашёл** (surat).
st Video juftlari: **чита'л, писа'л, гото'вил, покупа'л, иска'л**.
st Surat juftlari: **прочита'л, написа'л, пригото'вил, купи'л, нашёл**.
st **До'лго, ка'ждый день, всегда'** → video. **Уже', вдруг, наконе'ц** → surat.
st Voqeada: fon — video, voqea — surat: **Я чита'л, вдруг позвони'л друг.**
ex Вчера' я весь ве'чер чита'л кни'гу. | Kecha butun oqshom kitob o‘qidim.
ex Я уже' прочита'л э'ту кни'гу. | Bu kitobni allaqachon o‘qib bo‘ldim.
ex Мы гото'вили у'жин, вдруг пришли' го'сти. | Kechki ovqat tayyorlayotgandik, birdan mehmonlar keldi.
no Я уже читал всю книгу за один день. | Я уже прочитал всю книгу за один день. | Tugadi, natija bor → **прочитал**.
no Она каждый день написала письма. | Она каждый день писала письма. | **Каждый день** — takror → **писала**.
g Вчера я долго ____ ключи. | искал | нашёл / найти | Kecha kalitlarni uzoq qidirdim.
g Я уже ____ билеты. Вот они! | купил | покупал / покупать | Chiptalarni sotib oldim. Mana ular!
g Мама весь день ____ плов. | готовила | приготовила / приготовить | Onam kun bo‘yi osh tayyorladi.
g Мы гуляли, вдруг ____ дождь. | начался | начинался / начинать | Sayr qilayotgandik, birdan yomg‘ir boshlandi.
G Он каждый день ____ газету. | читал | прочитал / прочитать | U har kuni gazeta o‘qirdi.
G Ура! Я наконец ____ телефон! | нашёл | искал / искать | Ura! Nihoyat telefonni topdim!
o Я долго искал ключи и нашёл. | Kalitlarni uzoq qidirdim va topdim.
o Вчера мы весь вечер смотрели фильм. | Kecha butun oqshom film ko‘rdik.
d Kech qolgan mehmon | Почему' ты опозда'л?
A Почему' ты опозда'л? | Nega kech qolding?
B Извини'! Снача'ла я сел не на тот авто'бус. | Kechir! Avval boshqa avtobusga chiqib qolibman.
A Пра'вда? А пото'м? | Rostdanmi? Keyin-chi?
B Пото'м пошёл дождь, и я заблуди'лся. | Keyin yomg‘ir yog‘di va adashib qoldim.
A Бе'дный! Почему' ты не позвони'л? | Bechora! Nega qo‘ng‘iroq qilmading?
B Я забы'л телефо'н до'ма! | Telefonni uyda unutibman!
q Почему ты опоздал? | Извини, я сел не на тот автобус. | Извини, я завтра опоздаю. / Автобус большой.
q Почему ты не позвонил? | Я забыл телефон дома. | Я позвоню завтра. / Телефон чёрный.
q А потом что случилось? | Потом пошёл дождь. | Сначала я живу здесь. / Завтра в семь.
v Kulgili voqea aytib bermoqchisiz. Qanday boshlaysiz? | Я расскажу тебе одну историю. | И что дальше? / Как жаль!
v Eshitgan gapingizga ishonmayapsiz. | Не может быть! | Всё хорошо закончилось. / Приятного аппетита!
v Voqeangizni yaxshi yakunlayapsiz. | Всё хорошо закончилось. | Что случилось? / Представляешь?
story Чужо'й чемода'н
s Одна'жды Дильно'за прилете'ла в Москву'. | Bir kuni Dilnoza Moskvaga uchib keldi.
s В аэропорту' она' взяла' чёрный чемода'н. | Aeroportda u qora chamadonni oldi.
s В гости'нице она' откры'ла его' и удиви'лась. | Mehmonxonada uni ochib, hayron qoldi.
s Там бы'ли мужски'е боти'нки и гита'рные стру'ны. | U yerda erkaklar tuflisi va gitara torlari bor edi.
s Вдруг зазвони'л телефо'н: «Здра'вствуйте, у меня' ваш чемода'н!» | Birdan telefon jiringladi: «Assalomu alaykum, chamadoningiz menda!»
s Они' встре'тились в кафе' и до'лго смея'лись. | Ular kafeda uchrashib, uzoq kulishdi.
s Музыка'нт пригласи'л её на конце'рт. | Musiqachi uni konsertga taklif qildi.
s Тепе'рь они' хоро'шие друзья'. | Endi ular yaxshi do‘st.
t Дильноза взяла чужой чемодан. | 4
f Чемодан был красный. | 2
t Они встретились в кафе. | 6
c Чей был чемодан? | Музыканта | Врача / Официанта | 7
c Где Дильноза открыла чемодан? | В гостинице | В аэропорту / В кафе | 3
mod Я расскажу' вам одну' исто'рию. | Sizga bir voqeani aytib beraman.
mod Одна'жды я е'хал на рабо'ту и забы'л до'ма де'ньги. | Bir kuni ishga ketayotib, pulni uyda unutibman.
mod Снача'ла я ду'мал, что потеря'л бума'жник. | Avval hamyonimni yo‘qotdim deb o‘yladim.
mod Я до'лго иска'л его' в су'мке. | Uni sumkamdan uzoq qidirdim.
mod Вдруг оди'н челове'к заплати'л за меня'. | Birdan bir odam men uchun to‘lab yubordi.
mod Всё хорошо' зако'нчилось, и я запо'мнил э'тот день. | Hammasi yaxshi tugadi va men bu kunni eslab qoldim.
ask Что интере'сного случи'лось на э'той неде'ле? | Bu hafta qanday qiziq voqea bo‘ldi? | На э'той неде'ле я…
ask Вы когда'-нибудь теря'ли телефо'н и'ли ключи'? | Telefon yoki kalitingizni yo‘qotganmisiz? | Да, одна'жды я…
ask Почему' вы опозда'ли в после'дний раз? | Oxirgi marta nega kech qolgansiz? | Я опозда'л… / опозда'ла…, потому' что…
ask Что смешно'го бы'ло в де'тстве? | Bolaligingizda qanday kulgili voqea bo‘lgan? | Когда' я был… / была' ма'ленькой…
ask Како'й день вы не забу'дете никогда'? | Qaysi kunni hech qachon unutmaysiz? | Я никогда' не забу'ду день, когда'…
say Bitta voqeani to‘rt qadamda ayting: снача'ла… пото'м… вдруг… в конце' концо'в….
say Do‘stingiz voqea aytsa, uni ruscha tinglang va kamida uch marta javob qiling: «Не мо'жет быть!», «И что да'льше?», «Как смешно'!»
== weekend | Rejalar | Планы | Plans
can reja tuzasiz, uchrashuv vaqtini kelishasiz va va’da berasiz
w Reja so‘zlari | Слова для планов | Planning words
k calendar=календа'рь, invite=приглаша'ть, guest=гость, dream=мечта', future=бу'дущее, cook=гото'вить
+ o | if#if-ru | е'сли | agar | Если будет дождь, останемся дома. | Yomg‘ir yog‘sa, uyda qolamiz.
+ adv | soon#soon-ru | ско'ро | tez orada | Скоро лето! | Tez orada yoz!
w Uchrashuv | Встреча | Meeting up
k picnic=пикни'к, present=пода'рок, party=вечери'нка, weekend=выходны'е, late=по'здно
+ v | to help out#help-pf-ru | помо'чь | yordam bermoq | Я могу помочь тебе завтра. | Ertaga senga yordam bera olaman.
+ v | to manage in time#manage-ru | успе'ть | ulgurmoq | Мы можем успеть на поезд. | Poyezdga ulgurishimiz mumkin.
+ n | meeting#meeting-ru | встре'ча | uchrashuv | Встреча будет в три часа. | Uchrashuv soat uchda bo‘ladi.
p Каки'е у тебя' пла'ны? | Rejalaring qanday? | What are your plans?
p Дава'й встре'тимся в шесть. | Kel, oltida uchrashamiz. | Let’s meet at six.
p Мне удо'бно в пя'тницу. | Menga juma kuni qulay. | Friday suits me.
p Я тебе' позвоню'. | Senga qo‘ng‘iroq qilaman. | I will call you.
p Договори'лись! | Kelishdik! | Deal!
p Я не успе'ю. | Ulgurmayman. | I won’t make it in time.
p Дава'й перенесём на за'втра. | Kel, ertaga ko‘chiramiz. | Let’s move it to tomorrow.
p Е'сли бу'дет вре'мя, я приду'. | Vaqtim bo‘lsa, kelaman. | If I have time, I’ll come.
snd **Договори'лись** uzun ko‘rinadi, bo‘lib ayting: «da-ga-va-ri-lis’». Urg‘u — **ри'** da. **Дава'й** — «kel», taklifning boshlanishi.
d Uchrashuv vaqti | Дава'й встре'тимся
A Приве'т! Каки'е у тебя' пла'ны на выходны'е? | Salom! Dam olish kunlariga rejalaring qanday?
B Пока' никаки'х. А что? | Hozircha yo‘q. Nima edi?
A Дава'й пое'дем в го'ры! | Kel, tog‘ga boramiz!
B Отли'чная иде'я! Когда'? | Ajoyib fikr! Qachon?
A В суббо'ту в семь утра'. Успе'ешь? | Shanba kuni ertalab yettida. Ulgurasanmi?
B Успе'ю. Договори'лись! | Ulguraman. Kelishdik!
q Какие у тебя планы на выходные? | Пока никаких. А что? | Вчера я отдыхал. / Выходные закончились.
q Давай поедем в горы! | Отличная идея! | Горы очень высокие. / Я был вчера.
q Ты успеешь к семи? | Да, успею. | Да, мне семь лет. / Да, семь рублей.
v Uchrashuv vaqtini taklif qilyapsiz. | Давай встретимся в шесть. | Мы встретились в шесть. / Уже шесть часов.
v Hammasi kelishildi. | Договорились! | Как жаль! / Я не успею.
v Bugun kela olmaysiz, ertaga taklif qilyapsiz. | Давай перенесём на завтра. | Вчера было весело. / Договорились на сегодня.
rule За'втра я позвоню'. Е'сли…, то…
pic **Va’da muhri.** **Бу'ду звони'ть** — band bo‘laman (video). **Позвоню'** — bir marta qilaman va **tugataman**: muhr bosilgan va’da. Eshiting: **по-, с-, на-, при-** old qo‘shimchasi — muhrning tovushi.
st Muhrli fe’l + hozirgi zamon vagoni = **kelajak**: **я позвоню', ты позвони'шь, он позвони'т**.
st Tez-tez keraklilari: **куплю', приду', сде'лаю, напишу', скажу', помогу'**.
st Shart: **Е'сли** + kelajak, + kelajak: **Е'сли бу'дет дождь, мы оста'немся до'ма.**
st O‘zbekchada «yog‘sa» deymiz, ruschada — **бу'дет**: ikkala qism ham kelajakda.
ex Я куплю' торт, а ты ку'пишь сок. | Men tort olaman, sen sharbat olasan.
ex Она' придёт в пять часо'в. | U soat beshda keladi.
ex Е'сли ты помо'жешь, мы успе'ем. | Yordam bersang, ulguramiz.
no Я буду позвоню завтра. | Я позвоню завтра. | **Позвоню** o‘zi kelajak: **буду** kerak emas.
no Если дождь, мы остались дома. | Если будет дождь, мы останемся дома. | Ikkala qism ham kelajakda.
g Я тебе завтра ____. | позвоню | звонил / позвонил | Ertaga senga qo‘ng‘iroq qilaman.
g Если ____ время, я приду. | будет | был / есть | Vaqtim bo‘lsa, kelaman.
g Мы ____ подарок завтра. | купим | купили / купить | Ertaga sovg‘a sotib olamiz.
g ____ ты поможешь, мы успеем. | Если | Когда-то / Потому | Yordam bersang, ulguramiz.
G Он ____ в шесть часов вечера. | придёт | прийти / пришли | U kechqurun soat oltida keladi.
G Если будет холодно, мы ____ дома. | останемся | остались / остаться | Sovuq bo‘lsa, uyda qolamiz.
o Если будет тепло, мы поедем в горы. | Kun iliq bo‘lsa, tog‘ga boramiz.
o Я позвоню тебе завтра после работы. | Ertaga ishdan keyin senga qo‘ng‘iroq qilaman.
d Sayrga tayyorgarlik | Кто что ку'пит?
A За'втра пикни'к. Кто что ку'пит? | Ertaga piknik. Kim nima oladi?
B Я куплю' хлеб и фру'кты. | Men non va meva olaman.
A А я пригото'влю сала'т. | Men esa salat tayyorlayman.
B Е'сли бу'дет дождь? | Yomg‘ir yog‘sa-chi?
A Е'сли бу'дет дождь, поу'жинаем у меня'. | Yomg‘ir yog‘sa, menikida ovqatlanamiz.
B Хорошо'! Я напишу' всем. | Yaxshi! Men hammaga yozaman.
q Кто что купит? | Я куплю хлеб и фрукты. | Я купил хлеб вчера. / Хлеб дорогой.
q А если будет дождь? | Поужинаем у меня. | Дождь был вчера. / Да, я люблю дождь.
q Кто напишет всем? | Я напишу. | Я писал вчера. / Все читают.
v Taklifga javob: vaqt bo‘lsa, borasiz. | Если будет время, я приду. | Если было время, я пришёл. / У меня нет часов.
v Do‘stingizning rejalarini so‘rayapsiz. | Какие у тебя планы? | Какой у тебя размер? / Где ты был?
v Juma kuni sizga mos kelishini aytyapsiz. | Мне удобно в пятницу. | В пятницу я занят. / Пятница была вчера.
story Пикни'к
s Друзья' реши'ли: в воскресе'нье бу'дет пикни'к. | Do‘stlar qaror qilishdi: yakshanba kuni piknik bo‘ladi.
s Али' сказа'л: «Я куплю' мя'со». | Ali «Men go‘sht olaman», dedi.
s Ма'ша сказа'ла: «Я пригото'влю сала'т». | Masha «Men salat tayyorlayman», dedi.
s Бори'с сказа'л: «Я принесу' всё остально'е». | Boris «Qolganini men olib kelaman», dedi.
s В воскресе'нье бы'ло со'лнечно и тепло'. | Yakshanba kuni quyoshli va iliq edi.
s Все пришли', но Бори'с забы'л спи'чки и таре'лки. | Hamma keldi, lekin Boris gugurt va likopchalarni unutibdi.
s Они' е'ли сала'т рука'ми и смея'лись. | Ular salatni qo‘lda yeb, kulishdi.
s «В сле'дующий раз я напишу' спи'сок», — сказа'л Бори'с. | «Keyingi safar ro‘yxat yozaman», dedi Boris.
t Али купил мясо. | 2
f На пикнике был дождь. | 5
t Борис забыл тарелки. | 6
c Кто приготовил салат? | Маша | Борис / Али | 3
c Что Борис сделает в следующий раз? | Напишет список | Купит мясо / Останется дома | 8
mod У меня' больши'е пла'ны на э'ту неде'лю. | Bu haftaga rejalarim katta.
mod За'втра я пойду' к врачу', а пото'м позвоню' бра'ту. | Ertaga shifokorga boraman, keyin akamga qo‘ng‘iroq qilaman.
mod В пя'тницу мы встре'тимся с друзья'ми. | Juma kuni do‘stlar bilan uchrashamiz.
mod Е'сли бу'дет тепло', мы пое'дем на пикни'к. | Kun iliq bo‘lsa, piknikka boramiz.
mod Е'сли бу'дет дождь, мы посмо'трим фильм до'ма. | Yomg‘ir yog‘sa, uyda film ko‘ramiz.
mod А че'рез год я куплю' маши'ну! | Bir yildan keyin esa mashina olaman!
ask Каки'е у вас пла'ны на выходны'е? | Dam olish kunlariga rejalaringiz qanday? | В суббо'ту я…
ask Что вы ку'пите, е'сли бу'дут де'ньги? | Pulingiz bo‘lsa, nima olasiz? | Е'сли бу'дут де'ньги, я куплю'…
ask Кому' вы позвони'те сего'дня? | Bugun kimga qo‘ng‘iroq qilasiz? | Сего'дня я позвоню'…
ask Что вы сде'лаете, е'сли за'втра бу'дет выходно'й? | Ertaga dam olish kuni bo‘lsa, nima qilasiz? | Е'сли за'втра бу'дет выходно'й, я…
ask О чём вы мечта'ете? | Nimani orzu qilasiz? | Я мечта'ю…
say Ertangi kuningiz uchun ruscha beshta va’da bering: «Я позвоню'…», «Я куплю'…».
say Do‘stingiz bilan ruscha uchrashuv belgilang: kun, soat, joy. Oxirida: «Договори'лись!»
== suitcase | Safar | Поездка | Travel
can chipta olasiz, mehmonxonaga joylashasiz va safaringizni aytib berasiz
w Yo‘lda | В дороге | On the way
k airport=аэропо'рт, passport=па'спорт, suitcase=чемода'н, plane=самолёт, train=по'езд, ticket=биле'т, tourist=тури'ст, guide=экскурсово'д
w Mehmonxonada | В гостинице | At the hotel
k hotel=гости'ница, river=река', mountain=гора', key=ключ
+ n | hotel room#hotel-room-ru | но'мер | xona (mehmonxonada) | Наш номер на третьем этаже. | Xonamiz uchinchi qavatda.
+ n | floor, storey#storey-ru | эта'ж | qavat | Это пятый этаж. | Bu beshinchi qavat.
+ n | trip#trip-ru | пое'здка | safar | Это была хорошая поездка. | Bu yaxshi safar bo‘ldi.
+ v | to book#book-ru | заброни'ровать | band qilmoq | Я хочу забронировать номер. | Xona band qilmoqchiman.
p Оди'н биле'т до Самарка'нда. | Samarqandgacha bitta chipta. | One ticket to Samarkand.
p Туда' и обра'тно. | Borish va qaytish. | There and back.
p У меня' заброни'рован но'мер. | Men xona band qilganman. | I have booked a room.
p На ско'лько дней? | Necha kunga? | For how many days?
p За'втрак включён? | Nonushta narxga kiradimi? | Is breakfast included?
p Во ско'лько отправля'ется по'езд? | Poyezd soat nechada jo‘naydi? | What time does the train leave?
p Я е'ду в Москву' на неде'лю. | Men Moskvaga bir haftaga ketyapman. | I am going to Moscow for a week.
p Счастли'вого пути'! | Oq yo‘l! | Have a good trip!
snd **Счастли'вого пути'** — boshidagi **сч** = «shch», **т** eshitilmaydi, **-ого** = «-ava»: «shchaslivava puti».
d Mehmonxonada | У меня' заброни'рован но'мер
A До'брый ве'чер! У меня' заброни'рован но'мер. | Xayrli kech! Men xona band qilganman.
B До'брый ве'чер! Ваш па'спорт, пожа'луйста. | Xayrli kech! Pasportingiz, iltimos.
A Вот, пожа'луйста. | Mana, marhamat.
B На ско'лько дней? | Necha kunga?
A На три дня. За'втрак включён? | Uch kunga. Nonushta narxga kiradimi?
B Да, с семи' до десяти'. Вот ваш ключ. | Ha, yettidan o‘ngacha. Mana kalitingiz.
q На сколько дней вы приехали? | На три дня. | В три часа. / Третий этаж.
q Завтрак включён? | Да, с семи до десяти. | Да, я завтракаю. / Нет, три дня.
q Ваш паспорт, пожалуйста. | Вот, пожалуйста. | Паспорт красный. / Нет, спасибо.
v Mehmonxonaga keldingiz, xonangiz oldindan band qilingan. | У меня забронирован номер. | Какой у вас номер телефона? / Я ищу работу.
v Do‘stingiz safarga ketyapti. | Счастливого пути! | Приятного аппетита! / С днём рождения!
v Kassada borish va qaytish chiptasini so‘rayapsiz. | Билет туда и обратно, пожалуйста. | Билет был вчера, пожалуйста. / Я иду туда.
rule Я иду' — я е'ду · Я хожу' — я е'зжу
pic **Oyoq va g‘ildirak, strelka va halqa.** Piyoda — **идти'**, transportda — **е'хать**. Hozir bir tomonga — **strelka** →: **иду', е'ду**. Borib-kelib, tez-tez — **halqa** ↺: **хожу', е'зжу**.
st Strelka →: **Я иду' в магази'н** (hozir). **Я е'ду в Бухару'** (hozir).
st Halqa ↺: **Я ка'ждый день хожу' в спортза'л. Я ча'сто е'зжу в Москву'.**
st O‘tgan safar (borib keldim) — halqa: **Я е'здил в Хиву'.**
st Reja: **пойду'** (piyoda), **пое'ду** (transportda): **За'втра я пое'ду к ба'бушке.**
ex Мы е'дем на вокза'л на такси'. | Vokzalga taksida ketyapmiz.
ex Де'ти хо'дят в шко'лу пешко'м. | Bolalar maktabga piyoda qatnaydi.
ex Ле'том мы е'здили на мо'ре. | Yozda dengizga borib keldik.
no Я иду в Москву на самолёте. | Я лечу в Москву на самолёте. | Samolyotda — **лечу**, piyoda — **иду**.
no Я каждый день иду в офис. | Я каждый день хожу в офис. | Har kuni — halqa: **хожу**.
g Я каждый день ____ в школу пешком. | хожу | иду / еду | Har kuni maktabga piyoda boraman.
g Сейчас мы ____ на поезде в Самарканд. | едем | идём / ходим | Hozir poyezdda Samarqandga ketyapmiz.
g Летом мы ____ на море. | ездили | ходим / идём | Yozda dengizga borib keldik.
g Завтра я ____ к бабушке на автобусе. | поеду | ездил / хожу | Ertaga buvimnikiga avtobusda boraman.
G Папа часто ____ в Москву на поезде. | ездит | идёт / ходит | Otam tez-tez poyezdda Moskvaga boradi.
G Куда ты ____? — В магазин, он рядом. | идёшь | едешь / ездишь | Qayerga ketyapsan? — Do‘konga, u yaqin.
o Мы часто ездим к бабушке на поезде. | Buvimnikiga tez-tez poyezdda boramiz.
o Завтра я поеду в аэропорт на такси. | Ertaga aeroportga taksida boraman.
d Kassada | Биле'т до Бухары'
A Здра'вствуйте! Оди'н биле'т до Бухары'. | Assalomu alaykum! Buxorogacha bitta chipta.
B На како'е число'? | Qaysi sanaga?
A На за'втра. Во ско'лько отправля'ется по'езд? | Ertaga. Poyezd soat nechada jo‘naydi?
B В во'семь утра' и в три часа' дня. | Ertalab sakkizda va kunduzi uchda.
A В во'семь, пожа'луйста. Туда' и обра'тно. | Sakkizdagisiga, iltimos. Borish va qaytish.
B Хорошо'. Счастли'вого пути'! | Yaxshi. Oq yo‘l!
q На какое число вам билет? | На завтра. | На поезде. / Два билета.
q Во сколько отправляется поезд? | В восемь утра. | На восемь дней. / До Бухары.
q Вам билет в одну сторону? | Нет, туда и обратно. | Нет, в восемь утра. / Да, вот паспорт.
v Mehmonxonada nonushta bor-yo‘qligini bilmoqchisiz. | Завтрак включён? | Вы завтракали? / Телефон включён?
v Poyezd vaqtini so‘rayapsiz. | Во сколько отправляется поезд? | Сколько стоит поезд? / Где ваш поезд?
v Bir haftaga safarga ketyapsiz. | Я еду в Москву на неделю. | Я был в Москве неделю. / Я живу в Москве.
story Не тот по'езд
s Весно'й А'нна и О'льга реши'ли пое'хать в Хиву'. | Bahorda Anna va Olga Xivaga borishga qaror qilishdi.
s Они' бы'стро се'ли в по'езд и усну'ли. | Ular tez poyezdga chiqib, uxlab qolishdi.
s У'тром А'нна посмотре'ла в окно' и уви'дела го'ры. | Ertalab Anna derazaga qarab, tog‘larni ko‘rdi.
s «Стра'нно, — сказа'ла она', — в Хиве' нет гор». | «Qiziq, Xivada tog‘ yo‘q-ku», dedi u.
s Проводни'к отве'тил: «Э'то по'езд в Терме'з!» | Provodnik «Bu Termizga boradigan poyezd!» deb javob berdi.
s Снача'ла они' испуга'лись, а пото'м засмея'лись. | Ular avval qo‘rqib ketishdi, keyin kulib yuborishdi.
s Терме'з им о'чень понра'вился. | Termiz ularga juda yoqdi.
s А в Хиву' они' пое'дут о'сенью. | Xivaga esa kuzda borishadi.
t Анна и Ольга хотели поехать в Хиву. | 1
f Поезд ехал в Хиву. | 5
t Термез им понравился. | 7
c Что Анна увидела в окно? | Горы | Море / Реку | 3
c Когда они поедут в Хиву? | Осенью | Весной / Завтра | 8
mod Про'шлым ле'том мы е'здили в Самарка'нд. | O‘tgan yozda Samarqandga borib keldik.
mod Мы е'хали на по'езде два часа'. | Poyezdda ikki soat yurdik.
mod Мы жи'ли в ма'ленькой гости'нице в це'нтре. | Markazdagi kichkina mehmonxonada turdik.
mod Мы ходи'ли в музе'и и мно'го фотографи'ровали. | Muzeylarga bordik va ko‘p suratga oldik.
mod Мне понра'вились го'род и лю'ди. | Menga shahar va odamlar yoqdi.
mod В сле'дующем году' я пое'ду туда' ещё раз. | Kelasi yil u yerga yana boraman.
ask Куда' вы е'здили в после'дний раз? | Oxirgi marta qayerga bordingiz? | Я е'здил… / е'здила в…
ask На чём вы лю'бите е'здить? | Nimada yurishni yaxshi ko‘rasiz? | Я люблю' е'здить на…, потому' что…
ask Что вы берёте с собо'й в пое'здку? | Safarga nima olib borasiz? | Я беру'…
ask Куда' вы хоти'те пое'хать? | Qayerga bormoqchisiz? | Я хочу' пое'хать в…
ask Что посмотре'ть в ва'шем го'роде? | Shahringizda nimani ko‘rish kerak? | В на'шем го'роде есть…
say Mehmon sizning shahringizga keldi deb tasavvur qiling. Unga uchta joyni ruscha tanishtiring.
say Do‘stingiz bilan mehmonxona administratori va mehmon bo‘lib o‘ynang, keyin rollarni almashtiring.
== medicine | Shifokorda | У врача | At the doctor
can qayeringiz og‘riyotganini aytasiz, maslahatni tushunasiz va o‘zingiz maslahat berasiz
w Tana va kasallik | Тело и болезнь | Body and illness
k head=голова', temperature=температу'ра, cough=ка'шель, medicine=лека'рство, back=спина', tooth=зуб, hospital=больни'ца
+ n | throat#throat-ru | го'рло | tomoq | Горло красное. | Tomog‘ingiz qizargan.
w Sog‘ bo‘lish | Выздоравливаем | Getting well
k rest=отдыха'ть, sleep=спать, water=вода', honey=мёд, lemon=лимо'н
+ v | to hurt#hurt-ru | боле'ть | og‘rimoq, kasal bo‘lmoq | Нога не должна болеть. | Oyoq og‘rimasligi kerak.
+ n | health#health-ru | здоро'вье | sog‘liq | Здоровье важнее денег. | Sog‘liq puldan muhimroq.
+ n | pill#pill-ru | табле'тка | tabletka | Вот ваша таблетка. | Mana tabletkangiz.
p Что у вас боли'т? | Qayeringiz og‘riyapti? | What hurts?
p У меня' боли'т голова'. | Boshim og‘riyapti. | I have a headache.
p Я пло'хо себя' чу'вствую. | O‘zimni yomon his qilyapman. | I don’t feel well.
p У меня' температу'ра. | Isitmam bor. | I have a temperature.
p Вам ну'жно отдыха'ть. | Dam olishingiz kerak. | You need to rest.
p Принима'йте лека'рство три ра'за в день. | Dorini kuniga uch marta iching. | Take the medicine three times a day.
p Нельзя' пить холо'дную во'ду. | Sovuq suv ichish mumkin emas. | You must not drink cold water.
p Выздора'вливайте! | Sog‘ayib keting! | Get well soon!
snd **Чу'вствую** — birinchi **в** o‘qilmaydi: «chu’stvuyu». **Здоро'вье** oxirida **ь** ajratadi: «zdarov’-ye».
d Shifokor qabulida | На приёме
A Здра'вствуйте! Что у вас боли'т? | Assalomu alaykum! Qayeringiz og‘riyapti?
B У меня' боли'т го'рло. | Tomog‘im og‘riyapti.
A Температу'ра есть? | Isitmangiz bormi?
B Да, три'дцать во'семь. | Ha, o‘ttiz sakkiz.
A Вам ну'жно лежа'ть и пить тёплый чай. | Yotishingiz va iliq choy ichishingiz kerak.
B Поня'тно. Спаси'бо, до'ктор! | Tushunarli. Rahmat, doktor!
q Что у вас болит? | У меня болит горло. | Я болею за футбол. / Мне нужен чай.
q Температура есть? | Да, тридцать восемь. | Да, мне тридцать восемь лет. / Нет, она дома.
q Доктор, что мне делать? | Вам нужно лежать и пить чай. | Вы были в больнице. / У вас красивая шапка.
v Shifokorga boshingiz og‘riyotganini aytyapsiz. | У меня болит голова. | У меня большая голова. / Я мою голову.
v Hamkasbingiz kasal, unga tilak bildiryapsiz. | Выздоравливайте! | С днём рождения! / Счастливого пути!
v Ishdan javob so‘rayapsiz, chunki ahvolingiz yomon. | Я плохо себя чувствую. | Я плохо говорю по-русски. / Я хорошо отдыхаю.
rule Мне ну'жно · Мне мо'жно · Мне нельзя'
pic **Svetofor.** **мо'жно** — yashil: mumkin. **ну'жно / на'до** — sariq: kerak. **нельзя'** — qizil: mumkin emas. Kimga? — **мне, тебе', вам, ему', ей**. Keyin fe’l **-ть** bilan.
st **Kimga + svetofor + -ть**: **Вам ну'жно спать.**
st **Мне мо'жно идти'?** — so‘rash. **Здесь нельзя' кури'ть.** — taqiq.
st Og‘riq: **у меня' боли'т** + bitta narsa, **боля'т** + ko‘p narsa: **боля'т но'ги**.
st Buyruq (vrach): **пе'йте, спи'те, принима'йте**.
ex Тебе' ну'жно бо'льше спать. | Ko‘proq uxlashing kerak.
ex Ему' нельзя' есть сла'дкое. | Unga shirinlik yeyish mumkin emas.
ex У ба'бушки боля'т коле'ни. | Buvimning tizzalari og‘riyapti.
no Я нужно отдыхать. | Мне нужно отдыхать. | «Menga kerak» — **мне** нужно.
no У меня болит ноги. | У меня болят ноги. | Ikkita oyoq → **болят**.
g ____ нужно пить лекарство. | Вам | Вы / Вас | Sizga dori ichish kerak.
g У меня ____ голова. | болит | болят / болеть | Boshim og‘riyapti.
g Здесь ____ курить! Это больница. | нельзя | можно / нужно | Bu yerda chekish mumkin emas! Bu kasalxona.
g Тебе нужно больше ____. | спать | спишь / спал | Sen ko‘proq uxlashing kerak.
G Доктор, ____ можно идти домой? | мне | я / меня | Doktor, uyga ketsam bo‘ladimi?
G У дедушки ____ ноги. | болят | болит / болею | Bobomning oyoqlari og‘riyapti.
o Вам нужно пить тёплый чай. | Iliq choy ichishingiz kerak.
o Мне нельзя есть сладкое и солёное. | Menga shirin va sho‘r narsa yeyish mumkin emas.
d Dorixonada | В апте'ке
A У вас есть лека'рство от ка'шля? | Yo‘talga dori bormi?
B Да, есть сиро'п и табле'тки. | Ha, sirop va tabletkalar bor.
A Что лу'чше для ребёнка? | Bola uchun qaysi biri yaxshi?
B Для ребёнка лу'чше сиро'п. | Bola uchun sirop yaxshi.
A Ско'лько раз в день принима'ть? | Kuniga necha marta ichish kerak?
B Два ра'за, по'сле еды'. | Ikki marta, ovqatdan keyin.
q У вас есть лекарство от кашля? | Да, есть сироп и таблетки. | Да, у меня кашель. / Кашель сильный.
q Сколько раз в день принимать? | Два раза, после еды. | Два дня назад. / Двадцать рублей.
q Что лучше для ребёнка? | Для ребёнка лучше сироп. | Ребёнок дома. / Ему пять лет.
v Dorixonada yo‘tal dorisi so‘rayapsiz. | У вас есть лекарство от кашля? | У вас есть кашель? / У вас болит горло?
v Isitmangiz borligini aytyapsiz. | У меня температура. | Сегодня холодно. / Мне нужна куртка.
v Tomog‘i og‘rigan do‘stingizni sovuq suvdan qaytaryapsiz. | Нельзя пить холодную воду. | Нужно пить холодную воду. / Можно мне воды?
story Лека'рство ба'бушки
s У Рави'ля боле'ло го'рло. | Ravilning tomog‘i og‘rirdi.
s Он не хоте'л идти' к врачу'. | U shifokorga borishni xohlamadi.
s Ба'бушка сказа'ла: «Тебе' ну'жно пить чай с мёдом». | Buvisi «Asalli choy ichishing kerak», dedi.
s Рави'ль пил чай, но температу'ра была' высо'кая. | Ravil choy ichdi, lekin isitmasi baland edi.
s Тогда' ба'бушка позвони'ла врачу'. | Shunda buvisi shifokorga qo‘ng‘iroq qildi.
s Врач дал ему' лека'рство и сказа'л: «Нельзя' выходи'ть на у'лицу». | Shifokor unga dori berdi va «Ko‘chaga chiqish mumkin emas», dedi.
s Че'рез три дня Рави'ль был здоро'в. | Uch kundan keyin Ravil sog‘ayib ketdi.
s «Мне помо'г мёд!» — сказа'ла ба'бушка всем сосе'дям. | «Asal yordam berdi!» dedi buvisi hamma qo‘shnilarga.
t У Равиля болело горло. | 1
f Равиль сам позвонил врачу. | 5
t Через три дня он был здоров. | 7
c С чем Равиль пил чай? | С мёдом | С лимоном / С молоком | 3
c Что ему было нельзя? | Выходить на улицу | Пить чай / Спать | 6
mod Вчера' я пло'хо себя' чу'вствовал. | Kecha o‘zimni yomon his qildim.
mod У меня' боле'ли голова' и го'рло. | Boshim va tomog‘im og‘ridi.
mod Врач сказа'л, что мне ну'жно лежа'ть. | Shifokor yotishim kerakligini aytdi.
mod Мне нельзя' бы'ло пить холо'дную во'ду. | Sovuq suv ichishim mumkin emas edi.
mod Я принима'л лека'рство три ра'за в день. | Kuniga uch marta dori ichdim.
mod Сего'дня мне уже' лу'чше. | Bugun ahvolim yaxshiroq.
ask Когда' вы боле'ли в после'дний раз? | Oxirgi marta qachon kasal bo‘lgansiz? | Я боле'л… / боле'ла…
ask Что ну'жно де'лать, е'сли боли'т го'рло? | Tomoq og‘risa, nima qilish kerak? | Ну'жно…, нельзя'…
ask Что вы де'лаете, что'бы быть здоро'вым? | Sog‘lom bo‘lish uchun nima qilasiz? | Я ка'ждый день…
ask Ско'лько часо'в вы спи'те? | Necha soat uxlaysiz? | Я сплю…
ask Что мо'жно и что нельзя' де'лать в больни'це? | Kasalxonada nima mumkin va nima mumkin emas? | В больни'це мо'жно…, но нельзя'…
say Do‘stingizga sog‘liq haqida ruscha 5 ta maslahat bering: «Тебе' ну'жно…», «Тебе' нельзя'…».
say Do‘stingiz bilan shifokor va bemor bo‘lib o‘ynang, keyin rollarni almashtiring.
== phone | Telefon va xizmatlar | Телефон и услуги | Phone and services
can telefonda gaplashasiz, iltimos qilasiz va muammoni tushuntirasiz
w Telefon | Телефон | Phone
k phone=телефо'н, call=звони'ть, message=сообще'ние, email=электро'нное письмо', battery=батаре'йка, repair=чини'ть
+ n | address#address-ru | а'дрес | manzil | Какой у вас адрес? | Manzilingiz qanday?
+ v | to give, to hand#give-ru | дать | bermoq | Вы можете дать мне ручку? | Menga ruchka bera olasizmi?
w Xizmatlar | Услуги | Services
k hairdresser=парикма'хер, washing-machine=стира'льная маши'на, credit-card=ба'нковская ка'рта, neighbour=сосе'д, fridge=холоди'льник
+ n | problem#problem-ru | пробле'ма | muammo | У нас маленькая проблема. | Bizda kichik muammo bor.
+ n | master, repairman#master-ru | ма'стер | usta | Мастер придёт в два часа. | Usta soat ikkida keladi.
+ n | order#order-ru | зака'з | buyurtma | Ваш заказ готов. | Buyurtmangiz tayyor.
p Алло'! Кто э'то? | Allo! Kim bu? | Hello! Who is this?
p Мо'жно А'нну к телефо'ну? | Annani telefonga chaqira olasizmi? | Can I speak to Anna?
p Перезвони'те, пожа'луйста, по'зже. | Iltimos, keyinroq qo‘ng‘iroq qiling. | Please call back later.
p Не могли' бы вы помо'чь? | Yordam bera olmaysizmi? | Could you help?
p У меня' пробле'ма с телефо'ном. | Telefonimda muammo bor. | I have a problem with my phone.
p Он не рабо'тает. | U ishlamayapti. | It doesn’t work.
p Я хочу' записа'ться на за'втра. | Ertaga yozilmoqchiman. | I’d like to make an appointment for tomorrow.
p Говори'те ме'дленнее, пожа'луйста. | Sekinroq gapiring, iltimos. | Speak more slowly, please.
snd **Не могли' бы вы…** bitta nafasda aytiladi: «nimagli’bivi». Telefonda yuz ko‘rinmaydi — shuning uchun **sekin** va **kulib** gapiring.
d Sartaroshxonaga yozilish | Я хочу' записа'ться
A Алло', парикма'херская! | Allo, sartaroshxona!
B Здра'вствуйте! Я хочу' записа'ться на за'втра. | Assalomu alaykum! Ertaga yozilmoqchiman.
A На како'е вре'мя? | Soat nechaga?
B Мо'жно на пять часо'в? | Soat beshga bo‘ladimi?
A Да, свобо'дно. Как вас зову'т? | Ha, bo‘sh. Ismingiz nima?
B Тиму'р. Спаси'бо, до за'втра! | Temur. Rahmat, ertagacha!
q На какое время вас записать? | Можно на пять часов? | Сейчас пять часов. / Пять минут пешком.
q Можно Анну к телефону? | Её нет. Перезвоните позже. | Анна красивая. / Телефон не новый.
q Алло! Кто это? | Это Тимур, здравствуйте! | Это телефон. / Я не знаю вас.
v Telefonda suhbatdosh juda tez gapiryapti. | Говорите медленнее, пожалуйста. | Говорите громче и быстрее! / Перезвоните мне вчера.
v Shifokorga ertaga yozilmoqchisiz. | Я хочу записаться на завтра. | Я хочу написать завтра. / Врач был вчера.
v Anna bilan gaplashmoqchisiz, telefonni onasi oldi. | Можно Анну к телефону? | Анна, это ты? / Кто такая Анна?
rule Скажи'те, пожа'луйста · Не могли' бы вы…?
pic **Uch pog‘onali iltimos.** 1-pog‘ona (do‘stga): **Дай! Скажи'!** 2-pog‘ona (muloyim): **Да'йте, Скажи'те, пожа'луйста.** 3-pog‘ona (eng muloyim): **Не могли' бы вы сказа'ть…?** Qancha notanish bo‘lsa — shuncha yuqori pog‘ona.
st «Siz»ga buyruq — oxiriga **-те**: **скажи' → скажи'те, дай → да'йте, помоги' → помоги'те**.
st 3-pog‘onadan keyin fe’l **-ть** bilan: **Не могли' бы вы откры'ть окно'?**
st Menga: **Да'йте мне…, Скажи'те мне…**. U haqda: **Скажи'те, где…?**
st Rad etish ham muloyim: **К сожале'нию, я не могу'.**
ex Скажи'те, пожа'луйста, где ка'сса? | Ayting-chi, iltimos, kassa qayerda?
ex Не могли' бы вы повтори'ть? | Qaytarib yubora olmaysizmi?
ex Помоги'те мне, пожа'луйста. | Menga yordam bering, iltimos.
no Скажи, пожалуйста, доктор. | Скажите, пожалуйста, доктор. | Shifokorga «siz» deymiz: **-те**.
no Не могли бы вы помогите? | Не могли бы вы помочь? | **Могли бы** dan keyin **-ть / -чь**: **помочь**.
g ____, пожалуйста, где банк? — спросил он прохожего. | Скажите | Сказать / Сказал | «Ayting-chi, bank qayerda?» deb so‘radi u o‘tkinchidan.
g Не могли бы вы ____ дверь? | открыть | откройте / открыли | Eshikni ocha olmaysizmi?
g ____ мне, пожалуйста, меню. | Дайте | Дать / Дал | Menga menyuni bering, iltimos.
g Мой телефон не ____. | работает | работаю / работать | Telefonim ishlamayapti.
G Не ____ бы вы говорить медленнее? | могли | можете / мочь | Sekinroq gapira olmaysizmi?
G Анна Петровна, ____ мне, пожалуйста! | помогите | помоги / помочь | Anna Petrovna, menga yordam bering, iltimos!
o Не могли бы вы повторить адрес? | Manzilni qaytara olmaysizmi?
o Скажите, пожалуйста, когда придёт мастер? | Ayting-chi, iltimos, usta qachon keladi?
d Usta chaqirish | Холоди'льник не рабо'тает
A Здра'вствуйте! У меня' пробле'ма. | Assalomu alaykum! Menda muammo bor.
B Слу'шаю вас. Что случи'лось? | Eshitaman. Nima bo‘ldi?
A Холоди'льник не рабо'тает. | Muzlatgich ishlamayapti.
B Ма'стер придёт за'втра. Како'й у вас а'дрес? | Usta ertaga keladi. Manzilingiz qanday?
A У'лица Навои', дом де'сять. А мо'жно сего'дня? | Navoiy ko‘chasi, o‘ninchi uy. Bugun bo‘ladimi?
B Хорошо', сего'дня по'сле шести'. | Yaxshi, bugun oltidan keyin.
q Слушаю вас. Что случилось? | Холодильник не работает. | Я слушаю музыку. / Всё случилось завтра.
q Какой у вас адрес? | Улица Навои, дом десять. | У меня большой дом. / В десять часов.
q А можно сегодня? | Хорошо, сегодня после шести. | Сегодня понедельник. / Да, вчера.
v Do‘konda telefoningiz buzilganini aytyapsiz. | У меня проблема с телефоном. | У меня новый телефон. / Телефон на столе.
v Notanish odamdan eng muloyim yordam so‘rayapsiz. | Не могли бы вы помочь? | Помоги! / Ты мне поможешь?
v Hozir gaplasha olmaysiz, keyinroq qo‘ng‘iroq qilishini so‘rayapsiz. | Перезвоните, пожалуйста, позже. | Звоните сейчас, пожалуйста. / Я звонил вчера.
story Ма'стер пришёл
s У ба'бушки Ни'ны не рабо'тал телеви'зор. | Nina buvining televizori ishlamay qoldi.
s Она' позвони'ла ма'стеру: «Не могли' бы вы помо'чь?» | U ustaga qo‘ng‘iroq qildi: «Yordam bera olmaysizmi?»
s Ма'стер пришёл че'рез час. | Usta bir soatdan keyin keldi.
s Он посмотре'л на телеви'зор и улыбну'лся. | U televizorga qarab jilmaydi.
s Телеви'зор был про'сто вы'ключен. | Televizor shunchaki o‘chirilgan ekan.
s «Ско'лько я вам должна'?» — спроси'ла Ни'на. | «Sizga qancha to‘lashim kerak?» deb so‘radi Nina.
s «Ничего', — отве'тил ма'стер. — То'лько ча'шку ча'я». | «Hech narsa, faqat bir piyola choy», deb javob berdi usta.
s Они' пи'ли чай и смотре'ли фильм. | Ular choy ichib, film ko‘rishdi.
t Мастер пришёл через час. | 3
f Нина заплатила много денег. | 7
f Телевизор был старый и сломался. | 5
c Кому позвонила Нина? | Мастеру | Соседу / Врачу | 2
c Что они делали потом? | Пили чай и смотрели фильм | Чинили телефон / Ужинали в кафе | 8
mod Здра'вствуйте! Меня' зову'т Ло'ла Кари'мова. | Assalomu alaykum! Mening ismim Lola Karimova.
mod У меня' пробле'ма: не рабо'тает стира'льная маши'на. | Menda muammo bor: kir yuvish mashinasi ishlamayapti.
mod Я купи'ла её два ме'сяца наза'д. | Uni ikki oy oldin sotib olganman.
mod Не могли' бы вы присла'ть ма'стера? | Usta yubora olmaysizmi?
mod Мне удо'бно за'втра по'сле обе'да. | Menga ertaga tushdan keyin qulay.
mod Мой а'дрес: у'лица Садо'вая, дом пять. Спаси'бо! | Manzilim: Sadovaya ko‘chasi, beshinchi uy. Rahmat!
ask Кому' вы звони'те ча'ще всего'? | Eng ko‘p kimga qo‘ng‘iroq qilasiz? | Ча'ще всего' я звоню'…
ask Что вы де'лаете, е'сли телефо'н не рабо'тает? | Telefon ishlamasa, nima qilasiz? | Е'сли телефо'н не рабо'тает, я…
ask Как записа'ться к врачу'? | Shifokorga qanday yozilsa bo‘ladi? | Ну'жно позвони'ть и сказа'ть…
ask Вы лю'бите писа'ть и'ли звони'ть? Почему'? | Yozishni yoqtirasizmi yoki qo‘ng‘iroq qilishni? Nega? | Я бо'льше люблю'…, потому' что…
ask Что слома'лось у вас в после'дний раз? | Oxirgi marta nimangiz buzildi? | У меня' слома'лся… / слома'лась…
say Do‘stingizga ruscha ovozli xabar yuboring: muammoingizni ayting va yordam so‘rang.
say Bir-biringizga orqa o‘girib o‘tiring va telefonda gaplashgandek ruscha uchrashuv belgilang.
== talk | Fikrim | Моё мнение | My opinion
can fikringizni aytasiz, sababini tushuntirasiz va ikki narsani solishtirasiz
w Fikr so‘zlari | Слова для мнения | Opinion words
+ v | to think#think-ru | ду'мать | o‘ylamoq | Мне нужно думать быстро. | Men tez o‘ylashim kerak.
+ o | because#because-ru | потому' что | chunki | Я дома, потому что болею. | Uydaman, chunki kasalman.
+ o | that is why#that-is-why-ru | поэ'тому | shuning uchun | Дождь, поэтому мы дома. | Yomg‘ir, shuning uchun uydamiz.
+ a | important#important-ru | ва'жный | muhim | Это очень важный вопрос. | Bu juda muhim savol.
k quiet=ти'хий, loud=гро'мкий, expensive=дорого'й, fast=бы'стрый
w Hayot haqida | О жизни | About life
k village=дере'вня, city=большо'й го'род, clever=у'мный, kind=до'брый, worried=обеспоко'енный, computer=компью'тер, travel=путеше'ствовать
+ a | useful#useful-ru | поле'зный | foydali | Это полезный совет. | Bu foydali maslahat.
p Я ду'маю, что ты прав. | Menimcha, sen haqsan. (erkakka) | I think you are right. (to a man)
p По-мо'ему, э'то интере'сно. | Menimcha, bu qiziq. | In my opinion it is interesting.
p Я согла'сен. | Men roziman. (erkak) | I agree. (man)
p Я не согла'сна. | Men rozi emasman. (ayol) | I disagree. (woman)
p Почему' ты так ду'маешь? | Nega shunday deb o‘ylaysan? | Why do you think so?
p Мне ка'жется, э'то до'рого. | Menimcha, bu qimmat. | It seems expensive to me.
p С одно'й стороны'… С друго'й стороны'… | Bir tomondan… Boshqa tomondan… | On the one hand… On the other hand…
p Дава'й спро'сим други'х. | Kel, boshqalardan so‘raymiz. | Let’s ask the others.
snd **Поэ'тому** — «pae’tamu». **Мне ка'жется** — «mne kazhitsa»: bu iboralar sizga o‘ylash uchun vaqt beradi, ularni cho‘zib ayting.
d Shahar yoki qishloq | Где лу'чше жить?
A Как ты ду'маешь, где лу'чше жить: в го'роде и'ли в дере'вне? | Nima deb o‘ylaysan, qayerda yashash yaxshi: shaharda yoki qishloqda?
B По-мо'ему, в дере'вне лу'чше. | Menimcha, qishloqda yaxshiroq.
A Почему' ты так ду'маешь? | Nega shunday deb o‘ylaysan?
B Потому' что там ти'хо и чи'стый во'здух. | Chunki u yer tinch va havosi toza.
A Но в го'роде интере'снее! | Lekin shaharda qiziqroq-ku!
B Да, но жизнь там доро'же. | Ha, lekin u yerda hayot qimmatroq.
q Почему ты так думаешь? | Потому что там тихо. | Поэтому там тихо? / Я думаю завтра.
q Где лучше жить: в городе или в деревне? | По-моему, в деревне лучше. | Я еду в деревню. / Да, лучше.
q По-моему, фильм скучный. Ты согласен? | Нет, я не согласен. Он интересный! | Да, фильм в семь часов. / Нет, у меня нет фильма.
v Do‘stingiz fikri bilan qo‘shilyapsiz (erkak kishisiz). | Я согласен. | Я не согласен. / Я свободен.
v Suhbatdoshingiz fikrining sababini bilmoqchisiz. | Почему ты так думаешь? | О чём ты мечтаешь? / Когда ты думаешь?
v Narx sizga baland tuyuldi. | Мне кажется, это дорого. | Мне кажется, это дёшево. / Мне нравится цена.
rule Го'род бо'льше, чем дере'вня
pic **Tarozi.** Ikki narsani taroziga qo‘ying: og‘irroq tomoni **-ее** oladi: интере'сн**ее**, быстр**е'е**. O‘rtada tarozi mili — **чем**: **Маши'на быстре'е, чем авто'бус.** Sabab uchun esa ko‘prik: **потому' что** ← sabab, **поэ'тому** → natija.
st Oddiy: sifat + **-ее**: **краси'вее, интере'снее, трудне'е, умне'е**.
st Yodlab oling: **хоро'ший → лу'чше, плохо'й → ху'же, большо'й → бо'льше, ма'ленький → ме'ньше, дорого'й → доро'же, дешёвый → деше'вле**.
st **A + -ее, + чем + B**: **По'езд деше'вле, чем самолёт.**
st **Я до'ма, потому' что боле'ю.** = **Я боле'ю, поэ'тому я до'ма.**
ex Чай поле'знее, чем ко'фе. | Choy qahvadan foydaliroq.
ex Ле'том жить деше'вле. | Yozda yashash arzonroq.
ex Я учу' ру'сский, потому' что хочу' путеше'ствовать. | Rus tilini o‘rganyapman, chunki sayohat qilmoqchiman.
no Этот дом более больше. | Этот дом больше. | **Больше** o‘zi yetadi: **более** kerak emas.
no Я устал, потому что я сплю. | Я устал, поэтому я сплю. | Uxlash — natija: **поэтому**.
g Поезд ____, чем автобус. | быстрее | быстрый / быстро | Poyezd avtobusdan tezroq.
g Эта куртка ____, чем та. | дешевле | дешёвая / дёшево | Bu kurtka unisidan arzonroq.
g Я опоздал, ____ был дождь. | потому что | поэтому / чем | Kech qoldim, chunki yomg‘ir yog‘ayotgandi.
g Он болеет, ____ он дома. | поэтому | потому что / если | U kasal, shuning uchun uyda.
G Мой брат выше, ____ я. | чем | что / как | Akam mendan balandroq.
G Сегодня погода ____, чем вчера. | лучше | хорошая / хорошо | Bugun havo kechagidan yaxshiroq.
o По-моему, книга интереснее, чем фильм. | Menimcha, kitob filmdan qiziqroq.
o Жить в городе дороже, чем здесь. | Shaharda yashash bu yerdan qimmatroq.
d Kitob yoki film | Что интере'снее?
A Ты чита'л э'ту кни'гу? | Bu kitobni o‘qiganmisan?
B Нет, но я смотре'л фильм. | Yo‘q, lekin filmini ko‘rganman.
A Кни'га интере'снее, чем фильм! | Kitob filmdan qiziqroq!
B Мо'жет быть, но у меня' ма'ло вре'мени. | Balki, lekin vaqtim kam.
A А ты слу'шай аудиокни'гу в авто'бусе. | Avtobusda audiokitob tingla-da.
B Хоро'ший сове'т! Ты права'. | Yaxshi maslahat! Sen haqsan.
q Книга интереснее, чем фильм! | Может быть, но у меня мало времени. | Книга на столе. / Фильм был вчера вечером.
q Слушай аудиокнигу в автобусе. | Хороший совет! | Автобус опоздал. / Я слушаю тебя.
q Ты читала эту книгу? | Нет, но я смотрела фильм. | Да, я куплю её завтра. / Книга синяя.
v Fikringizni muloyim boshlayapsiz. | По-моему, это интересно. | Ты не прав! / Это неправда!
v Do‘stingiz fikriga qo‘shilmaysiz (ayol kishisiz). | Я не согласна. | Я согласна. / Я не свободна.
v Bahs cho‘zilib ketdi, boshqalar fikrini ham bilmoqchisiz. | Давай спросим других. | Давай пойдём домой. / Почему ты молчишь?
story Спор
s Оте'ц и сын спо'рят, что лу'чше: маши'на и'ли велосипе'д. | Ota va o‘g‘il nima yaxshiroq — mashina yoki velosipedmi, deb bahslashyapti.
s «Маши'на быстре'е», — говори'т оте'ц. | «Mashina tezroq», deydi ota.
s «Велосипе'д деше'вле и поле'знее», — говори'т сын. | «Velosiped arzonroq va foydaliroq», deydi o‘g‘il.
s Они' реши'ли прове'рить и пое'хали на рабо'ту. | Ular tekshirib ko‘rishga qaror qilib, ishga yo‘l olishdi.
s В го'роде бы'ло мно'го маши'н. | Shaharda mashina ko‘p edi.
s Сын прие'хал че'рез два'дцать мину'т, а оте'ц — че'рез час. | O‘g‘il yigirma daqiqada, ota esa bir soatda yetib keldi.
s «Я согла'сен, — сказа'л оте'ц. — За'втра е'ду на велосипе'де». | «Roziman, ertaga velosipedda boraman», dedi ota.
s Но за'втра был си'льный дождь. | Lekin ertasiga kuchli yomg‘ir yog‘di.
t Сын думает, что велосипед полезнее. | 3
f Отец приехал раньше сына. | 6
t В городе было много машин. | 5
c Почему отец ехал так долго? | Было много машин | Он заблудился / Был дождь | 5
c Что отец сказал в конце? | «Я согласен» | «Я не согласен» / «Машина лучше» | 7
mod По-мо'ему, жить в ма'леньком го'роде лу'чше. | Menimcha, kichik shaharda yashash yaxshiroq.
mod С одно'й стороны', в большо'м го'роде бо'льше рабо'ты. | Bir tomondan, katta shaharda ish ko‘proq.
mod С друго'й стороны', там доро'же и гро'мче. | Boshqa tomondan, u yer qimmatroq va shovqinliroq.
mod Я люблю' тишину', поэ'тому живу' здесь. | Men tinchlikni yaxshi ko‘raman, shuning uchun shu yerda yashayman.
mod Мои' друзья' не согла'сны. | Do‘stlarim bunga qo‘shilmaydi.
mod Они' ду'мают, что здесь ску'чно, а мне интере'сно! | Ular bu yer zerikarli deb o‘ylashadi, menga esa qiziq!
ask Где лу'чше жить: в го'роде и'ли в дере'вне? | Qayerda yashash yaxshi: shaharda yoki qishloqda? | По-мо'ему, …, потому' что…
ask Что интере'снее: кни'ги и'ли фи'льмы? | Nima qiziqroq: kitobmi yoki film? | Я ду'маю, что…
ask Кака'я профе'ссия са'мая ва'жная? | Eng muhim kasb qaysi? | Мне ка'жется, …
ask Заче'м учи'ть языки'? | Til o‘rganish nega kerak? | Э'то поле'зно, потому' что…
ask Телефо'н помога'ет и'ли меша'ет? | Telefon yordam beradimi yoki xalaqitmi? | С одно'й стороны'…, с друго'й стороны'…
say Bir mavzuni tanlang va ikki daqiqa gapiring: 1) fikrim, 2) sabab, 3) misol, 4) xulosa.
say Do‘stingiz bilan bahslashing: siz «ha» deysiz, u «yo‘q». Bir daqiqadan keyin tomonlarni almashtiring.
== handshake | Ish suhbati | Собеседование | The interview
can o‘zingiz haqingizda to‘liq gapirasiz, suhbatdan o‘tasiz va maqsadingizni tushuntirasiz
w Suhbat so‘zlari | Слова для собеседования | Interview words
+ n | interview#interview-ru | собесе'дование | ish suhbati | Завтра у меня собеседование. | Ertaga ish suhbatim bor.
+ v | to be able, know how#know-how-ru | уме'ть | qila olmoq, bilmoq | Нужно уметь слушать. | Tinglashni bilish kerak.
+ n | goal#goal-ru | цель | maqsad | Моя цель — говорить свободно. | Maqsadim — erkin gapirish.
+ o | in order to#in-order-to-ru | что'бы | …ish uchun | Я пришёл, чтобы помочь. | Yordam berish uchun keldim.
k polite=ве'жливый, honest=че'стный, learn=учи'ться, language=язы'к
w Hayot yo‘lim | Мой путь | My path
k family=семья', husband=муж, wife=жена', city=большо'й го'род, travel=путеше'ствовать, mistake=оши'бка
+ v | to be born#be-born-ru | роди'ться | tug‘ilmoq | Я мечтал родиться у моря. | Dengiz bo‘yida tug‘ilishni orzu qilardim.
+ v | to finish studies#graduate-ru | око'нчить | tugatmoq (o‘qishni) | Она хочет окончить университет. | U universitetni tugatmoqchi.
p Расскажи'те о себе'. | O‘zingiz haqingizda gapirib bering. | Tell us about yourself.
p Я роди'лся в Самарка'нде. | Men Samarqandda tug‘ilganman. (erkak) | I was born in Samarkand. (man)
p Я око'нчила университе'т. | Men universitetni tugatganman. (ayol) | I graduated from university. (woman)
p Я уме'ю рабо'тать на компью'тере. | Men kompyuterda ishlay olaman. | I can use a computer.
p Я бы'стро учу'сь. | Men tez o‘rganaman. | I learn fast.
p Моя' цель — говори'ть свобо'дно. | Maqsadim — erkin gapirish. | My goal is to speak freely.
p У вас есть вопро'сы? | Savollaringiz bormi? | Do you have any questions?
p Мы вам позвони'м. | Sizga qo‘ng‘iroq qilamiz. | We will call you.
snd **Собесе'дование** ni bo‘lib yodlang: «sa-bi-**se**-da-va-ni-ye». Uzun so‘zda faqat bitta urg‘u — kuchingizni o‘sha bo‘g‘inga bering.
d Ish suhbati | На собесе'довании
A Здра'вствуйте! Расскажи'те о себе'. | Assalomu alaykum! O‘zingiz haqingizda gapirib bering.
B Меня' зову'т Ками'ла, я роди'лась в Бухаре'. | Ismim Kamila, Buxoroda tug‘ilganman.
A У вас есть о'пыт рабо'ты? | Ish tajribangiz bormi?
B Да, я два го'да рабо'тала ме'неджером. | Ha, ikki yil menejer bo‘lib ishlaganman.
A Почему' вы хоти'те рабо'тать у нас? | Nega bizda ishlamoqchisiz?
B Я хочу' рабо'тать здесь, что'бы научи'ться но'вому. | Yangi narsa o‘rganish uchun shu yerda ishlamoqchiman.
q Расскажите о себе. | Меня зовут Камила, я менеджер. | Вы очень добрый. / Я ничего не ем.
q У вас есть опыт работы? | Да, я два года работала менеджером. | Да, я хочу работать завтра. / Нет, у меня есть работа.
q Почему вы хотите работать у нас? | Чтобы научиться новому. | Потому что я опоздал. / Мне двадцать лет.
v Suhbatda nima qila olishingizni aytyapsiz. | Я умею работать на компьютере. | Я не люблю компьютеры. / Компьютер новый.
v Qayerda tug‘ilganingizni aytyapsiz (erkak kishisiz). | Я родился в Самарканде. | Я родилась в Самарканде. / Я еду в Самарканд.
v Maqsadingizni aytyapsiz. | Моя цель — говорить свободно. | Моя цена высокая. / Я говорил вчера.
rule Я учу' ру'сский, что'бы…
pic **Nishon va kamon.** Harakatingiz — **o‘q**, maqsad — **nishon**. O‘rtadagi yo‘l — **что'бы** («…ish uchun»): **Я учу' ру'сский** → **что'бы рабо'тать** в Москве'. Kim qilishi bir xil bo‘lsa, fe’l **-ть** bilan turadi.
st Harakat + **, что'бы** + fe’l **-ть**: **Я звоню', что'бы узна'ть вре'мя.**
st «Nega?» savoliga ikki javob: sabab — **потому' что**, maqsad — **что'бы**.
st **уме'ть** — o‘rgangan mahorat, **мочь** — hozirgi imkoniyat: **Я уме'ю пла'вать, но сейча'с не могу'.**
st Hayot yo‘li: **роди'лся → учи'лся → око'нчил → рабо'тал → сейча'с… → хочу'…**
ex Она' мно'го рабо'тает, что'бы купи'ть дом. | U uy olish uchun ko‘p ishlaydi.
ex Мой сын уме'ет чита'ть. | O‘g‘lim o‘qishni biladi.
ex Я пришёл, что'бы помо'чь вам. | Sizga yordam berish uchun keldim.
no Я учу русский, чтобы работаю в Москве. | Я учу русский, чтобы работать в Москве. | **Чтобы** dan keyin fe’l **-ть** bilan.
no Я могу плавать: научился в детстве. | Я умею плавать: научился в детстве. | O‘rgangan mahorat — **умею**.
g Я звоню, ____ узнать время. | чтобы | потому что / поэтому | Vaqtni bilish uchun qo‘ng‘iroq qilyapman.
g Моя дочь уже ____ читать. | умеет | умею / уметь | Qizim o‘qishni allaqachon biladi.
g Мы приехали, чтобы ____ море. | увидеть | увидели / увидим | Dengizni ko‘rish uchun keldik.
g Он ____ в Ташкенте в мае. | родился | родилась / родиться | U may oyida Toshkentda tug‘ilgan.
G Я много читаю, чтобы ____ умнее. | стать | стал / стану | Aqlliroq bo‘lish uchun ko‘p o‘qiyman.
G Моя сестра ____ университет. | окончила | окончил / окончить | Opam universitetni tugatgan.
o Я учу русский, чтобы говорить свободно. | Erkin gapirish uchun rus tilini o‘rganyapman.
o Она умеет хорошо работать с детьми. | U bolalar bilan yaxshi ishlashni biladi.
d Eski do‘st bilan | Ско'лько лет, ско'лько зим!
A Ско'лько лет, ско'лько зим! Как жизнь? | Ko‘rishmaganimizga ancha bo‘ldi-ku! Hayot qalay?
B Отли'чно! Я око'нчил университе'т и рабо'таю. | Zo‘r! Universitetni tugatdim, ishlayapman.
A Молоде'ц! А семья'? | Barakalla! Oila-chi?
B Я жени'лся, у меня' уже' есть дочь. | Uylandim, qizim ham bor.
A Поздравля'ю! Ты так хорошо' говори'шь по-ру'сски! | Tabriklayman! Ruschani juda yaxshi gapiryapsan!
B Спаси'бо! Я учи'лся четы'ре ме'сяца. | Rahmat! To‘rt oy o‘rgandim.
q Как жизнь? | Отлично! Я окончил университет. | Моя жизнь — кино в семь. / Мне лет двадцать.
q Ты так хорошо говоришь по-русски! | Спасибо! Я учился четыре месяца. | Нет, я не говорил. / Говори громче!
q Я женился! | Поздравляю! | Как жаль! / Не за что!
v Do‘stingizning qizi tug‘ilibdi. | Поздравляю! | Счастливого пути! / Выздоравливайте!
v Suhbat oxirida nomzoddan savoli borligini so‘rayapsiz. | У вас есть вопросы? | Почему вы спрашиваете? / Вы опоздали?
v O‘zingizning kuchli tomoningizni aytyapsiz. | Я быстро учусь. | Я быстро ем. / Я часто опаздываю.
story Четы'ре ме'сяца
s Четы'ре ме'сяца наза'д Санжа'р не говори'л по-ру'сски. | To‘rt oy oldin Sanjar ruscha gapirmasdi.
s Он хоте'л рабо'тать в большо'й компа'нии. | U katta kompaniyada ishlamoqchi edi.
s Ка'ждый день он учи'л слова' и говори'л вслух. | Har kuni so‘z yodlab, ovoz chiqarib gapirdi.
s Снача'ла он боя'лся де'лать оши'бки. | Avvaliga xato qilishdan qo‘rqardi.
s Пото'м он стал говори'ть с сосе'дом, что'бы бы'ло ле'гче. | Keyin osonroq bo‘lishi uchun qo‘shnisi bilan gaplasha boshladi.
s На собесе'довании его' спроси'ли: «Где вы так хорошо' вы'учили язы'к?» | Ish suhbatida undan «Tilni qayerda bunchalik yaxshi o‘rgandingiz?» deb so‘rashdi.
s Санжа'р отве'тил: «До'ма, на ку'хне. Я говори'л да'же с ча'йником!» | Sanjar «Uyda, oshxonada. Hatto choynak bilan ham gaplashardim!» deb javob berdi.
s Все засмея'лись, и он получи'л рабо'ту. | Hamma kulib yubordi va u ishga olindi.
t Санжар каждый день говорил вслух. | 3
f Санжар никогда не боялся ошибок. | 4
t Он получил работу. | 8
c Где он выучил язык? | Дома | В Москве / В университете | 7
c С кем он говорил, чтобы было легче? | С соседом | С начальником / С учителем | 5
mod Здра'вствуйте! Меня' зову'т Санжа'р, мне два'дцать пять лет. | Assalomu alaykum! Ismim Sanjar, yigirma besh yoshdaman.
mod Я роди'лся в Андижа'не и око'нчил там университе'т. | Andijonda tug‘ilganman va u yerda universitetni tugatganman.
mod Два го'да я рабо'тал программи'стом. | Ikki yil dasturchi bo‘lib ishladim.
mod Я уме'ю рабо'тать в кома'нде и бы'стро учу'сь. | Jamoada ishlay olaman va tez o‘rganaman.
mod В свобо'дное вре'мя я чита'ю и игра'ю в футбо'л. | Bo‘sh vaqtimda kitob o‘qiyman va futbol o‘ynayman.
mod Я учу' ру'сский, что'бы рабо'тать с людьми' из ра'зных стран. | Turli mamlakatlardan kelgan odamlar bilan ishlash uchun rus tilini o‘rganyapman.
ask Расскажи'те о себе'. | O‘zingiz haqingizda gapirib bering. | Меня' зову'т… Я роди'лся… / роди'лась…
ask Что вы уме'ете де'лать хорошо'? | Nimani yaxshi qila olasiz? | Я уме'ю…
ask Заче'м вы у'чите ру'сский язы'к? | Rus tilini nega o‘rganyapsiz? | Я учу' ру'сский, что'бы…
ask Кем вы бу'дете че'рез пять лет? | Besh yildan keyin kim bo‘lasiz? | Че'рез пять лет я бу'ду…
ask Что бы'ло тру'дно, а что легко' в э'том ку'рсе? | Bu kursda nima qiyin, nima oson bo‘ldi? | Бы'ло тру'дно…, но легко'…
say O‘zingiz haqingizda ikki yarim daqiqa ruscha gapiring va yozib oling. A1 birinchi haftadagi yozuvingiz bilan solishtiring.
say Do‘stingiz sizdan ruscha ish suhbati olsin: kamida 6 ta savol. Keyin rollarni almashtiring.
`)
}
