import mots from '../../../videos/classe3d-navigateur/mots.json';

/* Repères de la leçon 1, calés sur la voix off (timing mot à mot de outils/timing.py). */

export const MOTS = mots;
/** frame de début du mot n° i */
export const m = (i: number) => Math.round(mots[i].s * 30);

export const DUREE_LECON1 = Math.round(70.5 * 30);

export const L = {
  asseyez: 0,
  toiAussi: m(3),
  oui: m(7),
  toiFond: m(8),
  siteWeb: m(9),
  fichiers: m(18), // « C'est juste des fichiers »
  fichiersTexte: m(22),
  ordinateur: m(26), // « rangés sur un ordinateur »
  monde: m(30),
  serveur: m(38), // « on l'appelle un serveur »
  tapes: m(41),
  adresse: m(45),
  navigateur: m(48),
  chrome: m(49),
  firefox: m(52),
  demandeFleche: m(59),
  demande: m(62),
  serveurDemande: m(64),
  bonjour: m(65),
  accueil: m(70),
  plait: m(73),
  poli: m(74),
  repond: m(78),
  envoyant: m(82),
  transforme: m(92),
  titres: m(99),
  images: m(101),
  boutons: m(103),
  leo: m(104),
  question: m(108),
  exactement: m(114),
  traduit: m(116),
  types: m(122),
  html: m(134),
  css: m(137),
  js: m(141),
  prochaine: m(148),
  retiens: m(156),
  dialogue: m(161),
  dialogueFin: m(165) + 10,
  navDemande: m(167),
  servRepond: m(169),
  serie: m(172),
  toi: m(179),
  commentaires: m(189),
  prefere: m(193),
  lecon2: m(198),
};
