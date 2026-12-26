// Instanced pine forest, tree collisions and camera sightline culling.
import * as T from 'three'
import { RULES, VIEW, MODELS } from './config.js'
import { group, randomStream } from './shapes.js'
import { pine } from './trees.js'

const rnd=randomStream(VIEW.seed)
function instances(scene, source, transforms, shadows) {
  source.updateMatrixWorld(true)
  const batches=[]
  source.traverse(mesh=>{
    if(!mesh.isMesh) return
    const copies = new T.InstancedMesh(mesh.geometry,mesh.material,transforms.length)
    copies.castShadow=copies.receiveShadow=shadows
    scene.add(copies)
    const matrices=transforms.map(mat=>mat.clone().multiply(mesh.matrixWorld))
    matrices.forEach((m,i)=>copies.setMatrixAt(i,m))
    copies.computeBoundingSphere()
    batches.push({copies,matrices})
  })
  const zero = new T.Matrix4().makeScale(0,0,0)
  return (i,hide)=>{
    for(const {copies,matrices} of batches) {
      copies.setMatrixAt(i,hide?zero:matrices[i])
      copies.instanceMatrix.needsUpdate=true
    }
  }
}
function transform(x,z,scale) {
  const obj = group()
  obj.position.set(x,0,z)
  obj.rotation.y = rnd()*Math.PI*2
  obj.scale.setScalar(scale)
  obj.updateMatrix()
  return obj.matrix
}

export function forest(scene,models) {
  const obstacles = RULES.trees.map(([x,z])=>({x,z,r:RULES.trunkRadius}))
  const outer=[], backdrop=[]
  for(const [radius,count] of VIEW.forestRings) {
    for(let i=0;i<count;i++) {
      const a = (i+rnd()*0.7)*Math.PI*2/count
      const r = radius + rnd()*2
      const x=r*Math.sin(a),z=r*Math.cos(a)
      if (Math.cos((a-0.04)*VIEW.huts)>0.38 && r<30) continue
      outer.push(transform(x,z,0.8+rnd()*1.14))
      backdrop.push({x,z})
    }
  }
  const {model,clip,external}=models.stock.tree
  // Keep the distant backdrop cheap even if a large GLB is supplied.
  const hideOuter=instances(scene,external?pine():model,outer,false)
  const transforms = obstacles.map(({x,z})=>transform(x,z,1))
  let setHidden
  if(clip || model.getObjectByProperty('isSkinnedMesh',true)) {
    const trees = transforms.map(mat=>{
      const tree=models.create('tree')
      mat.decompose(tree.position,tree.quaternion,tree.scale)
      scene.add(tree)
      return tree
    })
    setHidden=(i,hidden)=>{trees[i].visible=!hidden}
  } else setHidden=instances(scene,model,transforms,true)

  function update(camera,player,menu,map) {
    const {x,z} = camera.position
    const dx=player.x-x, dz=player.z-z
    const length=dx*dx+dz*dz
    backdrop.forEach((tree,i)=>{
      const hide=Math.hypot(tree.x-x,tree.z-z)<9
      if(hide!==tree.hidden) hideOuter(i,hide)
      tree.hidden=hide
    })
    obstacles.forEach((tree,i)=>{
      const t=((tree.x-x)*dx+(tree.z-z)*dz)/length
      const d=Math.hypot(tree.x-x-dx*t,tree.z-z-dz*t)
      const hide=!map.trees.includes(RULES.trees[i]) || (menu ? Math.hypot(tree.x,tree.z)<VIEW.menu.distance+2 || Math.hypot(tree.x-x,tree.z-z)<10 :
        t>-0.25 && t<1.04 && d<MODELS.tree.height*0.32)
      if(hide!==tree.hidden) setHidden(i,hide)
      tree.hidden=hide
    })
  }
  return {obstacles,update}
}
