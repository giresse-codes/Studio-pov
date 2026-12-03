import React from 'react';
import {P} from './palette';

/** Décor de la salle de classe low-poly. Repère : sol y = 0, mur du fond z = -4, murs latéraux x = ±2.8. */
export const MUR_Z = -4;
export const LARGEUR_SALLE = 5.6;

const M: React.FC<{c: string; e?: string; ei?: number}> = ({c, e, ei = 0}) => (
  <meshStandardMaterial color={c} flatShading roughness={0.85} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);

export const Boite: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]}> = ({p, s, c, r}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <M c={c} />
  </mesh>
);

const Fenetre: React.FC<{x: number; y: number}> = ({x, y}) => {
  const l = 0.95;
  const h = 1.3;
  return (
    <group position={[x, y, MUR_Z + 0.01]}>
      {/* vitre lumineuse : ciel en bas, lumière chaude en haut */}
      <mesh>
        <planeGeometry args={[l, h]} />
        <meshBasicMaterial color={P.fenetre} toneMapped={false} />
      </mesh>
      <mesh position={[0, -h * 0.28, 0.002]}>
        <planeGeometry args={[l, h * 0.44]} />
        <meshBasicMaterial color={P.ciel} toneMapped={false} />
      </mesh>
      {/* cadre et croisillons */}
      <Boite p={[0, h / 2 + 0.04, 0.03]} s={[l + 0.14, 0.08, 0.08]} c={'#FFFFFF'} />
      <Boite p={[0, -h / 2 - 0.05, 0.06]} s={[l + 0.22, 0.08, 0.16]} c={'#FFFFFF'} />
      <Boite p={[-l / 2 - 0.035, 0, 0.03]} s={[0.07, h, 0.08]} c={'#FFFFFF'} />
      <Boite p={[l / 2 + 0.035, 0, 0.03]} s={[0.07, h, 0.08]} c={'#FFFFFF'} />
      <Boite p={[0, 0, 0.03]} s={[0.04, h, 0.05]} c={'#FFFFFF'} />
      <Boite p={[0, 0.05, 0.03]} s={[l, 0.04, 0.05]} c={'#FFFFFF'} />
      {/* plante sur le rebord */}
      <group position={[0.25, -h / 2 + 0.02, 0.1]}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.14, 7]} />
          <M c={P.pot} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos(i * 1.3) * 0.06, 0.22 + (i % 2) * 0.06, Math.sin(i * 1.3) * 0.04]} rotation={[0.3 * Math.sin(i), i, 0.4 * Math.cos(i)]} castShadow>
            <icosahedronGeometry args={[0.07, 0]} />
            <M c={P.plante} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Table d'élève + chaise (vue de dos, l'élève regarde vers -z). */
export const TableEleve: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    {/* plateau devant l'élève (vers -z) */}
    <Boite p={[0, 0.72, -0.45]} s={[0.9, 0.05, 0.55]} c={P.boisClair} />
    {[-1, 1].map((cx) =>
      [-1, 1].map((cz) => <Boite key={`${cx}${cz}`} p={[cx * 0.4, 0.36, -0.45 + cz * 0.22]} s={[0.05, 0.72, 0.05]} c={P.chaise} />),
    )}
    {/* cahier + crayon */}
    <Boite p={[0.05, 0.755, -0.5]} s={[0.32, 0.015, 0.24]} c={'#FFFFFF'} r={[0, 0.15, 0]} />
    <Boite p={[0.26, 0.765, -0.48]} s={[0.02, 0.02, 0.18]} c={P.craieJaune} r={[0, 0.5, 0]} />
    {/* chaise */}
    <Boite p={[0, 0.44, 0.05]} s={[0.46, 0.05, 0.42]} c={P.chaise} />
    <Boite p={[0, 0.75, 0.27]} s={[0.46, 0.4, 0.04]} c={P.chaise} />
    {[-1, 1].map((cx) =>
      [-1, 1].map((cz) => <Boite key={`c${cx}${cz}`} p={[cx * 0.2, 0.22, 0.05 + cz * 0.18]} s={[0.04, 0.44, 0.04]} c={'#56708A'} />),
    )}
  </group>
);

export const BureauProf: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <Boite p={[0, 0.76, 0]} s={[1.3, 0.07, 0.65]} c={P.bois} />
    <Boite p={[-0.58, 0.38, 0]} s={[0.1, 0.76, 0.6]} c={P.bois} />
    <Boite p={[0.58, 0.38, 0]} s={[0.1, 0.76, 0.6]} c={P.bois} />
    <Boite p={[0, 0.45, -0.28]} s={[1.1, 0.6, 0.04]} c={'#875C3A'} />
    {/* pile de livres + pomme + mug */}
    <Boite p={[-0.35, 0.83, 0.05]} s={[0.3, 0.07, 0.22]} c={'#E07A5F'} />
    <Boite p={[-0.34, 0.9, 0.04]} s={[0.27, 0.06, 0.2]} c={'#81B29A'} r={[0, 0.1, 0]} />
    <mesh position={[0.1, 0.85, 0.1]} castShadow>
      <icosahedronGeometry args={[0.06, 1]} />
      <M c={'#D64545'} />
    </mesh>
    <mesh position={[0.4, 0.85, -0.05]} castShadow>
      <cylinderGeometry args={[0.055, 0.05, 0.12, 8]} />
      <M c={'#F2CC8F'} />
    </mesh>
  </group>
);

export const Classe: React.FC = () => (
  <group>
    {/* sol : lattes de parquet */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[LARGEUR_SALLE, 12]} />
      <M c={P.sol} />
    </mesh>
    {Array.from({length: 9}).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-2.8 + 0.62 * (i + 0.5), 0.002, 0]} receiveShadow>
        <planeGeometry args={[0.012, 12]} />
        <meshBasicMaterial color={P.solJoint} />
      </mesh>
    ))}
    {/* mur du fond + soubassement */}
    <mesh position={[0, 2, MUR_Z]} receiveShadow>
      <planeGeometry args={[LARGEUR_SALLE, 4]} />
      <M c={P.mur} />
    </mesh>
    <Boite p={[0, 0.45, MUR_Z + 0.03]} s={[LARGEUR_SALLE, 0.9, 0.06]} c={P.murBas} />
    <Boite p={[0, 0.92, MUR_Z + 0.07]} s={[LARGEUR_SALLE, 0.05, 0.08]} c={'#FFFFFF'} />
    {/* murs latéraux */}
    {[-1, 1].map((c) => (
      <mesh key={c} position={[c * LARGEUR_SALLE / 2, 2, 0]} rotation={[0, -c * Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 4]} />
        <M c={P.mur} />
      </mesh>
    ))}
    <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[LARGEUR_SALLE, 12]} />
      <M c={P.plafond} />
    </mesh>
    <Fenetre x={-2.0} y={2.15} />
    {/* horloge murale */}
    <group position={[1.95, 3.15, MUR_Z + 0.03]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 12]} />
        <M c={'#FFFFFF'} />
      </mesh>
      <Boite p={[0, 0.06, 0.03]} s={[0.02, 0.13, 0.01]} c={P.pantalon} />
      <Boite p={[0.05, 0, 0.035]} s={[0.1, 0.018, 0.01]} c={P.pantalon} />
    </group>
    {/* affiche « HTML » sur le mur */}
    <group position={[2.05, 2.15, MUR_Z + 0.02]}>
      <Boite p={[0, 0, 0]} s={[0.55, 0.72, 0.02]} c={'#F2CC8F'} />
      <Boite p={[0, 0.12, 0.015]} s={[0.36, 0.26, 0.01]} c={'#E07A5F'} />
      <Boite p={[0, -0.16, 0.015]} s={[0.38, 0.05, 0.01]} c={'#3D405B'} />
      <Boite p={[0, -0.25, 0.015]} s={[0.28, 0.04, 0.01]} c={'#3D405B'} />
    </group>
  </group>
);
