/**
 * The privacy policy, in the site's three languages. It must say what the code does: when what is
 * collected, shared, shown or deleted changes, change it here too, in all three, with the date.
 * Who runs the site and how to reach them come from NUXT_PUBLIC_OPERATOR_NAME and
 * NUXT_PUBLIC_CONTACT_EMAIL.
 */
export interface PolicySection { id: string, title: string, text?: string, items?: string[] }
export interface Policy { intro: string, sections: PolicySection[] }

export const PRIVACY_UPDATED = '2026-12-22'

export const PRIVACY: Record<'uz' | 'ru' | 'en', Policy> = {
  uz: {
    intro: 'Bu sahifa Bötaloğim sayti va ilovasi qanday ma’lumotlarni yig‘ishi, ular nimaga kerakligi, kim ko‘rishi va ularni qanday o‘chirishni tushuntiradi. Biz faqat o‘qish uchun kerak bo‘lgan ma’lumotni so‘raymiz va uni sotmaymiz.',
    sections: [
      {
        id: 'collect',
        title: 'Qanday ma’lumotlarni yig‘amiz',
        items: [
          'Kirish uchun: telefon raqam yoki Telegram hisobi (Telegram ID, ism va foydalanuvchi nomi). Parol yo‘q.',
          'Profil: taxallus, tanlangan hayvon, sinf, til, kurs va kunlik maqsad.',
          'Maktabga tayyorlanayotganlar uchun: qaysi maktab, imtihon sanasi, natija maqsadi, viloyat, tuman va hozirgi maktab.',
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
          'O‘yinlar, testlar va natijalarni saqlash, vaqti kelgan mashqlarni takrorlash.',
          'Reyting, vazifalar va mukofotlar.',
          'Qaysi sahifalar foydali ekanini bilish va xatolarni tuzatish.'
        ]
      },
      {
        id: 'children',
        title: 'Bolalar',
        text: 'Bolaning profilini kattalar o‘z hisobida ochadi. Bolalar profilida:',
        items: [
          'faqat taxallus, hayvon va sinf so‘raladi, maktab imtihoniga tayyorlansa, viloyat, tuman va maktab ham. To‘liq ism yozmaslikni so‘raymiz;',
          'reklama ko‘rsatilmaydi;',
          'AI ustoz va boshqa foydalanuvchilar bilan yozishuv yo‘q;',
          'hisob sozlamalari kattalar uchun savol ortida turadi.',
          'Ota-ona bola profilini istalgan payt o‘zgartirishi yoki barcha natijalari bilan o‘chirishi mumkin: Profil → Ota-onalar uchun.'
        ]
      },
      {
        id: 'seen',
        title: 'Boshqalar nimani ko‘radi',
        text: 'Reyting va musobaqalarda boshqa foydalanuvchilar taxallus, hayvon, sinf va ballarni ko‘radi. Telefon raqam, Telegram va maktabni ko‘rmaydi. Bötaloğim jamoasi xizmatni yuritish uchun hisoblar va natijalarni ko‘ra oladi.'
      },
      {
        id: 'share',
        title: 'Kimlarga uzatamiz',
        text: 'Ma’lumotni sotmaymiz. Xizmat ishlashi uchun quyidagilar zarur qismini oladi:',
        items: [
          'Telegram: kirish va botdan kod yuborish.',
          'OpenAI yoki Google Gemini: faqat AI ustozga yozganda yoki “AI bilan tushuntirish” bosilganda. Savol, javob, xabar va yuborilgan rasm uzatiladi; telefon raqam uzatilmaydi.',
          'Google AdSense: saytning imtihonga tayyorgarlik sahifalarida reklama yoqilgan bo‘lsa. Ilovada va bolalar profilida reklama yo‘q.',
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
        text: 'Ma’lumotlar hisob bor ekan saqlanadi. Hisob o‘chirilganda profil, bolalar profillari, natijalar, AI ustoz bilan suhbatlar, telefon raqam va Telegram bog‘lanishi darhol o‘chadi va tiklab bo‘lmaydi. Faqat ismsiz umumiy statistika qoladi: sahifa va AI’dan foydalanish soni. Tashrif yozuvlari 400 kundan keyin o‘chadi.'
      },
      {
        id: 'rights',
        title: 'Huquqlaringiz',
        text: 'Ma’lumotlaringizni ko‘rish va o‘zgartirish profil va ota-onalar sahifasida mumkin. Hisobni o‘zingiz o‘chirasiz.'
      },
      {
        id: 'changes',
        title: 'O‘zgarishlar',
        text: 'Qoidalar o‘zgarsa, shu sahifani va yuqoridagi sanani yangilaymiz.'
      }
    ]
  },
  ru: {
    intro: 'Здесь написано, какие данные собирают сайт и приложение Bötaloğim, зачем они нужны, кто их видит и как их удалить. Мы просим только то, что нужно для учёбы, и не продаём данные.',
    sections: [
      {
        id: 'collect',
        title: 'Какие данные мы собираем',
        items: [
          'Для входа: номер телефона или аккаунт Telegram (Telegram ID, имя и имя пользователя). Паролей нет.',
          'Профиль: ник, выбранное животное, класс, язык, курс и цель на день.',
          'Для подготовки к поступлению: школа, дата экзамена, желаемый результат, область, район и нынешняя школа.',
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
          'Сохранение игр, тестов и результатов, повторение в нужный день.',
          'Рейтинг, задания и награды.',
          'Понять, какие страницы полезны, и исправлять ошибки.'
        ]
      },
      {
        id: 'children',
        title: 'Дети',
        text: 'Профиль ребёнка создаёт взрослый в своём аккаунте. В детском профиле:',
        items: [
          'спрашиваем только ник, животное и класс, а при подготовке к поступлению ещё область, район и школу. Просим не писать полное имя;',
          'нет рекламы;',
          'нет AI-наставника и переписки с другими пользователями;',
          'настройки аккаунта закрыты вопросом для взрослых.',
          'Родитель может в любой момент изменить профиль ребёнка или удалить его со всеми результатами: Профиль → Для родителей.'
        ]
      },
      {
        id: 'seen',
        title: 'Что видят другие',
        text: 'В рейтинге и соревнованиях другие пользователи видят ник, животное, класс и баллы. Номер телефона, Telegram и школу они не видят. Команда Bötaloğim видит аккаунты и результаты, чтобы сервис работал.'
      },
      {
        id: 'share',
        title: 'Кому мы передаём данные',
        text: 'Мы не продаём данные. Чтобы сервис работал, нужную часть получают:',
        items: [
          'Telegram: вход и отправка кода через бота.',
          'OpenAI или Google Gemini: только когда вы пишете AI-наставнику или нажимаете «Объяснить с AI». Передаются вопрос, ответ, сообщение и присланное фото; номер телефона не передаётся.',
          'Google AdSense: если на страницах подготовки к экзаменам на сайте включена реклама. В приложении и в детских профилях рекламы нет.',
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
        text: 'Данные хранятся, пока есть аккаунт. При удалении аккаунта сразу и навсегда удаляются профиль, профили детей, результаты, переписка с AI-наставником, номер телефона и связь с Telegram. Остаётся только общая статистика без имени: число просмотров страниц и обращений к AI. Записи о посещениях удаляются через 400 дней.'
      },
      {
        id: 'rights',
        title: 'Ваши права',
        text: 'Посмотреть и изменить данные можно в профиле и на странице для родителей. Аккаунт вы удаляете сами.'
      },
      {
        id: 'changes',
        title: 'Изменения',
        text: 'Если правила изменятся, мы обновим эту страницу и дату вверху.'
      }
    ]
  },
  en: {
    intro: 'This page says what the Bötaloğim website and app collect, why, who sees it and how to delete it. We only ask for what learning needs, and we do not sell your data.',
    sections: [
      {
        id: 'collect',
        title: 'What we collect',
        items: [
          'To sign in: a phone number or a Telegram account (Telegram ID, name and username). There are no passwords.',
          'Profile: nickname, chosen animal, grade, language, course and daily goal.',
          'For school exam preparation: the school you aim for, the exam date, the target result, and your region, district and current school.',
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
          'Saving games, tests and results, and bringing back what is due for review.',
          'The leaderboard, missions and rewards.',
          'Seeing which pages are useful and fixing problems.'
        ]
      },
      {
        id: 'children',
        title: 'Children',
        text: 'A grown-up makes a child’s profile in their own account. In a child’s profile:',
        items: [
          'we ask only for a nickname, an animal and a grade, and for school exam preparation also the region, district and school. We ask not to use a full name;',
          'there are no ads;',
          'there is no AI tutor and no messaging with other users;',
          'account settings are behind a question for grown-ups.',
          'A parent can change a child’s profile, or delete it with all its results, at any time: Profile → For parents.'
        ]
      },
      {
        id: 'seen',
        title: 'What others see',
        text: 'On the leaderboard and in contests, other users see the nickname, animal, grade and points. They do not see the phone number, Telegram or school. The Bötaloğim team can see accounts and results in order to run the service.'
      },
      {
        id: 'share',
        title: 'Who we share it with',
        text: 'We do not sell data. To make the service work, these get the part they need:',
        items: [
          'Telegram: signing in and sending the code through the bot.',
          'OpenAI or Google Gemini: only when you write to the AI tutor or press “Explain with AI”. The question, your answer, your message and any photo you send are passed on; your phone number is not.',
          'Google AdSense: if ads are switched on for the website’s exam preparation pages. There are no ads in the app or in children’s profiles.',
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
        text: 'Data is kept while the account exists. Deleting the account deletes the profile, children’s profiles, results, AI tutor chats, phone number and Telegram link at once and for good. Only overall statistics without a name remain: counts of page views and AI use. Visit records are deleted after 400 days.'
      },
      {
        id: 'rights',
        title: 'Your rights',
        text: 'You can see and change your data in the profile and on the parents’ page, and delete the account yourself.'
      },
      {
        id: 'changes',
        title: 'Changes',
        text: 'If this policy changes, we will update this page and the date at the top.'
      }
    ]
  }
}
