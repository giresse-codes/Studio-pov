import {SALLE} from '../../Salle';
import type {PlanCam} from '../../Camera';
import type {PoseProf} from '../../Personnages';
import {cles} from '../../anim3d';
import type {DonneesLecon} from '../../types';
import {DUREE, FIN_VOIX, L, MOTS} from './reperes';
import {LIGNES, PremierFichier} from './Tableau';

/* cours#3 — Ton premier fichier (index.html, doctype, html, head, body) */

const B = SALLE.tableau;
type V3 = [number, number, number];
const LARGE = {pos: [0.4, 2.75, 8.4] as V3, cible: [0, 1.7, -1.6] as V3};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as V3, cible: [B.x, B.y, B.z] as V3};
/** gros plan sur une zone du tableau (x local, y local, distance) : le tableau remplit l'écran */
const ZONE = (x: number, y: number, d: number) => ({pos: [B.x + x, B.y + y, B.z + d] as V3, cible: [B.x + x, B.y + y, B.z] as V3});
// le code (moitié gauche) : caméra un peu basse pour que la dernière ligne reste au-dessus des sous-titres
const CODE = ZONE(-0.48, -0.3, 3.95);
const PREPARATION = ZONE(1.0, -0.05, 2.9);
const NAVIGATEUR = ZONE(0.95, -0.25, 2.5);

const plans: PlanCam[] = [
  {f: 0, ...LARGE},
  // la caméra avance vers le tableau pendant que la craie écrit le doctype
  {f: 3, pos: [0.3, 2.6, 6.6], cible: [0, 1.8, -2.2], d: 80},
  {f: 86, ...TABLEAU, d: 40},
  // l'éditeur, le dossier, le fichier
  {f: L.editeur - 6, ...PREPARATION, d: 34},
  // « regarde le tableau, ligne par ligne »
  {f: L.regarde - 4, ...TABLEAU, d: 30},
  {f: L.doctype - 12, ...CODE, d: 30},
  // « comme une personne » : on voit la tête et le corps à côté du code
  {f: L.personne - 6, ...TABLEAU, d: 24},
  {f: L.remarques - 6, ...CODE, d: 26},
  // Léo lève la main
  {f: L.leo - 8, pos: [0.3, 2.3, 6.0], cible: [-0.3, 1.5, -1.0], d: 22},
  {f: L.deviner - 6, ...CODE, d: 26},
  // enregistre, double-clique : le navigateur s'ouvre à droite du code
  {f: L.enregistre, ...TABLEAU, d: 30},
  {f: L.souvre + 8, ...NAVIGATEUR, d: 30},
  {f: L.ecris - 6, ...TABLEAU, d: 30},
  // dézoom final sur la classe
  {f: L.prochaine, pos: [0.4, 3.0, 9.2], cible: [0, 1.7, -1.6], d: 80},
];

/** Le prof écrit, se tourne vers la classe, présente le code, répond à Léo, salue */
const poseProf = (f: number): PoseProf => {
  const doctypeFin = LIGNES[0].debut + 24;
  return {
    corpsY: cles(f, [
      [0, Math.PI],
      [doctypeFin, Math.PI],
      [doctypeFin + 12, 0.35],
      [L.editeur, 0.35],
      [L.editeur + 12, 0],
      [L.leo - 6, 0],
      [L.leo + 6, 0.3],
      [L.mal + 10, 0.3],
      [L.mal + 22, 0],
      [L.ecris - 6, 0],
      [L.ecris + 6, 0.35],
    ]),
    teteY:
      cles(f, [
        [0, 0],
        [doctypeFin, 0],
        [doctypeFin + 12, 0],
        [L.editeur + 10, 0],
        [L.editeur + 22, -0.6],
        [L.leo - 6, -0.6],
        [L.leo + 8, -0.2],
        [L.mal + 10, -0.2],
        [L.mal + 22, -0.6],
        [L.ecris - 6, -0.6],
        [L.ecris + 6, 0],
      ]) + Math.sin(f * 0.06) * 0.04,
    // « Ferme toujours. » : petit hochement de tête
    teteX: Math.sin(f * 0.08) * 0.03 + (f >= L.fermeToujours && f < L.fermeToujours + 20 ? Math.sin((f - L.fermeToujours) * 0.5) * 0.1 : 0),
    brasX: cles(f, [
      [0, -0.3],
      [doctypeFin, -0.3],
      [L.aujourdhui + 4, 1.45],
      [L.editeur, 1.45],
      [L.editeur + 14, -0.25],
      [L.leo - 4, -0.25],
      [L.leo + 8, 0.9],
      [L.mal, 0.9],
      [L.mal + 12, -0.25],
      [L.ecris - 8, -0.25],
      [L.ecris, 1.45],
      [L.prochaine, 1.45],
      [L.prochaine + 15, -0.1],
    ]),
    brasZ:
      cles(f, [
        [0, 2.5],
        [doctypeFin, 2.5],
        [L.aujourdhui + 4, 0.15],
        [L.editeur, 0.15],
        [L.editeur + 14, 1.1],
        [L.doctype + 20, 1.1],
        [L.doctype + 34, 0.45],
        [L.leo - 4, 0.45],
        [L.leo + 8, 0.5],
        [L.mal + 12, 0.45],
        [L.enregistre, 0.45],
        [L.enregistre + 12, 1.1],
        [L.premiere, 1.1],
        [L.premiere + 12, 0.45],
        [L.ecris - 8, 0.45],
        [L.ecris, 0.15],
        [L.prochaine, 0.15],
        [L.prochaine + 15, 0.7],
        [FIN_VOIX, 0.7],
        [FIN_VOIX + 10, 2.7],
      ]) +
      Math.sin(f * 0.07) * 0.08 +
      (f > FIN_VOIX + 10 ? Math.sin(f * 0.3) * 0.25 : 0),
    clin: cles(f, [
      [L.aujourdhui + 4, 0],
      [L.aujourdhui + 8, 1],
      [L.aujourdhui + 16, 1],
      [L.aujourdhui + 20, 0],
    ]),
    sourire: cles(f, [
      [doctypeFin, 0],
      [doctypeFin + 6, 1],
      [L.editeur + 10, 1],
      [L.editeur + 20, 0],
      [L.personne - 4, 0],
      [L.personne + 4, 1],
      [L.montre + 20, 1],
      [L.montre + 30, 0],
      [L.leo + 4, 0],
      [L.leo + 12, 1],
      [L.mal + 20, 1],
      [L.mal + 30, 0],
      [L.premiere - 6, 0],
      [L.premiere, 1],
    ]),
  };
};

const craie = (f: number, dur: number, vol = 0.42) => ({f, son: 'craie', vol, dur});

export const cours03: DonneesLecon = {
  numero: 3,
  hook: 'TA PREMIÈRE PAGE WEB TIENT EN 8 LIGNES.',
  titreSuivant: 'LEÇON 4 : TITRES ET PARAGRAPHES',
  titreSuivantDebut: FIN_VOIX + 6,
  question: {titre: "Qu'as-tu mis dans ta page ?", detail: 'Écris-le en commentaire 👇', debut: L.ecris, fin: FIN_VOIX + 2},
  voix: 'videos/cours-03/voix.mp3',
  mots: MOTS,
  sousTitresY: 1560,
  motsCles: ['huit', 'lignes.', 'Visual', 'Studio', 'Code,', 'index', 'doctype', 'html,', 'head', 'body', 'tête', 'corps', 'ferme.', 'barre', 'oblique.', 'Ferme', 'toujours.', 'Bonjour', 'monde.', 'commentaire'],
  duree: DUREE,
  plans,
  poseProf,
  Tableau: PremierFichier,
  leo: {leveMain: L.leo + 2, baisseMain: L.deviner + 20, bulle: {lignes: ["Et si j'oublie", 'de fermer ?'], debut: L.leo + 6, fin: L.mal + 6}},
  // Inès regarde Léo, amusée, pendant la réponse du prof
  ines: {tourneTete: L.fermer, tourneTeteFin: L.mal + 14},
  effets: [
    ...LIGNES.map((l) => craie(l.debut, Math.max(14, Math.round(l.code.trim().length * 1.3)), 0.38)),
    craie(L.visual, 16, 0.35),
    craie(L.navigateur, 16, 0.35),
    craie(L.dossier, 24, 0.35),
    craie(L.fichier, 24, 0.35),
    craie(L.index, 20, 0.35),
    craie(L.accueil - 12, 28, 0.35),
    craie(L.doctype, 10),
    craie(L.moderne, 12, 0.35),
    craie(L.tout - 6, 18, 0.35),
    craie(L.onglet + 34, 18),
    craie(L.affiche + 30, 18),
    craie(L.reflechit, 14, 0.3),
    craie(L.montre, 14, 0.3),
    craie(L.ouvre, 16, 0.38),
    craie(L.ferme, 16, 0.38),
    craie(L.oblique - 6, 22, 0.38),
    craie(L.fermeToujours, 16, 0.4),
    craie(L.souvre + 16, 12, 0.35),
    craie(L.bonjour, 12, 0.35),
    {f: L.ecris, son: 'carte', vol: 0.3},
    {f: FIN_VOIX + 6, son: 'carte', vol: 0.35},
  ],
};
