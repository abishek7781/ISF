import * as THREE from 'three'
import { type Stage, seg } from './stage'
import { addBadmintonCourt } from './badminton'

export type SceneApi = { setProgress: (t: number) => void; dispose: () => void }
export const LIGHT_STEPS = [
  { key: 'steel', a: 0, b: .2 }, { key: 'hang', a: .2, b: .62 },
  { key: 'wire', a: .62, b: .72 }, { key: 'on', a: .72, b: 1 },
] as const

/** Interactive illuminance illustration; lux is a visual target, not a photometric certification. */
export function buildLighting(stage: Stage): SceneApi & { setLux: (value: number) => void } {
  const root=new THREE.Group();stage.scene.add(root)
  const fill=new THREE.HemisphereLight(0xdceaff,0x283037,.25);stage.scene.add(fill)
  const rim=new THREE.DirectionalLight(0xc8dcff,.65);rim.position.set(-4,8,5);stage.scene.add(rim)
  const metal=new THREE.MeshStandardMaterial({color:0xaebbc6,metalness:.75,roughness:.35})
  const charcoal=new THREE.MeshStandardMaterial({color:0x263744,roughness:.7})
  const box=(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh
  }
  box(root,11.7,.16,7,0,.08,0,charcoal)
  addBadmintonCourt(root,{scale:.7,y:.18,surface:0x198454,apron:0x697981,apronPad:.9})
  // An open installation diagram: only the existing ceiling mounting channels, no shed shell.
  const rails=[-2.65,2.65].map(z=>{
    const group=new THREE.Group();root.add(group)
    box(group,10,.12,.12,0,4.7,z,metal)
    for(const x of [-4.3,0,4.3]) {
      box(group,.24,.04,.3,x,4.78,z,metal)
      box(group,.04,.45,.04,x,5,z,metal)
    }
    return group
  })
  const wiring=new THREE.Group();root.add(wiring)
  const cableMaterial=new THREE.MeshStandardMaterial({color:0x131d25,roughness:.6})
  const cable=(points:THREE.Vector3[])=>{
    const curve=new THREE.CatmullRomCurve3(points)
    const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,20,.016,6,false),cableMaterial);wiring.add(mesh);return mesh
  }
  for(const z of [-2.65,2.65]) {
    cable([new THREE.Vector3(-4.8,4.8,z),new THREE.Vector3(0,4.8,z),new THREE.Vector3(4.8,4.8,z)])
    for(const x of [-4.3,0,4.3]) cable([new THREE.Vector3(x,4.8,z),new THREE.Vector3(x+.12,4.5,z),new THREE.Vector3(x,4.15,z)])
  }
  box(wiring,.42,.2,.35,-4.8,4.8,0,charcoal)
  cable([new THREE.Vector3(-4.8,4.8,-2.65),new THREE.Vector3(-4.8,4.8,0),new THREE.Vector3(-4.8,4.8,2.65)])
  stage.scene.environmentIntensity=.08
  const fixtures: {group:THREE.Group;light:THREE.SpotLight;lens:THREE.MeshStandardMaterial}[]=[]
  const housing=new THREE.MeshStandardMaterial({color:0x24394a,metalness:.7,roughness:.35})
  const wire=new THREE.MeshStandardMaterial({color:0x8c99a2,metalness:.7,roughness:.4})
  for(const x of [-4.3,0,4.3]) for(const z of [-2.65,2.65]) {
    const group=new THREE.Group();group.position.set(x,4.1,z);stage.scene.add(group)
    const body=new THREE.Mesh(new THREE.BoxGeometry(.95,.1,.36),housing);body.castShadow=true;group.add(body)
    // Heat-sink fins, mounting brackets and a framed diffuser distinguish the fixture assembly.
    for(let j=0;j<10;j++) box(group,.025,.06,.33,-.42+j*.093,.08,0,housing)
    for(const dx of [-.35,.35]) box(group,.13,.05,.3,dx,.13,0,metal)
    const lens=new THREE.MeshStandardMaterial({color:0xf3f7ff,emissive:0xe6f0ff,emissiveIntensity:0,roughness:.3})
    const panel=new THREE.Mesh(new THREE.BoxGeometry(.87,.025,.3),lens);panel.position.y=-.055;group.add(panel)
    for(const dx of [-.35,.35]) {
      const cable=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.4,6),wire);cable.position.set(dx,.35,0);group.add(cable)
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
    rails.forEach((rail,i)=>{
      const q=seg(t,i*.07,.13+i*.07),smooth=q*q*(3-2*q)
      rail.visible=q>0;rail.position.y=(1-smooth)*.6
    })
    const wirePhase=seg(t,.62,.72)
    wiring.children.forEach((part,i)=>{
      const q=seg(wirePhase,i/(wiring.children.length+1),(i+2)/(wiring.children.length+1))
      part.visible=q>0
      const mesh=part as THREE.Mesh
      const count=mesh.geometry.index?.count??0
      mesh.geometry.setDrawRange(0,Math.floor(count*q/3)*3)
    })
    fixtures.forEach((f,i)=>{
      const q=seg(seg(t,.2,.62),i/(fixtures.length+1),(i+2)/(fixtures.length+1))
      const smooth=q*q*(3-2*q)
      f.group.visible=q>0;f.group.position.y=4.1+(1-smooth)*.8
    })
    updateLights()
  }
  setProgress(1)
  return {setProgress,setLux:value=>{if(Number.isFinite(value))lux=THREE.MathUtils.clamp(value,100,1500)},dispose:()=>{}}
}
