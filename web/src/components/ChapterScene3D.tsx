'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Classification } from '@/types/policy-decode';

const COLOURS: Record<Classification, string> = {
  covered: '#007d50',
  excluded: '#c9302d',
  conditional: '#ce7c22',
  neutral: '#606a74',
};

interface ChapterSceneProps {
  classification: Classification;
  progress: number;
  /** Called when WebGL is lost for good, so the parent can show the SVG glyph. */
  onFail?: () => void;
}

/**
 * One renderer, one scene, one rAF loop — for the component's whole lifetime.
 *
 * The previous version re-ran `useEffect` on every [classification, progress]
 * change, which tore down the WebGL context and built a new one on every step
 * navigation. That is the classic source of mobile context-loss crashes and
 * frame drops. Props are now applied per-frame from a ref instead.
 *
 * The loop also stops when the panel scrolls out of view or the tab is hidden.
 */
export default function ChapterScene3D({ classification, progress, onFail }: ChapterSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ classification, progress });
  propsRef.current = { classification, progress };
  const failRef = useRef(onFail);
  failRef.current = onFail;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      failRef.current?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0.92, 4.3);
    /* without this the camera stares straight ahead from above the origin, so the
       whole scene sank to the bottom of the frame and got clipped */
    camera.lookAt(0, -0.12, 0);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 48),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.82;
    scene.add(floor);

    const orbMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(COLOURS[propsRef.current.classification]),
      emissive: new THREE.Color(COLOURS[propsRef.current.classification]),
      emissiveIntensity: 0.3,
      roughness: 0.34,
      metalness: 0.16,
    });
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), orbMaterial);
    scene.add(orb);

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(COLOURS[propsRef.current.classification]),
      transparent: true,
      opacity: 0.62,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.045, 16, 64), ringMaterial);
    ring.rotation.x = Math.PI / 2.4;
    scene.add(ring);

    const orbitMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(COLOURS[propsRef.current.classification]),
      transparent: true,
      opacity: 0.28,
    });
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.016, 8, 96), orbitMaterial);
    orbit.rotation.set(Math.PI / 2.9, 0.4, 0);
    scene.add(orbit);

    const count = 96;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 3.6;
      positions[i * 3 + 1] = Math.random() * 1.9 - 0.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.6;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: new THREE.Color(COLOURS[propsRef.current.classification]),
      size: 0.045,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(2, 4, 3);
    scene.add(keyLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.62));

    const target = new THREE.Color(COLOURS[propsRef.current.classification]);
    const resize = () => {
      const width = host.clientWidth;
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    let frame = 0;
    let raf = 0;
    let visible = true;
    let running = false;

    const render = () => {
      const { classification: cls, progress: p } = propsRef.current;
      target.set(COLOURS[cls]);
      orbMaterial.color.lerp(target, 0.08);
      orbMaterial.emissive.lerp(target, 0.08);
      ringMaterial.color.lerp(target, 0.08);
      orbitMaterial.color.lerp(target, 0.08);
      particleMaterial.color.lerp(target, 0.08);

      frame += 0.009 + (p / 100) * 0.004;
      orb.rotation.y = frame;
      orb.rotation.x = Math.sin(frame * 0.6) * 0.14;
      orb.position.y = Math.sin(frame * 1.3) * 0.1;
      ring.rotation.z = frame * 0.55;
      orbit.rotation.z = -frame * 0.3;
      particles.rotation.y = frame * 0.14;
      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!visible) {
        raf = 0;
        running = false;
        return;
      }
      render();
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    if (reduceMotion) {
      render(); // one static frame, no loop at all
    } else {
      start();
    }

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      failRef.current?.();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else if (visible) {
        start();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const inView = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    inView.observe(host);

    return () => {
      stop();
      inView.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) material.forEach((m) => m.dispose());
          else material.dispose();
        }
      });
      renderer.dispose();
      if (canvas.parentNode === host) host.removeChild(canvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once by design;
    // every prop is read per-frame from propsRef, so rebuilding on prop change
    // would recreate the WebGL context on every step navigation.
  }, []);

  return <div ref={hostRef} className="h-full w-full" />;
}
