import React from 'react';
import {Mat} from '../../Salle';
import {MotCraie} from '../../Craie';
import {L} from './reperes';

/*
 * Le cahier d'Inès, ouvert sur sa table : elle y écrit le résumé au stylo, au rythme de la voix.
 * (posé à plat ; le haut de la page est côté tableau, pour qu'il se lise depuis la place d'Inès)
 */

export const CAHIER_INES = {pos: [0.89, 0.79, 0.89] as [number, number, number], ry: 0.14};

const ENCRE = '#24427a';
const LIGNES: {texte: string; debut: number; fin: number}[] = [
  {texte: 'HTML, je suis.', debut: L.l1, fin: L.suis + 8},
  {texte: 'CSS, je suis beau.', debut: L.l2, fin: L.beau + 8},
  {texte: 'JavaScript, je bouge.', debut: L.l3, fin: L.bouge + 8},
];

export const CahierInes: React.FC = () => (
  <group position={CAHIER_INES.pos} rotation={[0, CAHIER_INES.ry, 0]}>
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {/* page */}
      <mesh receiveShadow>
        <boxGeometry args={[0.5, 0.36, 0.008]} />
        <Mat c="#fffdf6" rough={1} />
      </mesh>
      {/* lignes bleues et marge rouge */}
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
      {/* spirale */}
      {Array.from({length: 8}).map((_, i) => (
        <mesh key={`s${i}`} position={[-0.235, 0.15 - i * 0.043, 0.008]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.014, 0.003, 4, 8]} />
          <Mat c="#8d99a6" />
        </mesh>
      ))}
      {/* titre souligné + les trois phrases d'Inès */}
      <MotCraie texte="Résumé" cx={-0.02} y={0.145} taille={0.03} debut={L.cahier - 10} duree={12} couleur="#c0504d" />
      {LIGNES.map((l, i) => (
        <MotCraie key={i} texte={l.texte} cx={0.0} y={0.085 - i * 0.06} taille={0.027} debut={l.debut} duree={l.fin - l.debut} couleur={ENCRE} />
      ))}
    </group>
  </group>
);
