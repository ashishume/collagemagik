import FirebaseAnalytics
import FirebaseCore
import Foundation

/// Tells Google Ads that someone installed and opened the app, so a campaign can count installs.
///
/// Google Ads reads installs from Google Analytics for Firebase: once the SDK is running, its automatic `first_open` event is the
/// install, and Google Ads can import it as a conversion (see "Install tracking" in `ios/README.md`). Apple's SKAdNetwork IDs in
/// `AdInfo.plist` let Google count installs even when the person says no to tracking.
///
/// * Off until `GoogleService-Info.plist` (from the Firebase console) is added to the `CollageMagik/` folder. Without the file
///   nothing starts and nothing is sent, so the app is safe to ship before Firebase is set up.
/// * Starts only after the same consent step as the ads (`GoogleAdsManager.startIfAllowed`): in the EU/UK after the person has
///   answered Google's consent form, elsewhere right after Apple's tracking question. It starts for people with Pro too.
/// * Photos, videos, music and collages are never given to the SDK. The app's own few events are all in `UsageEvents`.
/// * Debug builds stay silent (so simulator runs don't count as installs). `CM_ANALYTICS=1` turns it on for testing.
@MainActor
enum InstallTracking {
    /// True once analytics collection is on; `UsageEvents` logs nothing before that.
    private(set) static var isStarted = false

    /// True when the Firebase config file is in the app.
    static var isConfigured: Bool { Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil }

    /// Safe to call as often as you like; starts the SDK once.
    static func startIfAllowed() {
        guard !isStarted, isConfigured else { return }
        #if DEBUG
        guard ProcessInfo.processInfo.environment["CM_ANALYTICS"] == "1" else { return }
        #endif
        // Firebase may already be running for push notifications, with analytics collection off (AdInfo.plist).
        guard FirebaseBoot.configure() else { return }
        isStarted = true
        Analytics.setAnalyticsCollectionEnabled(true)
        NSLog("CM_INSTALL tracking started")
    }
}
