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
  const rim=new THREE.DirectionalLight(0xe1edff,2);rim.position.set(8,10,7);stage.scene.add(rim)
  const exteriorFill=new THREE.DirectionalLight(0xd6e8ff,.85);exteriorFill.position.set(-7,5,-6);stage.scene.add(exteriorFill)
  const metal=new THREE.MeshStandardMaterial({color:0xaebbc6,metalness:.75,roughness:.35})
  const charcoal=new THREE.MeshStandardMaterial({color:0x263744,roughness:.7})
  const box=(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh
  }
  box(root,11.7,.16,7,0,.08,0,charcoal)
  addBadmintonCourt(root,{scale:.7,y:.18,surface:0x198454,apron:0x697981,apronPad:.9})
  // Finished enclosure stays in place throughout the electrical installation.
  const blue=new THREE.MeshStandardMaterial({color:0x164c76,metalness:.35,roughness:.55})
  const plaster=new THREE.MeshStandardMaterial({color:0xb9bfc3,roughness:.85})
  const roof=new THREE.MeshStandardMaterial({color:0x939fa8,metalness:.35,roughness:.6,side:THREE.DoubleSide})
  const cutaway=blue.clone();cutaway.transparent=true;cutaway.opacity=.12;cutaway.depthWrite=false
  const cutRoof=roof.clone();cutRoof.transparent=true;cutRoof.opacity=.16;cutRoof.depthWrite=false
  for(const side of [-1,1]) {
    box(root,11.7,1.5,.1,0,.91,side*3.5,side>0?cutaway:plaster).castShadow=side<0
    box(root,11.7,3.25,.1,0,3.285,side*3.5,side>0?cutaway:blue).castShadow=side<0
    if(side<0) for(let x=-5.7;x<5.8;x+=.2) box(root,.024,3.25,.045,x,3.285,side*3.43,blue)
    for(const x of [-5.7,-2.85,0,2.85,5.7]) box(root,.14,4.8,.16,x,2.56,side*3.38,blue)
    if(side<0) for(const x of [-4.25,-1.4,1.4,4.25]) {
      box(root,1,.5,.08,x,3.65,side*3.4,charcoal)
      for(let j=0;j<4;j++) {const blade=box(root,.92,.035,.12,x,3.46+j*.12,side*3.32,metal);blade.rotation.x=-.4}
    }
    const slope=Math.atan2(1,3.5)
    const sheet=box(root,11.8,.07,3.66,0,5.4,side*1.75,side>0?cutRoof:roof);sheet.rotation.x=side*slope;sheet.castShadow=side<0
  }
  for(const end of [-1,1]) {
    if(end<0) {
      box(root,.12,1.5,7,end*5.85,.91,0,plaster)
      box(root,.12,3.25,7,end*5.85,3.285,0,blue)
    } else {
      // Solid front elevation surrounds a glazed entrance; only the long side is cut away.
      for(const side of [-1,1]) {
        box(root,.12,1.5,2,5.85,.91,side*2.5,plaster)
        box(root,.12,3.25,2,5.85,3.285,side*2.5,blue)
        box(root,.18,4.8,.18,5.88,2.56,side*3.45,blue)
      }
      box(root,.12,2.6,3,5.85,3.6,0,blue)
      const glass=new THREE.MeshPhysicalMaterial({color:0x92b6c3,transparent:true,opacity:.3,roughness:.12,metalness:.15})
      for(const z of [-.72,.72]) {
        box(root,.045,2.08,1.4,5.88,1.2,z,glass).castShadow=false
        box(root,.065,2.14,.045,5.93,1.2,z-.7,metal)
        box(root,.025,.45,.025,5.98,1.15,z*.12,metal)
      }
      box(root,.08,.06,2.9,5.93,2.28,0,metal)
      box(root,1.15,.14,3.8,6.25,2.55,0,blue)
      box(root,.8,.14,3.5,6.2,.13,0,plaster)
      box(root,1.1,.08,3.8,6.35,.04,0,plaster)
    }
    const shape=new THREE.Shape();shape.moveTo(-3.5,4.9);shape.lineTo(0,5.9);shape.lineTo(3.5,4.9);shape.closePath()
    const gable=new THREE.Mesh(new THREE.ShapeGeometry(shape),blue);gable.material=blue.clone();gable.material.side=THREE.DoubleSide
    gable.rotation.y=Math.PI/2;gable.position.x=end*5.85;root.add(gable)
  }
  for(const x of [-5.7,-2.85,0,2.85,5.7]) for(const side of [-1,1]) {
    const beam=box(root,.09,.12,3.66,x,5.38,side*1.75,blue);beam.rotation.x=side*Math.atan2(1,3.5)
  }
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
  const beamCanvas=document.createElement('canvas');beamCanvas.width=128;beamCanvas.height=256
  const beamContext=beamCanvas.getContext('2d')!
  const beamPixels=beamContext.createImageData(128,256)
  for(let y=0;y<256;y++) for(let x=0;x<128;x++) {
    const edge=Math.pow(Math.max(0,1-Math.abs(x-63.5)/63.5),1.5)
    const fade=Math.pow(Math.sin(Math.PI*y/255),.65)
    beamPixels.data.set([210,232,255,Math.round(125*edge*fade)],(y*128+x)*4)
  }
  beamContext.putImageData(beamPixels,0,0)
  const beamTexture=new THREE.CanvasTexture(beamCanvas)
  const fixtures: {group:THREE.Group;light:THREE.SpotLight;lens:THREE.MeshStandardMaterial;beam:THREE.MeshBasicMaterial}[]=[]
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
    const beamMat=new THREE.MeshBasicMaterial({map:beamTexture,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending})
    const cone=new THREE.Mesh(new THREE.ConeGeometry(1.5,3.75,32,1,true),beamMat)
    cone.position.set(0,-1.98,-z*.12);cone.renderOrder=2;group.add(cone)
    group.add(light);fixtures.push({group,light,lens,beam:beamMat})
  }
  let lux=1500, displayedLux=1500, progress=1
  const updateLights=()=>{
    const ramp=seg(progress,.72,1),power=ramp*ramp*(3-2*ramp)
    // Perceptual exposure preserves useful detail at 100 lux without washing out 1500 lux.
    const level=Math.sqrt(displayedLux/1500)
    fixtures.forEach(f=>{f.light.intensity=(20+75*level)*power;f.lens.emissiveIntensity=(.8+2*level)*power;f.beam.opacity=(.22+.5*level)*power})
    // Approximate reflected light fills the aisles and avoids black patches between fixtures.
    fill.intensity=.4+(.15+.3*level)*power
    stage.scene.environmentIntensity=.3+.15*level*power
  }
  stage.onFrame(dt=>{displayedLux+=(lux-displayedLux)*(1-Math.exp(-dt*8));updateLights()})
  const setProgress=(t:number)=>{
    progress=t
    rails.forEach((rail,i)=>{
      rail.visible=true;rail.position.y=0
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
  return {setProgress,setLux:value=>{if(Number.isFinite(value))lux=THREE.MathUtils.clamp(value,100,1500)},dispose:()=>beamTexture.dispose()}
}
