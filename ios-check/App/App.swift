import SwiftUI
import SafariServices
import WebKit

// The page inside another app: in a plain web view, or in the browser an app can show.
@main struct Host: App {
  var body: some Scene {
    WindowGroup {
      let args = ProcessInfo.processInfo.arguments
      let url = URL(string: ProcessInfo.processInfo.environment["PAGE"] ?? "about:blank")!
      if args.contains("sheet") { Sheet(url: url).ignoresSafeArea() } else { Web(url: url) }
    }
  }
}
struct Web: UIViewRepresentable {
  let url: URL
  func makeUIView(context: Context) -> WKWebView { let v = WKWebView(); v.load(URLRequest(url: url)); return v }
  func updateUIView(_ v: WKWebView, context: Context) {}
}
struct Sheet: UIViewControllerRepresentable {
  let url: URL
  func makeUIViewController(context: Context) -> SFSafariViewController { SFSafariViewController(url: url) }
  func updateUIViewController(_ v: SFSafariViewController, context: Context) {}
}
