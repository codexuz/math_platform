# Store pages: Google Play and the App Store

Everything to paste or upload, in Uzbek, Russian and English.

| | Google Play | App Store |
|---|---|---|
| Name, texts | `android/<lang>/title.txt`, `short-description.txt`, `full-description.txt` | `../store.config.json` |
| Icon | `android/icon-512.png` | comes with the build (`ios/icon-1024.png` is a copy) |
| Banner | `android/<lang>/feature-graphic.png` (1024×500) | none |
| Screenshots | `android/<lang>/1-…7-….jpg` (1080×1920) | `ios/<lang>/1-…7-….jpg` (1320×2868, the 6.9-inch size; Apple scales it down for smaller iPhones) |

The app is for iPhone, not iPad (`ios.supportsTablet: false`), so the App Store asks for no iPad screenshots.

## Which language goes where

Neither store has Uzbek as a listing language.

- **App Store:** in Uzbekistan it shows only *English (U.K.)*. That is why the Uzbek texts and pictures are under `en-GB`. English is under `en-US`, Russian under `ru`.
- **Google Play:** a phone set to Uzbek gets the *default language* of the listing. Make *English (United Kingdom)* the default with the Uzbek texts, then add *English (United States)* and *Russian*.

## Before you send anything

1. **On the server**, set `NUXT_PUBLIC_OPERATOR_NAME` and `NUXT_PUBLIC_CONTACT_EMAIL` and deploy. Until then `/support` and `/privacy` show no contact, and both stores ask for one.
2. **In the admin**, publish the courses the pictures show: maths, the Presidential school course and English.
3. **Compare with a real phone.** The screens come from the app's own code with a demo learner, drawn at a phone's size (see `screens`). Before the release, look at the same screens on a real iPhone and Android phone and replace any that differ.

## Upload

**App Store.** Send a build first, then the texts and pictures together (run in `mobile`):

```bash
eas build -p ios --profile production --submit
```

```bash
eas metadata:push
```

Then fill in by hand: copyright (`<year> <your name or company>`), the contact for the reviewers, and App Privacy.

**Google Play.** Create the app in Play Console and copy the texts and pictures in. Upload the first build:

```bash
eas build -p android --profile production
```

A *personal* developer account made after 13 November 2023 needs a closed test first: at least 12 testers for 14 days in a row.

## Addresses

- Privacy policy: https://math.mockmee.uz/privacy
- Support: https://math.mockmee.uz/support
- Deleting the account (Google Play → Data safety): https://math.mockmee.uz/account/delete

## Notes for the reviewers

**App Store**

> The app is in Uzbek, Russian and English (Profile → Language). Sign in with Apple is the only way to sign in; any Apple Account works and nothing has to be set up. After the first sign-in the app asks a nickname, grade and a few profile questions. Account deletion: Profile → Delete account.

**Google Play** → App content → Sign-in details. The code for a phone number comes through a Telegram bot, which reviewers cannot use. Make a Google account for them only, sign in with it once in the app, finish the profile questions, and give its address and password there:

> Press "Continue with Google" and use this account. The app is in Uzbek, Russian and English (Profile → Language). Account deletion: Profile → Delete account.

## Privacy forms

What the app sends to the server. Nothing is sold, used for ads or for tracking across apps; it travels encrypted, and deleting the account deletes it.

| What | Google Play: Data safety | App Store: App Privacy | Why |
|---|---|---|---|
| Phone number (Android) | Personal info → Phone number | Contact Info → Phone Number, if a number was ever linked | signing in |
| Google e-mail (Android) | Personal info → Email address, Name | not used on iPhone | signing in |
| Account numbers (Telegram, Google, Apple) | Personal info → User IDs | Identifiers → User ID | signing in |
| Nickname, gender, date of birth, region, district, school, grade | Personal info → Name, Other info | Contact Info → Name, Other Data | the profile |
| Answers, results, day streak | App activity → App interactions, Other actions | Usage Data → Product Interaction | the app itself |
| Messages to the AI tutor, reports of mistakes | App activity → Other user-generated content | User Content → Other User Content | the app itself |
| A photo of a problem for the AI tutor | Photos (not kept) | User Content → Photos or Videos | the app itself |

Everything is *linked to the user*. If the AI tutor is on, OpenAI or Google Gemini gets the question, the message and the photo.

## Age and children

- **Category:** Education. **Google Play target audience:** the app is for school students, so it includes children under 13 and the Families policy applies. Do not choose only 13+ if younger students use it.
- **Age rating:** no violence, no gambling, no paid random boxes, no chat between users. Tug-of-war is played live against another learner, who sees only a nickname and an animal. If the AI tutor is on, say so where the form asks about AI.
- **The App Store's Kids category is not used:** it forbids links out of the app without a grown-up's check. Do not write "for kids" in the name or texts either; Apple keeps those words for that category.
- **Children's data is a legal question.** The app asks a child's date of birth, school and district. Ask a lawyer whether a parent has to agree first where you publish.
- **Ads.** If you run anything besides your own course news in the app (admin → Ads), declare ads in Google Play and correct the privacy policy, which says that the app has none.

## Likely questions from Apple

- **AI tutor (guideline 5.1.2):** the app must ask before it sends a learner's words or photo to an AI company. It does not ask yet. Leave the AI tutor off until it does.
- **Profile questions (5.1.1):** Apple can object to required questions the app does not need (gender, school). If it does, let learners skip them.

## Making the pictures again

`screens/<ios|android>/<lang>/` holds the plain screens. To use one from a real phone, save it there under the same name, `.png`, and delete the `.webp`; name an iPhone's `<name>.phone.png`, so that no second status bar is drawn over it. Then, in the repository's root:

```bash
npx tsx scripts/dev/store-pictures.ts
```

The headings are in that script. `tests/store.test.ts` checks the stores' limits.
