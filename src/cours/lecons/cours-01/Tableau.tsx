import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {Mat, SALLE} from '../../Salle';
import {cles, rebond} from '../../anim3d';
import {CercleCraie, CRAIE, FlecheCraie, MotCraie, RectCraie, Trait} from '../../Craie';
import {L} from './reperes';

/*
 * Schéma à la craie sur le tableau (coordonnées locales du tableau : x -1.5..1.5, y -1.2..1.2) :
 * à gauche un ordinateur « NAVIGATEUR », à droite un gros boîtier « SERVEUR »,
 * flèche « DEMANDE » vers la droite, flèche « FICHIERS » vers la gauche,
 * sous le serveur trois fichiers : index.html, style.css, script.js.
 */

const ORDI = {c: [-0.95, 0.24] as [number, number], w: 0.82, h: 0.56};
const SERVEUR = {c: [0.95, 0.2] as [number, number], w: 0.55, h: 0.8};
const FICHIERS = [
  {nom: 'index.html', x: 0.5, couleur: CRAIE.orange, mot: L.html},
  {nom: 'style.css', x: 0.95, couleur: CRAIE.bleu, mot: L.css},
  {nom: 'script.js', x: 1.4, couleur: CRAIE.jaune, mot: L.js},
];
const Y_FICHIER = -0.76;
const Y_DEMANDE = 0.4;
const Y_FICHIERS = 0.04;
const X_GAUCHE = -0.47;
const X_DROITE = 0.6;

/** Icône de fichier à la craie (rectangle + coin plié) */
const FichierCraie: React.FC<{x: number; y: number; debut: number; couleur?: string}> = ({x, y, debut, couleur}) => (
  <group>
    <Trait a={[x - 0.1, y + 0.13]} b={[x + 0.05, y + 0.13]} debut={debut} duree={3} couleur={couleur} />
    <Trait a={[x + 0.05, y + 0.13]} b={[x + 0.1, y + 0.08]} debut={debut + 3} duree={2} couleur={couleur} />
    <Trait a={[x + 0.1, y + 0.08]} b={[x + 0.1, y - 0.13]} debut={debut + 5} duree={3} couleur={couleur} />
    <Trait a={[x + 0.1, y - 0.13]} b={[x - 0.1, y - 0.13]} debut={debut + 8} duree={3} couleur={couleur} />
    <Trait a={[x - 0.1, y - 0.13]} b={[x - 0.1, y + 0.13]} debut={debut + 11} duree={3} couleur={couleur} />
    {[0.04, -0.01, -0.06].map((dy, i) => (
      <Trait key={i} a={[x - 0.06, y + dy]} b={[x + 0.06 - i * 0.02, y + dy]} debut={debut + 14 + i * 2} duree={2} couleur={couleur} ep={0.014} />
    ))}
  </group>
);

/** Petit objet 3D qui voyage devant le tableau (enveloppe ou fichier) */
const Voyageur: React.FC<{de: number; a: number; y: number; debut: number; duree: number; children: React.ReactNode}> = ({de, a, y, debut, duree, children}) => {
  const f = useCurrentFrame();
  if (f < debut || f > debut + duree + 10) return null;
  const p = cles(f, [[debut, 0], [debut + duree, 1]], Easing.inOut(Easing.sin));
  const apparait = rebond(f, debut, 12);
  const disparait = cles(f, [[debut + duree, 1], [debut + duree + 10, 0]]);
  const s = Math.max(0.001, apparait * disparait);
  const saut = Math.sin(p * Math.PI) * 0.12;
  return (
    <group position={[de + (a - de) * p, y + saut, 0.06]} scale={[s, s, s]} rotation={[0, 0, Math.sin(f * 0.3) * 0.08]}>
      {children}
    </group>
  );
};

const Enveloppe: React.FC = () => (
  <group>
    <mesh castShadow>
      <boxGeometry args={[0.24, 0.16, 0.02]} />
      <Mat c="#fffaf0" />
    </mesh>
    {[1, -1].map((c) => (
      <mesh key={c} position={[c * 0.06, 0.03, 0.012]} rotation={[0, 0, c * 0.55]}>
        <boxGeometry args={[0.15, 0.012, 0.005]} />
        <Mat c="#d6c7a8" />
      </mesh>
    ))}
    <mesh position={[0, -0.01, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.006, 10]} />
      <Mat c="#e07a5f" />
    </mesh>
  </group>
);

const Feuille: React.FC<{couleur: string}> = ({couleur}) => (
  <group>
    <mesh castShadow>
      <boxGeometry args={[0.15, 0.2, 0.015]} />
      <Mat c="#fffdf7" />
    </mesh>
    <mesh position={[0, 0.05, 0.01]}>
      <boxGeometry args={[0.15, 0.05, 0.005]} />
      <Mat c={couleur} />
    </mesh>
    {[-0.01, -0.05].map((y) => (
      <mesh key={y} position={[0, y, 0.01]}>
        <boxGeometry args={[0.1, 0.012, 0.004]} />
        <Mat c="#b8b2a6" />
      </mesh>
    ))}
  </group>
);

export const SchemaServeur: React.FC = () => {
  const f = useCurrentFrame();
  const B = SALLE.tableau;
  const [ox, oy] = ORDI.c;
  const [sx, sy] = SERVEUR.c;
  // la bulle « Bonjour, je voudrais… » s'efface quand le serveur répond
  const bulle = cles(f, [[L.repond - 6, 1], [L.repond + 8, 0]]);
  // « c'est toi qui écriras les fichiers » : les fichiers sautillent
  const sautFichier = (i: number) => (f > L.toi && f < L.toi + 40 ? Math.abs(Math.sin((f - L.toi) * 0.25 + i)) * 0.05 : 0);
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      {/* ---------- les fichiers (sous le serveur) ---------- */}
      {FICHIERS.map((fi, i) => (
        <group key={fi.nom} position={[0, sautFichier(i), 0]}>
          <FichierCraie x={fi.x} y={Y_FICHIER} debut={L.fichiers + i * 8} />
          <MotCraie texte={fi.nom} cx={fi.x} y={Y_FICHIER - 0.22} taille={0.062} debut={L.fichiersTexte + i * 8} duree={12} />
          {/* HTML, CSS, JavaScript : chacun est entouré dans sa couleur */}
          <CercleCraie c={[fi.x, Y_FICHIER - 0.06]} r={0.25} debut={fi.mot} duree={12} couleur={fi.couleur} />
          <Trait a={[fi.x - 0.1, Y_FICHIER + 0.1]} b={[fi.x + 0.06, Y_FICHIER + 0.1]} debut={fi.mot + 4} duree={6} couleur={fi.couleur} ep={0.05} />
        </group>
      ))}

      {/* ---------- le serveur ---------- */}
      <RectCraie c={SERVEUR.c} w={SERVEUR.w} h={SERVEUR.h} debut={L.ordinateur} duree={30} ep={0.03} />
      {[0.2, 0.06, -0.08].map((dy, i) => (
        <Trait key={i} a={[sx - 0.18, sy + dy]} b={[sx + 0.12, sy + dy]} debut={L.ordinateur + 30 + i * 4} duree={5} />
      ))}
      <CercleCraie c={[sx + 0.17, sy - 0.25]} r={0.035} debut={L.ordinateur + 44} duree={6} couleur={CRAIE.jaune} ep={0.03} />
      {/* « quelque part dans le monde » : un petit globe */}
      <CercleCraie c={[1.36, 0.82]} r={0.11} debut={L.monde} duree={10} ep={0.02} />
      <Trait a={[1.25, 0.82]} b={[1.47, 0.82]} debut={L.monde + 8} duree={5} ep={0.014} />
      <CercleCraie c={[1.36, 0.82]} r={0.11} sx={0.45} debut={L.monde + 10} duree={8} ep={0.03} />
      <MotCraie texte="SERVEUR" cx={sx} y={-0.33} taille={0.1} debut={L.serveur} duree={10} couleur={CRAIE.jaune} />

      {/* ---------- l'ordinateur (navigateur) ---------- */}
      <RectCraie c={ORDI.c} w={ORDI.w} h={ORDI.h} debut={L.tapes} duree={24} ep={0.03} />
      <Trait a={[ox, oy - ORDI.h / 2]} b={[ox, oy - ORDI.h / 2 - 0.1]} debut={L.tapes + 24} duree={4} ep={0.03} />
      <Trait a={[ox - 0.17, oy - ORDI.h / 2 - 0.1]} b={[ox + 0.17, oy - ORDI.h / 2 - 0.1]} debut={L.tapes + 28} duree={5} ep={0.03} />
      {/* barre d'adresse */}
      <RectCraie c={[ox, oy + 0.2]} w={0.7} h={0.08} debut={L.adresse} duree={10} ep={0.015} />
      <MotCraie texte="www." cx={ox - 0.22} y={oy + 0.2} taille={0.05} debut={L.adresse + 10} duree={6} />
      <MotCraie texte="NAVIGATEUR" cx={ox} y={-0.33} taille={0.1} debut={L.navigateur} duree={14} couleur={CRAIE.jaune} />
      <MotCraie texte="Chrome · Safari · Firefox" cx={ox} y={-0.46} taille={0.052} debut={L.chrome} duree={L.firefox + 10 - L.chrome} />
      <MotCraie texte="= un traducteur" cx={ox} y={-0.6} taille={0.065} debut={L.traduit} duree={16} couleur={CRAIE.rose} />
      {/* ce que tu vois : titres, images, boutons (dans l'écran) */}
      <Trait a={[ox - 0.32, oy + 0.06]} b={[ox + 0.05, oy + 0.06]} debut={L.titres} duree={6} couleur={CRAIE.jaune} ep={0.05} />
      <RectCraie c={[ox - 0.18, oy - 0.1]} w={0.26} h={0.16} debut={L.images} duree={8} couleur={CRAIE.bleu} ep={0.016} />
      <Trait a={[ox - 0.28, oy - 0.16]} b={[ox - 0.19, oy - 0.05]} debut={L.images + 8} duree={3} couleur={CRAIE.bleu} ep={0.016} />
      <Trait a={[ox - 0.19, oy - 0.05]} b={[ox - 0.08, oy - 0.16]} debut={L.images + 11} duree={3} couleur={CRAIE.bleu} ep={0.016} />
      <Trait a={[ox + 0.12, oy - 0.12]} b={[ox + 0.3, oy - 0.12]} debut={L.boutons} duree={6} couleur={CRAIE.rose} ep={0.07} />

      {/* ---------- la demande ---------- */}
      <FlecheCraie a={[X_GAUCHE, Y_DEMANDE]} b={[X_DROITE, Y_DEMANDE]} debut={L.demandeFleche} duree={22} couleur={CRAIE.rose} />
      <MotCraie texte="DEMANDE" cx={(X_GAUCHE + X_DROITE) / 2} y={Y_DEMANDE + 0.11} taille={0.08} debut={L.demande} duree={10} couleur={CRAIE.rose} />
      <Voyageur de={X_GAUCHE} a={X_DROITE} y={Y_DEMANDE} debut={L.demande + 6} duree={L.serveurDemande + 10 - L.demande}>
        <Enveloppe />
      </Voyageur>
      {/* la bulle polie (elle s'efface ensuite) */}
      <CercleCraie c={[0.05, 0.86]} r={1} sx={0.86} sy={0.17} debut={L.bonjour - 4} duree={10} ep={0.02} opacite={bulle} />
      <Trait a={[-0.55, 0.74]} b={[-0.72, 0.6]} debut={L.bonjour + 6} duree={4} opacite={bulle} />
      <MotCraie texte="« Bonjour, je voudrais la page" cx={0.05} y={0.91} taille={0.062} debut={L.bonjour} duree={L.accueil - L.bonjour} opacite={bulle} />
      <MotCraie texte="d'accueil, s'il te plaît. »" cx={0.05} y={0.8} taille={0.062} debut={L.accueil} duree={L.plait + 8 - L.accueil} opacite={bulle} />

      {/* ---------- la réponse : les fichiers ---------- */}
      <FlecheCraie a={[X_DROITE, Y_FICHIERS]} b={[X_GAUCHE, Y_FICHIERS]} debut={L.repond} duree={20} couleur={CRAIE.bleu} />
      <MotCraie texte="FICHIERS" cx={(X_GAUCHE + X_DROITE) / 2} y={Y_FICHIERS - 0.11} taille={0.08} debut={L.envoyant} duree={10} couleur={CRAIE.bleu} />
      {FICHIERS.map((fi, i) => (
        <Voyageur key={fi.nom} de={X_DROITE} a={X_GAUCHE + 0.05} y={Y_FICHIERS} debut={L.envoyant + 6 + i * 9} duree={36}>
          <Feuille couleur={fi.couleur} />
        </Voyageur>
      ))}

      {/* ---------- « un site, c'est un dialogue » ---------- */}
      <MotCraie texte="UN SITE = UN DIALOGUE" cx={0} y={1.02} taille={0.11} debut={L.dialogue} duree={L.dialogueFin - L.dialogue} />
      {/* les deux flèches s'allument quand la voix les nomme */}
      <Trait a={[X_GAUCHE, Y_DEMANDE]} b={[X_DROITE, Y_DEMANDE]} debut={L.navDemande} duree={10} couleur={CRAIE.rose} ep={0.06} opacite={cles(f, [[L.navDemande + 10, 1], [L.navDemande + 30, 0.35]])} />
      <Trait a={[X_DROITE, Y_FICHIERS]} b={[X_GAUCHE, Y_FICHIERS]} debut={L.servRepond} duree={10} couleur={CRAIE.bleu} ep={0.06} opacite={cles(f, [[L.servRepond + 10, 1], [L.servRepond + 30, 0.35]])} />
    </group>
  );
};
