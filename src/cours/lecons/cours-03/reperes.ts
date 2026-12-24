import mots from '../../../../videos/cours-03/mots.json';

/* cours#3 — repères calés sur la voix off (timing mot à mot de outils/timing.py). */

export const MOTS = mots;

const norm = (w: string) =>
  w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9']/g, '');

/** frame du 1er mot qui commence par `debut` après `apres` secondes */
const t = (debut: string, apres = 0) => {
  const i = mots.findIndex((x) => x.s >= apres && norm(x.w).startsWith(norm(debut)));
  if (i < 0) throw new Error(`Repère introuvable dans la voix : « ${debut} » après ${apres} s`);
  return Math.round(mots[i].s * 30);
};

export const FIN_VOIX = Math.round(mots[mots.length - 1].e * 30);
export const DUREE = FIN_VOIX + Math.round(3.4 * 30);

export const L = {
  aujourdhui: t('aujourd'),
  editeur: t('editeur'),
  visual: t('visual'),
  gratuit: t('gratuit'),
  navigateur: t('navigateur'),
  dossier: t('dossier'),
  monSite: t('mon-site'),
  fichier: t('fichier'),
  index: t('index'),
  accueil: t("d'accueil"),
  serveur: t('serveur'),
  regarde: t('regarde'),
  ligne: t('ligne', 27),
  doctype: t('doctype'),
  moderne: t('moderne'),
  balise: t('balise'),
  enveloppe: t('enveloppe'),
  tout: t('tout', 38.5),
  parties: t('parties'),
  tete: t('tete'),
  head: t('head'),
  titre: t('titre'),
  onglet: t("l'onglet"),
  corps: t('corps'),
  body: t('body'),
  affiche: t("s'affiche"),
  personne: t('personne'),
  reflechit: t('reflechit'),
  montre: t('montre'),
  remarques: t('remarques'),
  ouvre: t("s'ouvre"),
  ferme: t('ferme', 55.5),
  ouverture: t('ouverture'),
  fermeture: t('fermeture'),
  oblique: t('oblique'),
  leo: t('leo'),
  fermer: t('fermer', 61),
  deviner: t('deviner'),
  mal: t('mal'),
  fermeToujours: t('ferme', 67),
  enregistre: t('enregistre'),
  double: t('double'),
  souvre: t("s'ouvre", 71),
  bonjour: t('bonjour'),
  premiere: t('premiere', 74.5),
  ecris: t('ecris'),
  prochaine: t('prochaine'),
};
