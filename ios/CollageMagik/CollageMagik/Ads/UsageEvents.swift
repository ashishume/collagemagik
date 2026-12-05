import FirebaseAnalytics
import StoreKit

/// The few things the app tells Google Analytics for Firebase, so ad campaigns can be judged (and bid) on people who make
/// collages or buy Pro, not only on installs.
///
/// * Nothing is sent until `InstallTracking` has started, so the consent step and the Debug silence apply here too.
/// * Only what happened and the kind of design (video, photo, carousel). Never photos, videos, music, captions or file names.
@MainActor
enum UsageEvents {
    enum Kind: String { case video, photo, carousel }

    /// An export finished: there is a collage to save or share. (iOS doesn't say whether a share went through.)
    static func collageExported(_ kind: Kind) { log("collage_exported", ["kind": kind.rawValue]) }

    /// A collage reached Photos, from the export screen or from My Library.
    static func collageSaved(_ kind: Kind) { log("collage_saved", ["kind": kind.rawValue]) }

    static func paywallViewed() { log("paywall_viewed") }

    /// A verified Pro purchase made on this device. Firebase records it as `in_app_purchase` with its price and currency.
    static func purchased(_ transaction: StoreKit.Transaction) {
        guard InstallTracking.isStarted else { return }
        Analytics.logTransaction(transaction)
    }

    private static func log(_ name: String, _ parameters: [String: Any]? = nil) {
        guard InstallTracking.isStarted else { return }
        Analytics.logEvent(name, parameters: parameters)
        #if DEBUG
        NSLog("CM_EVENT %@ %@", name, parameters?.description ?? "")
        #endif
    }
}
