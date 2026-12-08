import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  getBrushedMetalTextures,
  getCameraGripTextures,
  getKnurlingTextures,
  getLensMarkingTexture,
  getStudioCeramicTextures,
} from '../../utils/proceduralTextures';

interface HoloCameraStageProps {
  visible: boolean;
  rimColor: string;
  accentColor: string;
  intensity: number;
  reducedMotion: boolean;
}

function createOrbitalBokehMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(220,248,255,0.85)');
  grad.addColorStop(0.75, 'rgba(120,220,255,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function HoloCameraStage({
  visible,
  rimColor,
  accentColor,
  intensity,
  reducedMotion,
}: HoloCameraStageProps) {
  const cameraGroupRef = useRef<THREE.Group>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Points>(null);

  const gripTex = useMemo(() => getCameraGripTextures(), []);
  const metalTex = useMemo(() => getBrushedMetalTextures(), []);
  const knurlTex = useMemo(() => getKnurlingTextures(), []);
  const ceramicTex = useMemo(() => getStudioCeramicTextures(), []);
  const lensMarkingTex = useMemo(() => getLensMarkingTexture(), []);
  const bokehMap = useMemo(() => createOrbitalBokehMap(), []);

  // Sleek sculpted Cinema 4D orbital spline curve around the camera
  const { primaryTubeGeo, secondaryTubeGeo } = useMemo(() => {
    const pts1: THREE.Vector3[] = [];
    const pts2: THREE.Vector3[] = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * Math.PI * 2;
      pts1.push(
        new THREE.Vector3(
          Math.cos(u) * 1.55,
          Math.sin(u * 2) * 0.24 + 0.04,
          Math.sin(u) * 1.08
        )
      );
      pts2.push(
        new THREE.Vector3(
          Math.cos(u + 0.7) * 1.38,
          Math.cos(u * 2) * 0.22 - 0.14,
          Math.sin(u + 0.7) * 0.94
        )
      );
    }
    const curve1 = new THREE.CatmullRomCurve3(pts1, true);
    const curve2 = new THREE.CatmullRomCurve3(pts2, true);
    return {
      primaryTubeGeo: new THREE.TubeGeometry(curve1, 128, 0.011, 12, true),
      secondaryTubeGeo: new THREE.TubeGeometry(curve2, 128, 0.008, 12, true),
    };
  }, []);

  // Refined subtle orbital bokeh motes along the spline
  const ribbon = useMemo(() => {
    const count = 72;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cCyan = new THREE.Color(rimColor);
    const cMagenta = new THREE.Color(accentColor);

    for (let i = 0; i < count; i++) {
      const c = i % 3 === 0 ? cMagenta : cCyan;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { count, positions, colors };
  }, [rimColor, accentColor]);

  useFrame((state) => {
    if (!visible) return;
    const t = state.clock.elapsedTime;

    if (cameraGroupRef.current && !reducedMotion) {
      cameraGroupRef.current.rotation.y = -0.34 + Math.sin(t * 0.55) * 0.2;
      cameraGroupRef.current.rotation.x = 0.07 + Math.cos(t * 0.42) * 0.035;
    }

    if (orbitGroupRef.current && !reducedMotion) {
      orbitGroupRef.current.rotation.y = t * 0.22;
      orbitGroupRef.current.rotation.z = Math.sin(t * 0.3) * 0.06;
    }

    if (ribbonRef.current) {
      const attr = ribbonRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < ribbon.count; i++) {
        const u = i / ribbon.count;
        const phase = u * Math.PI * 2 + t * 0.45;
        const r = 1.48 + Math.sin(u * Math.PI * 4 + t * 0.9) * 0.14;
        const x = Math.cos(phase) * r;
        const y = Math.sin(u * Math.PI * 4 - t * 0.8) * 0.26 - 0.04;
        const z = Math.sin(phase) * r * 0.72;
        attr.setXYZ(i, x, y, z);
      }
      attr.needsUpdate = true;
    }
  });

  if (!visible) return null;

  const rimGlow = Math.min(2.0, 1.15 * intensity);

  return (
    <group position={[0, -0.26, 0.25]}>
      <Float
        speed={reducedMotion ? 0 : 1.5}
        rotationIntensity={reducedMotion ? 0 : 0.08}
        floatIntensity={reducedMotion ? 0 : 0.22}
      >
        <group ref={cameraGroupRef} scale={0.96}>
          {/* Main Camera Chassis — Smooth Tactile Matte Elastomer / Leatherette */}
          <RoundedBox args={[1.66, 1.06, 0.66]} radius={0.11} smoothness={8} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#19202b"
              map={gripTex.map}
              bumpMap={gripTex.bumpMap}
              bumpScale={0.011}
              roughnessMap={gripTex.roughnessMap}
              roughness={0.76}
              metalness={0.14}
              sheen={0.32}
              sheenRoughness={0.68}
              sheenColor="#475569"
              envMapIntensity={0.95}
            />
          </RoundedBox>

          {/* Machined Brushed Anodized Titanium Top Deck Plate */}
          <RoundedBox
            args={[1.62, 0.13, 0.64]}
            radius={0.045}
            smoothness={6}
            position={[0, 0.51, 0]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#2b3444"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.004}
              roughnessMap={metalTex.roughnessMap}
              roughness={0.28}
              metalness={0.86}
              clearcoat={0.4}
              clearcoatRoughness={0.18}
              envMapIntensity={1.45}
            />
          </RoundedBox>

          {/* Satin Baseplate */}
          <RoundedBox
            args={[1.6, 0.07, 0.62]}
            radius={0.025}
            smoothness={4}
            position={[0, -0.52, 0]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#1e2531"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.003}
              roughness={0.32}
              metalness={0.88}
              envMapIntensity={1.2}
            />
          </RoundedBox>

          {/* Sculpted Tactile Leatherette Ergonomic Hand Grip */}
          <RoundedBox
            args={[0.4, 1.01, 0.78]}
            radius={0.12}
            smoothness={8}
            position={[-0.65, -0.02, 0.14]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#151922"
              map={gripTex.map}
              bumpMap={gripTex.bumpMap}
              bumpScale={0.016}
              roughnessMap={gripTex.roughnessMap}
              roughness={0.82}
              metalness={0.08}
              sheen={0.25}
              sheenRoughness={0.75}
            />
          </RoundedBox>

          {/* Glossy Piano-Black Grip Accent Strip + Shutter Button */}
          <RoundedBox
            args={[0.14, 0.24, 0.14]}
            radius={0.04}
            smoothness={6}
            position={[-0.64, 0.48, 0.34]}
            rotation={[-0.32, 0, 0]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#0c1018"
              roughness={0.08}
              metalness={0.35}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={1.6}
            />
          </RoundedBox>
          <mesh position={[-0.64, 0.59, 0.31]} rotation={[-0.32, 0, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.074, 0.055, 32]} />
            <meshPhysicalMaterial
              color="#d1d9e6"
              metalness={0.94}
              roughness={0.12}
              clearcoat={0.6}
              envMapIntensity={1.8}
            />
          </mesh>
          <mesh position={[-0.64, 0.575, 0.315]} rotation={[Math.PI / 2 - 0.32, 0, 0]}>
            <torusGeometry args={[0.074, 0.008, 12, 32]} />
            <meshStandardMaterial
              color={rimColor}
              emissive={rimColor}
              emissiveIntensity={rimGlow * 1.4}
              toneMapped={false}
            />
          </mesh>

          {/* Sculpted Pentaprism & Matte Ceramic Top Cap */}
          <RoundedBox
            args={[0.7, 0.34, 0.64]}
            radius={0.09}
            smoothness={8}
            position={[0.04, 0.64, -0.01]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#1f2634"
              bumpMap={ceramicTex.bumpMap}
              bumpScale={0.0025}
              roughnessMap={ceramicTex.roughnessMap}
              roughness={0.44}
              metalness={0.42}
              clearcoat={0.35}
              clearcoatRoughness={0.18}
              envMapIntensity={1.35}
            />
          </RoundedBox>
          {/* Polished Chrome Hot-Shoe Mount */}
          <RoundedBox args={[0.26, 0.035, 0.24]} radius={0.008} position={[0.04, 0.82, 0]}>
            <meshPhysicalMaterial color="#dce4f0" metalness={0.96} roughness={0.1} envMapIntensity={1.8} />
          </RoundedBox>

          {/* Knurled Mode & Exposure Control Dials */}
          {[-0.56, 0.58].map((xPos, dIdx) => (
            <group key={dIdx} position={[xPos, 0.62, -0.04]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.155, 0.16, 0.12, 48]} />
                <meshPhysicalMaterial
                  color={dIdx === 0 ? '#242c3b' : '#1b222f'}
                  bumpMap={knurlTex.bumpMap}
                  bumpScale={0.014}
                  roughnessMap={knurlTex.roughnessMap}
                  roughness={0.28}
                  metalness={0.9}
                  envMapIntensity={1.5}
                />
              </mesh>
              <mesh position={[0, 0.062, 0]}>
                <cylinderGeometry args={[0.145, 0.145, 0.01, 48]} />
                <meshPhysicalMaterial
                  color="#0e131c"
                  roughness={0.08}
                  clearcoat={1}
                  clearcoatRoughness={0.05}
                  metalness={0.35}
                />
              </mesh>
              <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.156, 0.007, 12, 48]} />
                <meshStandardMaterial
                  color={dIdx === 0 ? rimColor : accentColor}
                  emissive={dIdx === 0 ? rimColor : accentColor}
                  emissiveIntensity={rimGlow * 1.2}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}

          {/* Multi-Stage Cinema Prime Lens Assembly */}
          <group position={[0.11, -0.02, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
            {/* Precision Machined Stainless Mount Collar */}
            <mesh position={[0, -0.14, 0]} castShadow>
              <cylinderGeometry args={[0.535, 0.555, 0.14, 64]} />
              <meshPhysicalMaterial
                color="#cfd9e8"
                bumpMap={metalTex.bumpMap}
                bumpScale={0.003}
                metalness={0.95}
                roughness={0.14}
                clearcoat={0.5}
                envMapIntensity={1.7}
              />
            </mesh>

            {/* Engraved Optical Markings Sleeve */}
            <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.505, 0.515, 0.28, 64]} />
              <meshPhysicalMaterial
                map={lensMarkingTex}
                roughness={0.34}
                metalness={0.62}
                clearcoat={0.25}
                clearcoatRoughness={0.22}
                envMapIntensity={1.3}
              />
            </mesh>

            {/* Knurled Tactile Focus Control Ring */}
            <mesh position={[0, 0.27, 0]} castShadow>
              <cylinderGeometry args={[0.525, 0.525, 0.22, 64]} />
              <meshPhysicalMaterial
                color="#1c2330"
                bumpMap={knurlTex.bumpMap}
                bumpScale={0.018}
                roughnessMap={knurlTex.roughnessMap}
                roughness={0.36}
                metalness={0.82}
                envMapIntensity={1.4}
              />
            </mesh>

            {/* Glossy Piano-Black Front Hood Flange */}
            <mesh position={[0, 0.44, 0]} castShadow>
              <cylinderGeometry args={[0.485, 0.515, 0.14, 64, 1, true]} />
              <meshPhysicalMaterial
                color="#0c1018"
                roughness={0.08}
                metalness={0.4}
                clearcoat={1}
                clearcoatRoughness={0.03}
                side={THREE.DoubleSide}
                envMapIntensity={1.6}
              />
            </mesh>

            {/* Precision Chamfered Front Rim + Subtle Octane Light-Pipe Rings */}
            <mesh position={[0, 0.505, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.485, 0.018, 20, 64]} />
              <meshPhysicalMaterial
                color="#dbe4f2"
                metalness={0.94}
                roughness={0.14}
                clearcoat={0.8}
              />
            </mesh>
            <mesh position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.518, 0.011, 16, 64]} />
              <meshStandardMaterial
                color={rimColor}
                emissive={rimColor}
                emissiveIntensity={rimGlow * 1.45}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.518, 0.008, 16, 64]} />
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={rimGlow * 1.15}
                toneMapped={false}
              />
            </mesh>

            {/* Internal 9-Blade Gunmetal Iris Diaphragm inside the barrel */}
            <group position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh position={[0, 0, -0.03]}>
                <circleGeometry args={[0.44, 48]} />
                <meshStandardMaterial color="#090d16" roughness={0.75} metalness={0.25} />
              </mesh>
              {Array.from({ length: 9 }, (_, idx) => {
                const ang = (idx / 9) * Math.PI * 2;
                return (
                  <mesh
                    key={idx}
                    position={[Math.cos(ang) * 0.25, Math.sin(ang) * 0.25, 0]}
                    rotation={[0, 0, ang + 0.35]}
                  >
                    <boxGeometry args={[0.3, 0.16, 0.012]} />
                    <meshPhysicalMaterial
                      color="#212a3a"
                      bumpMap={metalTex.bumpMap}
                      bumpScale={0.002}
                      roughness={0.34}
                      metalness={0.78}
                    />
                  </mesh>
                );
              })}
            </group>

            {/* Multi-Coated Iridescent Curved Front Optical Element */}
            <mesh position={[0, -0.17, 0]}>
              <sphereGeometry args={[0.72, 64, 32, 0, Math.PI * 2, 0, 0.69]} />
              <meshPhysicalMaterial
                color="#dceeff"
                roughness={0.025}
                metalness={0.02}
                transmission={0.92}
                thickness={0.45}
                ior={1.54}
                iridescence={1}
                iridescenceIOR={1.38}
                iridescenceThicknessRange={[200, 520]}
                clearcoat={1}
                clearcoatRoughness={0.02}
                envMapIntensity={1.9}
                transparent
                opacity={0.46}
              />
            </mesh>
          </group>
        </group>
      </Float>

      {/* Sculpted Glossy/Emissive Cinema 4D Orbital Light-Guide Ribbons */}
      <group ref={orbitGroupRef}>
        <mesh geometry={primaryTubeGeo}>
          <meshPhysicalMaterial
            color={rimColor}
            emissive={rimColor}
            emissiveIntensity={rimGlow * 1.35}
            roughness={0.12}
            clearcoat={1}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={secondaryTubeGeo}>
          <meshPhysicalMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={rimGlow * 1.1}
            roughness={0.14}
            clearcoat={1}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Subtle Orbital Specular Motes */}
      <points ref={ribbonRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={ribbon.count}
            array={ribbon.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={ribbon.count}
            array={ribbon.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.075}
          map={bokehMap}
          vertexColors
          transparent
          opacity={0.58 * Math.min(1.15, intensity)}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
