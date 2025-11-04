"use client";

import { useEffect, useRef, FC } from 'react';
import * as THREE from 'three';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface WaterTank3DProps {
  level: number; // 0.0 to 1.0
}

export const WaterTank3D: FC<WaterTank3DProps> = ({ level }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const waterMeshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
    camera.position.set(0, 1.5, 5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    // Tank geometry
    const tankHeight = 3;
    const tankRadius = 1;
    const tankGeometry = new THREE.CylinderGeometry(tankRadius, tankRadius, tankHeight, 64, 1, true);
    const tankMaterial = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      metalness: 0.2,
      roughness: 0.1,
    });
    const tankMesh = new THREE.Mesh(tankGeometry, tankMaterial);
    scene.add(tankMesh);
    
    // Water geometry
    const waterGeometry = new THREE.CylinderGeometry(tankRadius * 0.98, tankRadius * 0.98, tankHeight, 64);
    const waterMaterial = new THREE.MeshStandardMaterial({
      color: 0x3F51B5,
      transparent: true,
      opacity: 0.85,
      metalness: 0.1,
      roughness: 0.2,
    });
    const waterMesh = new THREE.Mesh(waterGeometry, waterMaterial);
    waterMesh.position.y = -tankHeight / 2; // Start at bottom
    scene.add(waterMesh);
    waterMeshRef.current = waterMesh;

    // Animation loop
    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      tankMesh.rotation.y += 0.002;
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (mountRef.current) {
        const { clientWidth, clientHeight } = mountRef.current;
        renderer.setSize(clientWidth, clientHeight);
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
      }
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mountRef.current);


    // Cleanup
    return () => {
      cancelAnimationFrame(frameId);
      if (mountRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        mountRef.current.removeChild(renderer.domElement);
        resizeObserver.disconnect();
      }
      renderer.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          (object.material as THREE.Material).dispose();
        }
      });
    };
  }, []);

  // Update water level when prop changes
  useEffect(() => {
    if (waterMeshRef.current) {
      const tankHeight = 3;
      const targetScaleY = Math.max(0.001, level); // ensure it's not zero
      const targetY = -tankHeight / 2 + (tankHeight * targetScaleY) / 2;
      
      // Simple animation
      const animateLevel = () => {
          if (!waterMeshRef.current) return;
          const currentScaleY = waterMeshRef.current.scale.y;
          const currentY = waterMeshRef.current.position.y;

          waterMeshRef.current.scale.y += (targetScaleY - currentScaleY) * 0.1;
          waterMeshRef.current.position.y += (targetY - currentY) * 0.1;
          
          if(Math.abs(targetScaleY - waterMeshRef.current.scale.y) > 0.001) {
              requestAnimationFrame(animateLevel);
          }
      }
      animateLevel();
    }
  }, [level]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Tank Water Level</CardTitle>
      </CardHeader>
      <CardContent className="relative flex-1">
        <div ref={mountRef} className="absolute inset-0" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/80 px-4 py-2 rounded-lg backdrop-blur-sm">
            <div className="text-center font-bold text-2xl">
                {(level * 100).toFixed(0)}%
            </div>
        </div>
      </CardContent>
    </Card>
  );
};
