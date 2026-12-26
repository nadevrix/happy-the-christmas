// Populate the clearing and animate the cast, props, tree lights and camera.
import * as T from 'three'
import { remotePool } from './fighters.js'
import { snacks } from './loot.js'
import { supplies } from './drops.js'
import { range } from './ranged.js'
import { stunts as createStunts } from './stunts.js'
import { equip, poseToy, posePlayer } from './acting.js'
import { MAPS, MODES, ONLINE, ACTING as P, JUMP as J, VIEW, RULES, MODELS, FACTIONS } from './config.js'
import { group } from './shapes.js'
import { candyCane } from './cane.js'
import { present, sleigh as sleighBase } from './characters.js'
import { glow, lightTripoTree } from './trees.js'
import { forest } from './forest.js'
import { sky } from './sky.js'
import { world, shadow } from './world.js'
import { gore } from './gore.js'
import { effects } from './particles.js'
import { createCamera } from './camera.js'

function prop(parent,model,x,z,yaw=0,size=1) {
  model.position.set(x,0,z)
  model.rotation.y=yaw
  model.scale.setScalar(size)
  parent.add(model)
  return model
}

function titleCast(scene,models) {
  const cast=group(scene)
  const santa=prop(cast,group(),-2.07,4.96,0.42,1.49)
  santa.add(models.create('player'))
  shadow(santa,2.05,1.21)
  const arm=santa.getObjectByName('leftArm')
  const pose=candyCane(santa,true)
  const cookie=prop(cast,models.create('rival'),...FACTIONS.menuCookie)
  shadow(cookie,...FACTIONS.menuShadow)
  const snowman=prop(cast,models.create('enemy'),2.98,3.08,-0.54,1.19)
  shadow(snowman,1.92,1.52)
  const colors=[0xf01f39,0x117ece,0xb23bd3,0x0eb999,0xf03a4c]
  for (const [i,[x,z,size]] of [[0.39,3.53,1.11],[1.43,2.59,0.864],[-1.18,2.62,1.15],[1.46,3.97,0.67],[-0.664,4.33,0.74]].entries()) {
    const gift=models.stock.gift.external?models.create('gift'):present(colors[i],i===2?0xffe6a4:0xffbc1c)
    shadow(prop(cast,gift,x,z,i*0.77-0.31,size),1.8,1.56)
  }
  return (menu,time,angle)=>{
    cast.visible=menu
    cast.rotation.y=angle
    if(arm) arm.rotation.z=-2.29+Math.sin(time*3.95)*0.26
    pose(0)
    santa.rotation.z=Math.sin(time*2.1)*0.036
    snowman.rotation.z=Math.sin(time*2.1+1)*0.049
  }
}

function animateSanta(player) {
  const [lf,rf,la,ra]=['leftFoot','rightFoot','leftArm','rightArm'].map(name=>player.getObjectByName(name))
  return (state,time)=>{
    player.visible=state.flinch>0 || !state.safe || Math.sin(state.safe*22)>-0.38
    const swing=state.speed?Math.sin(state.step):0
    if(lf && rf && la && ra) {
      lf.rotation.x=ra.rotation.x=swing*0.76
      rf.rotation.x=la.rotation.x=-swing*0.76
    }
    posePlayer(player.children[0],state,swing)
    const stretch=1+J.stretch*state.height/J.height-J.squash*state.landing/J.recover
    player.children[0].scale.set(1/Math.sqrt(stretch),stretch,1/Math.sqrt(stretch))
    player.children[0].position.y=state.height+Math.abs(swing)*(state.speed>RULES.walk?P.sprintBob:P.walkBob)+Math.sin(time*3)*0.012
  }
}

export function stage(renderer,models) {
  const scene=new T.Scene()
  const view=createCamera(renderer), camera=view.camera
  const setLighting=world(scene)
  const trees=forest(scene,models)
  const snowfall=sky(scene)
  const cast=titleCast(scene,models)
  const particles=effects(scene)
  const goal=prop(scene,models.create('goal'),0,0)
  if(models.stock.goal.external) lightTripoTree(goal,MODELS.goal.height)
  const topper=goal.getObjectByName('topper'), lights=goal.getObjectByName('lights')
  shadow(scene,7.86,7.86)
  const playing=group(scene)
  const parking=RULES.sleigh, spec=MODELS.sleigh
  const sleigh=group(playing,parking.x,0,parking.z)
  const cargo=models.create('sleigh')
  sleigh.add(cargo)
  // The supplied trineo.glb is a snowman. Seat it on runners at the configured total height.
  if(models.stock.sleigh.external && spec.passenger) {
    const base=sleighBase()
    base.scale.set(...parking.baseScale)
    base.rotation.y=parking.yaw
    sleigh.add(base)
    cargo.scale.setScalar((spec.height-parking.seat)/spec.height)
    cargo.position.y=parking.seat
  }
  shadow(sleigh,spec.height,spec.height)
  const stunts=createStunts(playing)
  const blood=gore(playing,models.stock.enemy.external)
  const player=group(playing)
  player.add(models.create('player'))
  shadow(player,1.68,1.04)
  const remote=remotePool(playing,models,animateSanta)
  const santa=animateSanta(player)
  const swing=candyCane(player)
  const food=snacks(playing,models)
  const delivery=supplies(playing,swing.gear,models)
  const guns=range(playing,player,stunts,blood)
  function faction(role,homes) {
    return homes.map(([x,z],i)=>{
      const toy=group(playing,x,0,z)
      toy.skin=role==='enemy'?['enemy','plush3','llama'][i%3]:role
      toy.add(models.create(toy.skin))
      shadow(toy,1.87,1.42)
      toy.role=role
      toy.home=[x,z]
      equip(toy)
      return toy
    })
  }
  const enemies=[]
  const pools=[
    [faction('enemy',MAPS.reduce((a,m)=>m.enemies.length>a.length?m.enemies:a,[])),'enemies'],
    [faction('rival',MAPS.reduce((a,m)=>m.rivals.length>a.length?m.rivals:a,[])),'rivals'],
  ]
  function selectMap(map) {
    enemies.length=0
    for(const [pool,key] of pools) pool.forEach((toy,i)=>{
      toy.home=map[key][i]
      toy.visible=!!toy.home
      if(toy.visible) enemies.push(toy)
    })
  }
  selectMap(MAPS[0])
  const gifts=RULES.gifts.map(([x,z])=>{
    const gift=prop(playing,models.create('gift'),x,z)
    shadow(gift,1.74)
    glow(gift,0xffaa28,0,MODELS.gift.height*0.72,0,3.4,0.842)
    glow(gift,0xffdc57,0,MODELS.gift.height+0.54,0,0.846,1)
    return gift
  })
  let obscured=false
  function update(dt,time,state) {
    const menu=state.phase!=='playing' && !state.finished
    if(state.finished) blood.update(dt)
    const focus=state.follow || player
    const angle=view.update(dt,state,focus)
    playing.visible=!menu
    if(menu) particles.clear()
    else particles.update(dt,player,state)
    cast(menu,time,angle)
    if(!menu) {
      if(!state.follow && !(state.finished && !state.lives)) santa(state,time)
      else player.visible=false
      swing(state.swing,state.weapon)
      guns.aim(state.finished?0:state.weapon)
      gifts.forEach((gift,i)=>{
        gift.children[0].position.y=0.19+Math.sin(time*3+i)*0.097
        gift.rotation.y=time*1.53+i
      })
      enemies.forEach(poseToy)
    }
    // Turn the central tree translucent only while it blocks the follow camera.
    const {x,z}=focus.position
    sleigh.visible=!(z<parking.z && z>parking.z-spec.height && Math.abs(x-parking.x)<parking.r)
    const arena=state.mode===MODES.online
    const clearance=ONLINE.treeClearance
    const blocking=!menu && (arena || state.finished?
      z<clearance && camera.position.z>-clearance && Math.abs(x)<clearance:
      z<0 && camera.position.z>-2 && Math.abs(x)<3.45)
    if(blocking!==obscured) {
      obscured=blocking
      goal.traverse(o=>{
        if(o.isSprite || o.isPoints) o.visible=!blocking
        if(o.isMesh) for (const mat of [o.material].flat()) {
          mat.transparent=blocking
          mat.opacity=blocking?0.16:1
          mat.depthWrite=!blocking
          mat.needsUpdate=true
        }
      })
    }
    if(topper) topper.rotation.y=menu?angle:0
    if(lights) lights.material.opacity=0.66+Math.sin(time*VIEW.twinkle)*0.15
    const map=MAPS[state.map]
    setLighting(menu,angle,camera,map)
    trees.update(camera,focus.position,menu,map)
    snowfall(dt,time,camera,menu,map)
    models.update(dt)
    renderer.render(scene,camera)
  }
  return {remote,food,selectMap,delivery,guns,player,enemies,gifts,gear:swing.gear,particles,blood,stunts,forest:trees,update}
}
