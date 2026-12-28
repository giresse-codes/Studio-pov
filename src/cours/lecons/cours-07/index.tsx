import {SALLE} from '../../Salle';
import type {PlanCam} from '../../Camera';
import type {PoseProf} from '../../Personnages';
import {cles} from '../../anim3d';
import type {DonneesLecon} from '../../types';
import {DUREE, FIN_VOIX, L, MOTS} from './reperes';
import {dureeLigne, LIGNES, Listes} from './Tableau';

/* cours#7 — Les listes (ul, ol, li, liste imbriquée, menus) */

const B = SALLE.tableau;
type V3 = [number, number, number];
const LARGE = {pos: [0.4, 2.75, 8.4] as V3, cible: [0, 1.7, -1.6] as V3};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as V3, cible: [B.x, B.y, B.z] as V3};
const ZONE = (x: number, y: number, d: number) => ({pos: [B.x + x, B.y + y, B.z + d] as V3, cible: [B.x + x, B.y + y, B.z] as V3});
// le menu qui se déplie, sur tout le haut du tableau
const MENU = ZONE(0, 0.05, 4.2);
// la colonne de code remplit l'écran
const GAUCHE = ZONE(-0.52, 0.08, 3.6);
// la boîte, la liste imbriquée, le menu de liens
const DROITE = ZONE(0.94, 0.0, 3.1);
// gros plan sur la fenêtre de résultat
const FENETRE = ZONE(0.97, 0.36, 2.4);
const LEO = {pos: [0.3, 2.3, 6.0] as V3, cible: [-0.3, 1.5, -1.0] as V3};

const plans: PlanCam[] = [
  {f: 0, ...LARGE},
  // le menu de site, puis la liste à puces
  {f: 3, ...MENU, d: 80},
  // ul, puis ol, puis les li
  {f: L.ul - 14, ...GAUCHE, d: 26},
  // la boîte et ses objets
  {f: L.laListe - 4, ...DROITE, d: 20},
  // Léo lève la main
  {f: L.leo - 6, ...LEO, d: 22},
  // la liste imbriquée, puis le menu de liens
  {f: L.oui + 2, ...DROITE, d: 22},
  // le résultat dans la fenêtre
  {f: L.regarde - 4, ...FENETRE, d: 20},
  // l'exercice
  {f: L.ajoute - 2, ...TABLEAU, d: 30},
  // dézoom final sur la classe
  {f: L.prochaine, pos: [0.4, 3.0, 9.2], cible: [0, 1.7, -1.6], d: 80},
];

const ecrit = (debut: number, fin: number): [number, number][] => [
  [debut - 8, 0.45],
  [debut, 1.1],
  [fin, 1.1],
  [fin + 10, 0.45],
];

/** Le prof montre le menu, écrit, répond à Léo, montre la fenêtre, salue */
const poseProf = (f: number): PoseProf => ({
  corpsY: cles(f, [
    [0, 0.35],
    [L.ul - 14, 0.35],
    [L.ul, 0],
    [L.leo - 6, 0],
    [L.leo + 6, 0.3],
    [L.oui + 14, 0.3],
    [L.oui + 26, 0],
    [L.ajoute - 6, 0],
    [L.ajoute + 6, 0.35],
  ]),
  teteY:
    cles(f, [
      [0, 0],
      [L.ul - 14, 0],
      [L.ul, -0.6],
      [L.leo - 6, -0.6],
      [L.leo + 8, -0.2],
      [L.oui + 14, -0.2],
      [L.oui + 26, -0.6],
      [L.ajoute - 6, -0.6],
      [L.ajoute + 6, 0],
    ]) + Math.sin(f * 0.06) * 0.04,
  teteX: Math.sin(f * 0.08) * 0.03,
  brasX: cles(f, [
    [0, -0.25],
    [8, 0.9],
    [L.ul - 18, 0.9],
    [L.ul - 8, -0.25],
    [L.leo - 4, -0.25],
    [L.leo + 8, 0.9],
    [L.oui + 14, 0.9],
    [L.oui + 24, -0.25],
    [L.regarde - 6, -0.25],
    [L.regarde + 6, 0.9],
    [L.ajoute - 8, 0.9],
    [L.ajoute, 1.45],
    [L.prochaine, 1.45],
    [L.prochaine + 15, -0.1],
  ]),
  brasZ:
    cles(f, [
      [0, 0.45],
      [8, 0.5],
      [L.ul - 18, 0.5],
      [L.ul - 8, 0.45],
      ...ecrit(L.ul, L.menu + 16),
      ...ecrit(L.ol, L.dans + 6),
      ...ecrit(L.boite, L.lesLi + 16),
      [L.leo - 4, 0.45],
      [L.leo + 8, 0.5],
      [L.oui + 14, 0.5],
      [L.oui + 24, 0.45],
      ...ecrit(L.mets, L.sousMenus + 10),
      ...ecrit(L.secret, L.css + 6),
      [L.regarde - 6, 0.45],
      [L.regarde + 6, 0.5],
      [L.ajoute - 8, 0.5],
      [L.ajoute, 0.15],
      [L.prochaine, 0.15],
      [L.prochaine + 15, 0.7],
      [FIN_VOIX, 0.7],
      [FIN_VOIX + 10, 2.7],
    ]) +
    Math.sin(f * 0.07) * 0.08 +
    (f > FIN_VOIX + 10 ? Math.sin(f * 0.3) * 0.25 : 0),
  sourire: cles(f, [
    [0, 0],
    [L.leo + 4, 0],
    [L.leo + 12, 1],
    [L.imbriquee, 1],
    [L.imbriquee + 10, 0],
    [L.ajoute - 6, 0],
    [L.ajoute + 2, 1],
  ]),
});

const craie = (f: number, dur: number, vol = 0.4) => ({f, son: 'craie', vol, dur});

export const cours07: DonneesLecon = {
  numero: 7,
  hook: 'TOUS LES MENUS DE SITES SONT DES LISTES. LA PREUVE.',
  titreSuivant: 'LEÇON 8 : RANGER SA PAGE',
  titreSuivantDebut: FIN_VOIX + 6,
  question: {titre: 'Les 3 choses que tu veux apprendre cette année ?', detail: 'Écris-les en commentaire 👇', debut: L.ecrisLes - 6, fin: FIN_VOIX + 2},
  voix: 'videos/cours-07/voix.mp3',
  mots: MOTS,
  sousTitresY: 1560,
  motsCles: ['liste.', 'ul,', 'ol,', 'li,', 'li.', 'ul', 'unordered', 'ordered', 'item', 'boîte.', 'imbriquée.', 'sous-menus.', 'liens.', 'CSS', 'puces.'],
  duree: DUREE,
  plans,
  poseProf,
  Tableau: Listes,
  leo: {leveMain: L.leo + 2, baisseMain: L.imbriquee + 10, bulle: {lignes: ['Une liste', 'dans une liste ?'], debut: L.leo + 6, fin: L.imbriquee + 6}},
  ines: {tourneTete: L.leo + 4, tourneTeteFin: L.oui + 20},
  effets: [
    {f: 18, son: 'craie', vol: 0.32, dur: 24},
    ...LIGNES.map((l) => craie(l.debut, Math.min(60, dureeLigne(l)), 0.38)),
    craie(L.unordered, 14, 0.32),
    craie(L.ordered, 12, 0.32),
    craie(L.li, 20, 0.35),
    craie(L.boite - 2, 16, 0.35),
    craie(L.mets, 10, 0.35),
    craie(L.ul2, 6, 0.35),
    craie(L.interieur, 12, 0.35),
    craie(L.li2 - 4, 14, 0.35),
    craie(L.secret, 18, 0.32),
    craie(L.liens2, 12, 0.32),
    craie(L.css, 6, 0.35),
    {f: L.ecrisLes - 6, son: 'carte', vol: 0.3},
    {f: FIN_VOIX + 6, son: 'carte', vol: 0.35},
  ],
};
