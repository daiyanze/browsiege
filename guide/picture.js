const BODY = [
  '..k......k..',
  '...k....k...',
  '...kkkkkk...',
  '..krrrrrrk..',
  '.krwkrrwkrk.',
  '.krrrrrrrrk.',
  '.krrkrrkrrk.',
  '..krrrrrrk..',
];

Browsiege.mod({
  api: 1,
  id: 'pixel-bug',
  version: '1.0.0',
  name: '{{picName}}',
  about: '{{picAbout}}',
  foes: {
    bug: {
      name: '{{picName}}',
      hp: 6,
      speed: 110,
      touch: 5,
      bytes: 1,
      color: '#ff4d4d',
      look: {
        colors: { k: '#1d1a24', r: '#ff4d4d', w: '#ffffff' },
        scale: 3,
        frames: [
          [...BODY, '.k.k....k.k.'],
          [...BODY, '..k.k..k.k..'],
        ],
      },
      waves: { 1: 12, 2: 12, 3: 14, endless: 14 },
    },
  },
});
