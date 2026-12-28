import XCTest

/// Plays the start of Popup Tide in Safari with touches from the system. Touches made by a script
/// arrive even where a finger's do not, so nothing else finds that kind of fault.
final class TapTest: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")

  func open(_ page: String) {
    XCUIDevice.shared.system.open(URL(string: "http://localhost:8099/en/\(page)")!)
    sleep(8)
  }

  func look(_ name: String) -> Data {
    let image = XCUIScreen.main.screenshot().image
    let a = XCTAttachment(image: image)
    a.name = name
    a.lifetime = .keepAlways
    add(a)
    // The heading and the first cards: no clock, nothing that moves by itself.
    let w = CGFloat(image.cgImage!.width), h = CGFloat(image.cgImage!.height)
    return UIImage(cgImage: image.cgImage!.cropping(to: CGRect(x: 0, y: h * 0.16, width: w, height: h * 0.4))!).pngData()!
  }

  func tap(_ x: Double, _ y: Double) {
    app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap()
    sleep(1)
  }

  func start(_ page: String, _ name: String) {
    open(page)
    let first = look(name + "-0")
    XCTAssertEqual(first, look(name + "-same"), "the screen changes by itself")
    tap(0.433, 0.295) // a hero
    let hero = look(name + "-1-hero")
    XCTAssertNotEqual(first, hero, "\(name): the first tap does nothing")
    tap(0.5, 0.756) // on to the weapons
    let arms = look(name + "-2-weapons")
    XCTAssertNotEqual(hero, arms, "\(name): the button does nothing")
    tap(0.5, 0.4) // a weapon
    XCTAssertNotEqual(arms, look(name + "-3-fight"), "\(name): the weapon does nothing")
    app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7))
      .press(forDuration: 0.1, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.7)), withVelocity: .slow, thenHoldForDuration: 1.5)
    _ = look(name + "-4-walked")
    tap(0.94, 0.095)
    _ = look(name + "-5-pause")
  }

  func testTaps() {
    // The very first link only opens Safari's start page.
    open("packs.html")
    start("tide.html", "tide")
    start("mod.html#static-coil", "mod")
  }
}
