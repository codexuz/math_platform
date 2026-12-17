/**
 * Critical thinking (the first section of the Presidential schools' main exam): a short opinion
 * with a reason, then "which statement supports it?" or "which statement weakens it?". Each
 * scenario gives one of each. Written for 10–14 year olds; the people are made up.
 */
import type { Rng } from '../generators'
import { choice, l, type L, type PrepQ } from './common'

interface Scenario { claim: L, support: L, weaken: L, other: [L, L, L] }

const S: Scenario[] = [
  {
    claim: l('Ona tili o‘qituvchisining fikricha, o‘quvchilar nutqini rivojlantirish uchun insho yozishga ko‘proq vaqt ajratish kerak.', 'По мнению учителя родного языка, чтобы развивать речь учеников, нужно больше времени уделять сочинениям.', 'The language teacher thinks pupils need more time for essay writing to improve their speech.'),
    support: l('Ko‘p insho yozgan o‘quvchilar fikrini og‘zaki ham ravonroq bayon qiladi.', 'Ученики, которые пишут много сочинений, и устно излагают мысли свободнее.', 'Pupils who write many essays also express their ideas more fluently when speaking.'),
    weaken: l('Insho yozish soati ko‘paytirilgan sinflarda o‘quvchilar nutqi o‘zgarmagan.', 'В классах, где добавили часы на сочинения, речь учеников не изменилась.', 'In classes that got extra essay lessons, pupils’ speech did not change.'),
    other: [l('Ba’zi bolalar yozma ishlarni yozishga qiziqmaydi.', 'Некоторым детям неинтересно писать письменные работы.', 'Some children are not interested in written work.'), l('Ilgari maktablarda insholar ko‘proq yozilgan.', 'Раньше в школах писали больше сочинений.', 'Schools used to set more essays in the past.'), l('Ona tili o‘qituvchisi tajribali pedagog hisoblanadi.', 'Учитель родного языка — опытный педагог.', 'The language teacher is an experienced teacher.')]
  },
  {
    claim: l('Bog‘bonning fikricha, olma nihollarini kuzda ekish ularning yaxshi ildiz otishiga yordam beradi.', 'По мнению садовника, осенняя посадка помогает саженцам яблони лучше укорениться.', 'The gardener believes that planting apple saplings in autumn helps them take root well.'),
    support: l('Kuzda ekilgan nihollar qish davomida tuproqqa moslashadi va bahorda tez o‘sadi.', 'Посаженные осенью саженцы за зиму приживаются в почве и весной быстро растут.', 'Saplings planted in autumn settle into the soil over winter and grow quickly in spring.'),
    weaken: l('Kuzda ekilgan nihollarning ko‘pi qattiq sovuqda nobud bo‘lgan.', 'Многие посаженные осенью саженцы погибли от сильных морозов.', 'Many saplings planted in autumn died in hard frosts.'),
    other: [l('Olma O‘zbekistonda eng ko‘p yetishtiriladigan mevalardan biri.', 'Яблоки — одни из самых распространённых фруктов в Узбекистане.', 'Apples are one of the most common fruits grown in Uzbekistan.'), l('Bog‘bon har yili yangi nav ko‘chatlar sotib oladi.', 'Садовник каждый год покупает саженцы новых сортов.', 'The gardener buys new varieties every year.'), l('Bahorda bozorda ko‘chatlar qimmatroq bo‘ladi.', 'Весной саженцы на рынке дороже.', 'Saplings cost more at the market in spring.')]
  },
  {
    claim: l('Murabbiyning aytishicha, mashg‘ulotdan oldin badan qizdirish jarohatlar sonini kamaytiradi.', 'Тренер говорит, что разминка перед тренировкой уменьшает число травм.', 'The coach says that warming up before training reduces injuries.'),
    support: l('Badan qizdirishni boshlagan jamoada bir yil ichida jarohatlar ikki baravar kamaygan.', 'В команде, которая начала делать разминку, травм за год стало вдвое меньше.', 'In a team that started warming up, injuries halved within a year.'),
    weaken: l('Badan qizdiradigan va qizdirmaydigan jamoalarda jarohatlar soni deyarli bir xil.', 'В командах, которые делают и не делают разминку, травм почти поровну.', 'Teams that warm up and teams that do not have almost the same number of injuries.'),
    other: [l('Futbol eng mashhur sport turlaridan biri.', 'Футбол — один из самых популярных видов спорта.', 'Football is one of the most popular sports.'), l('Murabbiy o‘zi ham ilgari futbolchi bo‘lgan.', 'Тренер раньше сам был футболистом.', 'The coach used to be a footballer himself.'), l('Mashg‘ulotlar haftasiga uch marta o‘tkaziladi.', 'Тренировки проходят три раза в неделю.', 'Training takes place three times a week.')]
  },
  {
    claim: l('Kutubxonachi kutubxonaning ish vaqtini kechgacha uzaytirsa, unga keladigan o‘quvchilar ko‘payadi, deb hisoblaydi.', 'Библиотекарь считает, что если продлить работу библиотеки до вечера, читателей станет больше.', 'The librarian thinks that opening the library until late will bring in more readers.'),
    support: l('Ko‘p o‘quvchilar kutubxonaga darsdan keyin kelolmasligini aytgan, chunki u erta yopiladi.', 'Многие ученики говорят, что не успевают в библиотеку после уроков, потому что она рано закрывается.', 'Many pupils say they cannot visit after lessons because the library closes early.'),
    weaken: l('Qo‘shni tumanda kutubxona kechgacha ishlay boshlagach ham kitobxonlar soni oshmagan.', 'В соседнем районе библиотека стала работать до вечера, но читателей больше не стало.', 'When the library in the next district started opening late, it got no more readers.'),
    other: [l('Kutubxonada yangi kompyuterlar o‘rnatilgan.', 'В библиотеке установили новые компьютеры.', 'New computers have been installed in the library.'), l('Kutubxonachi kitob o‘qishni yaxshi ko‘radi.', 'Библиотекарь любит читать.', 'The librarian loves reading.'), l('Kutubxona binosi ellik yil oldin qurilgan.', 'Здание библиотеки построено пятьдесят лет назад.', 'The library building is fifty years old.')]
  },
  {
    claim: l('Shifokorning fikricha, kechqurun telefon ekraniga uzoq qarash bolalarning uyqusini buzadi.', 'По мнению врача, долгое время у экрана телефона вечером мешает детям спать.', 'The doctor believes that looking at a phone screen for long in the evening disturbs children’s sleep.'),
    support: l('Uxlashdan oldin telefondan foydalanmaydigan bolalar tezroq uxlab qoladi.', 'Дети, которые не пользуются телефоном перед сном, засыпают быстрее.', 'Children who do not use phones before bed fall asleep faster.'),
    weaken: l('Kuzatuvda kechqurun telefon ishlatgan va ishlatmagan bolalar bir xil vaqtda uxlab qolgan.', 'В наблюдении дети с телефоном и без телефона вечером засыпали одинаково быстро.', 'In a study, children with and without phones in the evening fell asleep at the same time.'),
    other: [l('Telefonlar yildan-yilga qimmatlashmoqda.', 'Телефоны дорожают год от года.', 'Phones get more expensive every year.'), l('Shifokor bolalar kasalxonasida ishlaydi.', 'Врач работает в детской больнице.', 'The doctor works at a children’s hospital.'), l('Ko‘p bolalar telefonda o‘yin o‘ynashni yoqtiradi.', 'Многие дети любят играть в игры на телефоне.', 'Many children like playing games on phones.')]
  },
  {
    claim: l('Maktab direktori maktab hovlisiga ko‘proq daraxt ekilsa, yozda sinflar salqinroq bo‘ladi, deb o‘ylaydi.', 'Директор школы думает, что если посадить во дворе больше деревьев, летом в классах будет прохладнее.', 'The head teacher thinks more trees in the school yard will keep classrooms cooler in summer.'),
    support: l('Daraxt soyasidagi xonalarda harorat ochiq quyoshdagilardan $4$ daraja past bo‘lgan.', 'В комнатах в тени деревьев было на $4$ градуса прохладнее, чем на солнце.', 'Rooms shaded by trees were $4$ degrees cooler than rooms in full sun.'),
    weaken: l('Sinflar binoning daraxt soyasi tushmaydigan yuqori qavatlarida joylashgan.', 'Классы находятся на верхних этажах, куда тень деревьев не достаёт.', 'The classrooms are on upper floors that tree shade does not reach.'),
    other: [l('Maktabda $900$ dan ortiq o‘quvchi o‘qiydi.', 'В школе учится больше $900$ учеников.', 'The school has more than $900$ pupils.'), l('Daraxt ekish tadbiri bahorda o‘tkaziladi.', 'Посадка деревьев проходит весной.', 'Tree planting takes place in spring.'), l('Direktor biologiya fanidan dars beradi.', 'Директор преподаёт биологию.', 'The head teacher teaches biology.')]
  },
  {
    claim: l('Dilshodning fikricha, har kuni $20$ daqiqa kitob o‘qish so‘z boyligini oshiradi.', 'Дилшод считает, что чтение по $20$ минут в день расширяет словарный запас.', 'Dilshod thinks that reading for $20$ minutes a day builds vocabulary.'),
    support: l('Har kuni kitob o‘qigan o‘quvchilar lug‘at testlarida yuqori ball olgan.', 'Ученики, читавшие каждый день, набрали больше баллов в тестах на словарный запас.', 'Pupils who read every day scored higher on vocabulary tests.'),
    weaken: l('Bir yil davomida har kuni o‘qigan o‘quvchilarning lug‘at boyligi o‘zgarmagan.', 'У учеников, читавших каждый день целый год, словарный запас не изменился.', 'Pupils who read daily for a whole year showed no change in vocabulary.'),
    other: [l('Dilshod sarguzasht kitoblarini yoqtiradi.', 'Дилшод любит приключенческие книги.', 'Dilshod likes adventure books.'), l('Kitob do‘konlari dam olish kunlari ham ishlaydi.', 'Книжные магазины работают и по выходным.', 'Bookshops are open at weekends too.'), l('Elektron kitoblar qog‘oz kitoblardan arzonroq.', 'Электронные книги дешевле бумажных.', 'E-books are cheaper than paper books.')]
  },
  {
    claim: l('Shahar hokimligi velosiped yo‘laklari qurilsa, ko‘chalardagi tirbandlik kamayadi, deb hisoblaydi.', 'Городские власти считают, что велодорожки уменьшат пробки на улицах.', 'The city council believes that building cycle lanes will reduce traffic jams.'),
    support: l('Velosiped yo‘laklari qurilgan shaharlarda odamlar ishga ko‘proq velosipedda boradigan bo‘lgan.', 'В городах с велодорожками люди стали чаще ездить на работу на велосипеде.', 'In cities with cycle lanes, more people started cycling to work.'),
    weaken: l('Yo‘laklar qurilgach ham shahar aholisining deyarli hech biri velosipedga o‘tmagan.', 'После постройки дорожек почти никто из жителей не пересел на велосипед.', 'After the lanes were built, almost no residents switched to cycling.'),
    other: [l('Velosiped sog‘liq uchun foydali.', 'Велосипед полезен для здоровья.', 'Cycling is good for health.'), l('Shaharda yangi avtobus bekatlari ochilgan.', 'В городе открылись новые автобусные остановки.', 'New bus stops have opened in the city.'), l('Velosipedlar turli ranglarda sotiladi.', 'Велосипеды продаются разных цветов.', 'Bicycles come in many colours.')]
  },
  {
    claim: l('Oshpazning fikricha, taomga kamroq tuz qo‘shish odamlar sog‘lig‘iga foydali.', 'Повар считает, что меньше соли в еде — полезнее для здоровья.', 'The chef thinks that using less salt in food is better for people’s health.'),
    support: l('Kam tuz iste’mol qiladigan odamlarda qon bosimi muammolari kamroq uchraydi.', 'У людей, которые едят меньше соли, реже бывают проблемы с давлением.', 'People who eat less salt have fewer blood pressure problems.'),
    weaken: l('Tadqiqotda tuz miqdori odamlar sog‘lig‘iga hech qanday ta’sir qilmagani aniqlangan.', 'Исследование показало, что количество соли никак не влияло на здоровье людей.', 'A study found that the amount of salt made no difference to people’s health.'),
    other: [l('Oshpaz milliy taomlar tayyorlashda mohir.', 'Повар мастерски готовит национальные блюда.', 'The chef is skilled at national dishes.'), l('Tuz qadimdan oziq-ovqatni saqlashda ishlatilgan.', 'Соль издавна использовали для хранения продуктов.', 'Salt has long been used to preserve food.'), l('Restoranda har kuni yuzlab mehmon ovqatlanadi.', 'В ресторане каждый день обедают сотни гостей.', 'Hundreds of guests eat at the restaurant every day.')]
  },
  {
    claim: l('Matematika o‘qituvchisi har dars boshida $5$ daqiqalik og‘zaki hisob o‘quvchilar natijasini yaxshilaydi, deb hisoblaydi.', 'Учитель математики считает, что $5$-минутный устный счёт в начале урока улучшает результаты учеников.', 'The maths teacher believes a $5$-minute mental arithmetic warm-up at the start of each lesson improves results.'),
    support: l('Og‘zaki hisob mashq qilingan sinfning nazorat ishi bahosi boshqa sinflarnikidan yuqori bo‘lgan.', 'Класс, где делали устный счёт, написал контрольную лучше других классов.', 'The class that did mental arithmetic scored higher in the test than the other classes.'),
    weaken: l('Og‘zaki hisob mashq qilinmagan sinf nazorat ishini xuddi shunday yaxshi yozgan.', 'Класс без устного счёта написал контрольную так же хорошо.', 'A class that did no mental arithmetic did just as well in the test.'),
    other: [l('Matematika darsi haftada besh marta o‘tiladi.', 'Уроки математики проходят пять раз в неделю.', 'There are five maths lessons a week.'), l('O‘quvchilar kalkulyatordan foydalanishni yaxshi ko‘radi.', 'Ученики любят пользоваться калькулятором.', 'Pupils like using calculators.'), l('O‘qituvchi yangi darslik yozmoqda.', 'Учитель пишет новый учебник.', 'The teacher is writing a new textbook.')]
  },
  {
    claim: l('Fermerning aytishicha, tomchilatib sug‘orish suvni tejaydi va hosilni kamaytirmaydi.', 'Фермер говорит, что капельный полив экономит воду и не снижает урожай.', 'The farmer says drip irrigation saves water without lowering the harvest.'),
    support: l('Tomchilatib sug‘orilgan dalada suv sarfi yarmiga kamaygan, hosil esa avvalgidek qolgan.', 'На поле с капельным поливом воды ушло вдвое меньше, а урожай остался прежним.', 'A drip-irrigated field used half the water and gave the same harvest.'),
    weaken: l('Tomchilatib sug‘orilgan dalalarda hosil sezilarli darajada kamaygan.', 'На полях с капельным поливом урожай заметно уменьшился.', 'Fields with drip irrigation produced a much smaller harvest.'),
    other: [l('Fermer xo‘jaligida paxta va bug‘doy yetishtiriladi.', 'В хозяйстве выращивают хлопок и пшеницу.', 'The farm grows cotton and wheat.'), l('Yoz oylari juda issiq keladi.', 'Летние месяцы очень жаркие.', 'The summer months are very hot.'), l('Sug‘orish uskunalari xorijdan keltiriladi.', 'Оборудование для полива привозят из-за границы.', 'Irrigation equipment is imported.')]
  },
  {
    claim: l('Malikaning fikricha, guruh bo‘lib o‘qish yolg‘iz o‘qishdan samaraliroq.', 'Малика считает, что учиться в группе эффективнее, чем одной.', 'Malika thinks studying in a group works better than studying alone.'),
    support: l('Guruhda tayyorlangan o‘quvchilar imtihonda yolg‘iz tayyorlanganlardan yaxshiroq natija ko‘rsatgan.', 'Ученики, готовившиеся в группе, сдали экзамен лучше, чем готовившиеся в одиночку.', 'Pupils who prepared in groups did better in the exam than those who prepared alone.'),
    weaken: l('Guruhda o‘qiganlar vaqtining katta qismini suhbatlashishga sarflagan va natijasi pasaygan.', 'Те, кто учился в группе, много времени болтали, и результаты у них упали.', 'Group studiers spent most of their time chatting and their results dropped.'),
    other: [l('Malika matematika to‘garagiga qatnashadi.', 'Малика ходит в математический кружок.', 'Malika goes to a maths club.'), l('Kutubxonada guruh xonalari bor.', 'В библиотеке есть комнаты для групп.', 'The library has group study rooms.'), l('Imtihon iyun oyida bo‘ladi.', 'Экзамен будет в июне.', 'The exam is in June.')]
  },
  {
    claim: l('Hayvonot bog‘i xodimi hayvonlarga tashrif buyuruvchilar ovqat bermasligi kerak, deb hisoblaydi, chunki bu ularning sog‘lig‘iga zarar.', 'Сотрудник зоопарка считает, что посетители не должны кормить животных, потому что это вредит их здоровью.', 'A zoo keeper says visitors should not feed the animals because it harms their health.'),
    support: l('Tashrif buyuruvchilar ovqat bergan hayvonlar ko‘proq kasal bo‘lgan.', 'Животные, которых кормили посетители, болели чаще.', 'Animals fed by visitors fell ill more often.'),
    weaken: l('Ovqat berilgan va berilmagan hayvonlarning sog‘lig‘ida farq kuzatilmagan.', 'Разницы в здоровье между животными, которых кормили и не кормили, не заметили.', 'No difference in health was seen between animals that were fed by visitors and those that were not.'),
    other: [l('Hayvonot bog‘ida $200$ dan ortiq hayvon bor.', 'В зоопарке больше $200$ животных.', 'The zoo has more than $200$ animals.'), l('Dam olish kunlari tashrif buyuruvchilar ko‘payadi.', 'По выходным посетителей больше.', 'There are more visitors at weekends.'), l('Bolalar fil va jirafani ko‘rishni yaxshi ko‘radi.', 'Дети любят смотреть на слонов и жирафов.', 'Children love seeing the elephants and giraffes.')]
  },
  {
    claim: l('Ota-onalar qo‘mitasi maktab formasi o‘quvchilar orasidagi tengsizlikni kamaytiradi, deb hisoblaydi.', 'Родительский комитет считает, что школьная форма уменьшает неравенство между учениками.', 'The parents’ committee believes school uniform reduces inequality between pupils.'),
    support: l('Forma joriy qilingach, o‘quvchilar kiyimi tufayli bir-birini masxara qilish holatlari kamaygan.', 'После введения формы ученики реже дразнят друг друга из-за одежды.', 'After uniform was introduced, pupils teased each other about clothes less often.'),
    weaken: l('Forma kiyiladigan maktablarda ham o‘quvchilar qimmat sumka va telefonlari bilan maqtanishda davom etgan.', 'И в школах с формой ученики продолжают хвастаться дорогими сумками и телефонами.', 'In uniform schools, pupils still show off expensive bags and phones.'),
    other: [l('Forma ko‘k rangda tikilgan.', 'Форма сшита синего цвета.', 'The uniform is blue.'), l('Ota-onalar qo‘mitasi oyda bir marta yig‘iladi.', 'Родительский комитет собирается раз в месяц.', 'The committee meets once a month.'), l('Formani maktab yonidagi do‘kondan sotib olish mumkin.', 'Форму можно купить в магазине рядом со школой.', 'The uniform is sold in a shop next to the school.')]
  },
  {
    claim: l('Rassom bolalar rasm chizish orqali diqqatini jamlashni o‘rganadi, deb hisoblaydi.', 'Художник считает, что рисуя, дети учатся сосредотачиваться.', 'An artist believes children learn to concentrate by drawing.'),
    support: l('Rasm to‘garagiga qatnaydigan bolalar darslarda diqqatliroq bo‘lgan.', 'Дети, которые ходят в кружок рисования, внимательнее на уроках.', 'Children in an art club pay more attention in lessons.'),
    weaken: l('Rasm chizgan va chizmagan bolalarning diqqat testlari natijalari bir xil chiqqan.', 'Результаты тестов на внимание у рисующих и нерисующих детей одинаковы.', 'Children who draw and children who do not scored the same on attention tests.'),
    other: [l('Rassomning ko‘rgazmasi Toshkentda bo‘lib o‘tdi.', 'Выставка художника прошла в Ташкенте.', 'The artist had an exhibition in Tashkent.'), l('Bo‘yoqlar turli narxlarda sotiladi.', 'Краски продаются по разным ценам.', 'Paints come at different prices.'), l('Ba’zi bolalar haykaltaroshlikni afzal ko‘radi.', 'Некоторые дети предпочитают лепку.', 'Some children prefer sculpture.')]
  },
  {
    claim: l('Do‘kon egasi narxlarni pasaytirsa, xaridorlar ko‘payadi va daromad oshadi, deb o‘ylaydi.', 'Владелец магазина думает, что снижение цен привлечёт покупателей и увеличит доход.', 'A shop owner thinks lowering prices will bring more customers and raise income.'),
    support: l('Narxlar $10\\%$ ga tushirilgan haftada xaridorlar soni ikki baravar oshgan.', 'В неделю скидки $10\\%$ покупателей стало вдвое больше.', 'In the week prices were cut by $10\\%$, the number of customers doubled.'),
    weaken: l('Narx pasaygach, xaridorlar soni deyarli o‘zgarmagan, daromad esa kamaygan.', 'После снижения цен покупателей почти не прибавилось, а доход упал.', 'After the price cut, customer numbers barely changed and income fell.'),
    other: [l('Do‘kon shahar markazida joylashgan.', 'Магазин находится в центре города.', 'The shop is in the city centre.'), l('Do‘konda meva va sabzavotlar sotiladi.', 'В магазине продают фрукты и овощи.', 'The shop sells fruit and vegetables.'), l('Do‘kon egasi ilgari o‘qituvchi bo‘lgan.', 'Владелец магазина раньше был учителем.', 'The owner used to be a teacher.')]
  },
  {
    claim: l('Ekolog plastik paketlardan voz kechish shahar tozaligini oshiradi, deb hisoblaydi.', 'Эколог считает, что отказ от пластиковых пакетов сделает город чище.', 'An ecologist thinks giving up plastic bags will make the city cleaner.'),
    support: l('Plastik paketlar taqiqlangan shaharda ko‘chalardagi chiqindi sezilarli kamaygan.', 'В городе, где запретили пакеты, мусора на улицах стало заметно меньше.', 'In a city that banned plastic bags, street litter fell noticeably.'),
    weaken: l('Ko‘chalardagi chiqindining katta qismi paketlar emas, balki boshqa narsalardan iborat.', 'Большая часть мусора на улицах — вовсе не пакеты.', 'Most street litter is not plastic bags at all.'),
    other: [l('Plastik neftdan ishlab chiqariladi.', 'Пластик делают из нефти.', 'Plastic is made from oil.'), l('Ekolog ko‘plab maqolalar yozgan.', 'Эколог написал много статей.', 'The ecologist has written many articles.'), l('Bozorda mato sumkalar ham sotiladi.', 'На рынке продают и тканевые сумки.', 'Cloth bags are also sold at the market.')]
  },
  {
    claim: l('Sport o‘qituvchisining fikricha, ertalabki badantarbiya o‘quvchilarning birinchi darsdagi faolligini oshiradi.', 'Учитель физкультуры считает, что утренняя зарядка делает учеников активнее на первом уроке.', 'The PE teacher believes morning exercise makes pupils more active in the first lesson.'),
    support: l('Badantarbiya qilgan sinflarda birinchi darsda savollarga ko‘proq javob berilgan.', 'В классах, где делали зарядку, на первом уроке чаще отвечали на вопросы.', 'Classes that exercised answered more questions in the first lesson.'),
    weaken: l('Badantarbiyadan keyin o‘quvchilar charchab, birinchi darsda sustroq bo‘lgan.', 'После зарядки ученики уставали и на первом уроке были вялыми.', 'After exercise pupils were tired and slower in the first lesson.'),
    other: [l('Maktabda yangi sport zali qurilmoqda.', 'В школе строят новый спортзал.', 'A new gym is being built at the school.'), l('Birinchi dars soat $8{:}30$ da boshlanadi.', 'Первый урок начинается в $8{:}30$.', 'The first lesson starts at $8{:}30$.'), l('O‘quvchilar futbolni basketboldan ko‘ra ko‘proq yoqtiradi.', 'Ученикам футбол нравится больше баскетбола.', 'Pupils like football more than basketball.')]
  },
  {
    claim: l('Muzey rahbari bepul kirish kunlari yoshlarni muzeyga ko‘proq jalb qiladi, deb hisoblaydi.', 'Директор музея считает, что дни бесплатного входа привлекут больше молодёжи.', 'The museum director thinks free entry days will attract more young people.'),
    support: l('Bepul kirish kunida muzeyga keluvchi yoshlar soni uch baravar ko‘paygan.', 'В день бесплатного входа молодых посетителей стало втрое больше.', 'On a free entry day, three times as many young visitors came.'),
    weaken: l('Bepul kunlarda ham asosan katta yoshdagi odamlar kelgan.', 'Даже в бесплатные дни приходили в основном пожилые люди.', 'Even on free days, the visitors were mostly older people.'),
    other: [l('Muzeyda qadimiy tangalar to‘plami saqlanadi.', 'В музее хранится коллекция старинных монет.', 'The museum keeps a collection of old coins.'), l('Muzey dushanba kunlari yopiq.', 'Музей закрыт по понедельникам.', 'The museum is closed on Mondays.'), l('Muzey binosi yaqinda ta’mirlangan.', 'Здание музея недавно отремонтировали.', 'The museum building was recently repaired.')]
  },
  {
    claim: l('Anvarning fikricha, uy vazifasini darsdan so‘ng darhol bajarish uni kechqurun bajarishdan yaxshiroq.', 'Анвар считает, что делать домашнее задание сразу после уроков лучше, чем вечером.', 'Anvar thinks doing homework straight after school is better than doing it in the evening.'),
    support: l('Darsdan keyin darhol vazifa bajargan o‘quvchilar kamroq xato qilgan.', 'Ученики, делавшие задание сразу после уроков, ошибались реже.', 'Pupils who did homework right after school made fewer mistakes.'),
    weaken: l('Kechqurun dam olib, keyin vazifa bajargan o‘quvchilar kamroq xato qilgan.', 'Ученики, которые вечером отдохнули и потом сделали задание, ошибались реже.', 'Pupils who rested and did homework in the evening made fewer mistakes.'),
    other: [l('Anvar har kuni avtobusda maktabga boradi.', 'Анвар каждый день ездит в школу на автобусе.', 'Anvar takes the bus to school every day.'), l('Uy vazifasi asosan matematikadan beriladi.', 'Домашнее задание задают в основном по математике.', 'Homework is mostly in maths.'), l('Anvarning ukasi birinchi sinfda o‘qiydi.', 'Младший брат Анвара учится в первом классе.', 'Anvar’s younger brother is in first grade.')]
  },
  {
    claim: l('Shahar kengashi ko‘chalarga ko‘proq chiroq o‘rnatilsa, kechqurun piyodalar xavfsizroq bo‘ladi, deb hisoblaydi.', 'Городской совет считает, что больше фонарей на улицах сделает вечерние прогулки безопаснее.', 'The city council believes more street lights will make walking in the evening safer.'),
    support: l('Yangi chiroqlar o‘rnatilgan ko‘chalarda kechki baxtsiz hodisalar kamaygan.', 'На улицах с новыми фонарями вечерних происшествий стало меньше.', 'Streets with new lights had fewer evening accidents.'),
    weaken: l('Chiroq ko‘paygan ko‘chalarda baxtsiz hodisalar soni o‘zgarmagan.', 'На улицах, где фонарей стало больше, происшествий меньше не стало.', 'On streets with more lights, the number of accidents did not change.'),
    other: [l('Yangi chiroqlar kam elektr sarflaydi.', 'Новые фонари расходуют мало электричества.', 'The new lights use little electricity.'), l('Kechqurun ko‘chalarda odamlar ko‘p yuradi.', 'Вечером на улицах много людей.', 'Many people walk the streets in the evening.'), l('Kengash yig‘ilishi har oy o‘tkaziladi.', 'Совет собирается каждый месяц.', 'The council meets every month.')]
  },
  {
    claim: l('Musiqa o‘qituvchisi cholg‘u chalishni o‘rganish matematikani o‘zlashtirishga yordam beradi, deb hisoblaydi.', 'Учитель музыки считает, что игра на инструменте помогает лучше усваивать математику.', 'The music teacher believes learning an instrument helps with maths.'),
    support: l('Musiqa maktabida o‘qiydigan bolalar matematika olimpiadalarida ko‘proq g‘olib bo‘lgan.', 'Дети из музыкальной школы чаще побеждают на олимпиадах по математике.', 'Children at music school win maths olympiads more often.'),
    weaken: l('Cholg‘u chalishni o‘rgangan va o‘rganmagan bolalarning matematika baholari bir xil.', 'У детей, которые учатся и не учатся музыке, оценки по математике одинаковы.', 'Children who learn an instrument and those who do not have the same maths marks.'),
    other: [l('Dutor o‘zbek milliy cholg‘usi hisoblanadi.', 'Дутар — узбекский национальный инструмент.', 'The dutar is an Uzbek national instrument.'), l('Musiqa darsi haftada bir marta bo‘ladi.', 'Урок музыки бывает раз в неделю.', 'There is one music lesson a week.'), l('O‘qituvchi xor jamoasini boshqaradi.', 'Учитель руководит хором.', 'The teacher leads the school choir.')]
  },
  {
    claim: l('Nodira qishda xonani tez-tez shamollatish shamollash kasalligini kamaytiradi, deb hisoblaydi.', 'Нодира считает, что частое проветривание зимой уменьшает простуды.', 'Nodira thinks airing rooms often in winter reduces colds.'),
    support: l('Har tanaffusda shamollatilgan sinflarda kasal bo‘lgan o‘quvchilar kamroq bo‘lgan.', 'В классах, которые проветривали на каждой перемене, болело меньше учеников.', 'Fewer pupils got ill in classrooms that were aired at every break.'),
    weaken: l('Shamollatilgan va shamollatilmagan sinflarda kasallanish bir xil bo‘lgan.', 'В проветриваемых и непроветриваемых классах болели одинаково.', 'Aired and unaired classrooms had the same number of illnesses.'),
    other: [l('Qishda kunlar qisqa bo‘ladi.', 'Зимой дни короткие.', 'Days are short in winter.'), l('Nodira issiq choy ichishni yaxshi ko‘radi.', 'Нодира любит пить горячий чай.', 'Nodira likes drinking hot tea.'), l('Maktab isitish tizimi yangilangan.', 'В школе обновили отопление.', 'The school heating has been renewed.')]
  },
  {
    claim: l('Turizm idorasi shaharda ko‘rsatkich belgilari ko‘paytirilsa, sayyohlar ko‘proq joylarni ko‘radi, deb hisoblaydi.', 'Туристическое бюро считает, что больше указателей в городе помогут туристам увидеть больше мест.', 'The tourist office thinks more signposts will help visitors see more sights.'),
    support: l('Ko‘rsatkichlar o‘rnatilgach, sayyohlar har kuni o‘rtacha ikki joyga ko‘proq borgan.', 'После установки указателей туристы стали посещать в среднем на два места больше в день.', 'After signs were put up, visitors saw on average two more sights a day.'),
    weaken: l('Sayyohlarning deyarli hammasi yo‘lni telefon xaritasidan topadi va belgilarga qaramaydi.', 'Почти все туристы ищут дорогу по карте в телефоне и на указатели не смотрят.', 'Almost all visitors find their way with phone maps and ignore signs.'),
    other: [l('Shahar qadimiy obidalari bilan mashhur.', 'Город известен древними памятниками.', 'The city is famous for its ancient monuments.'), l('Sayyohlar ko‘pincha bahorda keladi.', 'Туристы чаще приезжают весной.', 'Most visitors come in spring.'), l('Turizm idorasi markaziy maydonda joylashgan.', 'Туристическое бюро находится на центральной площади.', 'The tourist office is on the main square.')]
  }
]

const ASK = {
  support: l('Quyidagi gaplarning qaysi biri ushbu fikrni qo‘llab-quvvatlaydi?', 'Какое из утверждений поддерживает это мнение?', 'Which statement supports this view?'),
  weaken: l('Quyidagi gaplarning qaysi biri ushbu fikrni zaiflashtiradi?', 'Какое из утверждений ослабляет это мнение?', 'Which statement weakens this view?')
}

/** Two questions per scenario: supports and weakens. */
export function thinkingQuestions(r: Rng): PrepQ[] {
  return S.flatMap((s) => {
    const [o1, o2, o3] = r.shuffle(s.other)
    const ask = (kind: 'support' | 'weaken'): PrepQ => {
      const right = kind === 'support' ? s.support : s.weaken
      const wrong = kind === 'support' ? [s.weaken, o1!, o2!] : [s.support, o2!, o3!]
      const { options, answer } = choice(r, right, wrong)
      return {
        topic: kind === 'support' ? 'p-support' : 'p-weaken',
        type: 'single', difficulty: 2, cols: 1,
        stem: {
          uz: `${s.claim.uz}\n\n**${ASK[kind].uz}**`,
          ru: `${s.claim.ru}\n\n**${ASK[kind].ru}**`,
          en: `${s.claim.en}\n\n**${ASK[kind].en}**`
        },
        options, answer,
        solution: kind === 'support'
          ? l(`To‘g‘ri javob fikrdagi sabab va natija bog‘liqligini tasdiqlaydi. Qolganlari mavzuga aloqador bo‘lsa ham, fikrni isbotlamaydi yoki unga qarshi chiqadi.`, `Верный ответ подтверждает связь причины и результата. Остальные варианты либо не относятся к доводу, либо противоречат ему.`, `The right answer confirms the link between the cause and the result. The others are either beside the point or go against the view.`)
          : l(`To‘g‘ri javob kutilgan natija bo‘lmaganini ko‘rsatadi, shuning uchun fikrga shubha uyg‘otadi. Qolganlari fikrga ta’sir qilmaydi yoki uni qo‘llaydi.`, `Верный ответ показывает, что ожидаемого результата нет, и ставит мнение под сомнение. Остальные на мнение не влияют или поддерживают его.`, `The right answer shows the expected result did not happen, so it casts doubt on the view. The others do not affect it or support it.`)
      }
    }
    return [ask('support'), ask('weaken')]
  })
}
