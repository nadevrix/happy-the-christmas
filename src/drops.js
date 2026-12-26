// Reusable parachute packages, landing sites and toy loadouts.
import * as T from 'three'
import { DROPS as D, RULES as R, ARMS } from './config.js'
import { group, part, paint, rod, batch } from './shapes.js'
import { present } from './characters.js'
import { glow } from './trees.js'
import { playSound } from './sound.js'

function packageModel(scene) {
  const root=group(scene), parcel=group(root), chute=group(parcel)
  parcel.add(present(D.wrap,D.color))
  glow(parcel,D.color,...D.glow)
  const dome=part(chute,new T.SphereGeometry(...D.canopy),paint(D.color,false),0,D.canopyY)
  dome.scale.y=D.stretch
  for(let i=0;i<D.lines;i++) {
    const theta=i*Math.PI*2/D.lines
    rod(chute,ARMS.gold,[0,D.knot,0],[Math.sin(theta)*D.canopy[0],D.canopyY,Math.cos(theta)*D.canopy[0]],D.line)
  }
  batch(chute)
  const ring=part(root,new T.RingGeometry(...D.halo),paint(D.color,false),0,D.floor)
  ring.rotation.x=-Math.PI/2
  root.visible=false
  return Object.assign(root,{parcel,chute,ring})
}

export function disarm(toy) {
  toy.gun?.removeFromParent()
  toy.gun=null
  toy.prop.visible=true
}

export function supplies(scene,gear) {
  const drops=Array.from({length:D.count},()=>packageModel(scene))
  let timer, index
  function reset() {
    timer=D.first
    index=0
    for(const d of drops) d.visible=false
  }
  function spawn(player,obstacles) {
    const d=drops[index%drops.length]
    for(let i=0;i<R.trees.length;i++) {
      const angle=player.rotation.y+(i?Math.random()*Math.PI*2:0)
      const x=player.position.x+Math.sin(angle)*D.offset
      const z=player.position.z+Math.cos(angle)*D.offset
      if(Math.hypot(x,z)>R.radius-D.clearance ||
         obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+D.clearance) ||
         drops.some(o=>o.visible && Math.hypot(x-o.position.x,z-o.position.z)<D.clearance)) continue
      d.position.set(x,0,z)
      d.weapon=D.start+index%D.guns.length
      d.parcel.position.y=D.altitude
      d.visible=d.chute.visible=true
      index++
      break
    }
  }
  function target(toy) {
    let best, closest=D.retrieve
    if(!toy.gun) for(const d of drops) {
      if(!d.visible || d.chute.visible) continue
      const gap=d.position.distanceTo(toy.position)
      if(gap<closest) {closest=gap; best=d.position}
    }
    return best
  }
  function update(dt,player,enemies,obstacles,state,hint) {
    timer-=dt
    if(timer<=0) {
      spawn(player,obstacles)
      timer=D.interval
    }
    for(const d of drops) {
      if(!d.visible) continue
      const box=d.parcel
      box.rotation.y+=dt
      d.ring.scale.setScalar(1+Math.sin(box.rotation.y*D.wobble)*D.sway)
      if(d.chute.visible) {
        box.position.y=Math.max(0,box.position.y-dt*D.altitude/D.fall)
        box.rotation.z=Math.sin(box.position.y*D.wobble)*D.sway
        if(box.position.y>0) continue
        d.chute.visible=false
        hint(D.landed)
      }
      if(d.position.distanceTo(player.position)<D.pickup) {
        const spec=D.guns[d.weapon-D.start]
        state.swing=0
        state.weapon=state.reserve=d.weapon
        state.ammo=spec.ammo
        hint(D.equipped(spec.name))
        playSound('gift')
        d.visible=false
        continue
      }
      const toy=enemies.find(e=>e.visible && !e.gun && e.position.distanceTo(d.position)<D.pickup)
      if(!toy) continue
      const gun=gear[d.weapon].clone()
      gun.visible=true
      gun.rotation.set(0,0,0)
      gun.position.copy(toy.prop.position)
      gun.scale.multiplyScalar(D.gunScale)
      toy.prop.visible=false
      toy.prop.parent.add(gun)
      toy.gun=gun
      toy.reload=D.enemyDelay
      toy.rounds=D.enemyAmmo
      d.visible=false
    }
  }
  return {drops,reset,update,target}
}
