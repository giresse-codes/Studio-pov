import {SALLE} from '../../Salle';
import type {PlanCam} from '../../Camera';
import type {PoseProf} from '../../Personnages';
import {cles} from '../../anim3d';
import type {DonneesLecon} from '../../types';
import {CAHIER_INES, CahierInes} from './Cahier';
import {DUREE, FIN_VOIX, L, MOTS} from './reperes';
import {dureeMorceau, Images, MORCEAUX} from './Tableau';

/* cours#6 — Les images (img, src, alt, chemin) */

const B = SALLE.tableau;
type V3 = [number, number, number];
const LARGE = {pos: [0.4, 2.75, 8.4] as V3, cible: [0, 1.7, -1.6] as V3};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as V3, cible: [B.x, B.y, B.z] as V3};
const ZONE = (x: number, y: number, d: number) => ({pos: [B.x + x, B.y + y, B.z + d] as V3, cible: [B.x + x, B.y + y, B.z] as V3});
// la colonne de code et l'arborescence remplissent l'écran
const GAUCHE = ZONE(-0.5, -0.12, 3.6);
const DROITE = ZONE(0.92, -0.12, 3.1);
// gros plan sur la fenêtre (image cassée, puis la photo)
const FENETRE = ZONE(0.99, 0.42, 2.1);
const [cx, cy, cz] = CAHIER_INES.pos;
// le cahier d'Inès, par-dessus son épaule
const CAHIER = {pos: [cx + 0.04, cy + 1.05, cz + 0.36] as V3, cible: [cx + 0.02, cy, cz - 0.03] as V3};

const plans: PlanCam[] = [
  {f: 0, ...LARGE},
  // l'image cassée qui clignote
  {f: 3, ...FENETRE, d: 90},
  // la balise img s'écrit
  {f: L.img - 10, ...GAUCHE, d: 24},
  // « il s'affiche si l'image ne charge pas » : le texte alt dans la fenêtre, « lu à voix haute »
  {f: L.charge - 8, ...DROITE, d: 20},
  // le chemin : l'arborescence, puis le GPS
  {f: L.maintenant - 2, ...GAUCHE, d: 24},
  // les erreurs les plus courantes
  {f: L.erreurs - 4, ...DROITE, d: 22},
  // le cahier d'Inès
  {f: L.ines - 16, ...CAHIER, d: 26},
  // « et tout marche » : la photo s'affiche
  {f: L.marche - 10, ...FENETRE, d: 20},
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

/** Le prof montre l'image cassée, écrit, dessine l'arbre, regarde Inès avec un sourire, salue */
const poseProf = (f: number): PoseProf => ({
  corpsY: cles(f, [
    [0, 0.35],
    [L.img - 12, 0.35],
    [L.img, 0],
    [L.ines - 8, 0],
    [L.ines + 4, 0.3],
    [L.renomme + 10, 0.3],
    [L.renomme + 22, 0],
    [L.ajoute - 6, 0],
    [L.ajoute + 6, 0.35],
  ]),
  teteY:
    cles(f, [
      [0, 0],
      [L.img - 12, 0],
      [L.img, -0.6],
      [L.ines - 8, -0.6],
      [L.ines + 6, -0.9],
      [L.renomme + 10, -0.9],
      [L.renomme + 22, -0.6],
      [L.ajoute - 6, -0.6],
      [L.ajoute + 6, 0],
    ]) + Math.sin(f * 0.06) * 0.04,
  teteX: Math.sin(f * 0.08) * 0.03,
  brasX: cles(f, [
    [0, -0.25],
    [L.chemin - 10, -0.25],
    [L.chemin, 0.9],
    [L.img - 16, 0.9],
    [L.img - 6, -0.25],
    [L.erreurs - 4, -0.25],
    [L.erreurs + 8, 0.9],
    [L.ines - 10, 0.9],
    [L.ines, -0.25],
    [L.ajoute - 8, -0.25],
    [L.ajoute, 1.45],
    [L.prochaine, 1.45],
    [L.prochaine + 15, -0.1],
  ]),
  brasZ:
    cles(f, [
      [0, 0.45],
      [L.chemin - 10, 0.45],
      [L.chemin, 0.5],
      [L.img - 16, 0.5],
      ...ecrit(L.img - 4, L.ferme + 20),
      ...ecrit(L.src, L.src + 14),
      ...ecrit(L.alt, L.description + 40),
      ...ecrit(L.monSite, L.photo + 14),
      ...ecrit(L.chemin2, L.gps + 20),
      [L.erreurs - 4, 0.45],
      [L.erreurs + 8, 0.5],
      [L.ines - 10, 0.5],
      [L.ines, 0.45],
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
    [L.trois, 0],
    [L.trois + 4, 1],
    [L.trois + 12, 1],
    [L.trois + 16, 0],
  ]),
  sourire: cles(f, [
    [0, 0],
    [L.gps - 4, 0],
    [L.gps + 4, 1],
    [L.perd + 10, 1],
    [L.perd + 20, 0],
    [L.trois - 6, 0],
    [L.trois + 2, 1],
    [L.ajoute, 1],
  ]),
});

const craie = (f: number, dur: number, vol = 0.4) => ({f, son: 'craie', vol, dur});

export const cours06: DonneesLecon = {
  numero: 6,
  hook: "TON IMAGE NE S'AFFICHE PAS ? C'EST SÛREMENT ÇA.",
  titreSuivant: 'LEÇON 7 : LES LISTES',
  titreSuivantDebut: FIN_VOIX + 6,
  question: {titre: "Ta photo s'est affichée du premier coup ?", detail: 'Dis-le en commentaire 👇', debut: L.dis, fin: FIN_VOIX + 2},
  voix: 'videos/cours-06/voix.mp3',
  mots: MOTS,
  sousTitresY: 1560,
  motsCles: ['chemin.', 'img.', 'src,', 'alt,', 'alt', 'source', 'alternative', 'jamais.', 'images,', 'jpg.', 'GPS.', 'majuscule,', 'jpeg', 'espace', 'minuscules,', 'marche.', 'listes.'],
  duree: DUREE,
  plans,
  poseProf,
  Tableau: Images,
  Decor: CahierInes,
  // Léo jette un œil au cahier d'Inès
  leo: {tourneTete: L.trois - 6, tourneTeteFin: L.marche},
  effets: [
    ...MORCEAUX.map((m) => craie(m.debut, Math.min(60, dureeMorceau(m)), 0.38)),
    craie(L.ferme - 4, 20, 0.38),
    craie(L.endroit, 12, 0.35),
    craie(L.description + 26, 10, 0.35),
    craie(L.voix + 2, 18, 0.32),
    craie(L.jamais, 14, 0.38),
    craie(L.monSite, 14, 0.35),
    craie(L.index, 14, 0.35),
    craie(L.images, 12, 0.35),
    craie(L.photo, 12, 0.35),
    craie(L.suit, 24, 0.32),
    craie(L.photoMaj, 40, 0.38),
    craie(L.jpeg, 40, 0.38),
    craie(L.espace, 44, 0.38),
    {f: L.dis, son: 'carte', vol: 0.3},
    {f: FIN_VOIX + 6, son: 'carte', vol: 0.35},
  ],
};
