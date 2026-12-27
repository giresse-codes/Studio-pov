import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {Mat, SALLE} from '../../Salle';
import {cles, rebond} from '../../anim3d';
import {CRAIE, Trait} from '../../Craie';
import {LARGEUR_CAR, TexteCraie} from '../../TexteCraie';
import {L} from './reperes';

/*
 * cours#6 — Les images.
 * Colonne de gauche : la balise img (src = OÙ ?, alt = QUOI ?), « </img> » barré, puis l'arborescence
 * mon-site / index.html / images / photo.jpg, parcourue par un point « GPS ».
 * Colonne de droite : la fenêtre de navigateur (image cassée qui clignote, texte alt, puis la vraie image),
 * « lu à voix haute », et les trois noms de fichier faux, barrés.
 * Coordonnées locales du tableau : x -1.5..1.5, y -1.2..1.2.
 */

const TAILLE = 0.095;
const CAR = TAILLE * LARGEUR_CAR;
const X0 = -1.38;
const Y = [0.95, 0.76, 0.57];
const x = (i: number) => X0 + i * CAR;

/** Morceaux de code écrits chacun au moment où la voix en parle (colonne `col` de la ligne `ligne`) */
type Morceau = {texte: string; ligne: number; col: number; debut: number; duree?: number};
export const MORCEAUX: Morceau[] = [
  {texte: '<img', ligne: 0, col: 0, debut: L.img - 4, duree: 10},
  {texte: ' src="', ligne: 0, col: 4, debut: L.src, duree: 8},
  {texte: '"', ligne: 0, col: 26, debut: L.src + 8, duree: 2},
  {texte: 'images/photo.jpg', ligne: 0, col: 10, debut: L.chemin2, duree: 36},
  {texte: '     alt="Photo de moi', ligne: 1, col: 0, debut: L.alt, duree: 20},
  {texte: '       en train de coder"', ligne: 2, col: 0, debut: L.description, duree: 22},
  {texte: '>', ligne: 2, col: 25, debut: L.description + 24, duree: 2},
];
export const dureeMorceau = (m: Morceau) => m.duree ?? Math.max(8, Math.round(m.texte.trim().length * 1.3));

/** Texte écrit caractère par caractère, en morceaux colorés : balise jaune, attribut bleu, valeur blanche */
const MorceauCode: React.FC<{m: Morceau}> = ({m}) => {
  const f = useCurrentFrame();
  const indent = m.texte.length - m.texte.trimStart().length;
  const n = Math.floor(cles(f, [[m.debut, 0], [m.debut + dureeMorceau(m), m.texte.length - indent]], Easing.linear));
  if (n <= 0) return null;
  const visibles = indent + n;
  const segments = m.texte.split(/(<img|>|[a-z]+(?==)|=|")/).filter((s) => s && s.length > 0);
  let depart = 0;
  return (
    <>
      {segments.map((seg, i) => {
        const de = depart;
        depart += seg.length;
        if (seg.trim() === '') return null;
        const couleur = seg.startsWith('<') || seg === '>' ? CRAIE.jaune : /^[a-z]+$/.test(seg) && m.texte[de + seg.length] === '=' ? CRAIE.bleu : CRAIE.blanc;
        return (
          <TexteCraie
            key={i}
            texte={seg}
            position={[x(m.col + de), Y[m.ligne], 0.006]}
            taille={TAILLE}
            couleur={couleur}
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
  x: px,
  y,
  taille,
  debut,
  duree: d = Math.max(8, texte.length * 1.2),
  couleur = CRAIE.blanc,
  opacite = 1,
}) => {
  const f = useCurrentFrame();
  const n = Math.floor(cles(f, [[debut, 0], [debut + d, texte.length]], Easing.linear));
  if (n <= 0 || opacite <= 0) return null;
  return <TexteCraie texte={texte} position={[px, y, 0.006]} taille={taille} couleur={couleur} visibles={n} opacite={opacite} />;
};

/* ---------- L'arborescence ---------- */

const ARBRE = [
  {t: 'mon-site/', x: -1.36, y: -0.15, debut: L.monSite, dossier: true},
  {t: 'index.html', x: -1.1, y: -0.38, debut: L.index, dossier: false},
  {t: 'images/', x: -1.1, y: -0.6, debut: L.images, dossier: true},
  {t: 'photo.jpg', x: -0.84, y: -0.82, debut: L.photo, dossier: false},
];
const T_ARBRE = 0.085;
// le chemin suivi par le GPS : de index.html, on remonte au tronc, on descend dans images/, puis photo.jpg
const GPS: [number, number][] = [
  [-1.14, -0.38],
  [-1.28, -0.38],
  [-1.28, -0.6],
  [-1.14, -0.6],
  [-1.03, -0.67],
  [-1.03, -0.82],
  [-0.88, -0.82],
];

const PointGps: React.FC = () => {
  const f = useCurrentFrame();
  const debut = L.suit;
  const fin = L.gps + 12;
  if (f < debut || f > L.erreurs + 10) return null;
  const p = cles(f, [[debut, 0], [fin, 1]], Easing.inOut(Easing.quad));
  // position le long de la polyligne
  const longueurs = GPS.slice(1).map((b, i) => Math.hypot(b[0] - GPS[i][0], b[1] - GPS[i][1]));
  const total = longueurs.reduce((a, b) => a + b, 0);
  let reste = p * total;
  let pos = GPS[GPS.length - 1];
  for (let i = 0; i < longueurs.length; i++) {
    if (reste <= longueurs[i]) {
      const k = reste / longueurs[i];
      pos = [GPS[i][0] + (GPS[i + 1][0] - GPS[i][0]) * k, GPS[i][1] + (GPS[i + 1][1] - GPS[i][1]) * k];
      break;
    }
    reste -= longueurs[i];
  }
  const op = cles(f, [[L.erreurs, 1], [L.erreurs + 10, 0]]);
  return (
    <mesh position={[pos[0], pos[1], 0.02]}>
      <circleGeometry args={[0.035, 20]} />
      <meshBasicMaterial color={CRAIE.rose} transparent opacity={op} />
    </mesh>
  );
};

const Arbre: React.FC = () => {
  const f = useCurrentFrame();
  const perdu = cles(f, [[L.perd, 0], [L.perd + 6, 1], [L.erreurs, 1], [L.erreurs + 10, 0]]);
  return (
    <group>
      {ARBRE.map((n) => (
        <TexteG key={n.t} texte={n.t} x={n.x} y={n.y} taille={T_ARBRE} debut={n.debut} couleur={n.dossier ? CRAIE.jaune : CRAIE.blanc} />
      ))}
      {/* traits de l'arbre */}
      <Trait a={[-1.28, -0.22]} b={[-1.28, -0.6]} debut={L.index - 4} duree={10} ep={0.014} />
      <Trait a={[-1.28, -0.38]} b={[-1.14, -0.38]} debut={L.index} duree={4} ep={0.014} />
      <Trait a={[-1.28, -0.6]} b={[-1.14, -0.6]} debut={L.images} duree={4} ep={0.014} />
      <Trait a={[-1.03, -0.67]} b={[-1.03, -0.82]} debut={L.photo - 4} duree={5} ep={0.014} />
      <Trait a={[-1.03, -0.82]} b={[-0.88, -0.82]} debut={L.photo} duree={4} ep={0.014} />
      {/* le chemin images/photo.jpg suivi comme un GPS */}
      <Trait a={GPS[0]} b={GPS[1]} debut={L.suit} duree={6} couleur={CRAIE.rose} ep={0.02} />
      <Trait a={GPS[1]} b={GPS[2]} debut={L.suit + 6} duree={8} couleur={CRAIE.rose} ep={0.02} />
      <Trait a={GPS[2]} b={GPS[3]} debut={L.suit + 14} duree={5} couleur={CRAIE.rose} ep={0.02} />
      <Trait a={GPS[3]} b={GPS[4]} debut={L.suit + 19} duree={4} couleur={CRAIE.rose} ep={0.02} />
      <Trait a={GPS[4]} b={GPS[5]} debut={L.suit + 23} duree={5} couleur={CRAIE.rose} ep={0.02} />
      <Trait a={GPS[5]} b={GPS[6]} debut={L.suit + 28} duree={4} couleur={CRAIE.rose} ep={0.02} />
      <TexteG texte="GPS" x={-0.35} y={-0.82} taille={0.07} debut={L.gps + 4} couleur={CRAIE.rose} />
      {/* « une seule lettre fausse, et il se perd » */}
      {perdu > 0 && <TexteCraie texte="?" position={[-0.1, -0.78, 0.006]} taille={0.14} couleur={CRAIE.rose} opacite={perdu} />}
    </group>
  );
};

/* ---------- La fenêtre de navigateur ---------- */

const FEN = {x: 0.99, y: 0.5, w: 0.95, h: 0.85};

/** L'icône d'image cassée : un cadre gris, une montagne, un coin déchiré, une croix rouge */
const ImageCassee: React.FC<{opacite: number}> = ({opacite}) => (
  <group>
    <mesh>
      <boxGeometry args={[0.3, 0.24, 0.004]} />
      <meshBasicMaterial color="#c9ccd6" transparent opacity={opacite} />
    </mesh>
    <mesh position={[0, 0, 0.003]}>
      <boxGeometry args={[0.26, 0.2, 0.004]} />
      <meshBasicMaterial color="#eef0f4" transparent opacity={opacite} />
    </mesh>
    <mesh position={[-0.03, -0.06, 0.006]} rotation={[0, 0, Math.PI / 4]}>
      <boxGeometry args={[0.1, 0.1, 0.004]} />
      <meshBasicMaterial color="#9aa0b0" transparent opacity={opacite} />
    </mesh>
    <mesh position={[0.07, 0.05, 0.006]}>
      <circleGeometry args={[0.025, 16]} />
      <meshBasicMaterial color="#9aa0b0" transparent opacity={opacite} />
    </mesh>
    {[1, -1].map((s) => (
      <mesh key={s} position={[0.13, 0.1, 0.01]} rotation={[0, 0, (s * Math.PI) / 4]}>
        <boxGeometry args={[0.09, 0.022, 0.004]} />
        <meshBasicMaterial color="#d64545" transparent opacity={opacite} />
      </mesh>
    ))}
  </group>
);

/** La photo qui s'affiche enfin : paysage de vacances (ciel, soleil, collines, mer) */
const Photo: React.FC = () => (
  <group>
    <mesh>
      <boxGeometry args={[0.8, 0.52, 0.004]} />
      <meshBasicMaterial color="#8ecae6" />
    </mesh>
    <mesh position={[0.24, 0.12, 0.003]}>
      <circleGeometry args={[0.07, 24]} />
      <meshBasicMaterial color="#ffd166" />
    </mesh>
    <mesh position={[0, -0.19, 0.004]}>
      <boxGeometry args={[0.8, 0.14, 0.004]} />
      <meshBasicMaterial color="#3a86c8" />
    </mesh>
    <mesh position={[-0.2, -0.13, 0.005]}>
      <circleGeometry args={[0.2, 32, 0, Math.PI]} />
      <meshBasicMaterial color="#6ab04c" />
    </mesh>
    <mesh position={[0.12, -0.13, 0.005]}>
      <circleGeometry args={[0.13, 32, 0, Math.PI]} />
      <meshBasicMaterial color="#4f9a3a" />
    </mesh>
  </group>
);

const Navigateur: React.FC = () => {
  const f = useCurrentFrame();
  const s = Math.max(0.001, rebond(f, 2, 12));
  const ok = f >= L.marche;
  const clignote = 0.55 + 0.45 * Math.cos(f * 0.25);
  const altVisible = cles(f, [[L.charge, 0], [L.charge + 8, 1]]);
  const pop = Math.max(0.001, rebond(f, L.marche, 11));
  return (
    <group position={[FEN.x, FEN.y, 0.03]} scale={[s, s, s]}>
      <mesh castShadow>
        <boxGeometry args={[FEN.w, FEN.h, 0.02]} />
        <Mat c="#fffdf7" />
      </mesh>
      <mesh position={[0, FEN.h / 2 - 0.06, 0.012]}>
        <boxGeometry args={[FEN.w, 0.12, 0.01]} />
        <Mat c="#d9dee6" />
      </mesh>
      {['#e07a5f', '#f2b134', '#81b29a'].map((c, i) => (
        <mesh key={c} position={[-FEN.w / 2 + 0.05 + i * 0.045, FEN.h / 2 - 0.06, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.01, 8]} />
          <Mat c={c} />
        </mesh>
      ))}
      <mesh position={[0.02, FEN.h / 2 - 0.06, 0.016]}>
        <boxGeometry args={[0.38, 0.085, 0.01]} />
        <Mat c="#fffdf7" />
      </mesh>
      <TexteCraie texte="Mon site" position={[0.02, FEN.h / 2 - 0.06, 0.03]} taille={0.045} couleur="#22223b" ancre="center" />

      {ok ? (
        <group position={[0, -0.05, 0.02]} scale={[pop, pop, 1]}>
          <Photo />
        </group>
      ) : (
        <group position={[0, -0.0, 0.02]}>
          <group position={[0, 0.05, 0]}>
            <ImageCassee opacite={clignote} />
          </group>
          {altVisible > 0 && (
            <TexteCraie texte="Photo de moi en train de coder" position={[0, -0.16, 0.004]} taille={0.036} couleur="#4a4e69" ancre="center" opacite={altVisible} />
          )}
        </group>
      )}
    </group>
  );
};

/* ---------- Les noms de fichier faux ---------- */

const NomFaux: React.FC<{avant: string; faute: string; apres: string; y: number; debut: number; barre: number}> = ({avant, faute, apres, y, debut, barre}) => {
  const t = 0.072;
  const c = t * LARGEUR_CAR;
  const x0 = 0.52;
  const tout = avant + faute + apres;
  return (
    <group>
      <TexteG texte={avant} x={x0} y={y} taille={t} debut={debut} duree={Math.max(4, avant.length)} />
      <TexteG texte={faute} x={x0 + avant.length * c} y={y} taille={t} debut={debut + avant.length} duree={Math.max(3, faute.length)} couleur={CRAIE.rose} />
      <TexteG texte={apres} x={x0 + (avant.length + faute.length) * c} y={y} taille={t} debut={debut + avant.length + faute.length} duree={Math.max(3, apres.length)} />
      {/* la faute soulignée, puis le nom barré */}
      {faute.trim() === '' ? (
        // l'espace : un petit « ^ » rose dessous (un trait ferait croire à un « _ »)
        <group>
          <Trait a={[x0 + (avant.length + 0.5) * c - 0.025, y - 0.1]} b={[x0 + (avant.length + 0.5) * c, y - 0.055]} debut={debut + tout.length + 2} duree={3} couleur={CRAIE.rose} ep={0.014} />
          <Trait a={[x0 + (avant.length + 0.5) * c, y - 0.055]} b={[x0 + (avant.length + 0.5) * c + 0.025, y - 0.1]} debut={debut + tout.length + 5} duree={3} couleur={CRAIE.rose} ep={0.014} />
        </group>
      ) : (
        <Trait a={[x0 + avant.length * c, y - 0.06]} b={[x0 + (avant.length + faute.length) * c, y - 0.06]} debut={debut + tout.length + 2} duree={5} couleur={CRAIE.rose} ep={0.016} />
      )}
      <Trait a={[x0 - 0.03, y - 0.04]} b={[x0 + tout.length * c + 0.03, y + 0.05]} debut={barre} duree={7} couleur={CRAIE.rose} ep={0.026} />
    </group>
  );
};

/* ---------- Tableau complet ---------- */

export const Images: React.FC = () => {
  const f = useCurrentFrame();
  const B = SALLE.tableau;
  const enCours = MORCEAUX.findIndex((m) => f >= m.debut - 2 && f < m.debut + dureeMorceau(m) + 6);
  const clignote = Math.floor(f / 8) % 2 === 0;
  let curseur: [number, number] | null = null;
  if (enCours >= 0) {
    const m = MORCEAUX[enCours];
    const indent = m.texte.length - m.texte.trimStart().length;
    const n = Math.floor(cles(f, [[m.debut, 0], [m.debut + dureeMorceau(m), m.texte.length - indent]], Easing.linear));
    curseur = [x(m.col + indent + Math.max(0, n)) + 0.02, Y[m.ligne]];
  }
  const fermeture = cles(f, [[L.ferme - 4, 0], [L.ferme + 2, 1]]);
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      {MORCEAUX.map((m, i) => (
        <MorceauCode key={i} m={m} />
      ))}
      {curseur && clignote && (
        <mesh position={[curseur[0], curseur[1], 0.008]}>
          <boxGeometry args={[0.016, TAILLE * 1.2, 0.004]} />
          <meshBasicMaterial color={CRAIE.blanc} />
        </mesh>
      )}

      {/* « elle ne se ferme pas » : </img> barré */}
      {fermeture > 0 && (
        <group>
          <TexteG texte="</img>" x={-1.36} y={0.33} taille={0.085} debut={L.ferme - 4} duree={6} couleur={CRAIE.jaune} />
          <Trait a={[-1.39, 0.29]} b={[-1.36 + 6 * 0.085 * LARGEUR_CAR + 0.03, 0.38]} debut={L.ferme + 6} duree={6} couleur={CRAIE.rose} ep={0.026} />
          <TexteG texte="ne se ferme pas" x={-0.8} y={0.33} taille={0.065} debut={L.ferme + 8} couleur={CRAIE.rose} />
        </group>
      )}

      {/* src = OÙ ? ; alt = QUOI ? */}
      <Trait a={[x(5), Y[0] - 0.075]} b={[x(8), Y[0] - 0.075]} debut={L.endroit} duree={6} couleur={CRAIE.rose} ep={0.02} />
      <TexteG texte="OÙ ?" x={x(27) + 0.04} y={Y[0]} taille={0.075} debut={L.endroit + 4} couleur={CRAIE.rose} />
      <Trait a={[x(5), Y[1] - 0.075]} b={[x(8), Y[1] - 0.075]} debut={L.description + 2} duree={6} couleur={CRAIE.bleu} ep={0.02} />
      <TexteG texte="QUOI ?" x={x(26) + 0.04} y={Y[2]} taille={0.075} debut={L.description + 28} couleur={CRAIE.bleu} />
      {/* « Ne l'oublie jamais » : alt entouré */}
      <Trait a={[x(5) - 0.02, Y[1] + 0.075]} b={[x(8) + 0.02, Y[1] + 0.075]} debut={L.jamais} duree={4} couleur={CRAIE.jaune} ep={0.014} />
      <Trait a={[x(8) + 0.02, Y[1] + 0.075]} b={[x(8) + 0.02, Y[1] - 0.095]} debut={L.jamais + 4} duree={3} couleur={CRAIE.jaune} ep={0.014} />
      <Trait a={[x(8) + 0.02, Y[1] - 0.095]} b={[x(5) - 0.02, Y[1] - 0.095]} debut={L.jamais + 7} duree={4} couleur={CRAIE.jaune} ep={0.014} />
      <Trait a={[x(5) - 0.02, Y[1] - 0.095]} b={[x(5) - 0.02, Y[1] + 0.075]} debut={L.jamais + 11} duree={3} couleur={CRAIE.jaune} ep={0.014} />

      <Arbre />
      <PointGps />

      <Navigateur />
      {/* « lu à voix haute » (lecteur d'écran) : haut-parleur et ondes */}
      {f >= L.voix && (
        <group position={[0.6, -0.08, 0.01]} scale={Math.max(0.001, rebond(f, L.voix, 12))}>
          <mesh position={[-0.03, 0, 0]}>
            <boxGeometry args={[0.04, 0.05, 0.004]} />
            <meshBasicMaterial color={CRAIE.blanc} />
          </mesh>
          <mesh position={[0.0, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <circleGeometry args={[0.05, 3]} />
            <meshBasicMaterial color={CRAIE.blanc} />
          </mesh>
        </group>
      )}
      {[0.07, 0.11].map((r, i) => (
        <group key={r} position={[0.6, -0.08, 0]}>
          <Trait a={[r * 0.7, r * 0.7]} b={[r, 0]} debut={L.voix + 4 + i * 3} duree={3} ep={0.012} />
          <Trait a={[r, 0]} b={[r * 0.7, -r * 0.7]} debut={L.voix + 6 + i * 3} duree={3} ep={0.012} />
        </group>
      ))}
      <TexteG texte="lu à voix haute" x={0.76} y={-0.08} taille={0.06} debut={L.voix + 2} couleur={CRAIE.bleu} />

      {/* les trois erreurs les plus courantes */}
      <NomFaux avant="" faute="P" apres="hoto.jpg" y={-0.33} debut={L.photoMaj} barre={L.photoMaj + 30} />
      <NomFaux avant="photo.jp" faute="e" apres="g" y={-0.55} debut={L.jpeg} barre={L.jpeg + 30} />
      <NomFaux avant="photo" faute=" " apres="vacances.jpg" y={-0.77} debut={L.espace} barre={L.espace + 24} />
    </group>
  );
};
