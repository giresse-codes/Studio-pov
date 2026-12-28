import mots from '../../../../videos/cours-07/mots.json';

/* cours#7 — repères calés sur la voix off (timing mot à mot de outils/timing.py). */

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
  liste: t('liste'),
  simple: t('simple'),
  enHtml: t('en', 4.5),
  ul: t('ul'),
  unordered: t('unordered'),
  ingredients: t('ingredients'),
  competences: t('competences'),
  liens: t('liens'),
  menu: t('menu', 15.5),
  ol: t('ol'),
  ordered: t('ordered'),
  compte: t('compte'),
  etapes: t('etapes'),
  classement: t('classement'),
  tutoriel: t('tutoriel'),
  dans: t('dans', 24.5),
  li: t('li', 27),
  item: t('item'),
  laListe: t('la', 29.3),
  boite: t('boite'),
  lesLi: t('li', 31),
  boite2: t('boite', 32.7),
  leo: t('leo'),
  oui: t('oui'),
  imbriquee: t('imbriquee'),
  mets: t('mets'),
  ul2: t('ul', 39.8),
  interieur: t("l'interieur"),
  li2: t('li', 41.4),
  sousMenus: t('sous-menus'),
  secret: t('secret'),
  ul3: t('ul', 45.8),
  liens2: t('liens', 46.5),
  css: t('css', 50),
  horizontale: t("l'horizontale"),
  puces: t('puces', 53),
  tard: t('tard'),
  regarde: t('regarde'),
  competences2: t('competences', 57),
  etapes2: t('etapes', 58),
  ajoute: t('ajoute'),
  ecrisLes: t('ecris-les'),
  prochaine: t('prochaine'),
};
