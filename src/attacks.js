// Weapon targeting, chained throws and delayed bomb detonation.
import * as T from 'three'
import { ARMS as A, COMBAT as C, RULES, JUMP } from './config.js'
import { playSound } from './sound.js'

export function strike({player,enemies,state,kill,stunts,blood,pushBlast,gear}) {
  const origin=player.position.clone(), yaw=player.rotation.y
  const forward=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))
  const inFront=(enemy,range,cone=0)=>{
    const diff=enemy.position.clone().sub(origin)
    return enemy.visible && diff.length()<=range && forward.dot(diff)>=diff.length()*cone
  }
  const at=range=>origin.clone().addScaledVector(forward,range).clampLength(0,RULES.radius)
  const from=gear[state.weapon].getWorldPosition(new T.Vector3())
  if(from.distanceTo(origin)>A.bombReach) from.copy(origin)
  switch(state.weapon) {
    case 0:
      for(const toy of enemies) if(inFront(toy,C.reach)) {
        if(!toy.fighter) stunts.slice(toy,forward)
        kill(toy,true)
      }
      break
    case 1:
      for(const toy of enemies) if(inFront(toy,A.fishReach,A.fishCone)) {
        kill(toy,true,false)
        if(!toy.fighter) stunts.launch(toy,forward,blood,false,origin)
      }
      state.lunge=A.thrustTime
      state.heading=yaw
      break
    case 2: {
      const struck=new Set()
      function bounce(start,left) {
        const first=left===A.hits
        const target=enemies.filter(e=>e.visible && !struck.has(e) && (first?inFront(e,A.starRange):e.position.distanceTo(start)<A.starRange))
          .sort((a,b)=>a.position.distanceTo(start)-b.position.distanceTo(start))[0]
        if(!target && !first) return
        const projectile=gear[2].clone(), end=target?target.position.clone():at(A.starRange)
        projectile.visible=true
        stunts.animate(projectile,A.hop,t=>{
          if(target?.visible) end.copy(target.position)
          end.y=A.throwHeight
          projectile.position.lerpVectors(start,end,t)
          projectile.rotation.z=t*A.spin
          stunts.trail(projectile.position)
          if(t===1 && target?.visible) {
            if(target.fighter) struck.add(target)
            else stunts.whirl(target)
            kill(target,true)
            if(left>1) bounce(end,left-1)
          }
        })
      }
      bounce(from,A.hits)
      break
    }
    case 3: {
      const nearby=enemies.some(toy=>inFront(toy,A.closeLob))
      const bomb=gear[3].clone(), end=at(nearby?A.closeLob:A.bombReach)
      bomb.visible=true
      let beat=-1
      stunts.animate(bomb,A.fuse,t=>{
        const u=Math.min(1,t/A.lobFraction)
        bomb.position.lerpVectors(from,end,u)
        bomb.position.y+=4*A.lobHeight*u*(1-u)
        bomb.rotation.x=u*Math.PI*2
        const tick=Math.floor(t*A.ticks)
        if(tick!==beat) {beat=tick;playSound('tick')}
        bomb.scale.setScalar(A.bombScale*(1+Math.abs(Math.sin(t*Math.PI*A.ticks))*A.heldHeight))
        if(t!==1) return
        stunts.explode(end)
        for(const toy of enemies) if(toy.visible && toy.position.distanceTo(end)<=A.blast) {
          const dir=toy.position.clone().sub(end).normalize()
          kill(toy,true,false)
          if(!toy.fighter) stunts.launch(toy,dir,blood,true)
        }
        if(player.position.distanceTo(end)<=A.blast && !state.air) {
          pushBlast(end)
          state.air=JUMP.duration
          blood.burst(player.position,'player')
        }
        state.shake=A.shake
        playSound('boom')
      })
      break
    }
  }
}
