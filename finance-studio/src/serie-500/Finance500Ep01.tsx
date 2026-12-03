import React from 'react';
import {random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FonduNoir} from '../composants/FonduNoir';
import {BandeSon} from '../composants/Sons';
import {Mot, Phrase, TexteMotAMot} from '../composants/TexteMotAMot';
import {CadreVideo} from '../composants/Video';
import {mix, mix3, p} from '../test-classe-3d/anim';
import {usePoliceChargee} from '../test-classe-3d/police';
import MOTS_BRUTS from '../donnees/finance500-01-mots.json';
import {Bonhomme3D} from './neon/Bonhomme3D';
import {Compteur500, valeurCompteur} from './neon/Compteur500';
import {ecranAccueil, ecranBanque, ecranFuite} from './neon/ecransNeon';
import {Araignee3D, BadgeGain, Carte3D, Chrono3D, Etiquette3D, Icone3D, Piece3D, Symbole3D, Telephone3D, Toile3D} from './neon/objets3d';
import {Camera3D, hauteurPour, N, Scene3D, V3} from './neon/Scene3D';
import {BadgeFuite, HookGrand, PetitCompteur} from './neon/Textes2D';

/**
 * #finance500 1 — Les abonnements oubliés (0 → 25 €).
 * Style Finance sombre néon en 3D low-poly ; voix aux silences raccourcis.
 */
const MOTS = MOTS_BRUTS as Mot[];
const w = (i: number) => MOTS[i].s;
const coupe = (i: number, avant = 0.35) => w(i) - avant;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = FIN_VOIX + 0.4;
export const DUREE_F500_01 = FIN_SCENE + 1.0;

const K = [0, coupe(21), coupe(40), coupe(53), coupe(59), coupe(84), coupe(94), coupe(107), FIN_SCENE];
const FIN_HOOK = w(17) - 0.1;

const HOOK: Array<Array<[string, boolean?]>> = [[['IL TE MANQUE']], [['500 €', true], ['PAR MOIS.']], [['ON VA LES RETROUVER.']]];

const PHRASES: Phrase[] = [
  {debut: 17},
  {debut: 21, couleurs: {24: 'rouge'}},
  {debut: 25},
  {debut: 31, couleurs: {39: 'rouge'}},
  {debut: 40, couleurs: {44: 'rouge'}},
  {debut: 48},
  {debut: 53},
  {debut: 59, couleurs: {64: 'bleu'}},
  {debut: 65},
  {debut: 73},
  {debut: 79, couleurs: {83: 'or'}},
  {debut: 84, couleurs: {88: 'rouge', 90: 'rouge'}},
  {debut: 91, couleurs: {93: 'rouge'}},
  {debut: 94, couleurs: {96: 'vert'}},
  {debut: 99, couleurs: {99: 'vert'}},
  {debut: 107, couleurs: {108: 'vert'}},
  {debut: 110, couleurs: {112: 'or'}},
  {debut: 113, couleurs: {116: 'or'}},
].map((ph) => ({...ph, couleurs: ph.couleurs ? Object.fromEntries(Object.entries(ph.couleurs).map(([k, v]) => [String(k), v])) : undefined}));

const ressort = (t: number, s: number) => (t < s ? 0 : spring({frame: Math.round((t - s) * 30), fps: 30, config: {damping: 14, mass: 0.6}}));

const APPS: Array<{c: string; s: Symbole3D; prix: string}> = [
  {c: N.rouge, s: 'lecture', prix: '-13,49 €'},
  {c: N.vert, s: 'haltere', prix: '-9,99 €'},
  {c: N.bleu, s: 'nuage', prix: '-4,99 €'},
  {c: '#B9B2C2', s: 'sablier', prix: 'ESSAI GRATUIT'},
];

/* ---------- Plan 1 : gros plan, téléphone néon qui fuit des pièces ---------- */
const CAM1: V3 = [0, 0.5, 5];
const Plan1: React.FC<{t: number}> = ({t}) => {
  const haut = hauteurPour(CAM1[1], 5, 0.31);
  const bas = hauteurPour(CAM1[1], 5, 0.75);
  const ech = (haut - bas) / 2.4;
  const yTel = (haut + bas) / 2;
  // mouvement net dès la frame 0 : le téléphone tangue fort puis se calme
  const rz = 0.32 * Math.exp(-1.6 * t) * Math.cos(7 * t);
  const ry = 0.5 * Math.exp(-1.2 * t) * Math.sin(5 * t + 0.6);
  const pousse = p(t, 0, K[1], (x) => x);
  // pièces : jaillissent du bas du téléphone (déjà en vol à la frame 0), tombent sur le sol
  const pieces = Array.from({length: 34}, (_, i) => {
    const t0 = i < 16 ? -0.8 + i * 0.15 : 1.6 + (i - 16) * 0.28;
    return {t0, vx: (random(`vx${i}`) - 0.5) * 2.6, vz: (random(`vz${i}`) - 0.3) * 0.8, vy: 0.4 + random(`vy${i}`) * 0.5};
  });
  return (
    <>
      <Camera3D pos={[0, CAM1[1], mix(CAM1[2], 4.6, pousse)]} />
      <Telephone3D position={[0, yTel, 0]} rotation={[0, ry, rz]} echelle={ech} ecran={ecranFuite(t)} />
      {pieces.map(({t0, vx, vz, vy}, i) => {
        const d = t - t0;
        if (d < 0) return null;
        const g = 6;
        const tSol = (vy + Math.sqrt(vy * vy + 2 * g * (bas - 0.08))) / g; // instant où la pièce touche le sol
        const dd = Math.min(d, tSol);
        const y = Math.max(0.08, bas + vy * dd - 0.5 * g * dd * dd);
        const pose = d > tSol;
        const disparait = pose ? 1 - p(d - tSol, 0.3, 0.8) : 1;
        if (disparait <= 0) return null;
        return <Piece3D key={i} position={[vx * dd, y, 0.1 + vz * dd]} rot={pose ? Math.PI / 2 + i : d * 9 + i} taille={0.55 * disparait} />;
      })}
    </>
  );
};

/* ---------- Plan 2 : les applis sortent du téléphone, l'essai gratuit oublié ---------- */
const CAM2: V3 = [0, 0.5, 7];
const yHaut = hauteurPour(CAM2[1], 7, 0.405);
const yBas = hauteurPour(CAM2[1], 7, 0.635);
const CIBLES: V3[] = [
  [-1.15, yHaut, 0.3],
  [1.15, yHaut, 0.3],
  [-1.15, yBas, 0.3],
  [1.15, yBas, 0.3],
];
const SORTIES = [w(25), w(26), w(29), w(31)];
const Plan2: React.FC<{t: number}> = ({t}) => {
  const zoom = p(t, w(32), w(36));
  const camPos = mix3(CAM2, [1.0, 0.75, 3.0], zoom);
  const yTel = hauteurPour(CAM2[1], 7, 0.53);
  const vides = SORTIES.map((s, i) => (t > s ? [1, 6, 9, 14][i] : -1));
  const essai = SORTIES[3];
  return (
    <>
      <Camera3D pos={camPos} lacet={-0.05 * zoom} />
      <Telephone3D position={[0, yTel + Math.sin(t * 1.3) * 0.03, 0]} echelle={0.75} ecran={ecranAccueil(vides)} />
      {APPS.map((a, i) => {
        const s = SORTIES[i];
        if (t < s) return null;
        const k = ressort(t, s);
        const efface = i === 3 ? 1 : 1 - zoom;
        if (efface <= 0.02) return null;
        const pos = mix3([0, yTel, 0.1], CIBLES[i], k);
        return (
          <group key={i}>
            <Icone3D position={pos} couleur={a.c} symbole={a.s} taille={0.58 * mix(0.3, 1, k) * efface} rotation={[0, 0, (1 - k) * 0.5]} />
            <Etiquette3D position={[CIBLES[i][0], CIBLES[i][1] - 0.5, 0.35]} texte={a.prix} couleur={i === 3 ? N.gris : N.rouge} echelle={0.7 * p(t, s + 0.2, s + 0.45) * efface} />
          </group>
        );
      })}
      {t > essai + 0.3 ? (
        <>
          <Toile3D position={[CIBLES[3][0] - 0.29, CIBLES[3][1] + 0.29, 0.44]} taille={0.34 * p(t, essai + 0.3, essai + 0.9)} />
          <Toile3D position={[CIBLES[3][0] + 0.29, CIBLES[3][1] - 0.29, 0.44]} taille={0.22 * p(t, essai + 0.6, essai + 1.1)} rotZ={Math.PI} />
          <Araignee3D position={[CIBLES[3][0] + 0.22, CIBLES[3][1] - 0.29, 0.42]} fil={0.06 + 0.18 * p(t, w(35), w(38))} balance={Math.sin(t * 1.8) * 0.12} />
          <Etiquette3D position={[CIBLES[3][0], CIBLES[3][1] - 0.82, 0.38]} texte="DEPUIS 2023" couleur={N.rouge} echelle={0.6 * p(t, w(38), w(38) + 0.25)} />
        </>
      ) : null}
    </>
  );
};

/* ---------- Plan 3 : « ils se servent dans ton compte, poliment » ---------- */
const CAM3: V3 = [0, 0.5, 7];
const POSTES: V3[] = [0.42, 0.53, 0.64, 0.75].map((y) => [1.05, hauteurPour(CAM3[1], 7, y), 0.2] as V3);
const Plan3: React.FC<{t: number}> = ({t}) => {
  const salut = p(t, w(48) - 0.1, w(48) + 0.35) * (1 - p(t, w(49) + 0.3, w(49) + 0.8));
  const carte = ressort(t, K[2]);
  return (
    <>
      <Camera3D pos={[mix(-0.15, 0.15, p(t, K[2], K[3], (x) => x)), CAM3[1], CAM3[2]]} />
      <Carte3D position={[-0.5, 0.5, 0.2]} rotation={[0, 0.25, 0]} echelle={0.8 * carte} />
      {APPS.map((a, i) => (
        <Icone3D key={i} position={POSTES[i]} couleur={a.c} symbole={a.s} taille={0.46} rotation={[salut * 0.5, -0.2, 0]} />
      ))}
      {Array.from({length: 16}).map((_, j) => {
        const t0 = w(42) + j * 0.24;
        const k = p(t, t0, t0 + 0.65, (x) => x);
        if (k <= 0 || k >= 1) return null;
        const dest = POSTES[j % 4];
        return (
          <Piece3D key={j} position={[mix(-0.25, dest[0] - 0.32, k), mix(0.6, dest[1], k) + Math.sin(k * Math.PI) * 0.45, 0.45]} rot={k * 7} taille={0.5} />
        );
      })}
    </>
  );
};

/* ---------- Plan 4 : « voilà ce que tu fais aujourd'hui » ---------- */
const Plan4: React.FC<{t: number}> = ({t}) => {
  const marche = p(t, K[3], w(56));
  const pas = Math.sin(t * 7) * 0.45 * (1 - p(t, w(56) - 0.2, w(56)));
  const pointe = p(t, w(57), w(58) + 0.2);
  return (
    <>
      <Camera3D pos={[0, 0.6, 6]} />
      <Bonhomme3D position={[mix(-1.3, -0.5, marche), 0, 0.3]} rotationY={mix(0.9, 0.35, marche)} jambeG={pas} jambeD={-pas} brasG={[-pas * 0.6, 0.15]} brasD={[mix(pas * 0.6, 1.45, pointe), mix(0.15, 0.35, pointe)]} />
      <Telephone3D position={[0.75, hauteurPour(0.6, 6, 0.6), 0]} rotation={[0, -0.25, 0]} echelle={0.75 * ressort(t, K[3] + 0.1)} ecran={ecranAccueil()} />
    </>
  );
};

/* ---------- Plan 5 : l'appli bancaire ---------- */
const Plan5: React.FC<{t: number}> = ({t}) => {
  const k = p(t, K[4], K[5], (x) => x);
  const cam: V3 = [mix(0.15, -0.1, k), 0.5, mix(4.6, 4.3, k)];
  const haut = hauteurPour(0.5, 4.6, 0.33);
  const bas = hauteurPour(0.5, 4.6, 0.8);
  return (
    <>
      <Camera3D pos={cam} />
      <Telephone3D
        position={[0, (haut + bas) / 2, 0]}
        rotation={[0, mix(-0.1, 0.06, k), 0]}
        echelle={(haut - bas) / 2.4}
        ecran={ecranBanque(t, {focus: w(63) - 0.15, tape: [w(64), w(65) - 0.1], lignes: w(66), balayage: [w(73), w(75) + 0.6], question: w(79) - 0.1, non: w(88)})}
      />
    </>
  );
};

/* ---------- Plan 6 : les applis s'éteignent une à une en rouge ---------- */
const CAM6: V3 = [0, 0.5, 6.4];
const GRILLE: V3[] = [
  [-0.68, hauteurPour(0.5, 6.4, 0.42), 0],
  [0.68, hauteurPour(0.5, 6.4, 0.42), 0],
  [-0.68, hauteurPour(0.5, 6.4, 0.63), 0],
  [0.68, hauteurPour(0.5, 6.4, 0.63), 0],
];
const Plan6: React.FC<{t: number}> = ({t}) => {
  const moments = [w(88), w(90), w(92), w(93)];
  return (
    <>
      <Camera3D pos={[0, CAM6[1], mix(6.4, 6.1, p(t, K[5], K[6], (x) => x))]} />
      {APPS.map((a, i) => {
        const e = p(t, moments[i], moments[i] + 0.45);
        return (
          <group key={i}>
            <Icone3D position={[GRILLE[i][0], GRILLE[i][1] - e * 0.04, 0]} couleur={a.c} symbole={a.s} taille={0.58} eteinte={e} />
            <Etiquette3D
              position={[GRILLE[i][0], GRILLE[i][1] - 0.5, 0.05]}
              texte={e > 0.6 ? '0 €' : i === 3 ? 'ESSAI' : a.prix}
              couleur={e > 0.6 ? N.vert : i === 3 ? N.gris : N.rouge}
              largeur={1.15}
              echelle={0.66}
            />
          </group>
        );
      })}
    </>
  );
};

/* ---------- Plan 7 : +25 €, 300 €/an, 5 minutes ---------- */
const Plan7: React.FC<{t: number}> = ({t}) => (
  <>
    <Camera3D pos={[0, 0.5, mix(6.4, 6.0, p(t, K[6], K[7], (x) => x))]} />
    {APPS.map((a, i) => (
      <Icone3D key={i} position={[-0.75 + i * 0.5, hauteurPour(0.5, 6.4, 0.8), 0.3]} couleur={a.c} symbole={a.s} taille={0.36 * ressort(t, K[6] + 0.05 + i * 0.08)} eteinte={1} />
    ))}
    <BadgeGain position={[0, hauteurPour(0.5, 6.4, 0.42), 0.2]} montant={25} echelle={ressort(t, w(96) - 0.1)} />
    <Etiquette3D position={[0, hauteurPour(0.5, 6.4, 0.56), 0.2]} texte="300 €/AN" couleur={N.or} largeur={1.15} echelle={1.25 * ressort(t, w(99) - 0.1)} />
    <Chrono3D position={[0, hauteurPour(0.5, 6.4, 0.67), 0.3]} aiguille={p(t, w(103), w(106) + 0.5) * Math.PI * 2} echelle={0.62 * ressort(t, w(103) - 0.1)} />
  </>
);

/* ---------- Plan 8 : compteur TOTAL RETROUVÉ 0 → 25, puis la question ---------- */
const Plan8: React.FC<{t: number}> = ({t}) => {
  const valeur = valeurCompteur(t, w(108), w(109) + 0.5, 0, 25);
  return (
    <>
      <Camera3D pos={[Math.sin(t * 0.4) * 0.1, 0.5, mix(5.4, 5.0, p(t, K[7], FIN_SCENE, (x) => x))]} />
      <Compteur500 position={[0, hauteurPour(0.5, 5.2, 0.5), 0]} valeur={valeur} echelle={0.78 * ressort(t, K[7] + 0.1)} reste={p(t, w(112) - 0.1, w(112) + 0.25)} />
    </>
  );
};

const PLANS = [Plan1, Plan2, Plan3, Plan4, Plan5, Plan6, Plan7, Plan8];

const Scenes: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  let idx = 0;
  for (let i = 0; i < PLANS.length; i++) if (t >= K[i]) idx = i;
  const PlanActif = PLANS[idx];
  return (
    <Scene3D>
      <PlanActif t={t} />
    </Scene3D>
  );
};

export const Finance500Ep01: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const pret = usePoliceChargee();
  const petit = p(t, FIN_HOOK, FIN_HOOK + 0.3) * (1 - p(t, K[7] - 0.2, K[7]));
  return (
    <>
      <CadreVideo
        scenes={pret ? <Scenes /> : null}
        texte={
          <>
            <HookGrand lignes={HOOK} fin={FIN_HOOK} />
            <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_VOIX + 0.3} />
            <BadgeFuite n={1} />
            <PetitCompteur valeur={0} opacite={petit} />
          </>
        }
        dessus={<FonduNoir coupes={K.slice(1, -1)} finNoir={FIN_SCENE} ouverture={false} />}
      />
      <BandeSon
        voix="voix/finance500-01.wav"
        mots={MOTS}
        fin={DUREE_F500_01}
        effets={[
          [0.05, 'piece'],
          [w(25), 'pop-leger'],
          [w(26), 'pop-leger'],
          [w(29), 'pop-leger'],
          [w(31), 'pop-leger'],
          [w(88), 'clic-doux'],
          [w(90), 'clic-doux'],
          [w(92), 'clic-doux'],
          [w(93), 'clic-doux'],
          [w(96), 'piece'],
          [w(108), 'piece'],
        ]}
      />
    </>
  );
};
