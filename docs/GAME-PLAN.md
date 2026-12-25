# 2D learning game for school children: research and plan

Written 22 Dec 2026. Status: the first version is built (the path, six games, reviews, child
profiles, admin editor; see the README). Not built: Trace, offline play, recorded audio, speaking, class
boards. The island map was replaced by a plain path of blocks, and on 25 Dec 2026 the six
picture games by plain exercises for serious learners (see *Exercises* in DESIGN.md). This page is the original proposal. Our own world, characters and games; we take
lessons from other apps, not their levels, art or names.

## 1. What the other apps do

| App | What it does (from its own listing) | Lesson for us |
|---|---|---|
| [Englify](https://apps.apple.com/uz/app/englify/id6499320034) | English only. Short lessons: translate, match pictures, listen. 4.6 from 1.8k ratings (UZ store). Plans listed from $39.99 for 3 months | Quiz screens with game rewards. Strong demand in Uzbekistan |
| [Zehnly AI](https://apps.apple.com/uz/app/id6747878184) | English only. Word Battle, 4 Pics 1 Word, Odd One Out, Flashcards, speaking scores. 4.5 from 124 ratings. One review: 10–15 minutes waiting for an opponent, lag | Real mini-games, but live matching fails when few players are online |
| [Ibrat Academy](https://apps.apple.com/us/app/ibrat-academy/id6447472950) | Weekly tasks A1–C2, leagues, streaks, star shop, speaking partners. Since 11 Dec also Math missions: number line, shading fractions, patterns | Already combines languages and maths. The closest competitor |
| [Duolingo](https://blog.duolingo.com/duolingo-energy/) | Path, streak, leagues, maths for grades 3–8. Replaced hearts, which punished mistakes, with energy; [many users object](https://www.change.org/p/duolingo-hearts-not-energy) | Never block a child from learning because of mistakes |
| [Duolingo ABC](https://apps.apple.com/us/app/learn-to-read-duolingo-abc/id1440502568) | Reading for small children. No ads, no purchases, works offline | The standard parents expect for young children |

Not checked: the Google Play pages of Englify and Ibrat, and playing the apps ourselves.

**The gap:** the three Uzbek apps mostly describe exercises with rewards around them. In a study of 58
children, a maths game where the maths *was* the game mechanic taught more than the same game with the
maths added between levels; in free time, 16 children played it about 7 times longer
([Habgood and Ainsworth, 2011](https://nottingham-repository.worktribe.com/output/23577510/motivating-children-to-learn-effectively-exploring-the-value-of-intrinsic-integration-in-educational-games)).
The samples are small and [later results are mixed](https://eprints.whiterose.ac.uk/id/eprint/189921/),
so we test it with our own students.

## 2. The game

**Rule one: the learning is the move.** To cross a river of 3/4 m you lay planks of 1/2 and 1/4. You do
not answer a question and then watch a bridge appear.

**World.** Mathmee's mascot restores a grey island world. Each island is a topic, and each level brings
back colour, a building or an animal. The child's progress is something they can see. Maths and every
language are separate archipelagos on one map, with one character, one coin purse and one streak.

**A session (3–5 minutes).** Two review rounds → one new idea, shown not explained → three game rounds,
getting harder → a reward placed on the island.

**Mistakes.** The object reacts (the plank is too short and falls), a hint appears, and the child tries
again. No lives, no energy, no waiting. A missed item returns later in the session and in later days.

### Six game templates, one engine

A template is code. A level is only data, so a new language or topic needs content, not a new game.

| Template | Move | Maths | Language |
|---|---|---|---|
| **Build** | Drag pieces to fill a gap | Sums, fractions, area | Put words in order to make a sentence |
| **Catch** | Tap drifting things that fit the rule | Multiples, primes, equal values | Hear a word, catch the picture |
| **Sort** | Drag into the right house | Shapes, even/odd, units | der/die/das, a/an, Chinese measure words |
| **Place** | Put it in the right position | Number line, coordinates, clock | Prepositions: under, behind, next to |
| **Balance** | Change both sides until level | Equations, comparing | Match meaning on both sides |
| **Trace** | Draw with a finger | Digits, angles, symmetry | Letters, Chinese strokes and tones |

### By age

| | Grades 1–2 | Grades 3–5 | Grades 6–8 |
|---|---|---|---|
| Instructions | Voice and picture, no reading | Short text and voice | Text |
| Time limit | None | Optional | Optional, for contests |
| Look | Big targets, story | Collecting and building | Faster, daily challenge, duels |

### What brings children back

Keep: the visible island, a streak with freezes, three daily tasks, the class or friends' board.
Avoid: a public ranking with real names for young children, random paid boxes, "your friend is sad"
messages. Duels fall back to a clearly labelled bot after 12 seconds, as our contests already do.

## 3. Languages

| Order | Language | What is special |
|---|---|---|
| 1 | English | Largest demand; the platform already has English topics |
| 2 | German | Articles, cases, word order: suit Sort and Build |
| 3 | Chinese | Needs Trace, pinyin and tones: the most new work |
| Later | Russian, Korean, French, Arabic | Content, plus right-to-left layout for Arabic |

Official reporting counts a second foreign language in only
[60 schools](https://gov.uz/en/toshvil/news/view/168195) so far, so English comes first and German and
Chinese wait until the English games hold children's attention.

- **Content:** one shared list of *concepts* (picture + meaning), and per language the word, article or
  measure word, example and audio. One picture then serves every language.
- **Audio:** recorded by a native speaker, or generated once, checked by a teacher and stored.
- **Review:** spaced repetition with [ts-fsrs](https://github.com/open-spaced-repetition) (MIT).
  Spaced practice beat massed practice in a [meta-analysis of 29 studies](https://link.springer.com/10.1007/s10648-020-09572-8).
- **Chinese strokes:** Hanzi Writer's code is MIT, but its [stroke data](https://hanziwriter.org/license.html)
  has its own Arphic licence. Get that read before we sell anything built on it.
- **Speaking:** later. It means recording children's voices, which needs a parent's consent.

## 4. How to build it

**Inside the existing Expo app**, native, not in the web view.

- **Phase 1 uses Reanimated and Gesture Handler**, already installed. On a Moto G8 Plus, Reanimated took
  [11.9 ms of a 16.7 ms frame for 50 moving views](https://expo.dev/blog/the-real-cost-of-react-native-animations-benchmarking-every-approach),
  so a round keeps to about 20 moving objects.
- **Add Skia only where needed**: Trace, and the map if it is slow. On cheap Android phones a default
  Skia canvas [dropped most frames](https://margelo.com/blog/profiling-skia-reanimated-low-end-android)
  until it was made opaque.
- **Not Phaser in a WebView** (one author estimates [5–10× slower](https://dev.to/grzott/the-react-native-game-engine-gap-in-2026-rnge-skia-phaser-in-webview-expo-gl-55hp)
  on Android) and **not Unity**: it would be a second app and a second set of accounts and rewards.
- **New parts:** sound (`expo-audio`), levels downloaded for offline play, results sent when online.
- **Low-end test phone:** a real Android phone under $100, in a release build, from the first week.

**Server.** Already there: accounts, XP, coins, streaks, daily tasks, duels, media storage, admin, maths
generators. New:

| Table | Holds |
|---|---|
| `children` | Child profiles under a parent's account: nickname, grade, avatar |
| `concepts`, `words` | Pictures and meanings; the word and audio in each language |
| `islands`, `levels` | The map; template, difficulty and data for each level |
| `level_results` | Stars, time and every attempt, for finding hard levels |
| `reviews` | When each child should see each word or skill again |

Admin gets a level editor with a live preview, and AI drafts levels that a teacher approves.

## 5. Children: rules that change the product

- **Accounts.** Many small children have no phone number or Telegram. A parent signs in and adds child
  profiles; the child only taps an avatar.
- **Google Play** ([Families policy](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)):
  only certified ad SDKs, no personalised ads, no device identifiers from children, adult control of
  social features. A mixed audience needs a neutral age screen.
- **Apple** ([guidelines 1.3 and 5.1.4](https://developer.apple.com/app-store/review/guidelines/)): the
  Kids Category should have no third-party ads or analytics, and links and purchases sit behind a
  parental gate. An app outside that category must not say it is mainly for children.
- **So:** no ads in the games, nicknames only, no open chat, the AI tutor off by default for young
  children, and a privacy policy (still missing).

This is a reading of the store pages, not legal advice.

## 6. Steps

1. **Test the idea.** Three templates (Build, Catch, Sort), 10 levels each: fractions and
   multiplication, and 60 English words. One island. Try it with 10–15 children in grades 3–5.
2. **Make it a habit.** Map with progress, review schedule, sound, child profiles, offline play.
3. **Grow.** Place and Balance; admin level editor; English to about 600 words; maths for grades 1–8.
4. **German,** then **Chinese** with Trace.
5. **Later:** class boards for teachers, weekly report to parents on Telegram, speaking.

**Go on after step 1 only if** most children start another round without being asked, they do better on
a short paper test afterwards than before, and the game stays smooth on the cheap phone. If not, change
the games before making more content.

## 7. Decisions needed

1. **One app or two?** Proposal: a Games tab in Mathmee now. If it becomes a product for grades 1–4,
   split it into its own children's app, because the store rules would otherwise bind the exam app too.
2. **Ages first?** Proposal: grades 3–5. They read, and Mathmee already starts at grade 3.
3. **Who checks content?** A teacher for each language, and a native speaker for audio.
4. **Name.** "Mathmee" says maths. Languages may need a wider name later.
