"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";

/**
 * SpinningLogo — the UI Lab logo in three.js.
 * 2 concentric rings, center dot, 4 stars on the outer ring.
 * Only the outer ring + stars spin.
 */
export function SpinningLogo({ size = 48 }: { size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 35);

    const gold = 0xc9a227;

    // Outer ring (static circle)
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.35, 8, 64),
      new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.4 }),
    );
    scene.add(outerRing);

    // Spinning group — 4 stars on the outer ring
    const spinGroup = new THREE.Group();
    const starGeo = new THREE.SphereGeometry(1, 12, 12);
    const starMat = new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.7 });
    const starAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    for (const a of starAngles) {
      const star = new THREE.Mesh(starGeo, starMat);
      star.position.set(Math.cos(a) * 12, Math.sin(a) * 12, 0);
      spinGroup.add(star);
    }
    scene.add(spinGroup);

    // Middle ring (static)
    const midRing = new THREE.Mesh(
      new THREE.TorusGeometry(7, 0.3, 8, 48),
      new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.6 }),
    );
    scene.add(midRing);

    // Center dot (static)
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 16, 16),
      new THREE.MeshBasicMaterial({ color: gold }),
    );
    scene.add(center);

    const animate = () => {
      spinGroup.rotation.z += 0.015;
      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      outerRing.geometry.dispose();
      midRing.geometry.dispose();
      center.geometry.dispose();
      starGeo.dispose();
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size, display: "block" }}
    />
  );
}
