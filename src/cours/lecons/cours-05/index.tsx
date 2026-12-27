import {SALLE} from '../../Salle';
import type {PlanCam} from '../../Camera';
import type {PoseProf} from '../../Personnages';
import {cles} from '../../anim3d';
import type {DonneesLecon} from '../../types';
import {DUREE, FIN_VOIX, L, MOTS} from './reperes';
import {dureeLigne, LIGNES, Liens} from './Tableau';

/* cours#5 — Les liens (balise a, href, target) */

const B = SALLE.tableau;
type V3 = [number, number, number];
const LARGE = {pos: [0.4, 2.75, 8.4] as V3, cible: [0, 1.7, -1.6] as V3};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as V3, cible: [B.x, B.y, B.z] as V3};
const ZONE = (x: number, y: number, d: number) => ({pos: [B.x + x, B.y + y, B.z + d] as V3, cible: [B.x + x, B.y + y, B.z] as V3});
// la colonne de code remplit l'écran
const GAUCHE = ZONE(-0.53, -0.15, 3.6);
const DROITE = ZONE(0.85, -0.15, 3.2);
// gros plan sur la fenêtre de navigateur (clic, onglet)
const FENETRE = ZONE(0.97, 0.4, 2.3);
const LEO = {pos: [0.3, 2.3, 6.0] as V3, cible: [-0.3, 1.5, -1.0] as V3};

const plans: PlanCam[] = [
  {f: 0, ...LARGE},
  // la toile de pages se dessine sur tout le tableau
  {f: 3, ...TABLEAU, d: 90},
  // la balise a s'écrit
  {f: L.commeCa - 8, ...GAUCHE, d: 24},
  // le texte du lien apparaît dans la fenêtre
  {f: L.texte - 4, ...DROITE, d: 18},
  // « un attribut, c'est une information en plus »
  {f: L.unAttribut - 4, ...GAUCHE, d: 18},
  // « une autre page de ton site » : le curseur clique sur le lien
  {f: L.autrePage - 4, ...FENETRE, d: 20},
  // Léo lève la main
  {f: L.leo - 6, ...LEO, d: 22},
  // target="_blank"
  {f: L.target - 8, ...GAUCHE, d: 22},
  // le deuxième onglet
  {f: L.blank + 2, ...FENETRE, d: 18},
  // « cliquez ici » / « voir mes projets »
  {f: L.conseil - 2, ...DROITE, d: 22},
  // l'exercice : relie tes deux pages
  {f: L.cree - 4, ...TABLEAU, d: 30},
  // dézoom final sur la classe
  {f: L.prochaine, pos: [0.4, 3.0, 9.2], cible: [0, 1.7, -1.6], d: 80},
];

const ecrit = (debut: number, fin: number): [number, number][] => [
  [debut - 8, 0.45],
  [debut, 1.1],
  [fin, 1.1],
  [fin + 10, 0.45],
];

/** Le prof montre la toile, écrit, répond à Léo, montre l'écran, salue */
const poseProf = (f: number): PoseProf => ({
  corpsY: cles(f, [
    [0, 0.35],
    [L.commeCa - 10, 0.35],
    [L.commeCa, 0],
    [L.leo - 6, 0],
    [L.leo + 6, 0.3],
    [L.bonne + 20, 0.3],
    [L.target - 4, 0],
    [L.cree - 6, 0],
    [L.cree + 6, 0.35],
  ]),
  teteY:
    cles(f, [
      [0, 0],
      [L.commeCa - 10, 0],
      [L.commeCa, -0.6],
      [L.leo - 6, -0.6],
      [L.leo + 8, -0.2],
      [L.bonne + 20, -0.2],
      [L.target - 4, -0.6],
      [L.cree - 6, -0.6],
      [L.cree + 6, 0],
    ]) + Math.sin(f * 0.06) * 0.04,
  teteX: Math.sin(f * 0.08) * 0.03 + (f >= L.bonne && f < L.bonne + 20 ? Math.sin((f - L.bonne) * 0.5) * 0.1 : 0),
  brasX: cles(f, [
    [0, -0.25],
    [L.toile - 6, -0.25],
    [L.toile + 4, 0.9],
    [L.liens + 10, 0.9],
    [L.commeCa - 4, -0.25],
    [L.conseil - 4, -0.25],
    [L.conseil + 8, 0.9],
    [L.voir + 20, 0.9],
    [L.cree - 8, -0.25],
    [L.cree, 1.45],
    [L.prochaine, 1.45],
    [L.prochaine + 15, -0.1],
  ]),
  brasZ:
    cles(f, [
      [0, 0.45],
      [L.toile - 6, 0.45],
      [L.toile + 4, 0.5],
      [L.liens + 10, 0.5],
      ...ecrit(L.commeCa, L.fermeture + 20),
      ...ecrit(L.nom, L.guillemets + 14),
      ...ecrit(L.autreSite, L.https + 40),
      ...ecrit(L.target, L.blank + 10),
      [L.conseil - 4, 0.45],
      [L.conseil + 8, 0.5],
      [L.voir + 20, 0.5],
      [L.cree - 8, 0.45],
      [L.cree, 0.15],
      [L.prochaine, 0.15],
      [L.prochaine + 15, 0.7],
      [FIN_VOIX, 0.7],
      [FIN_VOIX + 10, 2.7],
    ]) +
    Math.sin(f * 0.07) * 0.08 +
    (f > FIN_VOIX + 10 ? Math.sin(f * 0.3) * 0.25 : 0),
  clin: cles(f, [
    [L.bonne, 0],
    [L.bonne + 4, 1],
    [L.bonne + 12, 1],
    [L.bonne + 16, 0],
  ]),
  sourire: cles(f, [
    [0, 0],
    [L.liens, 0],
    [L.liens + 8, 1],
    [L.commeCa, 1],
    [L.commeCa + 10, 0],
    [L.bonne - 6, 0],
    [L.bonne + 2, 1],
    [L.target + 10, 1],
    [L.target + 20, 0],
    [L.cree - 6, 0],
    [L.cree, 1],
  ]),
});

const craie = (f: number, dur: number, vol = 0.4) => ({f, son: 'craie', vol, dur});

export const cours05: DonneesLecon = {
  numero: 5,
  hook: "SANS CETTE BALISE, INTERNET N'EXISTERAIT PAS.",
  titreSuivant: 'LEÇON 6 : LES IMAGES',
  titreSuivantDebut: FIN_VOIX + 6,
  question: {titre: 'Quel site tu mettrais en lien sur ta page ?', detail: 'Dis-le en commentaire 👇', debut: L.question, fin: FIN_VOIX + 2},
  voix: 'videos/cours-05/voix.mp3',
  mots: MOTS,
  sousTitresY: 1560,
  motsCles: ['liens.', 'a.', 'a,', 'href,', "l'adresse", 'attribut,', 'https.', 'html.', 'target,', 'blank.', 'ici,', 'projets.', 'Google', 'commentaires', 'images.'],
  duree: DUREE,
  plans,
  poseProf,
  Tableau: Liens,
  // Léo lève la main ; Inès se tourne vers lui
  leo: {leveMain: L.leo + 2, baisseMain: L.target, bulle: {lignes: ['Nouvel onglet ?'], debut: L.leo + 6, fin: L.bonne + 14}},
  ines: {tourneTete: L.leo + 4, tourneTeteFin: L.bonne + 14},
  effets: [
    ...LIGNES.map((l) => craie(l.debut, Math.min(70, dureeLigne(l)), 0.38)),
    craie(L.toile, 30, 0.3),
    craie(L.baliseA, 16, 0.35),
    craie(L.adresse, 24, 0.38),
    craie(L.unAttribut, 14, 0.35),
    craie(L.nom, 40, 0.35),
    craie(L.https, 12, 0.35),
    craie(L.fichier, 12, 0.35),
    craie(L.underscore, 18, 0.38),
    craie(L.dire, 16, 0.35),
    craie(L.cliquez, 24, 0.42),
    craie(L.voir, 14, 0.35),
    craie(L.clair, 12, 0.4),
    craie(L.cree, 30, 0.35),
    craie(L.relie, 16, 0.35),
    {f: L.question, son: 'carte', vol: 0.3},
    {f: FIN_VOIX + 6, son: 'carte', vol: 0.35},
  ],
};
