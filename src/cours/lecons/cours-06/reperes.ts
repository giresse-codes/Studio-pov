import mots from '../../../../videos/cours-06/mots.json';

/* cours#6 — repères calés sur la voix off (timing mot à mot de outils/timing.py). */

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
  chemin: t('chemin'),
  img: t('img'),
  ferme: t('ferme'),
  texte: t('texte'),
  attributs: t('attributs'),
  src: t('src'),
  endroit: t("l'endroit"),
  alt: t('alt'),
  description: t('description'),
  important: t('important'),
  charge: t('charge'),
  voix: t('voix'),
  jamais: t('jamais'),
  maintenant: t('maintenant'),
  monSite: t('mon-site'),
  index: t('index'),
  images: t('images', 37),
  photo: t('photo', 38.5),
  ecris: t('ecris'),
  chemin2: t('images', 43),
  suit: t('suit'),
  gps: t('gps'),
  perd: t('perd'),
  erreurs: t('erreurs'),
  photoMaj: t('photo', 54.5),
  jpeg: t('jpeg'),
  espace: t('espace', 60),
  ines: t('ines'),
  fichierInes: t('photo', 64),
  trois: t('trois'),
  renomme: t('renomme-le'),
  sans: t('sans', 69),
  marche: t('marche'),
  ajoute: t('ajoute'),
  dis: t('dis-moi'),
  prochaine: t('prochaine'),
};
