// Night gradient, moon halo, distant stars, layered peaks and falling snow.
import * as T from 'three'
import { VIEW, WEATHER } from './config.js'
import { group, randomStream, cylinder, batch } from './shapes.js'
import { radialTexture } from './trees.js'

const rnd = randomStream(VIEW.seed+1)
const disk = radialTexture([[0,1],[0.53,1],[1,0]])
function points(root,positions,size,opacity,fog) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const field = new T.Points(geometry,new T.PointsMaterial({
    map:disk,size,opacity,transparent:true,depthWrite:false,fog,
  }))
  root.add(field)
  return field
}

export function sky(scene) {
  const dome = group(scene)
  const moon = new T.Vector3()
  const shader = new T.ShaderMaterial({
    uniforms:{moon:{value:moon},low:{value:new T.Color()},middle:{value:new T.Color()},high:{value:new T.Color()}}, side:T.BackSide, depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 moon, low, middle, high;
      varying vec3 ray;
      void main(){
        vec3 v=normalize(ray);
        float h=max(v.y,0.);
        vec3 sky=mix(low,middle,smoothstep(-.06,.225,h));
        sky=mix(sky,high,smoothstep(.12,.55,h));
        float dist=distance(moon,v);
        sky+=vec3(.23,.45,.72)*exp(-dist*13.)+vec3(.51,.68,.72)*exp(-dist*35.);
        sky=mix(sky,vec3(1.,.988,.83),1.-smoothstep(.045,.0465,dist));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  })
  const sphere = new T.Mesh(new T.SphereGeometry(103,32,18),shader)
  sphere.renderOrder=-2
  dome.add(sphere)
  const stars=[]
  for(let i=0;i<VIEW.stars;i++) {
    const a = rnd()*Math.PI*2, y=rnd()*0.91, r=Math.sqrt(1-y*y)
    stars.push(Math.cos(a)*r*87,y*87,Math.sin(a)*r*87)
  }
  const starfield = points(dome,stars,0.49,0.89,false)
  starfield.renderOrder=-1

  const peaks=group(scene)
  for(let i=0;i<VIEW.peaks;i++) {
    const a = i/VIEW.peaks*Math.PI*2
    const h=8+rnd()*10, r=48+rnd()*14
    const x=r*Math.sin(a),z=r*Math.cos(a), w=7+rnd()*10
    cylinder(peaks,0x5c6db2,x,h/2-0.12,z,0,w,h,7)
    cylinder(peaks,0x9cb2e7,x,h*0.816,z,0,w*0.392,h*0.39,7)
  }
  batch(peaks)
  for(const peak of peaks.children) {
    peak.castShadow=peak.receiveShadow=false
    peak.material.fog=false
    peak.material.color.set(0xa3aceb)
  }

  const snow=[]
  const area = VIEW.flakesArea, height = VIEW.flakesHeight
  for(let i=0;i<VIEW.snow;i++) snow.push((rnd()-0.5)*area,rnd()*height,(rnd()-0.5)*area)
  const flakes = points(scene,snow,0.129,0.95,true)
  flakes.frustumCulled=false
  return (dt,time,camera,menu,map)=>{
    shader.uniforms.low.value.set(map.sky[0])
    shader.uniforms.middle.value.set(map.sky[1])
    shader.uniforms.high.value.set(map.sky[2])
    flakes.material.color.set(map.embers?WEATHER.ember:0xffffff)
    flakes.material.blending=map.embers?T.AdditiveBlending:T.NormalBlending
    for(const peak of peaks.children) peak.material.color.set(map.embers?WEATHER.fireTint:0xa3aceb)
    dome.position.copy(camera.position)
    if(menu) moon.set(0.724,0.62,0.5).unproject(camera).sub(camera.position).normalize()
    else moon.set(0.47,0.32,-1).normalize()
    const pos = flakes.geometry.attributes.position
    for(let i=0;i<pos.count;i++) {
      const x = pos.getX(i)+dt*(0.36+0.32*Math.cos(i+time))
      const y = pos.getY(i)+dt*(map.embers?WEATHER.rise:-VIEW.snowSpeed)*(0.7+(i%9)*0.076)
      pos.setXY(i,x>area/2 ? x-area : x,y<0 ? height : y>height?0:y)
    }
    pos.needsUpdate=true
  }
}
