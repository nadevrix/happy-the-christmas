// All copy, controls, gameplay tuning, scene layout and model assignments.
export const MODELS = {
  player: { file: 'player.glb', height: 1.8, turn: 0 },
  gift:   { file: 'gift.glb', height: 0.9, turn: 0 },
  enemy:  { file: 'enemy.glb', height: 2, turn: 0 },
  tree:   { file: 'tree.glb', height: 4.5, turn: 0 },
  goal:   { file: 'goal.glb', height: 9, turn: 0 },
}

export const TEXT = {
  title: ['Sleigh', 'Scramble'],
  story: 'The gifts fell off the sleigh! Bring them back.',
  play: 'Play', replay: 'Play again', loading: 'Loading…',
  move: 'Move', run: 'Run', or: 'or', shift: 'Shift', restart: 'Restart',
  gifts: 'Gifts', lives: 'Lives', seconds: 'Seconds left', map: 'Forest map',
  soundOn: 'Turn sound on', soundOff: 'Mute sound',
  intro: 'Collect the gifts and dodge the snowmen!',
  guide: 'Find the gold dots on your map',
  picked: n => n === 1 ? 'Only one gift left!' : `Gift rescued! ${n} to go`,
  hurt: 'Ouch! Run from the snowmen!',
  home: 'All gifts found! Return to the glowing tree!',
  tree: 'Find all the gifts first!',
  hurry: 'Hurry! Time is running out!',
  won: ['Christmas', 'Saved!'], lost: ['Oh', 'Snow!'],
  victory: t => `All gifts delivered with ${t} seconds to spare!`,
  timeout: 'Time ran out! The sleigh took off.',
  caught: 'The snowmen caught you!',
}

export const KEYS = {
  left: ['KeyA','ArrowLeft'], right: ['KeyD','ArrowRight'],
  up: ['KeyW','ArrowUp'], down: ['KeyS','ArrowDown'],
  run: ['ShiftLeft','ShiftRight'], start: ['Enter','Space'], restart: ['KeyR'],
}
export const RULES = {
  seconds: 90, lives: 3, urgent: 10, hintSeconds: 2.6, introSeconds: 5,
  radius: 22, spawn: [0,16], walk: 5, sprint: 8.6, stride: 2.3,
  playerRadius: 0.43, trunkRadius: 0.76, goalRadius: 1.65, finishRadius: 3.35,
  pickupRadius: 1.3, chaseRadius: 8, giveUpRadius: 11, hitRadius: 1.19,
  enemySpeed: 3.25, patrolSpeed: 1.25, patrolDistance: 2.25, enemyRadius: 0.55,
  safeTime: 2, push: 3.1, knockTime: 0.32, shake: 0.17,
  gifts: [[-1.65,11],[8,15],[17,4],[10,-12],[-1,-17],[-14,-11],[-17,4],[-7,1]],
  enemies: [[4.75,7.7],[-10,10],[14,-5],[-6,-10],[-14,-2]],
  trees: [
    [-6,15],[4,18],[12,12],[-13,13],[-10,6],[7,9],[12,3],[-5,6],
    [-14,0],[6,-2],[16,-8],[-9,-5],[-4,-15],[6,-16],[1,-8],[-16,-8],
    [11,-6],[18,8],[-18,9],[-10,-16],[0,20],[-20,-3],[20,-2],
  ],
}
export const VIEW = {
  menu: { fov: 44, distance: 14, height: 2.6, focus: 3.37, offset: 0.19, orbit: 0.068 },
  play: { fov: 58, distance: 7.55, height: 5.32, focus: 2.88, lead: 3.35, smoothing: 12 },
  fog: 0x647dc6, fogNear: 12, fogFar: 54, moon: 0xc6e3ff, warmth: 0xff9036,
  forestRings: [[25,38],[32,46],[41,57]], peaks: 33, huts: 7, hutRadius: 26.5, poles: 54,
  snow: 2650, snowSpeed: 1.08, stars: 1350, flakesArea: 54, flakesHeight: 20,
  lights: 142, baubles: 56, garlandTurns: 5, twinkle: 3,
  pickupParticles: 34, hitParticles: 24, particleLife: 0.82, trailInterval: 0.07,
  maxPixelRatio: 1.65, shadowSize: 2048, seed: 1225,
}
export const NOTES = {
  start: [523,659,784], gift: [988,1319,1568], hit: [196,147,98],
  won: [523,659,784,1047,784,1047,1319], lost: [392,330,294,196], tick: [880],
  volume: 0.09, step: 0.105, decay: 0.52,
}
