// Built-in Santa, snowman, sleigh and ribbon-wrapped parcel models, facing local +Z.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { group, ball, box, part, cylinder, rod, batch } from './shapes.js'

const white = 0xfff8ec, red = 0xeb1535, boot = 0x271c37, gold = 0xffbe20
function eyes(face, y, z, separation) {
  for (const s of [-1,1]) {
    ball(face,0x201626,s*separation,y,z,0.048,0.065,0.038)
    ball(face,white,s*separation-0.011,y+0.022,z+0.033,0.012)
  }
}

export function santa() {
  const body = group()
  for (const s of [-1,1]) {
    const leg = group(body,s*0.19,0.43,0)
    leg.name = s < 0 ? 'leftFoot' : 'rightFoot'
    cylinder(leg,red,0,-0.11,0,0.14,0.13,0.24)
    ball(leg,boot,0,-0.302,0.045,0.16,0.128,0.219)
    cylinder(leg,boot,0,-0.202,0,0.166,0.156,0.097)
    batch(leg)
    const arm = group(body,s*0.38,0.93,0)
    arm.name = s < 0 ? 'leftArm' : 'rightArm'
    arm.rotation.z = s*0.39
    ball(arm,red,0,-0.13,0,0.139,0.245,0.154)
    ball(arm,white,0,-0.298,0,0.15,0.09,0.16)
    ball(arm,boot,0,-0.41,0.005,0.111,0.14,0.126)
    ball(arm,boot,0,-0.38,0.112,0.054,0.079,0.061)
    batch(arm)
  }
  ball(body,red,0,0.71,0,0.47,0.513,0.393,20)
  ball(body,white,0,0.45,0,0.453,0.128,0.396,20)
  cylinder(body,boot,0,0.635,0,0.479,0.467,0.134,24).scale.z=0.85
  box(body,gold,0,0.64,0.405,0.193,0.162,0.044)
  box(body,boot,0,0.64,0.434,0.115,0.083,0.01)
  // Wool scarf and a trailing end visible from the follow camera.
  ball(body,0x009577,0,1.074,0,0.466,0.133,0.407)
  box(body,0x009577,0.172,0.897,-0.384,0.155,0.41,0.07).rotation.z=0.23
  box(body,gold,0.206,0.738,-0.386,0.157,0.033,0.081).rotation.z=0.23
  ball(body,white,0,1.3,-0.025,0.493,0.399,0.432,20)
  ball(body,0xffb17a,0,1.334,0.083,0.451,0.369,0.396,24)
  ball(body,white,0,1.135,0.184,0.453,0.32,0.328,20)
  for (let n=-3;n<=3;n++) {
    const angle = n*0.42
    ball(body,white,0.332*Math.sin(angle),0.935+0.167*Math.abs(angle),0.175+0.193*Math.cos(angle),0.136)
  }
  for (const s of [-1,1]) {
    ball(body,0xff7968,s*0.274,1.298,0.386,0.085,0.045,0.039)
    ball(body,white,s*0.175,1.474,0.427,0.086,0.032,0.03).rotation.z = -s*0.18
    ball(body,white,s*0.113,1.178,0.501,0.173,0.084,0.078).rotation.z = -s*0.24
  }
  eyes(body,1.37,0.455,0.162)
  ball(body,0xff8862,0,1.268,0.533,0.106,0.086,0.081)
  cylinder(body,red,0,1.727,0,0.281,0.486,0.39,24)
  ball(body,red,0.147,1.889,-0.019,0.331,0.169,0.264)
  cylinder(body,red,0.457,1.815,-0.04,0.156,0.077,0.333).rotation.z=0.75
  ball(body,white,0.56,1.688,-0.048,0.152)
  ball(body,white,0,1.577,0,0.532,0.146,0.476,24)
  return batch(body)
}

export function snowman() {
  const root = group()
  ball(root,0xe1f5ff,0,0.545,0,0.61,0.56,0.6,20)
  ball(root,0xf5fcff,0,1.331,0,0.468,0.463,0.464,20)
  for (const s of [-1,1]) {
    rod(root,0x532c24,[s*0.426,0.753,0],[s*0.89,1.054,0.086],0.036)
    rod(root,0x532c24,[s*0.744,0.951,0.059],[s*0.754,1.131,0.061],0.028)
    ball(root,0xff9384,s*0.258,1.275,0.385,0.062,0.035,0.021)
  }
  for (let i=0;i<3;i++) ball(root,boot,0,0.33+i*0.203,i===1?0.598:0.56,0.048)
  for (let i=-2;i<=2;i++) ball(root,boot,i*0.062,1.16+0.013*i*i,0.425,0.021)
  eyes(root,1.416,0.437,0.146)
  cylinder(root,0xff6b08,0,1.321,0.572,0.009,0.079,0.315).rotation.x=Math.PI/2
  ball(root,red,0,1.005,0,0.49,0.135,0.485,20)
  box(root,red,0.21,0.828,0.468,0.166,0.433,0.073).rotation.x=-0.28
  box(root,gold,0.21,0.687,0.518,0.17,0.049,0.073).rotation.x=-0.28
  const hat = group(root,0,1.696,0)
  hat.rotation.z=-0.141
  cylinder(hat,0x161834,0,0,0,0.498,0.498,0.077,24)
  cylinder(hat,0x212145,0,0.204,0,0.324,0.297,0.353,24)
  cylinder(hat,red,0,0.108,0,0.313,0.309,0.115,24)
  ball(hat,white,0,0.39,0,0.333,0.049,0.329)
  batch(hat)
  return batch(root)
}

export function present(color=0xf5193c, ribbon=gold) {
  const root = group()
  part(root,new RoundedBoxGeometry(0.87,0.677,0.87,2,0.042),color,0,0.34,0)
  part(root,new RoundedBoxGeometry(0.93,0.196,0.93,2,0.036),color,0,0.705,0)
  for (const s of [-1,1]) {
    const loop = part(root,new T.TorusGeometry(0.137,0.039,6,16),ribbon,s*0.138,0.902,0)
    loop.scale.y=0.596
    loop.rotation.z=s*0.425
    box(root,ribbon,0,0.343,s*0.436,0.155,0.674,0.018)
    box(root,ribbon,s*0.436,0.343,0,0.018,0.674,0.155)
  }
  box(root,ribbon,0,0.706,0,0.156,0.208,0.941)
  box(root,ribbon,0,0.706,0,0.941,0.208,0.156)
  ball(root,ribbon,0,0.87,0,0.094)
  return batch(root)
}

export function sleigh() {
  const base=group()
  for(const side of [-1,1]) {
    const x=side*0.72
    box(base,gold,x,0.09,0,0.13,0.18,3.25)
    rod(base,gold,[x,0.09,1.6],[x,0.49,1.91],0.09)
    ball(base,gold,x,0.51,1.91,0.135)
    for(const z of [-0.8,0.8]) box(base,boot,x,0.4,z,0.11,0.65,0.14)
    box(base,red,x,1.17,0,0.22,0.94,2.65)
    box(base,gold,x,1.68,0,0.25,0.11,2.69)
  }
  box(base,red,0,0.84,0,1.69,0.52,2.67)
  box(base,red,0,1.55,-1.29,1.72,1.51,0.23)
  box(base,gold,0,2.32,-1.29,1.79,0.14,0.27)
  return batch(base)
}
