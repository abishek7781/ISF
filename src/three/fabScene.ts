import * as THREE from 'three'
import { type Stage, seg } from './stage'
import type { SceneApi } from './lightScene'
import { addBadmintonCourt } from './badminton'

export const FAB_STEPS = [
  { key: 'plates', a: 0, b: .12 }, { key: 'posts', a: .12, b: .32 },
  { key: 'rails', a: .32, b: .5 }, { key: 'net', a: .5, b: .76 },
  { key: 'roof', a: .76, b: .94 }, { key: 'done', a: .94, b: 1 },
] as const

/** Reference-inspired arena, with a camera-facing architectural cutaway to expose the court. */
export function buildFabrication(stage: Stage): SceneApi & { setView: (view: 'exterior' | 'interior') => void } {
  const root = new THREE.Group(); stage.scene.add(root)
  const sun = new THREE.DirectionalLight(0xffedda, 3.2)
  sun.position.set(4, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: .1, far: 40 })
  sun.shadow.normalBias = .025
  stage.scene.add(sun, new THREE.HemisphereLight(0xd8eaff, 0x59574e, 1.4))
  const material = (color: number, metalness = 0, roughness = .65) => new THREE.MeshStandardMaterial({ color, metalness, roughness })
  const steel = material(0x104a76, .7, .32), silver = material(0xc4ced3, .75, .36)
  const concrete = material(0x929b9f), white = material(0xe8e7e1), green = material(0x15724b)
  const textures: THREE.Texture[] = []
  // Fine, deterministic surface relief keeps metal and plaster from looking like flat plastic.
  const relief = (mat: THREE.MeshStandardMaterial, ribbed: boolean) => {
    const c=document.createElement('canvas');c.width=256;c.height=256
    const x=c.getContext('2d')!
    const pixels=x.createImageData(256,256)
    for(let i=0;i<256*256;i++) {const v=ribbed?128+Math.sin((i%256)*Math.PI/16)*65:125+((i*16807%127)-63)*.3;pixels.data.set([v,v,v,255],i*4)}
    x.putImageData(pixels,0,0)
    const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(ribbed?4:12,ribbed?1:12)
    mat.bumpMap=tx;mat.bumpScale=ribbed?.025:.012;textures.push(tx)
  }
  relief(silver,true);relief(concrete,false);relief(white,false)
  const wood = material(0xb77d3a), glass = new THREE.MeshPhysicalMaterial({ color: 0x8fb9c5, transmission: .3, transparent: true, opacity: .45, roughness: .12, metalness: .2 })
  const groups = Array.from({ length: 6 }, () => { const g = new THREE.Group(); root.add(g); return g })
  const box = (parent: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m
  }
  const beam = (parent: THREE.Object3D, a: number[], b: number[], size = .065, mat = steel) => {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b)
    const m = box(parent, size, p.distanceTo(q), size, 0, 0, 0, mat)
    m.position.copy(p.add(q).multiplyScalar(.5))
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize())
    return m
  }
  // 11.8 x 7.2 m model footprint; court and circulation are distinct surfaces.
  box(groups[0], 12.6, .16, 8, 0, .08, 0, concrete)
  box(groups[0], 11.8, .035, 7.2, 0, .18, 0, material(0x68777b))
  const court = addBadmintonCourt(groups[0], { scale: .7, y: .22, surface: 0x15965d, apron: 0x237c55, apronPad: .32 })
  court.net.visible = false; groups[5].add(court.net); court.net.position.y += .22
  const xs = [-5.8, -2.9, 0, 2.9, 5.8], edge = 3.5, eave = 4.5, ridge = 5.65
  xs.forEach(x => [-edge, edge].forEach(z => {
    box(groups[0], .42, .12, .42, x, .22, z, silver)
    box(groups[1], .14, eave, .18, x, .22 + eave / 2, z, steel)
  }))
  xs.forEach(x => {
    beam(groups[2], [x,eave,-edge], [x,ridge,0], .12)
    beam(groups[2], [x,ridge,0], [x,eave,edge], .12)
    beam(groups[2], [x,eave,-edge], [x,eave,edge], .08)
    for(let i=0;i<8;i++) {
      const z=-edge+i*edge/4, next=z+edge/4
      const h = (v:number) => eave + (1-Math.abs(v)/edge)*(ridge-eave)
      beam(groups[2], [x,eave,z], [x,h(next),next], .035)
      beam(groups[2], [x,h(z),z], [x,eave,next], .035)
    }
  })
  for(let z=-edge;z<=edge;z+=.7) beam(groups[2], [-5.9,eave+(1-Math.abs(z)/edge)*(ridge-eave),z], [5.9,eave+(1-Math.abs(z)/edge)*(ridge-eave),z], .055)
  // Back and far-side cladding remain solid; near side is a low cutaway for a readable interior.
  box(groups[3], 11.6, 1.2, .1, 0, .82, -edge, white)
  box(groups[3], 11.6, 3.1, .07, 0, 2.97, -edge, silver)
  box(groups[3], .1, 1.2, 7, -5.8, .82, 0, white)
  box(groups[3], .07, 3.1, 7, -5.8, 2.97, 0, silver)
  box(groups[3], 11.6, .35, .1, 0, .4, edge, white)
  for(let x=-5.65;x<5.8;x+=.18) box(groups[3], .025, 3.1, .045, x, 2.97, -edge+.05, silver)
  for(let z=-3.4;z<3.5;z+=.18) box(groups[3], .045, 3.1, .025, -5.73, 2.97, z, silver)
  // Each louver is a single assembly: frame and blades arrive together.
  // Entrance facade, glass doors, canopy and steps, facing the long court axis.
  ;[-2.55,2.55].forEach(z => {
    box(groups[3], .1, 1.25, 1.9, 5.8, .845, z, white)
    box(groups[3], .07, 3, 1.9, 5.8, 2.97, z, silver)
  })
  box(groups[3], .08, 2.25, 3, 5.8, 3.38, 0, silver)
  ;[-.7,.7].forEach(z=>{
    box(groups[5], .045, 2.05, 1.35, 5.82, 1.25, z, glass)
    beam(groups[5], [5.85,.23,z-.68], [5.85,2.28,z-.68], .035)
    beam(groups[5], [5.9,1,z*.12], [5.9,1.5,z*.12], .025, silver)
  })
  box(groups[5], 1.15, .14, 3.9, 6.12, 2.6, 0, steel)
  box(groups[5], .8, .12, 3.6, 6.15, .16, 0, concrete)
  box(groups[5], 1.1, .08, 3.9, 6.3, .04, 0, concrete)
  // Roof strips assemble in bays; the near pitch is translucent for a permanent cutaway.
  const cutRoof = silver.clone(); cutRoof.transparent=true; cutRoof.opacity=.18; cutRoof.depthWrite=false
  const cutWall = silver.clone();cutWall.transparent=true;cutWall.opacity=0;cutWall.depthWrite=false
  const nearWall=box(groups[3],11.6,3.1,.07,0,2.97,edge,cutWall)
  const nearBase=box(groups[3],11.6,1.2,.1,0,.82,edge,cutWall)
  nearWall.castShadow=false;nearBase.castShadow=false
  // Close the triangular gables with ribbed metal, rather than leaving daylight above the facade.
  const gable=new THREE.Shape();gable.moveTo(-edge,eave);gable.lineTo(0,ridge);gable.lineTo(edge,eave);gable.closePath()
  for(const end of [-1,1]) {
    const geo=new THREE.ShapeGeometry(gable)
    const mat=silver.clone();mat.side=THREE.DoubleSide
    const mesh=new THREE.Mesh(geo,mat);mesh.rotation.y=Math.PI/2;mesh.position.x=end*5.8;groups[3].add(mesh)
  }
  for(let i=0;i<20;i++) [-1,1].forEach(side=>{
    const half=edge+.18, slope=Math.atan2(ridge-eave,edge)
    const m=box(groups[4], .58, .045, half/Math.cos(slope), -5.65+i*.59, (ridge+eave)/2+.05, side*half/2, side>0?cutRoof:silver)
    m.rotation.x=side*slope
    const rib=box(groups[4], .025, .055, half/Math.cos(slope), -5.65+i*.59, (ridge+eave)/2+.09, side*half/2, side>0?cutRoof:silver)
    rib.rotation.x=side*slope
  })
  beam(groups[4],[-6,ridge+.12,0],[6,ridge+.12,0],.14)
  // Benches, planters, roof luminaires and a rear arena sign.
  ;[-2.85,2.85].forEach(z=>{
    box(groups[5],2,.07,.35,-3,.58,z,wood)
    ;[-3.8,-2.2].forEach(x=>box(groups[5],.06,.35,.28,x,.37,z,steel))
    for(const x of [-4.3,0,4.3]) {
      const lamp=box(groups[5],.55,.05,.27,x,4.25,z*.7,material(0xffffff))
      ;(lamp.material as THREE.MeshStandardMaterial).emissive.setHex(0xffffff)
      ;(lamp.material as THREE.MeshStandardMaterial).emissiveIntensity=2
    }
    box(groups[5],.35,.45,.35,-5,.45,z,white)
    for(let j=0;j<7;j++) beam(groups[5],[-5,.6,z],[-5+Math.cos(j)*.35,1+Math.sin(j)*.15,z+Math.sin(j)*.35],.045,green)
  })
  const canvas=document.createElement('canvas'); canvas.width=1024; canvas.height=256
  const ctx=canvas.getContext('2d')!; ctx.fillStyle='#104a76';ctx.fillRect(0,0,1024,256)
  ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 72px sans-serif';ctx.fillText('India Sports Infra',512,145)
  const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3,.75),new THREE.MeshStandardMaterial({map:texture,roughness:.6}))
  sign.rotation.y=Math.PI/2; sign.position.set(-5.7,3.1,0);groups[5].add(sign)
  const outsideSign=sign.clone();outsideSign.rotation.y=Math.PI/2;outsideSign.position.set(5.88,3.6,0);groups[5].add(outsideSign)
  // Blue exterior corner flashings and roof fascia reproduce the reference silhouette.
  for(const end of [-1,1]) {
    for(const side of [-1,1]) {
      beam(groups[4],[end*5.95,eave,side*3.68],[end*5.95,ridge+.1,0],.13)
      box(groups[3],.18,4.5,.18,end*5.83,2.47,side*3.5,steel)
    }
  }
  for(const side of [-1,1]) {
    beam(groups[4],[-6,eave,side*3.67],[6,eave,side*3.67],.12)
    // Wall girts and external ventilation units along both long elevations.
    for(const y of [1.45,2.65,4.2]) beam(groups[2],[-5.8,y,side*3.45],[5.8,y,side*3.45],.055)
    for(const x of [-4.35,-1.45,1.45,4.35]) {
      const vent=new THREE.Group();vent.position.set(x,3.55,side*3.5);groups[3].add(vent)
      const frame=material(0x8d9ca5,.55,.4)
      const bladeMaterial=material(0xcbd5dc,.6,.4)
      // Open rectangular frame: no opaque backing plate or flattened mesh to cast black rectangles.
      for(const z of [-.12,.12]) {
        box(vent,1.16,.045,.035,0,.33,z,frame)
        box(vent,1.16,.045,.035,0,-.33,z,frame)
      }
      for(const end of [-1,1]) box(vent,.045,.66,.27,end*.57,0,0,frame)
      for(let j=0;j<5;j++) {
        const blade=box(vent,1.09,.035,.24,0,-.25+j*.125,0,bladeMaterial)
        blade.rotation.x=-.4;blade.castShadow=false
      }
      if(side>0) vent.userData.near=true
    }
  }
  // Reception glazing, side doors and warm wall sconces inside the far end.
  box(groups[5],.14,1.65,6.8,-5.6,1.045,0,concrete)
  box(groups[5],.16,1.1,2.8,-5.48,1.15,0,glass)
  for(const z of [-2.4,2.4]) {
    box(groups[5],.18,1.55,.75,-5.48,1,z,steel)
    beam(groups[5],[-5.36,.85,z+.2],[-5.36,1.2,z+.2],.025,silver)
  }
  const warm=material(0xffe3b0);warm.emissive.setHex(0xffb45c);warm.emissiveIntensity=2
  for(const x of [-4.35,-1.45,1.45,4.35]) for(const side of [-1,1]) box(groups[5],.18,.08,.08,x,1.5,side*3.38,warm)
  for(const z of [-1.55,1.55]) {
    beam(groups[5],[6.1,.3,z],[6.1,1,z],.035,silver)
    beam(groups[5],[6.6,.15,z],[6.6,.85,z],.035,silver)
    beam(groups[5],[5.95,1,z],[6.65,.85,z],.035,silver)
  }
  let exterior=0, targetExterior=0
  stage.onFrame((dt)=>{
    exterior+=(targetExterior-exterior)*(1-Math.exp(-dt*5))
    cutRoof.opacity=.18+.82*exterior;cutWall.opacity=exterior
    groups[3].children.forEach(o=>{
      if(o.userData.near) o.visible=Boolean(o.userData.assembled)&&exterior>.95
    })
  })
  const intervals=[[0,.12],[.12,.32],[.32,.5],[.5,.76],[.76,.94],[.94,1]]
  const positions=groups.map(g=>g.children.map(c=>c.position.clone()))
  const setProgress=(t:number)=>groups.forEach((g,i)=>{
    const [a,b]=intervals[i]
    g.children.forEach((part,j)=>{
      const count=g.children.length
      // Equal start intervals with a short overlap create a steady assembly rhythm.
      const local=seg(seg(t,a,b),j/(count+2),(j+3)/(count+2))
      part.userData.assembled=local>0
      part.visible=local>0&&(!part.userData.near||exterior>.95)
      const smooth=local*local*local*(local*(local*6-15)+10)
      part.position.copy(positions[i][j]);part.position.y+=(1-smooth)*(i===0?.18:1.25)
      // Components retain real dimensions while being lowered into their final positions.
      part.scale.setScalar(1)
    })
  })
  setProgress(1)
  return {setProgress,setView:(view:'exterior'|'interior')=>{targetExterior=view==='exterior'?1:0},dispose:()=>{texture.dispose();textures.forEach(t=>t.dispose())}}
}
