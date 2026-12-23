import mots from '../../../../videos/cours-02/mots.json';

/* cours#2 — repères calés sur la voix off (timing mot à mot de outils/timing.py). */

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
  pourtant: t('pourtant'),
  tuVas: t('tu', 5.8),
  regarde: t('regarde'),
  dessine: t('dessine'),
  dabord: t("d'abord"),
  squelette: t('squelette'),
  debout: t('debout'),
  html: t('html', 17),
  dit: t('dit', 19),
  titre: t('titre'),
  texte: t('texte'),
  image: t('image'),
  bouton: t('bouton'),
  beaute: t('beaute'),
  contenu: t('contenu'),
  marche: t('marche'),
  peur: t('peur', 32),
  ensuite: t('ensuite'),
  vetements: t('vetements'),
  css: t('css', 35),
  couleurs: t('couleurs'),
  polices: t('polices'),
  tailles: t('tailles'),
  position: t('position'),
  habille: t('habille'),
  meme: t('meme'),
  differents: t('differents'),
  enfin: t('enfin'),
  muscles: t('muscles'),
  js: t('javascript', 49),
  bouger: t('bouger'),
  menu: t('menu'),
  message: t('message'),
  compteur: t('compteur'),
  monte: t('monte'),
  ines: t('ines'),
  cahier: t('cahier'),
  l1: t('html', 59),
  suis: t('suis', 60),
  l2: t('css', 60.5),
  beau: t('beau', 61.5),
  l3: t('javascript', 62.5),
  bouge: t('bouge', 63.5),
  parfait: t('parfait'),
  place: t('place'),
  ordre: t("l'ordre"),
  squeletteFin: t('squelette', 68.5),
  prochaines: t('prochaines'),
  htmlFin: t('html', 71.5),
  prochaine: t('des', 72.5),
  tuCrees: t('tu', 73.8),
  question: t('question'),
  lequel: t('lequel'),
};
