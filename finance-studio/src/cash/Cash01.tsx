import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import MOTS_JSON from '../donnees/cash-01-mots.json';
import {Mot} from '../composants/TexteMotAMot';
import {useT} from '../composants/anim';
import {C} from '../style';
import {BonhommeCraie, TeteCraie} from './BonhommeCraie';
import {CalculMain} from './CalculMain';
import {Cassette} from './Cassette';
import {CourbeOr, Pt} from './CourbeOr';
import {boite, borne, CleCam, coche, coeur, CRAIE, croix, Dessin, doux, Ecrit, Mur, MUR, p01, Panneau, rebond, rond, TraitMain, usePolices} from './MurCraie';
import {SousTitre, SousTitres} from './SousTitres';
import {TagBombe} from './TagBombe';

// Cash #1 — Les cassettes VHS du grenier.
// Un seul grand mur noir : la bande dorée sort de la cassette du hook et guide la caméra de dessin en dessin,
// jusqu'à devenir la courbe des gains, puis elle revient dans la cassette de la question finale.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
export const DUREE_CASH01 = +(FIN_VOIX + 1.6).toFixed(2);

/* ---------- Le mur : position de chaque dessin ---------- */
const P = {
  hook: [540, 960],
  grenier: [2000, 1000],
  tele: [2000, 2700],
  magasin: [3460, 2700],
  boutons: [4760, 2460],
  kit: [4760, 860],
  calcul: [6200, 860],
  courbe: [7500, 700],
  poste: [8940, 860],
  porte: [8940, 2560],
  groupe: [10300, 2560],
  fin: [11700, 2400],
} as const;
const D = 0.44; // durée d'un déplacement
const arrive = (nom: keyof typeof P, t: number, depuis: keyof typeof P, z = 1): CleCam[] => [
  [t - D, P[depuis][0], P[depuis][1], 1.045],
  [t, P[nom][0], P[nom][1], z],
];
const T = {
  grenier: w(12) + 0.12,
  tele: w(37) + 0.12,
  magasin: w(60) + 0.1,
  boutons: w(74) + 0.1,
  kit: w(80) + 0.12,
  calcul: w(109) + 0.12,
  courbe: w(137) - 0.05,
  poste: w(154) + 0.1,
  porte: w(168) + 0.1,
  groupe: w(180) + 0.2,
  fin: w(203) + 0.08,
};
const CAM: CleCam[] = [
  [0, ...P.hook, 1.05],
  ...arrive('grenier', T.grenier, 'hook'),
  ...arrive('tele', T.tele, 'grenier'),
  ...arrive('magasin', T.magasin, 'tele'),
  ...arrive('boutons', T.boutons, 'magasin'),
  ...arrive('kit', T.kit, 'boutons'),
  ...arrive('calcul', T.calcul, 'kit'),
  ...arrive('courbe', T.courbe, 'calcul'),
  ...arrive('poste', T.poste, 'courbe'),
  ...arrive('porte', T.porte, 'poste'),
  ...arrive('groupe', T.groupe, 'porte'),
  ...arrive('fin', T.fin, 'groupe'),
  [DUREE_CASH01, ...P.fin, 1.05],
];

/* ---------- La bande dorée d'un dessin à l'autre (coordonnées du mur) ---------- */
const g = (nom: keyof typeof P, x: number, y: number): Pt => [P[nom][0] - 540 + x, P[nom][1] - 960 + y];
const BANDES: Array<{pts: Pt[]; a: number; b: number; depart?: number}> = [
  {pts: [g('hook', 420, 1270), g('hook', 330, 1420), g('hook', 520, 1560), g('hook', 780, 1470), g('hook', 700, 1340), g('hook', 600, 1440), g('hook', 860, 1610), g('hook', 1080, 1430), g('grenier', -60, 1330), g('grenier', 180, 1240)], a: 0, b: T.grenier - 0.1, depart: 0.12},
  {pts: [g('grenier', 640, 1240), g('grenier', 900, 1330), g('grenier', 860, 1560), g('tele', 960, 130), g('tele', 700, 180), g('tele', 640, 330)], a: T.tele - 0.75, b: T.tele},
  {pts: [g('tele', 900, 1230), g('tele', 1060, 1300), g('magasin', -120, 1240), g('magasin', 60, 1290), g('magasin', 200, 1262)], a: T.magasin - 0.7, b: T.magasin},
  {pts: [g('magasin', 900, 1262), g('magasin', 1080, 1290), g('boutons', -40, 900), g('boutons', 72, 760)], a: T.boutons - 0.6, b: T.boutons},
  {pts: [g('boutons', 700, 282), g('boutons', 560, 150), g('boutons', 200, 60), g('kit', 60, 1560), g('kit', 40, 1200), g('kit', 62, 800), g('kit', 34, 480), g('kit', 106, 350)], a: T.kit - 0.65, b: T.kit},
  {pts: [g('kit', 1005, 1010), g('kit', 1130, 1130), g('calcul', -80, 1330), g('calcul', 110, 1290), g('calcul', 250, 1290)], a: T.calcul - 0.7, b: T.calcul},
  {pts: [g('courbe', 1010, 250), g('poste', -190, 300), g('poste', -50, 345), g('poste', 112, 336)], a: T.poste - 0.6, b: T.poste},
  {pts: [g('poste', 800, 1262), g('poste', 990, 1400), g('poste', 700, 1560), g('porte', 150, 60), g('porte', 45, 260), g('porte', 22, 500), g('porte', 40, 712)], a: T.porte - 0.65, b: T.porte},
  {pts: [g('porte', 960, 1290), g('porte', 1110, 1330), g('groupe', -90, 1180), g('groupe', 90, 1220), g('groupe', 245, 1130)], a: T.groupe - 0.6, b: T.groupe},
  {pts: [g('groupe', 830, 1130), g('groupe', 1010, 1290), g('fin', -160, 1540), g('fin', 60, 1500), g('fin', 200, 1580), g('fin', 330, 1480), g('fin', 230, 1400), g('fin', 330, 1310), g('fin', 400, 1250)], a: T.fin - 0.6, b: T.fin + 0.9},
];

/* ---------- 0. Hook ---------- */
const Hook: React.FC = () => {
  const t = useT();
  return (
    <>
      <TagBombe x={530} y={425} taille={252} coulures={5}>2 000 €</TagBombe>
      {['AVEC DES CASSETTES', 'QUE PLUS PERSONNE', 'NE PEUT LIRE.'].map((l, i) => (
        <Ecrit key={l} x={540} y={625 + i * 108} taille={84} rot={-1.5}>{l}</Ecrit>
      ))}
      <g transform={`translate(${540 + Math.sin(t * 9) * 5} ${1130 + Math.sin(t * 5) * 7}) rotate(${-7 + Math.sin(t * 6.5) * 3.4}) scale(1.14)`}>
        <Cassette tourne={0.9} etiquette="MARIAGE 1994" />
      </g>
    </>
  );
};

/* ---------- 1. Le grenier ---------- */
const Billet: React.FC = () => (
  <>
    <TraitMain d={boite(-115, -58, 230, 116, 8)} fond={MUR} />
    <TraitMain d={rond(0, 0, 36)} ep={6} />
    <Ecrit x={0} y={18} taille={48}>€</Ecrit>
  </>
);
const Grenier: React.FC = () => {
  const t = useT();
  const a0 = T.grenier - 0.5;
  const ouvre = rebond(t, w(24), 0.4);
  const lueur = p01(t, w(24) + 0.1, 0.4) * (1 - p01(t, w(30), 0.25));
  return (
    <>
      <Dessin a={a0} dur={0.6} traits={['M 40 830 L 540 215 L 1045 835', 'M 110 850 L 540 320 L 975 850', 'M 300 560 L 785 556', 'M 540 220 L 541 318', 'M 30 1262 L 1050 1256', ['M 100 1330 L 420 1326 M 560 1330 L 980 1325', undefined, 4]]} />
      <Dessin a={a0 + 0.4} dur={0.5} ep={6} traits={[rond(540, 690, 82), 'M 540 610 L 541 770', 'M 460 690 L 620 689', 'M 575 640 C 545 650 545 690 585 700']} />
      {/* toile d'araignée */}
      <Dessin a={a0 + 0.6} dur={0.5} ep={3.5} traits={['M 170 790 L 330 830 M 170 790 L 270 910 M 170 790 L 190 930', 'M 235 806 Q 220 830 226 846 Q 200 850 183 856', 'M 290 820 Q 262 850 254 888 Q 220 890 188 906']} />
      {/* rayons dorés */}
      {lueur > 0 && (
        <g opacity={lueur}>
          {[-52, -32, -13, 8, 28, 48].map((r, i) => (
            <g key={r} transform={`translate(400 930) rotate(${r})`}>
              <path d={`M 0 -60 L ${2} ${-230 - 60 * Math.sin(t * 7 + i * 2)}`} stroke={C.or} strokeWidth={14} strokeLinecap="round" />
            </g>
          ))}
          <ellipse cx={400} cy={960} rx={210} ry={46} fill={C.or} opacity={0.7} />
        </g>
      )}
      {/* « Non, pas des billets » : ils sortent, on les barre, ils retombent */}
      {t > w(28) && t < w(36) &&
        [[-210, 690, -14], [0, 590, 4], [215, 700, 13]].map(([dx, y, r], i) => {
          const m = rebond(t, w(28) + 0.08 + i * 0.07, 0.4);
          const chute = p01(t, w(34) - 0.12 + i * 0.05, 0.4, (x) => x * x);
          return (
            <g key={i} opacity={1 - chute} transform={`translate(${400 + dx * m} ${980 + (y - 980) * m + chute * 520}) rotate(${r + chute * 60}) scale(${0.3 + 0.75 * m})`}>
              <Billet />
              <Dessin a={w(31) + i * 0.09} dur={0.2} couleur={C.rouge} ep={13} traits={croix(0, 0, 62)} />
            </g>
          );
        })}
      {/* les cassettes jaillissent */}
      {t > w(34) - 0.05 &&
        [[-240, 720, -18], [30, 560, 6], [270, 760, 20], [-90, 850, 9], [170, 885, -9]].map(([dx, y, r], i) => {
          const m = rebond(t, w(34) + i * 0.07, 0.42);
          return (
            <g key={i} transform={`translate(${400 + dx * m} ${990 + (y - 990) * m + Math.sin(t * 4 + i) * 6}) rotate(${r * m + Math.sin(t * 3 + i) * 3}) scale(${0.12 + 0.3 * m})`}>
              <Cassette ep={15} tourne={0.6} />
            </g>
          );
        })}
      {/* le carton */}
      <Dessin a={T.grenier} dur={0.6} ep={10} fond={MUR} traits={[boite(180, 980, 440, 280, 6), ['M 330 1130 L 470 1128 L 468 1190 L 332 1192 Z', undefined, 6]]} />
      <Ecrit x={400} y={1096} taille={50} a={w(22)}>PAPI & MAMIE</Ecrit>
      <TraitMain a={T.grenier + 0.5} dur={0.25} ep={10} d={`M 182 980 L ${400 - 330 * ouvre} ${980 - 20 * (1 - ouvre) - 60 * ouvre}`} />
      <TraitMain a={T.grenier + 0.5} dur={0.25} ep={10} d={`M 618 980 L ${400 + 330 * ouvre} ${980 - 20 * (1 - ouvre) - 60 * ouvre}`} />
      <BonhommeCraie x={870} y={1255} e={0.82} regard={-1} humeur={t < w(24) ? 'neutre' : t < w(30) ? 'surpris' : t < w(34) ? 'inquiet' : 'content'} saute={t > w(28) && t < w(28) + 0.4 ? Math.sin(((t - w(28)) / 0.4) * Math.PI) * 46 : 0} cles={[[0, 'debout'], [w(21), 'pointeGauche'], [w(28), 'brasLeves'], [w(30), 'mainsHanches'], [w(34), 'brasOuverts']]} />
    </>
  );
};

/* ---------- 2. La vieille télé ---------- */
const Tele: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const a0 = T.tele - 0.4;
  const abime = interpolate(t, [w(49), w(51) + 0.5], [0, 1], borne);
  const neige = p01(t, w(52), 0.3);
  const saut = abime > 0 ? (random(`s${Math.floor(f / 2)}`) - 0.5) * 70 * abime : 0;
  const danse = Math.sin(t * 5.2);
  const cheveux = rebond(t, w(42), 0.45);
  const oncle = p01(t, w(40), 0.45);
  const tir = Math.floor(f / 2);
  const essai = t > w(55) ? Math.max(0, Math.sin((t - w(55)) * 9)) * 46 * (1 - p01(t, w(59), 0.3)) : 0;
  return (
    <>
      <Dessin a={a0} dur={0.6} ep={10} fond={MUR} traits={[boite(110, 330, 860, 640, 40), [boite(165, 385, 620, 530, 60), undefined, 8], ['M 430 330 L 270 170', undefined, 7], ['M 620 330 L 800 150', undefined, 7], [rond(268, 168, 12), undefined, 8], [rond(802, 148, 12), undefined, 8], [rond(878, 470, 44), undefined, 7], [rond(878, 600, 44), undefined, 7], ['M 838 730 L 918 728 M 838 770 L 918 768 M 838 810 L 918 808', undefined, 6], 'M 60 1240 L 1025 1236']} />
      <TraitMain a={a0 + 0.7} dur={0.2} ep={7} d={`M 878 470 L ${878 + 34 * Math.cos(t)} ${470 + 34 * Math.sin(t)}`} />
      <clipPath id="ecran"><rect x={175} y={395} width={600} height={510} rx={56} /></clipPath>
      <g clipPath="url(#ecran)">
        <g opacity={(1 - neige) * p01(t, w(37) - 0.15, 0.2)} transform={`translate(${saut} ${saut * 0.4}) skewX(${saut * 0.12})`}>
          {/* arche, cœurs, mariés qui dansent */}
          <Dessin a={w(37)} dur={0.4} ep={6} traits={['M 300 880 L 300 620 Q 475 380 650 620 L 650 880', 'M 180 872 L 775 868']} />
          {[0, 1, 2].map((i) => {
            const u = (t * 0.5 + i / 3) % 1;
            return <path key={i} d={coeur(330 + i * 145, 690 - u * 260, 20)} fill="none" stroke={CRAIE} strokeWidth={6} opacity={Math.sin(u * Math.PI)} />;
          })}
          <g transform={`rotate(${danse * 5} 475 870)`}>
            <BonhommeCraie x={415} y={866} e={0.56} humeur="content" regard={1} pose={{brasG: [-30, 40], brasD: [70, 10], jambeG: [-8, 0], jambeD: [8, 0], bassin: 0, cuisse: 1, buste: 0}} coiffure={<path d="M -46 -46 L -40 -112 L 40 -112 L 46 -46 M -72 -50 L 72 -50" fill={MUR} stroke={CRAIE} strokeWidth={8} strokeLinejoin="round" />} />
            <BonhommeCraie x={545} y={866} e={0.54} humeur="content" regard={-1} pose={{brasG: [-70, -10], brasD: [30, -40], jambeG: [-4, 0], jambeD: [4, 0], bassin: 0, cuisse: 1, buste: 0}} coiffure={<path d="M -50 -44 Q -110 60 -92 190 M 50 -44 Q 110 60 92 190 M -50 -44 Q 0 -96 50 -44" fill="none" stroke={CRAIE} strokeWidth={7} />} />
            <path d="M 545 748 L 478 864 L 612 864 Z" fill={MUR} stroke={CRAIE} strokeWidth={7} strokeLinejoin="round" />
          </g>
          {/* l'oncle et ses cheveux */}
          {oncle > 0 && (
            <g transform={`translate(${-260 * (1 - oncle)} 0) rotate(${-danse * 9} 270 900)`}>
              <BonhommeCraie x={275} y={905} e={0.72} humeur="malin" regard={1} pose={danse > 0 ? {brasG: [-150, 20], brasD: [60, 60], jambeG: [-14, 0], jambeD: [22, -20], bassin: 0, cuisse: 1, buste: 0} : {brasG: [-60, -60], brasD: [150, -20], jambeG: [-22, 20], jambeD: [14, 0], bassin: 0, cuisse: 1, buste: 0}} coiffure={
                <g transform={`translate(0 -30) scale(${cheveux}) translate(0 30)`}>
                  <path d="M -62 -10 C -130 -40 -110 -130 -58 -118 C -50 -170 20 -170 34 -130 C 90 -150 130 -70 64 -8 C 60 -50 -50 -56 -62 -10 Z" fill={CRAIE} stroke={CRAIE} strokeWidth={8} strokeLinejoin="round" />
                  <path d="M -80 -60 Q -60 -100 -30 -70 T 20 -90 T 74 -60" fill="none" stroke={MUR} strokeWidth={7} />
                </g>
              } />
            </g>
          )}
        </g>
        {/* la bande s'abîme : parasites puis neige */}
        {abime > 0 &&
          Array.from({length: Math.round(12 + 60 * Math.max(abime * 0.35, neige))}, (_, i) => {
            const r = (k: string) => random(`n${tir}_${i}${k}`);
            const x = 170 + r('x') * 600, y = 395 + r('y') * 510;
            return <path key={i} d={`M ${x} ${y} h ${20 + r('l') * 110}`} stroke={CRAIE} strokeWidth={4 + r('e') * 6} opacity={0.35 + 0.5 * r('o')} />;
          })}
      </g>
      {t < w(47) && <g opacity={1 - p01(t, w(46), 0.3)}><TagBombe x={720} y={1130} taille={170} a={w(39)} coulures={3} rot={-4}>1994</TagBombe></g>}
      {t < w(45) && <Ecrit x={280} y={1040} taille={62} a={w(41)} rot={-3}>TONTON !</Ecrit>}
      {t < w(45) && <Dessin a={w(41) + 0.2} dur={0.3} ep={7} traits={['M 250 985 Q 225 950 262 922', 'M 236 938 L 264 920 L 274 950']} />}
      {/* l'appareil manquant : une place vide en pointillés, la cassette ne rentre nulle part */}
      <TraitMain a={w(52)} dur={0.3} tirets="26 20" d={boite(400, 1075, 520, 160, 14)} ep={8} />
      <Ecrit x={660} y={1200} taille={132} a={w(55)} couleur={C.rouge}>?</Ecrit>
      {t > w(52) && (
        <g transform={`translate(${-80 + 300 * p01(t, w(52), 0.5) + essai} ${1148}) rotate(${essai * 0.12}) scale(0.4)`}>
          <Cassette ep={15} />
        </g>
      )}
    </>
  );
};

/* ---------- 3. La grande enseigne ---------- */
const Magasin: React.FC = () => {
  const t = useT();
  const a0 = T.magasin - 0.5;
  const coup = t > w(73) ? 1 + 0.13 * Math.exp(-(t - w(73)) * 7) * Math.cos((t - w(73)) * 22) : 1;
  return (
    <>
      <Dessin a={a0} dur={0.6} ep={9} traits={['M 130 1262 L 130 730 M 950 730 L 950 1262', boite(110, 600, 860, 130, 10), 'M 110 732 Q 164 800 218 732 Q 272 800 326 732 Q 380 800 434 732 Q 488 800 542 732 Q 596 800 650 732 Q 704 800 758 732 Q 812 800 866 732 Q 918 800 970 732', 'M 40 1264 L 1040 1260', [boite(560, 1050, 330, 210, 8), undefined, 9]]} />
      <Ecrit x={540} y={692} taille={76} a={w(65)}>GRANDE ENSEIGNE</Ecrit>
      <BonhommeCraie x={735} y={1220} e={0.7} humeur={t > w(73) ? 'malin' : 'neutre'} regard={-1} cles={[[0, 'debout'], [w(69), 'pointeGauche']]} />
      <Dessin a={a0 + 0.4} dur={0.35} ep={9} fond={MUR} traits={[boite(570, 1080, 320, 180, 8), ['M 545 1078 L 912 1074', undefined, 12]]} />
      {/* les gens font la queue pour payer */}
      {[0, 1, 2].map((i) => (
        <BonhommeCraie key={i} x={interpolate(p01(t, w(61) + i * 0.12, 0.6), [0, 1], [-260 - i * 80, 440 - i * 140])} y={1258} e={0.62 - i * 0.03} marche={t < w(61) + 0.65 + i * 0.12 ? 5 : 0} regard={1} humeur={t > w(73) ? 'surpris' : t > w(69) ? 'inquiet' : 'neutre'} couleur={i ? '#A9B0B8' : CRAIE} cles={[[0, 'debout'], [w(63), i ? 'debout' : 'presenteDroite'], [w(73), i ? 'debout' : 'mainsTete']]} />
      ))}
      {/* l'étiquette de prix */}
      {t > w(68) && (
        <g transform={`rotate(${Math.sin(t * 3) * 2.5} 540 120) translate(540 380) scale(${coup}) translate(-540 -380)`}>
          <Dessin a={w(68)} dur={0.4} ep={9} traits={['M 300 215 L 860 200 L 880 520 L 296 535 L 190 372 Z', [rond(262, 372, 20), undefined, 7], ['M 246 360 Q 170 250 330 90', undefined, 5]]} />
          <TagBombe x={570} y={425} taille={225} a={w(69) + 0.05} coulures={4}>20 €</TagBombe>
          <Ecrit x={590} y={503} taille={52} a={w(71)}>LA CASSETTE</Ecrit>
        </g>
      )}
    </>
  );
};

/* ---------- 3 bis. Appuyer sur lecture et enregistrer ---------- */
const Boutons: React.FC = () => {
  const t = useT();
  const a0 = T.boutons - 0.5;
  const appui = (a: number) => Math.max(0, 1 - Math.abs(t - a - 0.06) / 0.14);
  const b1 = appui(w(77)), b2 = appui(w(79));
  const x = interpolate(p01(t, w(78), 0.22, doux), [0, 1], [330, 745]);
  const y = interpolate(p01(t, a0 + 0.3, 0.45), [0, 1], [1500, 960]) - 70 * Math.max(b1, b2);
  return (
    <g transform="translate(0 -100)">
      <Dessin a={a0} dur={0.5} ep={11} traits={[boite(70, 380, 940, 640, 30), [boite(150, 450, 780, 120, 14), undefined, 8], ['M 190 512 L 890 508', undefined, 7]]} />
      <g transform={`translate(0 ${b1 * 16})`}>
        <Dessin a={a0 + 0.25} dur={0.4} ep={10} traits={[boite(160, 640, 340, 230, 20)]} />
        <TraitMain a={a0 + 0.4} dur={0.3} ep={10} d="M 285 695 L 385 754 L 286 815 Z" fond={t > w(77) + 0.06 ? CRAIE : MUR} />
      </g>
      <g transform={`translate(0 ${b2 * 16})`}>
        <Dessin a={a0 + 0.3} dur={0.4} ep={10} traits={[boite(580, 640, 340, 230, 20)]} />
        <TraitMain a={a0 + 0.45} dur={0.3} ep={10} couleur={C.rouge} d={rond(750, 754, 54)} fond={t > w(79) + 0.06 ? C.rouge : MUR} />
      </g>
      <Ecrit x={330} y={960} taille={62} a={w(77)}>LECTURE</Ecrit>
      <Ecrit x={750} y={960} taille={62} a={w(79)}>ENREG.</Ecrit>
      {/* la main */}
      <g transform={`translate(${x} ${y}) scale(0.84)`}>
        <path d="M -30 420 L -34 230 C -110 190 -120 120 -92 100 C -70 88 -50 120 -36 134 L -34 -120 C -34 -160 30 -160 30 -120 L 32 60 C 60 40 84 52 86 80 C 112 72 130 88 130 112 C 156 112 164 132 160 156 L 150 260 Q 140 310 120 330 L 122 420" fill={MUR} stroke={CRAIE} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -18 -118 Q -2 -142 14 -118 M 34 60 L 36 140 M 86 80 L 86 150 M 130 112 L 128 162" fill="none" stroke={CRAIE} strokeWidth={7} strokeLinecap="round" />
      </g>
    </g>
  );
};

/* ---------- 4. Le matériel ---------- */
const Kit: React.FC = () => {
  const t = useT();
  const test = w(100);
  return (
    <g transform="translate(0 -48)">
      <Ecrit x={250} y={235} taille={92} a={w(80)} rot={-3}>TOI :</Ecrit>
      {/* magnétoscope */}
      <Dessin a={w(81)} dur={0.7} ep={9} traits={[boite(110, 300, 640, 190, 14), [boite(165, 335, 320, 70, 8), undefined, 7], ['M 200 370 L 450 368', undefined, 5], [boite(540, 335, 160, 60, 6), undefined, 6], [rond(560, 445, 15), undefined, 6], [rond(615, 445, 15), undefined, 6], [rond(670, 445, 15), undefined, 6], ['M 170 490 L 170 508 M 690 490 L 690 508', undefined, 9]]} />
      <Ecrit x={440} y={572} taille={52} a={w(85) + 0.1}>MAGNÉTOSCOPE D'OCCASION</Ecrit>
      {t > w(85) && <Ecrit x={620} y={384} taille={44} couleur={C.or}>{`${String(Math.floor(t) % 60).padStart(2, '0')}${t % 1 < 0.5 ? ':' : ' '}00`}</Ecrit>}
      {/* boîtier */}
      <CourbeOr a={w(87)} b={w(89) + 0.15} points={[[750, 400], [880, 420], [900, 540], [800, 610], [790, 672]]} bande={false} ep={11} />
      <Dessin a={w(88)} dur={0.35} ep={9} traits={[boite(690, 675, 210, 130, 12), [rond(735, 740, 12), undefined, 7], [rond(780, 740, 12), undefined, 7], ['M 825 740 L 865 739', undefined, 7]]} />
      <Ecrit x={545} y={762} taille={60} a={w(89)} ancre="middle">BOÎTIER</Ecrit>
      {/* ordinateur */}
      <CourbeOr a={w(90)} b={w(95) + 0.1} points={[[800, 805], [805, 880], [720, 900], [640, 950]]} bande={false} ep={11} />
      <Dessin a={w(93)} dur={0.5} ep={9} fond={MUR} traits={[boite(150, 880, 480, 310, 16), [boite(178, 906, 424, 256, 8), undefined, 6], 'M 100 1260 L 150 1194 L 632 1192 L 690 1258 Z', ['M 200 1226 L 590 1224', undefined, 5]]} />
      <Ecrit x={390} y={1322} taille={56} a={w(95) + 0.15}>ORDINATEUR</Ecrit>
      {/* clé USB */}
      <CourbeOr a={w(96)} b={w(98) + 0.1} points={[[690, 1230], [780, 1240], [790, 1130], [842, 1100]]} bande={false} ep={11} />
      <g transform="rotate(-14 900 1080)">
        <Dessin a={w(97)} dur={0.35} ep={9} fond={MUR} traits={[boite(845, 1040, 130, 76, 12), [boite(975, 1055, 50, 46, 4), undefined, 7], [rond(880, 1078, 9), undefined, 6]]} />
      </g>
      <Ecrit x={880} y={1222} taille={56} a={w(98)}>CLÉ USB</Ecrit>
      {/* test avec les cassettes de la famille */}
      {t > test && (
        <g>
          {[[-105, 'content'], [0, 'surpris'], [105, 'content']].map(([dx, h], i) => (
            <g key={i} transform={`translate(${390 + (dx as number)} ${1046 + (i === 1 ? 18 : 0) + Math.sin(t * 7 + i) * 5}) scale(${0.66 * rebond(t, test + i * 0.1, 0.3)})`}>
              <TeteCraie humeur={h as 'content'} coiffure={i === 1 ? <path d="M -10 -62 Q 0 -96 22 -84" fill="none" stroke={CRAIE} strokeWidth={8} /> : i === 0 ? <path d="M -62 0 Q -78 -90 0 -76 Q 78 -90 62 0" fill="none" stroke={CRAIE} strokeWidth={10} /> : undefined} />
            </g>
          ))}
          <Ecrit x={390} y={1150} taille={40} a={w(104)}>MA FAMILLE</Ecrit>
          <TraitMain a={w(107)} dur={0.25} ep={24} couleur={C.vert} d={coche(640, 890, 62)} />
        </g>
      )}
    </g>
  );
};

/* ---------- 5. Le calcul ---------- */
const Calcul: React.FC = () => {
  const t = useT();
  return (
    <>
      {t < w(118) + 0.05 && <Ecrit x={540} y={330} taille={120} a={w(109) + 0.1} rot={-2} opacite={1 - p01(t, w(118) - 0.2, 0.2)}>LE CALCUL</Ecrit>}
      <CalculMain
        lignes={[
          {texte: '10', a: w(118), x: 190, y: 330, taille: 190},
          {texte: '× 15 €', a: w(122) - 0.02, x: 610, y: 330, taille: 190, dur: 0.45},
          {texte: 'CASSETTES', a: w(120), x: 215, y: 405, taille: 50},
        ]}
        resultat={{texte: '150 €', a: w(131), x: 575, y: 685, taille: 240, entoure: w(133) + 0.02, rx: 395, ry: 138, tours: 2}}
        mention={{a: w(133) + 0.1, y: 878, x: 560}}
      />
      <Ecrit x={88} y={650} taille={130} a={w(129)}>=</Ecrit>
      {/* moins cher que le magasin */}
      <Ecrit x={690} y={408} taille={58} a={w(124)}>MAGASIN : 20 €</Ecrit>
      <TraitMain a={w(127)} dur={0.25} couleur={C.rouge} ep={9} d="M 797 414 L 912 360" />
      {/* le carton se remplit de 10 cassettes */}
      {Array.from({length: 10}, (_, i) => {
        const a = w(114) + i * 0.13;
        if (t < a) return null;
        const y = 1120 - Math.floor(i / 2) * 47;
        const k = p01(t, a, 0.22, (x) => x * x);
        return (
          <g key={i} transform={`translate(${430 + (i % 2) * 215} ${y - 420 * (1 - k)}) rotate(${(random(`c${i}`) - 0.5) * 6})`}>
            <TraitMain d={boite(-98, -20, 196, 42, 6)} fond={MUR} ep={7} />
            <TraitMain d={i % 3 === 0 ? 'M -60 0 L 20 0' : i % 3 === 1 ? 'M -70 0 L 50 0' : 'M -50 0 L -10 0 M 10 0 L 60 0'} ep={5} />
          </g>
        );
      })}
      <Dessin a={T.calcul - 0.3} dur={0.6} ep={10} fond={MUR} traits={['M 290 1110 L 306 1300 L 768 1300 L 786 1108 Z', 'M 292 1112 L 190 1060 M 785 1108 L 890 1056', ['M 60 1302 L 1020 1300', undefined, 6]]} />
      <Ecrit x={538} y={1232} taille={62} a={w(115)}>1 CARTON</Ecrit>
    </>
  );
};

/* ---------- 6. La bande devient la courbe des gains ---------- */
const COURBE: Pt[] = [[-420, 1450], [-250, 1330], [-60, 1275], [150, 1205], [340, 1110], [520, 985], [680, 830], [810, 655], [920, 455], [1010, 250]];
const surCourbe = (k: number): Pt => {
  const u = k * (COURBE.length - 4) + 3;
  const i = Math.min(COURBE.length - 2, Math.floor(u));
  const r = u - i;
  return [COURBE[i][0] + (COURBE[i + 1][0] - COURBE[i][0]) * r, COURBE[i][1] + (COURBE[i + 1][1] - COURBE[i][1]) * r];
};
const Courbe: React.FC = () => {
  const t = useT();
  const a = w(136) - 0.45, b = w(142);
  const n = Math.round(interpolate(t, [w(136), b], [0, 14], borne));
  return (
    <>
      <Dessin a={a} dur={0.5} ep={7} traits={['M 90 1300 L 88 560', 'M 60 1300 L 1030 1296']} />
      <TraitMain a={w(136)} dur={0.3} tirets="24 18" d="M 90 545 L 1000 541" ep={6} />
      <Ecrit x={105} y={525} taille={54} a={w(136)} ancre="start">2 000 €</Ecrit>
      <CourbeOr points={COURBE} a={a} b={b + 0.05} ep={17} fleche />
      {/* un petit carton par palier */}
      {Array.from({length: 14}, (_, i) => {
        if (i >= n) return null;
        const [x, y] = surCourbe((i + 1) / 15.5);
        const e = rebond(t, w(136) + ((b - w(136)) * (i + 0.5)) / 14, 0.25);
        return (
          <g key={i} transform={`translate(${x - 4} ${y - 34}) scale(${e})`}>
            <TraitMain d={boite(-20, -17, 40, 34, 3)} ep={5} fond={MUR} />
            <TraitMain d="M -20 -5 L 20 -6" ep={4} />
          </g>
        );
      })}
      <CalculMain
        lignes={[{texte: '14 CARTONS × 150 €', a: w(136) + 0.05, x: 400, y: 205, taille: 68, dur: 0.6}]}
        resultat={{texte: '2 100 €', a: w(142) - 0.05, x: 390, y: 400, taille: 158, entoure: w(145) - 0.15, rx: 335, ry: 98}}
        mention={{a: w(144) + 0.15, y: 615, x: 440}}
      />
      {/* pendant que ça tourne, tu fais autre chose */}
      {t > w(145) - 0.05 && (
        <g>
          <Dessin a={w(145)} dur={0.35} ep={8} fond={MUR} traits={[boite(640, 1180, 330, 112, 10), [boite(668, 1200, 150, 40, 5), undefined, 5]]} />
          {[868, 928].map((cx) => (
            <g key={cx} transform={`translate(${cx} 1236) rotate(${t * 300})`}>
              <path d={rond(0, 0, 24)} fill="none" stroke={CRAIE} strokeWidth={6} />
              <path d="M 0 -20 L 0 -6 M 17 10 L 6 4 M -17 10 L -6 4" stroke={CRAIE} strokeWidth={6} />
            </g>
          ))}
          <g transform={`translate(12 130) scale(0.82) rotate(${Math.sin(t * 3) * 3} 330 700)`}>
            <Dessin a={w(145) + 0.05} dur={0.4} ep={9} traits={['M 130 830 Q 350 1130 600 850', ['M 130 830 L 92 760 M 600 850 L 640 790', undefined, 6]]} />
            <g opacity={p01(t, w(148), 0.2)} fill="none" stroke={CRAIE} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round">
              <path d="M 262 900 Q 350 985 440 945 L 500 860 L 560 868 M 440 945 L 540 905 M 290 925 Q 250 850 215 820" />
              <g transform="translate(215 835) rotate(-28)" stroke="none"><TeteCraie humeur="dort" /></g>
            </g>
          </g>
          <Ecrit x={270} y={765} taille={58} a={w(150)} rot={-8}>Z</Ecrit>
          <Ecrit x={325} y={725} taille={78} a={w(151)} rot={-8}>Z</Ecrit>
        </g>
      )}
    </>
  );
};

/* ---------- 7. La poste fait peur ---------- */
const Poste: React.FC = () => {
  const t = useT();
  const a0 = T.poste - 0.5;
  const hesite = t > w(159) ? Math.sin((t - w(159)) * 26) * 9 : 0;
  const va = p01(t, w(157), 0.5) * 60 - p01(t, w(160), 0.3) * 110;
  return (
    <>
      <Ecrit x={540} y={300} taille={104} a={w(154)} rot={-2}>TON AVANTAGE ?</Ecrit>
      <TraitMain a={w(155) + 0.15} dur={0.3} ep={11} couleur={C.or} d="M 110 335 Q 540 368 965 322" />
      <Dessin a={a0 + 0.1} dur={0.7} ep={10} fond={MUR} traits={['M 640 1258 L 640 720 Q 640 600 785 600 Q 930 600 930 720 L 932 1256 Z', [boite(690, 750, 190, 44, 14), undefined, 9], ['M 640 940 L 930 938', undefined, 7], 'M 40 1262 L 1040 1258']} />
      <Ecrit x={786} y={895} taille={74} a={w(158)}>POSTE</Ecrit>
      <g transform={`translate(${hesite} 0)`}>
        <BonhommeCraie x={300 + va} y={1256} e={1.02} regard={1} marche={t > w(157) && t < w(157) + 0.45 ? 5 : 0} humeur={t > w(159) ? 'triste' : 'inquiet'} pose={{brasG: [-22, 85], brasD: [22, -85], jambeG: [-7, 0], jambeD: [7, 0], bassin: 0, cuisse: 1, buste: 0}} />
        <g transform={`translate(${300 + va} 965) rotate(${-6 + hesite * 0.4}) scale(0.4)`}><Cassette ep={15} a={a0 + 0.2} dur={0.3} /></g>
        <TraitMain a={w(162)} dur={0.3} ep={9} d={coeur(440 + va, 760 - Math.sin(t * 6) * 8, 34)} />
        <TraitMain a={w(163)} dur={0.3} ep={7} d={coeur(500 + va, 690 - Math.sin(t * 6 + 1) * 8, 22)} />
      </g>
      <Dessin a={w(164)} dur={0.25} ep={26} couleur={C.rouge} traits={croix(786, 850, 185)} />
    </>
  );
};

/* ---------- 7 bis. En main propre ---------- */
const CartonPetit: React.FC = () => (
  <>
    <TraitMain d={boite(-85, -62, 170, 124, 6)} fond={MUR} ep={9} />
    <TraitMain d="M -85 -22 L 85 -24 M -20 -62 L -20 -24 M 20 -62 L 20 -24" ep={6} />
  </>
);
const Porte: React.FC = () => {
  const t = useT();
  const a0 = T.porte - 0.55;
  const x = interpolate(t, [w(168) - 0.15, w(171), w(172), w(173) - 0.1, w(173), w(176)], [1300, 700, 700, 1330, 1330, 700], {...borne, easing: doux});
  const bouge = (t > w(168) - 0.15 && t < w(171)) || (t > w(172) && t < w(176));
  const pris = t > w(171) + 0.05 && t < w(177) - 0.05;
  const cx = interpolate(p01(t, w(171), 0.2) - p01(t, w(177) - 0.1, 0.2), [0, 1], [450, x - 110]);
  const main = p01(t, w(176), 0.25);
  return (
    <>
      <Dessin a={a0} dur={0.55} ep={10} traits={['M 40 720 L 300 480 L 570 722', 'M 85 690 L 85 1258', 'M 525 690 L 525 760', [boite(130, 790, 230, 468, 8), undefined, 8], [rond(328, 1035, 11), undefined, 7], [boite(245, 595, 110, 96, 6), undefined, 7], ['M 300 598 L 300 690 M 246 643 L 354 642', undefined, 5], 'M 30 1262 L 1050 1258']} />
      <BonhommeCraie x={360} y={1256} e={0.86} regard={1} humeur={pris ? 'neutre' : main > 0 ? 'content' : 'inquiet'} cles={[[0, 'presenteDroite'], [w(171) + 0.2, 'debout'], [w(177) - 0.05, 'presenteDroite'], [w(178) + 0.05, 'brasLeves']]} saute={t > w(178) ? Math.abs(Math.sin((t - w(178)) * 9)) * 34 : 0} />
      <BonhommeCraie x={x} y={1256} e={0.92} regard={-1} humeur="content" marche={bouge ? 4 : 0} cles={[[0, 'debout'], [w(171) - 0.2, 'pointeGauche']]} />
      <g transform={`translate(${cx} ${940 - (bouge && pris ? Math.abs(Math.sin(t * 20)) * 14 : 0)})`}><CartonPetit /></g>
      <Ecrit x={540} y={345} taille={100} a={w(175) + 0.1} dur={0.28} rot={-2}>EN MAIN PROPRE</Ecrit>
      <TraitMain a={w(177)} dur={0.2} ep={24} couleur={C.vert} d={coche(860, 540, 78)} />
      <TraitMain a={w(177)} dur={0.25} ep={8} d={coeur(480, 770 - Math.sin(t * 8) * 8, 34)} />
    </>
  );
};

/* ---------- 8. Le groupe de la famille ---------- */
const Bulle: React.FC<{x: number; y: number; l: number; h: number; a: number; droite?: boolean; couleur?: string; children: string; taille?: number}> = ({x, y, l, h, a, droite, couleur = CRAIE, children, taille = 52}) => {
  const t = useT();
  if (t < a) return null;
  const k = rebond(t, a, 0.25);
  const ox = droite ? x + l : x;
  return (
    <g transform={`translate(${ox} ${y + h}) scale(${k}) translate(${-ox} ${-(y + h)})`}>
      <path d={`${boite(x, y, l, h, 26)} ${droite ? `M ${x + l - 40} ${y + h} L ${x + l + 18} ${y + h + 26} L ${x + l - 4} ${y + h - 30}` : `M ${x + 40} ${y + h} L ${x - 18} ${y + h + 26} L ${x + 4} ${y + h - 30}`}`} fill={MUR} stroke={couleur} strokeWidth={8} strokeLinejoin="round" />
      <Ecrit x={x + l / 2} y={y + h / 2 + taille * 0.36} taille={taille} couleur={couleur}>{children}</Ecrit>
    </g>
  );
};
const Groupe: React.FC = () => {
  const t = useT();
  const a0 = T.groupe - 0.5;
  const l1 = 'QUI A ENCORE', l2 = 'DES CASSETTES ?';
  const n = Math.round(interpolate(t, [w(191), w(195) + 0.4], [0, l1.length + l2.length], borne));
  const vib = t > w(198) ? Math.sin(t * 60) * 5 * Math.exp(-((t - w(198)) % 0.24) * 9) : 0;
  return (
    <g transform={`translate(${vib} 0) rotate(${vib * 0.15} 540 800) translate(16 0) scale(0.97)`}>
      <Dessin a={a0} dur={0.5} ep={12} fond={MUR} traits={[boite(170, 190, 740, 1120, 70), ['M 460 236 L 620 234', undefined, 9], ['M 172 440 L 908 436', undefined, 6]]} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${255 + i * 62} 345) scale(${0.62 * rebond(t, w(185) + i * 0.08, 0.3)})`}><TeteCraie humeur={i === 1 ? 'malin' : 'content'} coiffure={i === 0 ? <path d="M -62 0 Q -78 -90 0 -76 Q 78 -90 62 0" fill="none" stroke={CRAIE} strokeWidth={10} /> : undefined} /></g>
      ))}
      <Ecrit x={655} y={372} taille={82} a={w(187)}>FAMILLE</Ecrit>
      {t > w(190) && (
        <g>
          <path d={`${boite(212, 490, 643, 210, 30)} M 815 700 L 878 728 L 850 670`} fill={MUR} stroke={C.or} strokeWidth={9} strokeLinejoin="round" />
          <Ecrit x={250} y={585} taille={64} ancre="start">{l1.slice(0, n) || ' '}</Ecrit>
          <Ecrit x={250} y={663} taille={64} ancre="start">{l2.slice(0, Math.max(0, n - l1.length)) || ' '}</Ecrit>
        </g>
      )}
      <Bulle x={230} y={770} l={520} h={104} a={w(198) - 0.05}>MOI ! J'EN AI 12</Bulle>
      <Bulle x={230} y={912} l={625} h={104} a={w(199)}>MAMIE : UN CARTON !</Bulle>
      <Bulle x={230} y={1054} l={590} h={116} a={w(201) - 0.02} taille={62} couleur={C.or}>TONTON : 30 !!!</Bulle>
    </g>
  );
};

/* ---------- 9. La question ---------- */
const Fin: React.FC = () => {
  const t = useT();
  const q: Array<[string, number, number, number, number, string?]> = [
    ['ET TOI,', w(202) + 0.12, 540, 270, 112],
    ['IL Y A QUOI', w(204), 540, 415, 130],
    ['SUR LA PLUS VIEILLE', w(208), 540, 540, 80],
    ['CASSETTE', w(212), 540, 690, 158, C.or],
    ['DE CHEZ TOI ?', w(213), 540, 830, 118],
  ];
  return (
    <>
      {q.map(([s, a, x, y, taille, c]) => (
        <Ecrit key={s} x={x} y={y} taille={taille} a={a} dur={0.25} couleur={c} rot={-1.5}>{s}</Ecrit>
      ))}
      <g transform={`translate(${540 + Math.sin(t * 9) * 5} ${1130 + Math.sin(t * 5) * 7}) rotate(${-7 + Math.sin(t * 6.5) * 3.4}) scale(1.14)`}>
        <Cassette tourne={0.9} a={T.fin - 0.42} dur={0.5} etiquette="?" aEtiquette={w(210)} tailleEtiquette={112} couleurEtiquette={C.or} />
      </g>
    </>
  );
};

/* ---------- Sous-titres ---------- */
const ST: SousTitre[] = [
  {de: 12, a: 17, coupe: [15]},
  {de: 18, a: 22},
  {de: 23, a: 29, coupe: [25], c: {28: 'or', 29: 'or'}},
  {de: 30, a: 33, c: {30: 'rouge'}},
  {de: 34, a: 35},
  {de: 36, a: 39, c: {39: 'or'}},
  {de: 40, a: 44, coupe: [42]},
  {de: 45, a: 51, coupe: [47, 50], c: {51: 'rouge'}},
  {de: 52, a: 59, coupe: [55]},
  {de: 60, a: 63},
  {de: 64, a: 67, coupe: [66]},
  {de: 68, a: 72, coupe: [71], c: {69: 'or', 70: 'or'}},
  {de: 73, a: 73, c: {73: 'or'}},
  {de: 74, a: 79, coupe: [76, 78]},
  {de: 80, a: 86, coupe: [84, 86]},
  {de: 87, a: 95, coupe: [90, 93]},
  {de: 96, a: 99},
  {de: 100, a: 108, coupe: [103, 106], c: {101: 'vert'}},
  {de: 109, a: 113, coupe: [110]},
  {de: 114, a: 120, coupe: [116, 118]},
  {de: 121, a: 128, coupe: [124, 126], c: {122: 'or', 123: 'or'}},
  {de: 129, a: 135, coupe: [131, 134], c: {131: 'or', 132: 'or', 133: 'or'}},
  {de: 136, a: 144, coupe: [138, 142], c: {143: 'or', 144: 'or'}},
  {de: 145, a: 153, coupe: [150]},
  {de: 154, a: 156, c: {155: 'or'}},
  {de: 157, a: 166, coupe: [161, 164], c: {166: 'rouge'}},
  {de: 167, a: 171, coupe: [168]},
  {de: 172, a: 178, coupe: [176], c: {176: 'vert', 177: 'vert', 178: 'vert'}},
  {de: 179, a: 188, coupe: [183, 186]},
  {de: 190, a: 197, coupe: [194]},
  {de: 198, a: 201},
];

export const Cash01: React.FC = () => {
  usePolices();
  const t = useT();
  const e = 0.12;
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <Mur cles={CAM}>
        {BANDES.map((b, i) => (t > b.a - 0.05 && t < b.b + 9 ? <CourbeOr key={i} points={b.pts} a={b.a} b={b.b} depart={b.depart} ep={15} /> : null))}
        <Panneau x={P.hook[0]} y={P.hook[1]} a={-1} b={T.grenier + e}><Hook /></Panneau>
        <Panneau x={P.grenier[0]} y={P.grenier[1]} a={T.grenier - D} b={T.tele + e}><Grenier /></Panneau>
        <Panneau x={P.tele[0]} y={P.tele[1]} a={T.tele - D} b={T.magasin + e}><Tele /></Panneau>
        <Panneau x={P.magasin[0]} y={P.magasin[1]} a={T.magasin - D} b={T.boutons + e}><Magasin /></Panneau>
        <Panneau x={P.boutons[0]} y={P.boutons[1]} a={T.boutons - D} b={T.kit + e}><Boutons /></Panneau>
        <Panneau x={P.kit[0]} y={P.kit[1]} a={T.kit - D} b={T.calcul + e}><Kit /></Panneau>
        <Panneau x={P.courbe[0]} y={P.courbe[1]} a={T.courbe - D} b={T.poste + e}><Courbe /></Panneau>
        <Panneau x={P.calcul[0]} y={P.calcul[1]} a={T.calcul - D} b={T.courbe + e}><Calcul /></Panneau>
        <Panneau x={P.poste[0]} y={P.poste[1]} a={T.poste - D} b={T.porte + e}><Poste /></Panneau>
        <Panneau x={P.porte[0]} y={P.porte[1]} a={T.porte - D} b={T.groupe + e}><Porte /></Panneau>
        <Panneau x={P.groupe[0]} y={P.groupe[1]} a={T.groupe - D} b={T.fin + e}><Groupe /></Panneau>
        <Panneau x={P.fin[0]} y={P.fin[1]} a={T.fin - D} b={DUREE_CASH01 + 1}><Fin /></Panneau>
      </Mur>
      <SousTitres mots={MOTS} liste={ST} fin={w(202) - 0.05} />
      <Audio src={staticFile('voix/cash-01-mix.wav')} />
    </AbsoluteFill>
  );
};
