Browsiege.mod({
  api: 1,
  id: 'firework',
  version: '1.0.0',
  name: '{{weaponName}}',
  about: '{{weaponAbout}}',
  weapons: {
    firework: {
      name: '{{weaponName}}',
      short: '{{weaponShort}}',
      about: '{{weaponAbout}}',
      dmg: 7,
      cd: 1.2,
      range: 200,
      starter: true,
      fire(game, shot) {
        const count = 6 + shot.level * 2;
        for (let i = 0; i < count; i++) {
          game.shoot({
            angle: shot.angle + (i / count) * Math.PI * 2,
            dmg: shot.dmg,
            range: shot.range,
            speed: 420,
            color: '#ffd400',
          });
        }
      },
    },
  },
});
