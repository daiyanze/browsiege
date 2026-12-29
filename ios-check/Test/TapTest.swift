import XCTest

/// Plays the start of Popup Tide in Safari with touches from the system. Touches made by a script
/// arrive even where a finger's do not, so nothing else finds that kind of fault.
final class TapTest: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")

  func open(_ page: String) {
    XCUIDevice.shared.system.open(URL(string: "http://localhost:8099/en/\(page)")!)
    sleep(8)
  }

  /// The middle of the screen as a few grey dots, so that small things that move do not count.
  func look(_ name: String) -> [UInt8] {
    let image = XCUIScreen.main.screenshot().image
    let a = XCTAttachment(image: image)
    a.name = name
    a.lifetime = .keepAlways
    add(a)
    let all = image.cgImage!, w = CGFloat(all.width), h = CGFloat(all.height)
    let part = all.cropping(to: CGRect(x: 0, y: h * 0.16, width: w, height: h * 0.4))!
    var dots = [UInt8](repeating: 0, count: 40 * 40)
    let c = CGContext(data: &dots, width: 40, height: 40, bitsPerComponent: 8, bytesPerRow: 40, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
    c.interpolationQuality = .high
    c.draw(part, in: CGRect(x: 0, y: 0, width: 40, height: 40))
    return dots
  }

  func changed(_ a: [UInt8], _ b: [UInt8]) -> Int {
    zip(a, b).filter { abs(Int($0) - Int($1)) > 6 }.count
  }

  func tap(_ x: Double, _ y: Double) {
    app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap()
    sleep(1)
  }

  func start(_ page: String, _ name: String) {
    open(page)
    // While the page loads, Safari shows a button to stop. A tap in that time can get lost.
    print("NOTE \(name) has loaded: \(app.buttons["ReloadButton"].firstMatch.waitForExistence(timeout: 60))")
    sleep(2)
    let first = look(name + "-0")
    XCTAssertLessThan(changed(first, look(name + "-same")), 8, "the screen changes by itself")
    tap(0.433, 0.295) // a hero
    let hero = look(name + "-1-hero")
    XCTAssertGreaterThan(changed(first, hero), 8, "\(name): the first tap does nothing")
    tap(0.5, 0.756) // on to the weapons
    let arms = look(name + "-2-weapons")
    XCTAssertGreaterThan(changed(hero, arms), 8, "\(name): the button does nothing")
    tap(0.5, 0.4) // a weapon
    XCTAssertGreaterThan(changed(arms, look(name + "-3-fight")), 8, "\(name): the weapon does nothing")
    app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7))
      .press(forDuration: 0.1, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.7)), withVelocity: .slow, thenHoldForDuration: 1.5)
    _ = look(name + "-4-walked")
    tap(0.94, 0.095)
    _ = look(name + "-5-pause")
  }

  func testTaps() {
    // The very first link only opens Safari's start page.
    open("packs.html")
    open("tide.html")
    // Safari explains its menu once, over the page.
    if app.buttons["Close"].firstMatch.waitForExistence(timeout: 5) { app.buttons["Close"].firstMatch.tap() }
    tap(0.92, 0.6)
    start("tide.html", "tide")
    start("mod.html#static-coil", "mod")
  }
}
