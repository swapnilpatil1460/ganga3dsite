import { useMemo } from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { LightingPreset } from '../../types/studio';

interface StudioEnvironmentRigProps {
  preset: LightingPreset;
  intensity: number;
  shadowKey?: string;
  showCyclorama?: boolean;
}

/**
 * Soft-edged studio softbox falloff map for Lightformers so curved glass
 * reflects creamy photographic softboxes without hard polygonal corners.
 */
function createSoftboxGradientMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.49);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.85, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Seamless Cinema 4D infinity cyclorama geometry extending smoothly up past
 * the top frustum edge so no horizon or top cutoff ever appears.
 */
function createCycloramaGeometry(): THREE.BufferGeometry {
  const width = 46;
  const segX = 28;
  const segZ = 64;
  const geo = new THREE.PlaneGeometry(width, 32, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i); // -16 .. +16

    let y = -1.92;
    let mappedZ = z;
    if (z < -2.4) {
      const dist = -2.4 - z; // 0 .. 13.6
      const radius = 5.2;
      const arcLen = (Math.PI / 2) * radius;
      if (dist <= arcLen) {
        const theta = dist / radius;
        mappedZ = -2.4 - Math.sin(theta) * radius;
        y = -1.92 + (1 - Math.cos(theta)) * radius;
      } else {
        const straight = dist - arcLen;
        mappedZ = -2.4 - radius;
        y = -1.92 + radius + straight * 1.4;
      }
    }

    const edgeFactor = Math.max(0, (Math.abs(x) - 8) / 14);
    const zWrap = z < -1.5 ? edgeFactor * edgeFactor * 1.6 : 0;
    pos.setXYZ(i, x, y, mappedZ + zWrap);
  }
  geo.computeVertexNormals();
  return geo;
}

export function StudioEnvironmentRig({
  preset,
  intensity,
  shadowKey = 'home',
  showCyclorama = true,
}: StudioEnvironmentRigProps) {
  const cycloramaGeo = useMemo(() => createCycloramaGeometry(), []);
  const softboxMap = useMemo(() => createSoftboxGradientMap(), []);

  const lightScale = preset.isLightBackdrop ? 0.52 : 1.0;

  return (
    <>
      <color attach="background" args={[preset.backdropColor]} />
      <fog attach="fog" args={[preset.backdropColor, 11.5, 25]} />

      {/* Virtual Studio HDRI Softbox Dome for Creamy Octane Reflections */}
      <Environment
        key={preset.id}
        resolution={256}
        frames={1}
        environmentIntensity={preset.envIntensity * intensity}
      >
        <color attach="background" args={[preset.backdropColor]} />

        {/* Large Diffused Overhead Octabox */}
        <Lightformer
          form="rect"
          map={softboxMap}
          intensity={2.4 * lightScale}
          color={preset.keyColor}
          position={[0, 6.4, 1.8]}
          rotation={[Math.PI / 2.25, 0, 0]}
          scale={[11, 7, 1]}
        />

        {/* Soft Front-Right Fill Softbox */}
        <Lightformer
          form="rect"
          map={softboxMap}
          intensity={0.95 * lightScale}
          color="#f8fafc"
          position={[5.2, 1.5, 5.2]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[5.5, 4.5, 1]}
        />

        {/* Vibrant Left Studio Rim Strip */}
        <Lightformer
          form="rect"
          map={softboxMap}
          intensity={4.2}
          color={preset.rimColor}
          position={[-5.8, 1.8, -2.2]}
          rotation={[0, Math.PI / 2.8, 0]}
          scale={[2.6, 8.2, 1]}
        />

        {/* Vibrant Right Counter-Rim Kicker Strip */}
        <Lightformer
          form="rect"
          map={softboxMap}
          intensity={3.8}
          color={preset.accentColor}
          position={[5.8, 1.9, -2.0]}
          rotation={[0, -Math.PI / 2.8, 0]}
          scale={[2.4, 7.8, 1]}
        />

        {/* Rear Top Halo Ring Lightformer */}
        <Lightformer
          form="ring"
          intensity={1.8 * lightScale}
          color={preset.rimColor}
          position={[0, 4.0, -5.4]}
          scale={[4.8, 4.8, 1]}
        />

        {/* Subtle Studio Floor Bounce Card */}
        <Lightformer
          form="circle"
          intensity={0.65 * lightScale}
          color={preset.floorColor}
          position={[0, -4.5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />
      </Environment>

      {/* Soft Global Illumination Bounce */}
      <hemisphereLight
        args={[preset.keyColor, preset.floorColor, preset.ambientIntensity * 1.15 * intensity]}
      />

      {/* Primary Soft Overhead Studio Key Light (1024x1024 for fast shadow updates) */}
      <directionalLight
        position={[3.8, 6.8, 4.5]}
        intensity={1.45 * lightScale * intensity}
        color={preset.keyColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={22}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-bias={-0.00025}
        shadow-normalBias={0.024}
        shadow-radius={4}
      />

      {/* Left Vibrant Studio Rim Light */}
      <spotLight
        position={[-3.8, 2.3, -1.6]}
        angle={0.46}
        penumbra={0.9}
        intensity={18 * intensity}
        distance={14}
        decay={1.8}
        color={preset.rimColor}
      />

      {/* Right Vibrant Counter-Rim / Kicker Light */}
      <spotLight
        position={[3.8, 2.1, -1.5]}
        angle={0.46}
        penumbra={0.9}
        intensity={15 * intensity}
        distance={14}
        decay={1.8}
        color={preset.accentColor}
      />

      {/* Subtle High Front Key Fill (kept high & soft so cyclorama wall stays glare-free) */}
      <pointLight
        position={[0.6, 2.6, 5.2]}
        intensity={0.95 * lightScale * intensity}
        distance={11}
        decay={2}
        color={preset.keyColor}
      />

      {/* Seamless Velvety Matte Infinity Studio Cyclorama */}
      {showCyclorama && (
        <mesh geometry={cycloramaGeo} receiveShadow>
          <meshStandardMaterial
            color={preset.floorColor}
            roughness={0.98}
            metalness={0.0}
            envMapIntensity={preset.isLightBackdrop ? 0.22 : 0.28}
          />
        </mesh>
      )}

      {/* Baked Soft GI Contact Shadows (re-bakes only when view or preset changes) */}
      <ContactShadows
        key={`${shadowKey}-${preset.id}`}
        frames={1}
        smooth={false}
        position={[0, -1.9, -0.25]}
        opacity={preset.isLightBackdrop ? 0.42 : 0.65}
        scale={11.5}
        blur={2.2}
        far={4.2}
        resolution={256}
        color={preset.isLightBackdrop ? '#1e293b' : '#02050c'}
      />
    </>
  );
}
