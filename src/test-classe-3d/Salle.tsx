import React from 'react';
import {useCurrentFrame} from 'remotion';

/* Salle de classe low-poly : uniquement des box, cylindres et sphères, couleurs douces. */

export const SALLE = {
  murFondZ: -4,
  murX: 3.2,
  tableau: {x: 0, y: 2.05, z: -3.94, l: 3.0, h: 2.4},
};

export const Mat: React.FC<{c: string; emissive?: string; ei?: number; rough?: number}> = ({c, emissive, ei = 0, rough = 0.85}) => (
  <meshStandardMaterial color={c} flatShading roughness={rough} metalness={0} emissive={emissive ?? '#000000'} emissiveIntensity={ei} />
);

type V3 = [number, number, number];

export const Boite: React.FC<{p: V3; s: V3; c: string; r?: V3; ombre?: boolean}> = ({p, s, c, r = [0, 0, 0], ombre = true}) => (
  <mesh position={p} rotation={r} castShadow={ombre} receiveShadow>
    <boxGeometry args={s} />
    <Mat c={c} />
  </mesh>
);

const Fenetre: React.FC = () => {
  const x = -2.45;
  const y = 2.35;
  return (
    <group position={[x, y, SALLE.murFondZ + 0.03]}>
      {/* vitre lumineuse */}
      <mesh>
        <boxGeometry args={[1.0, 1.4, 0.02]} />
        <meshStandardMaterial color="#fff4d6" emissive="#ffe8b0" emissiveIntensity={1.1} flatShading />
      </mesh>
      {/* cadre et croisillons */}
      <Boite p={[0, 0.74, 0.03]} s={[1.14, 0.08, 0.08]} c="#f7f1e3" />
      <Boite p={[0, -0.74, 0.03]} s={[1.14, 0.08, 0.08]} c="#f7f1e3" />
      <Boite p={[-0.53, 0, 0.03]} s={[0.08, 1.56, 0.08]} c="#f7f1e3" />
      <Boite p={[0.53, 0, 0.03]} s={[0.08, 1.56, 0.08]} c="#f7f1e3" />
      <Boite p={[0, 0, 0.03]} s={[0.05, 1.4, 0.05]} c="#f7f1e3" ombre={false} />
      <Boite p={[0, 0.1, 0.03]} s={[1.0, 0.05, 0.05]} c="#f7f1e3" ombre={false} />
      <Boite p={[0, -0.82, 0.1]} s={[1.3, 0.06, 0.2]} c="#f7f1e3" />
      {/* plante sur le rebord */}
      <mesh position={[0.3, -0.7, 0.12]} castShadow>
        <cylinderGeometry args={[0.07, 0.05, 0.12, 7]} />
        <Mat c="#d9825b" />
      </mesh>
      <mesh position={[0.3, -0.56, 0.12]} castShadow>
        <sphereGeometry args={[0.11, 6, 5]} />
        <Mat c="#7fb77e" />
      </mesh>
    </group>
  );
};

const Horloge: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <group position={[2.4, 3.55, SALLE.murFondZ + 0.05]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.06, 12]} />
        <Mat c="#fffaf0" />
      </mesh>
      <mesh position={[0, 0, 0.04]} rotation={[0, 0, -f * 0.01]}>
        <boxGeometry args={[0.03, 0.22, 0.02]} />
        <Mat c="#3d3d3d" />
      </mesh>
      <mesh position={[0, 0, 0.05]} rotation={[0, 0, 0.9]}>
        <boxGeometry args={[0.035, 0.15, 0.02]} />
        <Mat c="#3d3d3d" />
      </mesh>
    </group>
  );
};

const BureauProf: React.FC = () => (
  <group position={[1.6, 0, -2.55]}>
    <Boite p={[0, 0.78, 0]} s={[1.5, 0.08, 0.7]} c="#b9835a" />
    <Boite p={[-0.45, 0.39, 0]} s={[0.5, 0.74, 0.62]} c="#a87450" />
    <Boite p={[0.68, 0.39, 0.28]} s={[0.07, 0.74, 0.07]} c="#a87450" />
    <Boite p={[0.68, 0.39, -0.28]} s={[0.07, 0.74, 0.07]} c="#a87450" />
    {/* pile de livres + pomme */}
    <Boite p={[0.35, 0.86, 0.05]} s={[0.36, 0.07, 0.26]} c="#e07a5f" />
    <Boite p={[0.35, 0.93, 0.05]} s={[0.32, 0.07, 0.24]} c="#81b29a" r={[0, 0.2, 0]} />
    <mesh position={[-0.2, 0.9, 0.1]} castShadow>
      <sphereGeometry args={[0.08, 7, 6]} />
      <Mat c="#d64545" />
    </mesh>
    <Boite p={[-0.2, 0.99, 0.1]} s={[0.015, 0.05, 0.015]} c="#6b4226" />
  </group>
);

const Plante: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.2, 0.15, 0.4, 8]} />
      <Mat c="#e9a46a" />
    </mesh>
    {[
      [0, 0.75, 0, 0.32],
      [0.15, 0.95, 0.05, 0.22],
      [-0.14, 0.9, -0.05, 0.24],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow>
        <sphereGeometry args={[r, 6, 5]} />
        <Mat c={i % 2 ? '#6aa66a' : '#7fb77e'} />
      </mesh>
    ))}
  </group>
);

export const Salle: React.FC = () => {
  const {murFondZ, murX, tableau: B} = SALLE;
  return (
    <group>
      {/* sol en parquet (lattes) */}
      <mesh position={[0, -0.05, 2]} receiveShadow>
        <boxGeometry args={[murX * 2, 0.1, 12]} />
        <Mat c="#d9b48a" />
      </mesh>
      {Array.from({length: 9}).map((_, i) => (
        <mesh key={i} position={[-murX + 0.36 + i * 0.72, 0.001, 2]} receiveShadow>
          <boxGeometry args={[0.02, 0.002, 12]} />
          <Mat c="#c49a6c" />
        </mesh>
      ))}
      {/* tache de soleil au sol */}
      <mesh position={[-1.9, 0.004, -1.6]} rotation={[-Math.PI / 2, 0, 0.35]}>
        <planeGeometry args={[1.3, 2.4]} />
        <meshBasicMaterial color="#fff1c9" transparent opacity={0.35} />
      </mesh>
      {/* murs */}
      <mesh position={[0, 4, murFondZ - 0.05]} receiveShadow>
        <boxGeometry args={[murX * 2, 8, 0.1]} />
        <Mat c="#f4dcc0" />
      </mesh>
      <mesh position={[0, 0.5, murFondZ + 0.01]} receiveShadow>
        <boxGeometry args={[murX * 2, 1.0, 0.04]} />
        <Mat c="#e8c39e" />
      </mesh>
      <Boite p={[0, 1.02, murFondZ + 0.03]} s={[murX * 2, 0.05, 0.06]} c="#fdf6ec" ombre={false} />
      {/* frise en haut du mur + guirlande de fanions */}
      <Boite p={[0, 4.35, murFondZ + 0.03]} s={[murX * 2, 0.12, 0.06]} c="#fdf6ec" ombre={false} />
      {Array.from({length: 11}).map((_, i) => (
        <mesh key={`fanion${i}`} position={[-2.75 + i * 0.55, 4.05 - Math.sin((i / 10) * Math.PI) * 0.18, murFondZ + 0.06]} rotation={[0, 0, Math.PI]}>
          <cylinderGeometry args={[0.14, 0.14, 0.02, 3]} />
          <Mat c={['#e07a5f', '#f2b134', '#81b29a', '#5b8def'][i % 4]} />
        </mesh>
      ))}
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[cote * (murX + 0.05), 4, 1]} receiveShadow>
          <boxGeometry args={[0.1, 8, 10]} />
          <Mat c="#f0d2b2" />
        </mesh>
      ))}
      {/* tableau noir */}
      <group position={[B.x, B.y, B.z]}>
        <mesh position={[0, 0, -0.03]} castShadow receiveShadow>
          <boxGeometry args={[B.l + 0.24, B.h + 0.24, 0.06]} />
          <Mat c="#9b6b43" />
        </mesh>
        <mesh receiveShadow>
          <boxGeometry args={[B.l, B.h, 0.02]} />
          <Mat c="#2f4a3c" rough={1} />
        </mesh>
        {/* rebord à craies */}
        <Boite p={[0, -B.h / 2 - 0.13, 0.08]} s={[B.l + 0.1, 0.05, 0.16]} c="#8a5d3a" />
        <Boite p={[-0.9, -B.h / 2 - 0.09, 0.08]} s={[0.12, 0.03, 0.03]} c="#fdfbf3" />
        <Boite p={[-0.7, -B.h / 2 - 0.09, 0.1]} s={[0.1, 0.03, 0.03]} c="#f6c6c6" r={[0, 0.4, 0]} />
        <Boite p={[1.1, -B.h / 2 - 0.08, 0.08]} s={[0.22, 0.06, 0.08]} c="#5b6b8c" />
      </group>
      <Fenetre />
      <Horloge />
      {/* affiches */}
      <Boite p={[2.45, 2.45, murFondZ + 0.02]} s={[0.8, 1.0, 0.02]} c="#f2b134" ombre={false} />
      <Boite p={[2.45, 2.6, murFondZ + 0.035]} s={[0.5, 0.08, 0.01]} c="#fffaf0" ombre={false} />
      <Boite p={[2.45, 2.42, murFondZ + 0.035]} s={[0.4, 0.08, 0.01]} c="#fffaf0" ombre={false} />
      <Boite p={[2.45, 2.24, murFondZ + 0.035]} s={[0.55, 0.08, 0.01]} c="#fffaf0" ombre={false} />
      <BureauProf />
      <Plante p={[-2.7, 0, -3.4]} />
    </group>
  );
};
