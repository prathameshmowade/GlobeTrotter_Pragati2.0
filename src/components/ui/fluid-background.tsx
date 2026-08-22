'use client';

import { useEffect, useRef } from 'react';

interface FluidBackgroundProps {
  className?: string;
  transparent?: boolean;
  colorful?: boolean;
  densityDissipation?: number;
  velocityDissipation?: number;
  splatRadius?: number;
  splatForce?: number;
  curl?: number;
  bloom?: boolean;
  bloomIntensity?: number;
  sunrays?: boolean;
  backColor?: { r: number; g: number; b: number };
}

export default function FluidBackground({
  className = '',
  transparent = true,
  colorful = true,
  densityDissipation = 0.97,
  velocityDissipation = 0.98,
  splatRadius = 0.3,
  splatForce = 6500,
  curl = 30,
  bloom = true,
  bloomIntensity = 0.6,
  sunrays = false,
  backColor = { r: 10, g: 15, b: 30 },
}: FluidBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || typeof window === 'undefined') return;

    const initFluid = async () => {
      try {
        const WebGLFluidModule = await import('webgl-fluid');
        const WebGLFluid = (WebGLFluidModule.default || WebGLFluidModule) as (canvas: HTMLCanvasElement, config?: any) => void;

        if (canvasRef.current && typeof WebGLFluid === 'function') {
          WebGLFluid(canvasRef.current, {
            IMMEDIATE: true,
            TRIGGER: 'hover',
            SIM_RESOLUTION: 128,
            DYE_RESOLUTION: 512,
            CAPTURE_RESOLUTION: 512,
            DENSITY_DISSIPATION: densityDissipation,
            VELOCITY_DISSIPATION: velocityDissipation,
            PRESSURE: 0.8,
            PRESSURE_ITERATIONS: 20,
            CURL: curl,
            SPLAT_RADIUS: splatRadius,
            SPLAT_FORCE: splatForce,
            SHADING: true,
            COLORFUL: colorful,
            COLOR_UPDATE_SPEED: 10,
            PAUSED: false,
            BACK_COLOR: backColor,
            TRANSPARENT: transparent,
            BLOOM: bloom,
            BLOOM_ITERATIONS: 6,
            BLOOM_RESOLUTION: 256,
            BLOOM_INTENSITY: bloomIntensity,
            BLOOM_THRESHOLD: 0.6,
            BLOOM_SOFT_KNEE: 0.7,
            SUNRAYS: sunrays,
            SUNRAYS_RESOLUTION: 196,
            SUNRAYS_WEIGHT: 0.8,
          });
        }
      } catch (err) {
        console.warn('WebGL Fluid Background failed to initialize:', err);
      }
    };

    initFluid();
  }, [
    transparent,
    colorful,
    densityDissipation,
    velocityDissipation,
    splatRadius,
    splatForce,
    curl,
    bloom,
    bloomIntensity,
    sunrays,
    backColor,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-auto z-0 ${className}`}
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
