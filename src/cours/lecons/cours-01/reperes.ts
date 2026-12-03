import mots from '../../../../videos/cours-01/mots.json';

/* cours#1 — repères calés sur la voix off (timing mot à mot de outils/timing.py). */

export const MOTS = mots;

const norm = (w: string) =>
  w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9']/g, '');

/** frame du 1er mot qui commence par `debut` après `apres` secondes (robuste aux petites variations du texte) */
const t = (debut: string, apres = 0) => {
  const i = mots.findIndex((x) => x.s >= apres && norm(x.w).startsWith(norm(debut)));
  if (i < 0) throw new Error(`Repère introuvable dans la voix : « ${debut} » après ${apres} s`);
  return Math.round(mots[i].s * 30);
};

export const DUREE = Math.round((mots[mots.length - 1].e + 3.4) * 30);

export const L = {
  toiAussi: t('toi'),
  oui: t('oui'),
  toiFond: t('toi', 2.6),
  siteWeb: t('un', 3.5),
  fichiers: t("c'est", 5.8),
  fichiersTexte: t('des', 7),
  ordinateur: t('ranges'),
  monde: t('quelque'),
  serveur: t('serveur'),
  tapes: t('quand'),
  adresse: t('adresse'),
  navigateur: t('navigateur'),
  chrome: t('chrome'),
  firefox: t('firefox'),
  demandeFleche: t('navigateur', 18),
  demande: t('demande'),
  serveurDemande: t('serveur', 19.5),
  bonjour: t('bonjour'),
  accueil: t("d'accueil"),
  plait: t('plait'),
  poli: t('oui', 23),
  repond: t('repond'),
  envoyant: t('envoyant'),
  transforme: t('transforme'),
  titres: t('titres'),
  images: t('images'),
  boutons: t('boutons'),
  leo: t('leo'),
  question: t('donc', 33.5),
  exactement: t('exactement'),
  traduit: t('traduit'),
  types: t('ces', 39),
  html: t('html'),
  css: t('css'),
  js: t('javascript'),
  prochaine: t('et', 47.5),
  retiens: t('retiens'),
  dialogue: t('un', 51.5),
  dialogueFin: t('dialogue') + 25,
  navDemande: t('navigateur', 53.5),
  servRepond: t('serveur', 55),
  serie: t('et', 56),
  toi: t('toi', 57.5),
  commentaires: t('question', 60),
  prefere: t('quel', 61.5),
  lecon2: t('prochaine', 63),
};
