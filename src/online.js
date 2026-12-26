// Bridge the room protocol to the arena, local combat and spectator camera.
import { createLobby } from './lobby.js'
import { label, poseRemote, validWeapon } from './fighters.js'
import { stepToys, applyToyPose, toyPose } from './bots.js'
import { randomStream } from './shapes.js'
import { playSound, squish } from './sound.js'
import { strike } from './attacks.js'
import { RULES as R, ONLINE as O, DROPS as D, ARMS, ACTING, GORE } from './config.js'

export function createOnline(scene,state,prepare,menu,hint,clear,feed) {
  const {player,enemies,remote,delivery,blood,stunts,guns}=scene
  const actors=new Map(), remotes=new Map(), bots=new Map()
  const targets=[], subscriptions=[]
  const lobby=createLobby(start,stop)
  let net, localMap

  function start(connection,round) {
    net=connection
    localMap=state.map
    state.map=round.map
    prepare(net)
    const angle=randomStream(round.seed)()*Math.PI*2
    const spawn=(model,f,index,total,offset,radius)=>{
      const yaw=angle+index*Math.PI*2/total
      model.position.set(offset.x+radius*Math.sin(yaw),0,offset.z+radius*Math.cos(yaw))
      clear(model.position,R.playerRadius)
      model.rotation.y=yaw+Math.PI
      model.visible=f.hp>0
      model.fighter=f
      actors.set(f.id,model)
      if(model===player) return
      model.label=label(model,f,model.tint || '#ff9579')
      targets.push(model)
    }
    round.players.forEach((f,i)=>{
      const model=f.id===net.id?player:remote(remotes.size,i)
      if(model!==player) remotes.set(f.id,model)
      spawn(model,f,i,round.players.length,R.sleigh,O.radius)
    })
    enemies.forEach((toy,i)=>{
      const f=round.bots[i]
      toy.visible=!!f
      if(!f) return
      bots.set(f.id,toy)
      spawn(toy,f,i,round.bots.length,{x:0,z:0},O.toyRadius)
    })
    state.remaining=state.total=0
    state.lives=player.fighter?.hp || 0
    state.alive=[...actors.values()].filter(model=>model.fighter.hp).length
    if(!state.lives) switchView(1)
    state.time=(round.endsAt-net.now())/1000
    hint(O.intro,R.introSeconds)
    subscriptions.push(net.on('hit',hit),net.on('death',death),net.on('action',action),
      net.on('host',({list})=>{
        if(net.isHost) for(const pose of list) {
          const toy=bots.get(pose.id)
          if(toy) applyToyPose(toy,pose)
        }
      }))
  }

  function switchView(direction) {
    if(state.lives || !net) return
    const living=targets.filter(model=>model.fighter.hp)
    if(!living.length) return
    const index=living.indexOf(state.follow)
    state.follow=living[(index+direction+living.length)%living.length]
    player.visible=false
  }

  function stop() {
    if(!net) return
    for(const unsubscribe of subscriptions.splice(0)) unsubscribe()
    for(const model of actors.values()) {
      model.label?.dispose()
      delete model.label
      delete model.fighter
      model.visible=model===player
    }
    targets.length=0
    actors.clear()
    remotes.clear()
    bots.clear()
    state.follow=null
    player.visible=true
    state.map=localMap
    delivery.reset()
    net=null
    menu()
  }

  function hit({target,hp}) {
    const model=actors.get(target)
    model.label?.paint()
    if(hp) blood.burst(model.position,'player')
    if(model.motion) model.motion.flinch=ACTING.flinch
    if(model===player) {
      state.lives=hp
      state.flinch=ACTING.flinch
      state.shake=R.shake
      playSound('hit')
    }
  }

  function death({id,left,weapon,by}) {
    const model=actors.get(id)
    feed(actors.get(by)?.fighter.name,model.fighter.name,weapon)
    model.visible=false
    blood.burst(model.position,model.fighter.bot?model.role:'enemy')
    if(weapon==='stomp') stunts.stomp(model)
    else if(weapon===0) stunts.slice(model,model.getWorldDirection(model.position.clone()))
    squish()
    state.shake=GORE.shake
    state.alive=left
    state.kills=player.fighter?.kills || 0
    state.banner=O.death(model.fighter.name,left)
    state.bannerTime=R.hintSeconds
    if(!state.lives) {
      state.speed=0
      if(!state.follow?.fighter.hp) switchView(1)
      if(model===player) {
        state.place=player.fighter.place
        state.toastUntil=performance.now()+O.toastMs
      }
    }
  }

  function action({id,action:{type,data}}) {
    if(type==='pickup') return delivery.confirm(data?.dropId,id===net.id,state,hint)
    if(type==='toyHit') {
      const toy=bots.get(data?.target), attacker=actors.get(id)
      if(net.isHost && toy?.visible && attacker) {
        const dir=toy.position.clone().sub(attacker.position).normalize()
        toy.position.addScaledVector(dir,O.recoil)
        clear(toy.position,R.enemyRadius)
        toy.wind=0
      }
      return
    }
    const model=remotes.get(id)
    if(!model?.visible || !validWeapon(data?.weapon) || !['shot','swing'].includes(type)) return
    const {weapon}=data
    model.motion.weapon=weapon
    model.motion.swing=ARMS.cooldown[weapon]
    model.equip(model.motion.swing,weapon)
    // Replay only the visual attack. Its originator owns collision reporting.
    const visual={weapon,ammo:1,air:true}
    const others=[...actors.values()].filter(other=>other!==model)
    const gear=model.equip.gear
    if(weapon>=D.start) guns.fire(visual,others,()=>{},gear,model)
    else if(weapon>=2) strike({player:model,enemies:others,state:visual,kill:()=>{},gear,stunts,blood})
  }

  function report(model,weapon) {
    if(!net || !model.fighter?.hp || !state.lives) return
    const target=model.fighter.id
    if(model.fighter.bot) net.sendAction('toyHit',{target,weapon})
    net.reportHit({target,weapon})
  }

  function swing(weapon) {
    net.sendAction(weapon>=D.start?'shot':'swing',{weapon})
  }

  function update(dt,obstacles) {
    if(net.phase!=='playing') return
    state.time=Math.max(0,(net.round.endsAt-net.now())/1000)
    delivery.update(dt,player,[],obstacles,state,hint)
    if(net.isHost) stepToys(dt,bots.values(),actors,net,state,clear)
    if(!state.hintTime) state.hint=state.follow?O.watching(state.follow.fighter.name):''
  }

  function frame(dt) {
    lobby.tick()
    if(!net || net.phase!=='playing') return
    const {x,z}=player.position
    if(state.lives) net.sendState({x,y:state.height,z,ry:player.rotation.y,weapon:state.weapon,hp:state.lives,
      anim:state.air?'jump':state.swing?'swing':state.speed?'run':'idle'})
    for(const [id,model] of remotes) {
      if(model.visible) poseRemote(model,net.interpolate(id),dt)
    }
    if(net.isHost) net.sendBots([...bots.values()].filter(toy=>toy.visible).map(toyPose))
    else for(const [id,toy] of bots) applyToyPose(toy,net.interpolate(id))
    for(const model of targets) if(model.visible) model.label.position(state.follow || player)
  }
  const roster=()=>[...actors.values()].map(model=>model.fighter)
  return Object.assign(lobby,{roster,remotes,bots,targets,frame,update,swing,report,switchView})
}
