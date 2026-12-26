/**
 * The picture dictionary of the first language courses. One word carries its English, Russian and
 * Uzbek forms, a sentence in each, and a picture in public/img/words, so every course can use it.
 * A line is: key | group | part | English | Russian | Uzbek | a sentence in each of the three.
 */
import type { L } from '../kit'

const LINES = `
hello|people|phrase|hello|привет|salom|Hello, I am Ali.|Привет, я Али.|Salom, men Aliman.
bye|people|phrase|bye|пока|xayr|Bye, see you tomorrow!|Пока, до завтра!|Xayr, ertagacha!
please|people|phrase|please|пожалуйста|iltimos|A pen, please.|Ручку, пожалуйста.|Iltimos, ruchka bering.
thank-you|people|phrase|thank you|спасибо|rahmat|Thank you, Mum!|Спасибо, мама!|Rahmat, ona!
yes|people|phrase|yes|да|ha|Yes, it is a cat.|Да, это кошка.|Ha, bu mushuk.
no|people|phrase|no|нет|yo‘q|No, it is a dog.|Нет, это собака.|Yo‘q, bu it.
friend|people|noun|friend|друг|do‘st|This is my friend.|Это мой друг.|Bu mening do‘stim.
name|people|noun|name|имя|ism|My name is Lola.|Моё имя — Лола.|Mening ismim Lola.
red|colours|adjective|red|красный|qizil|The ball is red.|Мяч красный.|To‘p qizil.
blue|colours|adjective|blue|синий|ko‘k|The pencil is blue.|Карандаш синий.|Qalam ko‘k.
green|colours|adjective|green|зелёный|yashil|The bag is green.|Рюкзак зелёный.|Sumka yashil.
yellow|colours|adjective|yellow|жёлтый|sariq|The banana is yellow.|Банан жёлтый.|Banan sariq.
colour-orange|colours|adjective|orange|оранжевый|to‘q sariq|The balloon is orange.|Шарик оранжевый.|Shar to‘q sariq.
purple|colours|adjective|purple|фиолетовый|binafsharang|The scarf is purple.|Шарф фиолетовый.|Sharf binafsharang.
black|colours|adjective|black|чёрный|qora|The cat is black.|Кот чёрный.|Mushuk qora.
white|colours|adjective|white|белый|oq|The rabbit is white.|Кролик белый.|Quyon oq.
brown|colours|adjective|brown|коричневый|jigarrang|The table is brown.|Стол коричневый.|Stol jigarrang.
pink|colours|adjective|pink|розовый|pushti|The eraser is pink.|Ластик розовый.|O‘chirg‘ich pushti.
one|numbers|number|one|один|bir|I have one nose.|У меня один нос.|Mening bitta burnim bor.
two|numbers|number|two|два|ikki|I have two eyes.|У меня два глаза.|Mening ikkita ko‘zim bor.
three|numbers|number|three|три|uch|I have three balls.|У меня три мяча.|Menda uchta to‘p bor.
four|numbers|number|four|четыре|to‘rt|A table has four legs.|У стола четыре ножки.|Stolning to‘rtta oyog‘i bor.
five|numbers|number|five|пять|besh|I have five books.|У меня пять книг.|Menda beshta kitob bor.
six|numbers|number|six|шесть|olti|I am six years old.|Мне шесть лет.|Men olti yoshdaman.
seven|numbers|number|seven|семь|yetti|A week has seven days.|В неделе семь дней.|Haftada yetti kun bor.
eight|numbers|number|eight|восемь|sakkiz|I see eight stars.|Я вижу восемь звёзд.|Men sakkizta yulduzni ko‘ryapman.
nine|numbers|number|nine|девять|to‘qqiz|I have nine pencils.|У меня девять карандашей.|Menda to‘qqizta qalam bor.
ten|numbers|number|ten|десять|o‘n|I have ten fingers.|У меня десять пальцев.|Mening o‘nta barmog‘im bor.
book|school|noun|book|книга|kitob|This is my book.|Это моя книга.|Bu mening kitobim.
pen|school|noun|pen|ручка|ruchka|This is a blue pen.|Это синяя ручка.|Bu ko‘k ruchka.
pencil|school|noun|pencil|карандаш|qalam|The pencil is long.|Карандаш длинный.|Qalam uzun.
bag|school|noun|bag|рюкзак|sumka|My bag is big.|Мой рюкзак большой.|Mening sumkam katta.
ruler|school|noun|ruler|линейка|chizg‘ich|I have a ruler.|У меня есть линейка.|Menda chizg‘ich bor.
eraser|school|noun|eraser|ластик|o‘chirg‘ich|The eraser is small.|Ластик маленький.|O‘chirg‘ich kichkina.
chair|school|noun|chair|стул|stul|This is a chair.|Это стул.|Bu stul.
table|other|noun|table|стол|stol|The table is big.|Стол большой.|Stol katta.
notebook|school|noun|notebook|тетрадь|daftar|This is my notebook.|Это моя тетрадь.|Bu mening daftarim.
schoolhouse|school|noun|school|школа|maktab|This is my school.|Это моя школа.|Bu mening maktabim.
teacher|school|noun|teacher|учитель|o‘qituvchi|This is my teacher.|Это мой учитель.|Bu mening o‘qituvchim.
scissors|school|noun|scissors|ножницы|qaychi|The scissors are on the table.|Ножницы на столе.|Qaychi stolda.
mother|family|noun|mother|мама|ona|This is my mother.|Это моя мама.|Bu mening onam.
father|family|noun|father|папа|ota|My father is tall.|Мой папа высокий.|Otamning bo‘yi baland.
sister|family|noun|sister|сестра|opa-singil|I have a sister.|У меня есть сестра.|Mening opam bor.
brother|family|noun|brother|брат|aka-uka|I have a brother.|У меня есть брат.|Mening ukam bor.
grandmother|family|noun|grandmother|бабушка|buvi|My grandmother is kind.|Моя бабушка добрая.|Buvim mehribon.
grandfather|family|noun|grandfather|дедушка|bobo|This is my grandfather.|Это мой дедушка.|Bu mening bobom.
baby|family|noun|baby|малыш|chaqaloq|The baby is small.|Малыш маленький.|Chaqaloq kichkina.
family|family|noun|family|семья|oila|This is my family.|Это моя семья.|Bu mening oilam.
boy|family|noun|boy|мальчик|o‘g‘il bola|This is a boy.|Это мальчик.|Bu o‘g‘il bola.
girl|family|noun|girl|девочка|qiz bola|The girl is happy.|Девочка рада.|Qizcha xursand.
head|body|noun|head|голова|bosh|This is my head.|Это моя голова.|Bu mening boshim.
eye|body|noun|eye|глаз|ko‘z|This is my eye.|Это мой глаз.|Bu mening ko‘zim.
ear|body|noun|ear|ухо|quloq|This is my ear.|Это моё ухо.|Bu mening qulog‘im.
nose|body|noun|nose|нос|burun|This is my nose.|Это мой нос.|Bu mening burnim.
mouth|body|noun|mouth|рот|og‘iz|Open your mouth.|Открой рот.|Og‘zingizni oching.
hair|body|noun|hair|волосы|soch|My hair is black.|У меня чёрные волосы.|Mening sochim qora.
hand|body|noun|hand|рука|qo‘l|This is my hand.|Это моя рука.|Bu mening qo‘lim.
leg|body|noun|leg|нога|oyoq|This is my leg.|Это моя нога.|Bu mening oyog‘im.
tooth|body|noun|tooth|зуб|tish|I have a new tooth.|У меня новый зуб.|Menda yangi tish chiqdi.
finger|body|noun|finger|палец|barmoq|This is my finger.|Это мой палец.|Bu mening barmog‘im.
toy|other|noun|toy|игрушка|o‘yinchoq|This is my toy.|Это моя игрушка.|Bu mening o‘yinchog‘im.
ball|transport|noun|ball|мяч|to‘p|I have a ball.|У меня есть мяч.|Menda to‘p bor.
doll|other|noun|doll|кукла|qo‘g‘irchoq|This is my doll.|Это моя кукла.|Bu mening qo‘g‘irchog‘im.
car|transport|noun|car|машина|mashina|This is a red car.|Это красная машина.|Bu qizil mashina.
robot|other|noun|robot|робот|robot|My robot is big.|Мой робот большой.|Mening robotim katta.
teddy|other|noun|teddy|мишка|ayiqcha|This is my teddy.|Это мой мишка.|Bu mening ayiqcham.
balloon|other|noun|balloon|шарик|shar|I have a red balloon.|У меня красный шарик.|Menda qizil shar bor.
bicycle|transport|noun|bicycle|велосипед|velosiped|I have a bicycle.|У меня есть велосипед.|Menda velosiped bor.
kite|other|noun|kite|воздушный змей|varrak|The kite is in the sky.|Воздушный змей в небе.|Varrak osmonda.
drum|other|noun|drum|барабан|baraban|The drum is loud.|Барабан громкий.|Baraban baland ovozli.
train|transport|noun|train|поезд|poyezd|The train is long.|Поезд длинный.|Poyezd uzun.
blocks|other|noun|blocks|кубики|kubiklar|I have blocks.|У меня есть кубики.|Menda kubiklar bor.
plane|transport|noun|plane|самолёт|samolyot|The plane is big.|Самолёт большой.|Samolyot katta.
cat|animals|noun|cat|кошка|mushuk|I have a cat.|У меня есть кошка.|Menda mushuk bor.
dog|animals|noun|dog|собака|it|The dog is big.|Собака большая.|It katta.
bird|animals|noun|bird|птица|qush|The bird is small.|Птица маленькая.|Qush kichkina.
fish|animals|noun|fish|рыба|baliq|The fish is orange.|Рыба оранжевая.|Baliq to‘q sariq.
cow|animals|noun|cow|корова|sigir|The cow gives milk.|Корова даёт молоко.|Sigir sut beradi.
horse|animals|noun|horse|лошадь|ot|The horse is fast.|Лошадь быстрая.|Ot tez chopadi.
lion|animals|noun|lion|лев|sher|The lion is strong.|Лев сильный.|Sher kuchli.
elephant|animals|noun|elephant|слон|fil|The elephant is big.|Слон большой.|Fil katta.
monkey|animals|noun|monkey|обезьяна|maymun|The monkey is funny.|Обезьяна смешная.|Maymun qiziq.
bear|animals|noun|bear|медведь|ayiq|The bear is brown.|Медведь коричневый.|Ayiq jigarrang.
rabbit|animals|noun|rabbit|кролик|quyon|The rabbit is grey.|Кролик серый.|Quyon kulrang.
frog|animals|noun|frog|лягушка|qurbaqa|The frog is green.|Лягушка зелёная.|Qurbaqa yashil.
apple|food|noun|apple|яблоко|olma|The apple is red.|Яблоко красное.|Olma qizil.
banana|food|noun|banana|банан|banan|This is a banana.|Это банан.|Bu banan.
bread|food|noun|bread|хлеб|non|I eat bread.|Я ем хлеб.|Men non yeyman.
milk|food|noun|milk|молоко|sut|I drink milk.|Я пью молоко.|Men sut ichaman.
water|food|noun|water|вода|suv|The water is cold.|Вода холодная.|Suv sovuq.
egg|food|noun|egg|яйцо|tuxum|This is an egg.|Это яйцо.|Bu tuxum.
juice|food|noun|juice|сок|sharbat|I like juice.|Я люблю сок.|Men sharbatni yaxshi ko‘raman.
cake|food|noun|cake|торт|tort|The cake is sweet.|Торт сладкий.|Tort shirin.
ice-cream|food|noun|ice cream|мороженое|muzqaymoq|I like ice cream.|Я люблю мороженое.|Men muzqaymoqni yaxshi ko‘raman.
rice|food|noun|rice|рис|guruch|I like rice.|Я люблю рис.|Men guruchni yaxshi ko‘raman.
soup|food|noun|soup|суп|sho‘rva|The soup is hot.|Суп горячий.|Sho‘rva issiq.
tea|food|noun|tea|чай|choy|I drink tea.|Я пью чай.|Men choy ichaman.
t-shirt|clothes|noun|T-shirt|футболка|futbolka|This is my T-shirt.|Это моя футболка.|Bu mening futbolkam.
trousers|clothes|noun|trousers|брюки|shim|These are my trousers.|Это мои брюки.|Bu mening shimim.
dress|clothes|noun|dress|платье|ko‘ylak|The dress is pink.|Платье розовое.|Ko‘ylak pushti.
shoes|clothes|noun|shoes|ботинки|poyabzal|These are my shoes.|Это мои ботинки.|Bu mening poyabzalim.
hat|clothes|noun|hat|шапка|qalpoq|The hat is warm.|Шапка тёплая.|Qalpoq issiq.
socks|clothes|noun|socks|носки|paypoq|These are my socks.|Это мои носки.|Bu mening paypog‘im.
coat|clothes|noun|coat|пальто|palto|This is my coat.|Это моё пальто.|Bu mening paltom.
skirt|clothes|noun|skirt|юбка|yubka|This is a new skirt.|Это новая юбка.|Bu yangi yubka.
jacket|clothes|noun|jacket|куртка|kurtka|This is my jacket.|Это моя куртка.|Bu mening kurtkam.
scarf|clothes|noun|scarf|шарф|sharf|The scarf is long.|Шарф длинный.|Sharf uzun.
gloves|clothes|noun|gloves|перчатки|qo‘lqop|These are my gloves.|Это мои перчатки.|Bu mening qo‘lqopim.
boots|clothes|noun|boots|сапоги|etik|These are my boots.|Это мои сапоги.|Bu mening etigim.
house|family|noun|house|дом|uy|This is my house.|Это мой дом.|Bu mening uyim.
door|family|noun|door|дверь|eshik|Open the door.|Открой дверь.|Eshikni oching.
window|other|noun|window|окно|deraza|Close the window.|Закрой окно.|Derazani yoping.
room|other|noun|room|комната|xona|This is my room.|Это моя комната.|Bu mening xonam.
bed|family|noun|bed|кровать|karavot|This is my bed.|Это моя кровать.|Bu mening karavotim.
lamp|other|noun|lamp|лампа|lampa|The lamp is on the table.|Лампа на столе.|Lampa stolda.
kitchen|other|noun|kitchen|кухня|oshxona|This is our kitchen.|Это наша кухня.|Bu bizning oshxonamiz.
bathroom|other|noun|bathroom|ванная|hammom|This is the bathroom.|Это ванная.|Bu hammom.
garden|nature|noun|garden|сад|bog‘|We have a garden.|У нас есть сад.|Bizning bog‘imiz bor.
sofa|other|noun|sofa|диван|divan|This is a new sofa.|Это новый диван.|Bu yangi divan.
cup|other|noun|cup|чашка|finjon|This is my cup.|Это моя чашка.|Bu mening finjonim.
key|other|noun|key|ключ|kalit|The key is small.|Ключ маленький.|Kalit kichkina.
run|actions|verb|run|бегать|yugurmoq|I can run.|Я умею бегать.|Men yugura olaman.
jump|actions|verb|jump|прыгать|sakramoq|I can jump.|Я умею прыгать.|Men sakray olaman.
swim|actions|verb|swim|плавать|suzmoq|I can swim.|Я умею плавать.|Men suza olaman.
sing|actions|verb|sing|петь|kuylamoq|I can sing.|Я умею петь.|Men kuylay olaman.
dance|actions|verb|dance|танцевать|raqsga tushmoq|I can dance.|Я умею танцевать.|Men raqsga tusha olaman.
read|actions|verb|read|читать|o‘qimoq|I can read.|Я умею читать.|Men o‘qiy olaman.
write|actions|verb|write|писать|yozmoq|I can write.|Я умею писать.|Men yoza olaman.
draw|actions|verb|draw|рисовать|rasm chizmoq|I can draw.|Я умею рисовать.|Men rasm chiza olaman.
play|actions|verb|play|играть|o‘ynamoq|I like to play.|Я люблю играть.|Men o‘ynashni yaxshi ko‘raman.
eat|actions|verb|eat|есть|yemoq|I want to eat.|Я хочу есть.|Men yemoqchiman.
drink|actions|verb|drink|пить|ichmoq|I want to drink.|Я хочу пить.|Men ichmoqchiman.
sleep|actions|verb|sleep|спать|uxlamoq|I want to sleep.|Я хочу спать.|Men uxlamoqchiman.
sun|nature|noun|sun|солнце|quyosh|The sun is yellow.|Солнце жёлтое.|Quyosh sariq.
moon|nature|noun|moon|луна|oy|The moon is in the sky.|Луна в небе.|Oy osmonda.
star|nature|noun|star|звезда|yulduz|This is a star.|Это звезда.|Bu yulduz.
tree|nature|noun|tree|дерево|daraxt|The tree is tall.|Дерево высокое.|Daraxt baland.
flower|nature|noun|flower|цветок|gul|The flower is pink.|Цветок розовый.|Gul pushti.
bus|transport|noun|bus|автобус|avtobus|The bus is yellow.|Автобус жёлтый.|Avtobus sariq.
ship|transport|noun|ship|корабль|kema|The ship is big.|Корабль большой.|Kema katta.
sheep|animals|noun|sheep|овца|qo‘y|The sheep is white.|Овца белая.|Qo‘y oq.
duck|animals|noun|duck|утка|o‘rdak|This is a duck.|Это утка.|Bu o‘rdak.
zebra|animals|noun|zebra|зебра|zebra|This is a zebra.|Это зебра.|Bu zebra.
raccoon|animals|noun|raccoon|енот|yenot|The raccoon is grey.|Енот серый.|Yenot kulrang.
giraffe|animals|noun|giraffe|жираф|jirafa|The giraffe is tall.|Жираф высокий.|Jirafaning bo‘yi baland.
orange|food|noun|orange|апельсин|apelsin|This is an orange.|Это апельсин.|Bu apelsin.
pear|food|noun|pear|груша|nok|The pear is green.|Груша зелёная.|Nok yashil.
yogurt|food|noun|yogurt|йогурт|yogurt|I like yogurt.|Я люблю йогурт.|Men yogurtni yaxshi ko‘raman.
queen|people|noun|queen|королева|qirolicha|This is a queen.|Это королева.|Bu qirolicha.
umbrella|other|noun|umbrella|зонт|soyabon|I have an umbrella.|У меня есть зонт.|Menda soyabon bor.
vase|other|noun|vase|ваза|vaza|This is a vase.|Это ваза.|Bu vaza.
box|other|noun|box|коробка|quti|The box is empty.|Коробка пустая.|Quti bo‘sh.
fir-tree|nature|noun|fir tree|ёлка|archa|The fir tree is green.|Ёлка зелёная.|Archa yashil.
excavator|transport|noun|excavator|экскаватор|ekskavator|The excavator is yellow.|Экскаватор жёлтый.|Ekskavator sariq.
brush|other|noun|toothbrush|щётка|cho‘tka|This is my toothbrush.|Это моя щётка.|Bu mening cho‘tkam.
`

export interface KidsWord { key: string, category: string, part: string, emoji: string, image: string, forms: L, example: L, notes: Record<string, never> }
export const WORDS = new Map<string, KidsWord>(LINES.trim().split('\n').map((line) => {
  const [key, category, part, en, ru, uz, exEn, exRu, exUz, ...rest] = line.split('|')
  if (!exUz || rest.length) throw new Error(`A word needs nine fields: ${line}`)
  return [key!, { key: key!, category: category!, part: part!, emoji: '', image: `/img/words/${key}.webp`, forms: { en: en!, ru: ru!, uz: uz! }, example: { en: exEn!, ru: exRu!, uz: exUz }, notes: {} }]
}))
export const word = (key: string): KidsWord => {
  const w = WORDS.get(key)
  if (!w) throw new Error(`No word ${key}`)
  return w
}
