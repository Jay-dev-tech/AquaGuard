"use client";

import { useEffect, useRef, FC } from 'react';
import * as THREE from 'three';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface WaterTank3DProps {
  level: number; // 0.0 to 1.0
}

export const WaterTank3D: FC<WaterTank3DProps> = ({ level }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const waterMeshRef = useRef<THREE.Mesh | null>(null);
  const animationFrameId = useRef<number>();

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
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    // Tank geometry
    const tankHeight = 3;
    const tankRadius = 1;
    const tankGeometry = new THREE.CylinderGeometry(tankRadius, tankRadius, tankHeight, 64, 1, true);
    const tankMaterial = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      metalness: 0.1,
      roughness: 0.1,
    });
    const tankMesh = new THREE.Mesh(tankGeometry, tankMaterial);
    scene.add(tankMesh);
    
    // Water geometry
    const waterGeometry = new THREE.CylinderGeometry(tankRadius * 0.98, tankRadius * 0.98, tankHeight, 64);
    const waterMaterial = new THREE.MeshStandardMaterial({
      color: 0x1E88E5, // A nice blue
      transparent: true,
      opacity: 0.85,
      metalness: 0.1,
      roughness: 0.2,
    });
    const waterMesh = new THREE.Mesh(waterGeometry, waterMaterial);
    waterMesh.position.y = -tankHeight / 2; // Start at bottom
    waterMesh.scale.y = 0.001; // Start empty
    scene.add(waterMesh);
    waterMeshRef.current = waterMesh;

    // Animation loop
    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);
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
      if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      if (mountRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        mountRef.current.removeChild(renderer.domElement);
        resizeObserver.disconnect();
      }
      renderer.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if(Array.isArray(object.material)) {
            object.material.forEach(m => m.dispose());
          } else {
            (object.material as THREE.Material).dispose();
          }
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
      
      let levelAnimationId: number;
      const animateLevel = () => {
          if (!waterMeshRef.current) return;
          const currentScaleY = waterMeshRef.current.scale.y;
          const currentY = waterMeshRef.current.position.y;

          const newScaleY = THREE.MathUtils.lerp(currentScaleY, targetScaleY, 0.05);
          const newY = THREE.MathUtils.lerp(currentY, targetY, 0.05);

          waterMeshRef.current.scale.y = newScaleY;
          waterMeshRef.current.position.y = newY;
          
          if(Math.abs(targetScaleY - newScaleY) > 0.001) {
              levelAnimationId = requestAnimationFrame(animateLevel);
          }
      }
      
      // Cancel any existing animation before starting a new one
      if (levelAnimationId) cancelAnimationFrame(levelAnimationId);
      animateLevel();

      return () => {
        if(levelAnimationId) cancelAnimationFrame(levelAnimationId);
      }
    }
  }, [level]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Tank Water Level</CardTitle>
        <CardDescription>Real-time 3D visualization.</CardDescription>
      </CardHeader>
      <CardContent className="relative flex-1 min-h-[250px] md:min-h-[350px]">
        <div ref={mountRef} className="absolute inset-0" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/80 px-4 py-2 rounded-lg backdrop-blur-sm border shadow-sm">
            <div className="text-center font-bold text-2xl text-primary">
                {(level * 100).toFixed(0)}%
            </div>
        </div>
      </CardContent>
    </Card>
  );
};
