import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraClasse} from './Camera';
import {Eleve, Prof, TableEleve} from './Personnages';
import {Salle} from './Salle';
import {ContenuTableau} from './Tableau';
import {HAUTEUR, LARGEUR, T} from './timing';

/*
 * TEST « ClasseTest3D » : style 3D low-poly pour DevsTeach.
 * 15 s, 1080x1920, 30 fps, sans voix ni musique. Animations 100 % pilotées par useCurrentFrame().
 */
export const ClasseTest3D: React.FC = () => (
  <AbsoluteFill style={{background: '#f4dcc0'}}>
    <ThreeCanvas width={LARGEUR} height={HAUTEUR} shadows camera={{fov: 50, near: 0.1, far: 60, position: [0.4, 2.75, 8.4]}}>
      <color attach="background" args={['#f4dcc0']} />
      <ambientLight intensity={0.9} color="#fff3e0" />
      <directionalLight
        position={[-4, 7, 5]}
        intensity={1.9}
        color="#fff1d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-bias={-0.0006}
      />
      <CameraClasse />
      <Salle />
      <ContenuTableau />
      <Prof p={[2.15, 0, -3.15]} ry={-0.35} />
      {/* deux élèves au premier plan, vus de dos / trois-quarts */}
      <TableEleve p={[-0.85, 0, 0.9]} ry={0.12} />
      <TableEleve p={[0.85, 0, 0.9]} ry={-0.12} cahier="#e0f2fe" />
      <Eleve p={[-0.85, 0, 1.55]} ry={0.12} couleur="#f2b134" cheveux="#3d2b1f" leveMain={T.mainLevee} />
      <Eleve p={[0.85, 0, 1.55]} ry={-0.12} couleur="#4f9d9a" cheveux="#c97b4a" tourneTete={T.mainLevee + 18} />
    </ThreeCanvas>
  </AbsoluteFill>
);
