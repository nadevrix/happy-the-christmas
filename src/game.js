// Run state, keyboard controls, collisions, enemy pursuit and the two endings.
import * as T from 'three'
import { RULES as R, TEXT, KEYS } from './config.js'
import { playSound, unlock } from './sound.js'

const origin = {x:0,z:0,r:R.goalRadius}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function face(model,x,z,dt) {
  const diff=Math.atan2(x,z)-model.rotation.y
  model.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-19*dt))
}
function keepClear(position,radius,obstacles) {
  for(const obj of obstacles) {
    const dist=distance(position,obj)
    const overlap=obj.r+radius-dist
    if(overlap>0) {
      position.x+=dist ? (position.x-obj.x)*overlap/dist : overlap
      position.z+=dist ? (position.z-obj.z)*overlap/dist : 0
    }
  }
  position.clampLength(0,R.radius-radius)
}

export function createGame({player,enemies,gifts,forest,particles},ui) {
  const state = {phase:'start',remaining:gifts.length,collected:0,total:gifts.length,
    time:R.seconds,lives:R.lives,safe:0,hint:'',hintTime:0,step:0,speed:0,shake:0}
  const keys=new Set(), position=player.position
  const obstacles=[origin,...forest.obstacles]
  const push=new T.Vector3()
  let knock=0, elapsed=0, nearTree=false
  function hint(text,seconds=R.hintSeconds) {
    state.hint=text
    state.hintTime=seconds
  }

  function begin() {
    unlock()
    keys.clear()
    Object.assign(state,{phase:'playing',time:R.seconds,lives:R.lives,remaining:gifts.length,
      collected:0,safe:0,step:0,speed:0,shake:0})
    knock=elapsed=0
    nearTree=false
    position.set(R.spawn[0],0,R.spawn[1])
    player.rotation.y=Math.PI
    enemies.forEach((enemy,i)=>{
      const [x,z]=R.enemies[i]
      enemy.position.set(x,0,z)
      enemy.chasing=false
      enemy.rotation.y=0
    })
    gifts.forEach((gift,i)=>{
      const [x,z]=R.gifts[i]
      gift.position.set(x,0,z)
      gift.visible=true
    })
    particles.clear()
    hint(TEXT.intro,R.introSeconds)
    ui.screen(state)
    playSound('start')
  }
  function end(phase,reason) {
    state.phase=phase
    keys.clear()
    ui.screen(state,reason)
    playSound(phase)
  }

  const down=action=>KEYS[action].some(key=>keys.has(key))
  window.addEventListener('keydown',event=>{
    if(!Object.values(KEYS).flat().includes(event.code)) return
    if(event.target.id==='sound' && KEYS.start.includes(event.code)) return
    event.preventDefault()
    if(event.repeat) return
    if(KEYS.restart.includes(event.code) || (state.phase!=='playing' && KEYS.start.includes(event.code))) begin()
    else keys.add(event.code)
  })
  window.addEventListener('keyup',event=>keys.delete(event.code))
  window.addEventListener('blur',()=>keys.clear())
  ui.onPlay(begin)

  function move(dt) {
    const x=down('right')-down('left'), z=down('down')-down('up')
    const length=Math.hypot(x,z)
    state.speed=0
    if(knock>0) {
      const t=Math.min(dt,knock)
      position.addScaledVector(push,(2*knock-t)*t/(R.knockTime**2))
      knock-=t
    } else if(length) {
      state.speed=down('run')?R.sprint:R.walk
      state.step+=state.speed*dt*R.stride
      position.x+=dt*x*state.speed/length
      position.z+=dt*z*state.speed/length
      face(player,x,z,dt)
    }
    keepClear(position,R.playerRadius,obstacles)
  }

  function chase(enemy,i,dt) {
    const pos=enemy.position
    const d=distance(pos,position)
    enemy.chasing=d<(enemy.chasing?R.giveUpRadius:R.chaseRadius)
    const [x,z]=R.enemies[i]
    const a=elapsed*R.patrolSpeed/R.patrolDistance+i*2.45
    const target=enemy.chasing?position:{x:x+Math.cos(a)*R.patrolDistance,z:z+Math.sin(a)*R.patrolDistance}
    const dx=target.x-pos.x,dz=target.z-pos.z
    const step=Math.min(1,dt*(enemy.chasing?R.enemySpeed:R.patrolSpeed)/(Math.hypot(dx,dz)||1))
    pos.x+=dx*step
    pos.z+=dz*step
    face(enemy,dx,dz,dt)
    keepClear(pos,R.enemyRadius,obstacles)
    if(!state.safe && distance(pos,position)<R.hitRadius) {
      state.lives--
      state.safe=R.safeTime
      state.shake=R.shake
      knock=R.knockTime
      push.subVectors(position,pos)
      if(!push.lengthSq()) push.z=1
      push.setLength(R.push)
      playSound('hit')
      particles.burst(position,true)
      hint(TEXT.hurt)
      if(!state.lives) end('lost',TEXT.caught)
    }
  }

  function update(dt) {
    if(state.phase!=='playing') return
    elapsed+=dt
    const prev=Math.ceil(state.time)
    state.time=Math.max(0,state.time-dt)
    if(!state.time) return end('lost',TEXT.timeout)
    if(Math.ceil(state.time)<prev && state.time<=R.urgent) {
      playSound('tick')
      if(prev===R.urgent+1 && state.remaining) hint(TEXT.hurry)
    }
    state.safe=Math.max(0,state.safe-dt)
    state.shake=Math.max(0,state.shake-dt)
    state.hintTime=Math.max(0,state.hintTime-dt)
    move(dt)
    for(const [i,enemy] of enemies.entries()) {
      chase(enemy,i,dt)
      if(state.phase!=='playing') return
    }
    for(const gift of gifts) {
      if(!gift.visible || distance(position,gift.position)>R.pickupRadius) continue
      gift.visible=false
      state.remaining--
      state.collected++
      particles.burst(gift.position)
      playSound('gift')
      hint(state.remaining?TEXT.picked(state.remaining):TEXT.home)
    }
    const close=distance(position,origin)<=R.finishRadius
    if(close && !state.remaining) return end('won',TEXT.victory(Math.ceil(state.time)))
    if(close && !nearTree) hint(TEXT.tree)
    nearTree=close
    if(!state.hintTime) state.hint=state.remaining?TEXT.guide:TEXT.home
  }
  return {state,player,enemies,gifts,begin,update}
}
