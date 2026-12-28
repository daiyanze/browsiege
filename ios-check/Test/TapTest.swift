import XCTest

final class TapTest: XCTestCase {
  let live = "https://daiyanze.github.io/browsiege/tide.html"
  let here = "http://localhost:8099/tide.html"

  func shot(_ name: String) {
    let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
    a.name = name
    a.lifetime = .keepAlways
    add(a)
  }

  func play(_ app: XCUIApplication, _ name: String) {
    sleep(8)
    for b in ["Continue", "Not Now", "Close", "Dismiss"] where app.buttons[b].exists { app.buttons[b].firstMatch.tap() }
    shot(name + "-0")
    let web = app.webViews.firstMatch
    print("NOTE", name, "web view", web.exists ? "\(web.frame)" : "none", "screen", app.frame)
    // Down the middle, where the cards are.
    for (i, y) in [0.5, 0.42, 0.6].enumerated() {
      app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: y)).tap()
      sleep(1)
      shot("\(name)-\(i + 1)")
      said(app, "\(name) tap \(y)")
    }
    let from = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7))
    from.press(forDuration: 0.1, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.7)), withVelocity: .slow, thenHoldForDuration: 1)
    shot(name + "-drag")
    said(app, name + " drag")
  }

  func said(_ app: XCUIApplication, _ what: String) {
    for t in app.webViews.staticTexts.allElementsBoundByIndex.map(\.label) where t.contains("ready") || t.contains("game ") || t.contains("frame ") {
      print("NOTE", what, "|", t.replacingOccurrences(of: "\n", with: " / "))
    }
  }

  func safari(_ url: String, _ name: String) {
    let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
    app.terminate()
    XCUIDevice.shared.system.open(URL(string: url)!)
    _ = app.wait(for: .runningForeground, timeout: 20)
    play(app, name)
  }

  func host(_ url: String, _ args: [String], _ name: String) {
    let app = XCUIApplication()
    app.launchArguments = args
    app.launchEnvironment["PAGE"] = url
    app.launch()
    play(app, name)
  }

  func test1Safari() { safari(live, "safari") }
  func test2SafariDebug() { safari(live + "#debug", "safari-debug") }
  func test3Sheet() { host(live + "#debug", ["sheet"], "sheet") }
  func test4WebView() { host(live + "#debug", [], "webview") }
}
