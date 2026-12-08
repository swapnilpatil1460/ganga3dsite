import {
  forwardRef,
  Suspense,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { EffectComposer as EffectComposerImpl, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import {
  LightingPreset,
  RenderQualityMode,
  StudioHotspot,
  StudioView,
} from '../../types/studio';
import { AmbientParticles } from './AmbientParticles';
import { CameraLensIntro } from './CameraLensIntro';
import { GlowingPedestal } from './GlowingPedestal';
import { HoloCameraStage } from './HoloCameraStage';
import { StudioEnvironmentRig } from './StudioEnvironmentRig';
import { VirtualStudioRoom } from './VirtualStudioRoom';

export interface StudioCanvasHandle {
  export4KRender: () => Promise<{ width: number; height: number }>;
}

interface CameraRigProps {
  introActive: boolean;
  view: StudioView;
  reducedMotion: boolean;
}

function CameraParallaxRig({ introActive, view, reducedMotion }: CameraRigProps) {
  const { camera, pointer } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    // Do not fight OrbitControls during active 3D Virtual Tour
    if (view === 'tour' && !introActive) return;

    const dt = Math.min(delta, 0.05);
    const parallaxX = reducedMotion ? 0 : pointer.x * 0.34;
    const parallaxY = reducedMotion ? 0 : pointer.y * 0.18;

    const desiredPos = introActive
      ? targetVec.set(parallaxX * 0.25, 0.08 + parallaxY * 0.15, 5.2)
      : targetVec.set(parallaxX, 0.16 + parallaxY, 5.45);

    camera.position.lerp(desiredPos, 1 - Math.exp(-dt * 4.5));
    camera.lookAt(0, -0.18, 0);
  });

  return null;
}

interface RenderBridgeProps {
  composerRef: React.MutableRefObject<EffectComposerImpl | null>;
  bridgeRef: React.MutableRefObject<StudioCanvasHandle | null>;
}

function RenderExportBridge({ composerRef, bridgeRef }: RenderBridgeProps) {
  const { gl, camera, size, scene } = useThree();

  useImperativeHandle(
    bridgeRef,
    () => ({
      export4KRender: async () => {
        const targetW = 3840;
        const targetH = 2160;
        const prevW = size.width;
        const prevH = size.height;
        const prevDpr = gl.getPixelRatio();
        const perspCam = camera as THREE.PerspectiveCamera;
        const prevAspect = perspCam.aspect;

        try {
          gl.setPixelRatio(1);
          gl.setSize(targetW, targetH, false);
          if (perspCam.isPerspectiveCamera) {
            perspCam.aspect = targetW / targetH;
            perspCam.updateProjectionMatrix();
          }

          if (composerRef.current) {
            composerRef.current.setSize(targetW, targetH);
            composerRef.current.render(0.016);
          } else {
            gl.render(scene, camera);
          }

          const outW = gl.domElement.width;
          const outH = gl.domElement.height;
          const dataUrl = gl.domElement.toDataURL('image/png');

          const link = document.createElement('a');
          link.download = `ganga-photo-studio-4k-${Date.now()}.png`;
          link.href = dataUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          return { width: outW, height: outH };
        } finally {
          gl.setPixelRatio(prevDpr);
          gl.setSize(prevW, prevH, false);
          if (perspCam.isPerspectiveCamera) {
            perspCam.aspect = prevAspect;
            perspCam.updateProjectionMatrix();
          }
          if (composerRef.current) {
            composerRef.current.setSize(prevW, prevH);
          }
        }
      },
    }),
    [gl, camera, size, scene, composerRef]
  );

  return null;
}

interface StudioCanvasProps {
  introActive: boolean;
  onIntroComplete: () => void;
  view: StudioView;
  preset: LightingPreset;
  exposureSlider: number;
  burstKey: number;
  selectedHotspot: StudioHotspot | null;
  onSelectHotspot: (spot: StudioHotspot | null) => void;
  reducedMotion: boolean;
  dofEnabled: boolean;
  renderQuality: RenderQualityMode;
}

export const StudioCanvas = forwardRef<StudioCanvasHandle, StudioCanvasProps>(function StudioCanvas(
  {
    introActive,
    onIntroComplete,
    view,
    preset,
    exposureSlider,
    burstKey,
    selectedHotspot,
    onSelectHotspot,
    reducedMotion,
    dofEnabled,
    renderQuality,
  },
  ref
) {
  const [webglReady, setWebglReady] = useState(true);
  const composerRef = useRef<EffectComposerImpl | null>(null);
  const bridgeRef = useRef<StudioCanvasHandle | null>(null);

  const intensity = 0.55 + (exposureSlider / 1000) * 0.85;
  const chromaOffset = useMemo(() => new THREE.Vector2(0.00028, 0.00028), []);
  const dofTarget = useMemo<[number, number, number]>(
    () => (view === 'tour' ? [0, -0.35, 0] : [0, -0.22, 0.25]),
    [view]
  );

  useImperativeHandle(
    ref,
    () => ({
      export4KRender: async () => {
        if (!bridgeRef.current) {
          throw new Error('3D renderer not initialized yet');
        }
        return bridgeRef.current.export4KRender();
      },
    }),
    []
  );

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) {
    return (
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_40%,#0e2238_0%,#05080f_70%)]" />
    );
  }

  const isUltra = renderQuality === 'octane-ultra';

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={isUltra ? [1, 1.75] : [1, 1.25]}
        shadows="soft"
        camera={{ position: [0, 0.16, 5.45], fov: 40, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          preserveDrawingBuffer: true,
        }}
      >
        <StudioEnvironmentRig
          preset={preset}
          intensity={intensity}
          shadowKey={view}
          showCyclorama
        />

        <Suspense fallback={null}>
          <RenderExportBridge composerRef={composerRef} bridgeRef={bridgeRef} />
          <CameraParallaxRig introActive={introActive} view={view} reducedMotion={reducedMotion} />

          <AmbientParticles
            accentColor={preset.rimColor}
            intensity={intensity}
            burstKey={burstKey}
            reducedMotion={reducedMotion}
          />

          <CameraLensIntro
            active={introActive}
            onComplete={onIntroComplete}
            reducedMotion={reducedMotion}
          />

          <GlowingPedestal
            rimColor={preset.rimColor}
            floorColor={preset.floorColor}
            showBeam={view === 'home' || view === 'gallery'}
            beamIntensity={intensity}
            visible={!introActive}
          />

          <HoloCameraStage
            visible={!introActive && view === 'home'}
            rimColor={preset.rimColor}
            accentColor={preset.accentColor}
            intensity={intensity}
            reducedMotion={reducedMotion}
          />

          <VirtualStudioRoom
            visible={!introActive && view === 'tour'}
            keyColor={preset.keyColor}
            rimColor={preset.rimColor}
            accentColor={preset.accentColor}
            intensity={intensity}
            selectedHotspot={selectedHotspot}
            onSelectHotspot={onSelectHotspot}
            reducedMotion={reducedMotion}
          />

          <EffectComposer ref={composerRef} depthBuffer multisampling={0}>
            {isUltra ? (
              <N8AO
                halfRes
                aoRadius={0.58}
                intensity={1.75}
                distanceFalloff={0.85}
                quality="medium"
                aoSamples={8}
                denoiseSamples={4}
                color={preset.isLightBackdrop ? '#1e293b' : '#02050d'}
              />
            ) : (
              <></>
            )}
            {dofEnabled && !introActive ? (
              <DepthOfField
                target={dofTarget}
                focusRange={3.4}
                bokehScale={1.85}
                resolutionScale={isUltra ? 0.7 : 0.5}
              />
            ) : (
              <></>
            )}
            <Bloom
              luminanceThreshold={0.94}
              mipmapBlur
              radius={0.62}
              intensity={preset.bloomIntensity * intensity}
            />
            {isUltra ? (
              <ChromaticAberration
                offset={chromaOffset}
                radialModulation
                modulationOffset={0.28}
              />
            ) : (
              <></>
            )}
            <Vignette offset={0.28} darkness={preset.isLightBackdrop ? 0.22 : 0.4} />
            <ToneMapping mode={ToneMappingMode.AGX} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
});
