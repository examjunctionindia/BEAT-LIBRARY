"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function FullSmoothScene(){
 const hostRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{
  const host=hostRef.current; if(!host) return;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(38,1,.1,100); camera.position.set(0,0,7);
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}catch{return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.setSize(host.clientWidth||320,host.clientHeight||300);
  renderer.setClearColor(0x000000,0);
  host.appendChild(renderer.domElement);
  const ambient=new THREE.AmbientLight(0xffffff,1.5); scene.add(ambient);
  const key=new THREE.PointLight(0x8797ff,22,15);key.position.set(3,2,4);scene.add(key);
  const group=new THREE.Group();scene.add(group);
  const materials=[0x8796ff,0x4c72a8,0xd2dcff,0x9bb4df].map(color=>new THREE.MeshStandardMaterial({color,metalness:.38,roughness:.28,transparent:true,opacity:.76}));
  for(let i=0;i<7;i++){
   const geometry=i%2===0?new THREE.IcosahedronGeometry(.18+Math.random()*.13,1):new THREE.OctahedronGeometry(.18+Math.random()*.12,0);
   const mesh=new THREE.Mesh(geometry,materials[i%materials.length]);
   mesh.position.set((Math.random()-.5)*4.6,(Math.random()-.5)*3.5,(Math.random()-.5)*1.8);
   mesh.userData={speed:.2+Math.random()*.45,phase:Math.random()*Math.PI*2,baseY:mesh.position.y};group.add(mesh);
  }
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.65,.012,8,100),new THREE.MeshBasicMaterial({color:0x9aabff,transparent:true,opacity:.3}));ring.rotation.x=.75;group.add(ring);
  const resize=()=>{const w=host.clientWidth||320,h=host.clientHeight||300;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  let frame=0,raf=0;const clock=new THREE.Clock();
  const animate=()=>{raf=requestAnimationFrame(animate);frame++;const mode=document.documentElement.dataset.animationMode||"balanced";if(mode==="lite"||frame%2) return;const t=clock.getElapsedTime();group.rotation.y=Math.sin(t*.18)*.18;group.rotation.x=Math.cos(t*.14)*.08;group.children.forEach((obj)=>{const data=obj.userData;if(data.speed){obj.rotation.x+=.003*data.speed;obj.rotation.y+=.005*data.speed;obj.position.y=data.baseY+Math.sin(t*data.speed+data.phase)*.12;}});renderer.render(scene,camera);};animate();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();scene.traverse(obj=>{const mesh=obj as THREE.Mesh;if(mesh.geometry)mesh.geometry.dispose();if(mesh.material){const mat=mesh.material;if(Array.isArray(mat))mat.forEach(m=>m.dispose());else mat.dispose();}});renderer.dispose();renderer.domElement.remove();};
 },[]);
 return <div className="pub-3d-scene" ref={hostRef} aria-hidden="true"/>;
}
