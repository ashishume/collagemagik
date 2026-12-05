import AVKit
import SwiftUI

/// One frame of a video file, for pictures that stand for it.
enum VideoPoster {
    static func image(of url: URL, at time: Double, maxSide: Int) async -> UIImage? {
        let gen = AVAssetImageGenerator(asset: AVURLAsset(url: url))
        gen.appliesPreferredTrackTransform = true
        gen.maximumSize = CGSize(width: maxSide, height: maxSide)
        gen.requestedTimeToleranceBefore = CMTime(seconds: 0.05, preferredTimescale: 600)
        gen.requestedTimeToleranceAfter = CMTime(seconds: 0.05, preferredTimescale: 600)
        guard let r = try? await gen.image(at: CMTime(seconds: max(0, time), preferredTimescale: 600)) else { return nil }
        return UIImage(cgImage: r.image)
    }
}

/// A finished video. A motion design starts (and changes scenes) on an almost empty frame, so with a `posterTime` its full
/// moment covers the player, with a play button, until it is played. Without one it is a plain player.
struct PosterVideoPlayer: View {
    let player: AVPlayer
    let url: URL
    var posterTime: Double?

    @State private var poster: UIImage?
    @State private var started = false

    var body: some View {
        VideoPlayer(player: player)
            .overlay {
                if let poster, !started {
                    Button {
                        started = true
                        player.play()
                    } label: {
                        ZStack {
                            Image(uiImage: poster).resizable().scaledToFill()
                            Image(systemName: "play.fill")
                                .font(.system(size: 22, weight: .bold))
                                .foregroundStyle(.white)
                                .frame(width: 60, height: 60)
                                .background(.black.opacity(0.45), in: Circle())
                                .overlay(Circle().stroke(.white.opacity(0.7), lineWidth: 1.5))
                        }
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(String(localized: "Play"))
                }
            }
            .task(id: url) {
                started = false
                poster = nil
                if let posterTime { poster = await VideoPoster.image(of: url, at: posterTime, maxSide: 1200) }
            }
    }
}
