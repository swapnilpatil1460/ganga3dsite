import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, OrbitControls, RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { STUDIO_HOTSPOTS } from '../../data/studioData';
import { StudioHotspot } from '../../types/studio';
import {
  getArtisanBrickTextures,
  getBrushedMetalTextures,
  getCameraGripTextures,
  getOakWoodTextures,
  getSoftboxDiffuserTexture,
  getStudioCeramicTextures,
} from '../../utils/proceduralTextures';

/**
 * Helper computing exact midpoint, length, and quaternion orientation for a
 * cylinder spanning from point A to point B (eliminating floating/inverted legs).
 */
function computeStrutTransform(start: THREE.Vector3, end: THREE.Vector3) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const length = dir.length();
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  return { length, mid, quat };
}

/**
 * Creates a smooth seamless curved seamless-paper backdrop sweep (C4D infinity cove).
 */
function createPaperSweepGeometry(): THREE.BufferGeometry {
  const width = 1.24;
  const segX = 8;
  const segZ = 36;
  const geo = new THREE.PlaneGeometry(width, 2.35, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    let y = 0.012;
    let outZ = z + 0.3;

    if (z < -0.15) {
      const dist = -0.15 - z;
      const radius = 0.42;
      const arcLen = (Math.PI / 2) * radius;
      if (dist <= arcLen) {
        const theta = dist / radius;
        outZ = 0.15 - Math.sin(theta) * radius;
        y = 0.012 + (1 - Math.cos(theta)) * radius;
      } else {
        const straight = dist - arcLen;
        outZ = 0.15 - radius;
        y = 0.012 + radius + straight;
      }
    }
    pos.setXYZ(i, x, y, outZ);
  }
  geo.computeVertexNormals();
  return geo;
}

interface TripodSoftboxProps {
  position: [number, number, number];
  rotationY: number;
  lightColor: string;
  intensity: number;
}

function TripodSoftbox({ position, rotationY, lightColor, intensity }: TripodSoftboxProps) {
  const metalTex = useMemo(() => getBrushedMetalTextures(), []);
  const diffuserTex = useMemo(() => getSoftboxDiffuserTexture(), []);

  const legs = useMemo(() => {
    const hub = new THREE.Vector3(0, 0.34, 0);
    return [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang) => {
      const foot = new THREE.Vector3(Math.cos(ang) * 0.22, 0, Math.sin(ang) * 0.22);
      return { foot, ...computeStrutTransform(hub, foot) };
    });
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Central Hub Collar */}
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.028, 0.03, 0.05, 16]} />
        <meshPhysicalMaterial color="#111622" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Three Precision Angled Tripod Legs Meeting the Floor */}
      {legs.map((leg, i) => (
        <group key={i}>
          <mesh position={leg.mid} quaternion={leg.quat} castShadow>
            <cylinderGeometry args={[0.012, 0.012, leg.length, 12]} />
            <meshPhysicalMaterial
              color="#242c3b"
              bumpMap={metalTex.bumpMap}
              bumpScale={0.002}
              metalness={0.86}
              roughness={0.26}
            />
          </mesh>
          <mesh position={[leg.foot.x, 0.012, leg.foot.z]}>
            <cylinderGeometry args={[0.018, 0.02, 0.024, 12]} />
            <meshStandardMaterial color="#0b0f17" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Vertical C-stand pole */}
      <mesh position={[0, 0.68, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.019, 0.94, 16]} />
        <meshPhysicalMaterial
          color="#161d28"
          bumpMap={metalTex.bumpMap}
          bumpScale={0.002}
          metalness={0.9}
          roughness={0.22}
          clearcoat={0.3}
        />
      </mesh>

      {/* Tactile Softbox Housing + Ripstop Diffuser Face */}
      <group position={[0, 1.13, 0.05]} rotation={[0.2, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.08, 0.22, 4]} />
          <meshPhysicalMaterial color="#121824" roughness={0.68} metalness={0.18} sheen={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.115]}>
          <planeGeometry args={[0.38, 0.38]} />
          <meshStandardMaterial
            map={diffuserTex}
            color="#ffffff"
            emissive={lightColor}
            emissiveMap={diffuserTex}
            emissiveIntensity={1.15 * intensity}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

interface CameraTripodProps {
  position: [number, number, number];
  rotationY: number;
}

function CameraTripod({ position, rotationY }: CameraTripodProps) {
  const metalTex = useMemo(() => getBrushedMetalTextures(), []);
  const gripTex = useMemo(() => getCameraGripTextures(), []);

  const legs = useMemo(() => {
    const hub = new THREE.Vector3(0, 0.5, 0);
    return [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang) => {
      const foot = new THREE.Vector3(Math.cos(ang) * 0.2, 0, Math.sin(ang) * 0.2);
      return { foot, ...computeStrutTransform(hub, foot) };
    });
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Three Carbon/Aluminum Legs Meeting Hub at y=0.5 */}
      {legs.map((leg, i) => (
        <group key={i}>
          <mesh position={leg.mid} quaternion={leg.quat} castShadow>
            <cylinderGeometry args={[0.011, 0.01, leg.length, 12]} />
            <meshPhysicalMaterial
              color="#222b3a"
              bumpMap={metalTex.bumpMap}
              metalness={0.86}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[leg.foot.x, 0.01, leg.foot.z]}>
            <cylinderGeometry args={[0.015, 0.018, 0.02, 12]} />
            <meshStandardMaterial color="#0b0f17" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Geared Tripod Hub & Center Column */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.055, 16]} />
        <meshPhysicalMaterial color="#141a24" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.57, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.02, 0.12, 16]} />
        <meshPhysicalMaterial color="#10151f" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Tactile Matte Mini Camera Body + Glossy Prime Lens Mounted Flush on Head */}
      <group position={[0, 0.65, 0]}>
        <RoundedBox args={[0.15, 0.1, 0.09]} radius={0.018} smoothness={4} castShadow>
          <meshPhysicalMaterial
            color="#151b26"
            map={gripTex.map}
            bumpMap={gripTex.bumpMap}
            bumpScale={0.006}
            roughness={0.72}
            metalness={0.25}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.04, 0.11, 24]} />
          <meshPhysicalMaterial
            color="#0b1019"
            roughness={0.14}
            metalness={0.78}
            clearcoat={0.8}
          />
        </mesh>
      </group>
    </group>
  );
}

interface VirtualStudioRoomProps {
  visible: boolean;
  keyColor: string;
  rimColor: string;
  accentColor: string;
  intensity: number;
  selectedHotspot: StudioHotspot | null;
  onSelectHotspot: (hotspot: StudioHotspot | null) => void;
  reducedMotion: boolean;
}

export function VirtualStudioRoom({
  visible,
  keyColor,
  rimColor,
  accentColor,
  intensity,
  selectedHotspot,
  onSelectHotspot,
  reducedMotion,
}: VirtualStudioRoomProps) {
  const roomRef = useRef<THREE.Group>(null);
  const woodTex = useMemo(() => getOakWoodTextures(), []);
  const brickTex = useMemo(() => getArtisanBrickTextures(), []);
  const ceramicTex = useMemo(() => getStudioCeramicTextures(), []);
  const metalTex = useMemo(() => getBrushedMetalTextures(), []);
  const paperSweepGeo = useMemo(() => createPaperSweepGeometry(), []);

  const base = import.meta.env.BASE_URL;
  const wallPrints = useTexture([
    `${base}images/gallery-neon-portrait.jpg`,
    `${base}images/gallery-milkyway.jpg`,
    `${base}images/gallery-waterfall.jpg`,
    `${base}images/gallery-city-night.jpg`,
  ]);

  useFrame((state) => {
    if (!roomRef.current || !visible || reducedMotion) return;
    const t = state.clock.elapsedTime;
    roomRef.current.position.y = -0.56 + Math.sin(t * 0.85) * 0.025;
  });

  if (!visible) return null;

  return (
    <group>
      <OrbitControls
        enablePan={false}
        minDistance={3.2}
        maxDistance={7.5}
        minPolarAngle={0.62}
        maxPolarAngle={1.52}
        enableDamping
        dampingFactor={0.06}
      />

      {/* Isometric 3D cutaway studio diorama sculpted like a Cinema 4D architectural render */}
      <group ref={roomRef} position={[0, -0.56, 0]} rotation={[0.08, -Math.PI / 4, 0]} scale={0.98}>
        {/* Satin Oak Hardwood Floor Slab */}
        <RoundedBox
          args={[2.94, 0.1, 2.94]}
          radius={0.03}
          smoothness={4}
          position={[0, -0.01, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            map={woodTex.map}
            bumpMap={woodTex.bumpMap}
            bumpScale={0.008}
            roughnessMap={woodTex.roughnessMap}
            roughness={0.54}
            metalness={0.06}
            clearcoat={0.22}
            clearcoatRoughness={0.34}
          />
        </RoundedBox>

        {/* Recessed Frosted Neon Cutaway Perimeter Light-Pipe Trim */}
        <RoundedBox args={[2.96, 0.036, 0.032]} radius={0.014} position={[0, -0.025, 1.475]}>
          <meshPhysicalMaterial
            color={rimColor}
            emissive={rimColor}
            emissiveIntensity={1.55}
            roughness={0.2}
            clearcoat={0.8}
            toneMapped={false}
          />
        </RoundedBox>
        <RoundedBox args={[0.032, 0.036, 2.96]} radius={0.014} position={[1.475, -0.025, 0]}>
          <meshPhysicalMaterial
            color={rimColor}
            emissive={rimColor}
            emissiveIntensity={1.55}
            roughness={0.2}
            clearcoat={0.8}
            toneMapped={false}
          />
        </RoundedBox>

        {/* Left Back Smooth Matte Acoustic Studio Wall */}
        <RoundedBox
          args={[0.1, 1.84, 2.94]}
          radius={0.025}
          smoothness={4}
          position={[-1.42, 0.92, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#1c2432"
            bumpMap={ceramicTex.bumpMap}
            bumpScale={0.003}
            roughnessMap={ceramicTex.roughnessMap}
            roughness={0.84}
            metalness={0.04}
            sheen={0.2}
            sheenRoughness={0.78}
          />
        </RoundedBox>

        {/* Right Back Exposed Artisan Brick Wall */}
        <RoundedBox
          args={[2.94, 1.84, 0.1]}
          radius={0.025}
          smoothness={4}
          position={[0, 0.92, -1.42]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            map={brickTex.map}
            bumpMap={brickTex.bumpMap}
            bumpScale={0.018}
            roughnessMap={brickTex.roughnessMap}
            roughness={0.88}
            metalness={0.02}
          />
        </RoundedBox>

        {/* Cutaway Ceiling Rim & Brushed Metal Overhead Track Lighting */}
        <RoundedBox args={[1.52, 0.07, 1.52]} radius={0.02} position={[-0.71, 1.83, -0.71]} castShadow>
          <meshPhysicalMaterial color="#121824" roughness={0.62} metalness={0.25} />
        </RoundedBox>
        <mesh position={[-0.65, 1.76, -0.15]} castShadow>
          <boxGeometry args={[1.22, 0.03, 0.04]} />
          <meshPhysicalMaterial color="#171e2b" bumpMap={metalTex.bumpMap} metalness={0.88} roughness={0.25} />
        </mesh>
        <mesh position={[0.15, 1.76, -0.75]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <boxGeometry args={[1.12, 0.03, 0.04]} />
          <meshPhysicalMaterial color="#171e2b" bumpMap={metalTex.bumpMap} metalness={0.88} roughness={0.25} />
        </mesh>
        {[-0.95, -0.55, -0.25].map((x, idx) => (
          <group key={idx} position={[x, 1.69, -0.15]}>
            <mesh rotation={[0.45, 0.2, 0]} castShadow>
              <cylinderGeometry args={[0.034, 0.042, 0.1, 16]} />
              <meshPhysicalMaterial color="#141a26" metalness={0.85} roughness={0.22} clearcoat={0.4} />
            </mesh>
            <mesh position={[0, -0.05, 0.02]}>
              <sphereGeometry args={[0.024, 16, 16]} />
              <meshStandardMaterial
                color="#fff"
                emissive={keyColor}
                emissiveIntensity={1.6 * intensity}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Seamless Curved Matte Cyclorama Paper Sweep + Grounded Stand Posts */}
        <group position={[0.52, 0.04, -0.78]}>
          {/* Top crossbar mounted flush with the top of the seamless paper roll */}
          <mesh position={[0, 0.89, -0.27]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 1.32, 16]} />
            <meshPhysicalMaterial color="#475569" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Left & Right backdrop vertical stanchions */}
          {[-0.64, 0.64].map((xPost, idx) => (
            <mesh key={idx} position={[xPost, 0.45, -0.27]} castShadow>
              <cylinderGeometry args={[0.016, 0.02, 0.9, 12]} />
              <meshPhysicalMaterial color="#2a3444" metalness={0.88} roughness={0.25} />
            </mesh>
          ))}
          <mesh geometry={paperSweepGeo} castShadow receiveShadow>
            <meshStandardMaterial
              color="#c8d1dc"
              bumpMap={ceramicTex.bumpMap}
              bumpScale={0.0014}
              roughness={0.86}
              metalness={0.0}
              envMapIntensity={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Framed Gallery Portraits on Left Matte Wall */}
        {[-0.72, -0.08, 0.56].map((zPos, i) => (
          <group key={i} position={[-1.35, 0.96, zPos]} rotation={[0, Math.PI / 2, 0]}>
            <RoundedBox args={[0.44, 0.58, 0.036]} radius={0.01} castShadow>
              <meshPhysicalMaterial
                color="#0d121c"
                bumpMap={metalTex.bumpMap}
                roughness={0.28}
                metalness={0.78}
                clearcoat={0.5}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[0.35, 0.48]} />
              <meshPhysicalMaterial
                map={wallPrints[i]}
                roughness={0.14}
                clearcoat={1}
                clearcoatRoughness={0.06}
                emissive="#ffffff"
                emissiveMap={wallPrints[i]}
                emissiveIntensity={0.12}
              />
            </mesh>
          </group>
        ))}

        {/* Framed Wide Print on Brick Wall (positioned cleanly above & left of paper backdrop) */}
        <group position={[-0.56, 1.16, -1.35]}>
          <RoundedBox args={[0.74, 0.5, 0.036]} radius={0.01} castShadow>
            <meshPhysicalMaterial
              color="#0d121c"
              bumpMap={metalTex.bumpMap}
              roughness={0.28}
              metalness={0.78}
              clearcoat={0.5}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.64, 0.4]} />
            <meshPhysicalMaterial
              map={wallPrints[3]}
              roughness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.06}
              emissive="#ffffff"
              emissiveMap={wallPrints[3]}
              emissiveIntensity={0.12}
            />
          </mesh>
        </group>

        {/* Dual Softbox Strobe Rigs (grounded at floor top y=0.04) */}
        <TripodSoftbox
          position={[-0.78, 0.04, 0.25]}
          rotationY={0.85}
          lightColor={keyColor}
          intensity={intensity}
        />
        <TripodSoftbox
          position={[1.08, 0.04, 0.42]}
          rotationY={-0.75}
          lightColor={accentColor}
          intensity={intensity}
        />

        {/* Dual Camera Rigs on Tripods */}
        <CameraTripod position={[-0.12, 0.04, 0.72]} rotationY={2.7} />
        <CameraTripod position={[0.45, 0.04, 0.68]} rotationY={3.0} />

        {/* Tactile Turned-Oak Studio Stool */}
        <group position={[-0.85, 0.04, 0.92]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.135, 0.13, 0.038, 32]} />
            <meshPhysicalMaterial
              map={woodTex.map}
              bumpMap={woodTex.bumpMap}
              bumpScale={0.006}
              roughness={0.48}
              clearcoat={0.35}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.042, 0.28, 16]} />
            <meshPhysicalMaterial color="#1f2735" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.095, 0.008, 12, 32]} />
            <meshPhysicalMaterial color="#cbd5e1" metalness={0.95} roughness={0.14} />
          </mesh>
        </group>

        {/* Calibrated Internal Studio Spotlights (soft falloff without blowing out paper sweep) */}
        <pointLight position={[-0.1, 1.45, 0.25]} color={keyColor} intensity={1.35 * intensity} distance={5.5} decay={2} />
        <pointLight position={[0.6, 1.15, 0.45]} color={accentColor} intensity={0.95 * intensity} distance={4.5} decay={2} />

        {/* Clickable Interactive 3D Hotspots */}
        {STUDIO_HOTSPOTS.map((spot) => {
          const isSelected = selectedHotspot?.id === spot.id;
          return (
            <group key={spot.id} position={spot.position}>
              <Html center distanceFactor={6} zIndexRange={[20, 0]}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectHotspot(isSelected ? null : spot);
                  }}
                  aria-label={`Inspect ${spot.title}`}
                  className={`group relative flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 ${
                    isSelected
                      ? 'scale-110 border-cyan-200 bg-cyan-400/90 text-slate-950 shadow-[0_0_20px_rgba(56,232,255,0.95)]'
                      : 'border-cyan-300/75 bg-slate-950/75 text-cyan-200 hover:scale-110 hover:bg-cyan-400/30 shadow-[0_0_12px_rgba(56,232,255,0.5)]'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  <span className="pointer-events-none absolute -top-7 whitespace-nowrap rounded-full border border-cyan-300/35 bg-slate-950/85 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-cyan-100 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                    {spot.title}
                  </span>
                </button>
              </Html>
            </group>
          );
        })}
      </group>
    </group>
  );
}
