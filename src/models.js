// Select the available GLBs, normalize their bounds and animate independent clones.
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { MODELS } from './config.js'
import { group, ball } from './shapes.js'
import { gingerbread } from './gingerbread.js'
import { santa, snowman, present, sleigh } from './characters.js'
import { pine, christmasTree } from './trees.js'

function pastry() {
  const snack=group()
  ball(snack,0xf79d32,0,0,0,0.62,0.35,0.32)
  return snack
}

const builtins = { plush3:santa, llama:snowman, saltena:pastry, player:santa, sleigh, gift:present, enemy:snowman, rival:gingerbread, tree:pine, goal:christmasTree }
const loader = new GLTFLoader()
const files = document.querySelector('meta[name=models]').content.split(' ')

function normalize(scene, {height,turn}) {
  const pivot = group()
  pivot.add(scene)
  pivot.rotation.y = turn
  const bounds = new T.Box3().setFromObject(pivot,true)
  const center = bounds.getCenter(new T.Vector3())
  const scale = height/(bounds.max.y-bounds.min.y)
  if (!Number.isFinite(scale) || scale<=0) throw new Error('Empty model')
  pivot.scale.setScalar(scale)
  pivot.position.set(-center.x,-bounds.min.y,-center.z).multiplyScalar(scale)
  return pivot
}

async function load(role) {
  const spec = MODELS[role]
  if (files.includes(spec.file)) {
    try {
      const data = await loader.loadAsync('/models/'+spec.file)
      data.scene.traverse(obj => {
        if (!obj.isMesh) return
        obj.castShadow = obj.receiveShadow = true
        // Keep the base texture and drop volume, transmission and metallic shading.
        const opaque=mat=>new T.MeshLambertMaterial({map:mat.map,color:mat.color})
        obj.material=Array.isArray(obj.material)?obj.material.map(opaque):opaque(obj.material)
      })
      return {model:normalize(data.scene,spec), clip:data.animations[0], external:true}
    } catch (error) {
      console.warn('Using built-in '+role, error)
    }
  }
  return {model:normalize(builtins[role](),{...spec,turn:0})}
}

export async function loadModels() {
  const roles = Object.keys(MODELS)
  const library = await Promise.all(roles.map(load))
  const stock = Object.fromEntries(roles.map((role,i)=>[role,library[i]]))
  const mixers=[]
  function create(role) {
    const {model,clip} = stock[role]
    const root = group()
    root.add(clone(model))
    if (clip) {
      const mixer = new T.AnimationMixer(root.children[0].children[0])
      mixer.clipAction(clip).play()
      mixers.push(mixer)
    }
    return root
  }
  return {create,stock,update:dt=>mixers.forEach(m=>m.update(dt))}
}
