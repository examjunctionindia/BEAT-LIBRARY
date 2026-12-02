"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** Continuous, code-built campus-to-reading-hall journey. Uses free procedural geometry. */
export default function FullSmoothScene(){
 const hostRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{
  const host=hostRef.current;if(!host)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}catch{return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));
  renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xe9f3ee,18,48);
  const camera=new THREE.PerspectiveCamera(36,1,.1,100);
  scene.add(new THREE.HemisphereLight(0xeaf6ff,0x344438,2.25));
  const sun=new THREE.DirectionalLight(0xffe6bd,3.3);sun.position.set(-7,10,7);scene.add(sun);
  const fill=new THREE.PointLight(0x7be1d4,18,24);fill.position.set(3,3,-12);scene.add(fill);
  const mat=(c:number,r=.72,m=.04)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const roadMat=mat(0x667879),pathMat=mat(0xb9c4b9),wallMat=mat(0xe8dfc9),edgeMat=mat(0x24485a),glassMat=new THREE.MeshStandardMaterial({color:0x83cfd0,roughness:.22,metalness:.16,transparent:true,opacity:.5}),wood=mat(0x916d4b),deskMat=mat(0x8c6846),chairMat=mat(0x284b5a),leafMat=mat(0x3d8b68),warm=mat(0xf0c978,.35,.1);
  const box=(g:THREE.Object3D,w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  const cylinder=(g:THREE.Object3D,rt:number,rb:number,h:number,m:THREE.Material,x:number,y:number,z:number)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),m);o.position.set(x,y,z);g.add(o);return o;};
  // Outdoor road and landscaped Indian campus approach
  const outside=new THREE.Group();scene.add(outside);
  box(outside,8,.18,34,roadMat,0,-.12,4);box(outside,2.5,.12,34,pathMat,0,-.015,4);
  for(let z=17;z>-14;z-=3.4)box(outside,.09,.025,1.2,mat(0xf1e8c9),0,.055,z);
  box(outside,13,.2,17,mat(0x8fa89a),0,-.12,-7.2);
  // campus boundary, gate and warm-toned library facade
  box(outside,12,2.4,.25,edgeMat,0,1.2,-5.7);
  box(outside,4.2,2.5,.32,wallMat,0,1.25,-5.45);
  box(outside,3.5,2.15,.08,glassMat,0,1.15,-5.25);
  box(outside,1.35,2.25,.16,edgeMat,0,1.12,-5.12);
  box(outside,.08,2.05,.04,warm,-.63,1.12,-5.01);
  box(outside,.08,2.05,.04,warm,.63,1.12,-5.01);
  box(outside,5.8,.3,.65,edgeMat,0,2.62,-5.65);
  // readable architectural sign (mesh shapes, no external font dependency)
  box(outside,3.2,.56,.12,edgeMat,0,2.02,-5.03);
  // Windows and small campus wings
  for(const x of [-4.7,4.7]){
   box(outside,2.4,2.2,2.1,wallMat,x,1.1,-7.4);
   box(outside,1.45,1.45,.06,glassMat,x,1.35,-6.3);
   box(outside,.12,2.4,.12,edgeMat,x,1.2,-6.2);
  }
  // trees, planter, benches and campus lamps
  for(const [x,z] of [[-5,1],[5,3],[-5,-10],[5,-11]] as number[][]){
   cylinder(outside,.15,.2,1.45,wood,x,.72,z);
   const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),leafMat);crown.position.set(x,2.05,z);crown.scale.set(.82,1.05,.78);outside.add(crown);
   cylinder(outside,.38,.48,.34,mat(0x9a8c76),x,.18,z);
  }
  for(const x of [-2.4,2.4]){cylinder(outside,.045,.06,2.3,edgeMat,x,1.15,-1.5);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),warm);lamp.position.set(x,2.32,-1.5);outside.add(lamp);}
  // Interior reading hall extends directly behind the entrance, so the camera travels through it.
  const hall=new THREE.Group();scene.add(hall);
  box(hall,12,.22,20,mat(0xc8b99e),0,-.12,-15.3);
  box(hall,12,4.8,.22,wallMat,0,2.35,-25.2);
  box(hall,12,4.8,.22,wallMat,-6,2.35,-15.2);box(hall,12,4.8,.22,wallMat,6,2.35,-15.2);
  for(let x=-4.7;x<=4.8;x+=2.35){
   box(hall,1.75,2.45,.05,glassMat,x,2.15,-25.04);
   box(hall,.055,2.5,.08,edgeMat,x,2.15,-24.98);
  }
  box(hall,12,.15,.25,edgeMat,0,4.55,-15.2);
  // shelves along back and side walls
  for(let x=-5.1;x<=5.2;x+=1.7){
   box(hall,1.35,2.1,.38,wood,x,1.05,-23.9);
   for(let y=.48;y<2.05;y+=.48)box(hall,1.38,.055,.44,edgeMat,x,y,-23.66);
   for(let b=0;b<6;b++)box(hall,.13,.3,.25,mat([0x7c9b8b,0xc9a66b,0x6f879b,0x9a7867][b%4]),x-.55+b*.22,.68+Math.floor(b/3)*.48,-23.62);
  }
  // rows of desks, chairs, lamps and notebooks
  const desks:number[][]=[[-3.7,-18.1],[0,-18.1],[3.7,-18.1],[-3.7,-21.1],[0,-21.1],[3.7,-21.1]];
  desks.forEach(([x,z],i)=>{
   box(hall,2.1,.13,1.05,deskMat,x,.82,z);
   for(const dx of [-.88,.88])for(const dz of [-.38,.38])box(hall,.06,.72,.06,wood,x+dx,.43,z+dz);
   const cx=x,cz=z+.78;box(hall,.7,.1,.62,chairMat,cx,.49,cz);box(hall,.7,.72,.1,chairMat,cx,.85,cz+.28);
   for(const dx of [-.28,.28])box(hall,.045,.45,.045,wood,cx+dx,.23,cz);
   cylinder(hall,.035,.035,.28,edgeMat,x+.7,1.02,z-.25);
   const shade=new THREE.Mesh(new THREE.ConeGeometry(.19,.16,16,1,true),warm);shade.position.set(x+.7,1.2,z-.25);shade.rotation.x=Math.PI;hall.add(shade);
   box(hall,.56,.025,.38,mat(i%2?0xe7e0cf:0x9bb7b0),x-.35,.91,z-.12);
  });
  // A simple animated student silhouette, with backpack and articulated legs/arms.
  const student=new THREE.Group();scene.add(student);
  // Optional realistic character asset: add a licensed rigged GLB at public/models/library-student.glb.
  // The procedural student remains as a fallback until the asset loads successfully.
  let realisticRoot:THREE.Group|null=null;let mixer:THREE.AnimationMixer|null=null;
  let clipActions:{walk?:THREE.AnimationAction;sit?:THREE.AnimationAction;study?:THREE.AnimationAction;idle?:THREE.AnimationAction}={};
  const modelLoader=new GLTFLoader();
  modelLoader.load("https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CesiumMan/glTF-Binary/CesiumMan.glb",(gltf)=>{
   realisticRoot=new THREE.Group();realisticRoot.add(gltf.scene);
   const bounds=new THREE.Box3().setFromObject(gltf.scene);const size=bounds.getSize(new THREE.Vector3());const center=bounds.getCenter(new THREE.Vector3());
   const targetHeight=1.72;const scale=targetHeight/Math.max(size.y,.01);gltf.scene.scale.setScalar(scale);gltf.scene.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
   gltf.scene.traverse((o)=>{const mesh=o as THREE.Mesh;if(mesh.isMesh){mesh.castShadow=true;mesh.receiveShadow=true;}});
   scene.add(realisticRoot);student.visible=false;mixer=new THREE.AnimationMixer(gltf.scene);
   const find=(re:RegExp)=>gltf.animations.find(a=>re.test(a.name));
   const walk=find(/walk|walking/i),sit=find(/sit|sitting/i),study=find(/write|study|reading|typing/i),idle=find(/idle|stand|breath/i);
   if(walk)clipActions.walk=mixer.clipAction(walk);if(sit)clipActions.sit=mixer.clipAction(sit);if(study)clipActions.study=mixer.clipAction(study);if(idle)clipActions.idle=mixer.clipAction(idle);
   const first=clipActions.walk||clipActions.idle||clipActions.sit||clipActions.study;if(first)first.play();
  },undefined,(err)=>{console.info("Optional realistic student GLB not loaded; using built-in character.",err);});
  const skin=mat(0xb87953),shirt=mat(0x2d6674),pants=mat(0x26394d),bag=mat(0x9a6d42),shoe=mat(0x172a36);
  const torso=box(student,.48,.72,.28,shirt,0,1.12,0);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),skin);head.position.set(0,1.67,0);student.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.225,16,8,0,Math.PI*2,0,Math.PI*.52),mat(0x30251f));hair.position.set(0,1.72,-.01);student.add(hair);
  box(student,.34,.48,.2,bag,0,1.17,.22);
  const limbs:THREE.Group[]=[];
  for(const x of [-.15,.15]){
   const leg=new THREE.Group();leg.position.set(x,.78,0);student.add(leg);box(leg,.16,.72,.17,pants,0,-.34,0);box(leg,.18,.12,.3,shoe,0,-.7,-.04);limbs.push(leg);
  }
  const arms:THREE.Group[]=[];
  for(const x of [-.32,.32]){
   const arm=new THREE.Group();arm.position.set(x,1.38,0);student.add(arm);box(arm,.13,.55,.14,shirt,0,-.25,0);cylinder(arm,.065,.065,.18,skin,0,-.58,0);arms.push(arm);
  }
  // Seat-side study pose props
  const studyDesk=new THREE.Group();hall.add(studyDesk);studyDesk.position.set(0,0,-18.2);
  box(studyDesk,1.25,.12,.72,deskMat,0,.82,0);for(const x of [-.5,.5])box(studyDesk,.06,.72,.06,wood,x,.43,.28);
  box(studyDesk,.55,.025,.38,mat(0xf1eadb),-.12,.91,-.04);
  box(studyDesk,.2,.035,.13,mat(0x9cb8b0),.3,.94,-.1);
  // Set student near the central desk when seated; animate limbs as they write.
  const seat=new THREE.Group();hall.add(seat);seat.position.set(0,0,-18.2);
  box(seat,.72,.1,.58,chairMat,0,.48,.65);box(seat,.72,.7,.1,chairMat,0,.83,.91);
  const resize=()=>{const w=host.clientWidth||320,h=host.clientHeight||300;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const clock=new THREE.Clock();let raf=0,frame=0;let activeAction:THREE.AnimationAction|null=null;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth=(a:number,b:number,x:number)=>{const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  const animate=()=>{raf=requestAnimationFrame(animate);frame++;const mode=document.documentElement.dataset.animationMode||"balanced";const lite=mode==="lite";const t=clock.getElapsedTime();const cycle=reduced?22:(lite?36:(mode==="full-smooth"?32:34));const p=(t%cycle)/cycle;const phase=p*100;
   // Walk toward the library, enter the open doorway, sit and study, then stroll back outside.
   let z=THREE.MathUtils.lerp(7,-18.0,smooth(0,62,phase));let seated=0;
   if(phase>62&&phase<78){seated=smooth(62,66,phase)*(1-smooth(74,78,phase));z=-18.0;}
   if(phase>=78)z=THREE.MathUtils.lerp(-18,7,smooth(78,100,phase));
   student.position.set(phase<62?-.42:0,0,z);student.rotation.y=phase<62?0:(phase<78?Math.PI:Math.PI);
   const walking=phase<62||phase>=78;student.visible=true;
   limbs[0].rotation.x=walking?Math.sin(t*(lite?2.2:3.2))*0.55:0;limbs[1].rotation.x=-limbs[0].rotation.x;
   arms[0].rotation.x=walking?-limbs[0].rotation.x*.65:-.55;arms[1].rotation.x=walking?limbs[0].rotation.x*.65:-.35;
   student.position.y=walking?Math.abs(Math.sin(t*3.2))*.035:0;
   if(seated>0){student.position.y=-.25*seated;student.rotation.y=Math.PI;arms[0].rotation.x=-.85;arms[1].rotation.x=-.8;}
   // Camera smoothly follows along the road and into the hall; keeps the full scene visible.
   const camZ=THREE.MathUtils.lerp(10,-16,smooth(0,68,phase));
   camera.position.set(THREE.MathUtils.lerp(3.4,.8,smooth(0,68,phase)),THREE.MathUtils.lerp(3.4,2.6,smooth(0,68,phase)),camZ);
   camera.lookAt(0,1.1,THREE.MathUtils.lerp(-3,-20,smooth(0,68,phase)));
   if(phase>=78){camera.position.x=THREE.MathUtils.lerp(.8,3.4,smooth(78,100,phase));camera.position.z=THREE.MathUtils.lerp(-16,10,smooth(78,100,phase));camera.lookAt(0,1.1,THREE.MathUtils.lerp(-20,-3,smooth(78,100,phase)));}
   outside.visible=true;hall.visible=true;
   fill.intensity=lite?9:18;
   if(!lite&&!reduced){student.rotation.z=Math.sin(t*1.4)*.015;renderer.render(scene,camera);}else{renderer.render(scene,camera);}
  };animate();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();if(m.material){const ms=Array.isArray(m.material)?m.material:[m.material];ms.forEach((x:THREE.Material)=>{const mapped=x as THREE.Material&{map?:THREE.Texture};mapped.map?.dispose();x.dispose();});}});renderer.dispose();renderer.domElement.remove();};
 },[]);
 return <div className="pub-3d-scene" ref={hostRef} aria-hidden="true" title="3D character: Cesium Man by Cesium, licensed CC BY 4.0"><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" style={{position:"absolute",right:10,bottom:6,zIndex:2,fontSize:9,opacity:.62,color:"inherit",pointerEvents:"auto",textDecoration:"none"}}>Character: Cesium Man · Cesium · CC BY 4.0</a></div>;
}
