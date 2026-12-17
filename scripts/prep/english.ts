/**
 * English for the school entrance exams (A2–B1): short original reading texts with five questions
 * each, and grammar and vocabulary items built from word lists. English items are the same in
 * every interface language, so they are stored once (uz) and shown as they are.
 */
import type { Rng } from '../generators'
import { choice, same, type PrepQ } from './common'

interface Passage { title: string, text: string, qs: [string, string, string, string, string][] }

export const PASSAGES: Passage[] = [
  {
    title: 'The School Garden',
    text: `Last spring, the pupils of Class 6B decided to grow vegetables behind their school. At first, the ground was hard and full of stones, so they spent two weekends cleaning it. Their teacher, Mrs Karimova, brought seeds of tomatoes, cucumbers and peppers.\n\nEvery morning before lessons, two pupils watered the plants. In June the tomatoes were ready, but the cucumbers grew badly because there was too much shade. The class sold their vegetables at the school fair and used the money to buy books for the library.\n\nThis year they want to plant the cucumbers in a sunnier place.`,
    qs: [
      ['Why did the pupils work for two weekends at the start?', 'The ground had to be cleaned.', 'They had to buy seeds.', 'They built a fence.', 'They visited a farm.'],
      ['Who brought the seeds?', 'Their teacher', 'The head teacher', 'A farmer', 'Their parents'],
      ['What was the problem with the cucumbers?', 'They did not get enough sun.', 'They got too much water.', 'Animals ate them.', 'They were planted too late.'],
      ['What did the class do with the money from the fair?', 'They bought library books.', 'They bought new seeds.', 'They had a party.', 'They gave it to the teacher.'],
      ['The word “shade” in the text is closest in meaning to …', 'an area without direct sunlight', 'a kind of vegetable', 'a garden tool', 'heavy rain']
    ]
  },
  {
    title: 'A Letter from Samarkand',
    text: `Dear Lola,\n\nI am writing to you from Samarkand! We arrived on Saturday by the fast train, and the journey took only two hours. On the first day we visited the Registan. The blue tiles shone in the sun, and my little brother tried to count all the domes, but he gave up after twelve.\n\nYesterday it rained, so we spent the day in a museum and learned how paper was made here hundreds of years ago. Tomorrow we are going to a bakery to watch people bake bread.\n\nI will bring you some bread, I promise!\n\nYour friend,\nMadina`,
    qs: [
      ['How did Madina travel to Samarkand?', 'By train', 'By plane', 'By bus', 'By car'],
      ['What did Madina’s brother try to do?', 'Count the domes', 'Paint the tiles', 'Take photos', 'Climb a tower'],
      ['Why did the family go to the museum?', 'Because the weather was bad.', 'Because it was free.', 'Because Lola asked them to.', 'Because the Registan was closed.'],
      ['What will Madina do tomorrow?', 'Watch people bake bread', 'Go back home', 'Visit Lola', 'Make paper'],
      ['What is the main purpose of the letter?', 'To tell a friend about a trip', 'To invite a friend to a party', 'To ask for help', 'To complain about a hotel']
    ]
  },
  {
    title: 'Bees in the City',
    text: `Most people think bees live only in the countryside, but many cities now have their own bees. In some places, people keep beehives on the roofs of tall buildings. The bees fly to parks, gardens and even flowers on balconies to collect nectar.\n\nCity honey often tastes different from country honey because the bees visit many kinds of flowers. Scientists say city bees are important: they help trees and plants make fruit and seeds.\n\nHowever, bees need clean air and many flowers. If a city has too many cars and too few plants, the bees cannot survive. That is why some cities plant more flowers every year.`,
    qs: [
      ['Where do some people keep beehives in cities?', 'On roofs', 'In shops', 'Under bridges', 'In schools'],
      ['Why can city honey taste different?', 'The bees visit many kinds of flowers.', 'The bees are bigger.', 'It is made in factories.', 'People add sugar to it.'],
      ['According to scientists, how do bees help plants?', 'They help them make fruit and seeds.', 'They protect them from rain.', 'They give them water.', 'They keep insects away.'],
      ['What can stop bees from surviving in a city?', 'Too many cars and too few plants', 'Too many parks', 'Cold winters only', 'Tall buildings only'],
      ['Which title fits the last paragraph best?', 'What bees need', 'How to make honey', 'The history of cities', 'Dangerous insects']
    ]
  },
  {
    title: 'Aziz and the Robot',
    text: `Aziz loved building things. For the regional science competition, he decided to make a small robot that could sort rubbish into paper and plastic. He used an old toy car, a cheap camera and a lot of patience.\n\nFor three weeks the robot made mistakes. It put bottles in the paper box and newspapers in the plastic box. Aziz almost gave up, but his older sister helped him to change the program.\n\nOn the day of the competition, the robot sorted twenty items without a single mistake. Aziz did not win first place, but the judges gave him a special prize for the best idea.`,
    qs: [
      ['What was the robot designed to do?', 'Sort rubbish', 'Clean floors', 'Play football', 'Carry books'],
      ['What did Aziz use to make the robot?', 'An old toy car and a camera', 'A new computer', 'A bicycle', 'A mobile phone only'],
      ['Who helped Aziz with the program?', 'His sister', 'His teacher', 'A judge', 'His father'],
      ['How did the robot do at the competition?', 'It made no mistakes.', 'It stopped working.', 'It sorted only paper.', 'It made many mistakes.'],
      ['What does the story mainly show?', 'Not giving up can bring good results.', 'Robots are dangerous.', 'Competitions are unfair.', 'Old toys are useless.']
    ]
  },
  {
    title: 'The Silk Road',
    text: `More than two thousand years ago, traders began to travel along a network of roads between China and Europe. Later, people called these roads the Silk Road, because Chinese silk was one of the most valuable goods.\n\nTraders did not carry only silk. They also carried spices, paper, glass and new ideas. Cities such as Samarkand and Bukhara became rich because travellers stopped there to rest, eat and sell their goods.\n\nThe journey was long and dangerous. Traders crossed deserts and mountains, often in groups called caravans, with camels carrying heavy loads.`,
    qs: [
      ['Why was the road called the Silk Road?', 'Silk was one of its most valuable goods.', 'The road was made of silk.', 'Only silk was sold there.', 'A trader named Silk built it.'],
      ['Which of these did traders also carry?', 'Paper', 'Cars', 'Computers', 'Coffee machines'],
      ['Why did Samarkand and Bukhara become rich?', 'Travellers stopped there to trade.', 'They had gold mines.', 'They made all the silk.', 'They were capitals of Europe.'],
      ['What is a “caravan” in the text?', 'A group of travellers with animals', 'A kind of silk', 'A city in the desert', 'A big ship'],
      ['Which word best describes the journey?', 'Difficult', 'Short', 'Boring', 'Cheap']
    ]
  },
  {
    title: 'A Rainy Day Plan',
    text: `On Sunday, Nilufar wanted to play tennis with her friends, but it started to rain heavily in the morning. Her friends sent messages saying they would stay at home.\n\nInstead of feeling bored, Nilufar found an old box of board games in the cupboard. She invited her grandmother and her little cousin to play. Grandmother turned out to be very good at chess and won three games in a row.\n\nIn the evening the rain stopped, and the sky became clear. Nilufar said it was one of her best Sundays, even without tennis.`,
    qs: [
      ['Why didn’t Nilufar play tennis?', 'It was raining.', 'She was ill.', 'The court was closed.', 'She had homework.'],
      ['Where did Nilufar find the games?', 'In a cupboard', 'In a shop', 'At school', 'At a friend’s house'],
      ['Who was very good at chess?', 'Her grandmother', 'Her cousin', 'Nilufar', 'Her friend'],
      ['What happened in the evening?', 'The rain stopped.', 'Her friends came.', 'They played tennis.', 'It started to snow.'],
      ['How did Nilufar feel about the day?', 'She enjoyed it very much.', 'She was bored.', 'She was angry.', 'She was tired of chess.']
    ]
  },
  {
    title: 'Why We Need Sleep',
    text: `Doctors say that children aged ten to fourteen need about nine to eleven hours of sleep every night. While we sleep, our body grows and repairs itself, and our brain sorts out what we learned during the day.\n\nPeople who do not sleep enough often find it hard to concentrate. They may forget things more easily and feel angry or sad without a clear reason.\n\nTo sleep better, experts suggest going to bed at the same time every day, keeping the bedroom dark and quiet, and putting phones away at least an hour before sleep.`,
    qs: [
      ['How much sleep do children aged ten to fourteen need?', 'Nine to eleven hours', 'Five to six hours', 'Twelve to fourteen hours', 'Seven hours'],
      ['What does the brain do during sleep?', 'It sorts out what we learned.', 'It stops working.', 'It makes us hungry.', 'It learns new languages.'],
      ['What can happen if people do not sleep enough?', 'They find it hard to concentrate.', 'They grow faster.', 'They remember more.', 'They feel happier.'],
      ['Which is NOT given as advice for better sleep?', 'Eating a big meal before bed', 'Keeping the bedroom dark', 'Going to bed at the same time', 'Putting phones away'],
      ['The text is mainly about …', 'the importance of sleep', 'children’s favourite games', 'how doctors work', 'dangerous phones']
    ]
  },
  {
    title: 'The New Pupil',
    text: `When Timur moved to a new school in October, he did not know anyone. On his first day, he sat alone at lunch and pretended to read a book.\n\nThe next morning, a girl named Shahnoza asked if he wanted to join the school’s chess club. Timur had never played chess seriously, but he said yes. At the club, the members taught him the rules and some clever opening moves.\n\nBy December, Timur had five good friends, and he even played for the school team in a small tournament. He still remembers how one simple question changed everything.`,
    qs: [
      ['When did Timur move to the new school?', 'In October', 'In September', 'In December', 'In January'],
      ['What did Timur do at lunch on his first day?', 'He pretended to read.', 'He played chess.', 'He talked to Shahnoza.', 'He went home.'],
      ['What did Shahnoza invite Timur to do?', 'Join the chess club', 'Eat lunch with her', 'Play football', 'Help with homework'],
      ['What was true about Timur and chess before the club?', 'He had not played it seriously.', 'He was a champion.', 'He hated it.', 'He taught it to others.'],
      ['What is the main message of the story?', 'A small kind act can make a big difference.', 'Chess is difficult.', 'Moving school is always easy.', 'Books are better than friends.']
    ]
  },
  {
    title: 'The Aral Sea',
    text: `The Aral Sea was once one of the largest lakes in the world. Fishermen caught tonnes of fish there, and towns near the shore were busy and full of life.\n\nIn the twentieth century, much of the water from the two rivers that fed the sea was taken to water cotton fields. Slowly, the sea began to shrink. Today large parts of it are desert, and old fishing boats stand on the sand far from the water.\n\nNow people are planting special trees and bushes on the dry sea floor. Their roots hold the sand and stop dust storms.`,
    qs: [
      ['What was the Aral Sea like in the past?', 'One of the largest lakes in the world', 'A small river', 'A desert', 'A mountain lake'],
      ['Why did the sea begin to shrink?', 'River water was used for cotton fields.', 'It was too hot.', 'Fishermen took the water.', 'An earthquake happened.'],
      ['Where can old fishing boats be seen today?', 'On the sand', 'In a museum only', 'In the water', 'On the rivers'],
      ['Why are people planting trees on the dry sea floor?', 'To stop dust storms', 'To sell the wood', 'To feed animals', 'To build towns'],
      ['The word “shrink” means …', 'to become smaller', 'to become deeper', 'to become cleaner', 'to become colder']
    ]
  },
  {
    title: 'Making Plov',
    text: `Plov is one of the most famous dishes in Uzbekistan. It is usually cooked in a large pot called a kazan. First, the cook fries meat and onions in hot oil. Then yellow and orange carrots, cut into long thin pieces, are added.\n\nAfter that, water and spices such as cumin are put in, and everything cooks for some time. Finally, the rice is washed and placed on top. The pot is covered, and the rice cooks slowly in the steam.\n\nIn many families, plov is cooked by men for weddings and holidays, and the best cooks are very proud of their recipes.`,
    qs: [
      ['What is a kazan?', 'A large cooking pot', 'A type of rice', 'A spice', 'A holiday'],
      ['What is fried first?', 'Meat and onions', 'Rice', 'Carrots only', 'Cumin'],
      ['How are the carrots cut?', 'Into long thin pieces', 'Into small cubes', 'Into circles', 'They are not cut.'],
      ['When is the rice added?', 'At the end, on top', 'At the very beginning', 'Before the meat', 'After the plov is served'],
      ['According to the text, when is plov often cooked by men?', 'For weddings and holidays', 'Every morning', 'Only in restaurants', 'For school lunches']
    ]
  },
  {
    title: 'The Lost Dog',
    text: `One cold evening, Jasur heard a quiet sound near the door of his building. He found a small brown dog shaking in the wind. It had a red collar but no name tag.\n\nJasur gave the dog some water and a piece of bread, and his mother let it sleep in the corridor. The next day, Jasur made posters with a photo of the dog and put them up in the neighbourhood.\n\nTwo days later, an old man called. The dog was his, and it had run away during a storm. To say thank you, he gave Jasur a book about animals.`,
    qs: [
      ['Where did Jasur find the dog?', 'Near the door of his building', 'In a park', 'At school', 'In a shop'],
      ['What did the dog have?', 'A red collar', 'A name tag', 'A blue coat', 'A ball'],
      ['What did Jasur do the next day?', 'He made posters.', 'He took the dog to a doctor.', 'He bought a dog bed.', 'He called the police.'],
      ['Why had the dog run away?', 'Because of a storm', 'Because it was hungry', 'Because it was lost on a trip', 'Because a cat chased it'],
      ['What did the old man give Jasur?', 'A book about animals', 'Some money', 'A new dog', 'A photo']
    ]
  },
  {
    title: 'Learning a Language with Games',
    text: `Many teachers now use games to help pupils learn English. In one school in Tashkent, pupils play a word game every Friday. The teacher says a letter, and teams must write as many animals, foods or jobs starting with that letter as they can in two minutes.\n\nThe pupils say the game is fun and helps them remember new words. Their teacher noticed that even shy pupils speak more during the game.\n\nHowever, the teacher also says that games cannot replace everything. Pupils still need to read, write and practise grammar regularly.`,
    qs: [
      ['How often do the pupils play the word game?', 'Every Friday', 'Every day', 'Once a month', 'Only on holidays'],
      ['How long do teams have to write words?', 'Two minutes', 'Ten minutes', 'One hour', 'Half a minute'],
      ['What did the teacher notice about shy pupils?', 'They speak more during the game.', 'They stop coming to class.', 'They always win.', 'They prefer reading.'],
      ['What does the teacher think about games?', 'They cannot replace reading, writing and grammar.', 'They are a waste of time.', 'They are enough to learn English.', 'They are only for small children.'],
      ['Which is the best title for the text?', 'Games in the English classroom', 'Animals of Uzbekistan', 'A school in London', 'How to become a teacher']
    ]
  }
]

/** The five questions of one passage, in order (the passage itself is shown above them). */
export function passageQuestions(r: Rng, i: number): PrepQ[] {
  const p = PASSAGES[i]!
  return p.qs.map(([stem, right, ...wrong]) => {
    const { options, answer } = choice(r, right, wrong)
    return {
      topic: 'p-reading', type: 'single', difficulty: 2, cols: 1,
      stem: same(stem), options, answer,
      passage: p.text, passageTitle: p.title,
      solution: same(`The answer is in the text: “${right}”.`)
    }
  })
}

// ── Grammar and vocabulary ────────────────────────────────────────────────────────────────────

const SUBJ: [string, boolean][] = [['My brother', true], ['Our teacher', true], ['Madina', true], ['The children', false], ['My parents', false], ['We', false], ['Aziz and Lola', false], ['She', true]]
const VERBS: { base: string, s: string, past: string, ing: string, pp: string, obj: string }[] = [
  { base: 'play', s: 'plays', past: 'played', ing: 'playing', pp: 'played', obj: 'football' },
  { base: 'read', s: 'reads', past: 'read', ing: 'reading', pp: 'read', obj: 'a book' },
  { base: 'write', s: 'writes', past: 'wrote', ing: 'writing', pp: 'written', obj: 'a letter' },
  { base: 'eat', s: 'eats', past: 'ate', ing: 'eating', pp: 'eaten', obj: 'breakfast' },
  { base: 'go', s: 'goes', past: 'went', ing: 'going', pp: 'gone', obj: 'to the park' },
  { base: 'watch', s: 'watches', past: 'watched', ing: 'watching', pp: 'watched', obj: 'a film' },
  { base: 'make', s: 'makes', past: 'made', ing: 'making', pp: 'made', obj: 'a cake' },
  { base: 'visit', s: 'visits', past: 'visited', ing: 'visiting', pp: 'visited', obj: 'the museum' },
  { base: 'draw', s: 'draws', past: 'drew', ing: 'drawing', pp: 'drawn', obj: 'a picture' },
  { base: 'swim', s: 'swims', past: 'swam', ing: 'swimming', pp: 'swum', obj: 'in the lake' }
]

function tense(r: Rng): PrepQ {
  const [subj, one] = r.pick(SUBJ)
  const v = r.pick(VERBS)
  const t = r.int(0, 3)
  const be = subj === 'We' || !one ? 'are' : 'is'
  const forms = [one ? v.s : v.base, v.past, `${be} ${v.ing}`, `will ${v.base}`]
  const marks = [r.pick(['every Saturday', 'every day', 'usually']), r.pick(['yesterday', 'last week', 'two days ago']), r.pick(['right now', 'at the moment']), r.pick(['tomorrow', 'next week'])]
  const right = forms[t]!
  const stem = t === 0 && marks[0] === 'usually' ? `${subj} usually ___ ${v.obj}.` : `${subj} ___ ${v.obj} ${marks[t]}.`
  const wrong = forms.filter((_, i) => i !== t).concat([v.ing, one ? v.base : v.s])
  const { options, answer } = choice(r, right, r.shuffle(wrong))
  return {
    topic: 'p-grammar', type: 'single', difficulty: 2, cols: 2,
    stem: same(`Choose the correct form: ${stem}`), options, answer,
    solution: same(`“${marks[t]}” points to the ${['present simple', 'past simple', 'present continuous', 'future with will'][t]}.`)
  }
}

const ARTICLES: [string, string][] = [['There is ___ apple on the table.', 'an'], ['She wants to be ___ doctor.', 'a'], ['___ sun rises in the east.', 'The'], ['I saw ___ elephant at the zoo.', 'an'], ['Can you close ___ door, please?', 'the'], ['He has ___ umbrella.', 'an'], ['We live in ___ small house.', 'a'], ['___ moon is very bright tonight.', 'The'], ['It takes ___ hour to get there.', 'an'], ['My uncle is ___ engineer.', 'an'], ['This is ___ best day of my life!', 'the'], ['She bought ___ new bicycle.', 'a']]
function article(r: Rng): PrepQ {
  const [s, a] = r.pick(ARTICLES)
  const all = s.startsWith('___') ? ['A', 'An', 'The', '— (no article)'] : ['a', 'an', 'the', '— (no article)']
  const { options, answer } = choice(r, a, all.filter(x => x !== a))
  return { topic: 'p-grammar', type: 'single', difficulty: 1, cols: 2, stem: same(`Choose the correct word: ${s}`), options, answer, solution: same(`“${a}” is correct here.`) }
}

const PREPS: [string, string][] = [['My birthday is ___ May.', 'in'], ['The lesson starts ___ 9 o’clock.', 'at'], ['We have music ___ Monday.', 'on'], ['I was born ___ 2014.', 'in'], ['The cat is sleeping ___ the sofa.', 'on'], ['We usually have dinner ___ night.', 'at'], ['It is cold ___ winter.', 'in'], ['The book is ___ the bag.', 'in'], ['He arrived ___ 15 March.', 'on'], ['The shop opens ___ noon.', 'at'], ['There are many fish ___ the river.', 'in'], ['The picture is ___ the wall.', 'on']]
function prep(r: Rng): PrepQ {
  const [s, p] = r.pick(PREPS)
  const { options, answer } = choice(r, p, ['in', 'on', 'at', 'to'].filter(x => x !== p))
  return { topic: 'p-grammar', type: 'single', difficulty: 2, cols: 2, stem: same(`Choose the correct preposition: ${s}`), options, answer, solution: same(`“${p}” is used here.`) }
}

const ADJ: [string, string, string][] = [['tall', 'taller', 'the tallest'], ['big', 'bigger', 'the biggest'], ['happy', 'happier', 'the happiest'], ['good', 'better', 'the best'], ['bad', 'worse', 'the worst'], ['beautiful', 'more beautiful', 'the most beautiful'], ['fast', 'faster', 'the fastest'], ['interesting', 'more interesting', 'the most interesting'], ['easy', 'easier', 'the easiest'], ['far', 'farther', 'the farthest']]
const THINGS = [['This river', 'that one', 'in our country'], ['My sister', 'me', 'in our family'], ['This test', 'the last one', 'of the year'], ['Today', 'yesterday', 'of the week']]
function compare(r: Rng): PrepQ {
  const [base, cmp, sup] = r.pick(ADJ)
  const [a, b, c] = r.pick(THINGS) as [string, string, string]
  const superl = r.int(0, 1) === 1
  const right = superl ? sup : cmp
  const stem = superl ? `${a} is ___ ${c}.` : `${a} is ___ than ${b}.`
  const wrong = [base, superl ? cmp : sup, `more ${base}`, `${base}est`, `most ${base}`].filter(x => x !== right)
  const { options, answer } = choice(r, right, r.shuffle(wrong))
  return { topic: 'p-grammar', type: 'single', difficulty: 2, cols: 2, stem: same(`Choose the correct form: ${stem}`), options, answer, solution: same(`${superl ? 'Superlative' : 'Comparative'} of “${base}”: ${right}.`) }
}

const PLURALS: [string, string, string[]][] = [['child', 'children', ['childs', 'childrens', 'childes']], ['mouse', 'mice', ['mouses', 'mices', 'mouse']], ['tooth', 'teeth', ['tooths', 'teeths', 'toothes']], ['box', 'boxes', ['boxs', 'boxies', 'box']], ['city', 'cities', ['citys', 'cityes', 'cityies']], ['woman', 'women', ['womans', 'womens', 'womanes']], ['knife', 'knives', ['knifes', 'knifs', 'knivs']], ['foot', 'feet', ['foots', 'feets', 'footes']], ['sheep', 'sheep', ['sheeps', 'sheepes', 'shoop']], ['potato', 'potatoes', ['potatos', 'potatoies', 'potato']]]
function plural(r: Rng): PrepQ {
  const [w, p, wrong] = r.pick(PLURALS)
  const { options, answer } = choice(r, p, wrong)
  return { topic: 'p-grammar', type: 'single', difficulty: 1, cols: 2, stem: same(`What is the plural of “${w}”?`), options, answer, solution: same(`${w} → ${p}`) }
}

const OPPOSITES: [string, string, string[]][] = [['ancient', 'modern', ['old', 'huge', 'quiet']], ['generous', 'mean', ['kind', 'rich', 'polite']], ['narrow', 'wide', ['thin', 'long', 'short']], ['brave', 'cowardly', ['strong', 'clever', 'angry']], ['arrive', 'leave', ['come', 'stay', 'reach']], ['cheap', 'expensive', ['free', 'small', 'poor']], ['empty', 'full', ['clean', 'light', 'open']], ['remember', 'forget', ['repeat', 'recall', 'notice']], ['noisy', 'quiet', ['loud', 'busy', 'happy']], ['succeed', 'fail', ['win', 'try', 'finish']], ['tidy', 'messy', ['neat', 'clean', 'small']], ['polite', 'rude', ['kind', 'quiet', 'shy']], ['dangerous', 'safe', ['risky', 'brave', 'strong']], ['borrow', 'lend', ['take', 'keep', 'buy']], ['shallow', 'deep', ['low', 'wide', 'dry']], ['victory', 'defeat', ['prize', 'game', 'goal']], ['increase', 'decrease', ['grow', 'add', 'raise']], ['asleep', 'awake', ['tired', 'lazy', 'quiet']]]
function opposite(r: Rng): PrepQ {
  const [w, o, wrong] = r.pick(OPPOSITES)
  const { options, answer } = choice(r, o, wrong)
  return { topic: 'p-vocab', type: 'single', difficulty: 2, cols: 2, stem: same(`Choose the word that is opposite in meaning to “${w}”.`), options, answer, solution: same(`${w} ↔ ${o}`) }
}

const SYNONYMS: [string, string, string[]][] = [['big', 'large', ['tiny', 'tall', 'heavy']], ['begin', 'start', ['finish', 'stop', 'open']], ['quick', 'fast', ['slow', 'early', 'loud']], ['clever', 'smart', ['strange', 'lazy', 'funny']], ['angry', 'cross', ['calm', 'tired', 'sorry']], ['shout', 'yell', ['whisper', 'sing', 'listen']], ['difficult', 'hard', ['soft', 'simple', 'long']], ['look for', 'search', ['find', 'see', 'lose']], ['glad', 'pleased', ['sad', 'bored', 'nervous']], ['correct', 'right', ['wrong', 'clear', 'fair']], ['tiny', 'very small', ['very big', 'very old', 'very fast']], ['purchase', 'buy', ['sell', 'pay', 'carry']], ['enormous', 'huge', ['little', 'heavy', 'tall']], ['silent', 'quiet', ['loud', 'empty', 'dark']], ['frightened', 'scared', ['brave', 'sleepy', 'proud']], ['repair', 'fix', ['break', 'paint', 'build']], ['ill', 'sick', ['well', 'weak', 'hungry']], ['present', 'gift', ['party', 'card', 'letter']]]
function synonym(r: Rng): PrepQ {
  const [w, s, wrong] = r.pick(SYNONYMS)
  const { options, answer } = choice(r, s, wrong)
  return { topic: 'p-vocab', type: 'single', difficulty: 2, cols: 2, stem: same(`Choose the word closest in meaning to “${w}”.`), options, answer, solution: same(`${w} = ${s}`) }
}

const ODD: [string, string[]][] = [['carrot', ['apple', 'banana', 'pear']], ['hammer', ['violin', 'guitar', 'piano']], ['July', ['Monday', 'Friday', 'Sunday']], ['kitchen', ['teacher', 'doctor', 'pilot']], ['river', ['eagle', 'owl', 'parrot']], ['shirt', ['bus', 'train', 'plane']], ['happy', ['run', 'swim', 'jump']], ['spoon', ['lion', 'tiger', 'wolf']], ['nose', ['red', 'green', 'yellow']], ['chair', ['seven', 'twelve', 'forty']], ['winter', ['cat', 'dog', 'horse']], ['bread', ['pencil', 'ruler', 'eraser']], ['teacher', ['sofa', 'table', 'bed']], ['moon', ['milk', 'juice', 'water']], ['window', ['uncle', 'aunt', 'cousin']], ['football', ['Paris', 'London', 'Tokyo']]]
function odd(r: Rng): PrepQ {
  const [o, group] = r.pick(ODD)
  const { options, answer } = choice(r, o, group)
  return { topic: 'p-vocab', type: 'single', difficulty: 1, cols: 2, stem: same(`Which word is the odd one out: ${r.shuffle([o, ...group]).join(', ')}?`), options, answer, solution: same(`${group.join(', ')} belong together; “${o}” does not.`) }
}

const QUANT: [string, string, string[]][] = [['How ___ water do you drink a day?', 'much', ['many', 'lot', 'few']], ['How ___ brothers have you got?', 'many', ['much', 'lot', 'little']], ['There isn’t ___ milk in the fridge.', 'any', ['some', 'many', 'a']], ['Would you like ___ tea?', 'some', ['any', 'many', 'a']], ['There are ___ books on the shelf.', 'some', ['any', 'much', 'a']], ['I don’t have ___ money.', 'much', ['many', 'some', 'a few']], ['There ___ a cat under the table.', 'is', ['are', 'be', 'were']], ['There ___ three cats in the garden.', 'are', ['is', 'was', 'be']]]
function quant(r: Rng): PrepQ {
  const [s, a, wrong] = r.pick(QUANT)
  const { options, answer } = choice(r, a, wrong)
  return { topic: 'p-grammar', type: 'single', difficulty: 2, cols: 2, stem: same(`Choose the correct word: ${s}`), options, answer, solution: same(`“${a}” is correct here.`) }
}

const PRON: [string, string, string[]][] = [['This is Lola. ___ is my best friend.', 'She', ['Her', 'Hers', 'He']], ['I met Aziz and gave ___ the book.', 'him', ['he', 'his', 'himself']], ['The children cleaned ___ classroom.', 'their', ['they', 'them', 'there']], ['Is this bag yours or ___?', 'mine', ['my', 'me', 'I']], ['We made the cake ___.', 'ourselves', ['us', 'our', 'ours']], ['The dog is wagging ___ tail.', 'its', ['it’s', 'it', 'his']]]
function pronoun(r: Rng): PrepQ {
  const [s, a, wrong] = r.pick(PRON)
  const { options, answer } = choice(r, a, wrong)
  return { topic: 'p-grammar', type: 'single', difficulty: 2, cols: 2, stem: same(`Choose the correct word: ${s}`), options, answer, solution: same(`“${a}” is correct here.`) }
}

const GRAMMAR = [tense, tense, tense, article, prep, compare, plural, quant, pronoun]
const VOCAB = [opposite, synonym, odd]

/** `n` distinct grammar and vocabulary items (about two grammar to one vocabulary). */
export function languageItems(r: Rng, n: number, avoid = new Set<string>()): PrepQ[] {
  const out: PrepQ[] = []
  for (let k = 0; out.length < n && k < n * 60; k++) {
    const g = out.length % 4 === 3 ? r.pick(VOCAB) : r.pick(GRAMMAR)
    const q = g(r)
    if (avoid.has(q.stem.uz)) continue
    avoid.add(q.stem.uz)
    out.push(q)
  }
  if (out.length < n) throw new Error('Not enough distinct English items')
  return out
}
