Browsiege.mod({
  api: 1,
  id: 'coffee',
  version: '1.0.0',
  name: '{{boostName}}',
  about: '{{boostAbout}}',
  numbers: { rules: { startBytes: 100 } },
  boosts: {
    coffee: {
      name: '{{boostName}}',
      about: '{{boostText}}',
      price: 16,
      max: 3,
      like: { haste: 2, armor: -1 },
      buy(game, count) {
        game.heal(10 * count);
      },
    },
  },
});
