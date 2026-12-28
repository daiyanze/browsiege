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

  func play(_ app: XCUIApplication, _ name: String, low: Double) {
    sleep(8)
    for b in ["Continue", "Not Now", "Close", "Dismiss"] where app.buttons[b].exists { app.buttons[b].firstMatch.tap() }
    shot(name + "-0")
    let web = app.webViews.firstMatch
    print("NOTE", name, "web view", web.exists ? "\(web.frame)" : "none", "screen", app.frame)
    // A hero, the button to the weapons, then a weapon.
    for (i, (x, y)) in [(0.433, 0.295), (0.5, low), (0.5, 0.4), (0.5, 0.5)].enumerated() {
      app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap()
      sleep(2)
      shot("\(name)-\(i + 1)")
      said(app, "\(name) tap \(x) \(y)")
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
    XCUIDevice.shared.system.open(URL(string: url)!)
    _ = app.wait(for: .runningForeground, timeout: 20)
    play(app, name, low: 0.756)
  }

  func host(_ url: String, _ args: [String], _ name: String) {
    let app = XCUIApplication()
    app.launchArguments = args
    app.launchEnvironment["PAGE"] = url
    app.launch()
    play(app, name, low: args.isEmpty ? 0.79 : 0.756)
  }

  func testAll() {
    XCUIDevice.shared.system.open(URL(string: here.replacingOccurrences(of: "tide", with: "packs"))!)
    sleep(8)
    let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
    for v in ["a-asis", "b-again0", "c-again1000", "d-body", "e-outer", "f-resize", "g-bare", "h-nometa", "i-pad", "j-lateload", "k-plain", "l-simple", "mod"] {
      XCUIDevice.shared.system.open(URL(string: "http://localhost:8099/en/\(v == "mod" ? "mod.html#static-coil" : "v-\(v).html")")!)
      sleep(5)
      for (x, y) in [(0.433, 0.295), (0.433, 0.295), (0.6, 0.295)] {
        app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap()
        sleep(1)
      }
      shot(v)
    }
  }
}
