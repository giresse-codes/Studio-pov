import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mat} from '../../Salle';
import {cles} from '../../anim3d';
import {MotCraie, Trait} from '../../Craie';
import {L} from './reperes';

/*
 * Le cahier d'Inès, ouvert sur sa table (même place que dans la leçon 2) : le nom de son fichier,
 * « Photo Vacances.JPG », trois croix rouges sous les trois erreurs, puis le nom corrigé.
 */

export const CAHIER_INES = {pos: [0.89, 0.79, 0.89] as [number, number, number], ry: 0.14};

const ENCRE = '#24427a';
const ROUGE = '#c0504d';
const VERT = '#3d8b3d';
const T = 0.026;
const CX = -0.03;
const C = T * 0.6;
const NOM = 'Photo Vacances.JPG';
const X0 = CX - (NOM.length * C) / 2;
const Y1 = 0.08;

/** petite croix rouge sous le caractère i (ou centrée sur la largeur n) */
const Croix: React.FC<{i: number; n?: number; debut: number}> = ({i, n = 1, debut}) => {
  const cx = X0 + (i + n / 2) * C;
  const cy = Y1 - 0.045;
  const r = 0.013;
  return (
    <group>
      <Trait a={[cx - r, cy + r]} b={[cx + r, cy - r]} debut={debut} duree={3} couleur={ROUGE} ep={0.004} />
      <Trait a={[cx + r, cy + r]} b={[cx - r, cy - r]} debut={debut + 3} duree={3} couleur={ROUGE} ep={0.004} />
    </group>
  );
};

export const CahierInes: React.FC = () => {
  const f = useCurrentFrame();
  const coche = cles(f, [[L.marche - 4, 0], [L.marche + 4, 1]]);
  return (
    <group position={CAHIER_INES.pos} rotation={[0, CAHIER_INES.ry, 0]}>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[0.5, 0.36, 0.008]} />
          <Mat c="#fffdf6" rough={1} />
        </mesh>
        {Array.from({length: 7}).map((_, i) => (
          <mesh key={i} position={[0.02, 0.135 - i * 0.045, 0.0045]}>
            <boxGeometry args={[0.44, 0.002, 0.001]} />
            <meshBasicMaterial color="#b9d4ee" />
          </mesh>
        ))}
        <mesh position={[-0.17, 0, 0.0045]}>
          <boxGeometry args={[0.003, 0.34, 0.001]} />
          <meshBasicMaterial color="#e89a9a" />
        </mesh>
        {Array.from({length: 8}).map((_, i) => (
          <mesh key={`s${i}`} position={[-0.235, 0.15 - i * 0.043, 0.008]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.014, 0.003, 4, 8]} />
            <Mat c="#8d99a6" />
          </mesh>
        ))}
        <MotCraie texte="Mon fichier :" cx={-0.02} y={0.145} taille={0.026} debut={L.ines - 2} duree={10} couleur={ROUGE} />
        <MotCraie texte={NOM} cx={CX} y={Y1} taille={T} debut={L.ines + 6} duree={L.fichierInes + 30 - L.ines - 6} couleur={ENCRE} />
        {/* « Trois erreurs en un seul nom » : la majuscule, l'espace, l'extension */}
        <Croix i={0} debut={L.trois + 4} />
        <Croix i={5} debut={L.trois + 12} />
        <Croix i={15} n={3} debut={L.trois + 20} />
        {/* « Renomme-le en minuscules, sans espace » */}
        <MotCraie texte="photo-vacances.jpg" cx={CX} y={-0.04} taille={T} debut={L.renomme} duree={L.sans + 20 - L.renomme} couleur={VERT} />
        {coche > 0 && (
          <group>
            <Trait a={[0.13, -0.04]} b={[0.14, -0.055]} debut={L.marche - 4} duree={3} couleur={VERT} ep={0.005} />
            <Trait a={[0.14, -0.055]} b={[0.165, -0.02]} debut={L.marche - 1} duree={4} couleur={VERT} ep={0.005} />
          </group>
        )}
      </group>
    </group>
  );
};
