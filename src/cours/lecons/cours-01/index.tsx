import {SALLE} from '../../Salle';
import type {PlanCam} from '../../Camera';
import type {PoseProf} from '../../Personnages';
import {cles} from '../../anim3d';
import type {DonneesLecon} from '../../types';
import {DUREE, L, MOTS} from './reperes';
import {SchemaServeur} from './Tableau';

/* cours#1 — C'est quoi, un site web ? (navigateur, serveur, fichiers) */

const B = SALLE.tableau;
type V3 = [number, number, number];
const LARGE = {pos: [0.4, 2.75, 8.4] as V3, cible: [0, 1.7, -1.6] as V3};
const TABLEAU = {pos: [B.x, B.y, B.z + 6.1] as V3, cible: [B.x, B.y, B.z] as V3};

const plans: PlanCam[] = [
  {f: 0, ...LARGE},
  // la caméra avance doucement vers le tableau dès la première seconde
  {f: 3, pos: [0.3, 2.65, 7.0], cible: [0, 1.75, -2.0], d: L.siteWeb - 3},
  {f: L.siteWeb + 4, ...TABLEAU, d: 60},
  // Léo lève la main : petit plan sur la classe
  {f: L.leo - 6, pos: [0.3, 2.3, 6.0], cible: [-0.3, 1.5, -1.0], d: 24},
  {f: L.traduit - 4, ...TABLEAU, d: 30},
  // les trois types de fichiers : gros plan sous le serveur
  {f: L.html - 30, pos: [0.95, 1.3, -1.0], cible: [0.95, 1.28, B.z], d: 26},
  {f: L.prochaine, ...TABLEAU, d: 30},
  // « c'est toi qui écriras… » : plan sur le prof
  {f: L.serie - 10, pos: [1.1, 2.1, 1.6], cible: [1.4, 1.75, -3.3], d: 30},
  // dézoom final sur la classe
  {f: L.lecon2, pos: [0.4, 3.0, 9.2], cible: [0, 1.7, -1.6], d: 75},
];

/** Le prof écrit, se retourne sur « Oui, toi » (clin d'œil caméra), explique, répond à Léo, salue */
const poseProf = (f: number): PoseProf => {
  const ex = L.exactement;
  return {
    corpsY: cles(f, [
      [0, Math.PI],
      [L.oui, Math.PI],
      [L.oui + 10, 0.35],
      [L.siteWeb + 6, 0.35],
      [L.siteWeb + 20, 0],
      [L.serie - 10, 0],
      [L.serie + 5, 0.35],
    ]),
    teteY:
      cles(f, [
        [0, 0],
        [L.toiAussi, 0],
        [L.toiAussi + 8, 1.0],
        [L.oui, 1.0],
        [L.oui + 10, 0],
        [L.siteWeb + 10, 0],
        [L.siteWeb + 25, -0.6],
        [L.leo - 5, -0.6],
        [L.leo + 8, -0.2],
        [L.traduit + 10, -0.2],
        [L.traduit + 25, -0.6],
        [L.serie - 10, -0.6],
        [L.serie + 5, 0],
      ]) + Math.sin(f * 0.06) * 0.04,
    teteX: Math.sin(f * 0.08) * 0.03 + (f >= ex && f < ex + 24 ? Math.sin((f - ex) * 0.4) * 0.12 : 0),
    brasX: cles(f, [
      [0, -0.3],
      [L.oui, -0.3],
      [L.oui + 8, 1.45],
      [L.siteWeb, 1.45],
      [L.siteWeb + 15, -0.25],
      [ex - 6, -0.25],
      [ex + 4, 0.9],
      [L.traduit + 10, 0.9],
      [L.traduit + 22, -0.25],
      [L.toi - 8, -0.25],
      [L.toi, 1.45],
      [L.commentaires, 1.45],
      [L.commentaires + 15, -0.1],
      [L.lecon2, -0.1],
      [L.lecon2 + 10, 0],
    ]),
    brasZ:
      cles(f, [
        [0, 2.5],
        [L.oui, 2.5],
        [L.oui + 8, 0.15],
        [L.siteWeb, 0.15],
        [L.siteWeb + 15, 0.45],
        [ex - 6, 0.45],
        [ex + 4, 0.5],
        [L.traduit + 10, 0.5],
        [L.traduit + 22, 0.45],
        [L.toi - 8, 0.45],
        [L.toi, 0.15],
        [L.commentaires, 0.15],
        [L.commentaires + 15, 0.7],
        [L.lecon2, 0.7],
        [L.lecon2 + 10, 2.7],
      ]) +
      Math.sin(f * 0.07) * 0.08 +
      (f > L.lecon2 + 10 ? Math.sin(f * 0.3) * 0.25 : 0),
    clin: cles(f, [
      [L.toiFond, 0],
      [L.toiFond + 4, 1],
      [L.toiFond + 12, 1],
      [L.toiFond + 16, 0],
    ]),
    sourire: cles(f, [
      [L.oui, 0],
      [L.oui + 6, 1],
      [L.siteWeb + 10, 1],
      [L.siteWeb + 25, 0],
      [L.poli, 0],
      [L.poli + 6, 1],
      [L.poli + 40, 1],
      [L.poli + 50, 0],
      [ex - 4, 0],
      [ex + 4, 1],
      [L.traduit + 20, 1],
      [L.traduit + 30, 0],
      [L.toi - 8, 0],
      [L.toi, 1],
    ]),
  };
};

export const cours01: DonneesLecon = {
  numero: 1,
  hook: "UN SITE WEB, C'EST JUSTE 3 FICHIERS. JE TE MONTRE.",
  titreSuivant: 'LEÇON 2 : LE SQUELETTE, LES VÊTEMENTS, LES MUSCLES',
  titreSuivantDebut: L.lecon2 + 6,
  question: {titre: 'Quel est ton navigateur préféré ?', detail: 'Réponds en commentaire 👇', debut: L.commentaires, fin: L.lecon2 - 4},
  voix: 'videos/cours-01/voix.mp3',
  mots: MOTS,
  motsCles: ['magie.', 'fichiers.', 'serveur.', 'navigateur,', 'demande', 'poli.', 'traducteur ?', 'HTML,', 'CSS,', 'JavaScript.', 'dialogue.', 'écriras', 'préféré ?', 'squelette,', 'vêtements', 'muscles.'],
  duree: DUREE,
  plans,
  poseProf,
  Tableau: SchemaServeur,
  leo: {leveMain: L.leo + 3, baisseMain: L.traduit, bulle: {lignes: ['Mon navigateur,', "c'est un traducteur ?"], debut: L.question - 4, fin: L.traduit}},
  ines: {tourneTete: L.question, tourneTeteFin: L.traduit + 6},
  effets: [
    {f: L.fichiers, son: 'craie', vol: 0.35, dur: 25},
    {f: L.ordinateur, son: 'craie', vol: 0.35, dur: 40},
    {f: L.tapes, son: 'craie', vol: 0.35, dur: 35},
    {f: L.demandeFleche, son: 'craie', vol: 0.35, dur: 25},
    {f: L.bonjour, son: 'craie', vol: 0.3, dur: 50},
    {f: L.repond, son: 'craie', vol: 0.35, dur: 25},
    {f: L.titres, son: 'craie', vol: 0.3, dur: 50},
    {f: L.html, son: 'craie', vol: 0.3, dur: 15},
    {f: L.css, son: 'craie', vol: 0.3, dur: 15},
    {f: L.js, son: 'craie', vol: 0.3, dur: 15},
    {f: L.dialogue, son: 'craie', vol: 0.35, dur: 40},
    {f: L.commentaires, son: 'carte', vol: 0.3},
    {f: L.lecon2 + 6, son: 'carte', vol: 0.35},
  ],
};
