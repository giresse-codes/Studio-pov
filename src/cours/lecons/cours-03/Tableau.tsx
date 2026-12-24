import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {Mat, SALLE} from '../../Salle';
import {cles, rebond} from '../../anim3d';
import {CercleCraie, CRAIE, FlecheCraie, MotCraie, RectCraie, Trait} from '../../Craie';
import {LARGEUR_CAR, TexteCraie} from '../../TexteCraie';
import {L} from './reperes';

/*
 * cours#3 — Ton premier fichier.
 * À gauche, les 8 lignes (+ doctype) de index.html, écrites à la craie au moment où la voix les explique.
 * À droite : d'abord le petit schéma « VS Code + navigateur, dossier mon-site, index.html »,
 * puis à la fin une fenêtre de navigateur dessinée (onglet « Mon site », page « Bonjour le monde »).
 * Coordonnées locales du tableau : x -1.5..1.5, y -1.2..1.2.
 */

export const TAILLE = 0.115;
const CAR = TAILLE * LARGEUR_CAR; // largeur d'un caractère
export const X0 = -1.42;
const Y0 = 0.95;
const PAS = 0.235;
export const yLigne = (i: number) => Y0 - i * PAS;
/** abscisse du milieu du caractère n d'une ligne */
const xCar = (n: number) => X0 + (n + 0.5) * CAR;

/** durée d'écriture d'une ligne : un peu plus d'une frame par caractère */
const duree = (code: string) => Math.max(12, Math.round(code.trim().length * 1.3));

// ordre du tableau (de haut en bas) ; chaque ligne a sa frame de départ, calée sur la voix
export const LIGNES: {code: string; debut: number}[] = [
  {code: '<!DOCTYPE html>', debut: 10}, // dès la première seconde
  {code: '<html>', debut: L.balise},
  {code: '  <head>', debut: L.tete},
  {code: '    <title>Mon site</title>', debut: L.titre - 6},
  {code: '  </head>', debut: L.onglet + 20},
  {code: '  <body>', debut: L.corps},
  {code: '    Bonjour le monde', debut: L.affiche - 12},
  {code: '  </body>', debut: L.affiche + 16},
  {code: '</html>', debut: L.enveloppe}, // écrite avec <html> : elle « enveloppe tout »
];

const ETIQUETTE = CRAIE.jaune;
const CONTENU = CRAIE.blanc;

const nbVisibles = (f: number, l: {code: string; debut: number}) => {
  const indent = l.code.length - l.code.trimStart().length;
  const n = Math.floor(cles(f, [[l.debut, 0], [l.debut + duree(l.code), l.code.length - indent]], Easing.linear));
  return n <= 0 ? 0 : indent + n;
};

/** Une ligne de code : balises en jaune, contenu en blanc, placée au caractère près (monospace) */
const LigneCode: React.FC<{code: string; y: number; visibles: number}> = ({code, y, visibles}) => {
  const segments = code.split(/(<[^>]+>)/).filter((s) => s.length > 0);
  let depart = 0;
  return (
    <>
      {segments.map((seg, i) => {
        const de = depart;
        depart += seg.length;
        if (seg.trim() === '') return null;
        return (
          <TexteCraie
            key={i}
            texte={seg}
            position={[X0 + de * CAR, y, 0.006]}
            taille={TAILLE}
            couleur={seg.startsWith('<') ? ETIQUETTE : CONTENU}
            visibles={Math.max(0, Math.min(seg.length, visibles - de))}
          />
        );
      })}
    </>
  );
};

/** Soulignement à la craie des caractères [de, a[ d'une ligne */
const Souligne: React.FC<{ligne: number; de: number; a: number; debut: number; couleur: string; ep?: number}> = ({ligne, de, a, debut, couleur, ep = 0.02}) => {
  const y = yLigne(ligne) - TAILLE * 0.62;
  return <Trait a={[X0 + de * CAR, y]} b={[X0 + a * CAR, y]} debut={debut} duree={8} couleur={couleur} ep={ep} />;
};

/** Cadre de craie autour des lignes de..a (un bloc head ou body) */
const CadreBloc: React.FC<{de: number; a: number; debut: number; couleur: string}> = ({de, a, debut, couleur}) => {
  const haut = yLigne(de) + 0.105;
  const bas = yLigne(a) - 0.105;
  const g = X0 + 1.1 * CAR;
  const d = xCar(27) + 0.05;
  return <RectCraie c={[(g + d) / 2, (haut + bas) / 2]} w={d - g} h={haut - bas} debut={debut} duree={20} couleur={couleur} ep={0.02} />;
};

/** Icône de fichier à la craie (rectangle + coin plié + lignes) */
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

/** Dossier à la craie (onglet + corps) */
const DossierCraie: React.FC<{x: number; y: number; debut: number}> = ({x, y, debut}) => {
  const w = 0.5;
  const h = 0.32;
  return (
    <group>
      <Trait a={[x - w / 2, y + h / 2]} b={[x - w / 2 + 0.16, y + h / 2]} debut={debut} duree={4} couleur={CRAIE.jaune} />
      <Trait a={[x - w / 2 + 0.16, y + h / 2]} b={[x - w / 2 + 0.21, y + h / 2 - 0.05]} debut={debut + 4} duree={3} couleur={CRAIE.jaune} />
      <RectCraie c={[x, y - 0.025]} w={w} h={h - 0.05} debut={debut + 6} duree={16} couleur={CRAIE.jaune} ep={0.024} />
    </group>
  );
};

/** Schéma d'introduction (à droite) : l'éditeur, le navigateur, le dossier et le fichier */
const Preparation: React.FC = () => {
  const f = useCurrentFrame();
  // la caméra est sur le code à partir du doctype : le schéma s'efface hors champ
  if (f > L.doctype + 30) return null;
  const x = 1.0;
  return (
    <group>
      <MotCraie texte="VS Code" cx={x} y={0.98} taille={0.1} debut={L.visual} duree={14} couleur={CRAIE.bleu} />
      <MotCraie texte="(gratuit)" cx={x} y={0.85} taille={0.058} debut={L.gratuit} duree={10} />
      <MotCraie texte="+ navigateur" cx={x} y={0.7} taille={0.075} debut={L.navigateur} duree={14} />
      <DossierCraie x={x} y={0.3} debut={L.dossier} />
      <MotCraie texte="mon-site" cx={x} y={0.3} taille={0.075} debut={L.monSite} duree={12} couleur={CRAIE.jaune} />
      <Trait a={[x, 0.11]} b={[x, -0.15]} debut={L.fichier} duree={8} ep={0.016} />
      <FichierCraie x={x} y={-0.32} debut={L.fichier + 6} couleur={CRAIE.orange} />
      <MotCraie texte="index.html" cx={x} y={-0.6} taille={0.085} debut={L.index} duree={20} couleur={CRAIE.orange} />
      <CercleCraie c={[x, -0.6]} r={1} sx={0.3} sy={0.09} debut={L.accueil - 12} duree={12} couleur={CRAIE.rose} ep={0.012} />
      <MotCraie texte="= page d'accueil" cx={x} y={-0.78} taille={0.06} debut={L.accueil} duree={16} couleur={CRAIE.rose} />
      <MotCraie texte="(lue en premier)" cx={x} y={-0.9} taille={0.052} debut={L.serveur} duree={16} />
    </group>
  );
};

/** Fenêtre de navigateur dessinée sur le tableau : onglet « Mon site », page « Bonjour le monde » */
const Navigateur: React.FC = () => {
  const f = useCurrentFrame();
  if (f < L.souvre - 2) return null;
  const s = Math.max(0.001, rebond(f, L.souvre, 11));
  const W = 0.92;
  const H = 0.9;
  return (
    <group position={[1.0, -0.25, 0.03]} scale={[s, s, s]}>
      <mesh castShadow>
        <boxGeometry args={[W, H, 0.02]} />
        <Mat c="#fffdf7" />
      </mesh>
      {/* barre d'onglets */}
      <mesh position={[0, H / 2 - 0.07, 0.012]}>
        <boxGeometry args={[W, 0.14, 0.01]} />
        <Mat c="#d9dee6" />
      </mesh>
      {['#e07a5f', '#f2b134', '#81b29a'].map((c, i) => (
        <mesh key={c} position={[-W / 2 + 0.06 + i * 0.055, H / 2 - 0.07, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.01, 8]} />
          <Mat c={c} />
        </mesh>
      ))}
      {/* l'onglet, avec le titre de la page */}
      <mesh position={[0.1, H / 2 - 0.08, 0.02]}>
        <boxGeometry args={[0.46, 0.1, 0.01]} />
        <Mat c="#fffdf7" />
      </mesh>
      <TexteCraie texte="Mon site" position={[0.1, H / 2 - 0.08, 0.03]} taille={0.058} couleur="#22223b" ancre="center" />
      {/* la page */}
      <TexteCraie texte="Bonjour le monde" position={[0, 0.05, 0.02]} taille={0.075} couleur="#22223b" ancre="center" />
    </group>
  );
};

export const PremierFichier: React.FC = () => {
  const f = useCurrentFrame();
  const B = SALLE.tableau;
  // curseur de craie au bout de la ligne en cours d'écriture
  const enCours = LIGNES.findIndex((l) => f >= l.debut - 2 && f < l.debut + duree(l.code) + 6);
  const visEnCours = enCours >= 0 ? nbVisibles(f, LIGNES[enCours]) : 0;
  const clignote = Math.floor(f / 8) % 2 === 0;
  // accolade « <html> enveloppe tout », effacée avant les cercles de head et body
  const accolade = cles(f, [[L.tete - 10, 1], [L.tete, 0]]);
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      {LIGNES.map((l, i) => (
        <LigneCode key={i} code={l.code} y={yLigne(i)} visibles={nbVisibles(f, l)} />
      ))}
      {enCours >= 0 && clignote && (
        <mesh position={[X0 + visEnCours * CAR + 0.02, yLigne(enCours), 0.008]}>
          <boxGeometry args={[0.018, TAILLE * 1.2, 0.004]} />
          <meshBasicMaterial color={CRAIE.blanc} />
        </mesh>
      )}

      {/* le doctype : « attention, page HTML moderne » */}
      <Souligne ligne={0} de={0} a={15} debut={L.doctype} couleur={CRAIE.rose} />
      <MotCraie texte="= moderne" cx={xCar(15) + 0.42} y={yLigne(0)} taille={0.08} debut={L.moderne} duree={12} couleur={CRAIE.rose} />

      {/* <html> enveloppe tout : une accolade à gauche, de <html> à </html> */}
      {accolade > 0 && (
        <group>
          <Trait a={[-1.47, yLigne(1)]} b={[-1.47, yLigne(8)]} debut={L.tout - 4} duree={14} couleur={CRAIE.jaune} ep={0.022} opacite={accolade} />
          <Trait a={[-1.47, yLigne(1)]} b={[-1.43, yLigne(1)]} debut={L.tout - 6} duree={3} couleur={CRAIE.jaune} ep={0.022} opacite={accolade} />
          <Trait a={[-1.47, yLigne(8)]} b={[-1.43, yLigne(8)]} debut={L.tout + 10} duree={3} couleur={CRAIE.jaune} ep={0.022} opacite={accolade} />
        </group>
      )}

      {/* la tête (head) en bleu, le corps (body) en orange */}
      <CadreBloc de={2} a={4} debut={L.onglet + 34} couleur={CRAIE.bleu} />
      <CadreBloc de={5} a={7} debut={L.affiche + 30} couleur={CRAIE.orange} />
      {/* « comme une personne : la tête réfléchit, le corps se montre » */}
      {f < L.enregistre && (
        <group>
          <MotCraie texte="la tête" cx={1.0} y={yLigne(3) + 0.07} taille={0.09} debut={L.personne + 10} duree={10} couleur={CRAIE.bleu} />
          <MotCraie texte="réfléchit" cx={1.0} y={yLigne(3) - 0.07} taille={0.075} debut={L.reflechit} duree={12} couleur={CRAIE.bleu} />
          <MotCraie texte="le corps" cx={1.0} y={yLigne(6) + 0.07} taille={0.09} debut={L.montre - 12} duree={10} couleur={CRAIE.orange} />
          <MotCraie texte="se montre" cx={1.0} y={yLigne(6) - 0.07} taille={0.075} debut={L.montre} duree={12} couleur={CRAIE.orange} />
        </group>
      )}

      {/* chaque balise s'ouvre (jaune) … et se ferme (rose) */}
      <Souligne ligne={1} de={0} a={6} debut={L.ouvre} couleur={CRAIE.jaune} />
      <Souligne ligne={2} de={2} a={8} debut={L.ouvre + 4} couleur={CRAIE.jaune} />
      <Souligne ligne={5} de={2} a={8} debut={L.ouvre + 8} couleur={CRAIE.jaune} />
      <Souligne ligne={4} de={2} a={9} debut={L.ferme} couleur={CRAIE.rose} />
      <Souligne ligne={7} de={2} a={9} debut={L.ferme + 4} couleur={CRAIE.rose} />
      <Souligne ligne={8} de={0} a={7} debut={L.ferme + 8} couleur={CRAIE.rose} />
      {/* la barre oblique, entourée */}
      <CercleCraie c={[xCar(3), yLigne(4)]} r={0.085} debut={L.oblique - 6} duree={10} couleur={CRAIE.rose} ep={0.016} />
      <CercleCraie c={[xCar(3), yLigne(7)]} r={0.085} debut={L.oblique} duree={10} couleur={CRAIE.rose} ep={0.016} />
      <CercleCraie c={[xCar(1), yLigne(8)]} r={0.085} debut={L.oblique + 6} duree={10} couleur={CRAIE.rose} ep={0.016} />
      {/* « Ferme toujours. » : les fermetures repassées à la craie */}
      <Souligne ligne={4} de={2} a={9} debut={L.fermeToujours} couleur={CRAIE.rose} ep={0.035} />
      <Souligne ligne={7} de={2} a={9} debut={L.fermeToujours + 4} couleur={CRAIE.rose} ep={0.035} />
      <Souligne ligne={8} de={0} a={7} debut={L.fermeToujours + 8} couleur={CRAIE.rose} ep={0.035} />

      <Preparation />

      {/* le résultat : l'onglet affiche le <title>, la page affiche le body */}
      <Navigateur />
      <FlecheCraie a={[xCar(27) + 0.04, yLigne(3)]} b={[0.84, 0.24]} debut={L.souvre + 16} duree={12} couleur={CRAIE.bleu} ep={0.022} />
      <FlecheCraie a={[xCar(20) + 0.06, yLigne(6)]} b={[0.56, -0.2]} debut={L.bonjour} duree={12} couleur={CRAIE.orange} ep={0.022} />
    </group>
  );
};
