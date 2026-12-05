# Handover: CollageMagik Google Ads optimisation

Status as of **5 December 2026, evening** (cloud session handed back to a local session). This work is for **CollageMagik only** (iOS collage app). Do not change the Axpo
Fitness campaign (`axpofit`) or any other app's campaigns.

## Ground rules from the owner

- **Ask before generating any video or photo.** Write a short plan first (what it shows, sizes, length, which tool or
  paid service makes it) and wait for approval.
- **Confirm every change** in Google Ads, Analytics, AdMob or App Store Connect before saving it.
- The campaign stays **paused** until the owner says to turn it on.
- Work in the iOS app only lives in `ios/` of this repo (see `CLAUDE.md`).

## Key IDs

| Thing | Value |
|---|---|
| App | Collage Magic: Collage Maker & Editor, bundle `com.axpo.collagemagik`, App Store ID `6832640005` |
| Google Ads account | `501-200-0295` ("Axpo Creation") |
| CollageMagik campaign | `collage-maker`, ID `24456258228`, iOS App campaign |
| Google Analytics property | `collagemagik-446ca` (property `564267142`, account `416211829`) — the one receiving data |
| Firebase project | `insta-photo-editor` (project ID `collagemagik-446ca`) |
| AdMob app | CollageMagik: Photo & Editor, app ID ending `~8957379689` |
| AdMob units | banner `…/1946228718`, interstitial `…/3067738697`, native advanced `…/9831443233` (in `ios/CollageMagik/CollageMagik/Ads/AdsSwitch.swift`) |
| Google account used in the browser | the AxpoCreation account that owns AdMob, Firebase and Analytics |

Tools that worked: the Windsor.ai connector (read Google Ads and GA4 data; Google Ads write actions such as geo
targeting, budget, bidding, pause/enable) and the built-in browser (already signed in to Analytics, AdMob, Firebase).
Windsor **cannot** edit App campaign assets (videos, images, ad text) or Analytics settings; use the Google Ads and
Analytics websites for those.

## Why the campaign was underperforming (last 30 days before 5 Dec)

- About ₹2,725 spent for 97 first opens (~₹28 each). It was then paused.
- 85% of spend went to the Display network; it served in **202 countries**, India only 13% of spend.
- It optimised for **first open** only. The app sent no in-app events, so nobody could tell whether ad users made a
  collage or bought Pro. Firebase showed 173 first opens but only ~320 sessions in 30 days (poor return rate).

## The plan

1. **Phase 1 – measure what matters** (app update + Analytics setup).
2. **Phase 2 – fix the campaign** (countries, budget, bidding, creatives).
3. **Phase 3 – bid on quality**: once `collage_saved` reaches ~10 a day, a new campaign bidding on it; later bid on
   purchase value (ROAS).

## Phase 1 status

Done:
- App code logs `collage_exported`, `collage_saved` (param `kind` = video/photo/carousel), `paywall_viewed`, and Pro
  purchases via `Analytics.logTransaction` (`in_app_purchase`). File: `ios/CollageMagik/CollageMagik/Ads/UsageEvents.swift`.
- Tracking starts for Pro users too (no ads, no prompts for them), but only after Apple's tracking question has been
  answered (App Review 5.1.2). `PrivacyInfo.xcprivacy` lists Purchase History.
- Version **1.0.7 (build 6)** archived (Xcode Organizer, 5 Dec 3:29 PM). Also includes native ad cards among the
  templates, the notification prompt moved after the post-export ad, full-frame video previews, the Pro page fitting
  on iPad, and updated About text in 50 languages (machine drafts marked "needs review").
- Privacy policy, terms, support and data-deletion pages updated and deployed
  (`axpo-creations-apps/landing-page`, live at axpocreation.com/collagemagik/privacy-policy).
- Analytics (`collagemagik-446ca`): `collage_saved` created as a key event (once per event, no value);
  `in_app_purchase` was already a key event; event-scoped custom dimension `kind` created.
- Both repos are committed and pushed (`collagemagik-web` at `adfbe2f`).

Not done:
- **Upload and release 1.0.7 (6).** App Store still shows **1.0.6** (25 Nov), so the new events are not arriving yet.
- **App Store Connect → App Privacy** must match the app before submitting: Device ID, Advertising Data, Product
  Interaction and Purchase History (linked, used for tracking, Third-Party Advertising + Analytics); Coarse Location
  (not linked, tracking, Third-Party Advertising); Crash and Performance Data (not linked, not tracking, Analytics).
- **Test a Pro purchase** (run from Xcode with the local StoreKit config) and check `in_app_purchase` in DebugView.
- Add to "What's New": "We now count exports, saves and Pro purchases, never your photos or videos, to improve the app
  and our ads. See our privacy policy."
- After the release: confirm events in Analytics, then in Google Ads → Goals → Conversions import `collage_saved` and
  `in_app_purchase` as **secondary** actions.
- **AdMob ↔ Firebase link failed.** AdMob → Settings → Linked services shows "You need permission in Firebase to view
  link details for this app" with the switch disabled, although the account is Owner in Firebase and Administrator in
  Analytics. Next: try from the owner's own Chrome, else contact AdMob support. Not blocking.
- **EU consent message missing:** AdMob logs "no form(s) configured". Create it in AdMob → Privacy & messaging →
  European regulations. The privacy policy already says EU/UK users see it.

## Phase 2 status

### Campaign `collage-maker` as of 5 Dec 2026 (read back from Google Ads)

| Setting | Value |
|---|---|
| Type | App campaign for installs, Apple App Store, app `6832640005` |
| Status | **PAUSED** (owner: keep paused until 1.0.7 is live and the new ad group is in) |
| Start / end | 13 Nov 2026 / none |
| Budget | **₹1,000/day**, standard delivery (was ₹2,000) |
| Bidding | Maximize conversions, goal `OPTIMIZE_INSTALLS_WITHOUT_TARGET_INSTALL_COST`, no target CPA |
| Conversion counted | one action, `conversionActions/7901187750` (should be first_open; check its name in Goals) |
| Countries | US (2840), UK (2826), Canada (2124), Australia (2036) |
| Location matching | **PRESENCE** (changed 5 Dec from presence-or-interest) |
| Language | **English** (`languageConstants/1000`, set 5 Dec; was unset = all languages) |
| Devices | mobile, tablet, desktop, no bid modifiers (an iOS app only serves on iPhone/iPad) |
| Ad schedule, age, gender, interests, audience lists, excluded locations | none |

Ad groups (both ENABLED):
- **Ad group 1** (`199073745261`): 20 images, 9 YouTube videos, 1 HTML5 bundle. Headlines: Photo Collage Maker ·
  Generate Motion templates · Love, Party & Travel Templates · Resize Any Photo Cell · Seamless Carousel Posts.
  Descriptions are **out of date**: "35 layouts" (now 66) and "up to 9 photos" (now 12, up to 3 of them videos). Many
  of its older images and videos say "CollageMagik".
- **Ad group 2** (`202589080055`): 5 YouTube videos, **no images**. Headlines: Free Collage Maker & Editor · Collage
  Photos & Videos · Videos That Play in Collages · Seamless Swipe Carousels · Make Collages in Seconds. One description
  says "up to 9 photos or clips".

Last 30 days before the pause: 85% of spend on Display (CONTENT) mobile, ₹28.8 per conversion; Search ₹27.7;
YouTube almost nothing (₹6).

### What the owner decided on 5 Dec

- Targeting: presence only + English only (done). Kept all four countries (did not narrow to US + UK).
- Keep the campaign paused for now.
- Interests: **not possible** on an App install campaign (no age, gender, interest or network targeting; Google's AI
  picks the audience; only Customer Match lists, which we don't have). Windsor can't add interests anywhere. Offered:
  a separate **Demand Gen** campaign (interests, custom search segments, age) built in the Google Ads website, as a
  later step if install quality stays low. Owner has not decided.
- A new ad group does not add spend: the ₹1,000/day budget is shared by all ad groups; Google moves budget toward
  whichever ad group and assets bring installs cheapest. Suggested pausing Ad group 1 for 1–2 weeks so the new ads get
  a fair test (not decided).

### New creatives for **Ad group 3** (ready, not uploaded)

See `README.md` → "v7 video + v4 images". Owner asked for ads that cover the whole app, not just collages.

- Video "Made to move" (~21 s), `output/v7/collagemagik-made-to-move-{vertical-9x16-1080x1920,
  square-1x1-1080x1080,landscape-16x9-1920x1080}.mp4`, **with voiceover**. `-music` variants have no voice. Videos are
  git-ignored: re-render locally (see below). Google Ads takes videos only as YouTube links: upload each (unlisted).
- Images `photos/v4/image-assets/collagemagik-{move,mix}-*.jpg`: 16 new picture-first images (4 sizes × with/without
  text × 2 designs). Also in `photos/v4/`: the v3 trip/carousel/features designs and both logos re-rendered as
  "Collage Magic".
- Proposed text (lengths checked: headlines ≤ 30, descriptions ≤ 90). Not yet approved by the owner:
  - Headlines: `Photos + Videos, Made to Move` · `70+ Motion Templates` · `Collages With Playing Videos` ·
    `Seamless Swipe Carousels` · `Collage Magic: Collage Maker`
  - Descriptions:
    - `Pick a motion template, drop in photos and videos, and watch your post come alive.`
    - `Mix up to 12 photos and videos in one collage. Clips play right next to your photos.`
    - `Carousels whose pictures flow across every slide, up to 20 slides. Keep them swiping.`
    - `66 layouts, captions, music and HD or 4K export. Ready for Reels, Stories and TikTok.`
    - `Free on iPhone and iPad. No account, no sign-up. Your photos stay on your device.`
  - Facts behind them (from `ios/`): 66 layouts, 12 cells with at most 3 videos, carousels up to 20 slides/photos,
    73 motion templates in `Model/Templates.swift`.

### Licensing: check before the ads run

- **Voiceover**: made on the ElevenLabs account connected to Claude, which is on the **Free plan** (no commercial
  licence). Upgrade that account to Starter (~$5/month) before running the ad; check whether ElevenLabs' terms cover
  a take made before the upgrade, or regenerate it on the paid plan (~280 credits, voice "Kristen - Natural Upbeat",
  `dfeOmy6Uay63tNhyO99j`, model eleven_v4, script in `source/voiceover-script-v7.md`). A regenerated take needs new
  word timings in `source/src/data/v7-words.json` (ElevenLabs returns them with the generation).
- **Music** (`source/public/audio/music.mp3`, used in every ad): licence for paid ads never confirmed.

### To do (in order)

1. Owner approves or edits the Ad group 3 text above.
2. Settle the voiceover and music licences.
3. Upload the three v7 videos to YouTube (unlisted).
4. Google Ads website → `collage-maker` → new **Ad group 3** with the 3 YouTube links, the 16 v4 move/mix images,
   the 5 headlines and 5 descriptions. Optionally add the v4 images to Ad group 2 (it has none).
5. Fix the old copy: in Ad groups 1 and 2 replace "35 layouts" and "up to 9 photos"; remove assets that say
   "CollageMagik" or "Insta Collage". Decide whether to pause Ad group 1 during the test.
6. Release app 1.0.7 (see Phase 1), confirm `collage_saved` and `in_app_purchase` in Analytics, import them in Google
   Ads as secondary conversions.
7. Turn the campaign on **only when the owner says so**. After 1–2 weeks set a realistic Target CPA.
8. Optional: Demand Gen campaign with interests (owner to decide; adds budget unless the ₹1,000 is split).

## Moving to a local session

The cloud session's work is all on branch **`main-im7yqg`** (GitHub repo `ashishume/collagemagik`; the old name
`-collagemagik` redirects). Commits: `b480673` (v7 video, v4 images, render-script options, this file), `94182d3`
(targeting notes), `d7e5504` (owner pushed `vo-move-v7.mp3`), and this handover update.

On the Mac (`/Users/ashish-mac/Github/Axpo-Apps/collagemagik-web`):

```bash
git fetch origin main-im7yqg
git switch main-im7yqg            # or merge it into main when happy
cd google-ads/source
npm ci                            # first time
bash scripts/render-videos.sh v7 Move collagemagik-made-to-move    # all three sizes, with voice
PROPS='{"voice":false}' bash scripts/render-videos.sh v7 Move collagemagik-made-to-move-music   # without voice
node scripts/render-photos.mjs v4 asset-move     # images (also asset-mix, asset-trip, logo-, ...)
node scripts/preview-frames.mjs MoveVertical 40,120,250,410,600 out/preview 0.4   # quick look at frames
npx remotion studio               # edit/preview src/v7/AdMove.tsx interactively
```

Local renders need no browser or proxy settings. `REMOTION_BROWSER` and the Chrome wrapper in `README.md` were only
for the cloud container (its network blocked Google Fonts for Remotion's Chrome and blocked
`elevenlabsusercontent.com`).

Where things are:

| What | Where |
|---|---|
| v7 ad code | `source/src/v7/AdMove.tsx` (compositions `MoveVertical`, `MoveSquare`, `MoveLandscape` in `src/Root.tsx`) |
| Voiceover | `source/public/audio/vo-move-v7.mp3` (19.96 s), script `source/voiceover-script-v7.md`, timings `source/src/data/v7-words.json` |
| New image designs | `source/src/photos/Showcase.tsx` (`Image-assets-v4` folder in Studio) |
| App name in all ads | `APP_NAME` in `source/src/ad/theme.ts` = "Collage Magic" (also `NAME` in `src/motion/kit.tsx`) |
| Rendered images | `photos/v4/` (committed) |
| Rendered videos | `output/v7/` (git-ignored, render locally) |
| ElevenLabs flow | `yVy6Guampqm6H8DtkR8S` (take `WCMuVPRY3knQC4FX64ju` is the one used) |

Tools that worked from the cloud session: Windsor.ai (Google Ads reads; `update_campaign_settings` and
`set_campaign_language_targeting` for the changes above), the ElevenLabs connector (speech generation; downloads need
the content host reachable). Windsor cannot edit App campaign assets: use the Google Ads website.

### Update 6 Dec 2026

- **Ad group 3 created** in `collage-maker` (status Eligible) with 5 headlines (Your Best Moments, One Collage ·
  Collages With Playing Videos · 70+ Motion Templates · A Collage for Every Moment · Collage Magic: Collage Maker)
  and 5 descriptions (the 12-photos/videos, motion template, "Friends, food, pets, family: 66 layouts…", carousel
  and "Free on iPhone and iPad…" lines). **No images or videos yet**: the owner adds them.
- New pastel images for it: `photos/v5/image-assets/` (24 files, see `README.md` → "v5 images").
- The campaign showed **Enabled / Eligible** on 6 Dec, not paused as recorded above. Not changed by Claude.

## Phase 3

Not started. Wait for ~10 `collage_saved` a day.

## Known app issues (not blocking ads)

- "Delete all my data" removes exports but keeps saved drafts (the policy pages say so).
- If someone chooses "Ask App Not to Track", Firebase and Meta still start without the advertising ID (a grey area for
  App Review).
- The Meta (Facebook) SDK is in the app for install counting only (~3.3 MB installed); it gets no custom events.
- Videos exported before 1.0.7 keep their old, sometimes blank, Library thumbnail.

## Useful data points (Firebase, last 30 days, `collagemagik-446ca`)

first_open 173, session_start ~320, user_engagement ~1,550, screen_view ~650. No custom events yet (1.0.6 live).
