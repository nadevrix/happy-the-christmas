// Helpers for building and batching low-poly shapes with per-vertex colours.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const materials = new Map()
export function paint(color, lit = true) {
  const id = color + (lit ? 'lit' : 'flat')
  if (!materials.has(id)) {
    const Material = lit ? T.MeshLambertMaterial : T.MeshBasicMaterial
    materials.set(id, new Material({color}))
  }
  return materials.get(id)
}

export function part(parent, geo, color, x=0, y=0, z=0) {
  const mesh = new T.Mesh(geo, color.isMaterial ? color : paint(color))
  mesh.position.set(x,y,z)
  mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function group(parent, x=0,y=0,z=0) {
  const result = new T.Group()
  result.position.set(x,y,z)
  parent?.add(result)
  return result
}
export function ball(parent, color, x,y,z, w,h=w,d=w, segments=12) {
  const obj = part(parent, new T.SphereGeometry(1,segments,Math.ceil(segments*0.7)), color,x,y,z)
  obj.scale.set(w,h,d)
  return obj
}
export function box(parent, color, x,y,z, w,h,d) {
  return part(parent, new T.BoxGeometry(w,h,d),color,x,y,z)
}
export function cylinder(parent, color, x,y,z, top, bottom, height, sides=16) {
  return part(parent,new T.CylinderGeometry(top,bottom,height,sides),color,x,y,z)
}
export function rod(parent,color,from,to,radius) {
  const a = new T.Vector3(...from), b = new T.Vector3(...to)
  const p = a.clone().lerp(b,0.5)
  const obj = cylinder(parent,color,...p.toArray(),radius,radius,a.distanceTo(b),8)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
  return obj
}

// Bake direct children into one draw call per shading type. Keep movable groups separate.
export function batch(parent) {
  for (const lit of [true,false]) {
    const pieces = []
    for (const child of [...parent.children]) {
      if (!child.isMesh || !!child.material.isMeshLambertMaterial !== lit) continue
      child.updateMatrix()
      const g = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone()
      g.applyMatrix4(child.matrix)
      g.deleteAttribute('uv')
      const count = g.attributes.position.count
      const data = new Float32Array(count*3)
      for (let i=0; i<count; i++) child.material.color.toArray(data,3*i)
      g.setAttribute('color',new T.BufferAttribute(data,3))
      pieces.push(g)
      parent.remove(child)
    }
    if (pieces.length) {
      const material = lit ? new T.MeshLambertMaterial({vertexColors:true}) : new T.MeshBasicMaterial({vertexColors:true})
      const mesh = part(parent,mergeGeometries(pieces),material)
      mesh.castShadow = mesh.receiveShadow = lit
    }
  }
  return parent
}

export function randomStream(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296)
}
