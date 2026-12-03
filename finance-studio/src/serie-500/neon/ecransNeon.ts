import {POLICE} from '../../test-classe-3d/police';
import {p} from '../../test-classe-3d/anim';
import {N} from './Scene3D';

/** Écrans de téléphone en interface sombre néon (canvas 600x1200). */
type Ctx = CanvasRenderingContext2D;

const fond = (ctx: Ctx, l: number, h: number) => {
  ctx.fillStyle = '#070B12';
  ctx.fillRect(0, 0, l, h);
  ctx.fillStyle = N.gris;
  ctx.font = `700 28px ${POLICE}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.shadowBlur = 0;
  ctx.fillText('9:41', 40, 50);
};

const texte = (ctx: Ctx, t: string, x: number, y: number, taille: number, c: string, align: CanvasTextAlign = 'center', poids = 800) => {
  ctx.font = `${poids} ${taille}px ${POLICE}`;
  ctx.textAlign = align;
  ctx.fillStyle = c;
  ctx.shadowColor = c;
  ctx.shadowBlur = taille * 0.25;
  ctx.fillText(t, x, y);
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
};

const cadre = (ctx: Ctx, x: number, y: number, l: number, h: number, r: number, c: string, lw = 4) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = lw;
  ctx.shadowColor = c;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.roundRect(x, y, l, h, r);
  ctx.stroke();
  ctx.shadowBlur = 0;
};

/** Écran d'ouverture : « -500 €/MOIS » en rouge, solde qui fond. */
export const ecranFuite = (t: number) => (ctx: Ctx, l: number, h: number) => {
  fond(ctx, l, h);
  texte(ctx, 'CE MOIS-CI', l / 2, 330, 36, N.gris);
  texte(ctx, '-500 €', l / 2, 500, 118, N.rouge);
  texte(ctx, '/MOIS', l / 2, 620, 56, N.rouge);
  // barre de solde qui se vide
  const k = 1 - 0.75 * p(t, 0, 4.5, (x) => x);
  cadre(ctx, 70, 760, l - 140, 46, 23, N.gris, 3);
  ctx.fillStyle = N.rouge;
  ctx.shadowColor = N.rouge;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.roundRect(78, 768, (l - 156) * k, 30, 15);
  ctx.fill();
  ctx.shadowBlur = 0;
  texte(ctx, 'SOLDE', l / 2, 860, 28, N.gris, 'center', 700);
};

/** Accueil : grille d'applis en contours néon ; `vides` = cases sorties du téléphone. */
export const ecranAccueil = (vides: number[] = []) => (ctx: Ctx, l: number, h: number) => {
  fond(ctx, l, h);
  const couleurs = [N.gris, N.rouge, N.gris, N.gris, N.gris, N.gris, N.vert, N.gris, N.gris, N.bleu, N.gris, N.gris, N.gris, N.gris, '#B9B2C2', N.gris];
  for (let i = 0; i < 16; i++) {
    const x = 50 + (i % 4) * 130;
    const y = 160 + Math.floor(i / 4) * 170;
    if (vides.includes(i)) {
      ctx.setLineDash([10, 10]);
      cadre(ctx, x, y, 100, 100, 24, 'rgba(154,163,174,0.3)', 3);
      ctx.setLineDash([]);
    } else cadre(ctx, x, y, 100, 100, 24, couleurs[i] === N.gris ? 'rgba(154,163,174,0.55)' : couleurs[i], 4);
  }
};

export const LIGNES = [
  {nom: 'STREAMING', montant: '-13,49 €', c: N.rouge},
  {nom: 'APPLI SPORT', montant: '-9,99 €', c: N.vert},
  {nom: 'PHOTOS CLOUD', montant: '-4,99 €', c: N.bleu},
  {nom: 'ESSAI GRATUIT', montant: '-7,99 €', c: '#B9B2C2'},
  {nom: 'MUSIQUE', montant: '-10,99 €', c: N.rose},
];

/** Appli bancaire : recherche « prélèvement », lignes, puis la question. Temps en secondes de la vidéo. */
export const ecranBanque = (t: number, k: {focus: number; tape: [number, number]; lignes: number; balayage: [number, number]; question: number; non: number}) => (
  ctx: Ctx,
  l: number,
  h: number,
) => {
  fond(ctx, l, h);
  texte(ctx, 'MA BANQUE', 40, 130, 34, N.gris, 'left');
  texte(ctx, '1 248,30 €', 40, 200, 58, N.blanc, 'left');
  const focus = t > k.focus;
  cadre(ctx, 30, 270, l - 60, 90, 45, focus ? N.bleu : 'rgba(154,163,174,0.5)', 4);
  const mot = 'prélèvement';
  const n = Math.floor(p(t, k.tape[0], k.tape[1], (x) => x) * mot.length + 1e-6);
  texte(ctx, n ? mot.slice(0, n) : 'Rechercher…', 70, 317, 36, n ? N.bleu : N.gris, 'left', 700);
  const bal = p(t, k.balayage[0], k.balayage[1], (x) => x) * LIGNES.length;
  LIGNES.forEach((li, i) => {
    const a = p(t, k.lignes + i * 0.3, k.lignes + i * 0.3 + 0.25);
    if (a <= 0) return;
    const y = 410 + i * 125;
    ctx.globalAlpha = a;
    const actif = bal > i && bal < i + 1.4;
    cadre(ctx, 30, y, l - 60, 105, 22, actif ? N.or : 'rgba(154,163,174,0.35)', actif ? 4 : 2);
    cadre(ctx, 52, y + 24, 56, 56, 14, li.c, 4);
    texte(ctx, li.nom, 130, y + 42, 28, N.blanc, 'left');
    texte(ctx, 'chaque mois', 130, y + 78, 22, N.gris, 'left', 700);
    texte(ctx, li.montant, l - 55, y + 54, 30, N.rouge, 'right');
    ctx.globalAlpha = 1;
  });
  const q = p(t, k.question, k.question + 0.35);
  if (q > 0) {
    ctx.fillStyle = `rgba(3,5,9,${0.7 * q})`;
    ctx.fillRect(0, 0, l, h);
    const y = h - 540 * q;
    ctx.fillStyle = '#0B111C';
    ctx.beginPath();
    ctx.roundRect(20, y, l - 40, 510, 40);
    ctx.fill();
    cadre(ctx, 20, y, l - 40, 510, 40, N.or, 4);
    texte(ctx, 'JE L’AI UTILISÉ', l / 2, y + 100, 40, N.blanc);
    texte(ctx, 'CE MOIS-CI ?', l / 2, y + 160, 40, N.or);
    const non = t > k.non;
    cadre(ctx, 60, y + 260, 220, 110, 30, N.vert, 4);
    texte(ctx, 'OUI', 170, y + 316, 44, N.vert);
    if (non) {
      ctx.fillStyle = 'rgba(255,77,61,0.25)';
      ctx.beginPath();
      ctx.roundRect(l - 280, y + 260, 220, 110, 30);
      ctx.fill();
    }
    cadre(ctx, l - 280, y + 260, 220, 110, 30, N.rouge, non ? 6 : 4);
    texte(ctx, 'NON', l - 170, y + 316, 44, N.rouge);
  }
};
