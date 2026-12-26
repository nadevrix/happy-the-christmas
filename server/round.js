// One round's roster, shrinking ring, authoritative hearts and final placements.
const HEARTS = 3
const FIGHTERS = 12

export class Round {
  constructor(players, seconds) {
    this.startedAt = Date.now()
    this.endsAt = this.startedAt + seconds * 1000
    this.seed = crypto.getRandomValues(new Uint32Array(1))[0]
    this.map = 0
    this.host = players[0].id
    this.ring = [[0, 1], [0.2, 1], [0.6, 0.5], [0.9, 0.15], [1, 0]]
      .map(([time, radius]) => ({ at: this.startedAt + Math.round(seconds * 1000 * time), radius }))
    const bots = Array.from({ length: Math.max(0, FIGHTERS - players.length) },
      (_, i) => ({ id: 'bot-' + i, name: 'Duende ' + (i + 1), bot: true }))
    this.fighters = new Map([...players, ...bots].map(({ id, name, bot = false }) =>
      [id, { id, name, bot, hp: HEARTS, kills: 0 }]))
    this.left = this.fighters.size
    this.poses = new Map()
    this.dirty = new Set()
    this.claimed = new Set()
  }

  snapshot() {
    const fighters = [...this.fighters.values()]
    return {
      claimed: [...this.claimed], seed: this.seed, map: this.map, host: this.host, ring: this.ring,
      startedAt: this.startedAt, endsAt: this.endsAt,
      players: fighters.filter(f => !f.bot), bots: fighters.filter(f => f.bot),
    }
  }

  controls(sender, id) {
    const fighter = this.fighters.get(id)
    return fighter?.hp > 0 && (fighter.bot ? sender === this.host : sender === id)
  }

  move(id, pose) {
    const { x, y, z, ry, weapon, anim } = pose
    if (![x, y, z, ry].every(Number.isFinite)) return
    this.poses.set(id, {
      id, x, y, z, ry, weapon: label(weapon), anim: label(anim),
      hp: this.fighters.get(id).hp,
    })
    this.dirty.add(id)
  }

  damage(target, by, dmg, weapon, broadcast) {
    const fighter = this.fighters.get(target)
    if (!fighter?.hp || !Number.isSafeInteger(dmg) || dmg < 1) return
    const loss = Math.min(fighter.hp, dmg)
    fighter.hp -= loss
    const hp = fighter.hp
    if (this.poses.has(target)) this.poses.get(target).hp = hp
    broadcast({ type: 'hit', target, by, dmg: loss, weapon: label(weapon), hp })
    if (hp) return
    this.poses.delete(target)
    this.dirty.delete(target)
    fighter.killedBy = by
    fighter.weapon = label(weapon)
    fighter.place = this.left--
    if (by && target !== by) this.fighters.get(by).kills++
    broadcast({ type: 'death', id: target, by, weapon: label(weapon), left: this.left })
  }

  ranking() {
    return [...this.fighters.values()]
      .sort((a, b) => b.hp - a.hp || (a.place || 0) - (b.place || 0) || b.kills - a.kills)
      .map((fighter, i) => ({ ...fighter, place: i + 1 }))
  }
}

function label(value) {
  return typeof value === 'string' ? value.slice(0, 32) : Number.isFinite(value) ? value : 0
}
