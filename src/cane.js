// A striped hook anchored to the mitten, with a brief crescent swing trail.
import * as T from 'three'
import { arsenal } from './weapons.js'
import { DROPS as D, ACTING as P, ARMS as A, COMBAT as C } from './config.js'
import { group, part, batch, ball } from './shapes.js'

export function candyCane(player,menu=false) {
  const arm=player.getObjectByName('leftArm')
  const grip=group(player,...C.grip)
  const cane=group(grip)
  const path=new T.CurvePath()
  const point=a=>new T.Vector3((menu?-1:1)*C.hook*(Math.cos(a)-1),C.shaft+C.hook*Math.sin(a),0)
  const bottom=new T.Vector3(0,C.bottom,0)
  path.add(new T.LineCurve3(bottom,point(0)))
  for(let i=0;i<C.sides;i++) path.add(new T.LineCurve3(point(i*Math.PI/C.sides),point((i+1)*Math.PI/C.sides)))
  for(let i=0;i<C.stripes;i++) {
    const stripe=new T.CatmullRomCurve3(Array.from({length:C.sides+1},(_,j)=>path.getPoint((i+j/C.sides)/C.stripes)))
    part(cane,new T.TubeGeometry(stripe,C.sides,C.thickness,C.sides),i%2?C.white:C.red)
  }
  ball(cane,C.red,...bottom.toArray(),C.thickness)
  ball(cane,C.white,...point(Math.PI).toArray(),C.thickness)
  batch(cane)
  const trail=new T.Mesh(new T.RingGeometry(C.reach-C.trailWidth,C.reach,C.stripes,1,Math.PI/2,C.trailAngle),
    new T.MeshBasicMaterial({color:C.trailColor,transparent:true,depthWrite:false,side:T.DoubleSide}))
  trail.rotation.x=Math.PI/2
  trail.position.y=C.trailHeight
  player.add(trail)
  const gear=menu?[]:arsenal()
  for(const item of gear) grip.add(item)
  cane.visible=menu
  const hand=new T.Vector3()
  function pose(remaining,weapon=0){
    const progress=1-remaining/A.cooldown[weapon]
    const swing=T.MathUtils.smoothstep(progress,C.windup,C.recovery)
    const intensity=Math.min(progress/C.windup,(1-progress)/(1-C.recovery),1)
    const yaw=C.sweep*(swing*2-1)*intensity
    if(arm) {
      arm.rotation.x=C.raisedArm*intensity
      grip.position.copy(player.worldToLocal(arm.localToWorld(hand.set(...C.mitten))))
    } else {
      // Follow the single-mesh plush as it bobs through its running stride.
      grip.position.copy(player.worldToLocal(player.children[0].localToWorld(hand.set(...C.grip))))
    }
    grip.rotation.y=yaw
    cane.rotation.z=menu?C.menuTilt:C.idleTilt*(1-intensity)
    cane.rotation.x=C.swingLift*intensity
    cane.scale.y=1+intensity*(C.slashLength-1)
    trail.rotation.z=-yaw
    gear.forEach((item,i)=>{
      item.visible=i===weapon && (i>=D.start || i<2 || !remaining || progress<A.minThrow)
      if(!item.visible) return
      item.position.y=i===2?A.heldHeight:0
      item.rotation.z=C.idleTilt*(1-intensity)
      item.rotation.x=0
      grip.rotation.y=0
      if(i>=D.start) {
        item.rotation.z=0
        item.rotation.x=-D.kick*intensity
      } else if(i===0) {
        grip.rotation.y=yaw
        grip.position.x+=intensity*swing
        item.rotation.x=C.swingLift*intensity
      } else if(i===1) {
        item.rotation.x=Math.PI/2*intensity
        grip.position.z+=P.reachBack*intensity
      }
    })
    if(!menu && weapon===2) grip.rotation.y=P.throwYaw*intensity
    if(!menu && weapon===3) grip.rotation.x=P.lobPitch*intensity
    else grip.rotation.x=0
    trail.position.y=C.trailHeight+player.children[0].position.y
    trail.visible=!menu && weapon===0 && swing>0 && remaining>0
    trail.material.opacity=C.trailAlpha*intensity
  }
  pose.gear=gear
  return pose
}
