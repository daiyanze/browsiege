Browsiege.mod({
  api: 1,
  id: 'free-lunch',
  version: '1.0.0',
  name: '{{hookName}}',
  about: '{{hookAbout}}',
  on: {
    waveStart(game) {
      game.heal(20);
    },
    foeDies(game, foe) {
      game.run.closed = (game.run.closed || 0) + 1;
      if (game.run.closed % 10 === 0) {
        game.drop(foe.x, foe.y, 5);
        game.text(foe.x, foe.y, '+5', '#ffd400');
      }
    },
  },
});
