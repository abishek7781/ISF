import * as THREE from 'three'
import { type Stage, seg } from './stage'
import { buildFabrication } from './fabScene'

export type SceneApi = { setProgress: (t: number) => void; dispose: () => void }
export const LIGHT_STEPS = [
  { key: 'steel', a: 0, b: .2 }, { key: 'hang', a: .2, b: .62 },
  { key: 'wire', a: .62, b: .72 }, { key: 'on', a: .72, b: 1 },
] as const

/** Interactive illuminance illustration; lux is a visual target, not a photometric certification. */
export function buildLighting(stage: Stage): SceneApi & { setLux: (value: number) => void } {
  const shell=buildFabrication(stage)
  shell.setView('interior')
  // Keep ambient fill low so the LEDs, rather than daylight, determine court brightness.
  stage.scene.traverse(o=>{if(o instanceof THREE.Light)o.intensity=.08})
  stage.scene.environmentIntensity=.08
  const fixtures: {group:THREE.Group;light:THREE.SpotLight;lens:THREE.MeshStandardMaterial}[]=[]
  stage.scene.traverse(o=>{
    if(o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial && o.material.emissiveIntensity>0) o.material.emissiveIntensity=0
  })
  const housing=new THREE.MeshStandardMaterial({color:0x24394a,metalness:.7,roughness:.35})
  const wire=new THREE.MeshStandardMaterial({color:0x8c99a2,metalness:.7,roughness:.4})
  for(const x of [-4.3,0,4.3]) for(const z of [-2.65,2.65]) {
    const group=new THREE.Group();group.position.set(x,4.1,z);stage.scene.add(group)
    const body=new THREE.Mesh(new THREE.BoxGeometry(.95,.1,.36),housing);body.castShadow=true;group.add(body)
    const lens=new THREE.MeshStandardMaterial({color:0xf3f7ff,emissive:0xe6f0ff,emissiveIntensity:0,roughness:.3})
    const panel=new THREE.Mesh(new THREE.BoxGeometry(.87,.025,.3),lens);panel.position.y=-.055;group.add(panel)
    for(const dx of [-.35,.35]) {
      const cable=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.4,6),wire);cable.position.set(dx,.25,0);group.add(cable)
    }
    const light=new THREE.SpotLight(0xe6f0ff,0,14,Math.PI/3,.7,2)
    light.position.y=-.1
    const target=new THREE.Object3D();target.position.set(x,.23,z*.25);stage.scene.add(target);light.target=target
    // One shadowed fixture per side keeps GPU cost bounded.
    light.castShadow=x===0;light.shadow.mapSize.set(512,512);light.shadow.normalBias=.03
    group.add(light);fixtures.push({group,light,lens})
  }
  let lux=750, displayedLux=750, progress=1
  const updateLights=()=>{
    const power=seg(progress,.72,1)
    const level=displayedLux/750
    fixtures.forEach(f=>{f.light.intensity=65*level*power;f.lens.emissiveIntensity=3*level*power})
  }
  stage.onFrame(dt=>{displayedLux+=(lux-displayedLux)*(1-Math.exp(-dt*8));updateLights()})
  const setProgress=(t:number)=>{
    progress=t
    shell.setProgress(Math.min(1,t/.2))
    fixtures.forEach((f,i)=>{
      const q=seg(seg(t,.2,.62),i/(fixtures.length+1),(i+2)/(fixtures.length+1))
      const smooth=q*q*(3-2*q)
      f.group.visible=q>0;f.group.position.y=4.1+(1-smooth)*.8
    })
    updateLights()
  }
  setProgress(1)
  return {setProgress,setLux:value=>{if(Number.isFinite(value))lux=THREE.MathUtils.clamp(value,100,1500)},dispose:()=>shell.dispose()}
}
