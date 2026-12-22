/** Words in five languages for the tests of the games. */
import type { Word } from '../shared/utils/rounds'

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
