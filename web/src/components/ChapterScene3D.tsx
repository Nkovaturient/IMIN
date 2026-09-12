'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Classification } from '@/types/policy-decode';

interface ChapterSceneProps {
  classification: Classification;
  progress: number;
}

const COLORS: Record<Classification, string> = {
  covered: '#059669',
  excluded: '#dc2626',
  conditional: '#d97706',
  neutral: '#64748b',
};

export default function ChapterScene3D({ classification, progress }: ChapterSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xfff8f2, 0.045);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 1.2, 4.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const color = new THREE.Color(COLORS[classification]);
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.4, 48),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.8;
    scene.add(floor);

    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.75, 1),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.15,
      }),
    );
    scene.add(orb);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.05, 16, 64),
      new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.65 }),
    );
    ring.rotation.x = Math.PI / 2.5;
    scene.add(ring);

    const particles = new THREE.Points(
      new THREE.BufferGeometry(),
      new THREE.PointsMaterial({ color, size: 0.05, transparent: true, opacity: 0.5 }),
    );
    const positions = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4;
      positions[i * 3 + 1] = Math.random() * 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    particles.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(particles);

    const light = new THREE.DirectionalLight(0xffffff, 1.1);
    light.position.set(2, 4, 3);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));

    let frame = 0;
    let raf = 0;

    const resize = () => {
      const { clientWidth, clientHeight } = container;
      camera.aspect = clientWidth / Math.max(clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
    };

    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      frame += 0.01 + progress * 0.002;
      orb.rotation.y = frame;
      orb.position.y = Math.sin(frame * 1.4) * 0.12;
      ring.rotation.z = frame * 0.6;
      particles.rotation.y = frame * 0.15;
      renderer.render(scene, camera);
      raf = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [classification, progress]);

  return <div ref={containerRef} className="h-full min-h-[220px] w-full rounded-3xl" />;
}
