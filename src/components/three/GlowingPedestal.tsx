import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  getBrushedMetalTextures,
  getStudioCeramicTextures,
} from '../../utils/proceduralTextures';

interface GlowingPedestalProps {
  rimColor: string;
  floorColor?: string;
  showBeam: boolean;
  beamIntensity: number;
  visible: boolean;
}

export function GlowingPedestal({
  rimColor,
  floorColor = '#0c121e',
  showBeam,
  beamIntensity,
  visible,
}: GlowingPedestalProps) {
  const beamRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const ceramicTex = useMemo(() => getStudioCeramicTextures(), []);
  const metalTex = useMemo(() => getBrushedMetalTextures(), []);

  const beamShader = useMemo(
    () => ({
      uniforms: {
        uColor: { value: new THREE.Color(rimColor) },
        uOpacity: { value: 0.14 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float fadeUp = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 2.1);
          float shimmer = 0.92 + 0.08 * sin(vUv.x * 24.0 + uTime * 1.6);
          float alpha = fadeUp * uOpacity * shimmer;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    }),
    [rimColor]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    beamShader.uniforms.uColor.value.set(rimColor);
    beamShader.uniforms.uTime.value = t;
    beamShader.uniforms.uOpacity.value = showBeam ? 0.13 * beamIntensity : 0.03;

    if (ringRef.current) {
      const mat = ringRef.current.material as THREE.MeshPhysicalMaterial;
      mat.emissive.set(rimColor);
      mat.emissiveIntensity = (1.45 + Math.sin(t * 1.8) * 0.16) * Math.max(0.75, beamIntensity);
    }
  });

  if (!visible) return null;

  return (
    <group position={[0, -1.65, -0.25]}>
      {/* Sleek Circular Sculpted Obsidian Turntable Stage Disc */}
      <mesh position={[0, -0.255, 0]} receiveShadow>
        <cylinderGeometry args={[2.08, 2.16, 0.045, 48]} />
        <meshPhysicalMaterial
          color="#111722"
          roughness={0.55}
          metalness={0.22}
          clearcoat={0.25}
        />
      </mesh>

      {/* Glossy Satin-Lacquer Turntable Top Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.226, 0]} receiveShadow>
        <circleGeometry args={[2.02, 48]} />
        <meshPhysicalMaterial
          color={floorColor}
          roughness={0.14}
          metalness={0.32}
          clearcoat={1}
          clearcoatRoughness={0.08}
          ior={1.52}
          envMapIntensity={1.55}
        />
      </mesh>

      {/* Brushed Titanium Turntable Trim Ring (outside reflector radius) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.232, 0]}>
        <torusGeometry args={[2.09, 0.011, 12, 48]} />
        <meshStandardMaterial
          color="#3b475c"
          metalness={0.88}
          roughness={0.24}
        />
      </mesh>

      {/* Lower Sculpted Matte Ceramic Plinth Base */}
      <RoundedBox
        args={[2.76, 0.3, 1.96]}
        radius={0.14}
        smoothness={4}
        position={[0, -0.075, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#131924"
          bumpMap={ceramicTex.bumpMap}
          bumpScale={0.003}
          roughnessMap={ceramicTex.roughnessMap}
          roughness={0.62}
          metalness={0.15}
          sheen={0.25}
          sheenRoughness={0.7}
          envMapIntensity={0.95}
        />
      </RoundedBox>

      {/* Recessed Frosted Polycarbonate Optical Light Diffuser Band */}
      <RoundedBox
        ref={ringRef}
        args={[2.78, 0.044, 1.98]}
        radius={0.014}
        smoothness={6}
        position={[0, 0.035, 0]}
      >
        <meshPhysicalMaterial
          color={rimColor}
          emissive={rimColor}
          emissiveIntensity={1.55}
          roughness={0.2}
          clearcoat={0.8}
          toneMapped={false}
        />
      </RoundedBox>

      {/* Brushed Anodized Titanium Bezel Collar */}
      <RoundedBox
        args={[2.62, 0.08, 1.82]}
        radius={0.028}
        smoothness={6}
        position={[0, 0.105, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#242c3b"
          bumpMap={metalTex.bumpMap}
          bumpScale={0.004}
          roughnessMap={metalTex.roughnessMap}
          roughness={0.26}
          metalness={0.88}
          clearcoat={0.35}
          envMapIntensity={1.4}
        />
      </RoundedBox>

      {/* High-Gloss Piano-Lacquer Display Plate */}
      <RoundedBox
        args={[2.44, 0.04, 1.66]}
        radius={0.014}
        smoothness={6}
        position={[0, 0.15, 0]}
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#0a0e17"
          roughness={0.06}
          metalness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.03}
          ior={1.55}
          envMapIntensity={1.7}
        />
      </RoundedBox>

      {/* Subtle Soft Studio Projection Cone */}
      <mesh ref={beamRef} position={[0, 1.15, 0]}>
        <cylinderGeometry args={[1.36, 0.78, 2.0, 48, 1, true]} />
        <shaderMaterial
          args={[beamShader]}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Soft Specular Light Pool on Glossy Top Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.173, 0]}>
        <circleGeometry args={[0.88, 64]} />
        <meshBasicMaterial
          color={rimColor}
          transparent
          opacity={showBeam ? 0.14 : 0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
