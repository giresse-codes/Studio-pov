import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {MeshReflectorMaterial} from '@react-three/drei';
import {Bloom, EffectComposer} from '@react-three/postprocessing';
import {useVideoConfig} from 'remotion';

/**
 * Scène 3D de la série « 500 € » en style Finance sombre néon.
 * - fond transparent : le décor 2D Finance (dégradé, halo, grain) reste derrière ;
 * - caméra avec une inclinaison FIXE vers le haut (13°) : l'horizon du sol réfléchissant
 *   tombe toujours à 78 % de la hauteur, comme dans le style Finance ;
 * - sol réfléchissant sombre, bloom léger sur les traits néon.
 */
export type V3 = [number, number, number];
export const INCLINAISON = (13 * Math.PI) / 180;
export const FOV = 45;

export const N = {
  sol: '#06090F',
  corps: '#0C121D',
  corpsClair: '#141C2B',
  blanc: '#E8ECF1',
  gris: '#9AA3AE',
  vert: '#2ECC71',
  rouge: '#FF4D3D',
  or: '#F5B731',
  bleu: '#4DA3FF',
  rose: '#FF5FA2',
} as const;

/** Caméra : position + lacet (yaw) ; l'inclinaison reste fixe pour garder l'horizon à 78 %. */
export const Camera3D: React.FC<{pos: V3; lacet?: number}> = ({pos, lacet = 0}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.rotation.order = 'YXZ';
  camera.rotation.set(INCLINAISON, lacet, 0);
  camera.updateProjectionMatrix();
  return null;
};

/** Point qui apparaît à la hauteur d'écran `yEcran` (0 = haut, 1 = bas) à la distance horizontale d de la caméra. */
export const hauteurPour = (camY: number, d: number, yEcran: number) => {
  const a = Math.atan(((0.5 - yEcran) * 2 * Math.tan(((FOV / 2) * Math.PI) / 180))) + INCLINAISON;
  return camY + d * Math.tan(a);
};

/** Fond « mur » Finance (dégradé presque noir + halo bleu nuit), dessiné une fois en texture d'arrière-plan. */
const Fond: React.FC = () => {
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 540;
    c.height = 960;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 960);
    g.addColorStop(0, '#05070B');
    g.addColorStop(0.45, '#0A0F18');
    g.addColorStop(0.78, '#0B111C');
    g.addColorStop(1, '#070A10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 540, 960);
    const h = ctx.createRadialGradient(270, 480, 0, 270, 480, 380);
    h.addColorStop(0, 'rgba(22,35,58,0.75)');
    h.addColorStop(0.45, 'rgba(22,35,58,0.35)');
    h.addColorStop(1, 'rgba(22,35,58,0)');
    ctx.fillStyle = h;
    ctx.fillRect(0, 0, 540, 960);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  scene.background = tex;
  return null;
};

export const Sol: React.FC = () => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
      <planeGeometry args={[80, 60]} />
      <MeshReflectorMaterial
        resolution={512}
        mirror={0.6}
        mixBlur={1}
        mixStrength={1.6}
        blur={[260, 80]}
        depthScale={0}
        color={N.sol}
        metalness={0.5}
        roughness={0.85}
      />
    </mesh>
    {/* ligne d'horizon : bord lointain du sol, gris bleuté très discret */}
    <mesh position={[0, 0.02, -39.9]}>
      <planeGeometry args={[80, 0.06]} />
      <meshBasicMaterial color={'#96A8C3'} transparent opacity={0.22} toneMapped={false} />
    </mesh>
  </>
);

export const Scene3D: React.FC<{children: React.ReactNode; bloom?: number}> = ({children, bloom = 0.9}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      flat
      gl={{antialias: true}}
      camera={{fov: FOV, near: 0.05, far: 120, position: [0, 0.6, 6]}}
      style={{position: 'absolute', inset: 0}}
    >
      <ambientLight intensity={0.35} color={'#9DB4D6'} />
      <directionalLight position={[-2, 6, 4]} intensity={0.6} color={'#C9D8F0'} />
      <pointLight position={[0, 3, 3]} intensity={0.8} distance={12} color={'#4DA3FF'} />
      <Fond />
      <Sol />
      {children}
      <EffectComposer multisampling={0}>
        <Bloom intensity={bloom} luminanceThreshold={0.35} luminanceSmoothing={0.3} mipmapBlur radius={0.6} />
      </EffectComposer>
    </ThreeCanvas>
  );
};
