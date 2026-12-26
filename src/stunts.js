// Short-lived toy clones and ground effects, removed on replay.
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { JUMP as J, GORE, ARMS as A, RULES } from './config.js'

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
    const body=new T.Group()
    const skin=clone(toy.children[0])
    skin.position.y=0
    skin.rotation.set(0,0,0)
    body.add(skin)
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
  const sparkGeometry=new T.OctahedronGeometry(A.trailSize)
  const sparkPaint=new T.MeshBasicMaterial({color:A.gold})
  function trail(position) {
    const dot=new T.Mesh(sparkGeometry,sparkPaint)
    dot.position.copy(position)
    animate(dot,A.trail,t=>dot.scale.setScalar(1-t))
  }
  function whirl(toy) {
    const body=copy(toy)
    animate(body,A.starDeath,t=>{
      body.rotation.y+=A.whirl
      body.scale.setScalar(1-t)
      body.position.y=t*A.throwHeight
    })
  }
  function flash(shape,color,center,duration,frame) {
    const mesh=new T.Mesh(shape,new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false}))
    mesh.position.copy(center)
    animate(mesh,duration,t=>frame(mesh,t),()=>{shape.dispose();mesh.material.dispose()})
  }
  function explode(center) {
    flash(new T.CircleGeometry(A.blast/2,A.trailSegments),A.burn,center,A.scorchLife,m=>{
      m.rotation.x=-Math.PI/2
      m.position.y=A.mark
    })
    flash(new T.SphereGeometry(),A.spark,center,A.blastLife,(m,t)=>{
      m.scale.setScalar(A.blast*Math.sqrt(t))
      m.material.opacity=1-t
    })
  }
  function launch(toy,dir,blood,bomb,origin) {
    const body=copy(toy), start=body.position.clone()
    const pin=bomb?start:origin.clone().addScaledVector(dir,A.stabLength)
    if(!bomb) pin.addScaledVector(new T.Vector3(dir.z,0,-dir.x),-A.stabOffset)
    const end=pin.clone().addScaledVector(dir,bomb?A.blastFling:A.fling).clampLength(0,RULES.radius)
    const delay=bomb?0:A.pinTime
    animate(body,bomb?A.blastTime:A.flight,t=>{
      const u=Math.max(0,(t-delay)/(1-delay))
      if(t<delay) body.position.lerpVectors(start,pin,t/delay)
      else body.position.lerpVectors(pin,end,u)
      body.position.y=4*u*(1-u)*(bomb?A.blastHeight:A.altitude)
      if(!bomb) body.position.y+=A.skewerHeight*Math.min(1,t/delay)*(1-u)
      body.rotation.z=u*A.flips
      body.rotation.x=u*A.flips
      if(t===1) blood.burst(end,toy.role)
    })
  }
  function slice(toy,forward) {
    const side=new T.Vector3(forward.z,0,-forward.x)
    for(const sign of [-1,1]) {
      const half=copy(toy), mats=[]
      const plane=new T.Plane()
      half.traverse(o=>{
        if(!o.isMesh) return
        const clipped=source=>{
          const m=source.clone()
          m.clippingPlanes=[plane]
          m.side=T.DoubleSide
          mats.push(m)
          return m
        }
        o.material=Array.isArray(o.material)?o.material.map(clipped):clipped(o.material)
      })
      const start=half.position.clone()
      animate(half,A.sliceTime,t=>{
        half.position.copy(start).addScaledVector(side,sign*t*A.spread)
        half.position.y=A.fall*t*(1-t)
        half.rotateOnWorldAxis(forward,-sign*(t*t-(half.userData.last||0))*Math.PI/2)
        half.userData.last=t*t
        plane.setFromNormalAndCoplanarPoint(side.clone().multiplyScalar(sign).applyAxisAngle(forward,-sign*t*t*Math.PI/2),half.position)
      },()=>mats.forEach(m=>m.dispose()))
    }
    flash(new T.PlaneGeometry(A.bloodWidth,A.seam),GORE.blood[0],toy.position,A.starDeath,(m,t)=>{
      m.position.y=A.sheetHeight
      m.rotation.y=Math.atan2(forward.x,forward.z)
      m.scale.set(Math.sqrt(t),1-t,1)
      m.material.opacity=1-t
    })
  }
  return {copy,update,animate,stomp,trail,whirl,explode,launch,slice,clear:()=>active.forEach(remove)}
}
