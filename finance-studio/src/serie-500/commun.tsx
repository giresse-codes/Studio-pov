import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {usePoliceChargee} from '../test-classe-3d/police';
import {S, Studio} from './objets';
import {Compteur, Hook, MotAMot, Mot, Phrase} from './Textes';

/** Briques communes aux épisodes de la série « 500 € » (à partir de l'épisode 2). */

export type V3 = [number, number, number];

export const Camera: React.FC<{pos: V3; cible: V3}> = ({pos, cible}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...cible);
  camera.updateProjectionMatrix();
  return null;
};

/** Chute libre à partir de t0, depuis y0. */
export const chute = (t: number, t0: number, y0: number, g = 7) => y0 - 0.5 * g * Math.max(0, t - t0) ** 2;

export const dureeEpisode = (mots: Mot[]) => {
  const finVoix = mots[mots.length - 1].e;
  return {finVoix, finScene: finVoix + 0.4, duree: finVoix + 1.4};
};

/**
 * Cadre d'un épisode : canvas 3D (décor, lumières), plans successifs coupés en K,
 * fondus doux, hook plein écran, sous-titres mot à mot, compteur, voix.
 */
export const Episode: React.FC<{
  voix: string;
  mots: Mot[];
  phrases: Phrase[];
  hook: Array<Array<[string, string?]>>;
  finHook: number;
  coupes: number[];
  plans: Array<React.FC<{t: number}>>;
  compteur: (t: number, plan: number) => {valeur: number; grand: number; reste?: number; clignote?: boolean};
}> = ({voix, mots, phrases, hook, finHook, coupes, plans, compteur}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const pret = usePoliceChargee();
  const {finVoix, finScene} = dureeEpisode(mots);
  let idx = 0;
  for (let i = 0; i < plans.length; i++) if (t >= coupes[i]) idx = i;
  const PlanActif = plans[idx];
  const fondu = Math.max(
    ...coupes.slice(1).map((k) => interpolate(Math.abs(t - k), [0, 0.22], [1, 0], {extrapolateRight: 'clamp'})),
    interpolate(t, [finScene - 0.1, finScene + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  );
  const c = compteur(t, idx);
  return (
    <AbsoluteFill style={{backgroundColor: S.fond}}>
      {pret ? (
        <ThreeCanvas width={width} height={height} shadows flat camera={{fov: 45, near: 0.05, far: 80, position: [0, 2, 7]}}>
          <color attach="background" args={[S.fond]} />
          <fog attach="fog" args={[S.fond, 9, 22]} />
          <ambientLight intensity={1.2} color={'#FFF1DC'} />
          <hemisphereLight args={['#FFF6E6', '#C9A57A', 0.5]} />
          <directionalLight
            position={[-3, 7, 5]}
            intensity={1.6}
            color={'#FFE4BE'}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-5}
            shadow-camera-right={5}
            shadow-camera-top={5}
            shadow-camera-bottom={-5}
            shadow-bias={-0.0006}
          />
          <Studio />
          <PlanActif t={t} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(90,55,20,0.18) 100%)'}} />
      <AbsoluteFill style={{backgroundColor: S.fond, opacity: fondu}} />
      <Hook lignes={hook} fin={finHook} />
      <MotAMot mots={mots} phrases={phrases} fin={finVoix + 0.3} />
      <Compteur valeur={c.valeur} grand={c.grand} reste={c.reste} clignote={c.clignote} />
      <Audio src={staticFile(voix)} />
    </AbsoluteFill>
  );
};
