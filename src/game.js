// Run state, keyboard controls, collisions, enemy pursuit and the two endings.
import { weaponName } from './results.js'
import { createOnline } from './online.js'
import { eat } from './loot.js'
import { disarm } from './drops.js'
import { strike } from './attacks.js'
import * as T from 'three'
import { RULES as R, DROPS as D, MODES, MAPS, ONLINE, TEXT, KEYS, COMBAT as C, ARMS as A, ACTING as P, GORE, JUMP as J, FACTIONS as F } from './config.js'
import { playSound, unlock, squish, chirp } from './sound.js'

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

export function createGame(scene,ui) {
  const {food,selectMap,delivery,guns,player,enemies,gifts,gear,forest,particles,blood,stunts}=scene
  const initial = {
    finished:false, bestCombo:0, place:0, follow:null, banner:'', bannerTime:0, remaining:gifts.length, collected:0, total:gifts.length, time:R.seconds, lives:R.lives,
    safe:0, hint:'', hintTime:0, step:0, speed:0, shake:0, swing:0, slow:0,
    weapon:0, ammo:0, reserve:0, flinch:0, lunge:0, heading:0, air:0, height:0, landing:0, kills:0, combo:0, comboTime:0,
  }
  const state = {...initial,phase:'start',map:0,mode:MODES.default}
  const keys=new Set(), position=player.position
  let obstacles=[]
  const velocity=new T.Vector3()
  const multiplayer=()=>state.mode===MODES.online
  const online=createOnline(scene,state,prepare,menu,hint,(pos,radius)=>keepClear(pos,radius,obstacles),ui.feed)
  ui.onExit(online.leave)
  ui.onResults(begin,menu)
  const training=()=>state.mode===MODES.training
  ui.onMode(index=>{
    if(state.phase!=='playing') state.mode=index
  })
  ui.onMap(index=>{
    if(state.phase!=='playing') state.map=index
  })
  const push=new T.Vector3()
  let knock=0, elapsed=0, nearTree=false
  function hint(text,seconds=R.hintSeconds) {
    state.hint=text
    state.hintTime=seconds
  }

  function begin() {
    if(multiplayer()) return online.open()
    prepare()
  }
  function menu() {
    keys.clear()
    state.phase='start'
    state.finished=false
    ui.screen(state,multiplayer()?ONLINE.story:TEXT.story)
  }
  function prepare(net) {
    unlock()
    keys.clear()
    Object.assign(state,initial,{phase:'playing'})
    const map=MAPS[state.map]
    selectMap(training()?{...map,enemies:[]}:map)
    delivery.reset(net)
    food.forEach(s=>s.visible=!net)
    obstacles=[origin,R.sleigh,...forest.obstacles.filter((_,i)=>map.trees.includes(R.trees[i]))]
    velocity.set(0,0,0)
    knock=elapsed=0
    nearTree=false
    position.set(R.spawn[0],0,R.spawn[1])
    player.rotation.y=Math.PI
    enemies.forEach(enemy=>{
      disarm(enemy)
      const [x,z]=enemy.home
      enemy.wind=enemy.cheer=enemy.follow=enemy.step=0
      enemy.respawn=0
      enemy.position.set(x,0,z)
      enemy.chasing=false
      enemy.visible=true
      enemy.rotation.y=0
    })
    gifts.forEach((gift,i)=>{
      const [x,z]=map.gifts[i]
      gift.position.set(x,0,z)
      gift.visible=!net
    })
    particles.clear()
    blood.clear()
    stunts.clear()
    hint(training()?MODES.intro:TEXT.intro,R.introSeconds)
    ui.screen(state)
    playSound('start')
  }
  function end(phase,reason) {
    state.phase=phase
    state.finished=state.mode===MODES.default
    if(state.finished) {
      state.shake=state.speed=state.safe=0
      if(!state.lives) blood.burst(position,'enemy')
    }
    keys.clear()
    ui.screen(state,reason)
    playSound(phase)
  }

  const toyName=toy=>TEXT.toyNames[toy.skin]
  function kill(enemy,byPlayer,burst=true,weapon,attacker) {
    ui.feed(byPlayer?TEXT.you:toyName(attacker),toyName(enemy),weapon)
    if(byPlayer) {
      state.kills++
      state.combo=state.comboTime>0?state.combo+1:1
      state.bestCombo=Math.max(state.bestCombo,state.combo)
      state.comboTime=C.comboWindow
      ui.combo(state.combo)
    }
    disarm(enemy)
    chirp('pop')
    enemy.visible=false
    enemy.respawn=F.respawn
    if(burst) blood.burst(enemy.position,enemy.role)
    squish()
    state.slow=GORE.slowTime
    state.shake=GORE.shake
  }
  function jump() {
    if(state.phase!=='playing' || state.air || !state.lives) return
    state.air=J.duration
    state.landing=0
    playSound('jump')
    chirp('squeak')
  }
  function flight(dt) {
    state.landing=Math.max(0,state.landing-dt)
    if(!state.air) return
    state.air=Math.max(0,state.air-dt)
    const t=state.air/J.duration
    state.height=4*J.height*t*(1-t)
    if(state.air) return
    state.landing=J.recover
    for(const enemy of multiplayer()?online.targets:enemies) {
      if(enemy.visible && distance(position,enemy.position)<J.radius) {
        if(multiplayer()) {
          online.report(enemy,'stomp')
          continue
        }
        stunts.stomp(enemy)
        kill(enemy,true,true,'stomp')
      }
    }
  }
  function attack() {
    if(state.phase!=='playing' || state.swing>0 || !state.lives || (multiplayer() && online.phase!=='playing')) return false
    const weapon=state.weapon
    const targets=multiplayer()?online.targets:enemies
    const impact=multiplayer()?target=>online.report(target,weapon):
      (target,byPlayer,burst)=>kill(target,byPlayer,burst,weapon)
    if(multiplayer()) online.swing(weapon)
    state.swing=A.cooldown[weapon]
    if(weapon>=D.start) {
      guns.fire(state,targets,impact,gear)
      return true
    }
    strike({player,enemies:targets,state,kill:impact,stunts,blood,gear,pushBlast(center){
      push.subVectors(position,center).setLength(A.blastPush)
      knock=R.knockTime
    }})
    return true
  }
  window.addEventListener('click',event=>{
    if(state.follow && !event.target.closest?.('button')) online.switchView(1)
  })
  window.addEventListener('mousedown',event=>{
    if(event.button===C.mouseButton && !event.target.closest?.('button')) {
      keys.add(D.trigger)
      attack()
    }
  })
  window.addEventListener('mouseup',event=>{
    if(event.button===C.mouseButton) keys.delete(D.trigger)
  })
  const down=action=>KEYS[action].some(key=>keys.has(key))
  window.addEventListener('keydown',event=>{
    if(online.active) {
      if(state.phase!=='playing') return
      if(event.code==='Tab') {
        event.preventDefault()
        ui.board(true,online)
        return
      }
      if(event.code==='Escape') return online.leave()
      if(state.follow && ['ArrowLeft','ArrowRight'].includes(event.code)) {
        event.preventDefault()
        if(!event.repeat) online.switchView(event.code==='ArrowRight'?1:-1)
        return
      }
      if(!state.lives || KEYS.restart.includes(event.code)) return
    }
    if(state.finished && event.target.closest?.('#solo button') && ['Space','Enter'].includes(event.code)) return
    if(event.code!==D.key && !Object.values(KEYS).flat().includes(event.code)) return
    if(event.target.id==='sound' && KEYS.start.includes(event.code)) return
    event.preventDefault()
    if(event.repeat) return
    if(KEYS.restart.includes(event.code) || (state.phase!=='playing' && KEYS.start.includes(event.code))) begin()
    else if(event.code===D.key && state.ammo) {
      state.weapon=state.reserve
      state.swing=0
    }
    else if(KEYS.weapons.includes(event.code)) {
      state.weapon=KEYS.weapons.indexOf(event.code)
      state.swing=0
    }
    else if(KEYS.jump.includes(event.code)) jump()
    else if(KEYS.attack.includes(event.code)) { keys.add(event.code); attack() }
    else keys.add(event.code)
  })
  window.addEventListener('keyup',event=>{
    if(event.code==='Tab') ui.board(false)
    keys.delete(event.code)
  })
  window.addEventListener('blur',()=>{keys.clear(); ui.board(false)})
  ui.onPlay(begin)

  function move(dt) {
    const x=down('right')-down('left'), z=down('down')-down('up')
    const length=Math.hypot(x,z)
    state.speed=0
    if(knock>0) {
      const t=Math.min(dt,knock)
      position.addScaledVector(push,(2*knock-t)*t/(R.knockTime**2))
      knock-=t
      velocity.set(0,0,0)
    } else {
      const speed=down('run')?R.sprint:R.walk
      const friction=MAPS[state.map].friction
      const amount=friction?1-Math.exp(-friction*dt):1
      velocity.x+=(x*speed/(length||1)-velocity.x)*amount
      velocity.z+=(z*speed/(length||1)-velocity.z)*amount
      position.addScaledVector(velocity,dt)
      state.speed=velocity.length()
      state.step+=state.speed*dt*R.stride
      if(length) face(player,x,z,dt)
    }
    if(state.lunge>0) {
      const step=A.thrust*Math.min(dt,state.lunge)/A.thrustTime
      position.x+=Math.sin(state.heading)*step
      position.z+=Math.cos(state.heading)*step
      state.lunge=Math.max(0,state.lunge-dt)
    }
    keepClear(position,R.playerRadius,obstacles)
  }

  function respawn(enemy) {
    const radius=R.radius-R.enemyRadius
    for(let i=0;i<F.spawnAttempts;i++) {
      const angle=Math.random()*Math.PI*2
      enemy.position.set(Math.sin(angle)*radius,0,Math.cos(angle)*radius)
      if(distance(enemy.position,position)>F.spawnBuffer &&
         !obstacles.some(o=>distance(enemy.position,o)<o.r+R.enemyRadius)) break
    }
    enemy.wind=enemy.cheer=enemy.follow=enemy.step=0
    enemy.visible=true
    enemy.chasing=false
    enemy.respawn=0
  }

  function chase(enemy,i,dt) {
    const pos=enemy.position
    enemy.follow=Math.max(0,enemy.follow-dt)
    enemy.cheer=Math.max(0,enemy.cheer-dt)
    if(enemy.cheer>0) return
    const d=distance(pos,position)
    enemy.chasing=d<(enemy.gun?D.enemyRange:enemy.chasing?R.giveUpRadius:R.chaseRadius)
    let opponent, nearest=Math.min(d,F.duelRange)
    for(const other of enemies) {
      if(!other.visible || enemy.role===other.role) continue
      const gap=distance(pos,other.position)
      if(gap<=nearest) {
        nearest=gap
        opponent=other
      }
    }
    const [x,z]=enemy.home
    const a=elapsed*R.patrolSpeed/R.patrolDistance+i*2.45
    const loot=!training() && delivery.target(enemy)
    const patrol={x:x+Math.cos(a)*R.patrolDistance,z:z+Math.sin(a)*R.patrolDistance}
    const practice=training() && enemy.chasing
    let target=opponent?opponent.position:loot || (enemy.chasing?position:patrol)
    if(practice) {
      // Fan out in front of the camera so each cookie is an easy target.
      const lane=MODES.lanes[i%MODES.lanes.length]
      const row=Math.floor(i/MODES.lanes.length)
      target={x:position.x+lane*MODES.formation,z:position.z-MODES.spacing-row*MODES.row}
      if(Math.hypot(target.x,target.z)>R.radius-R.enemyRadius) target=patrol
    }
    const dx=target.x-pos.x,dz=target.z-pos.z
    const winding=opponent?nearest<F.clash:(!training() && !state.safe && !state.air && d<R.hitRadius)
    enemy.wind=winding?Math.min(P.windup,enemy.wind+dt):0
    const aiming=enemy.gun && target===position && d<=D.standOff
    const speed=winding || aiming?0:practice?MODES.approach:opponent?F.charge:loot||enemy.chasing?R.enemySpeed:R.patrolSpeed
    const step=Math.min(1,dt*speed/(Math.hypot(dx,dz)||1))
    enemy.step+=step*Math.hypot(dx,dz)*P.stride
    pos.x+=dx*step
    pos.z+=dz*step
    if(practice) face(enemy,position.x-pos.x,position.z-pos.z,dt)
    else face(enemy,dx,dz,dt)
    keepClear(pos,R.enemyRadius,obstacles)
    if(enemy.wind<P.windup) return
    enemy.wind=0
    enemy.follow=P.recovery
    if(opponent && distance(pos,opponent.position)<F.clash) {
      const victim=Math.random()<F.winChance?opponent:enemy
      const winner=victim===enemy?opponent:enemy
      kill(victim,false,true,winner.role==='enemy'?'dagger':'flail',winner)
      winner.wind=0
      chirp('squeak')
      winner.cheer=P.celebrate
      winner.follow=P.recovery
      return
    }
    if(distance(pos,position)<R.hitRadius) hurt(pos,enemy,enemy.role==='enemy'?'dagger':'flail')
  }

  function hurt(pos,attacker,weapon) {
    if(!training() && state.phase==='playing' && !state.air && !state.safe) {
      state.flinch=P.flinch
      state.lives--
      state.safe=R.safeTime
      state.shake=R.shake
      knock=R.knockTime
      push.subVectors(position,pos)
      if(!push.lengthSq()) push.z=1
      push.setLength(R.push)
      playSound('hit')
      blood.burst(position,'player')
      squish()
      hint(TEXT.hurt)
      if(!state.lives) {
        ui.feed(toyName(attacker),TEXT.you,weapon)
        end('lost',TEXT.defeated(toyName(attacker),weaponName(weapon)))
      }
    }
  }

  function update(dt) {
    if(state.phase!=='playing') return
    const slow=Math.min(dt,state.slow)
    state.slow-=slow
    const realTime=dt
    dt-=slow*(1-GORE.timeScale)
    blood.update(dt)
    state.comboTime=Math.max(0,state.comboTime-realTime)
    state.swing=Math.max(0,state.swing-dt)
    elapsed+=dt
    const prev=Math.ceil(state.time)
    if(!multiplayer() && !training()) state.time=Math.max(0,state.time-realTime)
    if(!multiplayer() && !training() && !state.time) return end('lost',TEXT.timeout)
    if(Math.ceil(state.time)<prev && state.time<=R.urgent) {
      playSound('tick')
      if(prev===R.urgent+1 && state.remaining) hint(TEXT.hurry)
    }
    state.flinch=Math.max(0,state.flinch-dt)
    state.safe=Math.max(0,state.safe-dt)
    state.shake=Math.max(0,state.shake-realTime)
    state.hintTime=Math.max(0,state.hintTime-dt)
    if(multiplayer()) {
      state.bannerTime=Math.max(0,state.bannerTime-dt)
      if(state.lives && online.phase==='playing') {
        move(dt)
        if(state.weapon>=D.start && (keys.has(D.trigger) || down('attack'))) attack()
        flight(dt)
      }
      stunts.update(dt)
      online.update(dt,obstacles)
      return
    }
    move(dt)
    eat(food,position,state,particles)
    delivery.update(dt,player,training()?[]:enemies,obstacles,state,hint)
    if(state.weapon>=D.start && (keys.has(D.trigger) || down('attack'))) attack()
    stunts.update(dt)
    if(state.phase!=='playing') return
    flight(dt)
    for(const [i,enemy] of enemies.entries()) {
      if(enemy.visible) {
        if(!training()) guns.shootBack(enemy,dt,hurt)
        chase(enemy,i,dt)
      }
      else {
        enemy.respawn-=realTime
        if(enemy.respawn<=0) respawn(enemy)
      }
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
    const close=distance(position,origin)<=R.finishRadius || distance(position,R.sleigh)<=R.sleigh.delivery
    if(close && !state.remaining) return end('won',training()?MODES.victory:TEXT.victory(Math.ceil(state.time)))
    if(close && !nearTree) hint(TEXT.tree)
    nearTree=close
    if(!state.hintTime) state.hint=state.remaining?TEXT.guide:TEXT.home
  }
  return {online,state,player,enemies,food,gifts,drops:delivery.drops,begin,attack,jump,update}
}
