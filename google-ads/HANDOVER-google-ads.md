# Handover: CollageMagik Google Ads optimisation

Status as of **5 December 2026**. This work is for **CollageMagik only** (iOS collage app). Do not change the Axpo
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

Done (5 Dec, via Windsor):
- `collage-maker` geo targeting set to **US (2840), UK (2826), Canada (2124), Australia (2036)** only — the owner's choice.
- Daily budget lowered **₹2,000 → ₹1,000**.
- Bidding left at **Maximize conversions with no target** (owner chose to set a target once real costs are known;
  a ₹30 target was judged too low for these markets).
- Campaign is still **PAUSED**.

Done (5 Dec, via Windsor, owner approved):
- Location matching changed from "presence or interest" to **presence** only (people actually in the four countries).
- Language targeting set to **English** (it was unset, i.e. every language).
- Not possible on an App install campaign: age, gender, interest or network targeting (Google's AI picks the
  audience). Last 30 days before the change, 85% of spend went to Display on mobile; Search cost about the same per
  first open (₹27.7 vs ₹28.8).
- New creatives for a second ad group are ready: `output/v7/` video and `photos/v4/` images (see `README.md`). They
  have to be added in the Google Ads website (Windsor cannot add App campaign assets).

Not done:
- **Creatives.** Owner must approve before anything is generated. Existing material in this folder:
  - `photos/v3/image-assets/`: 24 English images (trip, features, carousel scenes) in 1.91:1, 4:5, 1:1, 9:16, with and
    without text — usable for the App campaign.
  - `photos/v3/logos/`: square and 4:1 logos.
  - `html5/` and `photos/v3/display-banners/`: for Display campaigns, not App campaigns.
  - Videos v1–v6 are **not on disk** (removed from git); they can be re-rendered from `source/` (Remotion, see
    `README.md`) or may still be in the Google Ads asset library.
  - The owner's last question was whether to use existing creatives or plan new ones first. Unanswered.
- Review the campaign's current assets in Google Ads (Campaign → Ads & assets), remove any that say "Insta Collage"
  (Meta treats "Insta" as its brand), add the v3 images and 5 headlines / 5 descriptions in English.
- Turn the campaign on only when the owner says so (ideally after 1.0.7 is live, so the traffic is measured).
- After 1–2 weeks of data in these markets, set a realistic Target CPA.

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
