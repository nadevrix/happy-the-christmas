// Route the game and keep all connected sockets in one live, timed Arena.
import { DurableObject } from 'cloudflare:workers'
import { Round } from './round.js'

const BREAK_MS = 12_000
const TICK_MS = Math.round(1000 / 12)

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== '/room') return env.ASSETS.fetch(request)
    if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('WebSocket required', { status: 426 })
    }
    return env.ARENA.getByName('global').fetch(request)
  },
}

export class Arena extends DurableObject {
  players = new Map()
  phase = 'waiting'
  endsAt = null
  round = null

  fetch() {
    const [client, socket] = Object.values(new WebSocketPair())
    const id = crypto.randomUUID()
    socket.accept()
    const timeout = setTimeout(() => socket.close(1008, 'Expected hello'), 10_000)
    const leave = () => {
      clearTimeout(timeout)
      if (socket.readyState === WebSocket.CLOSING) socket.close()
      if (this.players.delete(id)) this.leave(id)
    }
    socket.addEventListener('close', leave)
    socket.addEventListener('error', leave)
    socket.addEventListener('message', ({ data }) => {
      if (typeof data !== 'string' || data.length > 16384) return
      let message
      try { message = JSON.parse(data) } catch { return }
      if (!message || typeof message.type !== 'string') return
      if (this.players.has(id)) this.receive(id, message)
      else if (message.type === 'hello') {
        clearTimeout(timeout)
        const name = typeof message.name === 'string' && message.name.trim().slice(0, 24)
        this.join({ id, name: name || 'Santa', socket })
      }
    })
    return new Response(null, { status: 101, webSocket: client })
  }

  send(player, message) {
    if (player.socket.readyState === WebSocket.OPEN) player.socket.send(JSON.stringify(message))
  }

  broadcast = (message, except) => {
    for (const player of this.players.values()) {
      if (player.id !== except) this.send(player, message)
    }
  }

  lobby() {
    const players = [...this.players.values()].map(({ id, name, late }) => ({ id, name, late }))
    return { phase: this.phase, players, endsAt: this.endsAt, now: Date.now() }
  }

  join(player) {
    player.late = this.phase === 'playing'
    this.players.set(player.id, player)
    this.checkCount()
    this.send(player, {
      type: 'welcome', id: player.id, late: player.late, ...this.lobby(),
      round: this.round?.snapshot(), ranking: this.ranking,
    })
    if (this.round) this.send(player, { type: 'states', list: [...this.round.poses.values()] })
    this.broadcast({ type: 'lobby', ...this.lobby() })
  }

  leave(id) {
    if (!this.players.size) {
      clearTimeout(this.timer)
      clearInterval(this.tick)
      this.round = null
      this.reset()
      return
    }
    const round = this.round
    if (round) {
      round.damage(id, null, round.fighters.get(id)?.hp, 'disconnect', this.broadcast)
      if (round.left <= 1) return this.end()
      if (round.host === id) {
        const candidates = [...this.players.values()].filter(p => !p.late)
        const next = candidates.find(p => round.fighters.get(p.id).hp) || candidates[0]
        // Late arrivals cannot simulate bots. Release them to the next lobby.
        if (!next) return this.end()
        round.host = next.id
        this.broadcast({ type: 'host', host: round.host, list: [...round.poses.values()] })
      }
    }
    this.checkCount()
    this.broadcast({ type: 'lobby', ...this.lobby() })
  }

  // Keep the original deadline when more people join the countdown.
  checkCount() {
    if (this.phase === 'countdown' && this.players.size < 2) {
      clearTimeout(this.timer)
      this.phase = 'waiting'
      this.endsAt = null
    } else if (this.phase === 'waiting' && this.players.size >= 2) {
      this.phase = 'countdown'
      this.endsAt = Date.now() + seconds(this.env.COUNTDOWN_SECONDS, 30) * 1000
      this.timer = setTimeout(() => this.start(), this.endsAt - Date.now())
    }
  }

  start() {
    this.phase = 'playing'
    this.round = new Round([...this.players.values()], seconds(this.env.ROUND_SECONDS, 240))
    this.endsAt = this.round.endsAt
    this.timer = setTimeout(() => this.end(), this.endsAt - Date.now())
    this.tick = setInterval(() => this.flush(), TICK_MS)
    this.broadcast({ type: 'start', phase: this.phase, now: Date.now(), ...this.round.snapshot() })
  }

  end() {
    clearTimeout(this.timer)
    clearInterval(this.tick)
    this.ranking = this.round.ranking()
    this.round = null
    this.phase = 'ended'
    this.endsAt = Date.now() + BREAK_MS
    this.broadcast({ type: 'end', ranking: this.ranking, ...this.lobby() })
    this.timer = setTimeout(() => this.reset(), BREAK_MS)
  }

  reset() {
    this.ranking = undefined
    this.phase = 'waiting'
    this.endsAt = null
    for (const player of this.players.values()) player.late = false
    this.checkCount()
    this.broadcast({ type: 'lobby', ...this.lobby() })
  }

  receive(id, msg) {
    const round = this.round
    if (!round || !round.fighters.has(id)) return
    if (Date.now() >= this.endsAt) return this.end()
    if (msg.type === 'bots' && id === round.host && Array.isArray(msg.list)) {
      for (const pose of msg.list) {
        if (round.fighters.get(pose?.id)?.bot && round.controls(id, pose.id)) round.move(pose.id, pose)
      }
    } else if (msg.type === 'hit') {
      const by = msg.by ?? id
      if (round.controls(id, by)) {
        round.damage(msg.target, by, msg.dmg, msg.weapon, this.broadcast)
        if (round.left <= 1) this.end()
      }
    } else if (msg.type === 'state' && round.controls(id, id)) {
      round.move(id, msg)
    } else if (msg.type === 'action' && typeof msg.action?.type === 'string') {
      const actor = msg.id ?? id
      if (!round.controls(id, actor)) return
      const event = { type: 'action', id: actor, action: msg.action }
      if (msg.action.type === 'pickup') {
        // Only the first claim equips a weapon. Echo it to the winner as well.
        const drop = msg.action.data?.dropId
        if (!Number.isSafeInteger(drop) || drop < 0 || round.claimed.has(drop)) return
        round.claimed.add(drop)
        this.broadcast(event)
      } else if (msg.action.type === 'toyHit') {
        const host = this.players.get(round.host)
        if (host) this.send(host, event)
      } else this.broadcast(event, id)
    }
  }

  flush() {
    const round = this.round
    if (!round.dirty.size) return
    const poses = [...round.dirty].map(id => round.poses.get(id))
    round.dirty.clear()
    for (const player of this.players.values()) {
      const list = poses.filter(p => p.id !== player.id && !(round.host === player.id && round.fighters.get(p.id).bot))
      if (list.length) this.send(player, { type: 'states', list })
    }
  }
}

function seconds(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : fallback
}
