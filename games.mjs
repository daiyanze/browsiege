// Every game on the site, in the order the games page shows them. The page, the menus and the footer are built
// from these two lists, so a new game is one entry here, its words in i18n/*.json and its pictures.
//
// name, line: keys in i18n/*.json. The line is one short sentence, it has to fit on a small card.
// art: picture in site/, without "-<language>.webp". film: true if there is an .mp4 of the same name.
// paint: colour of the card and of its text, as CSS variables or colours. They should differ from the neighbours'.

// Opens with one click, nothing to install. where: key of the words for the devices it runs on.
export const PLAY = [
  { id: 'tide', href: 'tide.html', name: 'gTide', line: 'gTideLine', where: 'gBoth', art: 'home/tide', film: true, paint: ['var(--tide)', 'var(--tide-ink)'] },
  { id: 'escape', href: 'escape.html', name: 'gEscape', line: 'gEscapeLine', where: 'gBoth', art: 'play/escape', film: true, paint: ['#5b3a5c', '#fff6e2'] },
  { id: 'siege', href: 'siege.html', name: 'gSiege', line: 'gSiegeLine', where: 'gBoth', art: 'play/siege', film: true, paint: ['#0d6b5e', '#fff'] },
  { id: 'history', href: 'history.html', name: 'gHistory', line: 'gHistoryLine', where: 'gBoth', art: 'play/history', film: true, paint: ['#4d6b1a', '#fff'] },
  { id: 'brawl', href: 'brawl.html', name: 'gBrawl', line: 'gBrawlLine', where: 'gBoth', art: 'play/brawl', film: true, paint: ['#b3261e', '#fff'] },
  { id: 'fighter', href: 'fighter.html', name: 'gFighter', line: 'gFighterLine', where: 'gBoth', art: 'play/fighter', film: true, paint: ['#6b2f8f', '#fff'] },
  { id: 'bubbles', href: 'bubbles.html', name: 'gBubbles', line: 'gBubblesLine', where: 'gBoth', art: 'play/bubbles', film: true, paint: ['#1b4a92', '#fff'] },
  { id: 'combo', href: 'combo.html', name: 'gCombo', line: 'gComboLine', where: 'gBoth', art: 'play/combo', film: true, paint: ['#23356e', '#fff'] },
  { id: 'legion', href: 'legion.html', name: 'gLegion', line: 'gLegionLine', where: 'gBoth', art: 'play/legion', film: true, paint: ['#a3410f', '#fff'] },
  { id: 'hoops', href: 'hoops.html', name: 'gHoops', line: 'gHoopsLine', where: 'gBoth', art: 'play/hoops', film: true, paint: ['#4a3690', '#fff'] },
  { id: 'closeall', href: 'closeall.html', name: 'gCloseall', line: 'gCloseallLine', where: 'gBoth', art: 'play/closeall', film: true, paint: ['#1f3f8f', '#fff'] },
  { id: 'football', href: 'football.html', name: 'gFootball', line: 'gFootballLine', where: 'gBoth', art: 'play/football', film: true, paint: ['#1d6b34', '#fff'] },
  { id: 'plug', href: 'plug.html', name: 'gPlug', line: 'gPlugLine', where: 'gBoth', art: 'play/plug', film: true, paint: ['#2b3f8c', '#fff'] },
  { id: 'busyline', href: 'busyline.html', name: 'gBusyline', line: 'gBusylineLine', where: 'gBoth', art: 'play/busyline', film: true, paint: ['#7a3d12', '#fff'] },
  { id: 'blockade', href: 'blockade.html', name: 'gBlockade', line: 'gBlockadeLine', where: 'gBoth', art: 'play/blockade', film: true, paint: ['#0f4f78', '#fff'] },
  { id: 'run', href: 'run.html', name: 'gRun', line: 'gRunLine', where: 'gBoth', art: 'play/run', film: true, paint: ['#8a2f5d', '#fff'] },
  { id: 'slide', href: 'slide.html', name: 'gSlide', line: 'gSlideLine', where: 'gBoth', art: 'play/slide', film: true, paint: ['#9c4524', '#fff'] },
  { id: 'patch', href: 'patch.html', name: 'gPatch', line: 'gPatchLine', where: 'gBoth', art: 'play/patch', film: true, paint: ['#6a3a8a', '#fff'] },
  { id: 'climb', href: 'climb.html', name: 'gClimb', line: 'gClimbLine', where: 'gBoth', art: 'play/climb', film: true, paint: ['#1c5f8a', '#fff'] },
  { id: 'partners', href: 'partners.html', name: 'gPartners', line: 'gPartnersLine', where: 'gBoth', art: 'play/partners', film: true, paint: ['#5a2a86', '#fff'] },
  { id: 'admin', href: 'admin.html', name: 'gAdmin', line: 'gAdminLine', where: 'gBoth', art: 'play/admin', film: true, paint: ['#a3212b', '#fff'] },
  { id: 'maximize', href: 'maximize.html', name: 'gMaximize', line: 'gMaximizeLine', where: 'gBoth', art: 'play/maximize', film: true, paint: ['#1c4e9c', '#fff'] },
  { id: 'hearts', href: 'hearts.html', name: 'gHearts', line: 'gHeartsLine', where: 'gBoth', art: 'play/hearts', film: true, paint: ['#b0336b', '#fff'] },
  { id: 'pool', href: 'pool.html', name: 'gPool', line: 'gPoolLine', where: 'gBoth', art: 'play/pool', film: true, paint: ['#7d5200', '#fff'] },
  { id: 'poker', href: 'poker.html', name: 'gPoker', line: 'gPokerLine', where: 'gBoth', art: 'play/poker', film: true, paint: ['#8a1f3c', '#fff'] },
  { id: 'blackjack', href: 'blackjack.html', name: 'gBlackjack', line: 'gBlackjackLine', where: 'gBoth', art: 'play/blackjack', film: true, paint: ['#125c3a', '#fff'] },
  { id: 'slots', href: 'slots.html', name: 'gSlots', line: 'gSlotsLine', where: 'gBoth', art: 'play/slots', film: true, paint: ['#8a4f00', '#fff'] },
  { id: 'cache', href: 'cache.html', name: 'gCache', line: 'gCacheLine', where: 'gBoth', art: 'play/cache', film: true, paint: ['#7a1fb8', '#fff'] },
  { id: 'pinball', href: 'pinball.html', name: 'gPinball', line: 'gPinballLine', where: 'gBoth', art: 'play/pinball', film: true, paint: ['#1f6470', '#fff'] },
  { id: 'pairs', href: 'pairs.html', name: 'gPairs', line: 'gPairsLine', where: 'gBoth', art: 'play/pairs', film: true, paint: ['#4450c8', '#fff'] },
  { id: 'patience', href: 'patience.html', name: 'gPatience', line: 'gPatienceLine', where: 'gBoth', art: 'play/patience', film: true, paint: ['#0f5c63', '#fff'] },
  { id: 'chess', href: 'chess.html', name: 'gChess', line: 'gChessLine', where: 'gBoth', art: 'play/chess', film: true, paint: ['#3d3591', '#fff'] },
  { id: 'xiangqi', href: 'xiangqi.html', name: 'gXiangqi', line: 'gXiangqiLine', where: 'gBoth', art: 'play/xiangqi', film: true, paint: ['#a3342b', '#fff'] },
  { id: 'gomoku', href: 'gomoku.html', name: 'gGomoku', line: 'gGomokuLine', where: 'gBoth', art: 'play/gomoku', film: true, paint: ['#1d5a56', '#fff'] },
  { id: 'mahjong', href: 'mahjong.html', name: 'gMahjong', line: 'gMahjongLine', where: 'gBoth', art: 'play/mahjong', film: true, paint: ['#8a5a00', '#fff'] },
  { id: 'unpack', href: 'unpack.html', name: 'gUnpack', line: 'gUnpackLine', where: 'gBoth', art: 'play/unpack', film: true, paint: ['#2d4a57', '#fff'] },
];

// Needs the extension. Its card opens a panel with the steps. start: key of the last step.
// levels: pages made for it, as [file, name, line, picture]. web: id of the version above, if there is one.
export const EXTENSION = [
  { id: 'city', name: 'city', line: 'gCityLine', start: 'gStartCity', art: 'home/city', film: true, paint: ['var(--g1)', '#fff'],
    levels: [['level-daily.html', 'cName', 'gCityP', 'play/daily']] },
  { id: 'tide-any', name: 'gTideAny', line: 'gTideAnyLine', start: 'gStartTide', art: 'play/inbox', paint: ['var(--tide)', 'var(--tide-ink)'], web: 'tide',
    levels: [['level-sale.html', 'sName', 'gSaleP', 'play/sale'], ['level-inbox.html', 'nName', 'gInboxP', 'play/inbox']] },
];
