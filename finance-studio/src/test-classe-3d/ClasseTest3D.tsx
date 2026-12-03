import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {doux, mix, mix3, p} from './anim';
import {BureauProf, Classe, MUR_Z, TableEleve} from './Classe';
import {P} from './palette';
import {Personnage} from './Personnage';
import {usePoliceChargee} from './police';
import {Tableau} from './Tableau';

/**
 * Composition de TEST (15 s, sans voix ni musique) pour valider un style 3D low-poly
 * pour DevsTeach. Toutes les animations dérivent de useCurrentFrame().
 */
export const DUREE_CLASSE_TEST = 15;

type V3 = [number, number, number];
const TABLEAU_Y = 1.95;
const ELEVES_Z = 1.6;

/** Caméra : plan large → zoom tableau → gros plan → dézoom. */
const cadrage = (t: number): {pos: V3; cible: V3} => {
  const largeDebut = {pos: [0.55, 2.75, 6.6] as V3, cible: [0, 1.6, -2.4] as V3};
  const largeFin = {pos: [-0.2, 2.6, 6.2] as V3, cible: [0, 1.65, -2.6] as V3};
  // gros plan : tableau (2,66 m avec le cadre) sur toute la largeur de l'écran
  const proche = {pos: [0, TABLEAU_Y, MUR_Z + 4.95] as V3, cible: [0, TABLEAU_Y, MUR_Z] as V3};
  const procheFin = {pos: [0, TABLEAU_Y, MUR_Z + 4.8] as V3, cible: [0, TABLEAU_Y, MUR_Z] as V3};
  const retour = {pos: [0.3, 2.6, 6.3] as V3, cible: [0, 1.6, -2.4] as V3};

  if (t < 3) {
    const k = p(t, 0, 3, (x) => x);
    return {pos: mix3(largeDebut.pos, largeFin.pos, k), cible: mix3(largeDebut.cible, largeFin.cible, k)};
  }
  if (t < 6) {
    const k = p(t, 3, 6, doux);
    return {pos: mix3(largeFin.pos, proche.pos, k), cible: mix3(largeFin.cible, proche.cible, k)};
  }
  if (t < 12) {
    const k = p(t, 6, 12, (x) => x);
    return {pos: mix3(proche.pos, procheFin.pos, k), cible: proche.cible};
  }
  const k = p(t, 12, 13.8, doux);
  return {pos: mix3(procheFin.pos, retour.pos, k), cible: mix3(procheFin.cible, retour.cible, k)};
};

const Camera: React.FC<{t: number}> = ({t}) => {
  const camera = useThree((s) => s.camera);
  const {pos, cible} = cadrage(t);
  // micro-respiration de la caméra (sinus de la frame, déterministe)
  camera.position.set(pos[0] + Math.sin(t * 0.9) * 0.015, pos[1] + Math.sin(t * 1.3) * 0.01, pos[2]);
  camera.lookAt(cible[0], cible[1], cible[2]);
  camera.updateProjectionMatrix();
  return null;
};

const Prof: React.FC<{t: number}> = ({t}) => {
  // écrit au tableau pendant le gros plan, présente la classe avant, regarde l'élève à la fin
  const ecrit = p(t, 6.0, 6.6) * (1 - p(t, 11.3, 11.9));
  const regardeEleve = p(t, 13.0, 13.6);
  const presente = p(t, 0.6, 1.4) * (1 - p(t, 3.2, 4.0));
  const hoche = Math.sin(t * 2.2) * 0.08;
  const gratte = Math.sin(t * 9) * 0.12 * ecrit;
  return (
    <Personnage
      position={[1.75, 0, -3.25]}
      rotationY={mix(-0.35, -2.1, ecrit) + regardeEleve * 0.15}
      couleur={P.pull}
      cheveux={P.cheveuxBrun}
      tete={[0.05 + hoche * 0.5, hoche + regardeEleve * -0.55]}
      brasG={[mix(0.2, 1.5, presente), mix(0.08, 0.35, presente)]}
      coudeG={0.2}
      brasD={[mix(0.15 + Math.sin(t * 1.7) * 0.05, 1.9, ecrit) + gratte, 0.1]}
      coudeD={mix(0.6, 0.25, ecrit)}
    />
  );
};

const Eleves: React.FC<{t: number}> = ({t}) => {
  const leve = p(t, 12.5, 13.0);
  const deuxBras = p(t, 13.9, 14.25);
  const agite = t > 13.0 ? Math.sin((t - 13) * 13) * 0.14 : 0;
  const saute = t > 13.0 ? Math.abs(Math.sin((t - 13) * 7)) * 0.035 : 0;
  const voisinRegarde = p(t, 13.3, 13.8);
  // pendant le cours : les deux élèves suivent le tableau, petite tête qui dodeline
  const ecoute = Math.sin(t * 1.6) * 0.04;
  return (
    <>
      <Personnage
        assis
        position={[-0.75, 0, ELEVES_Z]}
        rotationY={Math.PI + 0.12}
        couleur={P.eleve1}
        cheveux={P.cheveuxBlond}
        tete={[-0.1 - leve * 0.15, ecoute]}
        brasD={[mix(0.9, Math.PI * 0.96, leve), mix(0.1, 0.12 + agite, leve)]}
        coudeD={mix(0.9, 0.15, leve)}
        brasG={[mix(0.9, Math.PI * 0.96, deuxBras), mix(0.1, 0.12 - agite, deuxBras)]}
        coudeG={mix(0.9, 0.15, deuxBras)}
        rebond={saute}
        buste={-0.05 + leve * 0.05}
      />
      <Personnage
        assis
        position={[0.75, 0, ELEVES_Z]}
        rotationY={Math.PI - 0.12}
        couleur={P.eleve2}
        cheveux={P.cheveuxNoir}
        tete={[-0.12, -ecoute * 0.8 - voisinRegarde * 0.95]}
        brasD={[0.9, 0.1]}
        coudeD={0.9}
        brasG={[0.9, 0.1]}
        coudeG={0.9}
        buste={0.05}
      />
    </>
  );
};

export const ClasseTest3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const pret = usePoliceChargee();

  return (
    <AbsoluteFill style={{backgroundColor: P.mur}}>
      <ThreeCanvas width={width} height={height} shadows flat camera={{fov: 50, near: 0.05, far: 60, position: [0, 2, 5]}}>
        <color attach="background" args={[P.mur]} />
        <Camera t={t} />
        <ambientLight intensity={1.15} color={P.lumiere} />
        <hemisphereLight args={['#FFF6E6', '#B98A5E', 0.55]} />
        <directionalLight
          position={[-3.2, 6, 3.5]}
          intensity={1.7}
          color={'#FFE2B8'}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
          shadow-camera-near={0.5}
          shadow-camera-far={20}
          shadow-bias={-0.0006}
          shadow-radius={4}
        />
        {/* rayon de soleil doux venant de la fenêtre */}
        <pointLight position={[-2, 2.2, -3.4]} intensity={2.2} distance={4} color={'#FFE9C4'} />
        <Classe />
        <group position={[0, TABLEAU_Y, MUR_Z + 0.04]}>{pret ? <Tableau t={t} /> : null}</group>
        <BureauProf x={1.2} z={-2.6} />
        <Prof t={t} />
        <TableEleve x={-0.75} z={ELEVES_Z} />
        <TableEleve x={0.75} z={ELEVES_Z} />
        <Eleves t={t} />
      </ThreeCanvas>
      {/* vignette très légère pour la profondeur */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,15,0.28) 100%)'}} />
    </AbsoluteFill>
  );
};
