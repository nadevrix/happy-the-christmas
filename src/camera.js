// Framing for the orbiting title scene and the elevated follow camera.
import * as T from 'three'
import { VIEW, RULES } from './config.js'

export function createCamera(renderer) {
  const camera=new T.PerspectiveCamera(50,1,0.09,140)
  let menu,angle=0,portrait=false
  const follow=new T.Vector3()
  const resize=()=>{
    const w=innerWidth,h=innerHeight
    portrait=w/h<=1.1
    renderer.setPixelRatio(Math.min(devicePixelRatio,VIEW.maxPixelRatio))
    renderer.setSize(w,h)
    camera.fov=menu?VIEW.menu.fov:VIEW.play.fov
    camera.setViewOffset(w,h,menu&&!portrait?-w*Math.min(VIEW.menu.offset,0.29*h/w):0,menu&&portrait?-0.205*h:0,w,h)
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize',resize)
  function update(dt,state,player) {
    const changed=menu!==(state.phase!=='playing')
    if(changed) {
      menu=state.phase!=='playing'
      resize()
      follow.copy(player.position)
    }
    if(menu) {
      const c=VIEW.menu
      angle+=dt*c.orbit
      const distance=c.distance*(portrait?1.63:1)
      camera.position.set(Math.sin(angle)*distance,c.height,Math.cos(angle)*distance)
      camera.lookAt(0,c.focus,0)
    } else {
      const c=VIEW.play
      follow.lerp(player.position,1-Math.exp(-dt*c.smoothing))
      camera.position.copy(follow)
      camera.position.z+=c.distance
      camera.position.y+=c.height
      camera.lookAt(follow.x,c.focus,follow.z-c.lead)
      if(state.shake) {
        const magnitude=(state.shake/RULES.shake)*0.26
        camera.position.x+=(Math.random()-0.5)*magnitude
        camera.position.y+=(Math.random()-0.5)*magnitude
      }
    }
    camera.updateMatrixWorld()
    return angle
  }
  return {camera,update}
}
