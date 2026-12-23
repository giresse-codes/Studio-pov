import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bande} from '../lib/son';
import {CarteJeu} from '../ui/CarteJeu';
import {SousTitres} from '../ui/SousTitres';
import {HAUTEUR, LARGEUR} from './anim3d';
import {CameraLecon} from './Camera';
import {BadgeLecon, BulleEleve, HookCours, TitreSuivant} from './Habillage';
import {LECONS} from './lecons';
import {Eleve, Prof, TableEleve} from './Personnages';
import {Salle} from './Salle';
import type {DonneesLecon} from './types';

/*
 * Composition « Cours » : une leçon de la série DevsTeach « Cours en classe » (3D low-poly).
 * Tout ce qui change d'une leçon à l'autre est dans src/cours/lecons/cours-NN/ (fichier de données).
 */

/** sonSeul : rend uniquement la bande son (rendu audio rapide, sans 3D). */
export type CoursProps = {lecon: number; sonSeul?: boolean};

const ProfAnime: React.FC<{lecon: DonneesLecon}> = ({lecon}) => {
  const f = useCurrentFrame();
  return <Prof p={[2.15, 0, -3.15]} ry={-0.35} pose={lecon.poseProf(f)} />;
};

export const Cours: React.FC<CoursProps> = ({lecon: n, sonSeul}) => {
  const f = useCurrentFrame();
  const lecon = LECONS[n];
  if (!lecon) throw new Error(`Leçon ${n} introuvable dans src/cours/lecons/index.ts`);
  const {Tableau, Decor, leo, ines, mots} = lecon;
  const finVoix = mots[mots.length - 1].e * 30;
  if (sonSeul) return <AbsoluteFill><Bande voix={lecon.voix} mots={mots} effets={lecon.effets} ambiance="ambiances/classe.mp3" musique="musiques/douce.mp3" volAmbiance={0.12} volMusique={0.09} /></AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: '#f4dcc0'}}>
      <ThreeCanvas width={LARGEUR} height={HAUTEUR} shadows camera={{fov: 50, near: 0.1, far: 60, position: lecon.plans[0].pos}}>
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
        <CameraLecon plans={lecon.plans} />
        <Salle />
        <Tableau />
        {Decor && <Decor />}
        <ProfAnime lecon={lecon} />
        <TableEleve p={[-0.85, 0, 0.9]} ry={0.3} />
        <TableEleve p={[0.85, 0, 0.9]} ry={-0.3} cahier="#e0f2fe" />
        {/* Léo (sweat jaune, curieux) et Inès (sweat corail, chignon), vus de trois-quarts */}
        <Eleve p={[-0.85, 0, 1.55]} ry={0.3} couleur="#f2b134" cheveux="#3d2b1f" leveMain={leo?.leveMain} baisseMain={leo?.baisseMain} tourneTete={leo?.tourneTete} tourneTeteFin={leo?.tourneTeteFin} />
        <Eleve p={[0.85, 0, 1.55]} ry={-0.3} couleur="#e9806e" cheveux="#2b1d16" chignon leveMain={ines?.leveMain} baisseMain={ines?.baisseMain} tourneTete={ines?.tourneTete} tourneTeteFin={ines?.tourneTeteFin} />
        {leo?.bulle && <BulleEleve position={[-0.2, 2.15, 1.45]} {...leo.bulle} queue={-1} />}
        {ines?.bulle && <BulleEleve position={[0.2, 2.15, 1.45]} {...ines.bulle} queue={1} />}
      </ThreeCanvas>

      <HookCours texte={lecon.hook} fin={lecon.hookFin} />
      <BadgeLecon n={lecon.numero} />
      {lecon.question && <CarteJeu debut={lecon.question.debut} fin={lecon.question.fin} surtitre="QUESTION" titre={lecon.question.titre} detail={lecon.question.detail} x={540} y={300} largeur={900} />}
      <TitreSuivant texte={lecon.titreSuivant} debut={lecon.titreSuivantDebut} />
      {f < finVoix + 20 && <SousTitres mots={mots} motsCles={lecon.motsCles} y={lecon.sousTitresY ?? 1440} doux taille={78} />}

      <Bande voix={lecon.voix} mots={mots} effets={lecon.effets} ambiance="ambiances/classe.mp3" musique="musiques/douce.mp3" volAmbiance={0.12} volMusique={0.09} />
    </AbsoluteFill>
  );
};
