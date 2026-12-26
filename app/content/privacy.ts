/**
 * The privacy policy, in the site's three languages. It must say what the code does: when what is
 * collected, shared, shown or deleted changes, change it here too, in all three, with the date.
 * Who runs the site and how to reach them come from NUXT_PUBLIC_OPERATOR_NAME and
 * NUXT_PUBLIC_CONTACT_EMAIL.
 */
export interface PolicySection { id: string, title: string, text?: string, items?: string[] }
export interface Policy { intro: string, sections: PolicySection[] }

export const PRIVACY_UPDATED = '2026-12-26'

export const PRIVACY: Record<'uz' | 'ru' | 'en', Policy> = {
  uz: {
    intro: 'Bu sahifa Bötaloğim sayti va ilovasi qanday ma’lumotlarni yig‘ishi, ular nimaga kerakligi, kim ko‘rishi va ularni qanday o‘chirishni tushuntiradi. Ma’lumotlaringizni sotmaymiz.',
    sections: [
      {
        id: 'collect',
        title: 'Qanday ma’lumotlarni yig‘amiz',
        items: [
          'Kirish uchun: telefon raqam, Telegram hisobi (Telegram ID, ism va foydalanuvchi nomi), Google hisobi (Google ID, ism va e-pochta) yoki iPhone’da Apple hisobi (faqat Apple ID raqami, ism va e-pochta so‘ralmaydi). Parol yo‘q.',
          'Profil: laqab, tanlangan hayvon, sinf, til va kurs.',
          'O‘quvchi haqida, ro‘yxatdan o‘tishda so‘raladi: jins, tug‘ilgan sana, viloyat, tuman va maktab.',
          'O‘qish: javoblar, natijalar, xatolar, takrorlanadigan so‘zlar, darslardagi natija, XP, tanga va ketma-ket kunlar.',
          'AI ustoz: unga yozilgan xabarlar va uning javoblari. Yuborilgan rasm javob uchun bir marta ishlatiladi va saqlanmaydi.',
          'Foydalanish: ochilgan sahifalar, ko‘rilgan e’lon va hikoyalar, qurilma turi (telefon, planshet, kompyuter) va til. Bular tasodifiy raqam bilan, kirgan bo‘lsangiz, hisobingiz bilan ham bog‘lanadi. IP manzilni bu statistikaga yozmaymiz.'
        ]
      },
      {
        id: 'use',
        title: 'Ular nimaga kerak',
        items: [
          'Hisobga kirish va kirish kodini yuborish.',
          'Mashqlar, testlar va natijalarni saqlash, vaqti kelgan mashqlarni takrorlash.',
          'Sinf: mos darslarni ochish. Jins, tug‘ilgan sana, hudud va maktab: qaysi yosh va hududdagi bolalar o‘qiyotganini bilish va darslarni shunga qarab rejalashtirish.',
          'Reyting, vazifalar va mukofotlar.',
          'Qaysi sahifalar foydali ekanini bilish va xatolarni tuzatish.'
        ]
      },
      {
        id: 'children',
        title: 'Bolalar',
        text: 'Bötaloğim maktab o‘quvchilari uchun. Kichik o‘quvchi ro‘yxatdan o‘tishdan oldin kattalardan ruxsat so‘rasin. Bolalarni himoya qilish uchun:',
        items: [
          'to‘liq ism so‘ralmaydi, laqab yetarli;',
          'jins, tug‘ilgan sana, hudud va maktabni boshqa o‘quvchilar ko‘rmaydi va ular reklama uchun ishlatilmaydi;',
          'boshqa foydalanuvchilar bilan yozishuv yo‘q;',
          'ilovada reklama yo‘q. Saytda Google reklamasi yoqilsa, u bolalar uchun mo‘ljallangan deb belgilab so‘raladi;',
          'AI ustoz yoqilgan bo‘lsa, u faqat dars va savollar bo‘yicha yordam beradi.'
        ]
      },
      {
        id: 'seen',
        title: 'Boshqalar nimani ko‘radi',
        text: 'Reytingda va arqon tortish o‘yinida boshqa foydalanuvchilar laqab, hayvon, sinf va ballarni ko‘radi. Telefon raqam, Telegram, e-pochta, jins, tug‘ilgan sana, hudud va maktabni ko‘rmaydi. Bötaloğim jamoasi xizmatni yuritish uchun hisoblar va natijalarni ko‘ra oladi.'
      },
      {
        id: 'share',
        title: 'Kimlarga uzatamiz',
        text: 'Ma’lumotni sotmaymiz. Xizmat ishlashi uchun quyidagilar zarur qismini oladi:',
        items: [
          'Telegram: kirish va botdan kod yuborish.',
          'Google: “Google orqali davom etish” bosilganda, faqat kirish uchun.',
          'Apple: iPhone’dagi ilovaga kirishda, faqat kirish uchun.',
          'OpenAI yoki Google Gemini: faqat AI ustozga yozganda yoki “AI bilan tushuntirish” bosilganda. Savol, javob, xabar va yuborilgan rasm uzatiladi; telefon raqam uzatilmaydi.',
          'Google AdSense: saytning natijalar sahifalarida reklama yoqilgan bo‘lsa. Ilovada reklama yo‘q.',
          'YouTube yoki Vimeo: darsda shu xizmatdagi video ochilsa.',
          'Hosting: sayt, ma’lumotlar bazasi va fayllar turadigan serverlar.'
        ]
      },
      {
        id: 'cookies',
        title: 'Cookie va qurilmadagi yozuvlar',
        items: [
          'Kirish holati va tanlangan til: saytning ishlashi uchun kerak.',
          'Tashriflarni sanash uchun tasodifiy raqam: 400 kungacha.',
          'Ovoz, yopilgan e’lon kabi tanlovlar brauzerning o‘zida turadi.',
          'Reklama yoqilgan sahifalarda Google o‘z cookie fayllarini ishlatishi mumkin.',
          'Ilova kirish kalitini telefonning himoyalangan xotirasida saqlaydi.'
        ]
      },
      {
        id: 'keep',
        title: 'Qancha saqlaymiz va qanday o‘chiriladi',
        text: 'Ma’lumotlar hisob bor ekan saqlanadi. Hisob o‘chirilganda profil, natijalar, AI ustoz bilan suhbatlar, telefon raqam, Telegram, Google va Apple bog‘lanishi darhol o‘chadi va tiklab bo‘lmaydi. Faqat ismsiz umumiy statistika qoladi: sahifa va AI’dan foydalanish soni. Tashrif yozuvlari 400 kundan keyin o‘chadi.'
      },
      {
        id: 'rights',
        title: 'Huquqlaringiz',
        text: 'Ma’lumotlaringizni ko‘rish va o‘zgartirish profil sahifasida mumkin. Hisobni o‘zingiz o‘chirasiz.'
      },
      {
        id: 'changes',
        title: 'O‘zgarishlar',
        text: 'Qoidalar o‘zgarsa, shu sahifani va yuqoridagi sanani yangilaymiz.'
      }
    ]
  },
  ru: {
    intro: 'Здесь написано, какие данные собирают сайт и приложение Bötaloğim, зачем они нужны, кто их видит и как их удалить. Мы не продаём ваши данные.',
    sections: [
      {
        id: 'collect',
        title: 'Какие данные мы собираем',
        items: [
          'Для входа: номер телефона, аккаунт Telegram (Telegram ID, имя и имя пользователя), аккаунт Google (Google ID, имя и e-mail) или, на iPhone, аккаунт Apple (только его идентификатор, без имени и e-mail). Паролей нет.',
          'Профиль: ник, выбранное животное, класс, язык и курс.',
          'Об ученике, спрашиваем при регистрации: пол, дата рождения, область, район и школа.',
          'Учёба: ответы, результаты, ошибки, слова для повторения, успехи в уроках, XP, монеты и серия дней.',
          'AI-наставник: сообщения ему и его ответы. Присланное фото используется один раз, для ответа, и не хранится.',
          'Использование: открытые страницы, показанные объявления и истории, тип устройства (телефон, планшет, компьютер) и язык. Они связаны со случайным номером, а после входа и с аккаунтом. IP-адрес в эту статистику не записывается.'
        ]
      },
      {
        id: 'use',
        title: 'Зачем они нужны',
        items: [
          'Вход в аккаунт и отправка кода.',
          'Сохранение упражнений, тестов и результатов, повторение в нужный день.',
          'Класс: чтобы открыть подходящие уроки. Пол, дата рождения, область, район и школа: чтобы знать, какого возраста и откуда наши ученики, и планировать уроки.',
          'Рейтинг, задания и награды.',
          'Понять, какие страницы полезны, и исправлять ошибки.'
        ]
      },
      {
        id: 'children',
        title: 'Дети',
        text: 'Bötaloğim сделан для школьников. Младшим ученикам перед регистрацией стоит спросить разрешения у взрослых. Чтобы защитить детей:',
        items: [
          'мы не спрашиваем полное имя, достаточно ника;',
          'пол, дату рождения, область, район и школу другие ученики не видят, для рекламы они не используются;',
          'переписки с другими пользователями нет;',
          'в приложении нет рекламы. Если на сайте включена реклама Google, она запрашивается с пометкой «для детей»;',
          'если включён ИИ-репетитор, он помогает только с уроками и вопросами.'
        ]
      },
      {
        id: 'seen',
        title: 'Что видят другие',
        text: 'В рейтинге и в игре «Перетягивание каната» другие пользователи видят ник, животное, класс и баллы. Номер телефона, Telegram, e-mail, пол, дату рождения, область, район и школу они не видят. Команда Bötaloğim видит аккаунты и результаты, чтобы сервис работал.'
      },
      {
        id: 'share',
        title: 'Кому мы передаём данные',
        text: 'Мы не продаём данные. Чтобы сервис работал, нужную часть получают:',
        items: [
          'Telegram: вход и отправка кода через бота.',
          'Google: когда вы нажимаете «Продолжить через Google», только для входа.',
          'Apple: при входе в приложение на iPhone, только для входа.',
          'OpenAI или Google Gemini: только когда вы пишете AI-наставнику или нажимаете «Объяснить с AI». Передаются вопрос, ответ, сообщение и присланное фото; номер телефона не передаётся.',
          'Google AdSense: если на страницах результатов на сайте включена реклама. В приложении рекламы нет.',
          'YouTube или Vimeo: если в уроке открыто видео с этого сервиса.',
          'Хостинг: серверы, где находятся сайт, база данных и файлы.'
        ]
      },
      {
        id: 'cookies',
        title: 'Cookie и записи на устройстве',
        items: [
          'Вход и выбранный язык: нужны для работы сайта.',
          'Случайный номер для подсчёта посещений: до 400 дней.',
          'Выбор звука, закрытое объявление и подобное хранится в самом браузере.',
          'На страницах с рекламой Google может использовать свои cookie.',
          'Приложение хранит ключ входа в защищённой памяти телефона.'
        ]
      },
      {
        id: 'keep',
        title: 'Сколько храним и как удалить',
        text: 'Данные хранятся, пока есть аккаунт. При удалении аккаунта сразу и навсегда удаляются профиль, результаты, переписка с AI-наставником, номер телефона и связь с Telegram, Google и Apple. Остаётся только общая статистика без имени: число просмотров страниц и обращений к AI. Записи о посещениях удаляются через 400 дней.'
      },
      {
        id: 'rights',
        title: 'Ваши права',
        text: 'Посмотреть и изменить данные можно в профиле. Аккаунт вы удаляете сами.'
      },
      {
        id: 'changes',
        title: 'Изменения',
        text: 'Если правила изменятся, мы обновим эту страницу и дату вверху.'
      }
    ]
  },
  en: {
    intro: 'This page says what the Bötaloğim website and app collect, why, who sees it and how to delete it. We do not sell your data.',
    sections: [
      {
        id: 'collect',
        title: 'What we collect',
        items: [
          'To sign in: a phone number, a Telegram account (Telegram ID, name and username), a Google account (Google ID, name and e-mail) or, on an iPhone, an Apple account (only its identifier, no name or e-mail). There are no passwords.',
          'Profile: nickname, chosen animal, grade, language and course.',
          'About the learner, asked when signing up: gender, date of birth, region, district and school.',
          'Learning: answers, results, mistakes, words to repeat, lesson progress, XP, coins and day streak.',
          'AI tutor: the messages you write and its replies. A photo you send is used once, for the reply, and is not kept.',
          'Usage: pages opened, ads and stories shown, the kind of device (phone, tablet, computer) and the language. These are tied to a random number and, once you sign in, to your account. We do not write IP addresses into these statistics.'
        ]
      },
      {
        id: 'use',
        title: 'What it is for',
        items: [
          'Signing in and sending the login code.',
          'Saving exercises, tests and results, and bringing back what is due for review.',
          'The grade: to open the lessons that fit. Gender, date of birth, region, district and school: to know the ages and places our learners come from, and to plan lessons for them.',
          'The leaderboard, missions and rewards.',
          'Seeing which pages are useful and fixing problems.'
        ]
      },
      {
        id: 'children',
        title: 'Children',
        text: 'Bötaloğim is made for school students. Younger students should ask a grown-up before signing up. To keep children safe:',
        items: [
          'we do not ask for a full name, a nickname is enough;',
          'other students do not see the gender, date of birth, region, district or school, and these are not used for ads;',
          'there is no messaging with other users;',
          'there are no ads in the app. If Google ads are switched on for the website, they are requested as ads for children;',
          'if the AI tutor is switched on, it helps only with lessons and questions.'
        ]
      },
      {
        id: 'seen',
        title: 'What others see',
        text: 'On the leaderboard and in the tug-of-war game, other users see the nickname, animal, grade and points. They do not see the phone number, Telegram, e-mail, gender, date of birth, region, district or school. The Bötaloğim team can see accounts and results in order to run the service.'
      },
      {
        id: 'share',
        title: 'Who we share it with',
        text: 'We do not sell data. To make the service work, these get the part they need:',
        items: [
          'Telegram: signing in and sending the code through the bot.',
          'Google: when you press “Continue with Google”, only for signing in.',
          'Apple: when you sign in to the app on an iPhone, only for signing in.',
          'OpenAI or Google Gemini: only when you write to the AI tutor or press “Explain with AI”. The question, your answer, your message and any photo you send are passed on; your phone number is not.',
          'Google AdSense: if ads are switched on for the website’s results pages. There are no ads in the app.',
          'YouTube or Vimeo: if a lesson opens a video from that service.',
          'Hosting: the servers that hold the website, the database and the files.'
        ]
      },
      {
        id: 'cookies',
        title: 'Cookies and what stays on your device',
        items: [
          'Your sign-in and chosen language: the site needs them to work.',
          'A random number to count visits: for up to 400 days.',
          'Choices such as sound or a closed ad stay in your browser.',
          'On pages with ads, Google may use its own cookies.',
          'The app keeps its sign-in key in the phone’s secure storage.'
        ]
      },
      {
        id: 'keep',
        title: 'How long we keep it, and deleting it',
        text: 'Data is kept while the account exists. Deleting the account deletes the profile, results, AI tutor chats, phone number, Telegram, Google and Apple links at once and for good. Only overall statistics without a name remain: counts of page views and AI use. Visit records are deleted after 400 days.'
      },
      {
        id: 'rights',
        title: 'Your rights',
        text: 'You can see and change your data in the profile, and delete the account yourself.'
      },
      {
        id: 'changes',
        title: 'Changes',
        text: 'If this policy changes, we will update this page and the date at the top.'
      }
    ]
  }
}
