import React from 'react';
import {P} from './palette';

/**
 * Personnage stylisé low-poly : corps capsule, tête sphère, bras et jambes capsules.
 * Toutes les poses sont des angles (radians) passés en props : l'animation est
 * calculée à l'extérieur à partir de la frame, jamais du temps réel.
 */
export type Pose = {
  /** rotation de la tête : [inclinaison avant, rotation gauche/droite] */
  tete?: [number, number];
  /** bras gauche / droit : [levé vers l'avant (x), écarté sur le côté (z)] */
  brasG?: [number, number];
  brasD?: [number, number];
  /** pliage du coude (0 = tendu) */
  coudeG?: number;
  coudeD?: number;
  /** petit saut / rebond du corps (m) */
  rebond?: number;
  /** penché du buste vers l'avant */
  buste?: number;
};

type Props = Pose & {
  position?: [number, number, number];
  rotationY?: number;
  couleur?: string;
  cheveux?: string;
  assis?: boolean;
  echelle?: number;
};

const Mat: React.FC<{c: string}> = ({c}) => <meshStandardMaterial color={c} flatShading roughness={0.85} />;

const Bras: React.FC<{cote: 1 | -1; angle: [number, number]; coude: number; couleur: string}> = ({cote, angle, coude, couleur}) => (
  // pivot à l'épaule
  <group position={[0.27 * cote, 0.32, 0]} rotation={[-angle[0], 0, angle[1] * cote]}>
    <mesh position={[0, -0.16, 0]} castShadow>
      <capsuleGeometry args={[0.065, 0.2, 2, 6]} />
      <Mat c={couleur} />
    </mesh>
    {/* avant-bras, pivot au coude */}
    <group position={[0, -0.33, 0]} rotation={[-coude, 0, 0]}>
      <mesh position={[0, -0.12, 0]} castShadow>
        <capsuleGeometry args={[0.058, 0.14, 2, 6]} />
        <Mat c={couleur} />
      </mesh>
      <mesh position={[0, -0.27, 0]} castShadow>
        <icosahedronGeometry args={[0.07, 0]} />
        <Mat c={P.peau} />
      </mesh>
    </group>
  </group>
);

export const Personnage: React.FC<Props> = ({
  position = [0, 0, 0],
  rotationY = 0,
  couleur = P.pull,
  cheveux = P.cheveuxBrun,
  assis = false,
  echelle = 1,
  tete = [0, 0],
  brasG = [0, 0.08],
  brasD = [0, 0.08],
  coudeG = 0.1,
  coudeD = 0.1,
  rebond = 0,
  buste = 0,
}) => {
  const hanche = assis ? 0.5 : 0.78;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={echelle}>
      {/* jambes */}
      {[-1, 1].map((c) =>
        assis ? (
          <group key={c} position={[0.11 * c, hanche, 0]}>
            <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.085, 0.3, 2, 6]} />
              <Mat c={P.pantalon} />
            </mesh>
            <mesh position={[0, -0.25, 0.4]} castShadow>
              <capsuleGeometry args={[0.08, 0.32, 2, 6]} />
              <Mat c={P.pantalon} />
            </mesh>
          </group>
        ) : (
          <mesh key={c} position={[0.11 * c, 0.4, 0]} castShadow>
            <capsuleGeometry args={[0.09, 0.62, 2, 6]} />
            <Mat c={P.pantalon} />
          </mesh>
        ),
      )}
      {/* buste + tête + bras, pivot aux hanches */}
      <group position={[0, hanche + rebond, 0]} rotation={[buste, 0, 0]}>
        <group position={[0, 0.42, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.24, 0.42, 3, 8]} />
            <Mat c={couleur} />
          </mesh>
          <Bras cote={-1} angle={brasG} coude={coudeG} couleur={couleur} />
          <Bras cote={1} angle={brasD} coude={coudeD} couleur={couleur} />
          {/* tête */}
          <group position={[0, 0.66, 0]} rotation={[tete[0], tete[1], 0]}>
            <mesh castShadow>
              <icosahedronGeometry args={[0.2, 1]} />
              <Mat c={P.peau} />
            </mesh>
            {/* cheveux : demi-sphère un peu plus grande, inclinée vers l'arrière */}
            <mesh position={[0, 0.02, -0.03]} rotation={[-0.6, 0, 0]} castShadow>
              <sphereGeometry args={[0.215, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <Mat c={cheveux} />
            </mesh>
            {/* nez discret pour lire la direction du regard */}
            <mesh position={[0, -0.02, 0.2]}>
              <icosahedronGeometry args={[0.035, 0]} />
              <Mat c={P.peau} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
