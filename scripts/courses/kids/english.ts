/** English for kids 1 (Pre-Starter): 13 themes, 26 letters, first questions and answers. */
import { l, same } from '../kit'
import { letters, type KidsCourse } from './plan'

const w = (uz: string, ru: string, en: string, keys: string) => ({ title: l(uz, ru, en), keys: keys.split(' ') })

export const ENGLISH: KidsCourse = {
  file: 'english-kids-1',
  seed: 4101,
  lang: 'en',
  emoji: 'en',
  title: l('Ingliz tili 1: bolalar uchun (Pre-Starter)', 'Английский для детей 1 (Pre-Starter)', 'English for kids 1 (Pre-Starter)'),
  description: l(
    'Ingliz tilini noldan boshlaymiz: rasmli so‘zlar, 26 ta harf, birinchi savol va javoblar. Har bir bo‘limda ikkita so‘z darsi, suhbat, harflar, takrorlash va kichik test bor.',
    'Английский с нуля: слова с картинками, 26 букв, первые вопросы и ответы. В каждом разделе два урока слов, разговор, буквы, повторение и маленький тест.',
    'English from zero: picture words, 26 letters, first questions and answers. Every unit has two word lessons, a talk, letters, a review and a short test.'
  ),
  alphabet: letters(`
    A apple
    B ball bag
    C cat cup
    D dog door
    E egg elephant
    F fish frog
    G girl garden
    H hat hand
    I ice-cream
    J juice jacket
    K key kite
    L lion lamp
    M milk moon
    N nose notebook
    O orange
    P pencil pear
    Q queen
    R rabbit robot
    S sun socks
    T teddy table
    U umbrella
    V vase
    W water window
    X + box
    Y yogurt
    Z zebra
  `),
  levels: [
    {
      title: l('Salom, ingliz tili!', 'Привет, английский!', 'Hello, English!'),
      grade: 1,
      units: [
        {
          title: l('Salom!', 'Привет!', 'Hello!'), emoji: '👋', letters: ['A', 'B'],
          words: [w('Salom va rahmat', 'Привет и спасибо', 'Hello and thank you', 'hello bye please thank-you yes no'), w('Men va do‘stim', 'Я и мой друг', 'Me and my friend', 'friend name boy girl')],
          talk: {
            title: 'What’s your name?',
            phrases: [['Hello!', 'Salom!', 'Привет!'], ['What’s your name?', 'Isming nima?', 'Как тебя зовут?'], ['My name is Ali.', 'Mening ismim Ali.', 'Меня зовут Али.'], ['How are you?', 'Ishlaring qalay?', 'Как дела?'], ['I’m fine, thank you.', 'Yaxshi, rahmat.', 'Хорошо, спасибо.'], ['Goodbye!', 'Xayr!', 'До свидания!']],
            rule: l('**My name is** so‘zlaridan keyin ismingizni ayting: **My name is Lola.**', 'После слов **My name is** назовите своё имя: **My name is Lola.**', 'Say your name after **My name is**: **My name is Lola.**'),
            qa: [['What’s your name?', 'My name is Lola.'], ['How are you?', 'I’m fine, thank you.'], ['Hello, Ali!', 'Hello, Lola!'], ['Goodbye!', 'Bye! See you!']],
            gaps: [['My ____ is Ali.', 'name', ['please', 'bye'], 'Mening ismim Ali.', 'Меня зовут Али.'], ['How ____ you?', 'are', ['is', 'am'], 'Ishlaring qalay?', 'Как дела?'], ['I’m fine, ____ you.', 'thank', ['please', 'bye'], 'Yaxshi, rahmat.', 'Хорошо, спасибо.']],
            order: [['My name is Ali.', 'Mening ismim Ali.', 'Меня зовут Али.'], ['What is your name?', 'Isming nima?', 'Как тебя зовут?'], ['This is my friend.', 'Bu mening do‘stim.', 'Это мой друг.']]
          }
        },
        {
          title: l('Ranglar', 'Цвета', 'Colours'), emoji: '🎨', letters: ['C', 'D'],
          words: [w('Birinchi ranglar', 'Первые цвета', 'First colours', 'red blue green yellow black white'), w('Yana ranglar', 'Ещё цвета', 'More colours', 'colour-orange purple brown pink')],
          talk: {
            title: 'What colour is it?',
            phrases: [['What colour is it?', 'Bu qanday rangda?', 'Какого это цвета?'], ['It’s red.', 'U qizil.', 'Он красный.'], ['The ball is red.', 'To‘p qizil.', 'Мяч красный.'], ['Is it blue?', 'U ko‘kmi?', 'Он синий?'], ['Yes, it is.', 'Ha.', 'Да.'], ['No, it isn’t.', 'Yo‘q.', 'Нет.']],
            rule: l('**It’s** — bu **It is** so‘zlarining qisqa shakli: **It is red = It’s red.**', '**It’s** — это короткая форма слов **It is**: **It is red = It’s red.**', '**It’s** is the short form of **It is**: **It is red = It’s red.**'),
            qa: [['What colour is the banana?', 'It’s yellow.'], ['What colour is the frog?', 'It’s green.'], ['What colour is milk?', 'It’s white.'], ['Is the apple blue?', 'No, it isn’t.']],
            gaps: [['The ball ____ red.', 'is', ['are', 'am'], 'To‘p qizil.', 'Мяч красный.'], ['What ____ is it?', 'colour', ['hello', 'please'], 'Bu qanday rangda?', 'Какого это цвета?'], ['The banana is ____.', 'yellow', ['blue', 'black'], 'Banan sariq.', 'Банан жёлтый.']],
            order: [['The ball is red.', 'To‘p qizil.', 'Мяч красный.'], ['What colour is it?', 'Bu qanday rangda?', 'Какого это цвета?'], ['My bag is green.', 'Mening sumkam yashil.', 'Мой рюкзак зелёный.']]
          }
        },
        {
          title: l('Sonlar', 'Числа', 'Numbers'), emoji: '🔢', letters: ['E', 'F'],
          words: [w('Birdan beshgacha', 'От одного до пяти', 'One to five', 'one two three four five'), w('Oltidan o‘ngacha', 'От шести до десяти', 'Six to ten', 'six seven eight nine ten')],
          talk: {
            title: 'How old are you?',
            phrases: [['How old are you?', 'Yoshing nechada?', 'Сколько тебе лет?'], ['I’m six.', 'Men olti yoshdaman.', 'Мне шесть лет.'], ['How many books?', 'Nechta kitob?', 'Сколько книг?'], ['Five books.', 'Beshta kitob.', 'Пять книг.'], ['One cat, two cats.', 'Bitta mushuk, ikkita mushuk.', 'Одна кошка, две кошки.']],
            rule: l('Narsa bittadan ko‘p bo‘lsa, so‘z oxiriga **-s** qo‘shamiz: **one book — two books**.', 'Если предметов больше одного, в конце слова добавляем **-s**: **one book — two books**.', 'When there is more than one, add **-s**: **one book — two books**.'),
            qa: [['How old are you?', 'I’m seven.'], ['How many fingers?', 'Ten fingers.'], ['How many noses?', 'One nose.'], ['What colour is the ball?', 'It’s red.']],
            gaps: [['One cat, two ____.', 'cats', ['cat', 'a cat'], 'Bitta mushuk, ikkita mushuk.', 'Одна кошка, две кошки.'], ['How ____ are you?', 'old', ['name', 'colour'], 'Yoshing nechada?', 'Сколько тебе лет?'], ['I ____ six.', 'am', ['is', 'are'], 'Men olti yoshdaman.', 'Мне шесть лет.'], ['How ____ books?', 'many', ['old', 'name'], 'Nechta kitob?', 'Сколько книг?']],
            order: [['How old are you?', 'Yoshing nechada?', 'Сколько тебе лет?'], ['I have two cats.', 'Menda ikkita mushuk bor.', 'У меня две кошки.'], ['I am six years old.', 'Men olti yoshdaman.', 'Мне шесть лет.']]
          }
        },
        {
          title: l('Maktabim', 'Моя школа', 'My school'), emoji: '🎒', letters: ['G', 'H'],
          words: [w('Sumkamda', 'В моём рюкзаке', 'In my bag', 'book pen pencil bag ruler eraser'), w('Sinfda', 'В классе', 'In the classroom', 'chair table notebook schoolhouse teacher scissors')],
          talk: {
            title: 'What’s this?',
            phrases: [['What’s this?', 'Bu nima?', 'Что это?'], ['It’s a book.', 'Bu kitob.', 'Это книга.'], ['It’s an eraser.', 'Bu o‘chirg‘ich.', 'Это ластик.'], ['Is it a pen?', 'Bu ruchkami?', 'Это ручка?'], ['No, it’s a pencil.', 'Yo‘q, bu qalam.', 'Нет, это карандаш.']],
            rule: l('Bitta narsa haqida gapirsak, oldidan **a** qo‘yamiz: **a pen**. So‘z unli tovush bilan boshlansa — **an**: **an eraser, an apple**.', 'Когда говорим об одном предмете, ставим перед словом **a**: **a pen**. Если слово начинается с гласного звука — **an**: **an eraser, an apple**.', 'For one thing we say **a**: **a pen**. Before a vowel sound we say **an**: **an eraser, an apple**.'),
            qa: [['What’s this?', 'It’s a book.'], ['Is it a pen?', 'No, it’s a pencil.'], ['What colour is your bag?', 'It’s green.'], ['How many pens?', 'Three pens.']],
            gaps: [['It’s ____ eraser.', 'an', ['a', 'two'], 'Bu o‘chirg‘ich.', 'Это ластик.'], ['It’s ____ pen.', 'a', ['an', 'two'], 'Bu ruchka.', 'Это ручка.'], ['What’s ____?', 'this', ['a', 'my'], 'Bu nima?', 'Что это?']],
            order: [['This is my bag.', 'Bu mening sumkam.', 'Это мой рюкзак.'], ['It is a red pen.', 'Bu qizil ruchka.', 'Это красная ручка.'], ['This is an eraser.', 'Bu o‘chirg‘ich.', 'Это ластик.']],
            groups: [{ name: same('a'), items: ['book', 'pen', 'bag', 'chair'] }, { name: same('an'), items: ['eraser', 'apple', 'egg', 'orange'] }]
          }
        },
        {
          title: l('Oilam', 'Моя семья', 'My family'), emoji: '👨‍👩‍👧', letters: ['I', 'J'],
          words: [w('Ota-onam, opam va ukam', 'Мама, папа, сестра и брат', 'Parents, sister and brother', 'mother father sister brother'), w('Katta oilam', 'Моя большая семья', 'My big family', 'grandmother grandfather baby family')],
          talk: {
            title: 'Who is this?',
            phrases: [['Who is this?', 'Bu kim?', 'Кто это?'], ['This is my mother.', 'Bu mening onam.', 'Это моя мама.'], ['He is my brother.', 'U mening ukam.', 'Он мой брат.'], ['She is my sister.', 'U mening opam.', 'Она моя сестра.'], ['I love my family.', 'Men oilamni yaxshi ko‘raman.', 'Я люблю свою семью.']],
            rule: l('O‘g‘il bola va erkak haqida — **he**, qiz bola va ayol haqida — **she** deymiz.', 'О мальчике и мужчине говорим **he**, о девочке и женщине — **she**.', 'We say **he** for a boy or a man and **she** for a girl or a woman.'),
            qa: [['Who is this?', 'This is my mother.'], ['How old is your brother?', 'He is ten.'], ['What’s your sister’s name?', 'Her name is Lola.'], ['Is she your grandmother?', 'Yes, she is.']],
            gaps: [['This is my brother. ____ is six.', 'He', ['She', 'It'], 'Bu mening ukam. U olti yoshda.', 'Это мой брат. Ему шесть лет.'], ['This is my sister. ____ is ten.', 'She', ['He', 'It'], 'Bu mening opam. U o‘n yoshda.', 'Это моя сестра. Ей десять лет.'], ['This is ____ mother.', 'my', ['I', 'me'], 'Bu mening onam.', 'Это моя мама.']],
            order: [['This is my family.', 'Bu mening oilam.', 'Это моя семья.'], ['He is my father.', 'U mening otam.', 'Он мой папа.'], ['I love my grandmother.', 'Men buvimni yaxshi ko‘raman.', 'Я люблю свою бабушку.']],
            groups: [{ name: same('he'), items: ['father', 'brother', 'grandfather', 'boy'] }, { name: same('she'), items: ['mother', 'sister', 'grandmother', 'girl'] }]
          }
        }
      ]
    },
    {
      title: l('Mening dunyom', 'Мой мир', 'My world'),
      grade: 1,
      units: [
        {
          title: l('Tanam', 'Моё тело', 'My body'), emoji: '🖐️', letters: ['K', 'L'],
          words: [w('Yuzim', 'Моё лицо', 'My face', 'head eye ear nose mouth'), w('Qo‘l va oyoqlarim', 'Руки и ноги', 'Hands and legs', 'hair hand leg tooth finger')],
          talk: {
            title: 'I have two eyes',
            phrases: [['This is my nose.', 'Bu mening burnim.', 'Это мой нос.'], ['I have two eyes.', 'Mening ikkita ko‘zim bor.', 'У меня два глаза.'], ['Touch your head.', 'Boshingni ushla.', 'Дотронься до головы.'], ['Open your mouth.', 'Og‘zingni och.', 'Открой рот.'], ['Close your eyes.', 'Ko‘zingni yum.', 'Закрой глаза.']],
            rule: l('**One eye — two eyes**, **one hand — two hands**. Esda tuting: **one tooth — many teeth**.', '**One eye — two eyes**, **one hand — two hands**. Запомните: **one tooth — many teeth**.', '**One eye — two eyes**, **one hand — two hands**. Remember: **one tooth — many teeth**.'),
            qa: [['How many eyes do you have?', 'I have two eyes.'], ['How many fingers do you have?', 'I have ten fingers.'], ['What colour is your hair?', 'It’s black.'], ['Is this your nose?', 'Yes, it is.']],
            gaps: [['I have two ____.', 'hands', ['hand', 'a hand'], 'Mening ikkita qo‘lim bor.', 'У меня две руки.'], ['I ____ one nose.', 'have', ['am', 'is'], 'Mening bitta burnim bor.', 'У меня один нос.'], ['____ your mouth.', 'Open', ['Is', 'Two'], 'Og‘zingni och.', 'Открой рот.']],
            order: [['I have two ears.', 'Mening ikkita qulog‘im bor.', 'У меня два уха.'], ['This is my hand.', 'Bu mening qo‘lim.', 'Это моя рука.'], ['My hair is black.', 'Mening sochim qora.', 'У меня чёрные волосы.']],
            groups: [{ name: l('bitta (one)', 'один (one)', 'one'), items: ['eye', 'hand', 'leg', 'tooth'] }, { name: l('ko‘p (many)', 'много (many)', 'many'), items: ['eyes', 'hands', 'legs', 'teeth'] }]
          }
        },
        {
          title: l('O‘yinchoqlar', 'Игрушки', 'Toys'), emoji: '🧸', letters: ['M', 'N'],
          words: [w('Sevimli o‘yinchoqlarim', 'Мои любимые игрушки', 'My favourite toys', 'toy ball doll car robot teddy'), w('Yana o‘yinchoqlar', 'Ещё игрушки', 'More toys', 'balloon bicycle kite drum train blocks')],
          talk: {
            title: 'Do you have a robot?',
            phrases: [['I have a doll.', 'Menda qo‘g‘irchoq bor.', 'У меня есть кукла.'], ['Do you have a ball?', 'Senda to‘p bormi?', 'У тебя есть мяч?'], ['Yes, I do.', 'Ha, bor.', 'Да, есть.'], ['No, I don’t.', 'Yo‘q.', 'Нет.'], ['It’s my teddy.', 'Bu mening ayiqcham.', 'Это мой мишка.']],
            rule: l('Savol **Do you have…?** bilan boshlanadi. Qisqa javob: **Yes, I do** yoki **No, I don’t**.', 'Вопрос начинается с **Do you have…?** Короткий ответ: **Yes, I do** или **No, I don’t**.', 'The question starts with **Do you have…?** The short answer is **Yes, I do** or **No, I don’t**.'),
            qa: [['Do you have a car?', 'Yes, I do.'], ['What’s this?', 'It’s a kite.'], ['What colour is the balloon?', 'It’s red.'], ['How many toys?', 'Six toys.']],
            gaps: [['Do you ____ a ball?', 'have', ['is', 'are'], 'Senda to‘p bormi?', 'У тебя есть мяч?'], ['I have ____ doll.', 'a', ['an', 'two'], 'Menda qo‘g‘irchoq bor.', 'У меня есть кукла.'], ['Do you have a car? Yes, I ____.', 'do', ['is', 'are'], 'Senda mashina bormi? Ha, bor.', 'У тебя есть машина? Да, есть.']],
            order: [['I have a robot.', 'Menda robot bor.', 'У меня есть робот.'], ['Do you have a ball?', 'Senda to‘p bormi?', 'У тебя есть мяч?'], ['My teddy is brown.', 'Mening ayiqcham jigarrang.', 'Мой мишка коричневый.']]
          }
        },
        {
          title: l('Hayvonlar', 'Животные', 'Animals'), emoji: '🦁', letters: ['O', 'P'],
          words: [w('Uy atrofidagi hayvonlar', 'Животные рядом с нами', 'Animals near us', 'cat dog bird fish cow horse'), w('Hayvonot bog‘ida', 'В зоопарке', 'At the zoo', 'lion elephant monkey bear rabbit frog')],
          talk: {
            title: 'Big and small',
            phrases: [['The elephant is big.', 'Fil katta.', 'Слон большой.'], ['The bird is small.', 'Qush kichkina.', 'Птица маленькая.'], ['Is it a cat?', 'Bu mushukmi?', 'Это кошка?'], ['Yes, it is.', 'Ha.', 'Да.'], ['No, it isn’t. It’s a dog.', 'Yo‘q. Bu it.', 'Нет. Это собака.']],
            rule: l('**Big** — katta, **small** — kichkina. Bitta hayvon haqida **is**, bir nechtasi haqida **are** deymiz: **The cat is black. The cats are black.**', '**Big** — большой, **small** — маленький. Об одном животном говорим **is**, о нескольких — **are**: **The cat is black. The cats are black.**', 'We say **is** for one animal and **are** for more: **The cat is black. The cats are black.**'),
            qa: [['Is the elephant small?', 'No, it isn’t. It’s big.'], ['Is it a cat?', 'Yes, it’s a cat.'], ['What colour is the frog?', 'It’s green.'], ['How many dogs?', 'Two dogs.']],
            gaps: [['The elephant is ____.', 'big', ['small', 'two'], 'Fil katta.', 'Слон большой.'], ['Is ____ a lion?', 'it', ['a', 'am'], 'Bu shermi?', 'Это лев?'], ['The cats ____ black.', 'are', ['is', 'am'], 'Mushuklar qora.', 'Кошки чёрные.']],
            order: [['The elephant is big.', 'Fil katta.', 'Слон большой.'], ['Is it a cat?', 'Bu mushukmi?', 'Это кошка?'], ['I have a small dog.', 'Menda kichkina it bor.', 'У меня есть маленькая собака.']],
            groups: [{ name: l('katta (big)', 'большие (big)', 'big'), items: ['elephant', 'horse', 'lion', 'bear'] }, { name: l('kichkina (small)', 'маленькие (small)', 'small'), items: ['bird', 'frog', 'rabbit', 'cat'] }]
          }
        },
        {
          title: l('Ovqatlar', 'Еда', 'Food'), emoji: '🍎', letters: ['Q', 'R'],
          words: [w('Nonushta', 'Завтрак', 'Breakfast', 'apple banana bread milk water egg'), w('Tushlik va shirinliklar', 'Обед и сладости', 'Lunch and sweets', 'rice soup tea juice cake ice-cream')],
          talk: {
            title: 'I like apples',
            phrases: [['I like apples.', 'Men olmani yaxshi ko‘raman.', 'Я люблю яблоки.'], ['I don’t like soup.', 'Men sho‘rvani yoqtirmayman.', 'Я не люблю суп.'], ['Do you like milk?', 'Sutni yaxshi ko‘rasanmi?', 'Ты любишь молоко?'], ['Yes, I do.', 'Ha.', 'Да.'], ['Water, please.', 'Iltimos, suv bering.', 'Воды, пожалуйста.']],
            rule: l('Yoqsa — **I like**, yoqmasa — **I don’t like**: **I like milk. I don’t like soup.**', 'Нравится — **I like**, не нравится — **I don’t like**: **I like milk. I don’t like soup.**', 'We say **I like** or **I don’t like**: **I like milk. I don’t like soup.**'),
            qa: [['Do you like cake?', 'Yes, I do.'], ['What colour is the banana?', 'It’s yellow.'], ['What’s this?', 'It’s an egg.'], ['How many apples?', 'Four apples.']],
            gaps: [['I ____ bananas.', 'like', ['am', 'is'], 'Men bananni yaxshi ko‘raman.', 'Я люблю бананы.'], ['I ____ like soup.', 'don’t', ['am', 'isn’t'], 'Men sho‘rvani yoqtirmayman.', 'Я не люблю суп.'], ['____ you like milk?', 'Do', ['Is', 'Are'], 'Sutni yaxshi ko‘rasanmi?', 'Ты любишь молоко?']],
            order: [['I like this cake.', 'Menga bu tort yoqadi.', 'Мне нравится этот торт.'], ['Do you like milk?', 'Sutni yaxshi ko‘rasanmi?', 'Ты любишь молоко?'], ['I drink cold water.', 'Men sovuq suv ichaman.', 'Я пью холодную воду.']],
            groups: [{ name: l('yeymiz (eat)', 'едим (eat)', 'we eat it'), items: ['bread', 'egg', 'rice', 'cake'] }, { name: l('ichamiz (drink)', 'пьём (drink)', 'we drink it'), items: ['milk', 'water', 'juice', 'tea'] }]
          }
        }
      ]
    },
    {
      title: l('Qo‘limdan keladi!', 'Я умею!', 'I can do it!'),
      grade: 2,
      units: [
        {
          title: l('Kiyimlar', 'Одежда', 'Clothes'), emoji: '👕', letters: ['S', 'T'],
          words: [w('Har kungi kiyimlar', 'Одежда на каждый день', 'Everyday clothes', 't-shirt trousers dress shoes hat socks'), w('Qish uchun kiyimlar', 'Одежда на зиму', 'Winter clothes', 'coat jacket scarf gloves boots skirt')],
          talk: {
            title: 'My hat is blue',
            phrases: [['My hat is blue.', 'Qalpog‘im ko‘k.', 'Моя шапка синяя.'], ['My shoes are brown.', 'Poyabzalim jigarrang.', 'Мои ботинки коричневые.'], ['Put on your coat.', 'Paltongni kiy.', 'Надень пальто.'], ['Take off your hat.', 'Qalpog‘ingni yech.', 'Сними шапку.']],
            rule: l('Juft kiyimlar bilan **are** ishlatamiz: **My shoes are brown.** Bittasi bilan — **is**: **My hat is blue.**', 'С парными вещами говорим **are**: **My shoes are brown.** С одной вещью — **is**: **My hat is blue.**', 'We say **are** with pairs: **My shoes are brown.** We say **is** with one thing: **My hat is blue.**'),
            qa: [['What colour is your hat?', 'It’s blue.'], ['What colour are your socks?', 'They’re white.'], ['Is this your coat?', 'Yes, it is.'], ['Are these your boots?', 'Yes, they are.']],
            gaps: [['My shoes ____ brown.', 'are', ['is', 'am'], 'Poyabzalim jigarrang.', 'Мои ботинки коричневые.'], ['My hat ____ blue.', 'is', ['are', 'am'], 'Qalpog‘im ko‘k.', 'Моя шапка синяя.'], ['____ on your coat.', 'Put', ['Is', 'My'], 'Paltongni kiy.', 'Надень пальто.']],
            order: [['My hat is blue.', 'Qalpog‘im ko‘k.', 'Моя шапка синяя.'], ['My shoes are brown.', 'Poyabzalim jigarrang.', 'Мои ботинки коричневые.'], ['Put on your coat.', 'Paltongni kiy.', 'Надень пальто.']],
            groups: [{ name: same('My … is blue.'), items: ['hat', 'coat', 'dress', 'scarf'] }, { name: same('My … are blue.'), items: ['shoes', 'socks', 'gloves', 'trousers'] }]
          }
        },
        {
          title: l('Uyim', 'Мой дом', 'My home'), emoji: '🏠', letters: ['U', 'V'],
          words: [w('Mening uyim', 'Мой дом', 'My house', 'house door window room bed lamp'), w('Uy ichida', 'В доме', 'Around the house', 'kitchen bathroom garden sofa cup key')],
          talk: {
            title: 'Where is the cat?',
            phrases: [['Where is the cat?', 'Mushuk qayerda?', 'Где кошка?'], ['It’s on the bed.', 'U karavot ustida.', 'Она на кровати.'], ['It’s in the box.', 'U quti ichida.', 'Она в коробке.'], ['It’s under the table.', 'U stol tagida.', 'Она под столом.'], ['Mum is in the kitchen.', 'Onam oshxonada.', 'Мама на кухне.']],
            rule: l('**In** — ichida, **on** — ustida, **under** — tagida.', '**In** — внутри, **on** — сверху, **under** — снизу, под чем-то.', '**In** the box, **on** the box, **under** the box: these words tell us where things are.'),
            qa: [['Where is the cat?', 'It’s on the bed.'], ['Where is Mum?', 'She’s in the kitchen.'], ['Is this your room?', 'Yes, it is.'], ['How many windows?', 'Three windows.']],
            gaps: [['The juice is ____ the cup.', 'in', ['two', 'are'], 'Sharbat finjon ichida.', 'Сок в чашке.'], ['____ is my key?', 'Where', ['On', 'Under'], 'Kalitim qayerda?', 'Где мой ключ?'], ['Mum is ____ the kitchen.', 'in', ['on', 'under'], 'Onam oshxonada.', 'Мама на кухне.']],
            order: [['The cat is under the table.', 'Mushuk stol tagida.', 'Кошка под столом.'], ['Where is my key?', 'Kalitim qayerda?', 'Где мой ключ?'], ['Mum is in the kitchen.', 'Onam oshxonada.', 'Мама на кухне.']],
            places: ['The ball is in the box.', 'The ball is on the box.', 'The ball is under the box.']
          }
        },
        {
          title: l('Men qila olaman', 'Я умею', 'I can'), emoji: '🏃', letters: ['W', 'X'],
          words: [w('Harakatlar', 'Движения', 'Moving', 'run jump swim sing dance read'), w('Har kuni', 'Каждый день', 'Every day', 'write draw play eat drink sleep')],
          talk: {
            title: 'Can you swim?',
            phrases: [['I can swim.', 'Men suza olaman.', 'Я умею плавать.'], ['I can’t sing.', 'Men kuylay olmayman.', 'Я не умею петь.'], ['Can you dance?', 'Raqsga tusha olasanmi?', 'Ты умеешь танцевать?'], ['Yes, I can.', 'Ha.', 'Да, умею.'], ['No, I can’t.', 'Yo‘q.', 'Нет, не умею.']],
            rule: l('**Can** so‘zidan keyin fe’l o‘zgarmaydi: **I can swim. She can swim.**', 'После **can** глагол не меняется: **I can swim. She can swim.**', 'The verb never changes after **can**: **I can swim. She can swim.**'),
            qa: [['Can you swim?', 'Yes, I can.'], ['Can a dog read?', 'No, it can’t.'], ['What can a bird do?', 'It can sing.'], ['Do you like milk?', 'Yes, I do.']],
            gaps: [['I can ____.', 'swim', ['swims', 'swimming'], 'Men suza olaman.', 'Я умею плавать.'], ['____ you jump?', 'Can', ['Is', 'Are'], 'Sakray olasanmi?', 'Ты умеешь прыгать?'], ['A dog ____ read.', 'can’t', ['isn’t', 'am'], 'It o‘qiy olmaydi.', 'Собака не умеет читать.']],
            order: [['I can draw a house.', 'Men uy rasmini chiza olaman.', 'Я умею рисовать дом.'], ['Can you swim?', 'Suza olasanmi?', 'Ты умеешь плавать?'], ['She can sing and dance.', 'U kuylay oladi va raqsga tusha oladi.', 'Она умеет петь и танцевать.']]
          }
        },
        {
          title: l('Ko‘chada', 'На улице', 'Outside'), emoji: '🌳', letters: ['Y', 'Z'],
          words: [w('Osmon va bog‘', 'Небо и сад', 'Sky and garden', 'sun moon star tree flower'), w('Yo‘lda', 'В пути', 'On the way', 'bus car train plane ship bicycle')],
          talk: {
            title: 'I can see a star',
            phrases: [['Look! A bus!', 'Qara! Avtobus!', 'Смотри! Автобус!'], ['I can see a star.', 'Men yulduzni ko‘ryapman.', 'Я вижу звезду.'], ['The sun is yellow.', 'Quyosh sariq.', 'Солнце жёлтое.'], ['I go to school by bus.', 'Maktabga avtobusda boraman.', 'Я езжу в школу на автобусе.'], ['Let’s play!', 'Kel, o‘ynaymiz!', 'Давай играть!']],
            rule: l('Nimada borishimizni **by** bilan aytamiz: **by bus, by car, by train**.', 'На чём мы едем, говорим со словом **by**: **by bus, by car, by train**.', 'We say how we travel with **by**: **by bus, by car, by train**.'),
            qa: [['How do you go to school?', 'By bus.'], ['What can you see?', 'I can see a tree.'], ['What colour is the sun?', 'It’s yellow.'], ['Can a fish swim?', 'Yes, it can.']],
            gaps: [['I go to school ____ bus.', 'by', ['is', 'can'], 'Maktabga avtobusda boraman.', 'Я езжу в школу на автобусе.'], ['I can ____ a star.', 'see', ['sees', 'seeing'], 'Men yulduzni ko‘ryapman.', 'Я вижу звезду.'], ['The star is ____ the sky.', 'in', ['by', 'can'], 'Yulduz osmonda.', 'Звезда в небе.']],
            order: [['I can see a star.', 'Men yulduzni ko‘ryapman.', 'Я вижу звезду.'], ['I go to school by bus.', 'Maktabga avtobusda boraman.', 'Я езжу в школу на автобусе.'], ['The flower is pink.', 'Gul pushti.', 'Цветок розовый.']],
            groups: [{ name: l('osmonda (in the sky)', 'в небе (in the sky)', 'in the sky'), items: ['sun', 'moon', 'star', 'plane'] }, { name: l('yo‘lda (on the road)', 'на дороге (on the road)', 'on the road'), items: ['bus', 'car', 'bicycle'] }]
          }
        }
      ]
    }
  ]
}
