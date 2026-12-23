import {SALLE} from '../../Salle';
import type {PlanCam} from '../../Camera';
import type {PoseProf} from '../../Personnages';
import {cles} from '../../anim3d';
import type {DonneesLecon} from '../../types';
import {CAHIER_INES, CahierInes} from './Cahier';
import {DUREE, FIN_VOIX, L, MOTS} from './reperes';
import {BonhommeTroisEtapes, X_FIG} from './Tableau';

/* cours#2 — Le squelette, les vêtements, les muscles (HTML, CSS, JavaScript) */

const B = SALLE.tableau;
type V3 = [number, number, number];
const LARGE = {pos: [0.4, 2.75, 8.4] as V3, cible: [0, 1.7, -1.6] as V3};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as V3, cible: [B.x, B.y, B.z] as V3};
/** gros plan sur un des trois bonshommes : le tableau remplit l'écran, le texte reste lisible */
// (la caméra est un peu plus basse que le centre du tableau : les étiquettes restent au-dessus des sous-titres)
const FIG = (i: number) => ({pos: [B.x + X_FIG[i] * 0.85, B.y - 0.25, B.z + 3.3] as V3, cible: [B.x + X_FIG[i] * 0.85, B.y - 0.25, B.z] as V3});
const [cx, cy, cz] = CAHIER_INES.pos;

const plans: PlanCam[] = [
  {f: 0, ...LARGE},
  // la caméra avance doucement vers le tableau dès la première seconde (la craie dessine déjà)
  {f: 3, pos: [0.3, 2.6, 6.6], cible: [0, 1.8, -2.2], d: L.regarde - 3},
  {f: L.regarde - 4, ...TABLEAU, d: 36},
  // 1) le squelette
  {f: L.dabord, ...FIG(0), d: 34},
  // 2) les vêtements
  {f: L.ensuite - 4, ...FIG(1), d: 30},
  // 3) les muscles
  {f: L.enfin - 4, ...FIG(2), d: 30},
  // vue d'ensemble des trois étapes
  {f: L.monte + 8, ...TABLEAU, d: 26},
  // petit plan sur le cahier d'Inès, par-dessus son épaule
  {f: L.ines - 2, pos: [cx + 0.04, cy + 1.05, cz + 0.36], cible: [cx + 0.02, cy, cz - 0.03], d: 30},
  // « Parfait, Inès » : le prof rit doucement
  {f: L.parfait - 4, pos: [1.1, 2.1, 1.6], cible: [1.4, 1.75, -3.3], d: 24},
  // « l'ordre compte » : retour au tableau
  {f: L.ordre - 4, ...TABLEAU, d: 28},
  // dézoom final sur la classe
  {f: L.prochaine, pos: [0.4, 3.0, 9.2], cible: [0, 1.7, -1.6], d: 80},
];

/** Le prof dessine, se tourne vers la classe, présente le tableau, rit avec Inès, salue */
const poseProf = (f: number): PoseProf => {
  const rit = L.parfait;
  return {
    corpsY: cles(f, [
      [0, Math.PI],
      [L.pourtant, Math.PI],
      [L.pourtant + 12, 0.35],
      [L.regarde, 0.35],
      [L.regarde + 12, 0],
      [rit - 6, 0],
      [rit + 6, 0.12],
      [L.ordre, 0.12],
      [L.ordre + 10, 0],
      [L.prochaine, 0],
      [L.prochaine + 12, 0.35],
    ]),
    teteY:
      cles(f, [
        [0, 0],
        [L.regarde, 0],
        [L.regarde + 12, -0.6],
        [L.ines - 6, -0.6],
        [L.ines + 8, 0.15],
        [L.ordre, 0.15],
        [L.ordre + 10, -0.6],
        [L.prochaine, -0.6],
        [L.prochaine + 12, 0],
      ]) + Math.sin(f * 0.06) * 0.04,
    // rire doux : la tête dodeline un peu
    teteX: Math.sin(f * 0.08) * 0.03 + (f >= rit && f < rit + 40 ? Math.sin((f - rit) * 0.45) * 0.1 * (1 - (f - rit) / 40) : 0),
    brasX: cles(f, [
      [0, -0.3],
      [L.pourtant, -0.3],
      [L.tuVas, 1.45],
      [L.regarde, 1.45],
      [L.regarde + 14, -0.25],
      [L.ines - 6, -0.25],
      [L.ines + 6, 0.9],
      [L.cahier + 20, 0.9],
      [L.cahier + 32, -0.25],
      [L.tuCrees - 8, -0.25],
      [L.tuCrees, 1.45],
      [L.question + 10, 1.45],
      [L.question + 25, -0.1],
    ]),
    brasZ:
      cles(f, [
        [0, 2.5],
        [L.pourtant, 2.5],
        [L.tuVas, 0.15],
        [L.regarde, 0.15],
        [L.regarde + 14, 1.1],
        [L.dabord, 1.1],
        [L.dabord + 14, 0.45],
        [L.ines - 6, 0.45],
        [L.ines + 6, 0.5],
        [L.cahier + 32, 0.45],
        [L.ordre, 0.45],
        [L.ordre + 10, 1.1],
        [L.htmlFin + 10, 1.1],
        [L.htmlFin + 24, 0.45],
        [L.tuCrees - 8, 0.45],
        [L.tuCrees, 0.15],
        [L.question + 10, 0.15],
        [L.question + 25, 0.7],
        [FIN_VOIX, 0.7],
        [FIN_VOIX + 10, 2.7],
      ]) +
      Math.sin(f * 0.07) * 0.08 +
      (f > FIN_VOIX + 10 ? Math.sin(f * 0.3) * 0.25 : 0),
    clin: cles(f, [
      [L.tuVas, 0],
      [L.tuVas + 4, 1],
      [L.tuVas + 12, 1],
      [L.tuVas + 16, 0],
    ]),
    sourire: cles(f, [
      [L.pourtant, 0],
      [L.pourtant + 6, 1],
      [L.regarde + 10, 1],
      [L.regarde + 20, 0],
      [L.marche - 4, 0],
      [L.marche + 4, 1],
      [L.ensuite, 1],
      [L.ensuite + 10, 0],
      [L.ines, 0],
      [L.ines + 8, 1],
      [L.ordre + 6, 1],
      [L.ordre + 16, 0],
      [L.tuCrees - 8, 0],
      [L.tuCrees, 1],
    ]),
  };
};

const craie = (f: number, dur: number, vol = 0.42) => ({f, son: 'craie', vol, dur});

export const cours02: DonneesLecon = {
  numero: 2,
  hook: 'HTML, CSS, JAVASCRIPT : COMPRIS EN 1 MINUTE.',
  titreSuivant: 'LEÇON 3 : TON PREMIER FICHIER',
  titreSuivantDebut: FIN_VOIX + 6,
  question: {titre: 'Lequel des trois te fait le plus peur ?', detail: 'HTML, CSS ou JavaScript ? 👇', debut: L.question, fin: FIN_VOIX + 2},
  voix: 'videos/cours-02/voix.mp3',
  mots: MOTS,
  sousTitresY: 1560,
  motsCles: ['HTML', 'CSS', 'JavaScript', 'squelette', 'contenu', 'vêtements', 'habille', 'muscles', 'bouger', 'bouge', 'beau', 'fichier', 'peur ?'],
  duree: DUREE,
  plans,
  poseProf,
  Tableau: BonhommeTroisEtapes,
  Decor: CahierInes,
  // quand le prof la félicite, Inès jette un petit regard fier vers Léo
  ines: {tourneTete: L.parfait + 4, tourneTeteFin: L.place + 6},
  effets: [
    craie(10, 90, 0.35),
    craie(L.dessine, 40),
    craie(L.html - 4, 18),
    craie(L.titre, 20, 0.35),
    craie(L.image, 22, 0.35),
    craie(L.contenu - 6, 16),
    craie(L.ensuite, 40),
    craie(L.vetements + 12, 70, 0.4),
    craie(L.css - 4, 12),
    craie(L.couleurs, 30, 0.35),
    craie(L.habille - 6, 16),
    craie(L.differents, 45, 0.4),
    craie(L.enfin, 40),
    craie(L.bouger - 4, 24, 0.38),
    craie(L.menu, 30, 0.35),
    craie(L.l1, 20, 0.2),
    craie(L.l2, 25, 0.2),
    craie(L.l3, 30, 0.2),
    craie(L.squeletteFin, 20),
    craie(L.htmlFin, 12),
    {f: L.question, son: 'carte', vol: 0.3},
    {f: FIN_VOIX + 6, son: 'carte', vol: 0.35},
  ],
};
