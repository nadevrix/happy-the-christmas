// Shared healing pickups for the clearing and the battle royale.
import { RULES as R } from './config.js'
import { group, box, paint } from './shapes.js'
import { chirp } from './sound.js'

export function snacks(scene,models) {
  return R.snacks.map(([x,z])=>{
    const snack=group(scene,x,0,z)
    snack.add(models.create('saltena'))
    const mint=paint(0x26ff99,false)
    box(snack,mint,0,1,0,0.42,0.14,0.12)
    box(snack,mint,0,1,0,0.14,0.42,0.12)
    return snack
  })
}

export function eat(snacks,position,stats,particles) {
  if(stats.lives>=R.lives) return
  const snack=snacks.find(s=>s.visible && s.position.distanceTo(position)<R.pickupRadius)
  if(!snack) return
  snack.visible=false
  stats.lives++
  particles.burst(snack.position)
  chirp('munch')
}
