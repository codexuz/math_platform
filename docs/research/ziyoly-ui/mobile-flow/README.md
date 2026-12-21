# Ziyoly Mobile App UX Flow Reference (`Android v2.3.2`)

Extracted on 20 Dec 2026 from two sequential Android mobile screen recordings (`SVID_20261220_105026_1.mp4` and `SVID_20261220_152017_1.mp4`), curated to remove mid-transition ghost frames, duplicates, OS share sheets, and notification shades, and compressed into `590×1280` WebP (`quality=76, method=6`). Account owner name and phone number are blurred on header/profile/lobby frames.

- **Machine-readable index:** [`flow-manifest.json`](flow-manifest.json)
- **Compression:** `229.2 MB` MP4 → **`2.81 MB`** across **127** `.webp` keyframes (**81.6× smaller**, ~21.6 KB avg per screen)
  - [`flow-01/`](flow-01/): **61** screens (`105.3 MB` → `1.29 MB`, 04:01 video) — Onboarding, Auth, Home, Notifications, Coins, Streaks, Stories, Profile, Settings, Shop, Contests, Battles & Mini-Games
  - [`flow-02/`](flow-02/): **66** screens (`123.9 MB` → `1.52 MB`, 04:54 video) — Grade 0 & Grade 9 Lessons, AI Mentor, Scratchpad, Video Hints, 1-Year Free Grant, Premium Checkout, News Feed, Learn Tracks, Real-Time Diagnostic, Mock Exams & Free-Tier Profile

---

## Visual System & Mobile Primitives

- **Canvas & Surfaces:** Clean `#FFFFFF` primary canvas with hairline `#ECEEF2` bordered cards (`borderRadius: 16–24`), pastel feature banners (sky blue `#00A8FF`, warm orange `#FF8A1E`, lime `#8CD629`, lilac `#A76DFB`, soft yellow `#FFD500`), and full-bleed color overlays for stories and matchmaking.
- **Primary Action Language:** Full-width rounded pill/rectangle CTAs (`borderRadius: 14–16`) in Ziyoly lime green (`#88D62A`) for progression/confirmations, electric sky blue (`#0099FF`) or cyan-to-violet gradients for Premium upgrades, coral red (`#EF5350`) for error feedback, and soft neutral gray (`#F3F4F6`) for secondary/disabled actions.
- **Navigation Shell:** 5-tab bottom bar (`Asosiy`, `O'rganish`, `Chat`, `Musobaqa`, `Profil`) with a tinted rounded square highlight matching each tab's semantic accent (lime for Home, yellow for Learn, green for Chat, blue for Contest, coral-pink for Profile).
- **Chapter Accordion Timeline:** Color-coded collapsible chapter headers (`1-dars | 16 ko'nikmalar`) expanding into a vertical left-rail timeline of topic nodes, circular progress ring (`37%`), and inline `Boshlash` / `Davom etish` CTA pill.
- **Lesson & Diagnostic Chrome:** Top bar with close (`×`), green progress bar + streak badge (`ketma-ket!`), countdown/elapsed timer, `Videoni ko'rish` pill, and report (`i`) icon; bottom floating **AI Mentor** (left) and **Drawing Scratchpad** (right) FABs; custom on-screen math keypad (digits + fraction/interval symbols) for free-input algebra questions.
- **Monetization & Conversion Patterns:** Soft blurred-card paywall on Free-tier Profile (`Bepul` vs `PREMIUM`), hard crown gate inside Real-Time Diagnostic, 4-step 1-Year Free Grant wizard, legal consent sheets (`Ommaviy oferta` / `Maxfiylik siyosati`) that unlock the accept CTA only after scrolling to the bottom, and native Uzbek payment providers (`Uzum Bank`, `Payme`, `Click`).

---

## Flow 1 (`flow-01/`): Onboarding → Home → Coins & Streaks → Stories → Profile & Shop → Battles → Games

### Flow Choreography
1. **Onboarding & Auth (`01`–`08`):** Mascot splash (`Boshladik!`) → illustrated language picker (`O'zbek tili / Русский / English`) → multi-method login (`+998` phone SMS/Telegram OTP, Telegram OAuth, password, email) → Telegram OAuth handoff & progress loader → graduate welcome screen.
2. **Home & Notifications (`09`–`15`, `27`):** Push opt-in modal over dimmed Home → Home dashboard (stories row, `0-sinf` individual plan hero, 1-year free grant banner, scrolled `ZIYOLY PREMIUM` & `Yangiliklar` cards) → 3-tab `Xabarnomalar` (`O'qilmagan / O'qilgan / Arxiv`) with centered promo dialog, slide-up action sheet, and illustrated empty state.
3. **Coins, Streaks & Achievements (`16`–`21`):** `Z Coin tarixi` ledger → color-coded `Coin olish usullari` reward schedule (`+10` to `+500`) → `Haftalik faollik` 7-day strip → `Yutuqlar` badge shelves expanding into `Kunlik davomiylik` (`1 kun`–`365 kun`) and `Bajarilgan mashqlar` (`10`–`1M`) grids.
4. **Full-Bleed Stories (`22`–`26`):** `Oy a'lochisi` spotlight → 3-tier monthly leaderboard podiums (`MAKTAB` purple, `TUMAN` blue, `VILOYAT` green) → student grade-jump case study (`3-sinf >>> 6-sinf`).
5. **Profile, Settings & Coin Shop (`28`–`37`):** Premium-trial Profile header (`Zcoin/Tcoin`, `1 kun` gold streak banner, accuracy, `Do'kon`, `Sertifikat`, `Diagnostika`) → `Sozlamalar` (theme 3-way pill `Yorug' / Qorong'i / Tizim`, focus mode, 10-mascot custom `Ilova ikonkasi` picker) → `Do'konni tanlang` bottom sheet (`Asosiy do'kon` vs `Tcoin do'koni`) → 2-column physical prize shop & empty orders → scrolled Profile weekly line chart & `85%` accuracy donut.
6. **Contests, Battles & Matchmaking (`38`–`53`):** `Musobaqa` hub (`Reyting`, `Musobaqa`, `O'yinlar`, `Imtihon`, dark astronaut `Kunlik sinov`) → Battle hub bento (`Tasodifiy`, `Guruh`, `Pin kod orqali`) → Random battle wizard (mode → difficulty → duration → live green orbiting radar) → Group battle 5-step wizard (mode → subject → topic → custom minutes → max players → 6-digit PIN `Kutish xonasi` lobby) → active resumable lobbies, PIN join keypad, and delete confirmation sheet.
7. **Mini-Games Hub (`54`–`61`):** `Qiziqarli o'yinlar` (`Matematik o'yinlar` vs `Ingliz tili o'yinlari`) → 5 English games (`Yashirin so'z` Hangman, `So'z tartiblash` Unscramble + win state, `Kartochka mosligi` 3×4 memory grid, `Ta'rif dueli` A–D quiz, `So'zli loto`) → 7 Math games catalogue.

### Flow 1 Screen Index

| # | File | Time | Section | Description |
|---:|---|---|---|---|
| 01 | [`01-splash.webp`](flow-01/01-splash.webp) | 00:00.7 | Onboarding & Auth | Splash / Welcome screen |
| 02 | [`02-language-picker.webp`](flow-01/02-language-picker.webp) | 00:04.0 | Onboarding & Auth | Learning language picker (Uz / Ru / En) |
| 03 | [`03-login.webp`](flow-01/03-login.webp) | 00:05.3 | Onboarding & Auth | Login with phone, SMS/Telegram OTP, password |
| 04 | [`04-login-keyboard.webp`](flow-01/04-login-keyboard.webp) | 00:07.7 | Onboarding & Auth | Login phone input focused with keypad |
| 05 | [`05-telegram-auth-loading.webp`](flow-01/05-telegram-auth-loading.webp) | 00:20.3 | Onboarding & Auth | Telegram sign-in progress loader |
| 06 | [`06-telegram-oauth-prompt.webp`](flow-01/06-telegram-oauth-prompt.webp) | 00:21.3 | Onboarding & Auth | Telegram OAuth consent prompt |
| 07 | [`07-telegram-oauth-open.webp`](flow-01/07-telegram-oauth-open.webp) | 00:23.7 | Onboarding & Auth | Telegram OAuth handoff to Telegram app |
| 08 | [`08-auth-complete.webp`](flow-01/08-auth-complete.webp) | 00:30.0 | Onboarding & Auth | Welcome completion screen after sign-in |
| 09 | [`09-push-permission-modal.webp`](flow-01/09-push-permission-modal.webp) | 00:34.3 | Home & Notifications | Push notifications opt-in modal over Home |
| 10 | [`10-home-top.webp`](flow-01/10-home-top.webp) | 00:38.0 | Home & Notifications | Home dashboard: stories, 0-grade plan, grant |
| 11 | [`11-notifications-unread.webp`](flow-01/11-notifications-unread.webp) | 00:40.7 | Home & Notifications | Notifications inbox: Unread tab |
| 12 | [`12-notification-promo-modal.webp`](flow-01/12-notification-promo-modal.webp) | 00:42.0 | Home & Notifications | Notification promo discount dialog (30% off) |
| 13 | [`13-notification-action-sheet.webp`](flow-01/13-notification-action-sheet.webp) | 00:44.0 | Home & Notifications | Notification detail bottom sheet |
| 14 | [`14-notifications-read.webp`](flow-01/14-notifications-read.webp) | 00:49.0 | Home & Notifications | Notifications inbox: Read tab |
| 15 | [`15-notifications-archive-empty.webp`](flow-01/15-notifications-archive-empty.webp) | 00:51.7 | Home & Notifications | Notifications Archive empty state |
| 16 | [`16-zcoin-history.webp`](flow-01/16-zcoin-history.webp) | 00:54.0 | Coins & Streaks | Z Coin transaction history |
| 17 | [`17-coin-earn-methods.webp`](flow-01/17-coin-earn-methods.webp) | 00:56.0 | Coins & Streaks | How to earn Z Coins reward schedule |
| 18 | [`18-weekly-activity-streak.webp`](flow-01/18-weekly-activity-streak.webp) | 01:00.7 | Coins & Streaks | Weekly activity strip and streak counter |
| 19 | [`19-achievements-overview.webp`](flow-01/19-achievements-overview.webp) | 01:06.7 | Coins & Streaks | Achievements overview: streaks & solved tiers |
| 20 | [`20-badges-daily-streak.webp`](flow-01/20-badges-daily-streak.webp) | 01:09.0 | Coins & Streaks | Daily streak badges grid (1 to 365 days) |
| 21 | [`21-badges-solved-exercises.webp`](flow-01/21-badges-solved-exercises.webp) | 01:11.0 | Coins & Streaks | Solved exercises badges grid (10 to 1M) |
| 22 | [`22-story-student-of-month.webp`](flow-01/22-story-student-of-month.webp) | 01:19.0 | Stories | Story viewer: Student of the month |
| 23 | [`23-story-ranking-school.webp`](flow-01/23-story-ranking-school.webp) | 01:21.3 | Stories | Story viewer: Top schools podium leaderboard |
| 24 | [`24-story-ranking-district.webp`](flow-01/24-story-ranking-district.webp) | 01:23.0 | Stories | Story viewer: Top districts podium leaderboard |
| 25 | [`25-story-ranking-region.webp`](flow-01/25-story-ranking-region.webp) | 01:24.3 | Stories | Story viewer: Top regions podium leaderboard |
| 26 | [`26-story-student-result.webp`](flow-01/26-story-student-result.webp) | 01:25.7 | Stories | Story viewer: Student grade-jump case study |
| 27 | [`27-home-scrolled.webp`](flow-01/27-home-scrolled.webp) | 01:30.0 | Home & Notifications | Home scrolled: Grant quota, Premium, News |
| 28 | [`28-profile-premium-top.webp`](flow-01/28-profile-premium-top.webp) | 01:34.0 | Profile & Settings | Profile tab (Premium trial): coins, streak, shop |
| 29 | [`29-settings-top.webp`](flow-01/29-settings-top.webp) | 01:39.7 | Profile & Settings | Settings: Premium status, saved, sound, focus |
| 30 | [`30-settings-scrolled.webp`](flow-01/30-settings-scrolled.webp) | 01:43.0 | Profile & Settings | Settings: theme toggle, app icon, about, logout |
| 31 | [`31-app-icon-picker.webp`](flow-01/31-app-icon-picker.webp) | 01:45.0 | Profile & Settings | Custom launcher app icon picker (10 mascots) |
| 32 | [`32-shop-selector-sheet.webp`](flow-01/32-shop-selector-sheet.webp) | 01:49.0 | Coin Shop | Shop picker bottom sheet (Zcoin vs Tcoin) |
| 33 | [`33-shop-home.webp`](flow-01/33-shop-home.webp) | 01:51.3 | Coin Shop | Coin shop: search, categories, popular items |
| 34 | [`34-shop-products-grid.webp`](flow-01/34-shop-products-grid.webp) | 01:54.3 | Coin Shop | Coin shop scrolled 2-column product grid |
| 35 | [`35-shop-orders-empty.webp`](flow-01/35-shop-orders-empty.webp) | 01:59.3 | Coin Shop | My orders empty state (Active / All tabs) |
| 36 | [`36-profile-weekly-chart.webp`](flow-01/36-profile-weekly-chart.webp) | 02:06.7 | Profile & Settings | Profile scrolled: Weekly mastery line chart |
| 37 | [`37-profile-accuracy-badges.webp`](flow-01/37-profile-accuracy-badges.webp) | 02:08.7 | Profile & Settings | Profile scrolled: Accuracy donut & achievements |
| 38 | [`38-contest-hub-top.webp`](flow-01/38-contest-hub-top.webp) | 02:18.7 | Contests & Battles | Contest tab: Ranking, Battle, Games, Exams |
| 39 | [`39-contest-hub-scrolled.webp`](flow-01/39-contest-hub-scrolled.webp) | 02:21.0 | Contests & Battles | Contest tab scrolled: Games, Exams, Daily |
| 40 | [`40-battle-hub-empty.webp`](flow-01/40-battle-hub-empty.webp) | 02:23.7 | Contests & Battles | Battle hub: Random, Group, PIN + empty history |
| 41 | [`41-battle-random-mode.webp`](flow-01/41-battle-random-mode.webp) | 02:26.0 | Contests & Battles | Random battle setup: By level vs By topic |
| 42 | [`42-battle-random-level.webp`](flow-01/42-battle-random-level.webp) | 02:27.7 | Contests & Battles | Random battle setup: Difficulty level picker |
| 43 | [`43-battle-random-duration.webp`](flow-01/43-battle-random-duration.webp) | 02:28.7 | Contests & Battles | Random battle setup: Match duration picker |
| 44 | [`44-battle-matchmaking-radar.webp`](flow-01/44-battle-matchmaking-radar.webp) | 02:30.7 | Contests & Battles | Live matchmaking radar searching for opponent |
| 45 | [`45-battle-group-mode.webp`](flow-01/45-battle-group-mode.webp) | 02:40.3 | Contests & Battles | Group battle setup: By level vs By topic |
| 46 | [`46-battle-group-subject.webp`](flow-01/46-battle-group-subject.webp) | 02:43.7 | Contests & Battles | Group battle setup: Subject picker (step 1/5) |
| 47 | [`47-battle-group-topic.webp`](flow-01/47-battle-group-topic.webp) | 02:48.0 | Contests & Battles | Group battle setup: Topic list (step 2/5) |
| 48 | [`48-battle-group-custom-time.webp`](flow-01/48-battle-group-custom-time.webp) | 02:50.0 | Contests & Battles | Group battle setup: Custom minutes keypad |
| 49 | [`49-battle-group-max-players.webp`](flow-01/49-battle-group-max-players.webp) | 02:54.3 | Contests & Battles | Group battle setup: Max participants (step 4/5) |
| 50 | [`50-battle-waiting-room.webp`](flow-01/50-battle-waiting-room.webp) | 02:55.3 | Contests & Battles | Group battle lobby with 6-digit PIN & roster |
| 51 | [`51-battle-hub-active-rooms.webp`](flow-01/51-battle-hub-active-rooms.webp) | 03:02.3 | Contests & Battles | Battle hub showing active resumable lobbies |
| 52 | [`52-battle-join-pin.webp`](flow-01/52-battle-join-pin.webp) | 03:04.3 | Contests & Battles | Join battle by 6-digit PIN code keypad |
| 53 | [`53-battle-delete-confirm.webp`](flow-01/53-battle-delete-confirm.webp) | 03:18.0 | Contests & Battles | Delete battle confirmation bottom sheet |
| 54 | [`54-games-category-picker.webp`](flow-01/54-games-category-picker.webp) | 03:21.7 | Mini-Games | Fun games picker: Math vs English games |
| 55 | [`55-games-language-list.webp`](flow-01/55-games-language-list.webp) | 03:23.3 | Mini-Games | English mini-games catalogue (5 games) |
| 56 | [`56-game-hangman.webp`](flow-01/56-game-hangman.webp) | 03:24.7 | Mini-Games | Language game: Hangman (`Yashirin so'z`) |
| 57 | [`57-game-word-unscramble.webp`](flow-01/57-game-word-unscramble.webp) | 03:28.3 | Mini-Games | Language game: Word unscramble prompt |
| 58 | [`58-game-word-unscramble-win.webp`](flow-01/58-game-word-unscramble-win.webp) | 03:45.3 | Mini-Games | Language game: Word unscramble correct state |
| 59 | [`59-game-flashcard-match.webp`](flow-01/59-game-flashcard-match.webp) | 03:48.7 | Mini-Games | Language game: Flashcard memory grid (0/6) |
| 60 | [`60-game-definition-duel.webp`](flow-01/60-game-definition-duel.webp) | 03:50.7 | Mini-Games | Language game: Definition duel (A–D choices) |
| 61 | [`61-games-math-list.webp`](flow-01/61-games-math-list.webp) | 03:57.0 | Mini-Games | Math mini-games catalogue (7 games) |

---

## Flow 2 (`flow-02/`): Interactive Lessons → Grant & Premium Checkout → News → Learn & Grade 9 → Diagnostic → Mock Exams → Free Profile

### Flow Choreography
1. **Course Chapter Path & Multi-Modal Lesson (`01`–`16`):** `0-sinf` color-coded chapter accordions & diagnostic tab → lesson loading → image-option & TTS-enabled questions → auto-advancing correct celebration screens (laptop & superhero mascot variants) → in-lesson **Ziyoly AI Mentor** Socratic chat overlay, expandable **Scratchpad** drawing dock, blurred-backdrop **YouTube video hint modal**, question **Report modal** (`Izoh bildirish`), and green **Streak Toast** (`Barakalla!`) → updated `37%` chapter progress ring.
2. **1-Year Free Education Grant (`17`–`20`):** `Bepul kurs` intro with monthly quota (`215 / 500`) → `Ariza` step 1/3 family eligibility radio list + referral share card → step 2/3 PDF/image document upload dropzone.
3. **Premium Paywall & Local Payment Checkout (`21`–`29`):** `ZIYOLY PREMIUM` benefits screen → 4-tier duration picker (`1 / 2 / 6 / 12 oylik`) → checkout summary with promo code & mandatory legal gates (`Ommaviy oferta` & `Maxfiylik siyosati` scroll-to-unlock sheets) → `To'lov usullari` (`Uzum Bank`, `Payme`, `Click`) → external `payme.uz` receipt.
4. **News Video Feed (`30`–`33`):** Verified `Ziyoly.uz` news posts with inline video, fullscreen lightbox, portrait student testimonials, and `Arxivga o'tish` CTA.
5. **Learn Tab & Grade 9 Algebra (`34`–`44`):** `O'rganish` continue card (`37%`) + horizontal subject switcher (`Matematika`, `Mantiqiy matematika`, `Prezident maktablariga tayyorlov`, `Ingliz tili`, `Abituriyent`) → 3×4 `0-sinf`..`11-sinf` grid → `9-sinf` quadratic function path → LaTeX equation MCQ → wrong-answer encouragement screen with `Yordam kerakmi?` pill → inline red/green worked step-by-step `Tushuntirish` solution.
6. **Real-Time Adaptive Diagnostic (`45`–`53`):** Inequality system with `Men buni hali bilmayman` skip & custom fraction/interval **Math Keypad** → 2×2 coordinate pair grid → `Sizning Real-Vaqtdagi natijalaringiz` bottom sheet & `Real-vaqt bilim tahlilchisi` → radical MCQ, coral wrong toast, inline `x = [ ]` blank → hard `Premium orqali ochiladi` crown paywall gate.
7. **AI Mentor Tab, Exams, Number Memory & Free-Tier Profile (`54`–`66`):** Persistent `Chat` tab with proactive AI banner (`1 soatga ko'rsatilmasin`) → ranked Contest hub (`4855-o'rin`) → `Imtihon` (`Testlar` free catalogue + 5-step `Mock imtihonlar` wizard for IELTS/SAT/Multilevel with offline/online & per-module pricing) → `Sonlarni eslab qolish` 4-step game loop (`3` → `98` → input → `To'g'ri!`) → Free-tier `Bepul` Profile with blurred Coin/Accuracy/Weekly chart paywall lock.

### Flow 2 Screen Index

| # | File | Time | Section | Description |
|---:|---|---|---|---|
| 01 | [`01-grade0-chapter1-open.webp`](flow-02/01-grade0-chapter1-open.webp) | 00:02.1 | Course Path & Lesson | Grade 0 chapters: Chapter 1 expanded timeline |
| 02 | [`02-grade0-chapter2-open.webp`](flow-02/02-grade0-chapter2-open.webp) | 00:04.1 | Course Path & Lesson | Grade 0 chapters: Chapter 2 expanded timeline |
| 03 | [`03-grade0-chapters-stacked.webp`](flow-02/03-grade0-chapters-stacked.webp) | 00:08.1 | Course Path & Lesson | Grade 0 multi-color chapter accordion stack |
| 04 | [`04-grade0-diagnostic-tab.webp`](flow-02/04-grade0-diagnostic-tab.webp) | 00:25.2 | Course Path & Lesson | Grade 0 course Diagnostic tab entry |
| 05 | [`05-lesson-loading.webp`](flow-02/05-lesson-loading.webp) | 00:28.7 | Course Path & Lesson | Lesson preparation loading screen |
| 06 | [`06-lesson-q1-image-choices.webp`](flow-02/06-lesson-q1-image-choices.webp) | 00:30.4 | Course Path & Lesson | Lesson Q1: TTS prompt + 4 image option cards |
| 07 | [`07-lesson-correct-laptop.webp`](flow-02/07-lesson-correct-laptop.webp) | 00:36.3 | Course Path & Lesson | Correct answer celebration (laptop mascot) |
| 08 | [`08-lesson-q2-audio-choices.webp`](flow-02/08-lesson-q2-audio-choices.webp) | 00:38.7 | Course Path & Lesson | Lesson Q2: image prompt + TTS text choices |
| 09 | [`09-lesson-ai-mentor-overlay.webp`](flow-02/09-lesson-ai-mentor-overlay.webp) | 00:40.7 | Course Path & Lesson | In-lesson Ziyoly AI Mentor Socratic chat |
| 10 | [`10-lesson-scratchpad-dock.webp`](flow-02/10-lesson-scratchpad-dock.webp) | 00:44.4 | Course Path & Lesson | In-lesson drawing scratchpad toolbar |
| 11 | [`11-lesson-video-hint-modal.webp`](flow-02/11-lesson-video-hint-modal.webp) | 00:52.0 | Course Path & Lesson | In-lesson inline YouTube explanation modal |
| 12 | [`12-lesson-report-modal.webp`](flow-02/12-lesson-report-modal.webp) | 01:03.3 | Course Path & Lesson | Report question issue feedback modal |
| 13 | [`13-lesson-correct-superhero.webp`](flow-02/13-lesson-correct-superhero.webp) | 01:09.7 | Course Path & Lesson | Correct answer celebration (superhero mascot) |
| 14 | [`14-lesson-q3-bird-choices.webp`](flow-02/14-lesson-q3-bird-choices.webp) | 01:10.7 | Course Path & Lesson | Lesson Q3: 20% progress + image options |
| 15 | [`15-lesson-streak-toast.webp`](flow-02/15-lesson-streak-toast.webp) | 01:18.7 | Course Path & Lesson | Combo streak toast overlay (`Barakalla!`) |
| 16 | [`16-grade0-chapter-progress.webp`](flow-02/16-grade0-chapter-progress.webp) | 01:24.3 | Course Path & Lesson | Course path updated with 37% ring & Resume CTA |
| 17 | [`17-grant-intro.webp`](flow-02/17-grant-intro.webp) | 01:30.3 | Free Grant Flow | 1-year free education grant intro (step 1/4) |
| 18 | [`18-grant-eligibility-list.webp`](flow-02/18-grant-eligibility-list.webp) | 01:34.0 | Free Grant Flow | Grant application: family category picker (1/3) |
| 19 | [`19-grant-eligibility-selected.webp`](flow-02/19-grant-eligibility-selected.webp) | 01:38.0 | Free Grant Flow | Grant application: selected category & share |
| 20 | [`20-grant-document-upload.webp`](flow-02/20-grant-document-upload.webp) | 01:41.3 | Free Grant Flow | Grant application: PDF/image upload (step 2/3) |
| 21 | [`21-premium-paywall-intro.webp`](flow-02/21-premium-paywall-intro.webp) | 01:48.3 | Premium & Checkout | Ziyoly Premium benefits paywall |
| 22 | [`22-premium-plan-picker.webp`](flow-02/22-premium-plan-picker.webp) | 01:51.7 | Premium & Checkout | Subscription duration picker (1/2/6/12 months) |
| 23 | [`23-premium-checkout-summary.webp`](flow-02/23-premium-checkout-summary.webp) | 01:57.3 | Premium & Checkout | Checkout summary, promo code & legal checkboxes |
| 24 | [`24-legal-public-offer-top.webp`](flow-02/24-legal-public-offer-top.webp) | 01:59.3 | Premium & Checkout | Public Offer legal sheet (CTA locked at top) |
| 25 | [`25-legal-public-offer-bottom.webp`](flow-02/25-legal-public-offer-bottom.webp) | 02:03.7 | Premium & Checkout | Public Offer scrolled to end (CTA enabled) |
| 26 | [`26-legal-privacy-policy.webp`](flow-02/26-legal-privacy-policy.webp) | 02:05.7 | Premium & Checkout | Privacy Policy legal sheet |
| 27 | [`27-premium-checkout-ready.webp`](flow-02/27-premium-checkout-ready.webp) | 02:08.3 | Premium & Checkout | Checkout with both legal consents checked |
| 28 | [`28-payment-methods.webp`](flow-02/28-payment-methods.webp) | 02:09.3 | Premium & Checkout | Payment provider picker: Uzum, Payme, Click |
| 29 | [`29-payme-external-receipt.webp`](flow-02/29-payme-external-receipt.webp) | 02:13.7 | Premium & Checkout | Payme web checkout receipt inside browser |
| 30 | [`30-news-feed-tv-video.webp`](flow-02/30-news-feed-tv-video.webp) | 02:20.7 | News Feed | News feed: TV broadcast video post |
| 31 | [`31-news-video-fullscreen.webp`](flow-02/31-news-video-fullscreen.webp) | 02:23.3 | News Feed | News feed: fullscreen video lightbox |
| 32 | [`32-news-feed-student-story.webp`](flow-02/32-news-feed-student-story.webp) | 02:26.0 | News Feed | News feed: portrait student testimonial video |
| 33 | [`33-news-feed-archive-cta.webp`](flow-02/33-news-feed-archive-cta.webp) | 02:37.7 | News Feed | News feed bottom with Go to Archive CTA |
| 34 | [`34-learn-tab-math-continue.webp`](flow-02/34-learn-tab-math-continue.webp) | 02:40.7 | Learn Tab & Grade 9 | Learn tab: Continue card & subject switcher |
| 35 | [`35-learn-tab-abituriyent.webp`](flow-02/35-learn-tab-abituriyent.webp) | 02:45.3 | Learn Tab & Grade 9 | Learn tab: Abituriyent tracks (3 subjects) |
| 36 | [`36-learn-tab-pm-prep.webp`](flow-02/36-learn-tab-pm-prep.webp) | 02:48.7 | Learn Tab & Grade 9 | Learn tab: Presidential school prep tracks |
| 37 | [`37-learn-tab-english.webp`](flow-02/37-learn-tab-english.webp) | 02:52.3 | Learn Tab & Grade 9 | Learn tab: English levels (Beginner–Interm.) |
| 38 | [`38-learn-tab-logic-math.webp`](flow-02/38-learn-tab-logic-math.webp) | 02:54.0 | Learn Tab & Grade 9 | Learn tab: Logic math track |
| 39 | [`39-learn-tab-grades-grid.webp`](flow-02/39-learn-tab-grades-grid.webp) | 02:58.0 | Learn Tab & Grade 9 | Learn tab: Math grades 0–11 3×4 icon grid |
| 40 | [`40-grade9-quadratic-chapters.webp`](flow-02/40-grade9-quadratic-chapters.webp) | 02:59.0 | Learn Tab & Grade 9 | Grade 9 path: Quadratic functions chapter |
| 41 | [`41-grade9-latex-question.webp`](flow-02/41-grade9-latex-question.webp) | 03:01.3 | Learn Tab & Grade 9 | Grade 9 math question with LaTeX formulas |
| 42 | [`42-lesson-wrong-encouragement.webp`](flow-02/42-lesson-wrong-encouragement.webp) | 03:06.7 | Learn Tab & Grade 9 | Wrong answer screen with AI help prompt |
| 43 | [`43-lesson-solution-top.webp`](flow-02/43-lesson-solution-top.webp) | 03:07.7 | Learn Tab & Grade 9 | Worked inline explanation (red/green options) |
| 44 | [`44-lesson-solution-scrolled.webp`](flow-02/44-lesson-solution-scrolled.webp) | 03:10.3 | Learn Tab & Grade 9 | Worked inline explanation scrolled to answer |
| 45 | [`45-diagnostic-math-system.webp`](flow-02/45-diagnostic-math-system.webp) | 03:17.3 | Real-Time Diagnostic | Diagnostic: inequality system + Don't know CTA |
| 46 | [`46-diagnostic-math-keypad.webp`](flow-02/46-diagnostic-math-keypad.webp) | 03:24.0 | Real-Time Diagnostic | Diagnostic: custom math fraction/interval keypad |
| 47 | [`47-diagnostic-2x2-choices.webp`](flow-02/47-diagnostic-2x2-choices.webp) | 03:35.3 | Real-Time Diagnostic | Diagnostic: linear system 2×2 option grid |
| 48 | [`48-diagnostic-realtime-sheet.webp`](flow-02/48-diagnostic-realtime-sheet.webp) | 03:37.0 | Real-Time Diagnostic | Diagnostic: Real-time results bottom sheet |
| 49 | [`49-diagnostic-analyzer-blur.webp`](flow-02/49-diagnostic-analyzer-blur.webp) | 03:38.3 | Real-Time Diagnostic | Real-time knowledge analyzer screen |
| 50 | [`50-diagnostic-radical-mcq.webp`](flow-02/50-diagnostic-radical-mcq.webp) | 03:47.7 | Real-Time Diagnostic | Diagnostic: radical equation 4-choice MCQ |
| 51 | [`51-diagnostic-wrong-toast.webp`](flow-02/51-diagnostic-wrong-toast.webp) | 03:49.7 | Real-Time Diagnostic | Diagnostic wrong answer coral modal |
| 52 | [`52-diagnostic-inline-blank.webp`](flow-02/52-diagnostic-inline-blank.webp) | 03:51.7 | Real-Time Diagnostic | Diagnostic: inline `x = [ ]` blank + keypad |
| 53 | [`53-diagnostic-premium-gate.webp`](flow-02/53-diagnostic-premium-gate.webp) | 03:55.7 | Real-Time Diagnostic | Diagnostic hard paywall gate (Premium crown) |
| 54 | [`54-chat-ai-mentor-tab.webp`](flow-02/54-chat-ai-mentor-tab.webp) | 04:01.7 | AI Mentor & Exams | Chat tab: AI Mentor + proactive help card |
| 55 | [`55-contest-hub-ranked.webp`](flow-02/55-contest-hub-ranked.webp) | 04:04.0 | AI Mentor & Exams | Contest tab updated with live rank (4855th) |
| 56 | [`56-exams-hub.webp`](flow-02/56-exams-hub.webp) | 04:07.3 | AI Mentor & Exams | Exams hub: Free Tests vs Mock Exams |
| 57 | [`57-tests-catalogue.webp`](flow-02/57-tests-catalogue.webp) | 04:09.3 | AI Mentor & Exams | Free tests catalogue: All / Grades / PIIMA |
| 58 | [`58-mock-wizard-step1-exam.webp`](flow-02/58-mock-wizard-step1-exam.webp) | 04:12.3 | AI Mentor & Exams | Mock exam wizard 1/5: IELTS, SAT, Multilevel |
| 59 | [`59-mock-wizard-step2-format.webp`](flow-02/59-mock-wizard-step2-format.webp) | 04:14.0 | AI Mentor & Exams | Mock exam wizard 2/5: Offline vs Online format |
| 60 | [`60-mock-wizard-step4-modules.webp`](flow-02/60-mock-wizard-step4-modules.webp) | 04:16.7 | AI Mentor & Exams | Mock exam wizard 4/5: Full mock & module prices |
| 61 | [`61-game-num-memory-countdown.webp`](flow-02/61-game-num-memory-countdown.webp) | 04:28.4 | Number Memory & Free Profile | Math game: Number Memory 3-2-1 countdown |
| 62 | [`62-game-num-memory-flash.webp`](flow-02/62-game-num-memory-flash.webp) | 04:31.3 | Number Memory & Free Profile | Math game: Number Memory digit flash (`98`) |
| 63 | [`63-game-num-memory-input.webp`](flow-02/63-game-num-memory-input.webp) | 04:34.0 | Number Memory & Free Profile | Math game: Number Memory numeric entry |
| 64 | [`64-game-num-memory-correct.webp`](flow-02/64-game-num-memory-correct.webp) | 04:35.7 | Number Memory & Free Profile | Math game: Number Memory correct feedback |
| 65 | [`65-profile-free-top.webp`](flow-02/65-profile-free-top.webp) | 04:41.4 | Number Memory & Free Profile | Profile tab (Free tier): `Bepul` badge & blur |
| 66 | [`66-profile-free-paywall-lock.webp`](flow-02/66-profile-free-paywall-lock.webp) | 04:42.7 | Number Memory & Free Profile | Profile tab (Free tier): locked stats blur |
