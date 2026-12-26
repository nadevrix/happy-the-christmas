// Pooled pickup confetti, hit sparks and footprints of powder behind Santa.
import * as T from 'three'
import { VIEW } from './config.js'

export function effects(scene) {
  const max=VIEW.pickupParticles*4
  const mesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),max)
  mesh.count=0
  mesh.frustumCulled=false
  scene.add(mesh)
  const pool=[], dummy=new T.Object3D()
  let nextTrail=0
  function spawn(position,color,trail) {
    if(pool.length===max) pool.shift()
    const a=Math.random()*Math.PI*2
    const speed=(0.5+Math.random()*2)*(trail?0.33:1)
    const p=position.clone()
    p.y=trail?0.057:0.53
    const v=new T.Vector3(Math.cos(a)*speed,(1.7+Math.random()*3.8)*(trail?0.26:1),Math.sin(a)*speed)
    pool.push({p,v,color:new T.Color(color),life:VIEW.particleLife*(trail?0.45:1),trail})
  }
  function burst(position,hit=false) {
    const colors=hit?[0xff3544,0xffffff]:[0xffe52c,0xff2d52,0xfffddd,0x48ffe6]
    for(let i=0;i<(hit?VIEW.hitParticles:VIEW.pickupParticles);i++) spawn(position,colors[i%colors.length],false)
  }
  function update(dt,player,state) {
    nextTrail-=dt
    if(state.speed && nextTrail<=0) {
      nextTrail=VIEW.trailInterval
      spawn(player.position,0xe5f7ff,true)
    }
    for(let i=pool.length-1;i>=0;i--) {
      const item=pool[i]
      item.life-=dt
      if(item.life<=0) pool.splice(i,1)
    }
    pool.forEach(({p,v,color,life,trail},i)=>{
      p.addScaledVector(v,dt)
      v.y-=dt*(trail?5:10)
      dummy.position.copy(p)
      dummy.rotation.set(life*7,i,life*11)
      dummy.scale.setScalar(life*(trail?0.39:0.14))
      dummy.updateMatrix()
      mesh.setMatrixAt(i,dummy.matrix)
      mesh.setColorAt(i,color)
    })
    mesh.count=pool.length
    mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true
  }
  return {update,burst,clear(){pool.length=mesh.count=0}}
}
