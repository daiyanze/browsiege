Browsiege.mod({
  api: 1,
  id: 'nesting-popup',
  version: '1.0.0',
  name: '{{foeName}}',
  about: '{{foeAbout}}',
  foes: {
    nest: {
      name: '{{foeName}}',
      hp: 24,
      speed: 60,
      touch: 10,
      bytes: 2,
      look: { w: 64, h: 44, bar: '#5b3fd6', body: '#ffffff' },
      waves: { 1: 4, 2: 5, 3: 6, endless: 8 },
      step(game, foe, dt) {
        foe.data.wait = (foe.data.wait ?? 2) - dt;
        if (foe.data.wait > 0) return;
        foe.data.wait = 3;
        const angle = Math.atan2(game.player.y - foe.y, game.player.x - foe.x);
        game.bullet({ x: foe.x, y: foe.y, angle, dmg: 6 });
      },
      dies(game, foe) {
        game.spawn('popup', { x: foe.x - 20, y: foe.y }, true);
        game.spawn('popup', { x: foe.x + 20, y: foe.y }, true);
      },
    },
  },
});
