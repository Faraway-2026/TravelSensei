import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, Stars } from "@react-three/drei";
import * as THREE from "three";

function RotatingGlobe() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);

  useFrame((_state, delta) => {
    meshRef.current.rotation.y += delta * 0.08;
    meshRef.current.rotation.x += delta * 0.02;
    glowRef.current.rotation.y += delta * 0.08;
    glowRef.current.rotation.x += delta * 0.02;
  });

  return (
    <group rotation={[0.2, 0, 0]}>
      {/* Dark inner core to block back-faces of wireframe from being too noisy */}
      <mesh>
        <sphereGeometry args={[1.58, 64, 64]} />
        <meshBasicMaterial color="#050510" />
      </mesh>
      {/* Premium wireframe grid */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.6, 48, 48]} />
        <meshBasicMaterial color="#818cf8" wireframe transparent opacity={0.25} />
      </mesh>
      {/* Outer atmosphere glows */}
      <Sphere ref={glowRef} args={[1.65, 64, 64]}>
        <meshBasicMaterial color="#c084fc" transparent opacity={0.06} blending={THREE.AdditiveBlending} side={THREE.BackSide} />
      </Sphere>
      <Sphere args={[1.7, 64, 64]}>
        <meshBasicMaterial color="#818cf8" transparent opacity={0.03} blending={THREE.AdditiveBlending} side={THREE.BackSide} />
      </Sphere>
    </group>
  );
}

export default function Globe3D() {
  return (
    <div className="absolute inset-0 -z-10 opacity-70 pointer-events-none mix-blend-screen">
      <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <RotatingGlobe />
        <Stars radius={80} depth={60} count={3000} factor={4} saturation={1} fade speed={0.8} />
      </Canvas>
    </div>
  );
}
