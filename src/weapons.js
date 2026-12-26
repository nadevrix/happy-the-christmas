// Handheld weapons and reusable projectile models.
import * as T from 'three'
import { DROPS as D, ARMS as A, COMBAT as C } from './config.js'
import { group, part, ball, box, cylinder, batch, paint } from './shapes.js'
import { present } from './characters.js'

function katana() {
  const obj=group()
  cylinder(obj,A.dark,...A.hilt)
  cylinder(obj,A.gold,...A.guard)
  for(let i=0;i<A.bladeBands;i++)
    box(obj,i%2?C.white:C.red,0,A.katanaTip+A.bladeStep*(i+0.5),0,A.bladeWidth,A.bladeStep,A.bladeDepth)
  cylinder(obj,C.white,...A.point)
  return batch(obj)
}
function swordfish() {
  const obj=group()
  ball(obj,A.ice,...A.fishBody)
  cylinder(obj,C.white,...A.fishBill)
  for(const sign of [-1,1]) {
    const [x,...rest]=A.fishTail
    ball(obj,A.fin,x*sign,...rest).rotation.z=A.fishTilt*sign
    const [ex,y,z,r]=A.fishEye
    ball(obj,A.dark,ex,y,z*sign,r)
    ball(obj,A.fin,sign*x,A.fishBody[1],0,...rest.slice(2)).rotation.z=-sign*A.fishTilt
  }
  return batch(obj)
}
function star() {
  const obj=group(), shape=new T.Shape()
  for(let i=0;i<A.points*2;i++) {
    const a=i*Math.PI/A.points,r=i%2?A.starInset:A.starRadius
    shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
  }
  shape.closePath()
  part(obj,new T.ExtrudeGeometry(shape,{depth:A.depth,bevelEnabled:false}),paint(A.gold,false))
  ball(obj,C.red,0,0,0,A.starInset/2)
  return batch(obj)
}
export function arsenal() {
  const bomb=present(C.red,A.gold)
  bomb.scale.setScalar(A.bombScale)
  return [katana(),swordfish(),star(),bomb,...D.guns.map(blaster)]
}

function blaster({color},index) {
  const obj=group()
  box(obj,A.dark,...D.handle)
  box(obj,color,...D.stock)
  ball(obj,A.gold,...D.badge)
  const n=D.tubes[index], bore=D.bore[index]
  for(let i=0;i<n;i++) {
    const angle=i*Math.PI*2/n
    const x=D.separation[index]*Math.cos(angle), y=D.barrelY+D.separation[index]*Math.sin(angle)
    const tube=(tint,from,to,r)=>{cylinder(obj,tint,x,y,(from+to)/2,r,r,to-from).rotation.x=Math.PI/2}
    tube(index?color:A.fin,D.barrelStart,D.lip,bore)
    tube(A.gold,D.lip-D.band,D.lip,bore*D.collar)
    tube(A.dark,D.lip,D.muzzle,bore)
  }
  if(!index) ball(obj,C.white,...D.snow)
  else if(index===1) cylinder(obj,A.dark,...D.cap)
  else ball(obj,paint(A.spark,false),...D.fuse)
  return batch(obj)
}
