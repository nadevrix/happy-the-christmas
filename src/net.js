// Standalone room connection, server clock and buffered remote fighter poses.
const FRAME_MS = 1000 / 12
const DELAY_MS = 110

function roomUrl() {
  const url = new URL(import.meta.env?.VITE_ROOM_URL || '/room', location.href)
  if (url.protocol === 'http:') url.protocol = 'ws:'
  if (url.protocol === 'https:') url.protocol = 'wss:'
  return url.href
}

// Render a little behind the latest packets and turn along the shorter arc.
export function interpolate(samples, time) {
  if (!samples?.length) return null
  const i = samples.findIndex(sample => sample.at >= time)
  if (i < 0) return samples.at(-1).pose
  if (i === 0) return samples[0].pose
  const { at, pose: a } = samples[i - 1]
  const { at: end, pose: b } = samples[i]
  const t = (time - at) / (end - at)
  const angle = b.ry - a.ry
  return {
    ...b,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
    ry: a.ry + Math.atan2(Math.sin(angle), Math.cos(angle)) * t,
  }
}

function pose({ id, x, y, z, ry, weapon, anim, hp }) {
  return { id, x, y, z, ry, weapon, anim, hp }
}

// Keep the 12 Hz cadence across uneven render frames without bursts after a pause.
function nextFrame(previous, now) {
  return Math.max(previous + FRAME_MS, now + FRAME_MS / 2)
}

export function connect(name, url = roomUrl()) {
  const socket = new WebSocket(url)
  const listeners = new Map()
  const tracks = new Map()
  const fighters = new Map()
  let offset = 0
  let nextState = 0
  let nextBots = 0

  const net = {
    id: null, late: false, round: null, ranking: null,
    lobby: { phase: 'connecting', players: [], endsAt: null },
    get phase() { return this.lobby.phase },
    get isHost() { return !!this.id && this.round?.host === this.id },
    now: () => Date.now() + offset,
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set())
      const callbacks = listeners.get(event)
      callbacks.add(fn)
      return () => callbacks.delete(fn)
    },
    sendState(state) {
      const now = performance.now()
      if (!fighters.get(net.id)?.hp || now < nextState) return
      nextState = nextFrame(nextState, now)
      send({ type: 'state', ...pose(state), id: net.id })
    },
    sendAction(type, data, id = net.id) {
      if (controls(id)) send({ type: 'action', id, action: { type, data } })
    },
    reportHit({ target, by = net.id, dmg = 1, weapon }) {
      if (controls(by)) send({ type: 'hit', target, by, dmg, weapon })
    },
    sendBots(list) {
      const now = performance.now()
      if (!net.isHost || now < nextBots) return
      nextBots = nextFrame(nextBots, now)
      send({ type: 'bots', list: list.map(pose) })
    },
    interpolate(id, now = performance.now()) {
      return interpolate(tracks.get(id), now - DELAY_MS)
    },
    close: () => socket.close(),
  }

  function controls(id) {
    const fighter = fighters.get(id)
    return fighter?.hp > 0 && (fighter.bot ? net.isHost : id === net.id)
  }

  function send(message) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
  }

  function emit(event, message) {
    for (const fn of listeners.get(event) || []) fn(message)
  }

  function setRound(round) {
    net.round = round
    fighters.clear()
    tracks.clear()
    nextState = nextBots = 0
    if (!round) return
    for (const f of [...round.players, ...round.bots]) fighters.set(f.id, f)
  }

  function receive(msg) {
    if (msg.phase) {
      offset = msg.now - Date.now()
      net.lobby = { phase: msg.phase, players: msg.players, endsAt: msg.endsAt }
      if (msg.type === 'welcome') net.id = msg.id
      net.late = !!msg.players.find(p => p.id === net.id)?.late
      net.ranking = msg.phase === 'ended' ? msg.ranking ?? net.ranking : null
    }
    switch (msg.type) {
      case 'welcome':
        setRound(msg.round ?? null)
        break
      case 'start':
        setRound(msg)
        break
      case 'host':
        net.round.host = msg.host
        break
      case 'hit':
        fighters.get(msg.target).hp = msg.hp
        for (const sample of tracks.get(msg.target) || []) sample.pose.hp = msg.hp
        break
      case 'death':
        tracks.delete(msg.id)
        Object.assign(fighters.get(msg.id), { place: msg.left + 1, killedBy: msg.by, weapon: msg.weapon })
        if (msg.by && msg.by !== msg.id) fighters.get(msg.by).kills++
        break
      case 'end':
        setRound(null)
        break
    }
    if (msg.type === 'states' || msg.type === 'host') {
      const at = performance.now()
      for (const pose of msg.list) {
        if (pose.id === net.id) continue
        if (!tracks.has(pose.id)) tracks.set(pose.id, [])
        const samples = tracks.get(pose.id)
        samples.push({ at, pose })
        if (samples.length > 6) samples.shift()
      }
    }
    emit(msg.type, msg)
  }

  socket.onopen = () => send({ type: 'hello', name })
  socket.onmessage = ({ data }) => receive(JSON.parse(data))
  socket.onerror = event => emit('error', event)
  socket.onclose = event => {
    setRound(null)
    net.lobby = { phase: 'closed', players: [], endsAt: null }
    emit('close', event)
  }
  return net
}
