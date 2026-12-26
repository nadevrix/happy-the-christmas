// Start the single-page game and step the simulation independently of render speed.
import * as T from 'three'
import { ONLINE } from './config.js'
import { unlock, tempo } from './sound.js'
import { createUi } from './ui.js'
import { loadModels } from './models.js'
import { stage } from './stage.js'
import { createGame } from './game.js'
import './style.css'

// The first menu interaction unlocks audio on browsers with autoplay restrictions.
for(const action of ['pointerdown','keydown']) window.addEventListener(action,unlock,{once:true})
const ui=createUi()
const renderer=new T.WebGLRenderer({antialias:true, powerPreference:'high-performance'})
renderer.domElement.id='world'
document.body.prepend(renderer.domElement)
renderer.localClippingEnabled=true
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap

async function start() {
  const models=await loadModels()
  const scene=stage(renderer,models)
  const game=createGame(scene,ui)
  window.game=game
  let previous=performance.now()
  renderer.setAnimationLoop(now=>{
    const delta=Math.max(0,(now-previous)/1000)
    previous=now
    // Never replay a whole suspended tab's worth of movement or host attacks.
    const step=game.online.active?Math.min(delta,ONLINE.maxStep):delta
    for(let t=Math.min(step,game.state.time);t>0 && game.state.phase==='playing';t-=1/60) {
      game.update(Math.min(t,1/60))
    }
    game.online.frame(Math.min(delta,0.2))
    tempo(game.state)
    if(game.state.phase==='playing') ui.update(game)
    scene.update(Math.min(0.2,delta),now/1000,game.state)
  })
}
start()
