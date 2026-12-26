// Exercise two real rounds in an empty local Arena with Node's global WebSocket.
import assert from 'node:assert/strict'
import { connect, interpolate } from '../src/net.js'

const url = process.argv[2] || 'ws://127.0.0.1:8787/room'
const close = []

// Buffer packets so fast broadcasts between assertions cannot be missed.
function inbox(name) {
  const queue = []
  let wake
  function push(msg) {
    queue.push(msg)
    wake?.()
  }
  async function take(type, match = () => true, ms = 5000) {
    const deadline = Date.now() + ms
    while (true) {
      const i = queue.findIndex(msg => msg.type === type && match(msg))
      if (i >= 0) return queue.splice(i, 1)[0]
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(name + ' timed out waiting for ' + type)), deadline - Date.now())
        wake = () => { clearTimeout(timer); resolve() }
      })
    }
  }
  return { push, take }
}

function join(name) {
  const socket = new WebSocket(url)
  close.push(() => socket.close())
  const { push, take } = inbox(name)
  const send = msg => socket.send(JSON.stringify(msg))
  socket.onopen = () => send({ type: 'hello', name })
  socket.onmessage = e => push(JSON.parse(e.data))
  socket.onerror = e => console.error(name, e.message)
  return { send, take }
}

const pose = { x: 2, y: 0, z: 1, ry: Math.PI - 0.1, weapon: 1, anim: 'run', hp: 99 }
const mid = interpolate([
  { at: 0, pose }, { at: 100, pose: { ...pose, x: 6, ry: -Math.PI + 0.1 } },
], 50)
assert.equal(mid.x, 4)
assert.equal(mid.ry, Math.PI)

try {
  // Use the real game client for the host and raw peers to test untrusted input.
  const host = connect('Holly', url)
  close.push(() => host.close())
  const first = inbox('Holly')
  for (const event of ['welcome', 'lobby', 'start', 'states', 'action', 'hit', 'death', 'end']) host.on(event, first.push)
  const waiting = await first.take('welcome')
  assert.equal(waiting.phase, 'waiting')
  assert.equal(waiting.players.length, 1)
  assert.equal(waiting.endsAt, null)

  const second = join('Jingle')
  const guest = await second.take('welcome')
  assert.equal(guest.phase, 'countdown')
  const countdown = await first.take('lobby', msg => msg.phase === 'countdown')
  assert.equal(countdown.players.length, 2)
  assert.equal(countdown.endsAt, guest.endsAt)
  const wait = countdown.endsAt - countdown.now
  assert.ok(wait > 0)
  console.log('waiting -> countdown (' + Math.round(wait / 1000) + ' s)')

  const start = await first.take('start', undefined, wait + 5000)
  assert.deepEqual(start, await second.take('start'))
  assert.equal(start.host, host.id)
  assert.ok(host.isHost)
  assert.equal(start.players.length, 2)
  assert.equal(start.bots.length, 10)
  assert.ok(Number.isInteger(start.seed) && Number.isInteger(start.map))
  assert.equal(start.ring.at(-1).at, start.endsAt)
  assert.ok(start.startedAt >= countdown.endsAt - 50)
  console.log('playing with 2 humans and 10 bots')

  const bot = start.bots[0]
  host.sendState(pose)
  host.sendBots([{ ...pose, id: bot.id }])
  const states = await second.take('states', msg => msg.list.some(p => p.id === bot.id))
  assert.equal(states.list.find(p => p.id === bot.id).hp, bot.hp)
  second.send({ type: 'state', ...pose, id: host.id })
  await first.take('states', msg => msg.list.some(p => p.id === guest.id))
  assert.equal(host.interpolate(guest.id).hp, start.players[1].hp)

  const third = join('Belle')
  const late = await third.take('welcome')
  assert.equal(late.phase, 'playing')
  assert.equal(late.late, true)
  assert.equal(late.endsAt, start.endsAt)
  assert.equal(late.round.seed, start.seed)
  assert.equal(late.round.players.some(p => p.id === late.id), false)
  assert.ok((await third.take('states')).list.some(p => p.id === bot.id))
  host.sendAction('swing', { weapon: 1 })
  const action = await third.take('action')
  assert.deepEqual(action.action, { type: 'swing', data: { weapon: 1 } })
  assert.equal(action.id, host.id)
  console.log('late spectator received poses and action')

  // Repeating a claim cannot award the same gift twice. A second serial acts
  // as a barrier for the first two claims on this socket.
  const claim = dropId => host.sendAction('pickup', { dropId })
  claim(0)
  claim(0)
  claim(1)
  for (const client of [first, second, third]) {
    for (const serial of [0, 1]) {
      const event = await client.take('action', msg => msg.action.type === 'pickup')
      assert.equal(event.id, host.id)
      assert.equal(event.action.data.dropId, serial)
    }
  }
  second.send({ type: 'action', action: { type: 'toyHit', data: { target: bot.id } } })
  const recoil = await first.take('action', msg => msg.action.type === 'toyHit')
  assert.equal(recoil.id, guest.id)
  assert.equal(recoil.action.data.target, bot.id)
  console.log('unique weapon claims and toy hit routed to host')

  const forged = { type: 'hit', by: bot.id, target: host.id, dmg: 99, weapon: 3 }
  third.send({ ...forged, by: late.id })
  second.send(forged)
  second.send({ ...forged, by: guest.id, dmg: -2 })
  host.reportHit({ target: guest.id, by: bot.id, weapon: 1 })
  const hit = await first.take('hit')
  assert.equal(hit.by, bot.id)
  assert.equal(hit.target, guest.id)
  assert.equal(hit.hp, host.round.players[1].hp)
  assert.equal(hit.hp, 2)
  host.reportHit({ target: guest.id, dmg: hit.hp, weapon: 1 })
  const death = await second.take('death')
  assert.deepEqual(death, { type: 'death', id: guest.id, by: host.id, weapon: 1, left: 11 })
  second.send({ ...forged, by: guest.id })
  assert.equal(host.phase, 'playing')
  for (const fighter of start.bots) host.reportHit({ target: fighter.id, dmg: fighter.hp, weapon: 2 })
  const end = await first.take('end')
  assert.deepEqual(end, await third.take('end'))
  assert.equal(end.ranking.length, 12)
  assert.equal(end.ranking[0].id, host.id)
  assert.equal(end.ranking[0].hp, 3)
  assert.equal(end.ranking[0].kills, 11)
  assert.equal(end.ranking.at(-1).id, guest.id)
  assert.equal(end.ranking.at(-1).killedBy, host.id)
  assert.equal(end.ranking.at(-1).weapon, 1)
  assert.ok(end.endsAt - end.now >= 11950)
  console.log('eliminations and ranking OK, waiting for 12 s break')

  const next = await third.take('lobby', msg => msg.phase === 'countdown', 17000)
  assert.ok(next.now >= end.endsAt - 50)
  assert.equal(next.players.length, 3)
  assert.ok(next.players.every(p => !p.late))
  const replay = await third.take('start', undefined, wait + 5000)
  assert.ok(replay.players.some(p => p.id === late.id && p.hp === 3))
  assert.equal(replay.bots.length, 9)
  assert.equal((await first.take('start')).seed, replay.seed)
  host.close()
  const transfer = await third.take('host')
  assert.equal(transfer.host, guest.id)
  second.send({ type: 'bots', list: [{ ...pose, id: replay.bots[0].id }] })
  await third.take('states', msg => msg.list.some(p => p.id === replay.bots[0].id))
  console.log('PASS: next round includes Belle, new host controls bots')
} finally {
  for (const disconnect of close) disconnect()
}
