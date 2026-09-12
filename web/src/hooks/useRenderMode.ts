'use client';

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useReducedMotion } from 'motion/react';

export interface RenderMode {
  use3d: boolean;
  reason: string;
}

function probeWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    return Boolean(gl);
  } catch {
    return false;
  }
}

function detectRenderMode(): RenderMode {
  if (typeof window === 'undefined') {
    return { use3d: false, reason: 'Server render' };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    return { use3d: false, reason: 'Reduced motion preference' };
  }

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) {
    return { use3d: false, reason: 'Save-Data enabled' };
  }

  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof memory === 'number' && memory <= 4) {
    return { use3d: false, reason: 'Low device memory' };
  }

  const cores = navigator.hardwareConcurrency;
  if (typeof cores === 'number' && cores <= 4) {
    return { use3d: false, reason: 'Limited CPU cores' };
  }

  if (!probeWebGL()) {
    return { use3d: false, reason: 'WebGL unavailable or blocked' };
  }

  return { use3d: true, reason: 'Full 3D experience' };
}

export function useRenderMode(): RenderMode {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<RenderMode>({ use3d: false, reason: 'Detecting…' });

  useEffect(() => {
    const detected = detectRenderMode();
    if (reduceMotion) {
      setMode({ use3d: false, reason: 'Reduced motion preference' });
      return;
    }
    setMode(detected);
  }, [reduceMotion]);

  return mode;
}

export function useForce2d(): [boolean, Dispatch<SetStateAction<boolean>>] {
  const [forced, setForced] = useState(false);
  return [forced, setForced];
}
