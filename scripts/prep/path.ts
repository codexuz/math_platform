/**
 * The starter courses: maths, English, German and Chinese, each with its levels, units and steps, and
 * the words the language courses share. Adding a word gives it to all three languages.
 */
import type { drizzle } from 'drizzle-orm/postgres-js'
import * as s from '../../server/database/schema'
import type { CourseSubject } from '../../shared/utils/languages'
import { GAME_SETTINGS } from '../../shared/utils/exercises'
import { activitiesOf, type GameKind, type GameSpec, type Word } from '../../shared/utils/rounds'

type Db = ReturnType<typeof drizzle<typeof s>>
type L = { uz: string, ru: string, en: string }
const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en })

/** key | emoji | Uzbek | Russian | English | German article | German | Chinese | pinyin */
const TABLE: Record<string, string> = {
  animals: `
cat|🐱|mushuk|кошка|cat|die|Katze|猫|māo
dog|🐶|it|собака|dog|der|Hund|狗|gǒu
bird|🐦|qush|птица|bird|der|Vogel|鸟|niǎo
fish|🐟|baliq|рыба|fish|der|Fisch|鱼|yú
horse|🐴|ot|лошадь|horse|das|Pferd|马|mǎ
cow|🐮|sigir|корова|cow|die|Kuh|牛|niú
sheep|🐑|qo‘y|овца|sheep|das|Schaf|羊|yáng
rabbit|🐰|quyon|кролик|rabbit|das|Kaninchen|兔子|tùzi
bear|🐻|ayiq|медведь|bear|der|Bär|熊|xióng
lion|🦁|sher|лев|lion|der|Löwe|狮子|shīzi
elephant|🐘|fil|слон|elephant|der|Elefant|大象|dàxiàng
monkey|🐵|maymun|обезьяна|monkey|der|Affe|猴子|hóuzi`,
  food: `
apple|🍎|olma|яблоко|apple|der|Apfel|苹果|píngguǒ
banana|🍌|banan|банан|banana|die|Banane|香蕉|xiāngjiāo
bread|🍞|non|хлеб|bread|das|Brot|面包|miànbāo
milk|🥛|sut|молоко|milk|die|Milch|牛奶|niúnǎi
water|💧|suv|вода|water|das|Wasser|水|shuǐ
egg|🥚|tuxum|яйцо|egg|das|Ei|鸡蛋|jīdàn
rice|🍚|guruch|рис|rice|der|Reis|米饭|mǐfàn
cheese|🧀|pishloq|сыр|cheese|der|Käse|奶酪|nǎilào
tea|🍵|choy|чай|tea|der|Tee|茶|chá
carrot|🥕|sabzi|морковь|carrot|die|Karotte|胡萝卜|húluóbo
grape|🍇|uzum|виноград|grapes|die|Traube|葡萄|pútao
melon|🍈|qovun|дыня|melon|die|Melone|甜瓜|tiánguā`,
  school: `
book|📖|kitob|книга|book|das|Buch|书|shū
pencil|✏️|qalam|карандаш|pencil|der|Bleistift|铅笔|qiānbǐ
schoolhouse|🏫|maktab|школа|school|die|Schule|学校|xuéxiào
teacher|🧑‍🏫|o‘qituvchi|учитель|teacher|der|Lehrer|老师|lǎoshī
bag|🎒|sumka|рюкзак|bag|die|Tasche|书包|shūbāo
clock|⏰|soat|часы|clock|die|Uhr|钟|zhōng
computer|💻|kompyuter|компьютер|computer|der|Computer|电脑|diànnǎo
chair|🪑|stul|стул|chair|der|Stuhl|椅子|yǐzi
scissors|✂️|qaychi|ножницы|scissors|die|Schere|剪刀|jiǎndāo
ruler|📏|chizg‘ich|линейка|ruler|das|Lineal|尺子|chǐzi`,
  family: `
mother|👩|ona|мама|mother|die|Mutter|妈妈|māma
father|👨|ota|папа|father|der|Vater|爸爸|bàba
grandmother|👵|buvi|бабушка|grandmother|die|Großmutter|奶奶|nǎinai
grandfather|👴|bobo|дедушка|grandfather|der|Großvater|爷爷|yéye
baby|👶|chaqaloq|малыш|baby|das|Baby|宝宝|bǎobao
girl|👧|qiz bola|девочка|girl|das|Mädchen|女孩|nǚhái
boy|👦|o‘g‘il bola|мальчик|boy|der|Junge|男孩|nánhái
house|🏠|uy|дом|house|das|Haus|房子|fángzi
door|🚪|eshik|дверь|door|die|Tür|门|mén
bed|🛏️|karavot|кровать|bed|das|Bett|床|chuáng`,
  nature: `
sun|☀️|quyosh|солнце|sun|die|Sonne|太阳|tàiyáng
moon|🌙|oy|луна|moon|der|Mond|月亮|yuèliang
star|⭐|yulduz|звезда|star|der|Stern|星星|xīngxing
rain|🌧️|yomg‘ir|дождь|rain|der|Regen|雨|yǔ
snow|❄️|qor|снег|snow|der|Schnee|雪|xuě
tree|🌳|daraxt|дерево|tree|der|Baum|树|shù
flower|🌸|gul|цветок|flower|die|Blume|花|huā
mountain|⛰️|tog‘|гора|mountain|der|Berg|山|shān
fire|🔥|olov|огонь|fire|das|Feuer|火|huǒ
sea|🌊|dengiz|море|sea|das|Meer|大海|dàhǎi`,
  transport: `
car|🚗|mashina|машина|car|das|Auto|汽车|qìchē
bus|🚌|avtobus|автобус|bus|der|Bus|公共汽车|gōnggòng qìchē
train|🚆|poyezd|поезд|train|der|Zug|火车|huǒchē
plane|✈️|samolyot|самолёт|plane|das|Flugzeug|飞机|fēijī
bicycle|🚲|velosiped|велосипед|bicycle|das|Fahrrad|自行车|zìxíngchē
ship|🚢|kema|корабль|ship|das|Schiff|船|chuán
rocket|🚀|raketa|ракета|rocket|die|Rakete|火箭|huǒjiàn
ball|⚽|to‘p|мяч|ball|der|Ball|球|qiú`
}

export const WORDS: Word[] = Object.entries(TABLE).flatMap(([category, rows]) => rows.trim().split('\n').map((row) => {
  const [key, emoji, uz, ru, en, article, de, zh, pinyin] = row.split('|') as [string, string, string, string, string, 'der' | 'die' | 'das', string, string, string]
  return { key, category, emoji, forms: { uz, ru, en, de, zh }, notes: { de: { article }, zh: { reading: pinyin } } }
}))

type StepSeed = { title: L, spec: GameSpec }
type UnitSeed = { title: L, emoji: string, grade: number, steps: StepSeed[] }
type CourseSeed = { slug: string, subject: CourseSubject, title: L, description: L, units: UnitSeed[] }
const GRADE = (n: number) => l(`${n}-sinf`, `${n} класс`, `Grade ${n}`)
const BEGINNER = l('A1 · Boshlang‘ich', 'A1 · Начальный', 'A1 · Beginner')

const CHECK = l('Sinov', 'Проверка', 'Checkpoint')
const mix: StepSeed = { title: CHECK, spec: { type: 'mix' } }

type M = Extract<GameSpec, { type: 'maths' }>
const m = (uz: string, ru: string, en: string, skill: M['skill'], games: GameKind[], more: Partial<M>): StepSeed => ({ title: l(uz, ru, en), spec: { type: 'maths', skill, games, ...more } })

const MATHS: CourseSeed = {
  slug: 'matematika', subject: 'maths',
  title: l('Matematika', 'Математика', 'Maths'),
  description: l('Sonlardan kasrlargacha', 'От чисел до дробей', 'From numbers to fractions'),
  units: [
    {
      title: l('Sonlar', 'Числа', 'Numbers'), emoji: '🔢', grade: 1,
      steps: [
        m('20 gacha sonlar', 'Числа до 20', 'Numbers to 20', 'numbers', ['place', 'catch'], { max: 20 }),
        m('O‘nlik va birlik', 'Десятки и единицы', 'Tens and ones', 'numbers', ['build', 'place'], { max: 50 }),
        m('Juft va toq', 'Чётные и нечётные', 'Even and odd', 'numbers', ['sort', 'catch'], { max: 30 }),
        m('100 gacha sonlar', 'Числа до 100', 'Numbers to 100', 'numbers', ['build', 'place', 'catch'], { max: 100 }),
        mix
      ]
    },
    {
      title: l('Qo‘shish va ayirish', 'Сложение и вычитание', 'Adding and subtracting'), emoji: '➕', grade: 2,
      steps: [
        m('20 ichida qo‘shish', 'Сложение до 20', 'Adding to 20', 'add', ['build', 'catch'], { max: 20 }),
        m('20 ichida ayirish', 'Вычитание до 20', 'Subtracting to 20', 'subtract', ['catch', 'place'], { max: 20 }),
        m('Tarozi', 'Весы', 'The scale', 'add', ['balance', 'build'], { max: 30 }),
        m('100 ichida qo‘shish', 'Сложение до 100', 'Adding to 100', 'add', ['build', 'balance', 'catch'], { max: 100 }),
        m('100 ichida ayirish', 'Вычитание до 100', 'Subtracting to 100', 'subtract', ['balance', 'catch'], { max: 100 }),
        mix
      ]
    },
    {
      title: l('Ko‘paytirish', 'Умножение', 'Multiplying'), emoji: '✖️', grade: 3,
      steps: [
        m('2, 5 va 10 ga', 'На 2, 5 и 10', 'By 2, 5 and 10', 'multiply', ['build', 'catch'], { tables: [2, 5, 10] }),
        m('3 va 4 ga', 'На 3 и 4', 'By 3 and 4', 'multiply', ['build', 'sort'], { tables: [3, 4] }),
        m('6 va 7 ga', 'На 6 и 7', 'By 6 and 7', 'multiply', ['build', 'catch', 'balance'], { tables: [6, 7] }),
        m('8 va 9 ga', 'На 8 и 9', 'By 8 and 9', 'multiply', ['build', 'sort', 'balance'], { tables: [8, 9] }),
        mix
      ]
    },
    {
      title: l('Bo‘lish', 'Деление', 'Dividing'), emoji: '➗', grade: 3,
      steps: [
        m('2, 5 va 10 ga bo‘lish', 'Деление на 2, 5 и 10', 'Dividing by 2, 5 and 10', 'divide', ['catch', 'sort'], { tables: [2, 5, 10] }),
        m('3, 4 va 6 ga bo‘lish', 'Деление на 3, 4 и 6', 'Dividing by 3, 4 and 6', 'divide', ['balance', 'catch'], { tables: [3, 4, 6] }),
        m('Qoldiqlimi?', 'Есть ли остаток?', 'Any left over?', 'divide', ['sort', 'balance'], { tables: [3, 4, 7, 8, 9] }),
        mix
      ]
    },
    {
      title: l('Kasrlar', 'Дроби', 'Fractions'), emoji: '🍕', grade: 4,
      steps: [
        m('Yarim va chorak', 'Половина и четверть', 'Halves and quarters', 'fractions', ['build', 'place'], { dens: [2, 4] }),
        m('Yarimdan ko‘p, kam', 'Больше или меньше половины', 'More or less than half', 'fractions', ['sort', 'place'], { dens: [2, 4, 8] }),
        m('Sakkizdan bir', 'Одна восьмая', 'Eighths', 'fractions', ['build', 'place'], { dens: [2, 4, 8] }),
        m('Teng kasrlar', 'Равные дроби', 'Equal fractions', 'fractions', ['catch', 'build'], { dens: [2, 3, 6] }),
        mix
      ]
    }
  ]
}

const GROUPS: { key: string, emoji: string, title: L, grade: number }[] = [
  { key: 'animals', emoji: '🦁', title: l('Hayvonlar', 'Животные', 'Animals'), grade: 1 },
  { key: 'food', emoji: '🍎', title: l('Taomlar', 'Еда', 'Food'), grade: 1 },
  { key: 'family', emoji: '🏠', title: l('Oila', 'Семья', 'Family'), grade: 2 },
  { key: 'school', emoji: '🎒', title: l('Maktab', 'Школа', 'School'), grade: 2 },
  { key: 'nature', emoji: '🌳', title: l('Tabiat', 'Природа', 'Nature'), grade: 3 },
  { key: 'transport', emoji: '🚀', title: l('Sayohat', 'Путешествия', 'Travel'), grade: 3 }
]

/** Sentences of each unit: Uzbek | Russian | English | German | Chinese (words split by spaces) | pinyin */
const SENTENCES: Record<string, string> = {
  animals: `
Bu mushuk.|Это кошка.|This is a cat.|Das ist eine Katze.|这 是 猫|zhè shì māo
Menda it bor.|У меня есть собака.|I have a dog.|Ich habe einen Hund.|我 有 狗|wǒ yǒu gǒu
Fil katta.|Слон большой.|The elephant is big.|Der Elefant ist groß.|大象 很 大|dàxiàng hěn dà
Men qushlarni yaxshi ko‘raman.|Я люблю птиц.|I like birds.|Ich mag Vögel.|我 喜欢 鸟|wǒ xǐhuan niǎo`,
  food: `
Men olma yeyman.|Я ем яблоко.|I eat an apple.|Ich esse einen Apfel.|我 吃 苹果|wǒ chī píngguǒ
Men suv ichaman.|Я пью воду.|I drink water.|Ich trinke Wasser.|我 喝 水|wǒ hē shuǐ
Non issiq.|Хлеб горячий.|The bread is hot.|Das Brot ist heiß.|面包 很 热|miànbāo hěn rè
Men choyni yaxshi ko‘raman.|Я люблю чай.|I like tea.|Ich mag Tee.|我 喜欢 茶|wǒ xǐhuan chá`,
  family: `
Bu mening onam.|Это моя мама.|This is my mother.|Das ist meine Mutter.|这 是 我 妈妈|zhè shì wǒ māma
Uy katta.|Дом большой.|The house is big.|Das Haus ist groß.|房子 很 大|fángzi hěn dà
Otam uyda.|Папа дома.|My father is at home.|Mein Vater ist zu Hause.|爸爸 在 家|bàba zài jiā`,
  school: `
Men maktabga boraman.|Я иду в школу.|I go to school.|Ich gehe zur Schule.|我 去 学校|wǒ qù xuéxiào
Bu mening kitobim.|Это моя книга.|This is my book.|Das ist mein Buch.|这 是 我 的 书|zhè shì wǒ de shū
Menda qalam bor.|У меня есть карандаш.|I have a pencil.|Ich habe einen Bleistift.|我 有 铅笔|wǒ yǒu qiānbǐ`,
  nature: `
Qor oq.|Снег белый.|The snow is white.|Der Schnee ist weiß.|雪 是 白色 的|xuě shì báisè de
Men gullarni yaxshi ko‘raman.|Я люблю цветы.|I like flowers.|Ich mag Blumen.|我 喜欢 花|wǒ xǐhuan huā
Tog‘ baland.|Гора высокая.|The mountain is high.|Der Berg ist hoch.|山 很 高|shān hěn gāo`,
  transport: `
Mashina tez.|Машина быстрая.|The car is fast.|Das Auto ist schnell.|汽车 很 快|qìchē hěn kuài
Bu katta kema.|Это большой корабль.|This is a big ship.|Das ist ein großes Schiff.|这 是 大 船|zhè shì dà chuán
Menda velosiped bor.|У меня есть велосипед.|I have a bicycle.|Ich habe ein Fahrrad.|我 有 自行车|wǒ yǒu zìxíngchē`
}

function languageUnits(lang: 'en' | 'de' | 'zh'): UnitSeed[] {
  return GROUPS.map((g) => {
    const keys = WORDS.filter(w => w.category === g.key).map(w => w.key)
    const half = Math.ceil(keys.length / 2)
    const names = (part: string[]) => {
      const of = part.slice(0, 2).map(k => WORDS.find(w => w.key === k)!.forms)
      return l(of.map(f => f.uz).join(', '), of.map(f => f.ru).join(', '), of.map(f => f.en).join(', '))
    }
    const words = (part: string[], games: GameKind[]): StepSeed => ({ title: names(part), spec: { type: 'words', words: part, games } })
    const sentences = SENTENCES[g.key]!.trim().split('\n').map((row) => {
      const [uz, ru, en, de, zh, pinyin] = row.split('|') as [string, string, string, string, string, string]
      return { text: { en, de, zh }[lang], ...(lang === 'zh' ? { sub: pinyin } : {}), meaning: { uz, ru, en } }
    })
    return {
      title: g.title, emoji: g.emoji, grade: g.grade,
      steps: [
        words(keys.slice(0, half), ['pairs', 'catch', 'build']),
        words(keys.slice(half), ['pairs', 'catch', 'build']),
        lang === 'de'
          ? { title: l('der, die, das', 'der, die, das', 'der, die, das'), spec: { type: 'words', words: keys, games: ['sort', 'pairs'], sortBy: 'article' } }
          : { title: l('Savatlarga ajrat', 'Разложи по корзинам', 'Into the baskets'), spec: { type: 'words', words: keys, games: ['sort', 'catch'], sortBy: 'category' } },
        { title: l('Gap tuzamiz', 'Составляем фразы', 'Making sentences'), spec: { type: 'sentences', items: sentences } },
        mix
      ]
    }
  })
}

const COURSES: CourseSeed[] = [
  MATHS,
  { slug: 'ingliz-tili', subject: 'en', title: l('Ingliz tili', 'Английский', 'English'), description: l('So‘zlar va birinchi gaplar', 'Слова и первые фразы', 'Words and first sentences'), units: languageUnits('en') },
  { slug: 'nemis-tili', subject: 'de', title: l('Nemis tili', 'Немецкий', 'German'), description: l('So‘zlar, artikllar va birinchi gaplar', 'Слова, артикли и первые фразы', 'Words, articles and first sentences'), units: languageUnits('de') },
  { slug: 'xitoy-tili', subject: 'zh', title: l('Xitoy tili', 'Китайский', 'Chinese'), description: l('So‘zlar, pinyin va birinchi gaplar', 'Слова, пиньинь и первые фразы', 'Words, pinyin and first sentences'), units: languageUnits('zh') }
]

const SEEDED = 'seed.path'

/**
 * Adds the starter courses and words once. A row in `settings` records that it was done, so what the
 * admin deletes or renames does not come back when the container restarts (the seed runs on every
 * start). All or nothing: if it fails, the next start tries again.
 */
export async function seedPath(db: Db) {
  const made = await db.transaction(async (tx) => {
    const [first] = await tx.insert(s.settings).values({ key: SEEDED, value: { at: new Date().toISOString() } }).onConflictDoNothing().returning({ key: s.settings.key })
    if (!first) return 0
    await tx.insert(s.words).values(WORDS).onConflictDoNothing()
    let n = 0
    for (const [i, c] of COURSES.entries()) {
      const [course] = await tx.insert(s.courses).values({ slug: c.slug, subject: c.subject, title: c.title, description: c.description, status: 'published', position: i - COURSES.length }).onConflictDoNothing().returning({ id: s.courses.id })
      if (!course) continue
      // Maths has a level for each school grade, a language starts with A1.
      const levelOf = new Map<number | null, number>()
      for (const grade of c.subject === 'maths' ? [...new Set(c.units.map(u => u.grade))] : [null]) {
        const [level] = await tx.insert(s.courseLevels).values({ courseId: course.id, title: grade ? GRADE(grade) : BEGINNER, grade, position: levelOf.size }).returning({ id: s.courseLevels.id })
        levelOf.set(grade, level!.id)
      }
      for (const [k, u] of c.units.entries()) {
        const [unit] = await tx.insert(s.units).values({ courseId: course.id, levelId: levelOf.get(c.subject === 'maths' ? u.grade : null)!, title: u.title, emoji: u.emoji, position: k }).returning({ id: s.units.id })
        const made = await tx.insert(s.lessons).values(u.steps.map((x, position) => ({ courseId: course.id, unitId: unit!.id, kind: x.spec.type === 'mix' ? 'review' as const : 'lesson' as const, title: x.title, status: 'published' as const, position }))).returning({ id: s.lessons.id })
        const games = u.steps.flatMap((x, i) => activitiesOf(x.spec).map((game, position) => ({ courseId: course.id, lessonId: made[i]!.id, position, form: 'game' as const, game, settings: GAME_SETTINGS })))
        await tx.insert(s.exercises).values(games)
      }
      n++
    }
    return n
  })
  if (made) console.log(`Added ${made} courses and ${WORDS.length} words.`)
}
