import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useTexture } from '@react-three/drei';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';

const CUSTOM_MODEL_PATH = '/models/custom/Rig.fbx';

function normalizeBoneName(name: string): string {
  return name.replace(/^mixamorig:?/i, '').replace(/[_:\s]/g, '').toLowerCase();
}

function aimBoneAt(bone: THREE.Object3D, childBone: THREE.Object3D, targetWorldPos: THREE.Vector3) {
  bone.updateWorldMatrix(true, false);
  childBone.updateWorldMatrix(true, false);

  const origin = new THREE.Vector3();
  const childPos = new THREE.Vector3();
  bone.getWorldPosition(origin);
  childBone.getWorldPosition(childPos);

  const currentDir = childPos.clone().sub(origin).normalize();
  const targetDir = targetWorldPos.clone().sub(origin).normalize();
  if (currentDir.lengthSq() < 1e-6 || targetDir.lengthSq() < 1e-6) return;

  const deltaWorldQuat = new THREE.Quaternion().setFromUnitVectors(currentDir, targetDir);
  const currentWorldQuat = new THREE.Quaternion();
  bone.getWorldQuaternion(currentWorldQuat);

  const desiredWorldQuat = deltaWorldQuat.multiply(currentWorldQuat);
  const parentWorldQuat = new THREE.Quaternion();
  if (bone.parent) {
    bone.parent.getWorldQuaternion(parentWorldQuat);
  }
  bone.quaternion.copy(parentWorldQuat.invert().multiply(desiredWorldQuat));
  bone.updateMatrixWorld(true);
}

class CharacterErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export interface MotionSyncPayload {
  breatheY: number;
  shiftX: number;
  shiftY: number;
}

interface CustomMascotRigProps {
  reducedMotion: boolean;
  variant: 'hero' | 'room';
  accentColor: string;
  onMotionFrame?: (m: MotionSyncPayload) => void;
}

/**
 * Shared global pointer tracker so head look-at, breathing, and the held HTML
 * player box move smoothly together even while interacting with the player.
 */
function useGlobalPointer(reducedMotion: boolean) {
  const pointerRef = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);
  return pointerRef;
}

/**
 * Renders the user's custom stylized 3D mascot (`/models/custom/Rig.fbx`) with:
 *  - Soft velvety Pixar-matte PBR tuning (FrontSide, linear normal/roughness/metalness,
 *    subtle normalScale 0.28, zero forehead dark blotches or glossy plastic hair).
 *  - Arms tucked cleanly IN behind the player frame so zero duplicate 3D hands stick out
 *    sideways behind the front gripping fingers.
 *  - Unified breathing + subtle pointer parallax streamed via `onMotionFrame` so the
 *    mascot, player frame, and holding hands ALWAYS move smoothly together as one object.
 */
function CustomMascotBehindRig({
  reducedMotion,
  variant,
  accentColor,
  onMotionFrame,
}: CustomMascotRigProps) {
  const fbx = useLoader(FBXLoader, CUSTOM_MODEL_PATH);
  const [baseMap, normalMap, roughnessMap] = useTexture([
    '/models/custom/base.webp',
    '/models/custom/normal.webp',
    '/models/custom/roughness.webp',
  ]);

  const outerRef = useRef<THREE.Group>(null);
  const headBoneRef = useRef<THREE.Object3D | null>(null);
  const spineBoneRef = useRef<THREE.Object3D | null>(null);
  const baseHeadRot = useRef<{ x: number; y: number } | null>(null);
  const baseSpineRot = useRef<number | null>(null);
  const pointerRef = useGlobalPointer(reducedMotion);
  const smoothPtr = useRef({ x: 0, y: 0 });
  const baseY = variant === 'hero' ? -0.62 : -0.48;

  const cloned = useMemo(() => skeletonClone(fbx), [fbx]);

  // Proper sRGB color on diffuse, LINEAR color space on normal & roughness maps
  useEffect(() => {
    baseMap.colorSpace = THREE.SRGBColorSpace;
    baseMap.anisotropy = 4;
    normalMap.colorSpace = THREE.NoColorSpace;
    roughnessMap.colorSpace = THREE.NoColorSpace;
    baseMap.needsUpdate = true;
    normalMap.needsUpdate = true;
    roughnessMap.needsUpdate = true;
  }, [baseMap, normalMap, roughnessMap]);

  const { rig, scaleFactor, offset } = useMemo(() => {
    const bones: Record<string, THREE.Object3D> = {};
    cloned.traverse((obj) => {
      if (obj.name) {
        bones[obj.name] = obj;
        bones[normalizeBoneName(obj.name)] = obj;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;

        // Recompute smooth vertex normals if geometry has rough faceted seams
        if (mesh.geometry && mesh.geometry.attributes.position) {
          mesh.geometry.computeVertexNormals();
        }

        mesh.material = new THREE.MeshStandardMaterial({
          map: baseMap,
          normalMap,
          normalScale: new THREE.Vector2(0.24, 0.24),
          roughnessMap,
          roughness: 0.88,
          metalness: 0.0,
          envMapIntensity: 0.48,
          side: THREE.FrontSide,
        });
      }
    });

    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const h = size.y > 0.001 ? size.y : 1.72;
    const normScale = 1.72 / h;
    const off = new THREE.Vector3(
      -center.x * normScale,
      -box.min.y * normScale,
      -center.z * normScale
    );
    return { rig: bones, scaleFactor: normScale, offset: off };
  }, [cloned, baseMap, normalMap, roughnessMap]);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    outer.updateMatrixWorld(true);

    const find = (...names: string[]) => {
      for (const n of names) {
        const hit = rig[n] || rig[normalizeBoneName(n)];
        if (hit) return hit;
      }
      return undefined;
    };

    headBoneRef.current = find('Head') || null;
    spineBoneRef.current = find('Spine1', 'Spine2', 'Spine') || null;
    baseHeadRot.current = headBoneRef.current
      ? { x: headBoneRef.current.rotation.x, y: headBoneRef.current.rotation.y }
      : null;
    baseSpineRot.current = spineBoneRef.current ? spineBoneRef.current.rotation.x : null;

    // Tuck arms neatly DOWN & FORWARD strictly inside behind the player bezel
    // so NO extra 3D hands stick out sideways past PlayerEdgeGrips.
    const lArm = find('LeftArm');
    const lFore = find('LeftForeArm');
    const lHand = find('LeftHand');
    const rArm = find('RightArm');
    const rFore = find('RightForeArm');
    const rHand = find('RightHand');

    const head = find('Head');
    let shoulderY = 1.15;
    if (head) {
      const hp = new THREE.Vector3();
      head.getWorldPosition(hp);
      shoulderY = outer.worldToLocal(hp).y - 0.34;
    }

    const elbowTarget = new THREE.Vector3(0.24, shoulderY - 0.34, 0.02);
    const wristTarget = new THREE.Vector3(0.22, shoulderY - 0.24, 0.24);

    if (lArm && lFore && lHand) {
      aimBoneAt(lArm, lFore, outer.localToWorld(elbowTarget.clone()));
      aimBoneAt(lFore, lHand, outer.localToWorld(wristTarget.clone()));
    }
    if (rArm && rFore && rHand) {
      const re = elbowTarget.clone();
      re.x = -re.x;
      const rw = wristTarget.clone();
      rw.x = -rw.x;
      aimBoneAt(rArm, rFore, outer.localToWorld(re));
      aimBoneAt(rFore, rHand, outer.localToWorld(rw));
    }
  }, [cloned, rig]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    smoothPtr.current.x = THREE.MathUtils.lerp(smoothPtr.current.x, pointerRef.current.x, dt * 3.5);
    smoothPtr.current.y = THREE.MathUtils.lerp(smoothPtr.current.y, pointerRef.current.y, dt * 3.5);
    const px = smoothPtr.current.x;
    const py = smoothPtr.current.y;

    // Gentle synchronized breathing rhythm shared with the player tablet + gripping hands
    const breathe = Math.sin(t * 1.45);
    const breatheYWorld = breathe * 0.008;

    if (outerRef.current) {
      outerRef.current.position.y = baseY + breatheYWorld;
      outerRef.current.rotation.y = px * 0.045;
    }
    if (spineBoneRef.current && baseSpineRot.current !== null) {
      spineBoneRef.current.rotation.x = baseSpineRot.current + breathe * 0.014;
    }
    if (headBoneRef.current && baseHeadRot.current) {
      headBoneRef.current.rotation.x = baseHeadRot.current.x + Math.sin(t * 1.45 + 0.35) * 0.018 - py * 0.065;
      headBoneRef.current.rotation.y = baseHeadRot.current.y + px * 0.11;
    }

    if (onMotionFrame) {
      onMotionFrame({
        breatheY: breathe * (variant === 'hero' ? -3.2 : -1.5),
        shiftX: px * (variant === 'hero' ? 4.5 : 1.5),
        shiftY: py * (variant === 'hero' ? -2.2 : -0.8),
      });
    }
  });

  const modelScale = variant === 'hero' ? 0.96 : 0.96;

  return (
    <group ref={outerRef} position={[0, baseY, 0]} scale={modelScale}>
      <group position={offset} scale={scaleFactor}>
        <primitive object={cloned} />
      </group>
      {/* Gentle accent bounce reflecting off the top of the glowing player bezel */}
      <pointLight position={[0, 1.32, 0.6]} color={accentColor} intensity={0.42} distance={1.8} decay={2} />
    </group>
  );
}

function CameraFraming({ variant }: { variant: 'hero' | 'room' }) {
  const { camera } = useThree();
  useEffect(() => {
    if (variant === 'hero') {
      camera.position.set(0, 0.34, 2.34);
      camera.lookAt(0, 0.22, 0);
    } else {
      camera.position.set(0, 0.44, 2.58);
      camera.lookAt(0, 0.3, 0);
    }
    camera.updateProjectionMatrix();
  }, [camera, variant]);
  return null;
}

export interface BehindPlayerCharacter3DProps {
  variant: 'hero' | 'room';
  accentColor?: string;
  className?: string;
  onMotionFrame?: (m: MotionSyncPayload) => void;
}

/**
 * Custom stylized 3D mascot standing cleanly BEHIND the real Ratri player box
 * (`pointer-events-none`, `z-0`). Smooth matte studio lighting & unified motion.
 */
export function BehindPlayerCharacter3D({
  variant,
  accentColor = '#F5365D',
  className = '',
  onMotionFrame,
}: BehindPlayerCharacter3DProps) {
  const [mounted, setMounted] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setMounted(true);
    setWebglOk(canUseWebGL());
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  if (!mounted || !webglOk) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <CharacterErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.34, 2.34], fov: 36, near: 0.1, far: 25 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
            className="w-full h-full pointer-events-none"
          >
            <CameraFraming variant={variant} />

            {/* Soft diffused Pixar studio 3-point lighting */}
            <ambientLight intensity={0.72} />
            <hemisphereLight args={['#eef3ff', '#2a2232', 0.85]} />
            <directionalLight position={[1.4, 2.6, 3.0]} intensity={1.55} color="#fff7f0" />
            <directionalLight position={[-2.0, 1.5, 1.4]} intensity={0.62} color="#dce8ff" />
            <directionalLight position={[1.8, 1.0, -2.2]} intensity={0.65} color={accentColor} />

            <Environment resolution={128} frames={1}>
              <Lightformer form="rect" intensity={1.6} color="#fff6ee" position={[3, 2, 3]} scale={[5, 5, 1]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1.1} color="#dce8ff" position={[-4, 1, 2]} scale={[6, 4, 1]} target={[0, 0, 0]} />
              <Lightformer form="ring" intensity={0.75} color={accentColor} position={[0, 2, -4]} scale={4} target={[0, 0, 0]} />
            </Environment>

            <CustomMascotBehindRig
              reducedMotion={reducedMotion}
              variant={variant}
              accentColor={accentColor}
              onMotionFrame={onMotionFrame}
            />
          </Canvas>
        </Suspense>
      </CharacterErrorBoundary>
    </div>
  );
}
