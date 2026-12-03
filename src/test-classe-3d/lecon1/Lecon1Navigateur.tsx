import {Billboard} from '@react-three/drei';
import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FONT} from '../../lib/fonts';
import {Bande, Effet} from '../../lib/son';
import {CarteJeu} from '../../ui/CarteJeu';
import {SousTitres} from '../../ui/SousTitres';
import {Eleve, PoseProf, Prof, TableEleve} from '../Personnages';
import {Mat, Salle, SALLE} from '../Salle';
import {TexteCraie} from '../TexteCraie';
import {cles, HAUTEUR, LARGEUR, rebond} from '../timing';
import {CameraLecon, PlanCam} from './CameraLecon';
import {DUREE_LECON1, L, MOTS} from './reperes';
import {SchemaServeur} from './SchemaServeur';

/*
 * Classe 3D — Leçon 1 : « Le navigateur et le serveur » (style 3D low-poly DevsTeach).
 * Le prof parle à la classe (voix off). Toutes les animations sont pilotées par useCurrentFrame().
 */

export {DUREE_LECON1};

const B = SALLE.tableau;
const LARGE = {pos: [0.4, 2.75, 8.4] as [number, number, number], cible: [0, 1.7, -1.6] as [number, number, number]};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as [number, number, number], cible: [B.x, B.y, B.z] as [number, number, number]};

const PLANS: PlanCam[] = [
  {f: 0, ...LARGE},
  {f: 3, pos: [0.3, 2.65, 7.0], cible: [0, 1.75, -2.0], d: L.siteWeb - 3},
  {f: L.siteWeb + 4, ...TABLEAU, d: 60},
  // Léo lève la main : on recule sur la classe
  {f: L.leo - 6, pos: [0.35, 2.35, 6.3], cible: [-0.2, 1.5, -1.2], d: 24},
  {f: L.traduit - 4, ...TABLEAU, d: 30},
  // les trois types de fichiers : gros plan sous le serveur
  {f: L.html - 30, pos: [0.95, 1.3, -1.0], cible: [0.95, 1.28, B.z], d: 26},
  {f: L.prochaine, ...TABLEAU, d: 30},
  // « c'est toi qui écriras… » : plan sur le prof
  {f: L.serie - 10, pos: [1.1, 2.1, 1.6], cible: [1.4, 1.75, -3.3], d: 30},
  // dézoom final sur la classe
  {f: L.lecon2, pos: [0.4, 3.0, 9.2], cible: [0, 1.7, -1.6], d: 75},
];

const FIN = DUREE_LECON1;

/** Pose du prof à chaque frame : de dos au tableau, se retourne sur « Oui, toi » (clin d'œil), explique, montre Léo… */
const poseProf = (f: number): PoseProf => {
  const ex = L.exactement;
  return {
    corpsY: cles(f, [
      [0, Math.PI],
      [L.oui, Math.PI],
      [L.oui + 10, 0.35],
      [L.siteWeb + 6, 0.35],
      [L.siteWeb + 20, 0],
      [L.serie - 10, 0],
      [L.serie + 5, 0.35],
      [FIN, 0.35],
    ]),
    teteY:
      cles(f, [
        [0, 0],
        [L.toiAussi, 0],
        [L.toiAussi + 8, 1.0],
        [L.oui, 1.0],
        [L.oui + 10, 0],
        [L.siteWeb + 10, 0],
        [L.siteWeb + 25, -0.6],
        [L.leo - 5, -0.6],
        [L.leo + 8, -0.2],
        [L.traduit + 10, -0.2],
        [L.traduit + 25, -0.6],
        [L.serie - 10, -0.6],
        [L.serie + 5, 0],
      ]) + Math.sin(f * 0.08) * 0.05,
    teteX: Math.sin(f * 0.12) * 0.04 + (f >= ex && f < ex + 24 ? Math.sin((f - ex) * 0.5) * 0.15 : 0),
    brasX: cles(f, [
      [0, -0.3],
      [L.oui, -0.3],
      [L.oui + 8, 1.45],
      [L.siteWeb, 1.45],
      [L.siteWeb + 15, -0.25],
      [ex - 6, -0.25],
      [ex + 4, 0.9],
      [L.traduit + 10, 0.9],
      [L.traduit + 22, -0.25],
      [L.toi - 8, -0.25],
      [L.toi, 1.45],
      [L.commentaires, 1.45],
      [L.commentaires + 15, -0.1],
      [L.lecon2, -0.1],
      [L.lecon2 + 10, 0],
    ]),
    brasZ:
      cles(f, [
        [0, 2.5],
        [L.oui, 2.5],
        [L.oui + 8, 0.15],
        [L.siteWeb, 0.15],
        [L.siteWeb + 15, 0.45],
        [ex - 6, 0.45],
        [ex + 4, 0.5],
        [L.traduit + 10, 0.5],
        [L.traduit + 22, 0.45],
        [L.toi - 8, 0.45],
        [L.toi, 0.15],
        [L.commentaires, 0.15],
        [L.commentaires + 15, 0.7],
        [L.lecon2, 0.7],
        [L.lecon2 + 10, 2.7],
      ]) +
      Math.sin(f * 0.1) * 0.1 +
      (f > L.lecon2 + 10 ? Math.sin(f * 0.5) * 0.35 : 0),
    // clin d'œil caméra sur « Oui, toi »
    clin: cles(f, [
      [L.toiFond, 0],
      [L.toiFond + 4, 1],
      [L.toiFond + 12, 1],
      [L.toiFond + 16, 0],
    ]),
    sourire: cles(f, [
      [L.oui, 0],
      [L.oui + 6, 1],
      [L.siteWeb + 10, 1],
      [L.siteWeb + 25, 0],
      [L.poli, 0],
      [L.poli + 6, 1],
      [L.poli + 40, 1],
      [L.poli + 50, 0],
      [L.exactement - 4, 0],
      [L.exactement + 4, 1],
      [L.traduit + 20, 1],
      [L.traduit + 30, 0],
      [L.toi - 8, 0],
      [L.toi, 1],
    ]),
  };
};

/** Bulle de Léo (toujours face caméra) */
const BulleLeo: React.FC = () => {
  const f = useCurrentFrame();
  const s = Math.max(0.001, rebond(f, L.question - 4, 11) * (1 - cles(f, [[L.traduit, 0], [L.traduit + 8, 1]])));
  return (
    <Billboard position={[-0.2, 2.15, 1.45]}>
      <group scale={[s, s, s]}>
        <mesh>
          <boxGeometry args={[1.12, 0.36, 0.02]} />
          <Mat c="#fffdf7" />
        </mesh>
        <mesh position={[-0.42, -0.2, 0]} rotation={[0, 0, 0.8]}>
          <boxGeometry args={[0.14, 0.14, 0.02]} />
          <Mat c="#fffdf7" />
        </mesh>
        <TexteCraie texte="Mon navigateur," position={[0, 0.075, 0.02]} taille={0.075} couleur="#22223b" ancre="center" />
        <TexteCraie texte="c'est un traducteur ?" position={[0, -0.075, 0.02]} taille={0.075} couleur="#22223b" ancre="center" />
      </group>
    </Billboard>
  );
};

const ProfAnime: React.FC = () => {
  const f = useCurrentFrame();
  return <Prof p={[2.15, 0, -3.15]} ry={-0.35} pose={poseProf(f)} />;
};

const MOTS_CLES = ['magie.', 'fichiers.', 'serveur.', 'navigateur,', 'demande', 'poli.', 'traducteur ?', 'HTML,', 'CSS', 'JavaScript.', 'dialogue.', 'écriras', 'préféré ?', 'squelette,', 'vêtements', 'muscles.'];

/** Titre final « LEÇON 2 » */
const TitreLecon2: React.FC = () => {
  const f = useCurrentFrame();
  const debut = L.lecon2 + 6;
  if (f < debut) return null;
  const p = rebond(f, debut, 10);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 300, transform: `scale(${p})`, fontFamily: FONT, textAlign: 'center'}}>
      <div
        style={{
          background: 'linear-gradient(180deg, #1a2a66, #0f1630)',
          border: '10px solid #f4c542',
          borderRadius: 40,
          padding: '30px 36px 40px',
          boxShadow: '0 22px 0 rgba(0,0,0,0.35)',
        }}
      >
        <div style={{display: 'inline-block', background: '#f4c542', color: '#0f1630', fontWeight: 700, fontSize: 54, padding: '6px 34px', borderRadius: 40, letterSpacing: 3}}>LEÇON 2</div>
        <div style={{color: '#fff', fontWeight: 700, fontSize: 70, lineHeight: 1.1, marginTop: 22, textShadow: '0 5px 0 rgba(0,0,0,0.4)'}}>
          LE SQUELETTE, LES VÊTEMENTS, LES MUSCLES
        </div>
      </div>
    </div>
  );
};

export const Lecon1Navigateur: React.FC = () => {
  const f = useCurrentFrame();
  const effets: Effet[] = [
    {f: L.oui, son: 'pop', vol: 0.4},
    {f: L.siteWeb + 4, son: 'whoosh', vol: 0.4},
    {f: L.demande + 6, son: 'whoosh', vol: 0.4},
    {f: L.envoyant + 6, son: 'whoosh', vol: 0.4},
    {f: L.titres, son: 'pop', vol: 0.35},
    {f: L.images, son: 'pop', vol: 0.35},
    {f: L.boutons, son: 'pop', vol: 0.35},
    {f: L.question - 4, son: 'pop', vol: 0.45},
    {f: L.html, son: 'pop', vol: 0.35},
    {f: L.css, son: 'pop', vol: 0.35},
    {f: L.js, son: 'pop', vol: 0.35},
    {f: L.commentaires, son: 'carte', vol: 0.45},
    {f: L.lecon2 + 6, son: 'carte', vol: 0.5},
  ];
  return (
    <AbsoluteFill style={{background: '#f4dcc0'}}>
      <ThreeCanvas width={LARGEUR} height={HAUTEUR} shadows camera={{fov: 50, near: 0.1, far: 60, position: LARGE.pos}}>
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
        <CameraLecon plans={PLANS} />
        <Salle />
        <SchemaServeur />
        <ProfAnime />
        <TableEleve p={[-0.85, 0, 0.9]} ry={0.12} />
        <TableEleve p={[0.85, 0, 0.9]} ry={-0.12} cahier="#e0f2fe" />
        {/* Léo (sweat jaune) lève la main ; son voisin se tourne vers lui */}
        <Eleve p={[-0.85, 0, 1.55]} ry={0.12} couleur="#f2b134" cheveux="#3d2b1f" leveMain={L.leo + 3} baisseMain={L.traduit} />
        <Eleve p={[0.85, 0, 1.55]} ry={-0.12} couleur="#4f9d9a" cheveux="#c97b4a" tourneTete={L.question} tourneTeteFin={L.traduit + 6} />
        <BulleLeo />
      </ThreeCanvas>

      <CarteJeu debut={L.commentaires} fin={L.lecon2 - 4} surtitre="QUESTION" titre="Quel est ton navigateur préféré ?" detail="Réponds en commentaire 👇" x={540} y={300} largeur={900} />
      <TitreLecon2 />
      {f < MOTS[MOTS.length - 1].e * 30 + 20 && <SousTitres mots={MOTS} motsCles={MOTS_CLES} y={1470} />}

      <Bande voix="videos/classe3d-navigateur/voix.mp3" mots={MOTS} effets={effets} />
    </AbsoluteFill>
  );
};
