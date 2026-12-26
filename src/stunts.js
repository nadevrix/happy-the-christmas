// Short-lived toy clones and ground effects, removed on replay.
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { JUMP as J, GORE } from './config.js'

export function stunts(scene) {
  const active=new Set()
  function animate(obj,duration,frame,dispose=()=>{}) {
    scene.add(obj)
    const job={obj,duration,frame,dispose,age:0}
    active.add(job)
    frame(0)
  }
  function remove(job) {
    scene.remove(job.obj)
    job.dispose()
    active.delete(job)
  }
  function update(dt) {
    for(const job of active) {
      job.age+=dt
      job.frame(Math.min(1,job.age/job.duration))
      if(job.age>=job.duration) remove(job)
    }
  }
  function copy(toy) {
    const body=clone(toy.children[0])
    body.position.copy(toy.position)
    body.rotation.copy(toy.rotation)
    return body
  }
  function stomp(toy) {
    const body=copy(toy)
    animate(body,J.corpseLife,t=>body.scale.set(J.width,J.flat,J.width).multiplyScalar(1-t*t))
    const ring=new T.Mesh(new T.RingGeometry(...J.ring),new T.MeshBasicMaterial({color:GORE.blood[0],transparent:true}))
    ring.position.copy(toy.position)
    ring.position.y=J.ringY
    ring.rotation.x=-Math.PI/2
    animate(ring,J.ringLife,t=>{
      ring.scale.setScalar(J.ringSize*Math.sqrt(t))
      ring.material.opacity=1-t
    },()=>{ring.geometry.dispose();ring.material.dispose()})
  }
  return {update,stomp,clear:()=>active.forEach(remove)}
}
