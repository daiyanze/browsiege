import XCTest

/// Opens every game that starts with one click, presses its start button and drags a thumb,
/// all with touches from the system. The start button has to go away. The pictures show the rest.
final class GamesTest: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")

  func shot(_ name: String) -> Data {
    let s = XCUIScreen.main.screenshot()
    let a = XCTAttachment(screenshot: s)
    a.name = name
    a.lifetime = .keepAlways
    add(a)
    return s.pngRepresentation
  }

  /// `first`: how the button begins that leads to the one that starts, if there is a page before it.
  func play(_ id: String, _ start: String, _ way: UIDeviceOrientation, first: String? = nil) {
    XCUIDevice.shared.orientation = way
    XCUIDevice.shared.system.open(URL(string: "http://localhost:8099/en/\(id).html")!)
    sleep(7)
    _ = shot("\(id)-0-open")
    clearTips(way)
    if let first {
      let tile = app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", first)).firstMatch
      XCTAssertTrue(tile.waitForExistence(timeout: 45), "\(id): no \(first)")
      guard tile.exists else { return }
      tile.tap()
      sleep(2)
    }
    let button = app.webViews.buttons[start].firstMatch
    XCTAssertTrue(button.waitForExistence(timeout: 45), "\(id): no start button")
    guard button.exists else { return }
    button.tap()
    sleep(4)
    if button.exists && button.isHittable {
      // Right after a turn of the phone a tap can land beside the button. The list of touches in the log tells.
      _ = shot("\(id)-1-missed")
      print("NOTE \(id): the first tap did nothing, trying again")
      print("NOTE \(id): buttons on the screen: \(app.buttons.allElementsBoundByIndex.map { $0.label })")
      clearTips(way)
      button.tap()
      sleep(4)
    }
    let begun = shot("\(id)-1-begun")
    XCTAssertFalse(button.exists && button.isHittable, "\(id): the start button does nothing")
    app.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.7))
      .press(forDuration: 0.1, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.32, dy: 0.7)), withVelocity: .slow, thenHoldForDuration: 2)
    // The simulator sometimes stops painting any page for a while, also pages that only have text: FRAMES in the log says 0 then.
    // A game that really stands still is still the same after a minute.
    var walked = shot("\(id)-2-walked")
    let until = Date().addingTimeInterval(60)
    while walked == begun && Date() < until {
      print("NOTE \(id): nothing has moved yet")
      sleep(5)
      walked = shot("\(id)-2-walked-late")
    }
    XCTAssertNotEqual(begun, walked, "\(id): the picture stands still")
  }

  /// A new Safari shows tips over the page. One of them covers the start button of the first game and takes its taps.
  /// Only on an upright phone: on its side Safari has tabs, and there "Close" closes the page itself.
  func clearTips(_ way: UIDeviceOrientation) {
    guard way == .portrait else { return }
    // The tip can leave by itself at any moment. A snapshot then throws, where a tap would fail the test.
    let close = app.buttons["Close"].firstMatch
    guard close.exists, let at = try? close.snapshot().frame else { return }
    print("NOTE closing a tip of Safari")
    app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: at.midX, dy: at.midY)).tap()
    sleep(2)
  }

  override func setUp() {
    continueAfterFailure = true
    XCUIDevice.shared.system.open(URL(string: "http://localhost:8099/en/packs.html")!)
    sleep(6)
    // The first page of a new simulator can take most of a minute.
    _ = app.webViews.links.firstMatch.waitForExistence(timeout: 90)
    clearTips(.portrait)
    // The first game in a new simulator takes minutes to open, whichever it is. It gets that time here, so
    // that the first test finds the same Safari as the others. Each test still has to pass by itself.
    guard !GamesTest.warm else { return }
    GamesTest.warm = true
    XCUIDevice.shared.system.open(URL(string: "http://localhost:8099/en/climb.html")!)
    print("NOTE warm after the first game: \(app.webViews.buttons.firstMatch.waitForExistence(timeout: 240))")
    sleep(10)
  }
  static var warm = false

  /// Leaves the next test an upright phone.
  override func tearDown() {
    app.terminate()
    XCUIDevice.shared.orientation = .portrait
  }

  func testBrawl() { play("brawl", "Fight", .landscapeLeft) }
  func testCombo() { play("combo", "Play", .portrait) }
  func testLegion() { play("legion", "Play", .portrait) }
  func testHoops() { play("hoops", "Play", .landscapeLeft) }
  func testCloseAll() { play("closeall", "Go", .landscapeLeft) }
  func testFootball() { play("football", "Kick off", .landscapeLeft) }
  func testScrollToEnd() { play("run", "Go", .landscapeLeft) }
  func testEscape() { play("escape", "Start running", .portrait) }
  func testBackToTop() { play("climb", "Start race", .portrait) }
  func testHiddenPartners() { play("partners", "Deal", .portrait) }
  func testEmptyTrash() { play("pool", "Break", .portrait) }
  func testRunAsAdmin() { play("admin", "Deal", .portrait) }
  func testMaximize() { play("maximize", "Deal", .portrait) }
  func testUnlike() { play("hearts", "Deal", .portrait) }
  func testOneMoreTab() { play("blackjack", "Practice table", .portrait) }
  func testPullToRefresh() { play("slots", "Start", .portrait) }
  func testClearCache() { play("cache", "Start", .portrait) }
  func testBounceRate() { play("pinball", "Start", .portrait) }
  func testCloseDuplicates() { play("pairs", "Start", .portrait) }
  func testNotResponding() { play("chess", "Start", .portrait) }
  func testSplitScreen() { play("xiangqi", "Start", .portrait) }
  func testConnected() { play("gomoku", "Start", .portrait) }
  func testMahjong() { play("mahjong", "Deal", .portrait) }
  func testPullThePlug() { play("plug", "Go", .landscapeLeft, first: "Play") }
  func testClearHistory() { play("history", "Go ashore", .landscapeLeft) }
  func testPortBlocked() { play("blockade", "Set sail", .landscapeLeft) }
  func testLoadMore() { play("patch", "Start", .portrait) }
  func testSelectAll() { play("poker", "Practice table", .portrait) }
  func testSendToAll() { play("bubbles", "Start", .portrait) }
  func testSlideToVerify() { play("slide", "Start", .portrait) }
  func testEndTask() { play("fighter", "Fight", .landscapeLeft) }
  func testBlankTabs() {
    play("patience", "Start", .portrait, first: "Klondike")
    // The first press shows a move, the second makes it.
    for _ in 0..<2 { app.webViews.buttons["Hint"].firstMatch.tap(); sleep(3) }
    XCTAssertTrue(app.webViews.staticTexts["1 move"].firstMatch.exists, "patience: a hint does not move a card")
    _ = shot("patience-3-moved")
  }
  func testBusyLine() { play("busyline", "First person 3D", .landscapeLeft) }
  func testZipBomb() { play("unpack", "First person 3D", .landscapeLeft) }
}
