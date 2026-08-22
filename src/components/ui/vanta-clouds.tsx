'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface VantaCloudsProps {
  className?: string;
  skyColor?: string | number;
  cloudColor?: string | number;
  lightColor?: string | number;
  speed?: number;
  opacity?: number;
}

export default function VantaClouds({
  className = '',
  skyColor = '#7ec8e3',
  cloudColor = '#adc8e6',
  lightColor = '#ffffff',
  speed = 0.6,
  opacity = 0.55,
}: VantaCloudsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || typeof window === 'undefined') return;

    const container = containerRef.current;
    let animationFrameId: number;

    // 1. Create WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1.0);
    renderer.setSize(container.offsetWidth || window.innerWidth, container.offsetHeight || window.innerHeight);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    // 2. Create Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    camera.position.set(0, 0, 1);

    // 3. Generate Procedural Noise Texture for Shader Sampling
    const texSize = 128;
    const data = new Uint8Array(texSize * texSize * 4);
    for (let i = 0; i < texSize * texSize * 4; i += 4) {
      const val = Math.floor(Math.random() * 255);
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = 255;
    }
    const noiseTexture = new THREE.DataTexture(data, texSize, texSize, THREE.RGBAFormat);
    noiseTexture.wrapS = THREE.RepeatWrapping;
    noiseTexture.wrapT = THREE.RepeatWrapping;
    noiseTexture.needsUpdate = true;

    // 4. Uniforms Setup
    const skyCol = new THREE.Color(skyColor);
    const cloudCol = new THREE.Color(cloudColor);
    const lightCol = new THREE.Color(lightColor);

    const uniforms = {
      iTime: { value: 0 },
      iResolution: { value: new THREE.Vector2(container.offsetWidth || window.innerWidth, container.offsetHeight || window.innerHeight) },
      iMouse: { value: new THREE.Vector2(0.5, 0.5) },
      iTex: { value: noiseTexture },
      speed: { value: speed },
      skyColor: { value: new THREE.Vector3(skyCol.r, skyCol.g, skyCol.b) },
      cloudColor: { value: new THREE.Vector3(cloudCol.r, cloudCol.g, cloudCol.b) },
      lightColor: { value: new THREE.Vector3(lightCol.r, lightCol.g, lightCol.b) },
    };

    // 5. Shader Material
    const vertexShader = `
      void main() {
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      uniform vec2 iResolution;
      uniform vec2 iMouse;
      uniform float iTime;
      uniform sampler2D iTex;
      uniform float speed;
      uniform vec3 skyColor;
      uniform vec3 cloudColor;
      uniform vec3 lightColor;

      #define T texture2D(iTex, fract((s * p.zw + ceil(s * p.x)) / 200.0)).y / (s += s) * 4.0

      void main() {
        vec2 coord = gl_FragCoord.xy;
        vec4 p, d = vec4(0.8, 0.0, coord / iResolution.y - 0.65);
        vec3 out1 = skyColor - d.w; // sky gradient
        float s, f, t = 200.0 + sin(dot(coord, coord));
        const float MAX_ITER = 30.0;

        for (float i = 1.0; i <= MAX_ITER; i += 1.0) {
          t -= 2.0;
          if (t < 0.0) { break; } // raymarch step
          p = 0.05 * t * d;
          p.xz += iTime * 0.4000 * speed; // movement through space
          p.x += sin(iTime * 0.20 * speed) * 0.25;
          s = 2.0;
          f = p.w + 1.0 - T - T - T - T;
          if (f < 0.0) {
            vec3 cloudColorShading = mix(lightColor, cloudColor, -f);
            out1 = mix(out1, cloudColorShading, -f * 0.4);
          }
        }
        gl_FragColor = vec4(out1, 1.0);
      }
    `;

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    // 6. Mouse Interaction
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      uniforms.iMouse.value.set(x, y);
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 7. Resize Handler
    const handleResize = () => {
      const width = container.offsetWidth || window.innerWidth;
      const height = container.offsetHeight || window.innerHeight;
      renderer.setSize(width, height);
      uniforms.iResolution.value.set(width, height);
    };

    window.addEventListener('resize', handleResize);

    // 8. Render Loop
    let lastTime = performance.now();
    const animate = () => {
      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      uniforms.iTime.value += delta;
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // 9. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      mesh.geometry.dispose();
      material.dispose();
      noiseTexture.dispose();
      renderer.dispose();
    };
  }, [skyColor, cloudColor, lightColor, speed]);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}
      style={{ opacity }}
    />
  );
}
