import AVFoundation
import CoreLocation
import UIKit
import WebKit
import os

/// Native side of the bridge: GPS, spoken prompts, keep-awake, and external links.
final class NativeBridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate,
    CLLocationManagerDelegate, AVSpeechSynthesizerDelegate {

    weak var webView: WKWebView?

    private let log = Logger(subsystem: "com.vacagrande.navegadorgamer", category: "bridge")
    private let location = CLLocationManager()
    private let synth = AVSpeechSynthesizer()
    private lazy var spanishVoice: AVSpeechSynthesisVoice? = Self.bestSpanishVoice()
    private var watching = false
    private var navigating = false

    override init() {
        super.init()
        location.delegate = self
        location.desiredAccuracy = kCLLocationAccuracyBestForNavigation
        location.activityType = .automotiveNavigation
        location.pausesLocationUpdatesAutomatically = false
        synth.delegate = self
    }

    // MARK: Messages from JavaScript

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let cmd = body["cmd"] as? String else { return }
        switch cmd {
        case "geoWatch":
            startLocation()
        case "geoStop":
            watching = false
            if !navigating { location.stopUpdatingLocation() }
        case "speak":
            speak(body["text"] as? String ?? "",
                  rate: body["rate"] as? Double ?? 1,
                  pitch: body["pitch"] as? Double ?? 1)
        case "speakCancel":
            synth.stopSpeaking(at: .immediate)
        case "keepAwake":
            setNavigating(body["on"] as? Bool ?? false)
        case "log":
            let text = body["text"] as? String ?? ""
            log.notice("[js \(body["level"] as? String ?? "", privacy: .public)] \(text, privacy: .public)")
        default:
            log.warning("Unknown bridge command \(cmd, privacy: .public)")
        }
    }

    // MARK: GPS

    private func startLocation() {
        watching = true
        switch location.authorizationStatus {
        case .notDetermined:
            location.requestWhenInUseAuthorization() // updates start once the user answers
        case .denied, .restricted:
            sendError(code: 1, message: "denied")
        default:
            location.startUpdatingLocation()
        }
    }

    /// While navigating: screen stays on and GPS keeps running with the screen locked.
    private func setNavigating(_ on: Bool) {
        navigating = on
        UIApplication.shared.isIdleTimerDisabled = on
        location.allowsBackgroundLocationUpdates = on
        location.showsBackgroundLocationIndicator = on
        if on { location.startUpdatingLocation() } else if !watching { location.stopUpdatingLocation() }
        log.info("Navigation mode \(on ? "on" : "off", privacy: .public)")
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        guard watching else { return }
        switch manager.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways: manager.startUpdatingLocation()
        case .denied, .restricted: sendError(code: 1, message: "denied")
        default: break
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let fix = locations.last, fix.horizontalAccuracy >= 0 else { return }
        let heading = fix.course >= 0 ? String(fix.course) : "null"
        let speed = fix.speed >= 0 ? String(fix.speed) : "null"
        let ms = Int(fix.timestamp.timeIntervalSince1970 * 1000)
        let js = "window.__native && window.__native.fix({lat:\(fix.coordinate.latitude),lon:\(fix.coordinate.longitude),"
            + "acc:\(fix.horizontalAccuracy),heading:\(heading),speed:\(speed),t:\(ms)})"
        webView?.evaluateJavaScript(js)
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        let denied = (error as? CLError)?.code == .denied
        sendError(code: denied ? 1 : 2, message: error.localizedDescription)
    }

    private func sendError(code: Int, message: String) {
        let safe = message.replacingOccurrences(of: "'", with: " ")
        webView?.evaluateJavaScript("window.__native && window.__native.error(\(code), '\(safe)')")
    }

    // MARK: Voice

    private func speak(_ text: String, rate: Double, pitch: Double) {
        guard !text.trimmingCharacters(in: .whitespaces).isEmpty else { return }
        let session = AVAudioSession.sharedInstance()
        do {
            // Spoken prompt: lowers other audio (music) while talking, works with the screen locked.
            try session.setCategory(.playback, mode: .voicePrompt, options: [.duckOthers, .interruptSpokenAudioAndMixWithOthers])
            try session.setActive(true)
        } catch {
            log.error("Audio session: \(error.localizedDescription, privacy: .public)")
        }
        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = spanishVoice
        let base = Double(AVSpeechUtteranceDefaultSpeechRate)
        utterance.rate = Float(min(Double(AVSpeechUtteranceMaximumSpeechRate), max(Double(AVSpeechUtteranceMinimumSpeechRate), base * rate)))
        utterance.pitchMultiplier = Float(min(2, max(0.5, pitch)))
        synth.speak(utterance)
        log.info("Speak: \(text, privacy: .public)")
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        restoreOtherAudio()
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        restoreOtherAudio()
    }

    private func restoreOtherAudio() {
        guard !synth.isSpeaking else { return }
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }

    private static func bestSpanishVoice() -> AVSpeechSynthesisVoice? {
        let spanish = AVSpeechSynthesisVoice.speechVoices().filter { $0.language == "es-ES" }
        return spanish.max { $0.quality.rawValue < $1.quality.rawValue } ?? AVSpeechSynthesisVoice(language: "es-ES")
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        (webView as? GameWebView)?.pushSafeArea(force: true)
    }

    // MARK: Links (map credits etc.) open in Safari, not inside the app

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = action.request.url, ["http", "https"].contains(url.scheme ?? ""),
           action.navigationType == .linkActivated || action.targetFrame == nil {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }
}
