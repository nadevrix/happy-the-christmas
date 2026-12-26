// All copy, controls, gameplay tuning, scene layout and model assignments.
export const MODELS = {
  player: { file: 'player.glb', height: 1.8, turn: 0 },
  gift:   { file: 'gift.glb', height: 0.9, turn: 0 },
  enemy:  { file: 'enemy.glb', height: 2, turn: 0 },
  plush3: { file: 'plush3.glb', height: 1.9, turn: 0 },
  llama:  { file: 'llama.glb', height: 2.1, turn: 0 },
  saltena:{ file: 'saltena.glb', height: 0.7, turn: 0 },
  rival:  { file: 'rival.glb', height: 1.85, turn: 0 },
  tree:   { file: 'tree.glb', height: 4.5, turn: 0 },
  sleigh: { file: 'sleigh.glb', height: 3, turn: 0.67, passenger: true },
  goal:   { file: 'goal.glb', height: 9, turn: 0 },
}

export const TEXT = {
  title: ['Happy the', 'Christmas'],
  wonRound:'¡Ganaste!', died:'¡Moriste!', expired:'¡Se acabó el tiempo!',
  delivered:'Regalos entregados', gathered:'Recogidos', best:'Mejor combo', elapsed:'Tiempo jugado',
  you:'Tú', feedLimit:4, feedMs:5200, scoreboard:'Marcador',
  menu:'Menú', cleared:'¡Todos los regalos llegaron al trineo!',
  defeated:(name,weapon)=>`${name} te eliminó con ${weapon.toLowerCase()}.`,
  toyNames:{enemy:'Capibara',plush3:'Peluche',llama:'Llama',rival:'Galleta'},
  story: 'Los juguetes se volvieron salvajes. Lleva los regalos al trineo. Que salpique.',
  warning: 'Violencia sangrienta de caricatura', attack: 'Atacar', jump:'Saltar', strike:'J / F', space: 'Espacio', mouse: 'Clic izquierdo',
  kills: 'Bajas', combos: ['¡TRINEO ASESINO!', '¡JO, JO, NO!', '¡DECORA CON TRIPAS!'],
  combo: (word,count)=>count>1 ? `${word} ×${count}` : word,
  play: 'Jugar', replay: 'Volver a jugar', loading: 'Cargando…',
  move: 'Moverse', run: 'Correr', or: 'o', shift: 'Shift', restart: 'Reiniciar',
  gifts: 'Regalos', lives: 'Vidas', seconds: 'Segundos restantes', map: 'Mapa del bosque',
  soundOn: 'Activar sonido', soundOff: 'Silenciar sonido',
  intro: '¡Recoge los regalos! Espacio para saltar · J, F o clic para atacar',
  guide: 'Busca los puntos dorados en el mapa',
  picked: n => n === 1 ? '¡Solo falta un regalo!' : `¡Regalo rescatado! Faltan ${n}`,
  hurt: '¡Auch! ¡Devuelve el golpe con J, F o clic izquierdo!',
  home: '¡Ya tienes todos los regalos! ¡Ve al trineo junto al árbol!',
  tree: '¡Primero encuentra todos los regalos!',
  hurry: '¡Apúrate! ¡Se acaba el tiempo!',
  won: ['Noche de paz.', 'Por fin.'], lost: ['Te abrieron', 'como regalo.'],
  victory: t => `¡Entregaste todos los regalos! Tiempo de sobra: ${t} s`,
  timeout: 'El trineo despegó sin los regalos.',
  caught: '¡Los juguetes te arrancaron el último corazón!',
}

export const KEYS = {
  left: ['KeyA','ArrowLeft'], right: ['KeyD','ArrowRight'],
  up: ['KeyW','ArrowUp'], down: ['KeyS','ArrowDown'],
  run: ['ShiftLeft','ShiftRight'], weapons:['Digit1','Digit2','Digit3','Digit4'], attack: ['KeyJ','KeyF'], jump:['Space'], start: ['Enter'], restart: ['KeyR'],
}
export const RULES = {
  seconds: 90, lives: 3, urgent: 10, hintSeconds: 2.6, introSeconds: 5,
  sleigh: {x:-3.2, z:3.5, r:1.46, delivery:2.75, seat:0.72, baseScale:[0.93,0.68,0.9], yaw:1.02},
  radius: 22, spawn: [0,16], walk: 5, sprint: 8.6, stride: 2.3,
  playerRadius: 0.43, trunkRadius: 0.76, goalRadius: 1.65, finishRadius: 3.35,
  pickupRadius: 1.3, chaseRadius: 8, giveUpRadius: 11, hitRadius: 1.19,
  enemySpeed: 3.25, patrolSpeed: 1.25, patrolDistance: 2.25, enemyRadius: 0.55,
  safeTime: 2, push: 3.1, knockTime: 0.32, shake: 0.17,
  snacks: [[3,13],[-9,7],[11,-3],[-8,-12],[1,-6],[15,8]],
  gifts: [[-1.65,11],[8,15],[17,4],[10,-12],[-1,-17],[-14,-11],[-17,4],[-7,1]],
  enemies: [[4.75,7.7],[-10,10],[14,-5],[-6,-10],[-14,-2]],
  trees: [
    [-6,15],[4,18],[12,12],[-13,13],[-10,6],[7,9],[12,3],[-5,6],
    [-14,0],[6,-2],[16,-8],[-9,-5],[-4,-15],[6,-16],[1,-8],[-16,-8],
    [11,-6],[18,8],[-18,9],[-10,-16],[0,20],[-20,-3],[20,-2],
  ],
}
export const VIEW = {
  menu: { fov: 44, distance: 14.95, height: 2.6, focus: 3.65, offset: 0.19, orbit: 0.068 },
  play: { fov: 58, distance: 7.55, height: 5.32, focus: 2.88, lead: 3.35, smoothing: 12 },
  fog: 0x647dc6, fogNear: 12, fogFar: 54, moon: 0xc6e3ff, warmth: 0xff9036,
  forestRings: [[25,38],[32,46],[41,57]], peaks: 33, huts: 7, hutRadius: 26.5, poles: 54,
  snow: 2650, snowSpeed: 1.08, stars: 1350, flakesArea: 54, flakesHeight: 20,
  tripoLights: {bottom:1.6, top:6.82, turns:4, offset:0.084, radius:0.069,
    starY:8.19, starZ:0.55, glowSize:4.5, glowColor:0xffb431, glowStrength:0.93},
  lights: 142, baubles: 56, garlandTurns: 5, twinkle: 3,
  pickupParticles: 34, particleLife: 0.82, trailInterval: 0.07,
  maxPixelRatio: 1.65, shadowSize: 2048, seed: 1225,
}
export const NOTES = {
  boom:[117,68,42], jump: [392,784], start: [523,659,784], gift: [988,1319,1568], hit: [196,147,98],
  won: [523,659,784,1047,784,1047,1319], lost: [392,330,294,196], tick: [880],
  volume: 0.09, step: 0.105, decay: 0.52,
}

export const COMBAT = {
  comboWindow: 2.6, popupMs: 1150,
  popupFrames: [
      {opacity:0,transform:'translate(-50%,40%) rotate(-6deg) scale(.55)'},
      {opacity:1,transform:'translate(-50%,0) rotate(-6deg) scale(1.14)',offset:0.15},
      {opacity:1,transform:'translate(-50%,0) rotate(-6deg)',offset:0.72},
      {opacity:0,transform:'translate(-50%,-60%) rotate(-6deg)'}
    ],
  reach: 2.4, swingTime: 0.32, mouseButton: 0,
  grip: [-0.81,1.11,-0.03], maxWeaponHeight:1.28, bladeSize:0.86, fishSize:0.83, starGrip:0.12, parcelGrip:-0.055, mitten: [0,-0.41,0], bottom: -0.24,
  shaft: 1.39, hook: 0.277, thickness: 0.094, stripes: 18, sides: 12,
  idleTilt: 0.34, sweep: 1.34, swingLift: 1.44, raisedArm: -1.19,
  windup: 0.19, recovery: 0.78, menuTilt: -0.11, slashLength: 1.14, trailAngle: 1.12,
  trailWidth: 0.19, trailHeight: 0.95, trailAlpha: 0.64,
  red: 0xff0c35, white: 0xfff9df, trailColor: 0xffedac,
}

export const GORE = {
  slowTime: 0.12, timeScale: 0.22, shake: 0.15, drops: 88, hitDrops: 31,
  dropSegments: 7, capacity: 600, gravity: 17, originHeight: 0.95, spread: [0.6,5], lift: [3,10.7],
  radius: [0.043,0.125], stretch: 1.7, blood: [0xff0033,0xda001a,0xff1a2e],
  maxSplats: 80, splatSize: [3.1,5.2], hitScale: 0.48, splatY: 0.026,
  stain: 0xce0024, textureSize: 256, poolRadius: 0.21, streaks: 21, satellites: 32,
  streakLength: [0.2,0.41], streakWidth: [0.009,0.059], fleck: [0.007,0.027],
  stuffing: 0xfff3dc, fabric: 0xc20822, scraps: [0.18,0.24,0.16], puffs: [0.24,0.19,0.29,0.18],
  chunkCap: 36, chunkLife: 2.7, fade: 0.46, bounce: 0.48, drag: 0.7,
  spin: 9, floor: 0.16, chunkSpeed: 0.72, snow: 0xf6fcff, carrot: 0xff6100,
  hat: 0x1f1838, band: 0xe00829, head: 0.38, body: 0.48,
  brim: [0,0,0,0.42,0.42,0.07], crown: [0,0.15,0,0.27,0.24,0.32],
  ribbon: [0,0.083,0,0.255,0.25,0.084], nose: [0,0,0,0.01,0.095,0.48],
  squish: {duration:0.28, cutoff:1900, finish:88, resonance:5, volume:0.42, endGain:0.001, bubbles:7},
}

export const FACTIONS = {
  rivals: [[0.9,9.2],[-3.15,9.24],[11,-1],[-3,-13],[-16,7]],
  menuCookie: [1.98,5.3,-0.31,0.81], menuShadow: [1.52,0.85],
  duelRange: 6, clash: 1.14, charge: 4.35, respawn: 4, spawnBuffer: 5,
  spawnAttempts: 16, winChance: 0.5, mapColor:'#ff8c45',
}

export const COOKIE = {
  dough: 0xd1752c, frosting: 0xfff5cc, chocolate: 0x311027, blush: 0xff464d,
  gumdrops: [0x09d9ca,0xff1e53,0xffdc18], bow: 0x079b72,
  head: [0,1.47,0,0.49,0.464,0.235], body: [0,0.802,0,0.362,0.45,0.218],
  arm: [0.475,0.933,0,0.34,0.15,0.146], armAngle: 0.39,
  leg: [0.227,0.339,0,0.163,0.371,0.168], legAngle: 0.355,
  eye: [0.176,1.51,0.22,0.054,0.074,0.034], sparkle: [0.161,1.541,0.249,0.017],
  cheek: [0.294,1.411,0.187,0.066,0.042,0.034],
  bowLoop: [0.119,1.088,0.186,0.141,0.103,0.066],
  band: [0.61,0.998,0,0.042,0.154,0.145], sock: [0.275,0.213,0,0.168,0.042,0.173],
  buttonY: 0.589, spacing: 0.154, buttonZ: 0.215, buttonSize: 0.064,
  smile: [[-0.151,1.371,0.221],[0,1.296,0.23],[0.151,1.371,0.221]],
  trim: [[-0.35,1.694,0.121],[-0.163,1.719,0.191],[0,1.662,0.22],[0.19,1.735,0.18],[0.35,1.69,0.121]],
  piping: 0.024, segments: 20, sides: 7,
}

export const JUMP={duration:0.79,height:2.48,radius:1.66,stretch:0.2,squash:0.38,recover:0.23,
  flat:0.065,width:1.6,ring:[0.87,1,48],ringY:0.045,ringSize:2.8,ringLife:0.46,corpseLife:1.6}

export const ARMS={
  names:['Katana de caramelo','Pez espada congelado','Shuriken de estrella navideña','Regalo bomba'],
  hint:'1–4 Armas', cooldown:[0.27,0.62,0.78,1.05],
  gold:0xffcd2b, ice:0x62dcff, fin:0x2852bd, dark:0x231636, spark:0xff793e,
  guard:[0,0.2,0,0.24,0.24,0.085], hilt:[0,0,0,0.079,0.079,0.53],
  bladeBands:12, bladeStep:0.124, bladeWidth:0.17, bladeDepth:0.079, point:[0,1.84,0,0,0.116,0.28,4],
  fishBody:[0,0.67,0,0.222,0.61,0.165], fishBill:[0,1.63,0,0,0.075,0.99],
  fishEye:[0,1.04,0.138,0.059], fishTail:[0.134,0.104,0,0.124,0.245,0.082],
  fishTilt:0.7, fishReach:3.9, fishCone:0.54, thrust:1.22, thrustTime:0.17,
  pinTime:0.17, flight:0.94, fling:11, altitude:4.2, flips:14, skewerHeight:0.67,
  starRadius:0.54, starInset:0.23, points:5, depth:0.088, spin:29, starRange:12,
  hits:3, hop:0.27, trail:0.16, trailSize:0.085, whirl:0.59, starDeath:0.45,
  throwHeight:1.12, fuse:0.94, lobFraction:0.64, bombReach:4.7, closeLob:2.45, minThrow:0.08, stabOffset:0.65, stabLength:2.64, lobHeight:2.1,
  ticks:5, bombScale:0.76, blast:4.5, shake:0.47, burn:0x421c31, scorchLife:90, mark:0.032,
  blastLife:0.38, blastFling:5.1, blastHeight:5, blastTime:0.7, blastPush:4.8,
  sliceTime:1.05, spread:1.55, fall:0.9, seam:0.355, bloodWidth:2.5, sheetHeight:0.95,
  trailSegments:24, heldHeight:0.29, katanaTip:0.25,
}

export const ACTING={
  windup:0.31, celebrate:0.54, bounce:0.73, stride:3.5, bob:0.15, tilt:0.145,
  lean:0.18, pull:0.34, swing:1.5, recovery:0.22, flinch:0.36, pain:0.44,
  twist:0.61, runTilt:0.085, sprintBob:0.18, walkBob:0.119, victorySpin:2.3,
  paw:[-0.53,0.78,0.42], hand:[-0.71,1.04,0.09],
  icicle:[0,0.44,0,0,0.138,0.89,6], haft:[0,0,0,0.055,0.055,0.51],
  pommel:[0,0.087,0,0.174,0.174,0.07], chainStart:[0,0.24,0], chainEnd:[-0.324,0.566,0],
  chainRadius:0.024, ornament:0.222, stripe:0.065, brandish:0.53, weaponAngle:0.46,
  throwYaw:1.73, lobPitch:1.23, follow:-0.46,
}

export const MAPS=[
  {name:'Noche de paz',icon:'☾',sky:[0x907cc8,0x334984,0x0c153e],fog:VIEW.fog,light:VIEW.moon,ambient:0xb6c9ff,
   floor:0x9cbaff,friction:0,trees:RULES.trees,gifts:RULES.gifts,enemies:RULES.enemies,rivals:FACTIONS.rivals},
  {name:'Lago helado',icon:'❄',sky:[0xffb259,0xdd638f,0x502773],fog:0xf1a3be,light:0xffd9ac,ambient:0xc5eaff,
   floor:0xc2f7ff,friction:2.7,trees:RULES.trees.filter((_,i)=>i%3===0),
   gifts:[[0,10],[10,14],[18,1],[11,-11],[0,-18],[-11,-12],[-18,0],[-10,9]],
   enemies:[[5,7],[-12,4],[15,-3],[-5,-12],[-12,-6]],rivals:FACTIONS.rivals},
  {name:'Taller en llamas',icon:'♨',sky:[0xff7716,0xc41e25,0x470514],fog:0xff7024,light:0xff9951,ambient:0xff8670,
   floor:0xcf8473,friction:0,embers:true,trees:RULES.trees,gifts:RULES.gifts,
   enemies:[...RULES.enemies,[12,7],[-7,-1],[3,-15]],
   rivals:[...FACTIONS.rivals,[-11,11],[8,-9],[15,6]]},
]
export const WEATHER={ember:0xffbe40,rise:2.35,iceShine:82,iceSpecular:0xb4ecff,fireTint:0xff6644}

// Original eight-bar C major score. Each entry is an eighth note, zero is a rest.
export const MUSIC={
  bpm:132, urgentBpm:168, subdivision:2, lookAhead:0.14, interval:35,
  lead:[
    [76,79,84,0,81,79,76,0],
    [74,77,81,79,77,0,74,71],
    [72,76,79,0,84,83,79,76],
    [81,0,77,81,84,0,81,79],
    [76,79,84,88,86,84,79,0],
    [81,77,0,72,76,77,81,0],
    [83,81,79,74,77,74,71,0],
    [72,79,76,0,84,0,0,79],
  ],
  harmony:[[36,43,64,67],[31,38,59,65],[36,43,60,64],[29,36,57,60],
    [36,43,64,67],[29,36,57,60],[31,38,59,65],[36,43,60,64]],
  tuning:440, reference:69, octave:12, attack:0.005, floor:0.0001,
  glock:[[1,0.049,0.48],[2.01,0.014,0.21],[3.07,0.006,0.11]],
  bass:0.076, bassDecay:0.23, chord:0.023, chordDecay:0.14,
  bells:[3137,4171,5423,6091], bellVolume:0.006, bellDecay:0.087, accent:0.46,
  munch:[430,66,0.19,0.24,'triangle'],
  shot:[510,95,0.096,0.15,'triangle'], squeak:[630,1460,0.105,0.068], pop:[820,89,0.13,0.16],
}

export const DROPS={
  first:1.2, interval:8, count:4, altitude:6, fall:2.25, offset:5.6, clearance:1.55,
  retrieve:6.4, pickup:1.48, gunScale:0.72, enemyDelay:1.4, enemyInterval:2.3,
  standOff:6.5, enemyRange:14, enemySpeed:4.9, enemyRadius:0.82, enemyAmmo:4,
  marker:'#2affff', dot:12, center:5, color:0x26ffff, wrap:0x8d25ec, warning:0xff3054,
  glow:[0,0.62,0,4.3,0.95], halo:[0.88,1.06,36], canopy:[1.12,16,8,0,Math.PI*2,0,Math.PI/2],
  canopyY:2.18, stretch:0.65, line:0.02, lines:8, knot:0.77, wobble:3.2, sway:0.18,
  landed:'¡Paquete turquesa! Acércate para armarte', equipped:name=>name+'. Mantén presionado el ataque para disparar',
  ammo:(name,n)=>name+' · '+n, slot:'5 · Munición', stored:'1–4 Armas · 5 A distancia', inner:'#233365', key:'Digit5', trigger:'MousePrimary',
  start:4, gatling:4, shotgun:5, rocket:6, height:1.12, muzzle:1.23, kick:0.21,
  angleSegments:36, opacity:0.24, sightWidth:0.044, rim:0.18, floor:0.048, bolt:0.125, enemyBall:0.3,
  impact:1.18, blast:4.9, pellets:11, recoil:8.8, hitTime:0.36, jitter:0.11,
  holes:10, patch:0.105, patchWidth:0.8, patchHeight:1.15, patchZ:0.44,
  fireworks:[0xff487e,0xffd434,0x00ffff,0x89ff51,0xd57aff], sparks:42, duration:0.72,
  barrelY:0.16, handle:[0,0,0,0.17,0.41,0.19], stock:[0,0.16,0.16,0.41,0.39,0.72],
  badge:[0,0.16,0.22,0.248], tubes:[5,2,1], bore:[0.066,0.128,0.237],
  separation:[0.15,0.145,0], barrelStart:0.39, band:0.13, lip:1.18, collar:1.17,
  snow:[0,0.45,0.16,0.19], fuse:[0,0.47,0,0.085], cap:[0,0.4,0,0.25,0.25,0.19],
  guns:[
    {name:'Gatling de bolas de nieve', ammo:32, reach:8.5, spread:0.15, cooldown:0.105, color:0x68ebff, speed:35},
    {name:'Escopeta cascanueces', ammo:7, reach:10, spread:0.56, cooldown:0.62, color:0xff5047, speed:39},
    {name:'Bazuca de fuegos artificiales', ammo:4, reach:25, spread:0.043, cooldown:0.92, color:0xff62e8, speed:19},
  ],
}
for(const gun of DROPS.guns) {
  ARMS.names.push(gun.name)
  ARMS.cooldown.push(gun.cooldown)
}

export const MODES={
  choices:['Entrenamiento','Masacre','En línea'], online:2, default:1, training:0, label:'Modo de juego',
  spacing:1.95, approach:2.2, formation:2.18, row:2.55, lanes:[0,-1,1,-2,2], practice:'Practica con galletas inofensivas y sin límite de tiempo. ¡Prueba las armas de los paquetes turquesa!',
  controls:['WASD / Flechas · Moverse     Shift · Correr     Espacio · Saltar',
    'Clic / J / F · Atacar     1–4 · Armas     5 · A distancia     R · Reiniciar'],
  intro:'¡Sin prisa! Prueba aplastar una galleta de un salto',
  victory:'¡Entregaste todos los regalos! ¿Todo listo para la Masacre?',
}

export const ONLINE={
  story:'Noche de paz · Enfréntate a jugadores y juguetes. ¡Sé el último en pie!',
  intro:'¡Sobrevive! Los puntos rojos son rivales y los turquesa son armas.',
  death:(name,n)=>`${name} cayó. Quedan ${n}`, alive:n=>`En pie: ${n}`,
  out:place=>`Te abrieron como regalo · Puesto ${place}`,
  watching:name=>`Sigues a ${name} · ← → o clic para cambiar`, winner:'¡Campeón de la Navidad!', exit:'Salir · Esc',
  maxStep:0.25, treeClearance:4.3, radius:4.3, toyRadius:16, toySpeed:2.45, recovery:1.65, recoil:0.72, finalMs:1450,
  packageMin:4, packageMax:15, packageAttempts:48,
  title:'En línea', name:'Tu nombre de juguete', join:'Entrar a la sala', leave:'Salir',
  names:['Reno Chueco','Oso con Hipo','Pato de Lana','Duende Turbo','Bubu de Nieve','Galletón'],
  connecting:'Conectando…', waiting:'Esperando a otro jugador…', retry:'Reintentar',
  closed:'Se perdió la conexión con la sala.', countdown:s=>`La ronda empieza en ${s}…`,
  connected:'En la sala', me:' (tú)', toastMs:3000,
  spectator:(n,s)=>`Ronda en curso · entras en la siguiente · quedan ${n} en pie · ${clockText(s)}`,
  ended:'Clasificación', next:s=>`Volvemos a la sala en ${s}…`,
  won:name=>`¡Ganó ${name}!`,
  columns:['Puesto','Combatiente','Bajas','Eliminado por','Arma'],
  standing:'En pie', disconnected:'Desconexión',
  weapons:{stomp:'Pisotón',dagger:'Daga de hielo',flail:'Bola navideña',toy:'Golpe de juguete',ring:'Tormenta'},
}

export function clockText(seconds) {
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
