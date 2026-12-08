import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { getStudioCeramicTextures } from '../../utils/proceduralTextures';

function createBokehTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.28, 'rgba(180, 248, 255, 0.72)');
  gradient.addColorStop(0.65, 'rgba(56, 232, 255, 0.14)');
  gradient.addColorStop(1, 'rgba(56, 232, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface FloatingSculptData {
  position: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
  kind: 'sphere' | 'bevel-cube' | 'torus';
  materialType: 'matte-ceramic' | 'glossy-obsidian' | 'frosted-glass';
  rotSpeed: [number, number, number];
}

interface AmbientParticlesProps {
  accentColor: string;
  intensity: number;
  burstKey: number;
  reducedMotion: boolean;
}

export function AmbientParticles({
  accentColor,
  intensity,
  burstKey,
  reducedMotion,
}: AmbientParticlesProps) {
  const dustRef = useRef<THREE.Points>(null);
  const propsGroupRef = useRef<THREE.Group>(null);
  const burstPointsRef = useRef<THREE.Points>(null);
  const burstTimer = useRef(99);
  const prevBurstKey = useRef(burstKey);

  const bokehTexture = useMemo(() => createBokehTexture(), []);
  const ceramicTex = useMemo(() => getStudioCeramicTextures(), []);

  // Minimalist atmospheric dust motes (refined count & scale to keep backdrop clean)
  const { positions, colors } = useMemo(() => {
    const count = 88;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cCyan = new THREE.Color('#38e8ff');
    const cMagenta = new THREE.Color('#e45cff');
    const cIce = new THREE.Color('#e2f6ff');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.45) * 6.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1.5;

      const r = Math.random();
      const chosen = r < 0.45 ? cCyan : r < 0.8 ? cIce : cMagenta;
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }
    return { positions: pos, colors: col };
  }, []);

  // Sculpted Cinema 4D tactile foreground/background accents framed inside composition
  const sculptProps = useMemo<FloatingSculptData[]>(
    () => [
      {
        position: [-3.15, 1.32, -1.7],
        scale: 0.21,
        speed: 0.42,
        phase: 0.3,
        kind: 'sphere',
        materialType: 'matte-ceramic',
        rotSpeed: [0.2, 0.35, 0.1],
      },
      {
        position: [3.2, 1.25, -2.0],
        scale: 0.24,
        speed: 0.38,
        phase: 1.5,
        kind: 'bevel-cube',
        materialType: 'glossy-obsidian',
        rotSpeed: [0.22, 0.38, 0.25],
      },
      {
        position: [-2.75, -0.95, 1.15],
        scale: 0.15,
        speed: 0.52,
        phase: 2.2,
        kind: 'sphere',
        materialType: 'frosted-glass',
        rotSpeed: [0.3, 0.2, 0.15],
      },
      {
        position: [3.05, -0.88, 1.05],
        scale: 0.17,
        speed: 0.46,
        phase: 3.1,
        kind: 'torus',
        materialType: 'glossy-obsidian',
        rotSpeed: [0.18, 0.35, 0.28],
      },
      {
        position: [-3.65, 0.12, -2.4],
        scale: 0.26,
        speed: 0.34,
        phase: 0.9,
        kind: 'torus',
        materialType: 'matte-ceramic',
        rotSpeed: [0.15, 0.26, 0.2],
      },
      {
        position: [2.35, 1.55, -2.6],
        scale: 0.18,
        speed: 0.44,
        phase: 4.0,
        kind: 'sphere',
        materialType: 'frosted-glass',
        rotSpeed: [0.25, 0.2, 0.18],
      },
    ],
    []
  );

  // Interactive click/transition burst particles
  const burstData = useMemo(() => {
    const count = 96;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cCyan = new THREE.Color('#22e6ff');
    const cMagenta = new THREE.Color('#e45cff');

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.25;
      const elevation = (Math.random() - 0.5) * 1.2;
      const speed = 1.5 + Math.random() * 2.4;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = elevation * speed * 0.65;
      vel[i * 3 + 2] = Math.sin(angle) * speed * 0.65;

      const c = i % 3 === 0 ? cMagenta : cCyan;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { count, pos, vel, col };
  }, []);

  useFrame((state, delta) => {
    if (burstKey !== prevBurstKey.current) {
      prevBurstKey.current = burstKey;
      burstTimer.current = 0;
    }

    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (dustRef.current && !reducedMotion) {
      dustRef.current.rotation.y = t * 0.015;
      dustRef.current.position.y = Math.sin(t * 0.22) * 0.08;
    }

    if (propsGroupRef.current && !reducedMotion) {
      propsGroupRef.current.children.forEach((child, idx) => {
        const cfg = sculptProps[idx];
        if (!cfg) return;
        child.position.y = cfg.position[1] + Math.sin(t * cfg.speed + cfg.phase) * 0.14;
        child.rotation.x += cfg.rotSpeed[0] * dt;
        child.rotation.y += cfg.rotSpeed[1] * dt;
        child.rotation.z += cfg.rotSpeed[2] * dt;
      });
    }

    if (burstPointsRef.current) {
      if (burstTimer.current < 1.4 && !reducedMotion) {
        burstTimer.current += dt;
        const progress = burstTimer.current / 1.4;
        const geo = burstPointsRef.current.geometry;
        const attr = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < burstData.count; i++) {
          const drag = 1 - progress * 0.35;
          attr.setXYZ(
            i,
            burstData.vel[i * 3] * burstTimer.current * drag,
            burstData.vel[i * 3 + 1] * burstTimer.current * drag - progress * progress * 0.3,
            burstData.vel[i * 3 + 2] * burstTimer.current * drag
          );
        }
        attr.needsUpdate = true;
        const mat = burstPointsRef.current.material as THREE.PointsMaterial;
        mat.opacity = Math.max(0, (1 - progress) * 0.78);
        burstPointsRef.current.visible = true;
      } else {
        burstPointsRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      {/* Subtle drifting bokeh motes */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={colors.length / 3}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.095}
          map={bokehTexture}
          vertexColors
          transparent
          opacity={0.42 * intensity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Sculpted Minimalist Tactile Cinema 4D Geometric Accents */}
      <group ref={propsGroupRef}>
        {sculptProps.map((item, idx) => {
          const mat =
            item.materialType === 'matte-ceramic' ? (
              <meshPhysicalMaterial
                color="#202838"
                bumpMap={ceramicTex.bumpMap}
                bumpScale={0.003}
                roughnessMap={ceramicTex.roughnessMap}
                roughness={0.68}
                metalness={0.08}
                sheen={0.3}
                sheenColor={accentColor}
                envMapIntensity={1.1}
              />
            ) : item.materialType === 'glossy-obsidian' ? (
              <meshPhysicalMaterial
                color="#0d121c"
                roughness={0.06}
                metalness={0.35}
                clearcoat={1}
                clearcoatRoughness={0.04}
                envMapIntensity={1.75}
              />
            ) : (
              <meshPhysicalMaterial
                color="#b8e4ff"
                roughness={0.1}
                metalness={0.12}
                ior={1.52}
                iridescence={0.65}
                clearcoat={1}
                clearcoatRoughness={0.04}
                envMapIntensity={1.9}
                transparent
                opacity={0.62}
              />
            );

          if (item.kind === 'bevel-cube') {
            return (
              <RoundedBox
                key={idx}
                args={[1, 1, 1]}
                radius={0.18}
                smoothness={3}
                position={item.position}
                scale={item.scale}
              >
                {mat}
              </RoundedBox>
            );
          }

          if (item.kind === 'torus') {
            return (
              <mesh key={idx} position={item.position} scale={item.scale}>
                <torusGeometry args={[0.7, 0.24, 16, 32]} />
                {mat}
              </mesh>
            );
          }

          return (
            <mesh key={idx} position={item.position} scale={item.scale}>
              <sphereGeometry args={[0.72, 24, 24]} />
              {mat}
            </mesh>
          );
        })}
      </group>

      {/* Burst transition particles */}
      <points ref={burstPointsRef} position={[0, 0.1, 0.4]} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={burstData.count}
            array={burstData.pos}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={burstData.count}
            array={burstData.col}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          map={bokehTexture}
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
