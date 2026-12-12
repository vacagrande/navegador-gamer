import SwiftUI
import WebKit

/// Full-screen web view that runs the bundled map app with native GPS, voice and keep-awake.
struct WebView: UIViewRepresentable {
    func makeCoordinator() -> NativeBridge { NativeBridge() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: BundleSchemeHandler.scheme)
        config.allowsInlineMediaPlayback = true

        let controller = config.userContentController
        controller.addUserScript(WKUserScript(source: BridgeScript.source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        controller.add(context.coordinator, name: "native")
        #if DEBUG
        let clickLog = "document.addEventListener('click', (e) => console.info('[click]', e.target.id || e.target.className || e.target.tagName, Math.round(e.clientX), Math.round(e.clientY)), true);"
        controller.addUserScript(WKUserScript(source: clickLog, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        #endif

        let web = GameWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.navigationDelegate = context.coordinator
        #if DEBUG
        web.isInspectable = true
        #endif

        context.coordinator.webView = web
        web.load(URLRequest(url: BundleSchemeHandler.startURL))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

/// Full-bleed web view. SwiftUI hides the real notch/home-bar insets from it, so it passes
/// the window's insets to the page as CSS variables (--safe-top, --safe-bottom).
final class GameWebView: WKWebView {
    private var sentInsets: UIEdgeInsets?

    override func layoutSubviews() {
        super.layoutSubviews()
        pushSafeArea()
    }

    func pushSafeArea(force: Bool = false) {
        guard let insets = window?.safeAreaInsets, force || insets != sentInsets else { return }
        sentInsets = insets
        let js = "document.documentElement.style.setProperty('--safe-top','\(insets.top)px');"
            + "document.documentElement.style.setProperty('--safe-bottom','\(insets.bottom)px');"
        evaluateJavaScript(js)
    }
}
