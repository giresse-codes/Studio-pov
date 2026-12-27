import mots from '../../../../videos/cours-05/mots.json';

/* cours#5 — repères calés sur la voix off (timing mot à mot de outils/timing.py). */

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
  toile: t('toile'),
  liens: t('liens'),
  baliseA: t('balise', 7.5),
  commeCa: t('comme'),
  a: t('a,', 10),
  attribut: t('attribut', 11),
  href: t('href'),
  adresse: t("l'adresse", 12.5),
  ouverture: t("l'ouverture"),
  fermeture: t('fermeture'),
  texte: t('texte', 16),
  unAttribut: t('un', 17.5),
  information: t('information'),
  nom: t('nom', 21.5),
  egal: t('egal', 23),
  valeur: t('valeur'),
  guillemets: t('guillemets'),
  autreSite: t('autre', 26),
  complete: t('complete'),
  https: t('https'),
  autrePage: t('autre', 30.5),
  fichier: t('fichier'),
  contact: t('contact', 34),
  leo: t('leo', 36),
  bonne: t('bonne'),
  target: t('target'),
  underscore: t('underscore'),
  blank: t('blank'),
  visiteur: t('visiteur'),
  conseil: t('conseil'),
  dire: t('dire'),
  cliquez: t('cliquez'),
  voir: t('voir'),
  clair: t('clair'),
  google: t('google'),
  cree: t('cree'),
  relie: t('relie-la'),
  question: t('question', 60),
  prochaine: t('prochaine'),
};
