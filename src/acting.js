// Toy props and character poses for pursuit, telegraphed attacks and celebration.
import { ACTING as P, RULES, ARMS as A, COMBAT as C } from './config.js'
import { group, cylinder, ball, batch, rod } from './shapes.js'

export function equip(toy) {
  const dagger=toy.role==='enemy'
  const prop=group(toy.children[0],...(dagger?P.paw:P.hand))
  cylinder(prop,A.dark,...P.haft)
  if(dagger) {
    cylinder(prop,A.ice,...P.icicle)
    cylinder(prop,A.gold,...P.pommel)
  } else {
    rod(prop,A.gold,P.chainStart,P.chainEnd,P.chainRadius)
    ball(prop,C.red,...P.chainEnd,P.ornament)
    cylinder(prop,A.gold,...P.chainEnd,P.ornament,P.ornament,P.stripe)
  }
  toy.prop=batch(prop)
}

export function poseToy(toy) {
  if(!toy.visible) return
  const skin=toy.children[0]
  const waddle=Math.sin(toy.step)
  const ready=toy.wind/P.windup, swing=Math.min(1,toy.follow/P.recovery)
  const hop=Math.sin(Math.PI*toy.cheer/P.celebrate)
  skin.position.y=Math.abs(waddle)*P.bob+hop*P.bounce
  skin.rotation.z=waddle*P.tilt
  skin.rotation.x=(toy.chasing?P.lean:0)-ready*P.pull+swing*P.pull
  skin.rotation.y=hop*P.victorySpin
  toy.prop.rotation.x=P.brandish+waddle*P.weaponAngle-ready*P.swing+swing*P.swing
  toy.prop.rotation.z=P.weaponAngle
}

export function posePlayer(body,state,swing) {
  const flinch=state.flinch/P.flinch
  const t=1-state.swing/A.cooldown[state.weapon]
  const effort=Math.sin(t*Math.PI)
  body.rotation.x=state.speed*P.runTilt/RULES.sprint-flinch*P.pain
  body.rotation.z=swing*P.runTilt+flinch*P.pain
  body.rotation.y=effort*P.twist*(t*2-1)
  if(state.weapon===2) body.rotation.y+=P.throwYaw*effort
  if(state.weapon===3) body.rotation.x+=P.lobPitch*effort*(t*2-1)
  if(state.weapon===1) body.rotation.x+=effort*P.pull
}
