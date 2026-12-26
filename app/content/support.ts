/** The help page: the support address given to the App Store and Google Play. Who to write to comes from NUXT_PUBLIC_CONTACT_EMAIL. */
export interface Help { intro: string, topics: { id: string, title: string, items: string[] }[] }

export const SUPPORT: Record<'uz' | 'ru' | 'en', Help> = {
  uz: {
    intro: 'Bötaloğim sayti va ilovasi bo‘yicha ko‘p beriladigan savollar. Javob topilmasa, bizga yozing.',
    topics: [
      { id: 'login', title: 'Hisobga kirolmayapman', items: [
        'Android ilovasi va saytga telefon raqam bilan kiriladi: kirish kodini Telegram botimiz yuboradi. Kod kelmasa, botni oching, «Start»ni bosib raqamingizni yuboring va kodni qayta so‘rang.',
        'Google yoki Telegram tugmasi ko‘rinsa, ular bilan ham kirsa bo‘ladi.',
        'iPhone ilovasiga faqat Apple hisobi bilan kiriladi. Bu saytdagi va Android’dagi hisobdan alohida hisob.'
      ] },
      { id: 'progress', title: 'Natijalarim ko‘rinmayapti', items: [
        'Avvalgi usul bilan kirganingizni tekshiring: boshqa raqam yoki boshqa hisob yangi hisob ochadi.',
        'Natijalar har kursda alohida saqlanadi: bosh sahifada kurs nomini bosib, kerakli kursni tanlang.'
      ] },
      { id: 'mistake', title: 'Savolda xato topdim', items: [
        'Savol yonidagi bayroqchani bosing va nima noto‘g‘ri ekanini yozing. Xabar o‘qituvchilarga boradi.'
      ] },
      { id: 'delete', title: 'Hisobimni o‘chirmoqchiman', items: [
        'Profil sahifasini oching va «Akkauntni o‘chirish»ni bosing. Hisob va undagi hamma narsa darhol o‘chadi, uni qaytarib bo‘lmaydi.'
      ] }
    ]
  },
  ru: {
    intro: 'Частые вопросы о сайте и приложении Bötaloğim. Не нашли ответ — напишите нам.',
    topics: [
      { id: 'login', title: 'Не могу войти', items: [
        'В приложение на Android и на сайт входят по номеру телефона: код присылает наш бот в Telegram. Если код не пришёл, откройте бота, нажмите «Start», отправьте свой номер и запросите код ещё раз.',
        'Если есть кнопка Google или Telegram, можно войти и через них.',
        'В приложение на iPhone входят только с аккаунтом Apple. Это отдельный аккаунт, не тот, что на сайте и в Android.'
      ] },
      { id: 'progress', title: 'Не вижу свои результаты', items: [
        'Проверьте, что вошли тем же способом, что и раньше: другой номер или другой аккаунт создаёт нового пользователя.',
        'Результаты у каждого курса свои: на главном экране нажмите на название курса и выберите нужный.'
      ] },
      { id: 'mistake', title: 'В вопросе ошибка', items: [
        'Нажмите на флажок рядом с вопросом и напишите, что не так. Сообщение получат учителя.'
      ] },
      { id: 'delete', title: 'Хочу удалить аккаунт', items: [
        'Откройте профиль и нажмите «Удалить аккаунт». Аккаунт и всё, что в нём, удаляется сразу, вернуть его нельзя.'
      ] }
    ]
  },
  en: {
    intro: 'Common questions about the Bötaloğim website and app. If yours is not here, write to us.',
    topics: [
      { id: 'login', title: 'I can’t sign in', items: [
        'The Android app and the website use your phone number: our Telegram bot sends the code. If no code comes, open the bot, press Start, share your number and ask for the code again.',
        'If you see a Google or Telegram button, you can sign in with those too.',
        'The iPhone app signs in only with an Apple account. That is a separate account from the one on the website and Android.'
      ] },
      { id: 'progress', title: 'I can’t see my progress', items: [
        'Check that you signed in the same way as before: another number or account starts a new profile.',
        'Each course keeps its own progress: press the course name on the home screen and choose the right one.'
      ] },
      { id: 'mistake', title: 'A question has a mistake', items: [
        'Press the flag next to the question and say what is wrong. The report goes to the teachers.'
      ] },
      { id: 'delete', title: 'I want to delete my account', items: [
        'Open your profile and press “Delete account”. The account and everything in it are deleted at once and cannot be brought back.'
      ] }
    ]
  }
}
