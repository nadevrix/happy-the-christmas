// Moonlit snowfield, soft ground shadows, cabins and the lantern-marked boundary.
import * as T from 'three'
import { RULES, VIEW, WEATHER } from './config.js'
import { group, batch, part, box, ball, cylinder, paint, randomStream } from './shapes.js'
import { glow, radialTexture } from './trees.js'

const shadowMap=radialTexture([[0,0.98],[0.35,0.7],[1,0]])
export function shadow(parent,width,depth=width) {
  const shape = new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({
    map:shadowMap,color:0x352f67,transparent:true,opacity:0.63,depthWrite:false,
  }))
  shape.rotation.x=-Math.PI/2
  shape.position.y=0.022
  parent.add(shape)
  return shape
}

function cabin() {
  const obj=group(), yellow=paint(0xffc453,false)
  box(obj,0x64313c,0,1.48,0,5.7,3,4.5)
  box(obj,0x743d47,0,2.96,0,3.85,3.85,4.45).rotation.z=Math.PI/4
  for (const s of [-1,1]) {
    box(obj,0x491f37,s*1.59,4.18,0,4.74,0.301,5.44).rotation.z=-s*Math.PI/4
    box(obj,0xf3f6ff,s*1.61,4.47,0,4.79,0.456,5.6).rotation.z=-s*Math.PI/4
    box(obj,yellow,s*1.69,1.66,2.275,1.25,1.25,0.1)
    box(obj,0x653141,s*1.69,1.66,2.35,1.25,0.089,0.09)
    box(obj,0x653141,s*1.69,1.66,2.35,0.083,1.25,0.09)
    box(obj,0xcfe6ff,s*1.69,0.98,2.38,1.53,0.14,0.3)
    glow(obj,0xff8821,s*1.69,1.66,2.45,4.8,0.77)
  }
  box(obj,0x3b1731,0,1.084,2.31,1.25,2.2,0.1)
  box(obj,0x6e3744,1.92,4.62,0,0.84,2.8,0.84)
  box(obj,0xffffff,1.92,6.04,0,0.96,0.253,0.96)
  cylinder(obj,yellow,0,3.68,2.27,0.436,0.436,0.078).rotation.x=Math.PI/2
  batch(obj)
  obj.children.forEach(item=>{item.castShadow=false})
  return obj
}

function border(scene) {
  const fence=group(scene)
  const light=paint(0xffde7c,false)
  for(let i=0;i<VIEW.poles;i++) {
    const a=Math.PI*2*i/VIEW.poles
    const x=RULES.radius*Math.sin(a),z=RULES.radius*Math.cos(a)
    cylinder(fence,0xa72739,x,0.476,z,0.094,0.113,0.953,8)
    for (let j=0;j<3;j++) cylinder(fence,0xfff8eb,x,0.263+j*0.26,z,0.117,0.117,0.113,8)
    ball(fence,light,x,1.04,z,0.15,0.165,0.15,7)
  }
  const rope = part(fence,paintRing(RULES.radius),light,0,0.61,0)
  rope.rotation.x=Math.PI/2
  batch(fence)
}
function paintRing(radius) {
  return new T.TorusGeometry(radius,0.024,5,180)
}

export function world(scene) {
  scene.background=new T.Color(VIEW.fog)
  scene.fog=new T.Fog(VIEW.fog,VIEW.fogNear,VIEW.fogFar)
  const ambient=new T.HemisphereLight(0xb6c9ff,0x8954a9,1.465)
  scene.add(ambient)
  const moon=new T.DirectionalLight(VIEW.moon,1.63)
  moon.position.set(-18,34,18)
  moon.castShadow=true
  const size=RULES.radius+1
  Object.assign(moon.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:1,far:88})
  moon.shadow.mapSize.setScalar(VIEW.shadowSize)
  moon.shadow.normalBias=0.038
  moon.shadow.bias=-0.00021
  scene.add(moon)
  const warm=new T.PointLight(VIEW.warmth,21,11,1.65)
  const fill=new T.DirectionalLight(0xffeddc,1.61)
  scene.add(fill)
  scene.add(warm)
  const field=new T.Mesh(new T.CircleGeometry(80,96),new T.MeshLambertMaterial({color:0x9cbaff}))
  const ground=field.material
  const ice=new T.MeshPhongMaterial({specular:WEATHER.iceSpecular,shininess:WEATHER.iceShine})
  field.rotation.x=-Math.PI/2
  field.receiveShadow=true
  scene.add(field)
  const rnd=randomStream(VIEW.seed-1)
  const banks=group(scene)
  for(let i=0;i<64;i++) {
    const a=rnd()*Math.PI*2, r=25+rnd()*13
    ball(banks,0xd2dcff,r*Math.cos(a),-0.31,r*Math.sin(a),3+rnd()*5,1+rnd()*2.2,4,10)
  }
  for(const [x,z] of RULES.trees) {
    for(let j=0;j<3;j++) {
      const a=rnd()*Math.PI*2
      ball(banks,0xdae8ff,x+Math.sin(a)*0.58,0,z+Math.cos(a)*0.58,0.3+rnd()*0.41,0.18+rnd()*0.26,0.43,8)
    }
  }
  batch(banks)
  const house = cabin(), huts=[]
  for(let i=0;i<VIEW.huts;i++){
    const a=Math.PI*2*i/VIEW.huts+0.04
    const hut=house.clone()
    hut.position.set(VIEW.hutRadius*Math.sin(a),0,VIEW.hutRadius*Math.cos(a))
    huts.push(hut)
    hut.rotation.y=a+Math.PI
    scene.add(hut)
  }
  border(scene)
  return (menu,angle,camera,map)=>{
    scene.fog.color.set(map.fog)
    scene.background.set(map.fog)
    moon.color.set(map.light)
    ambient.color.set(map.ambient)
    field.material=map.friction?ice:ground
    field.material.color.set(map.floor)
    banks.visible=!map.friction
    const a=menu?angle:0
    warm.position.set(Math.sin(a)*2.48,2.24,Math.cos(a)*2.48)
    fill.intensity=menu?1.66:0.5
    fill.position.set(Math.sin(a-0.28),0.24,Math.cos(a-0.28))
    for(const hut of huts) {
      const {x,z}=hut.position
      hut.visible=Math.hypot(x-camera.position.x,z-camera.position.z)>10
    }
  }
}
