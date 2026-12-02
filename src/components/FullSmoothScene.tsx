"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/** A small, code-built 3D study hall / campus scene. No book model or paid assets. */
export default function FullSmoothScene(){
 const hostRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{
  const host=hostRef.current;if(!host)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}catch{return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.setSize(host.clientWidth||320,host.clientHeight||300);
  renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(37,1,.1,100);camera.position.set(0,2.25,8.7);camera.lookAt(0,1.15,0);
  scene.add(new THREE.HemisphereLight(0xeaf4ff,0x18283c,2.1));
  const key=new THREE.DirectionalLight(0xffe8c8,3.2);key.position.set(-4,6,5);scene.add(key);
  const cyan=new THREE.PointLight(0x4de0d1,24,15);cyan.position.set(3,2.2,1.5);scene.add(cyan);
  const blue=new THREE.PointLight(0x638cff,18,13);blue.position.set(-3,2.5,-2);scene.add(blue);
  const room=new THREE.Group();scene.add(room);
  const mat=(color:number,roughness=.72,metalness=.05,emissive=0x000000,intensity=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:intensity});
  const wall=mat(0x203b53),trim=mat(0x9bb9c8,.42,.35),floorMat=mat(0x183047,.48,.2),deskMat=mat(0x34536a,.38,.25),chairMat=mat(0x10243a,.42,.18),glass=new THREE.MeshStandardMaterial({color:0x8fe8e4,roughness:.2,metalness:.25,transparent:true,opacity:.24,emissive:0x1c7e86,emissiveIntensity:.45}),glow= new THREE.MeshBasicMaterial({color:0x73e7df,transparent:true,opacity:.75});
  const box=(g:THREE.Group,w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  // Architectural floor and back wall
  box(room,9,.18,7,floorMat,0,-.1,-.4);
  box(room,9,4,.18,wall,0,1.9,-3.85);
  // Tall campus windows with mullions and luminous panes
  for(let i=0;i<5;i++){
   const x=-3.35+i*1.68;
   box(room,1.38,2.35,.035,glass,x,2.15,-3.72);
   box(room,.045,2.42,.07,trim,x,2.15,-3.67);
   box(room,1.42,.055,.07,trim,x,2.15,-3.67);
   box(room,1.42,.045,.07,trim,x,1.02,-3.67);
  }
  // Side columns, ceiling beams and warm architectural lighting
  for(const x of [-4.1,-2.05,0,2.05,4.1])box(room,.09,3.7,.12,trim,x,1.82,-3.55);
  box(room,9,.12,.18,trim,0,3.8,-3.55);
  const lightStrip=new THREE.Mesh(new THREE.BoxGeometry(4.6,.025,.035),new THREE.MeshBasicMaterial({color:0xffdfad}));lightStrip.position.set(0,3.52,-2.9);room.add(lightStrip);
  // Study desks and chairs arranged like a real reading hall
  const deskPositions=[[-2.2,1.0],[0,1.0],[2.2,1.0],[-1.1,-.85],[1.1,-.85]];
  deskPositions.forEach(([x,z],i)=>{
   box(room,1.55,.12,.78,deskMat,x,.82,z);
   for(const dx of [-.64,.64])for(const dz of [-.29,.29])box(room,.055,.72,.055,trim,x+dx,.43,z+dz);
   // chair behind each desk
   const cx=x,cz=z+.63;
   box(room,.62,.09,.55,chairMat,cx,.48,cz);
   box(room,.62,.68,.09,chairMat,cx,.82,cz+.25);
   for(const dx of [-.25,.25])for(const dz of [-.2,.2])box(room,.045,.45,.045,trim,cx+dx,.22,cz+dz);
   // discreet cyan desk edge
   box(room,1.48,.018,.018,glow,x,.89,z-.37);
  });
  // Stylized indoor plants at the edges, built from simple geometry
  const plantMat=mat(0x3eaa91,.55,.05);
  [-3.7,3.7].forEach((x,idx)=>{
   const pot=mat(0x587183,.6,.1);const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,.42,16),pot);p.position.set(x,.2,-.15);room.add(p);
   for(let j=0;j<6;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.13,.72,8),plantMat);leaf.position.set(x+(j%2?-.18:.18),.72+j*.045,-.15+(j-3)*.035);leaf.rotation.z=(j-2.5)*.25;leaf.rotation.x=(idx?-.2:.2);room.add(leaf);}
  });
  // A refined floating campus-tech halo, not a book or book-shaped object
  const halo=new THREE.Group();scene.add(halo);
  const ring1=new THREE.Mesh(new THREE.TorusGeometry(2.55,.018,8,160),new THREE.MeshBasicMaterial({color:0x77e4dc,transparent:true,opacity:.42}));ring1.rotation.x=.95;ring1.rotation.y=-.2;ring1.position.set(0,1.7,-1.2);halo.add(ring1);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.15,.009,8,160),new THREE.MeshBasicMaterial({color:0x8aaaff,transparent:true,opacity:.3}));ring2.rotation.x=1.12;ring2.rotation.y=.25;ring2.position.set(0,1.7,-1.15);halo.add(ring2);
  const particles=new THREE.Group();scene.add(particles);
  const particleMat=[0x9edcff,0x74e4d6,0xd9c18b].map(c=>new THREE.MeshStandardMaterial({color:c,metalness:.35,roughness:.3,transparent:true,opacity:.75}));
  for(let i=0;i<22;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.035,10,8),particleMat[i%3]);o.position.set((Math.random()-.5)*7,Math.random()*3.5,(Math.random()-.5)*5-1);o.userData={baseY:o.position.y,phase:Math.random()*6.28,speed:.2+Math.random()*.45};particles.add(o);}
  const resize=()=>{const w=host.clientWidth||320,h=host.clientHeight||300;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const clock=new THREE.Clock();let raf=0,frame=0;
  const animate=()=>{raf=requestAnimationFrame(animate);frame++;const mode=document.documentElement.dataset.animationMode||"balanced";const t=clock.getElapsedTime();const active=mode!=="lite"&&frame%2===0;const speed=mode==="full-smooth"?1:.42;
   if(active){halo.rotation.y=Math.sin(t*.18)*.08;ring1.rotation.z=t*.045*speed;ring2.rotation.z=-t*.035*speed;particles.children.forEach(o=>{const d=o.userData;o.position.y=d.baseY+Math.sin(t*d.speed+d.phase)*.12*speed;o.rotation.y+=.002*speed;});}
   renderer.render(scene,camera);
  };animate();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();if(m.material){const ms=Array.isArray(m.material)?m.material:[m.material];ms.forEach((x:THREE.Material)=>{const mapped=x as THREE.Material&{map?:THREE.Texture};mapped.map?.dispose();x.dispose();});}});renderer.dispose();renderer.domElement.remove();};
 },[]);
 return <div className="pub-3d-scene" ref={hostRef} aria-hidden="true"/>;
}
