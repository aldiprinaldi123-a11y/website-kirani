'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Shape as ThreeShape } from 'three';

type ThreeModule = typeof import('three');

function createKiraniLetterShapes(THREE: ThreeModule): {
  shapes: ThreeShape[];
  totalWidth: number;
} {
  // Bold geometric block letters (height = 2.6, stroke = 0.52) matching KIRANI masthead
  const H = 2.6;
  const S = 0.52;
  const gap = 0.28;
  const shapes: ThreeShape[] = [];
  let cursorX = 0;

  const rect = (x: number, y: number, w: number, h: number): ThreeShape => {
    const s = new THREE.Shape();
    s.moveTo(x, y);
    s.lineTo(x + w, y);
    s.lineTo(x + w, y + h);
    s.lineTo(x, y + h);
    s.closePath();
    return s;
  };

  // K
  {
    const x = cursorX;
    const w = 1.75;
    shapes.push(rect(x, 0, S, H));
    const upper = new THREE.Shape();
    upper.moveTo(x + S * 0.85, H * 0.48);
    upper.lineTo(x + w - S * 0.9, H);
    upper.lineTo(x + w, H);
    upper.lineTo(x + S * 1.15, H * 0.36);
    upper.lineTo(x + S * 0.85, H * 0.36);
    upper.closePath();
    shapes.push(upper);

    const lower = new THREE.Shape();
    lower.moveTo(x + S * 0.95, H * 0.58);
    lower.lineTo(x + S * 1.38, H * 0.64);
    lower.lineTo(x + w, 0);
    lower.lineTo(x + w - S * 0.95, 0);
    lower.closePath();
    shapes.push(lower);
    cursorX += w + gap;
  }

  // I
  {
    const w = S;
    shapes.push(rect(cursorX, 0, w, H));
    cursorX += w + gap;
  }

  // R
  {
    const x = cursorX;
    const w = 1.78;
    const waist = H * 0.45;
    const body = new THREE.Shape();
    body.moveTo(x, 0);
    body.lineTo(x + S, 0);
    body.lineTo(x + S, waist);
    body.lineTo(x + S * 1.25, waist);
    body.lineTo(x + w - S * 0.95, 0);
    body.lineTo(x + w, 0);
    body.lineTo(x + w - S * 0.85, waist + 0.06);
    body.quadraticCurveTo(x + w, waist + 0.25, x + w, H * 0.72);
    body.quadraticCurveTo(x + w, H, x + w - 0.62, H);
    body.lineTo(x, H);
    body.closePath();

    const hole = new THREE.Path();
    hole.moveTo(x + S, waist + S * 0.78);
    hole.lineTo(x + w - S * 1.05, waist + S * 0.78);
    hole.quadraticCurveTo(x + w - S, waist + S * 0.78, x + w - S, H * 0.72);
    hole.quadraticCurveTo(x + w - S, H - S * 0.82, x + w - S * 1.1, H - S * 0.82);
    hole.lineTo(x + S, H - S * 0.82);
    hole.closePath();
    body.holes.push(hole);
    shapes.push(body);
    cursorX += w + gap;
  }

  // A
  {
    const x = cursorX;
    const w = 1.96;
    const mid = x + w / 2;
    const leg = new THREE.Shape();
    leg.moveTo(x, 0);
    leg.lineTo(x + S * 0.98, 0);
    leg.lineTo(x + S * 1.22, H * 0.28);
    leg.lineTo(x + w - S * 1.22, H * 0.28);
    leg.lineTo(x + w - S * 0.98, 0);
    leg.lineTo(x + w, 0);
    leg.lineTo(mid + S * 0.56, H);
    leg.lineTo(mid - S * 0.56, H);
    leg.closePath();

    const counter = new THREE.Path();
    counter.moveTo(mid, H - S * 1.05);
    counter.lineTo(x + S * 1.48, H * 0.44);
    counter.lineTo(x + w - S * 1.48, H * 0.44);
    counter.closePath();
    leg.holes.push(counter);
    shapes.push(leg);
    cursorX += w + gap;
  }

  // N
  {
    const x = cursorX;
    const w = 1.82;
    const n = new THREE.Shape();
    n.moveTo(x, 0);
    n.lineTo(x + S, 0);
    n.lineTo(x + S, H * 0.62);
    n.lineTo(x + w - S, 0);
    n.lineTo(x + w, 0);
    n.lineTo(x + w, H);
    n.lineTo(x + w - S, H);
    n.lineTo(x + w - S, H * 0.38);
    n.lineTo(x + S, H);
    n.lineTo(x, H);
    n.closePath();
    shapes.push(n);
    cursorX += w + gap;
  }

  // I
  {
    const w = S;
    shapes.push(rect(cursorX, 0, w, H));
    cursorX += w;
  }

  return { shapes, totalWidth: cursorX };
}

export function KiraniFooter3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let disposed = false;
    let inView = false;
    let cleanupScene: (() => void) | null = null;

    const initThree = async () => {
      try {
        const THREE = await import('three');
        if (disposed || !container) return;

        const width = Math.max(container.clientWidth, 300);
        const height = Math.max(container.clientHeight, 150);

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.position = 'absolute';
        renderer.domElement.style.inset = '0';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
        camera.position.set(0, 0, 12);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
        keyLight.position.set(6, 7, 10);
        scene.add(keyLight);

        const rimGoldLight = new THREE.DirectionalLight(0xe5b22b, 1.6);
        rimGoldLight.position.set(-7, -3, 6);
        scene.add(rimGoldLight);

        const emeraldFill = new THREE.PointLight(0x2f7d4c, 18, 28);
        emeraldFill.position.set(0, -4, 6);
        scene.add(emeraldFill);

        const { shapes } = createKiraniLetterShapes(THREE);
        const geometry = new THREE.ExtrudeGeometry(shapes, {
          depth: 0.65,
          curveSegments: 10,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.045,
          bevelSegments: 4,
        });
        geometry.computeBoundingBox();
        geometry.center();

        const isLightTheme = () =>
          document.documentElement.dataset.theme === 'light';

        const frontMaterial = new THREE.MeshStandardMaterial({
          color: isLightTheme() ? 0x1f5a36 : 0xedf1f4,
          metalness: isLightTheme() ? 0.25 : 0.72,
          roughness: isLightTheme() ? 0.35 : 0.2,
        });

        const sideMaterial = new THREE.MeshStandardMaterial({
          color: 0xe5b22b,
          metalness: 0.58,
          roughness: 0.3,
        });

        const mesh = new THREE.Mesh(geometry, [frontMaterial, sideMaterial]);
        scene.add(mesh);

        const fitCameraToMesh = () => {
          const box = geometry.boundingBox;
          if (!box) return;
          const textWidth = box.max.x - box.min.x;
          const textHeight = box.max.y - box.min.y;
          const vFov = THREE.MathUtils.degToRad(camera.fov);
          const aspect = camera.aspect || 1;
          const distY = (textHeight * 0.88) / Math.tan(vFov / 2);
          const distX = (textWidth * 0.56) / (Math.tan(vFov / 2) * aspect);
          camera.position.z = Math.max(distX, distY, 5.5);
        };
        fitCameraToMesh();

        const applyTheme = () => {
          const light = isLightTheme();
          frontMaterial.color.setHex(light ? 0x1f5a36 : 0xedf1f4);
          frontMaterial.metalness = light ? 0.25 : 0.72;
          frontMaterial.roughness = light ? 0.35 : 0.2;
          renderer.render(scene, camera);
        };

        const themeObserver = new MutationObserver(applyTheme);
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme'],
        });

        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;

        const handlePointerMove = (e: PointerEvent) => {
          const rect = container.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          targetY = THREE.MathUtils.clamp(nx * 0.34, -0.36, 0.36);
          targetX = THREE.MathUtils.clamp(ny * 0.22, -0.24, 0.24);
        };

        const handlePointerLeave = () => {
          targetX = 0;
          targetY = 0;
        };

        container.addEventListener('pointermove', handlePointerMove, {
          passive: true,
        });
        container.addEventListener('pointerleave', handlePointerLeave);

        const resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry) return;
          const w = Math.max(entry.contentRect.width, 280);
          const h = Math.max(entry.contentRect.height, 150);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          fitCameraToMesh();
          renderer.setSize(w, h);
          renderer.render(scene, camera);
        });
        resizeObserver.observe(container);

        container.appendChild(renderer.domElement);
        setReady(true);

        const clock = new THREE.Clock();
        renderer.setAnimationLoop(() => {
          if (!inView || disposed) return;
          const t = clock.getElapsedTime();
          const idleY = Math.sin(t * 0.85) * 0.14;
          const idleX = Math.cos(t * 0.65) * 0.05;
          currentY += (targetY + idleY - currentY) * 0.08;
          currentX += (targetX + idleX - currentX) * 0.08;
          mesh.rotation.set(currentX, currentY, Math.sin(t * 0.45) * 0.015);
          renderer.render(scene, camera);
        });

        cleanupScene = () => {
          renderer.setAnimationLoop(null);
          themeObserver.disconnect();
          resizeObserver.disconnect();
          container.removeEventListener('pointermove', handlePointerMove);
          container.removeEventListener('pointerleave', handlePointerLeave);
          geometry.dispose();
          frontMaterial.dispose();
          sideMaterial.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Fallback otomatis menampilkan teks .silver statis jika WebGL tidak tersedia
      }
    };

    let started = false;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView && !started) {
          started = true;
          void initThree();
        }
      },
      { rootMargin: '240px 0px' }
    );

    visibilityObserver.observe(container);

    return () => {
      disposed = true;
      visibilityObserver.disconnect();
      cleanupScene?.();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex h-[150px] w-full max-w-[1160px] cursor-grab items-center justify-center active:cursor-grabbing sm:h-[220px] lg:h-[260px]"
    >
      <p
        className={`silver pointer-events-none absolute inset-0 flex select-none items-center justify-center text-center text-[clamp(4.2rem,21vw,15rem)] font-extrabold leading-[0.82] tracking-[-0.06em] transition-opacity duration-500 ${
          ready ? 'opacity-0' : 'opacity-100'
        }`}
      >
        KIRANI
      </p>
    </div>
  );
}
