"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * A small, self-contained 3D book scene for the student home hero.
 * WebGL runs only in Full Smooth mode. Balanced/Lite use a CSS fallback.
 */
export default function StudentBookScene({ name, studentId }: { name: string; studentId: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fullMode, setFullMode] = useState(false);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const syncMode = () => setFullMode(document.documentElement.dataset.animationMode === "full");
    syncMode();
    const observer = new MutationObserver(syncMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-animation-mode"] });
    window.addEventListener("storage", syncMode);
    return () => {
      observer.disconnect();
      window.removeEventListener("storage", syncMode);
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !fullMode) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    let raf = 0;
    let disposed = false;
    let resizeObserver: ResizeObserver | undefined;
    let lastFrame = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.innerWidth > 700,
        powerPreference: "low-power",
        depth: true,
        stencil: false,
      });
    } catch {
      host.dataset.webgl = "unavailable";
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.15 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "portal-book-webgl";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xc4e8ff, 1.25));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-3.5, 4, 5);
    scene.add(keyLight);
    const cyanLight = new THREE.PointLight(0x42e4e4, 24, 9, 2);
    cyanLight.position.set(2.3, 0.5, 2.5);
    scene.add(cyanLight);
    const warmLight = new THREE.PointLight(0xe9b76b, 10, 8, 2);
    warmLight.position.set(-2.4, -1.5, 1.6);
    scene.add(warmLight);

    const book = new THREE.Group();
    const coverPivot = new THREE.Group(); coverPivot.position.x = -0.82; book.add(coverPivot);
    const pageTurnPivot = new THREE.Group(); pageTurnPivot.position.x = -0.76; book.add(pageTurnPivot);
    book.position.set(0.03, 0.02, 0);
    scene.add(book);

    const pageMaterial = new THREE.MeshStandardMaterial({ color: 0xe9edf0, roughness: 0.88, metalness: 0.02 });
    const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.04, 0.22), pageMaterial);
    pageBlock.position.set(0.035, 0, 0);
    book.add(pageBlock);

    const coverMaterial = new THREE.MeshStandardMaterial({ color: 0x0c4352, roughness: 0.43, metalness: 0.16 });
    const frontCover = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.18, 0.075), coverMaterial);
    frontCover.position.set(0, 0, 0.145);
    frontCover.position.x = 0.82; coverPivot.add(frontCover);

    const backCover = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.18, 0.075), new THREE.MeshStandardMaterial({ color: 0x082b3d, roughness: 0.62, metalness: 0.1 }));
    backCover.position.set(0, 0, -0.145);
    book.add(backCover);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.19, 2.2, 0.34), new THREE.MeshStandardMaterial({ color: 0x06283a, roughness: 0.5, metalness: 0.16 }));
    spine.position.set(-0.82, 0, 0);
    book.add(spine);

    // Draw the cover locally on a canvas: no downloaded image or paid asset.
    const coverCanvas = document.createElement("canvas");
    coverCanvas.width = 640;
    coverCanvas.height = 840;
    const ctx = coverCanvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 640, 840);
      gradient.addColorStop(0, "#176c78");
      gradient.addColorStop(0.52, "#0b3b50");
      gradient.addColorStop(1, "#071c32");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 640, 840);
      const glow = ctx.createRadialGradient(475, 130, 8, 475, 130, 410);
      glow.addColorStop(0, "rgba(81,222,224,.34)");
      glow.addColorStop(1, "rgba(81,222,224,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 640, 840);
      ctx.strokeStyle = "rgba(179,232,226,.62)";
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, 584, 784);
      ctx.strokeStyle = "rgba(230,190,126,.9)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(72, 132);
      ctx.lineTo(568, 132);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#d9f7f1";
      ctx.font = "600 32px Arial";
      ctx.letterSpacing = "8px";
      ctx.fillText("THE STUDY EDITION", 320, 205);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 76px Arial";
      ctx.fillText("FOCUS", 320, 390);
      ctx.fillStyle = "#83e1df";
      ctx.font = "bold 64px Arial";
      ctx.fillText("& GROW", 320, 470);
      ctx.strokeStyle = "rgba(176,235,225,.88)";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(225, 565);
      ctx.quadraticCurveTo(270, 535, 320, 565);
      ctx.quadraticCurveTo(370, 535, 415, 565);
      ctx.lineTo(415, 645);
      ctx.quadraticCurveTo(365, 615, 320, 645);
      ctx.quadraticCurveTo(275, 615, 225, 645);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(320, 565);
      ctx.lineTo(320, 645);
      ctx.stroke();
      ctx.fillStyle = "#d8e8ed";
      ctx.font = "500 24px Arial";
      ctx.fillText("A PLACE TO LEARN EVERY DAY", 320, 735);
    }
    const coverTexture = new THREE.CanvasTexture(coverCanvas);
    coverTexture.colorSpace = THREE.SRGBColorSpace;
    const coverFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.59, 2.07),
      new THREE.MeshStandardMaterial({ map: coverTexture, roughness: 0.52, metalness: 0.08 })
    );
    coverFace.position.set(0.015, 0, 0.186);
    coverFace.position.x = 0.82; coverPivot.add(coverFace);

    const nameCanvas = document.createElement("canvas"); nameCanvas.width = 640; nameCanvas.height = 840;
    const nameCtx = nameCanvas.getContext("2d");
    if (nameCtx) {
      nameCtx.fillStyle="#f8f4e9"; nameCtx.fillRect(0,0,640,840); nameCtx.strokeStyle="#d5c7a5"; nameCtx.lineWidth=4; nameCtx.strokeRect(28,28,584,784);
      nameCtx.fillStyle="#52777b"; nameCtx.textAlign="center"; nameCtx.font="600 30px Arial"; nameCtx.fillText("YOUR LIBRARY JOURNEY",320,150);
      nameCtx.fillStyle="#19384b"; nameCtx.font="bold 48px Arial"; nameCtx.fillText("WELCOME",320,300); nameCtx.fillStyle="#0c6674"; nameCtx.font="bold 42px Arial"; nameCtx.fillText((name||"STUDENT").trim().slice(0,26),320,390,560);
      nameCtx.fillStyle="#53656a"; nameCtx.font="28px Arial"; nameCtx.fillText("STUDENT ID",320,490); nameCtx.fillStyle="#19384b"; nameCtx.font="bold 32px Arial"; nameCtx.fillText((studentId||"").slice(0,24),320,545);
      nameCtx.strokeStyle="#b99a63"; nameCtx.lineWidth=4; nameCtx.beginPath(); nameCtx.moveTo(160,620); nameCtx.lineTo(480,620); nameCtx.stroke(); nameCtx.fillStyle="#52777b"; nameCtx.font="italic 28px Arial"; nameCtx.fillText("Every page begins with you.",320,690);
    }
    const nameTexture = new THREE.CanvasTexture(nameCanvas); nameTexture.colorSpace=THREE.SRGBColorSpace;
    const namePage = new THREE.Mesh(new THREE.PlaneGeometry(1.48,1.96),new THREE.MeshStandardMaterial({map:nameTexture,roughness:0.92,side:THREE.DoubleSide})); namePage.position.set(0.02,0,0.265); book.add(namePage);
    const turningPage = new THREE.Mesh(new THREE.PlaneGeometry(1.48,1.96),new THREE.MeshStandardMaterial({color:0xf7f2e6,roughness:0.9,side:THREE.DoubleSide})); turningPage.position.set(0.74,0,0.28); pageTurnPivot.add(turningPage);

    const framePoints = [
      new THREE.Vector3(-0.77, -1.01, 0.19),
      new THREE.Vector3(0.77, -1.01, 0.19),
      new THREE.Vector3(0.77, 1.01, 0.19),
      new THREE.Vector3(-0.77, 1.01, 0.19),
    ];
    const frame = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(framePoints),
      new THREE.LineBasicMaterial({ color: 0x9be5dd, transparent: true, opacity: 0.62 })
    );
    book.add(frame);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.012, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0x5adfe0, transparent: true, opacity: 0.45 })
    );
    ringA.rotation.set(1.15, 0.24, -0.22);
    ringA.position.z = -0.3;
    scene.add(ringA);

    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.57, 0.008, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xe9be7b, transparent: true, opacity: 0.33 })
    );
    ringB.rotation.set(0.6, -0.45, 0.7);
    ringB.position.z = -0.6;
    scene.add(ringB);

    const particleCount = window.innerWidth < 700 ? 64 : 112;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const angle = i * 2.399963;
      const radius = 1.5 + ((i * 17) % 100) / 100 * 1.6;
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = Math.sin(angle * 1.31) * 1.55;
      particlePositions[i * 3 + 2] = -0.9 + ((i * 11) % 100) / 100 * 1.7;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0x9ce9e6, size: 0.022, transparent: true, opacity: 0.62, sizeAttenuation: true })
    );
    scene.add(particles);

    const setSize = () => {
      if (!host || disposed) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.position.z = width < 380 ? 7.8 : 7.2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
    };
    resizeObserver = new ResizeObserver(setSize);
    resizeObserver.observe(host);
    setSize();

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointer.ty = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    const onPointerLeave = () => { pointer.tx = 0; pointer.ty = 0; };
    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const animate = (now: number) => {
      if (disposed) return;
      raf = window.requestAnimationFrame(animate);
      if (reducedMotion || now - lastFrame < 1000 / 30) return;
      lastFrame = now;
      const time = now * 0.001;
      pointer.x += (pointer.tx - pointer.x) * 0.035;
      pointer.y += (pointer.ty - pointer.y) * 0.035;
      const target = opened ? 1 : 0; const current = (book.userData.openProgress ?? 0) as number;
      const next = current + (target-current)*0.055; book.userData.openProgress = Math.abs(next-target)<0.001?target:next; const progress=book.userData.openProgress as number;
      coverPivot.rotation.y=progress*2.42; pageTurnPivot.rotation.y=Math.max(0,Math.min(1,(progress-0.28)/0.72))*2.72;
      book.rotation.x = Math.sin(time * 0.62) * 0.025 - pointer.y * 0.07;
      book.rotation.y = Math.sin(time * 0.42) * 0.12 + pointer.x * 0.08 - 0.12;
      book.rotation.z = Math.sin(time * 0.55) * 0.02;
      book.position.y = Math.sin(time * 0.82) * 0.045;
      ringA.rotation.z += 0.0019;
      ringB.rotation.y += 0.0012;
      particles.rotation.y = Math.sin(time * 0.12) * 0.08;
      particles.rotation.z += 0.00035;
      cyanLight.intensity = 22 + Math.sin(time * 1.4) * 3;
      renderer.render(scene, camera);
    };
    raf = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineLoop) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            const map = (material as THREE.Material & { map?: THREE.Texture }).map;
            map?.dispose();
            material.dispose();
          });
        }
      });
      coverTexture.dispose();
      nameTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [fullMode, name, studentId, opened]);

  return (
    <div className={`portal-book-scene ${fullMode ? "portal-book-scene-full" : "portal-book-scene-light"} ${opened ? "portal-book-opened" : ""}`} ref={hostRef} role="button" tabIndex={0} aria-label={opened ? `Close book for ${name}` : `Open student book for ${name}`} onClick={() => setOpened(v => !v)} onKeyDown={event => { if(event.key==="Enter"||event.key===" "){event.preventDefault();setOpened(v=>!v);} }}>
      {!fullMode && (
        <div className="portal-book-fallback">
          <div className="portal-book-fallback-pages" />
          <div className="portal-book-fallback-cover">
            <span>THE STUDY EDITION</span>
            <b>FOCUS<br /><em>&amp; GROW</em></b>
            <i>✦</i>
          </div>
          <div className="portal-book-fallback-spine" />
        </div>
      )}
      {opened && <div className="portal-book-name-page" aria-live="polite"><small>YOUR LIBRARY JOURNEY</small><b>Welcome</b><strong>{name}</strong><span>Student ID · {studentId}</span><i>Every page begins with you.</i><em>Tap to close</em></div>}
      <span className="portal-book-scene-caption">{opened ? "TAP TO CLOSE" : "TAP TO OPEN"}</span>
    </div>
  );
}
