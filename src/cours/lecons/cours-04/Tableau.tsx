import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {Mat, SALLE} from '../../Salle';
import {cles, rebond} from '../../anim3d';
import {CercleCraie, CRAIE, MotCraie, Trait} from '../../Craie';
import {LARGEUR_CAR, TexteCraie} from '../../TexteCraie';
import {L} from './reperes';

/*
 * cours#4 — Titres et paragraphes.
 * Colonne de gauche : les lignes de code (h1, h2, p), puis « h = heading », la rangée h1…h6,
 * et les trois h1 d'Inès (deux barrés).
 * Colonne de droite : une fenêtre de navigateur (texte minuscule au début, puis titre, sous-titre,
 * paragraphe) et, dessous, le sommaire d'un livre (titre, chapitres, parties).
 * Coordonnées locales du tableau : x -1.5..1.5, y -1.2..1.2.
 */

const TAILLE = 0.115;
const CAR = TAILLE * LARGEUR_CAR;
const X0 = -1.42;
const Y_CODE = [0.87, 0.6, 0.33, 0.09];

const duree = (code: string) => Math.max(12, Math.round(code.trim().length * 1.3));

export const LIGNES: {code: string; debut: number}[] = [
  {code: '<h1>Giresse</h1>', debut: L.balise},
  {code: '<h2>Qui suis-je ?</h2>', debut: L.h2},
  {code: "<p>J'apprends à créer", debut: L.baliseP},
  {code: '   des sites web.</p>', debut: L.baliseP + 30},
];

const nbVisibles = (f: number, l: {code: string; debut: number}) => {
  const indent = l.code.length - l.code.trimStart().length;
  const n = Math.floor(cles(f, [[l.debut, 0], [l.debut + duree(l.code), l.code.length - indent]], Easing.linear));
  return n <= 0 ? 0 : indent + n;
};

/** Ligne de code : balises en jaune, contenu en blanc */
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
            couleur={seg.startsWith('<') ? CRAIE.jaune : CRAIE.blanc}
            visibles={Math.max(0, Math.min(seg.length, visibles - de))}
          />
        );
      })}
    </>
  );
};

/** Texte de craie aligné à gauche, écrit caractère par caractère */
const TexteG: React.FC<{texte: string; x: number; y: number; taille: number; debut: number; duree?: number; couleur?: string; opacite?: number}> = ({
  texte,
  x,
  y,
  taille,
  debut,
  duree: d = Math.max(8, texte.length * 1.2),
  couleur = CRAIE.blanc,
  opacite = 1,
}) => {
  const f = useCurrentFrame();
  const n = Math.floor(cles(f, [[debut, 0], [debut + d, texte.length]], Easing.linear));
  if (n <= 0) return null;
  return <TexteCraie texte={texte} position={[x, y, 0.006]} taille={taille} couleur={couleur} visibles={n} opacite={opacite} />;
};

/** Rangée h1 … h6 : chaque niveau un peu plus petit */
const NIVEAUX = [
  {t: 'h1', s: 0.17, debut: L.un},
  {t: 'h2', s: 0.14, debut: L.h2 + 4},
  {t: 'h3', s: 0.115, debut: L.h3},
  {t: 'h4', s: 0.095, debut: L.suite - 6},
  {t: 'h5', s: 0.08, debut: L.suite + 4},
  {t: 'h6', s: 0.065, debut: L.h6},
];
const Y_NIVEAUX = -0.41;
const xNiveaux = (() => {
  let x = -1.4;
  return NIVEAUX.map((n) => {
    const x0 = x;
    x += 2 * n.s * LARGEUR_CAR + 0.08;
    return x0;
  });
})();

/** Les trois <h1> d'Inès : deux sont barrés, le premier est entouré */
const X_H1 = [-1.2, -0.75, -0.3];
const Y_H1 = -0.72;

/** La fenêtre de navigateur (en haut à droite) */
const FEN = {x: 0.815, y: 0.5, w: 1.27, h: 0.9};

const Surligne: React.FC<{x: number; y: number; w: number; debut: number}> = ({x, y, w, debut}) => {
  const f = useCurrentFrame();
  const p = cles(f, [[debut, 0], [debut + 10, 1]]);
  if (p <= 0) return null;
  return (
    <mesh position={[x + (w * p) / 2, y, 0.022]}>
      <boxGeometry args={[w * p, 0.03, 0.004]} />
      <meshBasicMaterial color="#ffd479" transparent opacity={0.85} />
    </mesh>
  );
};

const Navigateur: React.FC = () => {
  const f = useCurrentFrame();
  const s = Math.max(0.001, rebond(f, 4, 12));
  const xg = -FEN.w / 2 + 0.06; // marge gauche de la page
  const pop = (debut: number) => Math.max(0.001, rebond(f, debut, 11));
  const tinyOpacite = cles(f, [[L.grand - 6, 1], [L.grand, 0]]);
  return (
    <group position={[FEN.x, FEN.y, 0.03]} scale={[s, s, s]}>
      <mesh castShadow>
        <boxGeometry args={[FEN.w, FEN.h, 0.02]} />
        <Mat c="#fffdf7" />
      </mesh>
      <mesh position={[0, FEN.h / 2 - 0.055, 0.012]}>
        <boxGeometry args={[FEN.w, 0.11, 0.01]} />
        <Mat c="#d9dee6" />
      </mesh>
      {['#e07a5f', '#f2b134', '#81b29a'].map((c, i) => (
        <mesh key={c} position={[-FEN.w / 2 + 0.06 + i * 0.05, FEN.h / 2 - 0.055, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.01, 8]} />
          <Mat c={c} />
        </mesh>
      ))}
      <mesh position={[0.05, FEN.h / 2 - 0.06, 0.02]}>
        <boxGeometry args={[0.42, 0.085, 0.01]} />
        <Mat c="#fffdf7" />
      </mesh>
      <TexteCraie texte="Mon site" position={[0.05, FEN.h / 2 - 0.06, 0.03]} taille={0.05} couleur="#22223b" ancre="center" />

      {/* avant : un texte minuscule, perdu en haut de la page */}
      {tinyOpacite > 0 && (
        <TexteCraie texte="Giresse Qui suis-je ? J'apprends à créer des sites web." position={[xg, 0.3, 0.02]} taille={0.022} couleur="#4a4e69" opacite={tinyOpacite} />
      )}
      {/* après : un vrai titre, un sous-titre, un paragraphe */}
      {f >= L.grand && (
        <group position={[xg, 0.2, 0.02]} scale={[pop(L.grand), pop(L.grand), 1]}>
          <TexteCraie texte="Giresse" position={[0, 0, 0]} taille={0.16} couleur="#22223b" />
        </group>
      )}
      {f >= L.h6 + 12 && (
        <group position={[xg, 0.0, 0.02]} scale={[pop(L.h6 + 12), pop(L.h6 + 12), 1]}>
          <TexteCraie texte="Qui suis-je ?" position={[0, 0, 0]} taille={0.1} couleur="#33354f" />
        </group>
      )}
      {f >= L.chaque && (
        <group position={[xg, -0.17, 0.02]} scale={[pop(L.chaque), pop(L.chaque), 1]}>
          <TexteCraie texte="J'apprends à créer des sites web." position={[0, 0, 0]} taille={0.056} couleur="#4a4e69" />
        </group>
      )}
      {/* « un vrai titre, un sous-titre, un paragraphe » : surligneur jaune */}
      <Surligne x={xg} y={0.2 - 0.1} w={7 * 0.16 * LARGEUR_CAR} debut={L.vraiTitre} />
      <Surligne x={xg} y={-0.065} w={13 * 0.1 * LARGEUR_CAR} debut={L.sousTitre} />
      <Surligne x={xg} y={-0.21} w={33 * 0.056 * LARGEUR_CAR} debut={L.paragraphe} />
    </group>
  );
};

/** Le sommaire d'un livre (en bas à droite) : titre, chapitres, parties */
const Sommaire: React.FC = () => {
  const x = 0.25;
  const xn = 1.12; // colonne des niveaux
  const lignes = [
    {t: 'Mon livre', s: 0.1, y: -0.42, dx: 0, debut: L.livre, n: 'h1'},
    {t: 'Chapitre 1', s: 0.08, y: -0.6, dx: 0.1, debut: L.chapitres, n: 'h2'},
    {t: 'Partie A', s: 0.066, y: -0.76, dx: 0.2, debut: L.parties, n: 'h3'},
    {t: 'Chapitre 2', s: 0.08, y: -0.92, dx: 0.1, debut: L.chapitres + 14, n: 'h2'},
  ];
  return (
    <group>
      <TexteG texte="le sommaire d'un livre" x={x} y={-0.2} taille={0.06} debut={L.sommaire} couleur={CRAIE.rose} />
      <Trait a={[x, -0.25]} b={[x + 22 * 0.06 * LARGEUR_CAR, -0.25]} debut={L.sommaire + 20} duree={8} couleur={CRAIE.rose} ep={0.012} />
      {lignes.map((l) => (
        <group key={l.t}>
          <TexteG texte={l.t} x={x + l.dx} y={l.y} taille={l.s} debut={l.debut} />
          <TexteG texte={l.n} x={xn} y={l.y} taille={0.075} debut={l.debut + 10} couleur={CRAIE.jaune} />
        </group>
      ))}
    </group>
  );
};

export const TitresParagraphes: React.FC = () => {
  const f = useCurrentFrame();
  const B = SALLE.tableau;
  const enCours = LIGNES.findIndex((l) => f >= l.debut - 2 && f < l.debut + duree(l.code) + 6);
  const visEnCours = enCours >= 0 ? nbVisibles(f, LIGNES[enCours]) : 0;
  const clignote = Math.floor(f / 8) % 2 === 0;
  const heading = cles(f, [[L.siTu, 1], [L.siTu + 12, 0]]);
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      {LIGNES.map((l, i) => (
        <LigneCode key={i} code={l.code} y={Y_CODE[i]} visibles={nbVisibles(f, l)} />
      ))}
      {enCours >= 0 && clignote && (
        <mesh position={[X0 + visEnCours * CAR + 0.02, Y_CODE[enCours], 0.008]}>
          <boxGeometry args={[0.018, TAILLE * 1.2, 0.004]} />
          <meshBasicMaterial color={CRAIE.blanc} />
        </mesh>
      )}

      {/* « H, comme heading » … puis « c'est le CSS qui gère la taille » */}
      {heading > 0 && <TexteG texte="h = heading (titre)" x={-1.4} y={-0.13} taille={0.075} debut={L.heading} couleur={CRAIE.rose} opacite={heading} />}
      <TexteG texte="la taille ? le CSS !" x={-1.4} y={-0.13} taille={0.075} debut={L.css - 4} couleur={CRAIE.bleu} />

      {/* h1 … h6, du plus grand au plus petit */}
      {NIVEAUX.map((n, i) => (
        <TexteG key={n.t} texte={n.t} x={xNiveaux[i]} y={Y_NIVEAUX} taille={n.s} debut={n.debut} duree={6} couleur={CRAIE.jaune} />
      ))}
      <Trait a={[xNiveaux[0], Y_NIVEAUX - 0.11]} b={[xNiveaux[0] + 2 * 0.17 * LARGEUR_CAR, Y_NIVEAUX - 0.11]} debut={L.grand} duree={8} couleur={CRAIE.rose} ep={0.022} />

      {/* les trois h1 d'Inès : deux barrés, un seul garde sa place */}
      {X_H1.map((x, i) => (
        <MotCraie key={i} texte="<h1>" cx={x} y={Y_H1} taille={0.11} debut={L.bien + i * 7} duree={7} couleur={CRAIE.jaune} />
      ))}
      {[1, 2].map((i) => (
        <Trait key={i} a={[X_H1[i] - 0.2, Y_H1 - 0.06]} b={[X_H1[i] + 0.2, Y_H1 + 0.07]} debut={L.non + (i - 1) * 6} duree={6} couleur={CRAIE.rose} ep={0.035} />
      ))}
      <CercleCraie c={[X_H1[0], Y_H1]} r={1} sx={0.24} sy={0.12} debut={L.seul} duree={12} couleur={CRAIE.jaune} ep={0.012} />
      <TexteG texte="1 seul h1 par page" x={-1.4} y={-0.94} taille={0.075} debut={L.seul + 6} couleur={CRAIE.jaune} />

      {/* « le HTML dit juste : ceci est un titre » */}
      <Trait a={[X0, Y_CODE[0] - 0.075]} b={[X0 + 4 * CAR, Y_CODE[0] - 0.075]} debut={L.ceci} duree={8} couleur={CRAIE.rose} ep={0.022} />

      <Navigateur />
      <Sommaire />
    </group>
  );
};
