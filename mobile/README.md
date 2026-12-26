# Bötaloğim mobile app (Android and iOS)

An Expo app where children learn maths, English, German and Chinese in short exercises. It uses the same server, accounts, translations and artwork as the website.

Every screen is native; there is no web view. Two kinds of lecture content have no native player, so they open in the phone's browser (or the YouTube app): YouTube and Vimeo videos, and pages of other sites. Uploaded videos play in the app.

| | |
|---|---|
| Framework | Expo SDK 58, expo-router (`src/app`) |
| UI | [gluestack-ui v5](https://gluestack.io) components in `src/components/ui`, restyled to Bötaloğim |
| Styling | NativeWind v5 (Tailwind 4); the theme tokens are in `src/global.css` |
| Font | Onest, the same as the website |
| Artwork | `assets/img`: the mascots and school pictures from `public/img` |
| Text | The website's `i18n/locales/*.json`; the learning path's texts are in `game.*.json` there, used by both |

## Where things are

| | |
|---|---|
| The path (first tab) | `src/app/(tabs)/index.tsx`, `src/components/map` |
| Courses, a lesson, its words and exercises | `src/app/courses.tsx`, `src/app/lesson/[id]`, `src/app/exercise/[id].tsx` |
| Practising | `src/app/play/[id].tsx`; the kinds of answers are in `src/components/game` |
| A lecture | `src/app/lesson/[id]/theory.tsx`, `src/components/lesson-video.tsx`, `src/components/audio-player.tsx` |
| Mock tests (the Tests tab) | `src/app/(tabs)/tests.tsx`, `src/app/mocks` |
| Questions marked one by one; a timed test; results | `src/app/questions/[id].tsx`, `src/components/test-screen.tsx`, `src/components/result-screen.tsx` (both used by mock tests too); the kinds of questions are in `src/components/question.tsx` |
| The AI tutor | `src/app/tutor.tsx`, `src/lib/tutor.ts` |
| The questions about the learner | `src/components/about-question.tsx`, used by onboarding and the profile |
| The ranking | `src/app/(tabs)/ranking.tsx`, `src/components/podium.tsx`; the podium's sizes and colours are in `shared/look.ts` |
| Games: their cards, a round, tug of war | `src/components/arcade`, `src/app/games`, `src/lib/tug.ts`; the rules are in `shared/utils/arcade.ts` |
| Rounds and checking | `shared/utils/rounds.ts` in the repo root, used by the server and the app |
| Profile and the account | `src/app/(tabs)/profile.tsx`, `src/app/delete-account.tsx` |

- Words and sentences play their recordings from the server (`expo-audio`), never the phone's own voice, which often says foreign words wrong. One without a recording is silent and shows no listen button.
- Every screen inside a lesson has one bar, `TopBar`: a round X, the title, and at most one thing on the right (the clock). The AI tutor is a round button floating over the corner (`src/components/tutor-fab.tsx`).
- **The keyboard** is handled by `react-native-keyboard-controller` only. A screen with fields is `<Screen fields>`, or wraps what is above the keyboard in `KeyboardView`. React Native's own `KeyboardAvoidingView` is not used: on Android it added its space on top of the system's, so a gap as tall as the keyboard was left and the page jumped.
- **Sheets** (`src/components/sheet.tsx`): one at a time. To go from one to the next, change the content and `page` of the same sheet.
- Cards and fields are compact: 48–60 px high, titles on one line with an ellipsis, one line of detail under them at most. What a card leaves out is on the screen it opens.
- Formulas are drawn by `react-native-enriched-markdown`. `src/components/math-text.tsx` turns the website's text format into its Markdown, taking everything else a teacher typed literally.
- The path's sizes and colours are in `shared/look.ts`, used by the website too.
- The app may import `shared/look`, `shared/utils/rounds`, `shared/utils/path`, `shared/utils/about`, `shared/utils/audience`, `shared/utils/regions`, `shared/utils/when`, `shared/utils/given`, `shared/utils/attempts`, `shared/utils/exercises`, `shared/utils/lessons`, `shared/utils/rich-text`, `shared/utils/tutor`, and types from anywhere in `shared/utils`. `shared/utils/game` and `shared/utils/bank` pull in mathjs, which Metro cannot bundle.
- In the browser preview, uploaded lesson videos do not play: a browser cannot send the app's token with them. On a phone they do.

## Run it

Start the website's server first (`npm run dev` in the repo root). Then:

```bash
cd mobile
npm install
```

```bash
npx expo start
```

- Open it in a development build (`eas build --profile development`), or press `w` for a browser preview. Expo Go does not have the formula renderer or the keyboard module.
- After a native package is added (last: `react-native-keyboard-controller`), make a new build. An over-the-air update with such a change breaks builds made before it.
- The app calls the live site, https://math.mockmee.uz (`src/lib/api.ts`), also while developing: what you do there is real.
- `EXPO_PUBLIC_API_URL=local npx expo start` uses the Nuxt server on port 3000 of the machine that serves the bundle. Any other address works too, for example `EXPO_PUBLIC_API_URL=https://example.uz`.
- **No Telegram button on the sign-in screen?** The app shows only the ways in that its server has switched on.
  - A local server needs the Client ID and secret too (admin → Sign-in, or `TELEGRAM_CLIENT_ID` and `TELEGRAM_CLIENT_SECRET` in `.env`). In development the screen says so.
  - "Could not reach the server" shows the address the app is calling.
- The browser preview works only with a local server (`EXPO_PUBLIC_API_URL=local`): it needs CORS from localhost:8081. The dev server sends it (`server/middleware/0.app-dev-cors.ts`); production never does.

Checks:

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npx expo-doctor
```

## Signing in

There are two ways to sign in, the same as on the website. Both return an app token, which is kept in the Keychain (iOS) or Keystore (Android).

**Phone number and a code from the Telegram bot**
- The app calls `POST /api/auth/otp/start`, then `POST /api/auth/otp/verify` with `app: true`.
- The verify call returns `{ token, onboarded }`.

**Telegram**
1. The app opens `/api/app/telegram?redirect=botalogim://auth` in the system browser.
2. The site signs in with Telegram (OpenID, or the Login Widget on `/app-auth`).
3. The site sends the browser back to `botalogim://auth?code=…`, with a one-time code that expires in 2 minutes.
4. The app swaps the code for a token at `POST /api/app/token`.

**Accounts**
- A new account goes to the app's own onboarding: one question a page: a nickname and an animal, gender, date of birth, region, district, school, grade, and what to learn.
- API calls send `Authorization: Bearer <token>`.
- A token unused for 90 days stops working.
- **Sign out** (Profile → **Chiqish**, asked once more before it happens) revokes the token (`POST /api/app/logout`).

**Telegram Login Widget**
If you use the Login Widget, not OpenID, add the site's `/app-auth` page to the bot's allowed URLs.

**Older builds**
- Builds made before the native lecture, question and result screens opened the website's pages in a web view. They sign it in with `POST /api/app/web-code` and `/api/app/web`. Remove these two once nobody uses such a build.

## Account deletion (Google Play and the App Store)

Both stores require that a user can delete their account. Bötaloğim offers it in three places:

- **In the app:** Profile → **Akkauntni o‘chirish**. After a sum for adults the user types the confirm word, and the account is deleted at once.
- **On the website:** the same, Profile → **Akkauntni o‘chirish**.
- **On a public page:** `https://<your domain>/account/delete`. It explains what is deleted and lets a signed-in user delete their account. Give this URL to Google Play (Data safety → Account deletion).

What is deleted:
- the user;
- their results, attempts, progress, XP and coins;
- their AI tutor chats;
- their app tokens;
- their Telegram contact and sign-in codes.

What is kept: site visit and AI usage counts, without the user's name, as overall statistics.

The server refuses to delete the only admin.

## Build and publish (EAS)

Builds run on Expo's EAS servers. You need an Expo account and `npm i -g eas-cli`.

1. **Choose the app's identifiers.** In `app.json`, set `ios.bundleIdentifier` and `android.package`. They are now the placeholder `uz.botalogim.app`; once a build is published, they cannot change.
2. **The server address** is https://math.mockmee.uz unless a build environment names another. Skip this step, or for another server:

   ```bash
   eas env:create --environment production --name EXPO_PUBLIC_API_URL --value https://<your domain> --visibility plaintext
   ```

   Do the same for `preview`. An address set here earlier wins over the default.
3. **Link the project** to your Expo account:

   ```bash
   eas init
   ```

4. **Build.** For an Android APK to try on a phone:

   ```bash
   eas build -p android --profile preview
   ```

   For the store builds:

   ```bash
   eas build -p all --profile production
   ```

5. **Submit** to the stores:

   ```bash
   eas submit -p android
   ```

   ```bash
   eas submit -p ios
   ```

`ios/` and `android/` are generated at build time. Do not commit them.

## Before you send it for review

- **Privacy policy.** Give both stores `<site>/privacy`. Set `NUXT_PUBLIC_OPERATOR_NAME` and `NUXT_PUBLIC_CONTACT_EMAIL` on the server first, so the page says who runs the app and how to reach them. The app links to it from sign-in and the profile.
- **Data forms.** In Google Play's Data safety and Apple's App Privacy, list what onboarding asks: gender, date of birth, region, district, school and grade, tied to the account, not shared and not used for ads. Apple may object to questions that are required but not needed for the app to work (guideline 5.1.1); if it does, let learners skip them.
- **News, ads and stories.** They are made in the admin and shown in the app.
  - If you run ads (not only your own course news), declare it in Google Play's *Ads* form.
  - Both stores are strict about ads and links out of the app for children. Link to courses and pages of the app where you can, and check the store's rules for families or the Kids category before you add outside links.
- **Sign in with Apple** (App Store guideline 4.8).
  - The app offers Telegram, which is a third-party login. Apple can ask for an equivalent privacy-focused option too, usually Sign in with Apple.
  - The phone-and-code sign-in is Bötaloğim's own login, which may be enough. Apple decides this at review.
  - Be ready to add Sign in with Apple if review asks for it.
- **A demo account for review.** Reviewers cannot get a code from your Telegram bot. Before you submit, sign in once with a test phone number. Then either give the reviewers a way to get the code, or explain the sign-in in the review notes.
- **Store listing.** Prepare screenshots, an icon and descriptions in Uzbek, Russian and English.

## The path scrolls smoothly

- `src/components/map/trail.tsx` draws the units near the screen one at a time; what follows the finger (the
  stories bar) and the bobbing "Start" run on React Native's native driver.
- A step (`map/unit.tsx`) is a few plain views with ready styles. Its block, icon and stars are pictures, made
  by `npx tsx scripts/dev/path-pictures.ts` in the repository's root: run it again after changing a colour of
  the path in `shared/look.ts`, or adding an icon.
- Judge scrolling in a release build on a phone; a development build is several times slower.
