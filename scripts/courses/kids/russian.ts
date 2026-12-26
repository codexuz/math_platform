/** Russian for kids 1: the 33 letters three at a time, 12 themes, and the genders from the first weeks. */
import { l, same } from '../kit'
import { letters, type KidsCourse } from './plan'

const w = (uz: string, ru: string, en: string, keys: string) => ({ title: l(uz, ru, en), keys: keys.split(' ') })

export const RUSSIAN: KidsCourse = {
  file: 'russian-kids-1',
  seed: 5203,
  lang: 'ru',
  emoji: 'ru',
  title: l('Rus tili 1: bolalar uchun', 'Русский язык для детей 1', 'Russian for kids 1'),
  description: l(
    'Rus tilini noldan boshlaymiz: rasmli so‘zlar, 33 ta harf, birinchi savol va javoblar. Har bir bo‘limda ikkita so‘z darsi, suhbat, uchta yangi harf, takrorlash va kichik test bor.',
    'Русский с нуля: слова с картинками, 33 буквы, первые вопросы и ответы. В каждом разделе два урока слов, разговор, три новые буквы, повторение и маленький тест.',
    'Russian from zero: picture words, 33 letters, first questions and answers. Every unit has two word lessons, a talk, three new letters, a review and a short test.'
  ),
  alphabet: letters(`
    А orange bus
    Б banana grandmother
    В water bicycle
    Г head eye
    Д house tree
    Е raccoon
    Ё fir-tree
    Ж giraffe
    З zebra umbrella
    И toy
    Й yogurt
    К cat book
    Л lamp lion
    М mother ball
    Н nose scissors
    О monkey sheep
    П train finger
    Р fish hand
    С sun elephant
    Т cake notebook
    У duck teacher
    Ф t-shirt
    Х bread
    Ц flower
    Ч cup tea
    Ш hat balloon
    Щ brush
    Ъ + =подъезд
    Ы + fish
    Ь + door horse
    Э excavator
    Ю skirt
    Я apple egg
  `),
  levels: [
    {
      title: l('Salom, rus tili!', 'Привет, русский язык!', 'Hello, Russian!'),
      grade: 1,
      units: [
        {
          title: l('Salom!', 'Привет!', 'Hello!'), emoji: '👋', letters: ['А', 'О', 'М'],
          words: [w('Salom va rahmat', 'Привет и спасибо', 'Hello and thank you', 'hello bye please thank-you yes no'), w('Men va do‘stim', 'Я и мой друг', 'Me and my friend', 'friend name boy girl')],
          talk: {
            title: 'Как тебя зовут?',
            phrases: [['Привет!', 'Salom!', 'Hello!'], ['Как тебя зовут?', 'Isming nima?', 'What’s your name?'], ['Меня зовут Али.', 'Mening ismim Ali.', 'My name is Ali.'], ['Как дела?', 'Ishlaring qalay?', 'How are you?'], ['Хорошо, спасибо.', 'Yaxshi, rahmat.', 'Fine, thank you.'], ['До свидания!', 'Xayr!', 'Goodbye!']],
            rule: l('**Меня зовут** so‘zlaridan keyin ismingizni ayting: **Меня зовут Лола.** Kattalar bilan salomlashganda **Здравствуйте!** deymiz.', 'После слов **Меня зовут** назовите своё имя: **Меня зовут Лола.** Со взрослыми здороваемся так: **Здравствуйте!**', 'Say your name after **Меня зовут**: **Меня зовут Лола.** To grown-ups we say **Здравствуйте!**'),
            qa: [['Как тебя зовут?', 'Меня зовут Лола.'], ['Как дела?', 'Хорошо, спасибо.'], ['Привет, Али!', 'Привет, Лола!'], ['До свидания!', 'Пока! До завтра!']],
            gaps: [['Меня ____ Али.', 'зовут', ['дела', 'привет'], 'Mening ismim Ali.', 'My name is Ali.'], ['Как ____ зовут?', 'тебя', ['спасибо', 'пока'], 'Isming nima?', 'What’s your name?'], ['Хорошо, ____.', 'спасибо', ['зовут', 'тебя'], 'Yaxshi, rahmat.', 'Fine, thank you.']],
            order: [['Меня зовут Али.', 'Mening ismim Ali.', 'My name is Ali.'], ['Как тебя зовут?', 'Isming nima?', 'What’s your name?'], ['Это мой друг.', 'Bu mening do‘stim.', 'This is my friend.']]
          }
        },
        {
          title: l('Oilam', 'Моя семья', 'My family'), emoji: '👨‍👩‍👧', letters: ['С', 'Н', 'У'],
          words: [w('Ota-onam, opam va ukam', 'Мама, папа, сестра и брат', 'Parents, sister and brother', 'mother father sister brother'), w('Katta oilam', 'Моя большая семья', 'My big family', 'grandmother grandfather baby family')],
          talk: {
            title: 'Кто это?',
            phrases: [['Кто это?', 'Bu kim?', 'Who is this?'], ['Это моя мама.', 'Bu mening onam.', 'This is my mother.'], ['Это мой папа.', 'Bu mening otam.', 'This is my father.'], ['У меня есть брат.', 'Mening ukam bor.', 'I have a brother.'], ['Я люблю свою семью.', 'Men oilamni yaxshi ko‘raman.', 'I love my family.']],
            rule: l('Erkak va o‘g‘il bola haqida **мой**, ayol va qiz bola haqida **моя** deymiz: **мой папа, моя мама**.', 'О мужчине и мальчике говорим **мой**, о женщине и девочке — **моя**: **мой папа, моя мама**.', 'We say **мой** for a man or a boy and **моя** for a woman or a girl: **мой папа, моя мама**.'),
            qa: [['Кто это?', 'Это моя мама.'], ['Это твой брат?', 'Да, это мой брат.'], ['Как зовут твою сестру?', 'Её зовут Лола.'], ['Как дела?', 'Хорошо, спасибо.']],
            gaps: [['Это ____ мама.', 'моя', ['мой', 'моё'], 'Bu mening onam.', 'This is my mother.'], ['Это ____ папа.', 'мой', ['моя', 'моё'], 'Bu mening otam.', 'This is my father.'], ['У меня ____ сестра.', 'есть', ['это', 'кто'], 'Mening opam bor.', 'I have a sister.']],
            order: [['Это моя мама.', 'Bu mening onam.', 'This is my mother.'], ['У меня есть сестра.', 'Mening opam bor.', 'I have a sister.'], ['Это моя большая семья.', 'Bu mening katta oilam.', 'This is my big family.']],
            groups: [{ name: same('мой'), items: ['папа', 'брат', 'дедушка', 'малыш'] }, { name: same('моя'), items: ['мама', 'сестра', 'бабушка', 'семья'] }]
          }
        },
        {
          title: l('Maktabda', 'В школе', 'At school'), emoji: '🎒', letters: ['К', 'Т', 'И'],
          words: [w('Sumkamda', 'В моём рюкзаке', 'In my bag', 'book pen pencil bag ruler eraser'), w('Sinfda', 'В классе', 'In the classroom', 'chair table notebook schoolhouse teacher scissors')],
          talk: {
            title: 'Что это?',
            phrases: [['Что это?', 'Bu nima?', 'What’s this?'], ['Это книга.', 'Bu kitob.', 'It’s a book.'], ['Это твоя ручка?', 'Bu sening ruchkangmi?', 'Is this your pen?'], ['Да, это моя ручка.', 'Ha, bu mening ruchkam.', 'Yes, it’s my pen.'], ['Нет, это карандаш.', 'Yo‘q, bu qalam.', 'No, it’s a pencil.']],
            rule: l('Odam va hayvon haqida **Кто это?**, narsa haqida **Что это?** deb so‘raymiz. Rus tilida narsalar ham **он** yoki **она** bo‘ladi: **стол — он, книга — она**.', 'О людях и животных спрашиваем **Кто это?**, о предметах — **Что это?** В русском языке предметы тоже бывают **он** и **она**: **стол — он, книга — она**.', 'We ask **Кто это?** about people and animals and **Что это?** about things. In Russian things are **он** or **она** too: **стол — он, книга — она**.'),
            qa: [['Что это?', 'Это книга.'], ['Кто это?', 'Это мой учитель.'], ['Это ручка?', 'Нет, это карандаш.'], ['Где твоя тетрадь?', 'В рюкзаке.']],
            gaps: [['Это ____ книга.', 'моя', ['мой', 'моё'], 'Bu mening kitobim.', 'This is my book.'], ['Это ____ стол.', 'мой', ['моя', 'моё'], 'Bu mening stolim.', 'This is my table.'], ['____ это? Это книга.', 'Что', ['Кто', 'Где'], 'Bu nima? Bu kitob.', 'What’s this? It’s a book.']],
            order: [['Это моя книга.', 'Bu mening kitobim.', 'This is my book.'], ['Это мой новый рюкзак.', 'Bu mening yangi sumkam.', 'This is my new bag.'], ['Тетрадь лежит в рюкзаке.', 'Daftar sumkada.', 'The notebook is in the bag.']],
            groups: [{ name: same('он'), items: ['стол', 'стул', 'карандаш', 'рюкзак'] }, { name: same('она'), items: ['книга', 'ручка', 'тетрадь', 'школа'] }]
          }
        },
        {
          title: l('Ranglar', 'Цвета', 'Colours'), emoji: '🎨', letters: ['Л', 'Р', 'П'],
          words: [w('Birinchi ranglar', 'Первые цвета', 'First colours', 'red blue green yellow black white'), w('Yana ranglar', 'Ещё цвета', 'More colours', 'colour-orange purple brown pink')],
          talk: {
            title: 'Какого цвета мяч?',
            phrases: [['Какого цвета мяч?', 'To‘p qanday rangda?', 'What colour is the ball?'], ['Мяч красный.', 'To‘p qizil.', 'The ball is red.'], ['Машина красная.', 'Mashina qizil.', 'The car is red.'], ['Яблоко красное.', 'Olma qizil.', 'The apple is red.']],
            rule: l('Rang nomining oxiri o‘zgaradi: **он красный** (мяч), **она красная** (машина), **оно красное** (яблоко).', 'У названий цвета меняется окончание: **он красный** (мяч), **она красная** (машина), **оно красное** (яблоко).', 'The ending of a colour changes: **он красный** (мяч), **она красная** (машина), **оно красное** (яблоко).'),
            qa: [['Какого цвета банан?', 'Жёлтый.'], ['Какого цвета лягушка?', 'Зелёная.'], ['Какого цвета молоко?', 'Белое.'], ['Это твой мяч?', 'Да, мой.']],
            gaps: [['Мяч ____.', 'красный', ['красная', 'красное'], 'To‘p qizil.', 'The ball is red.'], ['Машина ____.', 'красная', ['красный', 'красное'], 'Mashina qizil.', 'The car is red.'], ['Яблоко ____.', 'красное', ['красный', 'красная'], 'Olma qizil.', 'The apple is red.']],
            order: [['Это красный мяч.', 'Bu qizil to‘p.', 'This is a red ball.'], ['Какого цвета машина?', 'Mashina qanday rangda?', 'What colour is the car?'], ['У меня синяя ручка.', 'Menda ko‘k ruchka bor.', 'I have a blue pen.']],
            groups: [{ name: same('красный'), items: ['мяч', 'карандаш', 'дом'] }, { name: same('красная'), items: ['машина', 'книга', 'шапка'] }, { name: same('красное'), items: ['яблоко', 'платье', 'пальто'] }]
          }
        }
      ]
    },
    {
      title: l('Mening dunyom', 'Мой мир', 'My world'),
      grade: 1,
      units: [
        {
          title: l('Sonlar', 'Числа', 'Numbers'), emoji: '🔢', letters: ['Б', 'В', 'Д'],
          words: [w('Birdan beshgacha', 'От одного до пяти', 'One to five', 'one two three four five'), w('Oltidan o‘ngacha', 'От шести до десяти', 'Six to ten', 'six seven eight nine ten')],
          talk: {
            title: 'Сколько тебе лет?',
            phrases: [['Сколько тебе лет?', 'Yoshing nechada?', 'How old are you?'], ['Мне семь лет.', 'Men yetti yoshdaman.', 'I’m seven.'], ['Моему брату три года.', 'Ukam uch yoshda.', 'My brother is three.'], ['Сколько книг?', 'Nechta kitob?', 'How many books?'], ['Пять книг.', 'Beshta kitob.', 'Five books.']],
            rule: l('Yoshni shunday aytamiz: **1 год**, **2, 3, 4 года**, **5, 6, 7, 8, 9, 10 лет**.', 'Возраст называем так: **1 год**, **2, 3, 4 года**, **5, 6, 7, 8, 9, 10 лет**.', 'We tell our age like this: **1 год**, **2, 3, 4 года**, **5, 6, 7, 8, 9, 10 лет**.'),
            qa: [['Сколько тебе лет?', 'Мне семь лет.'], ['Сколько пальцев на руке?', 'Пять пальцев.'], ['Какого цвета мяч?', 'Красный.'], ['Кто это?', 'Это мой друг.']],
            gaps: [['Мне шесть ____.', 'лет', ['год', 'года'], 'Men olti yoshdaman.', 'I’m six.'], ['Брату три ____.', 'года', ['год', 'лет'], 'Ukam uch yoshda.', 'My brother is three.'], ['____ тебе лет?', 'Сколько', ['Кто', 'Что'], 'Yoshing nechada?', 'How old are you?']],
            order: [['Мне семь лет.', 'Men yetti yoshdaman.', 'I’m seven.'], ['Сколько тебе лет?', 'Yoshing nechada?', 'How old are you?'], ['У меня два карандаша.', 'Menda ikkita qalam bor.', 'I have two pencils.']],
            groups: [{ name: same('… года'), items: ['два', 'три', 'четыре'] }, { name: same('… лет'), items: ['пять', 'шесть', 'семь', 'десять'] }]
          }
        },
        {
          title: l('Tanam', 'Моё тело', 'My body'), emoji: '🖐️', letters: ['Г', 'З', 'Ж'],
          words: [w('Yuzim', 'Моё лицо', 'My face', 'head eye ear nose mouth'), w('Qo‘l va oyoqlarim', 'Руки и ноги', 'Hands and legs', 'hair hand leg tooth finger')],
          talk: {
            title: 'У меня два глаза',
            phrases: [['Это мой нос.', 'Bu mening burnim.', 'This is my nose.'], ['У меня два глаза.', 'Mening ikkita ko‘zim bor.', 'I have two eyes.'], ['У меня две руки.', 'Mening ikkita qo‘lim bor.', 'I have two hands.'], ['Открой рот.', 'Og‘zingni och.', 'Open your mouth.'], ['У меня болит зуб.', 'Tishim og‘riyapti.', 'My tooth hurts.']],
            rule: l('**Он** va **оно** so‘zlari bilan **два**, **она** so‘zlari bilan **две** deymiz: **два глаза, два уха, две руки, две ноги**.', 'Со словами **он** и **оно** говорим **два**, со словами **она** — **две**: **два глаза, два уха, две руки, две ноги**.', 'We say **два** with **он** and **оно** words and **две** with **она** words: **два глаза, два уха, две руки, две ноги**.'),
            qa: [['Сколько у тебя глаз?', 'Два глаза.'], ['Сколько у тебя рук?', 'Две руки.'], ['Что у тебя болит?', 'У меня болит зуб.'], ['Какого цвета волосы?', 'Чёрные.']],
            gaps: [['У меня две ____.', 'руки', ['рука', 'глаза'], 'Mening ikkita qo‘lim bor.', 'I have two hands.'], ['У меня два ____.', 'глаза', ['глаз', 'руки'], 'Mening ikkita ko‘zim bor.', 'I have two eyes.'], ['____ рот.', 'Открой', ['Сколько', 'Две'], 'Og‘zingni och.', 'Open your mouth.']],
            order: [['Это моя рука.', 'Bu mening qo‘lim.', 'This is my hand.'], ['У меня болит зуб.', 'Tishim og‘riyapti.', 'My tooth hurts.'], ['У меня два уха.', 'Mening ikkita qulog‘im bor.', 'I have two ears.']],
            groups: [{ name: same('два …'), items: ['глаза', 'уха', 'зуба', 'пальца'] }, { name: same('две …'), items: ['руки', 'ноги', 'кошки', 'книги'] }]
          }
        },
        {
          title: l('Hayvonlar', 'Животные', 'Animals'), emoji: '🦁', letters: ['Ч', 'Ш', 'Х'],
          words: [w('Uy atrofidagi hayvonlar', 'Животные рядом с нами', 'Animals near us', 'cat dog bird fish cow horse'), w('Hayvonot bog‘ida', 'В зоопарке', 'At the zoo', 'lion elephant monkey bear rabbit frog')],
          talk: {
            title: 'Большой и маленький',
            phrases: [['Слон большой.', 'Fil katta.', 'The elephant is big.'], ['Птица маленькая.', 'Qush kichkina.', 'The bird is small.'], ['Это кошка?', 'Bu mushukmi?', 'Is it a cat?'], ['Нет, это собака.', 'Yo‘q, bu it.', 'No, it’s a dog.'], ['Корова даёт молоко.', 'Sigir sut beradi.', 'The cow gives milk.']],
            rule: l('**Он большой, маленький** (слон, кролик), **она большая, маленькая** (собака, птица).', '**Он большой, маленький** (слон, кролик), **она большая, маленькая** (собака, птица).', '**Он большой, маленький** (слон, кролик), **она большая, маленькая** (собака, птица).'),
            qa: [['Это кошка?', 'Нет, это собака.'], ['Какого цвета лягушка?', 'Зелёная.'], ['Слон большой?', 'Да, большой.'], ['Кто даёт молоко?', 'Корова.']],
            gaps: [['Слон ____.', 'большой', ['большая', 'большое'], 'Fil katta.', 'The elephant is big.'], ['Собака ____.', 'большая', ['большой', 'большое'], 'It katta.', 'The dog is big.'], ['Птица ____.', 'маленькая', ['маленький', 'маленькое'], 'Qush kichkina.', 'The bird is small.']],
            order: [['Это большой слон.', 'Bu katta fil.', 'This is a big elephant.'], ['Корова даёт молоко.', 'Sigir sut beradi.', 'The cow gives milk.'], ['Это маленькая птица.', 'Bu kichkina qush.', 'This is a small bird.']],
            groups: [{ name: same('большой'), items: ['слон', 'лев', 'медведь'] }, { name: same('большая'), items: ['корова', 'лошадь', 'собака', 'обезьяна'] }]
          }
        },
        {
          title: l('Ovqatlar', 'Еда', 'Food'), emoji: '🍎', letters: ['Е', 'Ё', 'Я'],
          words: [w('Nonushta', 'Завтрак', 'Breakfast', 'apple banana bread milk water egg'), w('Tushlik va shirinliklar', 'Обед и сладости', 'Lunch and sweets', 'rice soup tea juice cake ice-cream')],
          talk: {
            title: 'Я люблю яблоки',
            phrases: [['Я люблю яблоки.', 'Men olmani yaxshi ko‘raman.', 'I like apples.'], ['Я не люблю суп.', 'Men sho‘rvani yoqtirmayman.', 'I don’t like soup.'], ['Ты любишь молоко?', 'Sutni yaxshi ko‘rasanmi?', 'Do you like milk?'], ['Да, люблю.', 'Ha, yaxshi ko‘raman.', 'Yes, I do.'], ['Я ем хлеб и пью чай.', 'Men non yeyman va choy ichaman.', 'I eat bread and drink tea.']],
            rule: l('Ovqat haqida **я ем**, ichimlik haqida **я пью** deymiz: **Я ем рис. Я пью сок.**', 'О еде говорим **я ем**, о напитках — **я пью**: **Я ем рис. Я пью сок.**', 'We say **я ем** about food and **я пью** about drinks: **Я ем рис. Я пью сок.**'),
            qa: [['Ты любишь молоко?', 'Да, люблю.'], ['Что ты пьёшь?', 'Я пью чай.'], ['Что ты ешь?', 'Я ем рис.'], ['Какого цвета банан?', 'Жёлтый.']],
            gaps: [['Я ____ хлеб.', 'ем', ['пью', 'ешь'], 'Men non yeyman.', 'I eat bread.'], ['Я ____ воду.', 'пью', ['ем', 'пьёшь'], 'Men suv ichaman.', 'I drink water.'], ['Я не ____ суп.', 'люблю', ['любишь', 'любит'], 'Men sho‘rvani yoqtirmayman.', 'I don’t like soup.']],
            order: [['Я люблю мороженое.', 'Men muzqaymoqni yaxshi ko‘raman.', 'I like ice cream.'], ['Я пью холодную воду.', 'Men sovuq suv ichaman.', 'I drink cold water.'], ['Ты любишь молоко?', 'Sutni yaxshi ko‘rasanmi?', 'Do you like milk?']],
            groups: [{ name: same('Я ем …'), items: ['хлеб', 'рис', 'торт', 'банан'] }, { name: same('Я пью …'), items: ['воду', 'чай', 'сок', 'молоко'] }]
          }
        }
      ]
    },
    {
      title: l('Qo‘limdan keladi!', 'Я умею!', 'I can do it!'),
      grade: 2,
      units: [
        {
          title: l('Kiyimlar', 'Одежда', 'Clothes'), emoji: '👕', letters: ['Ю', 'Э', 'Ы'],
          words: [w('Har kungi kiyimlar', 'Одежда на каждый день', 'Everyday clothes', 't-shirt trousers dress shoes hat socks'), w('Qish uchun kiyimlar', 'Одежда на зиму', 'Winter clothes', 'coat jacket scarf gloves boots skirt')],
          talk: {
            title: 'Моя шапка, мои ботинки',
            phrases: [['Это моя шапка.', 'Bu mening qalpog‘im.', 'This is my hat.'], ['Это моё платье.', 'Bu mening ko‘ylagim.', 'This is my dress.'], ['Это мои ботинки.', 'Bu mening poyabzalim.', 'These are my shoes.'], ['Надень куртку.', 'Kurtkangni kiy.', 'Put on your jacket.'], ['Сними шапку.', 'Qalpog‘ingni yech.', 'Take off your hat.']],
            rule: l('**Мой** шарф, **моя** шапка, **моё** пальто. Juft va ko‘p narsalar haqida — **мои**: **мои ботинки, мои носки**.', '**Мой** шарф, **моя** шапка, **моё** пальто. О парных вещах и о многих — **мои**: **мои ботинки, мои носки**.', '**Мой** шарф, **моя** шапка, **моё** пальто. For pairs and for many things we say **мои**: **мои ботинки, мои носки**.'),
            qa: [['Это твоя шапка?', 'Да, моя.'], ['Это твои ботинки?', 'Да, мои.'], ['Это твоё платье?', 'Да, моё.'], ['Какого цвета шарф?', 'Оранжевый.']],
            gaps: [['Это ____ ботинки.', 'мои', ['моя', 'моё'], 'Bu mening poyabzalim.', 'These are my shoes.'], ['Это ____ пальто.', 'моё', ['моя', 'мой'], 'Bu mening paltom.', 'This is my coat.'], ['____ шапку.', 'Надень', ['Это', 'Мои'], 'Qalpog‘ingni kiy.', 'Put on your hat.']],
            order: [['Это мои новые ботинки.', 'Bu mening yangi poyabzalim.', 'These are my new shoes.'], ['Это моё пальто.', 'Bu mening paltom.', 'This is my coat.'], ['Надень тёплую шапку.', 'Issiq qalpog‘ingni kiy.', 'Put on a warm hat.']],
            groups: [{ name: same('моя'), items: ['шапка', 'куртка', 'юбка'] }, { name: same('моё'), items: ['платье', 'пальто'] }, { name: same('мои'), items: ['ботинки', 'носки', 'перчатки'] }]
          }
        },
        {
          title: l('Uyim', 'Мой дом', 'My home'), emoji: '🏠', letters: ['Ф', 'Ц', 'Щ'],
          words: [w('Mening uyim', 'Мой дом', 'My house', 'house door window room bed lamp'), w('Uy ichida', 'В доме', 'Around the house', 'kitchen bathroom garden sofa cup key')],
          talk: {
            title: 'Где кошка?',
            phrases: [['Где кошка?', 'Mushuk qayerda?', 'Where is the cat?'], ['Кошка на диване.', 'Mushuk divan ustida.', 'The cat is on the sofa.'], ['Кошка в коробке.', 'Mushuk quti ichida.', 'The cat is in the box.'], ['Кошка под столом.', 'Mushuk stol tagida.', 'The cat is under the table.'], ['Мама на кухне.', 'Onam oshxonada.', 'Mum is in the kitchen.']],
            rule: l('**В** — ichida, **на** — ustida, **под** — tagida. Esda tuting: **на кухне** — oshxonada.', '**В** — внутри, **на** — сверху, **под** — снизу. Запомните: **на кухне**.', '**В** is in, **на** is on, **под** is under. Remember: **на кухне** is “in the kitchen”.'),
            qa: [['Где кошка?', 'На диване.'], ['Это твой дом?', 'Да, это мой дом.'], ['Что это?', 'Это ключ.'], ['Кто на кухне?', 'Мама и бабушка.']],
            gaps: [['Лампа ____ столе.', 'на', ['под', 'и'], 'Lampa stol ustida.', 'The lamp is on the table.'], ['Сок ____ чашке.', 'в', ['под', 'и'], 'Sharbat finjon ichida.', 'The juice is in the cup.'], ['____ мой ключ?', 'Где', ['Кто', 'На'], 'Kalitim qayerda?', 'Where is my key?']],
            order: [['Кошка сидит под столом.', 'Mushuk stol tagida o‘tiribdi.', 'The cat is sitting under the table.'], ['Где мой ключ?', 'Kalitim qayerda?', 'Where is my key?'], ['Мама на кухне.', 'Onam oshxonada.', 'Mum is in the kitchen.']],
            places: ['Мяч в коробке.', 'Мяч на коробке.', 'Мяч под коробкой.']
          }
        },
        {
          title: l('O‘yinchoqlar', 'Игрушки', 'Toys'), emoji: '🧸', letters: ['Й', 'Ь', 'Ъ'],
          words: [w('Sevimli o‘yinchoqlarim', 'Мои любимые игрушки', 'My favourite toys', 'toy ball doll car robot teddy'), w('Yana o‘yinchoqlar', 'Ещё игрушки', 'More toys', 'balloon bicycle kite drum train blocks')],
          talk: {
            title: 'У тебя есть мяч?',
            phrases: [['У тебя есть кукла?', 'Senda qo‘g‘irchoq bormi?', 'Do you have a doll?'], ['Да, есть.', 'Ha, bor.', 'Yes, I do.'], ['Нет, у меня есть робот.', 'Yo‘q, menda robot bor.', 'No, I have a robot.'], ['Это мяч, а это мячи.', 'Bu to‘p, bu esa to‘plar.', 'This is a ball, and these are balls.'], ['Давай играть!', 'Kel, o‘ynaymiz!', 'Let’s play!']],
            rule: l('Ko‘p narsa haqida gapirsak, so‘z oxirida **-ы** yoki **-и** keladi: **кукла — куклы, робот — роботы, мяч — мячи**.', 'Когда предметов много, в конце слова пишем **-ы** или **-и**: **кукла — куклы, робот — роботы, мяч — мячи**.', 'For many things the word ends in **-ы** or **-и**: **кукла — куклы, робот — роботы, мяч — мячи**.'),
            qa: [['У тебя есть кукла?', 'Да, есть.'], ['Какого цвета шарик?', 'Красный.'], ['Что это?', 'Это мои игрушки.'], ['Где машина?', 'Под столом.']],
            gaps: [['Это кукла, а это ____.', 'куклы', ['мяч', 'робот'], 'Bu qo‘g‘irchoq, bu esa qo‘g‘irchoqlar.', 'This is a doll, and these are dolls.'], ['У ____ есть робот.', 'меня', ['я', 'мой'], 'Menda robot bor.', 'I have a robot.'], ['____ играть!', 'Давай', ['Есть', 'Где'], 'Kel, o‘ynaymiz!', 'Let’s play!']],
            order: [['У меня есть велосипед.', 'Menda velosiped bor.', 'I have a bicycle.'], ['Это мои игрушки.', 'Bu mening o‘yinchoqlarim.', 'These are my toys.'], ['У тебя есть мяч?', 'Senda to‘p bormi?', 'Do you have a ball?']],
            groups: [{ name: l('bitta', 'один предмет', 'one'), items: ['мяч', 'кукла', 'робот', 'машина'] }, { name: l('ko‘p', 'много предметов', 'many'), items: ['мячи', 'куклы', 'роботы', 'машины'] }]
          }
        },
        {
          title: l('Men qila olaman', 'Что я умею', 'I can'), emoji: '🏃', letters: [],
          words: [w('Harakatlar', 'Движения', 'Moving', 'run jump swim sing dance read'), w('Har kuni', 'Каждый день', 'Every day', 'write draw play eat drink sleep')],
          talk: {
            title: 'Ты умеешь плавать?',
            phrases: [['Я умею плавать.', 'Men suza olaman.', 'I can swim.'], ['Я не умею петь.', 'Men kuylay olmayman.', 'I can’t sing.'], ['Ты умеешь рисовать?', 'Rasm chiza olasanmi?', 'Can you draw?'], ['Да, умею.', 'Ha, chiza olaman.', 'Yes, I can.'], ['Я хочу играть.', 'Men o‘ynamoqchiman.', 'I want to play.']],
            rule: l('**Умею** va **хочу** so‘zlaridan keyin fe’l **-ть** bilan tugaydi: **умею читать, хочу играть**.', 'После слов **умею** и **хочу** глагол оканчивается на **-ть**: **умею читать, хочу играть**.', 'After **умею** and **хочу** the verb ends in **-ть**: **умею читать, хочу играть**.'),
            qa: [['Ты умеешь плавать?', 'Да, умею.'], ['Что ты хочешь?', 'Я хочу пить.'], ['Рыба умеет читать?', 'Нет, не умеет.'], ['У тебя есть книга?', 'Да, есть.']],
            gaps: [['Я умею ____.', 'плавать', ['плаваю', 'плавает'], 'Men suza olaman.', 'I can swim.'], ['Я ____ играть.', 'хочу', ['хочешь', 'хочет'], 'Men o‘ynamoqchiman.', 'I want to play.'], ['Ты ____ рисовать?', 'умеешь', ['умею', 'умеет'], 'Rasm chiza olasanmi?', 'Can you draw?']],
            order: [['Я умею читать.', 'Men o‘qiy olaman.', 'I can read.'], ['Я не умею петь.', 'Men kuylay olmayman.', 'I can’t sing.'], ['Ты хочешь играть?', 'O‘ynashni xohlaysanmi?', 'Do you want to play?']]
          }
        }
      ]
    }
  ]
}
