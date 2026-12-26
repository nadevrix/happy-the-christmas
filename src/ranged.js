// Ground sights, player volleys, firework bursts and dodgeable enemy shots.
import * as T from 'three'
import { DROPS as D, ARMS as A, COMBAT as C } from './config.js'
import { group, paint } from './shapes.js'
import { disarm } from './drops.js'
import { chirp } from './sound.js'

const forward=yaw=>new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))
export function range(scene,player,stunts,blood) {
  const geometry=new T.SphereGeometry()
  function orb(color,size) {
    const mesh=new T.Mesh(geometry,paint(color,false))
    mesh.scale.setScalar(size)
    return mesh
  }
  const sights=D.guns.map(({reach,spread,color})=>{
    const sight=group(player,0,D.floor,0)
    for(const inner of [0,reach-D.rim]) {
      const arc=new T.RingGeometry(inner,reach,D.angleSegments,1,Math.PI/2-spread,spread*2)
      const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:inner?1:D.opacity,side:T.DoubleSide,depthWrite:false})
      const fan=new T.Mesh(arc,mat)
      fan.rotation.x=Math.PI/2
      sight.add(fan)
    }
    for(const sign of [-1,1]) {
      const edge=new T.Mesh(new T.PlaneGeometry(D.sightWidth,reach),paint(color,false))
      edge.rotation.order='YXZ'
      edge.rotation.set(-Math.PI/2,sign*spread,0)
      edge.position.copy(forward(sign*spread)).multiplyScalar(reach/2)
      sight.add(edge)
    }
    sight.visible=false
    return sight
  })
  function aim(weapon) {
    sights.forEach((s,i)=>s.visible=i+D.start===weapon)
  }
  function riddle(toy) {
    const body=stunts.copy(toy), start=toy.position.clone()
    for(let i=0;i<D.holes;i++) {
      const patch=orb(i%2?C.red:C.white,D.patch)
      patch.position.set((Math.random()-0.5)*D.patchWidth,D.height/2+Math.random()*D.patchHeight,D.patchZ)
      body.add(patch)
    }
    stunts.animate(body,D.hitTime,t=>{
      body.rotation.z=Math.sin(t*D.holes*Math.PI)*D.jitter
      body.scale.y=1-t*t
      if(t===1) blood.burst(start,toy.role)
    })
  }
  function fireworks(center,enemies,kill,state) {
    stunts.explode(center)
    for(let i=0;i<D.sparks;i++) {
      const star=orb(D.fireworks[i%D.fireworks.length],D.bolt)
      const dir=forward(Math.PI*2*i/D.sparks)
      dir.y=Math.random()
      stunts.animate(star,D.duration,t=>{
        star.position.copy(center).addScaledVector(dir,Math.sqrt(t)*D.blast)
        star.position.y+=D.height*(1-t*t)
        star.scale.setScalar(D.bolt*(1-t))
      })
    }
    for(const toy of enemies) if(toy.visible && center.distanceTo(toy.position)<=D.blast) {
      const dir=toy.position.clone().sub(center).normalize()
      if(!toy.fighter) stunts.launch(toy,dir,blood,true)
      kill(toy,true,false)
    }
    state.shake=A.shake
    chirp('pop')
  }
  function fire(state,enemies,kill,gear,shooter=player) {
    const weapon=state.weapon, spec=D.guns[weapon-D.start]
    const yaw=shooter.rotation.y, dir=forward(yaw), start=shooter.position.clone()
    const from=gear[weapon].localToWorld(new T.Vector3(0,D.barrelY,D.muzzle))
    const candidates=enemies.filter(toy=>{
      const diff=toy.position.clone().sub(start)
      return toy.visible && diff.length()<=spec.reach && dir.dot(diff)>=Math.cos(spec.spread)*diff.length()
    }).sort((a,b)=>a.position.distanceTo(start)-b.position.distanceTo(start))
    const nearest=candidates[0], end=start.clone().addScaledVector(dir,spec.reach)
    chirp('shot')
    if(weapon===D.rocket) {
      const rocket=orb(spec.color,D.enemyBall)
      stunts.animate(rocket,spec.reach/spec.speed,t=>{
        if(!rocket.visible) return
        rocket.position.lerpVectors(from,end,t)
        rocket.position.y=from.y+(D.height-from.y)*t
        stunts.trail(rocket.position)
        const center=rocket.position.clone().setY(0)
        if(t===1 || enemies.some(e=>e.visible && e.position.distanceTo(center)<D.impact)) {
          rocket.visible=false
          fireworks(center,enemies,kill,state)
        }
      })
    } else {
      const shotgun=weapon===D.shotgun, count=shotgun?D.pellets:1
      for(let i=0;i<count;i++) {
        const ray=forward(yaw+(shotgun?spec.spread*(2*i/(count-1)-1):0))
        const to=(!shotgun && nearest?nearest.position.clone():start.clone().addScaledVector(ray,spec.reach)).setY(D.height)
        const shot=orb(shotgun?A.gold:C.white,D.bolt)
        stunts.animate(shot,from.distanceTo(to)/spec.speed,t=>shot.position.lerpVectors(from,to,t))
      }
      for(const toy of shotgun?candidates:candidates.slice(0,1)) {
        if(!toy.fighter) {
          if(shotgun) blood.burst(toy.position,toy.role,toy.position.clone().sub(start).setLength(D.recoil))
          else riddle(toy)
        }
        kill(toy,true,false)
      }
    }
    if(!--state.ammo) state.weapon=state.swing=state.reserve=0
  }
  function shootBack(toy,dt,hurt) {
    if(!toy.gun) return
    toy.reload-=dt
    const dir=player.position.clone().sub(toy.position)
    if(toy.reload>0 || dir.length()>D.enemyRange) return
    toy.reload=D.enemyInterval
    const weapon=toy.weapon
    const start=toy.position.clone(), bolt=orb(D.warning,D.enemyBall)
    const core=orb(A.gold,D.stretch)
    core.position.z=D.stretch
    bolt.add(core)
    dir.normalize()
    stunts.animate(bolt,D.enemyRange/D.enemySpeed,t=>{
      if(!bolt.visible) return
      bolt.position.copy(start).addScaledVector(dir,t*D.enemyRange)
      if(bolt.position.distanceTo(player.position)<D.enemyRadius) {
        bolt.visible=false
        hurt(start,toy,weapon)
      }
      bolt.position.y=D.height
      bolt.rotation.y=t*D.sparks
    })
    if(!--toy.rounds) disarm(toy)
  }
  return {aim,fire,shootBack}
}
