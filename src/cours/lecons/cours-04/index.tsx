import {SALLE} from '../../Salle';
import type {PlanCam} from '../../Camera';
import type {PoseProf} from '../../Personnages';
import {cles} from '../../anim3d';
import type {DonneesLecon} from '../../types';
import {DUREE, FIN_VOIX, L, MOTS} from './reperes';
import {LIGNES, TitresParagraphes} from './Tableau';

/* cours#4 — Titres et paragraphes (h1, h2…h6, p) */

const B = SALLE.tableau;
type V3 = [number, number, number];
const LARGE = {pos: [0.4, 2.75, 8.4] as V3, cible: [0, 1.7, -1.6] as V3};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as V3, cible: [B.x, B.y, B.z] as V3};
const ZONE = (x: number, y: number, d: number) => ({pos: [B.x + x, B.y + y, B.z + d] as V3, cible: [B.x + x, B.y + y, B.z] as V3});
// une colonne du tableau remplit l'écran (caméra un peu basse : le bas du tableau reste au-dessus des sous-titres)
const GAUCHE = ZONE(-0.68, -0.2, 3.1);
const DROITE = ZONE(0.8, -0.2, 3.1);
// le texte minuscule perdu en haut de la page
const MINUSCULE = ZONE(0.68, 0.62, 1.9);
const INES = {pos: [-0.3, 2.3, 6.0] as V3, cible: [0.3, 1.5, -1.0] as V3};

const plans: PlanCam[] = [
  {f: 0, ...LARGE},
  // la caméra zoome sur la fenêtre de navigateur et son texte minuscule
  {f: 3, ...MINUSCULE, d: 100},
  // « en HTML, chaque morceau de texte a un rôle »
  {f: L.html - 4, ...TABLEAU, d: 30},
  // la balise h1 s'écrit
  {f: L.balise - 10, ...GAUCHE, d: 24},
  // « le plus grand » : le titre apparaît en grand dans la fenêtre
  {f: L.grand - 12, ...DROITE, d: 20},
  // h2, h3 … h6
  {f: L.ensuite - 4, ...GAUCHE, d: 20},
  // le sous-titre apparaît, puis le sommaire du livre
  {f: L.h6 - 2, ...DROITE, d: 20},
  // la balise p
  {f: L.textNormal - 4, ...GAUCHE, d: 22},
  {f: L.chaque - 10, ...DROITE, d: 20},
  // Inès lève la main
  {f: L.ines - 6, ...INES, d: 22},
  // « Bien essayé, Inès. Mais non. » : deux h1 barrés
  {f: L.bien - 4, ...GAUCHE, d: 22},
  // « regarde le résultat à droite »
  {f: L.regarde - 4, ...DROITE, d: 24},
  {f: L.ajoute - 4, ...TABLEAU, d: 30},
  // dézoom final sur la classe
  {f: L.prochaine, pos: [0.4, 3.0, 9.2], cible: [0, 1.7, -1.6], d: 80},
];

/** Le prof se tourne vers la classe, écrit, répond à Inès avec un sourire, montre le résultat, salue */
const poseProf = (f: number): PoseProf => ({
  corpsY: cles(f, [
    [0, 0.35],
    [L.html, 0.35],
    [L.html + 12, 0],
    [L.ines - 6, 0],
    [L.ines + 6, 0.3],
    [L.seul, 0.3],
    [L.seul + 12, 0],
    [L.ajoute - 6, 0],
    [L.ajoute + 6, 0.35],
  ]),
  teteY:
    cles(f, [
      [0, 0],
      [L.html + 10, 0],
      [L.html + 22, -0.6],
      [L.ines - 6, -0.6],
      [L.ines + 8, -0.9],
      [L.seul, -0.9],
      [L.seul + 12, -0.6],
      [L.ajoute - 6, -0.6],
      [L.ajoute + 6, 0],
    ]) + Math.sin(f * 0.06) * 0.04,
  // « Mais non » : petit non de la tête
  teteX: Math.sin(f * 0.08) * 0.03,
  brasX: cles(f, [
    [0, -0.25],
    [L.normal - 6, -0.25],
    [L.normal + 4, 0.9],
    [L.html, 0.9],
    [L.html + 14, -0.25],
    [L.bien - 4, -0.25],
    [L.bien + 8, 0.9],
    [L.non, 0.9],
    [L.non + 12, -0.25],
    [L.ajoute - 8, -0.25],
    [L.ajoute, 1.45],
    [L.prochaine, 1.45],
    [L.prochaine + 15, -0.1],
  ]),
  brasZ:
    cles(f, [
      [0, 0.45],
      [L.normal - 6, 0.45],
      [L.normal + 4, 0.5],
      [L.html + 14, 1.1],
      [L.balise + 30, 1.1],
      [L.balise + 44, 0.45],
      [L.bien - 4, 0.45],
      [L.bien + 8, 0.5],
      [L.non + 12, 0.45],
      [L.regarde, 0.45],
      [L.regarde + 12, 1.1],
      [L.ressemble, 1.1],
      [L.ressemble + 12, 0.45],
      [L.ajoute - 8, 0.45],
      [L.ajoute, 0.15],
      [L.prochaine, 0.15],
      [L.prochaine + 15, 0.7],
      [FIN_VOIX, 0.7],
      [FIN_VOIX + 10, 2.7],
    ]) +
    Math.sin(f * 0.07) * 0.08 +
    (f > FIN_VOIX + 10 ? Math.sin(f * 0.3) * 0.25 : 0),
  clin: cles(f, [
    [L.normal, 0],
    [L.normal + 4, 1],
    [L.normal + 12, 1],
    [L.normal + 16, 0],
  ]),
  sourire: cles(f, [
    [L.normal - 4, 0],
    [L.normal + 4, 1],
    [L.html + 10, 1],
    [L.html + 20, 0],
    [L.bien - 6, 0],
    [L.bien + 2, 1],
    [L.seul + 20, 1],
    [L.seul + 30, 0],
    [L.ressemble - 6, 0],
    [L.ressemble, 1],
  ]),
});

const craie = (f: number, dur: number, vol = 0.42) => ({f, son: 'craie', vol, dur});

export const cours04: DonneesLecon = {
  numero: 4,
  hook: 'POURQUOI TON TEXTE EST TOUT PETIT ? LA BALISE QUI CHANGE TOUT.',
  titreSuivant: 'LEÇON 5 : LES LIENS',
  titreSuivantDebut: FIN_VOIX + 6,
  question: {titre: "Qu'as-tu écrit dans ton h1 ?", detail: 'Dis-le en commentaire 👇', debut: L.dis, fin: FIN_VOIX + 2},
  voix: 'videos/cours-04/voix.mp3',
  mots: MOTS,
  sousTitresY: 1560,
  motsCles: ['petit,', 'rôle.', 'h1.', 'h1', 'heading', 'h2', 'h3', 'h6.', 'sommaire', 'p,', 'p.', 'paragraphe.', 'seul', 'Google', 'CSS', 'taille.', 'titre.', 'commentaire'],
  duree: DUREE,
  plans,
  poseProf,
  Tableau: TitresParagraphes,
  // Inès lève la main ; Léo se tourne vers elle
  ines: {leveMain: L.ines + 2, baisseMain: L.non + 10, bulle: {lignes: ['3 h1 pour que', 'tout soit grand ?'], debut: L.ines + 6, fin: L.seul + 4}},
  leo: {tourneTete: L.trois, tourneTeteFin: L.seul + 10},
  effets: [
    ...LIGNES.map((l) => craie(l.debut, Math.max(14, Math.round(l.code.trim().length * 1.3)), 0.38)),
    craie(L.heading, 22, 0.35),
    craie(L.un, 10, 0.35),
    craie(L.h3, 10, 0.3),
    craie(L.suite - 6, 26, 0.3),
    craie(L.sommaire, 30, 0.35),
    craie(L.livre, 14, 0.35),
    craie(L.chapitres, 30, 0.35),
    craie(L.parties, 14, 0.35),
    craie(L.bien, 22, 0.38),
    craie(L.non, 14, 0.45),
    craie(L.seul, 24, 0.38),
    craie(L.css - 4, 24, 0.35),
    craie(L.ceci, 10, 0.35),
    {f: L.dis, son: 'carte', vol: 0.3},
    {f: FIN_VOIX + 6, son: 'carte', vol: 0.35},
  ],
};
