import React from 'react';
import {N, V3} from './Scene3D';

/**
 * Bonhomme bâton 3D de la série « 500 € » : tête ronde pleine, membres en capsules,
 * blanc lumineux pour « toi », gris pour les autres. Poses en angles (radians) dérivés de la frame.
 */
export type PoseBonhomme = {
  brasG?: [number, number]; // [vers l'avant, écarté]
  brasD?: [number, number];
  jambeG?: number; // balancement (marche)
  jambeD?: number;
  tete?: number;
};

const Membre: React.FC<{longueur: number; c: string}> = ({longueur, c}) => (
  <mesh position={[0, -longueur / 2, 0]}>
    <capsuleGeometry args={[0.055, longueur, 3, 8]} />
    <meshStandardMaterial color={c} emissive={c} emissiveIntensity={c === N.blanc ? 0.9 : 0.25} roughness={0.5} />
  </mesh>
);

export const Bonhomme3D: React.FC<PoseBonhomme & {position: V3; rotationY?: number; toi?: boolean; echelle?: number}> = ({
  position,
  rotationY = 0,
  toi = true,
  echelle = 1,
  brasG = [0, 0.15],
  brasD = [0, 0.15],
  jambeG = 0,
  jambeD = 0,
  tete = 0,
}) => {
  const c = toi ? N.blanc : N.gris;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={echelle}>
      {/* jambes */}
      <group position={[-0.1, 0.8, 0]} rotation={[jambeG, 0, 0.05]}>
        <Membre longueur={0.75} c={c} />
      </group>
      <group position={[0.1, 0.8, 0]} rotation={[jambeD, 0, -0.05]}>
        <Membre longueur={0.75} c={c} />
      </group>
      {/* buste */}
      <mesh position={[0, 1.15, 0]}>
        <capsuleGeometry args={[0.065, 0.62, 3, 8]} />
        <meshStandardMaterial color={c} emissive={c} emissiveIntensity={toi ? 0.9 : 0.25} />
      </mesh>
      {/* bras (pivot aux épaules) */}
      <group position={[-0.08, 1.42, 0]} rotation={[-brasG[0], 0, -brasG[1]]}>
        <Membre longueur={0.62} c={c} />
      </group>
      <group position={[0.08, 1.42, 0]} rotation={[-brasD[0], 0, brasD[1]]}>
        <Membre longueur={0.62} c={c} />
      </group>
      {/* tête pleine */}
      <mesh position={[0, 1.75, 0]} rotation={[0, tete, 0]}>
        <sphereGeometry args={[0.19, 16, 12]} />
        <meshStandardMaterial color={c} emissive={c} emissiveIntensity={toi ? 0.9 : 0.25} />
      </mesh>
    </group>
  );
};
