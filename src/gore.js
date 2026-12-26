// Toy debris, gravity-driven blood fountains and a bounded ring of snow decals.
import * as T from 'three'
import { GORE as G } from './config.js'
import { crumbs } from './gingerbread.js'
import { group, cylinder, ball, batch } from './shapes.js'

const random=([lo,hi])=>lo+Math.random()*(hi-lo)
const turn=()=>Math.random()*Math.PI*2

function stainTexture() {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=G.textureSize
  const ctx=canvas.getContext('2d')
  ctx.translate(G.textureSize/2,G.textureSize/2)
  ctx.scale(G.textureSize,G.textureSize)
  ctx.fillStyle='white'
  function blob(x,r,w) {
    ctx.beginPath()
    ctx.ellipse(x,0,r,w,0,0,2*Math.PI)
    ctx.fill()
  }
  blob(0,G.poolRadius,G.poolRadius)
  for(let i=0;i<G.streaks;i++) {
    ctx.rotate(turn())
    const length=random(G.streakLength)
    blob(length/2,length/2,random(G.streakWidth))
  }
  for(let i=0;i<G.satellites;i++) {
    ctx.rotate(turn())
    const r=random(G.fleck)
    blob(random(G.streakLength),r,r)
  }
  return new T.CanvasTexture(canvas)
}

function snowParts() {
  const hat=group(), carrot=group(), head=group(), body=group()
  cylinder(hat,G.hat,...G.brim)
  cylinder(hat,G.hat,...G.crown)
  cylinder(hat,G.band,...G.ribbon)
  cylinder(carrot,G.carrot,...G.nose)
  ball(head,G.snow,0,0,0,G.head)
  ball(body,G.snow,0,0,0,G.body)
  return [hat,carrot,head,body].map(batch)
}

function plushParts() {
  const pieces=[]
  for(const r of G.scraps) {
    const piece=group()
    ball(piece,G.fabric,0,0,0,r,r/2,r)
    pieces.push(batch(piece))
  }
  for(const r of G.puffs) {
    const puff=group()
    ball(puff,G.stuffing,0,0,0,r)
    ball(puff,G.stuffing,r,0,0,r/2)
    ball(puff,G.stuffing,-r/2,r/2,0,r)
    pieces.push(batch(puff))
  }
  return pieces
}

export function gore(scene,plush) {
  const stains=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    color:G.stain,map:stainTexture(),alphaTest:0.5,depthWrite:false,
  }),G.maxSplats)
  const spray=new T.InstancedMesh(new T.SphereGeometry(1,G.dropSegments,G.dropSegments),new T.MeshBasicMaterial(),G.capacity)
  const direction=new T.Vector3(), dummy=new T.Object3D(), ink=G.blood.map(c=>new T.Color(c))
  const drops=[], chunks=[], pieces={enemy:plush?plushParts():snowParts(),rival:crumbs()}
  let cursor=0
  for(const mesh of [stains,spray]) {
    mesh.frustumCulled=false
    mesh.count=0
    scene.add(mesh)
  }

  function burst(pos,role,impulse) {
    const hit=role==='player'
    const scale=hit?G.hitScale:1
    dummy.position.set(pos.x,G.splatY,pos.z)
    dummy.rotation.set(-Math.PI/2,0,turn())
    dummy.scale.setScalar(random(G.splatSize)*scale)
    dummy.updateMatrix()
    stains.setMatrixAt(cursor,dummy.matrix)
    cursor=(cursor+1)%G.maxSplats
    stains.count=Math.min(stains.count+1,G.maxSplats)
    stains.instanceMatrix.needsUpdate=true
    function launch(speed) {
      const a=turn(), v=random(G.spread)*speed
      const velocity=new T.Vector3(v*Math.cos(a),random(G.lift)*speed,v*Math.sin(a))
      return impulse?velocity.add(impulse):velocity
    }
    const source=pos.clone()
    source.y=G.originHeight
    for(let i=0;i<(hit?G.hitDrops:G.drops);i++) {
      if(drops.length===G.capacity) drops.shift()
      drops.push({p:source.clone(),v:launch(scale),r:random(G.radius),color:ink[i%ink.length]})
    }
    if(hit) return
    for(const part of pieces[role]) {
      if(chunks.length===G.chunkCap) scene.remove(chunks.shift().obj)
      const obj=part.clone()
      obj.position.copy(source)
      scene.add(obj)
      chunks.push({obj,v:launch(G.chunkSpeed),life:G.chunkLife})
    }
  }

  function update(dt) {
    let active=0
    for(const drop of drops) {
      const {p,v,r,color}=drop
      v.y-=dt*G.gravity
      p.addScaledVector(v,dt)
      if(p.y<=0) continue
      dummy.position.copy(p)
      dummy.lookAt(direction.copy(p).add(v))
      dummy.scale.set(r,r,r*G.stretch)
      dummy.updateMatrix()
      spray.setMatrixAt(active,dummy.matrix)
      spray.setColorAt(active,color)
      drops[active++]=drop
    }
    spray.count=drops.length=active
    spray.instanceMatrix.needsUpdate=true
    if(spray.instanceColor) spray.instanceColor.needsUpdate=true
    for(let i=chunks.length-1;i>=0;i--) {
      const c=chunks[i], {obj,v}=c
      c.life-=dt
      if(c.life<=0) {
        scene.remove(obj)
        chunks.splice(i,1)
        continue
      }
      v.y-=G.gravity*dt
      obj.position.addScaledVector(v,dt)
      if(obj.position.y<G.floor) {
        obj.position.y=G.floor
        v.y=Math.abs(v.y)*G.bounce
        v.x*=G.drag
        v.z*=G.drag
      }
      obj.rotation.x+=dt*v.z*G.spin
      obj.rotation.z+=dt*v.x*G.spin
      obj.scale.setScalar(Math.min(1,c.life/G.fade))
    }
  }
  function clear() {
    for(const c of chunks) scene.remove(c.obj)
    stains.count=spray.count=cursor=drops.length=chunks.length=0
  }
  return {burst,update,clear}
}
