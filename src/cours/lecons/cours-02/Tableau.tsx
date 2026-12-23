import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {SALLE} from '../../Salle';
import {cles} from '../../anim3d';
import {CercleCraie, CRAIE, MotCraie, Trait} from '../../Craie';
import {L} from './reperes';

/*
 * cours#2 — un bonhomme à la craie en trois étapes (coordonnées locales du tableau : x -1.5..1.5, y -1.2..1.2) :
 * 1) le squelette « HTML = le contenu », 2) le même bonhomme habillé « CSS = le style »,
 * 3) le bonhomme qui fait un geste, avec des traits de mouvement « JS = l'action ».
 */

type V2 = [number, number];
export const X_FIG = [-1.0, 0, 1.0];
const Y_ETIQUETTE = -0.84;

/* ---------- petits outils de dessin ---------- */

/** Ligne brisée qui se trace d'un bout à l'autre (durée répartie selon la longueur des segments) */
const Ligne: React.FC<{pts: V2[]; debut: number; duree: number; couleur?: string; ep?: number; opacite?: number; ferme?: boolean}> = ({pts, debut, duree, couleur, ep, opacite, ferme}) => {
  const p = ferme ? [...pts, pts[0]] : pts;
  const longueurs = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1]));
  const total = longueurs.reduce((a, b) => a + b, 0);
  let t = debut;
  return (
    <group>
      {longueurs.map((l, i) => {
        const d = (duree * l) / total;
        const el = <Trait key={i} a={p[i]} b={p[i + 1]} debut={t} duree={d} couleur={couleur} ep={ep} opacite={opacite} />;
        t += d;
        return el;
      })}
    </group>
  );
};

/** Aplat de craie de couleur (légèrement transparent) à l'intérieur d'un contour */
const Aplat: React.FC<{pts: V2[]; couleur: string; opacite: number}> = ({pts, couleur, opacite}) => {
  const geo = useMemo(() => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))), [pts]);
  if (opacite <= 0) return null;
  return (
    <mesh geometry={geo} position={[0, 0, 0.002]}>
      <meshBasicMaterial color={couleur} transparent opacity={0.3 * opacite} depthWrite={false} />
    </mesh>
  );
};

const dec = (cx: number, pts: V2[]): V2[] => pts.map(([x, y]) => [cx + x, y]);

/* ---------- le bonhomme ---------- */

/** Squelette (ou corps) du bonhomme, tracé en `duree` frames. `crane` : orbites + dents ; sinon yeux + sourire. */
const Bonhomme: React.FC<{cx: number; debut: number; duree: number; crane?: boolean; sansBrasDroit?: boolean; frisson?: number}> = ({cx, debut, duree, crane = false, sansBrasDroit = false, frisson = 0}) => {
  const f = useCurrentFrame();
  const k = duree / 100; // tout est exprimé en centièmes de la durée totale
  const d = (x: number) => debut + x * k;
  // « ça fait peur » : petit frisson du squelette
  const tremble = frisson > 0 && f > frisson && f < frisson + 28 ? Math.sin((f - frisson) * 2.2) * 0.012 : 0;
  return (
    <group position={[tremble, 0, 0]}>
      {/* tête */}
      <CercleCraie c={[cx, 0.48]} r={0.12} debut={d(0)} duree={14 * k} ep={0.024} />
      {crane ? (
        <>
          <CercleCraie c={[cx - 0.045, 0.5]} r={0.028} debut={d(14)} duree={4 * k} ep={0.016} />
          <CercleCraie c={[cx + 0.045, 0.5]} r={0.028} debut={d(18)} duree={4 * k} ep={0.016} />
          <Trait a={[cx - 0.05, 0.42]} b={[cx + 0.05, 0.42]} debut={d(22)} duree={3 * k} ep={0.014} />
          {[-0.025, 0, 0.025].map((x, i) => (
            <Trait key={i} a={[cx + x, 0.445]} b={[cx + x, 0.4]} debut={d(24) + i} duree={2} ep={0.01} />
          ))}
        </>
      ) : (
        <>
          <CercleCraie c={[cx - 0.045, 0.505]} r={0.018} ep={0.018} debut={d(14)} duree={3 * k} />
          <CercleCraie c={[cx + 0.045, 0.505]} r={0.018} ep={0.018} debut={d(17)} duree={3 * k} />
          {/* sourire : arc du bas */}
          <CercleCraie c={[cx, 0.48]} r={0.07} ep={0.014} depart={Math.PI * 1.2} arc={0.3} debut={d(20)} duree={5 * k} />
        </>
      )}
      {/* cou, épaules, colonne */}
      <Trait a={[cx, 0.36]} b={[cx, 0.32]} debut={d(26)} duree={2 * k} />
      <Trait a={[cx - 0.2, 0.32]} b={[cx + 0.2, 0.32]} debut={d(28)} duree={6 * k} />
      <Trait a={[cx, 0.32]} b={[cx, -0.12]} debut={d(34)} duree={8 * k} />
      {/* côtes (squelette seulement) */}
      {crane &&
        [
          [0.24, 0.11],
          [0.16, 0.12],
          [0.08, 0.1],
        ].map(([y, l], i) => <Trait key={i} a={[cx - l, y]} b={[cx + l, y]} debut={d(42 + i * 3)} duree={3 * k} ep={0.016} />)}
      {/* bassin */}
      <Trait a={[cx - 0.12, -0.12]} b={[cx + 0.12, -0.12]} debut={d(52)} duree={4 * k} />
      {/* bras */}
      <Ligne pts={dec(cx, [[-0.2, 0.32], [-0.27, 0.08], [-0.3, -0.14]])} debut={d(56)} duree={8 * k} />
      <CercleCraie c={[cx - 0.3, -0.17]} r={0.03} debut={d(64)} duree={3 * k} ep={0.018} />
      {!sansBrasDroit && (
        <>
          <Ligne pts={dec(cx, [[0.2, 0.32], [0.27, 0.08], [0.3, -0.14]])} debut={d(67)} duree={8 * k} />
          <CercleCraie c={[cx + 0.3, -0.17]} r={0.03} debut={d(75)} duree={3 * k} ep={0.018} />
        </>
      )}
      {/* jambes et pieds */}
      <Ligne pts={dec(cx, [[-0.09, -0.12], [-0.11, -0.38], [-0.12, -0.6], [-0.2, -0.6]])} debut={d(78)} duree={11 * k} />
      <Ligne pts={dec(cx, [[0.09, -0.12], [0.11, -0.38], [0.12, -0.6], [0.2, -0.6]])} debut={d(89)} duree={11 * k} />
    </group>
  );
};

/* ---------- les vêtements ---------- */

const TSHIRT: V2[] = [
  [-0.22, 0.345],
  [-0.34, 0.17],
  [-0.25, 0.12],
  [-0.18, 0.2],
  [-0.17, -0.15],
  [0.17, -0.15],
  [0.18, 0.2],
  [0.25, 0.12],
  [0.34, 0.17],
  [0.22, 0.345],
  [0.07, 0.36],
  [0, 0.3],
  [-0.07, 0.36],
];
const PANTALON: V2[] = [
  [-0.17, -0.15],
  [0.17, -0.15],
  [0.19, -0.56],
  [0.04, -0.56],
  [0, -0.3],
  [-0.04, -0.56],
  [-0.19, -0.56],
];
const ROBE: V2[] = [
  [-0.2, 0.345],
  [-0.08, 0.36],
  [0, 0.3],
  [0.08, 0.36],
  [0.2, 0.345],
  [0.24, 0.2],
  [0.18, 0.18],
  [0.33, -0.42],
  [-0.33, -0.42],
  [-0.18, 0.18],
  [-0.24, 0.2],
];

/** Tenue 1 : t-shirt bleu, pantalon orange, baskets blanches */
const TenueA: React.FC<{cx: number; debut: number; duree: number; opacite?: number}> = ({cx, debut, duree, opacite = 1}) => {
  const f = useCurrentFrame();
  const k = duree / 100;
  const remplit = (a: number) => cles(f, [[debut + a * k, 0], [debut + (a + 15) * k, 1]]) * opacite;
  return (
    <group>
      <Aplat pts={dec(cx, TSHIRT)} couleur={CRAIE.bleu} opacite={remplit(40)} />
      <Ligne pts={dec(cx, TSHIRT)} ferme debut={debut} duree={40 * k} couleur={CRAIE.bleu} ep={0.026} opacite={opacite} />
      <Aplat pts={dec(cx, PANTALON)} couleur={CRAIE.orange} opacite={remplit(75)} />
      <Ligne pts={dec(cx, PANTALON)} ferme debut={debut + 45 * k} duree={30 * k} couleur={CRAIE.orange} ep={0.026} opacite={opacite} />
      {[-1, 1].map((s) => (
        <Trait key={s} a={[cx + s * 0.07, -0.6]} b={[cx + s * 0.22, -0.6]} debut={debut + (88 + (s + 1) * 5) * k} duree={4 * k} ep={0.06} opacite={opacite} />
      ))}
    </group>
  );
};

/** Tenue 2 (« vêtements différents ») : robe rose et chapeau jaune, sur le même squelette */
const TenueB: React.FC<{cx: number; debut: number; duree: number}> = ({cx, debut, duree}) => {
  const f = useCurrentFrame();
  const k = duree / 100;
  return (
    <group>
      <Aplat pts={dec(cx, ROBE)} couleur={CRAIE.rose} opacite={cles(f, [[debut + 45 * k, 0], [debut + 60 * k, 1]])} />
      <Ligne pts={dec(cx, ROBE)} ferme debut={debut} duree={50 * k} couleur={CRAIE.rose} ep={0.026} />
      {/* chapeau */}
      <Trait a={[cx - 0.2, 0.585]} b={[cx + 0.2, 0.585]} debut={debut + 60 * k} duree={10 * k} couleur={CRAIE.jaune} ep={0.035} />
      <Ligne pts={dec(cx, [[-0.1, 0.59], [-0.1, 0.72], [0.1, 0.72], [0.1, 0.59]])} debut={debut + 70 * k} duree={20 * k} couleur={CRAIE.jaune} ep={0.026} />
      <Trait a={[cx - 0.1, 0.62]} b={[cx + 0.1, 0.62]} debut={debut + 90 * k} duree={10 * k} couleur={CRAIE.rose} ep={0.03} />
    </group>
  );
};

/** Bras droit levé qui fait coucou (pivot à l'épaule), avec les traits de mouvement */
const BrasGeste: React.FC<{cx: number; debut: number; agite: number}> = ({cx, debut, agite}) => {
  const f = useCurrentFrame();
  const rz = f > agite ? Math.sin((f - agite) * 0.22) * 0.32 : 0;
  return (
    <group position={[cx + 0.2, 0.32, 0]}>
      <group rotation={[0, 0, rz]}>
        <Ligne pts={[[0, 0], [0.15, 0.17], [0.2, 0.38]]} debut={debut} duree={10} />
        <CercleCraie c={[0.205, 0.415]} r={0.03} debut={debut + 10} duree={4} ep={0.018} />
      </group>
    </group>
  );
};

const Mouvement: React.FC<{cx: number; debut: number}> = ({cx, debut}) => (
  <group position={[cx + 0.2, 0.32, 0]}>
    {/* arcs autour de la main */}
    {[0.45, 0.53].map((r, i) => (
      <CercleCraie key={r} c={[0, 0]} r={r} depart={1.05} arc={0.13} debut={debut + i * 6} duree={10} couleur={CRAIE.jaune} ep={0.022} />
    ))}
    {/* petits traits de vitesse */}
    {[
      [0.24, 0.5, 0.29, 0.58],
      [0.1, 0.6, 0.12, 0.7],
      [-0.03, 0.58, -0.07, 0.67],
    ].map(([x1, y1, x2, y2], i) => (
      <Trait key={i} a={[x1, y1]} b={[x2, y2]} debut={debut + 14 + i * 4} duree={4} couleur={CRAIE.jaune} ep={0.02} />
    ))}
  </group>
);

/** « un compteur qui monte » : petit chiffre qui augmente à côté du bonhomme 3 */
const Compteur: React.FC<{x: number; y: number; debut: number}> = ({x, y, debut}) => {
  const f = useCurrentFrame();
  if (f < debut) return null;
  const n = Math.min(9, 1 + Math.floor((f - debut) / 4));
  return (
    <group>
      {Array.from({length: 9}).map((_, i) => (
        <MotCraie key={i} texte={String(i + 1)} cx={x} y={y} taille={0.12} debut={debut} duree={1} couleur={CRAIE.jaune} opacite={i + 1 === n ? 1 : 0} />
      ))}
      <MotCraie texte="+1" cx={x} y={y + 0.13} taille={0.055} debut={debut} duree={4} couleur={CRAIE.jaune} opacite={n < 9 ? 1 : 0} />
    </group>
  );
};

/* ---------- le tableau ---------- */

export const BonhommeTroisEtapes: React.FC = () => {
  const f = useCurrentFrame();
  const B = SALLE.tableau;
  const [x1, x2, x3] = X_FIG;
  // tenue 1 du bonhomme 2 : remplacée par la robe sur « vêtements différents »
  const tenueA2 = cles(f, [[L.differents - 4, 1], [L.differents + 8, 0]]);
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      {/* ---------- 1) le squelette : HTML ---------- */}
      {/* la craie dessine le squelette dès la première seconde, et finit sur « Je dessine un bonhomme » */}
      <Bonhomme cx={x1} debut={8} duree={L.dabord - 8} crane frisson={L.peur} />
      <MotCraie texte="HTML" cx={x1} y={Y_ETIQUETTE} taille={0.11} debut={L.html - 4} duree={10} couleur={CRAIE.orange} />
      <MotCraie texte="= le contenu" cx={x1} y={Y_ETIQUETTE - 0.13} taille={0.07} debut={L.contenu - 6} duree={14} />
      <MotCraie texte="titre  texte" cx={x1} y={1.0} taille={0.07} debut={L.titre} duree={L.texte + 10 - L.titre} />
      <MotCraie texte="image  bouton" cx={x1} y={0.86} taille={0.07} debut={L.image} duree={L.bouton + 10 - L.image} />
      {/* « l'ordre compte : on commence toujours par le squelette » */}
      <CercleCraie c={[x1, -0.03]} r={0.5} sx={0.95} sy={1.45} debut={L.squeletteFin} duree={16} couleur={CRAIE.jaune} ep={0.03} />
      <MotCraie texte="1" cx={x1 - 0.42} y={0.72} taille={0.14} debut={L.squeletteFin + 10} duree={4} couleur={CRAIE.jaune} />
      <Trait a={[x1 - 0.3, Y_ETIQUETTE - 0.07]} b={[x1 + 0.3, Y_ETIQUETTE - 0.07]} debut={L.htmlFin} duree={10} couleur={CRAIE.jaune} ep={0.03} />

      {/* ---------- 2) les vêtements : CSS ---------- */}
      <Bonhomme cx={x2} debut={L.ensuite} duree={L.vetements + 18 - L.ensuite} />
      <TenueA cx={x2} debut={L.vetements + 12} duree={L.couleurs + 30 - L.vetements} opacite={tenueA2} />
      <TenueB cx={x2} debut={L.differents} duree={45} />
      <MotCraie texte="CSS" cx={x2} y={Y_ETIQUETTE} taille={0.11} debut={L.css - 4} duree={8} couleur={CRAIE.bleu} />
      <MotCraie texte="= le style" cx={x2} y={Y_ETIQUETTE - 0.13} taille={0.07} debut={L.habille - 6} duree={14} />
      <MotCraie texte="couleurs" cx={x2} y={1.0} taille={0.07} debut={L.couleurs} duree={12} couleur={CRAIE.bleu} />
      <MotCraie texte="polices" cx={x2 - 0.2} y={0.86} taille={0.06} debut={L.polices} duree={10} />
      <MotCraie texte="tailles" cx={x2 + 0.22} y={0.86} taille={0.06} debut={L.tailles} duree={10} />

      {/* ---------- 3) les muscles : JavaScript ---------- */}
      <Bonhomme cx={x3} debut={L.enfin} duree={22} sansBrasDroit />
      <TenueA cx={x3} debut={L.enfin + 14} duree={26} />
      <BrasGeste cx={x3} debut={L.muscles} agite={L.bouger - 6} />
      <Mouvement cx={x3} debut={L.bouger - 4} />
      <MotCraie texte="JS" cx={x3} y={Y_ETIQUETTE} taille={0.11} debut={L.js} duree={6} couleur={CRAIE.jaune} />
      <MotCraie texte="= l'action" cx={x3} y={Y_ETIQUETTE - 0.13} taille={0.07} debut={L.js + 12} duree={14} />
      <MotCraie texte="menu  message" cx={x3} y={1.0} taille={0.07} debut={L.menu} duree={L.message + 14 - L.menu} />
      <Compteur x={x3 - 0.36} y={0.62} debut={L.compteur} />
    </group>
  );
};
