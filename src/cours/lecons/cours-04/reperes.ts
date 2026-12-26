import mots from '../../../../videos/cours-04/mots.json';

/* cours#4 — repères calés sur la voix off (timing mot à mot de outils/timing.py). */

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
  normal: t('normal'),
  html: t('html'),
  role: t('role'),
  titre: t('titre'),
  balise: t('balise'),
  h1: t('h1'),
  heading: t('heading'),
  un: t('1', 17.5),
  grand: t('grand', 19),
  ensuite: t('ensuite'),
  h2: t('h2'),
  h3: t('h3', 22),
  suite: t('suite'),
  h6: t('h6'),
  sommaire: t('sommaire'),
  livre: t('titre', 27.4),
  chapitres: t('chapitres'),
  parties: t('parties'),
  textNormal: t('et', 30.4),
  baliseP: t('balise', 32),
  chaque: t('chaque', 34),
  ines: t('ines'),
  trois: t('trois'),
  bien: t('bien'),
  non: t('non'),
  seul: t('seul'),
  google: t('google'),
  siTu: t('et', 49.3),
  css: t('css'),
  htmlDit: t('le', 55),
  ceci: t('ceci'),
  regarde: t('regarde'),
  vraiTitre: t('vrai'),
  sousTitre: t('sous-titre', 60.5),
  paragraphe: t('paragraphe', 61.5),
  ressemble: t('ressemble'),
  ajoute: t('ajoute'),
  dis: t('dis-moi'),
  prochaine: t('prochaine'),
};
