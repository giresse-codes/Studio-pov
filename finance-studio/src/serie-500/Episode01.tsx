import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {doux, mix, mix3, p} from '../test-classe-3d/anim';
import {usePoliceChargee} from '../test-classe-3d/police';
import MOTS_BRUTS from '../donnees/serie500-01-mots.json';
import {ecranAccueil, ecranBanque, ecranFin} from './ecrans';
import {Araignee, Chrono, Coffre, Etiquette, IconeApp, Main, Piece, S, Studio, Symbole, Telephone, Toile, Trou} from './objets';
import {Compteur, Hook, MotAMot, Mot, Phrase} from './Textes';

/**
 * Série « 500 € », épisode 1 : les abonnements (+25 €).
 * Style 3D low-poly chaleureux ; toutes les animations dérivent de la frame.
 */
const MOTS = MOTS_BRUTS as Mot[];
const w = (i: number) => MOTS[i].s;
type V3 = [number, number, number];

const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = FIN_VOIX + 0.4;
export const DUREE_S500_01 = FIN_SCENE + 1;

/** Coupes entre les plans (s). */
const K = [0, 8.2, 16.75, 21.15, 33.0, 37.85, 44.25, 47.85, FIN_SCENE];

const FIN_HOOK = w(17) - 0.1;
const HOOK: Array<Array<[string, string?]>> = [[['IL TE MANQUE']], [['500 €/MOIS.', S.or]], [['ON VA LES RETROUVER.']]];

const PHRASES: Phrase[] = [
  {debut: 17},
  {debut: 21, couleurs: {24: S.rouge}},
  {debut: 25},
  {debut: 31, couleurs: {31: S.rouge, 32: S.rouge, 39: S.rouge}},
  {debut: 40, couleurs: {44: S.rouge}},
  {debut: 48},
  {debut: 53},
  {debut: 59, couleurs: {64: S.bleu}},
  {debut: 65},
  {debut: 73},
  {debut: 79, couleurs: {83: S.or}},
  {debut: 84, couleurs: {88: S.rouge, 90: S.rouge}},
  {debut: 91, couleurs: {93: S.rouge}},
  {debut: 94, couleurs: {96: S.vert}},
  {debut: 99, couleurs: {99: S.vert}},
  {debut: 107, couleurs: {108: S.vert}},
  {debut: 110, couleurs: {112: S.or}},
  {debut: 113, couleurs: {116: S.or}},
];

/* ------------------------------------------------------------------ */

const Camera: React.FC<{pos: V3; cible: V3}> = ({pos, cible}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...cible);
  camera.updateProjectionMatrix();
  return null;
};

/** Les 4 applis de l'épisode : couleur, symbole, prix. */
const APPS: Array<{c: string; s: Symbole; prix: string}> = [
  {c: S.rouge, s: 'lecture', prix: '-13,49 €'},
  {c: S.vert, s: 'haltere', prix: '-9,99 €'},
  {c: S.bleu, s: 'nuage', prix: '-4,99 €'},
  {c: '#9C93A8', s: 'sablier', prix: 'ESSAI GRATUIT'},
];

/** Pièce qui tombe (chute libre) à partir de t0, depuis y0. */
const chute = (t: number, t0: number, y0: number, g = 7) => y0 - 0.5 * g * Math.max(0, t - t0) ** 2;

/* Plan 1 : compteur 0 / 500 qui clignote, pièces qui tombent dans le vide. */
const Plan1: React.FC<{t: number}> = ({t}) => {
  const k = p(t, 0, 8.2, (x) => x);
  return (
    <>
      <Camera pos={[0, mix(2.4, 2.15, k), mix(7.4, 6.6, k)]} cible={[0, 1.15, 0]} />
      <Trou rayon={0.8} />
      {Array.from({length: 18}).map((_, i) => {
        const t0 = -0.6 + i * 0.45;
        const y = chute(t, t0, 2.1, 4.5);
        if (t < t0 || y < -0.5) return null;
        return <Piece key={i} position={[(random(`px${i}`) - 0.5) * 0.9, y, (random(`pz${i}`) - 0.5) * 0.6]} rot={(t - t0) * 6 + i} taille={p(t, t0, t0 + 0.2)} />;
      })}
    </>
  );
};

/* Plan 2 + 3 : le téléphone, les applis qui sortent avec leur prix, l'essai gratuit plein de toiles. */
const CIBLES: V3[] = [
  [-1.12, 2.4, 0.35],
  [1.12, 2.1, 0.35],
  [-1.12, 1.0, 0.35],
  [1.12, 1.05, 0.35],
];
const SORTIES = [w(25), w(26), w(29), w(31)];

const Plan2: React.FC<{t: number}> = ({t}) => {
  const zoom = p(t, 14.25, 15.3);
  const pos = mix3([0, 1.7, 7.6], [0.95, 1.3, 3.6], zoom);
  const cible = mix3([0, 1.5, 0], [1.12, 0.85, 0.35], zoom);
  const vides = SORTIES.map((s, i) => (t > s ? [1, 6, 9, 14][i] : -1));
  const bob = Math.sin(t * 1.5) * 0.04;
  return (
    <>
      <Camera pos={pos} cible={cible} />
      <Telephone position={[0, 1.45 + bob, 0]} ecran={ecranAccueil(vides)} />
      {/* « première fuite » : des pièces qui s'échappent du bas du téléphone */}
      {Array.from({length: 5}).map((_, i) => {
        const t0 = w(22) + i * 0.55;
        const y = chute(t, t0, 0.25 + bob, 5);
        if (t < t0 || y < -0.3) return null;
        return <Piece key={i} position={[0.2 * Math.sin(i * 2), y, 0.15]} rot={t * 5 + i} taille={0.6} />;
      })}
      {APPS.map((a, i) => {
        const s = SORTIES[i];
        if (t < s) return null;
        const k = spring({frame: Math.round((t - s) * 30), fps: 30, config: {damping: 14, mass: 0.7}});
        const pos3 = mix3([0, 1.45, 0.1], CIBLES[i], k);
        const etiquette = p(t, s + 0.25, s + 0.5) * (i === 3 ? 1 : 1 - zoom);
        if (i !== 3 && zoom > 0.6) return null;
        return (
          <group key={i}>
            <IconeApp position={pos3} couleur={a.c} symbole={a.s} taille={0.62 * mix(0.4, 1, k) * (i === 3 ? 1 : 1 - zoom)} rotation={[0, 0, (1 - k) * 0.6]} />
            {etiquette > 0.01 ? (
              <Etiquette
                position={[CIBLES[i][0], CIBLES[i][1] - 0.5, 0.4]}
                texte={a.prix}
                couleur={i === 3 ? '#B9B2C2' : S.rouge}
                echelle={0.78 * etiquette}
              />
            ) : null}
          </group>
        );
      })}
      {t > SORTIES[3] + 0.3 ? (
        <>
          {/* l'essai gratuit oublié : toiles d'araignée + petite araignée */}
          <Toile position={[CIBLES[3][0] - 0.12, CIBLES[3][1] + 0.12, 0.49]} taille={0.42 * p(t, SORTIES[3] + 0.3, SORTIES[3] + 0.8)} />
          <Toile position={[CIBLES[3][0] + 0.15, CIBLES[3][1] - 0.15, 0.49]} taille={0.3 * p(t, SORTIES[3] + 0.6, SORTIES[3] + 1.0)} rotZ={Math.PI} />
          <Araignee position={[CIBLES[3][0] + 0.24, CIBLES[3][1] - 0.3, 0.45]} fil={0.1 + 0.25 * p(t, 14.9, 15.8)} balance={Math.sin(t * 2.4) * 0.15} />
          {t > w(38) ? <Etiquette position={[CIBLES[3][0], CIBLES[3][1] - 0.8, 0.42]} texte="DEPUIS 2023" couleur={S.rouge} echelle={0.6 * p(t, w(38), w(38) + 0.25)} /> : null}
        </>
      ) : null}
    </>
  );
};

/* Plan 3 bis : « chaque mois, ils se servent dans ton compte, poliment ». */
const POSTES: V3[] = [
  [0.95, 2.45, 0.2],
  [0.95, 1.75, 0.2],
  [0.95, 1.05, 0.2],
  [0.95, 0.35, 0.2],
];
const Plan3: React.FC<{t: number}> = ({t}) => {
  const ouverture = p(t, 17.0, 17.6);
  const salut = p(t, w(48) - 0.1, w(48) + 0.3) * (1 - p(t, w(49) + 0.3, w(49) + 0.7));
  return (
    <>
      <Camera pos={[mix(-0.1, 0.1, p(t, 16.75, 21.15)), 1.75, 7.2]} cible={[0, 1.25, 0]} />
      <Coffre position={[-0.75, 0, 0]} ouverture={ouverture} />
      {APPS.map((a, i) => (
        <IconeApp key={i} position={POSTES[i]} couleur={a.c} symbole={a.s} taille={0.52} rotation={[salut * 0.45, -0.25, 0]} />
      ))}
      {/* les pièces sautent du coffre vers les applis, une par une */}
      {Array.from({length: 14}).map((_, j) => {
        const t0 = 17.5 + j * 0.27;
        const k = p(t, t0, t0 + 0.6, (x) => x);
        if (k <= 0 || k >= 1) return null;
        const dest = POSTES[j % 4];
        const x = mix(-0.5, dest[0] - 0.35, k);
        const y = mix(0.75, dest[1], k) + Math.sin(k * Math.PI) * 0.6;
        return <Piece key={j} position={[x, y, 0.55]} rot={k * 8} taille={0.55} />;
      })}
    </>
  );
};

/* Plan 4 : l'appli bancaire en gros plan. */
const Plan4: React.FC<{t: number}> = ({t}) => {
  const k = p(t, 21.15, 33, (x) => x);
  return (
    <>
      <Camera pos={[mix(0.25, -0.15, k), 1.7, mix(4.9, 4.4, k)]} cible={[0, 1.85, 0]} />
      <Telephone position={[0, 1.4, 0]} rotation={[0, mix(-0.12, 0.08, k), 0]} ecran={t < 23.4 ? ecranAccueil() : ecranBanque(t)} />
    </>
  );
};

/* Plan 5 : la main qui balaie les applis, elles s'éteignent en rouge. */
const GRILLE: V3[] = [
  [-0.65, 2.15, 0],
  [0.65, 2.15, 0],
  [-0.65, 0.95, 0],
  [0.65, 0.95, 0],
];
const trajetMain = (t: number): {pos: V3; index: number} => {
  if (t < 34.45) return {pos: [-2.4, 2.0, 0.6], index: 0};
  if (t < 35.3) return {pos: [mix(-2.4, 2.4, p(t, 34.45, 35.3, doux)), 2.05, 0.6], index: 0};
  if (t < 35.5) return {pos: [2.4, mix(2.05, 0.9, p(t, 35.3, 35.5)), 0.6], index: 0};
  if (t < 36.2) return {pos: [mix(2.4, -2.4, p(t, 35.5, 36.2, doux)), 0.9, 0.6], index: 0};
  return {pos: [-2.4, 0.9, 0.6], index: 0};
};
const Plan5: React.FC<{t: number}> = ({t}) => {
  const m = trajetMain(t);
  // tape l'essai gratuit sur « maintenant »
  const tape = p(t, w(93) - 0.45, w(93) - 0.1) * (1 - p(t, w(93) + 0.5, w(93) + 0.9));
  const pousse = p(t, w(93) - 0.1, w(93) + 0.05) * (1 - p(t, w(93) + 0.15, w(93) + 0.35));
  const main: V3 = tape > 0 ? mix3([-2.4, 0.9, 0.6], [0.72, 0.62, 0.75 - pousse * 0.3], tape) : m.pos;
  // passage de la main sur chaque appli
  const passage = [34.45 + 0.85 * 0.37, 34.45 + 0.85 * 0.63, 35.5 + 0.7 * 0.37, w(93) - 0.02];
  return (
    <>
      <Camera pos={[0, 1.6, 6.4]} cible={[0, 1.45, 0]} />
      {APPS.map((a, i) => {
        const e = p(t, passage[i], passage[i] + 0.3);
        return (
          <group key={i}>
            <IconeApp position={[GRILLE[i][0], GRILLE[i][1] - e * 0.05, 0]} couleur={a.c} symbole={a.s} taille={0.62} eteinte={e} />
            <Etiquette
              position={[GRILLE[i][0], GRILLE[i][1] - 0.5, 0.05]}
              texte={e > 0.5 ? '0 €' : i === 3 ? 'ESSAI' : a.prix}
              couleur={e > 0.5 ? S.vert : i === 3 ? '#B9B2C2' : S.rouge}
              largeur={1.25}
              echelle={0.72}
            />
          </group>
        );
      })}
      <Main position={main} rotation={[0, 0, tape > 0 ? 0.35 : -0.25]} index={tape} echelle={1.1} />
    </>
  );
};

/* Plan 6 : badge +25 €, 300 €/an, 5 minutes. */
const Plan6: React.FC<{t: number}> = ({t}) => {
  const f = (s: number) => spring({frame: Math.max(0, Math.round((t - s) * 30)), fps: 30, config: {damping: 12, mass: 0.6}});
  const b25 = t > w(96) - 0.1 ? f(w(96) - 0.1) : 0;
  const b300 = t > w(99) - 0.1 ? f(w(99) - 0.1) : 0;
  const ch = t > w(103) - 0.1 ? f(w(103) - 0.1) : 0;
  return (
    <>
      <Camera pos={[0, 1.55, mix(6.6, 6.1, p(t, 37.85, 44.25, (x) => x))]} cible={[0, 1.4, 0]} />
      {APPS.map((a, i) => (
        <IconeApp key={i} position={[-0.9 + i * 0.6, 0.25, 0.3]} couleur={a.c} symbole={a.s} taille={0.4} eteinte={1} />
      ))}
      {b25 > 0.01 ? <Etiquette position={[0, 2.35, 0.2]} texte="+25 €" couleur={S.vert} largeur={1.0} echelle={2.0 * b25} /> : null}
      {b300 > 0.01 ? <Etiquette position={[0, 1.55, 0.2]} texte="300 €/AN" couleur={S.or} encre={S.encre} largeur={1.15} echelle={1.35 * b300} /> : null}
      {ch > 0.01 ? <Chrono position={[0, 0.95, 0.4]} aiguille={p(t, w(103), w(106) + 0.6) * Math.PI * 2} echelle={0.6 * ch} /> : null}
    </>
  );
};

/* Plan 7 : les pièces remontent du trou, compteur 0 → 25. */
const Plan7: React.FC<{t: number}> = ({t}) => (
  <>
    <Camera pos={[0, 2.2, 6.7]} cible={[0, 1.15, 0]} />
    <Trou rayon={0.8} />
    {Array.from({length: 10}).map((_, i) => {
      const t0 = w(107) - 0.1 + i * 0.12;
      const k = p(t, t0, t0 + 1.1, (x) => x * x);
      if (k <= 0 || k >= 1) return null;
      return <Piece key={i} position={[(random(`rx${i}`) - 0.5) * 0.8, -0.3 + k * 5.2, (random(`rz${i}`) - 0.5) * 0.5]} rot={k * 10 + i} />;
    })}
  </>
);

/* Plan 8 : « et toi, combien d'abonnements t'as trouvé ? » */
const Plan8: React.FC<{t: number}> = ({t}) => (
  <>
    <Camera pos={[0, 1.7, mix(5.4, 4.8, p(t, 47.85, FIN_SCENE, (x) => x))]} cible={[0, 1.8, 0]} />
    <Telephone position={[0, 1.4 + Math.sin(t * 1.5) * 0.03, 0]} rotation={[0, Math.sin(t * 0.8) * 0.08, 0]} ecran={ecranFin(t)} />
  </>
);

const PLANS = [Plan1, Plan2, Plan3, Plan4, Plan5, Plan6, Plan7, Plan8];

export const Serie500Episode01: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const pret = usePoliceChargee();
  let idx = 0;
  for (let i = 0; i < PLANS.length; i++) if (t >= K[i]) idx = i;
  const PlanActif = PLANS[idx];

  // fondu doux (couleur du décor) à chaque coupe, et à la fin
  const fondu = Math.max(
    ...K.slice(1, -1).map((k) => interpolate(Math.abs(t - k), [0, 0.22], [1, 0], {extrapolateRight: 'clamp'})),
    interpolate(t, [FIN_SCENE - 0.1, FIN_SCENE + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  );

  // compteur : grand au début et au retour du trou, petite pastille sinon
  const grand = Math.max(1 - p(t, 7.7, 8.2), p(t, 44.25, 44.4) * (1 - p(t, 47.6, 47.85)));
  const valeur = interpolate(t, [w(108), w(109) + 0.3], [0, 25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const reste = p(t, w(112) - 0.05, w(112) + 0.25);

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
      <Hook lignes={HOOK} fin={FIN_HOOK} />
      <MotAMot mots={MOTS} phrases={PHRASES} fin={FIN_VOIX + 0.3} />
      <Compteur valeur={valeur} grand={grand} clignote={t < 8.2} reste={idx === 6 ? reste : 0} />
      <Audio src={staticFile('voix/serie500-01.mp3')} />
    </AbsoluteFill>
  );
};
