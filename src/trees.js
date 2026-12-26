// Scalloped fir branches, snowy caps and the illuminated Christmas tree.
import * as T from 'three'
import { group, cylinder, ball, batch, part, paint, randomStream } from './shapes.js'
import { VIEW } from './config.js'

export function radialTexture(stops) {
  const canvas = document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(64,64,0,64,64,64)
  for (const [radius,alpha] of stops) gradient.addColorStop(radius,`rgba(255,255,255,${alpha})`)
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(canvas)
}
export const glowMap = radialTexture([[0,1],[0.12,0.73],[0.34,0.26],[0.65,0.07],[1,0]])
export function glow(parent, color, x,y,z, size, opacity) {
  const halo = new T.Sprite(new T.SpriteMaterial({
    map:glowMap, color, opacity, transparent:true, blending:T.AdditiveBlending, depthWrite:false, fog:false,
  }))
  halo.position.set(x,y,z)
  halo.scale.setScalar(size)
  parent.add(halo)
  return halo
}

// A fluted cone with alternating branch tips and a rolled lower edge.
function bough(parent, y, radius, height, color, rotation, count, snowy) {
  const vertices = [], indices = []
  const rings = [[0.009,1],[0.49,0.48],[0.89,0.126],[1,0.043],[0.92,0],[0.035,0.098]]
  for(const [j,[r,h]] of rings.entries()) {
    for(let i=0;i<count;i++) {
      const a = i*Math.PI*2/count+rotation
      const tip = (i%2)*0.11 + Math.sin(i*3.37)*0.032
      const dist = radius*r*(1-tip)
      vertices.push(Math.cos(a)*dist,y+height*(h+tip*r*(snowy?1.16:0.69)),Math.sin(a)*dist)
      if(j) {
        const p = j*count+i, q = j*count+(i+1)%count
        indices.push(p-count,q-count,p,p,q-count,q)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  part(parent,geo,color)
}

export function pine() {
  const root = group()
  cylinder(root,0x53334a,0,0.75,0,0.125,0.213,1.5,8)
  for (const [i,[y,r,h]] of [[0.64,1.34,1.94],[1.51,1.126,1.963],[2.4,0.86,2.089]].entries()) {
    bough(root,y,r,h,0x0a4053,i,16,false)
    bough(root,y+0.166,r*0.977,h-0.141,0xe4f5ff,i,16,true)
  }
  return batch(root)
}

function star(root) {
  const shape = new T.Shape()
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5, r=i%2 ? 0.36 : 0.757
    shape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
  }
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape,{depth:0.115,bevelThickness:0.087,bevelSize:0.06,bevelSegments:1})
  const topper = group(root,0,8.236,0)
  topper.name='topper'
  part(topper,geo,paint(0xffb410,false),0,0,-0.08)
  const face = part(topper,new T.ShapeGeometry(shape),paint(0xfff98b,false),0,0,0.131)
  face.scale.setScalar(0.958)
  batch(topper)
  glow(topper,0xffaa29,0,0,0.205,4.43,0.85)
  glow(topper,0xffe269,0,0,0.246,2.17,0.74)
}

const bulbs = [0xffd146,0xff5966,0xffe378,0x4fffe2,0xff9a20,0xff72b7,0xffe470,0x6eaaff]

function lightHalos(root,positions,colors) {
  const dots=new T.BufferGeometry()
  dots.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  dots.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const string = new T.Points(dots,new T.PointsMaterial({
    size:1.52,map:glowMap,transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending,
  }))
  string.name='lights'
  root.add(string)
}

// Fit each light to the actual foliage once, keeping the star sculpted by Tripo.
export function lightTripoTree(root,height) {
  const c=VIEW.tripoLights
  const fir=root.children[0], strand=group(root)
  const ray=new T.Raycaster(), positions=[], colors=[]
  fir.updateWorldMatrix(true,true)
  for(let i=0;i<VIEW.lights;i++) {
    const t=i/VIEW.lights, a=t*Math.PI*2*c.turns
    const outward=new T.Vector3(Math.cos(a),0,Math.sin(a))
    ray.ray.origin.copy(outward).multiplyScalar(height)
    ray.ray.origin.y=c.bottom+t*(c.top-c.bottom)
    ray.ray.direction.copy(outward).negate()
    const hit=ray.intersectObject(fir,true)[0]
    if(!hit) continue
    const p=hit.point.addScaledVector(outward,c.offset)
    const color=bulbs[i%bulbs.length]
    positions.push(...p.toArray())
    colors.push(...new T.Color(color).toArray())
    ball(strand,paint(color,false),...p.toArray(),c.radius,c.radius,c.radius,7)
  }
  batch(strand)
  lightHalos(root,positions,colors)
  const halo=group(root,0,c.starY,0)
  halo.name='topper'
  glow(halo,c.glowColor,0,0,c.starZ,c.glowSize,c.glowStrength)
}

export function christmasTree() {
  const root = group(), rnd=randomStream(VIEW.seed)
  cylinder(root,0x72311e,0,0.91,0,0.304,0.437,1.82)
  const tiers = [[0.897,2.76,3.72],[2.264,2.379,3.444],[3.555,1.958,3.056],[4.795,1.569,2.7],[5.957,1.12,2.15]]
  for (const [i,[y,r,h]] of tiers.entries()) {
    bough(root,y,r,h,i%2?0x00503a:0x054036,i,36,false)
    bough(root,y+0.168,r*0.97,h-0.15,i%2?0x08764d:0x006852,i,36,true)
    bough(root,y+h*0.29,r*0.702,h*0.713,0xe4f6ff,i,36,true)
  }
  const radius = y => Math.max(...tiers.filter(t=>t[0]<=y).map(([b,r,h])=>r*(1-(y-b)/h)))+0.115
  const positions=[], colors=[], cord=[]
  for(let i=0;i<VIEW.lights;i++) {
    const t = i/VIEW.lights, y=1.23+t*6.43
    const a = t*Math.PI*2*VIEW.garlandTurns
    const r = Math.max(radius(y),radius(y+0.22)-0.08,radius(y+0.39)-0.21)
    const p = [r*Math.cos(a),y+0.079*Math.sin(4*a),r*Math.sin(a)]
    const color = bulbs[i%bulbs.length]
    positions.push(...p)
    colors.push(...new T.Color(color).toArray())
    cord.push(new T.Vector3(...p))
    ball(root,paint(color,false),...p,0.072,0.086,0.072,7)
  }
  part(root,new T.TubeGeometry(new T.CatmullRomCurve3(cord),240,0.016,4),paint(0xffc04d,false))
  lightHalos(root,positions,colors)
  const palette=[0xed1032,0xffb20a,0xe61739,0x269dff,0xff7c08,0xdf0d31]
  for (let i=0;i<VIEW.baubles;i++) {
    const y=1.17+6.11*i/VIEW.baubles, a=i*2.399
    const r=radius(y), x=r*Math.cos(a), z=r*Math.sin(a)
    const size=0.13+rnd()*0.077
    ball(root,palette[i%palette.length],x,y,z,size,size,size,10)
    cylinder(root,0xffbd38,x,y+size,z,0.046,0.056,0.08,6)
    ball(root,paint(0xfff2b0,false),x-size*0.34,y+size*0.52,z+size*0.774,0.028,0.028,0.028,6)
  }
  star(root)
  return batch(root)
}
