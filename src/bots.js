// Host-only pursuit and melee, with pose playback on the other clients.
import { ACTING as P, RULES as R, ONLINE as O } from './config.js'

export function stepToys(dt,toys,actors,net,state,clear) {
  for(const toy of toys) {
    if(!toy.visible) continue
    toy.follow=Math.max(0,toy.follow-dt)
    if(toy.follow) continue
    let nearest=Infinity, target
    for(const other of actors.values()) {
      if(other===toy || !other.fighter.hp) continue
      const distance=toy.position.distanceTo(other.position)
      if(distance<nearest) {
        nearest=distance
        target=other
      }
    }
    if(!target) continue
    const dir=target.position.clone().sub(toy.position).normalize()
    toy.rotation.y=Math.atan2(dir.x,dir.z)
    toy.wind=nearest<R.hitRadius?toy.wind+dt:0
    if(!toy.wind) {
      // Slide along obstacles when the direct route is blocked.
      const before=toy.position.clone()
      toy.position.addScaledVector(dir,O.toySpeed*dt)
      clear(toy.position,R.enemyRadius)
      if(before.distanceTo(toy.position)<O.toySpeed*dt*0.5) {
        toy.position.x+=dir.z*O.toySpeed*dt
        toy.position.z-=dir.x*O.toySpeed*dt
        clear(toy.position,R.enemyRadius)
      }
      toy.step+=P.stride*before.distanceTo(toy.position)
    } else if(toy.wind>=P.windup) {
      toy.wind=0
      toy.follow=O.recovery
      const height=target.motion?.height ?? (target.fighter.id===net.id?state.height:0)
      if(height<R.hitRadius) net.reportHit({by:toy.fighter.id,target:target.fighter.id,weapon:toy.role==='enemy'?'dagger':'flail'})
    }
  }
}

export function toyPose(toy) {
  const {x,z}=toy.position
  return {id:toy.fighter.id,x,y:0,z,ry:toy.rotation.y,weapon:0,hp:toy.fighter.hp,
    anim:toy.wind?'wind':toy.follow?'swing':'run'}
}

export function applyToyPose(toy,pose) {
  if(!pose || !toy.visible) return
  toy.received=true
  const {x,z}=toy.position
  toy.step+=Math.hypot(pose.x-x,pose.z-z)*P.stride
  toy.position.set(pose.x,0,pose.z)
  toy.rotation.y=pose.ry
  toy.wind=pose.anim==='wind'?P.windup:0
  toy.follow=pose.anim==='swing'?O.recovery:0
}
