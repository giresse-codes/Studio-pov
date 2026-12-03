import React from 'react';
import {interpolate, spring} from 'remotion';
import {mix, mix3, p} from '../test-classe-3d/anim';
import {POLICE} from '../test-classe-3d/police';
import {useTextureCanvas} from '../test-classe-3d/useTextureCanvas';
import MOTS_BRUTS from '../donnees/serie500-02-mots.json';
import {Camera, dureeEpisode, Episode, V3} from './commun';
import {ecranAppel, ecranForfait, ecranQuestion, ecranReglages} from './ecrans2';
import {Chrono, Etiquette, Piece, S, Telephone} from './objets';
import {Mot, Phrase} from './Textes';

/** Série « 500 € », épisode 2 : le forfait mobile (+20 €, total 45 €). */
const MOTS = MOTS_BRUTS as Mot[];
const w = (i: number) => MOTS[i].s;
const {finScene} = dureeEpisode(MOTS);
export const DUREE_S500_02 = dureeEpisode(MOTS).duree;

const K = [0, 8.3, 15.7, 19.35, 27.0, 29.6, 34.55, 40.2];
const FIN_HOOK = w(13) - 0.1;
const HOOK: Array<Array<[string, string?]>> = [
  [['TON FORFAIT :'], ['30 €.', S.rouge]],
  [['LE MÊME :'], ['10 €.', S.vert]],
];

const PHRASES: Phrase[] = [
  {debut: 13},
  {debut: 19},
  {debut: 24, couleurs: {33: S.or, 34: S.or, 35: S.or}},
  {debut: 36, couleurs: {41: S.rouge}},
  {debut: 44, couleurs: {47: S.rouge}},
  {debut: 48, couleurs: {53: S.rouge, 54: S.rouge}},
  {debut: 55, couleurs: {57: S.bleu, 58: S.bleu}},
  {debut: 64, couleurs: {66: S.bleu}},
  {debut: 69},
  {debut: 74, couleurs: {76: S.vert}},
  {debut: 81, couleurs: {85: S.vert, 86: S.vert}},
  {debut: 87, couleurs: {93: S.bleu, 94: S.bleu}},
  {debut: 95, couleurs: {98: S.bleu}},
  {debut: 99},
  {debut: 103, couleurs: {103: S.vert}},
  {debut: 108, couleurs: {109: S.vert}},
  {debut: 111, couleurs: {114: S.or}},
];

const ressort = (t: number, s: number) => (t < s ? 0 : spring({frame: Math.round((t - s) * 30), fps: 30, config: {damping: 13, mass: 0.6}}));

/* Plan 1 : deux téléphones côte à côte, 30 € (rouge) et 10 € (vert). */
const Plan1: React.FC<{t: number}> = ({t}) => {
  const sort = p(t, 4.2, 5.0);
  const zoom = p(t, 5.6, 7.6);
  const xG = mix(-0.78, 0, sort);
  return (
    <>
      <Camera pos={mix3([0, 1.55, 7.0], [0, 0.9, 4.4], zoom)} cible={mix3([0, 1.3, 0], [0, 1.3, 0], zoom)} />
      <Telephone position={[xG, 1.4, 0]} echelle={0.72} rotation={[0, 0.12 * (1 - sort), 0]} ecran={ecranForfait('TON FORFAIT', '30 €', S.rouge)} />
      {sort < 1 ? <Telephone position={[mix(0.78, 2.8, sort), 1.4, 0]} echelle={0.72} rotation={[0, -0.12, 0]} ecran={ecranForfait('LE MÊME', '10 €', S.vert)} /> : null}
      <Etiquette position={[xG, 0.3, 0.3]} texte="30 €" couleur={S.rouge} largeur={0.75} echelle={1.15 * ressort(t, w(3))} />
      {sort < 1 ? <Etiquette position={[mix(0.78, 2.8, sort), 0.3, 0.3]} texte="10 €" couleur={S.vert} largeur={0.75} echelle={1.15 * ressort(t, w(12))} /> : null}
    </>
  );
};

/* Plan 2 : la bannière « PROMO 1ère ANNÉE » se décolle et tombe ; le prix remonte à 30 €. */
const Plan2: React.FC<{t: number}> = ({t}) => {
  const apparait = ressort(t, w(33) - 0.1);
  const decolle = p(t, w(39), w(39) + 0.5);
  const tombe = p(t, w(39) + 0.5, w(39) + 1.3, (x) => x * x);
  const remonte = t > w(46) - 0.1;
  const L = 1.9;
  // pivot = bout gauche de la bannière
  const pivot: V3 = mix3([-0.86, 1.25, 0.2], [-0.95, 0.04, 0.9], tombe);
  const rz = mix(0.32, -1.15, decolle) + tombe * 1.35;
  const rx = -tombe * Math.PI * 0.5;
  return (
    <>
      <Camera pos={[0, 1.55, mix(6.4, 6.0, p(t, 8.3, 15.7, (x) => x))]} cible={[0, 1.25, 0]} />
      <Telephone position={[0, 1.45, 0]} echelle={0.85} ecran={ecranForfait('TON FORFAIT', remonte ? '30 €' : '10 €', remonte ? S.rouge : S.vert, false)} />
      {apparait > 0.01 ? (
        <group position={pivot} rotation={[rx, 0, rz]}>
          <group position={[L / 2, 0, 0]} scale={apparait}>
            <Etiquette position={[0, 0, 0]} texte="PROMO 1ÈRE ANNÉE" couleur={S.or} encre={S.encre} largeur={L} echelle={1} />
          </group>
        </group>
      ) : null}
      {remonte ? <Etiquette position={[0, 0.22, 0.45]} texte="30 €" couleur={S.rouge} largeur={0.75} echelle={1.1 * ressort(t, w(46) - 0.1)} /> : null}
    </>
  );
};

/* Plan 3 : la médaille de la fidélité… et une facture qui s'allonge. */
const Facture: React.FC<{position: V3; hauteur: number}> = ({position, hauteur}) => {
  const tex = useTextureCanvas(300, 600, (ctx, l, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, l, h);
    ctx.fillStyle = S.encre;
    ctx.font = `800 36px ${POLICE}`;
    ctx.textAlign = 'center';
    ctx.fillText('FACTURE', l / 2, 60);
    ctx.fillStyle = '#D8D0C2';
    for (let i = 0; i < 8; i++) ctx.fillRect(30, 110 + i * 46, i % 2 ? 160 : 240, 14);
    ctx.fillStyle = S.rouge;
    ctx.font = `800 64px ${POLICE}`;
    ctx.fillText('30 €', l / 2, h - 60);
  });
  return (
    <group position={[position[0], position[1] + hauteur / 2, position[2]]}>
      <mesh castShadow>
        <boxGeometry args={[0.9, hauteur, 0.02]} />
        <meshStandardMaterial color={'#FFFFFF'} flatShading />
      </mesh>
      <mesh position={[0, 0, 0.011]}>
        <planeGeometry args={[0.9, hauteur]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};
const Plan3: React.FC<{t: number}> = ({t}) => {
  const med = ressort(t, w(48) - 0.1);
  const allonge = p(t, w(52), w(54) + 0.4);
  return (
    <>
      <Camera pos={[0, 1.5, 6.3]} cible={[0, 1.3, 0]} />
      <group position={[-0.72, 1.55, 0]} scale={med} rotation={[0, 0, Math.sin(t * 2) * 0.05]}>
        <mesh position={[-0.12, 0.5, -0.02]} rotation={[0, 0, -0.3]} castShadow>
          <boxGeometry args={[0.18, 0.7, 0.03]} />
          <meshStandardMaterial color={S.bleu} flatShading />
        </mesh>
        <mesh position={[0.12, 0.5, -0.02]} rotation={[0, 0, 0.3]} castShadow>
          <boxGeometry args={[0.18, 0.7, 0.03]} />
          <meshStandardMaterial color={S.rouge} flatShading />
        </mesh>
        <Piece position={[0, 0, 0]} taille={2.2} />
      </group>
      <Etiquette position={[-0.72, 0.7, 0.2]} texte="FIDÉLITÉ" couleur={S.or} encre={S.encre} echelle={0.75 * med} />
      {t > w(51) - 0.2 ? <Facture position={[0.78, 0.05, 0.1]} hauteur={mix(1.2, 2.3, allonge) * p(t, w(51) - 0.2, w(51) + 0.2)} /> : null}
      {t > w(53) ? <Etiquette position={[0.78, 0.3, 0.3]} texte="PLUS CHÈRE" couleur={S.rouge} echelle={0.62 * ressort(t, w(53))} /> : null}
    </>
  );
};

/* Plan 4 : réglages du téléphone + jauge de gigas à moitié vide. */
const Plan4: React.FC<{t: number}> = ({t}) => {
  const jauge = ressort(t, w(64));
  const niveau = interpolate(t, [w(74), w(76) + 0.6], [1, 0.44], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const H = 2.0;
  return (
    <>
      <Camera pos={[0, 1.5, 6.3]} cible={[0, 1.3, 0]} />
      <Telephone position={[-0.55, 1.4, 0]} echelle={0.78} rotation={[0, 0.15, 0]} ecran={ecranReglages(t)} />
      {jauge > 0.01 ? (
        <group position={[0.95, 0.1, 0.1]} scale={jauge}>
          <mesh position={[0, (H * niveau) / 2, 0]}>
            <cylinderGeometry args={[0.24, 0.24, H * niveau, 16]} />
            <meshStandardMaterial color={S.bleu} flatShading emissive={S.bleu} emissiveIntensity={0.15} />
          </mesh>
          <mesh position={[0, H / 2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, H, 16, 1, true]} />
            <meshStandardMaterial color={'#FFFFFF'} transparent opacity={0.35} side={2} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.36, 0.38, 0.08, 16]} />
            <meshStandardMaterial color={S.coque} flatShading />
          </mesh>
          <mesh position={[0, H, 0]}>
            <torusGeometry args={[0.3, 0.03, 6, 16]} />
            <meshStandardMaterial color={S.coque} flatShading />
          </mesh>
          <Etiquette position={[0, H + 0.28, 0.3]} texte="50 GO" couleur={S.coque} echelle={0.6} />
          {t > w(76) ? <Etiquette position={[0, H * niveau, 0.4]} texte="22 GO" couleur={S.bleu} echelle={0.6 * ressort(t, w(76))} /> : null}
        </group>
      ) : null}
    </>
  );
};

/* Plan 5 : compare les forfaits sans engagement. */
const Plan5: React.FC<{t: number}> = ({t}) => {
  const choix = p(t, w(85) - 0.1, w(86) + 0.3);
  const offres: Array<[string, string, string]> = [
    ['OFFRE A', '30 €', S.rouge],
    ['OFFRE B', '15 €', S.coque],
    ['OFFRE C', '10 €', S.vert],
  ];
  return (
    <>
      <Camera pos={[0, 1.45, 6.4]} cible={[0, 1.25, 0]} />
      {offres.map(([n, prix, c], i) => {
        const a = ressort(t, w(82) + i * 0.2);
        const leve = i === 2 ? choix : 0;
        return (
          <Telephone key={i} position={[-0.95 + i * 0.95, 1.25 + leve * 0.3, leve * 0.6]} echelle={0.6 * a * (i === 2 ? 1 : 1 - choix * 0.15)} ecran={ecranForfait(n, prix, c)} />
        );
      })}
      {choix > 0.01 ? <Etiquette position={[0.5, 0.2, 0.7]} texte="SANS ENGAGEMENT" couleur={S.vert} echelle={0.62 * choix} /> : null}
    </>
  );
};

/* Plan 6 : garde ton numéro avec le code RIO (3179). */
const Plan6: React.FC<{t: number}> = ({t}) => (
  <>
    <Camera pos={[0, 1.5, mix(6.0, 5.6, p(t, 29.6, 34.55, (x) => x))]} cible={[0, 1.35, 0]} />
    <Telephone position={[0, 1.5, 0]} echelle={0.8} ecran={ecranAppel(t)} />
    {t > w(98) - 0.1 ? <Etiquette position={[0, 0.28, 0.6]} texte="3179 = CODE RIO" couleur={S.bleu} echelle={1.05 * ressort(t, w(98) - 0.1)} /> : null}
  </>
);

/* Plan 7 : 10 minutes, badge +20 €, compteur 25 → 45. */
const Plan7: React.FC<{t: number}> = ({t}) => {
  const ch = ressort(t, w(101) - 0.1) * (1 - p(t, 37.4, 37.8));
  const badge = ressort(t, w(103) - 0.1);
  const descend = p(t, 37.4, 37.9);
  return (
    <>
      <Camera pos={[0, 1.55, 6.2]} cible={[0, 1.4, 0]} />
      {ch > 0.01 ? <Chrono position={[0, 0.9, 0.3]} texte="10 MIN" aiguille={p(t, w(101), w(103)) * Math.PI * 2} echelle={0.75 * ch} /> : null}
      {badge > 0.01 ? <Etiquette position={[0, mix(2.1, 0.75, descend), 0.2]} texte="+20 €" couleur={S.vert} largeur={1.0} echelle={2.0 * badge} /> : null}
    </>
  );
};

/* Plan 8 : « c'est quoi ton prix de forfait, toi ? » */
const Plan8: React.FC<{t: number}> = ({t}) => (
  <>
    <Camera pos={[0, 1.7, mix(5.4, 4.8, p(t, 40.2, finScene, (x) => x))]} cible={[0, 1.8, 0]} />
    <Telephone position={[0, 1.4 + Math.sin(t * 1.5) * 0.03, 0]} rotation={[0, Math.sin(t * 0.8) * 0.08, 0]} ecran={ecranQuestion(t)} />
  </>
);

const PLANS = [Plan1, Plan2, Plan3, Plan4, Plan5, Plan6, Plan7, Plan8];

export const Serie500Episode02: React.FC = () => (
  <Episode
    voix="voix/finance500-02.mp3"
    mots={MOTS}
    phrases={PHRASES}
    hook={HOOK}
    finHook={FIN_HOOK}
    coupes={K}
    plans={PLANS}
    compteur={(t, plan) => ({
      valeur: 25 + 20 * interpolate(t, [w(109), w(109) + 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
      grand: p(t, 37.5, 37.9) * (1 - p(t, 40.0, 40.3)),
      reste: plan === 6 ? p(t, w(110) - 0.1, w(110) + 0.2) : 0,
    })}
  />
);
