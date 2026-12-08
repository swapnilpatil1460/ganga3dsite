import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  getBrushedMetalTextures,
  getCameraGripTextures,
  getKnurlingTextures,
  getLensMarkingTexture,
  getStudioCeramicTextures,
} from '../../utils/proceduralTextures';

interface CameraLensIntroProps {
  active: boolean;
  onComplete: () => void;
  reducedMotion: boolean;
}

export function CameraLensIntro({ active, onComplete, reducedMotion }: CameraLensIntroProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bladesRef = useRef<THREE.Group>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);
  const streaksRef = useRef<THREE.Points>(null);
  const elapsed = useRef(0);
  const completedRef = useRef(false);

  const gripTex = useMemo(() => getCameraGripTextures(), []);
  const metalTex = useMemo(() => getBrushedMetalTextures(), []);
  const knurlTex = useMemo(() => getKnurlingTextures(), []);
  const ceramicTex = useMemo(() => getStudioCeramicTextures(), []);
  const lensMarkingTex = useMemo(() => getLensMarkingTexture(), []);

  // Reset timeline whenever intro restarts
  const lastActive = useRef(active);
  if (active && !lastActive.current) {
    elapsed.current = 0;
    completedRef.current = false;
  }
  lastActive.current = active;

  // Radial light streaks exploding cleanly from inside the optical iris
  const streakData = useMemo(() => {
    const count = 96;
    const positions = new Float32Array(count * 3);
    const dirs = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cCyan = new THREE.Color('#22e6ff');
    const cMagenta = new THREE.Color('#e45cff');

    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2 + Math.random() * 0.2;
      const r = 0.24 + Math.random() * 0.42;
      dirs[i * 3] = Math.cos(theta) * r;
      dirs[i * 3 + 1] = Math.sin(theta) * r;
      dirs[i * 3 + 2] = 0.55 + Math.random() * 2.0;

      const c = i % 4 === 0 ? cMagenta : cCyan;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { count, positions, dirs, colors };
  }, []);

  const bladeAngles = useMemo(() => Array.from({ length: 9 }, (_, i) => (i / 9) * Math.PI * 2), []);

  useFrame((_, delta) => {
    if (!active || !rootRef.current) return;

    if (reducedMotion) {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
      return;
    }

    const dt = Math.min(delta, 0.05);
    elapsed.current += dt;
    const t = elapsed.current;

    const openProgress = THREE.MathUtils.clamp((t - 0.55) / 0.85, 0, 1);
    const pullback = THREE.MathUtils.clamp((t - 1.35) / 1.0, 0, 1);
    const easedPullback = 1 - Math.pow(1 - pullback, 3);

    rootRef.current.position.z = THREE.MathUtils.lerp(2.2, -3.5, easedPullback);
    rootRef.current.scale.setScalar(THREE.MathUtils.lerp(1.38, 0.25, easedPullback));
    rootRef.current.rotation.y = Math.sin(t * 0.85) * 0.05;

    if (bladesRef.current) {
      bladesRef.current.children.forEach((blade, idx) => {
        const base = bladeAngles[idx];
        const pivotAngle = base + openProgress * 0.65;
        const radius = THREE.MathUtils.lerp(0.32, 0.88, openProgress);
        blade.position.set(Math.cos(base) * radius, Math.sin(base) * radius, 0);
        blade.rotation.z = pivotAngle;
      });
    }

    if (shockRingRef.current) {
      const burstWave = THREE.MathUtils.clamp((t - 0.7) / 1.0, 0, 1);
      const scale = 0.75 + burstWave * 3.4;
      shockRingRef.current.scale.setScalar(scale);
      const mat = shockRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = burstWave > 0 && burstWave < 1 ? Math.sin(burstWave * Math.PI) * 0.7 : 0;
    }

    if (streaksRef.current) {
      const burstTime = Math.max(0, t - 0.65);
      const attr = streaksRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < streakData.count; i++) {
        attr.setXYZ(
          i,
          streakData.dirs[i * 3] * (0.4 + burstTime * 3.2),
          streakData.dirs[i * 3 + 1] * (0.4 + burstTime * 3.2),
          streakData.dirs[i * 3 + 2] * burstTime * 1.35
        );
      }
      attr.needsUpdate = true;
      const mat = streaksRef.current.material as THREE.PointsMaterial;
      mat.opacity = t > 0.65 ? Math.max(0, 0.85 - (t - 0.65) / 1.4) : 0;
    }

    if (t >= 2.35 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  });

  if (!active) return null;

  return (
    <group ref={rootRef} position={[0, 0.05, 2.2]}>
      {/* Tactile Matte Leatherette Camera Body */}
      <RoundedBox args={[3.4, 2.2, 1.1]} radius={0.18} smoothness={8} position={[-0.18, -0.05, -0.85]} castShadow>
        <meshPhysicalMaterial
          color="#161c26"
          map={gripTex.map}
          bumpMap={gripTex.bumpMap}
          bumpScale={0.015}
          roughnessMap={gripTex.roughnessMap}
          roughness={0.78}
          metalness={0.12}
          sheen={0.3}
        />
      </RoundedBox>

      {/* Top Ceramic Pentaprism & Knurled Mode Dial */}
      <RoundedBox args={[1.3, 0.52, 0.95]} radius={0.1} smoothness={8} position={[0, 1.15, -0.82]} castShadow>
        <meshPhysicalMaterial
          color="#1c2330"
          bumpMap={ceramicTex.bumpMap}
          bumpScale={0.003}
          roughnessMap={ceramicTex.roughnessMap}
          roughness={0.42}
          metalness={0.45}
          clearcoat={0.35}
        />
      </RoundedBox>
      <mesh position={[-1.18, 1.1, -0.65]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.16, 48]} />
        <meshPhysicalMaterial
          color="#242c3b"
          bumpMap={knurlTex.bumpMap}
          bumpScale={0.015}
          roughnessMap={knurlTex.roughnessMap}
          roughness={0.28}
          metalness={0.88}
        />
      </mesh>

      {/* Outer Knurled Lens Barrel & Engraved Optical Markings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.15]} castShadow>
        <cylinderGeometry args={[1.29, 1.33, 0.62, 64, 1, true]} />
        <meshPhysicalMaterial
          map={lensMarkingTex}
          roughness={0.32}
          metalness={0.68}
          clearcoat={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.24]} castShadow>
        <cylinderGeometry args={[1.27, 1.29, 0.3, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#1c2330"
          bumpMap={knurlTex.bumpMap}
          bumpScale={0.02}
          roughnessMap={knurlTex.roughnessMap}
          roughness={0.34}
          metalness={0.84}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Polished Anodized Front Rim Collar */}
      <mesh position={[0, 0, 0.37]}>
        <torusGeometry args={[1.24, 0.055, 24, 64]} />
        <meshPhysicalMaterial
          color="#2c3547"
          bumpMap={metalTex.bumpMap}
          bumpScale={0.003}
          roughness={0.2}
          metalness={0.9}
          clearcoat={0.6}
        />
      </mesh>

      {/* Inner Concentric Threads */}
      {[1.12, 1.04, 0.96].map((r, i) => (
        <mesh key={i} position={[0, 0, 0.34 - i * 0.03]}>
          <torusGeometry args={[r, 0.012, 14, 64]} />
          <meshStandardMaterial color="#0d121a" roughness={0.48} metalness={0.75} />
        </mesh>
      ))}

      {/* Subtle front fill so the 9-blade iris textures read clearly through coated glass */}
      <pointLight position={[0.2, 0.35, 1.4]} intensity={1.4} distance={4.5} color="#dbeafe" />

      {/* Multi-blade Gunmetal Iris Diaphragm */}
      <group ref={bladesRef} position={[0, 0, 0.12]}>
        {bladeAngles.map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.32, Math.sin(angle) * 0.32, 0]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[0.72, 0.42, 0.025]} />
            <meshPhysicalMaterial
              color="#2a3548"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.0025}
              roughness={0.34}
              metalness={0.78}
              clearcoat={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Iridescent Coated Front Glass Element (apex oriented along +Z, crystal-clear optical view) */}
      <mesh position={[0, 0, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[1.18, 64, 32, 0, Math.PI * 2, 0, 0.88]} />
        <meshPhysicalMaterial
          color="#e2f2ff"
          roughness={0.02}
          metalness={0.02}
          transmission={0.94}
          thickness={0.4}
          ior={1.54}
          iridescence={1}
          iridescenceIOR={1.38}
          iridescenceThicknessRange={[200, 520]}
          clearcoat={1}
          clearcoatRoughness={0.02}
          envMapIntensity={1.6}
          transparent
          opacity={0.34}
        />
      </mesh>

      {/* Shockwave Ring & Radial Streaks */}
      <mesh ref={shockRingRef} position={[0, 0, 0.3]}>
        <torusGeometry args={[1.05, 0.032, 16, 64]} />
        <meshBasicMaterial
          color="#22e6ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <points ref={streaksRef} position={[0, 0, 0.15]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={streakData.count}
            array={streakData.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={streakData.count}
            array={streakData.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.09}
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
