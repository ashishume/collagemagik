import GoogleMobileAds
import SwiftUI

/// An AdMob **native** ad drawn in the shape of a `TemplateCard`, so it can sit among the templates: the same picture box,
/// a title line and a small line under it. It always carries the "Ad" badge and AdChoices mark AdMob requires, so it isn't
/// mistaken for a template. No ads with Pro, before consent, or while `GoogleAdConfig.nativeUnitID` is empty.
struct NativeAdCard: View {
    /// One name per place on screen. The ad loaded for a place is kept, so scrolling back doesn't ask for another.
    let slot: String
    /// The picture box's height: the same as the template cards beside it.
    var height: CGFloat = 170
    /// Set when the card sits in a row with fixed widths.
    var width: CGFloat?

    private let ads = GoogleAdsManager.shared
    private let store = NativeAdStore.shared

    var body: some View {
        if ads.isEnabled, ads.canShowAds, !GoogleAdConfig.nativeUnitID.isEmpty, !store.failed.contains(slot) {
            Group {
                if let ad = store.ads[slot] {
                    NativeAdRepresentable(ad: ad, height: height)
                        .id(ObjectIdentifier(ad))
                } else {
                    // holds the card's room while the ad loads, so the cards after it don't jump under a finger
                    VStack(alignment: .leading, spacing: 6) {
                        RoundedRectangle(cornerRadius: 16, style: .continuous).fill(.white.opacity(0.06)).frame(height: height)
                        Text(String(localized: "Advertisement")).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
                        Text(" ").font(.caption2)
                    }
                }
            }
            .frame(width: width)
            .task { store.load(slot) }
        }
    }
}

/// Loads and keeps one native ad per slot.
@MainActor
@Observable
final class NativeAdStore {
    static let shared = NativeAdStore()

    private(set) var ads: [String: NativeAd] = [:]
    /// Slots that got no ad just now; their card is left out for a minute.
    private(set) var failed: Set<String> = []

    @ObservationIgnored private var loadedAt: [String: Date] = [:]
    @ObservationIgnored private var requests: [String: PendingAd] = [:]

    /// AdMob native ads go stale after an hour.
    private static let lifetime: TimeInterval = 60 * 60

    /// One request in flight: the loader and its delegate have to be held until it answers.
    private final class PendingAd: NSObject, NativeAdLoaderDelegate {
        let loader: AdLoader
        let done: @MainActor (NativeAd?) -> Void

        init(loader: AdLoader, done: @escaping @MainActor (NativeAd?) -> Void) {
            self.loader = loader
            self.done = done
        }

        // AdMob answers on the main thread
        func adLoader(_ adLoader: AdLoader, didReceive nativeAd: NativeAd) {
            nonisolated(unsafe) let ad = nativeAd
            MainActor.assumeIsolated { done(ad) }
        }

        func adLoader(_ adLoader: AdLoader, didFailToReceiveAdWithError error: Error) {
            NSLog("CM_GADS native failed: %@", error.localizedDescription)
            MainActor.assumeIsolated { done(nil) }
        }
    }

    func load(_ slot: String) {
        if let at = loadedAt[slot], Date().timeIntervalSince(at) < Self.lifetime { return }
        guard requests[slot] == nil else { return }
        let media = NativeAdMediaAdLoaderOptions()
        media.mediaAspectRatio = .square
        let loader = AdLoader(adUnitID: GoogleAdConfig.nativeUnitID, rootViewController: GoogleAdsManager.topViewController(),
                              adTypes: [.native], options: [media])
        let request = PendingAd(loader: loader) { [weak self] ad in
            guard let self else { return }
            self.requests[slot] = nil
            if let ad {
                NSLog("CM_GADS native loaded: %@", slot)
                self.ads[slot] = ad
                self.loadedAt[slot] = Date()
            } else if self.ads[slot] == nil {
                self.failed.insert(slot)
                Task {
                    try? await Task.sleep(for: .seconds(60))
                    self.failed.remove(slot)
                }
            }
        }
        requests[slot] = request
        loader.delegate = request
        loader.load(Request())
    }
}

/// Takes the ad only once the card is on screen at its full size. Handed over any earlier, while parts are still
/// unplaced, AdMob finds them "outside the ad view" and flags the layout.
private final class CardAdView: NativeAdView {
    var pending: NativeAd?
    /// The full card is always taller than its picture box.
    var boxHeight: CGFloat = 0

    override func didMoveToWindow() {
        super.didMoveToWindow()
        setNeedsLayout()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        guard pending != nil, window != nil, bounds.width > 0, bounds.height > boxHeight else { return }
        Task { @MainActor [weak self] in
            guard let self, let ad = self.pending else { return }
            self.pending = nil
            self.layoutIfNeeded()
            self.nativeAd = ad // last, once every part is registered and in place
        }
    }
}

/// AdMob requires its own view to hold a native ad, with each part registered, so taps and views are counted.
private struct NativeAdRepresentable: UIViewRepresentable {
    let ad: NativeAd
    let height: CGFloat

    func makeUIView(context: Context) -> NativeAdView {
        let view = CardAdView()

        let box = UIView()
        box.backgroundColor = UIColor.white.withAlphaComponent(0.06)
        box.layer.cornerRadius = 16
        box.layer.cornerCurve = .continuous

        let media = GoogleMobileAds.MediaView() // the app has its own MediaView too
        media.contentMode = .scaleAspectFit
        media.layer.cornerRadius = 8
        media.clipsToBounds = true
        media.mediaContent = ad.mediaContent

        let headline = UILabel()
        headline.font = Self.font(.footnote, weight: .semibold)
        headline.textColor = .label
        headline.text = ad.headline

        let badge = UILabel()
        badge.font = Self.font(.caption2, weight: .bold)
        badge.textColor = .black
        badge.backgroundColor = UIColor(red: 1, green: 0.8, blue: 0.2, alpha: 1)
        badge.layer.cornerRadius = 3
        badge.clipsToBounds = true
        badge.textAlignment = .center
        badge.text = "Ad"
        badge.setContentCompressionResistancePriority(.required, for: .horizontal)

        let action = UILabel()
        action.font = Self.font(.caption2, weight: .semibold)
        action.textColor = UIColor(Color.brand)
        action.text = ad.callToAction
        action.isUserInteractionEnabled = false // the ad view handles the tap

        let line = UIStackView(arrangedSubviews: [badge, action, UIView()])
        line.spacing = 5
        line.alignment = .center

        for v in [box, headline, line, media] { v.translatesAutoresizingMaskIntoConstraints = false }
        view.addSubview(box)
        box.addSubview(media)
        view.addSubview(headline)
        view.addSubview(line)
        NSLayoutConstraint.activate([
            box.topAnchor.constraint(equalTo: view.topAnchor),
            box.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            box.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            box.heightAnchor.constraint(equalToConstant: height),
            // AdMob wants the media at least 120 × 120 points
            media.topAnchor.constraint(equalTo: box.topAnchor, constant: 10),
            media.bottomAnchor.constraint(equalTo: box.bottomAnchor, constant: -10),
            media.leadingAnchor.constraint(equalTo: box.leadingAnchor, constant: 10),
            media.trailingAnchor.constraint(equalTo: box.trailingAnchor, constant: -10),
            headline.topAnchor.constraint(equalTo: box.bottomAnchor, constant: 6),
            headline.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            headline.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            line.topAnchor.constraint(equalTo: headline.bottomAnchor, constant: 6),
            line.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            line.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            line.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            badge.widthAnchor.constraint(equalToConstant: 20),
        ])

        view.mediaView = media
        view.headlineView = headline
        view.callToActionView = action
        view.boxHeight = height
        view.pending = ad // handed over once the card has its size
        return view
    }

    func updateUIView(_ view: NativeAdView, context: Context) {}

    func sizeThatFits(_ proposal: ProposedViewSize, uiView: NativeAdView, context: Context) -> CGSize? {
        let width = proposal.width ?? 150
        let fitted = uiView.systemLayoutSizeFitting(CGSize(width: width, height: 0), withHorizontalFittingPriority: .required,
                                                    verticalFittingPriority: .fittingSizeLevel)
        return CGSize(width: width, height: fitted.height)
    }

    private static func font(_ style: UIFont.TextStyle, weight: UIFont.Weight) -> UIFont {
        let size = UIFontDescriptor.preferredFontDescriptor(withTextStyle: style).pointSize
        return .systemFont(ofSize: size, weight: weight)
    }
}
