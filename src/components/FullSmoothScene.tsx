"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

function coverTexture(){
 const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=1400;
 const c=canvas.getContext("2d")!;
 const g=c.createLinearGradient(0,0,1024,1400);g.addColorStop(0,"#13253b");g.addColorStop(.48,"#263f5b");g.addColorStop(1,"#0d1c2e");c.fillStyle=g;c.fillRect(0,0,1024,1400);
 // subtle book-cloth grain
 for(let i=0;i<18000;i++){const x=Math.random()*1024,y=Math.random()*1400;c.fillStyle=Math.random()>.5?"rgba(255,255,255,.025)":"rgba(0,0,0,.035)";c.fillRect(x,y,1+Math.random()*2,1);}
 c.strokeStyle="#c8ad75";c.lineWidth=5;c.strokeRect(48,48,928,1304);c.strokeStyle="rgba(224,199,146,.45)";c.lineWidth=2;c.strokeRect(66,66,892,1268);
 c.textAlign="center";c.fillStyle="#d9c28f";c.font="600 54px Georgia";c.fillText("SPIDY",512,210);c.font="26px Georgia";c.fillText("PHYSICAL LIBRARY",512,260);
 // embossed ornamental book emblem
 c.strokeStyle="#d7c18f";c.lineWidth=10;c.beginPath();c.moveTo(340,570);c.quadraticCurveTo(430,520,512,590);c.quadraticCurveTo(594,520,684,570);c.lineTo(684,780);c.quadraticCurveTo(594,730,512,800);c.quadraticCurveTo(430,730,340,780);c.closePath();c.stroke();
 c.beginPath();c.moveTo(512,590);c.lineTo(512,800);c.stroke();
 c.fillStyle="#f0e3c5";c.font="bold 48px Georgia";c.fillText("FOCUS",512,960);c.font="30px Georgia";c.fillText("LEARN  ·  GROW",512,1018);
 c.fillStyle="#c4b28a";c.font="22px Georgia";c.fillText("A PLACE FOR YOUR NEXT CHAPTER",512,1190);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function pageEdgeTexture(){
 const canvas=document.createElement("canvas");canvas.width=512;canvas.height=1024;const c=canvas.getContext("2d")!;
 c.fillStyle="#f2ead8";c.fillRect(0,0,512,1024);
 for(let y=4;y<1024;y+=5){c.fillStyle="rgba(118,92,55,.13)";c.fillRect(0,y,512,1);}
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
export default function FullSmoothScene(){
 const hostRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{
  const host=hostRef.current;if(!host)return;
  let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}catch{return;}
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,.05,7.7);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth||320,host.clientHeight||300);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;host.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xeaf2ff,0x17243a,2.0));
  const key=new THREE.DirectionalLight(0xffe6b7,3.5);key.position.set(-3,4,6);scene.add(key);
  const fill=new THREE.PointLight(0x6b9bff,28,15);fill.position.set(3,1,4);scene.add(fill);
  const rim=new THREE.PointLight(0x45d8c8,18,12);rim.position.set(-3,-2,-2);scene.add(rim);
  const book=new THREE.Group();scene.add(book);
  const pageMat=new THREE.MeshStandardMaterial({map:pageEdgeTexture(),color:0xffffff,roughness:.92});
  const pages=new THREE.Mesh(new THREE.BoxGeometry(2.02,2.68,.145),pageMat);pages.position.set(.015,0,0);book.add(pages);
  const coverMat=new THREE.MeshStandardMaterial({color:0x182b43,roughness:.78,metalness:.08});
  const front=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.88,.075),coverMat);front.position.set(0,0,.115);book.add(front);
  const back=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.88,.075),coverMat);back.position.set(0,0,-.115);book.add(back);
  const spine=new THREE.Mesh(new THREE.BoxGeometry(.13,2.88,.29),new THREE.MeshStandardMaterial({color:0x102139,roughness:.7}));spine.position.set(-1.065,0,0);book.add(spine);
  const cover=new THREE.Mesh(new THREE.PlaneGeometry(2.12,2.78),new THREE.MeshStandardMaterial({map:coverTexture(),roughness:.82,metalness:.08}));cover.position.set(.015,0,.155);book.add(cover);
  // Rounded-looking gold corner ornaments and fine cover border
  const gold=new THREE.MeshBasicMaterial({color:0xcab17b,transparent:true,opacity:.78});
  const border=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.0,-1.31,.16),new THREE.Vector3(1.0,-1.31,.16),new THREE.Vector3(1.0,1.31,.16),new THREE.Vector3(-1.0,1.31,.16)]),gold);book.add(border);
  // Thin visible page signatures along the fore-edge
  const pageLines=new THREE.Group();for(let i=0;i<17;i++){const line=new THREE.Mesh(new THREE.BoxGeometry(.012,2.58,.002),new THREE.MeshBasicMaterial({color:i%3===0?0xd3c3a2:0xb8aa91,transparent:true,opacity:.48}));line.position.set(1.03,-.02,-.065+i*.008);pageLines.add(line);}book.add(pageLines);
  book.rotation.set(.06,-.32,-.04);book.scale.set(.94,.94,.94);
  // Soft studio shadow under the book
  const shadowCanvas=document.createElement("canvas");shadowCanvas.width=256;shadowCanvas.height=128;const ctx=shadowCanvas.getContext("2d")!;const grad=ctx.createRadialGradient(128,64,4,128,64,120);grad.addColorStop(0,"rgba(13,28,50,.32)");grad.addColorStop(1,"rgba(13,28,50,0)");ctx.fillStyle=grad;ctx.fillRect(0,0,256,128);
  const shadowTex=new THREE.CanvasTexture(shadowCanvas);const shadow=new THREE.Mesh(new THREE.PlaneGeometry(4.3,1.8),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));shadow.position.set(0,-1.68,-.55);scene.add(shadow);
  const floaters=new THREE.Group();scene.add(floaters);
  const mats=[0x9eb8ff,0x72d6d0,0xd8c08b].map(color=>new THREE.MeshStandardMaterial({color,metalness:.42,roughness:.3,transparent:true,opacity:.8}));
  for(let i=0;i<8;i++){const geo=i%2?new THREE.IcosahedronGeometry(.075+Math.random()*.06,1):new THREE.SphereGeometry(.055+Math.random()*.06,16,12);const m=new THREE.Mesh(geo,mats[i%3]);m.position.set((Math.random()-.5)*4.5,(Math.random()-.5)*3.8,(Math.random()-.5)*1.8);m.userData={phase:Math.random()*6.28,speed:.25+Math.random()*.4,y:m.position.y};floaters.add(m);}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.9,.009,8,140),new THREE.MeshBasicMaterial({color:0x91a9ff,transparent:true,opacity:.22}));ring.rotation.set(.85,.2,.1);ring.position.z=-.65;scene.add(ring);
  const resize=()=>{const w=host.clientWidth||320,h=host.clientHeight||300;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const clock=new THREE.Clock();let raf=0,frame=0;const animate=()=>{raf=requestAnimationFrame(animate);frame++;const mode=document.documentElement.dataset.animationMode||"balanced";if(mode==="lite"||frame%2)return;const t=clock.getElapsedTime();const speed=mode==="full-smooth"?1:.45;book.position.y=Math.sin(t*.65)*.045*speed;book.rotation.y=-.32+Math.sin(t*.3)*.09*speed;book.rotation.x=.06+Math.sin(t*.24)*.035*speed;floaters.rotation.y=t*.035*speed;floaters.children.forEach(o=>{const d=o.userData;o.position.y=d.y+Math.sin(t*d.speed+d.phase)*.13*speed;o.rotation.x+=.003*speed;o.rotation.y+=.004*speed;});ring.rotation.z=t*.055*speed;renderer.render(scene,camera);};animate();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();if(m.material){const mats=Array.isArray(m.material)?m.material:[m.material];mats.forEach((x: THREE.Material)=>{const withMap=x as THREE.Material & {map?:THREE.Texture};withMap.map?.dispose();x.dispose();});}});renderer.dispose();renderer.domElement.remove();};
 },[]);
 return <div className="pub-3d-scene" ref={hostRef} aria-hidden="true"/>;
}