// Reusable tinted opponents and floating, camera-facing health labels.
import * as T from 'three'
import { group } from './shapes.js'
import { shadow } from './world.js'
import { candyCane } from './cane.js'
import { MODELS, RULES, ARMS } from './config.js'

export function label(model,fighter,color) {
  const canvas=document.createElement('canvas')
  canvas.width=384
  canvas.height=96
  const ctx=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const material=new T.SpriteMaterial({map,depthWrite:false,transparent:true})
  const sprite=new T.Sprite(material)
  const height=MODELS[model.skin || 'player'].height
  sprite.position.y=height+0.62
  const width=fighter.bot?1.75:3.2
  sprite.scale.set(width,width/4,1)
  model.add(sprite)
  function paint() {
    ctx.clearRect(0,0,384,96)
    ctx.fillStyle='#0f153eee'
    ctx.beginPath()
    ctx.roundRect(4,4,376,88,32)
    ctx.fill()
    ctx.strokeStyle=color
    ctx.lineWidth=5
    ctx.stroke()
    ctx.textAlign='center'
    ctx.fillStyle='white'
    ctx.font='bold 41px Nunito, sans-serif'
    ctx.fillText(fighter.name,192,45,340)
    ctx.font='42px sans-serif'
    ctx.fillStyle='#ff5877'
    ctx.fillText('♥'.repeat(fighter.hp),192,83)
    map.needsUpdate=true
  }
  paint()
  // Limit how much of the screen a nearby label can cover during melee.
  function position(focus) {
    const distance=focus.position.distanceTo(model.position)
    const proximity=1-Math.min(1,distance/5)
    const span=width*(1-proximity*0.5)
    sprite.scale.set(span,span/4,1)
    const lift=model.position.z>focus.position.z?proximity:0
    sprite.position.y=height+0.62+(model.motion?.height || 0)+lift
  }
  return {position,paint,dispose(){
    sprite.removeFromParent()
    material.dispose()
    map.dispose()
  }}
}

export function remotePool(scene,models,animateSanta) {
  const pool=[]
  function create() {
    const model=group(scene)
    const body=models.create('player')
    body.traverse(mesh=>{
      if(!mesh.isMesh) return
      const copy=m=>m.clone()
      mesh.material=Array.isArray(mesh.material)?mesh.material.map(copy):copy(mesh.material)
    })
    model.add(body)
    model.role='player'
    shadow(model,1.68,1.04)
    model.pose=animateSanta(model)
    model.equip=candyCane(model)
    return model
  }
  return (slot,index)=>{
    const model=pool[slot] ||= create()
    const tint=new T.Color().setHSL((0.53+index*0.382)%1,0.94,0.67)
    model.children[0].traverse(mesh=>{
      if(mesh.isMesh) for(const mat of [mesh.material].flat()) {
        mat.color.copy(tint)
        mat.emissive?.copy(tint).multiplyScalar(0.15)
      }
    })
    model.tint=tint.getStyle()
    model.visible=true
    model.motion={weapon:0,step:0,speed:0,height:0,landing:0,swing:0,flinch:0}
    model.received=false
    model.equip(0,0)
    return model
  }
}

export function poseRemote(model,pose,dt) {
  const m=model.motion
  if(pose) {
    model.received=true
    model.position.set(pose.x,0,pose.z)
    model.rotation.y=pose.ry
    m.height=pose.y
    m.speed=pose.anim==='run'?RULES.walk:0
    if(!m.swing && validWeapon(pose.weapon)) {
      m.weapon=pose.weapon
      if(pose.anim==='swing' && m.anim!=='swing') m.swing=ARMS.cooldown[m.weapon]
    }
    m.anim=pose.anim
  }
  m.step+=m.speed*dt*RULES.stride
  m.flinch=Math.max(0,m.flinch-dt)
  m.swing=Math.max(0,m.swing-dt)
  model.pose(m,performance.now()/1000)
  model.equip(m.swing,m.weapon)
}

export function validWeapon(weapon) {
  return Number.isInteger(weapon) && weapon>=0 && weapon<ARMS.names.length
}
