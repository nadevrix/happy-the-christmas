// A smiling gingerbread toy with piped icing, a green bow and gumdrop buttons.
import * as T from 'three'
import { COOKIE as C } from './config.js'
import { group, ball, batch, part } from './shapes.js'

export function gingerbread() {
  const toy=group()
  ball(toy,C.dough,...C.head)
  ball(toy,C.dough,...C.body)
  for(const side of [-1,1]) {
    function pair(color,[x,...shape],angle=0) {
      ball(toy,color,x*side,...shape).rotation.z=angle*side
    }
    pair(C.dough,C.arm,C.armAngle)
    pair(C.dough,C.leg,C.legAngle)
    pair(C.frosting,C.band,C.armAngle)
    pair(C.frosting,C.sock,C.legAngle)
    pair(C.chocolate,C.eye)
    pair(C.frosting,C.sparkle)
    pair(C.blush,C.cheek)
    pair(C.bow,C.bowLoop,C.armAngle)
  }
  for(const path of [C.smile,C.trim]) {
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    part(toy,new T.TubeGeometry(curve,C.segments,C.piping,C.sides),C.frosting)
  }
  C.gumdrops.forEach((color,i)=>ball(toy,color,0,C.buttonY+i*C.spacing,C.buttonZ,C.buttonSize))
  return batch(toy)
}

export function crumbs() {
  return [C.head,C.body,C.arm,C.leg].map(([,,,...size])=>{
    const chunk=group()
    ball(chunk,C.dough,0,0,0,...size)
    return batch(chunk)
  })
}
