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
];

// Needs the extension. Its card opens a panel with the steps. start: key of the last step.
// levels: pages made for it, as [file, name, line, picture]. web: id of the version above, if there is one.
export const EXTENSION = [
  { id: 'city', name: 'city', line: 'gCityLine', start: 'gStartCity', art: 'home/city', film: true, paint: ['var(--g1)', '#fff'],
    levels: [['level-daily.html', 'cName', 'gCityP', 'play/daily']] },
  { id: 'tide-any', name: 'gTideAny', line: 'gTideAnyLine', start: 'gStartTide', art: 'play/inbox', paint: ['var(--tide)', 'var(--tide-ink)'], web: 'tide',
    levels: [['level-sale.html', 'sName', 'gSaleP', 'play/sale'], ['level-inbox.html', 'nName', 'gInboxP', 'play/inbox']] },
];
